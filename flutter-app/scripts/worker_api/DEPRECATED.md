# DEPRECATED — do not use for new work

This Cloudflare Worker (`mylaws-api`) was the app's own backend: a second copy of the answer logic,
with its own corpus snapshot (`provisions.json`) and its own quota handling.

Since branch `mylaws-a-to-z` (December 2026) the Flutter app talks only to the website's API
(`https://mylaws-bd.vercel.app/api/*`): one corpus, one set of provision IDs, real Firebase ID-token
auth and one D1 quota. No app code calls this Worker any more
(`AppConfig.deprecatedWorkerApiBaseUrl` is kept only so old references compile, and is marked
`@Deprecated`).

**Status of the deployed Worker:** still deployed and unchanged. It has not been redeployed or
deleted. Retiring it (removing the route or deleting the Worker) changes live infrastructure, so it
needs the owner's explicit approval. Installed APKs from before this change may still call it. Check
the Worker's request analytics before retiring it.

Do not add features here. Fix answer behaviour in the website (`src/app/api/answer`, `src/lib/*`).
