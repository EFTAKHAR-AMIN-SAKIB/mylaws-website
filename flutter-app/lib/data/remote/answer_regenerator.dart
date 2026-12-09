import '../../core/logging/app_logger.dart';
import '../../core/services/offline_legal_inference_engine.dart';
import '../../domain/models/answer_response.dart';
import 'online_api_client.dart';

/// The answer rewritten in the other language by the website's /api/translate.
class RegeneratedAnswer {
  final String? understanding;
  final String? meaning;
  final String? whatToDoNext;

  /// The issue title (offline pack only) and the steps (faithful translation and offline pack).
  final String? heading;
  final List<String>? checklist;

  /// The draft offer's title and description (faithful translation only).
  final String? draftTitle;
  final String? draftDescription;

  const RegeneratedAnswer({
    this.understanding,
    this.meaning,
    this.whatToDoNext,
    this.heading,
    this.checklist,
    this.draftTitle,
    this.draftDescription,
  });

  bool get isEmpty =>
      (understanding ?? '').trim().isEmpty && (meaning ?? '').trim().isEmpty && (whatToDoNext ?? '').trim().isEmpty;
}

/// One earlier turn sent as context, like the website does.
class RegenerateTurn {
  final String role; // 'user' or 'assistant'
  final String content;
  const RegenerateTurn(this.role, this.content);
}

/// "Show in the other language" for an answer.
///
/// Since 2026-12-08 the app sends the exact texts on screen (explanation, next step, checklist, draft
/// offer) to the website's /api/translate in faithful mode: the same model provider that wrote the
/// answer translates them, and the server refuses a translation that changes a number, section or
/// helpline, drops or merges a step, or is in the wrong language. It needs a signed-in account and does
/// not take a daily question.
///
/// Before this, the server wrote a *new* answer from the question: it could say something different,
/// the steps stayed in the old language, and each tap took a daily question.
class AnswerRegenerator {
  final OnlineApiClient _client;
  AnswerRegenerator(this._client);

  /// The texts the card shows, as the server's faithful mode expects them.
  static Map<String, dynamic> textsOf(AnswerResponse answer) {
    final ple = answer.plainLanguageExplanation;
    final meaning = (ple?.meaning ?? '').trim().isNotEmpty
        ? ple!.meaning
        : answer.explanation.map((c) => c.text).join('\n\n');
    final out = <String, dynamic>{};
    void put(String k, String? v) {
      if (v != null && v.trim().isNotEmpty) out[k] = v.trim();
    }

    put('meaning', meaning);
    put('whatToDoNext', ple?.whatToDoNext);
    put('understanding', answer.problemSummary?.understanding);
    put('draftTitle', answer.draftOffer?.documentTitle);
    put('draftDescription', answer.draftOffer?.description);
    final steps = [for (final c in answer.checklist) c.text.trim()];
    if (steps.isNotEmpty && steps.every((t) => t.isNotEmpty)) out['checklist'] = steps.take(12).toList();
    return out;
  }

  /// Returns null when neither the service nor the offline pack gives a usable translation; the card
  /// then keeps the answer as written and says why.
  Future<RegeneratedAnswer?> regenerate({
    required String question,
    required bool toBangla,
    required AnswerResponse answer,
    List<RegenerateTurn> history = const [],
  }) async {
    final q = question.trim();
    final texts = textsOf(answer);
    if (texts['meaning'] == null) return null;
    final turns = history.length > 6 ? history.sublist(history.length - 6) : history;
    try {
      final data = await _client.post(
        '/api/translate',
        {'texts': texts, 'targetLang': toBangla ? 'bn' : 'en'},
        timeout: const Duration(seconds: 40),
      );
      final tr = data['translated'];
      if (tr is! Map) return null;
      String? s(String k) {
        final v = tr[k];
        return v is String && v.trim().isNotEmpty ? v : null;
      }

      final steps = tr['checklist'];
      final out = RegeneratedAnswer(
        understanding: s('understanding'),
        meaning: s('meaning'),
        whatToDoNext: s('whatToDoNext'),
        draftTitle: s('draftTitle'),
        draftDescription: s('draftDescription'),
        checklist: steps is List && steps.every((x) => x is String) ? steps.cast<String>() : null,
      );
      return out.isEmpty ? null : out;
    } catch (e) {
      // Offline, signed out, rate-limited or the translation failed the check. No answer text logged.
      AppLogger.w('Answer translate failed: ${e.runtimeType}');
      // An answer made offline can be rebuilt from the pack in the other language; an online answer may
      // rest on sections the pack answers differently, so it waits for the internet (the card says so).
      if (!isOfflineAnswer(answer) || q.isEmpty || q.length > 3000) return null;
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
