import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../app/providers.dart';
import '../../core/data/helplines.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/dialer.dart';
import '../../core/utils/l10n.dart';

/// The menu: one main action, the citizen's own things, the law, then the app itself. The two numbers
/// someone in trouble needs stay at the bottom, one tap from anywhere.
class DrawerShell extends ConsumerWidget {
  final VoidCallback? onNewConversation;
  final VoidCallback? onSavedConversations;
  final VoidCallback? onDrafts;
  final VoidCallback? onLegalSources;
  final VoidCallback? onDownloads;
  final VoidCallback? onSettings;
  final VoidCallback? onAbout;
  final VoidCallback? onSignIn;

  const DrawerShell({
    super.key,
    this.onNewConversation,
    this.onSavedConversations,
    this.onDrafts,
    this.onLegalSources,
    this.onDownloads,
    this.onSettings,
    this.onAbout,
    this.onSignIn,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ext = context.appTheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final t = l10nFor(isBn);

    void open(VoidCallback? custom, String route) {
      HapticFeedback.selectionClick();
      Navigator.pop(context);
      custom != null ? custom() : context.push(route);
    }

    return Drawer(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.horizontal(right: Radius.circular(20)),
      ),
      child: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Expanded(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(12, 20, 12, 12),
                children: [
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                    child: Align(
                      alignment: Alignment.centerLeft,
                      child: Image.asset(
                        isDark
                            ? 'assets/images/mylaws_brand_logo_dark.png'
                            : 'assets/images/mylaws_brand_logo_transparent.png',
                        height: 48,
                        fit: BoxFit.contain,
                        semanticLabel: 'MyLaws',
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: FilledButton.icon(
                      key: const Key('drawer_new_conversation'),
                      icon: const Icon(Icons.edit_outlined, size: 20),
                      label: Text(t.navNewConversation),
                      onPressed: () {
                        HapticFeedback.lightImpact();
                        Navigator.pop(context);
                        if (onNewConversation != null) {
                          onNewConversation!();
                        } else {
                          ref
                              .read(conversationProvider.notifier)
                              .startNewConversation();
                          context.go('/');
                        }
                      },
                    ),
                  ),
                  const SizedBox(height: 16),
                  _NavRow(
                    icon: Icons.forum_outlined,
                    label: t.navSavedConversations,
                    onTap: () => open(onSavedConversations, '/conversations'),
                  ),
                  _NavRow(
                    icon: Icons.description_outlined,
                    label: t.navDrafts,
                    onTap: () => open(onDrafts, '/drafts'),
                  ),
                  _NavRow(
                    icon: Icons.menu_book_outlined,
                    label: t.navLaws,
                    onTap: () => open(onLegalSources, '/sources'),
                  ),
                  const Padding(
                    padding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    child: Divider(),
                  ),
                  _NavRow(
                    icon: Icons.download_for_offline_outlined,
                    label: t.navOffline,
                    onTap: () => open(onDownloads, '/downloads'),
                  ),
                  _NavRow(
                    icon: Icons.settings_outlined,
                    label: t.navSettings,
                    onTap: () => open(onSettings, '/settings'),
                  ),
                  _NavRow(
                    icon: Icons.info_outline,
                    label: t.navAbout,
                    onTap: () => open(onAbout, '/about'),
                  ),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
              decoration: BoxDecoration(
                border: Border(top: BorderSide(color: ext.outlineVariant)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    t.urgentHelp,
                    style: Theme.of(context)
                        .textTheme
                        .labelLarge
                        ?.copyWith(color: ext.onSurfaceVariant),
                  ),
                  const SizedBox(height: 10),
                  IntrinsicHeight(
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Expanded(
                          child: _CallButton(
                              helpline: Helplines.emergency, isBangla: isBn),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: _CallButton(
                              helpline: Helplines.legalAid, isBangla: isBn),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _NavRow extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  const _NavRow({required this.icon, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Semantics(
      button: true,
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 52),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(
              children: [
                Icon(icon, size: 23, color: ext.primary),
                const SizedBox(width: 16),
                Expanded(
                  child: Text(
                    label,
                    style: Theme.of(context)
                        .textTheme
                        .bodyLarge
                        ?.copyWith(fontWeight: FontWeight.w500, height: 1.35),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _CallButton extends StatelessWidget {
  final Helpline helpline;
  final bool isBangla;
  const _CallButton({required this.helpline, required this.isBangla});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final color = helpline.isEmergency ? ext.critical : ext.primary;
    return Semantics(
      button: true,
      excludeSemantics: true,
      label:
          l10nFor(isBangla).callLabel(helpline.name(isBangla), helpline.number),
      onTap: () => openDialer(context, helpline.number, isBangla: isBangla),
      child: Material(
        color: ext.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: color.withValues(alpha: 0.45)),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: Key('drawer_call_${helpline.number}'),
          onTap: () => openDialer(context, helpline.number, isBangla: isBangla),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(Icons.call_outlined, size: 17, color: color),
                    const SizedBox(width: 6),
                    Flexible(
                      // A number must never break over two lines, even at the largest text size.
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        alignment: Alignment.centerLeft,
                        child: Text(helpline.number,
                            style: text.titleMedium
                                ?.copyWith(fontSize: 18, color: color)),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 2),
                Text(
                  helpline.name(isBangla),
                  style: text.bodySmall?.copyWith(fontSize: 12.5, height: 1.35),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
