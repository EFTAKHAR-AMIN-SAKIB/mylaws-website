import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../core/theme/app_colors.dart';
import '../../core/utils/l10n.dart';
import '../../core/widgets/confirm_sheet.dart';
import '../../domain/drafts/draft_template_catalog.dart';
import '../../domain/models/draft_document.dart';
import '../../domain/models/fact.dart';
import 'draft_preview_page.dart';
import 'pdf_export_service.dart';

class DraftEditorScreen extends ConsumerStatefulWidget {
  final DocumentType type;
  final String? existingDraftId;
  final DraftDocument? initialDraft;

  const DraftEditorScreen({
    super.key,
    required this.type,
    this.existingDraftId,
    this.initialDraft,
  });

  @override
  ConsumerState<DraftEditorScreen> createState() => _DraftEditorScreenState();
}

class _DraftEditorScreenState extends ConsumerState<DraftEditorScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final Map<String, TextEditingController> _controllers = {};
  bool _isReviewed = false;
  bool _isDirty = false;
  DraftDocument? _currentDoc;
  bool _isLoading = true;

  /// The form: the fields of this draft's template, in its order (from the law pack's templates).
  List<DraftFieldSpec> get _fields => widget.type.fields;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    // The preview shows what the form holds now, however the reader reaches it (tab, swipe or button).
    _tabController.addListener(() {
      if (_tabController.index == 1 && !_isLoading) _refreshDocument();
    });
    _loadInitialDraft();
  }

  Future<void> _loadInitialDraft() async {
    final draftRepo = ref.read(draftRepositoryProvider);
    final activeFacts = ref.read(conversationProvider).facts;

    try {
      final doc = widget.initialDraft ??
          await draftRepo.prepareDraft(
            type: widget.type,
            facts: activeFacts,
            id: widget.existingDraftId,
          );

      _currentDoc = doc;

      // Populate text controllers
      for (final spec in _fields) {
        // A saved draft may hold the value under an older field id (e.g. chequeDetails for chequeNo).
        String initialText = '';
        for (final id in [spec.key, ...spec.aliases]) {
          final v = doc.facts.firstOrNullWhere((f) => f.fieldId == id)?.value?.toString().trim() ?? '';
          if (v.isNotEmpty && !v.startsWith('[')) {
            initialText = v;
            break;
          }
        }
        if (initialText.isEmpty && spec.key == 'recipient') {
          initialText = doc.recipient.isNotEmpty && !doc.recipient.startsWith('[')
              ? doc.recipient
              : widget.type.recipientDefaultBn;
        }
        if (initialText.isEmpty && spec.defaultValue != null) initialText = spec.defaultValue!.join(',');
        _controllers[spec.key] = TextEditingController(text: initialText);
      }

      // Default application date to today if empty
      if (_controllers['applicationDate']?.text.isEmpty ?? false) {
        final now = DateTime.now();
        _controllers['applicationDate']!.text =
            '${now.year}-${now.month.toString().padLeft(2, '0')}-${now.day.toString().padLeft(2, '0')}';
      }
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  void dispose() {
    _tabController.dispose();
    for (final c in _controllers.values) {
      c.dispose();
    }
    super.dispose();
  }

  List<Fact> _buildFactsFromInputs() {
    return _controllers.entries.map((e) {
      return Fact(
        fieldId: e.key,
        value: e.value.text.trim(),
        status: e.value.text.trim().isNotEmpty
            ? FactStatus.userConfirmed
            : FactStatus.unknown,
        provenance: 'draft_editor',
      );
    }).toList();
  }

  Future<void> _refreshDocument() async {
    final factsList = _buildFactsFromInputs();
    final factsMap = <String, String>{};
    for (final f in factsList) {
      if (f.value != null && f.value.toString().isNotEmpty) {
        factsMap[f.fieldId] = f.value.toString();
      }
    }

    final unresolved = <String>[];
    final recipientInput = _controllers['recipient']?.text.trim();
    final paragraphs = DraftDocument.getTemplateParagraphs(
      widget.type,
      factsMap: factsMap,
      recipientOverride: recipientInput,
      unresolvedCollector: unresolved,
    );

    setState(() {
      _currentDoc = (_currentDoc ??
              DraftDocument.createDefault(
                type: widget.type,
                id: widget.existingDraftId,
              ))
          .copyWith(
        facts: factsList,
        recipient: DraftDocument.recipientOf(widget.type, {...factsMap, if (recipientInput != null && recipientInput.isNotEmpty) 'recipient': recipientInput}),
        paragraphs: paragraphs,
        unresolvedPlaceholders: unresolved,
        reviewStatus: _isReviewed ? 'reviewed' : 'incomplete',
        body: paragraphs.join('\n\n'),
        subject: DraftDocument.subjectOf(widget.type, paragraphs),
        applicantName: _controllers['name']?.text.trim(),
        applicantPhone: _controllers['contact']?.text.trim(),
        applicantAddress: _controllers['address']?.text.trim(),
        officeName: recipientInput,
      );
    });
  }

  Future<void> _saveDraftLocally() async {
    await _refreshDocument();
    if (_currentDoc != null) {
      await ref.read(draftRepositoryProvider).saveDraft(_currentDoc!);
      ref.invalidate(savedDraftsProvider);
      setState(() {
        _isDirty = false;
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text(
                  'খসড়াটি ডিভাইসে সংরক্ষিত হয়েছে / Draft saved locally')),
        );
      }
    }
  }

  DraftDocument _buildUpdatedDocument() {
    final factsList = _buildFactsFromInputs();
    final factsMap = <String, String>{};
    for (final f in factsList) {
      if (f.value != null && f.value.toString().isNotEmpty) {
        factsMap[f.fieldId] = f.value.toString();
      }
    }

    final unresolved = <String>[];
    final recipientInput = _controllers['recipient']?.text.trim();
    final paragraphs = DraftDocument.getTemplateParagraphs(
      widget.type,
      factsMap: factsMap,
      recipientOverride: recipientInput,
      unresolvedCollector: unresolved,
    );

    final current = _currentDoc ??
        DraftDocument.createDefault(
          type: widget.type,
          id: widget.existingDraftId,
          recipientOverride: recipientInput,
        );

    return current.copyWith(
      facts: factsList,
      recipient: DraftDocument.recipientOf(widget.type, {...factsMap, if (recipientInput != null && recipientInput.isNotEmpty) 'recipient': recipientInput}),
      paragraphs: paragraphs,
      unresolvedPlaceholders: unresolved,
      reviewStatus: _isReviewed ? 'reviewed' : 'incomplete',
      body: paragraphs.join('\n\n'),
      subject: DraftDocument.subjectOf(widget.type, paragraphs),
      applicantName: _controllers['name']?.text.trim(),
      applicantPhone: _controllers['contact']?.text.trim(),
      applicantAddress: _controllers['address']?.text.trim(),
      officeName: recipientInput,
    );
  }

  Future<bool> _onWillPop() async {
    if (!_isDirty) return true;
    final l10n = l10nFor(ref.read(settingsProvider).appLanguage == 'bn');
    final discard = await ConfirmSheet.show(
      context,
      title: l10n.draftDiscardTitle,
      message: l10n.draftDiscardBody,
      confirmLabel: l10n.draftDiscardConfirm,
      cancelLabel: l10n.draftDiscardCancel,
      isDestructive: true,
    );
    return discard;
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBangla = ref.watch(settingsProvider).appLanguage == 'bn';

    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(title: Text(widget.type.titleBn)),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    return PopScope(
      canPop: !_isDirty,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        final shouldPop = await _onWillPop();
        if (shouldPop && context.mounted) {
          Navigator.of(context).pop();
        }
      },
      child: Scaffold(
        appBar: AppBar(
          title: Text(isBangla ? widget.type.titleBn : widget.type.titleEn),
          bottom: TabBar(
            controller: _tabController,
            labelColor: isDark ? AppColors.darkPrimary : AppColors.lightPrimary,
            indicatorColor:
                isDark ? AppColors.darkPrimary : AppColors.lightPrimary,
            tabs: [
              Tab(
                  icon: const Icon(Icons.edit_note),
                  text: isBangla ? 'তথ্য সম্পাদনা' : 'Edit Facts'),
              Tab(
                  icon: const Icon(Icons.preview_outlined),
                  text: isBangla ? 'নথি দেখুন (A4)' : 'Preview (A4)'),
            ],
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.save_outlined),
              tooltip: isBangla ? 'সংরক্ষণ' : 'Save',
              onPressed: _saveDraftLocally,
            ),
          ],
        ),
        body: Column(
          children: [
            // Persistent Notice per Section 6 S10
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              color: isDark
                  ? AppColors.darkPrimaryContainer
                  : AppColors.lightPrimaryContainer,
              child: Row(
                children: [
                  Icon(Icons.info_outline,
                      size: 16,
                      color: isDark
                          ? AppColors.darkPrimary
                          : AppColors.lightPrimary),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      isBangla
                          ? 'এটি শুধু প্রস্তুতির খসড়া। এটি কোনো সরকারি দপ্তরে দাখিল করা হয়নি।'
                          : 'Preparation draft only. This has NOT been submitted to any authority.',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: isDark
                            ? AppColors.darkPrimary
                            : AppColors.lightPrimary,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildFactsEditor(isDark, isBangla),
                  _buildPreviewTab(isDark, isBangla),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// A choice field's selected option ids (stored as "a,b").
  List<String> _choiceIds(TextEditingController c) =>
      c.text.split(',').map((s) => s.trim()).where((s) => s.isNotEmpty).toList();

  Widget _buildFactsEditor(bool isDark, bool isBangla) {
    final currentValues = <String, String>{
      for (final e in _controllers.entries)
        if (e.value.text.trim().isNotEmpty) e.key: e.value.text.trim(),
    };
    final activeFields = widget.type.activeFields(currentValues);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          isBangla
              ? 'খসড়া সম্পন্ন করতে নিচের তথ্যগুলো যাচাই ও পূরণ করুন:'
              : 'Review and complete the following facts for the draft:',
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: isDark ? AppColors.darkText : AppColors.lightText,
          ),
        ),
        const SizedBox(height: 16),
        ...activeFields.map((spec) {
          final key = spec.key;
          final isRequired = spec.required;
          final label = spec.label(isBangla);
          final ctrl = _controllers[key]!;

          void edited() {
            setState(() {
              _isDirty = true;
              _isReviewed = false; // Reset review checkbox on edit per Prompt 01 S10
            });
          }

          return Padding(
            padding: const EdgeInsets.only(bottom: 14.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        label,
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: isDark ? AppColors.darkText : AppColors.lightText,
                        ),
                      ),
                    ),
                    if (isRequired)
                      const Text(' *',
                          style: TextStyle(
                              color: AppColors.lightError,
                              fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 6),
                if (spec.isChoice)
                  Wrap(
                    spacing: 8,
                    runSpacing: 4,
                    children: [
                      for (final o in spec.options)
                        FilterChip(
                          label: Text(isBangla ? o.bn : o.en),
                          selected: _choiceIds(ctrl).contains(o.id),
                          showCheckmark: spec.kind == DraftFieldKind.multichoice,
                          onSelected: (on) {
                            final ids = _choiceIds(ctrl);
                            if (spec.kind == DraftFieldKind.multichoice) {
                              on ? ids.add(o.id) : ids.remove(o.id);
                            } else {
                              if (!on && spec.defaultValue != null) {
                                // Keep the selected choice when a single-choice field has a default.
                                return;
                              }
                              ids
                                ..clear()
                                ..addAll(on ? [o.id] : const []);
                            }
                            ctrl.text = ids.isEmpty && spec.defaultValue != null
                                ? spec.defaultValue!.join(',')
                                : ids.join(',');
                            edited();
                          },
                        ),
                    ],
                  )
                else
                  TextField(
                    controller: ctrl,
                    minLines: 1,
                    maxLines: key == 'chronology' || spec.multiline ? 4 : 1,
                    onChanged: (_) => edited(),
                    decoration: InputDecoration(
                      hintText: isBangla ? '$label লিখুন...' : 'Enter $label...',
                      isDense: true,
                    ),
                  ),
              ],
            ),
          );
        }),
        const SizedBox(height: 20),
        ElevatedButton.icon(
          icon: const Icon(Icons.arrow_forward),
          label: Text(isBangla ? 'খসড়া প্রিভিউ দেখুন' : 'View A4 Preview'),
          onPressed: () {
            _refreshDocument();
            _tabController.animateTo(1);
          },
        ),
        const SizedBox(height: 24),
      ],
    );
  }

  Widget _buildPreviewTab(bool isDark, bool isBangla) {
    if (_currentDoc == null) {
      return const Center(child: CircularProgressIndicator());
    }

    final doc = _currentDoc!;
    final canExport = doc.unresolvedPlaceholders.isEmpty && _isReviewed;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // A4 Paginated Document Container
          DraftPreviewPage(
            document: doc,
            isBangla: isBangla,
          ),
          const SizedBox(height: 16),

          // Review Checkbox
          CheckboxListTile(
            value: _isReviewed,
            activeColor:
                isDark ? AppColors.darkPrimary : AppColors.lightPrimary,
            contentPadding: EdgeInsets.zero,
            title: Text(
              isBangla
                  ? 'আমি খসড়ার সকল তথ্য, তারিখ ও প্রাপকের নাম পড়ে যাচাই করেছি।'
                  : 'I have reviewed all facts, dates, and recipient details.',
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: isDark ? AppColors.darkText : AppColors.lightText,
              ),
            ),
            onChanged: (val) {
              setState(() {
                _isReviewed = val ?? false;
              });
            },
          ),
          const SizedBox(height: 16),

          // Export Action Buttons (Disabled until reviewed & complete per Prompt 01 S10)
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  icon: const Icon(Icons.copy, size: 16),
                  label: Text(isBangla ? 'কপি' : 'Copy'),
                  onPressed: () {
                    final plain = doc.paragraphs.join('\n\n');
                    Clipboard.setData(ClipboardData(text: plain));
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                          content: Text(
                              isBangla ? 'টেক্সট কপি হয়েছে' : 'Text copied')),
                    );
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: OutlinedButton.icon(
                  icon: const Icon(Icons.print, size: 16),
                  label: Text(isBangla ? 'প্রিন্ট' : 'Print'),
                  onPressed: canExport
                      ? () {
                          final currentDraft = _buildUpdatedDocument();
                          PdfExportService.printPdf(currentDraft);
                        }
                      : null,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: ElevatedButton.icon(
                  icon: const Icon(Icons.picture_as_pdf, size: 16),
                  label: Text(isBangla ? 'পিডিএফ' : 'PDF'),
                  onPressed: canExport
                      ? () {
                          final currentDraft = _buildUpdatedDocument();
                          PdfExportService.sharePdf(currentDraft);
                        }
                      : null,
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
        ],
      ),
    );
  }
}

extension on List<Fact> {
  Fact? firstOrNullWhere(bool Function(Fact) test) {
    for (final e in this) {
      if (test(e)) return e;
    }
    return null;
  }
}
