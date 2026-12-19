import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/data/legal_provisions_catalog.dart';
import '../../core/theme/theme_extension.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/app_bar_shell.dart';
import '../../core/widgets/grouped_list.dart';
import '../../core/widgets/source_sheet.dart';
import '../../domain/models/source_record.dart';

class SourcesLibraryScreen extends ConsumerStatefulWidget {
  const SourcesLibraryScreen({super.key});

  @override
  ConsumerState<SourcesLibraryScreen> createState() =>
      _SourcesLibraryScreenState();
}

class _SourcesLibraryScreenState extends ConsumerState<SourcesLibraryScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedCategory = 'all';

  // Canonical statutory corpus entries
  static const List<SourceRecord> _corpusSources = [
    SourceRecord(
      id: 'labour-121',
      title: 'Time of payment of wages',
      provisionPath: 'The Bangladesh Labour Act, 2006, Section 121',
      originalText:
          'The wages of every worker shall be paid before the expiry of the seventh day after the last day of the wage period in respect of which the wages are payable.',
      plainExplanation:
          'প্রত্যেক শ্রমিকের মজুরি যে মজুরি মেয়াদের মজুরি প্রদেয় সেই মেয়াদ সমাপ্তির পরবর্তী সাত দিনের মধ্যে পরিশোধ করতে হবে।',
      officialUrl: 'http://bdlaws.minlaw.gov.bd/act-952/section-35677.html',
      recordVersion: '1.0',
      packVersion: 'bd-pilot-2026-10-27.1',
      categories: ['labour'],
    ),
    SourceRecord(
      id: 'labour-33',
      title: 'Grievance procedure',
      provisionPath: 'The Bangladesh Labour Act, 2006, Section 33',
      originalText:
          'Any worker who has a grievance in respect of any matter shall submit his grievance to his employer in writing by registered post or by hand within thirty days of the occurrence of the cause of such grievance.',
      plainExplanation:
          'কোনো শ্রমিকের কোনো অভিযোগ থাকিলে তিনি উক্ত অভিযোগের কারণ ঘটার ৩০ দিনের মধ্যে রেজিস্ট্রেশন ডাকযোগে বা স্বহস্তে লিখিতভাবে তাহার মালিকের নিকট পেশ করিবেন।',
      officialUrl: 'http://bdlaws.minlaw.gov.bd/act-952/section-35589.html',
      recordVersion: '1.0',
      packVersion: 'bd-pilot-2026-10-27.1',
      categories: ['labour'],
    ),
    SourceRecord(
      id: 'consumer-45',
      title: 'Punishment for selling adulterated goods or medicines',
      provisionPath: 'The Consumer Rights Protection Act, 2009, Section 45',
      originalText:
          'If any person sells or offers to sell any adulterated goods or medicines, he shall be punished with imprisonment for a term which may extend to one year, or with fine not exceeding taka fifty thousand, or with both.',
      plainExplanation:
          'যদি কোনো ব্যক্তি ভেজাল পণ্য বা ঔষধ বিক্রয় করেন বা করিবার প্রস্তাব করেন, তাহা হইলে তিনি অনধিক এক বৎসর কারাদণ্ড, বা অনধিক পঞ্চাশ হাজার টাকা অর্থদণ্ড, বা উভয় দণ্ডে দণ্ডিত হইবেন।',
      officialUrl: 'http://bdlaws.minlaw.gov.bd/act-1014/section-38012.html',
      recordVersion: '1.0',
      packVersion: 'bd-pilot-2026-10-27.1',
      categories: ['consumer'],
    ),
    SourceRecord(
      id: 'penal-379',
      title: 'Punishment for theft',
      provisionPath: 'The Penal Code, 1860, Section 379',
      originalText:
          'Whoever commits theft shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
      plainExplanation:
          'যে ব্যক্তি চুরি করে, সে তিন বৎসর পর্যন্ত মেয়াদের সশ্রম বা বিনাশ্রম কারাদণ্ডে, অথবা অর্থদণ্ডে, অথবা উভয় দণ্ডেই দণ্ডিত হইবে।',
      officialUrl: 'http://bdlaws.minlaw.gov.bd/act-11/section-3079.html',
      recordVersion: '1.0',
      packVersion: 'bd-pilot-2026-10-27.1',
      categories: ['penal'],
    ),
    SourceRecord(
      id: 'cyber-24',
      title: 'Offence regarding identity fraud or deception',
      provisionPath: 'Cyber Security Act, 2023, Section 24',
      originalText:
          'If any person intentionally or knowingly, by using computer, computer system or digital device, cheats by personation or identity theft...',
      plainExplanation:
          'যদি কোনো ব্যক্তি ইচ্ছাকৃতভাবে বা জ্ঞাতসারে কম্পিউটার বা ডিজিটাল ডিভাইস ব্যবহার করিয়া পরিচয় প্রতারণা বা ছলনা করেন...',
      officialUrl: 'http://bdlaws.minlaw.gov.bd/act-1456/section-48901.html',
      recordVersion: '1.0',
      packVersion: 'bd-pilot-2026-10-27.1',
      categories: ['cyber'],
    ),
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isBn = ref.watch(settingsProvider).appLanguage == 'bn';
    final t = l10nFor(isBn);
    final searching = _searchQuery.trim().isNotEmpty;

    final categories = {
      'all': t.lawsAll,
      'work': t.lawsWork,
      'threats': t.lawsCriminal,
      'consumer': t.lawsConsumer,
      'digital': t.lawsCyber,
      'land': t.lawsLand,
      'family': t.lawsFamily,
      'rights': t.lawsRights,
    };

    final allCatalog = LegalProvisionsCatalog.getAllProvisions();
    final basePool = allCatalog.length > _corpusSources.length
        ? allCatalog
        : _corpusSources;

    List<SourceRecord> filtered;
    if (searching) {
      final catArg = _selectedCategory == 'all' ? null : _selectedCategory;
      final ranked = LegalProvisionsCatalog.searchProvisions(
        _searchQuery,
        limit: 40,
        category: catArg,
      );
      if (ranked.isNotEmpty) {
        filtered = ranked;
      } else {
        final q = _searchQuery.toLowerCase();
        filtered = basePool
            .where((s) =>
                (_selectedCategory == 'all' ||
                    s.categories.contains(_selectedCategory)) &&
                (s.provisionPath.toLowerCase().contains(q) ||
                    s.title.toLowerCase().contains(q) ||
                    (s.actNameBn?.toLowerCase().contains(q) ?? false) ||
                    (s.actNameEn?.toLowerCase().contains(q) ?? false) ||
                    (s.plainExplanation?.toLowerCase().contains(q) ?? false)))
            .take(40)
            .toList();
      }
    } else {
      filtered = basePool
          .where((s) =>
              _selectedCategory == 'all' ||
              s.categories.contains(_selectedCategory) ||
              (_selectedCategory == 'work' && s.categories.contains('labour')) ||
              (_selectedCategory == 'threats' && s.categories.contains('penal')) ||
              (_selectedCategory == 'digital' && s.categories.contains('cyber')))
          .toList();
    }

    return Scaffold(
      appBar: AppBarShell(title: t.navLaws, showBack: true),
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding:
                  const EdgeInsets.fromLTRB(kScreenMargin, 8, kScreenMargin, 8),
              child: AppSearchField(
                controller: _searchController,
                hint: t.lawsSearch,
                clearLabel: t.clearSearch,
                onChanged: (val) => setState(() => _searchQuery = val),
              ),
            ),
            FilterBar(
              options: categories,
              selected: _selectedCategory,
              onSelected: (key) => setState(() => _selectedCategory = key),
            ),
            Expanded(
              child: filtered.isEmpty
                  ? EmptyState(
                      icon: Icons.search_off_rounded,
                      title: t.lawsEmptyTitle,
                      body: t.lawsEmptyBody,
                    )
                  : ListView.separated(
                      // A new search or topic starts from its first result.
                      key: ValueKey('$_selectedCategory|$_searchQuery'),
                      padding: const EdgeInsets.fromLTRB(
                          kScreenMargin, 4, kScreenMargin, 24),
                      // The header row counts what a search or topic found. The full list has no count: it also holds
                      // a few built-in entries, so it would not match the pack's own number in About.
                      itemCount: filtered.length + 1,
                      separatorBuilder: (_, i) =>
                          SizedBox(height: i == 0 ? 8 : 12),
                      itemBuilder: (context, index) {
                        if (index > 0) {
                          return _SectionCard(
                              source: filtered[index - 1], isBangla: isBn);
                        }
                        if (!searching && _selectedCategory == 'all') {
                          return const SizedBox.shrink();
                        }
                        final count = uiCount(filtered.length, isBn);
                        return Text(
                          searching ? t.lawsBestMatches(count) : t.lawsResults(count),
                          style: Theme.of(context)
                              .textTheme
                              .bodySmall
                              ?.copyWith(fontSize: 13.5),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

/// One section of law: which Act and section, what it is about, and the first lines in the reader's
/// own language where the pack has them.
class _SectionCard extends StatelessWidget {
  final SourceRecord source;
  final bool isBangla;
  const _SectionCard({required this.source, required this.isBangla});

  @override
  Widget build(BuildContext context) {
    final ext = context.appTheme;
    final text = Theme.of(context).textTheme;
    final plain = source.getPlainExplanation(isBangla).trim();
    final section = isBangla
        ? uiDigits(source.getSection(true), true)
        : source.getSection(false);
    return Card(
      child: InkWell(
        onTap: () => SourceSheet.show(context,
            sourceRecord: source, isBangla: isBangla),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                source.getTitle(isBangla),
                style: text.titleMedium?.copyWith(fontSize: 16),
              ),
              const SizedBox(height: 4),
              Text(
                section.isEmpty
                    ? source.getActName(isBangla)
                    : '${source.getActName(isBangla)}, $section',
                style: text.labelLarge
                    ?.copyWith(fontWeight: FontWeight.w500, color: ext.primary),
              ),
              const SizedBox(height: 8),
              Text(
                plain.isNotEmpty ? plain : source.originalText,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: text.bodyMedium
                    ?.copyWith(height: 1.5, color: ext.onSurfaceVariant),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
