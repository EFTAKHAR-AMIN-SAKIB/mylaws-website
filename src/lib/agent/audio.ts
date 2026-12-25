import { betterMicrophone, listMicrophones, type Microphone } from './microphones';

/** Microphone in, voice out. Both must be created inside a tap or click, or phones keep them silent. */
export function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function pcmToFloat(base64: string): Float32Array<ArrayBuffer> {
  const raw = atob(base64);
  const out = new Float32Array(raw.length >> 1);
  for (let i = 0; i < out.length; i++) {
    const v = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
    out[i] = (v >= 0x8000 ? v - 0x10000 : v) / 0x8000;
  }
  return out;
}

export type MicProblem = 'blocked' | 'none' | 'insecure' | 'failed';
export class MicError extends Error {
  constructor(public problem: MicProblem) {
    super(problem);
  }
}

export class Mic {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private closed = false;
  /** Known once the person has allowed the microphone. */
  current: Microphone = { id: '', name: '' };
  all: Microphone[] = [];

  private open(id?: string | null): Promise<MediaStream> {
    return navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(id ? { deviceId: { exact: id } } : {}) },
    });
  }

  /** chosen: the microphone this person picked before. Without one, a virtual microphone is swapped for a real one. */
  private async choose(chosen: string | null): Promise<MediaStream> {
    if (chosen) {
      try {
        return await this.open(chosen);
      } catch (err) {
        // Unplugged since then: any other will do.
        if ((err as Error)?.name === 'NotAllowedError') throw err;
      }
    }
    const first = await this.open();
    const better = betterMicrophone(first.getAudioTracks()[0]?.label ?? '', await navigator.mediaDevices.enumerateDevices().catch(() => []));
    if (!better) return first;
    try {
      const second = await this.open(better.id);
      first.getTracks().forEach((track) => track.stop());
      return second;
    } catch {
      return first;
    }
  }

  async start(onSound: (pcmBase64: string, level: number) => void, onLost: () => void, chosen: string | null = null): Promise<void> {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || typeof AudioWorkletNode === 'undefined') throw new MicError('insecure');
    try {
      this.ctx = new AudioContext();
      this.stream = await this.choose(chosen);
      if (this.closed) return this.release();
      const track = this.stream.getAudioTracks()[0];
      this.all = listMicrophones(await navigator.mediaDevices.enumerateDevices().catch(() => []));
      const id = track?.getSettings().deviceId ?? '';
      this.current = this.all.find((m) => m.id === id) ?? this.all.find((m) => track?.label.includes(m.name)) ?? { id, name: track?.label ?? '' };
      await this.ctx.audioWorklet.addModule('/agent-mic.js');
      await this.ctx.resume();
      if (this.closed) return this.release();
      const node = new AudioWorkletNode(this.ctx, 'agent-mic', { numberOfOutputs: 0 });
      node.port.onmessage = (e) => {
        if (!this.closed) onSound(toBase64(e.data.pcm), e.data.level);
      };
      this.ctx.createMediaStreamSource(this.stream).connect(node);
      // Unplugged, or taken by a phone call.
      this.stream.getAudioTracks()[0]?.addEventListener('ended', () => {
        if (!this.closed) onLost();
      });
    } catch (err) {
      this.stop();
      const name = (err as Error)?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') throw new MicError('blocked');
      if (name === 'NotFoundError' || name === 'OverconstrainedError') throw new MicError('none');
      throw new MicError('failed');
    }
  }

  stop(): void {
    this.closed = true;
    this.release();
  }

  private release(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}

const VOICE_RATE = 24_000;

export class Voice {
  private ctx: AudioContext;
  private gain: GainNode;
  private meter: AnalyserNode;
  private samples: Float32Array<ArrayBuffer>;
  private playing = new Set<AudioBufferSourceNode>();
  private next = 0;

  /** onQuiet: everything said so far has been heard. */
  constructor(private onQuiet: () => void) {
    this.ctx = new AudioContext({ sampleRate: VOICE_RATE });
    this.gain = this.ctx.createGain();
    this.meter = this.ctx.createAnalyser();
    this.meter.fftSize = 512;
    this.samples = new Float32Array(this.meter.fftSize);
    this.meter.connect(this.gain).connect(this.ctx.destination);
    void this.ctx.resume();
  }

  get speaking(): boolean {
    return this.playing.size > 0;
  }

  play(base64: string): void {
    const sound = pcmToFloat(base64);
    if (!sound.length) return;
    const buffer = this.ctx.createBuffer(1, sound.length, VOICE_RATE);
    buffer.copyToChannel(sound, 0);
    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(this.meter);
    // A little lead at the start of each answer, so uneven network pieces do not crackle.
    this.next = Math.max(this.next, this.ctx.currentTime + (this.speaking ? 0.01 : 0.08));
    node.start(this.next);
    this.next += buffer.duration;
    this.playing.add(node);
    node.onended = () => {
      this.playing.delete(node);
      if (!this.playing.size) this.onQuiet();
    };
  }

  /** The person spoke over the agent: silence at once. */
  hush(): void {
    for (const node of this.playing) {
      node.onended = null;
      try {
        node.stop();
      } catch {}
    }
    const was = this.playing.size > 0;
    this.playing.clear();
    this.next = 0;
    if (was) this.onQuiet();
  }

  setOn(on: boolean): void {
    this.gain.gain.value = on ? 1 : 0;
  }

  wake(): void {
    void this.ctx.resume();
  }

  level(): number {
    if (!this.speaking) return 0;
    this.meter.getFloatTimeDomainData(this.samples);
    let sum = 0;
    for (const v of this.samples) sum += v * v;
    return Math.sqrt(sum / this.samples.length);
  }

  close(): void {
    this.hush();
    void this.ctx.close().catch(() => {});
  }
}
