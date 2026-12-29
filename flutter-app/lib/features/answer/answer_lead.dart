import '../../domain/models/answer_response.dart';

/// The opening of an answer: what to do and what can come of it, in everyday words. The server writes it as
/// `problemSummary.understanding`; the law in detail follows in `meaning`. The card runs the two together as one
/// text, so there is no second heading to read past.
class AnswerLead {
  AnswerLead._();

  static final RegExp _sentenceEnd = RegExp(r'[।?!]|\.(?=\s|$)');
  static final RegExp _lawLabel = RegExp(
      r'^\s*(?:\*\*)?\s*(?:আইনের মতে|আইন অনুসারে|what the law says)\s*(?:\*\*)?\s*[:ঃ]\s*(?:\*\*)?\s*',
      caseSensitive: false);

  /// Whether [understanding] is worth reading before [meaning]. Follow-ups and small talk carry the summary of the
  /// first question, and answers saved before December 2026 only repeat the question in one sentence: neither leads.
  static bool leads(AnswerResponse response, String understanding, String meaning) {
    final lead = understanding.trim();
    if (lead.isEmpty || meaning.trim().isEmpty) return false;
    if (response.intent != Intent.newIssue) return false;
    // While the server still asks something, one warm sentence is all it says first.
    final asking = response.clarificationQuestions.isNotEmpty;
    if (!asking && _sentenceEnd.allMatches(lead).length < 2) return false;
    return !meaning.contains(lead);
  }

  /// "আইনের মতে: ..." without the label: the words follow on from the opening by themselves.
  static String withoutLabel(String meaning) => meaning.replaceFirst(_lawLabel, '');
}
