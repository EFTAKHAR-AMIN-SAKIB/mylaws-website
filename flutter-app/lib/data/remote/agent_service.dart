import 'dart:typed_data';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../domain/agent/agent_talk.dart';
import '../../domain/agent/case_file.dart';
import '../../domain/agent/letter.dart';
import '../../domain/models/app_failure.dart';
import '../../domain/models/source_record.dart';
import 'live_client.dart';
import 'online_api_client.dart';

/// What one law search brought back.
class LawFind {
  /// What the language model is told.
  final Map<String, dynamic> law;
  final List<SourceRecord> provisions;
  final CaseGuide? guide;

  /// 'self_harm', 'danger' or null.
  final String? urgent;
  const LawFind({required this.law, this.provisions = const [], this.guide, this.urgent});
}

abstract class AgentService {
  Future<LawFind> findLaw({required String problem, required String legalWords, required String language});
  Future<AgentReply> write(List<AgentTurn> turns,
      {required String language, bool finish = false, bool notes = false});

  /// A pass for one spoken talk. The server counts it, and keeps the real key.
  Future<LivePass> startCall({required String language});

  /// Has the words on a photographed paper copied out. The photo is sent for this alone and kept nowhere.
  /// Throws [AgentException]: 'unreadable', 'private_card', 'photo_limit', ...
  Future<Letter> readPhoto(Uint8List jpeg);
}

/// The website's agent routes (/api/agent/law, /write, /session and /photo). Nothing is stored there; words are never
/// logged.
class OnlineAgentService implements AgentService {
  final OnlineApiClient _client;
  OnlineAgentService(this._client);

  @override
  Future<LawFind> findLaw(
      {required String problem, required String legalWords, required String language}) async {
    final j = await _post('/api/agent/law',
        {'problem': problem, 'legalWords': legalWords, 'language': language}, const Duration(seconds: 15));
    return LawFind(
      law: j['law'] is Map ? Map<String, dynamic>.from(j['law'] as Map) : const {},
      provisions: [
        for (final p in j['provisions'] is List ? j['provisions'] as List : const [])
          if (p is Map && p['id'] is String) provision(Map<String, dynamic>.from(p)),
      ],
      guide: CaseGuide.fromJson(j['guide']),
      urgent: j['urgent'] is String ? j['urgent'] as String : null,
    );
  }

  /// The website's record of a section, in the app's shape (it calls the plain-language text "explanation").
  static SourceRecord provision(Map<String, dynamic> p) =>
      SourceRecord.fromJson({...p, 'plainExplanation': p['plainExplanation'] ?? p['explanation']});

  @override
  Future<AgentReply> write(List<AgentTurn> turns,
      {required String language, bool finish = false, bool notes = false}) async {
    final j = await _post(
        '/api/agent/write',
        {
          'turns': [for (final t in turns) t.toJson()],
          'language': language,
          if (finish) 'finish': true,
          if (notes) 'notes': true,
        },
        Duration(seconds: notes ? 30 : 55));
    final calls = j['calls'];
    return AgentReply(
      j['text'] is String ? j['text'] as String : '',
      [
        for (final c in calls is List ? calls : const [])
          if (AgentCall.fromJson(c) case final AgentCall call) call
      ],
    );
  }

  @override
  Future<LivePass> startCall({required String language}) async {
    final pass = LivePass.fromJson(
        await _post('/api/agent/session', {'language': language}, const Duration(seconds: 20)));
    return pass ?? (throw const AgentException('agent_unavailable'));
  }

  @override
  Future<Letter> readPhoto(Uint8List jpeg) async {
    final j =
        await _named(() => _client.postJpeg('/api/agent/photo', jpeg, timeout: const Duration(seconds: 58)));
    if (j['problem'] is String) throw AgentException(j['problem'] as String);
    return Letter.fromJson(j) ?? (throw const AgentException('agent_unavailable'));
  }

  Future<Map<String, dynamic>> _post(String path, Map<String, dynamic> body, Duration timeout) =>
      _named(() => _client.post(path, body, timeout: timeout));

  /// The server's failures by their names.
  Future<Map<String, dynamic>> _named(Future<Map<String, dynamic>> Function() ask) async {
    try {
      return await ask();
    } on AppFailure catch (f) {
      throw AgentException(switch (f) {
        AuthFailure() => 'session_expired',
        NetworkFailure() => f.code == 'timeout' ? 'no_answer' : 'offline',
        RateLimitFailure() => f.code == 'RATE_LIMITED' ? 'rate_limited' : f.code!,
        _ => f.code ?? 'agent_unavailable',
      });
    }
  }
}

final agentServiceProvider =
    Provider<AgentService>((ref) => OnlineAgentService(ref.watch(apiClientProvider)));
