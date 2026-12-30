// Stand-ins for the agent's server, the phone's sound and the live line. They act only when a test says so.
import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui';

import 'package:mylaws/core/services/agent_audio.dart';
import 'package:mylaws/data/remote/agent_service.dart';
import 'package:mylaws/data/remote/live_client.dart';
import 'package:mylaws/domain/agent/agent_talk.dart';
import 'package:mylaws/domain/agent/letter.dart';

/// Answers only when the test says so, so every step of the work can be looked at while it runs.
class FakeAgentService implements AgentService {
  final searches = <(String, Completer<LawFind>)>[];
  final rounds = <(List<AgentTurn>, bool, Completer<AgentReply>)>[];
  int calls = 0;
  AgentException? noCall;

  @override
  Future<LawFind> findLaw({required String problem, required String legalWords, required String language}) {
    searches.add((problem, Completer()));
    return searches.last.$2.future;
  }

  @override
  Future<AgentReply> write(List<AgentTurn> turns,
      {required String language, bool finish = false, bool notes = false}) {
    rounds.add(([...turns], notes, Completer()));
    return rounds.last.$3.future;
  }

  @override
  Future<LivePass> startCall({required String language}) async {
    calls++;
    if (noCall != null) throw noCall!;
    return LivePass(token: 't$calls', model: 'models/a', expiresAt: DateTime.now().add(const Duration(minutes: 15)));
  }

  final photos = <(Uint8List, Completer<Letter>)>[];

  @override
  Future<Letter> readPhoto(Uint8List jpeg) {
    photos.add((jpeg, Completer()));
    return photos.last.$2.future;
  }

  void reply(String text, [List<AgentCall> calls = const []]) => rounds.last.$3.complete(AgentReply(text, calls));
}

class FakeAudio implements AgentAudio {
  MicStart answer = MicStart.ok;
  void Function(Uint8List, double)? onSound;
  VoidCallback? onLost;
  int played = 0, hushed = 0;
  bool closed = false, settings = false;

  @override
  bool speaking = false;
  @override
  double level = 0.12;
  @override
  VoidCallback? onQuiet;

  @override
  Future<MicStart> startMic(
      {required void Function(Uint8List pcm, double level) onSound, required VoidCallback onLost}) async {
    this.onSound = onSound;
    this.onLost = onLost;
    return answer;
  }

  @override
  Future<void> stopMic() async => onSound = null;
  @override
  void play(Uint8List pcm) {
    played++;
    speaking = true;
  }

  @override
  void hush() {
    hushed++;
    speaking = false;
  }

  /// Everything said has been heard.
  void finish() {
    speaking = false;
    onQuiet?.call();
  }

  @override
  Future<void> close() async => closed = true;
  @override
  Future<void> openSettings() async => settings = true;
}

class FakeLine implements LiveClient {
  final LivePass pass;
  final void Function(LiveEvent) tell;
  final String? startedWith;
  FakeLine(this.pass, this.tell, {String? handle}) : startedWith = handle;

  final texts = <String>[];
  final results = <(AgentCall, Map<String, dynamic>, bool)>[];
  int sounds = 0, micOffs = 0;
  bool connected = false, closed = false;

  @override
  String? resumeHandle;
  @override
  void connect() => connected = true;
  @override
  void sendText(String text) => texts.add(text);
  @override
  void sendAudio(Uint8List pcm) => sounds++;
  @override
  void micOff() => micOffs++;
  @override
  void toolResult(AgentCall call, Map<String, dynamic> response, {bool silent = false}) =>
      results.add((call, response, silent));
  @override
  void close() => closed = true;
  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);

  void person(String text) => tell(LiveWords(text, person: true));
  void agent(String text) {
    tell(LiveSound(Uint8List(960)));
    tell(LiveWords(text, person: false));
  }
}

final agentFixture =
    jsonDecode(File('test/fixtures/agent_parity.json').readAsStringSync()) as Map<String, dynamic>;
final agentSections = [for (final p in agentFixture['provisions'] as List) OnlineAgentService.provision(p)];

LawFind lawFind([int n = 2]) => LawFind(
      law: {
        'sections': [for (final p in agentSections.take(n)) {'law_id': p.id, 'says': p.plainExplanation}]
      },
      provisions: agentSections.take(n).toList(),
    );
