import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/legal_translation_service.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage_stub.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/data/remote/answer_regenerator.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';

import 'offline_ai_model_auto_setup_test.dart' show FakeRuntime;

/// Citizen test round 2 (2026-12-07): offline answers follow the question's language (Bangla or Banglish gets
/// Bangla, as on the website), stay short, and Translate works offline for answers made offline.
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    ModelFileStorage.instance = ModelFileStorageStub();
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });
  tearDown(() => OfflineLegalInferenceEngine.localRuntime = null);

  group('answer language follows the question (src/lib/retrieval.ts detectLanguage)', () {
    test('Bangla script gets Bangla even when the app is in English', () {
      expect(OfflineLegalInferenceEngine.answerIsBangla('আমার মালিক তিন মাস বেতন দেয় না', 'en'), true);
    });
    test('Banglish gets Bangla', () {
      expect(OfflineLegalInferenceEngine.answerIsBangla('amar malik 3 mash beton dey na', 'en'), true);
      expect(OfflineLegalInferenceEngine.answerIsBangla('ki obostha tre', 'en'), true);
    });
    test('English gets English even when the app is in Bangla', () {
      expect(OfflineLegalInferenceEngine.answerIsBangla('my uncle wants to take my land', 'bn'), false);
    });
    test('no letters keeps the app language', () {
      expect(OfflineLegalInferenceEngine.answerIsBangla('16699?', 'bn'), true);
      expect(OfflineLegalInferenceEngine.answerIsBangla('16699?', 'en'), false);
    });
  });

  test('a Bangla question in an English app is answered in Bangla offline', () async {
    final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(const AnswerRequest(
      requestId: 'r1',
      originalMessage: 'আমার মালিক তিন মাস বেতন দেয় না',
      language: 'en',
      requestedMode: 'offline',
    ));
    expect(LegalTranslationService.hasBengali(r.plainLanguageExplanation!.meaning), true);
  });

  test('a Banglish question is answered in Bangla offline', () async {
    final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(const AnswerRequest(
      requestId: 'r2',
      originalMessage: 'amar malik 3 mash beton dey na',
      language: 'en',
      requestedMode: 'offline',
    ));
    expect(LegalTranslationService.hasBengali(r.plainLanguageExplanation!.meaning), true);
  });

  test('offline answers no longer append the long "What the law says" block of full section texts', () async {
    final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(const AnswerRequest(
      requestId: 'r3',
      originalMessage: 'My employer has not paid my salary for 3 months',
      language: 'en',
      requestedMode: 'offline',
    ));
    final meaning = r.plainLanguageExplanation!.meaning;
    final bullets = '\n'.allMatches(meaning).length;
    expect(meaning.length, lessThan(1100), reason: 'short enough to read on a phone');
    expect(bullets, lessThan(8));
    expect(r.explanation, isNotEmpty, reason: 'the sections are still cited under Sources');
  });

  test('translateOffline rebuilds the same answer in the other language without the model', () async {
    final rt = FakeRuntime(() async => 'should not be called');
    OfflineLegalInferenceEngine.localRuntime = rt;
    final en = await OfflineLegalInferenceEngine.translateOffline(
        question: 'আমার মালিক তিন মাস বেতন দেয় না', toBangla: false);
    expect(rt.calls, 0);
    expect(LegalTranslationService.hasBengali(en.plainLanguageExplanation!.meaning), false);
    expect(en.checklist, isNotEmpty);
    expect(en.checklist.every((s) => !LegalTranslationService.hasBengali(s.text)), true);
  });

  test('the regenerator falls back to the pack offline, only for answers made offline', () async {
    final offline = await AnswerRegenerator.offline(question: 'my uncle wants to take my land', toBangla: true);
    expect(offline, isNotNull);
    expect(LegalTranslationService.hasBengali(offline!.meaning!), true);
    expect(offline.checklist, isNotEmpty);

    AnswerResponse withEngine(ProcessingEngine e) => AnswerResponse(
          schemaVersion: 1,
          answerId: 'a',
          caseId: 'c',
          turnId: 't',
          revision: 1,
          engineProvenance: e,
          outcome: Outcome.answered,
          status: 'completed',
          sourcePackVersion: 'test',
        );
    expect(AnswerRegenerator.isOfflineAnswer(withEngine(ProcessingEngine.offlineModel)), true);
    expect(AnswerRegenerator.isOfflineAnswer(withEngine(ProcessingEngine.offlineBank)), true);
    expect(AnswerRegenerator.isOfflineAnswer(withEngine(ProcessingEngine.offlineGuided)), true);
    expect(AnswerRegenerator.isOfflineAnswer(withEngine(ProcessingEngine.onlineMeta)), false);
  });

  test('Banglish unpaid wages without "beton" get the Labour Act offline (same rule as the website)', () async {
    for (final q in ['amar malik 7 mash er tk dey nai', 'malik 2 mash dhore tk dicche nah']) {
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(
          AnswerRequest(requestId: 'w', originalMessage: q, language: 'en', requestedMode: 'offline'));
      final ids = r.explanation.expand((c) => c.sourceIds).toList();
      expect(ids.any((id) => id.startsWith('labour-')), true, reason: q);
      expect(LegalTranslationService.hasBengali(r.plainLanguageExplanation!.meaning), true, reason: q);
    }
    expect(OfflineLegalInferenceEngine.isBanglishUnpaidWages('bari malik advance er tk dicche na'), false);
  });
}
