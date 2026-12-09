import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/claim.dart';
import 'package:mylaws/features/answer/answer_card.dart';

/// Citizen round 4 (2026-12-08): the card shows only the main explanation, the sources and the checklist.
/// No topic line, no "understood" sentence, no headline, no rights list and no forum/time-limit chips: on the
/// phone these repeated the question or described laws unrelated to it (a certificate question got
/// Pornography Control Act rights).
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
  });

  AnswerResponse answer({required List<String> sources}) => AnswerResponse(
        schemaVersion: 1,
        answerId: 'a_layout',
        caseId: 'c',
        turnId: 't',
        revision: 1,
        engineProvenance: ProcessingEngine.onlineMeta,
        outcome: Outcome.answered,
        status: 'completed',
        sourcePackVersion: 'test',
        problemSummary: const ProblemSummary(
          identifiedIssue: 'বকেয়া বেতন আদায়ের উপায়',
          understanding: 'আপনার অনেক মাসের বেতন মালিক আটকে রেখেছে।',
        ),
        plainLanguageExplanation: const PlainLanguageExplanation(
          heading: 'ডিজিটাল কমার্স পরিচালনা নির্দেশিকা, 2021 (Clause 3.1.6)',
          meaning: 'লিখিতভাবে বকেয়া বেতন চান, না দিলে কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরে অভিযোগ করুন।',
          userRightsAndOptions: [
            'ডিজিটাল কমার্স পরিচালনা নির্দেশিকা, 2021 (Clause 3.1.6) অনুযায়ী প্রযোজ্য আইনি প্রতিকার ও সুরক্ষার অধিকার।',
            'সংশ্লিষ্ট বিধান: যৌতুক নিরোধ আইন, 2018 (Section 2) — সংজ্ঞা',
            'আবেদন/বিচার ফোরাম: শ্রম আদালত',
            'আইনি সময়সীমা: 12 months',
            'সরকারি জাতীয় আইনি সহায়তা সংস্থা (16699) থেকে বিনামূল্যে পরামর্শ গ্রহণের সুযোগ।',
          ],
          whatToDoNext: '',
        ),
        explanation: [Claim(text: 'x', sourceIds: sources)],
      );

  Future<void> pump(WidgetTester tester, AnswerResponse a) async {
    await tester.pumpWidget(ProviderScope(
      child: MaterialApp(
        theme: AppTheme.lightTheme,
        home: Scaffold(body: SingleChildScrollView(child: AnswerCard(response: a, isBangla: true))),
      ),
    ));
    await tester.pumpAndSettle();
  }

  testWidgets('no headline, topic line or understood sentence; the main explanation is shown', (tester) async {
    await pump(tester, answer(sources: ['labour-123']));
    expect(find.text('ডিজিটাল কমার্স পরিচালনা নির্দেশিকা, 2021 (Clause 3.1.6)'), findsNothing);
    expect(find.text('বকেয়া বেতন আদায়ের উপায়'), findsNothing);
    expect(find.text('আপনার অনেক মাসের বেতন মালিক আটকে রেখেছে।'), findsNothing);
    expect(find.textContaining('লিখিতভাবে বকেয়া বেতন চান', findRichText: true), findsOneWidget);
  });

  testWidgets('no rights list and no forum or time-limit chips', (tester) async {
    await pump(tester, answer(sources: ['labour-123']));
    expect(find.text('আপনার অধিকার ও উপায়'), findsNothing);
    expect(find.textContaining('সংশ্লিষ্ট বিধান'), findsNothing);
    expect(find.textContaining('16699'), findsNothing);
    expect(find.textContaining('কোথায় যাবেন', findRichText: true), findsNothing);
    expect(find.textContaining('শ্রম আদালত', findRichText: true), findsNothing);
  });
}
