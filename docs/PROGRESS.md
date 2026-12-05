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

## Open items / could not verify
- (filled in as phases progress)

## Decisions waiting for approval
- (filled in as phases progress)
