/// On-device models the app may download (Phase D, docs/PROGRESS.md section 16).
///
/// Each file is pinned to a Hugging Face commit and its SHA-256; the app checks the hash on the phone
/// before the file is used. A model is [offered] only if it passed the benchmark: at least 90% of its
/// answers to 40 Bangla + 20 English questions passed the same checks the app applies
/// (OfflineGroundingValidator, length and script), and its Bangla read naturally in a sample.
/// UI code reads names and sizes from here; it never hardcodes them.
library;

class OnDeviceModelSpec {
  final String id;
  final String displayName;

  /// flutter_edge_ai ModelType name (gemma4, qwen3 …), resolved in the runtime adapter.
  final String family;
  final String fileName;
  final String url;
  final String sha256;
  final int sizeBytes;

  /// Total device RAM needed. Below this the model is not offered.
  final int minRamBytes;
  final bool offered;

  const OnDeviceModelSpec({
    required this.id,
    required this.displayName,
    required this.family,
    required this.fileName,
    required this.url,
    required this.sha256,
    required this.sizeBytes,
    required this.minRamBytes,
    required this.offered,
  });

  /// Free storage needed before a download starts: the file plus 500 MB for the runtime's caches.
  int get minFreeBytes => sizeBytes + 500 * 1024 * 1024;
}

const int _gb = 1024 * 1024 * 1024;

class OnDeviceModels {
  static const gemma4E2b = OnDeviceModelSpec(
    id: 'gemma-4-e2b-it',
    displayName: 'Gemma 4 E2B',
    family: 'gemma4',
    fileName: 'gemma-4-E2B-it.litertlm',
    url:
        'https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/resolve/'
        '2e12bfd869b2962984f97a1f2a26807316d534cc/gemma-4-E2B-it.litertlm',
    sha256: '181938105e0eefd105961417e8da75903eacda102c4fce9ce90f50b97139a63c',
    sizeBytes: 2588147712,
    // "4 GB" phones: Android reports their total memory as about 3.5-3.8 GiB, so the gate is 3.5 GiB.
    // It runs on them, more slowly than on 6 GB+ phones (owner test, 2026-12-09).
    minRamBytes: 7 * _gb ~/ 2,
    // Phase D3 (PROGRESS.md section 18): adapting verified bank answers, 78/81 outputs passed every
    // check, but the hand-check of the final shown answers still found meaning errors in both
    // languages, and the rule is zero. Not offered.
    offered: false,
  );

  static const qwen3_1_7b = OnDeviceModelSpec(
    id: 'qwen3-1.7b',
    displayName: 'Qwen3 1.7B',
    family: 'qwen3',
    fileName: 'Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm',
    url: 'https://huggingface.co/litert-community/Qwen3-1.7B/resolve/'
        '3e71fdc616e563401dead2e0992fbf39c79390f6/Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm',
    sha256: '2a72330b504a6596d53a2c00923c57173b10f1b83e6a541213ffec08d1fc5de8',
    sizeBytes: 977184032,
    minRamBytes: 4 * _gb,
    offered: false,
  );

  static const qwen3_0_6b = OnDeviceModelSpec(
    id: 'qwen3-0.6b',
    displayName: 'Qwen3 0.6B',
    family: 'qwen3',
    fileName: 'Qwen3-0.6B_dynamic_wi4b32_afp32.litertlm',
    url: 'https://huggingface.co/litert-community/Qwen3-0.6B/resolve/'
        '8d42ab5f1db14cad987fac57aeb17d070f9e180d/Qwen3-0.6B_dynamic_wi4b32_afp32.litertlm',
    sha256: 'bf1aba9ce8d963124407353c6aa4cbf72eba78db21ae133de983eac672ce83e0',
    sizeBytes: 343490560,
    minRamBytes: 3 * _gb,
    offered: false,
  );

  static const all = [gemma4E2b, qwen3_1_7b, qwen3_0_6b];

  /// Beta preview, on by default since release 1.2.1: offers [gemma4E2b] for download although it has
  /// not passed the full benchmark, so phones with 4 GB+ RAM (arm64, Android 11+) can try it.
  /// `--dart-define=MYLAWS_TESTER_MODEL=false` turns it off. OnDeviceModelGate still checks RAM, ABI and
  /// storage, and every answer still passes OfflineGroundingValidator and OfflineMeaningValidator first.
  static const bool testerPreview = bool.fromEnvironment('MYLAWS_TESTER_MODEL', defaultValue: true);

  /// Same flag under the name the UI uses: the offered model is a Beta.
  static const bool betaPreview = testerPreview;

  /// The model the app offers, or null when none passed the benchmark (and this is not a tester build).
  static OnDeviceModelSpec? get offered {
    for (final m in all) {
      if (m.offered) return m;
    }
    return testerPreview ? gemma4E2b : null;
  }

  /// True when [offered] is a tester-only preview, not a benchmarked model: the UI says so.
  static bool get isTesterPreview => testerPreview && !all.any((m) => m.offered);
}
