/**
 * Words while the person is still speaking: a one-way line from the browser to Google's live transcription.
 * It never tries again; when it fails, the recording is written out the slower way.
 */
const ENDPOINT =
  'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';
/** Google's last words come about 0.2 s after the sound ends. */
const LAST_WORDS_MS = 2_500;
/** With no words on their way for this long after the sound ends, there are none left. */
const NO_MORE_MS = 1_000;
/** Pieces are 40 ms long. What waited goes out four times as fast as speech: all at once, Google repeats words. */
const CATCH_UP = 4;

export interface LiveTranscriptParts {
  settled: string;
  draft: string;
}

export class LiveLine {
  private ws: WebSocket | null = null;
  private ready = false;
  private broken = false;
  private waiting: string[] = [];
  private pump: ReturnType<typeof setInterval> | undefined;
  private settled = '';
  private draft = '';
  private whole: (() => void) | null = null;

  constructor(private onWords: (text: string, parts: LiveTranscriptParts) => void, private WebSocketImpl: typeof WebSocket = WebSocket) {}

  get text(): string {
    return [this.settled, this.draft].filter(Boolean).join(' ');
  }

  get settledText(): string {
    return this.settled;
  }

  get draftText(): string {
    return this.draft;
  }

  connect(pass: { token: string; model: string }): void {
    if (this.broken) return;
    const ws = new this.WebSocketImpl(`${ENDPOINT}?access_token=${encodeURIComponent(pass.token)}`);
    this.ws = ws;
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => ws.send(JSON.stringify({ setup: { model: pass.model } }));
    ws.onmessage = (e) => this.receive(e.data);
    ws.onclose = () => this.fail();
  }

  /** Base64 of 16 kHz, 16-bit mono. What is said before the line is up waits for it. */
  add(sound: string): void {
    if (this.broken) return;
    if (this.ready && !this.waiting.length) this.send(sound);
    else this.waiting.push(sound);
  }

  /** The words said, or null when the line did not hear all of it. */
  async finish(): Promise<string | null> {
    if (!this.broken && this.ready) {
      this.waiting.splice(0).forEach((s) => this.send(s));
      this.ws?.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
      await new Promise<void>((done) => {
        const timer = setTimeout(done, LAST_WORDS_MS);
        this.whole = () => {
          clearTimeout(timer);
          done();
        };
        // Looked at again when the time is up: a word said just before stopping may have begun to arrive.
        if (!this.draft && this.settled) setTimeout(() => !this.draft && this.whole?.(), NO_MORE_MS);
      });
    }
    const said = this.ready && !this.broken ? this.text : null;
    this.close();
    return said || null;
  }

  fail(): void {
    this.broken = true;
    this.waiting = [];
    this.whole?.();
    this.close();
  }

  close(): void {
    clearInterval(this.pump);
    const ws = this.ws;
    this.ws = null;
    if (!ws) return;
    ws.onopen = ws.onmessage = ws.onclose = null;
    try {
      ws.close(1000);
    } catch {}
  }

  private send(data: string): void {
    this.ws?.send(JSON.stringify({ realtimeInput: { audio: { data, mimeType: 'audio/pcm;rate=16000' } } }));
  }

  private receive(data: unknown): void {
    let m: any;
    try {
      m = JSON.parse(typeof data === 'string' ? data : new TextDecoder().decode(data as ArrayBuffer));
    } catch {
      return;
    }
    if (m.setupComplete) {
      this.ready = true;
      this.pump = setInterval(() => {
        this.waiting.splice(0, CATCH_UP).forEach((s) => this.send(s));
        if (!this.waiting.length) clearInterval(this.pump);
      }, 40);
    }
    const c = m.serverContent;
    const guess = c?.interimInputTranscription?.text;
    const sure = c?.inputTranscription?.text;
    if (typeof guess === 'string') this.draft = guess.normalize('NFC').trim();
    if (typeof sure === 'string') {
      this.settled = [this.settled, sure.normalize('NFC').trim()].filter(Boolean).join(' ');
      this.draft = '';
    }
    if (typeof guess === 'string' || typeof sure === 'string') {
      this.onWords(this.text, { settled: this.settled, draft: this.draft });
    }
    if (c?.generationComplete || c?.turnComplete) this.whole?.();
  }
}
