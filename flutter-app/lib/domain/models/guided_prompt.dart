/// One tappable reply under an offline answer (Phase D2 guided flows). Exactly one action is set:
/// [send] (text sent as the next question, answered by the same checked pipeline), [note] (a short text shown
/// in place) or [emergency] (the verified emergency step is shown).
class QuickReply {
  final String label;
  final String? send;
  final String? note;
  final bool emergency;

  const QuickReply({required this.label, this.send, this.note, this.emergency = false});

  factory QuickReply.fromJson(Map<String, dynamic> j) => QuickReply(
        label: j['label'] as String? ?? '',
        send: j['send'] as String?,
        note: j['note'] as String?,
        emergency: j['emergency'] == true,
      );

  Map<String, dynamic> toJson() => {
        'label': label,
        if (send != null) 'send': send,
        if (note != null) 'note': note,
        if (emergency) 'emergency': true,
      };
}

/// A friendly clarifying question with tappable answers, plus the follow-up questions the offline bank can
/// answer for this problem. Text is already in the answer's language.
class GuidedPrompt {
  final String flow;
  final String? question;
  final List<QuickReply> options;
  final List<QuickReply> followUps;

  const GuidedPrompt({required this.flow, this.question, this.options = const [], this.followUps = const []});

  bool get isEmpty => options.isEmpty && followUps.isEmpty;

  factory GuidedPrompt.fromJson(Map<String, dynamic> j) => GuidedPrompt(
        flow: j['flow'] as String? ?? '',
        question: j['question'] as String?,
        options: ((j['options'] as List?) ?? const [])
            .map((e) => QuickReply.fromJson((e as Map).cast<String, dynamic>()))
            .toList(),
        followUps: ((j['followUps'] as List?) ?? const [])
            .map((e) => QuickReply.fromJson((e as Map).cast<String, dynamic>()))
            .toList(),
      );

  Map<String, dynamic> toJson() => {
        'flow': flow,
        if (question != null) 'question': question,
        'options': options.map((o) => o.toJson()).toList(),
        'followUps': followUps.map((o) => o.toJson()).toList(),
      };
}
