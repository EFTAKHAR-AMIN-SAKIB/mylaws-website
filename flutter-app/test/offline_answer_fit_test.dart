// Phone check on 2026-12-30: offline answers about another problem (a rent deposit got the online-shopping
// answer, a car accident the public-exams act, the weather the gift act), stored openings stating things the
// person never said, and a fallback to offline while the phone was online.
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/config/app_config.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/data/remote/online_answer_repository.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/app_failure.dart';

AnswerRequest _req(String q, {String mode = 'offline', List<Map<String, String>> history = const []}) => AnswerRequest(
    requestId: 'r', originalMessage: q, language: 'bn', requestedMode: mode, conversationHistory: history);

Future<AnswerResponse> ask(String q, {List<Map<String, String>> history = const []}) =>
    OfflineLegalInferenceEngine.generateOfflineAnswer(_req(q, history: history));

Set<String> ids(AnswerResponse r) => r.explanation.expand((c) => c.sourceIds).toSet();
String meaning(AnswerResponse r) => r.plainLanguageExplanation!.meaning;

class _Client extends OnlineApiClient {
  final List<Object> replies;
  int calls = 0;
  _Client(this.replies);
  @override
  Future<Map<String, dynamic>> post(String path, Map<String, dynamic> body, {Duration? timeout}) async {
    final r = replies[calls++];
    if (r is AppFailure) throw r;
    return r as Map<String, dynamic>;
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
    OnlineAnswerRepository.retryDelay = Duration.zero;
  });

  group('the offline answer is about the problem asked', () {
    const expected = {
      'বাড়িওয়ালা জামানতের টাকা ফেরত দিচ্ছে না': 'premises-rent-14',
      'bariwala jamanoter taka ferot dicche na': 'premises-rent-14',
      'রাস্তায় গাড়ি ধাক্কা দিয়েছে, ক্ষতিপূরণ পাব?': 'road-52',
      'বাবা মারা গেছেন, বোনেরা কতটুকু সম্পত্তি পাবে?': 'shariat-2',
      'মেয়ের বয়স ১৬, পরিবার বিয়ে দিতে চায়, আইন কী বলে?': 'child-marriage-2',
      'শ্বশুরবাড়ি যৌতুক চায়': 'dowry-2018-3',
      'ধার দেওয়া টাকা ফেরত পাচ্ছি না, লিখিত কিছু নেই': 'contract-73',
      'প্রতিবেশী রাতে খুব জোরে গান বাজায়': 'penal-290',
      'আমি অসুস্থ, অফিস ছুটি দিচ্ছে না': 'labour-116',
      'ডাক্তারের ভুল চিকিৎসায় আমার বাবা মারা গেছেন': 'consumer-53',
      'আমার নামে মিথ্যা মামলা দিয়েছে': 'penal-211',
      'কোচিং টাকা নিয়ে ক্লাস করায় না': 'contract-73',
      'সিম কার্ড অন্যের নামে রেজিস্ট্রেশন': 'btrc-sim-verification-16001',
      'যৌথ জমি, বোনেরা কতটুকু অংশ পাবে?': 'shariat-2',
      'স্বামী আমাকে মারে, আমি কী করতে পারি?': 'domestic-11',
      'অনলাইনে জামা কিনেছি, নষ্ট জিনিস দিয়েছে, টাকা ফেরত দেয় না': 'ecommerce-return-replace-2021',
      'স্কুলে শিক্ষক বাচ্চাকে মেরেছে': 'penal-323',
      'বাবা মারা গেছেন, জমির নামজারি কীভাবে করব?': 'sat-143',
      'যৌতুকের জন্য স্বামী আমাকে মারধর করে, কী করব?': 'nari-shishu-11b',
      'পাসপোর্ট হারিয়ে গেছে': 'police-44-gd',
      'জমির দলিল হারিয়ে গেছে': 'police-44-gd',
      'অ্যাসিড মারলে কী শাস্তি?': 'acid-4',
    };
    expected.forEach((q, id) => test(q, () async => expect(ids(await ask(q)), contains(id))));
  });

  group('no law is cited when the pack has none about it', () {
    for (final q in ['আজকে আবহাওয়া কেমন?', 'প্রতিবেশীর কুকুর কামড় দিয়েছে', 'গরুর মাংসের কেজি কত']) {
      test(q, () async {
        final r = await ask(q);
        expect(ids(r), isEmpty);
        expect(meaning(r), startsWith(q.contains('কুকুর') ? 'আগে ক্ষতটা সাবান' : 'দুঃখিত')); // a bite gets fixed first aid
      });
    }
  });

  test('an opening written for another person\'s case is not shown', () async {
    expect(meaning(await ask('স্বামী আমাকে মারে, আমি কী করতে পারি?')), isNot(contains('যৌতুক')));
    expect(meaning(await ask('জিডি করতে কি টাকা লাগে?')), isNot(contains('হারিয়ে গেছে, তাই আপনি')));
    expect(meaning(await ask('স্কুলে শিক্ষক বাচ্চাকে মেরেছে')), isNot(contains('প্রতিবেশী')));
  });

  group('online stays online', () {
    const dropped = AppFailure.network(code: 'offline');
    test('the wait covers the 60 s the server may take', () {
      expect(AppConfig.onlineApiTimeout, greaterThan(const Duration(seconds: 60)));
    });
    test('one dropped connection is tried again and the online answer is shown', () async {
      final c = _Client([dropped, <String, dynamic>{'answerId': 'a1', 'engineProvenance': 'online_meta', 'status': 'completed'}]);
      final r = await OnlineAnswerRepository(c).sendTurn(_req('বেতন দেয় না', mode: 'online'));
      expect(c.calls, 2);
      expect(r.engineProvenance, ProcessingEngine.onlineMeta);
    });
    test('two dropped connections fall back to the offline pack', () async {
      final c = _Client([dropped, dropped]);
      final r = await OnlineAnswerRepository(c).sendTurn(_req('বেতন দেয় না', mode: 'online'));
      expect(c.calls, 2);
      expect(r.engineProvenance, isNot(ProcessingEngine.onlineMeta));
    });
    test('a timeout is not tried again', () async {
      final c = _Client([const AppFailure.network(code: 'timeout')]);
      await OnlineAnswerRepository(c).sendTurn(_req('বেতন দেয় না', mode: 'online'));
      expect(c.calls, 1);
    });
  });

  test('Bangla in Latin letters gets a Bangla answer, English an English one', () async {
    for (final q in [
      'rastay gari dhakka diyeche khotipuron pabo',
      'bariwala jamanot er taka ferot dicche na',
      'swami joutuk er jonno mare',
      'passport hariye geche ki korbo',
    ]) {
      expect(OfflineLegalInferenceEngine.answerIsBangla(q, 'en'), true, reason: q);
    }
    for (final q in [
      'A car hit me on the road, can I get compensation?',
      'The police refused to take my case',
      'cheque bounced case procedure',
      'I lost my passport',
      'road accident compensation',
    ]) {
      expect(OfflineLegalInferenceEngine.answerIsBangla(q, 'bn'), false, reason: q);
    }
    final r = await ask('rastay gari dhakka diyeche khotipuron pabo');
    expect(meaning(r), matches(RegExp(r'[ঀ-৿]')));
  });

  test('the phone model does not rewrite the guides', () {
    expect(OfflineLegalInferenceEngine.modelWritesGuide, false);
  });
}
