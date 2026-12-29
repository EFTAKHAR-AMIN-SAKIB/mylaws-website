import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/theme_extension.dart';
import '../../core/utils/dialer.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/confirm_sheet.dart';
import '../../domain/agent/agent_application.dart';
import '../../domain/agent/case_file.dart';
import '../../domain/drafts/draft_template_catalog.dart';
import '../../domain/models/draft_document.dart';
import '../../domain/models/source_record.dart';
import '../../l10n/app_localizations.dart';
import '../drafts/draft_editor_screen.dart';
import 'agent_controller.dart';
import 'agent_work.dart';
import 'stitch.dart';

/// The line above the talk: what it is about, the way into the case file, and a new talk.
class TalkHead extends StatelessWidget {
  final CaseFile file;
  final bool noting;
  final bool isBangla;
  final Digits num;
  final VoidCallback onOpen;

  /// Not while a call is on.
  final VoidCallback? onNew;
  const TalkHead(
      {super.key,
      required this.file,
      required this.noting,
      required this.isBangla,
      required this.num,
      required this.onOpen,
      this.onNew});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(isBangla);
    final missing = file.application?.missing.length;
    final count = file.itemCount;
    final status = noting
        ? t.caseWriting
        : missing == null
            ? t.caseCount(num('$count'))
            : missing == 0
                ? t.caseReady
                : t.caseMissing(num('$missing'));
    return Container(
      constraints: const BoxConstraints(minHeight: 52),
      padding: const EdgeInsets.fromLTRB(20, 2, 12, 2),
      child: Row(
        children: [
          Expanded(
            child: Text(num(file.title),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: agentText(context, 15, weight: FontWeight.w600)),
          ),
          if (count > 0 || noting)
            Semantics(
              button: true,
              label: '${t.caseFile}. $status',
              excludeSemantics: true,
              child: InkWell(
                key: const Key('agent_case_bar'),
                borderRadius: BorderRadius.circular(22),
                onTap: onOpen,
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 10),
                  child: SizedBox(
                    height: 48,
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        noting
                            ? const StitchRing(size: 18, stitches: 9, turning: true)
                            : Icon(Icons.folder_open_rounded, size: 20, color: ext.calloutAccent),
                        const SizedBox(width: 8),
                        Text(t.caseFile,
                            style: agentText(context, 14, weight: FontWeight.w600, color: ext.calloutAccent)),
                        if (count > 0) ...[
                          const SizedBox(width: 6),
                          Text(num('$count'), style: agentText(context, 14, color: ext.onSurfaceVariant)),
                        ],
                      ],
                    ),
                  ),
                ),
              ),
            ),
          if (onNew != null)
            IconButton(
                key: const Key('agent_new'),
                tooltip: t.agentNew,
                onPressed: onNew,
                icon: Icon(Icons.add_comment_outlined, size: 20, color: ext.onSurfaceVariant)),
        ],
      ),
    );
  }
}

Future<void> showCaseFile(BuildContext context, {required bool isBangla, required Digits num}) =>
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      backgroundColor: context.appTheme.surfaceContainerLow,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.86,
        maxChildSize: 1,
        builder: (context, scroll) => CaseFileView(isBangla: isBangla, num: num, scroll: scroll),
      ),
    );

class CaseFileView extends ConsumerStatefulWidget {
  final bool isBangla;
  final Digits num;
  final ScrollController scroll;
  const CaseFileView({super.key, required this.isBangla, required this.num, required this.scroll});

  @override
  ConsumerState<CaseFileView> createState() => _CaseFileViewState();
}

class _CaseFileViewState extends ConsumerState<CaseFileView> {
  final _parts = List.generate(4, (_) => GlobalKey());
  bool _copied = false;

  AppLocalizations get t => l10nFor(widget.isBangla);
  Digits get num => widget.num;

  String _fee(GuideFee f) => f.taka == null
      ? ''
      : f.taka == 0
          ? t.caseFeeFree
          : t.caseFeeTaka(num('${f.taka}'));

  String _lawName(String id, Map<String, SourceRecord> found) {
    final r = found[id];
    return r == null ? id : '${r.getActName(widget.isBangla)}, ${r.getSection(widget.isBangla)}';
  }

  /// The case file as plain text, to keep or to show to a lawyer or a legal aid office.
  String _plain(AgentState s) {
    final f = s.file;
    String block(String title, Iterable<String> rows) =>
        rows.isEmpty ? '' : '$title\n${rows.map((r) => '- $r').join('\n')}';
    return num([
      f.title.isEmpty ? t.caseFile : f.title,
      block(t.caseFacts, f.facts.map((x) => '${x.label}: ${x.value}')),
      block(t.caseDates, f.dates.map((x) => '${x.what}: ${x.when}')),
      block(t.casePapers, f.papers.map((x) => '${x.name} (${x.have ? t.casePaperHave : t.casePaperNeed})')),
      if (f.guide case final g?)
        block(t.caseOfficial(g.title), [
          for (final fee in g.fees) _fee(fee).isEmpty ? fee.what : '${fee.what}: ${_fee(fee)}',
          if (g.limit.isNotEmpty) g.limit,
        ]),
      block(t.caseLaws, f.lawIds.map((id) => _lawName(id, s.found))),
      block(t.caseSteps, f.nextSteps.map((x) => f.done.contains(x) ? '$x (${t.stageDone})' : x)),
      t.caseCopyNote,
    ].where((x) => x.isNotEmpty).join('\n\n'));
  }

  void _go(int part) {
    final target = _parts[part].currentContext;
    if (target == null) return;
    Scrollable.ensureVisible(target,
        duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 320),
        curve: Curves.easeOutCubic);
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final s = ref.watch(agentProvider);
    final agent = ref.read(agentProvider.notifier);
    final file = s.file;
    final guide = file.guide;
    final quiet = agentText(context, 14, color: ext.onSurfaceVariant);

    Widget part(String title, List<Widget> children, {Key? key, String? hint}) => Padding(
          key: key,
          padding: const EdgeInsets.only(top: 28),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Semantics(
                  header: true,
                  child: Text(title, style: agentText(context, 17, weight: FontWeight.w600, height: 1.4))),
              if (hint != null) Text(hint, style: quiet),
              const SizedBox(height: 4),
              ...children,
            ],
          ),
        );

    return ListView(
      controller: widget.scroll,
      padding: EdgeInsets.fromLTRB(20, 0, 20, 24 + MediaQuery.viewInsetsOf(context).bottom),
      children: [
        // One child, so that every part exists and the stages can scroll to it.
        Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(num(file.title.isEmpty ? t.caseFile : file.title),
                style: agentText(context, 22, weight: FontWeight.w600, height: 1.35)),
            const SizedBox(height: 16),
            _Stages(file: file, isBangla: widget.isBangla, onGo: _go),
            if (file.application case final a?)
              Padding(
                key: _parts[3],
                padding: const EdgeInsets.only(top: 24),
                child: ApplicationPart(
                    application: a, isBangla: widget.isBangla, num: num, onFill: agent.fillApplication),
              ),
            if (file.nextSteps.isNotEmpty)
              part(t.caseSteps, [
                for (final step in file.nextSteps)
                  _Tick(
                      label: num(step),
                      checked: file.done.contains(step),
                      strike: true,
                      onTap: () => agent.toggleStep(step)),
              ]),
            if (guide != null && (guide.fees.isNotEmpty || guide.limit.isNotEmpty || guide.url != null))
              part(t.caseOfficial(num(guide.title)), [
                for (final f in guide.fees)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(child: Text(num(f.what), style: agentText(context, 15))),
                        const SizedBox(width: 12),
                        Text(_fee(f), style: agentText(context, 15, weight: FontWeight.w600)),
                      ],
                    ),
                  ),
                if (guide.limit.isNotEmpty)
                  Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Text(num(guide.limit), style: agentText(context, 15))),
                if (guide.url != null)
                  Align(
                    alignment: Alignment.centerLeft,
                    child: TextButton.icon(
                      style: TextButton.styleFrom(padding: EdgeInsets.zero, minimumSize: const Size(44, 44)),
                      onPressed: () => openWebPage(context, guide.url!, isBangla: widget.isBangla),
                      icon: const Icon(Icons.open_in_new_rounded, size: 18),
                      label: Text(guide.urlLabel ?? Uri.parse(guide.url!).host),
                    ),
                  ),
                if (DateTime.tryParse(guide.checked) case final day?)
                  Text(t.caseChecked(num(uiDate(day, widget.isBangla))), style: quiet),
              ]),
            if (file.dates.isNotEmpty)
              part(t.caseDates, [
                for (final d in file.dates)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 6),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(num(d.when), style: agentText(context, 15.5, weight: FontWeight.w600)),
                        Text(num(d.what), style: quiet),
                      ],
                    ),
                  ),
              ]),
            if (file.papers.isNotEmpty)
              part(t.casePapers, key: _parts[2], hint: t.casePapersHint, [
                for (final p in file.papers)
                  _Tick(label: num(p.name), checked: p.have, onTap: () => agent.togglePaper(p.name)),
              ]),
            if (file.facts.isNotEmpty)
              part(t.caseFacts, key: _parts[0], hint: t.caseFactsHint, [
                for (final f in file.facts)
                  _FactRow(
                    key: ValueKey(f.label),
                    fact: f,
                    t: t,
                    num: num,
                    onSave: (v) => agent.correctFact(f.label, v),
                    onRemove: () => agent.removeFact(f.label),
                  ),
              ]),
            if (file.lawIds.isNotEmpty)
              part(t.caseLaws, key: _parts[1], [
                for (final id in file.lawIds)
                  LawLine(id: id, record: s.found[id], isBangla: widget.isBangla, num: num),
              ]),
            const SizedBox(height: 28),
            OutlinedButton.icon(
              style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(48)),
              onPressed: () async {
                await Clipboard.setData(ClipboardData(text: _plain(s)));
                if (!mounted) return;
                setState(() => _copied = true);
                await Future<void>.delayed(const Duration(seconds: 2));
                if (mounted) setState(() => _copied = false);
              },
              icon: Icon(_copied ? Icons.check_rounded : Icons.copy_rounded, size: 18),
              label: Text(_copied ? t.caseCopied : t.caseCopy),
            ),
            const SizedBox(height: 4),
            TextButton(
              key: const Key('agent_case_delete'),
              style:
                  TextButton.styleFrom(foregroundColor: ext.critical, minimumSize: const Size.fromHeight(48)),
              onPressed: () async {
                final sure = await ConfirmSheet.show(context,
                    title: t.caseDeleteTitle,
                    message: t.caseDeleteBody,
                    confirmLabel: t.caseDelete,
                    isDestructive: true);
                if (!sure || !context.mounted) return;
                agent.clear();
                Navigator.of(context).pop();
              },
              child: Text(t.caseDelete),
            ),
            const SizedBox(height: 8),
            Text(t.caseKept,
                textAlign: TextAlign.center, style: agentText(context, 13, color: ext.onSurfaceVariant)),
          ],
        ),
      ],
    );
  }
}

/// The four parts of a case, sewn together one after another. A tap goes to that part.
class _Stages extends StatelessWidget {
  final CaseFile file;
  final bool isBangla;
  final ValueChanged<int> onGo;
  const _Stages({required this.file, required this.isBangla, required this.onGo});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(isBangla);
    final names = [t.stageStory, t.stageLaw, t.stagePapers, t.stageApplication];
    final done = file.partsDone;
    final there = [done[0], done[1], done[2], file.application != null];
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (var i = 0; i < 4; i++) ...[
          if (i > 0) const SizedBox(width: 6),
          Expanded(
            child: Semantics(
              button: there[i],
              label: done[i] ? '${names[i]}, ${t.stageDone}' : names[i],
              excludeSemantics: true,
              child: InkWell(
                borderRadius: BorderRadius.circular(8),
                onTap: there[i] ? () => onGo(i) : null,
                child: ConstrainedBox(
                  constraints: const BoxConstraints(minHeight: 48),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        height: 3,
                        decoration: BoxDecoration(
                            color: done[i] ? ext.calloutAccent : ext.borderSubtle,
                            borderRadius: BorderRadius.circular(3)),
                      ),
                      const SizedBox(height: 6),
                      Text(names[i],
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: agentText(context, 13.5,
                              height: 1.3,
                              weight: there[i] ? FontWeight.w600 : FontWeight.w400,
                              color: there[i] ? ext.onSurface : ext.onSurfaceVariant)),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ],
    );
  }
}

class _Tick extends StatelessWidget {
  final String label;
  final bool checked;
  final bool strike;
  final VoidCallback onTap;
  const _Tick({required this.label, required this.checked, required this.onTap, this.strike = false});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Semantics(
      checked: checked,
      child: InkWell(
        borderRadius: BorderRadius.circular(8),
        onTap: () {
          HapticFeedback.selectionClick();
          onTap();
        },
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 48),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                AnimatedSwitcher(
                  duration: MediaQuery.disableAnimationsOf(context)
                      ? Duration.zero
                      : const Duration(milliseconds: 180),
                  child: Icon(
                    checked ? Icons.check_circle_rounded : Icons.circle_outlined,
                    key: ValueKey(checked),
                    size: 22,
                    color: checked ? ext.calloutAccent : ext.onSurfaceVariant,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(label,
                      style: agentText(context, 15.5,
                              color: checked && strike ? ext.onSurfaceVariant : ext.onSurface)
                          .copyWith(decoration: checked && strike ? TextDecoration.lineThrough : null)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _FactRow extends StatefulWidget {
  final CaseFact fact;
  final AppLocalizations t;
  final Digits num;
  final ValueChanged<String> onSave;
  final VoidCallback onRemove;
  const _FactRow(
      {super.key,
      required this.fact,
      required this.t,
      required this.num,
      required this.onSave,
      required this.onRemove});

  @override
  State<_FactRow> createState() => _FactRowState();
}

class _FactRowState extends State<_FactRow> {
  final _controller = TextEditingController();
  bool _editing = false;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = widget.t;
    final label =
        Text(widget.num(widget.fact.label), style: agentText(context, 13.5, color: ext.onSurfaceVariant));
    if (!_editing) {
      return Semantics(
        button: true,
        child: InkWell(
          borderRadius: BorderRadius.circular(8),
          onTap: () => setState(() {
            _controller.text = widget.fact.value;
            _editing = true;
          }),
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 48),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 6),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [label, Text(widget.num(widget.fact.value), style: agentText(context, 15.5))],
                    ),
                  ),
                  const SizedBox(width: 12),
                  Icon(Icons.edit_outlined, size: 18, color: ext.onSurfaceVariant),
                ],
              ),
            ),
          ),
        ),
      );
    }
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          label,
          TextField(
            controller: _controller,
            autofocus: true,
            minLines: 1,
            maxLines: 4,
            maxLength: 300,
            style: agentText(context, 15.5),
            decoration: const InputDecoration(counterText: ''),
          ),
          Wrap(
            spacing: 4,
            children: [
              TextButton(
                onPressed: () {
                  final v = _controller.text.trim();
                  if (v.isNotEmpty && v != widget.fact.value) widget.onSave(v);
                  setState(() => _editing = false);
                },
                child: Text(t.caseSave),
              ),
              TextButton(onPressed: () => setState(() => _editing = false), child: Text(t.cancel)),
              TextButton(
                style: TextButton.styleFrom(foregroundColor: ext.critical),
                onPressed: widget.onRemove,
                child: Text(t.caseRemove),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/// The prepared application: how much is filled in, the next missing detail to write here, and the way to open it.
class ApplicationPart extends StatefulWidget {
  final CaseApplication application;
  final bool isBangla;
  final Digits num;
  final void Function(String key, String value) onFill;
  const ApplicationPart(
      {super.key,
      required this.application,
      required this.isBangla,
      required this.num,
      required this.onFill});

  @override
  State<ApplicationPart> createState() => _ApplicationPartState();
}

class _ApplicationPartState extends State<ApplicationPart> {
  final _controller = TextEditingController();
  List<String> _skipped = [];

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _put(String key, String value) {
    if (value.trim().isEmpty) return;
    widget.onFill(key, value);
    _controller.clear();
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(widget.isBangla);
    final a = widget.application;
    final type = DocumentType.fromString(a.type);
    final required = type.activeFields(a.values).where((f) => f.required).toList();
    final missing = required.where((f) => a.missing.contains(f.key)).toList();
    final filled = required.length - missing.length;
    // Lists with several answers are filled in on the application's own page.
    final open = missing.where((f) => f.kind != DraftFieldKind.multichoice).toList();
    final next = open.where((f) => !_skipped.contains(f.key)).firstOrNull ?? open.firstOrNull;
    final quiet = agentText(context, 14, color: ext.onSurfaceVariant);

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: ext.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: ext.borderSubtle),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(widget.isBangla ? type.titleBn : type.titleEn,
              style: agentText(context, 17, weight: FontWeight.w600, height: 1.4)),
          const SizedBox(height: 12),
          StitchBar(done: filled, of: required.length),
          const SizedBox(height: 8),
          Text(
              missing.isEmpty
                  ? t.applicationFull
                  : t.applicationProgress(widget.num('$filled'), widget.num('${required.length}')),
              style: quiet),
          if (next != null) ...[
            const SizedBox(height: 16),
            Text(next.label(widget.isBangla), style: agentText(context, 15, weight: FontWeight.w600)),
            const SizedBox(height: 8),
            if (next.options.isNotEmpty)
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final o in next.options)
                    AgentChip(label: widget.isBangla ? o.bn : o.en, onTap: () => _put(next.key, o.id)),
                ],
              )
            else
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      key: const Key('agent_application_field'),
                      controller: _controller,
                      minLines: 1,
                      maxLines: next.multiline ? 4 : 1,
                      inputFormatters: [LengthLimitingTextInputFormatter(1500)],
                      style: agentText(context, 15.5),
                      onSubmitted: (v) => _put(next.key, v),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton.tonal(
                    style: FilledButton.styleFrom(minimumSize: const Size(56, 48)),
                    onPressed: () => _put(next.key, _controller.text),
                    child: Text(t.applicationPut),
                  ),
                ],
              ),
            const SizedBox(height: 6),
            Text(t.applicationPrivate, style: agentText(context, 13, color: ext.onSurfaceVariant)),
            if (open.length > 1)
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton(
                  style: TextButton.styleFrom(padding: EdgeInsets.zero, minimumSize: const Size(44, 44)),
                  onPressed: () => setState(() {
                    _skipped = _skipped.length >= open.length - 1 ? [next.key] : [..._skipped, next.key];
                    _controller.clear();
                  }),
                  child: Text(t.applicationNext),
                ),
              ),
          ],
          const SizedBox(height: 12),
          FilledButton(
            key: const Key('agent_open_application'),
            style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(48)),
            onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(
              builder: (_) => DraftEditorScreen(type: type, initialDraft: AgentApplication.toDraft(a)),
            )),
            child: Text(t.applicationOpen, textAlign: TextAlign.center),
          ),
        ],
      ),
    );
  }
}

/// A short answer or question to tap.
class AgentChip extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  const AgentChip({super.key, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Semantics(
      button: true,
      child: Material(
        color: ext.surface,
        shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(22), side: BorderSide(color: ext.borderSubtle)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 44),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              child: Text(label, style: agentText(context, 15, height: 1.4)),
            ),
          ),
        ),
      ),
    );
  }
}
