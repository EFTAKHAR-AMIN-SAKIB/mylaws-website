# MyLaws A-to-Z — Progress Log

Branch: `mylaws-a-to-z` (from `main` @ `a371ab8`). Baseline commit: `6669d55`.
Read first: `docs/MYLAWS_ARCHITECTURE_AUDIT_2026-12.md`.

Legend: **done** = changed; **verified** = a test, build, real run or live call actually executed (how is stated).

---

## Phase 0 — Baseline (2026-12-05)

Baseline commit `6669d55` captured all previously uncommitted web work and the untracked `flutter-app/`.
Excluded: `public/downloads/MyLaws-Production-Release.apk` (APK), `.env*`, keystores, `google-services.json` (none present), `*.zip`, `backups/`.
Secret scan of staged files (Google API keys, Groq/OpenAI keys, GitHub PATs, private keys): no matches.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | pass (exit 0) |
| `npm run lint` | pass, 0 warnings |
| `npm test` (vitest) | **1 failed** / 240 passed / 1 skipped (34 files). Failing: `tests/demonstrate_answers.test.ts` › expired medicine (Section 51, 60, 76(4)) |
| `npm run build` | pass. First-load JS: `/` 178 kB, `/ask` 228 kB, `/drafts` 335 kB, `/download` 173 kB, `/lawyers` 184 kB, `/login` 165 kB, `/privacy` 162 kB, `/sources` 165 kB, `/terms` 161 kB, shared 103 kB |
| `flutter pub get` (Flutter 3.47.9, Dart 3.13.7) | pass |
| `flutter analyze lib test` | exit 1: 0 errors, 2 warnings (unused locals in `composer.dart`), 161 infos (deprecations) |
| `flutter test` | **2 failed** / 125 passed. Failing: `saved_conversations_test.dart` (2 widget tests) |

Known repo hygiene issue (not changed, needs owner action): the git `origin` remote URL embeds a GitHub token in `.git/config`.

---

## Phase 1 — Everything green (done)

**Expired-medicine test (web).** Root cause: retrieval ranks `consumer-51` plus Drugs Act 2023 sections, not `consumer-60` (filing a complaint) or `consumer-76` (DG complaint, 25% of the fine). The deterministic workflow cites 60/76, and `route.ts` meant to add workflow provisions to the model context, but `relevantProvisions` had already been overwritten with the retrieval top-3, so that enrichment was a no-op and the model never saw 60/76. Fix: collect the corpus provisions cited by the workflow's explanation + checklist and pass them to the model (context capped at 7) and to `relevantProvisions`. Grounding unchanged. Commit `f93d5c3`.
- Verified: new offline test `tests/route_model_context.test.ts` (mocked model) passes, and **fails against the old route** (checked); the original test passes once against live providers (`RUN_LIVE_LLM_TESTS=true`, 19.7 s).

**Unit tests were not offline.** `vitest.config.ts` loaded every `.env` secret (LLM keys, Cloudflare D1 token, Firebase key) into unit tests. Now secrets load only with `RUN_LIVE_LLM_TESTS=true`; otherwise they are forced empty. Verified: full suite 241 passed / 1 skipped with no secrets.

**Possible test writes to live D1 (needs your check).** The out-of-scope path in `/api/answer` recorded quota for the synthetic local test user (`test_uid_123`) without the synthetic-account guard, so earlier `npm test` runs with `.env` loaded could have inserted rows into the live `user_queries` / quota tables for `test_uid_123`. Fixed (guard added). Not verified on the live DB (read-only check pending; any cleanup is a live D1 write and needs your approval).

**Flutter.** `saved_conversations_test.dart` rewritten to seed the user's own conversations; new test asserts an empty first-run state and that the removed fixture titles never appear. Screen now has distinct "no history yet" and "no search results" states and a 48 px delete target. Dead invented sample data deleted from `saved_conversation_service.dart`. Analyzer: 163 issues → 0. Commit `3c364f6`.
- Verified: `flutter analyze lib test` → "No issues found"; `flutter test` → 128 passed.

---

## Phase 2 — Honesty and security (done)

**One backend for web and app (web side, commit `44903c5`).**
- New `DELETE /api/user/account`: verifies the Firebase ID token, deletes the D1 rows (`user_queries`, then `users`), then deletes the Firebase user with the user's own ID token. 503 if D1 fails (Firebase untouched), 409 `requires_recent_login`, 502 if Firebase refuses. Verified: `tests/account_delete.test.ts` (5 tests, stubbed fetch).
- `tests/app_contract.test.ts` runs the real `/api/answer` route (mocked model and DB) and writes shape fixtures to `flutter-app/test/fixtures/web_contract/` (greeting, clarifying, legal bn/en, follow-up, out-of-scope, 401, 429). Regenerate with `UPDATE_CONTRACT_FIXTURES=true`.
- One corpus: `scripts/export_app_corpus.mjs` writes the app's `assets/corpus/` from `src/data/corpus` (runs at the end of `compile_release.mjs`). The app previously had 811 truncated provisions; now full text. Verified: `tests/corpus_parity.test.ts`.

**App now uses the website's API with real auth (this commit).**
- Auth: Firebase Auth REST (email/password, Google ID token → `signInWithIdp`), real ID tokens, refresh before expiry, a single retry on 401, and the session stored in `flutter_secure_storage`. The old sign-in stored **plain-text passwords** in SharedPreferences, sent fake tokens, and accepted any typed email as "Google". Leftovers are purged on start. Needs `--dart-define=FIREBASE_WEB_API_KEY=…` at build time. Without it the app says online sign-in is unavailable and answers from the offline pack.
- Answers: `POST /api/answer` through `WebAnswerAdapter` (history as `{role, content}`, no duplicate of the current turn, max 10 turns). On 401, 429, timeout, no network or a server error, it answers from the offline pack with a calm bilingual notice. Guests go straight to the offline pack. The Worker is no longer called.
- Quota: owned by the server (`/api/user/sync`, D1). The app never counts locally and never hard-codes 30. An unknown quota is not shown and never blocks.
- Account deletion: Settings → server delete first, then local data is erased. If the server fails, nothing local is erased and the reason is shown.
- Release wiring: `main.dart`, `main_live.dart` and `main_staging.dart` → `runProductionApp()`, which uses only real repositories (bundled pack, catalog sources, remote offices, local settings and drafts). Release settings were in-memory before.
- Downloads: law-pack version, hash, counts and size are read from the bundled assets. The 468–808 MB model download is hidden ("coming soon", it was never wired into answering). Users who already downloaded a model can free the space.
- Answer card: service notice banner, and a "general guidance" note with a one-tap 16699 call when no verified provision covers the answer.
- Layout bugs found by the new tests: quota menu row overflow (unknown quota) and Downloads size/version row overflow at phone width. Both fixed.

Verified: `flutter analyze` → no issues; `flutter test` → **168 passed**. New tests include:
- `auth_and_quota_pipeline_test`: mocked Firebase and API; the password is never stored; 401 → refresh → retry; deletion order.
- `auth_gate_test`: a failed Google sign-in has no unverified fallback.
- `web_answer_adapter_test`: parses every web fixture; every cited ID exists in the app corpus; fallback notices.
- `release_wiring_test`: import graph from the release mains never reaches `lib/data/fixtures/`; also checks that `main_dev` does, so the test isn't vacuous.
- `bundled_pack_repository_test` and `answer_notices_test`.

Not verified yet: a device run against the live API with a real Firebase key (needs the key as a dart-define, which I don't have and won't ask for in chat), and Google sign-in on a device.

Worker deprecation notes (`flutter-app/scripts/worker*/DEPRECATED.md`) and the secrets doc (`FIREBASE_WEB_API_KEY`, `API_BASE_URL`) are done (commit `d4f874c`). The Worker is still deployed and unchanged; retiring it needs approval.

**Workflow templates (done).** A probe sent 18 everyday questions through `retrieveHybrid` + `createLegalWorkflow`, the same path `/api/answer` uses. The templates were worse than "overfit":
- "My neighbour hit me", "My landlord is asking me to leave", "how do I get my father's land in my name" and "Someone is cutting soil…" all got *"your family was forcibly evicted from your ancestral house without court order"*. Cause: land routing fired on any retrieved land-category provision.
- A wife's dower question told a husband *"the husband has refused maintenance and dower"*.
- A photo threat became *"extortion via social media… non-bailable"*. Assault always said *"knife… on the street"*; a stolen car was a "bike".
- Unsourced numbers: Labour Act s.123 "30 working days on termination" (the corpus text has 7 and 10), operator hotline "121", and CrPC 154/54, Penal 324/380 named but not cited.
- Four cited IDs were web-only aliases (`const-33-arrest`, `mflo-1961-9`, `cyber-pornography-8-2`, `land-crime-19-1`) that the app cannot open.

Fixes in `src/lib/workflow.ts`:
- Every summary now says what the citizen asked about and what the law says, in conditional form.
- Weapon and vehicle words echo the citizen's own words.
- Land templates require the citizen to raise a land matter (possession dispute, inheritance or mutation, soil cutting).
- Assault and consumer intent understands everyday words ("hit", "slapped", "past its date", "মেয়াদ নেই", "less rice than I paid for").
- The cited IDs are canonical and every number has a citation.

Verified by the new `tests/workflow_no_assumed_facts.test.ts` (22 realistic bn, en and Banglish questions, including a follow-up). It checks that:
- `findUngroundedClaims` finds nothing against the cited provisions;
- no fact-asserting summary form appears;
- no assumed fact appears unless the citizen said it (brother, 48 hours, 3 months, husband refused, evicted, knife, street, bike, father died, hack, Facebook, dredger, extortion);
- every cited ID exists in the corpus;
- routing is correct.

Five assertions in `tests/workflow.test.ts` pinned the removed unsourced wording (`121`, the BRTA "lock" claim, the old legal-aid sentence). They now assert the behaviour instead: block the SIM through the operator with no invented number; the summary names the bike the user mentioned; the legal-aid route.

Full web suite: **280 passed**, 1 skipped (opt-in live test); `tsc` and lint are clean.

Left for Phase 3 (known gaps the probe showed):
- Landlord eviction still retrieves Land Crime Act s.22, not the Premises Rent Control Act.
- "My neighbour hit me" now routes to assault but asks for details first.
- `isRights` still checks the dead alias `const-33-arrest` on retrieval candidates. Left unchanged on purpose, because making it live changes routing; to be evaluated with the eval set.


---

## Phase 3 — Retrieval, answers and corpus quality

**Eval set and script (done, verified by `npm run eval`).**
- `tests/eval/citizen_questions.json`: 165 questions (127 legal, 10 follow-up, 6 topic change, 8 out of scope, 8 emergency, 6 vague; 96 English, 51 Bangla, 18 Banglish).
- `tests/eval/citizen_questions_holdout.json`: 41 questions written after the keyword lexicon, never used to tune it.
- `tests/eval/citizen_eval.test.ts` runs the same path as `/api/answer` (gates → `planRetrieval` → `createLegalWorkflow`) and writes `tests/eval/reports/<label>.json`. It fails if a floor is missed (top-3 0.88, top-5 0.92, out-of-scope 0.87, clarifying 0.83, language 0.99, emergency 999 = 1).
- Live mode (`EVAL_LIVE=true RUN_LIVE_LLM_TESTS=true`) also calls the model and reports rejection categories.

| Metric (deterministic path) | before | after |
|---|---|---|
| Right provision in top 3 | 59.3% | 89.3% |
| Right provision in top 5 | 66.0% | 94.7% |
| Right provision cited | 40.7% | 56.0% |
| Emergency questions with 999 first | 1/8 | 8/8 |
| Out of scope recognised | 7/8 | 7/8 (miss: weather asked in Bangla) |
| Vague questions get one clarifying question | 5/6 | 5/6 (miss: one Banglish case) |
| Answer in the asker's language | 99.4% | 99.4% |
| Held-out top 3 / top 5 | 43.9% / 48.8% | 53.7% / 56.1% |
| Generic "closest provision" fallback | 22.1% | 24.8% |

Reports: `tests/eval/reports/before.json`, `after-lexicon.json`, `after-digest-cleanup.json`. The held-out set shows the keyword rules do not generalise well; the dense index is the planned fix.

**Retrieval (done).**
- `src/lib/queryLexicon.ts`: everyday English, Bangla and Banglish terms mapped to statutory terms (work, consumer, family, tenancy, land, crime, digital, rights). Violence by a husband or in-laws routes to the domestic-violence and dowry Acts, not to custodial torture.
- `searchVariant` no longer adds land terms to tenancy or house-crime questions, nor theft terms to online-order questions.
- `src/lib/answerRetrieval.ts` holds the follow-up and topic-shift logic, shared by the route and the eval.
- Correction to an earlier note: Premises Rent Control s.18 is in the corpus as `rent-control-18` (also `-7` and `-13`), with bdlaws URLs. "Landlord evicting me" now cites these instead of Specific Relief and Land Crime sections (visible in the `legal_en` contract fixture).

**Dense index (partly done).** `scripts/build_semantic_index.mjs` builds an int8 index, loaded server-side only (`src/lib/hybridRetrieval.ts`). It is used only at ≥90% coverage, and `next.config.ts` ships it with the API functions.
- The Gemini free-tier quota (1,000 embeddings a day) stopped the build at 990 of 1,736 vectors. The file is untracked and ignored by the loader.
- The digest cleanup below changed the indexed text of many provisions, so their cached vectors will be re-embedded.
- Resume with `node scripts/build_semantic_index.mjs` after the quota resets (likely two days), then measure with `RUN_LIVE_LLM_TESTS=true npm run eval`; the report has a `dense` block.
- Production caveat: query embeddings at runtime share the same daily quota, so the dense ranker is best-effort and BM25 + subword is always the floor.

**Emergency (done).** `src/lib/emergency.ts` puts a "call 999 now" step first when the question describes immediate danger. The route applies it again after the model's checklist is merged in. Verified: `tests/emergency.test.ts`, eval 8/8.

**Validator retry and logging (done).** When the source checker rejects an answer, the same model gets one retry with a correction note. Logs carry `{event, provider, model, category, retrying}` only, never user text. Categories: `empty_answer`, `unknown_source_id`, `uncited_section`, `fabricated_death_penalty`, `fabricated_deadline`, `repealed_as_current`, `wrong_bailability`, `fabricated_refund`, `ungrounded_claim`, `malformed_json`, `other_rule`.

**Scoped statutory rules (done, stricter).** `SCOPED_STATUTORY_RULES` stays in `meta.ts`. A rule sentence now reaches the prompt and the validator's grounding only if every number in it appears in that rule's own corpus provisions (`verifiedScopedRule`). 85 sentences are kept and 14 dropped, all listed by `tests/scoped_rules_backing.test.ts`. The dropped ones need their provisions added from bdlaws: consumer 76(4); drugs, migrants, Artha Rin, village courts; Transfer of Property 122A–B; Arbitration; Companies; Pourashava; Public Service; Partnership; Court-Fees; two tier-12 headings. I did not move the rules into the corpus as provisions: they are summaries, not statutory text, and the corpus takes only bdlaws text.

**Translation (done).** `/api/translate` no longer sends answers to MyMemory. It regenerates the answer in the other language from the same verified provisions: the model for signed-in users, otherwise the deterministic engine. The app's `LegalTranslationService` no longer calls `translate.googleapis.com`; it uses its own dictionary only. Verified: `tests/translate_regenerate.test.ts`.

**Bangla numerals (done).** Bangla numerals are a user setting on web (header 123/১২৩ toggle) and app (Settings switch); the default is 123. Verified: `tests/numerals.test.ts` and `test/numerals_setting_test.dart`.

**Corpus digests (done, commit `0c3d037`).**
- 529 digests had the generic forum "Police Station (GD/FIR 999) or Competent Magistrate/Civil Court" (e.g. for land-acquisition compensation or food safety), and 972 had an `appliesWhen` that only repeated the section title.
- The compiler now strips both and no longer generates them; `forum` and `appliesWhen` are optional.
- The per-provision hash now covers the digest, so the app sees a digest change as a new release (`fc52e80f…`, version `2026.12.05-tier14-digest-placeholders-removed`).
- No provision text, URL or status changed (checked field by field). Web, generated module and app pack hashes agree (`scripts/verify_corpus_consistency.mjs`).
- `tests/tier1_collision_audit.test.ts` used to require a forum on every provision, which only the placeholder satisfied. It now requires that no placeholder forum or title-only `appliesWhen` exists.

**`auto_checked` review (done for what could be checked automatically; commit `c43fc72`).**
- **How it was checked.** `scripts/review_auto_checked.mjs` compares each stored text with its bdlaws section page: the share of the text's word pairs found on the page. Pages are cached and fetched slowly, and UTF-16 pages are decoded correctly.
- **How URLs were repaired.** `scripts/repair_source_urls.mjs` finds the correct section page from the act's own index on bdlaws. It changes a URL only when the stored text matches that page.
- **Result for the 207.**
  - 95 texts matched bdlaws word for word.
  - 28 had a dead or wrong URL but the right text. Their URLs were repaired: Consumer 37–56, Penal Code 141/143/147/341/383/384/385/503/507, Transfer of Property 5/58/105/123, CrPC 61/107, Family Courts 5, Guardians 17.
  - All 123 are now `verified`, with retrieval date 2026-12-05.
  - Corpus status: **1,652 verified, 84 auto_checked**.
- **The 84 left are not changed.** They are in `docs/corpus_review/auto_checked_2026-12-05.json` and `url_repairs_2026-12-05.json`:
  - **66 text differs from the official section page.** Most score 0: the stored "original text" is a paraphrase or a Bangla rendering, not the gazette wording. This includes Bangla text for Penal Code, CrPC and Transfer of Property sections whose bdlaws text is English. By Act: Consumer 12, Labour 6, Penal 6, Transfer of Property 6, Food Safety 5, Constitution 5, Cyber Security 5, CrPC 4, BSTI 3, RTI 3, and others.
  - **10 sections not found** in the act index: Cyber Security Act 25–33 (an Act now repealed), Guardians 19 and 41, Labour 214.
  - **8 have no section URL**, only an act page: cyber-17/19/22/23/32, family-court-10/13. `cyber-crime-reporting` has no bdlaws URL at all.
- **What fixing them takes.** Copy the official section text from the linked bdlaws page into `originalText`, then rerun both scripts and `compile_release.mjs`. I did not auto-extract statutory text from page HTML: a wrong cut would put wrong law in the corpus.
- **Release.** Corpus version `2026.12.05-tier14-source-urls-repaired`, hash `cae8c678…`. Eval unchanged (`after-url-repair.json`).

**Not done in Phase 3.**
- LLM intent router (the regexes are still the only router).
- Grounded regeneration in the app's answer card (the app still uses its dictionary for the other language).

---

## Phase 4 — Data, limits, auth, privacy

- **Firebase tokens verified locally (done, `b733c74`).** `src/lib/firebaseToken.ts` uses jose to check the RS256 signature against Google's securetoken keys, plus issuer, audience, expiry, `auth_time` and subject. The REST lookup is used only without a project id. Like the Admin SDK without `checkRevoked`, a deleted account's token keeps working until it expires (at most one hour). Verified: `tests/firebase_token_local.test.ts`, 6 cases signed with a local key.
- **Shared rate limiting (done, `08e3cab`; not active).** `src/lib/rateLimit.ts` keeps a fixed-window count in Upstash Redis or Vercel KV over REST. Keys are salted SHA-256 hashes, never IPs. If the store is slow or down, the per-instance limiter takes over. Used by `/api/answer` and `/api/translate`. It becomes active only when `UPSTASH_REDIS_REST_URL`/`TOKEN` (or `KV_REST_API_*`) are set, which needs a store account: owner decision. Verified: `tests/rate_limit_shared.test.ts`.
- **Corpus loaded via fs (done, `d4fead7`).** `legal.generated.ts` now reads `src/data/corpus/*.json` once per server instance instead of embedding a 9 MB string. `next.config.ts` traces the JSON into every server function (checked in `.nft.json`). The `/ask?demo=complete` preview ran the legal engine in the browser and pulled the corpus into a client chunk. It now fetches a fixed demo answer from `/api/dev/demo-answer`, which returns 404 in production. Build: `/ask` 220 kB first load (was 228 kB), no corpus in `.next/static`, largest server chunk 412 kB.
- **Retention and opt-out (done, `058bbbb`).**
  - Saved questions older than 90 days (`HISTORY_RETENTION_DAYS`) are never returned.
  - A daily cron (`vercel.json` → `/api/cron/retention`, needs `CRON_SECRET`) deletes them. Vercel runs crons only on production, so nothing touches live D1 before a production promote.
  - New setting "Keep my questions in my account history": web on /privacy, app in Settings. When off, the client sends `X-MyLaws-Save-History: 0`; the question counts toward the daily limit but is not stored.
  - /privacy states all of this.
  - Verified: `tests/history_retention.test.ts` and `test/cloud_history_setting_test.dart`.
- **D1 over REST (not changed).** Moving off the D1 REST API (to a Worker binding or another store) is a live data migration and needs approval. Proposal: keep D1 and put a small authenticated Worker with a D1 binding in front of it. That saves about 100–200 ms per query and removes the account-wide Cloudflare API token from Vercel.

---

## Phase 5 — UI/UX and app performance

**Web (done, commit `368f932`).** Full findings: `docs/ux/README.md`. Screenshots: `docs/ux/` (6 pages × 360/768/1440 × en/bn = 36).
- **Tablet header.** At 768 px the desktop header needed 1,107 px, so the language switch, "Ask MyLaws" and Login were off-screen. The navigation switch moved to 1024 px; tablets get the phone layout with the bottom nav. At 1024 px the Bangla nav no longer wraps. Checked in the browser at 768, 1024 and 1440.
- **Reduced motion.** It now also covers JS smooth scrolling and the answer typewriter (`src/lib/motion.ts`).
- **/sources.** It no longer claims "verbatim excerpts under 25 words" or a single audit date.
- **`/ask` first load.** 220 kB (228 kB at baseline).
- **Dark mode.** Not audited: the website is light-only by design.

**App.**
- **Corpus decoded off the UI isolate.** The ~9 MB corpus JSON is decoded with `Isolate.run` (`lib/core/utils/json_isolate.dart`), both in the catalog and in the pack repository. It used to block the first frames. `flutter analyze` is clean and `flutter test` passes 173.
- **R8 for release builds.** `minifyEnabled` and `shrinkResources` are on, with keep rules for Flutter, Play Core and Tink.
- **Android toolchain.** The build could not run with Flutter 3.47: Gradle 8.4 and Kotlin 2.1.0 are below its minimums (8.14 and 2.2.20). Upgraded to Gradle 8.14.3, AGP 8.11.1 and Kotlin 2.2.20. Flutter warns that AGP 9 will be required soon.
- **Not done.** FTS5 search (the app still searches in memory) and a measured cold-start time (needs a device).

---

## Phase 6 — On-device model (not started)

Not started. The rule was to start only if Phases 1–5 were green. They are green on every check, but Phase 3 still has open work:
- the dense index is incomplete;
- there is no LLM intent router;
- 84 provisions are not yet matched to bdlaws text;
- the cited-provision rate is 56%.

An on-device model would answer from the same weak spots. Those are better fixed first.

---

## FINAL — checks (2026-12-05, branch `mylaws-a-to-z`, pushed to origin)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | pass |
| `npm run lint` | pass, 0 warnings |
| `npm test` (vitest) | **49 files, 348 passed**, 1 skipped (opt-in live LLM test) |
| `npm run build` | pass. `/ask` 220 kB first load (228 kB at baseline); no corpus in `.next/static` |
| `npm run eval` | pass. Top-3 89.3%, top-5 94.7%, cited 56.0%, 999 in emergencies 8/8, language 99.4%, out of scope 7/8, clarifying 5/6. Report: `tests/eval/reports/after-smoke-fixes.json` |
| `flutter analyze` | no issues |
| `flutter test` | **173 passed** |
| `flutter build apk --flavor prod --debug` | pass (`app-prod-debug.apk`, final rerun on commit `04f5443`), after the Gradle/AGP/Kotlin upgrade. A local `--release` build with R8 also passes (72.2 MB); it was not published and was deleted |
| Corpus consistency | 1,736 provisions and 115 Acts, the same in web, generated module and app pack. Hash `cae8c678…`, version `2026.12.05-tier14-source-urls-repaired` |
| Smoke test, 10 eval questions + health (`scripts/smoke_deployment.mjs`) | Against a local production build (`next start`): **12/13 pass**. The miss, work-05 ("dismissed without notice", Bangla), is the known template-routing gap. Retrieval is right, but the answer asks about unpaid wages. |
| Vercel preview | **Not verified.** The branch is pushed. The Vercel CLI on this machine is logged out, and the GitHub API was rate-limited here, so I could not see whether Git integration built a preview. To check one: `node scripts/smoke_deployment.mjs https://<preview-url>` |

The smoke test found three real bugs, now fixed (commit `04f5443`):
- switching an emergency answer to the other language dropped the 999 step;
- English answers showed Bangla-only forum text;
- `/api/translate` did not return its source IDs.

---

## Open items / could not verify
- **Corpus text.**
  - 66 provisions store text that is not the official bdlaws wording (paraphrase or Bangla rendering).
  - 10 sections are not found on bdlaws, and 8 have no section URL.
  - List: `docs/corpus_review/`. They stay `auto_checked`. Fixing them means copying the official text from bdlaws, then rerunning the review and compile.
- **Scoped rules.** 14 scoped-rule sentences are dropped until their provisions are added from bdlaws. List: `tests/scoped_rules_backing.test.ts`.
- **Dense index.** 990 of 1,736 vectors; the daily Gemini quota stopped it, and the digest cleanup invalidated part of the cache. Resume with `node scripts/build_semantic_index.mjs` on the next quota days, then run the live eval. At runtime the dense ranker shares that quota, so it is best-effort. The ranker turns itself on only at 90% coverage or more (`src/lib/hybridRetrieval.ts`), so it is off today. The partial `src/data/corpus/semantic_index.json` stays uncommitted until it is complete.
- **Not built.**
  - LLM intent router (the regexes are still the only router).
  - Grounded regeneration in the app's answer card.
  - FTS5 search in the app.
  - Cold-start measurement on a device.
- **Not checked.**
  - Live LLM eval (`EVAL_LIVE=true`): needs keys and costs money.
  - A device run of the app against the live API with a real Firebase key.
  - Screen-reader and colour-contrast checks.
- **Workflow routing.** "Dismissed without notice" goes to the unpaid-wages template (eval `work-05`). Cited-provision rate is 56%: the templates are the main ceiling now that retrieval is at 89% top-3.
- **Repo hygiene.**
  - `public/downloads/mylaws-v1-preview.apk` was committed on `main` on 2026-10-28, before this work. I left it alone; removing it from history is your call.
  - `public/downloads/MyLaws-Production-Release.apk` stays untracked, and `.vercelignore` does not exclude it, because `/download` serves it.
- **AGP 9.** Flutter warns that AGP 9 will soon be required (AGP is now 8.11.1).

## Decisions waiting for approval
1. **Production promote** of this branch (Vercel). It is not done. It would also:
   - activate the daily retention cron, which needs `CRON_SECRET` set in Vercel;
   - start local Firebase token verification, which needs `FIREBASE_PROJECT_ID` or the existing `NEXT_PUBLIC_FIREBASE_PROJECT_ID`.
2. **Live D1.**
   - A read-only check for rows written by the synthetic test user `test_uid_123` (Phase 1 finding), and cleanup if any exist.
   - Any move off the D1 REST API. Proposal: a small authenticated Worker with a D1 binding.
3. **Cloudflare Worker.** It is deprecated (the app no longer calls it) but still deployed; retiring it needs your yes.
4. **Release APK.** A signed release needs your keystore: the release build type still uses the debug signing config. Not built for publishing.
5. **Shared rate limiting.** It needs an Upstash or Vercel KV store (`UPSTASH_REDIS_REST_URL` / `TOKEN`); creating the account is yours.
6. **Secrets.**
   - Revoke the GitHub token pasted in chat.
   - Remove the token embedded in the `origin` URL in `.git/config`, for example with `git remote set-url origin https://github.com/EFTAKHAR-AMIN-SAKIB/mylaws-website.git` plus a credential manager.
