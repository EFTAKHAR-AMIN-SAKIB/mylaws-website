import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';
import { LEGACY_HOSTS, SITE_URL } from '@/lib/siteUrl';

// The *.vercel.app alias: its pages go to www.mylaws.app, but its /api must keep answering, because app
// versions up to 1.2.2 call it there and their HTTP client does not follow a redirect for a POST.
describe('legacy host redirect', () => {
  it('redirects pages, never /api', async () => {
    const rules = (await nextConfig.redirects!()).filter((r) => r.has?.some((h) => h.type === 'host'));
    expect(rules).toHaveLength(LEGACY_HOSTS.length);
    for (const r of rules) {
      expect(r.destination).toBe(`${SITE_URL}/:path`);
      // source is "/:path(<pattern>)": the pattern matches the path after the first slash.
      expect(r.source.startsWith('/:path(') && r.source.endsWith(')')).toBe(true);
      const pattern = r.source.slice('/:path('.length, -1);
      const re = new RegExp('^(?:' + pattern + ')$');
      const redirected = (path: string) => re.test(path.slice(1));
      for (const page of ['/', '/drafts', '/ask', '/download', '/apis-of-the-law']) expect(redirected(page), page).toBe(true);
      for (const api of ['/api', '/api/answer', '/api/status', '/api/user/sync']) expect(redirected(api), api).toBe(false);
    }
  });

  it('the site address is www.mylaws.app, not the vercel.app alias', () => {
    expect(SITE_URL).toBe('https://www.mylaws.app');
  });
});
