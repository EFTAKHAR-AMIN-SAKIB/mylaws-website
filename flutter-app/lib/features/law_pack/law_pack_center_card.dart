import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/services/law_pack/law_pack_background.dart';
import '../../core/services/law_pack/law_pack_updater.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/widgets/grouped_list.dart';
import '../../data/local/bundled_pack_repository.dart';
import 'law_pack_controller.dart';
import 'law_pack_sheet.dart';
import 'law_pack_strings.dart';

/// Downloads & Offline Center: the law pack in use (version, date, last check), "Check for updates",
/// update and one-step rollback, and the optional notification switch.
class LawPackCenterCard extends ConsumerStatefulWidget {
  final BundledCorpusInfo? info;
  final String subtitle;
  final bool ready;
  const LawPackCenterCard({super.key, required this.info, required this.subtitle, required this.ready});

  @override
  ConsumerState<LawPackCenterCard> createState() => _LawPackCenterCardState();
}

class _LawPackCenterCardState extends ConsumerState<LawPackCenterCard> {
  bool? _notifyOn;

  @override
  void initState() {
    super.initState();
    if (LawPackNotifications.supported) {
      LawPackNotifications.enabled().then((on) {
        if (mounted) setState(() => _notifyOn = on);
      });
    }
  }

  Future<void> _check(LawPackStrings s) async {
    final status = await ref.read(lawPackControllerProvider.notifier).check(manual: true);
    if (!mounted) return;
    final st = ref.read(lawPackControllerProvider);
    final msg = switch (status) {
      LawPackCheckStatus.available => null,
      LawPackCheckStatus.upToDate || LawPackCheckStatus.notDue => s.upToDate,
      LawPackCheckStatus.incompatible => s.needsAppUpdate,
      LawPackCheckStatus.disabled => s.upToDate,
      LawPackCheckStatus.failed => s.error(st.error),
    };
    if (status == LawPackCheckStatus.available) {
      await showLawPackSheet(context);
    } else if (msg != null) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
    }
  }

  Future<void> _rollback(LawPackStrings s) async {
    final yes = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(s.rollbackConfirmTitle),
        content: Text(s.rollbackConfirmBody),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(s.cancel)),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: Text(s.confirm)),
        ],
      ),
    );
    if (yes != true || !mounted) return;
    final ok = await ref.read(lawPackControllerProvider.notifier).rollback();
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(ok ? s.rollbackDone : s.error(null))));
  }

  /// "2026.12.06-tier14-official-text-pass5" -> "2026.12.06": the rest is a build label for us.
  static String _shortVersion(String v) => RegExp(r'^\d{4}\.\d{2}\.\d{2}(?=-)').stringMatch(v) ?? v;

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final theme = Theme.of(context);
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final s = LawPackStrings(isBn);
    final st = ref.watch(lawPackControllerProvider);
    final info = widget.info;
    final downloaded = info?.isDownloaded ?? (st.activeVersion != null);
    final version = info?.packVersion ?? st.activeVersion ?? info?.corpusVersion;
    final date = info?.packPublishedAt ?? st.activePublishedAt ?? info?.publishedAt;
    final m = st.available;
    final checking = st.phase == LawPackPhase.checking;

    Widget row(String label, String value) => Padding(
          padding: const EdgeInsets.only(top: 8),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Expanded(
              flex: 2,
              child: Text(label, style: theme.textTheme.bodyMedium?.copyWith(color: ext.onSurfaceVariant)),
            ),
            const SizedBox(width: 12),
            Expanded(
              flex: 3,
              child: Text(value, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500)),
            ),
          ]),
        );

    return Card(
      key: const Key('law_pack_center_card'),
      shape: m == null
          ? null
          : RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(18),
              side: BorderSide(color: ext.primary),
            ),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(children: [
              Expanded(
                child: Text(s.packTitle,
                    style: theme.textTheme.titleMedium?.copyWith(fontSize: 16)),
              ),
              StatusTag(
                label: downloaded ? s.badgeUpdated : s.badgeBundled,
                color: downloaded ? ext.verified : null,
              ),
            ]),
            const SizedBox(height: 8),
            Text(widget.subtitle,
                style: theme.textTheme.bodyMedium?.copyWith(color: ext.onSurfaceVariant, height: 1.5)),
            const SizedBox(height: 6),
            if (version != null) row(s.labelVersion, s.digits(_shortVersion(version))),
            if (date != null) row(s.labelDate, s.date(date)),
            row(s.labelLastChecked, s.lastChecked(st.lastChecked, DateTime.now())),
            if (st.revokedNotice) ...[
              const SizedBox(height: 10),
              Text(s.revokedNotice, style: theme.textTheme.bodySmall?.copyWith(color: ext.onSurface)),
            ],
            if (m != null) ...[
              const SizedBox(height: 14),
              Container(
                key: const Key('law_pack_center_available'),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: ext.parchmentTint,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Icon(Icons.auto_awesome_rounded, size: 16, color: ext.primary),
                    const SizedBox(width: 6),
                    Text(s.updateAvailable,
                        style: theme.textTheme.labelLarge?.copyWith(color: ext.primary, fontWeight: FontWeight.w700)),
                  ]),
                  if (m.notes(isBangla: isBn).isNotEmpty) ...[
                    const SizedBox(height: 4),
                    Text(m.notes(isBangla: isBn), style: theme.textTheme.bodySmall?.copyWith(color: ext.onSurface)),
                  ],
                  const SizedBox(height: 10),
                  FilledButton.icon(
                    key: const Key('law_pack_center_update'),
                    onPressed: st.busy ? null : () => showLawPackSheet(context),
                    icon: const Icon(Icons.download_for_offline_rounded, size: 18),
                    label: Text(s.updateButton(m.sizeBytes)),
                    style: FilledButton.styleFrom(minimumSize: const Size(48, 44)),
                  ),
                ]),
              ),
            ],
            const SizedBox(height: 14),
            OutlinedButton.icon(
              key: const Key('law_pack_center_check'),
              icon: checking
                  ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2))
                  : const Icon(Icons.sync),
              label: Text(s.checkForUpdates),
              onPressed: checking || st.busy ? null : () => _check(s),
              style: OutlinedButton.styleFrom(
                minimumSize: const Size.fromHeight(48),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
            if (st.canRollback) ...[
              const SizedBox(height: 4),
              TextButton.icon(
                key: const Key('law_pack_center_rollback'),
                icon: const Icon(Icons.history_rounded, size: 18),
                label: Text(s.rollback),
                onPressed: st.busy ? null : () => _rollback(s),
                style: TextButton.styleFrom(minimumSize: const Size(48, 44), foregroundColor: ext.onSurfaceVariant),
              ),
            ],
            if (_notifyOn != null) ...[
              const Divider(height: 22),
              Row(children: [
                Icon(_notifyOn! ? Icons.notifications_active_outlined : Icons.notifications_off_outlined,
                    size: 18, color: ext.onSurfaceVariant),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(_notifyOn! ? s.notifyOn : s.notifyOff,
                      style: theme.textTheme.bodySmall?.copyWith(color: ext.onSurfaceVariant)),
                ),
                if (!_notifyOn!)
                  TextButton(
                    onPressed: () async {
                      final on = await LawPackNotifications.requestPermission();
                      if (mounted) setState(() => _notifyOn = on);
                    },
                    child: Text(s.notifyTurnOn),
                  ),
              ]),
            ],
          ],
        ),
      ),
    );
  }
}
