/**
 * The model download Worker must only read: no upload, overwrite or delete path, and only allowlisted files.
 * (The Worker it replaced accepted multipart uploads from anyone.)
 */
import { describe, expect, it } from 'vitest';
import worker, { ALLOWED_KEYS, parseRange } from '../cloudflare/model-download/index.js';

type Call = { op: string; key: string };
function fakeBucket() {
  const calls: Call[] = [];
  const obj = { size: 1000, httpEtag: '"e"', range: undefined as undefined | { offset: number; length?: number }, body: 'bytes' };
  return {
    calls,
    head: async (key: string) => { calls.push({ op: 'head', key }); return obj; },
    get: async (key: string, opts: { range?: { offset: number; length?: number } }) => {
      calls.push({ op: 'get', key });
      return { ...obj, range: opts.range };
    },
    put: async (key: string) => { calls.push({ op: 'put', key }); },
    delete: async (key: string) => { calls.push({ op: 'delete', key }); },
    createMultipartUpload: async (key: string) => { calls.push({ op: 'createMultipartUpload', key }); return { uploadId: 'x', key }; },
    resumeMultipartUpload: (key: string) => { calls.push({ op: 'resumeMultipartUpload', key }); return {}; },
  };
}
const allowed = [...ALLOWED_KEYS][0] as string;
const req = (method: string, path: string, headers: Record<string, string> = {}) => new Request(`https://w.example${path}`, { method, headers });

describe('model download Worker is read-only', () => {
  it.each([
    ['POST', '/multipart/create?key=evil.bin'],
    ['PUT', '/multipart/part?key=evil.bin&uploadId=x&partNumber=1'],
    ['POST', '/multipart/complete?key=evil.bin&uploadId=x'],
    ['POST', '/multipart/abort?key=evil.bin&uploadId=x'],
    ['DELETE', `/download?key=${allowed}`],
    ['PUT', `/download?key=${allowed}`],
  ])('%s %s is refused without touching the bucket', async (method, path) => {
    const bucket = fakeBucket();
    const res = await worker.fetch(req(method, path), { BUCKET: bucket });
    expect(res.status).toBe(405);
    expect(bucket.calls).toEqual([]);
  });

  it('the old status endpoint and unknown files are 404', async () => {
    for (const path of ['/status?key=' + allowed, '/download?key=secret.pdf', '/download/../x', '/']) {
      const bucket = fakeBucket();
      const res = await worker.fetch(req('GET', path), { BUCKET: bucket });
      expect(res.status).toBe(404);
      expect(bucket.calls).toEqual([]);
    }
  });

  it('serves an allowlisted file, with ranges for resuming', async () => {
    const bucket = fakeBucket();
    const full = await worker.fetch(req('GET', `/download?key=${allowed}`), { BUCKET: bucket });
    expect(full.status).toBe(200);
    expect(full.headers.get('Accept-Ranges')).toBe('bytes');
    const part = await worker.fetch(req('GET', `/download/${allowed}`, { Range: 'bytes=100-199' }), { BUCKET: bucket });
    expect(part.status).toBe(206);
    expect(part.headers.get('Content-Range')).toBe('bytes 100-199/1000');
    const head = await worker.fetch(req('HEAD', `/download?key=${allowed}`), { BUCKET: bucket });
    expect(head.headers.get('Content-Length')).toBe('1000');
    expect(bucket.calls.map((c) => c.op)).toEqual(['get', 'get', 'head']);
  });

  it('CORS allows only reading methods', async () => {
    const res = await worker.fetch(req('OPTIONS', '/download'), { BUCKET: fakeBucket() });
    expect(res.headers.get('Access-Control-Allow-Methods')).toBe('GET, HEAD, OPTIONS');
  });

  it('parses ranges strictly', () => {
    expect(parseRange('bytes=5-')).toEqual({ offset: 5 });
    expect(parseRange('bytes=10-5')).toBeUndefined();
    expect(parseRange('items=1-2')).toBeUndefined();
  });
});
