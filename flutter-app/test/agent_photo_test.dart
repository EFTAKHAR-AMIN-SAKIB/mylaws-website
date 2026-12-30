// A photographed paper: what is sent, what the agent is told, and what the person sees and corrects on the way.
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mylaws/app/app.dart';
import 'package:mylaws/app/providers.dart';
import 'package:mylaws/core/services/paper_camera.dart';
import 'package:mylaws/data/fixtures/demo_fixture_adapter.dart';
import 'package:mylaws/data/remote/agent_service.dart';
import 'package:mylaws/data/remote/live_client.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/domain/agent/agent_talk.dart';
import 'package:mylaws/domain/agent/letter.dart';
import 'package:mylaws/domain/repositories/auth_repository.dart';
import 'package:mylaws/domain/repositories/settings_repository.dart';
import 'package:mylaws/features/agent/agent_controller.dart';
import 'package:mylaws/features/agent/paper_reader.dart';
import 'package:mylaws/features/downloads/downloads_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'support/fake_agent.dart';
import 'support/render.dart';

/// Another picture to look at in the saved pictures: --dart-define=PAPER=<file.jpg>
const _paper = String.fromEnvironment('PAPER', defaultValue: 'assets/images/mylaws_emblem_light.png');

const _letter = Letter(
    title: 'বাসা ছাড়ার নোটিশ',
    about: 'বাড়িওয়ালা বকেয়া ভাড়া ও বাসা খালি চায়',
    names: 'Premises Rent Control Act, section 18',
    text: 'তারিখ: ২০ ডিসেম্বর, ২০২৬। এই নোটিশ পাওয়ার ১৫ দিনের মধ্যে বকেয়া ৩৬,০০০ টাকা দিয়ে বাসা খালি করতে হবে।');

class _FakeCamera implements PaperCamera {
  final asked = <PaperFrom>[];
  Object? answer;
  @override
  Future<Uint8List?> photo(PaperFrom from) async {
    asked.add(from);
    if (answer case final PaperPhotoException e) throw e;
    return answer as Uint8List?;
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  Future<void> tick() => Future<void>.delayed(const Duration(milliseconds: 5));

  group('the server', () {
    Future<Object> read(int status, Map<String, dynamic> body, [void Function(http.Request)? look]) async {
      final service = OnlineAgentService(OnlineApiClient(
        baseUrl: 'http://test',
        tokenProvider: ({bool forceRefresh = false}) async => 'token',
        client: MockClient((r) async {
          look?.call(r);
          return http.Response.bytes(utf8.encode(jsonEncode(body)), status);
        }),
      ));
      try {
        return await service.readPhoto(Uint8List.fromList([1, 2, 3]));
      } on AgentException catch (e) {
        return e.code;
      }
    }

    test('gets the photo itself, with the sign-in, and gives back the words', () async {
      final letter = await read(200, {'title': 'নোটিশ', 'text': 'টাকা দিন', 'about': 'টাকা চায়', 'cut': true}, (r) {
        expect(r.url.path, '/api/agent/photo');
        expect(r.headers['content-type'], 'image/jpeg');
        expect(r.headers['authorization'], 'Bearer token');
        expect(r.bodyBytes, [1, 2, 3]);
      }) as Letter;
      expect((letter.title, letter.text, letter.about, letter.names, letter.cut),
          ('নোটিশ', 'টাকা দিন', 'টাকা চায়', null, true));
    });

    test('each reason for no words keeps its name', () async {
      expect(await read(200, {'problem': 'private_card'}), 'private_card');
      expect(await read(200, {'problem': 'unreadable'}), 'unreadable');
      expect(await read(429, {'error': 'photo_limit'}), 'photo_limit');
      expect(await read(429, {'error': 'rate_limited'}), 'rate_limited');
      expect(await read(413, {'error': 'photo_too_big'}), 'photo_too_big');
      expect(await read(503, {'error': 'agent_not_configured'}), 'agent_not_configured');
      expect(await read(401, {'error': 'session_expired'}), 'session_expired');
      expect(await read(200, {}), 'agent_unavailable');
    });
  });

  group('in the talk', () {
    late FakeAgentService service;
    late AgentController agent;
    final lines = <FakeLine>[];
    setUp(() {
      lines.clear();
      service = FakeAgentService();
      agent = AgentController(service, audio: FakeAudio.new, openLine: (pass, on, {handle}) {
        lines.add(FakeLine(pass, on, handle: handle));
        return lines.last;
      });
    });
    tearDown(() => agent.dispose());

    Future<void> searched() async {
      service.searches.last.$2.complete(lawFind());
      await tick();
    }

    test('it is looked up by its section and its demand, quoted in full, and shown as one short line', () async {
      agent.send('কাগজের ছবি: ${_letter.title}', language: 'bn', letter: _letter);
      await searched();
      await searched();
      expect([for (final s in service.searches) s.$1], _letter.searches);
      final turns = service.rounds.single.$1;
      expect((turns.first as UserTurn).text, _letter.forModel());
      expect({for (final t in turns.whereType<ResultTurn>()) t.id}.length, 2);
      expect(agent.state.entries.single.text, 'কাগজের ছবি: ${_letter.title}');
    });

    test('its amounts and time limits are not doubted, and later it is no longer explained again', () async {
      agent.send('কাগজের ছবি: নোটিশ', language: 'bn', letter: _letter);
      await searched();
      await searched();
      service.reply('এটা বাসা ছাড়ার নোটিশ। ৩৬,০০০ টাকা চাওয়া হয়েছে।');
      await tick();
      expect((agent.state.entries.last as AnswerEntry).doubts, isEmpty);
      service.reply('');
      await tick();
      // By voice in between: the written talk is then built again from the screen.
      await agent.talk(language: 'bn');
      lines.last.tell(const LiveReady());
      expect(lines.last.texts.single, contains('a paper they photographed'));
      lines.last.person('টাকা না দিলে কী হবে?');
      lines.last.tell(const LiveTurnDone());
      agent.endCall();
      agent.send('এখন কী করব?', language: 'bn');
      await searched();
      final sent = service.rounds.last.$1.map((t) => jsonEncode(t.toJson())).join();
      expect(sent, contains('৩৬,০০০'));
      expect(sent, isNot(contains('Tell them in simple words')));
    });

    test('threatening words in a letter are the sender\'s: no call to 999 appears', () async {
      agent.send('কাগজের ছবি: চিঠি',
          language: 'bn', letter: const Letter(title: 'চিঠি', text: 'আমি মরে যেতে চাই'));
      expect(agent.state.urgent, isNull);
    });

    test('during a call it goes over the open line, and the answer is heard', () async {
      await agent.talk(language: 'bn');
      lines.last.tell(const LiveReady());
      agent.hush();
      expect(agent.send('কাগজের ছবি: নোটিশ', language: 'bn', letter: _letter), isTrue);
      expect(lines.last.texts.last, _letter.forModel());
      expect(service.rounds, isEmpty);
      lines.last.agent('এটা একটা নোটিশ।');
      expect(agent.state.activity, CallActivity.speaking);
    });
  });

  test('the phone side: the way asked for, going back, and a failure by name', () async {
    const channel = MethodChannel('bd.mylaws.app/paper_photo');
    final messenger = TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;
    addTearDown(() => messenger.setMockMethodCallHandler(channel, null));
    messenger.setMockMethodCallHandler(channel, (call) async {
      if (call.method == 'camera') return null;
      throw PlatformException(code: 'open');
    });
    expect(await const PaperCamera().photo(PaperFrom.camera), isNull);
    await expectLater(const PaperCamera().photo(PaperFrom.gallery),
        throwsA(isA<PaperPhotoException>().having((e) => e.code, 'code', 'open')));
  });

  group('on a small phone', () {
    setUpAll(loadAppFonts);
    late FakeAgentService service;
    late _FakeCamera camera;
    final lines = <FakeLine>[];

    Future<void> wait(WidgetTester tester) async {
      await tester.pump();
      for (var i = 0; i < 20; i++) {
        await tester.pump(const Duration(milliseconds: 50));
      }
    }

    Future<ProviderContainer> open(WidgetTester tester,
        {String lang = 'bn', bool dark = false, double scale = 1, Size size = const Size(360, 760)}) async {
      usePhone(tester, size: size, textScale: scale);
      SharedPreferences.setMockInitialValues({});
      final demo = DemoFixtureAdapter(readFixture: (f) => File('contract/fixtures/$f').readAsString());
      await demo.updateSettings(
          UserSettings(appLanguage: lang, themeMode: dark ? AppThemeMode.dark : AppThemeMode.light));
      service = FakeAgentService();
      camera = _FakeCamera()..answer = File(_paper).readAsBytesSync();
      lines.clear();
      final container = ProviderContainer(overrides: [
        settingsRepositoryProvider.overrideWithValue(demo),
        authRepositoryProvider.overrideWithValue(demo),
        quotaRepositoryProvider.overrideWithValue(demo),
        answerRepositoryProvider.overrideWithValue(demo),
        draftRepositoryProvider.overrideWithValue(demo),
        authStateProvider.overrideWith((_) => Stream.value(const AuthUser(uid: 'u1'))),
        agentServiceProvider.overrideWithValue(service),
        paperCameraProvider.overrideWithValue(camera),
        agentAudioProvider.overrideWithValue(FakeAudio.new),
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
      await wait(tester);
      return container;
    }

    Future<void> tap(WidgetTester tester, String key) async {
      final at = find.byKey(Key(key));
      await tester.ensureVisible(at);
      await tester.pump();
      await tester.tap(at);
      await wait(tester);
    }

    for (final (lang, dark, scale, size) in [
      ('bn', false, 1.0, const Size(360, 760)),
      ('bn', true, 1.0, const Size(360, 760)),
      ('en', false, 1.0, const Size(320, 568)),
      ('bn', false, 2.0, const Size(360, 760)),
    ]) {
      final tag = 'photo-$lang-${dark ? 'dark' : 'light'}-$scale';
      testWidgets('from the camera to the answer: $tag', (tester) async {
        final container = await open(tester, lang: lang, dark: dark, scale: scale, size: size);
        Future<void> look(String name) async {
          expect(tester.takeException(), isNull, reason: name);
          await shoot(tester, '$tag/$name');
        }

        await look('1-start');
        await tap(tester, 'agent_paper');
        await look('2-choose');
        await tap(tester, 'paper_camera');
        expect(camera.asked, [PaperFrom.camera]);
        expect(service.photos, isEmpty, reason: 'nothing is sent before the person agrees');
        await look('3-look');
        await tap(tester, 'paper_photo');
        await look('4-big');
        await tap(tester, 'paper_photo_close');
        await tap(tester, 'paper_send');
        expect(service.photos.single.$1, camera.answer);
        await look('5-reading');
        service.photos.single.$2.complete(_letter);
        await wait(tester);
        await look('6-compare');
        expect(service.searches, isEmpty, reason: 'the agent waits for the checked words');

        // A tap on a number selects it in the words.
        final number = find.text('৩৬,০০০ টাকা');
        await tester.ensureVisible(number);
        await tester.tap(number);
        await tester.pump();
        final field = tester.widget<TextField>(find.byKey(const Key('paper_text'))).controller!;
        expect(field.selection.textInside(field.text), '৩৬,০০০ টাকা');
        field.text = field.text.replaceFirst('৩৬,০০০', '৩০,০০০');
        await tap(tester, 'paper_use');
        expect(find.byType(PaperReader), findsNothing);
        for (var i = 0; i < 2; i++) {
          service.searches.last.$2.complete(lawFind());
          await wait(tester);
        }
        expect((service.rounds.single.$1.first as UserTurn).text, contains('৩০,০০০ টাকা'));
        service.reply('এটা বাসা ছাড়ার নোটিশ। ১৫ দিনের মধ্যে ৩০,০০০ টাকা দিতে বলা হয়েছে।\nআগে ভাড়ার রসিদ খুঁজে রাখুন।');
        await wait(tester);
        service.reply('');
        await wait(tester);
        expect(find.textContaining(RegExp('(১৫|15) দিনের মধ্যে')), findsOneWidget,
            reason: 'the time limit on the paper is not sent back as a doubt');
        await look('7-answer');
        await tap(tester, 'paper_fold');
        await look('8-fold');
        expect((container.read(agentProvider).entries.first as PersonEntry).letter!.text, contains('৩০,০০০'));
      });
    }

    testWidgets('going back, a bad file, an unreadable paper and a lost line each say what to do', (tester) async {
      await open(tester);
      await tap(tester, 'composer_photo');
      final photo = camera.answer;
      camera.answer = null;
      await tap(tester, 'paper_gallery');
      expect(find.byKey(const Key('paper_camera')), findsOneWidget);
      camera.answer = const PaperPhotoException('type');
      await tap(tester, 'paper_gallery');
      expect(find.textContaining('এটা ছবি নয়'), findsOneWidget);
      expect(find.byKey(const Key('paper_retry')), findsNothing);
      camera.answer = photo;
      await tap(tester, 'paper_another');
      await tap(tester, 'paper_gallery');
      await tap(tester, 'paper_send');
      service.photos.last.$2.completeError(const AgentException('unreadable'));
      await wait(tester);
      expect(find.textContaining('লেখা পড়া যায়নি'), findsOneWidget);
      expect(find.byKey(const Key('paper_retry')), findsNothing, reason: 'the same photo would fail again');
      await shoot(tester, 'photo-stuck');
      await tap(tester, 'paper_another');
      await tap(tester, 'paper_camera');
      await tap(tester, 'paper_send');
      service.photos.last.$2.completeError(const AgentException('offline'));
      await wait(tester);
      await tap(tester, 'paper_retry');
      expect(service.photos, hasLength(3));
      // Closed while it is being read: the late words go nowhere.
      await tap(tester, 'paper_close');
      service.photos.last.$2.complete(_letter);
      await wait(tester);
      expect(find.byType(PaperReader), findsNothing);
      expect(service.searches, isEmpty);
      expect(tester.takeException(), isNull);
    });

    testWidgets('the camera during a call keeps the line, with the microphone resting', (tester) async {
      final container = await open(tester);
      AgentState now() => container.read(agentProvider);
      container.read(agentProvider.notifier).talk(language: 'bn');
      await wait(tester);
      lines.last.tell(const LiveReady());
      await wait(tester);
      await tap(tester, 'agent_write');
      await tap(tester, 'composer_photo');
      expect(now().micOn, isFalse);
      for (final s in [AppLifecycleState.inactive, AppLifecycleState.hidden, AppLifecycleState.paused]) {
        tester.binding.handleAppLifecycleStateChanged(s);
      }
      await tester.pump();
      expect(now().call, CallPhase.live);
      for (final s in [AppLifecycleState.hidden, AppLifecycleState.inactive, AppLifecycleState.resumed]) {
        tester.binding.handleAppLifecycleStateChanged(s);
      }
      await tap(tester, 'paper_camera');
      await tap(tester, 'paper_send');
      service.photos.last.$2.complete(_letter);
      await wait(tester);
      await tap(tester, 'paper_use');
      expect(lines.last.texts.last, contains('<paper title='));
      expect(now().micOn, isTrue);
      container.read(agentProvider.notifier).endCall();
      await wait(tester);
    });
  });
}
