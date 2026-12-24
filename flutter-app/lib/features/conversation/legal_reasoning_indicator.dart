import 'dart:async';
import 'package:flutter/material.dart';

import '../../core/services/offline_legal_inference_engine.dart';
import '../../core/theme/app_colors.dart';
import '../../l10n/app_localizations.dart';

/// Shown while an answer is being prepared; the same design as the website (LegalReasoningIndicator.tsx).
/// All steps are visible at once (done, current, still to come). Online they move on a timer, because the
/// server sends no progress; offline they follow what the phone is really doing.
class LegalReasoningIndicator extends StatefulWidget {
  final bool isBangla;
  final VoidCallback? onStop;

  const LegalReasoningIndicator({
    super.key,
    required this.isBangla,
    this.onStop,
  });

  /// When each online step becomes current, in ms after the question is sent (same as the website).
  static const List<int> stepAtMs = [0, 1200, 3600, 8000];
  static const int slowNoteAtMs = 14000;

  @override
  State<LegalReasoningIndicator> createState() => _LegalReasoningIndicatorState();
}

class _LegalReasoningIndicatorState extends State<LegalReasoningIndicator> with TickerProviderStateMixin {
  late final AnimationController _glide =
      AnimationController(vsync: this, duration: const Duration(milliseconds: 2600));
  late final AnimationController _halo =
      AnimationController(vsync: this, duration: const Duration(milliseconds: 2400));

  int _elapsedMs = 0;
  Timer? _clock;

  /// The real offline stage (null online).
  OfflineStage? _offline;

  void _onOfflineStage() {
    if (!mounted) return;
    setState(() => _offline = OfflineLegalInferenceEngine.stage.value);
  }

  @override
  void initState() {
    super.initState();
    _offline = OfflineLegalInferenceEngine.stage.value;
    OfflineLegalInferenceEngine.stage.addListener(_onOfflineStage);
    _clock = Timer.periodic(const Duration(milliseconds: 200), (_) {
      if (!mounted) return;
      final before = _step(_elapsedMs);
      _elapsedMs += 200;
      if (_step(_elapsedMs) != before || _elapsedMs % 1000 == 0) setState(() {});
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    for (final c in [_glide, _halo]) {
      if (still) {
        c.stop();
      } else if (!c.isAnimating) {
        c.repeat();
      }
    }
  }

  @override
  void dispose() {
    OfflineLegalInferenceEngine.stage.removeListener(_onOfflineStage);
    _clock?.cancel();
    _glide.dispose();
    _halo.dispose();
    super.dispose();
  }

  static int _step(int ms) => LegalReasoningIndicator.stepAtMs.lastIndexWhere((at) => ms >= at);

  static String _banglaDigits(int n) =>
      '$n'.split('').map((c) => '০১২৩৪৫৬৭৮৯'[int.parse(c)]).join();

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final accent = isDark ? AppColors.darkGold : AppColors.warmBronze;
    final text = isDark ? const Color(0xFFF5F3ED) : const Color(0xFF1B1C18);
    final muted = isDark ? const Color(0xFFBDB5A9) : const Color(0xFF4E453A);
    final border = isDark ? const Color(0xFF38312B) : const Color(0xFFE5DFD3);

    final l10n = lookupAppLocalizations(Locale(widget.isBangla ? 'bn' : 'en'));
    final offline = _offline;
    final steps = offline == null
        ? [
            (l10n.thinkingStep1, l10n.thinkingStep1Desc),
            (l10n.thinkingStep2, l10n.thinkingStep2Desc),
            (l10n.thinkingStep3, l10n.thinkingStep3Desc),
            (l10n.thinkingStep4, l10n.thinkingStep4Desc),
          ]
        : [
            (l10n.thinkingOfflineLoading, l10n.thinkingOfflineLoadingDesc),
            (l10n.thinkingOfflineSearching, l10n.thinkingOfflineSearchingDesc),
            (l10n.thinkingOfflineWriting, l10n.thinkingOfflineWritingDesc),
          ];
    final active = switch (offline) {
      null => _step(_elapsedMs),
      OfflineStage.loadingModel => 0,
      OfflineStage.searching => 1,
      OfflineStage.writing => 2,
    };
    final seconds = _elapsedMs ~/ 1000;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          // Same identity row as an answer, so the answer appears where the eye already is.
          Row(
            children: [
              _avatar(isDark, accent),
              const SizedBox(width: 10),
              Expanded(
                child: Text.rich(
                  TextSpan(
                    text: 'MyLaws  ',
                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: text),
                    children: [
                      TextSpan(
                        text: l10n.thinkingPreparing,
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w400, color: muted),
                      ),
                    ],
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (seconds >= 4)
                Text(
                  l10n.thinkingSeconds(widget.isBangla ? _banglaDigits(seconds) : '$seconds'),
                  style: TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    fontFeatures: const [FontFeature.tabularFigures()],
                    color: accent,
                  ),
                ),
              if (widget.onStop != null)
                IconButton(
                  icon: Icon(Icons.stop_circle_outlined,
                      size: 22, color: isDark ? AppColors.darkError : AppColors.lightError),
                  tooltip: l10n.thinkingStop,
                  onPressed: widget.onStop,
                ),
            ],
          ),
          const SizedBox(height: 8),
          Container(
            clipBehavior: Clip.antiAlias,
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF1F1B18) : Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: border),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: isDark ? 0.25 : 0.05),
                  blurRadius: 14,
                  offset: const Offset(0, 5),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _glideBar(accent, border),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      for (var i = 0; i < steps.length; i++) ...[
                        if (i > 0) const SizedBox(height: 10),
                        _stepRow(steps[i], i.compareTo(active), accent, text, muted),
                      ],
                      if (offline == null && _elapsedMs >= LegalReasoningIndicator.slowNoteAtMs) ...[
                        Divider(height: 24, thickness: 1, color: border),
                        Text(l10n.thinkingSlow, style: TextStyle(fontSize: 12, height: 1.45, color: muted)),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  /// One step. [state]: negative done, 0 current, positive still to come.
  Widget _stepRow((String, String) step, int state, Color accent, Color text, Color muted) {
    final Widget mark;
    if (state < 0) {
      mark = TweenAnimationBuilder<double>(
        key: const ValueKey('done'),
        tween: Tween(begin: 0.4, end: 1),
        duration: const Duration(milliseconds: 260),
        curve: Curves.easeOutBack,
        builder: (_, scale, child) => Transform.scale(scale: scale, child: child),
        child: Container(
          decoration: BoxDecoration(shape: BoxShape.circle, color: accent),
          child: Icon(Icons.check_rounded, size: 14, color: Theme.of(context).colorScheme.surface),
        ),
      );
    } else if (state == 0) {
      mark = Stack(
        key: const ValueKey('current'),
        alignment: Alignment.center,
        children: [
          Positioned.fill(
            child: CircularProgressIndicator(
              strokeWidth: 2,
              color: accent,
              backgroundColor: accent.withValues(alpha: 0.18),
            ),
          ),
          Container(width: 6, height: 6, decoration: BoxDecoration(shape: BoxShape.circle, color: accent)),
        ],
      );
    } else {
      mark = Center(
        key: const ValueKey('pending'),
        child: Container(
          width: 8,
          height: 8,
          decoration:
              BoxDecoration(shape: BoxShape.circle, border: Border.all(color: muted.withValues(alpha: 0.5))),
        ),
      );
    }

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(padding: const EdgeInsets.only(top: 1), child: SizedBox.square(dimension: 20, child: mark)),
        const SizedBox(width: 12),
        Expanded(
          child: AnimatedSize(
            duration: const Duration(milliseconds: 260),
            curve: Curves.easeOutCubic,
            alignment: Alignment.topLeft,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                AnimatedDefaultTextStyle(
                  duration: const Duration(milliseconds: 300),
                  style: DefaultTextStyle.of(context).style.copyWith(
                        fontSize: 14,
                        height: 1.5,
                        fontWeight: state == 0 ? FontWeight.w700 : FontWeight.w400,
                        color: state == 0
                            ? text
                            : state < 0
                                ? muted
                                : muted.withValues(alpha: 0.7),
                      ),
                  child: Text(step.$1),
                ),
                if (state == 0) Text(step.$2, style: TextStyle(fontSize: 12.5, height: 1.45, color: muted)),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _avatar(bool isDark, Color accent) {
    return SizedBox.square(
      dimension: 34,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Positioned.fill(
            child: AnimatedBuilder(
              animation: _halo,
              builder: (_, __) {
                final t = Curves.easeInOut.transform(_halo.value);
                return Transform.scale(
                  scale: 1 + 0.32 * t,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                        shape: BoxShape.circle, color: accent.withValues(alpha: 0.22 * (1 - t))),
                  ),
                );
              },
            ),
          ),
          Positioned.fill(
            child: Container(
              padding: const EdgeInsets.all(4.5),
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: isDark ? const Color(0xFF26211D) : const Color(0xFFF5EFE4),
                border: Border.all(color: accent.withValues(alpha: 0.4)),
              ),
              child: Image.asset(
                isDark ? 'assets/images/mylaws_emblem_gold.png' : 'assets/images/mylaws_emblem_light.png',
                fit: BoxFit.contain,
                errorBuilder: (_, __, ___) => Icon(Icons.balance_rounded, size: 18, color: accent),
              ),
            ),
          ),
        ],
      ),
    );
  }

  /// A slow, thin progress glide along the top edge.
  Widget _glideBar(Color accent, Color track) {
    return Container(
      height: 2,
      color: track.withValues(alpha: 0.5),
      child: AnimatedBuilder(
        animation: _glide,
        builder: (_, __) => FractionalTranslation(
          translation: Offset(-0.34 + 1.34 * Curves.easeInOut.transform(_glide.value), 0),
          child: FractionallySizedBox(
            alignment: Alignment.centerLeft,
            widthFactor: 0.34,
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(colors: [
                  accent.withValues(alpha: 0),
                  accent.withValues(alpha: 0.75),
                  accent.withValues(alpha: 0),
                ]),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
