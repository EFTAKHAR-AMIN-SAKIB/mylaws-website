import 'dart:async';
import 'dart:ffi';
import 'dart:isolate';
import 'dart:typed_data';

import 'tiny_asr.dart';

/// Turns sound into words on the phone itself.
abstract class VoiceEngine {
  /// Gets ready for one dictation; false when it cannot run on this phone. [onText] gets everything heard so far.
  Future<bool> start(
      {required String model,
      required String vad,
      required String lang,
      required bool slowPhone,
      required void Function(String text) onText});
  void add(Uint8List pcm);

  /// The final words.
  Future<String> finish();
  void cancel();

  /// Gives the memory back.
  void close();
}

/// TinyASR in an isolate of its own, so the screen never waits for it.
class TinyAsrEngine implements VoiceEngine {
  /// Legal words that people say and that sound like something else.
  static const _bnWords = 'এনআইডি জিডি এফআইআর নামজারি খতিয়ান দলিল এজাহার যৌতুক দেনমোহর তালাক উচ্ছেদ বাড়িওয়ালা '
      'শ্রম আইন ধারা মামলা জামিন আপিল আদালত লিগ্যাল এইড ওয়ারিশ';

  Isolate? _isolate;
  SendPort? _to;
  ReceivePort? _from;
  void Function(String)? _onText;
  Completer<bool>? _starting;
  Completer<String>? _finishing;

  /// Words of an earlier dictation that arrive late are not shown.
  int _turn = 0;

  Future<void> _open() async {
    if (_to != null) return;
    final from = _from = ReceivePort();
    final port = Completer<SendPort?>();
    from.listen((m) {
      switch (m) {
        case final SendPort p:
          port.complete(p);
        case ['started', final int turn, final bool ok] when turn == _turn:
          _settle(_starting, ok);
        case ['text', final int turn, final String text] when turn == _turn:
          _onText?.call(text);
        case ['final', final int turn, final String text] when turn == _turn:
          _settle(_finishing, text);
        // The isolate failed: [error, stack].
        case [final String _, _]:
          if (!port.isCompleted) port.complete(null);
          close();
      }
    });
    _isolate = await Isolate.spawn(_work, from.sendPort, onError: from.sendPort, debugName: 'voice-typing');
    _to = await port.future;
  }

  static void _settle<T>(Completer<T>? c, T value) {
    if (c != null && !c.isCompleted) c.complete(value);
  }

  @override
  Future<bool> start(
      {required String model,
      required String vad,
      required String lang,
      required bool slowPhone,
      required void Function(String text) onText}) async {
    await _open();
    final to = _to;
    if (to == null) return false;
    _onText = onText;
    final starting = _starting = Completer<bool>();
    to.send(['start', ++_turn, model, vad, lang, lang == 'bn' ? _bnWords : '', slowPhone]);
    return starting.future;
  }

  @override
  void add(Uint8List pcm) => _to?.send(pcm);

  @override
  Future<String> finish() {
    final to = _to;
    if (to == null) return Future.value('');
    final finishing = _finishing = Completer<String>();
    to.send(['finish']);
    return finishing.future;
  }

  @override
  void cancel() {
    _turn++;
    _onText = null;
    _settle(_starting, false);
    _settle(_finishing, '');
    _to?.send(['cancel']);
  }

  @override
  void close() {
    cancel();
    // The isolate frees the library's memory, which its end alone would not.
    _to?.send(['close']);
    _from?.close();
    _to = null;
    _from = null;
    _isolate = null;
  }

  /// For tests: whether the isolate is running.
  bool get open => _isolate != null;

  static void _work(SendPort out) {
    final inbox = ReceivePort();
    out.send(inbox.sendPort);
    TinyAsr? asr;
    String? loaded;
    var turn = 0;
    var heard = HeardWords();
    var shown = '';
    inbox.listen((m) {
      switch (m) {
        case final Uint8List pcm:
          heard.add(asr?.push(pcm) ?? const []);
          if (heard.text != shown) out.send(['text', turn, shown = heard.text]);
        case ['start', final int t, final String model, final String vad, final String lang, final String words, final bool slow]:
          turn = t;
          heard = HeardWords();
          shown = '';
          var ok = false;
          try {
            asr ??= TinyAsr(DynamicLibrary.open('libtinyasr.so'));
            if (loaded != model) loaded = asr!.load(model, vad, threads: slow ? 2 : 4) ? model : null;
            ok = loaded != null && asr!.start(lang, words: words, slowPhone: slow);
          } on ArgumentError {
            // No library for this phone's processor.
          }
          out.send(['started', t, ok]);
        case ['finish']:
          heard.add(asr?.finish() ?? const []);
          asr?.stop();
          out.send(['final', turn, heard.finalText]);
        case ['cancel']:
          asr?.stop();
        case ['close']:
          asr?.close();
          inbox.close();
      }
    });
  }
}
