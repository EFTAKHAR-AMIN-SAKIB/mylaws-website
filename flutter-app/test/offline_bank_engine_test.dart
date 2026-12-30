// Phase D2/D3: the offline engine answers from the verified bank first; an on-device model may only adapt a
// bank answer, and anything that fails a check falls back to the bank answer (labelled honestly).
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_bank/offline_bank.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/core/services/offline_llm/grounded_offline_composer.dart';
import 'package:mylaws/core/services/offline_llm/offline_meaning_validator.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/source_record.dart';

class _Runtime implements LocalLlmRuntime {
  final Future<String> Function(String userPrompt) reply;
  String lastUserPrompt = '';
  int calls = 0;
  _Runtime(this.reply);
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
    return reply(userPrompt);
  }
}

AnswerRequest _req(String q, {String lang = 'bn', List<Map<String, String>> history = const []}) => AnswerRequest(
      requestId: 'req_${q.hashCode}',
      originalMessage: q,
      language: lang,
      requestedMode: 'offline',
      conversationHistory: history,
    );

String _fact(AnswerResponse r, String id) => r.userFacts.firstWhere((f) => f.fieldId == id).value;

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  late Map<String, dynamic> bankJson;

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
    bankJson = jsonDecode(File('assets/offline_bank/bank.json').readAsStringSync()) as Map<String, dynamic>;
  });
  tearDown(() {
    OfflineLegalInferenceEngine.localRuntime = null;
    OfflineLegalInferenceEngine.composerFor = (rt) => GroundedOfflineComposer(runtime: rt);
  });

  test('the bundled bank is loaded at the law pack\'s corpus version and hash', () {
    final pack = jsonDecode(File('assets/corpus/version.json').readAsStringSync()) as Map<String, dynamic>;
    expect(OfflineBank.instance, isNotNull);
    expect(bankJson['corpusVersion'], pack['corpusVersion']);
    expect(bankJson['corpusHash'], pack['contentHash']);
    expect(bankJson['reviewStatus'], 'pending human review');
    expect(OfflineBank.instance!.intentCount, (bankJson['intents'] as List).length);
  });

  test('a bank built for another corpus version is not used', () async {
    final kept = OfflineBank.instance;
    expect(await OfflineBank.load(expectedCorpusVersion: 'another-version'), isNull);
    expect(OfflineBank.instance, isNull);
    OfflineBank.instance = kept;
  });

  test('every bank answer passes the app\'s grounding and meaning checks against the bundled law pack', () {
    final failures = <String>[];
    var checked = 0;
    void check(String key, String question, String lang, Map<String, dynamic> a, List<String> history) {
      final isBangla = lang == 'bn';
      final records = (a['sourceIds'] as List)
          .cast<String>()
          .map(LegalProvisionsCatalog.getById)
          .whereType<SourceRecord>()
          .toList();
      if (records.length != (a['sourceIds'] as List).length) failures.add('$key: a source is not in the pack');
      final texts = records.map((r) => r.groundingText).toList();
      final visible = [a['understanding'], a['answer'], ...(a['checklist'] as List)].join('\n');
      final ungrounded = OfflineGroundingValidator.ungroundedClaims(visible, [...texts, question, ...history]);
      final meaning = OfflineMeaningValidator.check(
        answer: visible,
        question: question,
        isBangla: isBangla,
        history: history,
        sources: [for (var i = 0; i < records.length; i++) MeaningSource(records[i].id, texts[i])],
      );
      checked++;
      if (ungrounded.isNotEmpty || meaning.isNotEmpty) failures.add('$key: $ungrounded ${meaning.join(' | ')}');
    }

    for (final i in (bankJson['intents'] as List).cast<Map<String, dynamic>>()) {
      (i['answers'] as Map).forEach((lang, a) {
        check('${i['id']}:$lang', (i['titles'] as Map)[lang] as String, lang as String, (a as Map).cast(), const []);
      });
    }
    final intents = (bankJson['intents'] as List).cast<Map<String, dynamic>>();
    final types = ((bankJson['followUps'] as Map)['types'] as List).cast<Map<String, dynamic>>();
    ((bankJson['followUps'] as Map)['answers'] as Map).forEach((key, byLang) {
      final parts = (key as String).split(':');
      final flowIntent = intents.firstWhere((i) => i['flow'] == parts[0]);
      (byLang as Map).forEach((lang, a) {
        final phrases = (types.firstWhere((t) => t['id'] == parts[1])['phrases'] as List).cast<String>();
        final question = lang == 'bn' ? phrases[0] : phrases[1]; // canonical bn, canonical en
        check(
            '$key:$lang', question, lang as String, (a as Map).cast(), [(flowIntent['titles'] as Map)[lang] as String]);
      });
    });
    expect(checked, greaterThan(100));
    expect(failures, isEmpty, reason: failures.join('\n'));
  });

  test('every bank answer is reachable: its own question is matched and accepted in its language', () {
    final bank = OfflineBank.instance!;
    final unreachable = <String>[];
    for (final i in (bankJson['intents'] as List).cast<Map<String, dynamic>>()) {
      for (final lang in (i['answers'] as Map).keys.cast<String>()) {
        final q = (i['titles'] as Map)[lang] as String;
        final hit = bank.lookup(q, isBangla: lang == 'bn');
        if (hit?.intentId != i['id']) unreachable.add('${i['id']}:$lang -> ${hit?.intentId}');
      }
    }
    expect(unreachable, isEmpty, reason: unreachable.join('\n'));
  });

  group('bank answers', () {
    test('unpaid wages (Bangla): the verified answer, cited, with the DIFE draft, labelled as a checked answer',
        () async {
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(
          _req('মালিক গত ৩ মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?'));
      expect(r.engineProvenance, ProcessingEngine.offlineBank);
      expect(_fact(r, 'offline_bank_intent'), 'wages_unpaid');
      expect(_fact(r, 'dispute_category'), 'work');
      expect(r.explanation.any((s) => s.sourceIds.contains('labour-123')), true);
      expect(r.allowedDraftOptions, contains('dife'));
      expect(r.checklist.length, greaterThanOrEqualTo(2));
      expect(r.limitations.single, contains('আইনজীবীর পর্যালোচনা এখনো বাকি'));
      expect(r.sourcePackVersion, bankJson['corpusVersion']);
    });

    test('a lost NID (Banglish) gets the GD answer and the GD draft', () async {
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(_req('amar NID card hariye geche, GD korbo'));
      expect(r.engineProvenance, ProcessingEngine.offlineBank);
      expect(_fact(r, 'offline_bank_intent'), 'lost_phone_nid_gd');
      expect(r.allowedDraftOptions, contains('gd'));
    });

    test('a question with no bank answer goes to the rule-based offline guide', () async {
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(
          _req('what is the weather in Dhaka today', lang: 'en'));
      expect(r.engineProvenance, ProcessingEngine.offlineGuided);
      expect(r.userFacts.any((f) => f.fieldId == 'offline_bank_intent'), false);
    });

    test('a matched bank answer written for the other party is not shown (D3 hand-check: husband asks about dower)',
        () async {
      // The dower answer is written for the wife ("your husband refused to pay"). A husband's question matches
      // the same intent; the bank answer fails the meaning check against his question, so the guide answers.
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(
          _req('My wife is claiming her dower, what do I have to pay?', lang: 'en'));
      expect(r.engineProvenance, ProcessingEngine.offlineGuided);
      expect(OfflineLegalInferenceEngine.lastBankAdaptOutcome, startsWith('bank_answer_'));
      // The guide's own family text is also written for the wife, so the last safety net replaces it.
      expect(OfflineLegalInferenceEngine.lastGuideOutcome, startsWith('replaced_'));
      expect(r.plainLanguageExplanation!.meaning, contains('16699'));
      expect(r.explanation, isEmpty);
      // The wife's own question still gets the bank answer.
      final w = await OfflineLegalInferenceEngine.generateOfflineAnswer(
          _req('I have not received my dower (mohr). Where can I file a case?', lang: 'en'));
      expect(w.engineProvenance, ProcessingEngine.offlineBank);
    });

    test('immediate danger puts 999 first on a bank answer too', () async {
      final r =
          await OfflineLegalInferenceEngine.generateOfflineAnswer(_req('যৌতুকের জন্য স্বামী এখন আমাকে মারছে, বাঁচান'));
      expect(r.checklist.first.text, contains('৯৯৯'));
    });

    test('a follow-up the flow has no verified answer for gets the flow\'s answer and an honest note, never '
        'another problem\'s answer (D3 hand-check: "What is the deadline?" got the Contract Act)', () async {
      final answers = (bankJson['followUps'] as Map)['answers'] as Map;
      final missing = answers.keys.cast<String>().firstWhere(
          (k) => k.endsWith(':how_long') && answers[k]['en'] == null,
          orElse: () => '');
      if (missing.isEmpty) return markTestSkipped('every how_long follow-up has an English answer in this build');
      final flow = missing.split(':').first;
      final intent = (bankJson['intents'] as List).cast<Map<String, dynamic>>().firstWhere((i) => i['flow'] == flow);
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(_req('What is the deadline?', lang: 'en', history: [
        {'role': 'user', 'content': (intent['titles'] as Map)['en'] as String},
        {'role': 'assistant', 'content': '...'},
      ]));
      expect(r.engineProvenance, ProcessingEngine.offlineBank);
      expect(_fact(r, 'offline_bank_intent'), intent['id']);
      expect(r.plainLanguageExplanation!.meaning, startsWith('There is no verified answer to this question'));
      expect(OfflineLegalInferenceEngine.lastBankAdaptOutcome, 'unanswered_follow_up');
    });

    test('a follow-up inside a guided flow gets that flow\'s verified follow-up', () async {
      final answers = (bankJson['followUps'] as Map)['answers'] as Map;
      final key = answers.keys
          .cast<String>()
          .firstWhere((k) => answers[k]['bn'] != null && k.endsWith(':papers'), orElse: () => '');
      if (key.isEmpty) return markTestSkipped('no Bangla papers follow-up in this bank build');
      final flow = key.split(':').first;
      final intent = (bankJson['intents'] as List).cast<Map<String, dynamic>>().firstWhere((i) => i['flow'] == flow);
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(_req('কী কী কাগজ লাগবে?', history: [
        {'role': 'user', 'content': (intent['titles'] as Map)['bn'] as String},
        {'role': 'assistant', 'content': '...'},
      ]));
      expect(r.engineProvenance, ProcessingEngine.offlineBank);
      expect(_fact(r, 'offline_flow'), flow);
      expect(
          r.plainLanguageExplanation!.meaning,
          startsWith((answers[key]['bn']['understanding'] as String).isEmpty
              ? answers[key]['bn']['answer'] as String
              : answers[key]['bn']['understanding'] as String));
    });
  });

  group('on-device model adapts a bank answer (D3)', () {
    const q = 'মালিক গত ৩ মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?';
    late String verified;
    setUp(() => OfflineLegalInferenceEngine.modelAdaptsBank = true);
    tearDown(() => OfflineLegalInferenceEngine.modelAdaptsBank = false);
    setUpAll(() {
      final i = (bankJson['intents'] as List).cast<Map<String, dynamic>>().firstWhere((i) => i['id'] == 'wages_unpaid');
      verified = (i['answers']['bn']['answer'] as String);
    });

    Future<AnswerResponse> withModel(Future<String> Function(String) reply, {Duration? timeout}) {
      final rt = _Runtime(reply);
      OfflineLegalInferenceEngine.localRuntime = rt;
      if (timeout != null) {
        OfflineLegalInferenceEngine.composerFor = (r) => GroundedOfflineComposer(runtime: r, timeout: timeout);
      }
      return OfflineLegalInferenceEngine.generateOfflineAnswer(_req(q));
    }

    test('text that passes every check is shown as "On-device AI · checked"; the model saw the verified answer',
        () async {
      String? prompt;
      final good = 'তিন মাস বেতন না পেয়ে আপনি কষ্টে আছেন, বুঝতে পারছি। $verified';
      final r = await withModel((p) async {
        prompt = p;
        return good;
      });
      expect(prompt, contains('VERIFIED ANSWER'));
      expect(prompt, contains(verified.substring(0, 20)));
      expect(r.engineProvenance, ProcessingEngine.offlineModel);
      expect(r.engineProvenance.labelEn, 'On-device AI · checked');
      expect(r.plainLanguageExplanation!.meaning, startsWith(good));
      expect(OfflineLegalInferenceEngine.lastBankAdaptOutcome, 'passed');
    });

    final rejects = <String, String>{
      'ungrounded_number':
          'বেতন না পেয়ে আপনি কষ্টে আছেন। আইন অনুযায়ী 45 দিনের মধ্যে বেতন না দিলে মালিকের 50000 টাকা জরিমানা হয়।',
      'new_law':
          'বেতন না পেয়ে আপনি কষ্টে আছেন, বুঝতে পারছি। দণ্ডবিধি আইন অনুযায়ী মালিকের বিরুদ্ধে মামলা করা যায়, তবে আগে শ্রম পরিদর্শকের কাছে অভিযোগ করুন।',
      'wrong_language': 'Your employer must pay your wages; you can complain to the labour inspector (DIFE) for free.',
      'meaning_user_as_offender':
          'বেতন না পেয়ে আপনি কষ্টে আছেন। মালিকের বেতন আটকে রাখার অপরাধে আপনাকে জরিমানা করা হতে পারে, তাই সাবধানে অভিযোগ করুন।',
    };
    rejects.forEach((reason, reply) {
      test('falls back to the bank answer on $reason', () async {
        final r = await withModel((_) async => reply);
        expect(r.engineProvenance, ProcessingEngine.offlineBank);
        expect(r.plainLanguageExplanation!.meaning, isNot(contains(reply.substring(0, 30))));
        expect(OfflineLegalInferenceEngine.lastBankAdaptOutcome, startsWith(reason.split('_').first));
      });
    });

    test('falls back on a runtime error and on a timeout', () async {
      var r = await withModel((_) async => throw StateError('decode failed'));
      expect(r.engineProvenance, ProcessingEngine.offlineBank);
      expect(OfflineLegalInferenceEngine.lastBankAdaptOutcome, 'runtime_error');
      r = await withModel((_) => Future.delayed(const Duration(milliseconds: 300), () => 'late'),
          timeout: const Duration(milliseconds: 20));
      expect(r.engineProvenance, ProcessingEngine.offlineBank);
      expect(OfflineLegalInferenceEngine.lastBankAdaptOutcome, 'timeout');
    });
  });

  test('by default a verified answer is shown exactly as stored; the phone model is neither loaded nor asked', () async {
    expect(OfflineLegalInferenceEngine.modelAdaptsBank, false);
    final stored = ((bankJson['intents'] as List).cast<Map<String, dynamic>>().firstWhere((i) => i['id'] == 'wages_unpaid'))['answers']['bn'];
    var loads = 0;
    final rt = _Runtime((_) async => 'বেতন না পেয়ে আপনি কষ্টে আছেন।');
    OfflineLegalInferenceEngine.runtimeLoader = () async {
      loads++;
      return rt;
    };
    addTearDown(() {
      OfflineLegalInferenceEngine.runtimeLoader = null;
      OfflineLegalInferenceEngine.localRuntime = null;
    });
    for (final loaded in [false, true]) {
      OfflineLegalInferenceEngine.localRuntime = loaded ? rt : null;
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(_req('মালিক গত ৩ মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?'));
      expect(r.engineProvenance, ProcessingEngine.offlineBank);
      expect(r.plainLanguageExplanation!.meaning, contains(stored['answer'] as String));
      expect(r.checklist.map((s) => s.text), containsAll((stored['checklist'] as List).cast<String>()));
    }
    expect(loads, 0);
    expect(rt.calls, 0);
  });

  test('act names the material does not hold are caught; the ones it holds are not', () {
    const material = 'বাংলাদেশ শ্রম আইন, ২০০৬ — ধারা ১২৩. Bangladesh Labour Act, 2006';
    expect(GroundedOfflineComposer.newActNames('শ্রম আইনের ধারা 123 অনুযায়ী', material), isEmpty);
    expect(GroundedOfflineComposer.newActNames('Under the Labour Act you can complain', material), isEmpty);
    expect(GroundedOfflineComposer.newActNames('দণ্ডবিধি আইন অনুযায়ী', material), isNotEmpty);
    expect(GroundedOfflineComposer.newActNames('Under the Penal Code you can file', material), isNotEmpty);
  });
}
