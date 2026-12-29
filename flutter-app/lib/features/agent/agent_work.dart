import 'package:flutter/material.dart';

import '../../core/theme/app_theme.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/source_sheet.dart';
import '../../domain/models/draft_document.dart';
import '../../domain/models/source_record.dart';
import 'agent_controller.dart';
import 'stitch.dart';

/// Digits as the person set them, for text of the talk.
typedef Digits = String Function(String text);

TextStyle agentText(BuildContext context, double size,
        {FontWeight weight = FontWeight.w400, Color? color, double height = 1.5}) =>
    TextStyle(
      fontFamily: 'Hind',
      fontFamilyFallback: AppTheme.fontFallbacks,
      fontSize: size,
      fontWeight: weight,
      height: height,
      color: color ?? context.appTheme.onSurface,
    );

/// What the agent does, one line for each real step, joined by a thread.
class AgentWork extends StatelessWidget {
  final List<WorkStep> work;
  final Map<String, SourceRecord> found;
  final bool isBangla;
  final Digits num;

  /// False for the steps of an answer that is already written: they are simply there.
  final bool live;
  const AgentWork(
      {super.key,
      required this.work,
      required this.found,
      required this.isBangla,
      required this.num,
      this.live = true});

  String _label(WorkStep w) {
    final t = l10nFor(isBangla);
    return switch (w.kind) {
      WorkKind.search => switch (w.status) {
          WorkStatus.running => t.workSearching,
          WorkStatus.failed => t.workSearchFailed,
          WorkStatus.done => w.lawIds.isEmpty ? t.workNotFound : t.workFound(num('${w.lawIds.length}')),
        },
      WorkKind.think => work.any((x) => x.lawIds.isNotEmpty) ? t.workReading : t.workThinking,
      WorkKind.fields => t.workFields,
      WorkKind.application => t.workApplication(isBangla
          ? DocumentType.fromString(w.application).titleBn
          : DocumentType.fromString(w.application).titleEn),
      WorkKind.recheck => w.status == WorkStatus.running ? t.workRecheck : t.workRechecked,
    };
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final still = MediaQuery.disableAnimationsOf(context) || !live;
    final now = work.where((w) => w.status == WorkStatus.running).lastOrNull;
    final rows = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final (i, w) in work.indexed)
          _enter(
            key: ValueKey(w.id),
            still: still,
            child: IntrinsicHeight(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SizedBox(
                    width: 20,
                    child: Column(
                      children: [
                        const SizedBox(height: 4),
                        _Dot(w.status),
                        if (i < work.length - 1)
                          Expanded(
                            child: Padding(
                              padding: const EdgeInsets.only(top: 4),
                              child: CustomPaint(painter: _Thread(ext.borderSubtle), size: const Size(2, 0)),
                            ),
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Padding(
                      padding: EdgeInsets.only(bottom: i < work.length - 1 ? 14 : 2),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _label(w),
                            style: agentText(context, 15.5,
                                height: 1.55,
                                weight: w == now ? FontWeight.w500 : FontWeight.w400,
                                color: w == now ? ext.onSurface : ext.onSurfaceVariant),
                          ),
                          if (w.lawIds.isNotEmpty)
                            _FoundLaws(
                                ids: w.lawIds, found: found, isBangla: isBangla, num: num, still: still),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
    final body = still
        ? rows
        : AnimatedSize(
            duration: const Duration(milliseconds: 240),
            curve: Curves.easeOutCubic,
            alignment: Alignment.topLeft,
            child: rows);
    // A screen reader hears the step that is running, not the whole list each time.
    return live
        ? Semantics(liveRegion: true, label: now == null ? null : _label(now), container: true, child: body)
        : body;
  }

  Widget _enter({required Key key, required bool still, required Widget child}) =>
      still ? KeyedSubtree(key: key, child: child) : SoftEnter(key: key, child: child);
}

class _Dot extends StatelessWidget {
  final WorkStatus status;
  const _Dot(this.status);

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return switch (status) {
      WorkStatus.running => const StitchRing(size: 16, stroke: 2, stitches: 9, turning: true),
      WorkStatus.done => Icon(Icons.check_rounded, size: 16, color: ext.calloutAccent),
      WorkStatus.failed => Icon(Icons.remove_rounded, size: 16, color: ext.onSurfaceVariant),
    };
  }
}

class _Thread extends CustomPainter {
  final Color color;
  const _Thread(this.color);

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round;
    for (var y = 0.0; y + 4 <= size.height; y += 8) {
      canvas.drawLine(Offset(size.width / 2, y), Offset(size.width / 2, y + 4), paint);
    }
  }

  @override
  bool shouldRepaint(_Thread old) => old.color != color;
}

/// The names of the sections a search found, the first few; the rest opens on a tap.
class _FoundLaws extends StatefulWidget {
  final List<String> ids;
  final Map<String, SourceRecord> found;
  final bool isBangla;
  final Digits num;
  final bool still;
  const _FoundLaws(
      {required this.ids,
      required this.found,
      required this.isBangla,
      required this.num,
      required this.still});

  @override
  State<_FoundLaws> createState() => _FoundLawsState();
}

class _FoundLawsState extends State<_FoundLaws> {
  static const _first = 3;
  bool _all = false;

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final shown = _all ? widget.ids : widget.ids.take(_first).toList();
    final more = widget.ids.length - shown.length;
    return Padding(
      padding: const EdgeInsets.only(top: 2),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final (i, id) in shown.indexed)
            if (widget.still)
              LawLine(
                  id: id, record: widget.found[id], isBangla: widget.isBangla, num: widget.num, quiet: true)
            else
              SoftEnter(
                key: ValueKey(id),
                delay: i < _first ? 120 * (i + 1) : 0,
                child: LawLine(
                    id: id,
                    record: widget.found[id],
                    isBangla: widget.isBangla,
                    num: widget.num,
                    quiet: true),
              ),
          if (more > 0)
            InkWell(
              borderRadius: BorderRadius.circular(8),
              onTap: () => setState(() => _all = true),
              child: ConstrainedBox(
                constraints: const BoxConstraints(minHeight: 44),
                child: Align(
                  alignment: Alignment.centerLeft,
                  widthFactor: 1,
                  child: Text(l10nFor(widget.isBangla).workMoreLaws(widget.num('$more')),
                      style: agentText(context, 14, weight: FontWeight.w600, color: ext.calloutAccent)),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// One section by its law and number. A tap opens the official text.
class LawLine extends StatelessWidget {
  final String id;
  final SourceRecord? record;
  final bool isBangla;
  final Digits num;
  final bool quiet;
  const LawLine(
      {super.key,
      required this.id,
      this.record,
      required this.isBangla,
      required this.num,
      this.quiet = false});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final r = record;
    final act = r?.getActName(isBangla) ?? id;
    final section = r?.getSection(isBangla) ?? '';
    return Semantics(
      button: true,
      child: InkWell(
        borderRadius: BorderRadius.circular(8),
        onTap: () => SourceSheet.show(context, sourceId: id, sourceRecord: r, isBangla: isBangla),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 44),
          child: Row(
            children: [
              Expanded(
                child: Text.rich(
                  TextSpan(children: [
                    TextSpan(text: num(act)),
                    if (section.isNotEmpty)
                      TextSpan(
                          text: '  ${num(section)}',
                          style: TextStyle(fontWeight: FontWeight.w600, color: ext.calloutAccent)),
                  ]),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: agentText(context, quiet ? 14 : 15,
                      height: 1.4, color: quiet ? ext.onSurfaceVariant : ext.onSurface),
                ),
              ),
              const SizedBox(width: 8),
              Icon(Icons.chevron_right_rounded, size: 18, color: ext.onSurfaceVariant.withValues(alpha: 0.7)),
            ],
          ),
        ),
      ),
    );
  }
}

/// The steps behind a finished answer, folded to one quiet line.
class WorkFold extends StatefulWidget {
  final AnswerEntry entry;
  final Map<String, SourceRecord> found;
  final bool isBangla;
  final Digits num;
  const WorkFold(
      {super.key, required this.entry, required this.found, required this.isBangla, required this.num});

  @override
  State<WorkFold> createState() => _WorkFoldState();
}

class _WorkFoldState extends State<WorkFold> {
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(widget.isBangla);
    final still = MediaQuery.disableAnimationsOf(context);
    final read = {for (final w in widget.entry.work) ...w.lawIds}.length;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Semantics(
          button: true,
          expanded: _open,
          child: InkWell(
            key: const Key('agent_work_fold'),
            borderRadius: BorderRadius.circular(8),
            onTap: () => setState(() => _open = !_open),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 44),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.check_rounded, size: 16, color: ext.calloutAccent),
                  const SizedBox(width: 8),
                  Flexible(
                    child: Text(read > 0 ? t.workFolded(widget.num('$read')) : t.workFoldedPlain,
                        style: agentText(context, 14, color: ext.onSurfaceVariant)),
                  ),
                  const SizedBox(width: 4),
                  AnimatedRotation(
                    turns: _open ? 0.5 : 0,
                    duration: still ? Duration.zero : const Duration(milliseconds: 200),
                    child: Icon(Icons.expand_more_rounded, size: 18, color: ext.onSurfaceVariant),
                  ),
                ],
              ),
            ),
          ),
        ),
        AnimatedSize(
          duration: still ? Duration.zero : const Duration(milliseconds: 220),
          curve: Curves.easeOutCubic,
          alignment: Alignment.topLeft,
          child: _open
              ? Padding(
                  padding: const EdgeInsets.only(top: 4, bottom: 12),
                  child: AgentWork(
                      work: widget.entry.work,
                      found: widget.found,
                      isBangla: widget.isBangla,
                      num: widget.num,
                      live: false),
                )
              : const SizedBox(width: double.infinity),
        ),
      ],
    );
  }
}
