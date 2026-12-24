import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import { NextRequest } from 'next/server';

// In-memory stand-in for D1 `users` table implementing the exact conditional UPDATE logic.
const d1State = {
  up: true,
  users: new Map<string, { dailyQueryCount: number; lastQueryDate: string | null; totalQueries: number; provider: string | null }>(),
};

vi.mock('@/lib/cloudflare', () => ({
  queryD1: vi.fn(async (sql: string, p: any[] = []) => {
    if (!d1State.up) return null;
    if (/^\s*UPDATE users\s+SET dailyQueryCount = CASE/.test(sql)) {
      const [day, , , id, , limit] = p;
      const u = d1State.users.get(id);
      if (!u || !(u.lastQueryDate === null || u.lastQueryDate !== day || u.dailyQueryCount < limit)) return [];
      u.dailyQueryCount = u.lastQueryDate === day ? u.dailyQueryCount + 1 : 1;
      u.totalQueries += 1;
      u.lastQueryDate = day;
      return [{ dailyQueryCount: u.dailyQueryCount }];
    }
    if (/^\s*UPDATE users\s+SET dailyQueryCount = dailyQueryCount - 1/.test(sql)) {
      const [, id, day] = p;
      const u = d1State.users.get(id);
      if (u && u.lastQueryDate === day && u.dailyQueryCount > 0) {
        u.dailyQueryCount -= 1;
        u.totalQueries = Math.max(0, u.totalQueries - 1);
      }
      return [];
    }
    if (/^SELECT dailyQueryCount, lastQueryDate FROM users/.test(sql.trim())) {
      const u = d1State.users.get(p[0]);
      return u ? [{ dailyQueryCount: u.dailyQueryCount, lastQueryDate: u.lastQueryDate }] : [];
    }
    if (/INSERT INTO users/.test(sql)) {
      if (!d1State.users.has(p[0])) {
        d1State.users.set(p[0], {
          dailyQueryCount: 0,
          lastQueryDate: p[5],
          totalQueries: 0,
          provider: p[4] ?? null,
        });
      }
      return [];
    }
    return [];
  }),
}));

vi.mock('@/lib/userDb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/userDb')>();
  return {
    ...actual,
    verifyFirebaseToken: vi.fn(async (token: string) =>
      token === 'valid-member-token'
        ? { uid: 'member_uid_1', email: 'member@mylaws.app', displayName: 'Member', photoUrl: null, provider: 'google.com' }
        : null
    ),
  };
});

vi.mock('@/lib/meta', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/meta')>();
  return {
    ...actual,
    isMetaConfigured: vi.fn(() => false),
  };
});

// Lets a test make the answer fail after the question has been counted.
const answerFails = { on: false };
vi.mock('@/lib/answerRetrieval', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/answerRetrieval')>();
  return {
    ...actual,
    planRetrieval: vi.fn(async (...args: Parameters<typeof actual.planRetrieval>) => {
      if (answerFails.on) throw new Error('retrieval down');
      return actual.planRetrieval(...args);
    }),
  };
});

import {
  GUEST_DAILY_IP_LIMIT,
  GUEST_DAILY_LIMIT,
  GUEST_DEVICE_COOKIE,
  GUEST_DEVICE_HEADER,
  guestBucketKey,
  refundGuestQuota,
  reserveGuestQuota,
  resetMemoryGuestUsage,
  resolveGuestIdentity,
  verifySignedDeviceCookie,
} from '@/lib/guestLimit';
import { POST as answerRoute } from '@/app/api/answer/route';

const savedEnv = { ...process.env };

beforeEach(() => {
  d1State.up = true;
  d1State.users.clear();
  resetMemoryGuestUsage();
  answerFails.on = false;
  process.env.VERCEL = '1';
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
});

afterEach(() => {
  process.env = { ...savedEnv };
  resetMemoryGuestUsage();
});

function makeGuestReq(opts: {
  ip: string;
  deviceId?: string;
  cookie?: string;
  message?: string;
  extraHeaders?: Record<string, string>;
}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-forwarded-for': opts.ip,
    ...(opts.deviceId ? { [GUEST_DEVICE_HEADER]: opts.deviceId } : {}),
    ...(opts.cookie ? { cookie: `${GUEST_DEVICE_COOKIE}=${opts.cookie}` } : {}),
    ...(opts.extraHeaders || {}),
  };
  return new NextRequest('https://www.mylaws.app/api/answer', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      originalMessage: opts.message || 'হ্যালো',
      language: 'bn',
    }),
  });
}

describe('Hidden guest UI contract', () => {
  it('removes the pre-question sign-in banner from /ask and never advertises a 4-question limit', () => {
    const askSrc = fs.readFileSync('src/app/ask/page.tsx', 'utf8');
    const agentSrc = fs.readFileSync('src/components/FloatingAgent.tsx', 'utf8');

    expect(askSrc).not.toContain('ask-signin-notice');
    expect(askSrc).not.toContain('You need a free account to ask');
    expect(askSrc).not.toContain('প্রশ্ন করতে একটি ফ্রি অ্যাকাউন্ট লাগে');
    expect(askSrc).not.toMatch(/4\s+free\s+questions|চারটি\s+প্রশ্ন|৪টি\s+প্রশ্ন/i);
    expect(agentSrc).not.toContain('You’ll sign in with Google once');
    expect(agentSrc).not.toMatch(/4\s+free\s+questions|চারটি\s+প্রশ্ন|৪টি\s+প্রশ্ন/i);
  });
});

describe('Guest device identity and signed cookies', () => {
  it('signs a device cookie on first visit and rejects tampered cookies', () => {
    const req = makeGuestReq({ ip: '203.0.113.10', deviceId: 'dev_1234567890abcdef' });
    const id = resolveGuestIdentity(req, '203.0.113.10');

    expect(id.cookieToSet).toBeTruthy();
    expect(verifySignedDeviceCookie(id.cookieToSet)).toBe('dev_1234567890abcdef');
    expect(verifySignedDeviceCookie(`${id.cookieToSet}0`)).toBeNull();
    expect(verifySignedDeviceCookie('forged_device_id_123456.00000000000000000000000000000000')).toBeNull();
    // Raw IP and raw device ID are never exposed in bucket keys
    for (const k of [...id.deviceBucketIds, id.ipBucketId, id.primaryKey]) {
      expect(k).not.toContain('203.0.113.10');
      expect(k).not.toContain('dev_1234567890abcdef');
    }
    // The per-minute limit is per device too, so people on one address do not share it.
    expect(id.primaryKey).toBe(id.deviceBucketIds[0]);
  });
});

describe('Guest daily limit (4 questions/day per device, loose cap per IP)', () => {
  it('allows exactly 4 guest questions without sign-in and gates the 5th with 401 guest_limit_reached', async () => {
    expect(GUEST_DAILY_LIMIT).toBe(4);

    let signedCookie: string | undefined;
    for (let i = 1; i <= 4; i++) {
      const res = await answerRoute(
        makeGuestReq({
          ip: '198.51.100.21',
          deviceId: 'device_alpha_12345678',
          cookie: signedCookie,
          message: i === 1 ? 'হ্যালো' : 'মালিক তিন মাসের বেতন দিচ্ছে না',
        })
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      // Guest responses must never leak a quota counter to the client
      expect(body.userQuota).toBeUndefined();
      if (!signedCookie) {
        signedCookie = res.cookies.get(GUEST_DEVICE_COOKIE)?.value;
        expect(signedCookie).toBeTruthy();
      }
    }

    // 5th question from same IP + device -> 401 guest_limit_reached (no mention of "4")
    const fifth = await answerRoute(
      makeGuestReq({
        ip: '198.51.100.21',
        deviceId: 'device_alpha_12345678',
        cookie: signedCookie,
      })
    );
    expect(fifth.status).toBe(401);
    const fifthBody = await fifth.json();
    expect(fifthBody.error).toBe('guest_limit_reached');
    expect(fifthBody.requiresAuth).toBe(true);
    expect(fifthBody.message).not.toMatch(/4|৪/);
    expect(fifthBody.messageEn).not.toMatch(/\b4\b/);
  }, 30000);

  it('two devices on one IP do not use up each other’s questions', async () => {
    for (let i = 0; i < 4; i++) {
      const r = await answerRoute(makeGuestReq({ ip: '198.51.100.31', deviceId: 'device_chrome_12345678' }));
      expect(r.status).toBe(200);
    }
    const first = await answerRoute(makeGuestReq({ ip: '198.51.100.31', deviceId: 'device_chrome_12345678' }));
    expect(first.status).toBe(401);
    expect((await first.json()).error).toBe('guest_limit_reached');

    // Another phone behind the same mobile-operator address still has its own 4.
    for (let i = 0; i < 4; i++) {
      const r = await answerRoute(makeGuestReq({ ip: '198.51.100.31', deviceId: 'device_neighbour_98765' }));
      expect(r.status).toBe(200);
    }
    const second = await answerRoute(makeGuestReq({ ip: '198.51.100.31', deviceId: 'device_neighbour_98765' }));
    expect(second.status).toBe(401);

    // 8 answers were counted against the address; the two refusals were not.
    expect(d1State.users.get(guestBucketKey('ip', '198.51.100.31'))?.dailyQueryCount).toBe(8);
  }, 30000);

  it('the loose IP cap (300 a day by default) stops an address that keeps changing its device', async () => {
    expect(GUEST_DAILY_IP_LIMIT).toBe(300);
    const ip = '198.51.100.35';
    const today = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
    d1State.users.set(guestBucketKey('ip', ip), {
      dailyQueryCount: 299,
      lastQueryDate: today,
      totalQueries: 299,
      provider: 'guest',
    });

    expect((await answerRoute(makeGuestReq({ ip, deviceId: 'device_rotating_000001' }))).status).toBe(200);
    const over = await answerRoute(makeGuestReq({ ip, deviceId: 'device_rotating_000002' }));
    expect(over.status).toBe(401);
    const body = await over.json();
    expect(body.error).toBe('guest_network_limit_reached');
    expect(body.requiresAuth).toBe(true);
    // The device refused for its address keeps its own questions.
    expect(d1State.users.get(guestBucketKey('dev', 'device_rotating_000002'))?.dailyQueryCount ?? 0).toBe(0);
  }, 30000);

  it('reads the IP cap from GUEST_DAILY_IP_QUERY_LIMIT, never below the device limit', async () => {
    vi.resetModules();
    process.env.GUEST_DAILY_IP_QUERY_LIMIT = '50';
    expect((await import('@/lib/guestLimit')).GUEST_DAILY_IP_LIMIT).toBe(50);
    vi.resetModules();
    process.env.GUEST_DAILY_IP_QUERY_LIMIT = '1';
    expect((await import('@/lib/guestLimit')).GUEST_DAILY_IP_LIMIT).toBe(4);
    vi.resetModules();
  });

  it('gives the question back to the device and the IP when the answer fails', async () => {
    const ask = () =>
      answerRoute(
        makeGuestReq({ ip: '198.51.100.36', deviceId: 'device_refund_12345678', message: 'মালিক তিন মাসের বেতন দিচ্ছে না' })
      );
    answerFails.on = true;
    expect((await ask()).status).toBe(500);
    expect(d1State.users.get(guestBucketKey('dev', 'device_refund_12345678'))?.dailyQueryCount).toBe(0);
    expect(d1State.users.get(guestBucketKey('ip', '198.51.100.36'))?.dailyQueryCount).toBe(0);
    answerFails.on = false;
    for (let i = 0; i < 4; i++) expect((await ask()).status).toBe(200);
    expect((await ask()).status).toBe(401);
  }, 30000);

  it('blocks the same device on a new IP (VPN/mobile data) and rolls back the innocent IP bucket', async () => {
    let signedCookie: string | undefined;
    for (let i = 0; i < 4; i++) {
      const r = await answerRoute(
        makeGuestReq({ ip: '198.51.100.41', deviceId: 'device_roaming_1234567', cookie: signedCookie })
      );
      expect(r.status).toBe(200);
      if (!signedCookie) signedCookie = r.cookies.get(GUEST_DEVICE_COOKIE)?.value;
    }

    // Same device switches to a completely different IP (even if localStorage was cleared, cookie catches it!)
    const viaCookie = await answerRoute(makeGuestReq({ ip: '203.0.113.77', cookie: signedCookie }));
    expect(viaCookie.status).toBe(401);
    expect((await viaCookie.json()).error).toBe('guest_limit_reached');

    // Same device cleared cookies, keeps localStorage header on another new IP -> header catches it!
    const viaHeader = await answerRoute(makeGuestReq({ ip: '203.0.113.78', deviceId: 'device_roaming_1234567' }));
    expect(viaHeader.status).toBe(401);
    expect((await viaHeader.json()).error).toBe('guest_limit_reached');

    // Verify innocent IP 203.0.113.77 was rolled back and still has 0 used today
    const innocentIpBucket = d1State.users.get(guestBucketKey('ip', '203.0.113.77'));
    expect(innocentIpBucket?.dailyQueryCount ?? 0).toBe(0);
  }, 30000);

  it('allows a signed-in user on the exact same IP/device to continue with their account quota', async () => {
    for (let i = 0; i < 4; i++) {
      const r = await answerRoute(makeGuestReq({ ip: '198.51.100.51', deviceId: 'device_upgrade_1234567' }));
      expect(r.status).toBe(200);
    }

    // Guest is now blocked
    const blocked = await answerRoute(makeGuestReq({ ip: '198.51.100.51', deviceId: 'device_upgrade_1234567' }));
    expect(blocked.status).toBe(401);

    // Same user signs in -> immediately succeeds with 30/day account quota!
    const signedIn = await answerRoute(
      makeGuestReq({
        ip: '198.51.100.51',
        deviceId: 'device_upgrade_1234567',
        extraHeaders: { Authorization: 'Bearer valid-member-token' },
      })
    );
    expect(signedIn.status).toBe(200);
    const body = await signedIn.json();
    expect(body.userQuota?.dailyLimit).toBe(30);
  }, 30000);

  it('still returns 401 unauthorized for invalid tokens and unauthenticated Flutter Android calls', async () => {
    const badToken = await answerRoute(
      makeGuestReq({
        ip: '198.51.100.61',
        extraHeaders: { Authorization: 'Bearer expired-token' },
      })
    );
    expect(badToken.status).toBe(401);
    expect((await badToken.json()).error).toBe('unauthorized');

    const flutterUnauth = await answerRoute(
      makeGuestReq({
        ip: '198.51.100.62',
        extraHeaders: { 'X-Client-Platform': 'flutter-android' },
      })
    );
    expect(flutterUnauth.status).toBe(401);
    expect((await flutterUnauth.json()).error).toBe('unauthorized');
  });

  it('resets automatically on the next Bangladesh calendar day and enforces limit when D1 is down', async () => {
    const buckets = {
      ipBucketId: guestBucketKey('ip', '198.51.100.71'),
      deviceBucketIds: [guestBucketKey('dev', 'device_day_1234567890')],
    };
    const day1 = new Date('2026-12-23T17:55:00Z'); // 23:55 Dhaka
    const day2 = new Date('2026-12-23T18:05:00Z'); // 00:05 next Dhaka day

    for (let i = 0; i < 4; i++) {
      expect((await reserveGuestQuota(buckets, { now: day1, usePersistentStore: true })).status).toBe('reserved');
    }
    expect((await reserveGuestQuota(buckets, { now: day1, usePersistentStore: true })).status).toBe('exceeded');

    // Refund returns a slot
    const rAfterNextDay = await reserveGuestQuota(buckets, { now: day2, usePersistentStore: true });
    expect(rAfterNextDay.status).toBe('reserved');
    if (rAfterNextDay.status === 'reserved') {
      await refundGuestQuota(rAfterNextDay);
    }

    // D1 unavailable: memory fallback still strictly enforces 4/day
    d1State.up = false;
    const fbBuckets = {
      ipBucketId: guestBucketKey('ip', '198.51.100.72'),
      deviceBucketIds: [guestBucketKey('dev', 'device_fb_12345678901')],
    };
    for (let i = 0; i < 4; i++) {
      expect((await reserveGuestQuota(fbBuckets, { now: day1, usePersistentStore: true })).status).toBe('reserved');
    }
    expect((await reserveGuestQuota(fbBuckets, { now: day1, usePersistentStore: true })).status).toBe('exceeded');
  });
});
