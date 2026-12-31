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

class SavedConversationsScreen extends ConsumerStatefulWidget {
  const SavedConversationsScreen({super.key});

  @override
  ConsumerState<SavedConversationsScreen> createState() =>
      _SavedConversationsScreenState();
}

class _SavedConversationsScreenState
    extends ConsumerState<SavedConversationsScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  List<SavedConversation> _conversations = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadConversations();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadConversations() async {
    setState(() => _isLoading = true);
    final list = await SavedConversationService.getConversations();
    if (mounted) {
      setState(() {
        _conversations = list;
        _isLoading = false;
      });
    }
  }

  Future<void> _deleteConversation(SavedConversation item, bool isBn) async {
    final confirmed = await ConfirmSheet.show(
      context,
      title: isBn ? 'কথোপকথন মুছে ফেলবেন?' : 'Delete conversation?',
      description: isBn
          ? 'এই কথোপকথনটি আপনার ডিভাইস থেকে স্থায়ীভাবে মুছে ফেলা হবে।'
          : 'This conversation will be permanently deleted from this device.',
      confirmLabel: isBn ? 'মুছে ফেলুন' : 'Delete',
      isDestructive: true,
    );

    if (confirmed && mounted) {
      await SavedConversationService.deleteConversation(item.id);
      setState(() {
        _conversations.removeWhere((c) => c.id == item.id);
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              isBn ? 'কথোপকথন মুছে ফেলা হয়েছে' : 'Conversation deleted',
            ),
            duration: const Duration(seconds: 2),
          ),
        );
      }
    }
  }

  void _openConversation(SavedConversation item) {
    ref.read(conversationProvider.notifier).loadSavedConversation(
          caseId: item.id,
          messages: item.messages,
          facts: item.facts,
          checklist: item.checklist,
        );
    context.go('/');
  }

  /// Answers are saved with their **bold** marks; a preview line shows plain words.
  static String _plain(String s) =>
      s.replaceAll(RegExp(r'[*_#`>]+'), '').replaceAll(RegExp(r'\s+'), ' ').trim();

  @override
  Widget build(BuildContext context) {
    final settings = ref.watch(settingsProvider);
    final isBn = settings.appLanguage == 'bn';
    final t = l10nFor(isBn);
    final user = ref.watch(authStateProvider).value;
    final signedIn = user != null && !user.isGuest;
    final cloudOn = signedIn && settings.saveCloudHistory;

    final filtered = _conversations.where((c) {
      if (_searchQuery.isEmpty) return true;
      final q = _searchQuery.toLowerCase();
      return c.title.toLowerCase().contains(q) ||
          c.snippet.toLowerCase().contains(q);
    }).toList();

    return Scaffold(
      appBar: AppBarShell(title: t.navSavedConversations, showBack: true),
      body: SafeArea(
        child: Column(
          children: [
            if (signedIn)
              Padding(
                padding: const EdgeInsets.fromLTRB(
                    kScreenMargin, 8, kScreenMargin, 4),
                child: Card(
                  key: const Key('conversations_cloud_history_card'),
                  child: GroupedSwitchRow(
                    key: const Key('conversations_cloud_history_switch'),
                    icon: cloudOn
                        ? Icons.cloud_done_outlined
                        : Icons.smartphone_outlined,
                    title: cloudOn
                        ? t.conversationsCloudOnTitle
                        : t.conversationsCloudOffTitle,
                    subtitle: cloudOn
                        ? t.conversationsCloudOnBody
                        : t.conversationsCloudOffBody,
                    value: settings.saveCloudHistory,
                    onChanged: (v) {
                      ref
                          .read(settingsProvider.notifier)
                          .update(settings.copyWith(saveCloudHistory: v));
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
                ),
              ),
            if (_conversations.isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(
                    kScreenMargin, 8, kScreenMargin, 12),
                child: AppSearchField(
                  controller: _searchController,
                  hint: t.conversationsSearch,
                  clearLabel: t.clearSearch,
                  onChanged: (val) => setState(() => _searchQuery = val),
                ),
              ),
            Expanded(
              child: _isLoading
                  ? const Center(
                      child: CircularProgressIndicator(strokeWidth: 2.5),
                    )
                  : filtered.isEmpty
                      ? (_conversations.isEmpty
                          ? _EmptyHistory(
                              isBn: isBn,
                              cloudOn: cloudOn,
                              onStart: () {
                                ref
                                    .read(conversationProvider.notifier)
                                    .startNewConversation();
                                context.go('/');
                              },
                            )
                          : _NoSearchResults(
                              isBn: isBn,
                              onClear: () {
                                _searchController.clear();
                                setState(() => _searchQuery = '');
                              },
                            ))
                      : RefreshIndicator(
                          onRefresh: _loadConversations,
                          child: ListView.separated(
                            padding: const EdgeInsets.fromLTRB(
                                kScreenMargin, 4, kScreenMargin, 24),
                            itemCount: filtered.length,
                            separatorBuilder: (_, __) =>
                                const SizedBox(height: 12),
                            itemBuilder: (context, index) =>
                                _buildCard(context, filtered[index], isBn),
                          ),
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCard(BuildContext context, SavedConversation item, bool isBn) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final t = l10nFor(isBn);
    final meta = text.bodySmall?.copyWith(fontSize: 13, height: 1.4);
    return Card(
      child: InkWell(
        onTap: () => _openConversation(item),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 14, 4, 14),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item.title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: text.titleMedium?.copyWith(fontSize: 16),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _plain(item.snippet),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: text.bodyMedium?.copyWith(
                          height: 1.5, color: ext.onSurfaceVariant),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 14,
                      children: [
                        Text(uiDay(item.updatedAt, isBn), style: meta),
                        Text(
                            t.conversationsMessages(
                                uiCount(item.turnCount, isBn)),
                            style: meta),
                      ],
                    ),
                  ],
                ),
              ),
              IconButton(
                icon: const Icon(Icons.delete_outline, size: 21),
                color: ext.onSurfaceVariant,
                tooltip: t.settingsDelete,
                onPressed: () => _deleteConversation(item, isBn),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// First-run state: a new user has no history. It must never be filled with sample cases.
class _EmptyHistory extends StatelessWidget {
  const _EmptyHistory({
    required this.isBn,
    required this.cloudOn,
    required this.onStart,
  });

  final bool isBn;
  final bool cloudOn;
  final VoidCallback onStart;

  @override
  Widget build(BuildContext context) => EmptyState(
        key: const Key('saved_conversations_empty'),
        icon: Icons.forum_outlined,
        title:
            isBn ? 'এখনো কোনো সংরক্ষিত আলাপ নেই' : 'No saved conversations yet',
        body: cloudOn
            ? (isBn
                ? 'আপনার সমস্যার কথা লিখে প্রশ্ন করুন। আপনার আলাপ এই ফোনে সংরক্ষিত থাকবে এবং অনলাইন প্রশ্ন অ্যাকাউন্টে ৯০ দিন থাকবে।'
                : 'Ask about your problem. Your conversations are saved on this phone, and online questions are kept in your account for 90 days.')
            : (isBn
                ? 'আপনার সমস্যার কথা লিখে প্রশ্ন করুন। আপনার আলাপ শুধু এই ফোনেই সংরক্ষিত থাকবে।'
                : 'Ask about your problem. Your conversations are saved on this phone only.'),
        action: FilledButton.icon(
          onPressed: onStart,
          icon: const Icon(Icons.edit_outlined, size: 20),
          label:
              Text(isBn ? 'নতুন আলাপ শুরু করুন' : 'Start a new conversation'),
        ),
      );
}

class _NoSearchResults extends StatelessWidget {
  const _NoSearchResults({required this.isBn, required this.onClear});

  final bool isBn;
  final VoidCallback onClear;

  @override
  Widget build(BuildContext context) => EmptyState(
        key: const Key('saved_conversations_no_results'),
        icon: Icons.search_off_rounded,
        title: isBn
            ? 'এই শব্দে কোনো আলাপ পাওয়া যায়নি'
            : 'No conversations match your search',
        action: OutlinedButton(
          onPressed: onClear,
          child: Text(l10nFor(isBn).clearSearch),
        ),
      );
}
