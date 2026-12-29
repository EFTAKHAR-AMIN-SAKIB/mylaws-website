import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

/// Words that appear as they are said: each one fades in after the one before it. The text starts at the left and only
/// grows, so a word that is on screen never moves. While [focus] is on, the sentences already said step back a little.
class LiveCaption extends StatefulWidget {
  final String text;
  final TextStyle style;

  /// Colour of the sentences already said.
  final Color past;
  final bool focus;

  /// Words said before this widget was there are shown at once.
  final bool animate;
  final int? maxLines;
  final Key? textKey;
  const LiveCaption(this.text,
      {super.key,
      required this.style,
      required this.past,
      this.focus = false,
      this.animate = true,
      this.maxLines,
      this.textKey});

  @override
  State<LiveCaption> createState() => _LiveCaptionState();
}

class _LiveCaptionState extends State<LiveCaption> with SingleTickerProviderStateMixin {
  /// A word is fully there when the head is this many words past it.
  static const _soft = 3.0;
  static final _word = RegExp(r'\S+\s*');
  static final _sentenceEnd = RegExp(r'[।?!.]["”’)]*\s*$');

  late final Ticker _ticker = createTicker(_tick);
  Duration _last = Duration.zero;
  List<String> _words = const [];

  /// First word of the sentence each word belongs to.
  List<int> _starts = const [];
  double _head = 0;
  double _focus = 0;

  double get _end => _words.isEmpty ? 0 : _words.length + _soft;
  double get _focusEnd => widget.focus ? 1 : 0;

  @override
  void initState() {
    super.initState();
    _split();
    if (!widget.animate) _head = _end;
    _focus = _focusEnd;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _run();
  }

  @override
  void didUpdateWidget(LiveCaption old) {
    super.didUpdateWidget(old);
    if (old.text != widget.text) {
      _split();
      // A corrected caption can be shorter than it was.
      _head = math.min(_head, _end);
    }
    _run();
  }

  void _split() {
    _words = [for (final m in _word.allMatches(widget.text)) m[0]!];
    var start = 0;
    _starts = [
      for (final (i, w) in _words.indexed)
        () {
          final mine = start;
          if (_sentenceEnd.hasMatch(w)) start = i + 1;
          return mine;
        }()
    ];
  }

  void _run() {
    if (MediaQuery.disableAnimationsOf(context)) {
      _ticker.stop();
      _head = _end;
      _focus = 0;
      return;
    }
    final moving = _head < _end || _focus != _focusEnd;
    if (moving && !_ticker.isActive) {
      _last = Duration.zero;
      _ticker.start();
    }
  }

  void _tick(Duration t) {
    final dt = math.min(0.05, (t - _last).inMicroseconds / 1e6);
    _last = t;
    setState(() {
      // Faster when many words wait, so the words never fall behind the voice.
      final speed = math.max(9.0, (_end - _head) * 2.4);
      _head = math.min(_end, _head + speed * dt);
      final step = dt / 0.45;
      _focus = _focus < _focusEnd ? math.min(1, _focus + step) : math.max(_focusEnd, _focus - step);
    });
    if (_head >= _end && _focus == _focusEnd) _ticker.stop();
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final shown = math.min(_words.length, _head.ceil());
    if (shown == 0) return const SizedBox.shrink();
    final ink = widget.style.color!;
    final now = _starts[shown - 1];
    final spans = <TextSpan>[];
    final run = StringBuffer();
    Color? runColor;
    void flush() {
      if (run.isNotEmpty) spans.add(TextSpan(text: run.toString(), style: TextStyle(color: runColor)));
      run.clear();
    }

    for (var i = 0; i < shown; i++) {
      final there = ((_head - i) / _soft).clamp(0.0, 1.0);
      var color = ink;
      if (_starts[i] < now && _focus > 0) {
        // The sentence just left steps back as the next one comes in; the older ones already have.
        final left = _starts[i] == _starts[now - 1] ? ((_head - now) / _soft).clamp(0.0, 1.0) : 1.0;
        color = Color.lerp(ink, widget.past, Curves.easeOut.transform(left) * _focus)!;
      }
      color = color.withValues(alpha: color.a * Curves.easeOut.transform(there));
      if (color != runColor) {
        flush();
        runColor = color;
      }
      run.write(_words[i]);
    }
    flush();
    return Text.rich(
      TextSpan(children: spans),
      key: widget.textKey,
      style: widget.style,
      maxLines: widget.maxLines,
      overflow: widget.maxLines == null ? null : TextOverflow.ellipsis,
      semanticsLabel: widget.text,
    );
  }
}

/// Something new on the page: it fades in and rises a little, once.
class SoftArrival extends StatelessWidget {
  final Widget child;
  const SoftArrival({super.key, required this.child});

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 360),
        curve: Curves.easeOutCubic,
        builder: (_, v, child) =>
            Opacity(opacity: v, child: Transform.translate(offset: Offset(0, 10 * (1 - v)), child: child)),
        child: child,
      );
}
