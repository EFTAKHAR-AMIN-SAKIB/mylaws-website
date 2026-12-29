// The answer reads as one text: what to do first, then the law, without a second heading.
import 'package:flutter/material.dart' hide Intent;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/checklist_step.dart';
import 'package:mylaws/domain/models/claim.dart';
import 'package:mylaws/features/answer/answer_card.dart';
import 'package:mylaws/features/answer/answer_lead.dart';

import 'support/render.dart';

const _lead =
    'টাকা দেবেন না, আর কোনো বার্তা মুছবেন না। স্ক্রিনশট রেখে থানায় বা সাইবার ট্রাইব্যুনালে অভিযোগ করুন। দোষী ব্যক্তির কারাদণ্ড ও জরিমানা হতে পারে।';
const _law =
    'আইনের মতে: কারও ছবি দেখিয়ে ভয় দেখানো ও টাকা চাওয়া অপরাধ। সাইবার সুরক্ষা আইনের ধারা 25 অনুযায়ী ব্ল্যাকমেইলের জন্য শাস্তি আছে।\n\nপর্নোগ্রাফি নিয়ন্ত্রণ আইনের ধারা 8(2) ছবি ছড়িয়ে মানহানি করলে কাজে লাগে।';

AnswerResponse _answer({String lead = _lead, String law = _law, Intent intent = Intent.newIssue}) => AnswerResponse(
      answerId: 'a1',
      engineProvenance: ProcessingEngine.onlineMeta,
      outcome: Outcome.answered,
      intent: intent,
      status: 'completed',
      sourcePackVersion: 'test',
      problemSummary: ProblemSummary(identifiedIssue: 'ছবি দিয়ে ব্ল্যাকমেইল', understanding: lead),
      plainLanguageExplanation:
          PlainLanguageExplanation(meaning: law, userRightsAndOptions: const [], whatToDoNext: ''),
      explanation: [Claim(text: law, sourceIds: const ['penal-384', 'pornography-8'])],
      checklist: const [
        ChecklistStep(id: 's1', text: 'সব বার্তা ও ছবির স্ক্রিনশট রাখুন'),
        ChecklistStep(id: 's2', text: 'কাছের থানায় সাধারণ ডায়েরি করুন'),
      ],
    );

Widget _host(AnswerResponse a, {bool dark = false, bool animate = false, bool still = false}) => ProviderScope(
      child: MaterialApp(
        theme: dark ? AppTheme.darkTheme : AppTheme.lightTheme,
        builder: (context, child) =>
            MediaQuery(data: MediaQuery.of(context).copyWith(disableAnimations: still), child: child!),
        home: Scaffold(
          body: SafeArea(child: SingleChildScrollView(child: AnswerCard(response: a, isBangla: true, animate: animate))),
        ),
      ),
    );

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    await loadAppFonts();
    await LegalProvisionsCatalog.initialize();
  });

  test('what may open an answer', () {
    expect(AnswerLead.leads(_answer(), _lead, _law), isTrue);
    expect(AnswerLead.leads(_answer(intent: Intent.followUpExplain), _lead, _law), isFalse);
    // Older answers only repeated the question.
    expect(AnswerLead.leads(_answer(), 'আপনি বকেয়া মজুরি আদায়ের বিষয়ে জানতে চেয়েছেন।', _law), isFalse);
    expect(AnswerLead.leads(_answer(), _lead, '$_lead $_law'), isFalse);
    expect(AnswerLead.leads(_answer(), '', _law), isFalse);
  });

  test('the label goes, the words stay', () {
    expect(AnswerLead.withoutLabel('আইনের মতে: এটা অপরাধ।'), 'এটা অপরাধ।');
    expect(AnswerLead.withoutLabel('**আইনের মতে:** এটা অপরাধ।'), 'এটা অপরাধ।');
    expect(AnswerLead.withoutLabel('What the Law Says: it is a crime.'), 'it is a crime.');
    expect(AnswerLead.withoutLabel('আইনের মতে এটা অপরাধ।'), 'আইনের মতে এটা অপরাধ।');
  });

  for (final dark in [false, true]) {
    testWidgets('opening and law follow each other without a heading (${dark ? 'dark' : 'light'})', (tester) async {
      usePhone(tester);
      await tester.pumpWidget(_host(_answer(), dark: dark));
      await tester.pumpAndSettle();
      final lead = find.text(_lead, findRichText: true);
      final law = find.textContaining('কারও ছবি দেখিয়ে', findRichText: true);
      expect(lead, findsOneWidget);
      expect(law, findsWidgets);
      expect(tester.getTopLeft(law.first).dy, greaterThan(tester.getBottomLeft(lead).dy));
      expect(find.textContaining('আইনের মতে', findRichText: true), findsNothing);
      expect(tester.takeException(), isNull);
      await shoot(tester, 'answer-${dark ? 'dark' : 'light'}');
    });
  }

  testWidgets('the letters run through both, and with less motion everything is there at once', (tester) async {
    usePhone(tester);
    await tester.pumpWidget(_host(_answer(), animate: true));
    await tester.pump(const Duration(milliseconds: 60));
    expect(find.textContaining('▌', findRichText: true), findsOneWidget);
    expect(find.textContaining('কারও ছবি দেখিয়ে', findRichText: true), findsNothing);
    await tester.tap(find.byType(AnswerCard));
    await tester.pumpAndSettle();
    expect(find.text(_lead, findRichText: true), findsOneWidget);
    expect(find.textContaining('▌', findRichText: true), findsNothing);

    await tester.pumpWidget(const SizedBox());
    await tester.pumpWidget(_host(_answer(), animate: true, still: true));
    await tester.pump();
    expect(find.text(_lead, findRichText: true), findsOneWidget);
    expect(find.textContaining('▌', findRichText: true), findsNothing);
  });

  testWidgets('fits a small phone with large text', (tester) async {
    usePhone(tester, size: const Size(320, 640), textScale: 2);
    await tester.pumpWidget(_host(_answer()));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });
}
