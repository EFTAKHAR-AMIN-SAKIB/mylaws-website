import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/fact.dart';
import 'package:mylaws/domain/repositories/answer_repository.dart';
import 'package:mylaws/domain/repositories/quota_repository.dart';
import 'package:mylaws/features/conversation/user_bubble.dart';

class _Answers implements AnswerRepository {
  final List<AnswerRequest> requests = [];
  final List<String> cancelled = [];
  Completer<void>? gate;

  @override
  Future<AnswerResponse> sendTurn(AnswerRequest request) async {
    requests.add(request);
    if (gate != null) await gate!.future;
    return AnswerResponse(
      schemaVersion: 1,
      answerId: 'a_${requests.length}',
      caseId: request.caseId ?? 'c',
      turnId: 't',
      revision: 1,
      engineProvenance: ProcessingEngine.offlineGuided,
      outcome: Outcome.answered,
      status: 'completed',
      sourcePackVersion: 'test',
      plainLanguageExplanation: PlainLanguageExplanation(
        meaning: 'answer to ${request.originalMessage}',
        userRightsAndOptions: const [],
        whatToDoNext: '',
      ),
    );
  }

  @override
  void cancel(String requestId) => cancelled.add(requestId);
}

class _Quota implements QuotaRepository {
  @override
  noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUp(() {
    SharedPreferences.setMockInitialValues({});
    ConversationNotifier.minWorkingTime = Duration.zero;
  });

  test('editing a question drops the answers after it and asks again with the new text', () async {
    final answers = _Answers();
    final n = ConversationNotifier(answers, _Quota());
    await n.sendNarrative('first question', language: 'en');
    await n.sendNarrative('second question', language: 'en');
    expect(n.state.messages.length, 4);

    final firstId = n.state.messages.first.id;
    await n.editAndResend(firstId, 'first question, corrected', language: 'en');

    expect(n.state.messages.map((m) => m.text).toList(),
        ['first question, corrected', 'answer to first question, corrected']);
    // The new request carries no history from the dropped turns.
    final last = answers.requests.last;
    expect(last.originalMessage, 'first question, corrected');
    expect(last.conversationHistory.map((t) => t['content']), ['first question, corrected']);
  });

  test('an answer to the server\'s question goes back as a fact, once, and the bubble shows only the choice', () async {
    final answers = _Answers();
    final n = ConversationNotifier(answers, _Quota());
    await n.sendNarrative('beton dey na', language: 'bn');
    const place = Fact(fieldId: 'workplace', value: 'private', status: FactStatus.userConfirmed, provenance: 'clarification_response');
    await n.sendNarrative('বেসরকারি প্রতিষ্ঠান', language: 'bn', facts: [place]);
    final last = answers.requests.last;
    expect(last.originalMessage, 'অতিরিক্ত নিশ্চিত তথ্য: বেসরকারি প্রতিষ্ঠান');
    expect(last.facts.map((f) => f.value), ['private']);
    expect(last.conversationHistory.map((t) => t['content']), ['beton dey na', 'answer to beton dey na']);
    expect(n.state.messages[2].text, 'বেসরকারি প্রতিষ্ঠান');
    // Changing one's mind replaces the fact.
    await n.sendNarrative('ইপিজেড', language: 'bn', facts: [
      const Fact(fieldId: 'workplace', value: 'epz', status: FactStatus.userConfirmed, provenance: 'clarification_response')
    ]);
    expect(answers.requests.last.facts.map((f) => f.value), ['epz']);
  });

  test('a reply that arrives after Stop or an edit is not added to the thread', () async {
    final answers = _Answers()..gate = Completer<void>();
    final n = ConversationNotifier(answers, _Quota());
    final pending = n.sendNarrative('question', language: 'en');
    n.stop();
    answers.gate!.complete();
    await pending;
    expect(n.state.messages.where((m) => m.role == 'assistant'), isEmpty);
    expect(answers.cancelled, hasLength(1));
  });

  testWidgets('tap a question, Edit, change it and Send', (tester) async {
    String? sent;
    await tester.pumpWidget(MaterialApp(
      theme: AppTheme.lightTheme,
      home: Scaffold(
        body: UserBubble(text: 'my wallet was stolen', isBangla: false, onEditSubmitted: (t) => sent = t),
      ),
    ));
    await tester.tap(find.text('my wallet was stolen'));
    await tester.pumpAndSettle();
    expect(find.text('Copy'), findsOneWidget);
    await tester.tap(find.byKey(const Key('user_bubble_edit')));
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(const Key('user_bubble_editor')), 'my phone was stolen');
    await tester.tap(find.byKey(const Key('user_bubble_send_edit')));
    await tester.pumpAndSettle();
    expect(sent, 'my phone was stolen');
    expect(find.byKey(const Key('user_bubble_editor')), findsNothing);
  });

  testWidgets('no Edit while an answer is being written', (tester) async {
    await tester.pumpWidget(MaterialApp(
      theme: AppTheme.lightTheme,
      home: const Scaffold(body: UserBubble(text: 'q', isBangla: false)),
    ));
    await tester.tap(find.text('q'));
    await tester.pumpAndSettle();
    expect(find.text('Copy'), findsOneWidget);
    expect(find.byKey(const Key('user_bubble_edit')), findsNothing);
  });
}
