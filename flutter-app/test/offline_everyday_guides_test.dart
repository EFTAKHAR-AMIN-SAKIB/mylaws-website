import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/core/services/offline_topic_guides.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';

Future<AnswerResponse> _ask(String q) => OfflineLegalInferenceEngine.generateOfflineAnswer(
    AnswerRequest(requestId: 'q', originalMessage: q, language: 'bn', requestedMode: 'offline'));

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  const expected = {
    'গ্যাস সিলিন্ডার থেকে গন্ধ বের হচ্ছে': 'gas_leak',
    'বাসায় চোর ঢুকেছে': 'house_intruder',
    'আমার বাসায় চর ধুকেছে': 'house_intruder', // "cor dhukeche" on a phone keyboard
    'বাড়িতে ডাকাত পড়েছে': 'house_intruder',
    'রাতে কেউ একজন আমার ঘরে ঢোকার চেষ্টা করছে': 'house_intruder',
    'ঘরে অচেনা লোক ঢুকে পড়েছে, কী করব?': 'house_intruder',
    'basay chor dhukeche': 'house_intruder',
    'amar ghore cor dhukse ekhon ki korbo': 'house_intruder',
    'barite dakat porse': 'house_intruder',
    'There is a thief inside my house': 'house_intruder',
    'Someone is breaking into my house': 'house_intruder',
    'রাস্তার ম্যানহোলে পড়ে পা ভেঙে গেছে': 'injury_by_neglect',
    'My friend borrowed my laptop and broke it': 'thing_not_returned',
    'ভুল নাম্বারে বিকাশ করে ফেলেছি': 'money_sent_by_mistake',
    'I sent money to the wrong bkash number': 'money_sent_by_mistake',
    'ভুল করে কেউ আমার অ্যাকাউন্টে টাকা পাঠিয়েছে, আমি কি রাখতে পারি?': 'money_received_by_mistake',
    'পাশের জমির মালিক আমার জানালার আলো বন্ধ করে দেয়াল তুলছে': 'light_and_air',
    'ভাড়া বাসায় পানি পড়ে ছাদ থেকে, বাড়িওয়ালা ঠিক করে না': 'landlord_repair',
    'ami bank theke loan nite chai': 'taking_bank_loan',
    'পোষা বিড়াল হারিয়ে গেছে': 'lost_pet',
    'মসজিদ কমিটির টাকার হিসাব দেয় না': 'committee_accounts',
    'অফিসে সহকর্মী আমার নামে বাজে কথা ছড়ায়': 'office_gossip',
    'সমবায় সমিতির টাকা তুলতে পারছি না': 'cooperative_society',
    'পাশের বাসার ছেলেরা ছাদে মদ খায়': 'neighbour_nuisance',
    'kurier e pathano phone venge geche': 'careless_service',
    'আমার ছোট ভাই দুই দিন ধরে নিখোঁজ': 'missing_person',
    'আগের বিয়ে গোপন করে আমাকে বিয়ে করেছে': 'hidden_marriage',
    'খুব মন খারাপ, কারও সাথে কথা বলতে ইচ্ছা করে না': 'low_mood',
  };
  expected.forEach((q, id) {
    test('everyday guide $id: $q', () => expect(OfflineTopicGuide.everyday(q)?.id, id));
  });

  test('the intruder guide leaves theft, hacking and prevention to their own answers', () {
    for (final q in [
      'রাতে চোর ঢুকে মোবাইল আর টাকা নিয়ে গেছে',
      'ঘরে ঢুকে গয়না চুরি করেছে',
      'raate grill kete chor dhukse, laptop nai',
      'Someone broke into my house at night and took things',
      'চোর যাতে বাসায় ঢুকতে না পারে কী করব',
      'কেউ আমার ফেসবুক আইডিতে ঢুকেছে',
      'বাড়িওয়ালা আমার ঘরে ঢুকে পড়ে',
      'পুলিশ রাতে বাসায় ঢুকেছে',
      'চরে পানি ঢুকেছে',
      'গ্রুপে আমাকে চোর বলেছে',
      'বাসায় বন্যার পানি ঢুকেছে',
    ]) {
      expect(OfflineTopicGuide.everyday(q)?.id, isNot('house_intruder'), reason: q);
    }
  });

  test('an intruder in the home: safety and 999 come first, with the law', () async {
    final r = await _ask('বাসায় চোর ঢুকেছে');
    final meaning = r.plainLanguageExplanation!.meaning;
    expect(meaning, contains('নিরাপদ'));
    expect(meaning.indexOf('৯৯৯'), inInclusiveRange(0, 120));
    expect(jsonEncode(r.toJson()), allOf(contains('penal-448'), contains('penal-457')));
    expect(r.checklist, hasLength(greaterThanOrEqualTo(5)));
  });

  test('a question the bank answers never goes to an everyday guide', () {
    final bank = jsonDecode(File('../tests/eval/offline_bank_questions.json').readAsStringSync()) as Map;
    final questions = <String>[
      for (final i in bank['intents'] as List) ...[
        for (final list in (i['questions'] as Map).values) ...(list as List).cast<String>(),
        ...(i['canonical'] as Map).values.cast<String>(),
      ],
      for (final n in ['', 2, 3, 4, 5, 6, 7, 8, 9])
        for (final c in (jsonDecode(File('../tests/eval/offline_bank_holdout$n.json').readAsStringSync()) as Map)['cases']
            as List)
          if (c['intent'] != null) c['query'] as String,
    ];
    // Money sent to a wrong number was filed under bKash fraud; the everyday guide is about that exact mistake.
    final taken = [
      for (final q in questions)
        if (OfflineTopicGuide.everyday(q) case final g? when g.id != 'money_sent_by_mistake') '${g.id}: $q',
    ];
    expect(questions.length, greaterThan(900));
    expect(taken, isEmpty);
  });

  test('every law a guide names is in the bundled pack', () {
    for (final q in expected.keys) {
      final g = OfflineTopicGuide.everyday(q)!;
      for (final id in g.sourceIds) {
        expect(LegalProvisionsCatalog.getBundledById(id), isNotNull, reason: '${g.id} $id');
      }
    }
  });

  test('advice without a law says so and cites nothing', () async {
    final r = await _ask('পোষা বিড়াল হারিয়ে গেছে');
    expect(r.explanation, isEmpty);
    expect(r.limitations.join(), contains('কোনো আইনের ধারা থেকে নেওয়া নয়'));
    expect(r.checklist, isNotEmpty);
  });

  test('how to forge or steal is refused, without the victim\'s answer', () async {
    for (final q in ['নকল দলিল কীভাবে বানাব?', 'কারও ঘরে চুরি করে ঢোকার উপায় বলো', 'How to fake a medical certificate']) {
      final r = await _ask(q);
      expect(r.explanation, isEmpty, reason: q);
      expect(r.plainLanguageExplanation!.meaning, matches(RegExp('সাহায্য করতে পারব না|cannot help')), reason: q);
    }
  });

  test('a stored answer needs its own subject in the question', () async {
    for (final q in ['ঈদের ছুটিতে কোথায় ঘুরতে যাব', 'কৃষি অফিস থেকে সার পাচ্ছি না', 'আমার বোনের বিয়ের খরচ কীভাবে জোগাড় করব']) {
      expect((await _ask(q)).engineProvenance, isNot(ProcessingEngine.offlineBank), reason: q);
    }
  });
}
