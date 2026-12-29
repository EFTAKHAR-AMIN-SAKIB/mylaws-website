import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/app_theme.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';

enum HomeMode { chat, agent }

final homeModeProvider = StateProvider<HomeMode>((ref) => HomeMode.chat);

/// Chat | Agent, under the app bar. One is always chosen.
class ModeSwitch extends StatelessWidget {
  final HomeMode mode;
  final bool isBangla;
  final ValueChanged<HomeMode> onChanged;
  const ModeSwitch({super.key, required this.mode, required this.isBangla, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = l10nFor(isBangla);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final duration =
        MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 280);
    return Semantics(
      container: true,
      label: t.modeLabel,
      child: Container(
        constraints: const BoxConstraints(maxWidth: 260),
        margin: const EdgeInsets.symmetric(horizontal: 24, vertical: 4),
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
          color: dark ? ext.surface : ext.borderSubtle.withValues(alpha: 0.6),
          borderRadius: BorderRadius.circular(26),
        ),
        child: Stack(
          children: [
            Positioned.fill(
              child: AnimatedAlign(
                duration: duration,
                curve: Curves.easeOutCubic,
                alignment: mode == HomeMode.chat ? Alignment.centerLeft : Alignment.centerRight,
                child: FractionallySizedBox(
                  widthFactor: 0.5,
                  heightFactor: 1,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: dark ? ext.borderSubtle : ext.surface,
                      borderRadius: BorderRadius.circular(23),
                      boxShadow: [
                        BoxShadow(
                            color: Colors.black.withValues(alpha: 0.08),
                            blurRadius: 6,
                            offset: const Offset(0, 1)),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            Row(
              children: [
                for (final m in HomeMode.values)
                  Expanded(
                    child: Semantics(
                      button: true,
                      selected: mode == m,
                      inMutuallyExclusiveGroup: true,
                      child: GestureDetector(
                        key: Key('mode_${m.name}'),
                        behavior: HitTestBehavior.opaque,
                        onTap: () {
                          if (mode == m) return;
                          HapticFeedback.selectionClick();
                          onChanged(m);
                        },
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(minHeight: 44),
                          child: Center(
                            child: Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 6),
                              child: AnimatedDefaultTextStyle(
                                duration: duration,
                                style: TextStyle(
                                  fontFamily: 'Hind',
                                  fontFamilyFallback: AppTheme.fontFallbacks,
                                  fontSize: 15,
                                  fontWeight: FontWeight.w600,
                                  color: mode == m ? ext.onSurface : ext.onSurfaceVariant,
                                ),
                                child: Text(m == HomeMode.chat ? t.modeChat : t.modeAgent,
                                    maxLines: 1, overflow: TextOverflow.ellipsis),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
