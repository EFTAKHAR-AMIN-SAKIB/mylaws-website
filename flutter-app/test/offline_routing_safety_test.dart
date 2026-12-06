// Final audit (app C1): the offline engine sent most Bangla questions to the child "family quarrel" reply,
// because the keyword "মা" matched inside "আমার" (my). Violence must never get that reply, immediate danger
// must put 999 first, and English keywords must match whole words ("rent" is not in "parent").
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/emergency_detector.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';

Future<AnswerResponse> ask(String message, {String language = 'bn'}) =>
    OfflineLegalInferenceEngine.generateOfflineAnswer(AnswerRequest(
      requestId: 'req_${message.hashCode}',
      originalMessage: message,
      language: language,
      requestedMode: 'offline',
    ));

String category(AnswerResponse r) =>
    r.userFacts.firstWhere((f) => f.fieldId == 'dispute_category').value;

String allText(AnswerResponse r) => [
      r.plainLanguageExplanation?.meaning ?? '',
      r.plainLanguageExplanation?.whatToDoNext ?? '',
      ...r.checklist.map((s) => s.text),
    ].join('\n');

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  group('no family-quarrel reply for unrelated or violent messages', () {
    for (final q in [
      'আমার স্বামী আমাকে মারধর করে',
      'আমার মোবাইল চুরি হয়েছে',
      'আমাকে পুলিশ গ্রেফতার করেছে',
      'আমার জমি দখল করে নিয়েছে',
      'আমার মামলা কোন আদালতে করব?',
    ]) {
      test(q, () async {
        final r = await ask(q);
        expect(category(r), isNot('family_counseling'));
        expect(allText(r), isNot(contains('বড়দের ঝগড়া')));
      });
    }

    test('English words containing "ma" or "rent" are not matched', () async {
      final r = await ask('I want to make a complaint about my parents current job', language: 'en');
      expect(category(r), isNot('family_counseling'));
      expect(category(r), isNot('tenant'));
    });
  });

  test('a real family quarrel still gets the support reply', () async {
    final r = await ask('আব্বু আম্মু ঝগড়া করে চলে গেছে, আমার ভয় লাগছে');
    expect(category(r), 'family_counseling');
  });

  group('immediate danger puts 999 first', () {
    for (final entry in {
      'আমার স্বামী এখন আমাকে মারছে': 'bn',
      'my husband is beating me right now': 'en',
      'বাঁচাও, আমাকে আটকে রেখেছে': 'bn',
    }.entries) {
      test(entry.key, () async {
        final r = await ask(entry.key, language: entry.value);
        expect(r.checklist.first.id, 'emergency-999');
        expect(r.plainLanguageExplanation?.whatToDoNext, contains(entry.value == 'bn' ? '৯৯৯' : '999'));
      });
    }

    test('a past event is not an emergency', () async {
      final r = await ask('গত বছর আমার স্বামী আমাকে মারধর করত');
      expect(r.checklist.isEmpty || r.checklist.first.id != 'emergency-999', true);
    });
  });

  test('detector matches decomposed Bangla letters too', () {
    // "পেটায়" with য + nukta instead of the composed য়.
    expect(EmergencyDetector.describesViolence('স্বামী আমাকে পেটায়'), true);
  });
}
