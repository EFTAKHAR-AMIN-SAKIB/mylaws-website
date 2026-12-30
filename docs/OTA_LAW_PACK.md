# Over-the-air law packs

MyLaws can update its offline legal data on an installed phone with one tap, without a new APK. A **law pack** is data only: the corpus (acts, provisions, procedures), the offline answer bank, concepts, guided flows, meaning rules, draft templates and life events. It also carries the everyday guides and the Bangla spelling words (since app 1.2.6). It never contains code.

**The bundled pack is always the default and the guaranteed fallback.** The app uses the bundled assets exactly as before whenever a downloaded pack is missing, wrong, incompatible, revoked, older than the bundled data, or fails to load.

---

## 1. How it works

```
publisher (your PC)                     Cloudflare                          phone
-------------------                     ----------                          -----
scripts/publish_law_pack.mjs  --API-->  R2 bucket mylaws-law-packs  <--  Worker mylaws-law-pack  <--GET--  app
  validate, build tar.gz,               (private, no r2.dev URL)          (read-only, GET/HEAD,
  sign manifest (Ed25519)                                                  Range, cache headers)
```

**R2 layout.** Versions are never overwritten or deleted.

| Key | Cache | What |
|---|---|---|
| `v1/latest/manifest.json` | 5 min | Signed pointer to the current pack. A rollback re-points it. |
| `v1/packs/<packVersion>/manifest.json` | 1 year, immutable | That version's signed manifest |
| `v1/packs/<packVersion>/law-pack.tar.gz` | 1 year, immutable | The archive |

`packVersion` is `YYYY.MM.DD.HHMM` in UTC, optionally with `-tag`.

**The manifest** is `{format, keyId, payload, signature}`:
- `payload` is the base64 of the exact JSON bytes that were signed.
- `signature` is the Ed25519 signature over those bytes.
- The payload holds:
  - `schemaVersion`, `packVersion`, `publishedAt`, `minAppVersion`
  - `corpusVersion`, `contentHash`, `corpusPublishedAt`
  - `archivePath`, `sizeBytes`, the archive's `sha256`, `unpackedBytes`, `counts`
  - `files[]` (path, size, sha256 of each file)
  - `releaseNotes {bn, en}` (280 characters at most)
  - `revokedPackVersions`

**What the app checks, in order.** Any failure leaves the data in use unchanged.

1. The signature against the public keys compiled into the app (`flutter-app/lib/core/config/law_pack_public_key.dart`).
2. `schemaVersion` must be 1, and `minAppVersion` must be no newer than the app.
3. The pack must be newer than the data in use, and not revoked or previously failed.
4. Download. Before the download starts, the user sees the size: a pack today is about 1.6 MB, 9.8 MB unpacked. The download is resumable (HTTP Range), shows progress and can be cancelled.
5. The archive's sha256, then each file's size and sha256 against the manifest. Unexpected or unsafe paths are refused.
6. Extraction into `staging/`, then a parse test:
   - `version.json` must match the manifest and the counts.
   - Every provision and procedure must parse with the app's own models.
   - The offline bank must load and match the corpus version.
   - The meaning rules must compile.
   - The everyday guides (`offline_bank/guides.json`) and the spelling words (`offline_bank/spelling.json`), both optional, must parse, every pattern must compile and every section a guide names must be in the pack. A file of a schema the app does not read is left alone, and the app uses its bundled copy.
   - The draft templates (`drafts/templates.json`, optional) must parse and every template must render. A templates file of a schema the app does not read is left alone; see [DRAFT_TEMPLATES.md](DRAFT_TEMPLATES.md).
7. An atomic switch: the staging folder is renamed into `packs/<v>/`, and `state.json` is written through a temp file plus rename. The old pack stays as the one-step rollback.
8. An in-place reload of the catalog, corpus version, offline bank, meaning rules and draft templates, with no restart. If the reload does not end up on the new pack, the app restores the old pack, marks the new one bad, and reports a friendly error.

**Which data wins.** These rules are in `LawPackPolicy.packWinsOverBundled`:
- If the pack's `corpusPublishedAt` is newer than the bundled `version.json`, the pack wins.
- If it is older, the bundled data wins. This is how an APK update that bundles newer data takes over automatically.
- If they are equal, the pack wins only when its `contentHash` is the same and it was installed with this app version.

**Where the files live.** On the phone they are in `<app documents>/mylaws_law_pack/`, which holds `state.json`, `packs/<v>/`, `staging/` and `downloads/<sha>.part`. The on-device model folder (`mylaws_models`) is never read or touched.

**When the app checks.**
- On launch and on resume, at most every 12 h.
- On a manual tap in the Downloads & Offline Center.
- Once a day in the background (Android, workmanager, network required). When a new version arrives, the app shows one local notification: "MyLaws: নতুন আইনি তথ্য আপডেট এসেছে". Tapping it opens the update sheet.
- The app asks for notification permission in context, after a successful update or in the Downloads & Offline Center. It never asks at first launch.

**The home banner** says "নতুন আইনি তথ্য এসেছে", with the buttons "এখনই আপডেট করুন" and "পরে". "পরে" hides the banner for 3 days, or until a newer pack arrives.

---

## 2. One-time setup (done on 2026-12-15, with owner approval)

**Created on 2026-12-15:**
- the R2 bucket `mylaws-law-packs`, private, with its r2.dev URL off
- the Worker `mylaws-law-pack`, with the binding `PACKS`, at `https://mylaws-law-pack.fork-x-master.workers.dev`, which is the app's default

Checked from outside: allowed keys return 404 while the bucket is empty, other keys return 404, PUT and DELETE return 405, and OPTIONS returns 204. First pack published: `2026.12.15.0407` (today's bundled data, so phones do not offer it). The steps below are kept for a rebuild or another account.

1. **Signing key.** This is already done: key id `e034892c1d325aa4`.
   ```
   node scripts/gen_law_pack_keys.mjs
   ```
   - The private key is written only to `.env`, as `LAW_PACK_SIGNING_KEY`, and is never printed. Back it up somewhere safe: a password manager, not the repo.
   - The public key is written to `law_pack_public_key.dart`, which is safe to commit.
   - `node scripts/gen_law_pack_keys.mjs --check` confirms that `.env` and the app agree.
2. **Bucket and Worker.**
   ```
   node scripts/deploy_law_pack_worker.mjs --create-bucket
   ```
   This creates:
   - the R2 bucket `mylaws-law-packs` (private, no r2.dev URL)
   - the Worker `mylaws-law-pack` from `cloudflare/law-pack/index.js`, bound to the bucket as `PACKS`
   - its workers.dev route `https://mylaws-law-pack.<account subdomain>.workers.dev`

   The app's default `LAW_PACK_BASE_URL` is `https://mylaws-law-pack.fork-x-master.workers.dev`. If the printed URL differs, build with `--dart-define=LAW_PACK_BASE_URL=<url>` or change the default in `law_pack_config.dart`.

   The API token needs Workers Scripts:Edit and R2:Edit. Until the Worker exists, the app's check fails silently and the bundled data stays in use.

---

## 3. Publish a new pack

1. Update the data the usual way (corpus scripts, `scripts/gen_meaning_rules.mjs`, `scripts/gen_draft_templates.mjs`, the offline bank), so that `flutter-app/assets/…`, `src/lib/meaningRules.json` and `src/data/drafts/templates.json` hold the new data. `corpus/version.json` must carry a newer `publishedAt`.
2. Validate only, without signing or uploading:
   ```
   node scripts/publish_law_pack.mjs --validate-only
   ```
3. Rehearse locally. This writes to `.law-pack-out/` and nothing goes to Cloudflare:
   ```
   node scripts/publish_law_pack.mjs --dry-run --notes-bn "…" --notes-en "…"
   ```
4. Publish:
   ```
   node scripts/publish_law_pack.mjs --notes-bn "জন্ম নিবন্ধন সংশোধনের নতুন প্রক্রিয়া যোগ হয়েছে" --notes-en "Added the new birth registration correction steps"
   ```

**To add an everyday question and answer without a new app:** add a guide to `flutter-app/assets/offline_bank/guides.json`, run `node scripts/gen_bangla_spelling.mjs`, then steps 2 to 4.
- `when` is a list of conditions, and one of them must fit: every pattern in `all` is in the question and no pattern in `none` is.
- `everyday` guides are looked up before the offline bank, `topics` after it. The first guide that fits wins, so put a narrow one above a wide one.
- The text states no law. Name the sections in `sources`, and the app shows their rules from the corpus. A guide without `sources` tells the reader that it is plain advice.
- New words in the emergency check (`emergency_detector.dart`) and changes to how answers are put together still need a new app.

Options:
- `--min-app 1.2.1` defaults to the version in `pubspec.yaml`. Raise it only when older apps cannot read the data.
- `--pack-version`
- `--notes-file notes.json` with `{bn, en}`
- `--from <folder laid out like the pack>`
- `--allow-same`

**The publisher refuses to publish when:**
- any validation fails:
  - a required file is missing, or a file is not valid JSON
  - the counts differ from `version.json`
  - a provision id is duplicated, or a procedure rests on an unknown provision
  - the bank is for another corpus version or hash
  - a meaning-rules pattern is bad
- release notes are missing in either language
- the signing key is not trusted by the app
- the data is identical to the current latest pack
- the version already exists

The upload order is archive, then version manifest, then `latest`. That way `latest` never points at files that are missing.

**Local end-to-end rehearsal.** This is the real app code against a real HTTP server:
```
node scripts/law_pack_e2e.mjs
```
The script:
1. Builds a changed pack (newer corpus version, and a marked sentence in the unpaid-wages answer).
2. Publishes it with `--dry-run` to a temp folder.
3. Serves that folder on 127.0.0.1 with Range support.
4. Runs `flutter-app/test/law_pack_e2e_test.dart` with `--dart-define=LAW_PACK_BASE_URL=…`. The test checks, installs, confirms the engine answers from the new data with no restart, cold-starts, and rolls back.
5. Deletes the temp folder.

To try the same on a phone, run `node scripts/law_pack_e2e.mjs --serve` (port 8787), then:
```
flutter run --flavor prod --dart-define=LAW_PACK_BASE_URL=http://<PC LAN IP>:8787
```
On an emulator, use `http://10.0.2.2:8787`.

---

## 4. Roll back

```
node scripts/publish_law_pack.mjs --rollback-to 2026.12.20.0930 [--revoke 2026.12.21.0900,…]
```

The command:
1. Checks that the target's archive still matches its manifest.
2. Re-signs the target's payload, adding the current latest version to `revokedPackVersions`.
3. Re-points `v1/latest/manifest.json`. Nothing is deleted.

Within about 5 minutes of the cache, every app that checks sees the revocation. An app that is using a revoked pack drops it, goes back to its previous pack or the bundled data, and reloads in place. The Downloads & Offline Center then shows a short notice.

To withdraw every pack and send all apps back to the bundled data, roll back to a pack whose data equals the bundled data and revoke the rest.

On the phone, "আগের তথ্যে ফিরে যান" in the Downloads & Offline Center switches back one step: to the previous pack, or to the bundled data.

---

## 5. Rotate or replace the signing key

- **Planned rotation.**
  1. Run `node scripts/gen_law_pack_keys.mjs --rotate`. The new private key goes to `LAW_PACK_SIGNING_KEY`, and the old one moves to `LAW_PACK_SIGNING_KEY_PREVIOUS`. The Dart list keeps the old public key and adds the new one.
  2. Build and release an APK.
  3. From then on, packs are signed with the new key. APKs built before the rotation do not trust it, so they ignore new packs and keep their current data, which is safe. Rotate together with an APK release, and remove `LAW_PACK_SIGNING_KEY_PREVIOUS` from `.env` once you no longer need it.
- **Leaked key.**
  1. Rotate.
  2. Delete the leaked public key from `law_pack_public_key.dart`.
  3. Release an APK.
  4. Republish the current data with the new key.

  APKs built before then still trust the leaked key until they update. An attacker could only serve them data, never code, but bad legal data is still harmful. So also rotate the Cloudflare API token, so the leaked key cannot be used to re-point `latest`.

---

## 6. Kill switches (build-time `--dart-define`)

| Define | Effect |
|---|---|
| `LAW_PACK_UPDATES=false` | No checks, no downloads: the app behaves exactly as before (bundled data only) |
| `LAW_PACK_BACKGROUND=false` | No daily background check and no notification. Checks on launch/resume and the banner remain. |
| `LAW_PACK_BASE_URL=<url>` | Another server (local rehearsal, staging) |

---

## 7. Code map

| Part | Files |
|---|---|
| Publisher, keys, Worker deploy, rehearsal | `scripts/publish_law_pack.mjs`, `scripts/law_pack/lib.mjs`, `scripts/gen_law_pack_keys.mjs`, `scripts/deploy_law_pack_worker.mjs`, `scripts/law_pack_e2e.mjs` |
| Worker | `cloudflare/law-pack/index.js` |
| App config and trusted keys | `flutter-app/lib/core/config/law_pack_config.dart`, `law_pack_public_key.dart` |
| App service | `flutter-app/lib/core/services/law_pack/`: manifest and verifier, policy, content check, store, `LawPackFiles` (the one abstraction every loader reads through), updater, background check and notifications |
| UI | `flutter-app/lib/features/law_pack/`: strings, controller, home banner, update sheet, Downloads & Offline Center card |
| Loaders reading through `LawPackFiles` | `legal_provisions_catalog.dart`, `offline_bank.dart`, `offline_legal_inference_engine.dart`, `offline_meaning_validator.dart` (`useRules`), `bundled_procedure_catalog.dart`, `bundled_pack_repository.dart` |
| Tests | `tests/law_pack.test.ts`, `flutter-app/test/law_pack_test.dart`, `law_pack_widgets_test.dart`, `law_pack_e2e_test.dart` (skipped unless run by the rehearsal) |

**Dependencies added** (AGENTS.md: reasons and licences). Each licence was read from the package's LICENSE file in the local pub cache.

| Package | Licence | Why |
|---|---|---|
| `cryptography` ^2.9.0 | Apache-2.0 | Ed25519 signature verification in pure Dart. No native code, so it adds no ABI risk. |
| `archive` 4.6.0 | MIT | Reads the tar archive. It was already in the lock file through `printing`, and is pinned below 5 so printing is unchanged. gzip uses `dart:io`. |
| `workmanager` ^0.10.10 | MIT | The once-a-day Android background check (Flutter Community package). |
| `flutter_local_notifications` ^22.3.3 | BSD-3-Clause | The single "new data" notification. 23.x needs Android SDK 37, so it stays on 22.x. Needs core library desugaring (`desugar_jdk_libs` 2.1.4 in `android/app/build.gradle`). |

**Strings.** The new user-facing strings are in `lib/features/law_pack/law_pack_strings.dart`, not in ARB files. AGENTS.md asks for ARB, but the app's existing screens use inline `isBn` strings and have no wired-up ARB lookups. The strings are kept in one file so they can move to ARB in one step.
