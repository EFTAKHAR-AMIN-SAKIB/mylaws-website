/**
 * The D1 proxy Worker (cloudflare/d1-proxy/index.js) and the flagged client in src/lib/cloudflare.ts,
 * end to end: the client signs, the Worker checks the signature, the time and the allowlist, and
 * queries its D1 binding. Default transport stays REST; a failing proxy falls back to REST.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { queryD1, signD1ProxyBody } from '../src/lib/cloudflare';

const ALLOWED = JSON.parse(fs.readFileSync('cloudflare/d1-proxy/allowlist.json', 'utf8')) as string[];
const SECRET = 'proxy-test-secret';
const ran: { sql: string; params: unknown[] }[] = [];
const env = {
  PROXY_SECRET: SECRET,
  DB: {
    prepare: (sql: string) => ({
      bind: (...params: unknown[]) => ({
        all: async () => {
          ran.push({ sql, params });
          return { results: [{ dailyQueryCount: 7 }], meta: { duration: 0.2 } };
        },
      }),
    }),
  },
};
let worker: { fetch: (req: Request, env: unknown) => Promise<Response> };

beforeAll(async () => {
  (globalThis as any).ALLOWED_SQL = ALLOWED;
  worker = (await import('../cloudflare/d1-proxy/index.js')).default;
});
afterEach(() => {
  ran.length = 0;
  vi.unstubAllGlobals();
  for (const k of ['D1_TRANSPORT', 'D1_PROXY_URL', 'D1_PROXY_SECRET', 'CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_D1_DATABASE_ID']) delete process.env[k];
});

const sel = ALLOWED.find((s) => s.startsWith('SELECT dailyQueryCount'))!;
async function signed(body: object, opts: { ts?: number; secret?: string; method?: string; path?: string } = {}) {
  const text = JSON.stringify(body);
  const ts = String(opts.ts ?? Date.now());
  return new Request(`https://proxy.test${opts.path ?? '/query'}`, {
    method: opts.method ?? 'POST',
    headers: { 'x-mylaws-ts': ts, 'x-mylaws-sig': await signD1ProxyBody(opts.secret ?? SECRET, ts, text) },
    body: opts.method === 'GET' ? undefined : text,
  });
}

describe('d1-proxy Worker', () => {
  it('runs an allowlisted statement with its params', async () => {
    const res = await worker.fetch(await signed({ sql: `  ${sel.replace(/ /g, '\n  ')} `, params: ['u1'] }), env);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ success: true, results: [{ dailyQueryCount: 7 }] });
    expect(ran).toEqual([{ sql: sel, params: ['u1'] }]);
  });

  it.each([
    ['a statement not on the list', { sql: 'DROP TABLE users', params: [] }, {}, 403],
    ['a SELECT * on users', { sql: 'SELECT * FROM users', params: [] }, {}, 403],
    ['a wrong secret', { sql: sel, params: ['u1'] }, { secret: 'nope' }, 401],
    ['an old timestamp', { sql: sel, params: ['u1'] }, { ts: Date.now() - 120_000 }, 401],
    ['an object param', { sql: sel, params: [{ x: 1 }] }, {}, 400],
    ['another path', { sql: sel, params: ['u1'] }, { path: '/admin' }, 404],
  ] as const)('refuses %s', async (_name, body, opts, status) => {
    const res = await worker.fetch(await signed(body, opts), env);
    expect(res.status).toBe(status);
    expect(ran).toHaveLength(0);
    expect(await res.text()).not.toContain('users WHERE');
  });

  it('refuses a request with no signature', async () => {
    const res = await worker.fetch(new Request('https://proxy.test/query', { method: 'POST', body: JSON.stringify({ sql: sel }) }), env);
    expect(res.status).toBe(401);
  });
});

describe('queryD1 transport flag', () => {
  const restUrl = 'https://api.cloudflare.com/client/v4/accounts/a/d1/database/d/query';
  const setRest = () => Object.assign(process.env, { CLOUDFLARE_ACCOUNT_ID: 'a', CLOUDFLARE_API_TOKEN: 't', CLOUDFLARE_D1_DATABASE_ID: 'd' });
  const restReply = () => new Response(JSON.stringify({ success: true, result: [{ results: [{ via: 'rest' }] }] }), { status: 200 });

  it('default is REST, the proxy is never called', async () => {
    setRest();
    Object.assign(process.env, { D1_PROXY_URL: 'https://proxy.test', D1_PROXY_SECRET: SECRET });
    const fetchMock = vi.fn(async (_url: string) => restReply());
    vi.stubGlobal('fetch', fetchMock);
    expect(await queryD1(sel, ['u1'])).toEqual([{ via: 'rest' }]);
    expect(fetchMock.mock.calls.map((c) => String(c[0]))).toEqual([restUrl]);
  });

  it('D1_TRANSPORT=proxy goes through the Worker (signed end to end)', async () => {
    Object.assign(process.env, { D1_TRANSPORT: 'proxy', D1_PROXY_URL: 'https://proxy.test/', D1_PROXY_SECRET: SECRET });
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => worker.fetch(new Request(url, init), env)));
    expect(await queryD1(sel, ['u1'])).toEqual([{ dailyQueryCount: 7 }]);
    expect(ran).toEqual([{ sql: sel, params: ['u1'] }]);
  });

  it('a failing proxy falls back to REST and logs it', async () => {
    setRest();
    Object.assign(process.env, { D1_TRANSPORT: 'proxy', D1_PROXY_URL: 'https://proxy.test', D1_PROXY_SECRET: SECRET });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetchMock = vi.fn(async (url: string) => (url.startsWith('https://proxy.test') ? new Response('{"success":false,"error":"x"}', { status: 500 }) : restReply()));
    vi.stubGlobal('fetch', fetchMock);
    expect(await queryD1(sel, ['u1'])).toEqual([{ via: 'rest' }]);
    expect(warn.mock.calls.some((c) => String(c[0]).includes('d1_proxy_fallback_to_rest'))).toBe(true);
    warn.mockRestore();
  });

  it('proxy only and it fails: null (unavailable), never empty rows', async () => {
    Object.assign(process.env, { D1_TRANSPORT: 'proxy', D1_PROXY_URL: 'https://proxy.test', D1_PROXY_SECRET: SECRET });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('network'); }));
    expect(await queryD1(sel, ['u1'])).toBeNull();
  });
});
