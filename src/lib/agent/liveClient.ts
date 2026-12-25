/**
 * One Gemini Live conversation over a WebSocket, without React or audio devices. It reconnects by itself with the
 * session handle, and leaves a quiet line before the service cuts it (after 120 seconds without input).
 */
const ENDPOINT =
  'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';

export interface LivePass {
  token: string;
  model: string;
  expiresAt: number;
  /** Another model, with its own limit at Google, for when the first one is full. */
  backup?: { token: string; model: string };
}
export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}
export type LiveEvent =
  | { type: 'ready' }
  | { type: 'audio'; data: string }
  | { type: 'you'; text: string }
  | { type: 'agent'; text: string }
  | { type: 'tool'; call: ToolCall }
  | { type: 'interrupted' }
  | { type: 'turnComplete' }
  | { type: 'reconnecting' }
  /** The backup model took over. needsContext: it knows nothing of the talk so far and must be told. */
  | { type: 'switched'; pass: LivePass; needsContext: boolean }
  | { type: 'closed'; reason: 'expired' | 'lost' | 'busy' };

const MAX_RETRIES = 3;
const SETUP_TIMEOUT_MS = 12_000;

export class LiveClient {
  private ws: WebSocket | null = null;
  private ready = false;
  private stopped = false;
  private retries = 0;
  private handle: string | null;
  private queue: unknown[] = [];
  private setupTimer: ReturnType<typeof setTimeout> | undefined;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;
  /** Tool calls the present conversation still waits for. */
  private asked = new Set<string>();
  private everReady = false;

  constructor(
    private pass: LivePass,
    private onEvent: (e: LiveEvent) => void,
    options: { handle?: string | null; WebSocketImpl?: typeof WebSocket } = {}
  ) {
    this.handle = options.handle ?? null;
    this.WebSocketImpl = options.WebSocketImpl ?? WebSocket;
  }
  private WebSocketImpl: typeof WebSocket;

  /** Lets a later call carry on this conversation. */
  get resumeHandle(): string | null {
    return this.handle;
  }

  connect(): void {
    this.expiryTimer = setTimeout(() => this.finish('expired'), Math.max(0, this.pass.expiresAt - Date.now() - 2_000));
    this.open();
  }

  sendText(text: string): void {
    this.send({ realtimeInput: { text } }, true);
  }
  /** Base64 of 16 kHz, 16-bit mono sound. Dropped while the line is down: old sound is worse than none. */
  sendAudio(data: string): void {
    this.send({ realtimeInput: { audio: { data, mimeType: 'audio/pcm;rate=16000' } } }, false);
  }
  micOff(): void {
    this.send({ realtimeInput: { audioStreamEnd: true } }, false);
  }
  toolResult(call: ToolCall, response: Record<string, unknown>, silent = false): void {
    if (!this.asked.delete(call.id)) return;
    this.send({ toolResponse: { functionResponses: [{ id: call.id, name: call.name, response, ...(silent ? { scheduling: 'SILENT' } : {}) }] } }, true);
  }

  close(): void {
    this.stopped = true;
    clearTimeout(this.setupTimer);
    clearTimeout(this.retryTimer);
    clearTimeout(this.expiryTimer);
    this.queue = [];
    this.dropSocket();
  }

  private finish(reason: 'expired' | 'lost' | 'busy'): void {
    if (this.stopped) return;
    if ((reason === 'busy' || (reason === 'lost' && !this.everReady)) && this.switchToBackup()) return;
    this.close();
    this.onEvent({ type: 'closed', reason });
  }

  private switchToBackup(): boolean {
    const { backup, expiresAt } = this.pass;
    if (!backup || Date.now() > expiresAt - 5_000) return false;
    clearTimeout(this.setupTimer);
    clearTimeout(this.retryTimer);
    this.dropSocket();
    const needsContext = this.everReady || Boolean(this.handle);
    // What waited belonged to the old conversation, unless that one never began.
    if (needsContext) this.queue = [];
    this.pass = { ...backup, expiresAt };
    this.handle = null;
    this.asked.clear();
    this.everReady = false;
    this.retries = 0;
    this.open();
    this.onEvent({ type: 'switched', pass: this.pass, needsContext });
    return true;
  }

  private dropSocket(): void {
    const ws = this.ws;
    this.ws = null;
    this.ready = false;
    if (!ws) return;
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
    try {
      ws.close(1000);
    } catch {}
  }

  private send(message: unknown, keep: boolean): void {
    if (this.stopped) return;
    if (this.ready && this.ws) this.ws.send(JSON.stringify(message));
    else if (keep) this.queue.push(message);
  }

  private open(): void {
    const ws = new this.WebSocketImpl(`${ENDPOINT}?access_token=${encodeURIComponent(this.pass.token)}`);
    this.ws = ws;
    ws.binaryType = 'arraybuffer';
    this.setupTimer = setTimeout(() => this.reconnect(), SETUP_TIMEOUT_MS);
    ws.onopen = () =>
      ws.send(JSON.stringify({ setup: { model: this.pass.model, ...(this.handle ? { sessionResumption: { handle: this.handle } } : {}) } }));
    ws.onmessage = (e) => this.receive(e.data);
    ws.onclose = (e) => {
      // Our Google account's own limit (calls or minutes): trying again at once cannot help.
      if (e?.code === 1011 && /quota|exhausted/i.test(e.reason || '')) this.finish('busy');
      else this.reconnect();
    };
  }

  private reconnect(): void {
    clearTimeout(this.setupTimer);
    this.dropSocket();
    if (this.stopped) return;
    if (Date.now() > this.pass.expiresAt - 5_000) return this.finish('expired');
    // A line that never gave us a handle cannot be picked up again: the token starts only one conversation.
    if (!this.handle || this.retries >= MAX_RETRIES) return this.finish('lost');
    this.onEvent({ type: 'reconnecting' });
    this.retryTimer = setTimeout(() => this.open(), 400 * 2 ** this.retries++);
  }

  private receive(data: unknown): void {
    let m: any;
    try {
      m = JSON.parse(typeof data === 'string' ? data : new TextDecoder().decode(data as ArrayBuffer));
    } catch {
      return;
    }
    if (m.setupComplete) {
      clearTimeout(this.setupTimer);
      this.ready = this.everReady = true;
      this.retries = 0;
      const waiting = this.queue;
      this.queue = [];
      this.onEvent({ type: 'ready' });
      for (const w of waiting) this.send(w, true);
    }
    const update = m.sessionResumptionUpdate;
    if (update?.resumable !== false && typeof update?.newHandle === 'string' && update.newHandle) this.handle = update.newHandle;

    const c = m.serverContent;
    if (c) {
      if (c.interrupted) this.onEvent({ type: 'interrupted' });
      if (c.inputTranscription?.text) this.onEvent({ type: 'you', text: c.inputTranscription.text });
      for (const part of c.modelTurn?.parts ?? []) {
        const sound = part?.inlineData?.data;
        if (typeof sound === 'string' && sound.length > 8) this.onEvent({ type: 'audio', data: sound });
      }
      if (c.outputTranscription?.text) this.onEvent({ type: 'agent', text: c.outputTranscription.text });
      if (c.turnComplete) this.onEvent({ type: 'turnComplete' });
    }
    for (const id of m.toolCallCancellation?.ids ?? []) this.asked.delete(id);
    for (const f of m.toolCall?.functionCalls ?? []) {
      if (typeof f?.id === 'string' && typeof f?.name === 'string') {
        this.asked.add(f.id);
        this.onEvent({ type: 'tool', call: { id: f.id, name: f.name, args: f.args && typeof f.args === 'object' ? f.args : {} } });
      }
    }
    // The service is about to hang up (it does so about once an hour): move to a new line first.
    if (m.goAway) this.reconnect();
  }
}
