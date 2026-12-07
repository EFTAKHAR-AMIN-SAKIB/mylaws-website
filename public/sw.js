/*
 * MyLaws service worker: an offline page for page loads, nothing else.
 *
 * - Only page navigations (GET, mode "navigate") are handled: network first, and when the network fails the
 *   cached /offline.html is shown instead of the browser's error page.
 * - API calls, answers, scripts and images are never intercepted or cached here (apart from the offline
 *   page's own icon), so a citizen never sees a stale legal answer and nothing personal is stored by this worker.
 * - Bump VERSION to replace the cached offline page; old caches are deleted on activate.
 */
const VERSION = 'mylaws-shell-v1';
const OFFLINE_URL = '/offline.html';
const PRECACHE = [OFFLINE_URL, '/icons/maskable-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('mylaws-shell-') && k !== VERSION).map((k) => caches.delete(k)));
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // The offline page's own files (its icon) come from the cache, so the page is complete with no network.
  const url = new URL(req.url);
  if (url.origin === self.location.origin && PRECACHE.includes(url.pathname) && req.mode !== 'navigate') {
    event.respondWith(caches.match(url.pathname).then((hit) => hit || fetch(req)));
    return;
  }
  if (req.mode !== 'navigate') return;
  event.respondWith(
    (async () => {
      try {
        const preloaded = await event.preloadResponse;
        if (preloaded) return preloaded;
        return await fetch(req);
      } catch {
        const cached = await caches.match(OFFLINE_URL);
        return cached || Response.error();
      }
    })()
  );
});
