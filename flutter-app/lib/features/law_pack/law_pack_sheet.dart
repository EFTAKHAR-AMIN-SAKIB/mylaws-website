import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/services/law_pack/law_pack_background.dart';
import '../../core/services/law_pack/law_pack_manifest.dart';
import '../../core/theme/theme_extension.dart';
import 'law_pack_banner.dart';
import 'law_pack_controller.dart';
import 'law_pack_strings.dart';

/// Opens the update sheet (from the banner, the Downloads Center or a notification tap).
Future<void> showLawPackSheet(BuildContext context) async {
  final container = ProviderScope.containerOf(context, listen: false);
  await showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    showDragHandle: true,
    backgroundColor: context.appTheme.surface,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
    builder: (_) => const LawPackSheet(),
  );
  container.read(lawPackControllerProvider.notifier).settle();
}

class LawPackSheet extends ConsumerStatefulWidget {
  const LawPackSheet({super.key});

  @override
  ConsumerState<LawPackSheet> createState() => _LawPackSheetState();
}

class _LawPackSheetState extends ConsumerState<LawPackSheet> {
  bool _askNotify = false;

  @override
  void initState() {
    super.initState();
    if (LawPackNotifications.supported) {
      LawPackNotifications.wasPrompted().then((asked) async {
        if (asked) return;
        final on = await LawPackNotifications.enabled();
        if (mounted && !on) setState(() => _askNotify = true);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = ref.watch(lawPackControllerProvider);
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final c = ref.read(lawPackControllerProvider.notifier);
    return LawPackSheetView(
      state: s,
      strings: LawPackStrings(isBn),
      showNotifyAsk: _askNotify,
      onUpdate: c.install,
      onRetry: c.install,
      onCancel: c.cancel,
      onLater: () {
        c.snooze();
        Navigator.of(context).maybePop();
      },
      onClose: () => Navigator.of(context).maybePop(),
      onNotify: () async {
        await LawPackNotifications.requestPermission();
        if (mounted) setState(() => _askNotify = false);
      },
    );
  }
}

/// The sheet's content for one state (pure: widget tests build it directly).
class LawPackSheetView extends StatelessWidget {
  final LawPackUiState state;
  final LawPackStrings strings;
  final bool showNotifyAsk;
  final VoidCallback onUpdate;
  final VoidCallback onRetry;
  final VoidCallback onCancel;
  final VoidCallback onLater;
  final VoidCallback onClose;
  final VoidCallback onNotify;

  const LawPackSheetView({
    super.key,
    required this.state,
    required this.strings,
    required this.onUpdate,
    required this.onRetry,
    required this.onCancel,
    required this.onLater,
    required this.onClose,
    required this.onNotify,
    this.showNotifyAsk = false,
  });

  @override
  Widget build(BuildContext context) {
    final Widget body = switch (state.phase) {
      LawPackPhase.downloading || LawPackPhase.verifying || LawPackPhase.installing => _Progress(this),
      LawPackPhase.success => _Success(this),
      LawPackPhase.failed => _Failed(this),
      _ => state.available != null ? _Offer(this, state.available!) : _Success(this),
    };
    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(22, 0, 22, 20 + MediaQuery.of(context).viewInsets.bottom),
      child: AnimatedSwitcher(
        duration: const Duration(milliseconds: 320),
        transitionBuilder: (child, a) => FadeTransition(
          opacity: a,
          child: ScaleTransition(scale: Tween(begin: 0.98, end: 1.0).animate(a), child: child),
        ),
        child: KeyedSubtree(key: ValueKey(_bucket(state.phase)), child: body),
      ),
    );
  }

  static String _bucket(LawPackPhase p) => switch (p) {
        LawPackPhase.downloading || LawPackPhase.verifying || LawPackPhase.installing => 'progress',
        LawPackPhase.success => 'success',
        LawPackPhase.failed => 'failed',
        _ => 'offer',
      };
}

class _Header extends StatelessWidget {
  final String title;
  final String? subtitle;
  final Widget glyph;
  const _Header({required this.title, this.subtitle, this.glyph = const LawPackGlyph(size: 56)});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = Theme.of(context).textTheme;
    return Column(
      children: [
        glyph,
        const SizedBox(height: 14),
        Semantics(
          header: true,
          child: Text(title,
              textAlign: TextAlign.center,
              style: t.titleLarge?.copyWith(fontWeight: FontWeight.w700, color: ext.onSurface)),
        ),
        if (subtitle != null) ...[
          const SizedBox(height: 4),
          Text(subtitle!, textAlign: TextAlign.center, style: t.bodySmall?.copyWith(color: ext.onSurfaceVariant)),
        ],
      ],
    );
  }
}

class _Chip extends StatelessWidget {
  final IconData icon;
  final String label;
  const _Chip(this.icon, this.label);

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: ext.surfaceContainerLow,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: ext.outlineVariant),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 14, color: ext.primary),
        const SizedBox(width: 5),
        Text(label,
            style: Theme.of(context)
                .textTheme
                .labelMedium
                ?.copyWith(color: ext.onSurface, fontWeight: FontWeight.w600)),
      ]),
    );
  }
}

class _Offer extends StatelessWidget {
  final LawPackSheetView v;
  final LawPackManifest m;
  const _Offer(this.v, this.m);

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = Theme.of(context).textTheme;
    final s = v.strings;
    final notes = m.notes(isBangla: s.bn);
    return Column(
      key: const Key('law_pack_sheet_offer'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Header(title: s.sheetTitle, subtitle: '${s.version(m.packVersion)} · ${s.date(m.publishedAt)}'),
        const SizedBox(height: 18),
        if (notes.isNotEmpty)
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Color.alphaBlend(ext.primary.withValues(alpha: 0.07), ext.surface),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: ext.primary.withValues(alpha: 0.22)),
            ),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Icon(Icons.auto_awesome_rounded, size: 16, color: ext.primary),
                const SizedBox(width: 6),
                Text(s.whatsNew, style: t.labelLarge?.copyWith(color: ext.primary, fontWeight: FontWeight.w700)),
              ]),
              const SizedBox(height: 6),
              Text(notes, style: t.bodyMedium?.copyWith(color: ext.onSurface, height: 1.5)),
            ]),
          ),
        const SizedBox(height: 14),
        Wrap(
          alignment: WrapAlignment.center,
          spacing: 8,
          runSpacing: 8,
          children: [
            _Chip(Icons.download_rounded, s.downloadSize(m.sizeBytes)),
            if (m.provisionCount > 0) _Chip(Icons.gavel_rounded, s.provisions(m.provisionCount)),
          ],
        ),
        const SizedBox(height: 10),
        Text(s.dataNote, textAlign: TextAlign.center, style: t.bodySmall?.copyWith(color: ext.onSurfaceVariant)),
        const SizedBox(height: 18),
        FilledButton.icon(
          key: const Key('law_pack_sheet_update'),
          onPressed: v.onUpdate,
          icon: const Icon(Icons.download_for_offline_rounded),
          label: Text(s.updateNow),
          style: FilledButton.styleFrom(
            minimumSize: const Size.fromHeight(50),
            backgroundColor: ext.primary,
            foregroundColor: Theme.of(context).brightness == Brightness.dark ? const Color(0xFF141210) : Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          ),
        ),
        const SizedBox(height: 6),
        TextButton(
          onPressed: v.onLater,
          style: TextButton.styleFrom(minimumSize: const Size.fromHeight(44), foregroundColor: ext.onSurfaceVariant),
          child: Text(s.later),
        ),
      ],
    );
  }
}

class _Progress extends StatelessWidget {
  final LawPackSheetView v;
  const _Progress(this.v);

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = Theme.of(context).textTheme;
    final s = v.strings;
    final st = v.state;
    final step = switch (st.phase) {
      LawPackPhase.downloading => 0,
      LawPackPhase.verifying => 1,
      _ => 2,
    };
    final caption = [s.downloadingNow, s.checkingNow, s.installingNow][step];
    final determinate = step == 0 && st.totalBytes > 0;
    final pct = (st.progress * 100).round();
    return Column(
      key: const Key('law_pack_sheet_progress'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Header(title: s.sheetTitle, subtitle: st.available != null ? s.version(st.available!.packVersion) : null,
            glyph: const SizedBox.shrink()),
        const SizedBox(height: 8),
        Center(
          child: Semantics(
            label: caption,
            value: determinate ? s.digits('$pct%') : null,
            child: SizedBox(
              width: 132,
              height: 132,
              child: Stack(alignment: Alignment.center, children: [
                SizedBox.expand(
                  child: TweenAnimationBuilder<double>(
                    tween: Tween(begin: 0, end: determinate ? st.progress : 1),
                    duration: const Duration(milliseconds: 260),
                    builder: (_, value, __) => CircularProgressIndicator(
                      value: determinate ? value : null,
                      strokeWidth: 7,
                      strokeCap: StrokeCap.round,
                      backgroundColor: ext.outlineVariant.withValues(alpha: 0.6),
                      valueColor: AlwaysStoppedAnimation(ext.primary),
                    ),
                  ),
                ),
                if (determinate)
                  Text(s.digits('$pct%'),
                      style: t.headlineSmall?.copyWith(fontWeight: FontWeight.w700, color: ext.onSurface))
                else
                  Icon(step == 1 ? Icons.verified_user_rounded : Icons.inventory_2_rounded, size: 40, color: ext.primary),
              ]),
            ),
          ),
        ),
        const SizedBox(height: 16),
        Text(caption, textAlign: TextAlign.center, style: t.titleSmall?.copyWith(color: ext.onSurface)),
        if (step == 0 && st.totalBytes > 0) ...[
          const SizedBox(height: 4),
          Text(s.progressBytes(st.receivedBytes, st.totalBytes),
              textAlign: TextAlign.center, style: t.bodySmall?.copyWith(color: ext.onSurfaceVariant)),
        ],
        const SizedBox(height: 18),
        _Stages(step: step, strings: s),
        const SizedBox(height: 18),
        Text(s.keepUsing, textAlign: TextAlign.center, style: t.bodySmall?.copyWith(color: ext.onSurfaceVariant)),
        const SizedBox(height: 8),
        if (step == 0)
          OutlinedButton(
            key: const Key('law_pack_sheet_cancel'),
            onPressed: v.onCancel,
            style: OutlinedButton.styleFrom(
              minimumSize: const Size.fromHeight(46),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            child: Text(s.cancel),
          ),
      ],
    );
  }
}

/// downloading → checking → installing, with the current step highlighted and past steps ticked.
class _Stages extends StatelessWidget {
  final int step;
  final LawPackStrings strings;
  const _Stages({required this.step, required this.strings});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final labels = [strings.stageDownloading, strings.stageChecking, strings.stageInstalling];
    final icons = [Icons.download_rounded, Icons.fact_check_rounded, Icons.inventory_2_rounded];
    final children = <Widget>[];
    for (var i = 0; i < 3; i++) {
      final done = i < step, now = i == step;
      final color = done ? ext.verified : (now ? ext.primary : ext.onSurfaceVariant.withValues(alpha: 0.55));
      children.add(Expanded(
        child: Column(children: [
          AnimatedContainer(
            duration: const Duration(milliseconds: 300),
            width: 34,
            height: 34,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: (done || now) ? color.withValues(alpha: 0.14) : Colors.transparent,
              border: Border.all(color: color, width: now ? 2 : 1.2),
            ),
            child: Icon(done ? Icons.check_rounded : icons[i], size: 18, color: color),
          ),
          const SizedBox(height: 6),
          Text(labels[i],
              style: Theme.of(context).textTheme.labelSmall?.copyWith(
                    color: color,
                    fontWeight: now ? FontWeight.w700 : FontWeight.w500,
                  )),
        ]),
      ));
      if (i < 2) {
        children.add(Padding(
          padding: const EdgeInsets.only(bottom: 20),
          child: SizedBox(
            width: 28,
            child: Divider(thickness: 1.4, color: i < step ? ext.verified : ext.outlineVariant),
          ),
        ));
      }
    }
    return Row(crossAxisAlignment: CrossAxisAlignment.center, children: children);
  }
}

class _Success extends StatelessWidget {
  final LawPackSheetView v;
  const _Success(this.v);

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = Theme.of(context).textTheme;
    final s = v.strings;
    final n = v.state.installedProvisionCount;
    return Column(
      key: const Key('law_pack_sheet_success'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const SizedBox(height: 4),
        Center(
          child: TweenAnimationBuilder<double>(
            tween: Tween(begin: 0.6, end: 1),
            duration: const Duration(milliseconds: 520),
            curve: Curves.elasticOut,
            builder: (_, k, child) => Transform.scale(scale: k, child: child),
            child: Container(
              width: 76,
              height: 76,
              decoration: BoxDecoration(shape: BoxShape.circle, color: ext.verified.withValues(alpha: 0.14)),
              child: Icon(Icons.check_circle_rounded, size: 50, color: ext.verified),
            ),
          ),
        ),
        const SizedBox(height: 14),
        Semantics(
          liveRegion: true,
          child: Text(
            n != null && n > 0 ? s.success(n) : s.successTitle,
            textAlign: TextAlign.center,
            style: t.titleMedium?.copyWith(fontWeight: FontWeight.w700, color: ext.onSurface, height: 1.4),
          ),
        ),
        const SizedBox(height: 6),
        Text(s.successSub, textAlign: TextAlign.center, style: t.bodySmall?.copyWith(color: ext.onSurfaceVariant)),
        if (v.showNotifyAsk) ...[
          const SizedBox(height: 16),
          Container(
            key: const Key('law_pack_notify_ask'),
            padding: const EdgeInsets.fromLTRB(14, 12, 8, 12),
            decoration: BoxDecoration(
              color: ext.surfaceContainerLow,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: ext.outlineVariant),
            ),
            child: Row(children: [
              Icon(Icons.notifications_active_outlined, color: ext.primary),
              const SizedBox(width: 10),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(s.notifyAsk, style: t.bodyMedium?.copyWith(fontWeight: FontWeight.w600, color: ext.onSurface)),
                  Text(s.notifyAskSub, style: t.bodySmall?.copyWith(color: ext.onSurfaceVariant)),
                ]),
              ),
              TextButton(onPressed: v.onNotify, child: Text(s.notifyTurnOn)),
            ]),
          ),
        ],
        const SizedBox(height: 18),
        FilledButton(
          key: const Key('law_pack_sheet_done'),
          onPressed: v.onClose,
          style: FilledButton.styleFrom(
            minimumSize: const Size.fromHeight(50),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          ),
          child: Text(s.done),
        ),
      ],
    );
  }
}

class _Failed extends StatelessWidget {
  final LawPackSheetView v;
  const _Failed(this.v);

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final t = Theme.of(context).textTheme;
    final s = v.strings;
    final offline = v.state.error == LawPackError.offline;
    // Retrying helps with the network, the server, a damaged download or space; not with a pack that was
    // refused for its content or signature (it is never offered again).
    const retryable = {
      LawPackError.offline,
      LawPackError.server,
      LawPackError.checksum,
      LawPackError.storage,
      LawPackError.cancelled,
    };
    final canRetry = v.state.available != null && retryable.contains(v.state.error);
    return Column(
      key: const Key('law_pack_sheet_failed'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Center(
          child: Container(
            width: 68,
            height: 68,
            decoration: BoxDecoration(shape: BoxShape.circle, color: ext.surfaceContainerLow),
            child: Icon(offline ? Icons.wifi_off_rounded : Icons.info_outline_rounded, size: 34, color: ext.onSurfaceVariant),
          ),
        ),
        const SizedBox(height: 14),
        Semantics(
          liveRegion: true,
          child: Text(s.failTitle,
              textAlign: TextAlign.center,
              style: t.titleMedium?.copyWith(fontWeight: FontWeight.w700, color: ext.onSurface)),
        ),
        const SizedBox(height: 6),
        Text(s.error(v.state.error),
            textAlign: TextAlign.center, style: t.bodyMedium?.copyWith(color: ext.onSurfaceVariant, height: 1.45)),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: ext.verified.withValues(alpha: 0.08),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: ext.verified.withValues(alpha: 0.3)),
          ),
          child: Row(children: [
            Icon(Icons.verified_rounded, size: 18, color: ext.verified),
            const SizedBox(width: 8),
            Expanded(child: Text(s.stillWorks, style: t.bodySmall?.copyWith(color: ext.onSurface, height: 1.4))),
          ]),
        ),
        const SizedBox(height: 18),
        if (canRetry)
          FilledButton.icon(
            key: const Key('law_pack_sheet_retry'),
            onPressed: v.onRetry,
            icon: const Icon(Icons.refresh_rounded),
            label: Text(s.retry),
            style: FilledButton.styleFrom(
              minimumSize: const Size.fromHeight(50),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
          ),
        const SizedBox(height: 6),
        TextButton(
          onPressed: canRetry ? v.onLater : v.onClose,
          style: TextButton.styleFrom(minimumSize: const Size.fromHeight(44), foregroundColor: ext.onSurfaceVariant),
          child: Text(canRetry ? s.later : s.done),
        ),
      ],
    );
  }
}
