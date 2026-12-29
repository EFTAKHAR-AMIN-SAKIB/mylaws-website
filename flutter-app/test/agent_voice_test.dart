// Speaking with the agent: the rules of the call, and what the screen shows while it runs.
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/app/app.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/services/agent_audio.dart';
import 'package:mylaws/data/fixtures/demo_fixture_adapter.dart';
import 'package:mylaws/data/remote/agent_service.dart';
import 'package:mylaws/data/remote/live_client.dart';
import 'package:mylaws/domain/agent/agent_talk.dart';
import 'package:mylaws/domain/repositories/auth_repository.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';
import 'package:mylaws/features/agent/agent_controller.dart';
import 'package:mylaws/features/agent/voice_stage.dart';
import 'package:mylaws/features/downloads/downloads_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'support/fake_agent.dart';
import 'support/render.dart';

const _find = AgentCall(id: 'f1', name: AgentTools.findLaw, args: {'problem': 'বেতন', 'legal_words': 'মজুরি'});
const _answer = 'সাত কর্মদিবসের মধ্যে বেতন দেওয়ার কথা, ধারা ১২৩-এ আছে। কত মাসের বেতন বাকি?';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('the call', () {
    late FakeAgentService service;
    late FakeAudio audio;
    late AgentController agent;
    final lines = <FakeLine>[];
    FakeLine line() => lines.last;
    Future<void> tick() => Future<void>.delayed(const Duration(milliseconds: 5));

    setUp(() {
      lines.clear();
      service = FakeAgentService();
      audio = FakeAudio();
      agent = AgentController(service, audio: () => audio, openLine: (pass, on, {handle}) {
        lines.add(FakeLine(pass, on, handle: handle));
        return lines.last;
      });
    });
    tearDown(() => agent.dispose());

    Future<void> start() async {
      await agent.talk(language: 'bn');
      line().tell(const LiveReady());
    }

    test('a refused microphone uses up no talk, and writing still works', () async {
      audio.answer = MicStart.blocked;
      await agent.talk(language: 'bn');
      expect(service.calls, 0);
      expect(agent.state.call, CallPhase.none);
      expect(agent.state.problem, 'mic_blocked');
      expect(agent.send('বেতন দিচ্ছে না', language: 'bn'), isTrue);
    });

    test('the limit of spoken talks is said as such, and the microphone is let go', () async {
      service.noCall = const AgentException('agent_daily_limit');
      await agent.talk(language: 'bn');
      expect(agent.state.problem, 'voice_limit');
      expect(audio.closed, isTrue);
      expect(lines, isEmpty);
    });

    test('from the greeting to an answer with its law', () async {
      await start();
      expect(line().connected, isTrue);
      expect(line().texts.single, contains('Greet'));
      line().agent('আসসালামু আলাইকুম।');
      expect(audio.played, 1);
      expect(agent.state.activity, CallActivity.speaking);
      line().agent('কী হয়েছে?');
      line().tell(const LiveTurnDone());
      audio.finish();
      expect(agent.state.entries.single.text, 'আসসালামু আলাইকুম। কী হয়েছে?');
      expect(agent.state.entries.single.open, isFalse);
      expect(agent.state.activity, CallActivity.listening);

      audio.onSound!(Uint8List(8), 0.2);
      expect(line().sounds, 1);
      line().person('মালিক ');
      line().person('বেতন দিচ্ছে না');
      line().tell(const LiveTool(_find));
      expect(agent.state.activity, CallActivity.searching);
      service.searches.single.$2.complete(lawFind());
      await tick();
      expect(line().results.single.$3, isFalse, reason: 'the agent must speak after a search');
      line().agent(_answer);
      line().tell(const LiveTurnDone());
      final last = agent.state.entries.last as AnswerEntry;
      expect([for (final e in agent.state.entries) e.runtimeType], [AnswerEntry, PersonEntry, AnswerEntry]);
      expect(last.used, ['labour-123']);
      expect([for (final w in last.work) w.kind], [WorkKind.search]);
      expect(agent.state.work, isEmpty);
    });

    test('a law it noted but did not name aloud is shown under the answer, once', () async {
      await start();
      line().person('বেতন দিচ্ছে না');
      line().tell(const LiveTool(_find));
      service.searches.single.$2.complete(lawFind());
      await tick();
      line().tell(const LiveTool(AgentCall(id: 'u1', name: AgentTools.updateCase, args: {
        'law_ids': ['labour-123', 'not-found-9']
      })));
      await tick();
      line().agent('মাস শেষে সাত কর্মদিবসের মধ্যে বেতন দেওয়ার কথা।');
      line().tell(const LiveTurnDone());
      expect((agent.state.entries.last as AnswerEntry).used, ['labour-123']);
      line().person('আচ্ছা');
      line().agent('আর কিছু জানতে চান?');
      line().tell(const LiveTurnDone());
      expect((agent.state.entries.last as AnswerEntry).used, isEmpty);
    });

    test('a sentence the voice started again is written once', () async {
      await start();
      for (final piece in ['আপনার দেওয়া তথ্যের ', ' আপনার দেওয়া', ' তথ্যের ভিত্তিতে', ' আবেদনটি তৈরি। ধীরে ধীরে পড়ুন।']) {
        line().agent(piece);
      }
      expect(agent.state.entries.last.text, 'আপনার দেওয়া তথ্যের ভিত্তিতে আবেদনটি তৈরি। ধীরে ধীরে পড়ুন।');
      line().tell(const LiveTurnDone());
      line().agent('আমি মাই লজ এজেন্ট।');
      expect(agent.state.entries.last.text, 'আমি MyLaws এজেন্ট।');
    });

    test('a late caption of the person goes above the answer', () async {
      await start();
      line().agent('শুনলাম');
      line().person('ভাড়া নিয়ে সমস্যা');
      expect([for (final e in agent.state.entries) e.runtimeType], [PersonEntry, AnswerEntry]);
    });

    test('speaking over the agent, or a tap on the ring, silences it at once', () async {
      await start();
      line().agent('এক');
      line().tell(const LiveInterrupted());
      expect(audio.hushed, 1);
      expect(agent.state.entries.single.open, isFalse);
      line().agent('দুই');
      agent.hush();
      final played = audio.played;
      line().agent(' তিন');
      expect(audio.played, played, reason: 'the rest of that turn is only shown');
      expect(agent.state.entries.last.text, contains('তিন'));
      line().tell(const LiveTurnDone());
      line().agent('চার');
      expect(audio.played, played + 1);
    });

    test('typing during a call goes over the line; after it, the writer knows what was said', () async {
      await start();
      line().agent('কী হয়েছে?');
      line().tell(const LiveTurnDone());
      expect(agent.send('অগ্রিম ফেরত দিচ্ছে না', language: 'bn'), isTrue);
      expect(line().texts.last, 'অগ্রিম ফেরত দিচ্ছে না');
      expect(service.rounds, isEmpty);
      line().agent('কত টাকা?');
      line().tell(const LiveTurnDone());
      agent.endCall();
      expect(line().closed, isTrue);
      expect(audio.closed, isTrue);

      agent.send('বিশ হাজার', language: 'bn');
      await tick();
      final told = [for (final t in service.rounds.first.$1) '${t.toJson()}'].join('\n');
      expect(told, contains('অগ্রিম ফেরত দিচ্ছে না'));
      expect(told, contains('কত টাকা?'));
      expect(told, contains('বিশ হাজার'));
    });

    test('ended and started again: the same talk goes on without a new pass', () async {
      await start();
      line().agent('কী হয়েছে?');
      line().resumeHandle = 'h1';
      line().tell(const LiveTurnDone());
      agent.endCall();
      await start();
      expect(service.calls, 1);
      expect(line().startedWith, 'h1');
      expect(line().texts, isEmpty, reason: 'it remembers the talk itself');
      agent.clear();
      expect(line().closed, isTrue);
      await start();
      expect(service.calls, 2);
      expect(line().startedWith, isNull);
    });

    test('the backup model is told the talk so far', () async {
      await start();
      line().person('বেতন দিচ্ছে না');
      line().tell(LiveSwitched(line().pass, true));
      expect(line().texts.last, contains('Person: বেতন দিচ্ছে না'));
      line().tell(const LiveReady());
      line().tell(const LiveClosed(LiveEnd.lost));
      expect(agent.state.problem, 'voice_lost');
      expect(agent.state.entries, isNotEmpty);
    });

    test('a phone call takes the sound: nothing goes on listening', () async {
      await start();
      audio.onLost!();
      expect(agent.state.call, CallPhase.none);
      expect(agent.state.problem, 'mic_lost');
      expect(audio.closed && line().closed, isTrue);
    });

    test('the microphone can be off while the talk goes on', () async {
      await start();
      await agent.toggleMic();
      expect(agent.state.micOn, isFalse);
      expect(line().micOffs, 1);
      expect(agent.state.call, CallPhase.live);
      await agent.toggleMic();
      expect(agent.state.micOn, isTrue);
    });
  });

  group('on a small phone', () {
    setUpAll(loadAppFonts);
    late FakeAudio audio;
    late FakeAgentService service;
    final lines = <FakeLine>[];

    Future<ProviderContainer> open(WidgetTester tester,
        {String lang = 'bn', bool dark = false, double scale = 1, Size size = const Size(360, 760)}) async {
      usePhone(tester, size: size, textScale: scale);
      SharedPreferences.setMockInitialValues({});
      final demo = DemoFixtureAdapter(readFixture: (f) => File('contract/fixtures/$f').readAsString());
      await demo.updateSettings(
          UserSettings(appLanguage: lang, themeMode: dark ? AppThemeMode.dark : AppThemeMode.light));
      audio = FakeAudio();
      service = FakeAgentService();
      lines.clear();
      final container = ProviderContainer(overrides: [
        settingsRepositoryProvider.overrideWithValue(demo),
        authRepositoryProvider.overrideWithValue(demo),
        quotaRepositoryProvider.overrideWithValue(demo),
        answerRepositoryProvider.overrideWithValue(demo),
        draftRepositoryProvider.overrideWithValue(demo),
        authStateProvider.overrideWith((_) => Stream.value(const AuthUser(uid: 'u1'))),
        agentServiceProvider.overrideWithValue(service),
        agentAudioProvider.overrideWithValue(() => audio),
        agentLineProvider.overrideWithValue((pass, on, {handle}) {
          lines.add(FakeLine(pass, on, handle: handle));
          return lines.last;
        }),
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
      return container;
    }

    Future<void> wait(WidgetTester tester) async {
      await tester.pump();
      for (var i = 0; i < 20; i++) {
        await tester.pump(const Duration(milliseconds: 50));
      }
    }

    for (final (lang, dark, scale, size) in [
      ('bn', false, 1.0, const Size(360, 760)),
      ('bn', true, 1.0, const Size(360, 760)),
      ('en', false, 1.0, const Size(320, 568)),
      ('bn', false, 2.0, const Size(360, 760)),
    ]) {
      final tag = 'voice-$lang-${dark ? 'dark' : 'light'}-$scale';
      testWidgets('one spoken talk: $tag', (tester) async {
        final container = await open(tester, lang: lang, dark: dark, scale: scale, size: size);
        Future<void> look(String name) async {
          expect(tester.takeException(), isNull, reason: name);
          await shoot(tester, '$tag/$name');
        }

        await look('1-start');
        final talk = find.byKey(const Key('agent_talk'));
        await tester.ensureVisible(talk);
        await tester.tap(talk);
        await wait(tester);
        expect(find.byType(VoiceStage), findsOneWidget);
        await look('2-connecting');
        lines.last.tell(const LiveReady());
        lines.last.agent('আসসালামু আলাইকুম। কী হয়েছে, বলুন।');
        await wait(tester);
        await look('3-greeting');
        lines.last.tell(const LiveTurnDone());
        audio.finish();
        lines.last.person('আমার মালিক তিন মাসের বেতন দিচ্ছে না');
        lines.last.tell(const LiveTool(_find));
        await wait(tester);
        await look('4-searching');
        service.searches.last.$2.complete(lawFind());
        await wait(tester);
        lines.last.agent(_answer);
        await wait(tester);
        await look('5-speaking');
        lines.last.tell(const LiveTurnDone());
        audio.finish();
        await wait(tester);
        await look('6-listening');

        await tester.tap(find.byKey(const Key('agent_write')));
        await wait(tester);
        expect(find.byType(VoiceStage), findsNothing);
        expect(container.read(agentProvider).call, CallPhase.live, reason: 'writing does not hang up');
        await look('7-writing');
        await tester.tap(find.byKey(const Key('agent_back_to_voice')));
        await wait(tester);
        await tester.tap(find.byKey(const Key('agent_end')));
        await wait(tester);
        expect(find.byType(VoiceStage), findsNothing);
        expect(audio.closed, isTrue);
        await look('8-after');
      });
    }

    testWidgets('spoken words come in one by one, stay in place, and an old exchange leaves', (tester) async {
      final container = await open(tester);
      container.read(agentProvider.notifier).talk(language: 'bn');
      await wait(tester);
      lines.last.tell(const LiveReady());
      lines.last.person('আমার ফোন টান দিয়ে নিয়ে গেছে');
      await wait(tester);
      await shoot(tester, 'caption/1-person');
      const first = 'খুব খারাপ লাগল শুনে। আগে থানায় গিয়ে এজাহার দিন, শুধু জিডি যথেষ্ট নয়।';
      final words = find.byKey(const Key('agent_voice_words'));
      String shown() => tester.widget<Text>(words).textSpan!.toPlainText();
      lines.last.agent(first);
      await tester.pump();
      for (var i = 0; i < 6; i++) {
        await tester.pump(const Duration(milliseconds: 50));
      }
      final part = shown();
      expect(first.startsWith(part), isTrue);
      expect(part.length, inExclusiveRange(0, first.length));
      expect(tester.widget<Text>(words).semanticsLabel, first, reason: 'a screen reader gets the whole text');
      await shoot(tester, 'caption/2-arriving');
      final left = tester.getTopLeft(words);
      // The person's late caption goes above; the answer is not begun again.
      lines.last.person(' একটু আগে');
      await tester.pump(const Duration(milliseconds: 50));
      expect(shown().length, greaterThanOrEqualTo(part.length));
      await wait(tester);
      expect(shown(), first);
      expect(tester.getTopLeft(words).dx, left.dx);
      await shoot(tester, 'caption/3-said');
      for (final more in ['কোথায়', 'কখন', 'কীভাবে', 'কার সামনে', 'কী রঙের', 'কত দামের']) {
        lines.last.agent(' ঘটনাটা $more হয়েছিল, সেটা এজাহারে পরিষ্কার করে লিখতে হবে।');
      }
      await wait(tester);
      await wait(tester);
      final view = tester.state<ScrollableState>(find.ancestor(of: words, matching: find.byType(Scrollable)).first);
      expect(view.position.maxScrollExtent, greaterThan(50));
      expect(view.position.extentAfter, lessThan(1), reason: 'the newest line stays in view');
      await shoot(tester, 'caption/4-long');
      lines.last.tell(const LiveTurnDone());
      audio.finish();
      lines.last.person('দরখাস্ত');
      await tester.pump();
      for (var i = 0; i < 3; i++) {
        await tester.pump(const Duration(milliseconds: 50));
      }
      await shoot(tester, 'caption/5-leaving');
      await wait(tester);
      expect(words, findsNothing);
      expect(tester.takeException(), isNull);
      container.read(agentProvider.notifier).endCall();
      await wait(tester);
    });

    testWidgets('with animations off the words are simply there', (tester) async {
      tester.platformDispatcher.accessibilityFeaturesTestValue =
          const FakeAccessibilityFeatures(disableAnimations: true);
      addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
      final container = await open(tester);
      container.read(agentProvider.notifier).talk(language: 'bn');
      await wait(tester);
      lines.last.tell(const LiveReady());
      lines.last.agent('আসসালামু আলাইকুম। কী হয়েছে, বলুন।');
      await tester.pump();
      await tester.pump();
      expect(tester.widget<Text>(find.byKey(const Key('agent_voice_words'))).textSpan!.toPlainText(),
          'আসসালামু আলাইকুম। কী হয়েছে, বলুন।');
      container.read(agentProvider.notifier).endCall();
      await wait(tester);
    });

    testWidgets('leaving agent mode, or the app, never leaves the microphone open', (tester) async {
      final container = await open(tester);
      Future<void> call() async {
        container.read(agentProvider.notifier).talk(language: 'bn');
        await wait(tester);
        lines.last.tell(const LiveReady());
        await wait(tester);
        expect(container.read(agentProvider).call, CallPhase.live);
      }

      await call();
      await tester.tap(find.byKey(const Key('mode_chat')));
      await wait(tester);
      expect(container.read(agentProvider).call, CallPhase.none);
      await tester.tap(find.byKey(const Key('mode_agent')));
      await wait(tester);
      await call();
      for (final s in [AppLifecycleState.inactive, AppLifecycleState.hidden, AppLifecycleState.paused]) {
        tester.binding.handleAppLifecycleStateChanged(s);
      }
      expect(container.read(agentProvider).call, CallPhase.none);
      for (final s in [AppLifecycleState.hidden, AppLifecycleState.inactive, AppLifecycleState.resumed]) {
        tester.binding.handleAppLifecycleStateChanged(s);
      }
      await wait(tester);
    });

    testWidgets('asked to show the application, it really opens, and its button stays on the call page', (tester) async {
      final container = await open(tester);
      container.read(agentProvider.notifier).talk(language: 'bn');
      await wait(tester);
      lines.last.tell(const LiveReady());
      lines.last.person('হ্যাঁ, বানান');
      lines.last.tell(const LiveTool(AgentCall(id: 'p1', name: AgentTools.prepareApplication, args: {
        'type': 'gd',
        'values': [
          {'key': 'name', 'value': 'রহিম'}
        ]
      })));
      await wait(tester);
      lines.last.agent('তৈরি। খুলে পড়ুন।');
      lines.last.tell(const LiveTurnDone());
      lines.last.person('আর কিছু লাগবে?');
      lines.last.agent('রসিদ সঙ্গে নিন।');
      await wait(tester);
      expect(find.byKey(const Key('agent_voice_application')), findsOneWidget);
      expect(find.byKey(const Key('agent_open_application')), findsNothing);

      lines.last.person('আমাকে আবেদনটি একটু দেখাও তো');
      lines.last.tell(const LiveTool(
          AgentCall(id: 'p2', name: AgentTools.prepareApplication, args: {'type': 'gd', 'values': []})));
      await wait(tester);
      expect(find.byKey(const Key('agent_open_application')), findsOneWidget);
      expect(container.read(agentProvider).file.application!.values['name'], 'রহিম');
      lines.last.agent('আপনার স্ক্রিনে খুলেছি।');
      lines.last.tell(const LiveTurnDone());
      expect(container.read(agentProvider).showFile, 1);

      // The model says it is open but does nothing: the page opens it all the same.
      Navigator.of(tester.element(find.byKey(const Key('agent_open_application')))).pop();
      await wait(tester);
      expect(find.byKey(const Key('agent_open_application')), findsNothing);
      lines.last.person('দরখাস্তটা আবার দেখান');
      lines.last.agent('স্ক্রিনেই আছে।');
      lines.last.tell(const LiveTurnDone());
      await wait(tester);
      expect(find.byKey(const Key('agent_open_application')), findsOneWidget);
      expect(container.read(agentProvider).call, CallPhase.live);
      container.read(agentProvider.notifier).endCall();
      await wait(tester);
    });

    testWidgets('a microphone refused for good leads to the settings page', (tester) async {
      await open(tester);
      audio.answer = MicStart.blockedForever;
      await tester.tap(find.byKey(const Key('agent_talk')));
      await wait(tester);
      await shoot(tester, 'voice-blocked');
      expect(find.byKey(const Key('agent_talk')), findsOneWidget);
      final settings = find.text('সেটিংস খুলুন');
      await tester.ensureVisible(settings);
      await tester.tap(settings);
      expect(audio.settings, isTrue);
      expect(tester.takeException(), isNull);
    });
  });
}
