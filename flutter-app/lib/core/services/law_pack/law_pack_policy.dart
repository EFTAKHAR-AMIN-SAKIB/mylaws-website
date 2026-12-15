import 'law_pack_manifest.dart';

/// The pack inside the APK (assets/corpus/version.json).
class BundledLawData {
  final String corpusVersion;
  final String contentHash;
  final DateTime publishedAt;
  final int provisionCount;
  const BundledLawData({
    required this.corpusVersion,
    required this.contentHash,
    required this.publishedAt,
    required this.provisionCount,
  });
}

enum LawPackCompat { ok, schemaUnsupported, appTooOld }

/// Pure rules, kept apart so tests can pin every decision.
class LawPackPolicy {
  /// -1, 0 or 1 for x.y.z versions (missing parts count as 0, non-numbers as 0).
  static int compareVersions(String a, String b) {
    List<int> parts(String s) => s.split('.').map((p) => int.tryParse(p) ?? 0).toList();
    final pa = parts(a), pb = parts(b);
    for (var i = 0; i < 3; i++) {
      final x = i < pa.length ? pa[i] : 0, y = i < pb.length ? pb[i] : 0;
      if (x != y) return x < y ? -1 : 1;
    }
    return 0;
  }

  static LawPackCompat compat(LawPackManifest m, {required String appVersion, required int supportedSchema}) {
    if (m.schemaVersion != supportedSchema) return LawPackCompat.schemaUnsupported;
    if (compareVersions(m.minAppVersion, appVersion) > 0) return LawPackCompat.appTooOld;
    return LawPackCompat.ok;
  }

  /// Whether a downloaded pack may replace the bundled one.
  ///
  /// A pack with a newer corpus wins; an older corpus never does. With the same corpus build the pack
  /// can only be a data-only update (offline bank, meaning rules), and it wins only for the app build it
  /// was installed with: after an APK update the bundled data (at least as new) wins automatically.
  static bool packWinsOverBundled({
    required LawPackManifest pack,
    required BundledLawData bundled,
    required String installedWithApp,
    required String currentApp,
  }) {
    if (pack.corpusPublishedAt.isAfter(bundled.publishedAt)) return true;
    if (pack.corpusPublishedAt.isBefore(bundled.publishedAt)) return false;
    return pack.contentHash == bundled.contentHash && installedWithApp == currentApp;
  }

  static bool isCheckDue(DateTime? lastCheck, DateTime now, Duration interval) =>
      lastCheck == null || now.difference(lastCheck) >= interval || now.isBefore(lastCheck);

  /// The home banner: shown for an available pack unless that same pack was snoozed and the snooze runs.
  /// A newer pack (another version) always shows again.
  static bool bannerVisible({
    required String? availableVersion,
    required String? snoozedVersion,
    required DateTime? snoozedUntil,
    required DateTime now,
  }) {
    if (availableVersion == null) return false;
    if (snoozedVersion != availableVersion || snoozedUntil == null) return true;
    return !now.isBefore(snoozedUntil);
  }
}
