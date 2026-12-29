import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart' show ScrollDirection;
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import '../../l10n/app_localizations.dart';
import 'agent_controller.dart';
import 'agent_work.dart';
import 'live_caption.dart';

/// The agent's voice as a ring of stitches. They grow with the sound: bronze while it listens, ink while it speaks.
/// While it looks something up a bright run of stitches travels round. Nothing moves without a cause.
class VoiceRing extends StatefulWidget {
  final double size;
  final CallActivity activity;

  /// Being connected.
  final bool starting;

  /// 0 to 1, read once a frame.
  final double Function()? level;
  final Widget child;
  const VoiceRing(
      {super.key,
      required this.size,
      this.activity = CallActivity.quiet,
      this.starting = false,
      this.level,
      required this.child});

  @override
  State<VoiceRing> createState() => _VoiceRingState();
}

class _VoiceRingState extends State<VoiceRing> with SingleTickerProviderStateMixin {
  static const stitches = 48;
  late final Ticker _ticker = createTicker(_tick);
  final _trail = ValueNotifier<List<double>>(List.filled(stitches ~/ 2 + 1, 0));
  double _seconds = 0;
  double _loud = 0;
  int _frame = 0;

  bool get _hears => widget.activity == CallActivity.listening || widget.activity == CallActivity.speaking;
  bool get _turns =>
      widget.starting ||
      widget.activity == CallActivity.searching ||
      widget.activity == CallActivity.thinking ||
      widget.activity == CallActivity.reconnecting;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _run();
  }

  @override
  void didUpdateWidget(VoiceRing old) {
    super.didUpdateWidget(old);
    _run();
  }

  void _run() {
    final moving = !MediaQuery.disableAnimationsOf(context) && (_turns || (_hears && widget.level != null));
    if (moving && !_ticker.isActive) _ticker.start();
    if (!moving && _ticker.isActive) {
      _ticker.stop();
      _loud = 0;
      _trail.value = List.filled(_trail.value.length, 0);
    }
  }

  void _tick(Duration t) {
    _seconds = t.inMicroseconds / 1e6;
    if ((_frame++).isOdd) return;
    final now = _hears ? widget.level?.call() ?? 0 : 0.0;
    _loud += (now - _loud) * (now > _loud ? 0.5 : 0.18);
    // The newest sound is at the top and runs down both sides.
    _trail.value = [_trail.value.first * 0.45 + now * 0.55, ..._trail.value.take(_trail.value.length - 1)];
  }

  @override
  void dispose() {
    _ticker.dispose();
    _trail.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final speaking = widget.activity == CallActivity.speaking;
    return RepaintBoundary(
      child: SizedBox.square(
        dimension: widget.size,
        child: CustomPaint(
          painter: _VoicePainter(
            _trail,
            seconds: () => _seconds,
            loud: () => _loud,
            turning: _turns && !MediaQuery.disableAnimationsOf(context),
            ink: speaking ? ext.onSurface : ext.calloutAccent,
            thread: ext.borderSubtle,
            glow: ext.calloutAccent,
          ),
          child: Center(child: widget.child),
        ),
      ),
    );
  }
}

class _VoicePainter extends CustomPainter {
  final ValueNotifier<List<double>> trail;
  final double Function() seconds;
  final double Function() loud;
  final bool turning;
  final Color ink, thread, glow;
  _VoicePainter(this.trail,
      {required this.seconds,
      required this.loud,
      required this.turning,
      required this.ink,
      required this.thread,
      required this.glow})
      : super(repaint: trail);

  @override
  void paint(Canvas canvas, Size size) {
    final centre = size.center(Offset.zero);
    final outer = size.shortestSide / 2;
    final base = outer * 0.74;
    canvas.drawCircle(
        centre, base * (0.94 + 0.1 * loud()), Paint()..color = glow.withValues(alpha: 0.06 + 0.07 * loud()));
    const n = _VoiceRingState.stitches;
    final paint = Paint()
      ..strokeCap = StrokeCap.round
      ..strokeWidth = math.max(1.6, size.shortestSide * 0.014);
    final head = (seconds() / 2.4) % 1.0;
    for (var i = 0; i < n; i++) {
      final angle = -math.pi / 2 + 2 * math.pi * i / n;
      final way = Offset(math.cos(angle), math.sin(angle));
      final sound = trail.value[math.min(i, n - i)].clamp(0.0, 1.0);
      final strength = turning ? math.max(0.0, 1 - ((head - i / n) % 1.0) / 0.55) : 1.0;
      paint.color = Color.lerp(thread, ink, strength)!;
      final from = base;
      final to = base + outer * (0.045 + 0.2 * sound);
      canvas.drawLine(centre + way * from, centre + way * to, paint);
    }
  }

  @override
  bool shouldRepaint(_VoicePainter old) => old.turning != turning || old.ink != ink || old.thread != thread;
}

/// A spoken talk with the agent: one ring, the words being said, and three buttons. Everything else waits in the
/// case file until it is asked for.
class VoiceStage extends StatelessWidget {
  final AgentState state;
  final bool isBangla;
  final Digits num;
  final double Function() level;
  final VoidCallback onMic;
  final VoidCallback onHush;
  final VoidCallback onWrite;
  final VoidCallback onEnd;
  final VoidCallback onOpenFile;
  const VoiceStage(
      {super.key,
      required this.state,
      required this.isBangla,
      required this.num,
      required this.level,
      required this.onMic,
      required this.onHush,
      required this.onWrite,
      required this.onEnd,
      required this.onOpenFile});

  @override
  Widget build(BuildContext context) {
    final t = l10nFor(isBangla);
    final ext = context.appTheme;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final starting = state.call == CallPhase.starting;
    final speaking = state.activity == CallActivity.speaking;
    return LayoutBuilder(builder: (context, box) {
      // Large text needs the room more than the ring does.
      final large = MediaQuery.textScalerOf(context).scale(16) / 16;
      final ring = (math.min(box.maxWidth * 0.56, box.maxHeight * 0.34) / math.max(1, large)).clamp(96.0, 230.0);
      return Column(
        children: [
          SizedBox(height: box.maxHeight * 0.03),
          Semantics(
            button: speaking,
            label: speaking ? t.voiceHush : null,
            child: GestureDetector(
              key: const Key('agent_ring'),
              behavior: HitTestBehavior.opaque,
              onTap: speaking
                  ? () {
                      HapticFeedback.lightImpact();
                      onHush();
                    }
                  : null,
              child: VoiceRing(
                size: ring,
                activity: state.activity,
                starting: starting,
                level: level,
                child: Image.asset(
                  dark ? 'assets/images/mylaws_emblem_gold.png' : 'assets/images/mylaws_emblem_light.png',
                  height: ring * 0.3,
                  excludeFromSemantics: true,
                  errorBuilder: (_, __, ___) =>
                      Icon(Icons.balance, size: ring * 0.24, color: ext.calloutAccent),
                ),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 4, 24, 0),
            child: Semantics(
              liveRegion: true,
              child: AnimatedSwitcher(
                duration: MediaQuery.disableAnimationsOf(context)
                    ? Duration.zero
                    : const Duration(milliseconds: 320),
                // One is gone before the next one comes: they never lie over each other.
                switchInCurve: const Interval(0.5, 1, curve: Curves.easeOut),
                switchOutCurve: const Interval(0.5, 1, curve: Curves.easeIn),
                child: Text(
                  callStatus(state, t, num),
                  key: ValueKey((state.call, state.activity)),
                  textAlign: TextAlign.center,
                  style: agentText(context, 15, weight: FontWeight.w500, color: ext.onSurfaceVariant),
                ),
              ),
            ),
          ),
          Expanded(child: _Words(state: state, isBangla: isBangla, num: num, onOpenFile: onOpenFile)),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: CallButton(
                      key: const Key('agent_write'),
                      icon: Icons.keyboard_alt_outlined,
                      label: t.voiceWrite,
                      onTap: starting ? null : onWrite),
                ),
                Expanded(
                  child: CallButton(
                      key: const Key('agent_mic'),
                      icon: state.micOn || starting ? Icons.mic_rounded : Icons.mic_off_rounded,
                      label: state.micOn || starting ? t.voiceMicOff : t.voiceMicOn,
                      filled: !state.micOn && !starting,
                      onTap: starting ? null : onMic),
                ),
                Expanded(
                  child: CallButton(
                      key: const Key('agent_end'),
                      icon: Icons.close_rounded,
                      label: t.voiceEnd,
                      danger: true,
                      onTap: onEnd),
                ),
              ],
            ),
          ),
        ],
      );
    });
  }
}

/// What the line is doing, in a few words.
String callStatus(AgentState s, AppLocalizations t, Digits num) {
  if (s.call == CallPhase.starting) return t.voiceConnecting;
  final hint = s.micHint;
  if (hint != null) return hint == MicHint.silent ? t.voiceSilent : t.voiceUnheard;
  final found = {for (final w in s.work) ...w.lawIds}.length;
  final now = switch (s.activity) {
    CallActivity.listening => t.voiceListening,
    CallActivity.thinking => found > 0 ? t.voiceReading(num('$found')) : t.voiceThinking,
    CallActivity.searching => t.voiceSearching,
    CallActivity.speaking => t.voiceSpeaking,
    CallActivity.quiet => t.voiceQuiet,
    CallActivity.reconnecting => t.voiceReconnecting,
  };
  final ends = s.callEnds;
  if (ends == null) return now;
  final left = (ends.difference(DateTime.now()).inSeconds / 60).ceil();
  return left <= 2 ? '$now · ${t.voiceMinutes(num('${math.max(1, left)}'))}' : now;
}

/// Only the last exchange: what the person said, small, and the agent's words, large. A new question lifts the old
/// exchange away.
class _Words extends StatefulWidget {
  final AgentState state;
  final bool isBangla;
  final Digits num;
  final VoidCallback onOpenFile;
  const _Words({required this.state, required this.isBangla, required this.num, required this.onOpenFile});

  @override
  State<_Words> createState() => _WordsState();
}

class _WordsState extends State<_Words> {
  int _exchange = 0;
  int? _person, _answer;

  /// On the first build the words are already said, unless the agent is still at them.
  bool _first = true;

  @override
  Widget build(BuildContext context) {
    final entries = widget.state.entries;
    final at = entries.lastIndexWhere((e) => e is PersonEntry);
    final person = at < 0 ? null : entries[at] as PersonEntry;
    final answers = entries.skip(at + 1).whereType<AnswerEntry>().toList();
    // The person's caption can come after the answer has begun: that is still the same exchange.
    final same = _first ||
        (person != null && person.id == _person) ||
        (answers.isNotEmpty && answers.first.id == _answer) ||
        (person == null && _person == null);
    if (!same) _exchange++;
    _person = person?.id;
    _answer = answers.firstOrNull?.id;
    final fresh = !_first;
    _first = false;
    return AnimatedSwitcher(
      duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 340),
      switchInCurve: const Interval(0.5, 1, curve: Curves.easeOut),
      switchOutCurve: const Interval(0.5, 1, curve: Curves.easeIn),
      layoutBuilder: (now, before) => Stack(fit: StackFit.expand, children: [...before, if (now != null) now]),
      transitionBuilder: (child, animation) => FadeTransition(
        opacity: animation,
        child: SlideTransition(
            position: Tween(begin: const Offset(0, -0.06), end: Offset.zero).animate(animation), child: child),
      ),
      child: _Exchange(
        key: ValueKey(_exchange),
        said: person?.text ?? '',
        answers: answers,
        speaking: widget.state.activity == CallActivity.speaking,
        fresh: fresh,
        state: widget.state,
        isBangla: widget.isBangla,
        num: widget.num,
        onOpenFile: widget.onOpenFile,
      ),
    );
  }
}

class _Exchange extends StatefulWidget {
  final String said;
  final List<AnswerEntry> answers;
  final bool speaking;

  /// Began while the page was open.
  final bool fresh;
  final AgentState state;
  final bool isBangla;
  final Digits num;
  final VoidCallback onOpenFile;
  const _Exchange(
      {super.key,
      required this.said,
      required this.answers,
      required this.speaking,
      required this.fresh,
      required this.state,
      required this.isBangla,
      required this.num,
      required this.onOpenFile});

  @override
  State<_Exchange> createState() => _ExchangeState();
}

class _ExchangeState extends State<_Exchange> {
  final _scroll = ScrollController();

  /// Words that were here when the page opened are not said again.
  late final bool _saidBefore = !widget.fresh && widget.said.isNotEmpty;
  late final bool _answeredBefore = !widget.fresh && widget.answers.isNotEmpty && !widget.answers.last.open;

  /// Keep the newest line in view, until the person scrolls back to read.
  bool _follow = true;
  double _goal = 0;

  bool _onScroll(Notification n) {
    if (n is UserScrollNotification && n.direction == ScrollDirection.forward) _follow = false;
    if (n is ScrollEndNotification && n.metrics.extentAfter < 24) _follow = true;
    if (n is ScrollMetricsNotification && _follow && n.metrics.maxScrollExtent != _goal) {
      _goal = n.metrics.maxScrollExtent;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted || !_scroll.hasClients) return;
        MediaQuery.disableAnimationsOf(context)
            ? _scroll.jumpTo(_goal)
            : _scroll.animateTo(_goal, duration: const Duration(milliseconds: 420), curve: Curves.easeOutCubic);
      });
      WidgetsBinding.instance.scheduleFrame();
    }
    return false;
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(widget.isBangla);
    final still = MediaQuery.disableAnimationsOf(context);
    final said = widget.num(widget.said);
    final answer = widget.num(widget.answers.map((e) => e.text).join(' '));
    final laws = {for (final a in widget.answers) ...a.used};
    double edge(double px, Rect r) => math.min(0.3, px / math.max(1, r.height));
    return ShaderMask(
      shaderCallback: (r) => LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: const [Colors.transparent, Colors.transparent, Colors.black, Colors.black, Colors.transparent],
        stops: [0, edge(6, r), edge(28, r), 1 - edge(24, r), 1],
      ).createShader(r),
      blendMode: BlendMode.dstIn,
      child: NotificationListener<Notification>(
        onNotification: _onScroll,
        child: SingleChildScrollView(
          controller: _scroll,
          padding: const EdgeInsets.fromLTRB(28, 28, 28, 28),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (said.isNotEmpty)
                // Full ink while the person speaks; it steps back once the answer begins.
                TweenAnimationBuilder<Color?>(
                  key: const ValueKey('said'),
                  tween: ColorTween(end: answer.isEmpty ? ext.onSurface : ext.onSurfaceVariant),
                  duration: still ? Duration.zero : const Duration(milliseconds: 400),
                  builder: (_, color, __) => LiveCaption(said,
                      animate: !_saidBefore,
                      maxLines: answer.isEmpty ? null : 3,
                      past: ext.onSurfaceVariant,
                      style: agentText(context, 16, height: 1.55, color: color)),
                ),
              if (said.isNotEmpty && answer.isNotEmpty) const SizedBox(height: 14),
              if (answer.isNotEmpty)
                LiveCaption(answer,
                    key: const ValueKey('answer'),
                    textKey: const Key('agent_voice_words'),
                    animate: !_answeredBefore,
                    focus: widget.speaking || widget.answers.last.open,
                    past: ext.onSurfaceVariant,
                    style: agentText(context, 20, height: 1.6, weight: FontWeight.w500)),
              if (laws.isNotEmpty) ...[
                const SizedBox(height: 14),
                for (final id in laws.take(2))
                  SoftArrival(
                    key: ValueKey(id),
                    child: LawLine(
                        id: id, record: widget.state.found[id], isBangla: widget.isBangla, num: widget.num),
                  ),
              ],
              if (widget.state.file.application != null) ...[
                const SizedBox(height: 14),
                SoftArrival(
                  key: const Key('application'),
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: OutlinedButton.icon(
                      key: const Key('agent_voice_application'),
                      style: OutlinedButton.styleFrom(minimumSize: const Size(44, 48)),
                      onPressed: widget.onOpenFile,
                      icon: const Icon(Icons.description_outlined, size: 19),
                      label: Text(t.voiceApplication),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// A round button with its name under it.
class CallButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool danger;
  final bool filled;
  final VoidCallback? onTap;
  const CallButton(
      {super.key,
      required this.icon,
      required this.label,
      this.danger = false,
      this.filled = false,
      this.onTap});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final back = danger
        ? ext.critical.withValues(alpha: 0.12)
        : filled
            ? ext.onSurface
            : ext.surfaceContainerHigh;
    final ink = danger
        ? ext.critical
        : filled
            ? ext.surface
            : ext.onSurface;
    return Semantics(
      button: true,
      enabled: onTap != null,
      label: label,
      excludeSemantics: true,
      child: SizedBox(
        width: double.infinity,
        child: Column(
          children: [
            Material(
              color: back,
              shape: const CircleBorder(),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: onTap == null
                    ? null
                    : () {
                        HapticFeedback.lightImpact();
                        onTap!();
                      },
                child: SizedBox.square(
                    dimension: 60,
                    child: Icon(icon, size: 26, color: onTap == null ? ink.withValues(alpha: 0.4) : ink)),
              ),
            ),
            const SizedBox(height: 6),
            Text(label,
                textAlign: TextAlign.center,
                textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.4),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: agentText(context, 13, height: 1.3, color: ext.onSurfaceVariant)),
          ],
        ),
      ),
    );
  }
}
