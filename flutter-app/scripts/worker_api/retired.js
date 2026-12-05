/**
 * Retired `mylaws-api` Worker (deployed 2026-12-05, approved by the owner).
 *
 * The old Worker (index.js in this folder, kept for reference) was a second answer backend with its
 * own 166-provision corpus, no authentication, a fake quota and a fake account deletion. The app now
 * uses the website's API only. Every route answers 410 Gone and points to the website.
 *
 * Deploy: upload this file as the `mylaws-api` script with NO bindings (no D1, no model key).
 * This does not touch the D1 database itself or any other Worker.
 */
const BODY = JSON.stringify({
  error: 'gone',
  message: 'এই পুরোনো সার্ভিস বন্ধ করা হয়েছে। MyLaws অ্যাপটি হালনাগাদ করুন অথবা https://mylaws-bd.vercel.app ব্যবহার করুন।',
  messageEn: 'This old MyLaws service has been retired. Please update the app or use https://mylaws-bd.vercel.app.',
  replacement: 'https://mylaws-bd.vercel.app',
});

export default {
  async fetch() {
    return new Response(BODY, {
      status: 410,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Access-Control-Allow-Origin': '*',
      },
    });
  },
};
