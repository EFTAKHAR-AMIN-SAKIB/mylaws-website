#!/usr/bin/env node
/**
 * Builds the release APK the way it is published (docs/PLAY_STORE_RELEASE.md):
 *
 *   node scripts/build_release_apk.mjs
 *
 * - One APK that installs on every phone: 64-bit ARM (arm64-v8a, the only one the on-device model runs on)
 *   and 32-bit ARM (armeabi-v7a, budget and Android Go phones). x86_64 (emulators and Chromebooks only)
 *   is left out: it added about 25 MB to every download. Flutter's Gradle plugin ignores ndk.abiFilters,
 *   so this is done with --target-platform.
 * - FIREBASE_WEB_API_KEY (online sign-in) is read from the environment or from .env, where it is stored as
 *   FIREBASE_WEB_API_KEY or NEXT_PUBLIC_FIREBASE_API_KEY (the shared Firebase project's public web key). It is
 *   never printed. Without it the app would be offline-only, so the build refuses to run.
 * - Signed with the upload key from flutter-app/android/key.properties (refuses to build without it, so a
 *   debug-signed APK can never be published by mistake).
 * - --split-debug-info: Dart debug symbols (about 3 MB of the APK) go to release-symbols/<version>/ (git-ignored;
 *   keep it with the release) instead of every phone. Nothing changes at run time; `flutter symbolize
 *   -d release-symbols/<version>/app.android-arm64.symbols` turns a stack trace from a phone back into names.
 * - No --obfuscate: lib/core/services/offline_llm/grounded_offline_composer.dart tells a timeout from other
 *   errors by the exception's type name, which obfuscation would rename.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readEnvFile } from './law_pack/lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = path.join(root, 'flutter-app');
const env = { ...readEnvFile(path.join(root, '.env')), ...process.env };
const firebaseKey = env.FIREBASE_WEB_API_KEY || env.NEXT_PUBLIC_FIREBASE_API_KEY;
if (!firebaseKey) {
  console.error('refusing to build: FIREBASE_WEB_API_KEY / NEXT_PUBLIC_FIREBASE_API_KEY is not set (sign-in would be off)');
  process.exit(1);
}
if (!fs.existsSync(path.join(app, 'android/key.properties'))) {
  console.error('refusing to build: flutter-app/android/key.properties is missing (the APK would be debug-signed)');
  process.exit(1);
}
const version = /^version:\s*(\S+)/m.exec(fs.readFileSync(path.join(app, 'pubspec.yaml'), 'utf8'))[1];

const symbols = path.join(root, 'release-symbols', version);
const args = [
  'build', 'apk', '--flavor', 'prod', '--release', '--android-skip-build-dependency-validation',
  '--target-platform', 'android-arm,android-arm64',
  `--dart-define=FIREBASE_WEB_API_KEY=${firebaseKey}`,
  // Relative to flutter-app/: the Windows shell would split an absolute path at the space in "vibe coding".
  `--split-debug-info=${path.relative(app, symbols).split(path.sep).join('/')}`,
  ...process.argv.slice(2), // extra flutter flags, e.g. --split-debug-info=<dir>
];
console.log(`building MyLaws ${version} (prod, release, arm64-v8a + armeabi-v7a)…`);
const flutter = process.platform === 'win32' ? 'flutter.bat' : 'flutter';
const child = spawn(flutter, args, { cwd: app, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] });
// Show Flutter's progress, with the key masked in case a line ever echoes the command.
const mask = (b) => b.toString().split(firebaseKey).join('***');
child.stdout.on('data', (b) => process.stdout.write(mask(b)));
child.stderr.on('data', (b) => process.stderr.write(mask(b)));
const code = await new Promise((resolve) => child.on('exit', (c) => resolve(c ?? 1)));
if (code !== 0) process.exit(code);

const apk = path.join(app, 'build/app/outputs/flutter-apk/app-prod-release.apk');
const bytes = fs.readFileSync(apk);
console.log(`\nAPK: ${path.relative(root, apk)}`);
console.log(`version ${version}, ${bytes.length.toLocaleString('en-US')} bytes (${(bytes.length / 1048576).toFixed(1)} MB)`);
console.log(`debug symbols: ${path.relative(root, symbols)} (keep with this release)`);
console.log(`SHA-256 ${createHash('sha256').update(bytes).digest('hex').toUpperCase()}`);
