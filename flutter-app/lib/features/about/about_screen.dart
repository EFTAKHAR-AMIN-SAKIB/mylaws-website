import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/config/app_config.dart';
import '../../core/config/law_pack_config.dart';
import '../../core/data/helplines.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/dialer.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/app_bar_shell.dart';
import '../../core/widgets/grouped_list.dart';
import '../downloads/downloads_screen.dart' show bundledCorpusInfoProvider;

/// What MyLaws is and is not, whom to call, and the website's own pages. The version and the section counts
/// come from the build and the law pack in use, never from text typed here.
class AboutScreen extends ConsumerWidget {
  const AboutScreen({super.key});

  static bool _fontLicenseAdded = false;

  static const _fontCopyrights = {
    'Anek Bangla':
        'Copyright 2021 The Anek Project Authors (https://github.com/EkType/Anek)',
    'Hind Siliguri': 'Copyright (c) 2015 Indian Type Foundry',
    'Newsreader':
        'Copyright 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader)',
    'Noto Sans Bengali':
        'Copyright 2022 The Noto Project Authors (https://github.com/notofonts/bengali)',
  };

  /// The bundled file carries the Noto copyright line and the OFL text that all four fonts share.
  static Stream<LicenseEntry> _fontLicenses() async* {
    final file =
        await rootBundle.loadString('assets/licenses/FONT_LICENSE.txt');
    final ofl = file.substring(file.indexOf('This Font Software'));
    for (final f in _fontCopyrights.entries) {
      yield LicenseEntryWithLineBreaks([f.key], '${f.value}\n\n$ofl');
    }
  }

  static Stream<LicenseEntry> _voiceLicenses() async* {
    final apache = await rootBundle.loadString('assets/licenses/TINYASR_LICENSE.txt');
    yield LicenseEntryWithLineBreaks(const ['TinyASR'],
        'https://github.com/dkaraush/tinyasr\nSpeech models trained on YODAS (ESPnet, CC BY 3.0). '
        'Voice detection: Silero VAD (MIT), Copyright (c) 2020-present Silero Team.\n\n$apache');
  }

  void _openLicenses(BuildContext context) {
    if (!_fontLicenseAdded) {
      _fontLicenseAdded = true;
      LicenseRegistry.addLicense(_fontLicenses);
      LicenseRegistry.addLicense(_voiceLicenses);
    }
    showLicensePage(
      context: context,
      applicationName: 'MyLaws',
      applicationVersion: LawPackConfig.appVersion,
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final t = l10nFor(isBn);
    final info = ref.watch(bundledCorpusInfoProvider).value;
    final small = text.bodySmall
        ?.copyWith(fontSize: 13, height: 1.5, color: ext.onSurfaceVariant);

    Widget page(IconData icon, String title, String path, {String? subtitle}) =>
        GroupedRow(
          key: Key('about_page_$path'),
          icon: icon,
          title: title,
          subtitle: subtitle,
          opensScreen: true,
          onTap: () => openWebPage(
              context, AppConfig.websitePage(path, isBangla: isBn),
              isBangla: isBn),
        );

    return Scaffold(
      appBar: AppBarShell(title: t.navAbout, showBack: true),
      body: SafeArea(
        child: ListView(
          padding:
              const EdgeInsets.fromLTRB(kScreenMargin, 12, kScreenMargin, 24),
          children: [
            Align(
              alignment: Alignment.centerLeft,
              child: Image.asset(
                isDark
                    ? 'assets/images/mylaws_brand_logo_dark.png'
                    : 'assets/images/mylaws_brand_logo_transparent.png',
                height: 60,
                fit: BoxFit.contain,
                semanticLabel: 'MyLaws',
              ),
            ),
            const SizedBox(height: 16),
            Text(t.aboutIntro, style: text.bodyLarge),
            const SizedBox(height: 10),
            Text(
              t.aboutDisclaimer,
              key: const Key('about_disclaimer'),
              style: text.bodyMedium
                  ?.copyWith(fontSize: 15, color: ext.onSurfaceVariant),
            ),
            const SizedBox(height: 28),
            GroupedSection.withIcons(
              title: t.aboutHelplines,
              children: [
                for (final h in Helplines.all)
                  _HelplineRow(helpline: h, isBangla: isBn),
              ],
            ),
            GroupedSection.withIcons(
              title: t.aboutMore,
              children: [
                page(Icons.language, t.aboutWebsite, '/',
                    subtitle: Uri.parse(AppConfig.websiteUrl).host),
                page(Icons.support_outlined, t.aboutLegalHelp, '/lawyers'),
                page(Icons.lock_outline, t.aboutPrivacyPolicy, '/privacy'),
                page(Icons.article_outlined, t.aboutTerms, '/terms'),
              ],
            ),
            if (info != null) ...[
              Text(
                t.aboutLawCounts(uiCount(info.provisionCount, isBn),
                    uiCount(info.actsCount, isBn)),
                key: const Key('about_law_counts'),
                textAlign: TextAlign.center,
                style: small,
              ),
              const SizedBox(height: 4),
            ],
            Text(
              '${t.aboutVersion(uiDigits(LawPackConfig.appVersion, isBn))}   © ${uiDigits(DateTime.now().year, isBn)} MyLaws',
              key: const Key('about_version'),
              textAlign: TextAlign.center,
              style: small,
            ),
            Center(
              child: TextButton(
                onPressed: () => _openLicenses(context),
                child: Text(t.aboutLicenses),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _HelplineRow extends StatelessWidget {
  final Helpline helpline;
  final bool isBangla;
  const _HelplineRow({required this.helpline, required this.isBangla});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final color = helpline.isEmergency ? ext.critical : ext.primary;
    void call() => openDialer(context, helpline.number, isBangla: isBangla);
    return Semantics(
      button: true,
      label:
          l10nFor(isBangla).callLabel(helpline.name(isBangla), helpline.number),
      child: GroupedRow(
        key: Key('helpline_${helpline.number}'),
        icon: helpline.icon,
        title: helpline.name(isBangla),
        onTap: call,
        trailing: ExcludeSemantics(
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.call_outlined, size: 18, color: color),
              const SizedBox(width: 6),
              Text(
                helpline.number,
                style: Theme.of(context)
                    .textTheme
                    .titleMedium
                    ?.copyWith(fontSize: 17, color: color),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
