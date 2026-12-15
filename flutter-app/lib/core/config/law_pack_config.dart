/// Over-the-air law packs (docs/OTA_LAW_PACK.md): new legal DATA (corpus, procedures, offline bank,
/// concepts, flows, meaning rules) without a new APK. Never code. The pack bundled in the APK stays the
/// default and the guaranteed fallback.
class LawPackConfig {
  /// Read-only Worker in front of the R2 bucket (cloudflare/law-pack). Override per build, e.g. for the
  /// local dry run: --dart-define=LAW_PACK_BASE_URL=http://10.0.2.2:8787
  static const String baseUrl = String.fromEnvironment(
    'LAW_PACK_BASE_URL',
    defaultValue: 'https://mylaws-law-pack.fork-x-master.workers.dev',
  );

  static String get latestManifestUrl => '${_trim(baseUrl)}/v1/latest/manifest.json';
  static String archiveUrl(String archivePath) => '${_trim(baseUrl)}/v1/$archivePath';
  static String _trim(String s) => s.endsWith('/') ? s.substring(0, s.length - 1) : s;

  /// The pack layout this app reads. A manifest with another schemaVersion is ignored.
  static const int supportedSchemaVersion = 1;

  /// This app's version (pubspec.yaml `version:` without the build number); test/law_pack_test.dart
  /// fails when they differ. A pack whose minAppVersion is newer is ignored.
  static const String appVersion = '1.2.1';

  /// Kill switch for the once-a-day background check and its notification:
  /// --dart-define=LAW_PACK_BACKGROUND=false leaves only check-on-launch/resume and the home banner.
  static const bool backgroundEnabled = bool.fromEnvironment('LAW_PACK_BACKGROUND', defaultValue: true);

  /// Kill switch for the whole update check (the app then behaves exactly as before: bundled pack only).
  static const bool updatesEnabled = bool.fromEnvironment('LAW_PACK_UPDATES', defaultValue: true);

  static const Duration checkInterval = Duration(hours: 12);
  static const Duration snoozeDuration = Duration(days: 3);
  static const Duration manifestTimeout = Duration(seconds: 15);

  /// No bytes for this long while downloading = a network error (the download resumes later).
  static const Duration downloadIdleTimeout = Duration(seconds: 30);

  /// Folder in the app documents directory. Never the on-device model folder (mylaws_models).
  static const String folderName = 'mylaws_law_pack';
}
