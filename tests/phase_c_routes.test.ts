/**
 * Phase C route behaviour: /api/answer reserves before any work and refunds on failure (M2), keeps
 * answering under the fail-safe when D1 is down; /api/translate spends a question only for the model
 * (M1) and returns JSON on errors (L3); DELETE /api/user/history never reports a failed delete (M6).
 */
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const state = {
  reservation: { status: 'reserved', day: '2026-12-06', quota: { dailyLimit: 30, usedToday: 4, remaining: 26, canQuery: true } } as any,
  deleted: true,
  boom: false,
};

vi.mock('@/lib/userDb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/userDb')>();
  return {
    ...actual,
    verifyFirebaseToken: vi.fn(async (t: string) => (t === 'user-token' ? { uid: 'u1', email: null, displayName: null, photoUrl: null, provider: 'google.com' } : null)),
    reserveQuota: vi.fn(async () => state.reservation),
    refundQuota: vi.fn(async () => true),
    recordQuery: vi.fn(async () => true),
    getUserQuotaStatus: vi.fn(async () => ({ dailyLimit: 30, usedToday: 4, remaining: 26, canQuery: true })),
    deleteUserHistoryFromD1: vi.fn(async () => state.deleted),
  };
});
vi.mock('@/lib/answerRetrieval', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/answerRetrieval')>();
  return {
    ...actual,
    planRetrieval: vi.fn(async (...a: Parameters<typeof actual.planRetrieval>) => {
      if (state.boom) throw new Error('retrieval down');
      return actual.planRetrieval(...a);
    }),
  };
});
vi.mock('@/lib/meta', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/meta')>();
  return {
    ...actual,
    isMetaConfigured: vi.fn(() => true),
    generateMetaVerifiedAnswer: vi.fn(async () => {
      throw new Error('model down');
    }),
  };
});

import * as userDb from '@/lib/userDb';
import * as meta from '@/lib/meta';
import * as retrieval from '@/lib/answerRetrieval';
import { POST as answer } from '../src/app/api/answer/route';
import { POST as translate } from '../src/app/api/translate/route';
import { DELETE as deleteHistory } from '../src/app/api/user/history/route';

const reserved = { status: 'reserved', day: '2026-12-06', quota: { dailyLimit: 30, usedToday: 4, remaining: 26, canQuery: true } };
beforeEach(() => {
  vi.clearAllMocks();
  state.reservation = reserved;
  state.deleted = true;
  state.boom = false;
});

const post = (fn: (r: NextRequest) => Promise<Response>, path: string, body: unknown) =>
  fn(
    new NextRequest(`http://localhost/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authorization: 'Bearer user-token', 'x-forwarded-for': '198.51.100.9' },
      body: JSON.stringify(body),
    })
  );
const legalQ = { originalMessage: 'My employer has not paid my salary for three months', language: 'en' };

describe('/api/answer quota', () => {
  it('reserves before the work, records after it, and shows the reserved quota', async () => {
    const res = await post(answer, 'api/answer', legalQ);
    expect(res.status).toBe(200);
    expect((await res.json()).userQuota).toEqual(reserved.quota);
    expect(userDb.reserveQuota).toHaveBeenCalledTimes(1);
    expect(userDb.recordQuery).toHaveBeenCalledTimes(1);
    expect(userDb.refundQuota).not.toHaveBeenCalled();
    const reserveOrder = vi.mocked(userDb.reserveQuota).mock.invocationCallOrder[0];
    expect(reserveOrder).toBeLessThan(vi.mocked(retrieval.planRetrieval).mock.invocationCallOrder[0]);
  }, 30000);

  it('out of questions: 429 before any retrieval or model call', async () => {
    state.reservation = { status: 'exceeded', quota: { dailyLimit: 30, usedToday: 30, remaining: 0, canQuery: false } };
    const res = await post(answer, 'api/answer', legalQ);
    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error).toBe('quota_exceeded');
    expect(body.userQuota.canQuery).toBe(false);
    expect(retrieval.planRetrieval).not.toHaveBeenCalled();
    expect(meta.generateMetaVerifiedAnswer).not.toHaveBeenCalled();
    expect(userDb.recordQuery).not.toHaveBeenCalled();
  });

  it('a failure after the reservation gives the question back', async () => {
    state.boom = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await post(answer, 'api/answer', legalQ);
    expect(res.status).toBe(500);
    expect(userDb.refundQuota).toHaveBeenCalledWith('u1', '2026-12-06');
    expect(userDb.recordQuery).not.toHaveBeenCalled();
  });

  it('D1 down: still answers (fail-safe), with no quota shown', async () => {
    state.reservation = { status: 'unavailable' };
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await post(answer, 'api/answer', legalQ);
    expect(res.status).toBe(200);
    expect((await res.json()).userQuota).toBeUndefined();
    expect(warn.mock.calls.some((c) => String(c[0]).includes('quota_check_failed'))).toBe(true);
  }, 30000);

  it('a greeting spends no question', async () => {
    const res = await post(answer, 'api/answer', { originalMessage: 'hello', language: 'en' });
    expect(res.status).toBe(200);
    expect(userDb.reserveQuota).not.toHaveBeenCalled();
  });

  it('a hostile request id is not echoed', async () => {
    const res = await post(answer, 'api/answer', { ...legalQ, requestId: '<img src=x onerror=alert(1)>' });
    expect((await res.json()).answerId).toMatch(/^[0-9a-f-]{36}$/);
  }, 30000);
});

describe('/api/translate (M1, L3)', () => {
  const tq = { question: 'A shop sold me expired medicine. Where can I complain?', targetLang: 'bn' };

  it('the model answer takes a question, and gives it back when the model fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await post(translate, 'api/translate', tq);
    expect(res.status).toBe(200);
    expect((await res.json()).provenance).toBe('deterministic');
    expect(userDb.reserveQuota).toHaveBeenCalledTimes(1);
    expect(meta.generateMetaVerifiedAnswer).toHaveBeenCalledTimes(1);
    expect(userDb.refundQuota).toHaveBeenCalledWith('u1', '2026-12-06');
  }, 30000);

  it('out of questions: no model call, the free deterministic answer', async () => {
    state.reservation = { status: 'exceeded', quota: { dailyLimit: 30, usedToday: 30, remaining: 0, canQuery: false } };
    const res = await post(translate, 'api/translate', tq);
    expect(res.status).toBe(200);
    expect((await res.json()).provenance).toBe('deterministic');
    expect(meta.generateMetaVerifiedAnswer).not.toHaveBeenCalled();
    expect(userDb.reserveQuota).toHaveBeenCalledTimes(1);
  }, 30000);

  it('an error in retrieval is a JSON 500', async () => {
    state.boom = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await post(translate, 'api/translate', tq);
    expect(res.status).toBe(500);
    expect((await res.json()).error).toMatch(/Internal server error/);
  });
});

describe('DELETE /api/user/history (M6)', () => {
  const del = () =>
    deleteHistory(new NextRequest('http://localhost/api/user/history', { method: 'DELETE', headers: { authorization: 'Bearer user-token' } }));

  it('503 when D1 did not delete', async () => {
    state.deleted = false;
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await del();
    expect(res.status).toBe(503);
    expect((await res.json()).success).toBe(false);
  });

  it('200 when it did', async () => {
    const res = await del();
    expect(res.status).toBe(200);
    expect((await res.json()).success).toBe(true);
  });
});
