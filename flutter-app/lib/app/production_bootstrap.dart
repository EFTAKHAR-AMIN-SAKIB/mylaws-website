import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/config/app_config.dart';
import '../core/data/legal_provisions_catalog.dart';
import '../core/logging/app_logger.dart';
import '../core/services/offline_legal_inference_engine.dart';
import '../data/local/bundled_pack_repository.dart';
import '../data/local/local_draft_repository.dart';
import '../data/local/local_settings_repository.dart';
import '../data/remote/catalog_source_repository.dart';
import '../data/remote/cloud_history_repository.dart';
import '../data/remote/online_answer_repository.dart';
import '../data/remote/online_api_client.dart';
import '../data/remote/online_auth_repository.dart';
import '../data/remote/online_quota_repository.dart';
import '../data/remote/remote_office_repository.dart';
import 'app.dart';
import 'providers.dart';

/// Every repository wired to a real implementation: the website backend (/api/*), the bundled
/// corpus, and on-device storage. Used by the prod, live and staging entrypoints. No demo fixture is
/// reachable from here (test/release_wiring_test.dart enforces this on the import graph).
List<Override> productionOverrides({String baseUrl = AppConfig.apiBaseUrl}) {
  final client = OnlineApiClient(baseUrl: baseUrl);
  final auth = OnlineAuthRepository(client);
  Future<bool> hasSession() async => (await auth.getIdToken()) != null;

  return [
    apiClientProvider.overrideWithValue(client),
    authRepositoryProvider.overrideWithValue(auth),
    hasSessionProvider.overrideWithValue(hasSession),
    answerRepositoryProvider.overrideWithValue(OnlineAnswerRepository(client, hasSession: hasSession)),
    quotaRepositoryProvider.overrideWithValue(OnlineQuotaRepository(client, hasSession: hasSession)),
    draftRepositoryProvider.overrideWithValue(LocalDraftRepository()),
    sourceRepositoryProvider.overrideWithValue(CatalogSourceRepository(client)),
    officeRepositoryProvider.overrideWithValue(RemoteOfficeRepository(client)),
    packRepositoryProvider.overrideWithValue(BundledPackRepository()),
    settingsRepositoryProvider.overrideWithValue(LocalSettingsRepository()),
    cloudHistoryRepositoryProvider.overrideWithValue(CloudHistoryRepository(client)),
  ];
}

void runProductionApp(String flavorLabel) {
  WidgetsFlutterBinding.ensureInitialized();
  LegalProvisionsCatalog.initialize();
  OfflineLegalInferenceEngine.initialize();
  AppLogger.i('Bootstrap: MyLaws [$flavorLabel] -> ${AppConfig.apiBaseUrl} '
      '(online sign-in ${AppConfig.isOnlineAuthConfigured ? 'configured' : 'NOT configured: offline only'})');
  runApp(ProviderScope(overrides: productionOverrides(), child: const MyLawsApp()));
}
