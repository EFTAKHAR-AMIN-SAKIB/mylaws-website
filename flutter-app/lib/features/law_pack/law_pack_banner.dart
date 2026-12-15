import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/services/law_pack/law_pack_manifest.dart';
import '../../core/theme/theme_extension.dart';
import 'law_pack_controller.dart';
import 'law_pack_sheet.dart';
import 'law_pack_strings.dart';

/// Home: an elegant, dismissible card when new law data is available. Slides in softly; "পরে" snoozes it
/// for ~3 days (a newer pack shows again at once). Hidden while nothing is on offer.
class LawPackHomeBanner extends ConsumerWidget {
  const LawPackHomeBanner({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = ref.watch(lawPackControllerProvider);
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final m = s.available;
    final show = s.bannerVisible && m != null && !s.busy;
    return AnimatedSwitcher(
      duration: const Duration(milliseconds: 420),
      switchInCurve: Curves.easeOutCubic,
      switchOutCurve: Curves.easeInCubic,
      transitionBuilder: (child, anim) => SizeTransition(
        sizeFactor: anim,
        alignment: Alignment.topCenter,
        child: FadeTransition(
          opacity: anim,
          child: SlideTransition(
            position: Tween(begin: const Offset(0, -0.08), end: Offset.zero).animate(anim),
            child: child,
          ),
        ),
      ),
      child: show
          ? Padding(
              key: ValueKey(m.packVersion),
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 6),
              child: LawPackBanner(
                manifest: m,
                strings: LawPackStrings(isBn),
                onUpdate: () => showLawPackSheet(context),
                onLater: () => ref.read(lawPackControllerProvider.notifier).snooze(),
              ),
            )
          : const SizedBox.shrink(key: ValueKey('law_pack_banner_hidden')),
    );
  }
}

/// The card itself (pure: widget tests build it directly).
class LawPackBanner extends StatelessWidget {
  final LawPackManifest manifest;
  final LawPackStrings strings;
  final VoidCallback onUpdate;
  final VoidCallback onLater;

  const LawPackBanner({
    super.key,
    required this.manifest,
    required this.strings,
    required this.onUpdate,
    required this.onLater,
  });

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final notes = manifest.notes(isBangla: strings.bn);
    return Semantics(
      container: true,
      label: strings.bannerSemantics,
      child: Container(
        key: const Key('law_pack_banner'),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(20),
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              Color.alphaBlend(ext.primary.withValues(alpha: isDark ? 0.20 : 0.13), ext.surface),
              Color.alphaBlend(ext.verified.withValues(alpha: isDark ? 0.10 : 0.05), ext.surface),
            ],
          ),
          border: Border.all(color: ext.primary.withValues(alpha: isDark ? 0.45 : 0.32)),
          boxShadow: [
            BoxShadow(
              color: ext.primary.withValues(alpha: isDark ? 0.10 : 0.12),
              blurRadius: 18,
              offset: const Offset(0, 6),
            ),
          ],
        ),
        padding: const EdgeInsets.fromLTRB(14, 14, 10, 10),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const LawPackGlyph(size: 46),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        strings.bannerTitle,
                        style: theme.textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.w700,
                          color: ext.onSurface,
                        ),
                      ),
                      if (notes.isNotEmpty) ...[
                        const SizedBox(height: 3),
                        Text(
                          notes,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: theme.textTheme.bodySmall?.copyWith(color: ext.onSurfaceVariant, height: 1.4),
                        ),
                      ],
                      const SizedBox(height: 6),
                      Row(
                        children: [
                          Icon(Icons.download_rounded, size: 14, color: ext.primary),
                          const SizedBox(width: 4),
                          Text(
                            strings.downloadSize(manifest.sizeBytes),
                            style: theme.textTheme.labelSmall?.copyWith(
                              color: ext.onSurfaceVariant,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                TextButton(
                  key: const Key('law_pack_banner_later'),
                  onPressed: onLater,
                  style: TextButton.styleFrom(minimumSize: const Size(64, 44), foregroundColor: ext.onSurfaceVariant),
                  child: Text(strings.later),
                ),
                const SizedBox(width: 6),
                FilledButton.icon(
                  key: const Key('law_pack_banner_update'),
                  onPressed: onUpdate,
                  icon: const Icon(Icons.auto_awesome_rounded, size: 18),
                  label: Text(strings.updateNow),
                  style: FilledButton.styleFrom(
                    minimumSize: const Size(48, 44),
                    backgroundColor: ext.primary,
                    foregroundColor: isDark ? const Color(0xFF141210) : Colors.white,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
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

/// A law book with a soft, slowly breathing sparkle (still when the system asks for less motion).
class LawPackGlyph extends StatefulWidget {
  final double size;
  final IconData icon;
  const LawPackGlyph({super.key, this.size = 46, this.icon = Icons.menu_book_rounded});

  @override
  State<LawPackGlyph> createState() => _LawPackGlyphState();
}

class _LawPackGlyphState extends State<LawPackGlyph> with SingleTickerProviderStateMixin {
  late final AnimationController _c =
      AnimationController(vsync: this, duration: const Duration(milliseconds: 1800));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final still = MediaQuery.maybeOf(context)?.disableAnimations ?? false;
    if (still) {
      _c.stop();
      _c.value = 1;
    } else if (!_c.isAnimating) {
      _c.repeat(reverse: true);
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
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final size = widget.size;
    return ExcludeSemantics(
      child: SizedBox(
        width: size,
        height: size,
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            Container(
              width: size,
              height: size,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [ext.primary, Color.alphaBlend(ext.primary.withValues(alpha: 0.65), ext.surface)],
                ),
              ),
              child: Icon(widget.icon, size: size * 0.5, color: isDark ? const Color(0xFF141210) : Colors.white),
            ),
            Positioned(
              right: -size * 0.08,
              top: -size * 0.1,
              child: FadeTransition(
                opacity: Tween(begin: 0.45, end: 1.0).animate(CurvedAnimation(parent: _c, curve: Curves.easeInOut)),
                child: ScaleTransition(
                  scale: Tween(begin: 0.8, end: 1.08).animate(CurvedAnimation(parent: _c, curve: Curves.easeInOut)),
                  child: Icon(Icons.auto_awesome, size: size * 0.38, color: ext.primary),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
