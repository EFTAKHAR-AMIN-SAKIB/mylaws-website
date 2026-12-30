import 'dart:convert';

import 'agent_text.dart';
import 'case_file.dart';

/// The written talk as both sides see it, and the loop from one typed message to its answer.
/// A port of src/lib/agent/writtenTalk.ts; the tool names are those of src/lib/agent/toolNames.ts.
class AgentTools {
  static const findLaw = 'find_law';
  static const updateCase = 'update_case_file';
  static const applicationFields = 'get_application_fields';
  static const prepareApplication = 'prepare_application';
  static const urgentHelp = 'show_urgent_help';

  /// Words that come with these are the answer already; words before the others are only "let me look".
  static const silent = {updateCase, urgentHelp};
}

class AgentCall {
  final String id;
  final String name;
  final Map<String, dynamic> args;

  /// The model's own mark on the call, sent back unchanged.
  final String? mark;
  const AgentCall({required this.id, required this.name, this.args = const {}, this.mark});

  static AgentCall? fromJson(dynamic j) {
    if (j is! Map || j['id'] is! String || j['name'] is! String) return null;
    return AgentCall(
      id: j['id'] as String,
      name: j['name'] as String,
      args: j['args'] is Map ? Map<String, dynamic>.from(j['args'] as Map) : const {},
      mark: j['mark'] is String ? j['mark'] as String : null,
    );
  }

  Map<String, dynamic> toJson() => {'id': id, 'name': name, 'args': args, if (mark != null) 'mark': mark};
}

class AgentReply {
  final String text;
  final List<AgentCall> calls;
  const AgentReply(this.text, [this.calls = const []]);
}

sealed class AgentTurn {
  const AgentTurn();
  Map<String, dynamic> toJson();
}

class UserTurn extends AgentTurn {
  final String text;
  const UserTurn(this.text);
  @override
  Map<String, dynamic> toJson() => {'role': 'user', 'text': text};
}

class AnswerTurn extends AgentTurn {
  final String text;
  const AnswerTurn(this.text);
  @override
  Map<String, dynamic> toJson() => {'role': 'agent', 'text': text};
}

class CallsTurn extends AgentTurn {
  final List<AgentCall> calls;
  const CallsTurn(this.calls);
  @override
  Map<String, dynamic> toJson() => {
        'role': 'calls',
        'calls': [for (final c in calls) c.toJson()]
      };
}

class ResultTurn extends AgentTurn {
  final String id;
  final Map<String, dynamic> result;
  const ResultTurn(this.id, this.result);
  @override
  Map<String, dynamic> toJson() => {'role': 'result', 'id': id, 'result': result};
}

/// A spoken talk that goes on in writing: the model gets the words that are on screen, and the case file.
/// [said] is the talk in order, each line with who said it.
List<AgentTurn> turnsFromTalk(Iterable<({bool person, String text})> said, CaseFile file) {
  final all = said.where((e) => e.text.trim().isNotEmpty).toList();
  final turns = <({bool person, String text})>[];
  for (final e in all.skip(all.length > 16 ? all.length - 16 : 0)) {
    final last = turns.lastOrNull;
    if (last != null && last.person == e.person) {
      final both = '${last.text}\n${e.text}';
      turns.last = (person: e.person, text: both.length > 6000 ? both.substring(both.length - 6000) : both);
    } else {
      turns.add((person: e.person, text: cutTo(e.text, 6000)));
    }
  }
  if (turns.isEmpty) return [];
  final known = file.title.isNotEmpty || file.facts.isNotEmpty
      ? '[The case file so far: ${cutTo(jsonEncode(file.forModel()), 6000)}]'
      : '';
  if (!turns.first.person) {
    turns.insert(0, (person: true, text: known.isEmpty ? '[The talk has started.]' : known));
  } else if (known.isNotEmpty) {
    turns.first = (person: true, text: '$known\n${turns.first.text}');
  }
  return [for (final t in turns) t.person ? UserTurn(t.text) : AnswerTurn(t.text)];
}

/// Keeps a long talk small: whole exchanges only, so no tool result loses its call.
List<AgentTurn> recentTurns(List<AgentTurn> turns, [int max = 40]) {
  if (turns.length <= max) return [...turns];
  final start = turns.indexWhere((t) => t is UserTurn, turns.length - max);
  return turns.sublist(start >= 0 ? start : turns.lastIndexWhere((t) => t is UserTurn));
}

/// When the beginning of a long talk is left out, the case file stands in for it.
List<AgentTurn> _withKnown(List<AgentTurn> sent, int all, String Function() known) {
  if (sent.length >= all || sent.isEmpty) return sent;
  final first = sent.first;
  final facts = known();
  if (first is! UserTurn || facts.isEmpty) return sent;
  return [
    UserTurn(cutTo('[The case file so far: ${cutTo(facts, 5000)}]\n${first.text}', 7900)),
    ...sent.skip(1),
  ];
}

bool _searched(List<AgentTurn> turns) =>
    turns.any((t) => t is CallsTurn && t.calls.any((c) => c.name == AgentTools.findLaw));

/// The first thing a person writes is looked up before a model reads it, so the answer starts from the law, one
/// round sooner. Nothing is added when nothing was found ("hello"). For a photographed paper, [about] holds its own
/// searches, and these are always made.
Future<void> searchFirst(List<AgentTurn> turns, Future<Map<String, dynamic>> Function(AgentCall) run,
    {List<String> about = const []}) async {
  final last = turns.lastOrNull;
  if (last is! UserTurn) return;
  if (about.isEmpty && (_searched(turns) || last.text.trim().split(RegExp(r'\s+')).length < 3)) return;
  for (final problem in about.isEmpty ? [cutTo(last.text, 900)] : about) {
    final call = AgentCall(id: 'first_${turns.length}', name: AgentTools.findLaw, args: {'problem': problem});
    final result = await run(call);
    final sections = result['sections'];
    if (sections is List && sections.isNotEmpty) {
      turns
        ..add(CallsTurn([call]))
        ..add(ResultTurn(call.id, result));
    }
  }
}

/// What is asked for the case file after an answer. It is not part of the talk.
String notesRequest(CaseFile file) =>
    '[Do not answer. Call ${AgentTools.updateCase} once for the talk above. The file now: ${cutTo(jsonEncode(file.forModel()), 5000)}. Give a title. Add every fact the person gave, every paper you named (for one already in the file, its exact name), every date, the law_ids your answers rest on, next_steps and quick_replies. Rows in the file may have been corrected by the person: leave them unless they said something newer.]';

const _maxRounds = 6;

/// Words that state the law: a section, a right, a punishment, a time limit.
final _statesLaw = RegExp(
    nfc(r'(?:ধারা|section)\s*[০-৯0-9]|আইন(?:ত|ে| অনুযায়ী|ানুযায়ী)\s|অধিকার|শাস্তি|জরিমানা|কারাদণ্ড|কর্মদিবস|দিনের মধ্যে|\b(?:by law|the law says|entitled|your right|penalt\w*|imprison\w*)\b'),
    caseSensitive: false,
    unicode: true);

/// One typed message, to its answer: asks the server, runs the tools it wants on this phone, and asks again until
/// there are words to show. Adds everything to [turns]. [onRecheck] is told when a draft is sent back.
Future<String> writtenAnswer(
  List<AgentTurn> turns, {
  required Future<AgentReply> Function(List<AgentTurn> turns, bool finish) ask,
  required Future<Map<String, dynamic>> Function(AgentCall call) run,
  List<String> Function(String text)? doubts,
  String Function()? known,
  void Function()? onRecheck,
}) async {
  var sentBack = false;
  for (var round = 1; round <= _maxRounds; round++) {
    final reply =
        await ask(_withKnown(recentTurns(turns), turns.length, known ?? () => ''), round == _maxRounds);
    if (reply.calls.isNotEmpty) {
      final results = await Future.wait([
        for (final call in reply.calls) run(call).then((r) => ResultTurn(call.id, r)),
      ]);
      turns
        ..add(CallsTurn(reply.calls))
        ..addAll(results);
      if (reply.text.isEmpty || reply.calls.any((c) => !AgentTools.silent.contains(c.name))) continue;
    }
    final mayAskAgain = !sentBack && round < _maxRounds - 1;
    // The rule is "search first". An answer that states the law without a search is asked for again.
    if (mayAskAgain && !_searched(turns) && _statesLaw.hasMatch(nfc(reply.text))) {
      sentBack = true;
      onRecheck?.call();
      turns.add(const UserTurn(
          '[Check: you were about to state the law without searching. Call find_law now, then answer from what it returns.]'));
      continue;
    }
    // A fee, time limit or number that is in none of the sources gets one chance to be put right.
    final unsure = mayAskAgain ? (doubts?.call(reply.text) ?? const <String>[]) : const <String>[];
    if (unsure.isNotEmpty) {
      sentBack = true;
      onRecheck?.call();
      turns.add(UserTurn(
          '[Check: your draft was not shown. It said: "${cutTo(reply.text, 1500)}". These are in nothing that find_law returned: ${unsure.join('; ')}. Write the answer again without them, or with what find_law really says. Search again if you need to. Do not mention this check.]'));
      continue;
    }
    turns.add(AnswerTurn(reply.text));
    return reply.text;
  }
  throw const AgentException('agent_unavailable');
}

/// A server error by its name: agent_daily_limit, rate_limited, offline, ...
class AgentException implements Exception {
  final String code;
  const AgentException(this.code);
  @override
  String toString() => 'AgentException($code)';
}
