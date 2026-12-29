import 'package:flutter/material.dart';

import '../../core/services/emergency_detector.dart';
import '../../domain/models/guided_prompt.dart';
import '../../l10n/app_localizations.dart';

/// Tappable replies under an offline answer (Phase D2 guided flows): one friendly clarifying question and
/// the follow-up questions the offline bank can answer. A reply that sends text asks it as the next turn, so
/// it goes through the same checked offline pipeline; a note or the emergency step is shown in place.
class GuidedReplies extends StatefulWidget {
  final GuidedPrompt prompt;
  final bool isBangla;
  final ValueChanged<String> onSend;

  const GuidedReplies(
      {super.key,
      required this.prompt,
      required this.isBangla,
      required this.onSend});

  @override
  State<GuidedReplies> createState() => _GuidedRepliesState();
}

class _GuidedRepliesState extends State<GuidedReplies> {
  QuickReply? _chosen;

  void _tap(QuickReply r) {
    final send = r.send;
    if (send != null) {
      widget.onSend(send);
      return;
    }
    setState(() => _chosen = r);
  }

  Widget _chip(BuildContext context, QuickReply r, {bool selected = false}) {
    final theme = Theme.of(context);
    return Semantics(
      button: true,
      label: r.label,
      excludeSemantics: true,
      child: ActionChip(
        label: Text(r.label, style: const TextStyle(fontSize: 14, height: 1.3)),
        avatar: selected
            ? Icon(Icons.check_rounded,
                size: 18, color: theme.colorScheme.primary)
            : null,
        materialTapTargetSize:
            MaterialTapTargetSize.padded, // 48 dp touch target
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
        onPressed: () => _tap(r),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = lookupAppLocalizations(Locale(widget.isBangla ? 'bn' : 'en'));
    final theme = Theme.of(context);
    final p = widget.prompt;
    final chosen = _chosen;
    String? shown;
    if (chosen != null) {
      shown = chosen.emergency
          ? EmergencyDetector.emergencyStep(widget.isBangla).text
          : chosen.note;
    }

    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (p.question != null && (p.options.isNotEmpty || p.flow == 'clarify') && chosen == null) ...[
            Text(p.question!,
                style: theme.textTheme.titleSmall
                    ?.copyWith(fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            Semantics(
              container: true,
              label: t.guidedOptionsLabel,
              child: Wrap(
                  spacing: 8,
                  runSpacing: 4,
                  children: [for (final o in p.options) _chip(context, o)]),
            ),
            const SizedBox(height: 12),
          ],
          if (chosen != null) ...[
            Wrap(children: [_chip(context, chosen, selected: true)]),
            if (shown != null && shown.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 6, bottom: 10),
                child: Text(shown,
                    style: theme.textTheme.bodyMedium?.copyWith(height: 1.5)),
              ),
          ],
          if (p.followUps.isNotEmpty) ...[
            Text(t.guidedAlsoAsk, style: theme.textTheme.labelLarge),
            const SizedBox(height: 6),
            Wrap(
                spacing: 8,
                runSpacing: 4,
                children: [for (final f in p.followUps) _chip(context, f)]),
          ],
        ],
      ),
    );
  }
}
