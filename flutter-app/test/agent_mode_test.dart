import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/app/app.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/data/fixtures/demo_fixture_adapter.dart';
import 'package:mylaws/data/remote/agent_service.dart';
import 'package:mylaws/domain/agent/agent_talk.dart';
import 'package:mylaws/domain/repositories/auth_repository.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';
import 'package:mylaws/features/agent/agent_controller.dart';
import 'package:mylaws/features/agent/case_file_sheet.dart';
import 'package:mylaws/features/agent/agent_work.dart';
import 'package:mylaws/features/conversation/composer.dart';
import 'package:mylaws/features/downloads/downloads_screen.dart';
import 'package:mylaws/features/drafts/draft_editor_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'support/fake_agent.dart';
import 'support/render.dart';

const _question = 'মালিক তিন মাসের বেতন দিচ্ছে না';
const _answer =
    'মজুরিকাল শেষ হওয়ার ৭ কর্মদিবসের মধ্যে বেতন দেওয়ার কথা। এটা ধারা ১২৩-এ আছে।\n\n- নিয়োগপত্র খুঁজে রাখুন\n- কত টাকা বাকি, লিখে রাখুন\n\nকবে থেকে বেতন বাকি?';
const _notes = AgentCall(id: 'n1', name: AgentTools.updateCase, args: {
  'title': 'বকেয়া বেতন',
  'facts': [
    {'label': 'সমস্যা', 'value': 'তিন মাসের বেতন বাকি'}
  ],
  'papers': [
    {'name': 'নিয়োগপত্র', 'have': false}
  ],
  'dates': [
    {'what': 'সবশেষ বেতন', 'when': '10 সেপ্টেম্বর'}
  ],
  'next_steps': ['মালিককে লিখিতভাবে জানান'],
  'quick_replies': ['কী কী কাগজ লাগবে?', 'দরখাস্ত তৈরি করে দিন'],
});
const _apply = AgentCall(id: 'p1', name: AgentTools.prepareApplication, args: {
  'type': 'dife',
  'values': [
    {'key': 'name', 'value': 'রহিম'}
  ]
});

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('the controller', () {
    late FakeAgentService service;
    late AgentController agent;
    final now = DateTime.parse(agentFixture['now'] as String);
    Future<void> tick() => Future<void>.delayed(Duration.zero);
    setUp(() => agent = AgentController(service = FakeAgentService(), clock: () => now));
    List<WorkKind> work() => [for (final w in agent.state.work) w.kind];

    test('each step on screen is a step that is really running', () async {
      expect(agent.send(_question, language: 'bn'), isTrue);
      expect(agent.send('আবার', language: 'bn'), isFalse, reason: 'one answer at a time');
      await tick();
      expect(service.searches.single.$1, _question);
      expect(work(), [WorkKind.search]);
      expect(agent.state.work.single.status, WorkStatus.running);

      service.searches.last.$2.complete(lawFind());
      await tick();
      expect(work(), [WorkKind.search, WorkKind.think]);
      expect(agent.state.work.first.lawIds, [for (final p in agentSections) p.id]);

      service.reply('', [_apply]);
      await tick();
      expect(work(), [WorkKind.search, WorkKind.application, WorkKind.think]);
      expect(agent.state.file.application!.values['name'], 'রহিম');

      service.reply(_answer);
      await tick();
      final answer = agent.state.entries.last as AnswerEntry;
      expect(agent.state.working, isFalse);
      expect(answer.used, ['labour-123']);
      expect(answer.doubts, isEmpty);
      expect([for (final w in answer.work) w.kind], [WorkKind.search, WorkKind.application]);

      expect(agent.state.noting, isTrue);
      expect(service.rounds.last.$2, isTrue, reason: 'the notes are their own round');
      service.reply('', [_notes]);
      await tick();
      expect(agent.state.noting, isFalse);
      expect(agent.state.file.title, 'বকেয়া বেতন');
      expect(agent.state.file.asks, hasLength(2));
    });

    test('a figure that is in no source is sent back once', () async {
      agent.send(_question, language: 'bn');
      await tick();
      service.searches.last.$2.complete(lawFind());
      await tick();
      service.reply('মালিকের ৭৭,০০০ টাকা জরিমানা হবে।');
      await tick();
      expect(work().last, WorkKind.recheck);
      expect(agent.state.entries, hasLength(1), reason: 'the draft is not shown');
      expect((service.rounds.last.$1.last as UserTurn).text, contains('77000'));
      service.reply(_answer);
      await tick();
      expect((agent.state.entries.last as AnswerEntry).work.last.status, WorkStatus.done);
    });

    test('stop leaves the question, and the late answer is ignored', () async {
      agent.send(_question, language: 'bn');
      await tick();
      agent.stop();
      expect(agent.state.problem, 'stopped');
      service.searches.last.$2.complete(lawFind());
      await tick();
      expect(service.rounds, isEmpty);
      expect(agent.state.entries, hasLength(1));
      agent.retry();
      await tick();
      expect(service.searches, hasLength(2));
    });

    test('a deleted talk stays deleted when notes come late', () async {
      agent.send('হ্যালো', language: 'bn');
      await tick();
      service.reply('বলুন।');
      await tick();
      agent.clear();
      service.reply('', [_notes]);
      await tick();
      expect(agent.state.file.itemCount, 0);
      expect(agent.state.entries, isEmpty);
    });

    test('no internet is said at once; a limit keeps its name', () async {
      agent.send(_question, language: 'bn');
      await tick();
      service.searches.last.$2.completeError(const AgentException('offline'));
      await tick();
      expect(agent.state.problem, 'offline');
      expect(service.rounds, isEmpty);
      agent.retry();
      await tick();
      service.searches.last.$2.complete(lawFind());
      await tick();
      service.rounds.last.$3.completeError(const AgentException('agent_daily_limit'));
      await tick();
      expect(agent.state.problem, 'agent_daily_limit');
    });

    test('what is typed into the application stays on the phone', () async {
      agent.send(_question, language: 'bn');
      await tick();
      service.searches.last.$2.complete(lawFind());
      await tick();
      service.reply('', [_apply]);
      await tick();
      service.reply(_answer);
      await tick();
      service.reply('');
      await tick();
      agent.fillApplication('contact', '01799999999');
      expect(agent.state.file.application!.values['contact'], '01799999999');
      agent.send('এরপর কী করব এখন?', language: 'bn');
      await tick();
      final sent = jsonEncode([for (final t in service.rounds.last.$1) t.toJson()]);
      expect(sent, isNot(contains('01799999999')));
      expect(sent, contains('is now filled in on the application'));
    });

    test('danger shows the emergency number before any answer', () {
      agent.send('এখন আমাকে মারছে', language: 'bn');
      expect(agent.state.urgent, 'danger');
    });
  });

  group('on a small phone', () {
    setUpAll(loadAppFonts);

    Future<(FakeAgentService, ProviderContainer)> open(WidgetTester tester,
        {bool dark = false, double scale = 1, String lang = 'bn', AuthUser? user}) async {
      usePhone(tester, textScale: scale);
      SharedPreferences.setMockInitialValues({});
      final demo =
          DemoFixtureAdapter(readFixture: (f) => File('contract/fixtures/$f').readAsString());
      await demo.updateSettings(
          UserSettings(appLanguage: lang, themeMode: dark ? AppThemeMode.dark : AppThemeMode.light));
      final service = FakeAgentService();
      final container = ProviderContainer(overrides: [
        settingsRepositoryProvider.overrideWithValue(demo),
        authRepositoryProvider.overrideWithValue(demo),
        quotaRepositoryProvider.overrideWithValue(demo),
        answerRepositoryProvider.overrideWithValue(demo),
        draftRepositoryProvider.overrideWithValue(demo),
        authStateProvider.overrideWith((_) => Stream.value(user ?? const AuthUser(uid: 'u1'))),
        agentServiceProvider.overrideWithValue(service),
      ]);
      addTearDown(container.dispose);
      await tester.runAsync(() => container.read(bundledCorpusInfoProvider.future));
      await tester.runAsync(() => container.read(packStateProvider.future));
      await tester.pumpWidget(UncontrolledProviderScope(container: container, child: const MyLawsApp()));
      await tester.pump(const Duration(seconds: 1));
      await tester.pump(const Duration(seconds: 1));
      await tester.tap(find.byKey(const Key('mode_agent')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 1200));
      return (service, container);
    }

    Future<void> wait(WidgetTester tester, [int ms = 900]) async {
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pump(Duration(milliseconds: ms));
    }

    for (final (lang, dark, scale) in [('bn', false, 1.0), ('bn', true, 1.0), ('en', false, 1.0), ('bn', false, 2.0)]) {
      final tag = 'agent-$lang-${dark ? 'dark' : 'light'}-$scale';
      testWidgets('from the first words to the case file: $tag', (tester) async {
        final (service, container) = await open(tester, dark: dark, scale: scale, lang: lang);
        Future<void> look(String name) async {
          expect(tester.takeException(), isNull, reason: name);
          await shoot(tester, '$tag/$name');
        }

        await look('1-start');
        container.read(agentProvider.notifier).send(_question, language: lang);
        await wait(tester);
        await look('2-searching');
        service.searches.last.$2.complete(lawFind());
        await wait(tester);
        await look('3-found');
        service.reply('', [_apply]);
        await wait(tester);
        await look('4-application');
        service.reply(_answer);
        await wait(tester);
        await look('5-answer');
        service.reply('', [_notes]);
        await wait(tester);
        await look('6-file-written');
        expect(find.byType(AgentChip), findsNWidgets(2));

        final fold = find.byKey(const Key('agent_work_fold'));
        await tester.ensureVisible(fold);
        await tester.tap(fold);
        await wait(tester);
        await look('7-work-open');

        await tester.tap(find.byKey(const Key('agent_case_bar')));
        await wait(tester);
        await look('8-case-file');
        final sheet = find.descendant(of: find.byType(CaseFileView), matching: find.byType(Scrollable)).first;
        await tester.drag(sheet, const Offset(0, -520));
        await wait(tester);
        await look('9-case-file-more');
        await tester.scrollUntilVisible(find.byKey(const Key('agent_case_delete')), 300, scrollable: sheet);
        await wait(tester);
        await look('10-case-file-end');
        await tester.ensureVisible(find.byKey(const Key('agent_open_application')));
        await tester.pump();
        await tester.tap(find.byKey(const Key('agent_open_application')));
        await wait(tester);
        await wait(tester);
        expect(find.byType(DraftEditorScreen), findsOneWidget);
        expect(tester.takeException(), isNull);
      });
    }

    testWidgets('a guest is asked to sign in, and chat stays one tap away', (tester) async {
      await open(tester, user: const AuthUser(uid: 'g', isGuest: true));
      expect(find.byKey(const Key('agent_sign_in')), findsOneWidget);
      await shoot(tester, 'agent-guest');
      await tester.tap(find.byKey(const Key('mode_chat')));
      await wait(tester);
      expect(find.byKey(const Key('agent_sign_in')), findsNothing);
      expect(tester.takeException(), isNull);
    });

    testWidgets('steps, reply buttons and the keyboard never cover the end of the talk', (tester) async {
      final (service, container) = await open(tester);
      final agent = container.read(agentProvider.notifier);
      double top(Finder f) => tester.getTopLeft(f).dy;
      double end(Finder f) => tester.getBottomLeft(f).dy;

      agent.send(_question, language: 'bn');
      await wait(tester);
      service.searches.last.$2.complete(lawFind());
      await wait(tester);
      service.reply(_answer);
      await wait(tester);
      service.reply('', [_notes]);
      await wait(tester);

      const second = 'এরপর আমি কী কী করব, একটু বুঝিয়ে বলুন';
      agent.send(second, language: 'bn');
      await wait(tester);
      service.reply('', [_apply]);
      await wait(tester);
      await wait(tester);
      final writer = find.byType(Composer);
      expect(end(find.byType(AgentWork)), lessThanOrEqualTo(top(writer)), reason: 'the step at work is in sight');

      service.reply('নিয়োগপত্র আর বেতনের কাগজ খুঁজে রাখুন।');
      await wait(tester);
      service.reply('', [_notes]);
      await wait(tester);
      await wait(tester);
      final chip = find.byType(AgentChip).last;
      expect(end(chip), lessThanOrEqualTo(top(writer)), reason: 'the reply buttons are in sight');

      tester.view.viewInsets = const FakeViewPadding(bottom: 500);
      await wait(tester);
      expect(end(chip), lessThanOrEqualTo(top(writer)), reason: 'the end moves up with it');
      tester.view.viewInsets = FakeViewPadding.zero;
      await wait(tester);

      // Someone who scrolled up to read is left where they are.
      final talk = find.ancestor(of: find.text(second), matching: find.byType(SingleChildScrollView)).first;
      await tester.drag(talk, const Offset(0, 300));
      await wait(tester);
      final before = top(find.text(_question));
      tester.view.viewInsets = const FakeViewPadding(bottom: 500);
      await wait(tester);
      tester.view.viewInsets = FakeViewPadding.zero;
      await wait(tester);
      expect(top(find.text(_question)), moreOrLessEquals(before, epsilon: 2));
      expect(tester.takeException(), isNull);
    });

    testWidgets('urgent help and no internet', (tester) async {
      final (service, container) = await open(tester);
      container.read(agentProvider.notifier).send('এখন আমাকে মারছে, বাঁচান', language: 'bn');
      await wait(tester);
      service.searches.last.$2.completeError(const AgentException('offline'));
      await wait(tester);
      expect(find.textContaining('999'), findsWidgets);
      await shoot(tester, 'agent-urgent-offline');
      expect(tester.takeException(), isNull);
    });
  });
}

