import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../app/providers.dart';
import '../../data/remote/answer_regenerator.dart';
import '../../core/widgets/superseded_banner.dart';
import '../../core/widgets/typewriter_text.dart';
import '../answer/answer_card.dart';
import '../answer/guided_replies.dart';

class AssistantMessage extends ConsumerWidget {
  final ChatMessage message;
  final bool isBangla;
  final ValueChanged<String>? onChecklistToggled;
  final VoidCallback? onPrepareDraft;
  final ValueChanged<String>? onQuickReply;

  /// The citizen's message this answers, and the turns before it: sent when the answer is shown in
  /// the other language, as the website does.
  final String? question;
  final List<RegenerateTurn> history;

  const AssistantMessage({
    super.key,
    required this.message,
    required this.isBangla,
    this.onChecklistToggled,
    this.onPrepareDraft,
    this.onQuickReply,
    this.question,
    this.history = const [],
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final response = message.response;
    final banglaNumerals = ref.watch(settingsProvider.select((s) => s.banglaNumerals));

    Widget content;
    if (response != null) {
      content = AnswerCard(
        response: response,
        isBangla: isBangla,
        onChecklistToggled: onChecklistToggled,
        onPrepareDraft: onPrepareDraft,
        animate: message.shouldAnimate,
        banglaNumerals: banglaNumerals,
        question: question,
        userMessages: [for (final t in history) if (t.role == 'user') t.content],
        timestamp: message.timestamp,
        onRegenerate: (question ?? '').trim().isEmpty
            ? null
            : (toBangla) => ref.read(answerRegeneratorProvider).regenerate(
                  question: question!,
                  toBangla: toBangla,
                  answer: response,
                  history: history,
                ),
      );
      final guided = response.guided;
      final send = onQuickReply;
      if (guided != null && send != null) {
        content = Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [content, GuidedReplies(prompt: guided, isBangla: isBangla, onSend: send)],
        );
      }
    } else {
      content = Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        child: TypewriterText(
          text: message.text,
          animate: message.shouldAnimate,
          style: const TextStyle(fontSize: 15, height: 1.5),
        ),
      );
    }

    if (message.isSuperseded) {
      content = SupersededBanner(
        isBangla: isBangla,
        child: content,
      );
    }

    return content;
  }
}
