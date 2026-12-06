/**
 * Phase C quota and request bounds (audit M2, M5, L1, L3 and the quota fail-safe):
 * reserve a slot before the model call, never more slots than the limit under parallel requests,
 * refund, a logged per-IP fail-safe when D1 is down, bounded history and facts, constant-time secrets.
 */
import { describe, expect, it, vi, beforeEach } from 'vitest';

// A tiny in-memory stand-in for the users table that runs the same conditional UPDATE logic as D1.
const db = { up: true, users: new Map<string, { dailyQueryCount: number; lastQueryDate: string | null; totalQueries: number }>() };
const sqlLog: string[] = [];
vi.mock('../src/lib/cloudflare', () => ({
  queryD1: vi.fn(async (sql: string, p: any[] = []) => {
    sqlLog.push(sql.trim().split(/\s+/).slice(0, 3).join(' '));
    await new Promise((r) => setTimeout(r, Math.random() * 5)); // interleave parallel calls
    if (!db.up) return null;
    if (/^\s*UPDATE users\s+SET dailyQueryCount = CASE/.test(sql)) {
      const [day, , , id, , limit] = p;
      const u = db.users.get(id);
      if (!u || !(u.lastQueryDate === null || u.lastQueryDate !== day || u.dailyQueryCount < limit)) return [];
      u.dailyQueryCount = u.lastQueryDate === day ? u.dailyQueryCount + 1 : 1;
      u.totalQueries += 1;
      u.lastQueryDate = day;
      return [{ dailyQueryCount: u.dailyQueryCount }];
    }
    if (/^\s*UPDATE users\s+SET dailyQueryCount = dailyQueryCount - 1/.test(sql)) {
      const [, id, day] = p;
      const u = db.users.get(id);
      if (u && u.lastQueryDate === day && u.dailyQueryCount > 0) {
        u.dailyQueryCount -= 1;
        u.totalQueries = Math.max(0, u.totalQueries - 1);
      }
      return [];
    }
    if (/^SELECT dailyQueryCount, lastQueryDate FROM users/.test(sql.trim())) {
      const u = db.users.get(p[0]);
      return u ? [{ dailyQueryCount: u.dailyQueryCount, lastQueryDate: u.lastQueryDate }] : [];
    }
    if (/INSERT INTO users/.test(sql)) {
      if (!db.users.has(p[0])) db.users.set(p[0], { dailyQueryCount: 0, lastQueryDate: p[5], totalQueries: 0 });
      return [];
    }
    return [];
  }),
}));

import { bangladeshDateString, refundQuota, reserveQuota } from '../src/lib/userDb';
import { decideQuota, FAILSAFE_PER_HOUR } from '../src/lib/quotaGuard';
import { boundFacts, boundHistory, safeRequestId, MAX_FACTS, MAX_FACT_CHARS, MAX_HISTORY_TURNS } from '../src/lib/requestBounds';
import { hasBearerSecret } from '../src/lib/secretCompare';

const today = bangladeshDateString();
beforeEach(() => {
  db.up = true;
  db.users.clear();
  sqlLog.length = 0;
});

describe('reserveQuota (M2)', () => {
  it('takes a slot and reports what is left', async () => {
    db.users.set('u1', { dailyQueryCount: 3, lastQueryDate: today, totalQueries: 10 });
    const r = await reserveQuota('u1', 30);
    expect(r).toMatchObject({ status: 'reserved', day: today, quota: { usedToday: 4, remaining: 26, canQuery: true } });
  });

  it('refuses when today is used up, without changing the count', async () => {
    db.users.set('u1', { dailyQueryCount: 30, lastQueryDate: today, totalQueries: 30 });
    const r = await reserveQuota('u1', 30);
    expect(r).toMatchObject({ status: 'exceeded', quota: { usedToday: 30, remaining: 0, canQuery: false } });
    expect(db.users.get('u1')!.dailyQueryCount).toBe(30);
  });

  it('a new day starts from 1', async () => {
    db.users.set('u1', { dailyQueryCount: 30, lastQueryDate: '2000-01-01', totalQueries: 30 });
    expect(await reserveQuota('u1', 30)).toMatchObject({ status: 'reserved', quota: { usedToday: 1 } });
  });

  it('creates the row of a first-time user, then takes the slot', async () => {
    expect(await reserveQuota('new', 30)).toMatchObject({ status: 'reserved', quota: { usedToday: 1 } });
    expect(db.users.get('new')!.dailyQueryCount).toBe(1);
  });

  it('says unavailable (not "allowed") when D1 does not answer', async () => {
    db.up = false;
    expect(await reserveQuota('u1', 30)).toEqual({ status: 'unavailable' });
  });

  it('20 parallel requests with 2 questions left: exactly 2 are reserved', async () => {
    db.users.set('u1', { dailyQueryCount: 28, lastQueryDate: today, totalQueries: 28 });
    const results = await Promise.all(Array.from({ length: 20 }, () => reserveQuota('u1', 30)));
    expect(results.filter((r) => r.status === 'reserved')).toHaveLength(2);
    expect(results.filter((r) => r.status === 'exceeded')).toHaveLength(18);
    expect(db.users.get('u1')!.dailyQueryCount).toBe(30);
  });

  it('a refund gives the slot back, only on the same day', async () => {
    db.users.set('u1', { dailyQueryCount: 5, lastQueryDate: today, totalQueries: 5 });
    const r = await reserveQuota('u1', 30);
    expect(db.users.get('u1')!.dailyQueryCount).toBe(6);
    expect(await refundQuota('u1', (r as { day: string }).day)).toBe(true);
    expect(db.users.get('u1')).toMatchObject({ dailyQueryCount: 5, totalQueries: 5 });
    await refundQuota('u1', '2000-01-01');
    expect(db.users.get('u1')!.dailyQueryCount).toBe(5);
  });

  it('a synthetic local test account never touches D1', async () => {
    expect(await reserveQuota('test_uid_123', 30)).toMatchObject({ status: 'reserved' });
    expect(sqlLog).toHaveLength(0);
  });
});

describe('quota fail-safe when D1 is down', () => {
  it('answers under the per-IP hourly limit and logs the failure without the IP', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const limiter = vi.fn(async () => true);
    const d = await decideQuota({ status: 'unavailable' }, '203.0.113.7', 'answer', { limiter });
    expect(d).toEqual({ allow: true, failSafe: true });
    expect(limiter).toHaveBeenCalledWith('quota-failsafe:203.0.113.7', FAILSAFE_PER_HOUR, 3_600_000);
    expect(FAILSAFE_PER_HOUR).toBe(10);
    const logged = warn.mock.calls.map((c) => String(c[0])).join('\n');
    expect(logged).toContain('"event":"quota_check_failed"');
    expect(logged).not.toContain('203.0.113.7');
    warn.mockRestore();
  });

  it('refuses once the hourly fail-safe limit is used', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await decideQuota({ status: 'unavailable' }, '1.2.3.4', 'answer', { limiter: async () => false })).toEqual({
      allow: false,
      reason: 'failsafe_limited',
    });
    warn.mockRestore();
  });

  it('the fail-safe is never used while D1 answers', async () => {
    const limiter = vi.fn(async () => true);
    const quota = { dailyLimit: 30, usedToday: 30, remaining: 0, canQuery: false };
    expect(await decideQuota({ status: 'exceeded', quota }, 'ip', 'answer', { limiter })).toEqual({ allow: false, reason: 'quota_exceeded' });
    expect(await decideQuota({ status: 'reserved', day: today, quota }, 'ip', 'answer', { limiter })).toEqual({ allow: true, failSafe: false });
    expect(limiter).not.toHaveBeenCalled();
  });
});

describe('request bounds (M5, L3)', () => {
  it('keeps the last 6 well-formed turns, each at most 1,000 characters', () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `turn ${i} ` + 'x'.repeat(3000) }));
    const h = boundHistory(many);
    expect(h).toHaveLength(MAX_HISTORY_TURNS);
    expect(h[h.length - 1].content.startsWith('turn 4999')).toBe(true);
    expect(Math.max(...h.map((t) => t.content.length))).toBe(1000);
    expect(boundHistory([{ role: 'system', content: 'x' }, null, 'x'])).toEqual([]);
    expect(boundHistory('nope')).toEqual([]);
  });

  it('keeps the last 30 facts, values at most 500 characters, statuses from the known list', () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({ fieldId: `f${i}`, value: 'v'.repeat(2000), status: { evil: true } }));
    const r = boundFacts(many);
    expect(r.ok).toBe(true);
    const facts = (r as { facts: { fieldId: string; value: string; status: string }[] }).facts;
    expect(facts).toHaveLength(MAX_FACTS);
    expect(facts[0].fieldId).toBe('f970');
    expect(facts.every((f) => f.value.length === MAX_FACT_CHARS && f.status === 'user_reported')).toBe(true);
    expect(boundFacts([{ fieldId: 'a', value: 'b', status: 'user_confirmed' }])).toMatchObject({ facts: [{ status: 'user_confirmed' }] });
  });

  it('still refuses malformed facts', () => {
    expect(boundFacts({})).toEqual({ ok: false });
    expect(boundFacts([{ fieldId: 1, value: 'x' }])).toEqual({ ok: false });
    expect(boundFacts(undefined)).toEqual({ ok: true, facts: [] });
  });

  it('echoes a client request id only when it looks like an id', () => {
    expect(safeRequestId('req_123-abc')).toBe('req_123-abc');
    for (const bad of ['<script>', 'x'.repeat(65), 42, null, '']) {
      const id = safeRequestId(bad);
      expect(id).not.toBe(bad);
      expect(id).toMatch(/^[0-9a-f-]{36}$/);
    }
  });
});

describe('secrets compared in constant time (L1)', () => {
  it('matches only the exact bearer secret, never an unset one', () => {
    expect(hasBearerSecret('Bearer s3cret', 's3cret')).toBe(true);
    expect(hasBearerSecret('Bearer s3cre', 's3cret')).toBe(false);
    expect(hasBearerSecret('s3cret', 's3cret')).toBe(false);
    expect(hasBearerSecret(null, 's3cret')).toBe(false);
    expect(hasBearerSecret('Bearer ', '')).toBe(false);
    expect(hasBearerSecret('Bearer undefined', undefined)).toBe(false);
  });
});
