# Play Store release — what exists and what is still needed

Written 2026-12-06 for app version 1.2.0 (versionCode 4).

## Where things stand

**The current build is not a Play Store release.**
- `MyLaws-1.2.0-preview-debug.apk` is signed with the Android **debug** key (certificate SHA-256 `d13ba9eb…86890`, the same as 1.1.0 and 1.1.1, so it installs over them).
- It is offered as a direct-download preview from a GitHub Release and `/download`.
- There is no release keystore: `android/app/build.gradle` signs `release` with `signingConfigs.debug`.

| Item | Value |
|---|---|
| Application id | `bd.mylaws.frontend` (Kotlin namespace `bd.mylaws.app`) |
| Flavours | `dev` (`.dev`), `staging` (`.staging`), `prod` (no suffix). Only `prod` goes to the Play Store. |
| Version | `pubspec.yaml` `1.2.0+4` (versionName 1.2.0, versionCode 4) |
| SDK levels | `minSdk` 26 (Android 8.0), `targetSdk` and `compileSdk` 36 |
| Release build | R8 shrinking and resource shrinking on (`proguard-rules.pro`) |
| Bundled data | The law pack `2026.12.06-tier14-official-text-pass5` (115 Acts, 1,736 provisions, hash `089ba0b8…`), the same as the website, plus the offline answer bank. |
| Demo fixtures | `contract/fixtures/` is a **dev-flavour-only** asset (audit M13). `test/release_wiring_test.dart` checks this, and the 1.2.0 APK was checked to contain none. |
| Gradle checks | AAR metadata checks are on (audit M14). The `--android-skip-build-dependency-validation` flag is no longer needed. |

**Permissions in the merged manifest (`aapt dump permissions`):**
- `INTERNET` and `ACCESS_NETWORK_STATE`: online answers and sign-in.
- `RECORD_AUDIO` and `MODIFY_AUDIO_SETTINGS` (from the first version with the spoken agent, not in 1.2.4): speaking with the agent, and voice typing in Chat. Asked for only when the person presses "Talk" or the microphone in Chat.
- `WAKE_LOCK`, `RECEIVE_BOOT_COMPLETED` and `FOREGROUND_SERVICE`, added by `background_downloader` and WorkManager, which come in through `flutter_edge_ai`. They exist for resumable on-device model downloads.
  - `background_downloader` declares a `dataSync` foreground-service type (`UIDTJobService`).
  - **No model is offered in 1.2.0** (`OnDeviceModels.offered` is null), so these never run for users today.
  - Play asks for a declaration of foreground-service use. If no model is offered by the first Play upload, drop the on-device runtime (`flutter_edge_ai`, `flutter_edge_ai_litertlm`) from the prod build: that removes these permissions and about 20 MB.

**APK size:** 102,093,828 bytes (97.4 MB), a universal APK for arm64-v8a, armeabi-v7a and x86_64. 1.1.1 was 75.8 MB. The growth is mostly the LiteRT-LM runtime (`libLiteRtLm.so`, 20 MB, arm64 only), added in Phase D for the on-device model. An App Bundle (AAB) cuts the download per phone, because Play sends only that phone's ABI.

## What you need to do (owner only)

1. **Create the upload keystore** on your own machine, and keep it and its passwords out of Git and out of this project's chat:
   ```powershell
   keytool -genkeypair -v -keystore $HOME\mylaws-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
   ```
   Back it up in two places. Losing it means asking Google for an upload-key reset.

2. **Create `flutter-app/android/key.properties`**. It is already ignored by both `.gitignore` files, as are `*.jks` and `*.keystore`:
   ```
   storeFile=C:\\Users\\<you>\\mylaws-upload.jks
   storePassword=...
   keyAlias=upload
   keyPassword=...
   ```

3. **Let the build use it.** Done in 1.2.1 (2026-12-09): with `key.properties` present the release build is signed with the upload key; without it, it falls back to the debug key. In `android/app/build.gradle`:
   ```groovy
   def keystoreProperties = new Properties()
   def keystorePropertiesFile = rootProject.file('key.properties')
   if (keystorePropertiesFile.exists()) {
       keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
   }
   android {
       signingConfigs {
           release {
               if (keystorePropertiesFile.exists()) {
                   storeFile file(keystoreProperties['storeFile'])
                   storePassword keystoreProperties['storePassword']
                   keyAlias keystoreProperties['keyAlias']
                   keyPassword keystoreProperties['keyPassword']
               }
           }
       }
       buildTypes {
           release {
               signingConfig keystorePropertiesFile.exists() ? signingConfigs.release : signingConfigs.debug
               // minifyEnabled / shrinkResources / proguardFiles as now
           }
       }
   }
   ```
   When this lands, update `src/data/manifest.ts` (`signing: 'release'`) and the audit test that expects `preview-debug` file names.

4. **Build the bundle.** `FIREBASE_WEB_API_KEY` is read from your environment and is never written to a file:
   ```powershell
   cd flutter-app
   E:\flutter\bin\flutter.bat build appbundle --flavor prod --release --dart-define=FIREBASE_WEB_API_KEY=$env:FIREBASE_WEB_API_KEY
   ```
   The output is `build/app/outputs/bundle/prodRelease/app-prod-release.aab`. Play then sends each phone only the part for its CPU
   (about 50 MB on 64-bit phones, about 28 MB on 32-bit ones). The APK on the website is built with
   `node scripts/build_release_apk.mjs` instead: one 69 MB file for every phone.

5. **Play Console:**
   - Create the app with package `bd.mylaws.frontend` and enrol in **Play App Signing**. Google keeps the app-signing key; you upload with the upload key.
   - **Testing track first.** Personal developer accounts must run a closed test with at least 12 testers for 14 days before production access. Check the current rule in Play Console; it changes.
   - **Store listing:** Bangla and English text and screenshots. Do not call it legal advice; the app gives legal information with sources.
   - **Privacy policy URL:** `https://<production domain>/privacy`.
   - **Data safety form.** Base it on what the code does, and re-check before submitting:
     - Email and display name through Firebase Authentication, when the user signs in.
     - Questions sent to the server for online answers.
     - Voice, in versions with the spoken agent: the sound goes from the phone to Google (Gemini) to make the answer. MyLaws does not store it. Declare "Voice or sound recordings" as shared for app functionality, optional; check Google's current terms for how long it keeps the data.
     - Voice typing in Chat stays on the phone (TinyASR, `flutter-app/native/tinyasr`): nothing to declare for it. Its speech files come from Hugging Face on first use; they are data, not code.
     - Photos, in versions where the agent reads a paper: only the photo the person chooses and sends, as a smaller JPEG without location. It goes through our server to Meta's AI service to be read; MyLaws does not store it. Declare "Photos" as shared for app functionality, optional.
     - Account history stored on the server only if the user keeps history on.
     - Account deletion in the app removes the server data.
     - Offline answers stay on the phone.
     - No ads, no analytics SDK.
   - **Content rating questionnaire** and **target audience** (adults).
   - **Foreground-service declaration** for `dataSync`, or drop the on-device runtime first (see the permissions section above).

6. **Users of the preview builds** have an app signed with the debug key. Android will **not** install a Play build over it (different signature), so they must uninstall the preview first. Say so on `/download` when the Play listing goes live, and stop offering the debug APK.

## Before each Play upload

- `E:\flutter\bin\flutter.bat analyze lib test` and `flutter test`: zero failures.
- `npm test` (includes the manifest/APK byte check against `release/<file>` when the file is present).
- The law pack in `flutter-app/assets/corpus/version.json` matches the website's `/api/sources` version. `verify_corpus_consistency` reports 0 mismatches.
- Raise `versionCode` in `pubspec.yaml` (`x.y.z+N`). Play rejects a code it has seen.
- Install the bundle on a real arm64 phone through internal testing before promoting it. An emulator run is not a device test.
