import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:mylaws/core/services/legal_translation_service.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/data/remote/answer_regenerator.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/checklist_step.dart';
import 'package:mylaws/domain/models/claim.dart';
import 'package:mylaws/features/answer/answer_card.dart';

/// Citizen report (2026-12-07): "the translate button on the answer chat is not working properly".
/// The app only swapped phrases from a small on-device dictionary; a real answer is not in it, so the
/// "translated" answer came out half Bangla, half English. Now the answer is rewritten by the
/// website's /api/translate (as on the website), and offline nothing is word-swapped.

const _bnMeaning = 'আপনার বাড়িওয়ালা জামানতের টাকা ফেরত দিচ্ছেন না, এ বিষয়ে আইনগত প্রতিকার আছে।';
const _enMeaning = 'Your landlord is not returning the deposit; the law gives you a remedy.';

const _answer = AnswerResponse(
  answerId: 'ans_bn_translate',
  engineProvenance: ProcessingEngine.onlineMeta,
  outcome: Outcome.answered,
  status: 'completed',
  sourcePackVersion: 'test-pack',
  explanation: [Claim(text: _bnMeaning, sourceIds: ['rent-18'])],
  relevantSourceIds: ['rent-13'],
  plainLanguageExplanation: PlainLanguageExplanation(
    meaning: _bnMeaning,
    whatToDoNext: 'ভাড়ার রসিদ গুছিয়ে রাখুন।',
  ),
);

const _withSteps = AnswerResponse(
  answerId: 'ans_bn_steps',
  engineProvenance: ProcessingEngine.onlineMeta,
  outcome: Outcome.answered,
  status: 'completed',
  sourcePackVersion: 'test-pack',
  explanation: [Claim(text: _bnMeaning, sourceIds: ['rent-18'])],
  plainLanguageExplanation: PlainLanguageExplanation(
    meaning: _bnMeaning,
    whatToDoNext: 'ভাড়ার রসিদ গুছিয়ে রাখুন।',
  ),
  checklist: [
    ChecklistStep(id: 's1', text: 'ভাড়ার রসিদ সংগ্রহ করুন।', sourceIds: ['rent-18']),
    ChecklistStep(id: 's2', text: 'বাড়িওয়ালাকে লিখিত নোটিশ দিন।', sourceIds: ['rent-18']),
  ],
);

Future<void> _pump(WidgetTester tester, {Future<RegeneratedAnswer?> Function(bool)? onRegenerate}) {
  return tester.pumpWidget(ProviderScope(
    child: MaterialApp(
      theme: AppTheme.lightTheme,
      home: Scaffold(
        body: SingleChildScrollView(
          child: AnswerCard(response: _answer, isBangla: true, onRegenerate: onRegenerate),
        ),
      ),
    ),
  ));
}

bool _shows(String text) => find.textContaining(text, findRichText: true).evaluate().isNotEmpty;

void main() {
  testWidgets('online: the whole answer is shown in English as rewritten by the website', (tester) async {
    final calls = <bool>[];
    await _pump(tester, onRegenerate: (toBangla) async {
      calls.add(toBangla);
      return const RegeneratedAnswer(meaning: _enMeaning, whatToDoNext: 'Keep your rent receipts.');
    });
    expect(_shows(_bnMeaning), isTrue);

    await tester.tap(find.text('English'));
    await tester.pumpAndSettle();
    expect(calls, [false]);
    expect(_shows(_enMeaning), isTrue);
    expect(_shows(_bnMeaning), isFalse);

    // Back to Bangla and to English again: the fetched text is reused, no second request.
    await tester.tap(find.text('বাংলা'));
    await tester.pumpAndSettle();
    expect(_shows(_bnMeaning), isTrue);
    await tester.tap(find.text('English'));
    await tester.pumpAndSettle();
    expect(_shows(_enMeaning), isTrue);
    expect(calls, [false]);
  });

  testWidgets('offline: no half-Bangla, half-English text, and the citizen is told why', (tester) async {
    await _pump(tester, onRegenerate: (_) async => null);
    await tester.tap(find.text('English'));
    await tester.pumpAndSettle();

    // What the old word-swap produced for this answer must not appear.
    final wordSwapped = LegalTranslationService.translate(_bnMeaning, toBangla: false);
    expect(wordSwapped, isNot(_bnMeaning), reason: 'precondition: the old fallback changed the text');
    expect(_shows(wordSwapped), isFalse);
    expect(_shows(_bnMeaning), isTrue);
    expect(find.byType(SnackBar), findsOneWidget);
  });

  testWidgets('the checklist steps are translated with the answer', (tester) async {
    await tester.pumpWidget(ProviderScope(
      child: MaterialApp(
        theme: AppTheme.lightTheme,
        home: Scaffold(
          body: SingleChildScrollView(
            child: AnswerCard(
              response: _withSteps,
              isBangla: true,
              onRegenerate: (_) async => const RegeneratedAnswer(
                meaning: _enMeaning,
                whatToDoNext: 'Keep your rent receipts.',
                checklist: ['Collect the rent receipts.', 'Send a written notice to the landlord.'],
              ),
            ),
          ),
        ),
      ),
    ));
    await tester.tap(find.text('English'));
    await tester.pumpAndSettle();
    // Open the checklist.
    await tester.tap(find.textContaining('step by step'));
    await tester.pumpAndSettle();
    expect(_shows('Collect the rent receipts.'), isTrue);
    expect(_shows('ভাড়ার রসিদ সংগ্রহ করুন।'), isFalse);
  });

  testWidgets('when translation fails the card stays in its language (labels and text agree)', (tester) async {
    await _pump(tester, onRegenerate: (_) async => null);
    await tester.tap(find.text('English'));
    await tester.pumpAndSettle();
    // Still a Bangla card: its button still offers English.
    expect(find.text('English'), findsOneWidget);
    expect(_shows(_bnMeaning), isTrue);
  });

  test('translateIfKnown returns only whole known texts', () {
    expect(LegalTranslationService.translateIfKnown('অবিলম্বে ৯৯৯-এ কল করুন।', toBangla: false), 'Call 999 immediately.');
    expect(LegalTranslationService.translateIfKnown(_bnMeaning, toBangla: false), isNull);
    expect(LegalTranslationService.translateIfKnown(_enMeaning, toBangla: false), _enMeaning);
  });

  group('AnswerRegenerator', () {
    test('sends the exact texts on screen (faithful mode), not the question', () async {
      late Map<String, dynamic> sent;
      final client = MockClient((req) async {
        expect(req.url.path, '/api/translate');
        sent = jsonDecode(req.body) as Map<String, dynamic>;
        return http.Response(
          jsonEncode({
            'targetLang': 'en',
            'provenance': 'faithful_translation',
            'translated': {
              'meaning': _enMeaning,
              'whatToDoNext': 'Keep your rent receipts.',
              'checklist': ['Collect the rent receipts.', 'Send a written notice to the landlord.'],
            },
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      });
      final r = AnswerRegenerator(OnlineApiClient(baseUrl: 'https://api.test', client: client));
      final out = await r.regenerate(question: 'বাড়িওয়ালা জামানত ফেরত দিচ্ছে না', toBangla: false, answer: _withSteps);
      expect(sent['targetLang'], 'en');
      expect(sent.containsKey('question'), isFalse);
      final texts = sent['texts'] as Map<String, dynamic>;
      expect(texts['meaning'], _bnMeaning);
      expect(texts['whatToDoNext'], 'ভাড়ার রসিদ গুছিয়ে রাখুন।');
      expect(texts['checklist'], ['ভাড়ার রসিদ সংগ্রহ করুন।', 'বাড়িওয়ালাকে লিখিত নোটিশ দিন।']);
      expect(out?.meaning, _enMeaning);
      expect(out?.checklist, hasLength(2));
    });

    test('a server error or no connection gives null (the card keeps the original text)', () async {
      final down = AnswerRegenerator(OnlineApiClient(
        baseUrl: 'https://api.test',
        client: MockClient((_) async => http.Response('{"error":"x"}', 500)),
      ));
      expect(await down.regenerate(question: 'q', toBangla: false, answer: _answer), isNull);
      final offline = AnswerRegenerator(OnlineApiClient(
        baseUrl: 'https://api.test',
        client: MockClient((_) async => throw http.ClientException('no network')),
      ));
      expect(await offline.regenerate(question: 'q', toBangla: false, answer: _answer), isNull);
    });
  });
}
