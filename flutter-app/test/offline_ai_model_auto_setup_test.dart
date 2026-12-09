import 'dart:async';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage_stub.dart';
import 'package:mylaws/core/services/offline_bank/offline_bank.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/core/services/offline_llm/grounded_offline_composer.dart';
import 'package:mylaws/data/remote/online_answer_repository.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/pack_state.dart';
import 'package:mylaws/features/downloads/local_model_provider.dart';

import 'local_model_provider_test.dart' show testSpec, phone;

class FailingOnlineApiClient extends OnlineApiClient {
  FailingOnlineApiClient() : super(baseUrl: 'http://mock.offline');

  @override
  Future<Map<String, dynamic>> post(String path, Map<String, dynamic> body, {Duration? timeout}) async {
    throw Exception('SocketException: Connection refused (No Internet / Network Offline)');
  }
}

class FakeRuntime implements LocalLlmRuntime {
  final Future<String> Function() reply;
  int calls = 0;
  String? lastUserPrompt;
  FakeRuntime(this.reply);

  @override
  bool get isReady => true;

  @override
  Future<String> generate({
    required String systemPrompt,
    required String userPrompt,
    int maxTokens = 380,
    double temperature = 0.2,
  }) {
    calls++;
    lastUserPrompt = userPrompt;
    return reply();
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    ModelFileStorage.instance = ModelFileStorageStub();
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  final verifiedKey = 'key_on_device_model_verified_${testSpec.sha256}';

  group('Offline AI Model Auto-Setup & Lifecycle Tests', () {
    LocalAiModelNotifier make({http.Client? client, Future<LocalLlmRuntime> Function()? load}) =>
        LocalAiModelNotifier(
          httpClient: client,
          spec: testSpec,
          readCapability: () async => phone(),
          loadRuntime: load == null ? null : (_, __) => load(),
        );

    test('Initial state is notInstalled and SharedPreferences is respected', () async {
      SharedPreferences.setMockInitialValues({});
      (ModelFileStorage.instance as ModelFileStorageStub).setMockInstalled(false);
      final notifier = make();
      await notifier.ready;
      expect(notifier.state.status, InstallStatus.notInstalled);
      expect(notifier.state.isAutoConfigured, false);
      expect(notifier.state.totalBytes, testSpec.sizeBytes);
    });

    test('Completed, verified download auto-configures, loads the runtime and activates the engine', () async {
      SharedPreferences.setMockInitialValues({});
      ModelFileStorage.instance = ModelFileStorageStub()..mockSha256 = testSpec.sha256;
      final mockClient = MockClient.streaming((request, bodyStream) async {
        final stream = Stream<List<int>>.value(List.filled(testSpec.sizeBytes, 0));
        return http.StreamedResponse(stream, 200, contentLength: testSpec.sizeBytes);
      });
      final rt = FakeRuntime(() async => '');
      final notifier = make(client: mockClient, load: () async => rt);
      await notifier.ready;

      final completer = Completer<void>();
      notifier.addListener((state) {
        if (state.runtimeLoaded && !completer.isCompleted) completer.complete();
      });
      await notifier.startDownload();
      await completer.future.timeout(const Duration(seconds: 15));

      expect(notifier.state.status, InstallStatus.ready);
      expect(notifier.state.progress, 1.0);
      expect(notifier.state.isAutoConfigured, true);
      expect(OfflineLegalInferenceEngine.isModelInstalled, true);
      expect(OfflineLegalInferenceEngine.localRuntime, same(rt));

      // Check SharedPreferences persistence
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getBool('key_local_ai_model_installed'), true);
      await notifier.removeModel();
    });

    test('Restores ready state on start only when the file was verified before', () async {
      SharedPreferences.setMockInitialValues({verifiedKey: true});
      ModelFileStorage.instance = ModelFileStorageStub()..setMockInstalled(true, sizeBytes: testSpec.sizeBytes);
      final notifier = make();
      await notifier.ready;
      expect(notifier.state.status, InstallStatus.ready);
      expect(notifier.state.progress, 1.0);
      expect(notifier.state.isAutoConfigured, true);
      expect(OfflineLegalInferenceEngine.isModelInstalled, true);

      // The same file, never verified (an old flag only): not ready, not used.
      SharedPreferences.setMockInitialValues({'key_local_ai_model_installed': true});
      final unverified = make();
      await unverified.ready;
      expect(unverified.state.status, isNot(InstallStatus.ready));
      expect(OfflineLegalInferenceEngine.isModelInstalled, false);
    });

    test('A runtime that fails to load leaves the deterministic engine in charge', () async {
      SharedPreferences.setMockInitialValues({verifiedKey: true});
      ModelFileStorage.instance = ModelFileStorageStub()..setMockInstalled(true, sizeBytes: testSpec.sizeBytes);
      final notifier = make(load: () async => throw StateError('native library'));
      await notifier.ready;
      expect(notifier.state.status, InstallStatus.ready);
      expect(notifier.state.runtimeLoaded, false);
      expect(notifier.state.issue, ModelDownloadIssue.runtimeFailed);
      expect(OfflineLegalInferenceEngine.localRuntime, isNull);
    });

    test('Remove model clears persistent flag, unloads the runtime and deactivates model', () async {
      SharedPreferences.setMockInitialValues({verifiedKey: true});
      ModelFileStorage.instance = ModelFileStorageStub()..setMockInstalled(true, sizeBytes: testSpec.sizeBytes);
      final notifier = make(load: () async => FakeRuntime(() async => ''));
      await notifier.ready;
      expect(OfflineLegalInferenceEngine.localRuntime, isNotNull);

      await notifier.removeModel();

      expect(notifier.state.status, InstallStatus.notInstalled);
      expect(notifier.state.progress, 0.0);
      expect(notifier.state.isAutoConfigured, false);
      expect(OfflineLegalInferenceEngine.isModelInstalled, false);
      expect(OfflineLegalInferenceEngine.localRuntime, isNull);

      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getBool('key_local_ai_model_installed'), false);
    });
  });

  group('On-device model in the offline engine (Phase D)', () {
    const wage = AnswerRequest(
      requestId: 'req_test_llm_wage',
      originalMessage: 'মালিক গত ৩ মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?',
      language: 'bn',
      requestedMode: 'offline',
    );
    // These test the rule-based guide (shown when no bank answer matches); the same rules on the bank path are
    // in test/offline_bank_engine_test.dart.
    OfflineBank? bank;
    var writesGuide = OfflineLegalInferenceEngine.modelWritesGuide;
    setUp(() {
      writesGuide = OfflineLegalInferenceEngine.modelWritesGuide;
      bank = OfflineBank.instance;
      OfflineBank.instance = null;
      // Phase D3 behaviour: the model writes bank answers only (the Beta default also lets it write the guide).
      OfflineLegalInferenceEngine.modelWritesGuide = false;
    });
    tearDown(() {
      OfflineLegalInferenceEngine.localRuntime = null;
      OfflineBank.instance = bank;
      OfflineLegalInferenceEngine.modelWritesGuide = writesGuide;
    });

    test('Phase D3: with no bank answer the model is not asked; the guide\'s fixed text is shown, cited', () async {
      // Phase D let the model write the guide's explanation from provisions; D3 allows it only to adapt a
      // verified bank answer (test/offline_bank_engine_test.dart), so even a well-grounded reply is not used.
      const good = 'বেতন না পাওয়ায় আপনি খুব চাপে আছেন, বুঝতে পারছি। শ্রম আইনের ধারা 123 বলছে, '
          'মজুরিকাল শেষ হওয়ার পরবর্তী সাত কর্মদিবসের মধ্যে মজুরি দিতে হবে।';
      final rt = FakeRuntime(() async => good);
      OfflineLegalInferenceEngine.localRuntime = rt;
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);

      expect(rt.calls, 0);
      expect(r.engineProvenance, ProcessingEngine.offlineGuided);
      expect(r.plainLanguageExplanation?.meaning, isNot(contains(good)));
      expect(r.explanation.any((s) => s.sourceIds.contains('labour-123')), true);
      expect(r.limitations.single, contains('কোনো এআই নয়'));
    });

    test('model text with a number the sources do not hold is discarded', () async {
      OfflineLegalInferenceEngine.localRuntime = FakeRuntime(() async =>
          'বেতন না পাওয়ায় আপনি খুব চাপে আছেন। আইন অনুযায়ী 45 দিনের মধ্যে বেতন না দিলে 50000 টাকা জরিমানা হয়।');
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
      expect(r.engineProvenance, ProcessingEngine.offlineGuided);
      expect(r.plainLanguageExplanation?.meaning, isNot(contains('50000')));
      expect(r.limitations.single, contains('কোনো এআই নয়'));
    });

    test('an English reply to a Bangla question, or a runtime error, keeps the deterministic text', () async {
      for (final reply in <Future<String> Function()>[
        () async => 'Your employer must pay wages within seven working days under section 123 of the Labour Act.',
        () async => throw StateError('decode failed'),
      ]) {
        OfflineLegalInferenceEngine.localRuntime = FakeRuntime(reply);
        final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
        expect(r.engineProvenance, ProcessingEngine.offlineGuided);
      }
    });
  });

  group('Offline Legal Inference Engine Precision Tests', () {
    // The rule-based guide; bank answers for the same questions: test/offline_bank_engine_test.dart.
    OfflineBank? bank;
    setUp(() {
      bank = OfflineBank.instance;
      OfflineBank.instance = null;
    });
    tearDown(() => OfflineBank.instance = bank);
    test('Labour wage query generates on-device Section 123 citation and DIFE draft option', () async {
      await OfflineLegalInferenceEngine.setModelInstalled(true);

      final repo = OnlineAnswerRepository(FailingOnlineApiClient());
      final response = await repo.sendTurn(
        const AnswerRequest(
          requestId: 'req_test_offline_wage',
          originalMessage: 'মালিক গত ৩ মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?',
          language: 'bn',
          requestedMode: 'offline',
        ),
      );

      expect(response.outcome, Outcome.answered);
      // No on-device model is loaded in this test, so the answer is the verified guided pack.
      expect(response.engineProvenance, ProcessingEngine.offlineGuided);
      expect(response.problemSummary?.identifiedIssue, contains('বকেয়া মজুরি'));
      expect(response.explanation.any((s) => s.sourceIds.contains('labour-123')), true);
      expect(response.allowedDraftOptions, contains('dife'));
      expect(response.checklist.length, greaterThanOrEqualTo(2));
    });

    test('Police GD query generates on-device CrPC Section 155 citation and GD draft option', () async {
      await OfflineLegalInferenceEngine.setModelInstalled(true);

      final repo = OnlineAnswerRepository(FailingOnlineApiClient());
      final response = await repo.sendTurn(
        const AnswerRequest(
          requestId: 'req_test_offline_gd',
          originalMessage: 'আমার জাতীয় পরিচয়পত্র ও মানিব্যাগ হারিয়ে গেছে, থানায় জিডি করতে হবে',
          language: 'bn',
          requestedMode: 'offline',
        ),
      );

      expect(response.outcome, Outcome.answered);
      // No on-device model is loaded in this test, so the answer is the verified guided pack.
      expect(response.engineProvenance, ProcessingEngine.offlineGuided);
      expect(response.problemSummary?.identifiedIssue, contains('হারানো'));
      expect(response.explanation.any((s) => s.sourceIds.contains('penal-379')), true);
      expect(response.allowedDraftOptions, contains('gd'));
    });

    test('Seamlessly falls back to on-device inference when network is offline during auto-send', () async {
      await OfflineLegalInferenceEngine.setModelInstalled(true);

      final repo = OnlineAnswerRepository(FailingOnlineApiClient());
      final response = await repo.sendTurn(
        const AnswerRequest(
          requestId: 'req_test_network_drop',
          originalMessage: 'অনলাইন শপ থেকে ছেঁড়া পোশাক দিয়েছে, টাকা ফেরত দিচ্ছে না',
          language: 'bn',
          requestedMode: 'online', // Client requested online, but network drops
        ),
      );

      expect(response.outcome, Outcome.answered);
      // No on-device model is loaded in this test, so the answer is the verified guided pack.
      expect(response.engineProvenance, ProcessingEngine.offlineGuided);
      expect(response.problemSummary?.identifiedIssue, contains('ভোক্তা'));
      // Torn clothes and no refund is a failure to deliver the promised product (CRPA s.45), not counterfeiting (s.50).
      expect(response.explanation.any((s) => s.sourceIds.contains('consumer-45')), true);
      expect(response.allowedDraftOptions, contains('dncrp'));
    });
  });
}
