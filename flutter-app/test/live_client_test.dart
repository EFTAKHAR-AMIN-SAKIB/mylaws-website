// The live line against a small WebSocket server on this computer: setup, captions, tools, reconnecting, backup.
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/data/remote/live_client.dart';

void main() {
  late HttpServer server;
  final sockets = <WebSocket>[];
  final tokens = <String>[];
  final heard = <Map<String, dynamic>>[];
  final events = <LiveEvent>[];
  LiveClient? client;

  setUp(() async {
    sockets.clear();
    tokens.clear();
    heard.clear();
    events.clear();
    server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    server.listen((req) async {
      tokens.add(req.uri.queryParameters['access_token'] ?? '');
      final ws = await WebSocketTransformer.upgrade(req);
      sockets.add(ws);
      ws.listen((m) => heard.add(jsonDecode(m as String) as Map<String, dynamic>));
    });
  });
  tearDown(() async {
    client?.close();
    await server.close(force: true);
  });

  Future<void> until(bool Function() ok) async {
    for (var i = 0; i < 300 && !ok(); i++) {
      await Future<void>.delayed(const Duration(milliseconds: 10));
    }
    expect(ok(), isTrue);
  }

  void open({bool backup = false}) {
    client = LiveClient(
      LivePass(
          token: 'one',
          model: 'models/a',
          expiresAt: DateTime.now().add(const Duration(minutes: 5)),
          backup: backup ? (token: 'two', model: 'models/b') : null),
      events.add,
      openSocket: (uri) {
        expect(uri.scheme, 'wss');
        expect(uri.host, 'generativelanguage.googleapis.com');
        return WebSocket.connect('ws://127.0.0.1:${server.port}/?${uri.query}');
      },
    )..connect();
  }

  void say(Map<String, dynamic> m) => sockets.last.add(utf8.encode(jsonEncode(m)));

  test('waits for the setup, then sends; reads captions, sound and tools', () async {
    open();
    client!.sendText('hello');
    client!.sendAudio(Uint8List(4));
    await until(() => heard.length == 1);
    expect(heard.single, {
      'setup': {'model': 'models/a'}
    });
    say({'setupComplete': {}});
    await until(() => heard.length == 2);
    expect(heard[1]['realtimeInput'], {'text': 'hello'}, reason: 'sound from before the line was up is dropped');
    client!.sendAudio(Uint8List.fromList([1, 2, 3, 4]));
    await until(() => heard.length == 3);
    expect(heard[2]['realtimeInput']['audio'], {'data': 'AQIDBA==', 'mimeType': 'audio/pcm;rate=16000'});

    say({
      'serverContent': {
        'inputTranscription': {'text': 'বেতন'},
        'outputTranscription': {'text': 'শুনছি'},
        'modelTurn': {
          'parts': [
            {
              'inlineData': {'data': base64Encode(List.filled(12, 7))}
            }
          ]
        },
        'turnComplete': true,
      },
      'toolCall': {
        'functionCalls': [
          {
            'id': 'c1',
            'name': 'find_law',
            'args': {'problem': 'x'}
          }
        ]
      },
    });
    await until(() => events.whereType<LiveTool>().isNotEmpty);
    expect([for (final e in events) e.runtimeType],
        [LiveReady, LiveWords, LiveSound, LiveWords, LiveTurnDone, LiveTool]);
    final call = events.whereType<LiveTool>().single.call;
    client!.toolResult(call, {'ok': true}, silent: true);
    client!.toolResult(call, {'ok': true});
    await until(() => heard.length == 4);
    await Future<void>.delayed(const Duration(milliseconds: 60));
    expect(heard, hasLength(4), reason: 'each call is answered once');
    expect(heard[3]['toolResponse']['functionResponses'][0]['scheduling'], 'SILENT');
  });

  test('a dropped line is picked up again with its handle', () async {
    open();
    await until(() => heard.isNotEmpty);
    say({'setupComplete': {}});
    say({
      'sessionResumptionUpdate': {'resumable': true, 'newHandle': 'h1'}
    });
    await until(() => client!.resumeHandle == 'h1');
    await sockets.last.close(1001);
    await until(() => heard.length == 2);
    expect(events.last, isA<LiveReconnecting>());
    expect(heard[1]['setup']['sessionResumption'], {'handle': 'h1'});
  });

  test('a full model hands over to the backup, and only then gives up', () async {
    open(backup: true);
    await until(() => heard.isNotEmpty);
    say({'setupComplete': {}});
    await until(() => events.isNotEmpty);
    await sockets.last.close(1011, 'You exceeded your current quota');
    await until(() => heard.length == 2);
    expect(tokens, ['one', 'two']);
    expect(heard[1]['setup']['model'], 'models/b');
    expect(events.whereType<LiveSwitched>().single.needsContext, isTrue);
    await sockets.last.close(1011, 'You exceeded your current quota');
    await until(() => events.last is LiveClosed);
    expect((events.last as LiveClosed).reason, LiveEnd.busy);
  });
}
