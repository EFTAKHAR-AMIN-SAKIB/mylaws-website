import '../../core/logging/app_logger.dart';
import '../../core/services/offline_legal_inference_engine.dart';
import '../../domain/models/answer_response.dart';
import 'online_api_client.dart';

/// The answer rewritten in the other language by the website's /api/translate.
class RegeneratedAnswer {
  final String? understanding;
  final String? meaning;
  final String? whatToDoNext;

  /// Set only by the offline pack (it rebuilds the whole answer): the issue title and the steps.
  final String? heading;
  final List<String>? checklist;

  const RegeneratedAnswer({this.understanding, this.meaning, this.whatToDoNext, this.heading, this.checklist});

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

  /// Returns null when neither the service nor the offline pack gives a usable answer; the caller then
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
      // Offline, rate-limited or a server error: the offline pack answers the same question in the other
      // language. No answer text logged.
      AppLogger.w('Answer regenerate failed: ${e.runtimeType}; using the offline pack');
      // Only an answer made offline is rebuilt from the pack: an online answer may rest on sections the
      // pack answers differently, so it waits for the internet (the card says so).
      if (!isOfflineAnswer(answer)) return null;
      return offline(question: q, toBangla: toBangla, history: turns);
    }
  }

  static bool isOfflineAnswer(AnswerResponse a) =>
      a.engineProvenance == ProcessingEngine.offlineModel ||
      a.engineProvenance == ProcessingEngine.offlineBank ||
      a.engineProvenance == ProcessingEngine.offlineGuided;

  /// The question answered again from the offline law pack in the target language (see
  /// [OfflineLegalInferenceEngine.translateOffline]). Null if the pack has nothing to say in that language.
  static Future<RegeneratedAnswer?> offline({
    required String question,
    required bool toBangla,
    List<RegenerateTurn> history = const [],
  }) async {
    try {
      final res = await OfflineLegalInferenceEngine.translateOffline(
        question: question,
        toBangla: toBangla,
        history: [
          for (final t in history) {'role': t.role, 'content': t.content},
          {'role': 'user', 'content': question},
        ],
      );
      // "No reliable offline answer" is not a translation of the answer on screen.
      if (OfflineLegalInferenceEngine.lastGuideOutcome.startsWith('replaced_')) return null;
      final p = res.plainLanguageExplanation;
      final out = RegeneratedAnswer(
        understanding: res.problemSummary?.understanding,
        meaning: p?.meaning,
        whatToDoNext: p?.whatToDoNext,
        heading: res.problemSummary?.identifiedIssue,
        checklist: [for (final s in res.checklist) s.text],
      );
      return out.isEmpty ? null : out;
    } catch (e) {
      AppLogger.w('Offline translate failed: ${e.runtimeType}');
      return null;
    }
  }
}
