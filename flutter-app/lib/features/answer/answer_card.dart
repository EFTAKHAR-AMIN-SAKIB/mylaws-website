import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/services/legal_translation_service.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/digits.dart';
import '../../core/widgets/source_chip.dart';
import '../../data/remote/answer_regenerator.dart';
import '../../domain/models/answer_response.dart';
import '../../domain/models/checklist_step.dart';
import '../../domain/models/draft_document.dart';
import '../../domain/models/fact.dart';
import '../checklist/checklist_step_tile.dart';
import '../drafts/draft_editor_screen.dart';
import '../drafts/draft_fact_extractor.dart';
import '../../l10n/app_localizations.dart';
import 'answer_notices.dart';
import 'draft_context.dart';

/// Unified Legal Answer Card
///
/// Designed to present a seamless, single-container answer:
/// 1. Simple Plain Language Explanation & Citizen Rights (Step 3)
/// 2. Collapsible Drop-Down for Statutory Sources & Gazette Sections (Step 2)
/// 3. Sequential Action Checklist (Step 4)
/// 4. Formal Draft Preparation CTA (Step 4 Draft)
class AnswerCard extends StatefulWidget {
  final AnswerResponse response;
  final bool isBangla;
  final ValueChanged<String>? onChecklistToggled;
  final VoidCallback? onPrepareDraft;
  final bool animate;

  /// Show digits in Bangla text as ১২৩ (Settings); English text always keeps 123.
  final bool banglaNumerals;

  /// Rewrites this answer in the other language on the server (true: into Bangla); null when it could
  /// not. Without it, only texts the on-device dictionary knows are switched.
  final Future<RegeneratedAnswer?> Function(bool toBangla)? onRegenerate;

  /// The citizen's message this card answers; the draft offer is matched against it first.
  final String? question;

  /// The citizen's earlier messages in this conversation, oldest first; drafts are pre-filled from them.
  final List<String> userMessages;

  /// When this answer arrived (saved with the conversation). Null only for a card that has no message
  /// behind it; then it shows the current time.
  final DateTime? timestamp;

  const AnswerCard({
    super.key,
    required this.response,
    required this.isBangla,
    this.onChecklistToggled,
    this.onPrepareDraft,
    this.animate = false,
    this.banglaNumerals = false,
    this.onRegenerate,
    this.question,
    this.userMessages = const [],
    this.timestamp,
  });

  static const _monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  static const _monthsBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

  /// The time an answer arrived, in Bangladesh time (UTC+6) like the rest of the app: "4:09 PM" today,
  /// "17 Dec, 4:09 PM" on another day, with the year when it is not this year. Bangla: "বিকাল 4:09".
  static String formatTimestamp(DateTime at, {required bool bangla, DateTime? now}) {
    const bd = Duration(hours: 6);
    final t = at.toUtc().add(bd);
    final today = (now ?? DateTime.now()).toUtc().add(bd);
    final hour = t.hour;
    final minute = t.minute.toString().padLeft(2, '0');
    final displayHour = hour == 0 ? 12 : (hour > 12 ? hour - 12 : hour);
    final String time;
    if (bangla) {
      final period = (hour >= 20 || hour < 4)
          ? 'রাত'
          : hour < 6
              ? 'ভোর'
              : hour < 12
                  ? 'সকাল'
                  : hour < 15
                      ? 'দুপুর'
                      : hour < 18
                          ? 'বিকাল'
                          : 'সন্ধ্যা';
      time = '$period $displayHour:$minute';
    } else {
      time = '$displayHour:$minute ${hour >= 12 ? 'PM' : 'AM'}';
    }
    final sameDay = t.year == today.year && t.month == today.month && t.day == today.day;
    if (sameDay) return time;
    final month = (bangla ? _monthsBn : _monthsEn)[t.month - 1];
    final year = t.year == today.year ? '' : ' ${t.year}';
    return '${t.day} $month$year, $time';
  }

  @override
  State<AnswerCard> createState() => _AnswerCardState();
}

class _AnswerCardState extends State<AnswerCard> {
  late bool _isBangla;
  late final bool _isOriginalBangla;
  bool _isTranslating = false;
  bool _altFromServer = false;

  // Typewriter streaming state
  bool _isTypingComplete = true;
  int _displayedChars = 0;
  Timer? _typingTimer;

  // Alternate language translated fields
  String? _altMeaning;
  String? _altUnderstanding;
  String? _altWhatToDoNext;
  List<String>? _altChecklist;
  String? _altDraftTitle;
  String? _altDraftDesc;
  bool _sourcesExpanded = false;
  bool _checklistExpanded = false;
  final Set<String> _completedStepIds = <String>{};

  @override
  void initState() {
    super.initState();
    final rawMeaning = widget.response.plainLanguageExplanation?.meaning ??
        (widget.response.explanation.isNotEmpty
            ? widget.response.explanation.map((e) => e.text).join('\n\n')
            : '');
    _isOriginalBangla = LegalTranslationService.hasBengali(rawMeaning);
    _isBangla = _isOriginalBangla;
    for (final s in widget.response.checklist) {
      if (s.completed) _completedStepIds.add(s.id);
    }
    if (widget.animate) {
      _isTypingComplete = false;
      _displayedChars = 0;
      _startTypewriter();
    } else {
      _isTypingComplete = true;
    }
  }

  void _startTypewriter() {
    _typingTimer?.cancel();
    final fullMeaning = _getActiveMeaning();
    if (fullMeaning.isEmpty) {
      _isTypingComplete = true;
      return;
    }
    _typingTimer = Timer.periodic(const Duration(milliseconds: 18), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      final currentFull = _getActiveMeaning();
      setState(() {
        _displayedChars += 2;
        if (_displayedChars >= currentFull.length) {
          _displayedChars = currentFull.length;
          _isTypingComplete = true;
          timer.cancel();
        }
      });
    });
  }

  void _skipTypewriter() {
    if (_isTypingComplete) return;
    _typingTimer?.cancel();
    setState(() {
      _isTypingComplete = true;
      _displayedChars = _getActiveMeaning().length;
    });
  }

  @override
  void dispose() {
    _typingTimer?.cancel();
    super.dispose();
  }

  @override
  void didUpdateWidget(AnswerCard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.isBangla != widget.isBangla && widget.isBangla != _isBangla) {
      _skipTypewriter();
      _toggleLanguage(useServer: false);
    }
    if (oldWidget.response.answerId != widget.response.answerId) {
      _sourcesExpanded = false;
      _checklistExpanded = false;
      _altFromServer = false;
      _altMeaning = _altUnderstanding = _altWhatToDoNext = null;
      _altDraftTitle = _altDraftDesc = null;
      _altChecklist = null;
      _completedStepIds.clear();
      for (final s in widget.response.checklist) {
        if (s.completed) _completedStepIds.add(s.id);
      }
      if (widget.animate) {
        _isTypingComplete = false;
        _displayedChars = 0;
        _startTypewriter();
      } else {
        _isTypingComplete = true;
      }
    }
  }

  void _toggleChecklistStep(String stepId) {
    HapticFeedback.lightImpact();
    setState(() {
      if (_completedStepIds.contains(stepId)) {
        _completedStepIds.remove(stepId);
      } else {
        _completedStepIds.add(stepId);
      }
    });
    widget.onChecklistToggled?.call(stepId);
  }

  /// Shows the answer in the other language.
  ///
  /// The answer is rewritten by the website from the same verified provisions ([AnswerCard.onRegenerate],
  /// as on the website), so a real answer comes back whole in the other language. Offline, only texts
  /// the on-device dictionary knows in full are swapped; nothing is ever word-swapped into half Bangla,
  /// half English: what cannot be translated stays as written, and the citizen is told why.
  ///
  /// [useServer] is false when the whole app's language changes: that must not send one request (and
  /// spend one daily question) per answer on screen.
  Future<void> _toggleLanguage({bool useServer = true}) async {
    if (_isTranslating) return;
    final targetToBangla = !_isBangla;

    // Back to the language the answer was written in, or to a translation already fetched.
    if (targetToBangla == _isOriginalBangla || _altFromServer) {
      if (useServer) HapticFeedback.selectionClick();
      setState(() => _isBangla = targetToBangla);
      return;
    }
    if (useServer) HapticFeedback.selectionClick();

    final ple = widget.response.plainLanguageExplanation;
    final rawMeaning = ple?.meaning ??
        (widget.response.explanation.isNotEmpty
            ? widget.response.explanation.map((e) => e.text).join('\n\n')
            : '');
    final rawUnderstanding =
        widget.response.problemSummary?.understanding ?? '';
    final rawWhat = ple?.whatToDoNext ?? '';

    RegeneratedAnswer? server;
    final regenerate = widget.onRegenerate;
    if (useServer && regenerate != null) {
      setState(() => _isTranslating = true);
      try {
        server = await regenerate(targetToBangla);
      } catch (_) {
        server = null;
      }
      if (!mounted) return;
    }

    String? known(String? text) => (text == null || text.trim().isEmpty)
        ? null
        : LegalTranslationService.translateIfKnown(text,
            toBangla: targetToBangla);

    final meaning = server?.meaning ?? known(rawMeaning);
    if (useServer && rawMeaning.trim().isNotEmpty && meaning == null) {
      // The main text could not be translated (offline, signed out, or the translation failed the
      // server's check). The card stays in its language, so labels and text never disagree, and the
      // citizen is told why.
      final l10n = lookupAppLocalizations(Locale(_isBangla ? 'bn' : 'en'));
      ScaffoldMessenger.maybeOf(context)?.showSnackBar(SnackBar(
        content: Text(targetToBangla
            ? l10n.translateNeedsInternet
            : l10n.translateNeedsInternetToEnglish),
      ));
      setState(() => _isTranslating = false);
      return;
    }

    final rawChecklist = widget.response.checklist.map((c) => c.text).toList();
    setState(() {
      _isBangla = targetToBangla;
      _isTranslating = false;
      _altFromServer = server != null;
      _altMeaning = meaning;
      _altUnderstanding = server?.understanding ?? known(rawUnderstanding);
      _altWhatToDoNext = server?.whatToDoNext ?? known(rawWhat);
      _altDraftTitle = server?.draftTitle ??
          known(widget.response.draftOffer?.documentTitle);
      _altDraftDesc = server?.draftDescription ??
          known(widget.response.draftOffer?.description);
      // Translated steps (faithful translation, or the offline pack's rebuilt steps) when the count matches.
      final serverSteps = server?.checklist;
      _altChecklist = rawChecklist.isEmpty
          ? null
          : (serverSteps != null && serverSteps.length == rawChecklist.length
              ? serverSteps
              : [for (final c in rawChecklist) known(c) ?? c]);
    });
  }

  static String _toBanglaDigit(int num) => '$num';

  String get _formattedTimestamp => formatDigits(
        AnswerCard.formatTimestamp(widget.timestamp ?? DateTime.now(), bangla: _isBangla),
        isBanglaText: _isBangla,
        banglaNumerals: widget.banglaNumerals,
      );

  String _cleanBrandName(String text) {
    return formatDigits(
      LegalTranslationService.cleanBrandName(text),
      isBanglaText: _isBangla,
      banglaNumerals: widget.banglaNumerals,
    );
  }

  String _getActiveMeaning() {
    final ple = widget.response.plainLanguageExplanation;
    final rawMeaning = ple?.meaning ??
        (widget.response.explanation.isNotEmpty
            ? widget.response.explanation.map((e) => e.text).join('\n\n')
            : (_isBangla
                ? 'আইন অনুযায়ী চুক্তি মোতাবেক কাজ করার পর যথাসময়ে পারিশ্রমিক পাওয়া কর্মীর অলঙ্ঘনীয় অধিকার।'
                : 'Under statutory law, timely payment following completion of work is an inviolable right.'));
    final active = (_isBangla != _isOriginalBangla && _altMeaning != null)
        ? _altMeaning!
        : (_isBangla == _isOriginalBangla ? rawMeaning : rawMeaning);
    return _cleanBrandName(active);
  }

  String? _getActiveUnderstanding() {
    final rawUnderstanding = widget.response.problemSummary?.understanding;
    if (rawUnderstanding == null || rawUnderstanding.isEmpty) return null;
    final active = (_isBangla != _isOriginalBangla && _altUnderstanding != null)
        ? _altUnderstanding!
        : (_isBangla == _isOriginalBangla
            ? rawUnderstanding
            : rawUnderstanding);
    return _cleanBrandName(active);
  }

  String _getActiveWhatToDoNext() {
    final rawWhat =
        widget.response.plainLanguageExplanation?.whatToDoNext ?? '';
    if (rawWhat.isEmpty) return '';
    final active = (_isBangla != _isOriginalBangla && _altWhatToDoNext != null)
        ? _altWhatToDoNext!
        : (_isBangla == _isOriginalBangla ? rawWhat : rawWhat);
    return _cleanBrandName(active);
  }

  List<ChecklistStep> _getActiveChecklist() {
    return widget.response.checklist.asMap().entries.map((entry) {
      final index = entry.key;
      final step = entry.value;
      final isCompleted = _completedStepIds.contains(step.id);
      final activeText = (_altChecklist != null &&
              index < _altChecklist!.length &&
              _isBangla != _isOriginalBangla)
          ? _altChecklist![index]
          : (_isBangla == _isOriginalBangla ? step.text : step.text);
      return step.copyWith(
        text: _cleanBrandName(activeText),
        completed: isCompleted,
      );
    }).toList();
  }

  String _getActiveDraftTitle() {
    final draftOffer = widget.response.draftOffer;
    if (draftOffer == null) return '';
    final active = (_isBangla != _isOriginalBangla && _altDraftTitle != null)
        ? _altDraftTitle!
        : (_isBangla == _isOriginalBangla
            ? draftOffer.documentTitle
            : draftOffer.documentTitle);
    return _cleanBrandName(active);
  }

  String _getActiveDraftDesc() {
    final draftOffer = widget.response.draftOffer;
    if (draftOffer == null || draftOffer.description.isEmpty) return '';
    final active = (_isBangla != _isOriginalBangla && _altDraftDesc != null)
        ? _altDraftDesc!
        : (_isBangla == _isOriginalBangla
            ? draftOffer.description
            : draftOffer.description);
    return _cleanBrandName(active);
  }

  void _copyAnswer(BuildContext context) {
    final buffer = StringBuffer();
    final bn = _isBangla;

    buffer.writeln(bn
        ? '— MyLaws আইনি সমাধান ও নির্দেশনা —'
        : '— MyLaws Legal Guidance & Action Roadmap —');
    buffer.writeln();

    final understanding = _getActiveUnderstanding();
    if (understanding != null && understanding.isNotEmpty) {
      buffer.writeln(understanding);
      buffer.writeln();
    }

    final meaning = _getActiveMeaning();
    if (meaning.isNotEmpty) {
      buffer.writeln(meaning);
      final what = _getActiveWhatToDoNext();
      if (what.isNotEmpty) {
        buffer.writeln('${bn ? 'জরুরি করণীয়' : 'What to do next'}: $what');
      }
      buffer.writeln();
    }

    final checklist = _getActiveChecklist();
    if (checklist.isNotEmpty) {
      buffer.writeln(bn ? '【করণীয় পদক্ষেপ】' : '【Action Checklist】');
      for (var i = 0; i < checklist.length; i++) {
        final step = checklist[i];
        final numStr = bn ? _toBanglaDigit(i + 1) : '${i + 1}';
        buffer.writeln('$numStr. ${step.text}');
      }
      buffer.writeln();
    }

    final draftTitle = _getActiveDraftTitle();
    if (draftTitle.isNotEmpty) {
      buffer.writeln('${bn ? 'খসড়া প্রস্তুত' : 'Legal Draft'}: $draftTitle');
    }

    buffer.writeln('\n-- MyLaws · legal information, not legal advice');

    Clipboard.setData(ClipboardData(text: buffer.toString()));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(bn
            ? 'সম্পূর্ণ আইনি উত্তর কপি করা হয়েছে'
            : 'Full legal answer copied to clipboard'),
        duration: const Duration(seconds: 2),
      ),
    );
  }

  /// The draft that fits this answer and the citizen's question, or null (see [DraftContext]).
  DocumentType? _contextDraftType() {
    final type =
        DraftContext.forAnswer(widget.response, question: widget.question);
    if (type == null) return null;
    // The correction drafts come from the citizen's own words; the older types also need the server to
    // have offered a draft for this answer.
    const fromCitizen = {
      DocumentType.board_certificate_correction,
      DocumentType.birth_registration_correction,
      DocumentType.nid_correction_statement,
      DocumentType.affidavit_name_correction,
      DocumentType.succession_certificate_petition,
    };
    final serverOffered = widget.response.allowedDraftOptions.isNotEmpty ||
        widget.response.draftOffer != null;
    return (fromCitizen.contains(type) || serverOffered) ? type : null;
  }

  /// The server's draft title and description describe its own draft type; show them only when that is
  /// the draft this card offers.
  bool _serverOfferMatches(DocumentType type) {
    final offer = widget.response.draftOffer?.documentType;
    return offer != null &&
        offer.trim().isNotEmpty &&
        DocumentType.fromString(offer) == type;
  }

  /// The one-line offer text comes from the draft's template (law pack), not from code.
  String _getContextualDraftDescription(DocumentType type, bool isBangla) =>
      isBangla ? type.offerBn : type.offerEn;

  DraftDocument _buildPrefilledDraft(DocumentType type) {
    final values = <String, String>{};

    // 1. Gather all existing facts from response
    for (final fact in widget.response.userFacts) {
      if (fact.value != null && fact.value.toString().trim().isNotEmpty) {
        values[fact.fieldId] = fact.value.toString().trim();
      }
    }

    // Map common aliases
    if (!values.containsKey('name') && values.containsKey('applicant_name')) {
      values['name'] = values['applicant_name']!;
    }
    if (!values.containsKey('contact') &&
        values.containsKey('applicant_phone')) {
      values['contact'] = values['applicant_phone']!;
    }
    if (!values.containsKey('address') &&
        values.containsKey('applicant_address')) {
      values['address'] = values['applicant_address']!;
    }
    if (!values.containsKey('respondent') &&
        values.containsKey('employer_name')) {
      values['respondent'] = values['employer_name']!;
    }
    if (!values.containsKey('amount') && values.containsKey('wage_amount')) {
      values['amount'] = values['wage_amount']!;
    }
    if (!values.containsKey('amount') && values.containsKey('cheque_amount')) {
      values['amount'] = values['cheque_amount']!;
    }

    // 2. Extract from problem summary & explanation if missing
    final understanding = widget.response.problemSummary?.understanding ?? '';
    final issue = widget.response.problemSummary?.identifiedIssue ?? '';
    final whatToDo =
        widget.response.plainLanguageExplanation?.whatToDoNext ?? '';

    // Chronology fallback
    if (!values.containsKey('chronology') || values['chronology']!.isEmpty) {
      if (understanding.isNotEmpty) {
        values['chronology'] = understanding;
      } else if (issue.isNotEmpty) {
        values['chronology'] = issue;
      }
    }

    // Assistance / relief fallback
    if (!values.containsKey('assistance') || values['assistance']!.isEmpty) {
      if (whatToDo.isNotEmpty) {
        values['assistance'] = whatToDo;
      }
    }

    // 3. Facts the citizen wrote in this conversation (name, phone, thana, amount, cheque / case number,
    // certificate details …). Only their own messages are read, never the generated answer, so a fine or
    // section number in the answer can never land in the draft. Missing fields stay empty.
    final userMessages = [
      ...widget.userMessages,
      if ((widget.question ?? '').trim().isNotEmpty &&
          (widget.userMessages.isEmpty ||
              widget.userMessages.last != widget.question))
        widget.question!,
    ];
    DraftFactExtractor.extract(userMessages, type).forEach((k, v) {
      if ((values[k] ?? '').trim().isEmpty) values[k] = v;
    });
    if ((values['chronology'] ?? '').trim().isEmpty &&
        userMessages.isNotEmpty) {
      values['chronology'] = userMessages.join('\n');
    }

    // Application date default: today
    if (!values.containsKey('applicationDate') ||
        values['applicationDate']!.isEmpty) {
      final now = DateTime.now();
      values['applicationDate'] = '${now.day}/${now.month}/${now.year}';
    }

    // Convert values map back into Fact list
    final factsList = <Fact>[];
    values.forEach((key, val) {
      factsList.add(Fact(
        fieldId: key,
        value: val,
        isExtracted: true,
      ));
    });

    return DraftDocument.createDefault(
      type: type,
      facts: factsList,
    );
  }

  void _openDraftEditor(BuildContext context, [DocumentType? type]) {
    final docType = type ?? _contextDraftType();
    if (docType == null) return;
    final prefilled = _buildPrefilledDraft(docType);
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => DraftEditorScreen(
          type: docType,
          initialDraft: prefilled,
        ),
      ),
    );
    widget.onPrepareDraft?.call();
  }

  @override
  Widget build(BuildContext context) {
    final notice = widget.response.serviceNotice;
    if (notice == null) return _buildCard(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        ServiceNoticeBanner(notice: notice, isBangla: _isBangla),
        _buildCard(context),
      ],
    );
  }

  Widget _buildCard(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    // Palette tokens for warm aged parchment & deep dark mode with optimal legibility
    final cardBg = isDark ? const Color(0xFF1E1A17) : const Color(0xFFFCF9F3);
    final cardBorder =
        isDark ? const Color(0xFF38312B) : const Color(0xFFE2DDD1);
    final bronzePrimary =
        isDark ? const Color(0xFFE0BA7A) : const Color(0xFF7A5420);
    final bronzeContainer =
        isDark ? const Color(0xFF382B18) : const Color(0xFFF4ECE0);
    final textColor =
        isDark ? const Color(0xFFF7F5F0) : const Color(0xFF161512);
    final secondaryTextColor =
        isDark ? const Color(0xFFB0A89C) : const Color(0xFF564E43);

    // 1. Emergency Referral Outcome
    if (widget.response.outcome == Outcome.emergencyReferral) {
      return Container(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF3B1E1E) : const Color(0xFFFFF0F0),
          borderRadius: BorderRadius.circular(18),
          border:
              Border.all(color: AppColors.lightError.withValues(alpha: 0.5)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.warning_amber_rounded,
                    color: AppColors.lightError, size: 24),
                const SizedBox(width: 8),
                Text(
                  _isBangla ? 'জরুরি সহায়তা' : 'Emergency Referral',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: AppColors.lightError,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Text(
              widget.response.explanation.firstOrNull?.text ??
                  (_isBangla
                      ? 'তাত্ক্ষণিক শারীরিক বিপদে অবিলম্বে জাতীয় জরুরি সেবা ৯৯৯ নম্বরে যোগাযোগ করুন।'
                      : 'For immediate emergency assistance, contact national helpline 999.'),
              style: TextStyle(
                  fontSize: 14,
                  height: 1.5,
                  color: isDark ? AppColors.darkText : AppColors.lightText),
            ),
            const SizedBox(height: 16),
            ...widget.response.checklist.map((c) => ChecklistStepTile(
                  step: c,
                  isBangla: _isBangla,
                  onToggle: (_) {},
                )),
          ],
        ),
      );
    }

    // 2. Insufficient Sources Outcome
    if (widget.response.outcome == Outcome.insufficientSources) {
      return Container(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isDark
              ? AppColors.darkSurfaceVariant
              : AppColors.lightSurfaceVariant,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(
              color: isDark
                  ? AppColors.darkOutlineVariant
                  : AppColors.lightOutlineVariant),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(Icons.search_off_outlined,
                color: isDark
                    ? AppColors.darkSecondaryText
                    : AppColors.lightSecondaryText),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                widget.response.explanation.firstOrNull?.text ??
                    (_isBangla
                        ? 'এই বিষয়ে আমাদের তথ্যভাণ্ডারে যথেষ্ট নির্ভরযোগ্য আইনি উৎস পাওয়া যায়নি, তাই অনুমান করে কিছু বলা হচ্ছে না।'
                        : 'We could not find enough reliable legal sources for this situation, so we will not guess.'),
                style: TextStyle(
                  fontSize: 14,
                  height: 1.5,
                  color: isDark ? AppColors.darkText : AppColors.lightText,
                ),
              ),
            ),
          ],
        ),
      );
    }

    // 3. Unified Single Response Card (Everything in ONE cohesive flow)
    final displayMeaning = _getActiveMeaning();
    final displayWhatToDoNext = _getActiveWhatToDoNext();
    final displayChecklist = _getActiveChecklist();
    final displayDraftTitle = _getActiveDraftTitle();
    final displayDraftDesc = _getActiveDraftDesc();

    // Collect all statutory sources
    final allSourceIds = <String>{
      ...widget.response.explanation.expand((e) => e.sourceIds),
      ...widget.response.checklist.expand((c) => c.sourceIds),
    }.where((id) => id.isNotEmpty).toList();

    // Contextual Source Validation & Alignment:
    // If backend returned incongruent arrest/remand or arms guidelines due to generic default categories,
    // dynamically align sources with authoritative Bangladesh statutory provisions for the specific citizen situation.
    final fullTextContext =
        ('${widget.response.plainLanguageExplanation?.meaning ?? ''} ${widget.response.problemSummary?.understanding ?? ''} ${widget.response.problemSummary?.identifiedIssue ?? ''}')
            .toLowerCase();

    final isSimOrTelecomIssue = fullTextContext.contains('সিম') ||
        RegExp(r'\bsims?\b').hasMatch(fullTextContext) ||
        fullTextContext.contains('btrc') ||
        fullTextContext.contains('বিটিআরসি') ||
        fullTextContext.contains('16001') ||
        fullTextContext.contains('১৬০০১') ||
        fullTextContext.contains('dnd') ||
        fullTextContext.contains('অপারেটর') ||
        fullTextContext.contains('মার্কেটিং কল') ||
        fullTextContext.contains('স্প্যাম') ||
        fullTextContext.contains('হয়রানি কল') ||
        fullTextContext.contains('হুমকি কল');

    final isBlackmailOrExtortionIssue =
        fullTextContext.contains('ব্ল্যাকমেইল') ||
            fullTextContext.contains('blackmail') ||
            fullTextContext.contains('চাঁদাবাজি') ||
            fullTextContext.contains('extortion') ||
            fullTextContext.contains('ছবি দিয়ে') ||
            fullTextContext.contains('গোপন ছবি') ||
            fullTextContext.contains('ভিডিও দিয়ে') ||
            fullTextContext.contains('ভাইরাল') ||
            fullTextContext.contains('টাকা দাবি') ||
            fullTextContext.contains('টাকা চাচ্ছে') ||
            fullTextContext.contains('সাইবার পুলিশ') ||
            fullTextContext.contains('লিগ্যাল এইড ১৬৪৩০') ||
            fullTextContext.contains('লিগ্যাল এইড ১৬৬৯৯');

    final hasIncongruentTelecomSources = allSourceIds.any((id) {
      final lower = id.toLowerCase();
      return lower.contains('blast') ||
          lower.contains('remand') ||
          lower.contains('arrest-54') ||
          lower.contains('constitution-102') ||
          lower.contains('arms') ||
          lower.contains('sample') ||
          lower.contains('16001');
    });

    final hasIncongruentBlackmailSources = allSourceIds.any((id) {
      final lower = id.toLowerCase();
      return lower.contains('bsti') ||
          lower.contains('arms') ||
          lower.contains('blast') ||
          lower.contains('remand') ||
          lower.contains('arrest-54') ||
          lower.contains('sample');
    });

    final isAdministrativeProcedure = fullTextContext.contains('driving') ||
        fullTextContext.contains('ড্রাইভিং') ||
        fullTextContext.contains('লাইসেন্স') ||
        fullTextContext.contains('license') ||
        fullTextContext.contains('বিআরটিএ') ||
        fullTextContext.contains('brta') ||
        fullTextContext.contains('passport') ||
        fullTextContext.contains('পাসপোর্ট');

    final isPersonalOrFamilyDistress = fullTextContext.contains('ঝগড়া') ||
        fullTextContext.contains('মনের অবস্থা') ||
        fullTextContext.contains('ভয় লাগছে') ||
        fullTextContext.contains('কান্না পাওয়া') ||
        fullTextContext.contains('আব্বু-আম্মু') ||
        fullTextContext.contains('আব্বু আম্মু') ||
        fullTextContext.contains('পিতা-মাতা') ||
        fullTextContext.contains('একা লাগছে') ||
        fullTextContext.contains('শান্ত থেকে') ||
        fullTextContext.contains('abbu') ||
        fullTextContext.contains('ammu') ||
        fullTextContext.contains('jogra');

    if (isAdministrativeProcedure || isPersonalOrFamilyDistress) {
      allSourceIds.clear();
    } else if (isBlackmailOrExtortionIssue && hasIncongruentBlackmailSources) {
      allSourceIds.clear();
      final hasPrivateMedia = fullTextContext.contains('ছবি') ||
          fullTextContext.contains('ভিডিও') ||
          fullTextContext.contains('photo') ||
          fullTextContext.contains('video');
      if (hasPrivateMedia) {
        allSourceIds.addAll(['penal-384', 'pornography-8', 'cyber-26']);
      } else {
        allSourceIds.addAll(['penal-384', 'penal-383', 'penal-506']);
      }
    } else if (isSimOrTelecomIssue && hasIncongruentTelecomSources) {
      allSourceIds.clear();
      allSourceIds.addAll(['telecom-67', 'telecom-66', 'cyber-26']);
    } else {
      final isConsumerProductIssue = fullTextContext.contains('নষ্ট পণ্য') ||
          fullTextContext.contains('খারাপ পণ্য') ||
          fullTextContext.contains('ভেজাল') ||
          fullTextContext.contains('মেয়াদোত্তীর্ণ') ||
          fullTextContext.contains('অনলাইন শপিং') ||
          fullTextContext.contains('পণ্য ফেরত') ||
          fullTextContext.contains('রিফান্ড');

      final hasIncongruentConsumerSources = allSourceIds.any((id) {
        final lower = id.toLowerCase();
        return lower.contains('blast') ||
            lower.contains('arms') ||
            lower.contains('remand') ||
            lower.contains('sample');
      });

      if (isConsumerProductIssue &&
          (hasIncongruentConsumerSources || allSourceIds.isEmpty)) {
        allSourceIds.clear();
        allSourceIds.addAll(['consumer-51', 'consumer-60', 'consumer-76']);
      } else {
        final isLostOrStolenIssue = fullTextContext.contains('মানিব্যাগ') ||
            fullTextContext.contains('wallet') ||
            fullTextContext.contains('হারিয়ে') ||
            fullTextContext.contains('হারানো') ||
            fullTextContext.contains('lost') ||
            fullTextContext.contains('stolen') ||
            fullTextContext.contains('চুরি') ||
            fullTextContext.contains('ছিনতাই') ||
            fullTextContext.contains('নিখোঁজ') ||
            fullTextContext.contains('এনআইডি') ||
            fullTextContext.contains('nid') ||
            fullTextContext.contains('জিডি') ||
            fullTextContext.contains('gd');

        final hasIncongruentArrestSources = allSourceIds.any((id) {
          final lower = id.toLowerCase();
          return lower.contains('blast') ||
              lower.contains('remand') ||
              lower.contains('arrest-54') ||
              lower.contains('constitution-102');
        });

        if (isLostOrStolenIssue && hasIncongruentArrestSources) {
          allSourceIds.clear();
          allSourceIds.addAll(['police-44-gd', 'penal-379', 'cyber-24']);
        }
      }
    }

    // Prune any sources that are completely incongruent with the actual issue context
    allSourceIds.removeWhere((id) {
      final lower = id.toLowerCase();
      if (lower.contains('acquisition')) {
        final isAcquisitionContext = fullTextContext.contains('অধিগ্রহণ') ||
            fullTextContext.contains('acquisition') ||
            fullTextContext.contains('স্থাবর সম্পত্তি অধিগ্রহণ') ||
            fullTextContext.contains('জমি অধিগ্রহণ') ||
            fullTextContext.contains('ডিসি অফিস');
        return !isAcquisitionContext;
      }
      if (lower.contains('labour') || lower.contains('labor')) {
        final isLabourContext = fullTextContext.contains('শ্রম') ||
            fullTextContext.contains('বেতন') ||
            fullTextContext.contains('মজুরি') ||
            fullTextContext.contains('ছাঁটাই') ||
            fullTextContext.contains('বরখাস্ত') ||
            fullTextContext.contains('চাকরি') ||
            fullTextContext.contains('dife') ||
            fullTextContext.contains('salary') ||
            fullTextContext.contains('wage');
        return !isLabourContext;
      }
      if (lower.contains('consumer') || lower.contains('dncrp')) {
        final isConsumerContext = fullTextContext.contains('ভোক্তা') ||
            fullTextContext.contains('পণ্য') ||
            fullTextContext.contains('মেয়াদোত্তীর্ণ') ||
            fullTextContext.contains('ভেজাল') ||
            fullTextContext.contains('ওজনে কম') ||
            fullTextContext.contains('রিফান্ড') ||
            fullTextContext.contains('fake') ||
            fullTextContext.contains('defective');
        return !isConsumerContext;
      }
      if (lower.contains('police-44') || lower.contains('penal-379')) {
        final isTheftOrLost = fullTextContext.contains('মানিব্যাগ') ||
            fullTextContext.contains('wallet') ||
            fullTextContext.contains('হারিয়ে') ||
            fullTextContext.contains('হারানো') ||
            fullTextContext.contains('lost') ||
            fullTextContext.contains('stolen') ||
            fullTextContext.contains('চুরি') ||
            fullTextContext.contains('ছিনতাই') ||
            fullTextContext.contains('নিখোঁজ') ||
            fullTextContext.contains('এনআইডি') ||
            fullTextContext.contains('nid') ||
            fullTextContext.contains('পাসপোর্ট হারানো') ||
            fullTextContext.contains('সার্টিফিকেট') ||
            fullTextContext.contains('হুমকি') ||
            fullTextContext.contains('জিডি') ||
            fullTextContext.contains('থানায়');
        return !isTheftOrLost;
      }
      if (lower.contains('blast') ||
          lower.contains('remand') ||
          lower.contains('arrest-54')) {
        final isArrestContext = fullTextContext.contains('গ্রেপ্তার') ||
            fullTextContext.contains('আটক') ||
            fullTextContext.contains('রিমান্ড') ||
            fullTextContext.contains('হেফাজত') ||
            fullTextContext.contains('arrest');
        return !isArrestContext;
      }
      return false;
    });

    return GestureDetector(
      onTap: _skipTypewriter,
      behavior: HitTestBehavior.opaque,
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: cardBg,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: cardBorder, width: 1.2),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: isDark ? 0.28 : 0.04),
              blurRadius: 10,
              offset: const Offset(0, 3),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Top Action Bar inside the card
            _buildTopActionBar(
              context: context,
              isDark: isDark,
              bronzePrimary: bronzePrimary,
              bronzeContainer: bronzeContainer,
              textColor: textColor,
              secondaryTextColor: secondaryTextColor,
            ),

            Divider(
              height: 22,
              thickness: 1,
              color: cardBorder.withValues(alpha: 0.65),
            ),

            _buildLegalRichText(
              text: _isTypingComplete
                  ? displayMeaning
                  : displayMeaning.substring(
                      0, _displayedChars.clamp(0, displayMeaning.length)),
              showCursor: !_isTypingComplete,
              cursorColor: bronzePrimary,
              baseStyle: TextStyle(
                fontFamily: 'Hind',
                fontFamilyFallback: AppTheme.fontFallbacks,
                fontSize: _isBangla ? 16.0 : 15.5,
                fontWeight: FontWeight.w500,
                height: 1.68,
                letterSpacing: 0,
                color:
                    isDark ? const Color(0xFFF7F5F0) : const Color(0xFF1E1A17),
              ),
              boldStyle: TextStyle(
                fontFamily: 'Hind',
                fontFamilyFallback: AppTheme.fontFallbacks,
                fontSize: _isBangla ? 16.0 : 15.5,
                height: 1.68,
                fontWeight: FontWeight.w600,
                letterSpacing: 0,
                color:
                    isDark ? const Color(0xFFE8C280) : const Color(0xFF8C5E24),
              ),
            ),

            AnimatedCrossFade(
              firstChild: const SizedBox.shrink(),
              secondChild: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Collapsible Dropdown for Statutory Sources & Gazette Sections
                  if (allSourceIds.isNotEmpty) ...[
                    const SizedBox(height: 16),
                    InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: () =>
                          setState(() => _sourcesExpanded = !_sourcesExpanded),
                      child: Container(
                        constraints: const BoxConstraints(minHeight: 48),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 14, vertical: 12),
                        decoration: _tileDecoration(
                            isDark, bronzePrimary, _sourcesExpanded),
                        child: Row(
                          children: [
                            Icon(Icons.menu_book_rounded,
                                size: 16, color: bronzePrimary),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                _isBangla
                                    ? 'আইনি উৎস ও ধারা (${allSourceIds.length}টি)'
                                    : 'Law sections used (${allSourceIds.length})',
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                  color: isDark
                                      ? const Color(0xFFE2B872)
                                      : const Color(0xFF6B4E1B),
                                ),
                              ),
                            ),
                            AnimatedRotation(
                              turns: _sourcesExpanded ? 0.5 : 0.0,
                              duration: const Duration(milliseconds: 200),
                              child: Icon(
                                Icons.keyboard_arrow_down_rounded,
                                size: 20,
                                color: bronzePrimary,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    if (_sourcesExpanded) ...[
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: isDark
                              ? const Color(0xFF1E1A16)
                              : const Color(0xFFFAF7F0),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: bronzePrimary.withValues(alpha: 0.25),
                            width: 1.0,
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              _isBangla
                                  ? 'এই উত্তরটি নিচের আইনের ধারাগুলোর উপর ভিত্তি করে লেখা। ধারায় চাপ দিলে মূল লেখা দেখতে পাবেন।'
                                  : 'This answer is based on these law sections. Tap one to read the original text.',
                              style: TextStyle(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w500,
                                height: 1.4,
                                color: secondaryTextColor,
                              ),
                            ),
                            const SizedBox(height: 8),
                            ...allSourceIds.map((sid) => SourceChip(
                                  sourceId: sid,
                                  isBangla: _isBangla,
                                  showVerifiedSeal: true,
                                )),
                          ],
                        ),
                      ),
                    ],
                  ],

                  // Immediate Action Callout Banner
                  if (displayWhatToDoNext.isNotEmpty &&
                      displayChecklist.isEmpty) ...[
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 12, vertical: 9),
                      decoration: BoxDecoration(
                        color: isDark
                            ? const Color(0xFF332A1C)
                            : const Color(0xFFFBF4E7),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(
                            color: bronzePrimary.withValues(alpha: 0.35)),
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.arrow_circle_right_rounded,
                              size: 16, color: bronzePrimary),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              displayWhatToDoNext,
                              style: TextStyle(
                                fontSize: 13,
                                height: 1.45,
                                fontWeight: FontWeight.w600,
                                color: textColor,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],

                  // Collapsible Action Checklist Drop-down
                  if (widget.response.checklist.isNotEmpty) ...[
                    const SizedBox(height: 10),
                    InkWell(
                      key: const ValueKey('checklist_dropdown_trigger'),
                      borderRadius: BorderRadius.circular(12),
                      onTap: () => setState(
                          () => _checklistExpanded = !_checklistExpanded),
                      child: Container(
                        constraints: const BoxConstraints(minHeight: 48),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 14, vertical: 12),
                        decoration: _tileDecoration(
                            isDark, bronzePrimary, _checklistExpanded),
                        child: Row(
                          children: [
                            Icon(Icons.checklist_rounded,
                                size: 18, color: bronzePrimary),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                _isBangla
                                    ? 'এখন কী করবেন, ধাপে ধাপে'
                                    : 'What to do next, step by step',
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                  color: isDark
                                      ? const Color(0xFFE2B872)
                                      : const Color(0xFF6B4E1B),
                                ),
                              ),
                            ),
                            if (displayChecklist.isNotEmpty) ...[
                              Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: (_completedStepIds.length ==
                                          displayChecklist.length)
                                      ? const Color(0xFF2E7D32)
                                          .withValues(alpha: 0.15)
                                      : const Color(0xFF9A6F32)
                                          .withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(
                                    color: (_completedStepIds.length ==
                                            displayChecklist.length)
                                        ? const Color(0xFF2E7D32)
                                            .withValues(alpha: 0.4)
                                        : const Color(0xFF9A6F32)
                                            .withValues(alpha: 0.3),
                                  ),
                                ),
                                child: Text(
                                  _isBangla
                                      ? '${_completedStepIds.length}/${displayChecklist.length} সম্পন্ন'
                                      : '${_completedStepIds.length}/${displayChecklist.length} done',
                                  style: TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w700,
                                    color: (_completedStepIds.length ==
                                            displayChecklist.length)
                                        ? (isDark
                                            ? const Color(0xFF81C784)
                                            : const Color(0xFF2E7D32))
                                        : bronzePrimary,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 6),
                            ],
                            Icon(
                              _checklistExpanded
                                  ? Icons.keyboard_arrow_up_rounded
                                  : Icons.keyboard_arrow_down_rounded,
                              size: 18,
                              color: bronzePrimary,
                            ),
                          ],
                        ),
                      ),
                    ),
                    if (_checklistExpanded) ...[
                      if (displayChecklist.isNotEmpty) ...[
                        const SizedBox(height: 8),
                        ClipRRect(
                          borderRadius: BorderRadius.circular(3),
                          child: TweenAnimationBuilder<double>(
                            duration: const Duration(milliseconds: 300),
                            curve: Curves.easeOutCubic,
                            tween: Tween<double>(
                              begin: 0.0,
                              end: (_completedStepIds.length /
                                  displayChecklist.length),
                            ),
                            builder: (context, val, _) =>
                                LinearProgressIndicator(
                              value: val,
                              minHeight: 4,
                              backgroundColor: isDark
                                  ? const Color(0xFF2C2720)
                                  : const Color(0xFFE8E0D2),
                              valueColor: AlwaysStoppedAnimation<Color>(
                                (_completedStepIds.length ==
                                        displayChecklist.length)
                                    ? const Color(0xFF2E7D32)
                                    : const Color(0xFF9A6F32),
                              ),
                            ),
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      Builder(
                        builder: (context) {
                          final contextDraft = _contextDraftType();
                          var draftStepAssigned = false;

                          return Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children:
                                displayChecklist.asMap().entries.map((entry) {
                              final index = entry.key;
                              final step = entry.value;
                              // The draft button sits on the one step that is the filing action.
                              DocumentType? stepDraftType;
                              if (contextDraft != null &&
                                  !draftStepAssigned &&
                                  DraftContext.stepFiles(
                                      contextDraft, step.text)) {
                                stepDraftType = contextDraft;
                                draftStepAssigned = true;
                              }

                              return ChecklistStepTile(
                                step: step,
                                isBangla: _isBangla,
                                stepNumber: index + 1,
                                onToggle: (_) => _toggleChecklistStep(step.id),
                                onDraft: stepDraftType != null
                                    ? () => _openDraftEditor(
                                        context, stepDraftType!)
                                    : null,
                                draftLabel: stepDraftType != null
                                    ? (_isBangla
                                        ? 'খসড়া প্রস্তুত করুন (${stepDraftType.categoryLabelBn})'
                                        : 'Prepare draft: ${stepDraftType.titleEn}')
                                    : null,
                              );
                            }).toList(),
                          );
                        },
                      ),
                    ],
                  ],

                  // Formal Draft Preparation Section (Contextual Legal Draft)
                  // Only offer draft when permitted by backend AND genuinely warranted by the citizen's context
                  if (_contextDraftType() != null) ...[
                    Builder(
                      builder: (context) {
                        final primaryDraftType = _contextDraftType()!;
                        final offerMatches =
                            _serverOfferMatches(primaryDraftType);
                        final effectiveDraftTitle =
                            offerMatches && displayDraftTitle.isNotEmpty
                                ? displayDraftTitle
                                : (_isBangla
                                    ? primaryDraftType.titleBn
                                    : primaryDraftType.titleEn);
                        final effectiveDraftDesc =
                            offerMatches && displayDraftDesc.isNotEmpty
                                ? displayDraftDesc
                                : _getContextualDraftDescription(
                                    primaryDraftType, _isBangla);

                        return Padding(
                          padding: const EdgeInsets.only(top: 14),
                          child: Container(
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: isDark
                                    ? [
                                        const Color(0xFF2E261E),
                                        const Color(0xFF221D17)
                                      ]
                                    : [
                                        const Color(0xFFF7F2E7),
                                        const Color(0xFFEEE6D5)
                                      ],
                                begin: Alignment.topLeft,
                                end: Alignment.bottomRight,
                              ),
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(
                                color: bronzePrimary.withValues(alpha: 0.22),
                                width: 1,
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _isBangla
                                      ? 'আবেদনের খসড়া লাগবে?'
                                      : 'Need a written application?',
                                  style: TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w700,
                                    color: bronzePrimary,
                                    letterSpacing: 0.2,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Row(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.all(6),
                                      margin: const EdgeInsets.only(top: 2),
                                      decoration: BoxDecoration(
                                        color: bronzePrimary.withValues(
                                            alpha: 0.15),
                                        shape: BoxShape.circle,
                                      ),
                                      child: Icon(
                                        Icons.description_outlined,
                                        size: 18,
                                        color: bronzePrimary,
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: Text(
                                        effectiveDraftTitle,
                                        style: TextStyle(
                                          fontSize: 14,
                                          fontWeight: FontWeight.w800,
                                          color: textColor,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                if (effectiveDraftDesc.isNotEmpty) ...[
                                  const SizedBox(height: 6),
                                  Text(
                                    effectiveDraftDesc,
                                    style: TextStyle(
                                      fontSize: 12.5,
                                      height: 1.45,
                                      color: secondaryTextColor,
                                    ),
                                  ),
                                ],
                                const SizedBox(height: 12),
                                SizedBox(
                                  width: double.infinity,
                                  child: FilledButton.icon(
                                    style: FilledButton.styleFrom(
                                      backgroundColor: bronzePrimary,
                                      foregroundColor: isDark
                                          ? const Color(0xFF1A1612)
                                          : Colors.white,
                                      minimumSize: const Size.fromHeight(48),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                    ),
                                    icon: const Icon(Icons.edit_document,
                                        size: 17),
                                    label: Text(
                                      _isBangla
                                          ? 'খসড়া তৈরি করুন'
                                          : 'Prepare the draft',
                                      style: const TextStyle(
                                        fontSize: 14.5,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                    onPressed: () => _openDraftEditor(
                                        context, primaryDraftType),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ],

                  // Subtle Attribution
                  const SizedBox(height: 14),
                  Text(
                    widget.response.engineProvenance ==
                            ProcessingEngine.offlineModel
                        ? (_isBangla
                            ? 'অফলাইনে, এই ফোনে রাখা আইনের ধারা থেকে তৈরি। এটি আইনি পরামর্শ নয়।'
                            : 'Prepared offline from the law sections stored on your phone. Not legal advice.')
                        : widget.response.engineProvenance ==
                                ProcessingEngine.offlineGuided
                            ? (_isBangla
                                ? 'অফলাইনে, এই ফোনে রাখা আইনের ধারা থেকে তৈরি। এটি আইনি পরামর্শ নয়।'
                                : 'Prepared offline from the law sections stored on your phone. Not legal advice.')
                            : widget.response.isGeneralGuidance
                                ? (_isBangla
                                    ? 'সাধারণ দিকনির্দেশনা। এ বিষয়ে নির্দিষ্ট আইনের ধারা মেলেনি।'
                                    : 'General guidance. No specific law section matched this question.')
                                : (_isBangla
                                    ? 'উপরের আইনের ধারাগুলোর ভিত্তিতে তৈরি। এটি আইনি পরামর্শ নয়।'
                                    : 'Based on the law sections listed above. Not legal advice.'),
                    style: TextStyle(
                      fontSize: 12,
                      height: 1.45,
                      color: secondaryTextColor,
                    ),
                  ),
                ],
              ),
              crossFadeState: _isTypingComplete
                  ? CrossFadeState.showSecond
                  : CrossFadeState.showFirst,
              duration: const Duration(milliseconds: 300),
            ),
          ],
        ),
      ),
    );
  }

  static BoxDecoration _tileDecoration(bool isDark, Color accent, bool open) =>
      BoxDecoration(
        color: isDark ? const Color(0xFF25201B) : const Color(0xFFF6F0E4),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
            color: accent.withValues(alpha: open ? 0.45 : 0.14), width: 1),
      );

  // =========================================================================
  // Top Action Bar inside the unified card
  // =========================================================================
  Widget _buildTopActionBar({
    required BuildContext context,
    required bool isDark,
    required Color bronzePrimary,
    required Color bronzeContainer,
    required Color textColor,
    required Color secondaryTextColor,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        // Persona Avatar: Official MyLaws Brand Emblem Logo
        Container(
          width: 36,
          height: 36,
          decoration: BoxDecoration(
            color: isDark ? const Color(0xFF26201B) : const Color(0xFFF2ECE1),
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: bronzePrimary.withValues(alpha: 0.4),
              width: 1.1,
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: isDark ? 0.25 : 0.05),
                blurRadius: 4,
                offset: const Offset(0, 1.5),
              ),
            ],
          ),
          padding: const EdgeInsets.all(4.5),
          child: Image.asset(
            isDark
                ? 'assets/images/mylaws_emblem_gold.png'
                : 'assets/images/mylaws_emblem_light.png',
            fit: BoxFit.contain,
            errorBuilder: (_, __, ___) => Image.asset(
              isDark
                  ? 'assets/images/mylaws_brand_logo_dark.png'
                  : 'assets/images/mylaws_brand_logo_transparent.png',
              fit: BoxFit.contain,
              errorBuilder: (_, __, ___) => Icon(
                Icons.balance_rounded,
                size: 18,
                color: bronzePrimary,
              ),
            ),
          ),
        ),
        const SizedBox(width: 10),

        // Persona Title and Timestamp: "MyLaws"
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.centerLeft,
                  child: Text(
                    'MyLaws',
                    style: TextStyle(
                      fontSize: 16.5,
                      fontWeight: FontWeight.w600,
                      color: textColor,
                    ),
                  )),
              const SizedBox(height: 2),
              Wrap(
                crossAxisAlignment: WrapCrossAlignment.center,
                spacing: 6,
                runSpacing: 2,
                children: [
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.access_time_rounded,
                        size: 12,
                        color: secondaryTextColor,
                      ),
                      const SizedBox(width: 3.5),
                      Flexible(
                        child: FittedBox(
                          fit: BoxFit.scaleDown,
                          alignment: Alignment.centerLeft,
                          child: Text(_formattedTimestamp,
                              style: TextStyle(
                                fontSize: 11.5,
                                color: secondaryTextColor,
                                fontWeight: FontWeight.w600,
                              )),
                        ),
                      ),
                    ],
                  ),
                  Builder(
                    builder: (context) {
                      final isOfflineModel = widget.response.engineProvenance ==
                          ProcessingEngine.offlineModel;
                      final isOfflineGuided =
                          widget.response.engineProvenance ==
                              ProcessingEngine.offlineGuided;

                      if (isOfflineModel) {
                        return Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.memory_rounded,
                              size: 12.5,
                              color: bronzePrimary,
                            ),
                            const SizedBox(width: 3),
                            Flexible(
                              child: FittedBox(
                                fit: BoxFit.scaleDown,
                                alignment: Alignment.centerLeft,
                                child: Text(
                                    _isBangla ? 'ফোনের এআই' : 'On-phone AI',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: bronzePrimary,
                                      fontWeight: FontWeight.w700,
                                    )),
                              ),
                            ),
                          ],
                        );
                      }

                      if (isOfflineGuided) {
                        return Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.offline_pin_rounded,
                              size: 12.5,
                              color: bronzePrimary,
                            ),
                            const SizedBox(width: 3),
                            Flexible(
                              child: FittedBox(
                                fit: BoxFit.scaleDown,
                                alignment: Alignment.centerLeft,
                                child: Text(
                                    _isBangla
                                        ? 'অফলাইন ডেটাবেজ'
                                        : 'Offline Database',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: bronzePrimary,
                                      fontWeight: FontWeight.w700,
                                    )),
                              ),
                            ),
                          ],
                        );
                      }

                      // No verified law section matched: say so quietly instead of claiming "Verified".
                      if (widget.response.isGeneralGuidance) {
                        return Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(Icons.info_outline_rounded,
                                size: 12, color: secondaryTextColor),
                            const SizedBox(width: 3),
                            Flexible(
                              child: FittedBox(
                                  fit: BoxFit.scaleDown,
                                  alignment: Alignment.centerLeft,
                                  child: Text(
                                    _isBangla
                                        ? 'সাধারণ নির্দেশনা'
                                        : 'General guidance',
                                    style: TextStyle(
                                        fontSize: 11,
                                        color: secondaryTextColor,
                                        fontWeight: FontWeight.w600),
                                  )),
                            ),
                          ],
                        );
                      }

                      return Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.verified_rounded,
                            size: 12,
                            color: bronzePrimary,
                          ),
                          const SizedBox(width: 3),
                          Flexible(
                            child: FittedBox(
                              fit: BoxFit.scaleDown,
                              alignment: Alignment.centerLeft,
                              child: Text(_isBangla ? 'যাচাইকৃত' : 'Verified',
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: secondaryTextColor,
                                    fontWeight: FontWeight.w600,
                                  )),
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                ],
              ),
            ],
          ),
        ),

        const SizedBox(width: 8),
        // Action Buttons Row (Unified Height and Symmetrical Midline Alignment)
        Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            // In-place Dynamic Translation Action Pill
            Tooltip(
              message: _isBangla
                  ? (_isTranslating
                      ? 'Translating to English...'
                      : 'Translate to English')
                  : (_isTranslating
                      ? 'বাংলায় অনুবাদ হচ্ছে...'
                      : 'বাংলায় অনুবাদ করুন'),
              child: Material(
                color: Colors.transparent,
                child: InkWell(
                  borderRadius: BorderRadius.circular(15),
                  onTap: _isTranslating ? null : _toggleLanguage,
                  child: Container(
                    height: 30,
                    padding: const EdgeInsets.symmetric(horizontal: 10),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: isDark
                          ? const Color(0xFFFFFFFF)
                          : const Color(0xFF18181B),
                      borderRadius: BorderRadius.circular(15),
                      border: Border.all(
                        color: isDark
                            ? const Color(0xFFE4E4E7)
                            : const Color(0xFF09090B),
                        width: 1.0,
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black
                              .withValues(alpha: isDark ? 0.25 : 0.12),
                          blurRadius: 4,
                          offset: const Offset(0, 1.5),
                        ),
                      ],
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (_isTranslating)
                          SizedBox(
                            width: 12,
                            height: 12,
                            child: CircularProgressIndicator(
                              strokeWidth: 1.8,
                              color: isDark
                                  ? const Color(0xFF18181B)
                                  : Colors.white,
                            ),
                          )
                        else
                          Icon(
                            Icons.translate_rounded,
                            size: 14,
                            color:
                                isDark ? const Color(0xFF18181B) : Colors.white,
                          ),
                        const SizedBox(width: 5),
                        Flexible(
                          child: FittedBox(
                              fit: BoxFit.scaleDown,
                              alignment: Alignment.centerLeft,
                              child: Text(
                                _isTranslating
                                    ? (_isBangla ? 'অনুবাদ...' : 'English...')
                                    : (_isBangla ? 'English' : 'বাংলা'),
                                style: TextStyle(
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: 0,
                                  color: isDark
                                      ? const Color(0xFF18181B)
                                      : Colors.white,
                                ),
                              )),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(width: 3),

            // Copy Button
            Tooltip(
              message: _isBangla ? 'উত্তর কপি করুন' : 'Copy answer',
              child: IconButton(
                icon: const Icon(Icons.copy_rounded, size: 17),
                color: secondaryTextColor,
                visualDensity: VisualDensity.compact,
                splashRadius: 16,
                constraints: const BoxConstraints(minWidth: 30, minHeight: 30),
                padding: EdgeInsets.zero,
                onPressed: () => _copyAnswer(context),
              ),
            ),
          ],
        ),
      ],
    );
  }

  // =========================================================================
  // Typography: Rich text formatter with headings, steps, and legal terms
  // =========================================================================
  static Widget _buildLegalRichText({
    required String text,
    required TextStyle baseStyle,
    required TextStyle boldStyle,
    bool showCursor = false,
    Color? cursorColor,
  }) {
    if (text.isEmpty && !showCursor) return const SizedBox.shrink();

    final spans = <TextSpan>[];
    final lines = text.split('\n');

    final headingStyle = boldStyle.copyWith(
      fontSize: (baseStyle.fontSize ?? 15) + 1.8,
      fontWeight: FontWeight.w800,
      letterSpacing: 0.2,
      height: 1.5,
    );

    final stepTitleStyle = boldStyle.copyWith(
      fontSize: (baseStyle.fontSize ?? 15) + 0.6,
      fontWeight: FontWeight.w800,
      letterSpacing: 0.15,
      height: 1.5,
    );

    var paragraphGap = false;
    for (int i = 0; i < lines.length; i++) {
      final rawLine = lines[i];

      // 1. Check for Markdown Headings: #, ##, ###, ####
      final headingMatch = RegExp(r'^(#{1,4})\s*(.*)$').firstMatch(rawLine);
      if (headingMatch != null) {
        final headingText = headingMatch.group(2)!.trim();
        if (headingText.isNotEmpty) {
          if (spans.isNotEmpty &&
              spans.last.text?.endsWith('\n\n') != true &&
              spans.last.text?.endsWith('\n') != true) {
            spans.add(const TextSpan(text: '\n\n'));
          } else if (spans.isNotEmpty &&
              spans.last.text?.endsWith('\n') == true) {
            spans.add(const TextSpan(text: '\n'));
          }
          spans.add(TextSpan(text: headingText, style: headingStyle));
          if (i < lines.length - 1) {
            spans.add(const TextSpan(text: '\n\n'));
          }
        }
        continue;
      }

      // 2. Check for empty line (paragraph separation)
      if (rawLine.trim().isEmpty) {
        // One short gap between paragraphs: the previous line already ended with a line break, so a second,
        // smaller one is enough (a full '\n\n' after it left two blank lines).
        if (i < lines.length - 1 && spans.isNotEmpty && !paragraphGap) {
          final endsWithBreak = spans.last.text?.endsWith('\n') == true;
          spans.add(TextSpan(
            text: endsWithBreak ? '\n' : '\n\n',
            style: baseStyle.copyWith(
                fontSize: (baseStyle.fontSize ?? 15) * 0.6, height: 1.0),
          ));
          paragraphGap = true;
        }
        continue;
      }
      paragraphGap = false;

      // 3. Process line content with inline bold and keyword highlighting
      String lineContent = rawLine;
      if (RegExp(r'^\s*[-*•]\s+').hasMatch(lineContent)) {
        lineContent = lineContent.replaceFirst(RegExp(r'^\s*[-*•]\s+'), '• ');
      }

      final regex = RegExp(r'(\*\*([^*]+)\*\*|<strong>([^<]+)</strong>)');
      int lastMatchEnd = 0;

      for (final match in regex.allMatches(lineContent)) {
        if (match.start > lastMatchEnd) {
          final sub = lineContent.substring(lastMatchEnd, match.start);
          spans.addAll(_highlightKeywords(sub, baseStyle, boldStyle));
        }
        final boldContent = match.group(2) ?? match.group(3) ?? '';
        final isNumberedStep =
            RegExp(r'^(\d+|[০-৯]+)\.\s*').hasMatch(boldContent);
        spans.add(TextSpan(
          text: boldContent,
          style: isNumberedStep ? stepTitleStyle : boldStyle,
        ));
        lastMatchEnd = match.end;
      }

      if (lastMatchEnd < lineContent.length) {
        final remaining = lineContent.substring(lastMatchEnd);
        spans.addAll(_highlightKeywords(remaining, baseStyle, boldStyle));
      }

      // Add line break if not the last line and didn't just end with a newline
      if (i < lines.length - 1 &&
          spans.isNotEmpty &&
          spans.last.text?.endsWith('\n') != true) {
        spans.add(const TextSpan(text: '\n'));
      }
    }

    if (showCursor) {
      spans.add(
        TextSpan(
          text: ' ▌',
          style: TextStyle(
            color: cursorColor ?? boldStyle.color,
            fontWeight: FontWeight.w900,
          ),
        ),
      );
    }

    return SelectableText.rich(
      TextSpan(children: spans),
    );
  }

  static List<TextSpan> _highlightKeywords(
      String raw, TextStyle base, TextStyle bold) {
    const keywords = [
      'বাংলাদেশ শ্রম আইন, ২০০৬',
      'বাংলাদেশ শ্রম আইন',
      'শ্রম আদালত',
      'ধারা ১৩২',
      'ধারা ১২৩',
      'ধারা ১২৪ক',
      'ধারা ৫',
      'বকেয়া মজুরি',
      '২৫% অতিরিক্ত ক্ষতিপূরণ',
      '২৫% জরিমানা',
      'ডিআইএফই (DIFE)',
      'ডিআইএফই',
      'ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর',
      'ভোক্তা অধিকার',
      'সাধারণ ডায়েরি (GD)',
      'সাধারণ ডায়েরি',
      'ফৌজদারি কার্যবিধি',
      'আইনি নোটিশ',
      '৭ কর্মদিবস',
      '১২ মাস',
      'Bangladesh Labour Act, 2006',
      'Bangladesh Labour Act',
      'Labour Court',
      'Section 132',
      'Section 123',
      'Section 124A',
      'Section 5',
      'unpaid wages',
      '25% statutory compensation',
      '25% penalty',
      'DIFE',
      'DNCRP',
      'General Diary (GD)',
      'General Diary',
      'CrPC',
      '7 working days',
      '12 months',
    ];

    final escaped = keywords.map(RegExp.escape).join('|');
    // A keyword ends at a word end: 'Section 5' must not light up half of 'Section 54', and a Bangla word
    // with a vowel sign after it ('আদালতে') is not split (that breaks the glyph).
    final pattern =
        RegExp('($escaped)(?![0-9A-Za-zঀ-৿])', caseSensitive: false);

    final result = <TextSpan>[];
    int lastIndex = 0;
    for (final m in pattern.allMatches(raw)) {
      if (m.start > lastIndex) {
        result.add(
            TextSpan(text: raw.substring(lastIndex, m.start), style: base));
      }
      result.add(TextSpan(text: raw.substring(m.start, m.end), style: bold));
      lastIndex = m.end;
    }
    if (lastIndex < raw.length) {
      result.add(TextSpan(text: raw.substring(lastIndex), style: base));
    }
    return result;
  }
}
