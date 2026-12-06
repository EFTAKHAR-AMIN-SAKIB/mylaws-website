/**
 * Read-only model download Worker (deployed as `mylaws-model-uploader`, the name the app's URLs use).
 *
 * Replaces the old uploader, whose upload endpoints were open to anyone because its secret check was
 * skipped when no secret was set. This Worker only reads: GET and HEAD for the files in ALLOWED_KEYS,
 * with byte ranges so downloads can resume. There is no upload, overwrite, delete or listing path.
 * Files are put into the bucket by the owner with the Cloudflare dashboard or wrangler, never via HTTP.
 */

/** Files that may be downloaded. Anything else is 404, even if it is in the bucket. */
export const ALLOWED_KEYS = new Set([
  // Legacy files that old app versions may still resume. The current app does not offer them.
  'Qwen2.5-0.5B-Instruct-Q4_K_M.gguf',
  'Llama-3.2-1B-Instruct-Q4_K_M.gguf',
]);

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range, If-None-Match, If-Match, If-Range',
  'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges, ETag',
};

function withCors(headers = new Headers()) {
  for (const [k, v] of Object.entries(CORS_HEADERS)) headers.set(k, v);
  return headers;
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

/** The requested file name: `/download?key=…` or `/download/<key>`. */
export function requestedKey(url) {
  if (url.pathname !== '/download' && !url.pathname.startsWith('/download/')) return null;
  const key = url.searchParams.get('key') || decodeURIComponent(url.pathname.replace(/^\/download\/?/, ''));
  return key || null;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: withCors() });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: withCors(new Headers({ Allow: 'GET, HEAD, OPTIONS' })) });
    }
    const url = new URL(request.url);
    const key = requestedKey(url);
    if (!key || !ALLOWED_KEYS.has(key)) return new Response('Not found', { status: 404, headers: withCors() });

    try {
      if (request.method === 'HEAD') {
        const head = await env.BUCKET.head(key);
        if (!head) return new Response(null, { status: 404, headers: withCors() });
        const h = withCors();
        h.set('Accept-Ranges', 'bytes');
        h.set('ETag', head.httpEtag);
        h.set('Content-Type', 'application/octet-stream');
        h.set('Content-Length', String(head.size));
        return new Response(null, { status: 200, headers: h });
      }

      const range = parseRange(request.headers.get('range'));
      const object = await env.BUCKET.get(key, { range, onlyIf: request.headers });
      if (!object) return new Response('Not found', { status: 404, headers: withCors() });
      const h = withCors();
      h.set('Accept-Ranges', 'bytes');
      h.set('ETag', object.httpEtag);
      h.set('Content-Type', 'application/octet-stream');
      h.set('Cache-Control', 'public, max-age=86400');
      if (range && object.range) {
        const end = object.range.offset + (object.range.length ? object.range.length - 1 : 0);
        h.set('Content-Range', `bytes ${object.range.offset}-${end}/${object.size}`);
      }
      const status = object.body ? (range ? 206 : 200) : 304;
      return new Response(object.body ?? null, { status, headers: h });
    } catch {
      // No internal error text to the client.
      return new Response('Download failed', { status: 500, headers: withCors() });
    }
  },
};
