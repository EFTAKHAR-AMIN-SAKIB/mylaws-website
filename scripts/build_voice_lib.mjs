/**
 * Builds the app's speech library (flutter-app/native/tinyasr) for Android.
 *   rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android
 *   node scripts/build_voice_lib.mjs
 * Needs the Android NDK: ANDROID_NDK_HOME, or the newest one in the Android SDK folder.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..', 'flutter-app');
const windows = process.platform === 'win32';

function ndk() {
  if (process.env.ANDROID_NDK_HOME) return process.env.ANDROID_NDK_HOME;
  const sdk = process.env.ANDROID_HOME || (windows ? join(process.env.LOCALAPPDATA, 'Android', 'Sdk') : join(homedir(), 'Android', 'Sdk'));
  const newest = readdirSync(join(sdk, 'ndk')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
  return join(sdk, 'ndk', newest);
}

const prebuilt = join(ndk(), 'toolchains', 'llvm', 'prebuilt');
const bin = join(prebuilt, readdirSync(prebuilt)[0], 'bin');
const target = join(tmpdir(), 'mylaws-tinyasr');

for (const [abi, triple, clang, flags] of [
  // 16 KB pages: Google Play asks for them on 64-bit phones.
  ['arm64-v8a', 'aarch64-linux-android', 'aarch64-linux-android26', ['-C', 'link-arg=-Wl,-z,max-page-size=16384']],
  ['x86_64', 'x86_64-linux-android', 'x86_64-linux-android26', ['-C', 'link-arg=-Wl,-z,max-page-size=16384']],
  ['armeabi-v7a', 'armv7-linux-androideabi', 'armv7a-linux-androideabi26', ['-C', 'target-feature=+neon']],
]) {
  const linker = `CARGO_TARGET_${triple.toUpperCase().replaceAll('-', '_')}_LINKER`;
  const run = spawnSync(
    'cargo',
    ['rustc', '--release', '--features', 'c-api', '--crate-type', 'cdylib', '--target', triple, '--', '-C', 'strip=symbols', ...flags],
    {
      cwd: join(app, 'native', 'tinyasr'),
      stdio: 'inherit',
      env: { ...process.env, [linker]: join(bin, `${clang}-clang${windows ? '.cmd' : ''}`), CARGO_TARGET_DIR: target },
    }
  );
  if (run.status !== 0) process.exit(run.status ?? 1);
  const out = join(app, 'android', 'app', 'src', 'main', 'jniLibs', abi);
  mkdirSync(out, { recursive: true });
  copyFileSync(join(target, triple, 'release', 'libtinyasr.so'), join(out, 'libtinyasr.so'));
  console.log(`${abi}: ${statSync(join(out, 'libtinyasr.so')).size} bytes`);
}
