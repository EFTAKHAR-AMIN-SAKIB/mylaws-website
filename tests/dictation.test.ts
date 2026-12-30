import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/dictate/route';
import { POST as LIVE } from '@/app/api/dictate/live/route';
import { LiveLine } from '@/lib/dictation/liveLine';
import { isOurWav, readTranscript } from '@/lib/dictation/transcribe';
import { fromBase64, joinWords, MAX_SECONDS, MAX_WAV_BYTES, wavOf } from '@/lib/dictation/wav';
import { resetMemoryGuestUsage } from '@/lib/guestLimit';

const WAV = wavOf([new Uint8Array(640), new Uint8Array(640)]);
const SAID = 'আমার বেতন ২৫ হাজার টাকা';
const google = (text: string) => ({ status: 'completed', steps: [{ type: 'model_output', content: [{ type: 'text', text }] }] });

let device = 0;
let logged: string[] = [];
const post = (body: BodyInit, lang = 'bn', headers: Record<string, string> = {}) =>
  POST(
    new NextRequest(`http://localhost/api/dictate?lang=${lang}`, {
      method: 'POST',
      headers: { 'x-mylaws-device-id': `dictate-test-device-${device}`, 'x-forwarded-for': `10.8.0.${device}`, 'content-type': 'audio/wav', ...headers },
      body,
    })
  );
const answers = (...list: Array<{ status?: number; body?: unknown }>) => {
  const f = vi.fn(async (..._args: Parameters<typeof fetch>) => {
    const { status = 200, body } = list.length > 1 ? list.shift()! : list[0];
    return new Response(JSON.stringify(body ?? {}), { status });
  });
  vi.stubGlobal('fetch', f);
  return f;
};

beforeEach(() => {
  device++;
  logged = [];
  resetMemoryGuestUsage();
  vi.stubEnv('GEMINI_API_KEY', 'test-google-key');
  vi.stubEnv('GEMINI_LIVE_API_KEY', '');
  for (const how of ['log', 'warn', 'error'] as const) vi.spyOn(console, how).mockImplementation((...a) => void logged.push(a.map(String).join(' ')));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('voice typing on the website', () => {
  it('gives the words back, asks Google to keep nothing, and logs none of them', async () => {
    const f = answers({ body: google(` ${SAID} `) });
    const res = await post(WAV);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect(await res.json()).toEqual({ text: SAID.normalize('NFC') });
    const sent = JSON.parse(String(f.mock.calls[0][1]?.body));
    expect(sent.store).toBe(false);
    expect(sent.generation_config.transcription_config.language_codes[0]).toBe('bn-BD');
    expect(String(f.mock.calls[0][0])).not.toContain('test-google-key');
    expect(logged.join('\n')).not.toContain('বেতন');
  });

  it('puts English first when the person speaks English', async () => {
    const f = answers({ body: google('My salary') });
    await post(WAV, 'en');
    expect(JSON.parse(String(f.mock.calls[0][1]?.body)).generation_config.transcription_config.language_codes[0]).toBe('en-US');
  });

  it('goes to the second model when the first has no room', async () => {
    const f = answers({ status: 429 }, { body: google(SAID) });
    expect((await post(WAV)).status).toBe(200);
    expect(f.mock.calls.map((c) => JSON.parse(String(c[1]?.body)).model)).toEqual(['gemini-transcribe-1', 'gemini-3.5-transcribe']);
  });

  it('says when it is down, and a failure uses up none of the day', async () => {
    vi.stubEnv('DICTATION_GUEST_DAILY', '1');
    answers({ status: 500 });
    expect((await post(WAV)).status).toBe(502);
    answers({ body: google(SAID) });
    expect((await post(WAV)).status).toBe(200);
    const over = await post(WAV);
    expect(over.status).toBe(429);
    expect(await over.json()).toEqual({ error: 'daily_limit' });
  });

  it('silence is an empty text, not an error', async () => {
    answers({ body: { status: 'completed' } });
    expect(await (await post(WAV)).json()).toEqual({ text: '' });
    expect(readTranscript({ status: 'failed' })).toBeNull();
    expect(readTranscript({})).toBeNull();
  });

  it('refuses anything that is not our own sound file, before Google hears it', async () => {
    const f = answers({ body: google(SAID) });
    expect((await post('hello')).status).toBe(400);
    expect((await post(new Uint8Array(MAX_WAV_BYTES + 1))).status).toBe(413);
    expect(f).not.toHaveBeenCalled();
    vi.stubEnv('GEMINI_API_KEY', '');
    expect((await post(WAV)).status).toBe(503);
  });

  it('the longest dictation fits in one request', () => {
    expect(44 + MAX_SECONDS * 32_000).toBeLessThan(MAX_WAV_BYTES);
    expect(isOurWav(WAV)).toBe(true);
    expect([...fromBase64('AQID')]).toEqual([1, 2, 3]);
  });

  it('spoken words go behind the typed ones', () => {
    expect(joinWords('', 'বেতন')).toBe('বেতন');
    expect(joinWords('আমার ', ' বেতন')).toBe('আমার বেতন');
  });
});

describe('words while speaking', () => {
  class FakeSocket {
    static last: FakeSocket;
    sent: any[] = [];
    onopen: (() => void) | null = null;
    onmessage: ((e: { data: string }) => void) | null = null;
    onclose: (() => void) | null = null;
    constructor(public url: string) {
      FakeSocket.last = this;
    }
    send(s: string) {
      this.sent.push(JSON.parse(s));
    }
    close() {}
    says(m: unknown) {
      this.onmessage?.({ data: JSON.stringify(m) });
    }
  }
  const line = () => {
    const seen: string[] = [];
    const l = new LiveLine((t) => seen.push(t), FakeSocket as unknown as typeof WebSocket);
    l.add('AAA');
    l.connect({ token: 'tok', model: 'models/x' });
    FakeSocket.last.onopen?.();
    return { l, seen, ws: FakeSocket.last };
  };
  const guess = (text: string) => ({ serverContent: { interimInputTranscription: { text } } });
  const sure = (text: string) => ({ serverContent: { inputTranscription: { text } } });

  it('sends what was said before the line was up, corrects guesses, and keeps finished sentences', async () => {
    const { l, seen, ws } = line();
    expect(ws.sent).toHaveLength(1);
    ws.says({ setupComplete: {} });
    l.add('BBB');
    await new Promise((r) => setTimeout(r, 100));
    expect(ws.sent.slice(1).map((m) => m.realtimeInput.audio.data)).toEqual(['AAA', 'BBB']);
    expect(ws.sent[1].realtimeInput.audio.data).toBe('AAA');
    ws.says(guess('আমার'));
    ws.says(guess('আমার বেতন'));
    ws.says(sure('আমার বেতন বাকি।'));
    ws.says(guess('তিন'));
    const done = l.finish();
    expect(ws.sent.at(-1)).toEqual({ realtimeInput: { audioStreamEnd: true } });
    ws.says(sure('তিন মাস।'));
    ws.says({ serverContent: { generationComplete: true } });
    expect(await done).toBe('আমার বেতন বাকি। তিন মাস।');
    expect(seen).toEqual(['আমার', 'আমার বেতন', 'আমার বেতন বাকি।', 'আমার বেতন বাকি। তিন', 'আমার বেতন বাকি। তিন মাস।']);
  });

  it('exposes settled and draft parts separately for live word-landing motion', async () => {
    const partsSeen: Array<{ settled: string; draft: string }> = [];
    const l = new LiveLine((_text, parts) => partsSeen.push(parts), FakeSocket as unknown as typeof WebSocket);
    l.connect({ token: 'tok', model: 'models/x' });
    const ws = FakeSocket.last;
    ws.onopen?.();
    ws.says({ setupComplete: {} });
    ws.says(guess('আমার'));
    expect(l.settledText).toBe('');
    expect(l.draftText).toBe('আমার');
    ws.says(sure('আমার বেতন বাকি।'));
    expect(l.settledText).toBe('আমার বেতন বাকি।');
    expect(l.draftText).toBe('');
    ws.says(guess('তিন'));
    expect(l.settledText).toBe('আমার বেতন বাকি।');
    expect(l.draftText).toBe('তিন');
    expect(partsSeen).toEqual([
      { settled: '', draft: 'আমার' },
      { settled: 'আমার বেতন বাকি।', draft: '' },
      { settled: 'আমার বেতন বাকি।', draft: 'তিন' },
    ]);
    l.close();
  });

  it('a word said just before stopping is kept, also when it comes late', async () => {
    vi.useFakeTimers();
    try {
      const { l, ws } = line();
      ws.says({ setupComplete: {} });
      ws.says(sure('আমার বেতন বাকি।'));
      let said: string | null | undefined;
      void l.finish().then((t) => (said = t));
      await vi.advanceTimersByTimeAsync(800);
      ws.says(guess('তিন'));
      await vi.advanceTimersByTimeAsync(400);
      expect(said).toBeUndefined();
      ws.says(sure('তিন মাস।'));
      ws.says({ serverContent: { generationComplete: true } });
      await vi.advanceTimersByTimeAsync(0);
      expect(said).toBe('আমার বেতন বাকি। তিন মাস।');

      const quiet = line();
      quiet.ws.says({ setupComplete: {} });
      quiet.ws.says(sure('শেষ।'));
      let end: string | null | undefined;
      void quiet.l.finish().then((t) => (end = t));
      await vi.advanceTimersByTimeAsync(1_000);
      expect(end).toBe('শেষ।');
    } finally {
      vi.useRealTimers();
    }
  });

  it('a line that broke, or never came up, gives nothing, so the recording is used', async () => {
    const a = line();
    a.ws.says({ setupComplete: {} });
    a.ws.says(guess('আমার'));
    a.ws.onclose?.();
    expect(await a.l.finish()).toBeNull();
    expect(await line().l.finish()).toBeNull();
  });

  const live = () =>
    LIVE(new NextRequest('http://localhost/api/dictate/live?lang=bn', { method: 'POST', headers: { 'x-mylaws-device-id': `dictate-live-device-${device}`, 'x-forwarded-for': `10.9.0.${device}` } }));

  it('the pass is good only for writing out speech, and does not carry the key', async () => {
    const f = answers({ body: { name: 'auth_tokens/one' } });
    const res = await live();
    expect(await res.json()).toEqual({ token: 'auth_tokens/one', model: 'models/gemini-transcribe-live-1' });
    const sent = JSON.parse(String(f.mock.calls[0][1]?.body));
    expect(sent.uses).toBe(1);
    expect(sent.bidiGenerateContentSetup.generationConfig.responseModalities).toEqual(['TEXT']);
  });

  it('a refused pass uses up none of the day', async () => {
    vi.stubEnv('DICTATION_GUEST_DAILY', '1');
    answers({ status: 429 });
    expect((await live()).status).toBe(502);
    answers({ body: { name: 'auth_tokens/one' } });
    expect((await live()).status).toBe(200);
    expect((await live()).status).toBe(429);
  });
});
