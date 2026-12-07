import '../../core/logging/app_logger.dart';
import '../../domain/models/answer_response.dart';
import 'online_api_client.dart';

/// The answer rewritten in the other language by the website's /api/translate.
class RegeneratedAnswer {
  final String? understanding;
  final String? meaning;
  final String? whatToDoNext;

  const RegeneratedAnswer({this.understanding, this.meaning, this.whatToDoNext});

  bool get isEmpty =>
      (understanding ?? '').trim().isEmpty && (meaning ?? '').trim().isEmpty && (whatToDoNext ?? '').trim().isEmpty;
}

/// One earlier turn sent as context, like the website does.
class RegenerateTurn {
  final String role; // 'user' or 'assistant'
  final String content;
  const RegenerateTurn(this.role, this.content);
}

/// "Show in the other language" for an answer, the same way as the website: the server rebuilds the
/// answer in the target language from the same verified provisions (model under the source checker
/// for a signed-in citizen with a question left, otherwise the free bilingual workflow). No machine
/// translation of legal text and no third party.
///
/// Before this, the app only swapped phrases from a small on-device dictionary. Real answers are not
/// in that dictionary, so the "translated" answer came out half Bangla, half English.
class AnswerRegenerator {
  final OnlineApiClient _client;
  AnswerRegenerator(this._client);

  /// Returns null when the service cannot be reached or answers with nothing usable; the caller then
  /// keeps the on-device dictionary fallback.
  Future<RegeneratedAnswer?> regenerate({
    required String question,
    required bool toBangla,
    required AnswerResponse answer,
    List<RegenerateTurn> history = const [],
  }) async {
    final q = question.trim();
    if (q.isEmpty || q.length > 3000) return null;
    final sourceIds = <String>{
      ...answer.explanation.expand((c) => c.sourceIds),
      ...answer.relevantSourceIds,
    }.take(10).toList();
    final turns = history.length > 6 ? history.sublist(history.length - 6) : history;
    try {
      final data = await _client.post('/api/translate', {
        'question': q,
        'targetLang': toBangla ? 'bn' : 'en',
        'conversationHistory': [
          for (final t in turns)
            {'role': t.role, 'content': t.content.length > 1000 ? t.content.substring(0, 1000) : t.content},
        ],
        'sourceIds': sourceIds,
      });
      final tr = data['translated'];
      if (tr is! Map) return null;
      String? s(String k) {
        final v = tr[k];
        return v is String && v.trim().isNotEmpty ? v : null;
      }

      final out = RegeneratedAnswer(
        understanding: s('understanding'),
        meaning: s('meaning') ?? s('directAnswer'),
        whatToDoNext: s('whatToDoNext'),
      );
      return out.isEmpty ? null : out;
    } catch (e) {
      // Offline, rate-limited or a server error: the dictionary fallback is used. No answer text logged.
      AppLogger.w('Answer regenerate failed: ${e.runtimeType}');
      return null;
    }
  }
}
