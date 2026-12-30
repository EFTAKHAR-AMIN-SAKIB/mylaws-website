// Voice typing in Chat: the download of the speech files, putting the words together, and the message box.
import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mylaws/core/config/voice_packs.dart';
import 'package:mylaws/core/services/agent_audio.dart' show MicStart;
import 'package:mylaws/core/services/device_capability.dart';
import 'package:mylaws/core/services/voice_typing/dictation_mic.dart';
import 'package:mylaws/core/services/voice_typing/tiny_asr.dart';
import 'package:mylaws/core/services/voice_typing/voice_engine.dart';
import 'package:mylaws/core/services/voice_typing/voice_pack_store.dart';
import 'package:mylaws/core/theme/app_theme.dart';
import 'package:mylaws/features/conversation/composer.dart';
import 'package:mylaws/features/voice_typing/dictation_bar.dart';
import 'package:mylaws/features/voice_typing/voice_packs_sheet.dart';
import 'package:mylaws/features/voice_typing/voice_typing_controller.dart';
import 'package:shared_preferences/shared_preferences.dart';

class FakeMic implements DictationMic {
  MicStart answer = MicStart.ok;
  bool open = false;
  void Function(Uint8List, double)? onSound;
  VoidCallback? onLost;
  @override
  Future<MicStart> start({required void Function(Uint8List, double) onSound, required VoidCallback onLost}) async {
    open = answer == MicStart.ok;
    this.onSound = onSound;
    this.onLost = onLost;
    return answer;
  }

  @override
  Future<void> stop() async => open = false;
  @override
  Future<void> openSettings() async {}
}

class FakeEngine implements VoiceEngine {
  bool works = true;
  Completer<void>? hold;
  String last = 'আমার বেতন 25,000 টাকা';
  final heard = <Uint8List>[];
  final models = <String>[];
  void Function(String)? onText;
  @override
  Future<bool> start(
      {required String model,
      required String vad,
      required String lang,
      required bool slowPhone,
      required void Function(String) onText}) async {
    models.add(model.split(RegExp(r'[/\\]')).last);
    this.onText = onText;
    await hold?.future;
    return works;
  }

  @override
  void add(Uint8List pcm) => heard.add(pcm);
  @override
  Future<String> finish() async => last;
  @override
  void cancel() => onText = null;
  @override
  void close() {}
}

/// Says what is on the phone, and downloads when told to.
class FakeStore extends VoicePackStore {
  bool here;
  VoicePackProblem? fails;
  late void Function(double) step;
  FakeStore({this.here = true}) : super(folder: () async => Directory.systemTemp);
  @override
  Future<bool> has(VoiceFile f) async => here;
  @override
  Future<void> download({required void Function(double) onProgress, void Function(VoiceFile)? onFile}) async {
    if (fails != null) throw VoicePackException(fails!);
    final whole = Completer<void>();
    step = (p) {
      onProgress(p);
      if (p >= 0.5) onFile?.call(VoicePacks.bn);
      if (p >= 1) whole.complete();
    };
    await whole.future;
    onFile?.call(VoicePacks.en);
    here = true;
  }
}

Future<DeviceCapability> _phone() async => const DeviceCapability(
    isAndroid: true, sdkInt: 34, abis: ['arm64-v8a'], totalRamBytes: 6 << 30, freeStorageBytes: 8 << 30, unmeteredNetwork: false);

VoiceFile _file(String name, List<int> content, List<int> packed) =>
    VoiceFile(name, sha256: '${sha256.convert(packed)}', downloadBytes: packed.length, unpackedBytes: content.length);

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  Future<void> tick() => Future<void>.delayed(const Duration(milliseconds: 5));

  group('the download', () {
    late Directory folder;
    final content = List<int>.generate(50000, (i) => Random(i).nextInt(256));
    final packed = gzip.encode(content);
    setUp(() => folder = Directory.systemTemp.createTempSync('voice'));
    tearDown(() => folder.deleteSync(recursive: true));

    test('checks, unpacks and then needs no network', () async {
      final f = _file('a.tzf', content, packed);
      final progress = <double>[];
      final store = VoicePackStore(
          files: [f], folder: () async => folder, client: () => MockClient((_) async => http.Response.bytes(packed, 200)));
      expect(await store.ready, isFalse);
      await store.download(onProgress: progress.add);
      expect(await store.ready, isTrue);
      expect(progress.last, 1);
      expect(File(await store.pathOf(f)).readAsBytesSync(), content);
      expect(folder.listSync(), hasLength(1), reason: 'the packed copy is gone');
      final offline = VoicePackStore(
          files: [f], folder: () async => folder, client: () => MockClient((_) async => throw http.ClientException('off')));
      await offline.download(onProgress: (_) {});
    });

    test('goes on from where it stopped', () async {
      final f = _file('a.tzf', content, packed);
      File('${folder.path}/a.tzf.gz.part').writeAsBytesSync(packed.sublist(0, 1000));
      String? range;
      final store = VoicePackStore(
          files: [f],
          folder: () async => folder,
          client: () => MockClient((r) async {
                range = r.headers['Range'];
                return http.Response.bytes(packed.sublist(1000), 206);
              }));
      await store.download(onProgress: (_) {});
      expect(range, 'bytes=1000-');
      expect(await store.ready, isTrue);
    });

    test('a wrong file is never used, and is thrown away', () async {
      final f = _file('a.tzf', content, packed);
      final store = VoicePackStore(
          files: [f],
          folder: () async => folder,
          client: () => MockClient((_) async => http.Response.bytes(List.filled(packed.length, 1), 200)));
      await expectLater(store.download(onProgress: (_) {}),
          throwsA(isA<VoicePackException>().having((e) => e.problem, 'problem', VoicePackProblem.damaged)));
      expect(folder.listSync(), isEmpty);
    });

    test('a cut connection keeps what came', () async {
      final f = _file('a.tzf', content, packed);
      final store = VoicePackStore(
          files: [f],
          folder: () async => folder,
          client: () => MockClient((_) async => http.Response.bytes(packed.sublist(0, 500), 200)));
      await expectLater(store.download(onProgress: (_) {}),
          throwsA(isA<VoicePackException>().having((e) => e.problem, 'problem', VoicePackProblem.network)));
      expect(File('${folder.path}/a.tzf.gz.part').lengthSync(), 500);
    });

    test('the real files are pinned to one commit and a hash', () {
      for (final f in VoicePacks.all) {
        expect(f.url, matches(RegExp(r'^https://huggingface\.co/.+/resolve/[0-9a-f]{40}/models/.+\.gz$')));
        expect(f.sha256, matches(RegExp(r'^[0-9a-f]{64}$')));
      }
    });
  });

  test('words are put together from what is sure and what may change', () {
    final h = HeardWords();
    List<dynamic> e(String s) => jsonDecode(s) as List;
    h.add(e('[{"type":"partial","open":[{"text":"আমার"}],"tail":[{"text":"বেতন"}]}]'));
    expect(h.text, 'আমার বেতন');
    h.add(e('[{"type":"commit","words":[{"text":"আমার"},{"text":"বেতন"},{"text":"NID"},{"text":"-তে","join":true}]}]'));
    h.add(e('[{"type":"partial","open":[{"text":"25,000"},{"text":"টাকা..."}],"tail":[]},{"type":"eou","at":1.0,"p":0.2}]'));
    expect(h.text, 'আমার বেতন NID-তে 25,000 টাকা...');
    expect(h.finalText, 'আমার বেতন NID-তে 25,000 টাকা');
  });

  group('dictation', () {
    late FakeMic mic;
    late FakeEngine engine;
    late FakeStore store;
    late VoiceTypingController voice;
    late List<String> texts;
    setUp(() {
      mic = FakeMic();
      engine = FakeEngine();
      store = FakeStore();
      texts = [];
      voice = VoiceTypingController(store: store, mic: mic, engine: engine, device: _phone);
    });
    tearDown(() => voice.dispose());

    test('what is said while the model loads is not lost', () async {
      engine.hold = Completer();
      unawaited(voice.start(lang: 'bn', onText: texts.add));
      await tick();
      mic.onSound!(Uint8List(2), 0.1);
      expect(engine.heard, isEmpty);
      engine.hold!.complete();
      await tick();
      mic.onSound!(Uint8List(4), 0.1);
      expect(engine.heard.map((p) => p.length), [2, 4]);
      expect(voice.state.dictation, Dictation.listening);
      expect(engine.models, ['bn.tzf']);
    });

    test('stopping closes the microphone and gives the final words', () async {
      await voice.start(lang: 'bn', onText: texts.add);
      engine.onText!('আমার বেতন');
      await voice.stop();
      expect(texts, ['আমার বেতন', 'আমার বেতন 25,000 টাকা']);
      expect(mic.open, isFalse);
      expect(voice.state.active, isFalse);
    });

    test('changing the language finishes the first words and goes on in the other', () async {
      await voice.start(lang: 'bn', onText: texts.add);
      final second = <String>[];
      await voice.switchLanguage('en', onText: () => second.add);
      expect(texts.last, contains('25,000'));
      expect(engine.models, ['bn.tzf', 'en-ru-uk.tzf']);
      expect(voice.state.lang, 'en');
      expect(voice.state.dictation, Dictation.listening);
    });

    test('a refused microphone, and a phone that cannot run it, are said as such', () async {
      mic.answer = MicStart.blockedForever;
      await voice.start(lang: 'bn', onText: texts.add);
      expect(voice.state.problem, VoiceProblem.micBlockedForever);
      mic.answer = MicStart.ok;
      engine.works = false;
      await voice.start(lang: 'bn', onText: texts.add);
      expect(voice.state.problem, VoiceProblem.engine);
      expect(mic.open, isFalse);
    });

    test('a phone call ends it, and leaving closes the microphone at once', () async {
      await voice.start(lang: 'bn', onText: texts.add);
      mic.onLost!();
      await tick();
      expect(voice.state.active, isFalse);
      await voice.start(lang: 'bn', onText: texts.add);
      await voice.cancel();
      expect(mic.open, isFalse);
      expect(voice.state.active, isFalse);
    });

    test('a download without internet can be tried again', () async {
      store
        ..here = false
        ..fails = VoicePackProblem.network;
      expect(await voice.check(), isFalse);
      expect(voice.state.mobileData, isTrue);
      await voice.download();
      expect(voice.state.problem, VoiceProblem.offline);
      expect(voice.state.packs, PackPhase.missing);
    });
  });

  group('on the screen', () {
    Widget box(ComposerDictation d, TextEditingController c, {VoidCallback? onSend}) => MaterialApp(
        theme: AppTheme.lightTheme,
        home: Scaffold(
            body: Composer(
                controller: c, isWorking: false, isBangla: true, onSend: onSend ?? () {}, onStop: () {}, dictation: d)));

    testWidgets('while someone speaks, the box cannot be sent and shows the languages', (tester) async {
      var sent = false;
      String? picked;
      await tester.binding.setSurfaceSize(const Size(320, 640));
      addTearDown(() => tester.binding.setSurfaceSize(null));
      final c = TextEditingController(text: 'আমার বেতন');
      ComposerDictation d(Dictation p) => ComposerDictation(
          phase: p, level: 0.1, lang: 'bn', isBangla: true, onToggle: () {}, onLanguage: (l) => picked = l);
      await tester.pumpWidget(box(d(Dictation.listening), c, onSend: () => sent = true));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.byKey(const Key('dictation_bar')), findsOneWidget);
      await tester.tap(find.byIcon(Icons.arrow_upward_rounded));
      expect(sent, isFalse);
      await tester.tap(find.byKey(const Key('dictation_en')));
      expect(picked, 'en');
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(box(d(Dictation.off), c, onSend: () => sent = true));
      await tester.pump(const Duration(milliseconds: 300));
      expect(find.byKey(const Key('dictation_bar')), findsNothing);
      await tester.tap(find.byIcon(Icons.arrow_upward_rounded));
      expect(sent, isTrue);
    });

    testWidgets('the sheet goes from offer to ready and never says how big the files are', (tester) async {
      SharedPreferences.setMockInitialValues({});
      final store = FakeStore(here: false);
      final voice = VoiceTypingController(store: store, mic: FakeMic(), engine: FakeEngine(), device: _phone);
      bool? result;
      await tester.pumpWidget(ProviderScope(
        overrides: [voiceTypingProvider.overrideWith((ref) => voice)],
        child: MaterialApp(
          theme: AppTheme.lightTheme,
          home: Builder(
              builder: (context) => TextButton(
                  onPressed: () async => result = await showVoicePacksSheet(context), child: const Text('open'))),
        ),
      ));
      void noSize() => expect(find.textContaining(RegExp(r'MB|এমবি|মেগাবাইট', caseSensitive: false)), findsNothing);
      await voice.check();
      await tester.tap(find.text('open'));
      await tester.pumpAndSettle();
      noSize();
      await tester.tap(find.byKey(const Key('voice_packs_download')));
      await tester.pump();
      store.step(0.6);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.byIcon(Icons.check_circle_rounded), findsOneWidget);
      noSize();
      store.step(1);
      await tester.pump();
      await tester.pumpAndSettle();
      noSize();
      await tester.tap(find.byKey(const Key('voice_packs_start')));
      await tester.pumpAndSettle();
      expect(result, isTrue);
    });
  });
}
