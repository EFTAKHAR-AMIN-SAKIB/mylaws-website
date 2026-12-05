# DEPRECATED — do not use for new work

This Cloudflare Worker (`mylaws-api`) was the app's own backend: a second copy of the answer logic,
with its own corpus snapshot (`provisions.json`) and its own quota handling.

Since branch `mylaws-a-to-z` (December 2026) the Flutter app talks only to the website's API
(`https://mylaws-bd.vercel.app/api/*`): one corpus, one set of provision IDs, real Firebase ID-token
auth and one D1 quota. No app code calls this Worker any more
(`AppConfig.deprecatedWorkerApiBaseUrl` is kept only so old references compile, and is marked
`@Deprecated`).

**Status of the deployed Worker (2026-12-05):** retired with the owner's approval. The `mylaws-api`
script was replaced by [`retired.js`](./retired.js), which answers **410 Gone** on every route and
points to the website. It was uploaded with no bindings, so the Worker no longer has the D1 binding or
the model key. The D1 database itself and the other Workers (`mylaws-app`, `mylaws-model-uploader`)
were not changed. `index.js` stays here for reference; the script that was deployed before
retirement was saved under `backups/` (not committed). APKs older than 1.1.0 that still call this
Worker get the 410 message asking the user to update.

Do not add features here. Fix answer behaviour in the website (`src/app/api/answer`, `src/lib/*`).
