/// Central application configuration for MyLaws
class AppConfig {
  /// The app uses the SAME backend as the website (one service for web and app):
  /// /api/answer, /api/user/sync, /api/user/history, /api/user/account, /api/sources.
  /// Override per build with --dart-define=API_BASE_URL=https://<preview>.vercel.app
  static const String defaultApiBaseUrl = 'https://mylaws-bd.vercel.app';
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: defaultApiBaseUrl,
  );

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
  @Deprecated('Use apiBaseUrl (website backend). Kept only for the migration note.')
  static const String deprecatedWorkerApiBaseUrl =
      'https://mylaws-api.fork-x-master.workers.dev';

  /// Maximum time the app will wait for Meta Model API online response
  /// before handing over to the on-device Local AI model.
  static const Duration onlineApiTimeout = Duration(seconds: 35);

  /// Standard timeout for quick metadata API calls (auth check, quota check, etc.)
  static const Duration standardApiTimeout = Duration(seconds: 15);

  /// Local AI Model specifications (Cloudflare R2 storage & CORS Worker)
  /// Tier 1: Light Model (Recommended for 2GB - 4GB RAM devices)
  static const String localModelLightId = 'qwen-2.5-0.5b';
  static const String localModelLightName = 'Qwen 2.5 0.5B Instruct (Q4_K_M)';
  static const int localModelLightSizeBytes = 491400032; // ~468 MB (491.4 MB)
  static const String localModelLightR2Url =
      'https://mylaws-model-uploader.fork-x-master.workers.dev/download?key=Qwen2.5-0.5B-Instruct-Q4_K_M.gguf';
  static const String localModelLightSha256 =
      '74A4DA8C9FDBCD15BD1F6D01D621410D31C6FC00986F5EB687824E7B93D7A9DB';
  static const String localModelLightRamRequirement = '2 GB - 4 GB RAM';

  /// Tier 2: Pro Model (For 6GB+ RAM devices)
  static const String localModelProId = 'llama-3.2-1b';
  static const String localModelProName = 'Llama 3.2 1B Instruct (Q4_K_M)';
  static const int localModelProSizeBytes = 807694464; // ~808 MB
  static const String localModelProR2Url =
      'https://mylaws-model-uploader.fork-x-master.workers.dev/download?key=Llama-3.2-1B-Instruct-Q4_K_M.gguf';
  static const String localModelProSha256 =
      '6F85A640A97CF2BF5B8E764087B1E83DA0FDB51D7C9FAB7D0FECE9385611DF83';
  static const String localModelProRamRequirement = '6 GB+ RAM';

  /// Default active on-device model specifications (Dual-tier default: Light model)
  static const String localModelName = localModelLightName;
  static const int localModelSizeBytes = localModelLightSizeBytes;
  static const String localModelR2Url = localModelLightR2Url;
  static const String localModelSha256 = localModelLightSha256;

  /// Cloudflare D1 Legal Database (Serverless SQLite)
  static const String cloudflareD1DatabaseName = 'mylaws-db';
  static const String cloudflareD1DatabaseUuid =
      '04619018-0f31-49b8-a6b0-a975e13c414c';
}
