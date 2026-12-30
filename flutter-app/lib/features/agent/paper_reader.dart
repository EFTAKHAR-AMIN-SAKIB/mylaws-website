
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/services/paper_camera.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import '../../domain/agent/agent_talk.dart';
import '../../domain/agent/letter.dart';
import '../../l10n/app_localizations.dart';
import 'agent_controller.dart';
import 'agent_work.dart';

/// One photographed paper, from the camera to checked words. Nothing is sent until the person has seen the photo and
/// where it goes, and the agent gets only words they have compared with it. Leaving throws the photo away.
/// The same steps as the website's PhotoReader.tsx.
Future<Letter?> showPaperReader(BuildContext context, {required bool isBangla}) =>
    showModalBottomSheet<Letter>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      backgroundColor: context.appTheme.surfaceContainerLow,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => PaperReader(isBangla: isBangla),
    );

enum _Step { choose, opening, look, reading, compare, stuck }

class PaperReader extends ConsumerStatefulWidget {
  final bool isBangla;
  const PaperReader({super.key, required this.isBangla});

  @override
  ConsumerState<PaperReader> createState() => _PaperReaderState();
}

class _PaperReaderState extends ConsumerState<PaperReader> {
  _Step _step = _Step.choose;
  Uint8List? _photo;
  Letter? _letter;
  String _why = '';
  final _text = TextEditingController();
  final _focus = FocusNode();

  @override
  void dispose() {
    _text.dispose();
    _focus.dispose();
    super.dispose();
  }

  void _stuck(String why) => setState(() {
        _why = why;
        _step = _Step.stuck;
      });

  Future<void> _take(PaperFrom from) async {
    setState(() => _step = _Step.opening);
    try {
      final photo = await ref.read(paperCameraProvider).photo(from);
      if (!mounted) return;
      setState(() {
        _photo = photo;
        _step = photo == null ? _Step.choose : _Step.look;
      });
    } on PaperPhotoException catch (e) {
      if (mounted) _stuck(e.code);
    }
  }

  Future<void> _send() async {
    final photo = _photo;
    if (photo == null) return;
    setState(() => _step = _Step.reading);
    try {
      final letter = await ref.read(agentProvider.notifier).readPhoto(photo);
      if (!mounted) return;
      setState(() {
        _letter = letter;
        _text.text = letter.text;
        _step = _Step.compare;
      });
    } on AgentException catch (e) {
      if (mounted) _stuck(e.code);
    }
  }

  void _another() {
    FocusScope.of(context).unfocus();
    setState(() {
      _photo = null;
      _letter = null;
      _step = _Step.choose;
    });
  }

  /// Shows where a number stands in the words, ready to be corrected.
  void _goTo(String number) {
    final at = _text.text.indexOf(number);
    _focus.requestFocus();
    if (at >= 0) _text.selection = TextSelection(baseOffset: at, extentOffset: at + number.length);
  }

  String _reason(AppLocalizations t) => switch (_why) {
        'no_app' => t.paperNoApp,
        'type' => t.paperNotPicture,
        'size' || 'photo_too_big' => t.paperTooBig,
        'open' || 'invalid_request' => t.paperCannotOpen,
        'unreadable' => t.paperUnreadable,
        'private_card' => t.paperPrivateCard,
        'photo_limit' => t.paperLimit,
        'rate_limited' => t.paperTooFast,
        'session_expired' => t.agentProblemSession,
        'agent_not_configured' => t.paperOff,
        _ => t.paperFailed,
      };

  /// The same photo may work a second time only when the fault was on the way.
  bool get _canRetry =>
      _photo != null && const {'offline', 'no_answer', 'agent_unavailable', 'rate_limited'}.contains(_why);

  @override
  Widget build(BuildContext context) {
    final t = l10nFor(widget.isBangla);
    final ext = context.appTheme;
    final still = MediaQuery.disableAnimationsOf(context);
    final quiet = agentText(context, 13.5, height: 1.55, color: ext.onSurfaceVariant);
    final typing = MediaQuery.viewInsetsOf(context).bottom > 0;
    final another = TextButton(
        key: const Key('paper_another'),
        style: TextButton.styleFrom(minimumSize: const Size(48, 48)),
        onPressed: _another,
        child: Text(t.paperAnother));
    Widget main(String key, String label, VoidCallback? run) => FilledButton(
        key: Key(key),
        style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(50)),
        onPressed: run,
        child: Text(label));

    final (List<Widget> body, List<Widget> actions) = switch (_step) {
      _Step.choose => (
          [
            Text(t.paperIntro, style: agentText(context, 15.5, height: 1.6)),
            const SizedBox(height: 16),
            _Source(
                key: const Key('paper_camera'),
                icon: Icons.photo_camera_outlined,
                label: t.paperTake,
                onTap: () => _take(PaperFrom.camera)),
            const SizedBox(height: 10),
            _Source(
                key: const Key('paper_gallery'),
                icon: Icons.photo_library_outlined,
                label: t.paperChoose,
                onTap: () => _take(PaperFrom.gallery)),
            const SizedBox(height: 14),
            Text(t.paperTip, style: quiet),
          ],
          const [],
        ),
      _Step.opening => ([_Working(t.paperOpening)], const []),
      _Step.look => (
          [
            Text(t.paperLook, style: agentText(context, 15.5, height: 1.6)),
            const SizedBox(height: 10),
            Text(t.paperPrivacy, style: quiet),
          ],
          [main('paper_send', t.paperSend, _send), another],
        ),
      _Step.reading => ([_Working(t.paperReading)], const []),
      _Step.stuck => (
          [
            Semantics(
                liveRegion: true, child: Text(_reason(t), style: agentText(context, 15.5, height: 1.6))),
          ],
          [
            if (_canRetry) main('paper_retry', t.agentRetry, _send),
            _canRetry ? another : main('paper_another', t.paperAnother, _another),
          ],
        ),
      _Step.compare => (
          [
            ListenableBuilder(
              listenable: _text,
              builder: (context, _) {
                final numbers = Letter.keyNumbers(_text.text);
                if (numbers.isEmpty) return const SizedBox.shrink();
                return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(t.paperNumbers, style: agentText(context, 16, weight: FontWeight.w600)),
                  const SizedBox(height: 2),
                  Text(t.paperNumbersHint, style: quiet),
                  const SizedBox(height: 10),
                  Wrap(spacing: 8, runSpacing: 8, children: [
                    for (final n in numbers) _Number(n, onTap: () => _goTo(n)),
                  ]),
                  const SizedBox(height: 18),
                ]);
              },
            ),
            Text(t.paperWords, style: agentText(context, 16, weight: FontWeight.w600)),
            const SizedBox(height: 8),
            TextField(
              key: const Key('paper_text'),
              controller: _text,
              focusNode: _focus,
              minLines: 4,
              maxLines: 12,
              maxLength: Letter.maxLength,
              buildCounter: (_, {required currentLength, required isFocused, maxLength}) => null,
              style: agentText(context, 15.5, height: 1.6),
              decoration: InputDecoration(
                filled: true,
                fillColor: ext.surface,
                contentPadding: const EdgeInsets.all(14),
                border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16), borderSide: BorderSide(color: ext.borderSubtle)),
                enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16), borderSide: BorderSide(color: ext.borderSubtle)),
                focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: BorderSide(color: ext.calloutAccent, width: 1.5)),
              ),
            ),
            if (_letter?.cut ?? false) ...[
              const SizedBox(height: 8),
              Text(t.paperCut, style: quiet),
            ],
          ],
          [
            ListenableBuilder(
              listenable: _text,
              builder: (context, _) => main(
                  'paper_use',
                  t.paperUse,
                  _text.text.trim().isEmpty
                      ? null
                      : () {
                          HapticFeedback.lightImpact();
                          Navigator.of(context).pop(_letter!.withText(_text.text.trim()));
                        }),
            ),
            if (!typing) another,
          ],
        ),
    };

    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: AnimatedSize(
        duration: still ? Duration.zero : const Duration(milliseconds: 260),
        curve: Curves.easeOutCubic,
        alignment: Alignment.topCenter,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(24, 0, 12, 4),
              child: Row(children: [
                Expanded(
                  child: Semantics(
                    header: true,
                    child: Text(_step == _Step.compare ? t.paperCompare : t.paperTitle,
                        style: agentText(context, 19, weight: FontWeight.w600)),
                  ),
                ),
                IconButton(
                    key: const Key('paper_close'),
                    tooltip: t.agentClose,
                    onPressed: () => Navigator.of(context).pop(),
                    icon: Icon(Icons.close_rounded, color: ext.onSurfaceVariant)),
              ]),
            ),
            Flexible(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(24, 4, 24, 16),
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  if (_photo != null && _step != _Step.choose && _step != _Step.opening) ...[
                    _Photo(_photo!, label: t.paperPhotoLabel, height: _step == _Step.compare ? 170 : 260),
                    const SizedBox(height: 16),
                  ],
                  ...body,
                ]),
              ),
            ),
            if (actions.isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(24, 4, 24, 12),
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: actions),
              ),
          ],
        ),
      ),
    );
  }
}

class _Source extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  const _Source({super.key, required this.icon, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Semantics(
      button: true,
      child: Material(
        color: ext.surface,
        shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18), side: BorderSide(color: ext.borderSubtle)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () {
            HapticFeedback.lightImpact();
            onTap();
          },
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
            child: Row(children: [
              Icon(icon, size: 24, color: ext.calloutAccent),
              const SizedBox(width: 16),
              Expanded(child: Text(label, style: agentText(context, 16, weight: FontWeight.w500))),
              Icon(Icons.chevron_right_rounded, size: 20, color: ext.onSurfaceVariant),
            ]),
          ),
        ),
      ),
    );
  }
}

class _Working extends StatelessWidget {
  final String label;
  const _Working(this.label);

  @override
  Widget build(BuildContext context) => Semantics(
        liveRegion: true,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 12),
          child: Row(children: [
            SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(strokeWidth: 2, color: context.appTheme.calloutAccent)),
            const SizedBox(width: 14),
            Expanded(child: Text(label, style: agentText(context, 15.5))),
          ]),
        ),
      );
}

class _Number extends StatelessWidget {
  final String text;
  final VoidCallback onTap;
  const _Number(this.text, {required this.onTap});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Semantics(
      button: true,
      child: Material(
        color: ext.calloutAccent.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 44),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              child: Text(text, style: agentText(context, 15.5, weight: FontWeight.w600, height: 1.4)),
            ),
          ),
        ),
      ),
    );
  }
}

/// The photo, small beside the words; a tap opens it over the whole screen, where two fingers make it bigger.
class _Photo extends StatelessWidget {
  final Uint8List jpeg;
  final String label;
  final double height;
  const _Photo(this.jpeg, {required this.label, required this.height});

  void _open(BuildContext context) => showDialog<void>(
        context: context,
        barrierColor: Colors.black,
        useSafeArea: false,
        builder: (context) => Stack(children: [
          Positioned.fill(
            child: InteractiveViewer(
              maxScale: 6,
              child: Center(child: Image.memory(jpeg, semanticLabel: label)),
            ),
          ),
          SafeArea(
            child: Align(
              alignment: Alignment.topRight,
              child: Padding(
                padding: const EdgeInsets.all(8),
                child: IconButton.filled(
                  key: const Key('paper_photo_close'),
                  style: IconButton.styleFrom(
                      backgroundColor: Colors.black54,
                      foregroundColor: Colors.white,
                      minimumSize: const Size(48, 48)),
                  tooltip: MaterialLocalizations.of(context).closeButtonTooltip,
                  onPressed: () => Navigator.of(context).pop(),
                  icon: const Icon(Icons.close_rounded),
                ),
              ),
            ),
          ),
        ]),
      );

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Semantics(
      button: true,
      label: label,
      excludeSemantics: true,
      child: InkWell(
        key: const Key('paper_photo'),
        borderRadius: BorderRadius.circular(16),
        onTap: () => _open(context),
        child: Container(
          height: height,
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(
              color: ext.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: ext.borderSubtle)),
          child: Stack(fit: StackFit.expand, children: [
            Image.memory(jpeg, fit: BoxFit.contain, gaplessPlayback: true),
            Positioned(
              right: 8,
              bottom: 8,
              child: Container(
                padding: const EdgeInsets.all(6),
                decoration: const BoxDecoration(color: Colors.black54, shape: BoxShape.circle),
                child: const Icon(Icons.zoom_in_rounded, size: 18, color: Colors.white),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}

/// What the paper says, folded under the person's own line in the talk.
class PaperFold extends StatefulWidget {
  final Letter letter;
  final bool isBangla;
  const PaperFold({super.key, required this.letter, required this.isBangla});

  @override
  State<PaperFold> createState() => _PaperFoldState();
}

class _PaperFoldState extends State<PaperFold> {
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final still = MediaQuery.disableAnimationsOf(context);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
        Semantics(
          button: true,
          expanded: _open,
          child: InkWell(
            key: const Key('paper_fold'),
            borderRadius: BorderRadius.circular(8),
            onTap: () => setState(() => _open = !_open),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 44),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                Icon(Icons.description_outlined, size: 17, color: ext.calloutAccent),
                const SizedBox(width: 8),
                Flexible(
                    child: Text(l10nFor(widget.isBangla).paperFold,
                        style: agentText(context, 14, color: ext.onSurfaceVariant))),
                const SizedBox(width: 4),
                AnimatedRotation(
                  turns: _open ? 0.5 : 0,
                  duration: still ? Duration.zero : const Duration(milliseconds: 200),
                  child: Icon(Icons.expand_more_rounded, size: 18, color: ext.onSurfaceVariant),
                ),
              ]),
            ),
          ),
        ),
        AnimatedSize(
          duration: still ? Duration.zero : const Duration(milliseconds: 220),
          curve: Curves.easeOutCubic,
          alignment: Alignment.topRight,
          child: _open
              ? Container(
                  width: double.infinity,
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                      color: ext.surface,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: ext.borderSubtle)),
                  child: SelectableText(widget.letter.text, style: agentText(context, 15, height: 1.6)),
                )
              : const SizedBox(width: double.infinity),
        ),
      ]),
    );
  }
}
