/**
 * Read-only law-pack Worker (deployed as `mylaws-law-pack`, bucket binding PACKS -> mylaws-law-packs).
 * See docs/OTA_LAW_PACK.md.
 *
 * Serves only these keys, GET and HEAD, with byte ranges so the app can resume a download:
 *   v1/latest/manifest.json                      short cache: a re-point (rollback) reaches apps quickly
 *   v1/packs/<packVersion>/manifest.json         immutable
 *   v1/packs/<packVersion>/law-pack.tar.gz       immutable
 * There is no upload, overwrite, delete or listing path: packs are put into R2 by
 * scripts/publish_law_pack.mjs through the Cloudflare API, never via this Worker.
 * Everything a client fetches is checked by the app against an Ed25519 signature anyway.
 */

const KEY_RE = /^v1\/(?:latest\/manifest\.json|packs\/\d{4}\.\d{2}\.\d{2}\.\d{4}(?:-[a-z0-9]{1,12})?\/(?:manifest\.json|law-pack\.tar\.gz))$/;

export function allowedKey(pathname) {
  const key = pathname.replace(/^\/+/, '');
  return KEY_RE.test(key) ? key : null;
}

export function cacheControl(key) {
  return key === 'v1/latest/manifest.json'
    ? 'public, max-age=300, stale-while-revalidate=60'
    : 'public, max-age=31536000, immutable';
}

export function parseRange(rangeHeader) {
  if (!rangeHeader) return undefined;
  const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return undefined;
  const offset = Number(match[1]);
  if (match[2]) {
    const end = Number(match[2]);
    if (end < offset) return undefined;
    return { offset, length: end - offset + 1 };
  }
  return { offset };
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range, If-None-Match, If-Range',
  'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges, ETag',
};

function headers(key, extra = {}) {
  const h = new Headers(CORS);
  h.set('X-Content-Type-Options', 'nosniff');
  if (key) {
    h.set('Content-Type', key.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/gzip');
    h.set('Cache-Control', cacheControl(key));
    h.set('Accept-Ranges', 'bytes');
  }
  for (const [k, v] of Object.entries(extra)) h.set(k, v);
  return h;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: headers() });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: headers(null, { Allow: 'GET, HEAD, OPTIONS' }) });
    }
    const key = allowedKey(new URL(request.url).pathname);
    if (!key) return new Response('Not found', { status: 404, headers: headers() });

    try {
      if (request.method === 'HEAD') {
        const head = await env.PACKS.head(key);
        if (!head) return new Response(null, { status: 404, headers: headers() });
        return new Response(null, {
          status: 200,
          headers: headers(key, { ETag: head.httpEtag, 'Content-Length': String(head.size) }),
        });
      }
      const range = parseRange(request.headers.get('range'));
      const object = await env.PACKS.get(key, { range, onlyIf: request.headers });
      if (!object) return new Response('Not found', { status: 404, headers: headers() });
      const h = headers(key, { ETag: object.httpEtag });
      if (range && object.range) {
        const length = object.range.length ?? object.size - object.range.offset;
        h.set('Content-Range', `bytes ${object.range.offset}-${object.range.offset + length - 1}/${object.size}`);
        h.set('Content-Length', String(length));
      }
      const status = object.body ? (range ? 206 : 200) : 304;
      return new Response(object.body ?? null, { status, headers: h });
    } catch {
      return new Response('Download failed', { status: 500, headers: headers() });
    }
  },
};
