import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/claim.dart';
import 'package:mylaws/features/answer/answer_card.dart';

/// Citizen round 3 (2026-12-07): the generic online answer put a law name as the headline
/// ("ডিজিটাল কমার্স পরিচালনা নির্দেশিকা, 2021 (Clause 3.1.6)") and section-only lines in the rights list. The card
/// shows a topic line, plain rights, and "where to go" / "time limit" as small facts instead.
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

  testWidgets('a law name is not the headline; the topic and the understood sentence are', (tester) async {
    await pump(tester, answer(sources: ['labour-123']));
    expect(find.text('ডিজিটাল কমার্স পরিচালনা নির্দেশিকা, 2021 (Clause 3.1.6)'), findsNothing);
    expect(find.text('বকেয়া বেতন আদায়ের উপায়'), findsOneWidget);
    expect(find.text('আপনার অনেক মাসের বেতন মালিক আটকে রেখেছে।'), findsOneWidget);
  });

  testWidgets('section-only rights are left out; plain rights stay; forum and time limit become facts',
      (tester) async {
    await pump(tester, answer(sources: ['labour-123']));
    expect(find.textContaining('সংশ্লিষ্ট বিধান'), findsNothing);
    expect(find.textContaining('প্রযোজ্য আইনি প্রতিকার ও সুরক্ষার অধিকার'), findsNothing);
    expect(find.textContaining('সরকারি জাতীয় আইনি সহায়তা সংস্থা (16699)'), findsOneWidget);
    expect(find.textContaining('কোথায় যাবেন', findRichText: true), findsOneWidget);
    expect(find.textContaining('শ্রম আদালত', findRichText: true), findsOneWidget);
    expect(find.textContaining('সময়সীমা', findRichText: true), findsOneWidget);
  });

  testWidgets('with no cited section, no forum or time limit is shown (they would describe an unrelated law)',
      (tester) async {
    await pump(tester, answer(sources: const []));
    expect(find.textContaining('কোথায় যাবেন', findRichText: true), findsNothing);
    expect(find.textContaining('শ্রম আদালত', findRichText: true), findsNothing);
  });

  testWidgets('the server spelling of য় (one code point, U+09DF) is filtered too', (tester) async {
    // Seen on the phone 2026-12-07: "… (Section 133) অনুযায়ী প্রযোজ্য …" stayed in the list because the server
    // writes য় as U+09DF and the card's filter used য + nukta.
    const yo = '\u09DF';
    final a = answer(sources: ['labour-133']);
    final server = AnswerResponse(
      schemaVersion: a.schemaVersion,
      answerId: a.answerId,
      caseId: a.caseId,
      turnId: a.turnId,
      revision: a.revision,
      engineProvenance: a.engineProvenance,
      outcome: a.outcome,
      status: a.status,
      sourcePackVersion: a.sourcePackVersion,
      problemSummary: a.problemSummary,
      plainLanguageExplanation: const PlainLanguageExplanation(
        heading: '',
        meaning: 'লিখিতভাবে বকেয়া বেতন চান।',
        userRightsAndOptions: [
          'বাংলাদেশ শ্রম আইন, 2006 (Section 133) অনুযা$yoী প্রযোজ্য আইনি প্রতিকার ও সুরক্ষার অধিকার।',
          'আইনি সম$yoসীমা: 12 months',
          'সরকারি জাতী$yo আইনি সহা$yoতা সংস্থা (16699) থেকে বিনামূল্যে পরামর্শ গ্রহণের সুযোগ।',
        ],
        whatToDoNext: '',
      ),
      explanation: a.explanation,
    );
    await pump(tester, server);
    expect(find.textContaining('Section 133'), findsNothing);
    expect(find.textContaining('16699'), findsOneWidget);
    expect(find.textContaining('12 months', findRichText: true), findsOneWidget);
  });
}
