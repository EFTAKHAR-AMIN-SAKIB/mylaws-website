import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { DELETE } from '../src/app/api/user/account/route';

/**
 * Account deletion is exercised against a fake fetch: no request ever leaves the machine.
 * Every outbound call is recorded so the test can assert exactly what was deleted, and in what order.
 */
type Call = { url: string; body: any };

function installFakeNetwork(opts: { d1Fails?: boolean; firebaseDelete?: 'ok' | 'too_old' | 'error' }) {
  const calls: Call[] = [];
  const fake = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    calls.push({ url, body });
    if (url.includes('accounts:lookup')) {
      return new Response(
        JSON.stringify({ users: [{ localId: 'uid_real_1', email: 'citizen@example.com' }] }),
        { status: 200 }
      );
    }
    if (url.includes('/d1/database/')) {
      if (opts.d1Fails) return new Response('down', { status: 400 });
      return new Response(JSON.stringify({ success: true, result: [{ results: [] }] }), { status: 200 });
    }
    if (url.includes('accounts:delete')) {
      if (opts.firebaseDelete === 'too_old') {
        return new Response(JSON.stringify({ error: { message: 'CREDENTIAL_TOO_OLD_LOGIN_AGAIN' } }), { status: 400 });
      }
      if (opts.firebaseDelete === 'error') {
        return new Response(JSON.stringify({ error: { message: 'INTERNAL' } }), { status: 500 });
      }
      return new Response(JSON.stringify({ kind: 'identitytoolkit#DeleteAccountResponse' }), { status: 200 });
    }
    throw new Error('unexpected network call in test: ' + url);
  });
  vi.stubGlobal('fetch', fake);
  return calls;
}

const req = (token?: string) =>
  new NextRequest('http://localhost:3000/api/user/account', {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

describe('DELETE /api/user/account', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = 'fake-key-for-test';
    process.env.CLOUDFLARE_ACCOUNT_ID = 'acc';
    process.env.CLOUDFLARE_API_TOKEN = 'tok';
    process.env.CLOUDFLARE_D1_DATABASE_ID = 'db';
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    for (const k of ['NEXT_PUBLIC_FIREBASE_API_KEY', 'CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_D1_DATABASE_ID']) {
      process.env[k] = '';
    }
  });

  it('rejects a request without a token', async () => {
    const calls = installFakeNetwork({});
    const res = await DELETE(req());
    expect(res.status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it('deletes stored questions, then the profile row, then the Firebase login — only for the token owner', async () => {
    const calls = installFakeNetwork({ firebaseDelete: 'ok' });
    const res = await DELETE(req('eyJ.real.token'));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, deleted: { history: true, profile: true, account: true } });

    const d1 = calls.filter((c) => c.url.includes('/d1/database/'));
    expect(d1.map((c) => c.body.sql)).toEqual([
      'DELETE FROM user_queries WHERE userId = ?',
      'DELETE FROM users WHERE id = ?',
    ]);
    expect(d1.every((c) => c.body.params[0] === 'uid_real_1')).toBe(true);

    const order = calls.map((c) =>
      c.url.includes('lookup') ? 'verify' : c.url.includes('/d1/') ? 'd1' : c.url.includes('accounts:delete') ? 'firebase' : '?'
    );
    expect(order).toEqual(['verify', 'd1', 'd1', 'firebase']);
    expect(calls.at(-1)!.body).toEqual({ idToken: 'eyJ.real.token' });
  });

  it('does not touch Firebase and reports 503 when the database cannot be reached', async () => {
    const calls = installFakeNetwork({ d1Fails: true });
    const res = await DELETE(req('eyJ.real.token'));
    expect(res.status).toBe(503);
    expect(calls.some((c) => c.url.includes('accounts:delete'))).toBe(false);
  });

  it('asks for a fresh sign-in when Firebase says the login is too old, and says the data is already gone', async () => {
    installFakeNetwork({ firebaseDelete: 'too_old' });
    const res = await DELETE(req('eyJ.real.token'));
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toBe('requires_recent_login');
    expect(body.dataDeleted).toBe(true);
    expect(body.message).toBeTruthy();
    expect(body.messageEn).toBeTruthy();
  });

  it('never reports success when the Firebase deletion fails', async () => {
    installFakeNetwork({ firebaseDelete: 'error' });
    const res = await DELETE(req('eyJ.real.token'));
    expect(res.status).toBe(502);
    expect((await res.json()).success).toBeUndefined();
  });
});
