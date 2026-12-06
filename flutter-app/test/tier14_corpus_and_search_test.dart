import 'dart:convert';
import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('Tier 14 Corpus (115 Acts / 1,736 Provisions) & Hybrid Search', () {
    setUpAll(() async {
      await LegalProvisionsCatalog.initialize();
    });

    test('Loads full Tier 14 corpus assets (1,736+ entries) and preserves test baselines', () {
      expect(LegalProvisionsCatalog.isCorpusLoaded, isTrue);
      expect(LegalProvisionsCatalog.corpusCount, greaterThanOrEqualTo(1736));

      final t66 = LegalProvisionsCatalog.getById('telecom-66');
      expect(t66, isNotNull);
      expect(t66!.actNameBn, contains('বাংলাদেশ টেলিযোগাযোগ নিয়ন্ত্রণ আইন, ২০০১'));
      expect(t66.title, contains('টেলিফোনে আপত্তিকর'));

      final crpc46a = LegalProvisionsCatalog.getById('crpc-46a');
      expect(crpc46a, isNotNull);
      expect(crpc46a!.modelDigestBn, isNotEmpty);
      expect(crpc46a.neighbors, isNotEmpty);
    });

    test('Retrieves CrPC 2026 arrest safeguards for inflected Bangla query via stemmer & BM25F', () {
      final results = LegalProvisionsCatalog.searchProvisions(
        'পুলিশ বিনা পরোয়ানায় গ্রেপ্তার করলে পরিবারের জানার অধিকার ও ৪৬এ ধারা কী?',
        limit: 4,
      );
      expect(results, isNotEmpty);
      expect(
        results.any((r) => r.id == 'crpc-46a' || r.id == 'crpc-54'),
        isTrue,
      );
    });

    test('Retrieves Tier 7-14 statutes: Gambling 2026, Deposit Protection 2026, Legal Aid 2026', () {
      final gambling = LegalProvisionsCatalog.searchProvisions('অনলাইন বেটিং জুয়া শাস্তি', limit: 3);
      expect(gambling.any((r) => r.id.startsWith('gambling-')), isTrue);

      final deposit = LegalProvisionsCatalog.searchProvisions('ব্যাংক দেউলিয়া হলে আমানত সুরক্ষা ২ লাখ টাকা', limit: 3);
      expect(deposit.any((r) => r.id.startsWith('dep-protect-')), isTrue);

      final aid = LegalProvisionsCatalog.searchProvisions('লিগ্যাল এইড বাধ্যতামূলক মেডিয়েশন ২১বি', limit: 3);
      expect(aid.any((r) => r.id.startsWith('legalaid-')), isTrue);
    });

    test('OfflineLegalInferenceEngine produces warm grounded guidance with neighbors for Tier 14', () async {
      final response = await OfflineLegalInferenceEngine.generateOfflineAnswer(
        const AnswerRequest(
          requestId: 'req_tier14_offline_01',
          originalMessage: 'পুলিশ গ্রেপ্তার করলে ২৪ ঘণ্টার মধ্যে পরিবারকে জানানো ও ৪৬এ ধারার নিয়ম কী?',
          language: 'bn',
          requestedMode: 'offline',
        ),
      );

      expect(response.outcome, Outcome.answered);
      // The answer names the corpus actually bundled (assets/corpus/version.json), not a hard-coded label.
      final bundled = jsonDecode(File('assets/corpus/version.json').readAsStringSync()) as Map<String, dynamic>;
      expect(response.sourcePackVersion, bundled['corpusVersion']);
      expect(response.explanation, isNotEmpty);
      expect(response.plainLanguageExplanation?.meaning, contains('**'));
      expect(response.checklist.length, greaterThanOrEqualTo(3));
    });
  });
}
