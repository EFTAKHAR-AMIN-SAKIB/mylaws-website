// End-to-end rehearsal of an over-the-air law pack (docs/OTA_LAW_PACK.md). Skipped in the normal run.
// `node scripts/law_pack_e2e.mjs` builds a changed pack, publishes it with --dry-run to a temp folder,
// serves that folder over HTTP (with byte ranges) and runs this file with
// --dart-define=LAW_PACK_BASE_URL=http://127.0.0.1:<port>.
//
// Everything here is the production path: the real compiled-in public key, the real HTTP download, the
// real unpack/parse-test/switch, and the real offline engine answering from the new data.
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/config/law_pack_config.dart';
import 'package:mylaws/core/services/law_pack/law_pack_files.dart';
import 'package:mylaws/core/services/law_pack/law_pack_store.dart';
import 'package:mylaws/core/services/law_pack/law_pack_updater.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/domain/models/answer_request.dart';

const _baseUrl = String.fromEnvironment('LAW_PACK_BASE_URL');
const _marker = String.fromEnvironment('LAW_PACK_E2E_MARKER', defaultValue: 'OTA-E2E');
const _question = 'My employer has not paid my salary for three months. What can I do?';

Future<String> _answer() async {
  final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(AnswerRequest(
    requestId: 'e2e_${DateTime.now().microsecondsSinceEpoch}',
    originalMessage: _question,
    language: 'en',
    requestedMode: 'offline',
    conversationHistory: const [],
  ));
  return jsonEncode(r.toJson());
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  // flutter_test answers every HTTP request with 400; this rehearsal talks to the local server for real.
  HttpOverrides.global = null;

  test('installs a published pack over HTTP and the engine answers from it', () async {
    expect(LawPackConfig.baseUrl, _baseUrl, reason: 'the app must read the --dart-define base URL');
    SharedPreferences.setMockInitialValues({});
    final dir = await Directory.systemTemp.createTemp('law_pack_e2e_');
    LawPackFiles.instance = LawPackFiles(store: LawPackStore(rootDir: () async => dir));
    try {
      await OfflineLegalInferenceEngine.initialize();
      final bundledVersion = OfflineLegalInferenceEngine.corpusVersion;
      expect(await _answer(), isNot(contains(_marker)));

      final updater = LawPackUpdater(files: LawPackFiles.instance, reloader: OfflineLegalInferenceEngine.reloadLawData);
      final check = await updater.check(force: true);
      expect(check.status, LawPackCheckStatus.available, reason: '${check.error}');
      final m = check.manifest!;
      // ignore: avoid_print
      print('offered ${m.packVersion}: ${m.sizeBytes} bytes, corpus ${m.corpusVersion} — ${m.releaseNotes['en']}');

      final stages = <LawPackStage>{};
      var lastFraction = 0.0;
      final active = await updater.install(m, onProgress: (p) {
        stages.add(p.stage);
        if (p.stage == LawPackStage.downloading) lastFraction = p.fraction;
      });
      expect(active.version, m.packVersion);
      expect(stages, containsAll([LawPackStage.downloading, LawPackStage.verifying, LawPackStage.installing]));
      expect(lastFraction, closeTo(1.0, 0.001));

      // Switched in place, no restart: the engine now answers from the downloaded data.
      expect(OfflineLegalInferenceEngine.corpusVersion, m.corpusVersion);
      expect(OfflineLegalInferenceEngine.corpusVersion, isNot(bundledVersion));
      expect(await _answer(), contains(_marker));
      expect((await updater.check(force: true)).status, LawPackCheckStatus.upToDate);

      // A cold start (fresh LawPackFiles over the same folder) keeps the pack.
      LawPackFiles.instance = LawPackFiles(store: LawPackStore(rootDir: () async => dir));
      await OfflineLegalInferenceEngine.reloadLawData();
      expect(LawPackFiles.instance.active?.version, m.packVersion);
      expect(await _answer(), contains(_marker));

      // One-step rollback goes back to the bundled data, again without a restart.
      final rolledBack = LawPackUpdater(files: LawPackFiles.instance, reloader: OfflineLegalInferenceEngine.reloadLawData);
      expect(await rolledBack.rollback(), isTrue);
      expect(LawPackFiles.instance.active, isNull);
      expect(OfflineLegalInferenceEngine.corpusVersion, bundledVersion);
      expect(await _answer(), isNot(contains(_marker)));
    } finally {
      LawPackFiles.instance = LawPackFiles();
      await dir.delete(recursive: true);
    }
  }, skip: _baseUrl.isEmpty ? 'run through node scripts/law_pack_e2e.mjs' : false, timeout: const Timeout(Duration(minutes: 3)));
}
