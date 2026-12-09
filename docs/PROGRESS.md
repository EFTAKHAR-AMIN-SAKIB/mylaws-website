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

## Session 2 — approved mission (2026-12-05, evening)

Starting point: `b97cffe`. Every step below has its own commit on `mylaws-a-to-z`.

### 1. Code and quality gaps

| Item | Status | Evidence |
|---|---|---|
| 1a work-05 ("dismissed without notice") | **done, verified** | `0b593b1`: `isTerminationQuestion` + `terminationWorkflow` (labour-26/23/24/30/33, official text). `tests/termination_routing.test.ts`: 11 phrasings (4 bn, 3 Banglish, 4 en) route to termination, 8 look-alikes do not. Smoke work-05 passes. |
| 1b semantic index | **kept off** | Resumed twice; Gemini quota stopped it both times. **1,052 of 1,736 vectors (61%)**. The ranker only switches on at ≥90%, so it stays off; the file stays uncommitted and is now in `.vercelignore`. |
| 1c auto_checked provisions | **done for 11, 73 left and listed** | `7b80308`. `scripts/fix_auto_checked_text.mjs` applies official text only for a whole section whose page starts with the same number and when every number shown to the model is in the official text. Report: `docs/corpus_review/auto_checked_fix_2026-12-05.json` (URL and date per entry). Left: 6 wrong/omitted pages, 7 sub-clauses, 7 without a section page, 10 bdlaws 404, 1 not a numbered section, the rest state numbers not in the official text. |
| 1c dropped scoped-rule facts | **all 14 backed** | Cause: the rule prefixes named no provisions (`artha-` vs `artharin-`, `village-` vs `gram-`, `pourashava-` vs `pouro-`, …). Every sentence was read against the verified official section text; three unverifiable dates were removed and four phrasings tightened. Report: `docs/corpus_review/scoped_rules_backing_2026-12-05.json`. New test: every prefix must name existing provisions; dropped sentences must be 0 (was ≤14). |
| 1c extra: verified-text audit | **in progress, report-only** | `scripts/audit_verified_text.mjs` over all 1,652 verified provisions (still running at the time of writing; partial report `docs/corpus_review/text_audit_verified_2026-12-05.json`, not committed). Re-check of its 17 mismatches against the current corpus (`text_audit_selected_2026-12-05.json`): labour-26/30/33 were stale and match; ict-54/56/57 are repealed sections (empty pages); 11 labour/children provisions are paraphrases. |
| 1c extra: Labour Act s.123 | **fixed** | `25c81a7`. labour-123 and three workflow templates stated "10 working days where more than 1,000 workers are employed" — not in s.123. Now the official text: 7 working days after the wage period, 30 working days after the job ends. labour-121 and labour-124a also got the official text. labour-22, 28, 99, 100, 108, 109, 122 and children-2013-100 state numbers not in the official text: **unchanged, need a human review** (`docs/corpus_review/selected_fix_2026-12-05.json`). |
| 1d APK honesty | **done** | `5eb0293`. No release keystore exists, so the APK is a **debug-signed preview** (`signing: 'debug'`, `distribution: 'direct_download_preview'`), never "Production" or "Play Store". `/download`, `applicationContent.ts`, README and the manifest were rewritten; tests check size and SHA against the file. `mylaws-v1-preview.apk` removed from the repo (it stays in git history); the old untracked `MyLaws-Production-Release.apk` moved to `backups/`. |

Corpus now: **`2026.12.05-tier14-official-text-pass3`, hash `0d5d9cec…`**, 1,736 provisions / 115 Acts, identical in web, generated module, `public/packs` and `flutter-app/assets/corpus` (`verify_corpus_consistency.mjs`: 0 hash mismatches).

### 2. Live Cloudflare

- **2a D1 cleanup — done.** Backup `backups/d1_backup_2026-12-05T11-51-15-252Z.json`; all 6 tables match the live row counts. Read-only counts: `users.id` 2, `user_queries.userId` 262 (test_uid_123: 188 queries, test_uid_staging_123: 74). Deleted only those; re-count 0. Users 572 → 570; non-test users **11 before and after**, their queries **161 before and after**.
  - Root cause fixed (`5623f32`): `next dev` without a token mapped to `test_uid_123` and wrote to the **production** D1 (rows as recent as today). `isSyntheticTestUid()` now skips D1 for the two synthetic uids outside production.
  - **Not deleted (not approved):** 559 more test-shaped users — `test_uid_<uuid>` (created 2026-10-29 … 11-04), `test_uid_suite`, `quota-test-user-*` — and their queries. They come from older test runs. Deleting them needs your yes.
- **2b mylaws-api Worker — retired.** `883606d`. `retired.js` uploaded as `mylaws-api` with no bindings: `GET /`, `/api/v1/status`, `/api/v1/quota` and `POST /api/v1/answer` return **410** (before: `/api/v1/answer` answered without auth). `index.js` kept; the deployed script is backed up under `backups/`. `mylaws-app`, `mylaws-model-uploader` and D1 untouched (same modified dates).
  - **Security:** the old Worker held `MODEL_API_KEY` as a *plain-text* variable (visible in the dashboard). Retirement removed it from the Worker, but the key has been exposed in plain text and is the same value Vercel uses: **rotate it**.
- **2c D1 proxy — skipped, plan only.** Plan: a small Worker `mylaws-d1-proxy` with a D1 binding and two endpoints (`POST /quota/consume`, `POST /history`), authenticated with an HMAC of the body using a shared secret; `src/lib/userDb.ts` gets a `D1_TRANSPORT=proxy|rest` flag, default `rest`. Switch-over and load test are yours to approve.

### 3. Vercel

- **3a env — done.** Existing names (prod/preview/dev): CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_VECTORIZE_INDEX, DAILY_QUERY_LIMIT, META_MODEL, MODEL_API_KEY, NEXT_PUBLIC_FIREBASE_* (7). Already equal to `.env`: DAILY_QUERY_LIMIT (30), MODEL_API_KEY, META_MODEL. **Added** for production + preview (encrypted, values checked equal to `.env` without printing): GEMINI_API_KEY, GEMINI_MODEL, GROQ_API_KEY, GROQ_MODEL, LLM_PROVIDER_ORDER, CRON_SECRET (new, 32 random bytes, also in local `.env`), RATE_LIMIT_SALT (new; the code otherwise uses a public default). Nothing was overwritten.
- **3b preview — BLOCKED by Vercel.** `npx vercel deploy` created `dpl_CGHVSmVdZaNK2cEwD3Jxmi8Ve2j6`, state **BLOCKED**: "The deployment was blocked because the commit author doesn't have permission to create deployments for this project" (`TEAM_ACCESS_REQUIRED`, author not verified, Hobby plan). Not worked around (no stripping of git metadata, no author change).
- **Push — not done.** `origin` still has the GitHub token pasted earlier embedded in its URL; I did not use it. A push to the plain URL failed: Git Credential Manager has no stored login.
- **3c live quality check — run locally instead** (dev server, real Gemini/Groq, same 20-question mix: 7 bn, 7 Banglish, 6 en, 2 emergencies, 2 out of scope). Not a substitute for the preview check.
  - AI answered **14/20**; fallback **6/20 = 30%** — all six are unpaid-wages questions that got the deterministic clarifying question (the model is not called then). **0 validator rejections, 0 provider failures.**
  - Wrong language: **1** (English maternity-leave question answered in Bangla) → the validator had no language check; added (`afdcf3a`), rerun **0**.
  - Ungrounded numbers: **0**. My checker flagged one ("অনুচ্ছেদ 3.1.4") — it is the clause number of the cited e-commerce guideline (`Clause 3.1.4 & 3.1.5`), so a checker false positive.
  - Smoke test against the local dev server: **12/12 pass** (incl. work-05); the 13th check (demo route 404) only runs against production. Cron: **401** without and with a wrong secret; the authorised call was not made locally because it purges the live D1.

### 4. Final verification (local) — production NOT deployed

| Check | Result |
|---|---|
| `npx tsc --noEmit` | pass |
| `npm run lint` | pass, 0 warnings |
| `npm test` | **52 files, 385 passed**, 1 skipped (opt-in live LLM test) |
| `npm run build` | pass |
| `npm run eval` | top-3 89.3%, top-5 94.7%, cited 57.3% (was 56.0% in FINAL above), generic 24.2%, out of scope 87.5%, clarifying 83.3%, 999 in emergencies 100%, language 99.4%, false OOS 1.3%. No metric worse. Report `tests/eval/reports/after-labour-123.json` |
| `flutter analyze lib test` | no issues |
| `flutter test` | **173 passed** |
| `flutter build apk --flavor prod --debug` | pass (rebuilt on the pass3 corpus) |
| Preview APK (`--release`, debug-signed) | `public/downloads/MyLaws-1.1.0-preview-debug.apk`: bd.mylaws.frontend 1.1.0 / versionCode 2, Android Debug certificate, **75,763,519 bytes, SHA-256 `ca8564e7…ff76e`**. Bundled corpus `2026.12.05-tier14-official-text-pass3` / `0d5d9cec…` = web. Untracked (`*.apk`); it reaches Vercel only with a CLI deploy. |

At this point production had not been touched (3b was blocked). It was released later, see section 5.

### 5. Preview, release and production (after Vercel and GitHub were fixed)

- **Push:** `mylaws-a-to-z` pushed through Git Credential Manager. The `origin` URL no longer contains the pasted token (it was never used).
- **Login copy** (`80b9281`): `/login` and the sign-in modal claimed "10 verified AI legal inquiries daily" and "100% statutory citations from official gazettes". Now "Up to 30 free AI questions a day" and "Answers cite sections from bdlaws.minlaw.gov.bd" (en + bn). `tests/auth_copy_claims.test.ts` pins it. `npm test`: **53 files, 388 passed**; tsc and lint clean.
- **Preview** `dpl_DYP3GrhhGVa427K1QsAZ26Wsdzcd` (CLI deploy, includes the APK): smoke **12/12** (the 13th check, demo route 404, applies to production only), `/api/status` operational on pass3, APK HTTP 200 with the manifest size. Earlier preview `dpl_A3kWvNFUrPeSEPQNif8uKA2bNbf5`: cron **401** without and with a wrong secret, **200** with `CRON_SECRET`; real data after it: 11 users, 162 queries.
- **3c live check on the preview** (20 questions: 7 bn, 7 Banglish, 6 en, 2 emergencies, 2 out of scope; sent from inside the signed-in page with the user's own token, history saving off; checked with `src/lib/grounding.ts` bundled unchanged, against the deployed corpus pack):

| Measure | Result |
|---|---|
| Answered by the AI | **14/20** |
| Fallback | **6/20 = 30%** (limit: more than 30%). All six are the deterministic clarifying question for wages/overtime (work-02, 10, 15, 03, 01, 09); the model is not called for those |
| Validator rejections | **0 that caused a fallback** (every fallback was a ~1 s clarifying answer with no model call). Retries that later succeeded are **not verified**: the runtime-log stream returned no lines on the preview and timed out on production |
| Wrong language | **0** (strict: Bangla share > 0.6 for bn, < 0.05 for en) |
| 999 in emergency answers | 2/2 |
| Ungrounded numbers | **0**. The checker flagged "অনুচ্ছেদ 3.1.4" in cons-09: it is the clause of the cited `ecommerce-delivery-2021` (section field "Clause 3.1.4 & 3.1.5"); the 5/10/10-day rules are in its official text. A checker artefact (3.1.4 is read as 3.1 and 4), not an invented number |

- **Release:** the user merged PR #2 into `main` (`7d36694`, tree identical to the tested branch). Tag **`release-2026-12-05`** pushed. The GitHub integration auto-deployed production from Git (`dpl_7U5LeNJsr1zPvqMsFkKh6tBeJPRr`): healthy, but without the APK (untracked), so `/downloads/…apk` returned 404 for about 15 minutes. Production was then redeployed from `main` with the CLI.
- **Production now: `dpl_FbmYAHdxWhKytE2Cu3P8Uc94jZfX`** at https://mylaws-bd.vercel.app. Smoke `--production` **13/13** (incl. demo route 404). APK HTTP 200, 75,763,519 bytes, SHA-256 `ca8564e7…ff76e` = manifest. Cron 401 without the secret. Login page shows the corrected copy.
- **5 live questions on production** (work-05 bn, emg-02 bn, cons-09 Banglish, work-04 en, oos-01 en): **5/5 AI**, 0 wrong language, 999 present in the emergency answer, 0 ungrounded numbers (cons-09: clauses 3.1.4/3.1.5, 5/10/10 days, s.45 and Act years 2009/2021 all from the cited sources).
- **Rollback point: `dpl_3aQsmCJQhxapYxSwT7BKWc7JTd7H`** (production 2026-11-24). Not needed.
- The test account used 25 of its 30 questions today.

### 6. APK moved to GitHub Releases (2026-12-05, night)

Git-triggered deployments could not serve the APK (it is never committed), so every merge to `main` broke `/download`.

- **Release:** GitHub Release *MyLaws 1.1.0 preview (2026-12-05)* on tag `release-2026-12-05`, marked pre-release, text says debug-signed preview, not Play Store. Asset `MyLaws-1.1.0-preview-debug.apk`, **75,763,519 bytes, SHA-256 `ca8564e7…ff76e`** (the tested pass3 build). The old `backups/MyLaws-Production-Release.apk` (4 Dec, pre-pass3, different SHA) was **not** uploaded.
- **Repository made public** by the owner so the asset downloads without a GitHub login. Scan before the switch, all 80 commits: no API keys or tokens (none of the current `.env` secret values, no key patterns). History does contain three October D1 backups (`d7b92ac`, `0dc127f`, removed in `7b2c242`); the only real account in them is the owner's (email, display name, 26 of the owner's own questions); the other rows are test accounts without email. The D1 database ID is in `app_config.dart` (an identifier, not a secret).
- **Code** (`ae4357e`): `src/data/manifest.ts` `apkUrl` → https://github.com/EFTAKHAR-AMIN-SAKIB/mylaws-website/releases/download/release-2026-12-05/MyLaws-1.1.0-preview-debug.apk; `/download` follows the manifest; `next.config.ts` redirects the old `/downloads/MyLaws-1.1.0-preview-debug.apk` to it (307); the local build lives in `release/` (ignored by git and Vercel). `.gitignore` no longer whitelists `MyLaws-Production-Release.apk`. The header called the build "v1.1 Production APK": now "v1.1 preview APK, debug-signed" (en + bn), and the audit test covers the header too.
- **Tests:** `tests/audit_regression.test.ts` checks the URL is a GitHub Release asset of this repo, no APK/AAB anywhere under `public/`, and size + SHA-256 against `release/<file>` when present. `scripts/smoke_deployment.mjs` reads `/api/manifest`, downloads the APK from its URL and checks size + SHA-256, and checks the old-path redirect. `npm test` **53 files, 388 passed**; tsc, lint, `npm run build` pass; `flutter test` **173 passed** (manifest fixture updated).
- **Git preview** `dpl_519yLapKkQjYdkTXaJbd8SgLbYbJ`: smoke **15/15**.
- **Merged** `mylaws-a-to-z` into `main` (fast-forward to `ae4357e`). **Git-triggered production `dpl_A5NX6nbeoZBDGBvkNHQ4XYDG8aj3`** at https://mylaws-bd.vercel.app: smoke `--production` **16/16** (incl. APK 200 from github.com, 75,763,519 bytes, SHA matches; old path 307), cron 401 without the secret. Rollback point for this step: `dpl_FbmYAHdxWhKytE2Cu3P8Uc94jZfX` (not needed).

### 7. Test-shaped D1 users deleted (2026-12-05, night, approved)

- **Backup first:** `backups/d1_backup_2026-12-05T14-51-34-641Z.json` (not committed). All 6 tables match the live row counts (acts 106, provisions 1,650, offices 4, users 570, user_queries 638, corpus_metadata 24).
- **Test-shaped** = `users.id` starting with `test_uid_` or `quota-test-user`. Read-only count: **559 users** (556 `test_uid_<uuid>` created 2026-10-29 … 11-04, 2 `quota-test-user-*`, 1 `test_uid_suite`) and **476 queries**. None had an email; no other id looked like a test; no query without a user.
- **Deleted** those queries, then those users. Re-count: **0 test users, 0 test queries**. Users 570 → **11**, queries 638 → **162**; the 11 real users and their 162 queries are unchanged. acts, provisions, offices and corpus_metadata are unchanged. Production `/api/status` operational.

### 8. Corpus text, official-text pass 4 (2026-12-05, night)

Rule (item 1c): `originalText` is replaced only with the exact body of the official bdlaws section page, with URL, retrieval date and SHA-256 logged in `docs/corpus_review/official_text_fixes.json`; explanation, caution and digest are rewritten where they claimed something the section does not, and every number in them must be in the official text. Anything not checkable word for word is left unchanged and listed. Report: `docs/corpus_review/official_text_pass4_2026-12-05.json`.

- **116 provisions** now carry the official text (all `verified`, retrieved 2026-12-05):
  - **auto_checked: 73 → 7.** Wrong section URLs resolved from the act indexes. Content corrected where the stored entry described another rule, e.g. Consumer Act ss.44/52/53/71, RTI s.9 (24 hours, not 48), Child Marriage s.7, BSTI ss.24/27/28, Food Safety ss.24/29/39/41, Cyber Security Act 2023 ss.17–33 (kept `repealed`), Guardians and Wards and DMMA (wrong act links).
  - **Paraphrased "verified" text:** Labour ss.102/114/115/116 (adds the newspaper-worker, tea-garden, road-transport and 8 pm rules) and Children Act s.4.
  - **Formatting only (30):** stray footnote digits or the next heading appended; succession-1925-380 also had an unsupported caution replaced.
  - **Also corrected:** mflo-11, comp-392b (removed an unsupported "2020" claim), and mflo-9-enforcement (s.9(3), not 9(2); no 30-day limit; its old URL was the bdlaws 404 page).
  - **Omitted sections:** ICT ss.54/56/57 and Cyber Protection s.20 now store exactly `[***]`; the omission source comes from the page footnote. The ict-57 claim about Cyber Protection s.50 was wrong and is removed.
- **Left unchanged, with reasons:**
  - **Truncated bdlaws pages:** crpc-155, penal-499, penal-506 and property-54 (the stored text has more than the page shows); sra-1 also stays listed (the page shows only the short title).
  - **No section body to compare:** labour-151 (amounts only in a schedule PDF), sat-143a ("[Omitted.]"), cyber-crime-reporting (no section).
  - **labour-104:** bdlaws font glitch "ৰেত্রে".
  - **29 entries** sourced from non-bdlaws pages (BTRC, DIFE rules, minimum wage gazettes, BLAST guidelines, e-commerce guidelines) were not compared.
- **Full verified-text audit complete:** 1,663 checked (1,581 match before this pass). Recheck of all 124 changed or listed ids: 118 match. The others are the 4 `[***]` sections (identical to the official text; the audit scores no words), labour-104 and sra-1.
- **Other changes:**
  - `acts.json`: DMMA link act-184 → act-180, Guardians and Wards act-65 → act-64.
  - `bdlaws_section.mjs` now decodes `&ldquo;` and similar entities (9 provisions had raw entities).
  - `apply_official_text.mjs` reads number words and multipliers and checks the fields a fix leaves untouched.
  - English keyword equivalents added to family-court-2023-5 and family-court-2023-17.
- **Benchmarks:** the dower-recovery cases (heldout-history-05, pilot family-07) expected `family-court-13` only because it used to claim to be about decree enforcement. It is now the official s.13 (recording of evidence), so those cases now expect family-court-2023-5 and -17. Thresholds unchanged. Hybrid held-out top-3 is 24/25, as at pass 3; all citizen-eval metrics are identical to pass 3.
- **Corpus `2026.12.05-tier14-official-text-pass4`**, release hash `9217d07f…`. Web, offline pack and app assets are on the same version and hash (`verify_corpus_consistency`: 0 per-provision hash mismatches).
- **Checks:**
  - tsc and lint clean.
  - `npm test`: 53 files, 388 passed.
  - `npm run eval` passed.
  - `npm run build` passed.
  - `flutter analyze`: no issues.
  - `flutter test`: 173 passed.
- **App:** online answers use the website corpus; the offline corpus is pass 4 from APK 1.1.1 (section 9).
- **Shipped:** commit `e4819b0` pushed to `mylaws-a-to-z` and fast-forwarded to `main`. Git-triggered production `dpl_BZse63bBL8fsW3x8X2EuQEMV4pJS` READY; `node scripts/smoke_deployment.mjs https://mylaws-bd.vercel.app --production` **16/16** (`/api/sources` reports `2026.12.05-tier14-official-text-pass4`, APK still served from the GitHub Release with matching size and SHA-256).

### 9. APK 1.1.1 with the pass-4 offline corpus (2026-12-05, night)

- **Build:** `pubspec` `1.1.1+3`, `flutter build apk --flavor prod --release` with `FIREBASE_WEB_API_KEY` read from `.env` (not printed), debug-signed. The APK bundles `2026.12.05-tier14-official-text-pass4` (hash `9217d07f…`, the same as the web), versionCode 3, and the same debug certificate as 1.1.0 (SHA-256 `d13ba9eb…`), so it installs as an update.
- **Release:** GitHub Release *MyLaws 1.1.1 preview (2026-12-05, corpus pass 4)*, tag `release-2026-12-05-pass4` on commit `72b3650`, pre-release. Asset `MyLaws-1.1.1-preview-debug.apk`, **75,789,427 bytes, SHA-256 `a19dc20d…2db58`**; downloaded anonymously and checked. The 1.1.0 release is unchanged.
- **Code (`72b3650`):** manifest and Flutter fixture point at the new asset (version, versionCode, size, SHA-256, changelog); `/downloads/MyLaws-1.1.0-preview-debug.apk` and `/downloads/MyLaws-1.1.1-preview-debug.apk` both redirect (307) to it.
- **Checks:** tsc, lint, `npm test` 53 files / 388 passed (incl. the byte check against `release/MyLaws-1.1.1-preview-debug.apk`), eval, build, `flutter analyze` clean, `flutter test` 173 passed.
- **Shipped:** `main` fast-forwarded to `72b3650`; Git-triggered production `dpl_Cpuu3qH9PwrYNYXMySzhj2t5Cfvf` READY; production smoke all passed (APK from github.com, 75,789,427 bytes, SHA matches; old 1.1.0 link 307 to 1.1.1).
- **Local incidents (fixed, nothing deployed or committed by them):**
  - Removing a temporary HEAD worktree whose `node_modules` was a junction to the project deleted `node_modules/.bin`. `npm ci` then stopped on a file locked by a background `next dev` that Antigravity had started.
  - Restored with `npm install` (lockfile unchanged). Stale local `next start` servers (ports 3100 to 3106) and a hung `vercel deploy` from earlier were stopped. That deploy had the Vercel token on its command line, so the token was visible in the local process list.
  - A later PROGRESS edit passed backticked text through the shell, which ran some of it as commands: `npm test`, a failed `npm ci`, failed `flutter` and `next` calls, and a partial `npm install`. It was stopped before any later command; no CLI deployment was created (all deployments listed are Git-triggered). `npm install` then completed (up to date), and tsc and `npm test` passed again.

### 10. Answer-quality review and critical fixes (2026-12-06, shipped to production)

A read-only review found answers that could mislead; the critical items are fixed in four commits.

- **Lawyer directory (`bec0b59`):** the "verified" directory could not be verified (25 hand-written entries with made-up phone numbers; 105 entries copied from a public directory with invented chamber numbers, hours and legal-aid flags). `LAWYERS` is now empty; `/lawyers` is a legal help guide (16699, the legal aid office at every district judge court, how to check a private lawyer, Legal Aid Services Act ss. 9, 16, 20, 21B linked to bdlaws). The home showcase of named advocates, the ask-page and footer wording, and the scraper scripts are gone. The "do I need a lawyer?" reply cites legalaid-9/16/20.
- **Routing and follow-ups (`e408cd1`):** "I got food poisoning at a restaurant, what can I do?" was answered as small talk ("Cooking and good recipes are always wonderful!", seen live). A described situation or a request for help is now always a legal question (it retrieves the Safe Food Act). Small talk cites nothing and its model answer is rejected if it names a section, an act with its year or a penalty. The theft follow-up "আর যদি থানায় না নেয়?" retrieved arrest sections (seen live); police-refusal wording now expands the search with the FIR provision's keywords (corpus unchanged), so crpc-154 comes first. "And if…" messages are never topic shifts.
- **Web templates (`add12a5`):** fixed follow-up replies checked against their cited sections. Fixed: assault s.323/324 "1 to 7 years" (s.323 up to 1 year or fine up to 1000 taka; s.324 up to 3 years); unpaid wages sent to DIFE "under s.132" (DIFE is s.124A; s.132 is the Labour Court claim); s.380 called "rigorous"; police refusal cited police-44-gd/constitution-31 for s.156(3)/190; "free", "legal immunity", "121" and "calculations adjusted" claims; penal-486 (not in the corpus) cited in workflow.ts. A model answer to a follow-up now replaces the template's key points, next step and sources too.
- **Offline app (`b89e502`):** topic replies claimed Labour Act s.289 (not in the corpus) "1 year or BDT 10,000", s.132 "25% compensation" as a right, cheque "15 days" (s.138: 30), consumer "30 working days" (s.60: 30 days), an unverified cyber hotline, and cited 5 ids that do not exist. Each reply is now a casual opener and practical steps, with the law rendered from the corpus records it cites. When the corpus and a built-in catalog entry share an id, the corpus text now wins (it did not). The answer shows the real corpus version, and the offline note no longer says "local AI".
- **Guards:** `tests/legal_help.test.ts`, `tests/chat_routing.test.ts`, `tests/followup_context.test.ts`, `tests/template_grounding.test.ts` (every web template branch, both languages, through `findUngroundedClaims`, plus a scan for unknown source ids), `tests/offline_templates_grounding.test.ts` (every offline topic branch; a mutated "15 days" fails it). grounding.ts, the meta.ts validators and existing thresholds are unchanged; two app test assertions were corrected (consumer-50 to consumer-45 for "torn clothes, no refund"; the version test now compares with `version.json`).
- **Checks:** tsc, lint, `npm test` 58 files / 563 passed (eval included), `next build` green, `flutter analyze` clean, `flutter test` 173 passed. The offline fixes reach users only with a new APK.
- **Shipped (2026-12-06):** `main` fast-forwarded to `5120d31`; Git-triggered production `dpl_8XybtMU9vr6xu4R59BtMusaadL4z` READY; production smoke all passed. Live (anonymous `/api/translate`): the food-poisoning question now cites food-safety-35/37 instead of a recipe reply; `/lawyers` shows the legal help guide (16699) and no old phone numbers; the home page no longer names advocates. The theft follow-up "আর যদি থানায় না নেয়?" no longer cites arrest sections, but the anonymous fixed reply explains theft in general rather than the police-refusal remedy: the refusal template's Bangla pattern does not match "না নেয়". The signed-in model path (retrieval now ranks crpc-154 first) was not called live.
- **Refusal follow-up (`a78d08f`):** the follow-up reply now uses the same police-refusal pattern as retrieval (`isPoliceRefusalText` in followup.ts), so "আর যদি থানায় না নেয়?" gets the remedy (CrPC s.154, a complaint to the Magistrate under s.190, s.156(3), 16699) and cites crpc-154/190/156. `/api/translate` rebuilt every follow-up from the original topic's workflow; it now gives the same follow-up reply as `/api/answer`, with that reply's sources. Guard: `tests/police_refusal_followup.test.ts` (the old route fails it). Checks: tsc, lint, `npm test` 59 files / 577 passed (1 live benchmark skipped as before), `next build` green.
- **Shipped refusal fix (2026-12-06):** `main` fast-forwarded to `3453e04`; production `dpl_BX588eEaagih4WZPwJh9pab9cHEk` READY; smoke all passed. Live (anonymous `/api/translate`): "আর যদি থানায় না নেয়?" after a theft returns the refusal remedy with sourceIds crpc-154, crpc-190, crpc-156, legalaid-16. Seen live: the response still carried the theft summary (s.379) in `understanding`, which the page does not show on follow-up turns; removed in `3f45a1f`, shipped with `main` at `8bc7a22` (production `dpl_7shxDmztzXyeFtNSAVi4mzGx4ihk` READY, smoke all passed); live, the follow-up now returns only the refusal reply and its sources.

## Open items / could not verify
- **New APK builds:** upload them as an asset of a new release tag, then update `apkUrl`, `fileSizeBytes` and `sha256Checksum` in `src/data/manifest.ts` (and the Flutter fixture); keep the file in `release/` so the test can check it.
- **Corpus text:** 7 `auto_checked` provisions remain, plus sra-1 and labour-104. Each needs a fuller official source than its bdlaws section page (see section 8). The 29 non-bdlaws entries have not been compared with their sources. Explanations of verified provisions were checked for numbers, not for every wording claim. For example, mflo-10 explains prompt and deferred dower, which s.10 itself does not mention.
- **Semantic index:** 1,052/1,736 (61%), off; resume on a day with Gemini quota.
- **Not checked:** the app on a real phone against the live API; screen-reader and contrast checks; the live LLM eval (`EVAL_LIVE=true`).
- **Answer quality, still open (section 10):** grounding checks numbers and citations, not meaning; the topic-shift guard only runs on messages of 6+ words; clarifying questions are formal templates; answers are long for a casual chat (120-220 words plus a checklist); the quota fails open and rate limiting is per instance. (The stale D1 corpus copy, the "Cloudflare D1" label and the missing indexes and schema are fixed in section 13.)
- **APK for section 10:** the offline app fixes need a new APK (1.1.2).
- **AGP 9** will soon be required (AGP is 8.11.1).

## Decisions waiting for you
1. **Rotate `MODEL_API_KEY`** (was stored in plain text on the retired Worker), **revoke the GitHub token** pasted in chat, **rotate the Vercel token** (it was passed on a deploy command line, see section 9), and **change the test account's password** (it was pasted in chat).
2. ~~Delete the remaining test-shaped D1 users~~: done, see section 7.
3. **Release keystore** for a Play Store build (the APK is debug-signed).
4. **Upstash / Vercel KV** for shared rate limiting.
5. **D1 proxy** switch-over (plan in 2c).
6. **Old D1 backups in public git history** (your own account and questions only): leave them, or rewrite history to remove `backups/` (force-push; breaks existing clones and the tag).

## Session 3 — final mission (branch `mylaws-final`, from `main` @ `8bc7a22` + `6fe5034`)

### 11. Phase A audit fixes (2026-12-06)

- **Critical: open model uploader (fixed, verified live).** The `mylaws-model-uploader` Worker skipped its secret check when `UPLOAD_SECRET` was unset (it was: the only binding was the R2 bucket), so anyone could create, overwrite or abort multipart uploads in `mylaws-models`, a bucket also served publicly on `r2.dev`. Confirmed read-only: its protected `/status` answered without a secret. Replaced with a read-only Worker kept in the repo (`cloudflare/model-download/index.js`): GET/HEAD for allowlisted keys only, byte ranges for resuming, no write or listing path, no error text to clients. Backup of the old script and settings in `backups/` (not committed). Live after deploy: `/status` 404, `POST /multipart/create` 405, `PUT /multipart/part` 405, HEAD of an allowlisted file 200, `Range: bytes=0-99` 206 with 100 bytes, unknown key 404. Guard: `tests/model_download_worker.test.ts` (10 tests).
- **Public r2.dev URL of `mylaws-models` switched off** (nothing in the repo used it): HEAD now 401. Downloads go only through the Worker.
- **Full audit written: `docs/FINAL_AUDIT.md`** (3 Critical, 13 High, 16 Medium, 12 Low, each with evidence and status).
- **Also fixed in Phase A (all verified):**
  - `d0018e6` grounding counts only cited provisions; no legal number without a cited source; phone numbers (7+ digits, +880 forms) are checked; the "today" fact no longer adds "within the 30-day limitation"; follow-up templates read only the citizen's turns, need a theft for theft replies, echo the vehicle named, and do not treat "No, the police refused…" as a correction. Tests: `grounding_strict`, `assumed_facts_audit`.
  - `832ff9f` offline engine: "মা" inside "আমার" sent most Bangla questions (including "my husband beats me") to the child family-quarrel reply. Fixed; 999 first in immediate danger. `test/offline_routing_safety_test.dart` (12; the old engine fails 7).
  - `7e15053` Android 11+ `<queries>` so call and law-link buttons work.
  - `bff6e14` stale `mylaws-app` web build (claimed "Llama 3.2", sample data) now 301s to the site.
  - Vercel: `MODEL_API_KEY` and `CLOUDFLARE_API_TOKEN` were *plain* variables; now encrypted (values checked equal to `.env` by hash, never printed).
  - `e576533` app showed legal aid **16430**; the national portal lists **16699** (16430 is the tail of the long code). READMEs corrected (URL, lawyers, APK version, offline AI, s.289, test counts). The corpus explanation of `legalaid-16` ("16430 / 16699") is listed, not changed.
  - `a6e8777` root `.gitignore` covers `.env.*`, keystores, credentials, model files.
- **Checks:** tsc, lint, `npm test` 62 files / 607 passed (1 opt-in live test skipped); `flutter analyze` clean, `flutter test` 189 passed.
- **Yours (from the audit):** take down `mylawsbd.vercel.app` (another account; old copy with the lawyer directory and an AI key) and remove it from Firebase authorized domains; rotate `MODEL_API_KEY`; Firebase password minimum 8+; API key restrictions in Google Cloud; the public `ttc-network-study` bucket (not MyLaws); git-history backups (decision 6); release keystore.

### 12. Phase B — answer quality (2026-12-06, done)

Baselines (committed): `tests/eval/reports/before-phase-b.json` (rule-based eval) and `tests/eval/reports/live-before-phase-b.json` (20 live model answers: 7 bn, 7 Banglish, 6 en; 20/20 accepted, 0 checker rejections, main answer 156 words avg, 224 with checklist, 12/20 within 80-150, 20/20 language, 17/20 cite an expected source, 10.8 s avg). The eval length metric now counts only what /ask shows (it used to count the hidden `explanation` list too); main answer and with-checklist figures are separate.

- **Family routing (safety, verified by tests and eval).** The dower/maintenance template answered any message with স্বামী/স্ত্রী, dowry or violence, and any message that merely retrieved a family provision: "আমার স্বামী আমাকে মারধর করে" got dower and Family Court jurisdiction; 19 eval questions got it wrongly (sexual harassment at work, a kidnapped child, eve-teasing, cyber blackmail, inheritance). Now: violence or dowry in the family gets a protection answer (999 if in danger; Domestic Violence Act 2010 ss.3, 11, 13, 21; Dowry Prohibition Act 2018 s.3; 2000 Act s.11); kidnapping, workplace sexual harassment and street harassment get their own short answers (Penal Code ss.363, 509; DMP s.76; 2000 Act ss.7, 10; 2009 High Court guidelines); the dower template needs dower, maintenance, divorce, marriage or a spouse in the citizen's words; "I want to file a complaint" asks what happened. Latin words need word boundaries and short Bangla words that sit inside other words are excluded (জা in জমি). Tests: `tests/family_violence_routing.test.ts` (17; the old workflow fails 9 of the first 11).
- **Cyber template phone numbers removed.** It gave 01320000888 and "CID 01769691522"; neither is in a cited source or the office directory (the corpus record `cyber-crime-reporting`, from police.gov.bd, gives CID as 01799005555 in Bangla and 01799000555 in English, and 01769691522 as CTTC). Now: thana, 999. The meaning no longer assumes money was demanded (s.8(2) covers money "or any other benefit").
- **Eval after this step** (`after-family-routing.json`): cited source 0.57 → 0.662; generic fallback 0.26 → 0.26; top3/top5, out-of-scope, emergency 999, language, follow-up unchanged; clarifying-on-answerable 0.205 → 0.212 (one assault question now asks for the place; addressed by the one-question step).
- **Listed, not changed (corpus ambiguity):** `cyber-crime-reporting` phone numbers differ between bn and en; `domestic-14`/`domestic-15` explanations describe each other's titles; `domestic-32` title says "false or malicious applications" but the explanation describes breach of a protection order. None is used by the new templates.
- **One caring question, only when needed (verified by tests, eval, flutter test).** Clarifying replies ask one question with its reason: unpaid wages ask only private / EPZ / government ("এটা জানলে কোন আইন খাটে আর কোথায় অভিযোগ করবেন, ঠিক বলতে পারব"), not the district too; theft and GD answers no longer ask place and time (the answer does not depend on them; the GD draft form asks); vague messages get one warm question; Banglish vague phrases ("ekta problem", "help korben") are recognised; `oneQuestionAtMost` caps every template at one. The wage opening line says "not being paid is hard" only when the citizen said they were not paid. /ask and the app show the reason under the question ("একটা ছোট প্রশ্ন"), and hide "what to do next" when a checklist is shown (it repeated step 1). Eval (`after-one-question.json`): vague → question 0.833 → 1.0; clarifying on answerable questions 0.205 → 0.099; clarifying reply 176 → 94 words; visible answer 159 → 142 words; top3/top5/cited/generic/out-of-scope/999/language unchanged or better.
- **Drafts no longer invent facts.** The possession-recovery suit filled in the boundaries ("উত্তরে বিবাদীর জমি, দক্ষিণে রাস্তা, পূর্বে সরকারি খাল…"); the domestic violence application said "physical, mental and verbal" violence. Both blank or neutral now, web and app. Guard: `tests/draft_no_assumed_facts.test.ts` (the old drafts fail both tests).
- Contract fixtures in `flutter-app/test/fixtures/web_contract/` regenerated (shape: one clarification question; content: corpus pass 4). App widget test updated: the next-step callout shows only without a checklist (new test for that case). Checks: `npm test` 66 files / 628 passed; `flutter analyze` clean; `flutter test` 190 passed.

- **Shorter, warmer templates (verified by tests and eval).** The generic "closest provision" reply opens with a plain honest sentence, names the act and section once in the meaning, and its first step no longer claims the section requires keeping papers. The theft, threat and assault opening lines (40–80 words, repeating the law) are now one warm sentence. The domestic-violence meaning is shorter (the full statements stay in the claims). The legal-aid answer is shorter and drops claims no corpus provision supports ("24/7", acid-attack survivors as an eligible group); it now cites ss.11, 16, 20 only. The eval generic marker recognises old and new wording (NFC). Tests updated to look for the law in the whole answer, not in the opening line. Eval (`after-short-templates.json`): visible answer 159 → 135 words, every accuracy metric equal or better than `before-phase-b`.

- **Model prompt (meta.ts), verified live.** "answer" asks for 60–110 words with the act and section named once, and repeats neither the understanding line nor the checklist. "understanding" is one sentence with no law. A question is asked only when one missing fact changes the answer, with a few words on why; never about something already said; at most one. `whatToDoNext` is left empty when there is a checklist, and the code drops it then (the checklist's first step is the next action; follow-up replies showed both). Validators and the checked text are unchanged: `whatToDoNext` is still checked even when dropped. Live sample (`live-after-phase-b.json` vs `live-before-phase-b.json`, same 20 questions):

  | | Before | After |
  |---|---|---|
  | accepted | 20/20 | 20/20 |
  | checker rejections | 0 | 0 |
  | main answer (words) | 156 | 89 |
  | with checklist (words) | 224 | 142 |
  | main within 80–150 | 12/20 | 15/20 |
  | right language | 20/20 | 20/20 |
  | cites an expected source | 17/20 | 17/20 |
  | answers ending in a question | 18/20 | 5/20, each with its reason |
  | separate next step beside a checklist | 20/20 | 0/20 |
  | avg time | 10.8 s | 9.5 s |

  Examples (before → after):
  - work-02 "মালিক তিন মাসের বেতন আটকে রেখেছে": 145 → 90 words. Same sections (123, DIFE mediation, 12 months, 25%, no court fee); the question "কর্মস্থল কি EPZ-এর ভিতরে?" now says why: "তাহলে অভিযোগের জায়গা আলাদা।"
  - crime-01 "My neighbour hit me": 225 → 123 words. Before listed ss.320, 323, 324, 325, 326 and CrPC 154 with every penalty; after: file an FIR, s.323, grievous hurt under ss.320/325, and "Did you suffer any fracture or deep cut? It decides which charge applies."
  - rights-03 "police amar baba ke dhore niye geche, kono karon bole nai": 146 → 70 words. Keeps CrPC 54A, Article 33 and s.61 (24 hours); drops the s.54 detail and the question about the time of arrest, which did not change the answer.
  - Noted: two EPZ questions reuse the prompt's example wording; it is accurate there.

- **Fixed follow-up texts (followup.ts), verified by tests.** Shorter, plain wording; no reply both asks a question and repeats it as a next step. Corrected: the bike-documents reply called a police complaint "অভিযোগপত্র" (a charge sheet); the shop replies told the citizen to photograph "the cut lock" though nobody said a lock was cut (now "if anything was broken"); the police-refusal reply called going to the SP a "statutory remedy" and 16699 "toll-free" (no source says either); the bike simplification warned the citizen could be "framed" (ফেঁসে যেতে পারেন); "fitness certificate" and "parking token" were dropped from the bike list; the four general fallbacks ("I am here to assist…", "statutory remedies exist…", "I understand your inquiry…") are one short question each, with no separate next step; the correction reply has no extra "final draft review" step. Wording that existing tests pin (W/T message, BRTA lock, the refusal opening) is kept, byte for byte. New test `tests/followup_texts.test.ts` (11; the old texts fail all of them). Contract fixture `follow_up_bn.json` regenerated (only the wage fallback text changed). Checks: `npm test` 66 files / 638 passed, tsc and lint clean, `flutter test` 190 passed.

- **Medium audit findings M3, M4, M7, M8 (verified by tests and eval).**
  - M3: model-"extracted" facts are kept only for draft fields (place, date, respondent, role, period, amount, khatianDag, chequeDetails; never name, phone, address or the editor's own fields) and only when the value appears as whole words in the citizen's own messages (NFC, Bangla digits, case and punctuation normalised). The prompt names the fields and says to copy the user's words. `filterExtractedFacts` in meta.ts.
  - M4: a model checklist step gets an office link only when its text names that office's forum (DIFE, police/thana/GD, 16699/legal aid, DNCRP), and only offices the case's workflow linked; the first forum named wins; no forum, no link. Before, step N got the Nth workflow office. `officeForStepText` in offices.ts.
  - M7: Banglish is scored, not allow-listed: about 300 common Banglish words against common English words; words both write the same way (police, salary, bike, GD) count for neither. "malik 3 mash er salary dey nai" is now Bangla; "my salary is unpaid" stays English.
  - M8: follow-up wording matches whole words ("it" no longer matches "with", "time" no longer "sometimes"); a message that announces a new matter ("Also…", "Separately…", "Another thing…", "আরেকটা বিষয়…", 4+ words) starts fresh; a pronoun counts as continuing only at the start or in a message of 8 words or fewer; the topic-shift check now also runs on 3–5 word messages without follow-up wording (was 6+ only).
  - Tests: `tests/medium_audit_fixes.test.ts` (26). Eval (`after-medium-fixes.json` vs `after-short-templates.json`): follow-up detected 0.8 → 0.9, topic change fresh 0.5 → 1.0, language 0.994 → 1.0; top3 0.901 → 0.907, top5 0.947 → 0.954, cited 0.662 → 0.669, every other metric unchanged. (Corrected: this line first said top3/top5/cited were unchanged; the comparison script read a field that is nested under `retrieval`.) `npm test` 67 files / 664 passed; tsc and lint clean.

- **Conversation eval (verified).** `tests/eval/conversations.json`: 42 conversations, 137 turns, 6 per category, Bangla, Banglish and English; police refusal, papers, how long, 2 corrections ("না, ৩ মাস না, ৫ মাস"), 8 topic changes, 4 mid-chat emergencies, 20+ very short replies ("ok", "হ্যাঁ", "আর?"). `tests/eval/conversation_eval.test.ts` replays each turn as /ask and /api/answer do (history, carried facts, gates, retrieval plan, workflow, follow-up reply, 999 step; no model) and scores what /ask shows. Now part of `npm run eval`. The route's follow-up step moved to `applyFollowUpReply` so the eval runs the same code.
  - Found and fixed:
    - **Safety:** 3 of 4 mid-chat emergencies did not show 999 first: the 999 step went into the checklist, which a follow-up reply does not display. `withEmergencyStep` now also opens the reply with the 999 sentence (once).
    - Corrections: Bangla digits were not read, so the whole sentence was stored; the corrected figure is now the last number. "না, …" corrections and police-refusal wording count as follow-up wording (my M8 change had made the correction a new topic).
    - After a topic shift the old history and facts (issue type) still steered the workflow and the model ("Also, my landlord…" got DIFE). `requestForPlan` drops them.
    - The same fixed reply could be sent twice in a row; a repeat now shows the case's full answer and steps instead.
    - Follow-up wording has two tiers: strong (papers, punishment, court, deadline, refusal, correction) keeps 6–10 word messages as follow-ups; weak (bare question words) only 3–5 word ones.
    - "I cannot afford a lawyer" and "ukil kivabe pabo" now get the legal aid answer (16699).
  - Before → after (`conversations-before.json` → `conversations-after-fixes.json`): follow-up correct 0.925 → 0.985; topic change fresh 1.0 → 1.0; 999 shown first 0.25 → 1.0; must-mention 0.615 → 0.923; must-not-mention 0.667 → 1.0; corrections 0 → 1.0; no repeated reply 0.687 → 1.0; language 1.0; sources in top 5 0.98. Floors set at the new values.
  - Left as measured: "malik bolche taka dibe na, ekhon ki korbo" (8 words, only a bare question word) is taken as a new topic; "আমার কাছে টাকা নেই, আইনজীবী কিভাবে পাব?" gets the fresh legal aid answer (it does mention 16699); "কত ঘণ্টার মধ্যে আদালতে নিতে হবে?" has no fixed reply on the 24-hour rule (the model answers it online).
  - Citizen eval: follow-up detected 0.9 → 1.0; top3 0.907 → 0.914, top5 0.954 → 0.960, cited 0.669, the rest unchanged (the commit message says "retrieval unchanged"; it went up). `tests/conversation_fixes.test.ts` (11). `npm test` 69 files / 677 passed; tsc, lint clean; contract fixtures unchanged.

### Phase B summary (2026-12-06)

Goal: answers a worried citizen can read on a cheap phone (short, warm, one question only when it matters, nothing assumed), conversations that keep or drop context correctly, and no loss of grounding. No validator, grounding check or test was weakened; every change has a test that the old code fails.

**Rule-based eval** (`before-phase-b.json` → `latest`, 165 cases, no model):

| Metric | Before | After |
|---|---|---|
| top3 / top5 | 0.901 / 0.947 | 0.914 / 0.960 |
| cites an expected source | 0.570 | 0.669 |
| generic fallback | 0.26 | 0.26 |
| out of scope recognised | 0.875 | 0.875 |
| vague → one question | 0.833 | 1.0 |
| clarifying question on an answerable question | 0.205 | 0.099 |
| emergency 999 / helpline 16699 | 1 / 1 | 1 / 1 |
| right language | 0.994 | 1.0 |
| follow-up detected | 0.8 | 1.0 |
| topic change starts fresh | 0.5 | 1.0 |
| visible answer, avg words | 159 | 135 |
| clarifying reply, avg words | 176 | 94 |

**Live model answers** (20 questions: 7 bn, 7 Banglish, 6 en; `live-before-phase-b.json` → `live-after-phase-b-final.json`):

| Metric | Before | After |
|---|---|---|
| accepted by the source checker | 20/20 | 20/20 |
| checker rejections | 0 | 0 |
| main answer, avg words | 156 | 88 |
| answer + checklist, avg words | 224 | 141 |
| main answer within 80–150 | 12/20 | 14/20 |
| right language | 20/20 | 20/20 |
| cites an expected source | 17/20 | 17/20 |
| ends with a question | 18/20 | 5/20, each with its reason |
| avg time | 10.8 s | 9.8 s |

**Conversations** (42 chats, 137 turns; `conversations-before.json` → `conversations-after-fixes.json`):

| Metric | Before | After |
|---|---|---|
| follow-up read correctly | 0.925 | 0.985 |
| 999 shown first in a mid-chat emergency | 0.25 | 1.0 |
| correction recorded | 0 | 1.0 |
| same reply twice in a row avoided | 0.687 | 1.0 |
| required content mentioned | 0.615 | 0.923 |
| old topic kept out of a new one | 0.667 | 1.0 |
| right language | 1.0 | 1.0 |

**Safety and correctness fixes along the way:** domestic violence, dowry, kidnapping and harassment no longer get the dower answer; a mid-chat emergency shows 999 first; drafts and templates no longer state facts the citizen did not give (boundaries, kinds of violence, a cut lock, money demanded); unsupported claims removed (cyber phone numbers, "24/7", "toll-free", "statutory remedies", "you may be framed", a "charge sheet" for a complaint); model-extracted facts reach a draft only when the citizen wrote them; office links follow the forum a step names.

**Still open from Phase B:** generic fallback stays at 0.26 (questions outside the templates; the model answers them online); three conversation turns are measured, not fixed (an 8-word Banglish follow-up with only a question word, a lawyer question answered fresh, the 24-hour arrest rule without a fixed reply); the holdout set is unchanged at top3 0.537 (retrieval was not tuned in this phase).

### 13. Phase C — D1 cleanup and indexes (2026-12-06)

- **Backup first:** `backups/d1_backup_2026-12-06T06-54-06-662Z.json` (not committed; `backups/` is gitignored). Counts: acts 106, provisions 1,650, offices 4, users 11, user_queries 163, corpus_metadata 24. Time-travel bookmark before the drop: `0000025e-00000000-00005139-e8bb5ced8720703b93d1543f2241dbeb`.
- **Proof the old corpus copy was unread:**
  - Code: `fetchProvisionsFromD1` / `fetchProvisionByIdFromD1` were the only readers, with no callers since `6669d55`; before that only `/api/sources` used them, and it fell back to the bundled corpus anyway (it asked D1 for 1,000 rows, fewer than the bundled 1,650, so the result was discarded). Nothing in the Flutter app reads D1 (`cloudflareD1DatabaseUuid` is never used). No Worker has a D1 binding (`mylaws-api` none, `mylaws-app` none, `mylaws-model-uploader` R2 only).
  - Live: Cloudflare D1 query analytics, 30 days. `SELECT * FROM provisions ORDER BY id LIMIT ?` ran 46 times, last on 2026-12-05 11h UTC (old deployments of `/api/sources`, which fall back to the bundled corpus when D1 errors). 13,114 provision upserts on 2026-12-03 came from `scripts/sync_pilot_to_d1.mjs` (run by hand).
  - `37ba13e`: dead readers removed; answers no longer say "· Cloudflare D1" in `sourcePackVersion` (they never came from D1); `sync_pilot_to_d1.mjs`, `sync_d1_expanded.mjs` and `migrate_d1_category_column.mjs` exit before touching D1. npm test 677 passed, tsc clean.
- **Dropped** acts, provisions, corpus_metadata (no foreign keys, views or triggers; counts matched the backup first). After: offices 4, user_queries 163, users 11, all unchanged.
- **Indexes** `idx_user_queries_user_created (userId, createdAt)` and `idx_user_queries_created (createdAt)`. Measured with D1's own figures, median of 10, on 163 rows:

| Query | Rows read before → after | D1 time before → after | Plan after |
|---|---|---|---|
| history (busiest user, last 90 days, 20 newest) | 261 → 20 | 0.74 → 0.34 ms | index search, no temp sort |
| retention purge (`createdAt < cutoff`, as a count) | 163 → 1 | 0.17 → 0.12 ms | covering index |
| delete one user's history (as a count) | 163 → 99 | 0.17 → 0.13 ms | covering index |

  The table is tiny, so the time saved is well under 1 ms; the HTTPS round trip (about 160 ms from here) dominates. The gain is that reads now grow with one user's rows, not the whole table.
- **Schema in the repo:** `db/schema.sql` (exported from the live sqlite_master, idempotent, no data).
- **Section 7 verified:** 0 test-shaped users (`test_uid_%`, `quota-test-user%`), 0 test queries, no id containing "test", no query without a user. Users 11; queries 163 = 162 after section 7 plus 1 new real query.
- Still in D1 and read by no code: `offices` (4 rows; the app uses `src/data/offices.ts`). Not in this step's scope; left as is.

### 14. Phase C — quota, request bounds and audit fixes (2026-12-06)

- **M2 reserve first, refund on failure.** New `reserveQuota` / `refundQuota` / `recordQuery` in `src/lib/userDb.ts`. `/api/answer` takes the slot (one conditional `UPDATE … RETURNING`) right after the free greeting and capability replies and before retrieval or any model call; it records the question after the answer; an error after the reservation gives the slot back (logged `quota_refund`). Out of questions: 429 before any work (same body as before). Test: 20 parallel requests with 2 questions left → exactly 2 reserved, the count ends at the limit.
- **Quota fail-safe** (`src/lib/quotaGuard.ts`). When D1 does not answer, the quota is "unavailable", not "allowed": the request is answered only under a per-IP limit of **10 an hour** (the shared limiter; per instance while Upstash is not configured), and a JSON line `{"event":"quota_check_failed","route":…,"outcome":…}` is logged, with no IP, user id or question. Over the limit: 429 `rate_limited` with bilingual text. No quota is shown while D1 is down (the clients already hide an unknown quota).
- **M1 translate.** The model answer in `/api/translate` now takes a daily question (same reservation and fail-safe); if the model fails the question is given back; out of questions → the free deterministic answer, no model call.
- **M5 bounds** (`src/lib/requestBounds.ts`): last 6 history turns × 1,000 chars, last 30 facts × 500 chars, fact status from the known list; a huge array is never walked in full. Malformed facts are still refused with 400.
- **M6.** `DELETE /api/user/history` returns **503** `history_delete_unavailable` when D1 did not delete. The web /ask page now checks the response: it keeps the cloud list and says "deleted from this device, but the cloud history could not be deleted right now" instead of "permanently deleted from cloud". The app's client already throws on non-2xx.
- **L1.** Cron secret compared in constant time (`src/lib/secretCompare.ts`, SHA-256 then `timingSafeEqual`).
- **L2.** Public `/api/status` keeps only status, corpus/pack version, provision count and date. Mode, model, providers and circuit state need `Authorization: Bearer <STATUS_SECRET>` (falls back to `CRON_SECRET`, which Vercel already has). No client read those fields. `.env.example` lists both.
- **L3.** `/api/translate` returns a JSON 500 on any unexpected error; `/api/answer` echoes a client `requestId` only if it matches `[A-Za-z0-9_-]{1,64}`, otherwise a new UUID.
- Also: the per-IP minute limit now runs before any D1 call (L4 note), and greetings no longer get a 429 when the day's questions are used up (they cost nothing).
- Tests: `tests/quota_reservation.test.ts` (16), `tests/phase_c_routes.test.ts` (11). Test changes, no assertion removed: the contract test's mock adds `reserveQuota`/`recordQuery`/`refundQuota` (its fixtures, including `error_429_quota`, match unchanged); the status tests pass a request, and the provider test now also checks that the public response hides providers. npm test **71 files, 704 passed**; tsc and lint clean.

### 15. Phase C — structured logs, D1 proxy, iad1 vs sin1 (2026-12-06)

- **Structured logs** (`0d51017`, `src/lib/log.ts`): one JSON line per event, `{ts, level, event, …}`. Values must be numbers, booleans or short identifier-like strings; anything else (free text, Bangla, URLs, long strings) is written as `[redacted]`. Errors are logged by class name and HTTP status, never by message (a model error can quote the prompt). Every server log in `src/app/api` and `src/lib` now goes through it; the lawyer-match log no longer names the citizen's district. `tests/structured_logs.test.ts` fails if server code calls `console` directly.
  - **Not verified:** that the lines are readable in Vercel. The Vercel token in `.env` gets `permission_denied` for runtime logs (`vercel logs`), and the runtime-log API stream returned nothing. Check in the Vercel dashboard → Logs, filter `"event":`.
- **D1 proxy behind a flag** (`7947ce7`): Worker `mylaws-d1-proxy` (`cloudflare/d1-proxy`, deployed with `node scripts/deploy_d1_proxy.mjs`) with a D1 binding, so it holds no Cloudflare API token. It only accepts POST /query, signed with HMAC-SHA256 over `ts.body` (±60 s), and runs only the 10 statements `src/lib/userDb.ts` sends (`allowlist.json`; `tests/d1_allowlist.test.ts` fails if they differ). `queryD1` uses it only with `D1_TRANSPORT=proxy` + `D1_PROXY_URL` + `D1_PROXY_SECRET`, and falls back to REST if it fails. Those three are in local `.env` only; **Vercel is unchanged, production stays on REST.**
  - Live refusal checks, 6/6: signed allowlisted read 200; no signature 401; wrong secret 401; 5-minute-old timestamp 401; a signed statement not on the list (`SELECT 1`) 403; `GET /` 404.
  - Latency from Dhaka (Cloudflare colo DAC), same read, n=30 each, interleaved: **REST median 151 ms (p90 168), proxy 85 ms (p90 101)**.
  - To switch: set the three variables in Vercel (production), redeploy, watch for `d1_proxy_fallback_to_rest` in the logs. Then the account-wide `CLOUDFLARE_API_TOKEN` can be removed from Vercel (audit M16); until then it stays as the fallback.
- **iad1 vs sin1** (audit H13). Two CLI previews of `ad898c1`, identical except the region: `dpl_D6utZk7sXG9RJbogXpbaTLZXqkwx` (iad1) and `dpl_ANs4jPmkAR8JRk3WZ884szrZyBEw` (sin1). The protected `/api/status?probe=1` (`src/lib/regionProbe.ts`) times, from inside the function, a D1 read of a non-existent id and `GET /models` on each provider (free); 3 probes × 5 rounds per region. D1 runs in **APAC** (no read replicas).

| Round trip | iad1 | sin1 |
|---|---|---|
| Dhaka → function (`/api/status`, median of 20) | 305 ms | **126 ms** |
| function → D1 (REST read, medians of 3 probes) | 391 / 320 / 337 ms | **104 / 198 / 101 ms** |
| function → meta (api.meta.ai, first in LLM_PROVIDER_ORDER) | **466 / 208 / 176 ms** | 713 / 663 / 335 ms |
| function → Gemini | 72 / 62 / 58 ms | 70 / 65 / 63 ms |
| function → Groq | **74 / 74 / 75 ms** | 205 / 198 / 188 ms |

  An answer waits on: the citizen's round trip, 2 D1 calls (reserve, record) and 1–2 model calls, plus the model's own generation (seconds, the same in both regions). Network part, one model call: iad1 ≈ 305 + 2×330 + 200 ≈ **1.2 s**; sin1 ≈ 126 + 2×100 + 500 ≈ **0.8 s**. With a model retry they are about equal (meta is slower from sin1). History, sync and quota routes (D1 only) are about 3× faster from sin1. **Recommendation: sin1**, but meta's round trip varied a lot, so a short live comparison of real answers before switching is worthwhile. Switching the production region is yours to decide (Vercel → Settings → Functions → Region, or `"regions": ["sin1"]` in vercel.json).
  - The two previews are still up (same code as the branch); delete them in Vercel if you like.

### 16. Phase D — on-device model: runtime, downloads, benchmark (2026-12-06)

**Result: no on-device model is offered.** The runtime, downloads and gate are built and tested, but no candidate passed the bar (≥90% validator pass **and** answers that read correctly). Offline answers stay rule-based (`offlineGuided`, "no AI" label). `OnDeviceModels.*.offered` is `false` for all three; the Downloads screen keeps the "Coming soon" card.

- **Runtime** (`427f84d`): `flutter_edge_ai` ^2.8.0 + `flutter_edge_ai_litertlm` ^1.23.0 (MIT, pub.dev 160/160; `flutter_gemma` is discontinued and renamed to these). `EdgeAiLocalLlmRuntime` implements `LocalLlmRuntime`; the offline engine calls `GroundedOfflineComposer` with the same provisions it cites and uses the text only if it passes `OfflineGroundingValidator`, the length and the script check; then the answer is labelled `offlineModel` with its own limitation line. Any failure, timeout or rejection keeps the deterministic text. Only real pack records reach the model (`LegalProvisionsCatalog.getBundledById` never returns the made-up fallback records `getById` can create).
- **Device gate** (`427f84d`, `4af2aef`): LiteRT-LM ships arm64-v8a only and fails to load below Android 11. minSdk stays 26; `MainActivity` reports SDK, ABIs, the process architecture (`os.arch`), RAM, free storage and whether the network is unmetered; the runtime is loaded only on Android 11+ with an aarch64 process and enough RAM. The emulator showed why the process architecture matters: the Android 14 x86_64 image lists `arm64-v8a` (ARM translation) but runs the app as x86_64, where `libLiteRtLm.so` is not installed.
- **Downloads**: commit-pinned Hugging Face URLs (`litert-community`), SHA-256 checked on the phone off the UI isolate, a mismatch deletes the file; HTTP Range resume; Wi-Fi (unmetered) by default with an opt-in for mobile data; free-storage check; delete in Downloads; old `.gguf` files from earlier versions are deleted at start-up. The Qwen 2.5 / Llama 3.2 tiers and their R2 URLs are gone from `AppConfig` (H12), with the unused D1 UUID.
- **Also fixed**: the offline engine logged the citizen's whole question; it now logs its length only. M12: `share_plus` and `sqlite3_flutter_libs` removed (unused); `drift` stays because the tested legacy-migration service imports it; `crypto` is now used for the model hash.
- **Tests**: the two old provider tests were ported to the pinned spec with every old check kept, plus SHA mismatch, Wi-Fi rule, device gate (incl. the emulator case), legacy clean-up, runtime load failure, and three engine tests (validated text is used and labelled; a number not in the sources is discarded; English for a Bangla question or a runtime error keeps the deterministic text). `flutter test`: 204 passed, 2 skipped (the opt-in benchmark steps). `flutter analyze` clean. Debug APK builds; `libLiteRtLm.so` (21 MB) is packaged for arm64-v8a only.
- **Emulator run** (not a phone, nothing about model speed): `integration_test/on_device_gate_test.dart` on the Android 14 x86_64 emulator (API 34, 4 GB): `processArch=x86_64 … reasons=notArm64,notEnoughRam` — the model would not be offered there.

**Benchmark** (`test/bench/offline_llm_bench_test.dart` exports the app's real prompts and re-checks outputs with the app's validator; the models ran outside the app with the LiteRT-LM 0.20.1 Python API, temperature 0.2, ≤380 output tokens, thinking off, on this PC's CPU — the integrated GPU hit "Device was lost" on long Bangla prompts). 40 Bangla (`legal/bn`) + 20 English (spread over `legal/en`) questions from `tests/eval/citizen_questions.json`, each with the top 3 provisions the offline engine cites.

| Model (pinned file) | Validator pass | bn | en | Reading of the answers |
|---|---|---|---|---|
| Qwen3 0.6B | 47/60 (78%) | 28/40 | 19/20 | Most Bangla answers repeat one sentence or are word salad. Not usable. |
| Qwen3 1.7B | 50/60 (83%) | 32/40 | 18/20 | Broken Bangla; reverses facts without new numbers ("12 months, not 6" became "6, not 12"); invents an office for mutation. Not usable. |
| Gemma 4 E2B, prompt v1 | 59/60 (98%) | 39/40 | 20/20 | Fluent, but ~10/40 Bangla answers wrong in meaning: tells the victim *they* may be jailed or fined (4), echoes the question so the user sounds like the offender (3–4), reverses who owes the dower, presents unrelated laws as the answer. |
| Gemma 4 E2B, prompt v2 | 59/60 (98%) | 39/40 | 20/20 | The victim-penalty errors are gone; still ~7–9/40 wrong: the user cast as offender (job fraud, child marriage, unpaid wages), unrelated laws explained (acid law for expired medicine, easement law for an assault), son's duty answered with a husband's duty. |
| Gemini Nano | — | — | — | Not testable here (AICore phones only). |

The single Gemma rejection is the validator refusing "১২ ঘণ্টা" that came from the question, not the sources; left as is (strict by design). Speed on this laptop CPU (Ryzen 7 5850U, 8 threads) was ~12 s per answer for Gemma 4 E2B and 65–110 s for the Qwen models (Bangla tokenises poorly for them; 4 long Bangla prompts exceeded their 2,048-token context). These are PC numbers, not phone numbers.

What the benchmark showed about the safety net: `OfflineGroundingValidator` catches numbers that are not in the sources. It does not catch a misused number, a wrong "you", a looping answer, or unrelated provisions explained confidently. Passing it is not enough on its own to offer a model. The Bangla reading above is mine, not a native speaker's.

**Prompt v2** (kept in `OfflinePromptBuilder.systemPrompt`): a punishment in SOURCES is for the one who broke the law, never the person asking; do not copy the question; if SOURCES are about a different problem, say so instead of explaining them. It removed the most harmful error class in this benchmark; it takes effect only if a model is offered.

**To offer a model later (in order):** (1) a relevance gate so off-topic provisions never reach the model (many remaining errors start in retrieval); (2) a second automatic check for the error classes above (repetition; second-person penalty wording; question echo); (3) re-run this benchmark; (4) a native-speaker review of the Bangla answers; (5) a run on a real arm64 Android 11+ phone with ≥6 GB RAM for speed and memory (none was available here). Benchmark artefacts (models, outputs, logs) are outside the repo in `E:\mylaws-bench`.

### 17. Phase D2 — meaning checks, web and app (2026-12-06)

New mission: MyLaws answers offline with an on-device model, layered — the model writes, strict checks review, anything that fails falls back to verified answers. Step 1 is the second check that section 16 asked for.

- **Rules** (`src/lib/meaningRules.json`, one file for both): a penalty is for the wrongdoer, never the person asking (unless they asked about their own liability); the user is never cast as the offender or echoed as "you threatened me"; duties go to the right party (dower and maintenance from the husband, wages from the employer, the cash memo from the seller, producing an arrested person from the police, mutation at the AC (Land) office, "your wife" never said to a wife); cited sources must be about the question's problem (26 topics, each with the act prefixes that may answer it; no verdict when no topic is recognised; earlier user turns count for follow-ups); each number is read with its unit, polarity ("6 months, not 12") and referent (prison term or deadline) and must match the sources that way; no repeated sentences or loops; the requested language.
- **Web**: `src/lib/meaning.ts` runs inside `generateMetaVerifiedAnswer` after the existing validators (nothing in `grounding.ts` or the meta.ts validators changed). A failure is a rejection with a correction note: one retry, then the route's deterministic workflow. Then a **judge** — a second model call that reads the answer, question and cited sources and names clear errors of the same kinds; a named error rejects the answer. It runs whenever a provider is configured (`MEANING_JUDGE=off` turns it off; unit tests run it only with `MEANING_JUDGE=on`); if the judge cannot be reached the rules' verdict stands. Logs carry the category only. Cost: one more model call per accepted answer.
- **App**: `OfflineMeaningValidator` (Dart port) reads the same JSON, embedded by `scripts/gen_meaning_rules.mjs` (a test fails if the two drift). `GroundedOfflineComposer` drops off-topic sources before the model sees them (relevance gate) and discards an answer that fails the meaning check, keeping the deterministic text.
- **Error set** (`tests/eval/meaning_errors.json`): every real error found in the Phase D outputs — 30 answers: victim punished (4), user cast as offender (9), dower reversed, "your wife" to a wife, cash memo from the shopkeeper, "you must pay 25% to the complainant", mutation at the sub-registry, wrong law (12, e.g. acid law for expired medicine, easement law for an assault, labour law for an arrest or job fraud, a husband's duty for a son's), the 6/12 months swap, loops (3), wrong language — plus 23 correct answers (14 real model answers, 9 hand-written traps such as "the husband must pay you the dower", "25% of the fine is paid to you", "if the employer does not pay"). **All 30 errors caught, all 23 correct answers pass, in both TS (`tests/meaning.test.ts`) and Dart (`flutter-app/test/offline_meaning_validator_test.dart`).** The off-topic rule never rejects a source the citizen eval or hold-out set expects for its question (tested).
- Tests: `npm test` 790 passed (+6 online wiring tests: a "you may be fined" answer is rejected and retried, the judge's verdict rejects, an unreachable judge keeps the rules' verdict). `flutter test` 261 passed, 2 skipped; `flutter analyze` clean; `tsc` clean.
- Limits: the rules catch the patterns seen so far, not every possible error; the Bangla reading of which answers are wrong is mine, not a native speaker's or a lawyer's.

### 18. Phase D2/D3 — offline answer bank, guided flows, layered model (2026-12-06)

**Result: the bank and guided flows ship offline; the on-device model is still not offered.** Gemma 4 E2B adapting verified bank answers passed every automatic check 78 times out of 81, but the hand-check of the final shown answers found meaning errors in both languages, and the bar is zero. `OnDeviceModels.gemma4E2b.offered` stays `false`.

- **Questions** (`tests/eval/offline_bank_questions.json`, `8f7f141`):
  - 52 problem intents in 7 categories, 10 of them guided flows.
  - 535 phrasings: 182 Bangla, 182 Banglish, 171 English.
  - 5 follow-up types: papers, police refuse, how long, cost, lawyer.
  - Held-out sets, never indexed: `offline_bank_holdout.json` (109 rewordings plus 10 that must not match) and `offline_bank_holdout2.json` (55, written after tuning).
- **Bank generation:** the website's online pipeline answered all 204 bank questions in both languages, with the meaning judge on (`offline_bank_generate.test.ts`).
  - 194 answers are model-written (`online_meta`); 10 are the rule-based fallback.
  - The build (`offline_bank_build.test.ts`) re-runs grounding and every meaning check against the cited sources and drops off-topic sources.
  - It now also checks the language of every part and every sentence, and removes closing questions to the user (see the next bullet).
- **The online answer's closing question:** 36 bank answers ended with a question to the user (the Phase B "one caring question"), such as "Is your factory inside an EPZ?". Offline nobody can take the reply, so the build removes these questions. A question about EPZ becomes a statement that EPZ workplaces have different rules and a different complaint office.
- **Hand-check** (`tests/eval/offline_bank_review.json`): 112 developer reviews, each tied to a hash of the exact text judged, so a regenerated answer counts as unreviewed again.
  - Decisions: 67 keep, 33 fix, 12 drop.
  - Fixes include:
    - a police duty given to the family
    - habeas corpus sent to a magistrate
    - "the bail hearing" said to a theft victim
    - checklists copied from another problem
    - Bangla checklists in English answers
    - a relative's or a problem's specifics (brother, 3 months, food) left in answers that are shown for any relative or product
  - Every answer is in `docs/offline_bank_review.csv`, marked "pending human review". This is not a lawyer's or a native speaker's review.
- **Bank:** 169 of 204 answers, with 47 intents covered in both languages. Of the 169, 100 are hand-checked.
  - Three intents have no answer in either language: inheritance share, rent eviction and loan not returned. The online answers cited no source, and the English inheritance answer was legally wrong (see below).
  - A flow follow-up with no bank answer gets an honest note ("no verified answer on your phone") followed by the flow's main answer. It never borrows another problem's answer.
- **Matcher** (`OfflineBankMatcher`), accepted top-1 (what the app shows) and rank-1:
  - Holdout 1 (used for tuning): accepted 104/109, rank-1 109/109.
  - Holdout 2: accepted 53/55, rank-1 55/55.
  - Both sets: 0 wrong-category matches and 0 no-answer questions above the threshold.
  - Test: every bank answer is reached by its own question.
- **Guided flows** (`74851c5`): one clarifying question per flow, with tappable answers and follow-up chips. Tests walk every option of all 10 flows in Bangla and English.
- **Engine safety nets** (`78e5894`):
  - The bank answer is re-checked for meaning against the user's actual question. Example: a husband asking what dower he owes no longer gets the wife's "you can claim it" answer. New rule `spouse_swap_claim`, with 4 new cases in the error set, which now has 57 cases.
  - The rule-based guide's text is meaning-checked too; if it fails, it is replaced with "no reliable offline answer", the legal-aid steps and 16699.
- **D3 layered benchmark** (`flutter-app/test/bench/layered_bench_test.dart`): the 60 Phase D questions plus 40 flow follow-ups. The real engine exports the model prompts and replays Gemma's outputs.
  - Gemma 4 E2B ran outside the app (LiteRT-LM Python, PC CPU, about 15 s per answer). These are PC numbers, not phone numbers.
  - Of 100 cases, 81 reached the model.
  - Pass-through: 78/81 (96.3%).
  - Fallback to the bank answer: 3 (one wrong party, two new laws).
  - Shown answers:

    | Language | Model | Bank | Guide |
    |---|---|---|---|
    | Bangla | 43 | 13 | 4 |
    | English | 35 | 3 | 2 |

- **Hand-check of the final shown answers** (all 40 English, all 60 Bangla; my reading, not a native speaker's):
  - **Found and fixed in the bank or engine:**
    - a husband given the wife's dower answer
    - a house burglary given the motorbike-theft answer
    - "fine up to 5 lakh" (a corpus error, see pass 5 below)
    - "your brother" said to a parent
    - a food checklist for medicine
    - a lost-NID question told to bring the phone's IMEI
    - local job fraud sent to BMET under the migration act
    - "you must pay your full dower" said to a wife
    - "s.8 says act quickly" (s.8 says nothing about timing)
    - Art. 33 credited with a relative's right to contact
  - **Model errors that remain the reason not to ship:**
    - work-15: the EPZ caveat dropped, so an EPZ worker got the ordinary labour law, and "3 months" was added.
    - cons-19: "you bought the wrong medicine".
    - work-10: "বকেয়া পাওনা বুঝিয়ে দিন", which can read as telling the worker to pay.
    - rights-01: the s.54 "only when truly necessary" condition blurred.
- **Not measured:**
  - Gemma 3n E2B (LiteRT-LM) is gated on Hugging Face and needs your account and licence acceptance.
  - Gemini Nano needs an AICore phone.
  - No arm64 phone was connected, so nothing here is device speed or memory. The steps for a phone run are in `docs/REAL_PHONE_TEST.md`.
- **Corpus pass 5** (`2026.12.06-tier14-official-text-pass5`, release hash `089ba0b8…`): the pornography-8-2 explanation and digest said the s.8(2) fine is up to 5 lakh; the official text says 2 lakh.
  - The section-wide number check in `apply_official_text.mjs` missed it because 5 lakh is in s.8(6). That script now has `--only` so one fix does not re-date the others.
  - Web, packs and app assets are on one version (`verify_corpus_consistency`: 0 mismatches).
  - Bank answers carry over from pass 4 only if they cite no changed provision (`tests/eval/offline_bank_corpus_migrations.json`). The 14 that cited it were regenerated.
- **Findings for later:**
  - **Online pipeline:** the English inheritance answer (`online_meta`, "completed", no source) said daughters get a share equal to sons. Under Muslim law a daughter gets half a son's share.
  - **Corpus:** land-crime-7 explains the penalty as "up to 2 years or fine"; the official s.7(3) says imprisonment *and* fine. The number check cannot catch "or" versus "and". Left for a separate audit; not changed here.
- **Checks:**
  - `npm test`: 794 passed.
  - `tsc` clean.
  - `flutter test`: 313 passed, 4 skipped.
  - `flutter analyze`: clean.
- **To offer a model later:**
  1. Stop the model dropping caveats (EPZ) or adding question-specific facts.
  2. Hand-check again until zero meaning errors.
  3. A native-speaker review of the Bangla.
  4. A run on a real arm64 Android 11+ phone.

### 19. Phase E — UX, accessibility, performance, CSP (2026-12-06)

The full report is in `docs/ux/phase-e/README.md`, with 36 before and 36 after screenshots.

**Lighthouse mobile, local production build** (simulated throttling; after = median of 3 runs):

| Page | Perf | A11y | Best practices | SEO | LCP |
|---|---|---|---|---|---|
| `/` | 65 → 70 | 90 → 100 | 100 | 100 | 7.1 → 4.9 s |
| `/ask` | 74 → 89 | 94 → 100 | 96 → 100 | 100 | 5.0 → 3.6 s |
| `/sources` | 70 → 76 | 89 → 100 | 100 | 100 | 6.1 → 4.8 s |

- With applied throttling LCP is 1.7 / 1.2 / 1.3 s. The simulated LCP on localhost charges hydration JS to paint; Phase F re-measures on the preview.
- **First-load JS:** `/ask` 208 kB (target ≤ 220). `/drafts` went from 337 to 181 kB.

**Changes:**
- **Fonts:** self-hosted with `next/font` instead of the Google Fonts `@import`.
- **Language boot:** a `<head>` script replaces the site-wide `invisible` wrapper.
- **/ask** is server-rendered (`SearchParamsBridge`). Its URL flows were checked in the browser.
- **Downloads deferred:**
  - Firebase loads the gapi sign-in script only when the Google popup opens. A real Google sign-in is not checked.
  - The PDF libraries load only on export.
  - 179 of the 180 scale frames load after the page has loaded, and not at all with Data Saver or reduced motion.
- **CSS:** inlined (`experimental.inlineCss`).
- **Contrast:** accent `#825A23` and darker hard-coded gold; faded text raised to /80.
- **Zoom:** zoom allowed.
- **Names and headings:** label-in-name fixed; heading order fixed on /sources.
- **Text size:** 12 px minimum; 16 px inputs on phones.
- **Keyboard:**
  - visible focus on every input
  - Escape closes the modals and drawers
  - the sign-in modal is a labelled dialog
- **Touch:** 48 px hit areas on touch screens (`.tap-target`).
- **M9: CSP report-only** (`src/lib/csp.ts`, reports to `/api/csp-report`, which logs no query strings). No violations measured locally.
  - `script-src` keeps `'unsafe-inline'`: Next.js inline scripts need a middleware nonce otherwise, and that makes static pages dynamic.

**Not done:**
- No screen-reader run (TalkBack/NVDA).
- Modals do not trap focus.
- No measurement on a real phone or the deployed site yet.
- Dark mode is not applicable: the website is light-only.

**Checks:** `npm test` 797 passed (4 skipped), `tsc` clean, lint clean, `next build` OK. New test `tests/csp_report.test.ts` (no query strings in CSP logs). Flutter code is unchanged, so the Flutter checks were not re-run.

### 20. Phase F — APK 1.2.0, release, preview live check, production (2026-12-06)

**APK 1.2.0** (`02af858`):
- `pubspec` `1.2.0+4`, built with `flutter build apk --flavor prod --release` (Firebase key from `.env`, not printed).
- Debug-signed, because there is no keystore. Same certificate as 1.1.x (`d13ba9eb…`), so it installs as an update.
- Bundles corpus pass 5 (`089ba0b8…`, the same as the web).
- **102,093,828 bytes, SHA-256 `9cd112d7…b924f`.**
- Size grew from 75.8 MB, mostly because of `libLiteRtLm.so` (20 MB, the on-device runtime; no model is offered).
- **M13:**
  - `contract/fixtures/` is a dev-flavour-only asset; the built APK contains none.
  - `release_wiring_test.dart` follows conditional imports and checks the asset is dev-only.
  - `DemoFixtureAdapter` takes an optional reader, so its test reads the fixtures from disk.
- **M14:** the AAR metadata override was removed, and the release build passes with the checks on.
- **Docs:** `docs/PLAY_STORE_RELEASE.md` records the current state, merged permissions (`background_downloader`/WorkManager come in through `flutter_edge_ai`), size, and the owner's steps.

**Release:**
- GitHub pre-release `release-1.2.0` on `02af858`, created with the GitHub API using the Git Credential Manager login (not printed).
- Asset `MyLaws-1.2.0-preview-debug.apk`, downloaded anonymously: size and SHA-256 match.
- `fb4fd1c`: the manifest, the Flutter fixture and the `/downloads/` 1.1.0, 1.1.1 and 1.2.0 redirects point to it. The header reads the version from the manifest.

**Checks (final, on `0235782`):**
- `npm test` 802 passed (4 skipped); tsc, lint, eval and build clean.
- `flutter analyze` clean; `flutter test` 315 passed (4 skipped).
- `flutter build apk --flavor prod --release` passed.

**Preview:**
- `fb4fd1c` (`dpl_35Ce3RJ…`): smoke 15/15.
- CSP report-only header live. The only report seen is Vercel's preview toolbar framing `vercel.live` (previews only).

**Live check on the preview** (signed-in account, through `/ask` in the browser pane):
- **10 questions:** 10/10 answered by the AI (`online_meta`), 0 wrong language, 999 in the emergency answer, relevant sources cited, 7–19 s each.
  - Q2–Q4 ran inside one conversation (my script's new-case click missed), so they were topic changes; each still got the right law for its new topic.
  - Out-of-scope (cake): a short reply that steered back to law, but it included baking tips and showed the badge "AI-assisted, checked against verified law" (also on production before this release).
- **Conversation 1** (bn, unpaid wages, correction):
  - The correction was handled ("সংশোধন করে নিলাম: ৫ মাস").
  - Every turn repeated the same EPZ/private/government clarifying question.
  - "আগে কোথায় যাব?" got a menu, not an answer; "আর?" added nothing.
  - These guided-fallback turns call no model but still take a daily question. Recorded, not changed.
- **Conversation 2** (en, second marriage, then violence): all AI. The follow-up got a direct answer; the topic change went cleanly to the Domestic Violence Act s.11, with no dower carry-over.
- **Conversation 3** (en, "someone is threatening to post my photos online"): **failed.**
  - It retrieved the Gambling Act ("online"), and the guided fallback answered from it; the follow-ups stayed off-topic.
  - This was a known eval miss (dig-01, fu-06), so production has it too.
- **Fixed in `0235782`:**
  - The intimate-images lexicon also matches a threat (threat word required in English) to post, share or leak someone's photos or videos, in en, bn and Banglish.
  - Eval top-3 0.914 → 0.927, top-5 0.960 → 0.974, cited 0.669 → 0.682; holdout unchanged (0.537 / 0.561). Test: `tests/sextortion_routing.test.ts`.
  - Out-of-scope, greeting and capability replies now show "General reply — not legal information".
- **Re-check on `0235782`** (branch alias, new sign-in, 2 turns): turn 1 answered by the AI, citing Cyber Protection s.25 and Pornography s.8(2), with the right penalties. Turn 2 ("what evidence should I keep?") was a direct follow-up on the same topic.

**Lighthouse, deployed:**
- The preview cannot score SEO: Vercel sends `noindex` on previews (SEO 63). Best practices also lose points to the preview toolbar.
- Production before this release (`dpl_7shxDmzt…`, mobile, one run each):

| Page | Perf | A11y | BP | SEO | FCP | LCP |
|---|---|---|---|---|---|---|
| `/` | 55 | 90 | 100 | 100 | 5.4 s | 6.4 s |
| `/ask` | 75 | 94 | 96 | 100 | 3.8 s | 4.4 s |
| `/sources` | 70 | 89 | 100 | 100 | 3.8 s | 5.9 s |

**Findings for later (not changed):**
- The model's out-of-scope reply answers off-topic questions briefly (baking tips) before steering back.
- Cyber Protection s.25 allows jail *or* fine *or both*; the AI wrote "jail and a fine". The same and/or class as land-crime-7.
- A follow-up said "under the Evidence Act 1872, digital records are accepted" without citing an Evidence Act section.
- The corpus explanation of `pornography-8` says "up to 7 years" for blackmail; 7 years is s.8(1), and s.8(2) blackmail is 5.
- Repeated clarifying question and quota use on guided-fallback turns (conversation 1).

**Production** (rollback point `dpl_7shxDmztzXyeFtNSAVi4mzGx4ihk`, main `8bc7a22`):

1. **`7657298` deployed** (`main` fast-forwarded, 41 commits): smoke 16/16. **React #418 on `/ask`:**
   - **Cause:** `/ask` is prerendered at build time (UTC on Vercel) and the greeting read the clock during render. Before Phase E the page rendered only on the client.
   - **Fix:** `77fef19` reads the hour after mount. Reproduced with a UTC build and verified clean (`tests/ask_greeting_hydration.test.ts`).
   - **Deployed:** `77fef19` (`dpl_FNQ5mCs…`), smoke 16/16, `/ask` console clean.
2. **Live check on production:**
   - **5 questions:**
     - cons-01, fam-01, dig-02, emg-01: right law. dig-02 has no gambling act; emg-01 puts 999 first.
     - land-03 (Banglish eviction): an honest general answer without a section. It is a known "generic" eval case.
   - **Conversation 1** (conv-dig-03, Banglish sextortion): stayed on topic. The follow-ups came from the guided template, which said **"up to 7 years" and "non-bailable"** and cited **cyber-22** (repealed 2023 Act, digital forgery) as the 2026 law.
     - **Fixed in `3790f83`:** s.8(2)/(3) 5 years and 2 lakh; Cyber Protection Act 2026 s.25, 2 years or 10 lakh or both (5 years or 20 lakh for a woman or child). Test: `tests/cyber_blackmail_template.test.ts`, which fails on the old text.
   - **Conversation 2** (conv-rights-02, bn): **failed.** "Police took my brother without a warrant", then "within how many hours to court?", got the **kidnapping** answer (Penal Code s.363), because the kidnapping pattern matches "ধরে নিয়ে গেছে". This was new in this release (`e8663bb`), and the conversation eval had flagged it.
3. **Rolled back:**
   - Promoted `dpl_7shx…` through the Vercel API. The Hobby plan's "rollback" only goes one deployment back; "promote" worked.
   - The `3790f83` push then built and **took the domain again automatically** (promoting does not stop auto-assignment here), so I promoted `dpl_7shx…` a second time.
   - From then on, fixes went to the preview branch only until verified.
4. **Fixed in `6710649`:**
   - A police/arrest/warrant context skips the kidnapping answer. A kidnapping where the thana refuses the case still gets it.
   - A time question in an arrest conversation gets the 24-hour rule (Constitution art.33(2), CrPC s.61; s.167 for longer).
   - Test `tests/police_arrest_followup.test.ts` fails on the old code. Conversation eval mention 12/13 → 13/13, no new failures.
5. **Checks:** npm test 811 passed (4 skipped); tsc and lint clean. Eval top-3 0.927, top-5 0.974, cited 0.709, holdout unchanged.
6. **Preview `6710649`:** smoke passed. conv-rights-02 gave the 24-hour answer. conv-dig-03 follow-ups now state 5 years and 2 lakh.
   - Turn 1 was model-written: it garbled s.25 as "2 to 5 years and 10 to 20 lakh" and called 109 a cyber police line. See the finding below.
7. **`6710649` to production** (`dpl_BwddcZ21HSpkRUB65MNMc1BS1PxZ`): smoke 16/16.
   - conv-rights-02: 24-hour answer; "আর?" added the CrPC s.46A duties.
   - conv-dig-03: 5 years and 2 lakh, no 7 years, no gambling.
   - dig-02 and emg-01 re-asked: correct. Both came from the verified template (the model draft was not used); fam-01 right after was model-written.

**Lighthouse, production before → after** (mobile, simulated, one run each):

| Page | Perf | A11y | BP | SEO | LCP | TBT |
|---|---|---|---|---|---|---|
| `/` | 55 → 61 | 90 → 100 | 100 → 100 | 100 → 100 | 6.4 → 3.9 s | 370 → 840 ms |
| `/ask` | 75 → 91 | 94 → 100 | 96 → 100 | 100 → 100 | 4.4 → 3.2 s | 70 → 150 ms |
| `/sources` | 70 → 80 | 89 → 100 | 100 → 100 | 100 → 100 | 5.9 → 4.3 s | 50 → 280 ms |

TBT is higher in these single runs; not investigated yet.

**More findings for later (not changed):**
- The `cyber-prot-25` corpus title says "(2–5 Years)". The model turned that into "2 to 5 years and 10 to 20 lakh". A title fix is a corpus change; it must ship with the app (one corpus version).
- The model called 109 a cyber police number.
- Banglish "koto ghontar moddhe court e nite hobe?" is read as a new question, not a follow-up (it names the court).
- Short acknowledgements ("accha") still get the generic menu.
- The production runtime logs could not be read: the log stream returned nothing in 15 s.

### 21. Citizen test round: login, translate, tester model, landing preview (2026-12-07)

The owner reported three app problems and asked for a better landing page. Everything here is committed on `mylaws-final` and **not pushed or deployed**. The owner asked to test locally and on their own 8 GB phone first.

**App (Flutter):**
- **Signed out after a few hours** (`b7ae4fa`). The start-up screen picked a screen after a fixed 600 ms, without waiting for the saved session to be read from secure storage. A cold start can take longer, so the sign-in screen opened although the session was saved. It now waits for the restore, capped at 8 s. A token refresh now signs out only on a revoked or expired refresh token or a disabled account, not on any server error. Test: `test/session_persistence_test.dart`, where 2 of the 4 tests fail on the old code. This still needs confirming on the phone.
- **Translate button gave half-Bangla, half-English** (`c4866ab`). The app only swapped phrases from its small dictionary. It now calls `/api/translate`, like the website, which rewrites the answer from the same provisions.
  - Offline, only texts the dictionary knows in full are switched; the rest stay as written, and a message (ARB) says the internet is needed.
  - Switching the whole app's language no longer sends one request per answer.
  - The dictionary lookup now matches entries written with Bangla digits.
  - Test: `test/answer_translate_test.dart`.
  - Limit: the server rewrites the explanation, understanding and next steps. Rights, checklist and draft titles switch only when the dictionary knows them, which is the same as on the website.
- **Tester-only model switch** (`6ae83da`). `--dart-define=MYLAWS_TESTER_MODEL=true` offers Gemma 4 E2B for download with a "tester preview" notice. Public builds are unchanged: no model is offered. Test: `test/tester_model_flag_test.dart`, run with and without the flag.
- Checks: `flutter analyze` is clean; `flutter test` gives 324 passed and 4 skipped.
- Tester APK: `flutter build apk --flavor prod --release` with the Firebase web key and the tester flag gives `build/app/outputs/flutter-apk/app-prod-release.apk` (97.6 MB). It is local only, not released, and has not yet been run on a phone.

**Website:**
- New `src/components/PhoneShowcase.tsx`, placed after the hero. It replaces the old "web vs Android" section.
  - An interactive 3D phone in pure CSS, with no 3D library. It follows the pointer, can be turned by dragging, and has a pose per step.
  - It plays five steps in Bangla and English: ask, cited answer, checklist, GD draft, offline.
  - Autoplay pauses on hover or focus, when off screen, or when the tab is hidden. With reduced motion nothing moves on its own.
  - The example matches the corpus: Penal Code s.379, up to 3 years, a fine or both.
- Checks: lint and tsc are clean; `npm test` gives 811 passed and 4 skipped; the `TZ=UTC` build passes; the local production build shows no console errors.
- Lighthouse on `/` (local production build, one run): Perf 63, A11y 100, BP 100, SEO 100, LCP 5.4 s, TBT 390 ms. That is within the range of the earlier local runs (64–69, 4.9–5.8 s, 340–390 ms).


### 22. Offline model round: on-phone AI answers, edit and resend, device fixes (2026-12-07)

Asked for: offline answers came at once, did not follow the conversation, and never used the downloaded Gemma 4 E2B model. Also asked: polish the chat (edit and resend a question), the working animation, and dark/light mode, with light as the default. All tested on the user's phone (Xiaomi 24116RACCG, Android 16, 7.8 GB RAM) over USB, with Wi-Fi and mobile data turned off. Profile builds were used.

**App (tester builds only; public builds offer no model):**
- **The model now answers** (`6765e57`).
  - The downloaded model loads on the first offline question, with a 40 s load limit.
  - It writes the answer from the rule-based guide's sections. The answer must pass `OfflineGroundingValidator` and `OfflineMeaningValidator`, which are unchanged.
  - Writing is limited to 60 s (`EdgeAiRuntime.generationLimit`, `OfflineLegalInferenceEngine.modelBudget`). On a timeout, a failed check or a load failure, the answer comes from the offline pack as before.
  - Bank answers are still adapted by the model as in section 18.
  - Test: `test/offline_model_live_path_test.dart` (7 tests).
- **Follow-ups use the conversation.** When a short follow-up finds nothing on its own, the engine asks again with the previous question added. Test: same file ("my father will give me land" → "my uncle wants to take it" gets the land sections).
- **Greetings** ("hi", "ki obostha", "how are you", …) get a short reply asking what happened, with no sources. They do not load the model (`03da265`).
- **Working card:** three offline stages are shown: starting the AI, searching the law pack, and writing. After 4 s a seconds counter appears. The online card is unchanged, because `test/legal_reasoning_indicator_test.dart` pins it.
- **Labels:** model-written answers say "On-phone AI" / "ফোনের এআই". The notice says the AI on the phone wrote it from the offline law pack and that every number was checked.
- **Edit and resend:**
  - Tap a question for Copy and Edit; long-press opens Edit.
  - Send replaces the answers after that question and asks again with the history before it.
  - A reply that arrives after Stop or an edit is dropped.
  - Tests: `test/edit_and_resend_test.dart` (4 tests).
- **UI** (`464c069`, `bb002e6`, `6640e35`):
  - The start screen has an intro line and four example cards that fill the box without sending.
  - The Send button turns on for filled-in text.
  - Back arrows are on the side screens.
  - Paragraph gaps in answers are tighter.
  - Keyword highlights no longer match inside longer words.
  - The dark-mode language pill colours were fixed.
  - The edit box now scrolls above the keyboard.
  - The scroll-down button hides after an edit makes the thread shorter.
  - Light is the default theme (unchanged setting).
- **Bug found on the phone and fixed** (`03da265`): the answer card added telecom or blackmail citations to answers that cited nothing, because "sim" matched inside "simple" and an empty source list counted as "incongruent". Now "sim" must be a whole word and empty lists are left empty. `test/telecom_sources_alignment_test.dart` still passes.

**Measured on the phone (profile build, offline, one run each):**

| Question | Path | Result | Time |
|---|---|---|---|
| English land question | guide + model | model_passed | 31.9 s, 31.3 s |
| Bangla wages question | bank + model adapt | passed | 45.9 s |
| "but my uncle wants to take it" (follow-up) | guide + model | model_passed, used the earlier land context | 24.8 s |
| Edited "my uncle is forcing me to sign over my land" | guide + model | model_passed | 28.3 s |
| "ki obostha tre" | greeting | instant, no sources, no model load | — |

**Checks:**
- `flutter analyze` is clean; `flutter test` gives 337 passed and 4 skipped.
- Not seen on the phone: the last fix in `6640e35` (the inner border of the edit box and the scroll-down button after an edit). The phone locked before the re-check.
- Not done: a timing run on a second phone; a check of light mode on the phone (checked in tests and on the earlier build only).
- Nothing pushed or released. The tester APK is local only.

### 23. Citizen round 2: answer language, shorter answers, offline Translate, calmer answer card (2026-12-07)

Asked for:
- the on-phone AI's answers are too long;
- Bangla and Banglish questions were answered in English;
- the online answer card looks cluttered;
- the Translate button should work offline.

**Changes:**
- **Answer language follows the question** (`f26a446`).
  - The offline engine uses the website's rule (`src/lib/retrieval.ts` `detectLanguage`): Bangla script or Banglish gets a Bangla answer, English gets English, whatever the app's language.
  - Before, it used the app's language, so a Bangla question in an English app got English.
  - `OfflineLegalInferenceEngine.answerIsBangla`; an explicit `answerLanguage` (Translate) wins.
- **Shorter answers** (`f26a446`).
  - Verified bank answers no longer append the full section texts ("What the law says"); those are under Sources.
  - Guide answers show one sentence per section, at most three.
  - The on-phone AI is asked for 3 to 5 sentences (80 words for the guide, 90 for bank answers). The validators are unchanged.
- **Translate offline** (`f26a446`).
  - When `/api/translate` cannot be reached, an answer that was made offline is rebuilt from the offline pack in the other language (`OfflineLegalInferenceEngine.translateOffline`), together with its steps and issue title.
  - The model is not used, so it is immediate, and there is no machine translation.
  - Online answers still say the internet is needed, because the pack may rest on different sections.
  - "No reliable offline answer" is never shown as a translation.
- **Answer card** (`7c77cc4`).
  - The understanding note is a soft panel with an accent bar.
  - A headline that is only a law name and section is hidden. This was seen on "আমি কি মালিক কে মারবো", headed "ভূমি সংস্কার আইন, 2023 (Section 5)"; the sections are under Sources.
  - Rights are headed "আপনার অধিকার ও উপায়" and use plain bullets.
  - Sources and steps are two quiet 48 px tiles: "আইনি উৎস ও ধারা (nটি)" and "এখন কী করবেন, ধাপে ধাপে".
  - The draft offer asks "আবেদনের খসড়া লাগবে?" with one filled button, "খসড়া তৈরি করুন".
- **Tests.**
  - New: `test/offline_language_and_translate_test.dart` (9 tests).
  - `answer_card_test` and `source_and_contextual_draft_test` look for the new labels, and the source chip is scrolled into view before the tap. No assertion was removed.
  - `flutter analyze` is clean; `flutter test` gives 346 passed and 4 skipped.

**Not verified:**
- None of this round has been checked on the phone. The tester APK is installed on it, but the phone was in use, so no test run was made.
- The online answer's wrong headline law ("ভূমি সংস্কার আইন" for a question about hitting an employer) comes from the server answer. The card now hides it, but the server's choice of sections for that question is not fixed. It is a candidate for the website's meaning checks.
- Nothing pushed or released.

### 24. Round 3: "the database has the law but the answer said it doesn't" (2026-12-07)

**Asked for:**
- Check the user's screenshot: a Banglish question ("malik … tk dey nai") got "no matching law", but the Labour Act is in the corpus.
- Make sure online answers come from the online model (API).
- A plainer answer layout.
- Check everything on the phone.

**Finding:** the user was right.
- The online answer did come from the online model (`online_meta`).
- But the website's retrieval sent it the wrong sections: for a Banglish question about unpaid wages without the word "beton", BM25 matched "malik" and "tk" to rent, dowry and e-commerce sections.
- The model then said, correctly for what it was given, that none applied. A vitest probe confirmed the retrieval.

**Changes:**
- **Web retrieval** (`6741487`).
  - New lexicon rule in `src/lib/queryLexicon.ts`: employer word, plus money or months, plus a "not paid" phrase, unless the question is about rent. It adds the Labour Act wage terms.
  - Top results are now labour-123, labour-133 and labour-132; rent questions are unchanged.
  - `tests/banglish_unpaid_wages.test.ts` (5 tests).
  - The full suite passes; `npm run eval` gives top-3 140/151, unchanged.
- **Offline** (`657c947`): the same rule in `OfflineLegalInferenceEngine.isBanglishUnpaidWages`, so the offline pack picks the Labour Act. 1 new test.
- **Answer card** (`db5e0f6`).
  - The top of the answer is a small topic line with a bronze bar and the "we understood" sentence in italics. There is no boxed panel and no law-name headline.
  - Rights show plain-language items only. Lines that only name a section are left out, because they are under Sources.
  - "Where to go" and "time limit" are two small fact chips, shown only when the answer cites sections.
  - `test/answer_card_layout_test.dart` (3 tests).
  - `flutter test`: 350 passed, 4 skipped.

**Verified on the phone (Xiaomi, tester profile build, offline):**
- "amar malik 3 mash beton dey na": Bangla answer by the on-phone AI (bank adapt passed, 29.8 s), new layout.
- "amar malik 7 mash er tk dey nai": Labour Act guide in Bangla. The model's text was rejected, so the pack was shown, with 3 short law notes.
- Offline Translate to English: immediate.
- "amar malik 2 mash beton dey nai" with mobile data on: Android had not validated the SIM's data connection (no internet, ping fails). The online call timed out after 35 s and the app fell back to the on-phone AI (bank adapt passed, 26 s).

**Not verified:**
- An online answer on the phone. There was no working internet: the user's wifi was out of range and the SIM data was not validated.
- The web retrieval fix only changes online answers after the website is deployed, which needs the user's go-ahead.
- Phone restored to its earlier state: wifi off, data off, stay-awake off.
- Nothing pushed or released.

### 25. Retrieval fix to production; shared rate limiter tested on preview (2026-12-07)

The owner approved deploying the retrieval fix only. The 3D landing page (`d4ccb54`) stays on `mylaws-final` until the owner has reviewed it.

**How:**
- Branch `deploy/retrieval-fix` = `origin/main` (`3b7425a`) + the cherry-picked fix (`6c6aae3`, same change as `6741487`).
- **Checks on that exact tree:**
  - tsc and lint clean;
  - `npx vitest run` 816 passed, 4 skipped;
  - eval top-3 140/151 (0.927, unchanged);
  - the `TZ=UTC` build compiles.
- **Preview** `mylaws-ma3wgjrvb`: smoke 15/15.
- **Production:** `main` fast-forwarded to `6c6aae3`. The deployment is `mylaws-kfl04czp2`; `--production` smoke all passed.
- **Rollback point:** the previous production deployment, `mylaws-neflhyq2h` (`6710649`/`3b7425a`).

**Live check, sections cited by `/api/translate`** (same retrieval as `/api/answer`):

| Question | Production before | Production after |
|---|---|---|
| "amar malik 7 mash er tk dey nai" | ecommerce-delivery-tracking-2021, dowry-2018-2, ecommerce-product-disclosure-2021 | labour-133, labour-123, labour-148 |
| "amar malik 2 mash beton dey nai" | labour-123, labour-124a, labour-132 | unchanged |
| "bariwala advance er tk ferot dey nai" (control) | rent-control-13, premises-rent-15, premises-rent-27 | unchanged |

**Shared rate limiter (Upstash):**
- The owner added `UPSTASH_REDIS_REST_URL`/`_TOKEN` on Vercel, but for **Preview only**; `vercel env ls` shows no Production entry.
- On the preview, 14 parallel `/api/translate` requests gave 10 × 200 and 4 × 429, twice. On production (no store), the same burst gave 14 × 200, because the per-instance limiter does not hold across instances.
- So the shared limiter works, but production does not use it yet. It needs the variables added for Production and then a redeploy.

**Not verified:**
- A signed-in `/api/answer` (online model) call on production. It needs a user token; the retrieval it uses is the one checked above.
- The app on the phone online: the phone has no working internet (section 24).

**Update: shared limiter live on production (same day).**
- The owner saved the Upstash URL and token in the local `.env` (git-ignored). A REST `ping` returned PONG.
- Both were added to Vercel Production with `vercel env add … production --sensitive`, values through stdin, not printed.
- `vercel redeploy` of `mylaws-kfl04czp2` gave production deployment `mylaws-3ebnz57by` (same code, `6c6aae3`).
- **Checks:**
  - 14 parallel `/api/translate` requests gave 10 × 200 and 4 × 429, twice. Before this, the same burst gave 14 × 200.
  - Right after the bursts the store held 2 keys, so production counts there.
  - `--production` smoke: all passed.
  - The Banglish wage question still cites labour-133, labour-123 and labour-148.

### 26. Online answer on the phone; website design, motion and PWA round (2026-12-07, evening)

**Online answer on the phone** (release tester APK, wifi validated):
- "amar malik 7 mash er tk dey nai" was answered by the online model: label "যাচাইকৃত", quota 17 → 16.
- The answer was in Bangla, citing the Labour Act section 132, with the topic line, "কোথায় যাবেন: DIFE Helpline 16104 / Labour Court", the rights list and the tiles.
- Saved conversations show the before (the old answer "…নির্দিষ্ট ধারা নেই") and the after.
- **One leftover** fixed in `83695bb`:
  - The rights list kept "… (Section 133) অনুযায়ী প্রযোজ্য আইনি প্রতিকার …".
  - Cause: the server writes য় as U+09DF, but the card's filter used য + nukta (U+09AF U+09BC).
  - Fix: both sides are compared in the one-code-point form, with a test that uses the server's spelling.
  - Checked on the phone after reinstalling: the line is gone.

**Website** (local only, not pushed or deployed; the owner reviews first):
- **Phone preview** (`1066600`): drawn like the app's current answer card.
  - App bar with the language and account chips; the user bubble is light, as in the app.
  - Answer: header with the verified badge, topic line, understood sentence, marked key words, "কোথায় যাবেন", rights, and the two tiles.
  - Checklist: the steps tile ticks with a live 0/3 → 3/3 count, then the "আবেদনের খসড়া লাগবে?" offer.
- **Buttons:** `.bracket-btn` (8 uses) is a bronze-outlined rounded button instead of corner brackets. Labels lost the em dashes and the all-caps English.
- **Bangla typography:** 17 Bangla labels had letter-spacing from `tracking-*` utilities, which splits vowel signs from letters. In Bangla mode those utilities fall back to normal.
- **Hero start card:** the title wraps instead of being cut with "…"; the third line hides on phones.
- **Motion:** landing titles and cards rise into view.
  - CSS scroll-driven animations, with no JavaScript.
  - Off for reduced motion and in browsers without `animation-timeline`.
- **Source chips** (`4d3e66b`): saved chats and the demo answer showed internal ids ("penal-379").
  - A chip now fetches its section from `/api/sources` when needed.
  - In Bangla it reads "দণ্ডবিধি · ধারা 379".
- **PWA** (`32deffd`):
  - `public/sw.js` handles page loads only: network first, and `/offline.html` when the network fails. It caches nothing else (no API, answer or script).
  - It is registered in production builds after load and removed in development; `/sw.js` is served `no-cache`.
  - Manifest: `id`, `scope`, `lang`, separate `any`/`maskable` icons (the emblem inside the safe zone, `public/icons/`), shortcuts to `/ask`, `/drafts` and `/lawyers`, and narrow and wide screenshots.

**Checks:**
- tsc and lint clean.
- `npx vitest run` 816 passed, 4 skipped.
- The `TZ=UTC` production build compiles.
- **Local production server:**
  - The worker was activated and controlling the page.
  - Only `/offline.html` and its icon were cached.
  - With the server stopped, `/drafts` and `/lawyers` showed the offline page with its logo.
- Flutter: `flutter test` 351 passed, 4 skipped.

**Not checked:**
- Lighthouse, which was not allowed to run in this session.
- The install prompt on a real phone.
- iOS Safari.

### 27. Website round deployed to production (2026-12-07, night, owner approved)

**What went live:** the 3D phone landing page (`d4ccb54`) and the round in section 26 (phone preview, buttons, Bangla typography, scroll reveal, source chips, PWA).

**How:**
- `origin/main` (`6c6aae3`) merged into `mylaws-final`; the merge added no content.
- `mylaws-final` pushed (`3a3ea01`).
- **Preview** `mylaws-41c9cuz1r`:
  - smoke 15/15;
  - `/sw.js`, `/offline.html`, the maskable icons and the manifest served, with `/sw.js` no-cache;
  - the worker active, and no console errors apart from Vercel's preview toolbar.
- **Production:** `main` fast-forwarded to `3a3ea01`; the deployment is `mylaws-b8in37a8i`.
- **Rollback point:** `mylaws-3ebnz57by` (`6c6aae3`).

**Live checks:**
- `--production` smoke: all passed.
- The worker is activated and controlling the page; the cache holds `mylaws-shell-v1` only; no console errors.
- The Banglish wage question still cites labour-133, labour-123 and labour-148; rent questions are unchanged.
- The shared limiter still gives 10 × 200 and 4 × 429.

**Not checked:**
- Lighthouse.
- The install prompt on a real phone; iOS Safari.

**App:** changes are committed and pushed on `mylaws-final`, but no APK was released.

### 28. Simpler answer card; database audit and expansion roadmap (2026-12-08)

**Owner request:** remove the legal-aid callout, the title/understood line and the "আপনার অধিকার ও উপায়" list from the app's answer; audit the database from birth to death; plan the expansion and drafts.

**App (`flutter-app/lib/features/answer/`):**
- Removed `GeneralGuidanceNote` (16699 box), the topic line, the italic understood sentence, the headline, the rights list and the forum/time-limit chips (they came from the same rights data).
- General-guidance answers now show a quiet "সাধারণ নির্দেশনা / General guidance" badge and footer instead of "যাচাইকৃত / Verified".
- Tests updated (`answer_card_layout_test.dart`, `answer_card_test.dart`, `answer_notices_test.dart`). `flutter analyze`: no issues. `flutter test`: 348 passed.
- **Phone run** (Xiaomi 24116RACCG, prod release build, online): "My SSC certificate has my fathers name wrong" shows only the explanation, the checklist and the general-guidance badge. Screenshot: `docs/ux/2026-12-08-answer-card-simplified.png`. No APK released.

**Website:** `src/app/api/answer/route.ts` clears template rights and heading when the model cites no section. `tsc` clean, vitest 816 passed. **Not deployed.**

**Audit:** `docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md` (life-stage coverage matrix, new entity types, sizing, waves 0–8, draft plan, lawyer/student goals). Root cause of the unrelated rights is in its wave 0.

### 29. Answer translation; draft that fits the question; offline certificate misfire (2026-12-08)

**Owner request:** the answer's Bangla↔English button "is not working properly"; the offered draft must fit the context. No commit or push until told.

**Translation, root causes:** the button asked the server for a *new* answer in the other language (a different answer, and for uncovered questions a template); the checklist was never translated; it spent a daily question; on failure the label flipped although nothing was translated.

**Translation, fix:**
- `src/lib/answerTranslate.ts`: translates the shown texts (meaning, what to do next, understanding, draft title and description, checklist), then checks:
  - the same keys and list lengths;
  - the target language;
  - the same numbers.
  It retries once with a correction.
- `/api/translate` uses it when the body has `texts`. It needs sign-in, does not use the daily quota, and is limited to 20 per minute per user. The old mode stays for older apps.
- The app (`answer_regenerator.dart`, `answer_card.dart`) sends those texts and translates the checklist. On failure the language stays and a snackbar explains. The website `/ask` does the same.
- Tests:
  - `tests/answer_faithful_translate.test.ts` (11);
  - `flutter-app/test/answer_translate_test.dart`.

**Drafts:**
- `features/answer/draft_context.dart` scores the citizen's question (×3), then the issue (×2), then the answer (×1).
  - English cues match whole words.
  - There is no default GD.
  - The server's suggestion only breaks ties.
- Three new types: `board_certificate_correction`, `birth_registration_correction` and `nid_correction`. Each has its own fields; only the birth one cites a section (s.15, in the corpus).
- The draft button sits on the filing step.
- Tests: `test/draft_context_test.dart`.

**Offline misfire found on the phone:** "My SSC certificate has my fathers name wrong" got the land-mutation answer.
- Cause: in `assets/offline_bank/concepts.json`, bare "name"/"records" counted as the mutation concept, and bare "wrong" as a wrong online product. Both lists are now phrases.
- Fallback: the rule-based guide then cited the Real Estate Act. `src/lib/meaningRules.json` gained an `education_certificate` topic with no allowed sources, so the guide now says plainly that it has no offline answer.
- Test: `test/offline_certificate_question_test.dart`.

**Checks:**
- `flutter analyze`: clean.
- `flutter test`: 369 passed, then +3.
- Website: `tsc` clean; vitest 827 passed.

**Phone:**
- The draft offered for the certificate question is "Education Board certificate correction". Its title now uses the type's name, not `BOARD_CERTIFICATE_CORRECTION`.
- Release builds need `--dart-define=FIREBASE_WEB_API_KEY` from `.env`. Without it the app is offline-only and shows "session expired".
- Rebuilt with the key; the phone is now at the sign-in screen, waiting for the owner.
- **Not verified live:**
  - Online translation, because production does not have the `texts` mode until the website is deployed (needs the owner's go-ahead).
  - Wave 1 data (offline answers for birth, death, NID and certificate corrections).

Nothing committed.

**Deployed (owner approved, 2026-12-08 evening), without a commit or push:**
- Deployed from the working tree with the Vercel CLI, because the owner asked for no push yet. `.vercelignore` gained `.claude/`.
- Preview `mylaws-p2a4ra776` (`dpl_63dKjw…`):
  - smoke 15/15;
  - `/api/translate` with `texts` and no sign-in returns 401.
- Live model check (local, `RUN_LIVE_LLM_TESTS=true`, script deleted afterwards): `translateAnswerTexts` en→bn→en kept the 3 steps and "30 days", and the meaning matched. It took about 4.5 s each way.
- Production `mylaws-kq5ijk2w6` (`dpl_H7z1MLRG1EkHBWNpAv9ZUYKrbXSF`) on `mylaws-bd.vercel.app`:
  - `--production` smoke all passed;
  - `/ask` loads with no console errors;
  - translate without sign-in returns 401.
- **Rollback point:** `dpl_GvSMXzCRovVynEJfhunm7GKuhz2C` (`mylaws-b8in37a8i`, `3a3ea01`).
  - The CLI's `promote` failed ("User not found"), and the API refuses to promote a preview. Roll back by promoting that production deployment through the API.
- **Caution:** production now runs code that is not in git. The next push to `main` will replace it, so commit these changes before any other push.
- **Not checked:** a signed-in translate tap on the phone; it needs the owner to sign in.

## HANDOFF — where to continue (written 2026-12-06)

A new session should read this section, then `docs/FINAL_AUDIT.md`, and continue in order. Branch `mylaws-final`; every step is committed and pushed. Since Phase F, `main` equals `mylaws-final` and production runs it (section 20). Production deploys from `main` automatically, so push to `main` only what passed on the preview. The standing rules from the mission prompt still apply: never weaken grounding.ts, the meta.ts validators, OfflineGroundingValidator or any test; never print secrets; work in small steps, committing and updating this file after each; back up before changing live data; keep web and app on one corpus version.

**Done:**
- Phase A: the audit, plus every Critical and High finding that needed no decision from you.
- Phase B, all steps:
  - eval length metrics and the live 20-answer harness (`tests/eval/live_sample.test.ts`, opt-in with `RUN_LIVE_LLM_TESTS=true LIVE_SAMPLE_LABEL=<label>`)
  - family, violence and harassment routing
  - one caring question
  - drafts without assumed facts
  - shorter templates
  - model prompt (meta.ts), with the live after-sample
  - fixed follow-up texts (followup.ts)
  - medium audit findings M3, M4, M7, M8
  - conversation eval (42 chats) and the fixes it found
  - Phase B summary

**Current numbers, rule-based eval:**

| Metric | Before Phase B | Now |
|---|---|---|
| top3 | 0.901 | 0.914 |
| top5 | 0.947 | 0.960 |
| cited | 0.57 | 0.669 |
| generic fallback | 0.26 | 0.26 |
| out-of-scope | 0.875 | 0.875 |
| vague → question | 0.833 | 1.0 |
| clarifying on answerable | 0.205 | 0.099 |
| emergency 999 | 1 | 1 |
| language | 0.994 | 1.0 |
| follow-up detected | 0.8 | 1.0 |
| topic change fresh | 0.5 | 1.0 |
| visible answer (words) | 159 | 135 |
| clarifying reply (words) | 176 | 94 |

**Live (20 answers), before → after the prompt step:** 20/20 accepted both times, 0 rejections, main answer 156 → 89 words, total 224 → 142, within 80–150 12 → 15, expected source 17 → 17, language 20 → 20.

**Left in Phase B (do next, in this order):**
1. ~~The meta.ts prompt~~ — done, see section 12.
2. ~~`src/lib/followup.ts` fixed texts~~ — done, see section 12.
3. ~~Medium audit findings M3, M4, M7, M8~~ — done, see section 12.
4. ~~Conversation eval~~ — done, see section 12.
5. ~~Phase B summary~~ — done, see "Phase B summary" above. **Phase B is complete; continue with Phase C.**

**Phase C:**
- ~~D1: backup, drop the old corpus copy, user_queries indexes, verify section 7~~ — done, see section 13.
- ~~Quota fail-safe (10/hour per IP, logged)~~ — done, see section 14.
- ~~Audit fixes M1, M2, M5, M6, L1–L3~~ — done, see section 14.
- Upstash stays open (no env vars); the fail-safe and minute limits are per instance until it is configured.
- ~~D1 Worker proxy behind a flag, measured, REST fallback~~ — done, see section 15. Switching production to it is yours.
- ~~Structured logs and the protected /api/status~~ — done, see sections 14–15. Not verified: reading them in Vercel (the token has no runtime-log access).
- ~~Measure iad1 vs sin1~~ — done, see section 15: sin1 recommended; the switch is yours. **Phase C is complete; continue with Phase D.**

**Phase D:**
- ~~Runtime (flutter_edge_ai + LiteRT-LM), LocalLlmRuntime wired into GroundedOfflineComposer, deterministic fallback~~ — done, see section 16.
- ~~Benchmark~~ — done, see section 16: **no model passed, none is offered.** Gemini Nano not testable here. Next steps to offer one are listed there.
- ~~Downloads: HF commit-pinned, SHA-256 on the phone, RAM/storage gate, Wi-Fi default, resumable, delete~~ — done, see section 16.
- ~~H12, honest labels, emulator run (emulator ≠ phone), M12~~ — done, see section 16. Not done: a run on a real arm64 phone (none available).
- ~~D2: meaning checks (web and app)~~ — done, see section 17.
- ~~D2/D3: offline bank (535 questions, 169/204 answers, 112 hand-checks, CSV pending human review), matcher holdouts, 10 guided flows, model adapts bank answers only, layered benchmark and shown-answer hand-check~~ — done, see section 18: **the model is not offered** (meaning errors in the shown sample). Corpus is now pass 5. **Phase D is complete; continue with Phase E.**

**Phase E:**
- ~~Sizes, languages, contrast, labels, 48 px targets, keyboard, Bangla fonts; before/after screenshots; /ask ≤ 220 kB; Lighthouse for /, /ask, /sources; M9 CSP report-only~~ — done, see section 19 and `docs/ux/phase-e/README.md`. Dark mode is not applicable (the website is light-only). **Phase E is complete; continue with Phase F.**

**Phase F:**
- ~~APK 1.2.0 (debug preview), `docs/PLAY_STORE_RELEASE.md`, GitHub Release `release-1.2.0`, manifest and fixture, M13, M14, all checks, preview smoke and live check, production deploy, production smoke and live check~~ — done, see section 20.
  - Production runs `6710649` (`dpl_BwddcZ21HSpkRUB65MNMc1BS1PxZ`). It was rolled back once on a live-check failure and redeployed after the fix was verified on the preview.
  - Before enforcing the CSP: read the `csp_report_only` log events (the runtime-log stream returned nothing to the API token).
  - **Phase F is complete.**
- Next candidates: the findings at the end of section 20, the earlier and/or wording findings (land-crime-7, CP s.25), the online inheritance answer, focus traps in modals, a screen-reader run, and the TBT rise.

**Still yours:**
- Take down `mylawsbd.vercel.app` and remove it from Firebase authorized domains.
- Rotate `MODEL_API_KEY`.
- Raise the Firebase password minimum to 8+.
- Set API key restrictions in Google Cloud.
- Decide on the `ttc-network-study` bucket.
- Decide on the git-history backups (decision 6).
- Create the release keystore.
- Rotate the GitHub token and the test account password.
- Optional, for a later model run: accept the Gemma 3n licence on Hugging Face, and lend an arm64 Android 11+ phone for `docs/REAL_PHONE_TEST.md`.

**Tooling notes:**
- Bash heredocs here strip backslashes and break on quotes. Write scripts with the Write tool, or use the Edit tool.
- Bangla text mixes composed and decomposed য়/ড়. Build regexes from NFC strings and normalize the text, or match whole lines in a script.
- Working copies are CRLF.
- `npm test` must not leave a `dump.json` behind.
- Helper scripts (env, Cloudflare, Vercel) lived in the session scratchpad and may be gone. Recreate them reading `.env` without printing values.
