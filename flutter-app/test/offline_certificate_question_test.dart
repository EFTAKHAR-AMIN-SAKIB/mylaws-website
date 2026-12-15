import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_bank/offline_bank.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/domain/models/answer_request.dart';

/// 2026-12-08, seen on a phone: "My SSC certificate has my father's name wrong" got the land-mutation answer,
/// because bare "name" counted as the mutation concept (and bare "wrong" as a wrong online product).
/// Wave 1.5 (2026-12-14) added the verified Ordinance 1961 provisions and board_certificate_correction offline
/// bank topic, so the offline bank must now answer with board_certificate_correction — never land or shopping law.
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  for (final (q, bn) in [
    ("My SSC certificate has my father's name wrong. How do I correct it", false),
    ('আমার এসএসসি সনদে বাবার নাম ভুল, কীভাবে সংশোধন করব?', true),
  ]) {
    test('a certificate correction matches board_certificate_correction and never land or shopping law: $q', () async {
      final hit = OfflineBank.instance!.lookup(q, isBangla: bn);
      expect(hit?.intentId, 'board_certificate_correction');
      final r = await OfflineLegalInferenceEngine.generateOfflineAnswer(AnswerRequest(
          requestId: 'cert_${q.hashCode}', originalMessage: q, language: bn ? 'bn' : 'en', requestedMode: 'offline'));
      expect(r.explanation.expand((e) => e.sourceIds).any((id) => id.startsWith('edu-board-1961-')), isTrue);
      final text = '${r.plainLanguageExplanation?.meaning} ${r.problemSummary?.identifiedIssue}'.toLowerCase();
      for (final wrong in ['mutation', 'khatian', 'real estate', 'নামজারি', 'খতিয়ান']) {
        expect(text, isNot(contains(wrong)));
      }
    });
  }

  test('land mutation questions still find the mutation answer', () {
    final hit = OfflineBank.instance!.lookup('My father died. How do I get the land mutated into my name?', isBangla: false);
    expect(hit?.intentId, 'mutation');
  });
}
