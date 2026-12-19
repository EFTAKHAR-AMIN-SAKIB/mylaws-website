import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_theme.dart';
import '../theme/theme_extension.dart';

/// Screen titles: the serif of the MyLaws wordmark in English, Anek Bangla in Bangla.
TextStyle screenTitleStyle(BuildContext context, {required double size}) {
  final isBangla = Localizations.localeOf(context).languageCode == 'bn';
  return TextStyle(
    fontFamily: isBangla ? 'AnekBangla' : 'Newsreader',
    fontFamilyFallback: AppTheme.fontFallbacks,
    fontSize: size,
    fontWeight: FontWeight.w600,
    height: 1.35,
    letterSpacing: 0,
    color: context.appTheme.onSurface,
  );
}

class AppBarShell extends StatelessWidget implements PreferredSizeWidget {
  final String title;
  final bool showBack;
  final Widget? leading;
  final List<Widget>? actions;
  final PreferredSizeWidget? bottom;
  final VoidCallback? onBack;
  final Color? backgroundColor;

  const AppBarShell({
    super.key,
    this.title = '',
    this.showBack = false,
    this.leading,
    this.actions,
    this.bottom,
    this.onBack,
    this.backgroundColor,
  });

  @override
  Size get preferredSize => Size.fromHeight(
        kToolbarHeight + (bottom?.preferredSize.height ?? 0.0),
      );

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    Widget? resolvedLeading = leading;
    if (resolvedLeading == null && showBack) {
      resolvedLeading = IconButton(
        icon: const Icon(Icons.arrow_back),
        tooltip: MaterialLocalizations.of(context).backButtonTooltip,
        // Back, or home when the screen was opened from the drawer (nothing to go back to).
        onPressed: onBack ??
            () {
              final nav = Navigator.of(context);
              if (nav.canPop()) {
                nav.pop();
              } else {
                GoRouter.maybeOf(context)?.go('/');
              }
            },
      );
    }

    Widget? titleWidget;
    if (title.isNotEmpty) {
      titleWidget = Text(
        title,
        overflow: TextOverflow.ellipsis,
        style: screenTitleStyle(context, size: 20),
      );
    }

    return AppBar(
      leading: resolvedLeading,
      automaticallyImplyLeading: showBack && resolvedLeading == null,
      elevation: 0,
      scrolledUnderElevation: 0,
      backgroundColor: backgroundColor ?? theme.scaffoldBackgroundColor,
      surfaceTintColor: Colors.transparent,
      titleSpacing: showBack ? 0 : 16,
      title: titleWidget,
      actions: actions,
      bottom: bottom,
    );
  }
}
