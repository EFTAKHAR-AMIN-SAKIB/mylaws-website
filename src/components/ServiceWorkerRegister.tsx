'use client';

import { useEffect } from 'react';

/**
 * Registers /sw.js (an offline page for page loads; see public/sw.js) in production builds only, after the
 * page has loaded so it never competes with the first paint. In development a stale worker would only get
 * in the way, so any worker left from a production run on localhost is removed.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
      return;
    }
    const register = () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // An offline page is a nicety: if registration fails the site works exactly as before.
      });
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }, []);
  return null;
}
