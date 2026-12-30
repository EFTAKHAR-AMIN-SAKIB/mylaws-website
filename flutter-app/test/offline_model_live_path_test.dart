import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage.dart';
import 'package:mylaws/core/services/model_file_storage/model_file_storage_stub.dart';
import 'package:mylaws/core/services/offline_bank/offline_bank.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/core/services/offline_llm/grounded_offline_composer.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';

import 'offline_ai_model_auto_setup_test.dart' show FakeRuntime;

/// Tester build behaviour of the on-device model (citizen test round, 2026-12-07): the model loads on the first
/// offline question, writes the guide's explanation when every check passes, and is bounded in time.
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    ModelFileStorage.instance = ModelFileStorageStub();
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  OfflineBank? bank;
  setUp(() {
    bank = OfflineBank.instance;
    OfflineBank.instance = null;
  });
  tearDown(() {
    OfflineLegalInferenceEngine.localRuntime = null;
    OfflineLegalInferenceEngine.runtimeLoader = null;
    OfflineLegalInferenceEngine.modelWritesGuide = false;
    OfflineLegalInferenceEngine.modelBudget = const Duration(seconds: 60);
    OfflineBank.instance = bank;
  });

  const wage = AnswerRequest(
    requestId: 'req_live_wage',
    originalMessage: 'মালিক গত ৩ মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?',
    language: 'bn',
    requestedMode: 'offline',
  );

  test('the model is loaded on the first offline question, without the Downloads screen', () async {
    OfflineLegalInferenceEngine.modelWritesGuide = true;
    final rt = FakeRuntime(() async => '');
    var loads = 0;
    OfflineLegalInferenceEngine.runtimeLoader = () async {
      loads++;
      return rt;
    };
    await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
    expect(loads, 1);
    expect(OfflineLegalInferenceEngine.localRuntime, same(rt));
    await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
    expect(loads, 1, reason: 'loaded once, then reused');
    expect(OfflineLegalInferenceEngine.stage.value, isNull, reason: 'idle after the answer');
  });

  test('a guide shown as written does not wait for the model to load', () async {
    var loads = 0;
    OfflineLegalInferenceEngine.runtimeLoader = () async {
      loads++;
      return FakeRuntime(() async => '');
    };
    final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
    expect(loads, 0);
    expect(r.explanation, isNotEmpty);
  });

  test('a loader that fails leaves the pack answering', () async {
    OfflineLegalInferenceEngine.modelWritesGuide = true;
    OfflineLegalInferenceEngine.runtimeLoader = () async => throw StateError('native');
    final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
    expect(r.engineProvenance, ProcessingEngine.offlineGuided);
    expect(r.explanation, isNotEmpty);
  });

  test('tester build: a grounded model reply replaces the guide text; the sections stay cited', () async {
    OfflineLegalInferenceEngine.modelWritesGuide = true;
    const good = 'বেতন না পাওয়ায় আপনি খুব চাপে আছেন, বুঝতে পারছি। শ্রম আইনে মালিককে সময়মতো মজুরি দিতে হয়; '
        'না দিলে আপনি শ্রম অধিদপ্তরে অভিযোগ করতে পারেন।';
    final rt = FakeRuntime(() async => good);
    OfflineLegalInferenceEngine.localRuntime = rt;
    final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
    expect(rt.calls, 1);
    expect(OfflineLegalInferenceEngine.lastGuideOutcome, 'model_passed');
    expect(r.engineProvenance, ProcessingEngine.offlineModel);
    expect(r.plainLanguageExplanation?.meaning, good);
    expect(r.explanation.any((s) => s.sourceIds.contains('labour-123')), true);
  });

  test('tester build: an ungrounded number, a wrong language or a timeout keeps the pack text', () async {
    OfflineLegalInferenceEngine.modelWritesGuide = true;
    OfflineLegalInferenceEngine.modelBudget = const Duration(milliseconds: 200);
    for (final reply in <Future<String> Function()>[
      () async => 'বেতন না পাওয়ায় আপনি চাপে আছেন। আইন অনুযায়ী 45 দিনের মধ্যে বেতন না দিলে 50000 টাকা জরিমানা হয়।',
      () async => 'Your employer must pay wages on time, and you can complain to the labour department about it.',
      () => Future<String>.delayed(const Duration(seconds: 2), () => 'দেরিতে আসা উত্তর, যা দেখানো উচিত নয়।'),
    ]) {
      OfflineLegalInferenceEngine.localRuntime = FakeRuntime(reply);
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(wage);
      expect(r.engineProvenance, ProcessingEngine.offlineGuided);
      expect(OfflineLegalInferenceEngine.lastGuideOutcome, 'model_rejected');
      expect(r.plainLanguageExplanation?.meaning, isNot(contains('50000')));
    }
  });

  test('greetings get a friendly prompt, not a random law', () async {
    for (final q in ['ki obostha tre', 'কেমন আছেন?', 'Hello', 'what are you taking']) {
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(
          AnswerRequest(requestId: 'g', originalMessage: q, language: q.contains('কেমন') ? 'bn' : 'en'));
      expect(r.explanation, isEmpty, reason: q);
      expect(r.checklist, isEmpty, reason: q);
      expect(OfflineLegalInferenceEngine.lastGuideOutcome, 'small_talk', reason: q);
    }
    // A real problem is never small talk.
    expect(OfflineLegalInferenceEngine.isSmallTalk('hello my wallet was stolen yesterday at the bus stand'), false);
  });

  test('chat the server treats as greeting or "what can you do" is small talk offline too', () {
    // Seen on a phone (2026-12-19): these got the Arms Act and the Real Estate Act.
    for (final q in [
      'hello there', 'what can you do', 'i see, so what are you doing', 'Hi, how are you doing?',
      'good morning', 'help', 'who are you?', 'আপনি কী করতে পারেন?', 'শুভ সকাল', 'apni ki korte paren',
    ]) {
      expect(OfflineLegalInferenceEngine.isSmallTalk(q), true, reason: q);
    }
    for (final q in [
      'hello, my employer has not paid my salary for 3 months',
      'my husband beats me every night and takes my money, what can you do for me',
      'please help me, my landlord kept my advance money',
      'what are your rights if the police arrest you',
      'আমার জমি দখল করেছে, আপনি কী করতে পারেন?',
      'হাই, আমার বেতন দিচ্ছে না',
      'কেমন আছেন আমার স্বামী আমাকে মারে',
      'আমার স্বামী আমাকে মারে, আপনি কী করতে পারেন?',
      'amar shami amake mare apni ki korte paren',
    ]) {
      expect(OfflineLegalInferenceEngine.isSmallTalk(q), false, reason: q);
    }
  });

  test('a short follow-up is read with the previous question', () async {
    const first = 'আমার বাবা তার জমির কিছু অংশ আমাকে দিবে';
    const follow = 'কিন্তু আমার চাচা নিয়ে নিতে চাচ্ছে';
    final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(const AnswerRequest(
      requestId: 'f',
      originalMessage: follow,
      language: 'bn',
      conversationHistory: [
        {'role': 'user', 'content': first},
        {'role': 'assistant', 'content': 'জমির উত্তর'},
        {'role': 'user', 'content': follow},
      ],
    ));
    expect(r.explanation, isNotEmpty, reason: 'answered from the land question, not "no reliable answer"');
    // Alone, the follow-up has no land topic of its own.
    final alone = await OfflineLegalInferenceEngine.generateOfflineAnswer(
        const AnswerRequest(requestId: 'f2', originalMessage: follow, language: 'bn'));
    bool land(AnswerResponse x) => x.explanation.expand((c) => c.sourceIds).any((id) => id.startsWith('sat-') || id.startsWith('land-'));
    expect(land(r), true, reason: 'the follow-up is answered with the land law of the first question');
    expect(land(alone), false);
  });

  test('the composer timeout follows the model budget', () {
    OfflineLegalInferenceEngine.modelBudget = const Duration(seconds: 60);
    final c = OfflineLegalInferenceEngine.composerFor(FakeRuntime(() async => ''));
    expect(c, isA<GroundedOfflineComposer>());
    expect(c.timeout, const Duration(seconds: 60));
  });
}
