import { describe, it, expect } from 'vitest';
import { verifyFirebaseToken } from '../src/lib/userDb';

describe('Firebase Auth & Quota Logic', () => {
  it('correctly verifies mock tokens in test environment', async () => {
    const verified = await verifyFirebaseToken('test_mock_jwt_token');
    expect(verified).not.toBeNull();
    expect(verified?.uid).toBe('test_uid_123');
    expect(verified?.email).toBe('test@example.com');
  });

  it('rejects invalid or missing tokens', async () => {
    const verified = await verifyFirebaseToken('');
    expect(verified).toBeNull();
  });

  it('enforces private no-store cache headers and history deletion controls', async () => {
    const { DELETE, GET } = await import('../src/app/api/user/history/route');
    const { NextRequest } = await import('next/server');

    // Test GET requires authorization header
    const unauthReq = new NextRequest('http://localhost:3000/api/user/history');
    const unauthRes = await GET(unauthReq);
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.headers.get('cache-control')).toContain('private, no-store');

    // Test DELETE requires authorization header
    const deleteReq = new NextRequest('http://localhost:3000/api/user/history?id=test-query-id', {
      method: 'DELETE',
    });
    const deleteRes = await DELETE(deleteReq);
    expect(deleteRes.status).toBe(401);
    expect(deleteRes.headers.get('cache-control')).toContain('private, no-store');
  });
});

describe('synthetic test accounts never touch the live database', () => {
  it('flags the local test uids outside production, and nothing else', async () => {
    const { isSyntheticTestUid } = await import('../src/lib/userDb');
    expect(isSyntheticTestUid('test_uid_123')).toBe(true);
    expect(isSyntheticTestUid('test_uid_staging_123')).toBe(true);
    expect(isSyntheticTestUid('aB3dE5gH7jK9mN1pQ3sT5vW7yZ9b')).toBe(false);
  });

  it('is off in production, so real accounts are never skipped there', async () => {
    const { isSyntheticTestUid } = await import('../src/lib/userDb');
    const prev = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = 'production';
    try {
      expect(isSyntheticTestUid('test_uid_123')).toBe(false);
    } finally {
      if (prev === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = prev;
    }
  });

  it('quota and recording short-circuit for a synthetic uid without calling D1', async () => {
    const { getUserQuotaStatus, consumeQuotaAndRecordQuery, upsertD1User } = await import('../src/lib/userDb');
    const realFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = (async (...args: Parameters<typeof fetch>) => {
      calls++;
      return realFetch(...args);
    }) as typeof fetch;
    try {
      expect((await getUserQuotaStatus('test_uid_123', 30)).canQuery).toBe(true);
      expect((await consumeQuotaAndRecordQuery({ userId: 'test_uid_123', question: 'q', language: 'en' })).allowed).toBe(true);
      expect(await upsertD1User({ id: 'test_uid_staging_123' })).toBe(true);
      expect(calls).toBe(0);
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});
