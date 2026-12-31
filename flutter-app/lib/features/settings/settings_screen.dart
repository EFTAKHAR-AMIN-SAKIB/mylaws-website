import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../app/providers.dart';
import '../../core/services/saved_conversation_service.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/app_bar_shell.dart';
import '../../core/widgets/confirm_sheet.dart';
import '../../core/widgets/grouped_list.dart';
import '../../domain/models/app_failure.dart';
import '../../domain/repositories/settings_repository.dart';

/// Only settings that change something are shown. (Wi-Fi-only downloads are set on the on-phone AI card,
/// and law data is never downloaded without asking, so neither has a switch here.)
class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final settings = ref.watch(settingsProvider);
    final notifier = ref.read(settingsProvider.notifier);
    final user = ref.watch(authStateProvider).value;
    final signedIn = user != null && !user.isGuest;
    final isBn = settings.appLanguage == 'bn';
    final t = l10nFor(isBn);

    return Scaffold(
      appBar: AppBarShell(title: t.navSettings, showBack: true),
      body: SafeArea(
        child: ListView(
          padding:
              const EdgeInsets.fromLTRB(kScreenMargin, 12, kScreenMargin, 8),
          children: [
            GroupedSection(
              title: t.settingsAccount,
              children: [
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      CircleAvatar(
                        radius: 22,
                        backgroundColor: ext.parchmentTint,
                        child: signedIn
                            ? Text(
                                _initial(user.displayName ?? user.email),
                                style: text.titleLarge
                                    ?.copyWith(color: ext.primary),
                              )
                            : Icon(Icons.person_outline, color: ext.primary),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              signedIn
                                  ? (user.displayName ?? user.email ?? 'MyLaws')
                                  : t.settingsGuest,
                              style: text.titleMedium?.copyWith(fontSize: 16),
                            ),
                            if (!signedIn || user.email != null)
                              Text(
                                signedIn ? user.email! : t.settingsGuestBody,
                                style:
                                    text.bodySmall?.copyWith(fontSize: 13.5),
                              ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                if (signedIn)
                  GroupedRow(
                    key: const Key('setting_sign_out'),
                    title: t.settingsSignOut,
                    trailing: Icon(Icons.logout_rounded,
                        size: 20, color: ext.onSurfaceVariant),
                    onTap: () => _signOut(context, ref, isBn),
                  )
                else
                  GroupedRow(
                    key: const Key('setting_sign_in'),
                    title: t.settingsSignIn,
                    opensScreen: true,
                    onTap: () => context.go('/auth'),
                  ),
              ],
            ),
            GroupedSection(
              title: t.settingsLanguage,
              children: [
                GroupedChoiceRow<String>(
                  title: t.settingsAppLanguage,
                  value: settings.appLanguage,
                  options: const {'bn': 'বাংলা', 'en': 'English'},
                  onChanged: notifier.setLocale,
                ),
                GroupedSwitchRow(
                  key: const Key('setting_bangla_numerals'),
                  title: t.settingsBanglaDigits,
                  subtitle: t.settingsBanglaDigitsBody,
                  value: settings.banglaNumerals,
                  onChanged: (v) =>
                      notifier.update(settings.copyWith(banglaNumerals: v)),
                ),
              ],
            ),
            GroupedSection(
              title: t.settingsAppearance,
              children: [
                GroupedChoiceRow<AppThemeMode>(
                  title: t.settingsTheme,
                  value: settings.themeMode,
                  options: {
                    AppThemeMode.light: t.settingsThemeLight,
                    AppThemeMode.dark: t.settingsThemeDark,
                    AppThemeMode.system: t.settingsThemeSystem,
                  },
                  onChanged: notifier.setTheme,
                ),
                GroupedSwitchRow(
                  key: const Key('setting_larger_text'),
                  title: t.settingsLargerText,
                  subtitle: t.settingsLargerTextBody,
                  value: settings.largerText,
                  onChanged: (v) =>
                      notifier.update(settings.copyWith(largerText: v)),
                ),
              ],
            ),
            GroupedSection(
              title: t.settingsOffline,
              children: [
                GroupedSwitchRow(
                  key: const Key('setting_prefer_offline'),
                  title: t.settingsPreferOffline,
                  subtitle: t.settingsPreferOfflineBody,
                  value: settings.preferOffline,
                  onChanged: (v) =>
                      notifier.update(settings.copyWith(preferOffline: v)),
                ),
                GroupedRow(
                  title: t.settingsOfflineLink,
                  subtitle: t.settingsOfflineLinkBody,
                  opensScreen: true,
                  onTap: () => context.push('/downloads'),
                ),
              ],
            ),
            GroupedSection(
              title: t.settingsPrivacy,
              footer: signedIn
                  ? t.settingsPrivacyFooterSignedIn
                  : t.settingsPrivacyFooterGuest,
              children: [
                if (signedIn)
                  GroupedSwitchRow(
                    key: const Key('setting_save_cloud_history'),
                    icon: settings.saveCloudHistory
                        ? Icons.cloud_done_outlined
                        : Icons.smartphone_outlined,
                    title: t.settingsCloudHistory,
                    subtitle: settings.saveCloudHistory
                        ? t.settingsCloudHistoryOnBody
                        : t.settingsCloudHistoryOffBody,
                    value: settings.saveCloudHistory,
                    onChanged: (v) {
                      notifier.update(settings.copyWith(saveCloudHistory: v));
                      ScaffoldMessenger.of(context)
                        ..hideCurrentSnackBar()
                        ..showSnackBar(
                          SnackBar(
                            duration: const Duration(seconds: 3),
                            content: Text(
                              v
                                  ? t.settingsCloudHistoryTurnedOn
                                  : t.settingsCloudHistoryTurnedOff,
                            ),
                          ),
                        );
                    },
                  ),
                GroupedRow(
                  key: const Key('setting_delete_conversations'),
                  title: t.settingsDeleteConversations,
                  isDestructive: true,
                  onTap: () => _deleteConversations(context, ref, isBn),
                ),
                GroupedRow(
                  key: const Key('setting_delete_drafts'),
                  title: t.settingsDeleteDrafts,
                  isDestructive: true,
                  onTap: () => _deleteDrafts(context, ref, isBn),
                ),
                if (signedIn)
                  GroupedRow(
                    key: const Key('setting_delete_account'),
                    title: t.settingsDeleteAccount,
                    subtitle: t.settingsDeleteAccountBody,
                    isDestructive: true,
                    onTap: () => _deleteAccount(context, ref, isBn),
                  ),
              ],
            ),
            GroupedSection(
              children: [
                GroupedRow(
                  title: t.navAbout,
                  opensScreen: true,
                  onTap: () => context.push('/about'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  static String _initial(String? name) {
    final n = name?.trim() ?? '';
    return n.isEmpty ? 'M' : n.characters.first.toUpperCase();
  }

  Future<void> _signOut(BuildContext context, WidgetRef ref, bool isBn) async {
    final t = l10nFor(isBn);
    final confirmed = await ConfirmSheet.show(
      context,
      title: t.settingsSignOutTitle,
      description: t.settingsSignOutBody,
      confirmLabel: t.settingsSignOut,
    );
    if (!confirmed) return;
    await ref.read(authRepositoryProvider).signOut();
    if (context.mounted) context.go('/auth');
  }

  Future<void> _deleteConversations(
      BuildContext context, WidgetRef ref, bool isBn) async {
    final t = l10nFor(isBn);
    final count = (await SavedConversationService.getConversations()).length;
    if (!context.mounted) return;
    await _deleteSaved(
      context,
      isBn: isBn,
      count: count,
      nothingToDelete: t.settingsNoConversations,
      title: t.settingsDeleteConversationsTitle,
      description: t.settingsDeleteConversationsConfirm(uiCount(count, isBn)),
      done: t.settingsConversationsDeleted,
      delete: () async {
        await SavedConversationService.deleteAll();
        // Otherwise the conversation still open on the home screen would be saved again.
        ref.read(conversationProvider.notifier).startNewConversation();
      },
    );
  }

  Future<void> _deleteDrafts(
      BuildContext context, WidgetRef ref, bool isBn) async {
    final t = l10nFor(isBn);
    final repo = ref.read(draftRepositoryProvider);
    final count = (await repo.getSavedDrafts()).length;
    if (!context.mounted) return;
    await _deleteSaved(
      context,
      isBn: isBn,
      count: count,
      nothingToDelete: t.settingsNoDrafts,
      title: t.settingsDeleteDraftsTitle,
      description: t.settingsDeleteDraftsConfirm(uiCount(count, isBn)),
      done: t.settingsDraftsDeleted,
      delete: () async {
        await repo.deleteAllDrafts();
        ref.invalidate(savedDraftsProvider);
      },
    );
  }

  /// Says how many items go, deletes them, and reports success only after storage confirmed it.
  Future<void> _deleteSaved(
    BuildContext context, {
    required bool isBn,
    required int count,
    required String nothingToDelete,
    required String title,
    required String description,
    required String done,
    required Future<void> Function() delete,
  }) async {
    final t = l10nFor(isBn);
    final messenger = ScaffoldMessenger.of(context);
    if (count == 0) {
      messenger.showSnackBar(SnackBar(content: Text(nothingToDelete)));
      return;
    }
    final confirmed = await ConfirmSheet.show(
      context,
      title: title,
      description: description,
      confirmLabel: t.settingsDelete,
      isDestructive: true,
    );
    if (!confirmed) return;
    var message = done;
    try {
      await delete();
    } catch (_) {
      message = t.settingsDeleteFailed;
    }
    messenger.showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _deleteAccount(
      BuildContext context, WidgetRef ref, bool isBn) async {
    final confirmed = await ConfirmSheet.show(
      context,
      title: isBn ? 'অ্যাকাউন্ট মুছে ফেলবেন?' : 'Delete account?',
      description: isBn
          ? 'আপনার প্রশ্নের ইতিহাস, প্রোফাইল ও লগইন অ্যাকাউন্ট সার্ভার থেকে স্থায়ীভাবে মুছে যাবে। এই ফোনে সংরক্ষিত আলাপ ও খসড়াও মুছে যাবে। এটি আর ফেরানো যাবে না।'
          : 'Your question history, profile and login will be permanently deleted from our server, along with the conversations and drafts saved on this phone. This cannot be undone.',
      confirmLabel: isBn ? 'স্থায়ীভাবে মুছুন' : 'Delete permanently',
      isDestructive: true,
    );
    if (!confirmed || !context.mounted) return;
    final messenger = ScaffoldMessenger.of(context);
    try {
      await ref.read(authRepositoryProvider).deleteAccount();
      messenger.showSnackBar(SnackBar(
        content: Text(isBn
            ? 'আপনার অ্যাকাউন্ট ও তথ্য মুছে ফেলা হয়েছে।'
            : 'Your account and data have been deleted.'),
      ));
      if (context.mounted) context.go('/auth');
    } on AppFailure catch (f) {
      // Never pretend it worked: say exactly what happened.
      messenger.showSnackBar(SnackBar(
        duration: const Duration(seconds: 8),
        content: Text(
            isBn ? (f.messageBn ?? f.message) : (f.messageEn ?? f.message)),
      ));
    }
  }
}
