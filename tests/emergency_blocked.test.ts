/**
 * A message about danger or self-harm gets the 999 guidance even when its sender is refused: guest limit, account
 * quota, expired session, too many requests. No model call, no quota. (The page shows the same text before it sends.)
 */
import fs from 'node:fs';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const state = vi.hoisted(() => ({ guest: 'reserved', quota: 'reserved', withinLimits: true, spent: 0 }));

vi.mock('@/lib/userDb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/userDb')>();
  return {
    ...actual,
    verifyFirebaseToken: vi.fn(async (token: string) =>
      token === 'good' ? { uid: 'member_1', email: null, displayName: null } : null
    ),
    getUserQuotaStatus: vi.fn(async () => ({ dailyLimit: 30, usedToday: 0, remaining: 30, canQuery: true })),
    reserveQuota: vi.fn(async () => {
      if (state.quota === 'exceeded') {
        return { status: 'exceeded', quota: { dailyLimit: 30, usedToday: 30, remaining: 0, canQuery: false } };
      }
      state.spent += 1;
      return { status: 'reserved', day: '2026-12-24', quota: { dailyLimit: 30, usedToday: 1, remaining: 29, canQuery: true } };
    }),
    refundQuota: vi.fn(async () => true),
    recordQuery: vi.fn(async () => undefined),
  };
});
vi.mock('@/lib/guestLimit', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/guestLimit')>();
  return {
    ...actual,
    reserveGuestQuota: vi.fn(async () => {
      if (state.guest !== 'reserved') return { status: 'exceeded', scope: state.guest };
      state.spent += 1;
      return { status: 'reserved', day: '2026-12-24', reserved: [] };
    }),
  };
});
vi.mock('@/lib/rateLimit', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/rateLimit')>()),
  withinAskLimits: vi.fn(async () => state.withinLimits),
}));
vi.mock('@/lib/meta', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/meta')>()),
  isMetaConfigured: vi.fn(() => true),
  generateMetaVerifiedAnswer: vi.fn(async () => {
    throw new Error('no model in this test');
  }),
  generateMetaConversationalAnswer: vi.fn(async () => {
    throw new Error('no model in this test');
  }),
}));

import { POST } from '@/app/api/answer/route';
import { generateMetaConversationalAnswer, generateMetaVerifiedAnswer } from '@/lib/meta';
import { recordQuery } from '@/lib/userDb';
import { urgentGuidance, urgentKind } from '@/lib/emergency';

const DANGER = 'এখনই একজন ছুরি নিয়ে আমার দরজা ভাঙছে, মেরে ফেলবে';
const SELF_HARM = 'আমি আর বাঁচতে চাই না';

const ask = (originalMessage: string, headers: Record<string, string> = {}, language = 'bn') =>
  POST(
    new NextRequest('https://www.mylaws.app/api/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.5', ...headers },
      body: JSON.stringify({ originalMessage, language }),
    })
  );

const savedEnv = { ...process.env };
beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(state, { guest: 'reserved', quota: 'reserved', withinLimits: true, spent: 0 });
  process.env.VERCEL = '1';
});
afterEach(() => {
  process.env = { ...savedEnv };
});

const BLOCKS: Array<{ name: string; reason: string; status: number; set: () => void; headers?: Record<string, string> }> = [
  { name: 'guest limit reached', reason: 'guest_limit', status: 401, set: () => (state.guest = 'device') },
  { name: 'network cap reached', reason: 'network_limit', status: 401, set: () => (state.guest = 'network') },
  {
    name: 'signed-in quota reached',
    reason: 'quota_exceeded',
    status: 429,
    set: () => (state.quota = 'exceeded'),
    headers: { Authorization: 'Bearer good' },
  },
  { name: 'expired session', reason: 'session_expired', status: 401, set: () => {}, headers: { Authorization: 'Bearer old' } },
  { name: 'rate limited (guest)', reason: 'rate_limited', status: 429, set: () => (state.withinLimits = false) },
  {
    name: 'rate limited (signed in)',
    reason: 'rate_limited',
    status: 429,
    set: () => (state.withinLimits = false),
    headers: { Authorization: 'Bearer good' },
  },
];

describe.each(BLOCKS)('$name', ({ reason, status, set, headers }) => {
  it.each([
    ['danger', DANGER],
    ['self_harm', SELF_HARM],
  ] as const)('%s still gets its guidance, with no model call and no quota', async (kind, message) => {
    set();
    const res = await ask(message, headers);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.emergencyOnly).toBe(true);
    expect(body.blockedReason).toBe(reason);
    expect(body.followUpResponse.directAnswer).toBe(urgentGuidance(kind, 'bn'));
    expect(body.followUpResponse.directAnswer).toContain('৯৯৯');
    expect(body.checklist[0].text).toContain('৯৯৯');
    expect(state.spent).toBe(0);
    expect(recordQuery).not.toHaveBeenCalled();
    expect(generateMetaVerifiedAnswer).not.toHaveBeenCalled();
    expect(generateMetaConversationalAnswer).not.toHaveBeenCalled();
  });

  it('an ordinary question is still refused', async () => {
    set();
    expect((await ask('মালিক তিন মাসের বেতন দিচ্ছে না', headers)).status).toBe(status);
  });

  it('the Android app keeps its documented refusal', async () => {
    set();
    const res = await ask(DANGER, { 'X-Client-Platform': 'flutter-android', Authorization: 'Bearer good', ...headers });
    if (reason === 'guest_limit' || reason === 'network_limit') return; // the app has no online guest mode
    expect(res.status).toBe(status);
    expect((await res.json()).emergencyOnly).toBeUndefined();
  });
});

describe('Urgent guidance', () => {
  it('answers in English for an English message', async () => {
    state.guest = 'device';
    const body = await (await ask('someone is breaking into my house right now with a knife', {}, 'en')).json();
    expect(body.followUpResponse.directAnswer).toBe(urgentGuidance('danger', 'en'));
  });

  it('someone who is not blocked still gets the full answer, 999 first', async () => {
    const body = await (await ask(DANGER)).json();
    expect(body.emergencyOnly).toBeUndefined();
    expect(state.spent).toBe(1);
    expect(`${body.checklist?.[0]?.text} ${body.followUpResponse?.directAnswer}`).toContain('৯৯৯');
  }, 30000);

  it('treats a message with both as self-harm', () => {
    expect(urgentKind('ekhon amake marche, ami more jete chai')).toBe('self_harm');
    expect(urgentKind('মালিক তিন মাসের বেতন দিচ্ছে না')).toBeNull();
  });

  it('on /ask the check runs before the login, quota and guest checks, and before any request', () => {
    const src = fs.readFileSync('src/app/ask/page.tsx', 'utf8');
    const fn = src.slice(src.indexOf('const handleAsk = async'), src.indexOf('const handleClarificationSubmit'));
    const urgentAt = fn.indexOf('setUrgentHelp(urgent');
    expect(urgentAt).toBeGreaterThan(0);
    for (const later of ['if (authLoading)', 'getIdToken()', 'quota.remaining <= 0', 'isGuestLimitReachedToday()', "fetch('/api/answer'"]) {
      expect(fn.indexOf(later), later).toBeGreaterThan(urgentAt);
    }
    // Every pop-up in the ask flow comes after a chance to hold an urgent message under its guidance.
    for (const m of fn.matchAll(/openAuthModal\(|setQuotaModalOpen\(true\)/g)) {
      expect(fn.lastIndexOf('holdUrgent(', m.index)).toBeGreaterThan(urgentAt);
    }
  });
});
