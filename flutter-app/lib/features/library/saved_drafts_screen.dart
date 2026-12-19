import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/app_bar_shell.dart';
import '../../core/widgets/confirm_sheet.dart';
import '../../core/widgets/grouped_list.dart';
import '../../domain/models/draft_document.dart';
import '../drafts/draft_editor_screen.dart';

/// Drafts and applications: every template in [DocumentType.values] by category, and the drafts saved on
/// this phone. Counts are never typed here; they come from the lists.
class SavedDraftsScreen extends ConsumerStatefulWidget {
  final int initialTabIndex;

  const SavedDraftsScreen({
    super.key,
    this.initialTabIndex = 0,
  });

  @override
  ConsumerState<SavedDraftsScreen> createState() => _SavedDraftsScreenState();
}

class _SavedDraftsScreenState extends ConsumerState<SavedDraftsScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  String _selectedCategory = 'all';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(
      length: 2,
      vsync: this,
      initialIndex: widget.initialTabIndex,
    );
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  /// Icons by the template's icon key; a key this build does not know gets the plain document icon.
  static const Map<String, IconData> _icons = {
    'police': Icons.local_police_outlined,
    'receipt': Icons.receipt_long_outlined,
    'work': Icons.work_outline_rounded,
    'shopping': Icons.shopping_bag_outlined,
    'shield': Icons.health_and_safety_outlined,
    'heart': Icons.favorite_border_rounded,
    'location': Icons.edit_location_alt_outlined,
    'warning': Icons.warning_amber_rounded,
    'home': Icons.home_work_outlined,
    'gavel': Icons.gavel_rounded,
    'school': Icons.school_outlined,
    'child': Icons.child_care_outlined,
    'badge': Icons.badge_outlined,
    'factcheck': Icons.fact_check_outlined,
    'document': Icons.description_outlined,
  };

  IconData _getDocumentIcon(DocumentType type) => _icons[type.iconKey] ?? Icons.description_outlined;

  void _startDrafting(BuildContext context, DocumentType type) {
    HapticFeedback.lightImpact();
    final freshDraft = DraftDocument.createDefault(type: type);
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => DraftEditorScreen(
          type: type,
          initialDraft: freshDraft,
        ),
      ),
    );
  }

  /// Library tabs, from each template's groups (a law pack's new templates appear in theirs).

  static List<DocumentType> _typesIn(String category) => [
        for (final t in DocumentType.values)
          if (category == 'all' || t.groups.contains(category)) t,
      ];

  @override
  Widget build(BuildContext context) {
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final t = l10nFor(isBn);
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final drafts = ref.watch(savedDraftsProvider);
    final savedCount = drafts.value?.length ?? 0;

    return Scaffold(
      appBar: AppBarShell(
        title: t.navDrafts,
        showBack: true,
        bottom: TabBar(
          controller: _tabController,
          indicatorSize: TabBarIndicatorSize.tab,
          indicatorColor: ext.primary,
          indicatorWeight: 2.5,
          dividerColor: ext.outlineVariant,
          labelColor: ext.onSurface,
          unselectedLabelColor: ext.onSurfaceVariant,
          labelStyle: text.labelLarge?.copyWith(fontSize: 15),
          unselectedLabelStyle: text.labelLarge
              ?.copyWith(fontSize: 15, fontWeight: FontWeight.w500),
          tabs: [
            Tab(text: t.draftsTemplates),
            Tab(
              text: savedCount == 0
                  ? t.draftsSaved
                  : '${t.draftsSaved} (${uiCount(savedCount, isBn)})',
            ),
          ],
        ),
      ),
      body: SafeArea(
        child: TabBarView(
          controller: _tabController,
          children: [
            _buildTemplatesTab(context, isBn),
            _buildSavedTab(context, drafts, isBn),
          ],
        ),
      ),
    );
  }

  Widget _buildTemplatesTab(BuildContext context, bool isBn) {
    final t = l10nFor(isBn);
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final labels = {
      'all': t.draftsAll,
      'police': t.draftsPolice,
      'labour_consumer': t.draftsWorkConsumer,
      'identity': t.draftsIdentity,
      'land': t.draftsLand,
      'court': t.draftsCourt,
      'notice': t.draftsNotice,
    };

    return ListView(
      padding: const EdgeInsets.only(top: 16, bottom: 24),
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: kScreenMargin),
          child: Text(
            t.draftsIntro,
            style: text.bodyMedium
                ?.copyWith(fontSize: 15, color: ext.onSurfaceVariant),
          ),
        ),
        const SizedBox(height: 10),
        FilterBar(
          options: labels,
          selected: _selectedCategory,
          onSelected: (key) => setState(() => _selectedCategory = key),
        ),
        const SizedBox(height: 8),
        for (final type in _typesIn(_selectedCategory))
          Padding(
            padding: const EdgeInsets.fromLTRB(
                kScreenMargin, 0, kScreenMargin, 12),
            child: _DraftCard(
              icon: _getDocumentIcon(type),
              title: isBn ? type.titleBn : type.titleEn,
              body: isBn ? type.shortDescBn : type.shortDescEn,
              office: t.draftsGoesTo(
                  isBn ? type.recipientDefaultBn : type.recipientDefaultEn),
              onTap: () => _startDrafting(context, type),
            ),
          ),
      ],
    );
  }

  Widget _buildSavedTab(BuildContext context,
      AsyncValue<List<DraftDocument>> draftsAsync, bool isBn) {
    final t = l10nFor(isBn);
    final ext = context.appTheme;

    return draftsAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (_, __) => EmptyState(
        icon: Icons.error_outline,
        title: t.draftsLoadFailed,
        action: OutlinedButton(
          onPressed: () => ref.invalidate(savedDraftsProvider),
          child: Text(t.retry),
        ),
      ),
      data: (drafts) {
        if (drafts.isEmpty) {
          return EmptyState(
            icon: Icons.description_outlined,
            title: t.draftsEmptyTitle,
            body: t.draftsEmptyBody,
            action: FilledButton(
              onPressed: () => _tabController.animateTo(0),
              child: Text(t.draftsBrowse),
            ),
          );
        }
        return ListView.separated(
          padding: const EdgeInsets.fromLTRB(
              kScreenMargin, 16, kScreenMargin, 24),
          itemCount: drafts.length,
          separatorBuilder: (_, __) => const SizedBox(height: 12),
          itemBuilder: (context, index) {
            final draft = drafts[index];
            final reviewed = draft.status == DraftStatus.reviewed;
            return _DraftCard(
              icon: _getDocumentIcon(draft.type),
              // The draft is written in Bangla; the card speaks the app's language unless the reader renamed it.
              title: !isBn && draft.title == draft.type.titleBn
                  ? draft.type.titleEn
                  : draft.title,
              // Without a subject of its own the model returns the address lines; say what the draft is instead.
              body: !isBn || draft.subject == draft.paragraphs.firstOrNull
                  ? (isBn ? draft.type.shortDescBn : draft.type.shortDescEn)
                  : draft.subject,
              bodyMaxLines: 2,
              office: draft.officeName.isEmpty
                  ? null
                  : t.draftsGoesTo(draft.officeName),
              status: StatusTag(
                label: reviewed ? t.draftsReviewed : t.draftsInProgress,
                icon: reviewed ? Icons.check_circle_outline : Icons.edit_note,
                color: reviewed ? ext.verified : null,
              ),
              trailing: IconButton(
                icon: const Icon(Icons.delete_outline, size: 21),
                color: ext.onSurfaceVariant,
                tooltip: t.settingsDelete,
                onPressed: () => _deleteDraft(context, draft, isBn),
              ),
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) =>
                      DraftEditorScreen(initialDraft: draft, type: draft.type),
                ),
              ),
            );
          },
        );
      },
    );
  }

  Future<void> _deleteDraft(
      BuildContext context, DraftDocument draft, bool isBn) async {
    final confirmed = await ConfirmSheet.show(
      context,
      title: isBn ? 'খসড়া মুছে ফেলবেন?' : 'Delete this draft?',
      description: isBn
          ? 'এই খসড়া আবেদনটি স্থায়ীভাবে মুছে ফেলা হবে।'
          : 'This draft document will be permanently deleted.',
      confirmLabel: l10nFor(isBn).settingsDelete,
      isDestructive: true,
    );
    if (!confirmed) return;
    await ref.read(draftRepositoryProvider).deleteDraft(draft.id);
    ref.invalidate(savedDraftsProvider);
  }
}

/// One template or saved draft. The whole card opens it.
class _DraftCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String body;
  final int? bodyMaxLines;
  final String? office;
  final Widget? status;
  final Widget? trailing;
  final VoidCallback onTap;

  const _DraftCard({
    required this.icon,
    required this.title,
    required this.body,
    this.bodyMaxLines,
    this.office,
    this.status,
    this.trailing,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    return Card(
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: EdgeInsets.fromLTRB(16, 16, trailing == null ? 12 : 4, 16),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(icon, size: 24, color: ext.primary),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title,
                        style: text.titleMedium?.copyWith(fontSize: 16)),
                    const SizedBox(height: 4),
                    Text(
                      body,
                      maxLines: bodyMaxLines,
                      overflow:
                          bodyMaxLines == null ? null : TextOverflow.ellipsis,
                      style: text.bodyMedium?.copyWith(
                          height: 1.5, color: ext.onSurfaceVariant),
                    ),
                    if (office != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        office!,
                        style: text.bodySmall?.copyWith(
                            fontSize: 13, height: 1.45, color: ext.onSurface),
                      ),
                    ],
                    if (status != null) ...[
                      const SizedBox(height: 10),
                      status!,
                    ],
                  ],
                ),
              ),
              trailing ??
                  Padding(
                    padding: const EdgeInsets.only(left: 6),
                    child: Icon(Icons.chevron_right_rounded,
                        size: 22, color: ext.onSurfaceVariant),
                  ),
            ],
          ),
        ),
      ),
    );
  }
}
