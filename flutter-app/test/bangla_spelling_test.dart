import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/bangla_spelling.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/domain/models/answer_request.dart';

/// Bangla as a real phone keyboard wrote it from Latin letters (Xiaomi, 2026-12-30).
const _typed = [
  'বারি অলা পানি থিক করে দেয় না',
  'বন্ধু আমার সাইকেল নিয়ে ভেংে ফেলেছে',
  'রাস্তায় তাকা কুরিয়ে পেয়েছি',
  'কারেন্ট বিল ভুল এশেছে',
  'আমার ছাছা জমি ভাগ করে দেয় না',
  'অফিস ছুতি দেয় না আমি অসুস্থ',
  'কাজের বেতন আতকে রেখেছে চম্পান্য',
  'আমার ছবি দিয়ে ব্লাচকমাইল করছে',
  'তেয়াছের আমার ছেলেকে মেরেছে',
  'বাস এ বেশি ভারা নিচ্ছে',
  'প্রতিবেশি রায়াতে জরে গান বাজায়',
  'জন্ম নিবন্ধন এ নাম ভুল',
  'শশুর বারি জউতুক ছায়',
  'পাসস্পরত হারিয়ে গেছে',
  'আমার মেয়ে কে রাস্তে ছেলেরা বিরক্ত করে',
  'ব্যাংক এর লয়ান নিতে ছাই',
  'প্রতিবেশির কুকুর কামর দিয়েছে',
  'ভুল নাম্বার এ বকাশ করে ফেলেছি',
  'বারিওয়ালা বাসা মেরাম্মত করে না পানি পরে',
  'আমার মালিক তিন মাশ বেতন দেয় না',
  'গাস এর গন্ধ বেরচ্ছে',
  'বিদ্যুত বিল অনেক বেশি এসেছে',
  'পাশের বাসার লক ছাদে মদ খায়',
  'আমার বেতন দিচ্ছে না মালিক',
  'আমার জমি দখল করে নিয়েছে',
  'স্বামি আমাকে মারে',
  'বিরাল হারিয়ে গেছে',
  'মবিলে ছুরি হয়েছে',
  'বারি ওয়ালা বাসা ছারতে বলছে',
  'দরজি কাপর নস্ত করেছে',
  'আমার ভাই নিখজ',
  'মাসজিদ কমিটি হিসাব দেয় না',
  'সাপ এ কামর দিয়েছে',
  'ফাচেবুক ইদ হ্যাক হয়েছে',
  'ধার এর তাকা ফেরত দেয় না',
  'সামিত্য থেকে তাকা তুলতে পারছি না',
];

String _nukta(String s) => s
    .replaceAll('\u09DF', '\u09AF\u09BC')
    .replaceAll('\u09DC', '\u09A1\u09BC')
    .replaceAll('\u09DD', '\u09A2\u09BC');

Iterable<String> _strings(Object? v) => v is String
    ? [v]
    : v is List
        ? v.expand(_strings)
        : v is Map
            ? v.values.expand(_strings)
            : const [];

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  Future<String> answer(String q) async => (await OfflineLegalInferenceEngine.generateOfflineAnswer(
          AnswerRequest(requestId: 'q', originalMessage: q, language: 'bn', requestedMode: 'offline')))
      .plainLanguageExplanation!
      .meaning;

  for (final q in _typed) {
    test('phone spelling finds an answer: $q', () async {
      expect(await answer(q), isNot(contains('ইন্টারনেট ছাড়া আমার কাছে নেই')));
    });
  }

  test('the same answer as the right spelling', () async {
    for (final (typed, right) in [
      ('স্বামি আমাকে মারে', 'স্বামী আমাকে মারে'),
      ('শশুর বারি জউতুক ছায়', 'শ্বশুর বাড়ি যৌতুক চায়'),
      ('সাপ এ কামর দিয়েছে', 'সাপে কামড় দিয়েছে'),
      ('তেয়াছের আমার ছেলেকে মেরেছে', 'শিক্ষক আমার ছেলেকে মেরেছে'),
    ]) {
      expect(await answer(typed), await answer(right), reason: typed);
    }
  });

  test('correctly written questions are not changed', () {
    final bank = jsonDecode(File('../tests/eval/offline_bank_questions.json').readAsStringSync()) as Map;
    final changed = <String>[];
    for (final i in bank['intents'] as List) {
      for (final q in _strings((i as Map)['questions'])) {
        if (BanglaSpelling.repair(q) != _nukta(q) && !q.contains('টিচার')) changed.add('$q -> ${BanglaSpelling.repair(q)}');
      }
    }
    expect(changed, isEmpty);
    expect(BanglaSpelling.repair('ছুরি দেখিয়ে টাকা নিয়েছে'), _nukta('ছুরি দেখিয়ে টাকা নিয়েছে'));
    for (final q in ['চোর ধরা পড়েছে', 'সব জেনে সই করেছি', 'ক্ষতিপূরণ পেতে কী লাগবে', 'কাঁচের জিনিস ভেঙেছে']) {
      expect(BanglaSpelling.repair(q), _nukta(q));
    }
    expect(BanglaSpelling.repair('my landlord wants me out'), 'my landlord wants me out');
  });
}
