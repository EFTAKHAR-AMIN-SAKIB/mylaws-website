import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/services/saved_conversation_service.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/features/library/saved_conversations_screen.dart';

/// Builds a conversation the way the app does: from what the citizen actually typed.
ConversationState _conversation(String caseId, String question, String answer,
    {int extraTurns = 0}) {
  final now = DateTime(2026, 12, 1, 10);
  return ConversationState(
    caseId: caseId,
    messages: [
      ChatMessage(
          id: '$caseId-u', role: 'user', text: question, timestamp: now),
      ChatMessage(
          id: '$caseId-a', role: 'assistant', text: answer, timestamp: now),
      for (var i = 0; i < extraTurns; i++)
        ChatMessage(
          id: '$caseId-x$i',
          role: i.isEven ? 'user' : 'assistant',
          text: 'turn $i',
          timestamp: now,
        ),
    ],
  );
}

Widget _app() => ProviderScope(
      child: MaterialApp(
        theme: AppTheme.lightTheme,
        home: const SavedConversationsScreen(),
      ),
    );

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    SavedConversationService.resetCacheForTest();
  });

  group('SavedConversationService', () {
    test(
        'starts with an empty history for a new user (no invented sample cases)',
        () async {
      final list = await SavedConversationService.getConversations();
      expect(list, isEmpty);
    });

    test('persists and updates conversation state', () async {
      await SavedConversationService.saveConversation(
        _conversation('test_case_999', 'জমি খারিজের আবেদন কীভাবে করতে হয়?',
            'ই-নামজারি সেবার মাধ্যমে অনলাইনে আবেদন করতে হয়।'),
      );

      // Read back from storage, not from the in-memory cache.
      SavedConversationService.resetCacheForTest();
      final updated = await SavedConversationService.getConversations();

      expect(updated.length, 1);
      final saved = updated.single;
      expect(saved.id, 'test_case_999');
      expect(saved.title, contains('জমি খারিজের'));
      expect(saved.turnCount, 2);
    });

    test('deleteAll removes every conversation from storage', () async {
      for (final id in ['a', 'b']) {
        await SavedConversationService.saveConversation(
            _conversation(id, 'Question $id', 'Answer $id'));
      }
      await SavedConversationService.deleteAll();
      SavedConversationService.resetCacheForTest();
      expect(await SavedConversationService.getConversations(), isEmpty);
    });

    test('a long question is cut at a word, never inside one', () async {
      final question = List.filled(40, 'নামজারি').join(' ');
      await SavedConversationService.saveConversation(
          _conversation('long', question, 'Answer'));
      final title =
          (await SavedConversationService.getConversations()).single.title;
      expect(title, endsWith('নামজারি...'));
      expect(title.length, lessThanOrEqualTo(123));
    });

    test('deletes a conversation by id', () async {
      await SavedConversationService.saveConversation(
        _conversation('a', 'Question A about wages', 'Answer A'),
      );
      await SavedConversationService.saveConversation(
        _conversation('b', 'Question B about land', 'Answer B'),
      );

      await SavedConversationService.deleteConversation('a');
      SavedConversationService.resetCacheForTest();
      final afterDelete = await SavedConversationService.getConversations();

      expect(afterDelete.map((c) => c.id), ['b']);
    });
  });

  group('SavedConversationsScreen', () {
    testWidgets('a new user sees an empty state, not sample conversations',
        (tester) async {
      await tester.pumpWidget(_app());
      await tester.pumpAndSettle();

      expect(find.text('Saved conversations'), findsOneWidget);
      expect(
          find.byKey(const Key('saved_conversations_empty')), findsOneWidget);
      expect(find.text('No saved conversations yet'), findsOneWidget);
      expect(find.text('Start a new conversation'), findsOneWidget);
      expect(find.byType(Card), findsNothing);
      // The removed fixture titles must never come back.
      expect(find.text('মোবাইল ফোন হারানোর সাধারণ ডায়েরি (GD)'), findsNothing);
      expect(find.text('বকেয়া বেতন ও শ্রম আদালত অভিযোগ'), findsNothing);
    });

    testWidgets('renders the user\'s own saved conversations', (tester) async {
      await tester.runAsync(() async {
        await SavedConversationService.saveConversation(
          _conversation('gd', 'আমার মোবাইল হারিয়েছে, জিডি করব কীভাবে?',
              'থানায় জিডি করা যায়।',
              extraTurns: 2),
        );
        await SavedConversationService.saveConversation(
          _conversation(
              'wage',
              'মালিক তিন মাসের বেতন দিচ্ছে না, শ্রম আদালতে যাব?',
              'শ্রম আদালতে মামলা করা যায়।'),
        );
      });

      await tester.pumpWidget(_app());
      await tester.pumpAndSettle();

      expect(find.byType(TextField), findsOneWidget);
      expect(find.text('Search conversations...'), findsOneWidget);
      expect(find.byType(Card), findsNWidgets(2));
      expect(
          find.text('আমার মোবাইল হারিয়েছে, জিডি করব কীভাবে?'), findsOneWidget);
      expect(find.text('4 messages'), findsOneWidget);
      expect(find.text('2 messages'), findsOneWidget);
    });

    testWidgets('live search filters conversations and can be cleared',
        (tester) async {
      await tester.runAsync(() async {
        await SavedConversationService.saveConversation(
          _conversation('gd', 'মোবাইল হারানোর জিডি', 'থানায় জিডি করা যায়।'),
        );
        await SavedConversationService.saveConversation(
          _conversation('wage', 'বকেয়া বেতন ও শ্রম আদালত',
              'শ্রম আদালতে মামলা করা যায়।'),
        );
      });

      await tester.pumpWidget(_app());
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'শ্রম');
      await tester.pumpAndSettle();
      expect(find.text('বকেয়া বেতন ও শ্রম আদালত'), findsOneWidget);
      expect(find.text('মোবাইল হারানোর জিডি'), findsNothing);

      await tester.enterText(find.byType(TextField), 'zzz-not-there');
      await tester.pumpAndSettle();
      expect(find.byKey(const Key('saved_conversations_no_results')),
          findsOneWidget);
      expect(find.byKey(const Key('saved_conversations_empty')), findsNothing);

      await tester.tap(find.byIcon(Icons.clear));
      await tester.pumpAndSettle();
      expect(find.text('মোবাইল হারানোর জিডি'), findsOneWidget);
      expect(find.text('বকেয়া বেতন ও শ্রম আদালত'), findsOneWidget);
    });
  });
}
