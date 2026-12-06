/**
 * mylaws-d1-proxy: the web app's only door to D1 when D1_TRANSPORT=proxy (src/lib/cloudflare.ts).
 *
 * Why: the REST API needs an account-wide Cloudflare token in Vercel (audit M16) and goes through
 * api.cloudflare.com; this Worker uses a D1 binding instead, so it holds no token at all.
 *
 * Security:
 * - POST /query only. Body {sql, params}, at most 16 KB.
 * - Signed: x-mylaws-ts (ms) and x-mylaws-sig = hex HMAC-SHA256(PROXY_SECRET, `${ts}.${body}`);
 *   requests older or newer than 60 s are refused.
 * - Only the exact statements the app uses (ALLOWED_SQL, from allowlist.json, whitespace-normalised)
 *   run; anything else is 403. Params must be strings, numbers, booleans or null.
 * - Responses never echo the SQL or params; errors are by name only.
 *
 * The deploy script (scripts/deploy_d1_proxy.mjs) inlines allowlist.json as ALLOWED_SQL.
 */
/* global ALLOWED_SQL */
const ALLOW = new Set(typeof ALLOWED_SQL !== 'undefined' ? ALLOWED_SQL : []);
const MAX_BODY = 16 * 1024;
const MAX_SKEW_MS = 60_000;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function sameHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const normaliseSql = (sql) => String(sql || '').replace(/\s+/g, ' ').trim();

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method !== 'POST' || url.pathname !== '/query') return json({ success: false, error: 'not_found' }, 404);
    if (!env.PROXY_SECRET || !env.DB) return json({ success: false, error: 'not_configured' }, 503);

    const body = await req.text();
    if (body.length > MAX_BODY) return json({ success: false, error: 'too_large' }, 413);
    const ts = req.headers.get('x-mylaws-ts') || '';
    const sig = req.headers.get('x-mylaws-sig') || '';
    if (!/^\d{13}$/.test(ts) || Math.abs(Date.now() - Number(ts)) > MAX_SKEW_MS) return json({ success: false, error: 'unauthorized' }, 401);
    if (!sameHex(await hmacHex(env.PROXY_SECRET, `${ts}.${body}`), sig)) return json({ success: false, error: 'unauthorized' }, 401);

    let q;
    try {
      q = JSON.parse(body);
    } catch {
      return json({ success: false, error: 'bad_json' }, 400);
    }
    const sql = normaliseSql(q?.sql);
    if (!ALLOW.has(sql)) return json({ success: false, error: 'sql_not_allowed' }, 403);
    const params = Array.isArray(q?.params) ? q.params : [];
    if (params.length > 20 || params.some((p) => p !== null && !['string', 'number', 'boolean'].includes(typeof p))) {
      return json({ success: false, error: 'bad_params' }, 400);
    }

    try {
      const r = await env.DB.prepare(sql).bind(...params).all();
      return json({ success: true, results: r.results || [], meta: { duration: r.meta?.duration ?? null } });
    } catch (e) {
      return json({ success: false, error: (e && e.name) || 'Error' }, 500);
    }
  },
};
