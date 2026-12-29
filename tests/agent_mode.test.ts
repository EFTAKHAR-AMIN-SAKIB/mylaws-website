import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import nextConfig from '../next.config';
import { POST as startSession } from '@/app/api/agent/session/route';
import { POST as searchLaw } from '@/app/api/agent/law/route';
import { resetMemoryGuestUsage } from '@/lib/guestLimit';
import { agentInstruction, agentLiveSetup, agentToolDeclarations } from '@/lib/agent/setup';
import { AGENT_TOOLS } from '@/lib/agent/toolNames';
import { applyCaseUpdate, caseFileText, caseItemCount, EMPTY_CASE } from '@/lib/agent/caseFile';
import { betterMicrophone, isVirtualMic, listMicrophones } from '@/lib/agent/microphones';
import { applicationType, buildApplication, describeApplication, withRealDates } from '@/lib/agent/application';
import { namedSections, unmatchedSections } from '@/lib/agent/citations';
import { addCaption, addLawSearch, addTyped, closeAll, finishLawSearch } from '@/lib/agent/transcript';
import { LiveClient, type LiveEvent } from '@/lib/agent/liveClient';
import { pcmToFloat, toBase64 } from '@/lib/agent/audio';
import { DRAFT_CATALOG } from '@/lib/drafts';
import { provisions } from '@/data/legal';

const KEY = 'test-secret-key';
let device = 0;
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new NextRequest(`http://localhost/api/agent/${path}`, {
    method: 'POST',
    headers: { 'x-mylaws-device-id': `agent-test-device-${device}`, 'x-forwarded-for': `10.0.0.${device}`, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

beforeEach(() => {
  device++;
  resetMemoryGuestUsage();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('starting a call', () => {
  const google = (ok = true) => {
    const f = vi.fn(async (..._args: Parameters<typeof fetch>) => new Response(JSON.stringify(ok ? { name: 'auth_tokens/abc' } : { error: {} }), { status: ok ? 200 : 403 }));
    vi.stubGlobal('fetch', f);
    return f;
  };

  it('says so when there is no key, and never calls Google', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    const f = google();
    const res = await startSession(post('session', {}));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'agent_not_configured' });
    expect(f).not.toHaveBeenCalled();
  });

  it('gives a short-lived token with our rules locked in, and never the key', async () => {
    vi.stubEnv('GEMINI_API_KEY', KEY);
    const f = google();
    const res = await startSession(post('session', { language: 'bn' }));
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(text).not.toContain(KEY);
    const body = JSON.parse(text);
    expect(body.token).toBe('auth_tokens/abc');
    expect(body.expiresAt - Date.now()).toBeLessThanOrEqual(15 * 60_000);
    // A second token, for the model that takes over when the first one is full.
    expect(body.backup).toEqual({ token: 'auth_tokens/abc', model: 'models/gemini-4-live' });
    expect(f.mock.calls.map((c) => JSON.parse(String(c[1]?.body)).bidiGenerateContentSetup.model)).toEqual(['models/gemini-live-1', 'models/gemini-4-live']);
    const [url, init] = f.mock.calls[0];
    expect(String(url)).not.toContain(KEY);
    const sent = JSON.parse(String(init?.body));
    expect(sent.uses).toBe(1);
    expect(sent.bidiGenerateContentSetup.systemInstruction.parts[0].text).toContain('find_law');
    expect(sent.bidiGenerateContentSetup.tools[0].functionDeclarations).toHaveLength(5);
  });

  it('stops a guest at the daily limit, on the same device', async () => {
    vi.stubEnv('GEMINI_API_KEY', KEY);
    vi.stubEnv('AGENT_GUEST_DAILY_SESSIONS', '2');
    google();
    expect((await startSession(post('session', {}))).status).toBe(200);
    expect((await startSession(post('session', {}))).status).toBe(200);
    const third = await startSession(post('session', {}));
    expect(third.status).toBe(429);
    expect(await third.json()).toEqual({ error: 'agent_guest_limit' });
  });

  it('caps what the whole site can spend in a day', async () => {
    vi.stubEnv('GEMINI_API_KEY', KEY);
    vi.stubEnv('AGENT_DAILY_TOTAL_SESSIONS', '1');
    google();
    expect((await startSession(post('session', {}))).status).toBe(200);
    device++;
    const next = await startSession(post('session', {}));
    expect(next.status).toBe(503);
    expect(await next.json()).toEqual({ error: 'agent_busy' });
  });

  it('gives the call back when Google refuses', async () => {
    vi.stubEnv('GEMINI_API_KEY', KEY);
    vi.stubEnv('AGENT_GUEST_DAILY_SESSIONS', '1');
    google(false);
    expect((await startSession(post('session', {}))).status).toBe(502);
    google(true);
    expect((await startSession(post('session', {}))).status).toBe(200);
  });

  it('refuses a bad sign-in', async () => {
    vi.stubEnv('GEMINI_API_KEY', KEY);
    google();
    expect((await startSession(post('session', {}, { authorization: 'Bearer nonsense' }))).status).toBe(401);
  });
});

describe('the law search', () => {
  it('returns real sections, steps and the right application', async () => {
    const res = await searchLaw(post('law', { problem: 'আমার মালিক দুই মাসের বেতন দেয় না', language: 'bn' }));
    const data = await res.json();
    const ids = data.law.sections.map((x: { law_id: string }) => x.law_id);
    expect(ids).toContain('labour-123');
    expect(ids.every((id: string) => provisions.some((p) => p.id === id))).toBe(true);
    expect(data.law.application.type).toBe('dife');
    expect(data.law.next_steps.length).toBeGreaterThan(0);
  });
  it('brings the section that a next step names', async () => {
    for (const [problem, language] of [['বাসে একজন হাত থেকে মোবাইল টান দিয়ে নিয়ে গেছে', 'bn'], ['Someone pulled my phone from my hand on the bus yesterday', 'en']] as const) {
      const data = await (await searchLaw(post('law', { problem, language }))).json();
      expect(data.law.next_steps.join(' ')).toMatch(/154|১৫৪/);
      expect(data.provisions.map((p: { id: string }) => p.id)).toEqual(expect.arrayContaining(['penal-390', 'crpc-154']));
    }
  });

  it('finds nothing for the weather and tells the agent not to state law', async () => {
    const data = await (await searchLaw(post('law', { problem: 'আজকের আবহাওয়া কেমন' }))).json();
    expect(data.law.sections).toEqual([]);
    expect(data.law.note).toContain('Do not state any law');
  });
  it('flags danger', async () => {
    const data = await (await searchLaw(post('law', { problem: 'সে এখনই আমাকে ছুরি নিয়ে মারতে আসছে' }))).json();
    expect(data.urgent).toBe('danger');
  });
  it('refuses an empty or broken request', async () => {
    expect((await searchLaw(post('law', { problem: '  ' }))).status).toBe(400);
    expect((await searchLaw(post('law', '{'))).status).toBe(400);
  });
});

describe('what the agent is told', () => {
  it('keeps the safety rules in both languages', () => {
    for (const lang of ['bn', 'en'] as const) {
      const text = agentInstruction(lang, new Date('2026-12-25T20:00:00Z'));
      expect(text).toContain('Saturday 26 December 2026'.replace('Saturday ', '')); // already the 26th in Dhaka
      expect(text).toContain('You are not a lawyer');
      expect(text).toContain('999');
      expect(text).toContain('16699');
      expect(text).toMatch(/Never ask for an NID/);
      expect(text).not.toMatch(/AI lawyer/i);
    }
  });
  it('waits for the law, but not for its own note-taking', () => {
    const behavior = Object.fromEntries(agentToolDeclarations('bn').map((d) => [d.name, d.behavior]));
    expect(behavior.find_law).toBe('BLOCKING');
    expect(behavior.prepare_application).toBe('BLOCKING');
    expect(behavior.update_case_file).toBe('NON_BLOCKING');
  });
  it('declares exactly the tools the browser can run', () => {
    expect(agentToolDeclarations('bn').map((d) => d.name).sort()).toEqual(Object.values(AGENT_TOOLS).sort());
    expect(agentLiveSetup('bn').generationConfig.speechConfig.languageCode).toBe('bn-BD');
  });
});

describe('the case file', () => {
  it('adds, corrects and never takes a law the search did not return', () => {
    let f = applyCaseUpdate(EMPTY_CASE, { title: 'বকেয়া বেতন', facts: [{ label: 'মাস', value: 'দুই' }], papers: [{ name: 'আইডি কার্ড', have: false }], law_ids: ['labour-123', 'made-up-9'] }, new Set(['labour-123']));
    f = applyCaseUpdate(f, { facts: [{ label: 'মাস', value: 'তিন' }], papers: [{ name: 'আইডি কার্ড', have: true }], next_steps: ['ক', 'খ', 'গ', 'ঘ', 'ঙ'] }, new Set());
    expect(f.facts).toEqual([{ label: 'মাস', value: 'তিন' }]);
    expect(f.papers).toEqual([{ name: 'আইডি কার্ড', have: true }]);
    expect(f.lawIds).toEqual(['labour-123']);
    expect(f.nextSteps).toHaveLength(4);
    expect(f.title).toBe('বকেয়া বেতন');
    expect(caseItemCount(f)).toBe(7);
    expect(caseFileText(f, 'bn', () => 'শ্রম আইন, ধারা ১২৩')).toContain('মাস: তিন');
  });
  it('ignores broken input', () => {
    const f = applyCaseUpdate(EMPTY_CASE, { title: 5, facts: 'x', papers: [null, {}], dates: [{ what: 'a' }], law_ids: {}, next_steps: [1] }, new Set());
    expect(f).toEqual(EMPTY_CASE);
  });
});

describe('the application', () => {
  it('can describe and build every application in the list', () => {
    for (const d of DRAFT_CATALOG) {
      expect(applicationType(d.id)).toBe(d.id);
      const info = describeApplication(d.id, 'bn');
      expect(info.fields.length).toBeGreaterThan(2);
      expect(info.fields.some((f) => f.key === 'recipient' || f.key === 'applicationDate')).toBe(false);
      expect(buildApplication(d.id, []).missing).toContain('name');
    }
    expect(applicationType('nope')).toBeNull();
  });
  it('keeps earlier answers, drops unknown keys and unknown choices', () => {
    const first = buildApplication('gd', [{ key: 'name', value: 'রহিমা' }, { key: 'hack', value: 'x' }, { key: 'gdKind', value: 'not-a-choice' }]);
    expect(first.values.name).toBe('রহিমা');
    expect(first.values).not.toHaveProperty('hack');
    expect(first.values).not.toHaveProperty('gdKind');
    const second = buildApplication('gd', [{ key: 'contact', value: '01700000000' }], first.values);
    expect(second.values.name).toBe('রহিমা');
    expect(second.missing).not.toContain('contact');
    expect(second.missing).toContain('address');
  });
  it('never asks the agent for NID numbers and checks conditional GD fields only when active', () => {
    const info = describeApplication('gd', 'bn');
    expect(info.fields.some((f) => f.key === 'nidNumber')).toBe(false);
    expect(info.fields.some((f) => f.key === 'recipient' || f.key === 'applicationDate')).toBe(false);
    const mobile = buildApplication('gd', [{ key: 'gdKind', value: 'lost_mobile' }]);
    expect(mobile.missing).toEqual(expect.arrayContaining(['phoneBrandModel', 'phoneImei1']));
    const threat = buildApplication('gd', [{ key: 'gdKind', value: 'threat' }]);
    expect(threat.missing).not.toContain('phoneBrandModel');
    expect(threat.missing).not.toContain('phoneImei1');
  });
});

describe('choosing the microphone', () => {
  const mic = (deviceId: string, label: string) => ({ deviceId, label, kind: 'audioinput' as const });
  const pc = [mic('default', 'Default - Microphone (Realtek(R) Audio)'), mic('communications', 'Communications - Microphone (Realtek(R) Audio)'), mic('c', 'Microphone (Camo)'), mic('u', 'USB Mic (046d:0825)'), mic('r', 'Microphone (Realtek(R) Audio)')];
  it('leaves a virtual microphone for the real one the computer uses', () => {
    expect(betterMicrophone('Microphone (Camo)', pc)).toEqual({ id: 'r', name: 'Microphone (Realtek(R) Audio)' });
    expect(betterMicrophone('Microphone (Realtek(R) Audio)', pc)).toBeNull();
    expect(betterMicrophone('Microphone (Camo)', [mic('c', 'Microphone (Camo)')])).toBeNull();
  });
  it('lists each microphone once, by a plain name', () => {
    expect(listMicrophones(pc).map((m) => m.name)).toEqual(['Microphone (Camo)', 'USB Mic', 'Microphone (Realtek(R) Audio)']);
    expect(['Headset (Camouflage Buds)', 'iPhone Microphone', 'Camo Microphone'].map(isVirtualMic)).toEqual([false, false, true]);
  });
});

describe('dates in the application', () => {
  it('turns today and yesterday into dates, by Bangladesh time', () => {
    const now = Date.parse('2026-12-25T20:00:00Z'); // the 26th in Dhaka
    expect(withRealDates('গতকাল সন্ধ্যা ৭টা', now)).toMatch(/^২৫ ডিসেম্বর,? ২০২৬ সন্ধ্যা ৭টা$/);
    expect(withRealDates('আজ সকালে', now)).toMatch(/^২৬ ডিসেম্বর/);
    expect(withRealDates('2026-12-24T19:00:00', now)).toMatch(/^২৪ ডিসেম্বর,? ২০২৬, সন্ধ্যা ৭:০০$/);
    expect(withRealDates('2026-12-24', now)).toMatch(/^২৪ ডিসেম্বর,? ২০২৬$/);
    expect(withRealDates('ফোন 01700-000000, কেস 2026-99-99', now)).toBe('ফোন 01700-000000, কেস 2026-99-99');
    expect(withRealDates('সমাজের লোকজন', now)).toBe('সমাজের লোকজন');
    expect(withRealDates('গতকাল (২৪ ডিসেম্বর)', now)).toBe('গতকাল (২৪ ডিসেম্বর)');
  });
});

describe('sections the agent named', () => {
  it('finds them for the case file, and leaves out a number two laws share', () => {
    const law = (id: string, section: string) => ({ id, section }) as unknown as Parameters<typeof namedSections>[1][number];
    const found = [law('a', 'Section 123'), law('b', 'Section 124A'), law('c', 'Section 10'), law('d', 'Section 10')];
    expect(namedSections('শ্রম আইনের ১২৩ ধারা আর ধারা ১২৪ক', found).sort()).toEqual(['a', 'b']);
    expect(namedSections('১০ ধারা', found)).toEqual([]);
    expect(namedSections('সাত দিনের মধ্যে', found)).toEqual([]);
  });
});

it('keeps two spoken sentences apart', () => {
  expect(addCaption(addCaption([], 'agent', 'দেখছি।'), 'agent', 'আইনে আছে').at(-1)?.text).toBe('দেখছি। আইনে আছে');
  // The voice sometimes starts its sentence again after a look at its tools.
  const again = ['আপনার দেওয়া তথ্যের ', ' আপনার দেওয়া', ' তথ্যের ভিত্তিতে তৈরি। ', 'ধীরে ধীরে পড়ুন।'];
  expect(again.reduce((l, piece) => addCaption(l, 'agent', piece), [] as ReturnType<typeof addCaption>).at(-1)?.text).toBe('আপনার দেওয়া তথ্যের ভিত্তিতে তৈরি। ধীরে ধীরে পড়ুন।');
  expect(addCaption([], 'you', 'না না না না না ').at(-1)?.text).toBe('না না না না না ');
});

describe('the year in a date', () => {
  const now = Date.parse('2026-12-25T15:00:00Z');
  it('corrects last year when the person never said it', () => {
    expect(withRealDates('2025-12-24 19:00', now, 'গতকাল হারিয়েছে')).toMatch(/^২৪ ডিসেম্বর,? ২০২৬, সন্ধ্যা/);
    expect(withRealDates('২৪ ডিসেম্বর ২০২৫', now)).toBe('২৪ ডিসেম্বর ২০২৬');
    expect(withRealDates('২০২৬-১২-২৪ সন্ধ্যা ৭:০০ টা', now)).toMatch(/^২৪ ডিসেম্বর,? ২০২৬ সন্ধ্যা ৭:০০ টা$/);
  });
  it('keeps it when the person said it, or when this year would be in the future', () => {
    expect(withRealDates('২৪ ডিসেম্বর ২০২৫', now, '২০২৫ সালে')).toBe('২৪ ডিসেম্বর ২০২৫');
    expect(withRealDates('১০ মার্চ ২০২৫', now, 'গত বছর মার্চে')).toBe('১০ মার্চ ২০২৫');
    expect(withRealDates('২৮ ডিসেম্বর ২০২৫', now)).toBe('২৮ ডিসেম্বর ২০২৫');
    expect(withRealDates('১০ মার্চ ২০২৩', now)).toBe('১০ মার্চ ২০২৩');
  });
});

describe('section numbers that were said', () => {
  const found = provisions.filter((p) => p.id === 'labour-123');
  it('matches what was found, in Bangla and English digits', () => {
    expect(unmatchedSections('শ্রম আইনের ধারা ১২৩ বলে', found)).toEqual([]);
    expect(unmatchedSections('Section 123 says', found)).toEqual([]);
  });
  it('reports a number from nowhere', () => {
    expect(unmatchedSections('দণ্ডবিধির ৪২০ ধারা অনুযায়ী', found)).toEqual(['420']);
    expect(unmatchedSections('সাত দিনের মধ্যে', found)).toEqual([]);
  });
});

describe('captions', () => {
  it('puts a late caption of the person above the answer', () => {
    let l = addCaption([], 'agent', 'শুনে খারাপ লাগছে');
    l = addCaption(l, 'you', 'বেতন ');
    l = addCaption(l, 'you', 'পাইনি');
    expect(l.map((e) => e.text)).toEqual(['বেতন পাইনি', 'শুনে খারাপ লাগছে']);
    l = closeAll(l);
    l = addCaption(l, 'you', 'আচ্ছা');
    expect(l.map((e) => e.who)).toEqual(['you', 'agent', 'you']);
  });
  it('shows a search and its result, and ends one that never finished', () => {
    const s = addLawSearch(addTyped([], 'বেতন'));
    expect(finishLawSearch(s.list, s.id, ['labour-123'])[1].lawIds).toEqual(['labour-123']);
    expect(closeAll(s.list)[1].lawIds).toEqual([]);
  });
});

describe('the live line', () => {
  class FakeSocket {
    static all: FakeSocket[] = [];
    sent: any[] = [];
    onopen?: () => void;
    onmessage?: (e: { data: unknown }) => void;
    onclose?: (e?: { code: number; reason: string }) => void;
    constructor(public url: string) {
      FakeSocket.all.push(this);
    }
    send(x: string) {
      this.sent.push(JSON.parse(x));
    }
    close() {}
    say(m: unknown) {
      this.onmessage?.({ data: new TextEncoder().encode(JSON.stringify(m)).buffer });
    }
  }
  const FULL = { code: 1011, reason: 'You exceeded your current quota' };
  const start = (minutes = 15, extra: { backup?: { token: string; model: string }; handle?: string } = {}) => {
    vi.useFakeTimers();
    FakeSocket.all = [];
    const events: LiveEvent[] = [];
    const client = new LiveClient({ token: 'auth_tokens/a b', model: 'models/x', expiresAt: Date.now() + minutes * 60_000, backup: extra.backup }, (e) => events.push(e), {
      handle: extra.handle,
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    });
    client.connect();
    FakeSocket.all[0].onopen?.();
    return { client, events, types: () => events.map((e) => e.type) };
  };

  it('waits until it is ready, then sends what was typed but not old sound', () => {
    const { client, types } = start();
    client.sendText('হ্যালো');
    client.sendAudio('AAAA');
    const s = FakeSocket.all[0];
    expect(s.url).toContain('access_token=auth_tokens%2Fa%20b');
    expect(s.sent).toEqual([{ setup: { model: 'models/x' } }]);
    s.say({ setupComplete: {} });
    expect(s.sent[1]).toEqual({ realtimeInput: { text: 'হ্যালো' } });
    expect(s.sent).toHaveLength(2);
    expect(types()).toEqual(['ready']);
  });

  it('picks the talk up again with the handle after the line drops', () => {
    const { events, types } = start();
    FakeSocket.all[0].say({ setupComplete: {} });
    FakeSocket.all[0].say({ sessionResumptionUpdate: { newHandle: 'h1', resumable: true } });
    FakeSocket.all[0].onclose?.();
    vi.advanceTimersByTime(500);
    FakeSocket.all[1].onopen?.();
    expect(FakeSocket.all[1].sent[0].setup.sessionResumption).toEqual({ handle: 'h1' });
    FakeSocket.all[1].say({ setupComplete: {} });
    expect(types()).toEqual(['ready', 'reconnecting', 'ready']);
    expect(events.at(-1)?.type).toBe('ready');
  });

  it('gives up when it cannot be picked up, and stops at the time limit', () => {
    const a = start();
    FakeSocket.all[0].onclose?.();
    expect(a.events).toEqual([{ type: 'closed', reason: 'lost' }]);
    const b = start(2);
    FakeSocket.all[0].say({ setupComplete: {} });
    vi.advanceTimersByTime(2 * 60_000);
    expect(b.events.at(-1)).toEqual({ type: 'closed', reason: 'expired' });
  });

  it('says the line is busy when our Google limit is reached, without trying again', () => {
    const { events } = start();
    FakeSocket.all[0].onclose?.({ code: 1011, reason: 'You exceeded your current quota, please check your plan' });
    expect(events).toEqual([{ type: 'closed', reason: 'busy' }]);
    vi.advanceTimersByTime(5_000);
    expect(FakeSocket.all).toHaveLength(1);
  });

  const backup = { token: 'auth_tokens/two', model: 'models/y' };
  it('moves to the backup model when the first is full, with what was waiting', () => {
    const { client, events, types } = start(15, { backup });
    client.sendText('হ্যালো');
    FakeSocket.all[0].onclose?.(FULL);
    const s = FakeSocket.all[1];
    expect(s.url).toContain('two');
    s.onopen?.();
    s.say({ setupComplete: {} });
    expect(s.sent).toEqual([{ setup: { model: 'models/y' } }, { realtimeInput: { text: 'হ্যালো' } }]);
    expect(types()).toEqual(['switched', 'ready']);
    expect(events[0]).toMatchObject({ needsContext: false, pass: { model: 'models/y' } });
    s.onclose?.(FULL);
    expect(events.at(-1)).toEqual({ type: 'closed', reason: 'busy' });
    expect(FakeSocket.all).toHaveLength(2);
  });
  it('moves over in the middle of a talk, and leaves the old talk behind', () => {
    const { client, events } = start(15, { backup });
    const a = FakeSocket.all[0];
    a.say({ setupComplete: {} });
    a.say({ sessionResumptionUpdate: { newHandle: 'h1' } });
    a.say({ toolCall: { functionCalls: [{ id: '1', name: 'find_law' }] } });
    a.onclose?.(FULL);
    expect(events.at(-1)).toMatchObject({ type: 'switched', needsContext: true });
    client.sendText('এ পর্যন্ত যা হলো');
    for (const e of events) if (e.type === 'tool') client.toolResult(e.call, { ok: true });
    const b = FakeSocket.all[1];
    b.onopen?.();
    b.say({ setupComplete: {} });
    expect(b.sent).toEqual([{ setup: { model: 'models/y' } }, { realtimeInput: { text: 'এ পর্যন্ত যা হলো' } }]);
  });
  it('asks for the talk again when a picked-up talk moves to the backup', () => {
    const { events } = start(15, { backup, handle: 'h1' });
    FakeSocket.all[0].onclose?.(FULL);
    expect(events[0]).toMatchObject({ type: 'switched', needsContext: true });
  });

  it('does not answer a tool call that was cancelled', () => {
    const { client, events } = start();
    const s = FakeSocket.all[0];
    s.say({ setupComplete: {} });
    s.say({ toolCall: { functionCalls: [{ id: '1', name: 'find_law', args: { problem: 'x' } }, { id: '2', name: 'find_law' }] } });
    s.say({ toolCallCancellation: { ids: ['1'] } });
    for (const e of events) if (e.type === 'tool') client.toolResult(e.call, { ok: true });
    expect(s.sent.slice(1).map((m) => m.toolResponse.functionResponses[0].id)).toEqual(['2']);
  });
});

describe('sound and page settings', () => {
  it('reads 16-bit sound', () => {
    const f = pcmToFloat(toBase64(new Int16Array([0, 16384, -32768]).buffer));
    expect([...f]).toEqual([0, 0.5, -1]);
  });
  it('lets only our own pages use the microphone, and allows the live line', async () => {
    const all = (await nextConfig.headers!()).flatMap((h) => h.headers);
    expect(all.find((h) => h.key === 'Permissions-Policy')?.value).toBe('camera=(), microphone=(self), geolocation=()');
    expect(all.find((h) => h.key.startsWith('Content-Security-Policy'))?.value).toContain('wss://generativelanguage.googleapis.com');
  });
});
