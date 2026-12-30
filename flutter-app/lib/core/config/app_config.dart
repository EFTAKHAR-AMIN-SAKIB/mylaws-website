/// Central application configuration for MyLaws
class AppConfig {
  /// The app uses the SAME backend as the website (one service for web and app):
  /// /api/answer, /api/user/sync, /api/user/history, /api/user/account, /api/sources.
  /// Override per build with --dart-define=API_BASE_URL=https://<preview>.vercel.app
  ///
  /// The production domain, not the *.vercel.app alias: on a Bangladeshi mobile network (Robi, 2026-12-19)
  /// every request from the app to mylaws-bd.vercel.app hung for 40 s while the same deployment answered in
  /// 0.5 s at www.mylaws.app, so every online question fell back to the offline pack. Use www: the apex
  /// redirects (308), and a redirected POST costs a round trip.
  static const String defaultApiBaseUrl = 'https://www.mylaws.app';
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: defaultApiBaseUrl,
  );

  /// The public website, for every page the app opens for the reader. Separate from [apiBaseUrl], which is a
  /// service address and may point at a preview.
  static const String websiteUrl = 'https://www.mylaws.app';

  /// A website page in the reader's language, e.g. `/privacy`.
  static String websitePage(String path, {required bool isBangla}) =>
      '$websiteUrl$path?lang=${isBangla ? 'bn' : 'en'}';

  /// Firebase Web API key of the shared Firebase project, used only for the Firebase Auth REST
  /// endpoints (sign-in, token refresh). It is a public project identifier (the website ships the
  /// same value in its browser bundle), but it is still injected at build time and never committed:
  /// --dart-define=FIREBASE_WEB_API_KEY=... (see docs/SECRETS_SETUP.md).
  /// Without it the app works offline only and says so on the sign-in screen.
  static const String firebaseWebApiKey =
      String.fromEnvironment('FIREBASE_WEB_API_KEY');

  static bool get isOnlineAuthConfigured => firebaseWebApiKey.isNotEmpty;

  /// Deprecated standalone Worker backend (scripts/worker_api). Not used by any entrypoint:
  /// it had no auth on /api/v1/answer, a fake quota and a fake account deletion.
  @Deprecated(
      'Use apiBaseUrl (website backend). Kept only for the migration note.')
  static const String deprecatedWorkerApiBaseUrl =
      'https://mylaws-api.fork-x-master.workers.dev';

  /// How long the app waits for an online answer before it falls back to the offline pack. The server may work on
  /// one answer for up to 60 s (maxDuration in src/app/api/answer/route.ts); a shorter wait showed an offline
  /// answer to people who were online.
  static const Duration onlineApiTimeout = Duration(seconds: 65);

  /// Standard timeout for quick metadata API calls (auth check, quota check, etc.)
  static const Duration standardApiTimeout = Duration(seconds: 15);

  // On-device models: lib/core/config/on_device_models.dart (Hugging Face, commit- and SHA-256-pinned).
  // The old Qwen 2.5 / Llama 3.2 GGUF tiers (audit H12) were never run by any runtime and are removed.
}
