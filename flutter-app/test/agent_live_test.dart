import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/io_client.dart';
import 'package:mylaws/data/remote/agent_service.dart';
import 'package:mylaws/data/remote/online_api_client.dart';
import 'package:mylaws/domain/agent/agent_talk.dart';
import 'package:mylaws/domain/agent/letter.dart';
import 'package:mylaws/features/agent/agent_controller.dart';

import 'support/fake_agent.dart';

const _server = String.fromEnvironment('AGENT_SERVER');

/// A question spoken in English: a 16 kHz, 16-bit mono WAV file.
const _spoken = String.fromEnvironment('AGENT_SPOKEN');

/// A photographed notice, as a JPEG file.
const _paper = String.fromEnvironment('AGENT_PAPER');

class _AsOneDevice extends http.BaseClient {
  final _inner = IOClient(HttpClient());
  @override
  Future<http.StreamedResponse> send(http.BaseRequest request) {
    request.headers['x-mylaws-device-id'] = 'app-live-check-device-0001';
    return _inner.send(request);
  }
}

/// Prints what the models asked for, so a gap in the case file can be told from a fault in the app.
class _Loud extends OnlineAgentService {
  _Loud(super.client);
  @override
  Future<AgentReply> write(List<AgentTurn> turns,
      {required String language, bool finish = false, bool notes = false}) async {
    final reply = await super.write(turns, language: language, finish: finish, notes: notes);
    for (final c in reply.calls) {
      debugPrint('  asked: ${jsonEncode(c.toJson()..remove('mark'))}');
    }
    return reply;
  }
}

/// One real talk with a running server and its real language models. Skipped unless a server is named:
///   flutter test test/agent_live_test.dart --dart-define=AGENT_SERVER=http://localhost:3200
void main() {
  test('one real question, from the search to the case file', () async {
    // Not TestWidgetsFlutterBinding: that one answers every web request with 400.
    final agent = AgentController(_Loud(OnlineApiClient(baseUrl: _server, client: _AsOneDevice())));
    final clock = Stopwatch()..start();
    var last = '';
    agent.addListener((s) {
      final now =
          '${s.work.map((w) => '${w.kind.name}:${w.status.name}${w.lawIds.isEmpty ? '' : w.lawIds}').join(' > ')}'
          '${s.noting ? ' noting' : ''}${s.problem == null ? '' : ' PROBLEM ${s.problem}'}';
      if (now != last) debugPrint('${clock.elapsed.inMilliseconds} ms  $now');
      last = now;
    });
    agent.send('আমার মালিক তিন মাসের বেতন দিচ্ছে না। আমি একটা গার্মেন্টসে কাজ করি। কী করব?', language: 'bn');
    while (agent.state.working || agent.state.noting) {
      await Future<void>.delayed(const Duration(milliseconds: 100));
    }
    final answer = agent.state.entries.last;
    debugPrint(answer.text);
    debugPrint('${agent.state.file.forModel()}\nasks ${agent.state.file.asks}');
    expect(agent.state.problem, isNull);
    expect(answer, isA<AnswerEntry>());
    expect((answer as AnswerEntry).used, isNotEmpty);
    expect(agent.state.file.facts, isNotEmpty);
  }, skip: _server.isEmpty ? 'needs a running server' : false, timeout: const Timeout(Duration(minutes: 3)));

  test('one real photographed notice, from the picture to the answer', () async {
    final agent = AgentController(_Loud(OnlineApiClient(baseUrl: _server, client: _AsOneDevice())));
    final clock = Stopwatch()..start();
    final letter = await agent.readPhoto(File(_paper).readAsBytesSync());
    debugPrint('${clock.elapsed.inMilliseconds} ms  read: ${letter.title} | ${letter.about} | ${letter.names}\n${letter.text}');
    debugPrint('to compare: ${Letter.keyNumbers(letter.text)}');
    agent.send('কাগজের ছবি: ${letter.title}', language: 'bn', letter: letter);
    while (agent.state.working || agent.state.noting) {
      await Future<void>.delayed(const Duration(milliseconds: 100));
    }
    final answer = agent.state.entries.last;
    debugPrint('${clock.elapsed.inMilliseconds} ms\n${answer.text}');
    debugPrint('${agent.state.file.forModel()}');
    expect(agent.state.problem, isNull);
    expect(answer, isA<AnswerEntry>());
    debugPrint('used ${(answer as AnswerEntry).used}  doubts ${answer.doubts}');
  },
      skip: _server.isEmpty || _paper.isEmpty ? 'needs a running server and a picture' : false,
      timeout: const Timeout(Duration(minutes: 3)));

  test('one real spoken talk: heard, looked up, answered in sound and words', () async {
    final audio = FakeAudio();
    final agent =
        AgentController(_Loud(OnlineApiClient(baseUrl: _server, client: _AsOneDevice())), audio: () => audio);
    final clock = Stopwatch()..start();
    var last = '';
    agent.addListener((s) {
      final now = '${s.call.name} ${s.activity.name}${s.problem == null ? '' : ' PROBLEM ${s.problem}'}';
      if (now != last) debugPrint('${clock.elapsed.inMilliseconds} ms  $now');
      last = now;
    });
    Future<void> until(bool Function() ok, int seconds) async {
      final end = clock.elapsed + Duration(seconds: seconds);
      while (!ok() && clock.elapsed < end && agent.state.problem == null) {
        await Future<void>.delayed(const Duration(milliseconds: 40));
      }
    }

    bool turnOver() => agent.state.entries.isNotEmpty && !agent.state.entries.any((e) => e.open);
    await agent.talk(language: 'en');
    await until(turnOver, 25);
    audio.finish();
    expect(agent.state.problem, isNull);

    // At the speed of speech, then silence, as a microphone would send it.
    final wav = File(_spoken).readAsBytesSync();
    final asked = clock.elapsed;
    for (var at = 44; at < wav.length + 32000 * 2; at += 1280) {
      final piece = Uint8List(1280);
      if (at < wav.length) piece.setRange(0, math.min(1280, wav.length - at), wav, at);
      audio.onSound?.call(piece, at < wav.length ? 0.1 : 0);
      await Future<void>.delayed(const Duration(milliseconds: 40));
    }
    debugPrint('spoke for ${(clock.elapsed - asked).inMilliseconds} ms');
    bool withLaw() => agent.state.entries.whereType<AnswerEntry>().any((e) => !e.open && e.used.isNotEmpty);
    int answers() => agent.state.entries.whereType<AnswerEntry>().where((e) => !e.open).length;
    final before = answers();
    await until(() => withLaw() || (answers() > before && agent.state.activity != CallActivity.searching), 30);
    audio.finish();
    // It may ask one thing first, as a person would.
    if (!withLaw()) agent.send('It is a private garment factory, outside any EPZ.', language: 'en');
    await until(withLaw, 35);
    for (final e in agent.state.entries) {
      debugPrint('${e is PersonEntry ? 'PERSON' : 'AGENT '} ${e.text}');
    }
    debugPrint('sound pieces ${audio.played}, file ${agent.state.file.forModel()}');
    final said = agent.state.entries.whereType<AnswerEntry>().toList();
    agent.dispose();
    expect(audio.played, greaterThan(0));
    expect(said.expand((a) => a.used), isNotEmpty);
  },
      skip: _server.isEmpty || _spoken.isEmpty ? 'needs a running server and a recording' : false,
      timeout: const Timeout(Duration(minutes: 2)));
}
