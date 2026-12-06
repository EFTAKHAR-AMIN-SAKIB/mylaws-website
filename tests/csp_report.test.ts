import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../src/app/api/csp-report/route';
import { CSP_REPORT_ONLY } from '../src/lib/csp';

function post(body: unknown) {
  return POST(new Request('http://localhost/api/csp-report', { method: 'POST', body: JSON.stringify(body) }));
}

describe('CSP report-only (M9)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('policy blocks framing and plugins, reports to /api/csp-report', () => {
    expect(CSP_REPORT_ONLY).toContain("frame-ancestors 'none'");
    expect(CSP_REPORT_ONLY).toContain("object-src 'none'");
    expect(CSP_REPORT_ONLY).toContain('report-uri /api/csp-report');
    expect(CSP_REPORT_ONLY).not.toMatch(/unsafe-eval/);
  });

  it('logs directive, blocked host and page path, never the query (a question can be in /ask?q=)', async () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await post({
      'csp-report': {
        'violated-directive': 'script-src',
        'blocked-uri': 'https://evil.example/x.js?token=abc',
        'document-uri': 'http://localhost:3100/ask?q=my+husband+beat+me',
      },
    });
    expect(res.status).toBe(204);
    expect(spy).toHaveBeenCalledTimes(1);
    const line = String(spy.mock.calls[0][0]);
    expect(JSON.parse(line)).toMatchObject({ event: 'csp_report_only', directive: 'script-src', blocked: 'evil.example', page: '/ask' });
    expect(line).not.toMatch(/husband|token|abc/);
  });

  it('accepts the Reporting API format and ignores junk', async () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await post([{ type: 'csp-violation', body: { effectiveDirective: 'img-src', blockedURL: 'https://x.example/a.png', documentURL: 'https://site/sources' } }]);
    expect(JSON.parse(String(spy.mock.calls[0][0]))).toMatchObject({ directive: 'img-src', blocked: 'x.example', page: '/sources' });
    const junk = await POST(new Request('http://localhost/api/csp-report', { method: 'POST', body: 'not json' }));
    expect(junk.status).toBe(204);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
