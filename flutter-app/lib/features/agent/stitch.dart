import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../core/theme/theme_extension.dart';

/// The stitched ring of the agent: it is sewn once around what it holds, and turns only while the agent works.
class StitchRing extends StatefulWidget {
  final double size;
  final double stroke;
  final int stitches;
  final bool turning;
  final Widget? child;
  const StitchRing(
      {super.key, required this.size, this.stroke = 2, this.stitches = 28, this.turning = false, this.child});

  @override
  State<StitchRing> createState() => _StitchRingState();
}

class _StitchRingState extends State<StitchRing> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this);
  bool _still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = MediaQuery.disableAnimationsOf(context);
    _start();
  }

  @override
  void didUpdateWidget(StitchRing old) {
    super.didUpdateWidget(old);
    if (old.turning != widget.turning) _start();
  }

  void _start() {
    if (_still) {
      _c.value = 1;
    } else if (widget.turning) {
      _c.repeat(period: const Duration(milliseconds: 2600));
    } else if (_c.isAnimating || _c.value == 0) {
      _c.animateTo(1, duration: const Duration(milliseconds: 900), curve: Curves.easeInOutCubic);
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return RepaintBoundary(
      child: SizedBox.square(
        dimension: widget.size,
        child: CustomPaint(
          painter: _RingPainter(
            _c,
            turning: widget.turning && !_still,
            stitches: widget.stitches,
            stroke: widget.stroke,
            ink: ext.calloutAccent,
            thread: ext.borderSubtle,
          ),
          child: widget.child == null ? null : Center(child: widget.child),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  final Animation<double> t;
  final bool turning;
  final int stitches;
  final double stroke;
  final Color ink;
  final Color thread;
  _RingPainter(this.t,
      {required this.turning,
      required this.stitches,
      required this.stroke,
      required this.ink,
      required this.thread})
      : super(repaint: t);

  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(stroke / 2);
    final step = 2 * math.pi / stitches;
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeWidth = stroke;
    for (var i = 0; i < stitches; i++) {
      final at = i / stitches;
      // While it works, a short bright run of stitches travels round; at rest the ring is sewn once.
      final behind = (t.value - at) % 1.0;
      final strength = turning ? math.max(0.0, 1 - behind / 0.6) : (t.value >= at + 1 / stitches ? 1.0 : 0.0);
      paint.color = Color.lerp(thread, ink, strength)!;
      canvas.drawArc(rect, -math.pi / 2 + i * step, step * 0.52, false, paint);
    }
  }

  @override
  bool shouldRepaint(_RingPainter old) =>
      old.turning != turning || old.ink != ink || old.thread != thread || old.stitches != stitches;
}

/// How much is done, as stitches on a thread.
class StitchBar extends StatelessWidget {
  final int done;
  final int of;
  final double height;
  const StitchBar({super.key, required this.done, required this.of, this.height = 3});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    if (of <= 0) return const SizedBox.shrink();
    return ExcludeSemantics(
      child: Row(
        children: [
          for (var i = 0; i < of; i++) ...[
            if (i > 0) SizedBox(width: of > 12 ? 2 : 4),
            Expanded(
              child: AnimatedContainer(
                duration: MediaQuery.disableAnimationsOf(context)
                    ? Duration.zero
                    : Duration(milliseconds: 260 + 30 * i),
                height: height,
                decoration: BoxDecoration(
                  color: i < done ? ext.calloutAccent : ext.borderSubtle,
                  borderRadius: BorderRadius.circular(height),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// Fades and rises into place once, when it is first shown. [delay] sets rows of one result one after another.
class SoftEnter extends StatelessWidget {
  final Widget child;
  final int delay;
  const SoftEnter({super.key, required this.child, this.delay = 0});

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.disableAnimationsOf(context)) return child;
    final total = 320 + delay;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: total),
      curve: Interval(delay / total, 1, curve: Curves.easeOutCubic),
      builder: (_, v, c) =>
          Opacity(opacity: v, child: Transform.translate(offset: Offset(0, (1 - v) * 8), child: c)),
      child: child,
    );
  }
}
