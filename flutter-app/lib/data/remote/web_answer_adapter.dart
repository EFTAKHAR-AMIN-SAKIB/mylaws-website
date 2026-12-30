import '../../core/services/offline_legal_inference_engine.dart';
import '../../domain/models/answer_request.dart';
import '../../domain/models/answer_response.dart';
import '../../domain/models/checklist_step.dart';
import '../../domain/models/claim.dart';
import '../../domain/models/clarification_question.dart';
import '../../domain/models/fact.dart';
import '../../domain/models/user_quota.dart';

/// Translates between the app's models and the website's /api/answer contract
/// (src/types/contracts.ts: AnswerRequest / AnswerResult). The web contract is the single source of
/// truth; tests/app_contract.test.ts pins its shape in test/fixtures/web_contract/*.json and
/// test/web_answer_adapter_test.dart parses those same files.
class WebAnswerAdapter {
  static const int _maxHistoryTurns = 10;
  static const int _maxHistoryChars = 1000;

  /// Web AnswerRequest: {requestId, originalMessage, language: 'bn'|'en', facts: FactValue[],
  /// conversationHistory: {role, content}[], location?, date?}
  static Map<String, dynamic> toWebRequest(AnswerRequest r) {
    final history = <Map<String, String>>[];
    for (final m in r.conversationHistory) {
      final role = m['role'];
      final content = (m['content'] ?? m['text'] ?? '').trim();
      if ((role == 'user' || role == 'assistant') && content.isNotEmpty) {
        history.add({
          'role': role!,
          'content': content.length > _maxHistoryChars ? content.substring(0, _maxHistoryChars) : content,
        });
      }
    }
    // The current message travels as originalMessage; do not send it twice as history.
    if (history.isNotEmpty &&
        history.last['role'] == 'user' &&
        history.last['content'] == r.originalMessage.trim()) {
      history.removeLast();
    }
    final recent = history.length > _maxHistoryTurns
        ? history.sublist(history.length - _maxHistoryTurns)
        : history;

    return {
      'requestId': r.requestId,
      'originalMessage': r.originalMessage.trim(),
      // The server uses this when it cannot tell the language itself: Banglish typed in an English app is Bangla.
      'language': r.language == 'en' && !OfflineLegalInferenceEngine.answerIsBangla(r.originalMessage, 'en')
          ? 'en'
          : 'bn',
      'facts': [
        for (final f in r.facts)
          if (f.fieldId.isNotEmpty && f.value != null && '${f.value}'.trim().isNotEmpty)
            {
              'fieldId': f.fieldId,
              'value': '${f.value}'.trim(),
              'status': _factStatusToWeb(f.status),
              'provenance': f.provenance ?? 'user_input',
            },
      ],
      'conversationHistory': recent,
      if (r.location != null) 'location': r.location,
      if (r.date != null) 'date': r.date,
    };
  }

  /// Web FactStatus: user_reported | user_confirmed | inferred | unknown.
  static String _factStatusToWeb(FactStatus s) {
    switch (s) {
      case FactStatus.userStated:
        return 'user_reported';
      case FactStatus.userConfirmed:
      case FactStatus.corrected:
        return 'user_confirmed';
      case FactStatus.inferred:
        return 'inferred';
      case FactStatus.unknown:
      case FactStatus.declined:
        return 'unknown';
    }
  }

  /// Web AnswerResult -> app AnswerResponse.
  static AnswerResponse fromWebJson(Map<String, dynamic> j) {
    final followUp = j['followUpResponse'] is Map<String, dynamic>
        ? j['followUpResponse'] as Map<String, dynamic>
        : null;
    final status = j['status'] as String? ?? 'completed';
    final isOutOfScope = j['isOutOfScope'] == true;
    final isConversational = j['isGreeting'] == true || j['isCapability'] == true || isOutOfScope;

    final outcome = status == 'clarifying'
        ? Outcome.clarificationNeeded
        : isOutOfScope
            ? Outcome.unsupportedScope
            : Outcome.answered;

    final intent = j['isFollowUp'] == true && !isConversational
        ? Intent.followUpExplain
        : isConversational
            ? Intent.other
            : Intent.newIssue;

    List<Claim> explanation = _list(j['explanation'], (m) => Claim.fromJson(m));
    PlainLanguageExplanation? plain = j['plainLanguageExplanation'] is Map<String, dynamic>
        ? PlainLanguageExplanation.fromJson(j['plainLanguageExplanation'] as Map<String, dynamic>)
        : null;

    // Greetings, capability answers, out-of-scope replies and follow-ups carry their text in
    // followUpResponse; that is what the citizen must see for this turn.
    if (followUp != null && (followUp['directAnswer'] as String? ?? '').trim().isNotEmpty) {
      final direct = (followUp['directAnswer'] as String).trim();
      final sourceIds = _strings(followUp['sourceIds']);
      plain = PlainLanguageExplanation(
        meaning: direct,
        userRightsAndOptions: _strings(followUp['keyPoints']),
        whatToDoNext: followUp['suggestedNextStep'] as String? ?? '',
      );
      explanation = [Claim(text: direct, sourceIds: isOutOfScope ? const [] : sourceIds)];
    }

    final relevantIds = <String>[
      for (final p in (j['relevantProvisions'] as List<dynamic>? ?? const []))
        if (p is Map && p['id'] is String) p['id'] as String,
    ];

    return AnswerResponse(
      schemaVersion: (j['schemaVersion'] as num?)?.toInt() ?? 1,
      answerId: j['answerId'] as String? ?? '',
      engineProvenance: ProcessingEngine.fromString(j['engineProvenance'] as String?),
      outcome: outcome,
      intent: intent,
      status: status,
      questions: _strings(j['questions']),
      clarificationQuestions:
          _list(j['clarificationQuestions'], (m) => ClarificationQuestion.fromJson(m)),
      userFacts: _list(j['userFacts'], (m) => Fact.fromJson(m)),
      // A follow-up is one short reply with its own points; the whole case's steps were shown before.
      checklist: isConversational
          ? const []
          : followUp != null
              ? [
                  for (final (i, p) in _strings(followUp['keyPoints']).indexed)
                    ChecklistStep(id: 'point-${i + 1}', text: p)
                ]
              : _list(j['checklist'], (m) => ChecklistStep.fromJson(m)),
      explanation: explanation,
      limitations: _strings(j['limitations']),
      sourcePackVersion: j['sourcePackVersion'] as String? ?? '',
      allowedDraftOptions: _strings(j['allowedDraftOptions']),
      problemSummary: j['problemSummary'] is Map<String, dynamic>
          ? ProblemSummary.fromJson(j['problemSummary'] as Map<String, dynamic>)
          : null,
      plainLanguageExplanation: plain,
      draftOffer: j['draftOffer'] is Map<String, dynamic>
          ? DraftOffer.fromJson(j['draftOffer'] as Map<String, dynamic>)
          : null,
      userQuota: j['userQuota'] is Map<String, dynamic>
          ? UserQuota.fromJson(j['userQuota'] as Map<String, dynamic>)
          : null,
      groundingLevel: j['groundingLevel'] as String?,
      relevantSourceIds: relevantIds,
    );
  }

  static List<String> _strings(dynamic v) =>
      v is List ? v.where((e) => e != null).map((e) => e.toString()).toList() : const [];

  static List<T> _list<T>(dynamic v, T Function(Map<String, dynamic>) f) => v is List
      ? v.whereType<Map>().map((e) => f(Map<String, dynamic>.from(e))).toList()
      : <T>[];
}
