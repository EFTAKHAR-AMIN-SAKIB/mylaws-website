# TinyASR (vendored source)

- From https://github.com/dkaraush/tinyasr, commit `c2e03f26442ab2e4b9e14c3919a85eede2f86d84`, Apache-2.0 (see LICENSE).
  The crates.io release 0.1.0 is older and still GPL: do not switch to it.
- Unchanged copy of `src/`, `include/`, `Cargo.toml` and `LICENSE`. The app uses its C API through `dart:ffi`
  (`lib/core/services/voice_typing/tiny_asr.dart`).
- Built into `android/app/src/main/jniLibs/<abi>/libtinyasr.so` by `node scripts/build_voice_lib.mjs`. The built files
  are committed, so a normal app build needs no Rust. The x86_64 copy is for emulators; release builds leave it out.
- The speech models are not here: the phone downloads them (`lib/core/config/voice_packs.dart`).
