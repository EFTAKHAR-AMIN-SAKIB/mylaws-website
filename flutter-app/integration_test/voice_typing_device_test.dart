// Voice typing on a device: downloads the real speech files and writes out real clips with the library in the APK.
//   Serve a folder of 16 kHz mono WAV files (bn1.wav, bn3.wav, en1.wav) on port 8099, then
//   flutter test integration_test/voice_typing_device_test.dart --flavor dev -d <device>
//     --dart-define=CLIPS=http://10.0.2.2:8099
// It needs about 70 MB of download. The printed lines are the evidence; an emulator says nothing about phone speed.
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:integration_test/integration_test.dart';
import 'package:mylaws/core/config/voice_packs.dart';
import 'package:mylaws/core/services/voice_typing/voice_engine.dart';
import 'package:mylaws/core/services/voice_typing/voice_pack_store.dart';

const _clips = String.fromEnvironment('CLIPS', defaultValue: 'http://10.0.2.2:8099');

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('downloads, sets up and writes out Bangla and English', (tester) async {
    await tester.runAsync(() async {
      final store = VoicePackStore();
      final watch = Stopwatch()..start();
      await store.download(onProgress: (_) {});
      expect(await store.ready, isTrue);
      // ignore: avoid_print
      print('VOICE packs ready in ${watch.elapsed}');

      final engine = TinyAsrEngine();
      for (final (lang, clip, words) in [
        ('bn', 'bn1', ['বেতন', 'মালিক']),
        ('bn', 'bn3', ['ব্যাংক', 'চেক']),
        ('en', 'en1', ['employer', '25,000']),
      ]) {
        final wav = (await http.get(Uri.parse('$_clips/$clip.wav'))).bodyBytes;
        final partial = <String>[];
        watch.reset();
        expect(
            await engine.start(
                model: await store.pathOf(VoicePacks.of(lang)),
                vad: await store.pathOf(VoicePacks.vad),
                lang: lang,
                slowPhone: false,
                onText: partial.add),
            isTrue);
        final loaded = watch.elapsed;
        // 40 ms pieces, as the microphone gives them.
        for (var i = 44; i < wav.length; i += 1280) {
          engine.add(Uint8List.fromList(wav.sublist(i, i + 1280 > wav.length ? wav.length : i + 1280)));
        }
        final text = await engine.finish();
        // ignore: avoid_print
        print('VOICE $clip load=$loaded all=${watch.elapsed} partials=${partial.length} text=$text');
        for (final w in words) {
          expect(text, contains(w));
        }
      }
      engine.close();
    });
  }, timeout: const Timeout(Duration(minutes: 8)));
}
