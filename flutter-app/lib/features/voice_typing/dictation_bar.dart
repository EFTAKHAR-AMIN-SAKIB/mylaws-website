import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/theme/app_theme.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import 'voice_typing_controller.dart';

/// What the message box needs to know about voice typing.
class ComposerDictation {
  final Dictation phase;
  final double level;
  final String lang;
  final bool isBangla;

  /// Starts, or ends and writes the last words.
  final VoidCallback onToggle;
  final ValueChanged<String> onLanguage;

  const ComposerDictation({
    required this.phase,
    required this.level,
    required this.lang,
    required this.isBangla,
    required this.onToggle,
    required this.onLanguage,
  });

  bool get active => phase != Dictation.off;
}

/// The microphone in the message box; a stop sign with a ring that moves with the voice while it listens.
class DictationButton extends StatelessWidget {
  final ComposerDictation dictation;
  final Color accent;
  const DictationButton({super.key, required this.dictation, required this.accent});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(dictation.isBangla);
    final still = MediaQuery.disableAnimationsOf(context);
    final on = dictation.active;
    final busy = dictation.phase == Dictation.starting || dictation.phase == Dictation.finishing;
    return SizedBox(
      width: 48,
      height: 48,
      child: Stack(alignment: Alignment.center, children: [
        if (on && !busy)
          AnimatedContainer(
            duration: still ? Duration.zero : const Duration(milliseconds: 120),
            width: still ? 44 : 38 + 10 * _loud(dictation.level),
            height: still ? 44 : 38 + 10 * _loud(dictation.level),
            decoration: BoxDecoration(shape: BoxShape.circle, color: accent.withValues(alpha: 0.2)),
          ),
        if (busy)
          SizedBox(width: 40, height: 40, child: CircularProgressIndicator(strokeWidth: 2, color: accent)),
        IconButton(
          key: const Key('composer_dictate'),
          style: IconButton.styleFrom(
            foregroundColor: on ? accent : ext.onSurfaceVariant,
            minimumSize: const Size(48, 48),
            padding: EdgeInsets.zero,
          ),
          tooltip: on ? t.voiceTypeStop : t.voiceType,
          onPressed: dictation.phase == Dictation.finishing
              ? null
              : () {
                  HapticFeedback.lightImpact();
                  dictation.onToggle();
                },
          icon: Icon(on ? Icons.stop_rounded : Icons.mic_none_rounded, size: 24),
        ),
      ]),
    );
  }
}

/// Quiet speech is about 0.02 and loud speech 0.2: the root makes both easy to see.
double _loud(double level) => (level * 6).clamp(0.0, 1.0);

/// Above the text while someone speaks: that it listens, and in which language.
class DictationBar extends StatelessWidget {
  final ComposerDictation dictation;
  final Color accent;
  const DictationBar({super.key, required this.dictation, required this.accent});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(dictation.isBangla);
    const style = TextStyle(fontFamily: 'Hind', fontFamilyFallback: AppTheme.fontFallbacks, fontSize: 14);
    Widget language(String code, String name) {
      final picked = dictation.lang == code;
      return Semantics(
        selected: picked,
        button: true,
        child: InkWell(
          key: Key('dictation_$code'),
          borderRadius: BorderRadius.circular(18),
          onTap: picked || dictation.phase == Dictation.finishing ? null : () => dictation.onLanguage(code),
          child: Container(
            constraints: const BoxConstraints(minHeight: 40, minWidth: 56),
            alignment: Alignment.center,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              color: picked ? accent.withValues(alpha: 0.16) : null,
              borderRadius: BorderRadius.circular(18),
            ),
            child: Text(name,
                style: style.copyWith(
                    fontWeight: picked ? FontWeight.w600 : FontWeight.w400,
                    color: picked ? accent : ext.onSurfaceVariant)),
          ),
        ),
      );
    }

    return Padding(
      key: const Key('dictation_bar'),
      padding: const EdgeInsets.fromLTRB(8, 0, 4, 4),
      child: Row(children: [
        VoiceBars(level: dictation.phase == Dictation.listening ? _loud(dictation.level) : 0, color: accent),
        const SizedBox(width: 10),
        Expanded(
          child: Semantics(
            liveRegion: true,
            child: Text(
              switch (dictation.phase) {
                Dictation.starting => t.voiceTypeStarting,
                Dictation.finishing => t.voiceTypeFinishing,
                _ => t.voiceTypeListening,
              },
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: style.copyWith(color: ext.onSurfaceVariant, height: 1.3),
            ),
          ),
        ),
        language('bn', t.voicePackBn),
        language('en', t.voicePackEn),
      ]),
    );
  }
}

/// Five small bars that rise with the voice.
class VoiceBars extends StatelessWidget {
  final double level;
  final Color color;
  const VoiceBars({super.key, required this.level, required this.color});

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    return ExcludeSemantics(
      child: SizedBox(
        width: 27,
        height: 22,
        child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          for (final share in const [0.45, 0.8, 1.0, 0.7, 0.4])
            AnimatedContainer(
              duration: still ? Duration.zero : const Duration(milliseconds: 110),
              width: 3,
              height: 4 + (still ? 6 : 18 * level * share),
              decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(2)),
            ),
        ]),
      ),
    );
  }
}

void showVoiceProblem(BuildContext context, VoiceProblem problem,
    {required bool isBangla, required VoidCallback openSettings}) {
  final t = l10nFor(isBangla);
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(
      content: Text(voiceProblemText(problem, isBangla)),
      action: problem == VoiceProblem.micBlockedForever
          ? SnackBarAction(label: t.voiceSettings, onPressed: openSettings)
          : null,
    ));
}

String voiceProblemText(VoiceProblem problem, bool isBangla) {
  final t = l10nFor(isBangla);
  return switch (problem) {
    VoiceProblem.offline => t.voiceOffline,
    VoiceProblem.storage => t.voiceStorage,
    VoiceProblem.damaged => t.voiceDamaged,
    VoiceProblem.micBlocked || VoiceProblem.micBlockedForever => t.voiceMicBlocked,
    VoiceProblem.micFailed => t.voiceMicFailed,
    VoiceProblem.engine => t.voiceEngine,
    VoiceProblem.nothingHeard => t.voiceNothing,
  };
}
