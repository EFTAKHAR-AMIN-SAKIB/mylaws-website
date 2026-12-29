import 'dart:async';

import 'package:flutter/services.dart';

enum MicStart { ok, blocked, blockedForever, failed }

/// Microphone in, voice out, for a spoken talk with the agent. Nothing is recorded to the phone.
abstract class AgentAudio {
  /// Asks for the microphone if needed. [onSound] gets 40 ms of 16 kHz, 16-bit mono sound and its loudness (0 to 1).
  /// [onLost]: a phone call or another app took the sound.
  Future<MicStart> startMic(
      {required void Function(Uint8List pcm, double level) onSound, required VoidCallback onLost});
  Future<void> stopMic();

  /// 24 kHz, 16-bit mono sound, played after what is waiting already.
  void play(Uint8List pcm);

  /// The person spoke over the agent: silence at once.
  void hush();

  /// Something said is still being heard.
  bool get speaking;

  /// Loudness of what is being said now, 0 to 1.
  double get level;

  /// Called when everything said so far has been heard.
  VoidCallback? onQuiet;
  Future<void> close();
  Future<void> openSettings();
}

/// The phone's own voice-call path (android/.../AgentAudio.kt), which takes the agent's voice out of the microphone.
class PhoneAgentAudio implements AgentAudio {
  static const _calls = MethodChannel('bd.mylaws.app/agent_audio');
  static const _events = EventChannel('bd.mylaws.app/agent_audio/events');

  StreamSubscription<dynamic>? _sub;
  void Function(Uint8List, double)? _onSound;
  VoidCallback? _onLost;
  int _sent = 0;
  bool _speaking = false;
  double _level = 0;

  @override
  VoidCallback? onQuiet;

  @override
  bool get speaking => _speaking;

  @override
  double get level => _speaking ? _level : 0;

  void _onEvent(dynamic e) {
    if (e is! Map) return;
    switch (e['type']) {
      case 'mic':
        if (e['pcm'] case final Uint8List pcm) _onSound?.call(pcm, (e['level'] as num?)?.toDouble() ?? 0);
      case 'voice':
        _level = (e['level'] as num?)?.toDouble() ?? 0;
      case 'quiet':
        // More may have been sent while this message was on its way.
        if (!_speaking || e['handled'] != _sent) return;
        _speaking = false;
        onQuiet?.call();
      case 'lost':
        _onLost?.call();
    }
  }

  @override
  Future<MicStart> startMic(
      {required void Function(Uint8List pcm, double level) onSound, required VoidCallback onLost}) async {
    _onSound = onSound;
    _onLost = onLost;
    _sub ??= _events.receiveBroadcastStream().listen(_onEvent, onError: (_) {});
    try {
      return switch (await _calls.invokeMethod<String>('startMic')) {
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

  Future<void> _call(String method, [Object? arguments]) async {
    try {
      await _calls.invokeMethod<void>(method, arguments);
    } on PlatformException {
      // The talk goes on in writing.
    } on MissingPluginException {
      // Not an Android phone.
    }
  }

  @override
  Future<void> stopMic() {
    _onSound = null;
    return _call('stopMic');
  }

  @override
  void play(Uint8List pcm) {
    if (pcm.length < 2) return;
    _sent++;
    _speaking = true;
    unawaited(_call('play', pcm));
  }

  @override
  void hush() {
    if (!_speaking) return;
    _speaking = false;
    unawaited(_call('hush'));
    onQuiet?.call();
  }

  @override
  Future<void> close() async {
    _onSound = null;
    _onLost = null;
    _speaking = false;
    _sent = 0;
    await _call('close');
    await _sub?.cancel();
    _sub = null;
  }

  @override
  Future<void> openSettings() => _call('openSettings');
}
