/**
 * Retired: `mylaws-app` used to serve an old Flutter web build (2026-11-23) that still claimed answers came
 * from "Llama 3.2" and shipped sample data. Every request now goes to the real site.
 */
const SITE = 'https://mylaws-bd.vercel.app';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const target = url.pathname.startsWith('/api/') ? SITE : `${SITE}${url.pathname === '/' ? '' : url.pathname}`;
    return new Response(null, {
      status: 301,
      headers: { Location: target, 'Cache-Control': 'public, max-age=3600' },
    });
  },
};
