import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/features/conversation/legal_reasoning_indicator.dart';
import 'package:mylaws/features/conversation/thread_view.dart';
import 'package:mylaws/app/providers.dart';

void main() {
  group('LegalReasoningIndicator Widget Tests', () {
    Widget host({required bool bangla, bool still = false}) => MaterialApp(
          theme: AppTheme.lightTheme,
          builder: (context, child) => MediaQuery(
            data: MediaQuery.of(context).copyWith(disableAnimations: still),
            child: child!,
          ),
          home: Scaffold(
            body: SingleChildScrollView(child: LegalReasoningIndicator(isBangla: bangla, onStop: () {})),
          ),
        );

    testWidgets('All four steps show at once; only the current one is explained', (tester) async {
      await tester.pumpWidget(host(bangla: true));
      for (final title in [
        'প্রশ্নটি বোঝা হচ্ছে',
        'সংশ্লিষ্ট আইন খোঁজা হচ্ছে',
        'আইনের সাথে মিলিয়ে দেখা হচ্ছে',
        'করণীয় ধাপ সাজানো হচ্ছে',
      ]) {
        expect(find.text(title), findsOneWidget);
      }
      expect(find.text('আপনার ঘটনার জরুরি তথ্যগুলো চিহ্নিত করা হচ্ছে'), findsOneWidget);
      expect(find.text('কোথায় যাবেন, কী লাগবে: সহজ ভাষায়'), findsNothing);
      expect(find.byIcon(Icons.check_rounded), findsNothing);
    });

    testWidgets('Steps are ticked off in order, and a slow answer gets a note', (tester) async {
      await tester.pumpWidget(host(bangla: false));
      expect(find.text('Picking out the facts that matter'), findsOneWidget);

      await tester.pump(const Duration(milliseconds: 1400));
      expect(find.byIcon(Icons.check_rounded), findsOneWidget);
      expect(find.text('Searching the sections of Bangladesh law'), findsOneWidget);

      await tester.pump(const Duration(milliseconds: 2400));
      expect(find.byIcon(Icons.check_rounded), findsNWidgets(2));

      await tester.pump(const Duration(milliseconds: 4400));
      expect(find.byIcon(Icons.check_rounded), findsNWidgets(3));
      expect(find.text('Where to go and what to bring, in plain words'), findsOneWidget);
      expect(find.textContaining('a few more seconds'), findsNothing);

      // The last step stays current until the answer arrives.
      await tester.pump(const Duration(seconds: 7));
      expect(find.byIcon(Icons.check_rounded), findsNWidgets(3));
      expect(find.textContaining('a few more seconds'), findsOneWidget);
    });

    testWidgets('Fits a narrow phone with large text, and works with animations off', (tester) async {
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1;
      tester.platformDispatcher.textScaleFactorTestValue = 1.6;
      addTearDown(tester.view.reset);
      addTearDown(tester.platformDispatcher.clearAllTestValues);
      await tester.pumpWidget(host(bangla: true, still: true));
      await tester.pump(const Duration(seconds: 5));
      expect(tester.takeException(), isNull);
      expect(find.byIcon(Icons.check_rounded), findsNWidgets(2));
    });

    testWidgets('Stop button is displayed and invokes onStop callback',
        (tester) async {
      bool stopCalled = false;

      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: Scaffold(
            body: LegalReasoningIndicator(
              isBangla: true,
              onStop: () => stopCalled = true,
            ),
          ),
        ),
      );

      final stopIconFinder = find.byIcon(Icons.stop_circle_outlined);
      expect(stopIconFinder, findsOneWidget);

      await tester.tap(stopIconFinder);
      await tester.pump();

      expect(stopCalled, true);
    });

    testWidgets('Renders correctly under Dark Theme', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.darkTheme,
          home: const Scaffold(
            body: LegalReasoningIndicator(
              isBangla: true,
            ),
          ),
        ),
      );

      expect(find.text('প্রশ্নটি বোঝা হচ্ছে'), findsOneWidget);
    });

    testWidgets(
        'Integration into ThreadView: renders LegalReasoningIndicator when isWorking is true',
        (tester) async {
      bool stopped = false;

      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: Scaffold(
            body: ThreadView(
              messages: [
                ChatMessage(
                  id: 'msg_01',
                  role: 'user',
                  text: 'আমার বেতন বকেয়া রয়েছে',
                  timestamp: DateTime.now(),
                ),
              ],
              isWorking: true,
              isBangla: true,
              onStop: () => stopped = true,
            ),
          ),
        ),
      );

      // User bubble is rendered
      expect(find.text('আমার বেতন বকেয়া রয়েছে'), findsOneWidget);

      // LegalReasoningIndicator is rendered in place of the old simple indicator
      expect(find.byType(LegalReasoningIndicator), findsOneWidget);
      expect(find.text('প্রশ্নটি বোঝা হচ্ছে'), findsOneWidget);

      // Stop button inside indicator works in ThreadView
      await tester.tap(find.byIcon(Icons.stop_circle_outlined));
      await tester.pump();

      expect(stopped, true);
    });

    testWidgets(
        'Integration into ThreadView: does NOT render LegalReasoningIndicator when isWorking is false',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: Scaffold(
            body: ThreadView(
              messages: [
                ChatMessage(
                  id: 'msg_01',
                  role: 'user',
                  text: 'আমার বেতন বকেয়া রয়েছে',
                  timestamp: DateTime.now(),
                ),
              ],
              isWorking: false,
              isBangla: true,
              onStop: () {},
            ),
          ),
        ),
      );

      expect(find.byType(LegalReasoningIndicator), findsNothing);
    });
  });
}
