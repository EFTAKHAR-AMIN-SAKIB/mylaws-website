import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { checkRateLimitShared, isSharedRateLimitConfigured } from '../src/lib/rateLimit';

/** A tiny in-memory stand-in for the Upstash REST pipeline endpoint. */
function fakeStore() {
  const counts = new Map<string, number>();
  const bodies: string[] = [];
  const fetchImpl = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
    const body = String(init?.body);
    bodies.push(body);
    const cmds = JSON.parse(body) as string[][];
    const out = cmds.map(([cmd, key]) => {
      if (cmd === 'INCR') {
        const n = (counts.get(key) || 0) + 1;
        counts.set(key, n);
        return { result: n };
      }
      return { result: 1 };
    });
    return new Response(JSON.stringify(out), { status: 200 });
  }) as unknown as typeof fetch;
  return { fetchImpl, bodies, counts };
}

describe('shared rate limit', () => {
  beforeEach(() => {
    process.env.UPSTASH_REDIS_REST_URL = 'https://store.example';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
  });
  afterEach(() => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });

  it('counts in the store and blocks after the limit within one window', async () => {
    const store = fakeStore();
    const now = 1_000_000_000_000;
    const results: boolean[] = [];
    for (let i = 0; i < 4; i++) results.push(await checkRateLimitShared('1.2.3.4', 3, 60_000, { fetchImpl: store.fetchImpl, now }));
    expect(results).toEqual([true, true, true, false]);
    // next window starts fresh
    expect(await checkRateLimitShared('1.2.3.4', 3, 60_000, { fetchImpl: store.fetchImpl, now: now + 60_000 })).toBe(true);
  });

  it('never sends the IP address to the store', async () => {
    const store = fakeStore();
    await checkRateLimitShared('203.0.113.77', 3, 60_000, { fetchImpl: store.fetchImpl });
    expect(store.bodies.join(' ')).not.toContain('203.0.113.77');
  });

  it('falls back to the per-instance limiter when the store fails', async () => {
    const failing = vi.fn(async () => new Response('down', { status: 503 })) as unknown as typeof fetch;
    const key = `fallback-${Math.random()}`;
    const results: boolean[] = [];
    for (let i = 0; i < 3; i++) results.push(await checkRateLimitShared(key, 2, 60_000, { fetchImpl: failing }));
    expect(results).toEqual([true, true, false]);
  });

  it('uses the per-instance limiter when no store is configured', async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    expect(isSharedRateLimitConfigured()).toBe(false);
    const spy = vi.fn();
    const key = `local-${Math.random()}`;
    expect(await checkRateLimitShared(key, 1, 60_000, { fetchImpl: spy as unknown as typeof fetch })).toBe(true);
    expect(await checkRateLimitShared(key, 1, 60_000, { fetchImpl: spy as unknown as typeof fetch })).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
});
