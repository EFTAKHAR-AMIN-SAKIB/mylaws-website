import 'dart:async';

import 'package:flutter/services.dart';

import '../agent_audio.dart' show MicStart;

/// The microphone for voice typing (android/.../DictationMic.kt). Nothing is recorded to the phone.
abstract class DictationMic {
  /// Asks for the microphone if needed. [onSound] gets 40 ms of 16 kHz, 16-bit mono sound and its loudness (0 to 1).
  /// [onLost]: a phone call or another app took the microphone.
  Future<MicStart> start(
      {required void Function(Uint8List pcm, double level) onSound, required VoidCallback onLost});
  Future<void> stop();
  Future<void> openSettings();
}

class PhoneDictationMic implements DictationMic {
  static const _calls = MethodChannel('bd.mylaws.app/dictation');
  static const _events = EventChannel('bd.mylaws.app/dictation/events');
  StreamSubscription<dynamic>? _sub;

  @override
  Future<MicStart> start(
      {required void Function(Uint8List pcm, double level) onSound, required VoidCallback onLost}) async {
    await _sub?.cancel();
    _sub = _events.receiveBroadcastStream().listen((e) {
      if (e is! Map) return;
      if (e['pcm'] case final Uint8List pcm) {
        onSound(pcm, (e['level'] as num?)?.toDouble() ?? 0);
      } else if (e['type'] == 'lost') {
        onLost();
      }
    }, onError: (_) {});
    try {
      return switch (await _calls.invokeMethod<String>('start')) {
        'ok' => MicStart.ok,
        'blocked' => MicStart.blocked,
        'blocked_forever' => MicStart.blockedForever,
        _ => MicStart.failed,
      };
    } on PlatformException {
      return MicStart.failed;
    } on MissingPluginException {
      return MicStart.failed;
    }
  }

  Future<void> _call(String method) async {
    try {
      await _calls.invokeMethod<void>(method);
    } on PlatformException {
      // Nothing is open.
    } on MissingPluginException {
      // Not an Android phone.
    }
  }

  @override
  Future<void> stop() async {
    await _call('stop');
    await _sub?.cancel();
    _sub = null;
  }

  @override
  Future<void> openSettings() => _call('openSettings');
}
