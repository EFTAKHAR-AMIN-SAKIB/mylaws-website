import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/widgets/app_bar_shell.dart';
import '../../data/local/bundled_pack_repository.dart';
import '../../domain/models/pack_state.dart';
import 'local_model_provider.dart';

/// Counts and version of the law pack that ships inside the app (null when the pack repository
/// is not the bundled one, e.g. in a test override).
final bundledCorpusInfoProvider = FutureProvider<BundledCorpusInfo?>((ref) async {
  final repo = ref.watch(packRepositoryProvider);
  if (repo is BundledPackRepository) return repo.info();
  return null;
});

String _localDigits(String s, bool isBn) {
  if (!isBn) return s;
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return s.replaceAllMapped(RegExp(r'[0-9]'), (m) => bn[int.parse(m[0]!)]);
}

String _formatMb(int bytes, bool isBn) =>
    _localDigits('${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB', isBn);

class DownloadsScreen extends ConsumerStatefulWidget {
  const DownloadsScreen({super.key});

  @override
  ConsumerState<DownloadsScreen> createState() => _DownloadsScreenState();
}

class _DownloadsScreenState extends ConsumerState<DownloadsScreen> {
  bool _isCheckingUpdate = false;

  Future<void> _checkForUpdates(bool isBn) async {
    setState(() => _isCheckingUpdate = true);
    try {
      await ref.read(packRepositoryProvider).checkForUpdates();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(isBn
                ? 'আইন প্যাকেজটি অ্যাপের সাথে আসে। নতুন সংস্করণ অ্যাপ হালনাগাদের মাধ্যমে আসবে।'
                : 'The law pack ships with the app. New versions arrive with app updates.'),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isCheckingUpdate = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final ext = context.appTheme;
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final pack = ref.watch(packStateProvider).value;
    final info = ref.watch(bundledCorpusInfoProvider).value;
    final isLegalPackReady = pack?.status == InstallStatus.ready;

    final String packSubtitle;
    if (info != null) {
      packSubtitle = isBn
          ? '${_localDigits('${info.actsCount}', true)}টি আইনের ${_localDigits('${info.provisionCount}', true)}টি যাচাইকৃত ধারা, bdlaws.minlaw.gov.bd থেকে নেওয়া। ইন্টারনেট ছাড়াই কাজ করে।'
          : '${info.provisionCount} verified provisions from ${info.actsCount} Acts, taken from bdlaws.minlaw.gov.bd. Works without internet.';
    } else {
      packSubtitle = isBn
          ? 'যাচাইকৃত আইনের ধারা, bdlaws.minlaw.gov.bd থেকে নেওয়া।'
          : 'Verified law provisions from bdlaws.minlaw.gov.bd.';
    }

    return Scaffold(
      appBar: AppBarShell(
        title: isBn ? 'ডাউনলোড ও অফলাইন সেন্টার' : 'Downloads & Offline Center',
        showBack: false,
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: ext.surfaceContainerLow,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(
                  color: isLegalPackReady ? ext.verified.withValues(alpha: 0.4) : ext.outlineVariant,
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    isLegalPackReady ? Icons.offline_pin : Icons.error_outline,
                    color: isLegalPackReady ? ext.verified : ext.secondary,
                    size: 32,
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          isBn ? 'অফলাইন প্রস্তুতি' : 'Offline readiness',
                          style: theme.textTheme.titleSmall?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: ext.onSurface,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          pack == null
                              ? (isBn ? 'আইন প্যাকেজ পড়া হচ্ছে…' : 'Reading the law pack…')
                              : isLegalPackReady
                                  ? (isBn
                                      ? 'আইনি ডেটাবেজ ফোনেই আছে। ইন্টারনেট না থাকলেও ধারা দেখা ও প্রাথমিক উত্তর পাওয়া যাবে।'
                                      : 'The legal database is on your phone. Sections and basic answers work without internet.')
                                  : (isBn
                                      ? 'অ্যাপের আইন প্যাকেজ পড়া যায়নি। অ্যাপটি আবার ইনস্টল করুন।'
                                      : "The app's law pack could not be read. Please reinstall the app."),
                          style: theme.textTheme.bodySmall?.copyWith(color: ext.onSurfaceVariant),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),
            _buildCard(
              context: context,
              ext: ext,
              theme: theme,
              title: isBn ? 'বাংলাদেশ আইনি প্যাকেজ' : 'Bangladesh Legal Pack',
              subtitle: packSubtitle,
              sizeLabel: pack == null || pack.sizeBytes == 0 ? '—' : _formatMb(pack.sizeBytes, isBn),
              versionLabel: (isBn ? 'সংস্করণ ' : 'Version ') + (pack?.legalVersion ?? '—'),
              badgeText: isBn ? 'অ্যাপের সাথে যুক্ত' : 'Included with app',
              isInstalled: isLegalPackReady,
              isDownloading: false,
              downloadProgress: 0,
              onInstall: null,
            ),
            const SizedBox(height: 16),
            _ComingSoonModelCard(isBn: isBn),
            const SizedBox(height: 20),
            OutlinedButton.icon(
              icon: _isCheckingUpdate
                  ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2))
                  : const Icon(Icons.sync),
              label: Text(isBn ? 'হালনাগাদ যাচাই করুন' : 'Check for updates'),
              onPressed: _isCheckingUpdate ? null : () => _checkForUpdates(isBn),
              style: OutlinedButton.styleFrom(
                minimumSize: const Size.fromHeight(48),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCard({
    required BuildContext context,
    required AppThemeExtension ext,
    required ThemeData theme,
    required String title,
    required String subtitle,
    required String sizeLabel,
    required String versionLabel,
    required bool isInstalled,
    required bool isDownloading,
    required double downloadProgress,
    String? badgeText,
    VoidCallback? onInstall,
    VoidCallback? onRemove,
  }) {
    final settings = ref.watch(settingsProvider);
    final isBn = settings.appLanguage == 'bn';

    return Card(
      elevation: 0,
      color: ext.surfaceContainerLow,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: ext.outlineVariant),
      ),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    title,
                    style: theme.textTheme.titleSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: ext.onSurface,
                    ),
                  ),
                ),
                if (badgeText != null)
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: ext.surfaceContainer,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      badgeText,
                      style: theme.textTheme.labelSmall?.copyWith(
                        color: ext.secondary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              subtitle,
              style: theme.textTheme.bodySmall?.copyWith(
                color: ext.onSurfaceVariant,
                height: 1.4,
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 16,
              runSpacing: 6,
              children: [
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.storage_outlined, size: 14, color: ext.onSurfaceVariant),
                    const SizedBox(width: 4),
                    Text(
                      sizeLabel,
                      style: theme.textTheme.labelSmall?.copyWith(
                        color: ext.onSurfaceVariant,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.tag, size: 14, color: ext.onSurfaceVariant),
                    const SizedBox(width: 4),
                    Flexible(
                      child: Text(
                        versionLabel,
                        style: theme.textTheme.labelSmall?.copyWith(color: ext.onSurfaceVariant),
                      ),
                    ),
                  ],
                ),
              ],
            ),
            if (isDownloading) ...[
              const SizedBox(height: 12),
              LinearProgressIndicator(
                value: downloadProgress > 0 ? downloadProgress : null,
                backgroundColor: ext.surfaceContainer,
                valueColor: AlwaysStoppedAnimation(ext.primary),
              ),
            ],
            const SizedBox(height: 16),
            Row(
              children: [
                if (!isInstalled && !isDownloading)
                  FilledButton.icon(
                    icon: const Icon(Icons.download, size: 18),
                    label: Text(isBn ? 'ডাউনলোড করুন' : 'Download'),
                    onPressed: onInstall,
                  ),
                if (isInstalled)
                  OutlinedButton.icon(
                    icon: Icon(Icons.check, size: 18, color: ext.verified),
                    label: Text(
                      isBn ? 'ইনস্টল সম্পন্ন' : 'Installed',
                      style: TextStyle(color: ext.verified),
                    ),
                    onPressed: null,
                  ),
                if (isInstalled && onRemove != null) ...[
                  const SizedBox(width: 10),
                  TextButton.icon(
                    icon: Icon(Icons.delete_outline,
                        size: 18, color: ext.critical),
                    label: Text(
                      isBn ? 'অপসারণ' : 'Remove',
                      style: TextStyle(color: ext.critical),
                    ),
                    onPressed: onRemove,
                  ),
                ],
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// The on-device model is not wired into answering yet, so it is not offered for download.
/// If an earlier app version already saved a model file, the citizen can still free that space.
class _ComingSoonModelCard extends ConsumerWidget {
  final bool isBn;
  const _ComingSoonModelCard({required this.isBn});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final ext = context.appTheme;
    final model = ref.watch(localAiModelProvider);
    final leftover = model.diskSizeBytes > 0 || model.status == InstallStatus.ready;
    return Card(
      key: const Key('local_model_coming_soon'),
      elevation: 0,
      color: ext.surfaceContainerLow,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: ext.outlineVariant),
      ),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    isBn ? 'ফোনে চলা এআই সহকারী' : 'On-phone AI assistant',
                    style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.bold, color: ext.onSurface),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(color: ext.surfaceContainer, borderRadius: BorderRadius.circular(6)),
                  child: Text(
                    isBn ? 'শীঘ্রই আসছে' : 'Coming soon',
                    style: theme.textTheme.labelSmall?.copyWith(color: ext.secondary, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              isBn
                  ? 'ইন্টারনেট ছাড়া স্বাভাবিক ভাষায় কথোপকথনের সুবিধা এখনো তৈরি হচ্ছে। এখন অফলাইনে উত্তর আসে ফোনে থাকা যাচাইকৃত আইনি প্যাকেজ থেকে।'
                  : 'Free-form offline conversation is still being built. Offline answers now come from the verified law pack on your phone.',
              style: theme.textTheme.bodySmall?.copyWith(color: ext.onSurfaceVariant, height: 1.4),
            ),
            if (leftover) ...[
              const SizedBox(height: 12),
              TextButton.icon(
                key: const Key('local_model_free_space'),
                style: TextButton.styleFrom(minimumSize: const Size(48, 48)),
                icon: Icon(Icons.delete_outline, size: 18, color: ext.critical),
                label: Text(
                  isBn
                      ? 'আগে নামানো মডেল মুছে জায়গা খালি করুন (${_formatMb(model.diskSizeBytes, true)})'
                      : 'Free space used by an earlier model download (${_formatMb(model.diskSizeBytes, false)})',
                  style: TextStyle(color: ext.critical),
                ),
                onPressed: () => ref.read(localAiModelProvider.notifier).removeModel(),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
