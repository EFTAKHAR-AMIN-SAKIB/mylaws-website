import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const calls: { sql: string; params: unknown[] }[] = [];
vi.mock('../src/lib/cloudflare', () => ({
  queryD1: vi.fn(async (sql: string, params: unknown[] = []) => {
    calls.push({ sql, params });
    if (/^\s*UPDATE users/.test(sql)) return [{ dailyQueryCount: 1 }];
    return [];
  }),
}));

import {
  consumeQuotaAndRecordQuery,
  getUserHistoryFromD1,
  historyCutoffIso,
  purgeExpiredHistory,
  wantsHistorySaved,
  HISTORY_RETENTION_DAYS,
} from '../src/lib/userDb';
import { GET as retentionCron } from '../src/app/api/cron/retention/route';

beforeEach(() => {
  calls.length = 0;
});

describe('history retention and opt-out', () => {
  it('reads the opt-out header', () => {
    expect(wantsHistorySaved(new Headers())).toBe(true);
    expect(wantsHistorySaved(new Headers({ 'x-mylaws-save-history': '0' }))).toBe(false);
    expect(wantsHistorySaved(new Headers({ 'x-mylaws-save-history': 'off' }))).toBe(false);
    expect(wantsHistorySaved(new Headers({ 'x-mylaws-save-history': '1' }))).toBe(true);
  });

  it('with history off, counts the query but stores no question', async () => {
    const res = await consumeQuotaAndRecordQuery({ userId: 'u1', question: 'my private question', language: 'en', saveHistory: false });
    expect(res.allowed).toBe(true);
    expect(calls.some((c) => /UPDATE users/.test(c.sql))).toBe(true);
    expect(calls.some((c) => /INSERT INTO user_queries/.test(c.sql))).toBe(false);
    expect(JSON.stringify(calls)).not.toContain('my private question');
  });

  it('with history on (default), stores the question', async () => {
    await consumeQuotaAndRecordQuery({ userId: 'u1', question: 'q', language: 'en' });
    expect(calls.some((c) => /INSERT INTO user_queries/.test(c.sql))).toBe(true);
  });

  it('never returns history older than the retention window', async () => {
    await getUserHistoryFromD1('u1', 10);
    const read = calls.find((c) => /FROM user_queries/.test(c.sql))!;
    expect(read.sql).toMatch(/createdAt >= \?/);
    const cutoff = Date.parse(read.params[1] as string);
    expect(Math.round((Date.now() - cutoff) / 86_400_000)).toBe(HISTORY_RETENTION_DAYS);
  });

  it('purge deletes rows older than the cutoff for all users', async () => {
    const now = new Date('2026-12-05T00:00:00Z');
    expect(await purgeExpiredHistory(now)).toBe(true);
    expect(calls[0].sql).toBe('DELETE FROM user_queries WHERE createdAt < ?');
    expect(calls[0].params).toEqual([historyCutoffIso(now)]);
    expect(historyCutoffIso(now)).toBe('2026-09-06T00:00:00.000Z');
  });

  describe('cron route', () => {
    afterEach(() => {
      delete process.env.CRON_SECRET;
    });
    it('refuses without CRON_SECRET or with a wrong bearer', async () => {
      const req = (auth?: string) =>
        new NextRequest('http://localhost/api/cron/retention', { headers: auth ? { authorization: auth } : {} });
      expect((await retentionCron(req('Bearer anything'))).status).toBe(401);
      process.env.CRON_SECRET = 'cron-test-secret';
      expect((await retentionCron(req('Bearer wrong'))).status).toBe(401);
      expect(calls).toHaveLength(0);
      const ok = await retentionCron(req('Bearer cron-test-secret'));
      expect(ok.status).toBe(200);
      expect(calls[0].sql).toMatch(/^DELETE FROM user_queries WHERE createdAt < \?$/);
    });
  });
});
