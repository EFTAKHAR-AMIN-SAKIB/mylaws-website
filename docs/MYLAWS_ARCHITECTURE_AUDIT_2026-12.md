# MyLaws — Architecture, Grounding & UX Audit (December 2026)

Scope: Next.js web app + API, Cloudflare D1 usage, corpus/RAG pipeline, Flutter app, the app's Cloudflare Worker backend, and the two offline models (Qwen 2.5 0.5B, Llama 3.2 1B).
Mission lens: every Bangladeshi citizen understands their rights and their next step, in simple Bangla or English, with zero invented law.

---

## 1. Verdicts at a glance

| Area | Verdict | Biggest problem found | Status |
|---|---|---|---|
| Answer grounding ("zero hallucination") | **Not yet safe** | Citations were checked, claims were not: a model could cite a real section and invent the deadline, fine, section number or helpline. Checklist and "what to do next" were never validated at all. | **Fixed** (claim-level grounding on everything the user sees) |
| Prompt / tone | Good intent, brittle | Prompt invited free-form "standard procedure" answers with no sources; hard-coded legal facts in the prompt bypassed citations. | **Rewritten** (humanized persona + hard rules) |
| Deterministic fallback | **Overfit to test cases** | Canned templates assert facts the user never said (e.g. "your brother… kept in lockup for 48 hours"). | Worst case **fixed**; templates need a full pass |
| Retrieval | Decent lexical, weak semantic | Dense vector index is not deployed, so "semantic" = character n-grams; "Short title" sections polluted results. | Short-title demotion **fixed**; dense index is P1 |
| Corpus data quality | Mixed | 529/1,736 digests carry a placeholder forum ("Police Station… or Civil Court"); 972 have an empty templated `appliesWhen`; 207 are only `auto_checked`. | Filtered before reaching the model; cleanup is P1 |
| Database (D1) architecture | **Not right for production** | D1 reached over the Cloudflare REST admin API from Vercel: 4–6 sequential cross-cloud calls per question, non-atomic quota, UTC day reset (06:00 in Dhaka). | Quota **made atomic, Dhaka-day, 2 calls**; transport change is P1 |
| Web architecture | Solid base, heavy client | The whole 10 MB corpus shipped to browsers on /ask, /sources, /terms (~1.7 MB gzipped JS each). `/api/sources` pulled 1,700 rows from D1 per request. | **Fixed**: /ask 1.78 MB → 228 kB, /sources 1.67 MB → 165 kB, /terms 1.66 MB → 161 kB |
| Flutter app | **Release build partly runs on demo fixtures** | Drafts in the production APK opened with "[SYNTHETIC SAMPLE]" text and were never persisted; new users saw two invented "saved conversations". | **Fixed** (real persisted drafts, empty history) — needs `flutter test` |
| Offline models | **Not used at all** | No LLM runtime is linked into the app; the GGUF files are downloaded (468–808 MB) and never loaded, while the UI said "Generated completely offline by local Llama 3.2 1B". Neither model officially supports Bangla. | Labels **made honest**; parity layer **written**; runtime is P0/P1 |
| App backend (Worker) | **Divergent second backend** | `mylaws-api` Worker has 166 provisions (web: 1,736), no auth on `/api/v1/answer`, a quota endpoint that always returns 30, and an account-delete endpoint that returns success without deleting anything. | Reported — must be fixed before the next release |

---

## 2. What was changed in this pass

### Web (all tests green: 242 passed; the 1 failing test is the APK checksum test, which needs the APK file and passes in the real repo)
- `src/lib/grounding.ts` (new): claim-level grounding. Every section/article number, number of days/months/years/hours, taka amount, lakh/crore, percentage, standalone phone number and act year in a model answer must be found in the supplied provisions, the curated context rules, or the verified helpline directory. Understands Bangla digits, Bangla and English number words ("৩০ (ত্রিশ) দিন", "three years", "পঞ্চাশ হাজার টাকা", "1.5 crore").
- `src/lib/meta.ts`:
  - validator now runs on the **whole visible answer** (answer + understanding + next step + title + every checklist step), not just `answer`;
  - new humanized system prompt (empathy sentence tied to the real situation, direct answer first, plain-word definitions of legal terms, one follow-up question when a missing fact changes the answer, 999 first in danger, 16699 when court-bound, honest "not in my verified sources" path with no numbers);
  - placeholder `forum` and templated `appliesWhen` are stripped before digests reach the model (`cleanDigestForModel`);
  - `reviewStatus` is passed to the model;
  - new `groundingLevel: 'statutory' | 'general_guidance'` on every model answer.
- `src/app/api/answer/route.ts`: greetings and "what can you do" no longer spend a daily question; topic-shift guard (a new problem mid-chat is retrieved on its own instead of being mixed with earlier turns); first IP of `x-forwarded-for` used for rate limiting; `groundingLevel` returned.
- `src/lib/userDb.ts`: quota day = Bangladesh calendar day; consume is one conditional `UPDATE … RETURNING` (race-free) + one `INSERT` (was up to 6 calls); read-only pre-check.
- `src/app/api/sources/route.ts`: serves the compiled corpus, supports `id`/`ids`/`q`/`category`/`page`/`pageSize`, CDN cache + ETag. `next.config.ts` excludes it from the global no-store rule; HSTS and Permissions-Policy added.
- Client bundle diet: `src/lib/text.ts` (client-safe helpers), `src/lib/provisionClientCache.ts`, `SourceDrawer` fetches on demand, `/sources` uses server pagination/search, `/terms` reads `version.json`, `/ask` lazy-loads the demo engine.
- UI honesty: the answer badge now says "General guidance — no specific law section found" when no verified provision covered the question, and "AI-assisted, checked against verified law" instead of "Meta-assisted" (the answering provider may be Gemini or Groq).
- `src/lib/hybridRetrieval.ts`: "Short title" sections demoted unless the user asks about the act itself.
- `src/lib/workflow.ts`: removed invented facts ("your brother", "48 hours") from the arrest template.
- Tests: `tests/claim_grounding.test.ts`, `tests/architecture_fixes.test.ts`; live-LLM test is now opt-in (`RUN_LIVE_LLM_TESTS=true`); `package-lock.json` re-synced (CI's `npm ci` was failing on a lockfile mismatch).

### Flutter (edited carefully, but NOT compiled here: no Flutter SDK was reachable. Run `flutter analyze && flutter test` before building.)
- `lib/data/local/local_draft_repository.dart` (new) and wired into `main.dart`, `main_live.dart`, `main_staging.dart`: drafts are built from the user's own facts and persisted on the phone.
- `saved_conversation_service.dart`: no more invented sample conversations for real users.
- `offline_legal_inference_engine.dart`: provenance is always `offlineGuided` (honest); fixed source IDs that did not exist in the app corpus (`labor-123`, `labour-289`, `family-5/6`, `muslim-family-9`, `ni-act-138`).
- `answer_card.dart`, `about_screen.dart`: removed "Generated offline by local Llama 3.2 1B" and "Meta Llama 3.3 70B" claims.
- `lib/core/services/offline_llm/grounded_offline_composer.dart` (new, not wired): `LocalLlmRuntime` interface, short Bangla/English prompt for small models, Dart port of the grounding validator, script check, timeout, deterministic fallback. Test: `test/grounded_offline_composer_test.dart`.
- Tests updated: `offline_ai_model_auto_setup_test.dart`, `saved_conversations_test.dart`.

---

## 3. Findings in detail

### 3.1 Hallucination surface (how wrong answers could reach a citizen)
1. **Claim vs citation.** Old validator: "cited IDs ⊆ retrieved IDs" + six topic-specific regexes (death penalty, consumer 24 h, land-crime bail…). Anything else passed, e.g. "Section 123 says pay within 3 days". Now rejected by `findUngroundedClaims`.
2. **Unvalidated checklist.** The model's checklist replaced the verified checklist and was never checked. Now validated.
3. **"Standard procedure" escape hatch.** Prompt rule 5 told the model to write step-by-step procedure from memory with `sourceIds: []`. Now allowed only without numbers (except 16699/999) and labelled "General guidance" in the UI.
4. **Facts hard-coded in the prompt.** `SCOPED_STATUTORY_RULES` (~20 paragraphs of statute summaries, many from 2026 amendments) are not corpus records and are not linked to sources. They are now treated as context only; numbers from them are accepted, but **every rule should become a corpus provision with a bdlaws URL** (P1) and then be deleted from the prompt.
5. **Deterministic engine overfitting.** 3,000 lines of keyword-triggered templates written around benchmark questions. Probe: 2 of 10 realistic queries produced text with numbers not in the retrieved sources ("48 hours", "Section 145"). The arrest one is fixed; the other ten "We have reviewed your situation: …" templates still assert specific scenarios. P1: make templates fact-neutral, or compose them from retrieved provisions.
6. **Machine translation of legal text.** `/api/translate` sends legal answers to the free MyMemory service (anonymous daily cap, silently returns the original on failure, no legal-meaning guarantee). P1: re-generate the answer in the other language through the grounded pipeline (both languages pass the same validator), or store bilingual fields.
7. **Intent routing by giant regex lists.** `isFollowUpQuery` returns `true` for almost any message once history exists; `'it'`, `'this'` substrings match "rights", "with". The topic-shift guard limits the damage; P2: a small LLM "router/rewriter" step that returns `{intent, standaloneQuery, isNewTopic, emergency}` with the regexes as fallback.

### 3.2 Retrieval
- Dense ranker code exists but `semantic_index.json` / `mylaws_semantic_vectors_int8.json` are not in the deployment, so it never runs. Citizen phrasing ("মালিক ঠিকমতো টাকা দেয় না") depends on hand-written keyword lists.
- Example misses: "landlord evicting me without notice" → SRA + Land Crime short title/definitions, not the Premises Rent Control Act 1991 (which is in the corpus); "যৌতুকের জন্য মারধর" → Penal Code 384 (extortion) ranks above Dowry/Nari-Shishu.
- P1: build and ship the int8 vector index (script exists: `scripts/build_semantic_index.mjs`), embed `title + plainExplanation + appliesWhen` in both languages, and add a cross-check benchmark of 200 real citizen questions (Bangla, Banglish, English) with expected IDs.

### 3.3 Database
- **Transport.** Vercel → `api.cloudflare.com/.../d1/database/.../query` is Cloudflare's admin API: it adds 100–300 ms per call, is rate-limited per account, and is not meant for per-request app traffic. Options: (a) move the user/quota tables to a Vercel-native store (Neon Postgres or Upstash Redis for counters), or (b) put a small Cloudflare Worker with a D1 binding in front and call it from Vercel (one HTTP hop, batched statements). Option (a) is simpler.
- **Corpus duplicated in three places** (bundled JSON on web, D1 `provisions` table, separate 166-row `worker_api/provisions.json`, plus hand-written `SourceRecord`s in the Flutter catalog). One source of truth: `src/data/corpus/*.json` + `version.json` hash → web bundle, app asset/pack, and (optionally) D1 for analytics only.
- **Privacy.** `user_queries` stores raw questions (domestic violence, cyber-blackmail…) tied to the user ID with no retention limit. P1: retention (e.g. 90 days), store only on opt-in, document in the privacy page.
- **Quota fails open** when D1 is down (kept on purpose so citizens are never blocked); the IP limiter is in-memory per serverless instance and therefore weak. P1: Upstash/Vercel KV rate limit.

### 3.4 Web architecture
- `legal.generated.ts` embeds the corpus as a JSON string in a TS module; every API route pays a ~10 MB parse on cold start. P2: load `provisions.json` once via `fs` in server code only.
- Firebase ID tokens are verified with a REST call per request. P2: verify the JWT locally with Google's public keys (`jose`), which removes ~100–300 ms.
- Good: security headers, input validation, prompt-injection framing, circuit breakers across providers, response cache.

### 3.5 Flutter app
- Release wiring: only auth, answer and quota repositories were overridden; drafts, packs, offices, sources and settings still resolved to `DemoFixtureAdapter`. Drafts are fixed; **pack state on the Downloads screen is still a fake fixture** (`bd-pilot-2026-10-27.1`, 4 categories, 142 kB). P0: a `BundledPackRepository` that reports the real bundled corpus version/count.
- The 7.2 MB corpus JSON is decoded on the UI isolate at startup (jank on 2–3 GB phones). Drift/FTS5 is a dependency but unused. P1: ship a prebuilt SQLite/FTS5 database asset, or at least `compute()` the decode.
- App backend is a separate Worker with weaker retrieval (LIKE queries, 166 provisions), **no authentication**, a **fake quota** and a **fake account deletion** (Google Play requires real deletion). P0: point the app at the same `/api/answer` the website uses (the project's own decision in AGENTS.md: "one service for website and app"), or bring the Worker to parity and real auth/deletion.
- `minifyEnabled false` / `shrinkResources false` in release; enabling R8 will cut APK size.

### 3.6 Offline models — are they the right models?
**No, for three reasons.**
1. **They never run.** No llama.cpp / LiteRT / MediaPipe runtime is in `pubspec.yaml` or the Android project. The download is pure cost to the user (468 MB or 808 MB of mobile data).
2. **Language fit.** Llama 3.2's official languages are English, German, French, Italian, Portuguese, Hindi, Spanish and Thai — Bangla is not one of them. Qwen 2.5 supports 29 languages; Bangla-specific evaluations show 0.5B-class multilingual models (Qwen2.5-0.5B, Qwen3-0.6B) are weak in Bangla.
3. **Size vs safety.** A 0.5B model writing legal advice freely will invent sections and deadlines. Even a good small model must only rephrase retrieved, verified text.

**Recommended design (same contract as online):**
- Retrieval stays deterministic and on-device (verified catalog). The model only turns the top 1–3 provisions + the deterministic checklist into a warm paragraph. Output passes `OfflineGroundingValidator`; on any failure keep the template answer. (Implemented in `grounded_offline_composer.dart`, waiting for a runtime.)
- Runtime: `flutter_gemma` (LiteRT-LM / MediaPipe on Android & iOS; supports Gemma 4 E2B, Gemma 3n, Gemma 3 1B, Qwen3 0.6B, Qwen 2.5, and system models such as Gemini Nano via AICore).
- Candidates to **benchmark on a Bangla legal set before choosing**: Gemma 4 E2B (140+ languages, ~2.6 GB file, ~0.7 GB GPU / ~1.7 GB CPU memory on recent phones) for 6 GB+ devices; Gemini Nano through AICore where available (no download); Qwen3-1.7B / Gemma 3 1B class for 3–4 GB devices only if they pass the Bangla eval. Below that, ship no model: the verified offline pack is the better experience.
- Gate the download by device RAM and free storage, Wi-Fi only by default, resumable, SHA-256 verified (already done).

### 3.7 UX (citizen-first, low-connectivity)
- Done: 85–90% less JavaScript on the three heaviest pages; honest provenance badges; greetings don't burn quota.
- P1: show "general guidance" answers with a softer layout and a one-tap 16699 call button; show the corpus date ("law checked on …") next to each source; offline-first PWA cache for /sources pages already viewed.
- P1: numerals — the product forces ASCII digits inside Bangla text ("ধারা 123", "7 কার্যদিবস"). Many first-time readers expect Bangla digits in Bangla text; test both with real users and make it a setting.
- P2: voice input/output in Bangla for low-literacy users (the Gemma runtimes include on-device speech).

---

## 4. Prioritised roadmap

**P0 — before the next public release**
1. Real auth, real quota and real account deletion in the app backend, or move the app to the web `/api/answer`.
2. Replace the fake pack state on the Downloads screen; hide or disable the model download until a runtime ships.
3. `flutter analyze && flutter test`, then build; check drafts end-to-end on a real phone.

**P1 — next 4–6 weeks**
4. Move every `SCOPED_STATUTORY_RULES` fact into the corpus with official URLs, then delete it from the prompt.
5. Clean the 529 placeholder forums and 972 templated `appliesWhen`; promote or remove the 207 `auto_checked` provisions.
6. Ship the dense vector index; 200-question citizen benchmark in CI (retrieval + grounding pass-rate + fallback rate).
7. Replace D1-over-REST for user data; KV-based rate limiting; retention policy for stored questions.
8. Replace MyMemory translation with grounded regeneration.
9. Integrate an on-device runtime behind `LocalLlmRuntime` with a Bangla eval gate.
10. Make the remaining canned workflow templates fact-neutral.

**P2**
11. LLM router/rewriter for intent and follow-ups.
12. Local JWT verification; load corpus via fs on the server.
13. SQLite/FTS5 asset for the app; R8 minification.
14. Telemetry on validator rejections (reason + provider), to tune prompts without weakening the guard.

---

## 5. How this was verified
- Web: `tsc --noEmit` clean, `next lint` clean, `vitest`: 242 passed (new: 16 tests), `next build` succeeded; route sizes from the build output.
- Flutter: not compiled in this environment (no Flutter/Dart SDK reachable). Changes are small and mechanical; run the commands in P0-3.
- Model facts: Llama 3.2 model card (official languages), Qwen3 technical report and blog (119 languages vs 29 for Qwen2.5), LilTii Bangla evaluation (small multilingual models weak in Bangla), flutter_gemma documentation (supported models and runtimes), Gemma 4 E2B model card and LiteRT-LM benchmarks.
