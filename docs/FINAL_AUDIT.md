# MyLaws — Final audit (2026-12-06, branch `mylaws-final`)

Scope: every API route, the answer pipeline, Cloudflare (D1, Workers, R2, token), Firebase (what the public endpoints show), Vercel, the Flutter app and repo hygiene. Method: code reading (two read-only review passes plus my own checks), read-only API calls to Cloudflare, Vercel and Firebase with the keys in `.env` (never printed), and HTTP probes of the live services. Every finding marked **fixed** has a test or a live check named next to it.

Status key: **fixed** (changed and verified) · **yours** (needs your decision or an account only you have) · **planned** (scheduled in a later phase of this mission) · **open** (known, not scheduled).

---

## Critical

| # | Finding | Evidence | Status |
|---|---|---|---|
| C1 | **Anyone could upload or overwrite files in the model bucket.** The `mylaws-model-uploader` Worker checked its upload secret only `if (env.UPLOAD_SECRET && …)`; no secret was bound (its only binding was the R2 bucket), so `/multipart/create`, `/multipart/part`, `/multipart/complete` and `/multipart/abort` were open to anyone, on a bucket also served publicly at `pub-4173…r2.dev`. | Worker source (downloaded via `/workers/scripts/…/content/v2`): `if (env.UPLOAD_SECRET && authHeader !== env.UPLOAD_SECRET)`. Read-only probe: `GET /status?key=Qwen…gguf` → 200 with object metadata, no secret. | **fixed** `49e16ac`: read-only Worker `cloudflare/model-download/index.js` (GET/HEAD for allowlisted keys, ranges, no write path). Live: `/status` 404, `POST /multipart/create` 405, `PUT /multipart/part` 405, allowlisted HEAD 200, `Range: bytes=0-99` 206. Public r2.dev URL switched off (HEAD now 401). `tests/model_download_worker.test.ts` (10). |
| C2 | **Offline answers sent most Bangla questions to a child "family quarrel" reply.** The keyword `'মা'` matched inside `আমার` (my); the branch also ignored the specialist bypass. "আমার স্বামী আমাকে মারধর করে" (my husband beats me) was told elders' quarrels pass and no GD is needed. Guests always get offline answers. | `offline_legal_inference_engine.dart` family list (`'মা'`, `'ma'`, any single family word), branch `} else if (isFamilyDistress) {`. | **fixed** `832ff9f`: needs a family word **and** a distress cue, never on violence, respects the bypass; Latin keywords match whole words; 999 first in immediate danger (`emergency_detector.dart`, same rules as `src/lib/emergency.ts`). `test/offline_routing_safety_test.dart` (12); the old engine fails 7. |
| C3 | **User data in public git history.** Three October D1 backups (`backups/d1_backup_2026-10-30*.json`, commits `5293b4c`, `d7b92ac`, `0dc127f`, untracked in `7b2c242`) contain a `users` table (one real email: the owner's) and `user_queries` (questions). | `git log --all -- backups/` | **yours** (already decision 6 in PROGRESS): rewriting history needs a force-push that breaks clones and tags. |

## High

| # | Finding | Evidence | Status |
|---|---|---|---|
| H1 | **Grounding accepted numbers from provisions the answer did not cite**; an answer citing nothing ("general guidance") could state legal numbers with no source shown. | `meta.ts` step 8 passed all `candidateSources` to `findUngroundedClaims`. | **fixed** `d0018e6` (stricter only): only cited provisions count; no legal number without a cited source (999/16699 still allowed). `tests/grounding_strict.test.ts`. *Not done:* pairing each number with its unit (planned for Phase B, measured against the eval so it does not raise false rejections). |
| H2 | **Phone numbers of 7+ digits were never checked** ("Call 01712345678" passed). | `grounding.ts` `STANDALONE_LONG = /(\d{3,6})/`. | **fixed** `d0018e6`: phone-like numbers (incl. `+880 1712 345678`, `01712-345678`) must be in a cited source or the office directory. Same test file. |
| H3 | **"today"/"আজ" anywhere added the fact "within the 30-day statutory limitation"** (labelled as user input, reused in later turns and drafts). | `workflow.ts` occurrence_date values. | **fixed** `d0018e6`: the date word is stored as said; "আজ" inside a word no longer matches. `tests/assumed_facts_audit.test.ts`. |
| H4 | **Follow-up templates assumed facts**: read the assistant's own replies, gave shop-theft/motorbike-theft answers to any "dokan"/"car", and took "No, the police refused…" as a fact correction. | `followup.ts` (`fullContextText` from all turns; vehicle/shop regexes). | **fixed** `d0018e6`: citizen turns only; theft templates need a theft; the named vehicle is echoed; police replies are not corrections. Same test file (10 tests). |
| H5 | **Stale public copy of the app**: Worker `mylaws-app` served a 2026-11-23 Flutter web build containing "Llama 3.2" (6×), "Local AI" (4×) and "SYNTHETIC" sample data (6×). | `main.dart.js` from `mylaws-app.<subdomain>.workers.dev`. | **fixed** `bff6e14`: every path 301 → mylaws-bd.vercel.app (verified). Backup in `backups/mylaws-app_2026-12-06/`. |
| H6 | **Secrets stored as plain (readable) Vercel variables**: `MODEL_API_KEY`, `CLOUDFLARE_API_TOKEN` (all three environments). | Vercel API `/v9/projects/…/env`: `type: plain`. | **fixed**: converted to `encrypted` after checking each value equals `.env` by hash (values never printed). Takes effect for new deployments. |
| H7 | **Old MyLaws copy at `mylawsbd.vercel.app`** (not in this Vercel team): corpus `2026.11.26`, 1,046 provisions, the removed "Verified Lawyers"/"Advocate" directory, an AI key configured — and it is an **authorized Firebase sign-in domain**. | `/api/status` and page HTML of both hosts; Firebase `v1/projects` → `authorizedDomains`. | **yours**: take that deployment down in the account that owns it, remove `mylawsbd.vercel.app` from Firebase → Authentication → Settings → Authorized domains, and rotate `MODEL_API_KEY` (it may use the same key). |
| H8 | **Wrong legal aid number in the app**: About and Home showed 16430. The national portal lists NLASO's toll-free number as 16699 (16430 is the tail of its long code +880 9612 316430). | bangladesh.gov.bd "জরুরি হটলাইন" page, read 2026-12-06; nlaso.gov.bd itself failed TLS verification. | **fixed** `e576533`: 16699; `test/legal_aid_helpline_test.dart`. The corpus explanation of `legalaid-16` says "16430 / 16699": **listed, not changed** (corpus text changes go through the verification pipeline). |
| H9 | **Call and law-link buttons did nothing on Android 11+** (no `<queries>`, so `canLaunchUrl` is false at targetSdk 36). | `AndroidManifest.xml`; `office_detail_sheet.dart:18`, `source_sheet.dart:75`. | **fixed** `7e15053`; `test/android_manifest_test.dart`. Device check pending (Phase F build). |
| H10 | **READMEs overstated or were wrong**: production URL `mylaws-ai`, "verified lawyers", APK 1.1.0, Drift/FTS5 and an offline Llama model, "zero hallucination", Labour s.289, "99 tests", API 35, legal aid 16430. | `README.md`, `flutter-app/README.md`. | **fixed** `e576533`. |
| H11 | **Release APK signed with the debug key** (no upgrade path to a Play Store key). | `android/app/build.gradle` release `signingConfig signingConfigs.debug`. | **yours**: keystore (steps in `docs/PLAY_STORE_RELEASE.md`, Phase F). Labelled honestly as a preview everywhere. |
| H12 | **Qwen/Llama download code still compiled in** (URLs, tiers, `startDownload`, a Bangla error naming "Llama 3.2"; SHA-256 never checked). The UI no longer offers it. | `app_config.dart:36-56`, `local_model_provider.dart`. | **planned** (Phase D replaces it with the gated, SHA-checked download; a cleanup step keeps deleting old `.gguf` files). |
| H13 | **Functions run in `iad1` (US East)**, far from Bangladesh. | Vercel project `serverlessFunctionRegion: iad1`. | **planned** (Phase C): the LLM providers are US-hosted, so the move must be measured (citizen→function vs function→LLM) before switching. |

## Medium

| # | Finding | Evidence | Plan |
|---|---|---|---|
| M1 | `/api/translate` calls the model for any signed-in user with no quota (10/min/IP only). | `translate/route.ts` model path. | Phase C: count it against the daily quota (or accept only a server-signed answer id). |
| M2 | Quota can be exceeded with parallel requests: checked before the model call, consumed after, `allowed` ignored. | `answer/route.ts` check → `recordResult`. | Phase C: reserve first, refund on failure, 429 when not allowed. |
| M3 | Facts the model "extracts" are not validated and pre-fill drafts as `user_confirmed`. | `meta.ts` `extractedFacts`; `drafts/page.tsx`. | Phase B: whitelist field ids, keep only values present in the citizen's own text. |
| M4 | Office links attached to model steps by position. | `answer/route.ts` office mapping. | Phase B: match by forum or drop. |
| M5 | `/api/answer` accepts unbounded history and facts (CPU amplification, signed-in only). | `answer/route.ts` request parsing. | Phase C: last 6 turns, ≤30 facts × 500 chars. |
| M6 | `DELETE /api/user/history` reports success when D1 failed. | `user/history/route.ts`. | Phase C: 503 when not deleted. |
| M7 | Banglish detection uses a ~40-word allowlist ("malik 3 mash er salary dey nai" → English). | `src/lib/text.ts`. | Phase B (language correctness is a metric there). |
| M8 | Almost every message counts as a follow-up once history exists; the topic-shift guard needs 6+ words. | `followup.ts` `isFollowUpQuery`. | Phase B conversation eval. |
| M9 | No Content-Security-Policy header. | Production response headers (HSTS, XFO DENY, nosniff, Referrer-Policy, Permissions-Policy present). | Phase E: report-only CSP first, then enforce. |
| M10 | Firebase password policy: minimum 6 characters; reCAPTCHA not enforced for email/password. | `v2/passwordPolicy`, `v2/recaptchaConfig`. | **yours** (Firebase console; no admin credential here): minimum 8+, consider reCAPTCHA. |
| M11 | Firebase web API key accepted from any referrer. It is public by design; Generative Language API is already denied for it. | Probe with `Referer: evil.example.com` → 200. | **yours** (Google Cloud console → Credentials): restrict to Identity Toolkit, Token Service and Firebase Installations, plus HTTP referrers `mylaws-bd.vercel.app/*`, `localhost/*`, and an Android app restriction (package `bd.mylaws.frontend` + SHA-1 of the signing key). |
| M12 | Unused heavy app dependencies (`drift`, `sqlite3_flutter_libs`, `crypto`, `share_plus`); the Drift database is orphaned. | `pubspec.yaml`; no imports. | Phase D/F (APK size). |
| M13 | Release wiring test does not check bundled fixture assets (`contract/fixtures/` ships in the APK) or conditional imports. | `test/release_wiring_test.dart`, `pubspec.yaml`. | Phase F. |
| M14 | `AarMetadata` checks disabled; README build used `--android-skip-build-dependency-validation`. | `build.gradle:88-90`. | Phase F. |
| M15 | Second R2 bucket `ttc-network-study` (not MyLaws: 2 PDFs, 2 test files) has public r2.dev access on. | Cloudflare R2 API. | **yours** (not touched: another project). |
| M16 | The Cloudflare token is account-wide (it can read and change Workers, R2 and D1) and lives in Vercel. | Token verify OK; its policy list is not readable with itself. | Phase C (D1 proxy removes it from Vercel) or **yours** (narrow it to D1 edit only). |

## Low

- L1 Cron secret compared with `!==` (not constant-time); it does refuse when unset (`cron/retention/route.ts:11`). Phase C.
- L2 `/api/status` is public and lists provider ids, models and circuit state. Phase C (protected detail section; public part keeps only status and corpus version).
- L3 `/api/translate` has no try/catch around retrieval (Next's default 500); client `requestId` echoed unchecked. Phase C.
- L4 Rate-limit gaps: per-instance memory without Upstash (no `UPSTASH_*` in `.env`, so it stays: open); D1 quota read runs before the IP limit. Phase C.
- L5 Production retrieval differs from local: `semantic_index.json` is excluded from deploys (`.vercelignore`) and only 61% built. Open (Gemini embedding quota).
- L6 Answers are long (prompt asks 120-220 words + checklist; deterministic `legal_en` ≈ 378 words). Phase B.
- L7 App error banners ignore the app language; "Request cancelled by user" shown in English. Phase E.
- L8 `ACCESS_NETWORK_STATE` permission unused by any package. Phase F.
- L9 `GeneratedPluginRegistrant.java` tracked and modified locally. Phase F.
- L10 `CLOUDFLARE_VECTORIZE_INDEX` set in Vercel, read by nothing. Phase C.
- L11 Old corpus copy in D1 (`provisions` 1,650 rows, `acts` 106, `corpus_metadata` 24) while answers come from the bundled corpus. Phase C (backup, prove unused, drop).
- L12 `user_queries` has no indexes (only `provisions` has two). Phase C.

## What is sound (checked)

- Firebase ID tokens verified locally (RS256, issuer, audience, expiry, auth_time); `test_` tokens refused in production; `/api/dev/*` 404 in production; `no-store` on every API except `/sources`; errors are generic; bad JSON → 400.
- Email enumeration protection is on (`createAuthUri` returns no `registered` field). No Firestore, Storage or Realtime Database is in use (all 404 unauthenticated). Authorized domains otherwise: `localhost`, `mylaws-bd.firebaseapp.com`, `mylaws-bd.web.app`, `mylaws-bd.vercel.app`.
- `mylaws-api` Worker returns 410 everywhere (retired). D1 time travel is available (bookmark present). Cron `/api/cron/retention` is defined only on production.
- Security headers: HSTS (2 years, preload), X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy.
- Secrets scan: no key or token in the working tree or in all 98 commits (only empty placeholders and test stubs); `.env` files are ignored and untracked. The root `.gitignore` now also covers `.env.*`, keystores, credential files and model files (`a6e8777`).
- App: `allowBackup=false`, no cleartext traffic (targetSdk 36 default), only INTERNET and ACCESS_NETWORK_STATE, R8 + shrinkResources on, minSdk 26 / targetSdk 36, release entry points never reach the fixture adapter.

## Verification of the fixes in this pass

- Web: `npx tsc --noEmit` clean, `npm run lint` clean, `npm test` **62 files, 607 passed**, 1 skipped (the opt-in live benchmark).
- App: `flutter analyze lib test` no issues, `flutter test` **189 passed**.
- Live: Worker and bucket probes above; `mylaws-app` 301; Vercel variable types read back as `encrypted`.
