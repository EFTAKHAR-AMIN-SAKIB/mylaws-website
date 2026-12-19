import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/claim.dart';
import 'package:mylaws/features/answer/answer_card.dart';

/// Reported on a phone (2026-12-19): a saved conversation, opened later, showed the phone's current time
/// on every answer instead of when the answer came. The card now shows the message's saved time.
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
  });

  // 19 Dec 2026, 18:00 in Bangladesh (UTC+6).
  final now = DateTime.utc(2026, 12, 19, 12);

  group('formatTimestamp', () {
    test('today: the time only, in Bangladesh time', () {
      final at = DateTime.utc(2026, 12, 19, 10, 9); // 16:09 BD
      expect(AnswerCard.formatTimestamp(at, bangla: false, now: now), '4:09 PM');
      expect(AnswerCard.formatTimestamp(at, bangla: true, now: now), 'বিকাল 4:09');
    });

    test('another day: the date and the time', () {
      final at = DateTime.utc(2026, 12, 17, 3, 5); // 09:05 BD, 17 Dec
      expect(AnswerCard.formatTimestamp(at, bangla: false, now: now), '17 Dec, 9:05 AM');
      expect(AnswerCard.formatTimestamp(at, bangla: true, now: now), '17 ডিসেম্বর, সকাল 9:05');
    });

    test('another year: with the year', () {
      final at = DateTime.utc(2025, 12, 31, 16, 30); // 22:30 BD, 31 Dec 2025
      expect(AnswerCard.formatTimestamp(at, bangla: false, now: now), '31 Dec 2025, 10:30 PM');
    });

    test('the Bangladesh day decides "today", not the UTC day', () {
      // 19 Dec 20:30 UTC is 20 Dec 02:30 in Bangladesh: another day than "now" (19 Dec, 18:00 BD).
      final at = DateTime.utc(2026, 12, 19, 20, 30);
      expect(AnswerCard.formatTimestamp(at, bangla: false, now: now), '20 Dec, 2:30 AM');
    });
  });

  test('a saved message keeps the moment it was sent', () {
    final sent = DateTime.utc(2026, 12, 17, 10, 9);
    final msg = ChatMessage(id: 'm', role: 'assistant', text: 'x', timestamp: sent.toLocal());
    final json = msg.toJson();
    expect(json['timestamp'], endsWith('Z'));
    final back = ChatMessage.fromJson(json);
    expect(back.timestamp.isAtSameMomentAs(sent), isTrue);
  });

  testWidgets('an answer card from two days ago shows its own time, not the current time', (tester) async {
    final twoDaysAgo = DateTime.now().toUtc().subtract(const Duration(days: 2));
    final expected = AnswerCard.formatTimestamp(twoDaysAgo, bangla: false);
    final nowLabel = AnswerCard.formatTimestamp(DateTime.now(), bangla: false);
    expect(expected, isNot(nowLabel));

    await tester.pumpWidget(ProviderScope(
      child: MaterialApp(
        theme: AppTheme.lightTheme,
        home: Scaffold(
          body: SingleChildScrollView(
            child: AnswerCard(
              response: const AnswerResponse(
                schemaVersion: 1,
                answerId: 'a_time',
                caseId: 'c',
                turnId: 't',
                revision: 1,
                engineProvenance: ProcessingEngine.onlineMeta,
                outcome: Outcome.answered,
                status: 'completed',
                sourcePackVersion: 'test',
                plainLanguageExplanation: PlainLanguageExplanation(meaning: 'Your employer must pay within 7 working days.', whatToDoNext: ''),
                explanation: [Claim(text: 'x', sourceIds: [])],
              ),
              isBangla: false,
              timestamp: twoDaysAgo,
            ),
          ),
        ),
      ),
    ));
    await tester.pumpAndSettle();
    expect(find.text(expected), findsOneWidget);
    expect(find.text(nowLabel), findsNothing);
  });
}
