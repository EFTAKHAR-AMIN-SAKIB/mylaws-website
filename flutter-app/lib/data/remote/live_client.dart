import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;
import 'dart:typed_data';

import '../../domain/agent/agent_talk.dart';

/// One spoken conversation with the live model over a WebSocket. A port of src/lib/agent/liveClient.ts: it
/// reconnects by itself with the session handle, and changes to the backup model when the first one is full.
/// The address carries a one-talk token, so nothing here is ever logged.
class LivePass {
  final String token;
  final String model;
  final DateTime expiresAt;

  /// Another model, with its own limit, for when the first one is full.
  final ({String token, String model})? backup;
  const LivePass({required this.token, required this.model, required this.expiresAt, this.backup});

  static LivePass? fromJson(Map<String, dynamic> j) {
    final backup = j['backup'];
    if (j['token'] is! String || j['model'] is! String || j['expiresAt'] is! num) return null;
    return LivePass(
      token: j['token'] as String,
      model: j['model'] as String,
      expiresAt: DateTime.fromMillisecondsSinceEpoch((j['expiresAt'] as num).toInt()),
      backup: backup is Map && backup['token'] is String && backup['model'] is String
          ? (token: backup['token'] as String, model: backup['model'] as String)
          : null,
    );
  }
}

enum LiveEnd { expired, lost, busy }

sealed class LiveEvent {
  const LiveEvent();
}

class LiveReady extends LiveEvent {
  const LiveReady();
}

class LiveSound extends LiveEvent {
  final Uint8List pcm;
  const LiveSound(this.pcm);
}

/// A piece of caption of what the person said, or of what the agent says.
class LiveWords extends LiveEvent {
  final bool person;
  final String text;
  const LiveWords(this.text, {required this.person});
}

class LiveTool extends LiveEvent {
  final AgentCall call;
  const LiveTool(this.call);
}

class LiveInterrupted extends LiveEvent {
  const LiveInterrupted();
}

class LiveTurnDone extends LiveEvent {
  const LiveTurnDone();
}

class LiveReconnecting extends LiveEvent {
  const LiveReconnecting();
}

/// The backup model took over. [needsContext]: it knows nothing of the talk so far and must be told.
class LiveSwitched extends LiveEvent {
  final LivePass pass;
  final bool needsContext;
  const LiveSwitched(this.pass, this.needsContext);
}

class LiveClosed extends LiveEvent {
  final LiveEnd reason;
  const LiveClosed(this.reason);
}

typedef OpenSocket = Future<WebSocket> Function(Uri uri);

class LiveClient {
  static const _host = 'generativelanguage.googleapis.com';
  static const _path =
      '/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';
  static const _maxRetries = 3;
  static const _setupTimeout = Duration(seconds: 12);

  LivePass _pass;
  final void Function(LiveEvent) _onEvent;
  final OpenSocket _openSocket;

  LiveClient(this._pass, this._onEvent, {String? handle, OpenSocket? openSocket})
      : _handle = handle,
        _openSocket = openSocket ?? ((uri) => WebSocket.connect(uri.toString()));

  WebSocket? _ws;

  /// Goes up with every line opened or dropped, so a late sign from an old one is ignored.
  int _line = 0;
  bool _ready = false;
  bool _everReady = false;
  bool _stopped = false;
  int _retries = 0;
  String? _handle;
  List<Map<String, dynamic>> _queue = [];
  Timer? _setupTimer, _retryTimer, _expiryTimer;

  /// Tool calls the present conversation still waits for.
  final _asked = <String>{};

  /// Lets a later call carry on this conversation.
  String? get resumeHandle => _handle;

  Duration get _left => _pass.expiresAt.difference(DateTime.now());

  void connect() {
    final wait = _left - const Duration(seconds: 2);
    _expiryTimer = Timer(wait.isNegative ? Duration.zero : wait, () => _finish(LiveEnd.expired));
    unawaited(_open());
  }

  void sendText(String text) => _send({
        'realtimeInput': {'text': text}
      }, keep: true);

  /// 16 kHz, 16-bit mono sound. Dropped while the line is down: old sound is worse than none.
  void sendAudio(Uint8List pcm) {
    if (!_ready) return;
    _send({
      'realtimeInput': {
        'audio': {'data': base64Encode(pcm), 'mimeType': 'audio/pcm;rate=16000'}
      }
    }, keep: false);
  }

  void micOff() => _send({
        'realtimeInput': {'audioStreamEnd': true}
      }, keep: false);

  void toolResult(AgentCall call, Map<String, dynamic> response, {bool silent = false}) {
    if (!_asked.remove(call.id)) return;
    _send({
      'toolResponse': {
        'functionResponses': [
          {'id': call.id, 'name': call.name, 'response': response, if (silent) 'scheduling': 'SILENT'}
        ]
      }
    }, keep: true);
  }

  void close() {
    _stopped = true;
    _setupTimer?.cancel();
    _retryTimer?.cancel();
    _expiryTimer?.cancel();
    _queue = [];
    _dropSocket();
  }

  void _finish(LiveEnd reason) {
    if (_stopped) return;
    if ((reason == LiveEnd.busy || (reason == LiveEnd.lost && !_everReady)) && _switchToBackup()) return;
    close();
    _onEvent(LiveClosed(reason));
  }

  bool _switchToBackup() {
    final backup = _pass.backup;
    if (backup == null || _left < const Duration(seconds: 5)) return false;
    _setupTimer?.cancel();
    _retryTimer?.cancel();
    _dropSocket();
    final needsContext = _everReady || _handle != null;
    // What waited belonged to the old conversation, unless that one never began.
    if (needsContext) _queue = [];
    _pass = LivePass(token: backup.token, model: backup.model, expiresAt: _pass.expiresAt);
    _handle = null;
    _asked.clear();
    _everReady = false;
    _retries = 0;
    unawaited(_open());
    _onEvent(LiveSwitched(_pass, needsContext));
    return true;
  }

  void _dropSocket() {
    _line++;
    final ws = _ws;
    _ws = null;
    _ready = false;
    ws?.close(1000).catchError((_) {});
  }

  void _send(Map<String, dynamic> message, {required bool keep}) {
    if (_stopped) return;
    final ws = _ws;
    if (_ready && ws != null) {
      ws.add(jsonEncode(message));
    } else if (keep) {
      _queue.add(message);
    }
  }

  Future<void> _open() async {
    final line = ++_line;
    _setupTimer = Timer(_setupTimeout, _reconnect);
    final WebSocket ws;
    try {
      ws = await _openSocket(Uri.https(_host, _path, {'access_token': _pass.token}).replace(scheme: 'wss'));
    } catch (_) {
      if (line == _line) _reconnect();
      return;
    }
    if (line != _line || _stopped) {
      unawaited(ws.close(1000).catchError((_) {}));
      return;
    }
    _ws = ws;
    ws.listen(
      (data) {
        if (line == _line) _receive(data);
      },
      onError: (_) {},
      onDone: () {
        if (line != _line) return;
        // Our account's own limit: trying again at once cannot help.
        final full = ws.closeCode == 1011 &&
            RegExp('quota|exhausted', caseSensitive: false).hasMatch(ws.closeReason ?? '');
        full ? _finish(LiveEnd.busy) : _reconnect();
      },
    );
    ws.add(jsonEncode({
      'setup': {
        'model': _pass.model,
        if (_handle != null) 'sessionResumption': {'handle': _handle}
      }
    }));
  }

  void _reconnect() {
    _setupTimer?.cancel();
    _dropSocket();
    if (_stopped) return;
    if (_left < const Duration(seconds: 5)) return _finish(LiveEnd.expired);
    // A line that never gave us a handle cannot be picked up again: the token starts only one conversation.
    if (_handle == null || _retries >= _maxRetries) return _finish(LiveEnd.lost);
    _onEvent(const LiveReconnecting());
    _retryTimer = Timer(Duration(milliseconds: 400 * math.pow(2, _retries++).toInt()), () => unawaited(_open()));
  }

  void _receive(dynamic data) {
    final dynamic m;
    try {
      m = jsonDecode(data is String ? data : utf8.decode(data as List<int>));
    } catch (_) {
      return;
    }
    if (m is! Map) return;
    if (m['setupComplete'] != null) {
      _setupTimer?.cancel();
      _ready = _everReady = true;
      _retries = 0;
      final waiting = _queue;
      _queue = [];
      _onEvent(const LiveReady());
      for (final w in waiting) {
        _send(w, keep: true);
      }
    }
    final update = m['sessionResumptionUpdate'];
    if (update is Map && update['resumable'] != false) {
      if (update['newHandle'] case final String handle when handle.isNotEmpty) _handle = handle;
    }
    String words(dynamic t) => t is Map && t['text'] is String ? t['text'] as String : '';
    List<dynamic> list(dynamic v) => v is List ? v : const [];
    final c = m['serverContent'];
    if (c is Map) {
      if (c['interrupted'] == true) _onEvent(const LiveInterrupted());
      final person = words(c['inputTranscription']);
      if (person.isNotEmpty) _onEvent(LiveWords(person, person: true));
      final turn = c['modelTurn'];
      for (final part in list(turn is Map ? turn['parts'] : null)) {
        final sound = part is Map && part['inlineData'] is Map ? part['inlineData']['data'] : null;
        if (sound is! String || sound.length <= 8) continue;
        try {
          _onEvent(LiveSound(base64Decode(base64.normalize(sound))));
        } on FormatException {
          // One broken piece of sound is not worth ending the talk.
        }
      }
      final agent = words(c['outputTranscription']);
      if (agent.isNotEmpty) _onEvent(LiveWords(agent, person: false));
      if (c['turnComplete'] == true) _onEvent(const LiveTurnDone());
    }
    final gone = m['toolCallCancellation'];
    _asked.removeAll(list(gone is Map ? gone['ids'] : null));
    final asked = m['toolCall'];
    for (final f in list(asked is Map ? asked['functionCalls'] : null)) {
      final call = AgentCall.fromJson(f);
      if (call == null) continue;
      _asked.add(call.id);
      _onEvent(LiveTool(call));
    }
    // The service is about to hang up: move to a new line first.
    if (m['goAway'] != null) _reconnect();
  }
}
