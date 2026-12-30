import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import 'dictation_bar.dart';
import 'voice_typing_controller.dart';

/// Offers the Bangla and English speech files. True when the person wants to speak now.
Future<bool> showVoicePacksSheet(BuildContext context) async =>
    await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      backgroundColor: context.appTheme.surface,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (_) => const VoicePacksSheet(),
    ) ??
    false;

/// One page for the whole way: offer, download, setup, ready. It never shows how big the files are (owner's wish).
class VoicePacksSheet extends ConsumerWidget {
  const VoicePacksSheet({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = ref.watch(voiceTypingProvider);
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final t = l10nFor(isBn);
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    ref.listen(voiceTypingProvider.select((v) => v.packs), (_, now) {
      if (now == PackPhase.ready) HapticFeedback.mediumImpact();
    });

    final busy = s.packs == PackPhase.downloading || s.packs == PackPhase.settingUp;
    final done = s.packs == PackPhase.ready;
    final (title, body) = switch (s.packs) {
      PackPhase.downloading => (t.voicePackLoading, t.voicePackKeep),
      PackPhase.settingUp => (t.voicePackSetup, t.voicePackKeep),
      PackPhase.ready => (t.voicePackDone, t.voicePackDoneBody),
      _ => (t.voicePackTitle, t.voicePackBody),
    };

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Center(child: _MicRing(phase: s.packs, progress: s.progress, isBangla: isBn)),
        const SizedBox(height: 16),
        Semantics(
          liveRegion: true,
          child: Text(title,
              key: const Key('voice_packs_title'),
              textAlign: TextAlign.center,
              style: text.titleLarge?.copyWith(fontWeight: FontWeight.w700, color: ext.onSurface)),
        ),
        const SizedBox(height: 8),
        Text(body, textAlign: TextAlign.center, style: text.bodyMedium?.copyWith(height: 1.55, color: ext.onSurfaceVariant)),
        const SizedBox(height: 18),
        Row(children: [
          Expanded(child: _Pack(name: t.voicePackBn, glyph: 'অ', ready: s.hasBn, working: busy && !s.hasBn)),
          const SizedBox(width: 12),
          Expanded(child: _Pack(name: t.voicePackEn, glyph: 'A', ready: s.hasEn, working: busy && s.hasBn && !s.hasEn)),
        ]),
        const SizedBox(height: 14),
        if (s.problem != null && !busy && !done)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Text(voiceProblemText(s.problem!, isBn),
                key: const Key('voice_packs_problem'),
                textAlign: TextAlign.center,
                style: text.bodyMedium?.copyWith(color: ext.critical, height: 1.5)),
          )
        else if (!busy && !done)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Text(s.mobileData ? '${t.voicePackPrivate} ${t.voicePackData}' : t.voicePackPrivate,
                textAlign: TextAlign.center, style: text.bodySmall?.copyWith(height: 1.5, color: ext.onSurfaceVariant)),
          ),
        if (!busy)
          FilledButton(
            key: Key(done ? 'voice_packs_start' : 'voice_packs_download'),
            onPressed: done ? () => Navigator.of(context).pop(true) : ref.read(voiceTypingProvider.notifier).download,
            style: FilledButton.styleFrom(
              minimumSize: const Size.fromHeight(52),
              backgroundColor: ext.primary,
              foregroundColor: ext.onPrimary,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            child: Text(done
                ? t.voicePackStart
                : s.problem != null
                    ? t.voicePackRetry
                    : t.voicePackGet),
          ),
      ]),
    );
  }
}

class _Pack extends StatelessWidget {
  final String name;
  final String glyph;
  final bool ready;
  final bool working;
  const _Pack({required this.name, required this.glyph, required this.ready, required this.working});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final still = MediaQuery.disableAnimationsOf(context);
    final lit = ready || working;
    return AnimatedContainer(
      duration: still ? Duration.zero : const Duration(milliseconds: 300),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: lit ? Color.alphaBlend(ext.calloutAccent.withValues(alpha: 0.1), ext.surface) : ext.surfaceContainerLow,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: lit ? ext.calloutAccent.withValues(alpha: 0.5) : ext.borderSubtle),
      ),
      child: Row(children: [
        ExcludeSemantics(
          child: Text(glyph, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: ext.calloutAccent)),
        ),
        const SizedBox(width: 10),
        Expanded(child: Text(name, style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w600, color: ext.onSurface))),
        AnimatedSwitcher(
          duration: still ? Duration.zero : const Duration(milliseconds: 260),
          transitionBuilder: (child, a) => ScaleTransition(scale: a, child: child),
          child: ready
              ? Icon(Icons.check_circle_rounded, key: const ValueKey('ready'), size: 22, color: ext.verified)
              : const SizedBox(key: ValueKey('waiting'), width: 22, height: 22),
        ),
      ]),
    );
  }
}

/// The microphone in a ring that fills as the files come in, with sound waves going round it; a tick at the end.
class _MicRing extends StatefulWidget {
  final PackPhase phase;
  final double progress;
  final bool isBangla;
  const _MicRing({required this.phase, required this.progress, required this.isBangla});

  @override
  State<_MicRing> createState() => _MicRingState();
}

class _MicRingState extends State<_MicRing> with SingleTickerProviderStateMixin {
  late final AnimationController _wave = AnimationController(vsync: this, duration: const Duration(seconds: 3));

  void _run() {
    final moving = widget.phase == PackPhase.downloading || widget.phase == PackPhase.settingUp;
    if (moving && !MediaQuery.disableAnimationsOf(context)) {
      if (!_wave.isAnimating) _wave.repeat();
    } else {
      _wave.stop();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _run();
  }

  @override
  void didUpdateWidget(_MicRing old) {
    super.didUpdateWidget(old);
    _run();
  }

  @override
  void dispose() {
    _wave.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final still = MediaQuery.disableAnimationsOf(context);
    final busy = widget.phase == PackPhase.downloading || widget.phase == PackPhase.settingUp;
    final done = widget.phase == PackPhase.ready;
    final percent = '${uiDigits((widget.progress * 100).floor(), widget.isBangla)}%';
    return Semantics(
      label: busy ? percent : null,
      child: ExcludeSemantics(
        child: SizedBox(
          width: 148,
          height: 148,
          child: TweenAnimationBuilder<double>(
            tween: Tween(end: done ? 1 : widget.progress),
            duration: still ? Duration.zero : const Duration(milliseconds: 500),
            curve: Curves.easeOutCubic,
            builder: (context, progress, middle) => AnimatedBuilder(
              animation: _wave,
              builder: (context, _) => CustomPaint(
                painter: _RingPainter(
                    progress: busy || done ? progress : 0,
                    turn: _wave.value,
                    waves: busy && !still,
                    ink: done ? ext.verified : ext.calloutAccent,
                    track: ext.outlineVariant),
                child: middle,
              ),
            ),
            child: Center(
              child: AnimatedSwitcher(
                duration: still ? Duration.zero : const Duration(milliseconds: 380),
                switchInCurve: Curves.easeOutBack,
                transitionBuilder: (child, a) => ScaleTransition(scale: a, child: FadeTransition(opacity: a, child: child)),
                child: done
                    ? Icon(Icons.check_rounded, key: const ValueKey('done'), size: 58, color: ext.verified)
                    : Column(key: const ValueKey('mic'), mainAxisSize: MainAxisSize.min, children: [
                        Icon(Icons.mic_rounded, size: busy ? 38 : 50, color: ext.calloutAccent),
                        if (busy)
                          Text(percent,
                              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: ext.onSurface)),
                      ]),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  final double progress;
  final double turn;
  final bool waves;
  final Color ink;
  final Color track;
  const _RingPainter({required this.progress, required this.turn, required this.waves, required this.ink, required this.track});

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    const radius = 52.0;
    if (waves) {
      for (var i = 0; i < 3; i++) {
        final far = (turn + i / 3) % 1;
        canvas.drawCircle(
            c,
            radius + 20 * far,
            Paint()
              ..style = PaintingStyle.stroke
              ..strokeWidth = 1.5
              ..color = ink.withValues(alpha: 0.35 * (1 - far)));
      }
    }
    canvas.drawCircle(c, radius, Paint()..color = ink.withValues(alpha: 0.08));
    final line = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5
      ..strokeCap = StrokeCap.round;
    canvas.drawCircle(c, radius, line..color = track.withValues(alpha: 0.5));
    if (progress > 0) {
      canvas.drawArc(Rect.fromCircle(center: c, radius: radius), -math.pi / 2, 2 * math.pi * progress, false,
          line..color = ink);
    }
  }

  @override
  bool shouldRepaint(_RingPainter old) =>
      old.progress != progress || old.turn != turn || old.waves != waves || old.ink != ink || old.track != track;
}
