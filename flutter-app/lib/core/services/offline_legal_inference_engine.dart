import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'dart:async';
import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/drafts/draft_template_catalog.dart';
import '../../domain/models/answer_request.dart';
import '../../domain/models/answer_response.dart';
import '../../domain/models/checklist_step.dart';
import '../../domain/models/claim.dart';
import '../../domain/models/fact.dart';
import '../../domain/models/source_record.dart';
import '../config/on_device_models.dart';
import '../data/legal_provisions_catalog.dart';
import '../logging/app_logger.dart';
import 'emergency_detector.dart';
import 'law_pack/law_pack_files.dart';
import 'offline_bank/offline_bank.dart';
import 'offline_llm/grounded_offline_composer.dart';
import 'offline_llm/offline_meaning_validator.dart';

/// What an offline answer is doing now; drives the "thinking" animation.
enum OfflineStage { loadingModel, searching, writing }

/// Offline answer engine for MyLaws.
/// Executes completely offline. A deterministic, keyword/category-driven composer over the verified
/// statutory catalog bundled with the app picks the topic, the provisions and the checklist. When an
/// on-device model is loaded ([localRuntime], Phase D) it may rewrite the explanation in warmer words
/// through [GroundedOfflineComposer]; its text is used only if it passes the grounding validator and
/// the language check, otherwise the deterministic text stays.
class OfflineLegalInferenceEngine {
  static const String _prefModelInstalledKey = 'key_local_ai_model_installed';
  static bool _isModelInstalled = false;

  /// Check whether the local model is installed and ready for on-device inference
  static bool get isModelInstalled => _isModelInstalled;

  /// The loaded on-device model, or null (set by the downloads provider once the model is verified and
  /// loaded on a supported phone).
  static LocalLlmRuntime? localRuntime;

  /// Composer used with [localRuntime]; replaceable in tests.
  static GroundedOfflineComposer Function(LocalLlmRuntime rt) composerFor =
      (rt) => GroundedOfflineComposer(runtime: rt, timeout: modelBudget);

  /// Loads the on-device model on first offline use (set at start-up by the downloads provider, so the model
  /// works without the Downloads screen being opened first). Null in tests and when no model is installed.
  static Future<LocalLlmRuntime?> Function()? runtimeLoader;

  /// How long the on-device model may take for one answer; after that the pack's answer is shown.
  static Duration modelBudget = const Duration(seconds: 60);

  /// Tester builds: the model also writes the rule-based guide's explanation from the retrieved provisions
  /// (every grounding and meaning check still applies). Public builds keep Phase D3 (bank answers only).
  static bool modelWritesGuide = OnDeviceModels.testerPreview;

  /// The current offline stage, or null when idle.
  static final ValueNotifier<OfflineStage?> stage = ValueNotifier<OfflineStage?>(null);

  /// Initialize engine state from local persistence and statutory catalog
  static Future<void> initialize() async {
    try {
      await LegalProvisionsCatalog.initialize();
      await _loadCorpusVersion();
      await OfflineBank.load(expectedCorpusVersion: _corpusVersion);
      await _loadDraftTemplates();
      final prefs = await SharedPreferences.getInstance();
      _isModelInstalled = prefs.getBool(_prefModelInstalledKey) ?? false;
      AppLogger.i(
          'OfflineLegalInferenceEngine initialized. Local model ready: $_isModelInstalled');
    } catch (e) {
      AppLogger.w('Failed to initialize OfflineLegalInferenceEngine: $e');
    }
  }

  /// Update the model installation and auto-setup state
  static Future<void> setModelInstalled(bool installed) async {
    _isModelInstalled = installed;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(_prefModelInstalledKey, installed);
      AppLogger.i(
          'OfflineLegalInferenceEngine model installed state updated to: $installed');
    } catch (e) {
      AppLogger.w('Failed to persist model installed state: $e');
    }
  }

  static String _corpusVersion = '';

  /// The corpus version of the law pack in use, shown as the answer's source pack.
  static String get corpusVersion => _corpusVersion;

  /// Reloads every copy of the legal data after a law-pack switch, without an app restart: the
  /// provisions catalog, the corpus version, the offline bank and the meaning rules. True when all of
  /// it loaded from the pack now in use (the caller falls back to the bundled pack otherwise).
  static Future<bool> reloadLawData() async {
    final catalogOk = await LegalProvisionsCatalog.reload();
    await _loadCorpusVersion();
    final bank = await OfflineBank.load(expectedCorpusVersion: _corpusVersion);
    var rulesOk = true;
    try {
      OfflineMeaningValidator.useRules(await LawPackFiles.instance.loadMeaningRules());
    } catch (e) {
      rulesOk = false;
      OfflineMeaningValidator.useRules(null);
      AppLogger.w('Meaning rules from the law pack refused: $e');
    }
    // Templates never fail a switch: a pack without usable ones keeps the bundled templates.
    await _loadDraftTemplates();
    return catalogOk && _corpusVersion.isNotEmpty && bank != null && rulesOk;
  }

  /// Draft templates of the law pack in use, else the bundled ones (DraftTemplateCatalog).
  static Future<void> _loadDraftTemplates() async {
    try {
      DraftTemplateCatalog.usePackJson(await LawPackFiles.instance.loadDraftTemplates());
    } catch (e) {
      DraftTemplateCatalog.usePackJson(null);
      AppLogger.w('Draft templates from the law pack not used: $e');
    }
  }

  /// The corpus version of the law pack in use (assets/corpus/version.json or the downloaded copy).
  static Future<void> _loadCorpusVersion() async {
    try {
      final raw = await LawPackFiles.instance.loadString('assets/corpus/version.json');
      _corpusVersion = (jsonDecode(raw) as Map<String, dynamic>)['corpusVersion'] as String? ?? '';
    } catch (_) {
      _corpusVersion = '';
    }
  }

  /// Whether [keyword] occurs in [lower]. Latin keywords must start a word and may only take a common
  /// suffix ("rent" matches "rented", not "parent" or "current"; "check" does not match "checklist").
  /// Bangla keywords match as written (Bangla attaches case endings to the word).
  static bool _hasKeyword(String lower, String keyword) {
    final k = EmergencyDetector.fold(keyword.toLowerCase());
    final t = EmergencyDetector.fold(lower);
    if (!RegExp(r'^[a-z0-9 .\-]+$').hasMatch(k)) return t.contains(k);
    return RegExp('(?<![a-z0-9])${RegExp.escape(k)}(?:s|es|ed|d|ing|er|ers|ion|ions|al)?(?![a-z0-9])').hasMatch(t);
  }

  static final RegExp _banglishWords = RegExp(
      r'\b(amr|amar|ami|kono|beton|betan|deynai|krbo|korbo|nai|tahole|ki|kivabe|jani|dhorse|police|thana|jomi|bari|mrp|dokan|taka|malik|bap|chek|cheque)\b',
      caseSensitive: false);

  /// The answer's language follows the question, like the website (src/lib/retrieval.ts detectLanguage):
  /// Bangla script, or Banglish (Bangla in Latin letters), gets a Bangla answer; English gets English. A
  /// message with no letters keeps the app's language.
  static bool answerIsBangla(String message, String appLanguage) {
    final bn = RegExp(r'[\u0980-\u09ff]').allMatches(message).length;
    final en = RegExp(r'[a-zA-Z]').allMatches(message).length;
    if (bn > 0) return bn >= en * 0.25;
    if (_banglishWords.hasMatch(message)) return true;
    return en > 0 ? false : appLanguage != 'en';
  }

  // Same rule as the website (src/lib/queryLexicon.ts, "unpaid wages (Banglish, without the word beton)"):
  // an employer, money or months, and "not paid"; a rent question is a tenancy question.
  static final RegExp _banglishWageEmployer =
      RegExp(r'\b(?:malik|maalik|company|kompani|office|boss|factory|garments?|employer|owner)\b', caseSensitive: false);
  static final RegExp _banglishWageMoney =
      RegExp(r'\b(?:tk|taka|toka|beton|betan|salary|mash|mas|masher|month|months)\b', caseSensitive: false);
  static final RegExp _banglishWageNotPaid = RegExp(
      r'\b(?:dey\s*nai|deynai|dey\s*ni|deyni|dey\s*na|dey\s*nah|dei\s*na|dicche\s*nah?|dicchena|dicchen\s*na|dise\s*na|pai\s*nai|painai|paini|atkiye|atke)\b',
      caseSensitive: false);
  static final RegExp _banglishRent = RegExp(
      r'\b(?:bariwala|bariola|bari\s*malik|bhara|vara|basha|flat|rent|tenant|landlord|advance)\b|ভাড়া|ভাড়া|বাড়িওয়ালা|বাড়িওয়ালা',
      caseSensitive: false);

  /// "amar malik 7 mash er tk dey nai": unpaid wages, although the word "beton" is missing.
  static bool isBanglishUnpaidWages(String message) =>
      _banglishWageEmployer.hasMatch(message) &&
      _banglishWageMoney.hasMatch(message) &&
      _banglishWageNotPaid.hasMatch(message) &&
      !_banglishRent.hasMatch(message);

  /// The first sentence of a record's explanation, at most about 180 characters, so the law block stays short.
  static String _firstSentence(String text) {
    final t = text.trim().replaceAll(RegExp(r'\s+'), ' ');
    final m = RegExp(r'^(.+?[.।!?])(\s|$)').firstMatch(t);
    var s = m != null ? m.group(1)! : t;
    if (s.length > 180) {
      final cut = s.lastIndexOf(' ', 177);
      s = '${s.substring(0, cut > 80 ? cut : 177)}…';
    }
    return s;
  }

  /// The law behind a topic reply, taken only from the bundled corpus records of [ids]: the act, the
  /// section and the first sentence of the record's checked plain explanation (the full text is under
  /// Sources). At most three; ids the pack does not hold are left out.
  static String _lawNotes(List<String> ids, bool isBangla) {
    final lines = <String>[];
    for (final id in ids) {
      if (lines.length == 3) break;
      final r = LegalProvisionsCatalog.getById(id);
      if (r == null) continue;
      final act = isBangla ? (r.actNameBn ?? r.title) : (r.actNameEn ?? r.titleEn ?? r.title);
      final note = isBangla ? r.plainExplanation : (r.plainExplanationEn ?? r.plainExplanation);
      if (note == null || note.trim().isEmpty) continue;
      var sec = r.getSection(isBangla);
      if (isBangla) {
        const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
        sec = sec.replaceAllMapped(RegExp(r'[0-9]'), (m) => bnDigits[int.parse(m[0]!)]);
      }
      lines.add('• **$act — $sec:** ${_firstSentence(note)}');
    }
    if (lines.isEmpty) return '';
    return '\n\n${isBangla ? '**আইনে যা আছে:**' : '**What the law says:**'}\n${lines.join('\n')}';
  }


  /// Determines whether the app can answer offline (either via local LLM or statutory catalog)
  static bool isAvailable() => true;

  /// Generates a complete, structured legal answer on-device without internet access
  static Future<AnswerResponse> generateOfflineAnswer(AnswerRequest request) async {
    try {
      // A greeting needs no model: answer it at once instead of loading 2.5 GB first.
      if (!isSmallTalk(request.originalMessage)) await _ensureRuntime();
      stage.value = OfflineStage.searching;
      return await _answer(request, contextRetry: false);
    } finally {
      stage.value = null;
    }
  }

  /// The same question answered from the offline pack in the other language, for the Translate button when
  /// the website cannot be reached. The model is not used, so it comes back at once; the law, steps and
  /// numbers are the pack's own checked text in that language (no machine translation).
  static Future<AnswerResponse> translateOffline({
    required String question,
    required bool toBangla,
    List<Map<String, String>> history = const [],
  }) {
    return _answer(
      AnswerRequest(
        requestId: 'translate_${DateTime.now().microsecondsSinceEpoch}',
        originalMessage: question,
        language: toBangla ? 'bn' : 'en',
        answerLanguage: toBangla ? 'bn' : 'en',
        conversationHistory: history,
        recordHistory: false,
        requestedMode: _translateMode,
      ),
      contextRetry: false,
    );
  }

  static const _translateMode = 'offline_translate';

  /// Loads the on-device model if one is installed and not loaded yet (bounded; on failure the pack answers).
  static Future<void> _ensureRuntime() async {
    if (localRuntime != null) return;
    final loader = runtimeLoader;
    if (loader == null) return;
    stage.value = OfflineStage.loadingModel;
    try {
      final rt = await loader().timeout(const Duration(seconds: 40));
      if (rt != null) localRuntime = rt;
    } catch (e) {
      AppLogger.w('On-device model not ready: ${e.runtimeType}');
    }
  }

  /// Greetings and "who are you" messages: no law applies, so none is cited.
  static final RegExp _smallTalk = RegExp(
      r'^(?:hi+|hello|hey|salam|assalamu ?alaikum|ki obost?ha\b.*|kemon (?:acho|achen|aso|asen)\b.*|'
      r'how are you\b.*|who are you\b.*|what are you\b.*|thanks?(?: you)?|thank u|dhonnobad|ok(?:ay)?|'
      r'হাই|হ্যালো|সালাম|আসসালামু আলাইকুম.*|কেমন আছ.*|কী অবস্থা.*|কি অবস্থা.*|তুমি কে.*|আপনি কে.*|ধন্যবাদ.*|ঠিক আছে)$',
      caseSensitive: false);

  /// Someone's own trouble told in the same breath: "my husband beats me, what can you do?" is not small talk
  /// (OWN_TROUBLE in src/lib/followup.ts).
  static final RegExp _ownTrouble = RegExp(
      r'(?:^|\s)(?:আমার|আমাদের|আমাকে(?!\s+(?:কীভাবে|কিভাবে|কী|কি|কোন|সাহায্য))|my|our|amar|amader|'
      r'amake(?!\s+(?:kivabe|kibhabe|ki|sahajjo)))(?=\s|$)',
      caseSensitive: false);

  static bool isSmallTalk(String message) {
    final t = message.trim().replaceAll(RegExp(r'[?!.,।]+'), '').replaceAll(RegExp(r'\s+'), ' ').trim();
    if (t.isEmpty || _ownTrouble.hasMatch(t)) return false;
    if (t.length <= 40 && _smallTalk.hasMatch(t)) return true;
    // The server's greeting and "what can you do" rules (src/lib/followup.ts), so the phone does not
    // answer "hello there" or "what can you do" with an unrelated law.
    final lower = t.toLowerCase();
    if (_legalTerms.hasMatch(lower)) return false;
    return _isGreeting(lower) || _isCapability(lower);
  }

  /// Words that make a message a legal question even when it opens with "hi" (followup.ts).
  static final RegExp _legalTerms = RegExp(
      r'\b(?:lawyer|advocate|court|legal\s*aid|16699|arrest|bail|remand|wage\w*|salary|salaries|beton|land|jomi|'
      r'stolen|theft|churi|cori|fraud|consumer|police|thana|gd|fir|murder|threat\w*|humki|assault|beating|'
      r'bhoronposhon|denmohor|talaq)\b|'
      r'আইনজীবী|উকিল|আদালত|লিগ্যাল এইড|১৬৬৯৯|গ্রেফতার|জামিন|রিমান্ড|বেতন|মজুরি|চাকরি|জমি|দখল|মারধর|হুমকি|চুরি|'
      r'ছিনতাই|ওষুধ|ভোক্তা|খোরপোষ|দেনমোহর|তালাক|পুলিশ|থানা|জিডি|এজাহার|মামলা');

  static final RegExp _greetingStart =
      RegExp(r'^(?:hi|hello|hey|hiya|yo|salam|assalamu\s*alaikum|halo|হ্যালো|হাই|সালাম)(?:\s|$)');
  static final RegExp _howAreYou = RegExp(
      r'\b(?:how\s+are\s+(?:you|u)|how\s+do\s+you\s+do|how\s+is\s+it\s+going|hows\s+it\s+going|whats\s+up|'
      r'good\s+(?:morning|afternoon|evening|night)|kemon\s+(?:achen|acho|achos|asen|aso)|ki\s+(?:khobor|obostha))\b|'
      r'কেমন\s+(?:আছেন|আছো|আছিস)|কি\s+(?:খবর|অবস্থা)|কী\s+(?:খবর|অবস্থা)|শুভ\s+(?:সকাল|দুপুর|সন্ধ্যা|রাত্রি)');

  static bool _isGreeting(String t) =>
      _howAreYou.hasMatch(t) || (_greetingStart.hasMatch(t) && t.split(' ').length <= 7);

  static final RegExp _capability = RegExp(
      r'\b(?:what\s+can\s+you\s+(?:do|provide)|what\s+do\s+you\s+do|what\s+are\s+you|who\s+are\s+you|'
      r'how\s+can\s+you\s+help|what\s+is\s+mylaws|tell\s+me\s+about\s+yourself|^help(?:\s+me)?$|'
      r'what\s+are\s+your\s+(?:services|features|capabilities)|ki\s+korte\s+par(?:o|en)|ki\s+sahajjo|kaj\s+ki|apni\s+ke|tumi\s+ke)\b|'
      r'^(?:সাহায্য|সহায়তা|সহায়তা)$|কী\s*করতে\s*পার|কি\s*করতে\s*পার|কীভাবে\s*সাহায্য|কিভাবে\s*সাহায্য|'
      r'কাজ\s*(?:কী|কি)|তুমি\s+কে|আপনি\s+কে');

  /// Short messages only: "my husband beats me, what can you do" is a legal question.
  static bool _isCapability(String t) => t.split(' ').length <= 10 && _capability.hasMatch(t);

  static AnswerResponse _smallTalkAnswer(AnswerRequest request, bool isBangla) {
    final meaning = isBangla
        ? 'আমি MyLaws, বাংলাদেশের আইন নিয়ে সহজ ভাষায় তথ্য দিই। আপনার সমস্যাটা একটু খুলে বলুন: কী হয়েছে, কার সাথে, কবে। তাহলে আপনার ফোনে রাখা আইন থেকে উত্তর খুঁজে দেব।'
        : 'I am MyLaws. I explain Bangladesh law in simple words. Tell me a little about your problem: what happened, with whom, and when. Then I will look for the answer in the law pack on your phone.';
    return AnswerResponse(
      schemaVersion: 1,
      answerId: 'offline_${DateTime.now().millisecondsSinceEpoch}',
      caseId: request.caseId ?? 'case_offline',
      turnId: request.turnId ?? 'turn_offline',
      revision: 1,
      engineProvenance: ProcessingEngine.offlineGuided,
      outcome: Outcome.answered,
      status: 'completed',
      sourcePackVersion: _corpusVersion,
      allowedDraftOptions: const [],
      problemSummary: ProblemSummary(
        identifiedIssue: isBangla ? 'আপনার প্রশ্ন লিখুন' : 'Tell me your problem',
        understanding: '',
        additionalInfoNeeded: const [],
      ),
      plainLanguageExplanation: PlainLanguageExplanation(
        heading: null,
        meaning: meaning,
        userRightsAndOptions: const [],
        whatToDoNext: '',
      ),
      explanation: const [],
      checklist: const [],
      userFacts: const [],
      limitations: const [],
    );
  }

  static Future<AnswerResponse> _answer(AnswerRequest request, {required bool contextRetry}) async {
    final userMessage = request.originalMessage.trim();
    final lower = userMessage.toLowerCase();
    // A language asked for explicitly (Translate) wins; otherwise the question's own language.
    final isBangla = switch (request.answerLanguage) {
      'bn' => true,
      'en' => false,
      _ => answerIsBangla(userMessage, request.language),
    };
    if (_corpusVersion.isEmpty) await _loadCorpusVersion();

    // Never log the citizen's words (AGENTS.md); length and language only.
    AppLogger.i(
        'OfflineLegalInferenceEngine answering offline (${userMessage.length} chars, isBangla: $isBangla)');

    // 0. The verified offline bank first (Phase D2): a matched answer written and checked online, at this
    // corpus version. Inside a guided flow, follow-ups ("what papers?") get the flow's verified follow-up.
    // Reset per answer, so a guide answer never reports the previous bank answer's model outcome.
    lastBankAdaptOutcome = 'no_bank_match';
    lastGuideOutcome = '';
    final userTurns = request.conversationHistory
        .where((t) => t['role'] == 'user')
        .map((t) => t['content'] ?? '')
        .where((t) => t.trim().isNotEmpty)
        .toList();
    // The app's history already ends with this message; only earlier turns count as context.
    if (userTurns.isNotEmpty && userTurns.last.trim() == userMessage) userTurns.removeLast();
    if (!contextRetry && isSmallTalk(userMessage)) {
      lastGuideOutcome = 'small_talk';
      return _smallTalkAnswer(request, isBangla);
    }
    final bank = OfflineBank.instance;
    if (bank != null) {
      final hit = bank.lookup(userMessage, isBangla: isBangla, activeFlow: bank.flowFromHistory(userTurns));
      if (hit != null) {
        // A bank answer was checked against its own question. Check it again against this citizen's question
        // (e.g. a husband asking about his wife's dower must not get the wife's answer); if it fails, the
        // rule-based guide answers instead.
        final problems = _bankMeaningProblems(hit, userMessage, isBangla, userTurns);
        if (problems.isEmpty) return _fromBank(request, hit, isBangla, userTurns);
        lastBankAdaptOutcome = 'bank_answer_${problems.first.kind.wire}';
        AppLogger.perf('offline_bank_skipped intent=${hit.intentId} reason=${problems.first.kind.wire}');
      }
    }

    // 1. Detect Category & Situational Intent
    String category = 'general';
    List<String> sourceIds = [];
    String identifiedIssue;
    String explanationMeaning;
    String whatToDoNext;
    List<ChecklistStep> checklist = [];
    List<String> allowedDraftOptions = [];

    // --- Scenario A: Labour & Wage Grievances ---
    final isLabour = [
      'বেতন',
      'মজুরি',
      'বকেয়া',
      'ছাঁটাই',
      'বরখাস্ত',
      'অব্যাহতি',
      'চাকরি',
      'beton',
      'salary',
      'mojuri',
      'bokeya',
      'chatai',
      'borkhasto',
      'wage',
      'fired',
      'terminated',
      'labour',
      'dife',
    ].any((k) => _hasKeyword(lower, k)) || isBanglishUnpaidWages(userMessage);

    // --- Scenario B: Theft, Lost Valuables & Police GD ---
    final isTheftOrLost = [
      'চুরি',
      'ছিনতাই',
      'হারিয়ে',
      'হারানো',
      'নিখোঁজ',
      'মানিব্যাগ',
      'মানি ব্যাগ',
      'টাকা চুরি',
      'পকেটমার',
      'churi',
      'harie',
      'harano',
      'money bag',
      'wallet',
      'stolen',
      'theft',
      'lost',
      'snatched',
      'pocketmar',
    ].any((k) => _hasKeyword(lower, k));

    // --- Scenario C: Consumer Protection & E-Commerce Disputes ---
    final isConsumer = [
      'মেয়াদোত্তীর্ণ',
      'ভেজাল',
      'ওজনে কম',
      'নকল পণ্য',
      'প্রতারণা',
      'রিফান্ড দেয়নি',
      'রিফান্ড পাইনি',
      'টাকা ফেরত',
      'ভোক্তা',
      'defective',
      'fake',
      'expired',
      'refund',
      'dncrp',
      'daraz',
      'ecommerce',
      'cheat',
    ].any((k) => _hasKeyword(lower, k));

    // --- Scenario D: Cyber Harassment & Digital Blackmail ---
    final isCyber = [
      'ব্ল্যাকমেইল',
      'হুমকি',
      'চাঁদাবাজি',
      'ছবি ফাঁস',
      'আইডি হ্যাক',
      'সাইবার',
      'হোয়াটসঅ্যাপ',
      'ফেসবুক',
      'blackmail',
      'threat',
      'extortion',
      'leak',
      'cyber',
      'facebook',
      'whatsapp',
      'hack',
    ].any((k) => _hasKeyword(lower, k));

    // --- Scenario E: Land & Property Disputes ---
    final isProperty = [
      'জমি',
      'দলিল',
      'দখল',
      'বেদখল',
      'সীমানা',
      'উচ্ছেদ',
      'নামজারি',
      'খারিজ',
      'খতিয়ান',
      'jomi',
      'dalil',
      'dokhol',
      'bedokhol',
      'land',
      'boundary',
      'property',
      'khotiyan',
    ].any((k) => _hasKeyword(lower, k));

    // --- Scenario F: Administrative Procedures (No court draft needed) ---
    final isAdministrative = [
      'ড্রাইভিং',
      'লাইসেন্স',
      'বিআরটিএ',
      'পাসপোর্ট',
      'ট্রেড লাইসেন্স',
      'driving',
      'license',
      'brta',
      'passport',
      'trade license',
    ].any((k) => _hasKeyword(lower, k));

    // --- Scenario G: Personal Family Distress & Domestic Emotional Crisis ---
    // A family word alone ("বাবা", or the "মা" inside "আমার") is not distress: it needs a distress cue too,
    // and a message describing violence never gets this reply (it goes to the law and, if urgent, 999).
    final mentionsFamily = [
      'আব্বু',
      'আম্মু',
      'বাবা',
      'বাবার',
      'মায়ের',
      'বাবা-মা',
      'abbu',
      'ammu',
      'baba',
      'parents',
    ].any((k) => _hasKeyword(lower, k)) || RegExp(r'(^|\s)মা(\s|$|[,।?!])').hasMatch(lower);
    final mentionsDistress = [
      'ঝগড়া',
      'জঘড়া',
      'রাগ করে চলে',
      'চলে গেছে',
      'ভয় লাগছে',
      'কান্না পাচ্ছে',
      'কান্না পাওয়া',
      'একা একা লাগছে',
      'jogra',
      'jhogra',
      'cole geche',
      'chole geche',
      'fighting',
      'scared',
    ].any((k) => _hasKeyword(lower, k));
    final isFamilyDistress =
        mentionsFamily && mentionsDistress && !EmergencyDetector.describesViolence(userMessage);

    // --- Scenario H: Tenant Rights & House Rent Control ---
    final isTenantOrRent = [
      'ভাড়াটিয়া',
      'ভাড়াটিয়ার',
      'ভাড়াতিয়া',
      'বাড়ি ভাড়া',
      'বাড়ি ভাড়া',
      'বাড়িওয়ালা',
      'বাড়িওয়ালা',
      'উচ্ছেদ',
      'ভাড়ার রসিদ',
      'ভাড়া রসিদ',
      'গ্যাস কেটে',
      'বিদ্যুৎ কেটে',
      'পানি কেটে',
      'tenant',
      'tenancy',
      'landlord',
      'rent',
      'rental',
      'eviction',
      'evict',
      'premises',
    ].any((k) => _hasKeyword(lower, k));

    // --- Scenario I: Dower, Maintenance & Family Court ---
    final isFamilyCourt = [
      'দেনমোহর',
      'ভরণপোষণ',
      'খোরপোশ',
      'তালাক',
      'ডিভোর্স',
      'স্ত্রীকে খরচ',
      'বাচ্চার খরচ',
      'dower',
      'mahr',
      'maintenance',
      'divorce',
      'talaq',
      'child support',
    ].any((k) => _hasKeyword(lower, k));

    // --- Scenario J: Cheque Dishonour & Financial Recovery ---
    final isCheque = [
      'চেক',
      'চেকের',
      'বাউন্স',
      'ডিজঅনার',
      'dishonour',
      'dishonor',
      'bounce',
      'cheque',
      'check',
      '১৩৮',
      '138',
    ].any((k) => _hasKeyword(lower, k));

    // Tier 7-14 Specialty Bypass: Route specialized statutory queries directly to
    // BM25F + Bangla Stemmer + Neighbor Graph RAG across 115 Acts / 1,736 provisions
    final preferDynamicTier14 = [
      'গ্রেপ্তার',
      'গ্রেফতার',
      'রিমান্ড',
      'হাজত',
      'শোন অ্যারেস্ট',
      'arrest',
      'remand',
      '৪৬এ',
      '46a',
      'জুয়া',
      'বেটিং',
      'ক্যাসিনো',
      'gambling',
      'betting',
      'ব্যক্তিগত তথ্য',
      'ডেটা সুরক্ষা',
      'data protection',
      'আমানত সুরক্ষা',
      'ব্যাংক দেউলিয়া',
      'deposit protection',
      'ভুল চিকিৎসা',
      'মেডিকেল',
      'bmdc',
      'অ্যাসিড',
      'এসিড',
      'acid',
      'দ্রুত বিচার',
      'মোবাইল কোর্ট',
      'খাদ্য মজুত',
      'চাল মজুত',
      'লিগ্যাল এইড',
      'মেডিয়েশন',
      'mediation',
      'কাস্টমস',
      'মানি লন্ডারিং',
      'হুন্ডি',
      'আয়কর',
      'ভ্যাট',
      'মাতৃত্ব',
      'wppf',
      'লভ্যাংশ',
      'সংবিধান',
      'মৌলিক অধিকার',
      'রিট',
      'ভয়েস ক্লোন',
      'কল রেকর্ড',
      '১০ সিম',
      'neir',
      '১৬১৬১',
    ].any((k) => _hasKeyword(lower, k));

    // Topic replies. The opener and steps are plain, practical text; every legal rule shown comes from the
    // bundled corpus records of sourceIds (_lawNotes), so nothing here states law the corpus does not hold.
    // Numbers in steps are verified helplines or deadlines in the cited sections
    // (tests/offline_templates_grounding.test.ts checks this against the corpus).
    if (!preferDynamicTier14 && isLabour) {
      category = 'work';
      sourceIds = ['labour-123', 'labour-124a', 'labour-132'];
      identifiedIssue = isBangla ? 'বকেয়া মজুরি (বেতন)' : 'Unpaid wages';

      final hasMonths = RegExp(r'(\d+|[০-৯]+)\s*(মাস|month)').firstMatch(lower);
      final monthStr = hasMonths != null ? hasMonths.group(0)! : '';

      explanationMeaning = (isBangla
              ? (monthStr.isNotEmpty
                  ? 'আপনার $monthStr ধরে বেতন বাকি, এটা সত্যিই কষ্টের। ভালো কথা হলো, আইন এখানে আপনার পক্ষে।'
                  : 'বেতন আটকে থাকাটা সত্যিই কষ্টের। ভালো কথা হলো, আইন এখানে আপনার পক্ষে।')
              : (monthStr.isNotEmpty
                  ? "$monthStr of unpaid wages is really hard. The good news: the law is on your side here."
                  : "Not getting paid is really hard. The good news: the law is on your side here.")) +
          _lawNotes(sourceIds, isBangla);

      whatToDoNext = isBangla
          ? 'কাগজপত্র গুছিয়ে মালিকের কাছে লিখিতভাবে পাওনা চান। না দিলে DIFE হেল্পলাইন ১৬৩৫৭-এ ফোন করুন।'
          : "Gather your papers and ask your employer for the money in writing. If they don't pay, call the DIFE helpline, 16357.";

      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'নিয়োগপত্র, আইডি কার্ড আর আগের পে-স্লিপ বা ব্যাংক স্টেটমেন্ট গুছিয়ে রাখুন'
              : 'Keep your appointment letter, ID card and past pay slips or bank statements',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'কোন মাসের কত টাকা বাকি লিখে মালিকের কাছে লিখিতভাবে পাওনা চান, একটা কপি রাখুন'
              : 'Write to your employer listing the unpaid months and amounts, and keep a copy',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'না দিলে কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরে (DIFE) আপোষ মীমাংসার আবেদন করুন (হেল্পলাইন ১৬৩৫৭)'
              : 'If not paid, apply to DIFE for conciliation (helpline 16357)',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-4',
          text: isBangla
              ? 'তাতেও না হলে শ্রম আদালতে বকেয়া মজুরি আদায়ের আবেদন করুন; দেরি করবেন না, আইনে সময়সীমা আছে'
              : "Still unpaid? Apply to the Labour Court to recover the wages; don't wait, there is a time limit",
          completed: false,
        ),
      ];
      allowedDraftOptions = ['dife'];
    } else if (!preferDynamicTier14 && isTheftOrLost) {
      category = 'threats';
      sourceIds = ['penal-379', 'police-44-gd', 'crpc-155'];
      identifiedIssue = isBangla ? 'মানিব্যাগ বা জিনিস চুরি/হারানো' : 'Wallet or belongings stolen or lost';
      explanationMeaning = (isBangla
              ? 'জিনিস হারানো বা চুরি হওয়াটা খুবই অস্বস্তির। আগে কার্ড আর সিম বন্ধ করুন, তারপর থানায় জিডি করুন।'
              : "Losing your things or having them stolen is stressful. First block your cards and SIM, then file a GD at the police station.") +
          _lawNotes(sourceIds, isBangla);
      whatToDoNext = isBangla
          ? 'ব্যাংক আর মোবাইল অপারেটরের হেল্পলাইনে ফোন করে কার্ড ও সিম বন্ধ করুন, তারপর থানায় বা অনলাইনে জিডি করুন।'
          : "Call your bank and mobile operator to block cards and SIM, then file a GD at the police station or online.";
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'ব্যাংক কার্ড আর বিকাশ/নগদ/রকেট অ্যাকাউন্ট তাদের হেল্পলাইনে ফোন করে বন্ধ করুন'
              : 'Call your bank and mobile wallet helplines to block cards and accounts',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'সিম থাকলে মোবাইল অপারেটরের কাস্টমার কেয়ারে ফোন করে বন্ধ করান'
              : "If a SIM was in it, call your operator's customer care to block it",
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'থানায় বা অনলাইন জিডি পোর্টালে কখন, কোথায়, কী কী হারিয়েছে লিখে জিডি করুন'
              : 'File a GD at the police station or online: when, where and what was lost',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-4',
          text: isBangla ? 'জিডির নম্বরসহ কপিটা যত্ন করে রাখুন' : 'Keep the GD copy with its number',
          completed: false,
        ),
      ];
      allowedDraftOptions = ['gd'];
    } else if (!preferDynamicTier14 && isConsumer) {
      category = 'consumer';
      sourceIds = ['consumer-45', 'ecommerce-return-replace-2021', 'ecommerce-refund-escrow-2021', 'consumer-60'];
      identifiedIssue = isBangla ? 'ভোক্তা অধিকার: কেনাকাটায় ঠকা' : 'Consumer rights: cheated on a purchase';
      explanationMeaning = (isBangla
              ? 'টাকা দিয়ে ঠিক জিনিস না পাওয়াটা খুবই বিরক্তিকর। এখানে আপনার অধিকার আছে, আর অভিযোগ করার রাস্তাও সহজ।'
              : "Paying and not getting what you paid for is really annoying. You have rights here, and complaining is simple.") +
          _lawNotes(sourceIds, isBangla);
      whatToDoNext = isBangla
          ? 'রসিদ, চ্যাট আর পণ্যের ছবি রাখুন। ঘটনার ৩০ দিনের মধ্যে ভোক্তা অধিকার অধিদপ্তরে অভিযোগ করুন (হেল্পলাইন ১৬১২১)।'
          : 'Keep the receipt, chats and photos. Complain to the consumer rights directorate within 30 days (helpline 16121).';
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'রসিদ, ডেলিভারি স্লিপ, পণ্যের ছবি আর চ্যাটের স্ক্রিনশট রেখে দিন'
              : 'Keep the receipt, delivery slip, product photos and chat screenshots',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'বিক্রেতাকে লিখিতভাবে ফেরত, বদল বা টাকা ফেরত চান'
              : 'Ask the seller in writing for a return, replacement or refund',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'সমাধান না হলে ঘটনার ৩০ দিনের মধ্যে জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরে লিখিত অভিযোগ দিন (হেল্পলাইন ১৬১২১)'
              : 'If not resolved, complain in writing to the consumer rights directorate within 30 days (helpline 16121)',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-4',
          text: isBangla
              ? 'MyLaws থেকে অভিযোগের খসড়া তৈরি করে নিতে পারেন'
              : 'You can prepare the complaint draft in MyLaws',
          completed: false,
        ),
      ];
      allowedDraftOptions = ['dncrp'];
    } else if (!preferDynamicTier14 && isCyber) {
      category = 'digital';
      sourceIds = ['cyber-prot-25', 'pornography-8', 'penal-383'];
      identifiedIssue = isBangla ? 'অনলাইনে ব্ল্যাকমেইল বা ছবি ফাঁসের হুমকি' : 'Online blackmail or threats to leak photos';
      explanationMeaning = (isBangla
              ? 'এমন হুমকি পেলে ভয় পাওয়াটা স্বাভাবিক। কিন্তু আপনি একা নন, আর এটা আইনে শাস্তিযোগ্য অপরাধ। টাকা পাঠাবেন না।'
              : "It's natural to be scared by a threat like this. You're not alone, and it's a crime under the law. Don't send money.") +
          _lawNotes(sourceIds, isBangla);
      whatToDoNext = isBangla
          ? 'টাকা পাঠাবেন না। চ্যাট আর স্ক্রিনশট রেখে দিন, তারপর থানায় যান। বিপদ মনে হলে ৯৯৯-এ ফোন করুন।'
          : "Don't send money. Save the chats and screenshots, then go to the police. If you feel in danger, call 999.";
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'ভয় পেয়ে টাকা পাঠাবেন না বা কোনো আপস করবেন না'
              : "Don't pay or give in to the threat",
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'সব চ্যাট, অডিও, প্রোফাইল লিংক আর স্ক্রিনশট নিরাপদে রেখে দিন; কিছু ডিলিট করবেন না'
              : "Save every chat, audio, profile link and screenshot; don't delete anything",
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'প্রমাণসহ নিকটস্থ থানায় জিডি বা মামলা করুন; বিপদ মনে হলে ৯৯৯-এ ফোন করুন'
              : 'Take the evidence to the nearest police station and file a GD or case; call 999 if in danger',
          completed: false,
        ),
      ];
      allowedDraftOptions = ['gd'];
    } else if (!preferDynamicTier14 && isCheque) {
      category = 'finance';
      sourceIds = ['ni-138', 'ni-141'];
      identifiedIssue = isBangla ? 'চেক ডিজঅনার' : 'Bounced cheque';
      explanationMeaning = (isBangla
              ? 'চেক ফেরত আসায় চিন্তা হওয়াটাই স্বাভাবিক। এখানে কয়েকটা সময়সীমা আছে, তাই দেরি না করাটাই আসল।'
              : "A bounced cheque is worrying. There are a few deadlines here, so acting quickly matters most.") +
          _lawNotes(sourceIds, isBangla);
      whatToDoNext = isBangla
          ? 'চেক আর ব্যাংকের ফেরত স্লিপ রাখুন। ব্যাংক থেকে জানার ৩০ দিনের মধ্যে চেকদাতাকে লিখিত নোটিশ দিন।'
          : "Keep the cheque and the bank's return slip. Send the drawer a written notice within 30 days of hearing from the bank.";
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'মূল চেক আর ব্যাংকের সই-সিলযুক্ত ফেরত স্লিপ রেখে দিন'
              : "Keep the original cheque and the bank's stamped return slip",
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'ব্যাংক থেকে চেক ফেরতের খবর পাওয়ার ৩০ দিনের মধ্যে চেকদাতাকে লিখিত নোটিশ দিন'
              : 'Within 30 days of hearing from the bank, send the drawer a written notice demanding payment',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'নোটিশ পাঠানোর রসিদ আর প্রাপ্তিস্বীকার (এডি) কার্ড রেখে দিন'
              : 'Keep the posting receipt and acknowledgement card for the notice',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-4',
          text: isBangla
              ? 'নোটিশ পাওয়ার ৩০ দিনের মধ্যে টাকা না দিলে ম্যাজিস্ট্রেট আদালতে মামলা করুন; এরও সময়সীমা আছে'
              : 'If not paid within 30 days of receiving the notice, file a case in the Magistrate court; that has a time limit too',
          completed: false,
        ),
      ];
      allowedDraftOptions = ['magistrate_court'];
    } else if (!preferDynamicTier14 && isProperty) {
      category = 'property';
      sourceIds = ['land-crime-4', 'sat-143', 'sra-54', 'crpc-145'];
      identifiedIssue = isBangla ? 'জমি দখল বা সীমানা বিরোধ' : 'Land grab or boundary dispute';
      explanationMeaning = (isBangla
              ? 'জমি নিয়ে ঝামেলা খুবই চাপের। নিজে হাতে কিছু করতে যাবেন না; কাগজপত্র গুছিয়ে আইনের পথে গেলেই আপনি শক্ত থাকবেন।'
              : "Land disputes are stressful. Don't take matters into your own hands; with your papers in order, the legal route keeps you strong.") +
          _lawNotes(sourceIds, isBangla);
      whatToDoNext = isBangla
          ? 'দলিল, খতিয়ান আর নামজারির কাগজ গুছিয়ে রাখুন। মারামারির আশঙ্কা থাকলে থানায় জানান, আর জমির জন্য আদালতের পথ নিন।'
          : 'Gather your deed, khatian and mutation papers. If violence is likely, tell the police; for the land itself, go to court.';
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'দলিল, খতিয়ান, নামজারির কাগজ আর খাজনার রসিদের কপি গুছিয়ে রাখুন'
              : 'Collect copies of your deed, khatian, mutation papers and land tax receipts',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'নামজারি না থাকলে এসি ল্যান্ড অফিসে নামজারির আবেদন করুন'
              : 'If the mutation is not in your name, apply at the AC Land office',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'মারামারি বা শান্তিভঙ্গের আশঙ্কা থাকলে থানায় জিডি করুন'
              : 'If there is a risk of violence, file a GD at the police station',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-4',
          text: isBangla
              ? 'দখল ঠেকাতে দেওয়ানি আদালতে নিষেধাজ্ঞার মামলা করা যায়; একজন আইনজীবীর সাথে কথা বলুন (টাকা না থাকলে ১৬৬৯৯)'
              : "To stop the encroachment you can seek an injunction in civil court; talk to a lawyer (can't afford one? 16699)",
          completed: false,
        ),
      ];
      allowedDraftOptions = ['civil_court'];
    } else if (!preferDynamicTier14 && isTenantOrRent) {
      category = 'tenant';
      sourceIds = ['rent-control-18', 'premises-rent-19', 'rent-control-13'];
      identifiedIssue = isBangla ? 'বাড়িভাড়া ও উচ্ছেদ' : 'Rent and eviction';
      explanationMeaning = (isBangla
              ? 'বাসা ছাড়ার চাপ বা ভাড়া নিয়ে ঝামেলা খুবই অস্বস্তির। ভাড়াটিয়া হিসেবে আইনে আপনার সুরক্ষা আছে।'
              : "Pressure to leave or rent trouble is stressful. As a tenant, the law protects you.") +
          _lawNotes(sourceIds, isBangla);
      whatToDoNext = isBangla
          ? 'প্রতি মাসের ভাড়ার রসিদ নিন। বাড়িওয়ালা ভাড়া না নিলে ভাড়া নিয়ন্ত্রকের কাছে জমা দেওয়া যায়।'
          : "Get a receipt for every month's rent. If the landlord refuses the rent, you can deposit it with the Rent Controller.";
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'প্রতি মাসে ভাড়ার সই করা রসিদ চেয়ে নিন'
              : 'Ask for a signed receipt for every rent payment',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'বাড়িওয়ালা ভাড়া নিতে না চাইলে ভাড়া নিয়ন্ত্রকের কাছে ভাড়া জমা দিন'
              : 'If the landlord refuses the rent, deposit it with the Rent Controller',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'জোর করে উচ্ছেদের চেষ্টা হলে থানায় জানান আর একজন আইনজীবীর সাথে কথা বলুন (টাকা না থাকলে ১৬৬৯৯)'
              : "If they try to force you out, tell the police and talk to a lawyer (can't afford one? 16699)",
          completed: false,
        ),
      ];
      allowedDraftOptions = ['civil_court'];
    } else if (!preferDynamicTier14 && isFamilyCourt) {
      category = 'family';
      sourceIds = ['family-court-2023-5', 'family-court-2023-6', 'mflo-9'];
      identifiedIssue = isBangla ? 'দেনমোহর ও ভরণপোষণ' : 'Dower and maintenance';
      explanationMeaning = (isBangla
              ? 'দেনমোহর বা ভরণপোষণ না পাওয়াটা খুবই কষ্টের। এগুলো আপনার আইনি অধিকার, আর পারিবারিক আদালতে চাওয়া যায়।'
              : "Not getting dower or maintenance is painful. These are your legal rights, and you can claim them in the Family Court.") +
          _lawNotes(sourceIds, isBangla);
      whatToDoNext = isBangla
          ? 'কাবিননামার কপি আর খরচের হিসাব গুছিয়ে রাখুন। টাকা না থাকলে ১৬৬৯৯-এ ফোন করে সরকারি আইনজীবী চান।'
          : "Keep a copy of the kabinnama and a note of expenses. Can't afford a lawyer? Call 16699.";
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'কাবিননামার (নিকাহনামা) কপি জোগাড় করুন'
              : 'Get a copy of the kabinnama (nikahnama)',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'নিজের ও সন্তানের মাসিক খরচের একটা হিসাব লিখে রাখুন'
              : 'Write down your and your children\'s monthly expenses',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'জেলা লিগ্যাল এইড অফিসে মধ্যস্থতার আবেদন বা পারিবারিক আদালতে মামলা করতে পারেন (টাকা না থাকলে ১৬৬৯৯)'
              : "You can apply for mediation at the district legal aid office or file in the Family Court (can't afford a lawyer? 16699)",
          completed: false,
        ),
      ];
      allowedDraftOptions = ['family_court'];
    } else if (isAdministrative) {
      category = 'administrative';
      sourceIds = []; // No criminal or civil statutes forced!
      identifiedIssue = isBangla
          ? 'নাগরিক প্রশাসনিক সেবা প্রাপ্তির প্রক্রিয়া'
          : 'Citizen Administrative Procedure Roadmap';
      explanationMeaning = isBangla
          ? 'ড্রাইভিং লাইসেন্স বা পাসপোর্ট ইত্যাদি সরকারি সেবা প্রাপ্তি একটি নিয়মিত নাগরিক প্রক্রিয়া। এর জন্য কোনো আদালত বা থানার অনুমতি প্রয়োজন হয় না।\n\n' 'বাংলাদেশ সড়ক পরিবহন কর্তৃপক্ষ (BRTA) অথবা পাসপোর্ট অধিদপ্তর নির্ধারিত অনলাইন পোর্টালে নাগরিকগণ কোনো মধ্যস্বত্বভোগী বা দালাল ছাড়াই সরাসরি আবেদন করতে পারেন। সরকার নির্ধারিত আবেদন ফি ও পরিচয়পত্র জমা দিলে যথাসময়ে সেবা পাওয়া নিশ্চিত হয়।'
          : 'Procuring a driving license or national passport is a standard citizen administrative service requiring direct government application.\n\n' 'Citizens can apply directly via the Bangladesh Road Transport Authority (BRTA) or Department of Immigration and Passports online portals without third-party brokers by paying statutory fees and providing identity proofs.';
      whatToDoNext = isBangla
          ? 'প্রয়োজনীয় জাতীয় পরিচয়পত্র, ছবি ও শিক্ষাগত সনদের ফটোকপি সংগ্রহ করুন এবং সরকারি পোর্টালে অনলাইন আবেদন সম্পন্ন করুন।'
          : 'Assemble NID, passport-size photographs, and certificates, then submit your application on the official government portal.';
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'জাতীয় পরিচয়পত্র (NID), পাসপোর্ট সাইজ ছবি ও প্রযোজ্য ক্ষেত্রে শিক্ষাগত/মেডিকেল সনদ প্রস্তুত রাখুন'
              : 'Assemble national ID card, passport photographs, and relevant medical/educational certificates',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'অফিসিয়াল সার্ভিস পোর্টাল (যেমন bsp.brta.gov.bd)-এ গিয়ে সঠিক তথ্য দিয়ে ফরম পূরণ ও নির্ধারিত ফি জমা দিন'
              : 'Complete online form on the official portal and submit prescribed government fees',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'নির্ধারিত তারিখে প্রয়োজনীয় মূল কাগজপত্রসহ সংশ্লিষ্ট সার্কেল অফিসে উপস্থিত হয়ে বায়োমেট্রিক ও পরীক্ষা সম্পন্ন করুন'
              : 'Attend the designated circle office on the scheduled date for biometric capture and verification',
          completed: false,
        ),
      ];
      allowedDraftOptions = []; // Empty, no court complaint needed!
    } else if (!preferDynamicTier14 && isFamilyDistress) {
      category = 'family_counseling';
      sourceIds = []; // No statutory provisions for personal emotional crisis
      identifiedIssue = isBangla
          ? 'পারিবারিক অশান্তি ও মানসিক সুরক্ষা'
          : 'Family Support & Personal Well-being';
      explanationMeaning = isBangla
          ? 'আপনার মনের অবস্থাটা আমি বুঝতে পারছি, বাসায় বড়দের ঝগড়া করে চলে যাওয়াটা আপনার জন্য খুব ভয়ের এবং কষ্টের। মনে রাখবেন, এতে আপনার কোনো দোষ নেই — বড়দের ঝগড়া বড়দের বিষয়। এখন সবচেয়ে জরুরি হলো আপনি শান্ত থেকে নিরাপদে থাকবেন।\n\n' 'পারিবারিক মনোমালিন্য বা বড়দের ঝগড়ার সময়ে সন্তানের নিজের নিরাপত্তা নিশ্চিত করা এবং শান্ত থাকা সবচেয়ে জরুরি। কোনো আইনি মামলা বা থানার জিডি করার প্রয়োজন নেই; একটু সময় দিলে বড়দের রাগ কমে গেলে উনারাই ফিরে আসবেন ইনশাআল্লাহ। প্রয়োজনে কোনো বিশ্বস্ত আত্মীয় বা সরকারি শিশু সহায়তা নম্বরে কথা বলুন।'
          : 'During domestic disputes, staying safe and remaining calm is the top priority. Please stay calm and safe in your home; remember you are not at fault. Reach out to trusted family members or national child helplines if needed.';
      whatToDoNext = isBangla
          ? 'নিজে নিরাপদে থাকুন, ঘরের দরজা লাগিয়ে শান্ত থাকুন এবং প্রয়োজনে কোনো বিশ্বস্ত আত্মীয় বা ১০৯৮ নম্বরে যোগাযোগ করুন।'
          : 'Stay safe indoors, keep doors locked, and contact a trusted relative or 1098 helpline.';
      checklist = [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'নিজে শান্ত থাকুন, ঘরের দরজা লাগিয়ে নিরাপদে অবস্থান করুন'
              : 'Stay calm and ensure your physical safety indoors',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'বিশ্বস্ত নিকটাত্মীয় (দাদা-দাদি, নানা-নানি, মামা-চাচা) কে ফোন করে পরিস্থিতি জানান'
              : 'Contact a trusted relative or family elder to inform them',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'ভয় বা নিরাপত্তাহীনতা বোধ করলে বিনামূল্যে সরকারি শিশু সহায়তা হেল্পলাইন ১০৯৮ অথবা ৯৯৯-এ কল করুন'
              : 'Dial free child helpline 1098 or 999 if in immediate distress',
          completed: false,
        ),
      ];
      allowedDraftOptions = []; // Strictly empty!
    } else {
      // Dynamic On-Device Statutory RAG Synthesis (BM25F + Bangla Stemmer + Neighbor Graph across 115 Acts)
      final matchedProvisions =
          LegalProvisionsCatalog.searchProvisions(userMessage, limit: 3);

      if (matchedProvisions.isNotEmpty) {
        final primary = matchedProvisions.first;
        category = primary.categories.isNotEmpty ? primary.categories.first : 'statute';
        sourceIds = matchedProvisions.map((p) => p.id).toList();

        final actBn = primary.actNameBn ?? primary.title;
        final actEn = primary.actNameEn ?? (primary.titleEn ?? primary.title);
        final secBn = primary.getSection(true);
        final secEn = primary.getSection(false);

        identifiedIssue = isBangla
            ? '$actBn ($secBn) অনুযায়ী আইনি প্রতিকার ও নাগরিক সুরক্ষা'
            : 'Legal Rights & Remedies under $actEn ($secEn)';

        final digestBn = primary.modelDigestBn ?? '';
        final digestEn = primary.modelDigestEn ?? '';
        final plainExp = isBangla
            ? (primary.plainExplanation ?? (digestBn.isNotEmpty ? digestBn : primary.originalText))
            : (primary.plainExplanationEn ?? (digestEn.isNotEmpty ? digestEn : primary.plainExplanation ?? primary.originalText));
        final caution = isBangla
            ? (primary.cautionBn ?? '')
            : (primary.cautionEn ?? primary.cautionBn ?? '');
        final forum = primary.forum ?? '';
        final deadline = primary.deadline ?? '';

        final explanationBuffer = StringBuffer(isBangla
            ? 'আপনার সমস্যাটি আমরা গুরুত্বসহকারে পর্যালোচনা করেছি। এ বিষয়ে আপনি আইনিভাবে একা নন — **$actBn ($secBn)** অনুযায়ী আপনার সুনির্দিষ্ট আইনি সুরক্ষা ও প্রতিকারের ব্যবস্থা রয়েছে:\n\n$plainExp'
            : 'We have reviewed your situation under Bangladesh statutory law. Rest assured, **$actEn ($secEn)** provides clear legal safeguards and remedies:\n\n$plainExp');

        if (forum.isNotEmpty || deadline.isNotEmpty) {
          explanationBuffer.write('\n\n');
          if (isBangla) {
            if (forum.isNotEmpty) {
              explanationBuffer.write('**উপযুক্ত কর্তৃপক্ষ / ফোরাম:** $forum');
            }
            if (deadline.isNotEmpty) {
              if (forum.isNotEmpty) explanationBuffer.write(' • ');
              explanationBuffer.write('**গুরুত্বপূর্ণ সময়সীমা:** $deadline');
            }
          } else {
            if (forum.isNotEmpty) {
              explanationBuffer.write('**Competent Forum:** $forum');
            }
            if (deadline.isNotEmpty) {
              if (forum.isNotEmpty) explanationBuffer.write(' • ');
              explanationBuffer.write('**Key Deadline:** $deadline');
            }
          }
        }

        if (caution.isNotEmpty) {
          explanationBuffer.write('\n\n');
          explanationBuffer.write(isBangla
              ? '**জরুরি সতর্কতা ও করণীয়:** $caution'
              : '**Key Caution & Compliance:** $caution');
        }

        for (int i = 1; i < matchedProvisions.length; i++) {
          final rel = matchedProvisions[i];
          final relAct = rel.getActName(isBangla);
          final relSec = rel.getSection(isBangla);
          final relSummary = isBangla
              ? ((rel.modelDigestBn?.isNotEmpty == true ? rel.modelDigestBn! : rel.plainExplanation) ?? '')
              : ((rel.modelDigestEn?.isNotEmpty == true ? rel.modelDigestEn! : rel.plainExplanationEn ?? rel.plainExplanation) ?? '');
          if (relSummary.isNotEmpty) {
            explanationBuffer.write('\n\n');
            explanationBuffer.write(isBangla
                ? '**সম্পূরক আইনি ধারা ($relAct — $relSec):** $relSummary'
                : '**Related Statutory Provision ($relAct — $relSec):** $relSummary');
          }
        }
        explanationMeaning = explanationBuffer.toString();

        whatToDoNext = isBangla
            ? (forum.isNotEmpty
                ? 'সংশ্লিষ্ট সকল কাগজপত্র, রসিদ বা ডিজিটাল প্রমাণ গুছিয়ে রাখুন এবং দেরি না করে $forum বরাবর লিখিত আবেদন বা পদক্ষেপ গ্রহণ করুন।'
                : 'ঘটনা সংক্রান্ত যাবতীয় প্রমাণ (লেনদেনের রসিদ, চ্যাট/মেসেজ, চুক্তিপত্র বা নোটিশ) সুরক্ষিত রাখুন এবং দ্রুত সংশ্লিষ্ট দপ্তর বা আদালতে লিখিত আবেদন করুন।')
            : (forum.isNotEmpty
                ? 'Preserve all relevant documents and digital evidence, and submit your formal complaint or application to $forum without delay.'
                : 'Secure all evidentiary records (receipts, communications, agreements, or legal notices) and lodge a formal petition with the competent authority.');

        checklist = [
          ChecklistStep(
            id: 'step-1',
            text: isBangla
                ? 'ঘটনার তারিখ, সময় ও বিবরণসহ যাবতীয় লিখিত বা ডিজিটাল প্রমাণ (রসিদ, স্ক্রিনশট, চুক্তিপত্র বা মেডিকেল/ব্যাংক রেকর্ড) নিরাপদে সংরক্ষণ করুন'
                : 'Collect and preserve all relevant documentary and digital evidence with dates and timestamps',
            completed: false,
          ),
          ChecklistStep(
            id: 'step-2',
            text: isBangla
                ? (forum.isNotEmpty
                    ? '$actBn ($secBn) উল্লেখ করে $forum বরাবর লিখিত আবেদন বা সংবিধিবদ্ধ নোটিশ প্রেরণ করুন'
                    : 'আইন অনুযায়ী প্রতিপক্ষকে রেজিস্টার্ড ডাকযোগে অথবা সরাসরি সংবিধিবদ্ধ লিগ্যাল নোটিশ বা লিখিত আবেদন পাঠান')
                : (forum.isNotEmpty
                    ? 'Submit a written petition or statutory notice before $forum citing $actEn ($secEn)'
                    : 'Serve a formal statutory notice or written petition to the opposing party/authority as required by law'),
            completed: false,
          ),
          ChecklistStep(
            id: 'step-3',
            text: isBangla
                ? 'সমাধান না হলে অথবা আর্থিক অসচ্ছলতায় বিনামূল্যে আইনি সহায়তার জন্য জাতীয় হেল্পলাইন ১৬৬৯৯-এ কল করুন বা বিজ্ঞ আদালতে আবেদন করুন'
                : 'Institute formal proceedings before the competent court/tribunal, or call NLASO toll-free helpline 16699 for free legal aid',
            completed: false,
          ),
        ];

        final primaryId = primary.id.toLowerCase();
        final cats = primary.categories.map((c) => c.toLowerCase()).toSet();
        if (primaryId.contains('const-') ||
            primaryId.contains('legalaid') ||
            primaryId.contains('legal-aid') ||
            primaryId.contains('nhrc') ||
            primaryId.contains('dpdp') ||
            primaryId.contains('dep-protect')) {
          allowedDraftOptions = [];
        } else if (primaryId.contains('gd') ||
            primaryId.contains('police') ||
            primaryId.contains('theft') ||
            primaryId.contains('crpc-') ||
            primaryId.contains('acid') ||
            primaryId.contains('cyber') ||
            cats.contains('threats') ||
            cats.contains('digital')) {
          allowedDraftOptions = ['gd'];
        } else if (primaryId.contains('dncrp') ||
            primaryId.contains('consumer') ||
            primaryId.contains('ecommerce') ||
            cats.contains('consumer')) {
          allowedDraftOptions = ['dncrp'];
        } else if (primaryId.contains('labour') ||
            primaryId.contains('wage') ||
            primaryId.contains('dife') ||
            cats.contains('work')) {
          allowedDraftOptions = ['dife'];
        } else if (primaryId.contains('family') ||
            primaryId.contains('dower') ||
            primaryId.contains('dowry') ||
            cats.contains('family')) {
          allowedDraftOptions = ['family_court'];
        } else if (primaryId.contains('sat') ||
            primaryId.contains('land') ||
            primaryId.contains('rent') ||
            primaryId.contains('easement') ||
            cats.contains('land')) {
          allowedDraftOptions = ['civil_court'];
        } else if (primaryId.contains('ni-act') ||
            primaryId.startsWith('ni-') ||
            primaryId.contains('cheque') ||
            primaryId.contains('penal-420')) {
          allowedDraftOptions = ['magistrate_court'];
        } else {
          allowedDraftOptions = ['gd'];
        }
      } else {
        // General Informational Fallback (only if zero provisions matched)
        category = 'rights';
        sourceIds = [];
        identifiedIssue = isBangla
            ? 'নাগরিক আইনি তথ্য ও সরকারি আইনি সহায়তা'
            : 'Citizen Legal Guidance & Government Legal Aid';
        explanationMeaning = isBangla
            ? 'আপনার পরিস্থিতি পর্যালোচনা করে প্রাসঙ্গিক আইনি অধিকার ও সহায়তার দিকনির্দেশনা নিচে তুলে ধরা হলো।\n\n' 'বাংলাদেশের সংবিধিবদ্ধ আইন অনুযায়ী প্রতিটি নাগরিকের আইনি অধিকার সুরক্ষা ও আদালতে বিচার পাওয়ার সমান সুযোগ রয়েছে। অসহায় বা অসচ্ছল নাগরিকগণের জন্য সরকারের জাতীয় আইনগত সহায়তা প্রদান সংস্থা (NLASO) সরকারি খরচে সম্পূর্ণ বিনামূল্যে আইনজীবী নিয়োগ ও আইনি পরামর্শ দিয়ে থাকে।'
            : 'Under Bangladesh law, every citizen is entitled to equal protection under the law and fair access to justice. The National Legal Aid Services Organization (NLASO) offers free legal counsel and government-funded representation for eligible citizens.';
        whatToDoNext = isBangla
            ? 'আপনার নথিপত্র গুছিয়ে রাখুন এবং প্রয়োজনে সরকারি হেল্পলাইন ১৬৬৯৯-এ কল করে বিস্তারিত আইনি সহায়তা গ্রহণ করুন।'
            : 'Gather your documents and consult the national toll-free legal aid hotline at 16699.';
        checklist = [
          ChecklistStep(
            id: 'step-1',
            text: isBangla
                ? 'ঘটনাক্রম এবং প্রাসঙ্গিক কাগজপত্র গুছিয়ে একটি সংক্ষিপ্ত বিবরণী তৈরি করুন'
                : 'Organize relevant documents and write down a chronological timeline of events',
            completed: false,
          ),
          ChecklistStep(
            id: 'step-2',
            text: isBangla
                ? 'সরকারি টোল-ফ্রি জাতীয় আইনি সহায়তা হেল্পলাইন ১৬৬৯৯-এ ফোন করে প্রাথমিক পরামর্শ গ্রহণ করুন'
                : 'Dial government toll-free legal aid hotline 16699 for immediate counseling',
            completed: false,
          ),
          ChecklistStep(
            id: 'step-3',
            text: isBangla
                ? 'প্রয়োজনে নিকটস্থ জেলা জজ আদালত ভবনে অবস্থিত জেলা লিগ্যাল এইড অফিসে যোগাযোগ করুন'
                : 'Visit the District Legal Aid Office located in your District Court building if legal representation is needed',
            completed: false,
          ),
        ];
        allowedDraftOptions = [];
      }
    }

    // Last safety net (Phase D3 hand-check): the guide's fixed text gets the same meaning check as every other
    // offline answer, against this question and the earlier turns. If it fails (the other party's answer, law
    // about a different problem), the app says plainly that it has no reliable offline answer.
    final guideProblems = OfflineMeaningValidator.check(
      answer: [explanationMeaning, whatToDoNext, ...checklist.map((s) => s.text)].join('\n'),
      question: userMessage,
      isBangla: isBangla,
      history: userTurns,
      sources: [
        for (final r in sourceIds.map(LegalProvisionsCatalog.getBundledById).whereType<SourceRecord>())
          MeaningSource(r.id, r.groundingText),
      ],
    );
    // A short follow-up ("but my uncle wants to take it") carries no topic of its own: read it together with
    // the previous question once, before giving up.
    if (!contextRetry && userTurns.isNotEmpty && (guideProblems.isNotEmpty || (category == 'rights' && sourceIds.isEmpty))) {
      final retry = await _answer(
        AnswerRequest(
          requestId: request.requestId,
          idempotencyKey: request.idempotencyKey,
          caseId: request.caseId,
          turnId: request.turnId,
          parentRevision: request.parentRevision,
          originalMessage: '${userTurns.last} $userMessage',
          language: request.language,
          answerLanguage: request.answerLanguage,
          facts: request.facts,
          conversationHistory: request.conversationHistory,
          location: request.location,
          date: request.date,
          recordHistory: request.recordHistory,
          requestedMode: request.requestedMode,
        ),
        contextRetry: true,
      );
      if (!lastGuideOutcome.startsWith('replaced_') && retry.explanation.isNotEmpty) return retry;
      lastGuideOutcome = '';
    }
    if (guideProblems.isNotEmpty) {
      lastGuideOutcome = 'replaced_${guideProblems.first.kind.wire}';
      AppLogger.perf('offline_guide_replaced reason=${guideProblems.first.kind.wire}');
      category = 'rights';
      sourceIds = [];
      identifiedIssue = isBangla ? 'অফলাইনে যাচাই করা উত্তর নেই' : 'No reliable offline answer';
      explanationMeaning = isBangla
          ? 'দুঃখিত, এই প্রশ্নের নির্ভরযোগ্য উত্তর আপনার ফোনে রাখা আইন ভাণ্ডারে খুঁজে পাইনি। ভুল তথ্য দেওয়ার চেয়ে না বলাই নিরাপদ। ইন্টারনেট পেলে আবার জিজ্ঞেস করুন, অথবা সরকারি বিনামূল্যের আইনি সহায়তার হেল্পলাইন ১৬৬৯৯-এ কল করুন।'
          : 'Sorry, I could not find a reliable answer to this in the law pack on your phone, and it is safer not to guess. Ask again when you are online, or call the free government legal aid helpline 16699.';
      whatToDoNext = isBangla
          ? 'ইন্টারনেট পেলে আবার জিজ্ঞেস করুন, অথবা ১৬৬৯৯-এ কল করুন।'
          : 'Ask again when you are online, or call 16699.';
      checklist = _legalAidSteps(isBangla);
      allowedDraftOptions = [];
    }

    // Immediate danger: 999 comes first, as on the website (src/lib/emergency.ts).
    checklist = EmergencyDetector.withEmergencyStep(checklist, userMessage, isBangla);
    if (EmergencyDetector.isImmediateDanger(userMessage)) {
      final step = EmergencyDetector.emergencyStep(isBangla).text;
      if (!whatToDoNext.startsWith(step)) whatToDoNext = '$step $whatToDoNext';
    }

    // Phase D3: the on-device model only adapts a verified bank answer (see _fromBank); it never writes the
    // rule-based guide's text from provisions. With no bank match the guide's fixed text is shown as it is.
    var provenance = ProcessingEngine.offlineGuided;
    final rt = request.requestedMode == _translateMode ? null : localRuntime;
    if (modelWritesGuide && rt != null && rt.isReady && sourceIds.isNotEmpty && guideProblems.isEmpty) {
      stage.value = OfflineStage.writing;
      final sources = sourceIds
          .map(LegalProvisionsCatalog.getBundledById)
          .whereType<SourceRecord>()
          .map((r) => GroundingSource.fromRecord(r, isBangla: isBangla))
          .toList();
      final watch = Stopwatch()..start();
      final written = await composerFor(rt).compose(
        question: userMessage,
        isBangla: isBangla,
        sources: sources,
        history: userTurns,
      );
      lastGuideOutcome = written != null ? 'model_passed' : 'model_rejected';
      AppLogger.perf('offline_guide_model outcome=$lastGuideOutcome ms=${watch.elapsedMilliseconds}');
      if (written != null) {
        // The cited sections stay in the sources panel; repeating them under the model's words doubles the answer.
        explanationMeaning = written;
        provenance = ProcessingEngine.offlineModel;
      }
    }

    final claims = sourceIds.map((id) {
      final record = LegalProvisionsCatalog.getById(id);
      final text = record != null
          ? (isBangla
              ? '${record.actNameBn} — ${record.section}: ${record.plainExplanation}'
              : '${record.actNameEn} — ${record.section}: ${record.plainExplanationEn}')
          : 'Statutory provision under Bangladesh Code ($id)';
      return Claim(text: text, sourceIds: [id]);
    }).toList();

    return AnswerResponse(
      schemaVersion: 1,
      answerId: 'offline_${DateTime.now().millisecondsSinceEpoch}',
      caseId: request.caseId ?? 'case_offline',
      turnId: request.turnId ?? 'turn_offline',
      revision: 1,
      // Honest provenance: offlineModel only when the on-device model's validated text is shown.
      engineProvenance: provenance,
      outcome: Outcome.answered,
      status: 'completed',
      sourcePackVersion: _corpusVersion,
      allowedDraftOptions: allowedDraftOptions,
      problemSummary: ProblemSummary(
        identifiedIssue: identifiedIssue,
        understanding: '', // Empty string to prevent duplicate header card; empathy is in explanation.meaning
        additionalInfoNeeded: const [],
      ),
      plainLanguageExplanation: PlainLanguageExplanation(
        heading: null, // Null to prevent duplicate heading below header
        meaning: explanationMeaning,
        userRightsAndOptions: const [], // Rights are integrated directly in explanation.meaning markdown
        whatToDoNext: whatToDoNext,
      ),
      explanation: claims,
      checklist: checklist,
      userFacts: [
        Fact(
          fieldId: 'dispute_category',
          value: category,
          status: FactStatus.inferred,
          originalText: userMessage,
        ),
      ],
      limitations: [
        if (provenance == ProcessingEngine.offlineModel)
          isBangla
              ? 'এই ব্যাখ্যাটি ইন্টারনেট ছাড়া, আপনার ফোনের এআই মডেল আপনার ফোনে রাখা আইন ভাণ্ডারের ধারাগুলো থেকে সহজ ভাষায় লিখেছে; এর প্রতিটি সংখ্যা ভাণ্ডারের সাথে মিলিয়ে দেখা হয়েছে। নিচের আইনের কথাগুলো ভাণ্ডারের সরকারি পাঠ থেকে নেওয়া।'
              : 'This explanation was written offline by the AI model on your phone from the bundled law pack; every number in it was checked against the pack. The legal points below come from the pack\'s official text.'
        else
          isBangla
            ? 'এই উত্তরটি ইন্টারনেট ছাড়া, আপনার ফোনে রাখা আইন ভাণ্ডার থেকে নিয়মভিত্তিকভাবে তৈরি (কোনো এআই নয়)। আইনের কথাগুলো ভাণ্ডারের সরকারি পাঠ থেকে নেওয়া।'
            : 'Made offline on your phone from the bundled law pack, by fixed rules (no AI). The legal points come from the pack\'s official text.',
      ],
    );
  }

  /// Why the last offline answer used the bank answer instead of the model's (benchmark only; no user text).
  static String lastBankAdaptOutcome = '';

  /// '' when the rule-based guide's text was shown; 'replaced_<kind>' when it failed the meaning check and the
  /// honest "no reliable offline answer" text was shown instead (benchmark only; no user text).
  static String lastGuideOutcome = '';

  /// The general steps when there is no specific offline answer: write it down, call 16699, the legal aid office.
  static List<ChecklistStep> _legalAidSteps(bool isBangla) => [
        ChecklistStep(
          id: 'step-1',
          text: isBangla
              ? 'ঘটনাক্রম এবং প্রাসঙ্গিক কাগজপত্র গুছিয়ে একটি সংক্ষিপ্ত বিবরণী তৈরি করুন'
              : 'Organize relevant documents and write down a chronological timeline of events',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-2',
          text: isBangla
              ? 'সরকারি টোল-ফ্রি জাতীয় আইনি সহায়তা হেল্পলাইন ১৬৬৯৯-এ ফোন করে প্রাথমিক পরামর্শ গ্রহণ করুন'
              : 'Dial government toll-free legal aid hotline 16699 for immediate counseling',
          completed: false,
        ),
        ChecklistStep(
          id: 'step-3',
          text: isBangla
              ? 'প্রয়োজনে নিকটস্থ জেলা জজ আদালত ভবনে অবস্থিত জেলা লিগ্যাল এইড অফিসে যোগাযোগ করুন'
              : 'Visit the District Legal Aid Office located in your District Court building if legal representation is needed',
          completed: false,
        ),
      ];

  /// Meaning problems of a bank answer (understanding, answer and checklist, as shown) read against the
  /// citizen's own question and earlier turns, with the answer's own cited provisions as the sources.
  static List<MeaningProblem> _bankMeaningProblems(
      BankHit hit, String question, bool isBangla, List<String> earlierUserTurns) {
    final a = hit.answer;
    final records =
        a.sourceIds.map(LegalProvisionsCatalog.getBundledById).whereType<SourceRecord>().toList();
    return OfflineMeaningValidator.check(
      answer: [a.understanding, a.answer, ...a.checklist].where((s) => s.trim().isNotEmpty).join('\n'),
      question: question,
      isBangla: isBangla,
      history: earlierUserTurns,
      sources: [for (final r in records) MeaningSource(r.id, r.groundingText)],
    );
  }

  /// A response from a verified bank answer. With a loaded on-device model the model may adapt it to the
  /// question (Phase D3); its text is shown only if every check passes, otherwise the bank answer is.
  static Future<AnswerResponse> _fromBank(
      AnswerRequest request, BankHit hit, bool isBangla, List<String> earlierUserTurns) async {
    final userMessage = request.originalMessage.trim();
    final a = hit.answer;
    final verified = [a.understanding, a.answer].where((s) => s.trim().isNotEmpty).join('\n\n');
    var meaning = verified;
    var provenance = ProcessingEngine.offlineBank;
    lastBankAdaptOutcome = 'no_model';

    final rt = request.requestedMode == _translateMode ? null : localRuntime;
    final watch = Stopwatch()..start();
    if (hit.unansweredFollowUp != null) {
      // No verified answer to this follow-up offline: say so, and repeat the problem's verified answer. The
      // model is not asked, because the material does not answer the question.
      lastBankAdaptOutcome = 'unanswered_follow_up';
      meaning = isBangla
          ? 'এই প্রশ্নের যাচাই করা উত্তর আপনার ফোনে নেই; ইন্টারনেট পেলে আবার জিজ্ঞেস করুন, অথবা ১৬৬৯৯-এ কল করুন। আপনার সমস্যার যাচাই করা উত্তরটি আবার দেওয়া হলো:\n\n$verified'
          : 'There is no verified answer to this question on your phone; ask again when you are online, or call 16699. Here is the verified answer to your problem again:\n\n$verified';
    } else if (rt != null && rt.isReady) {
      stage.value = OfflineStage.writing;
      final sources = a.sourceIds
          .map(LegalProvisionsCatalog.getBundledById)
          .whereType<SourceRecord>()
          .map((r) => GroundingSource.fromRecord(r, isBangla: isBangla))
          .toList();
      final adapted = await composerFor(rt).adapt(
        question: userMessage,
        isBangla: isBangla,
        verifiedAnswer: [verified, ...a.checklist].join('\n'),
        sources: sources,
        history: earlierUserTurns,
      );
      if (adapted != null) {
        meaning = adapted;
        provenance = ProcessingEngine.offlineModel;
        lastBankAdaptOutcome = 'passed';
      } else {
        lastBankAdaptOutcome = GroundedOfflineComposer.lastAdaptRejection;
      }
    }
    // For docs/REAL_PHONE_TEST.md (adb logcat): ids, outcome and time only, never the citizen's words.
    AppLogger.perf('offline_bank_answer intent=${hit.intentId} followUp=${hit.followUpType ?? '-'} '
        'model=$lastBankAdaptOutcome ms=${watch.elapsedMilliseconds}');

    var checklist = <ChecklistStep>[
      for (var i = 0; i < a.checklist.length; i++)
        ChecklistStep(id: 'step-${i + 1}', text: a.checklist[i], completed: false),
    ];
    checklist = EmergencyDetector.withEmergencyStep(checklist, userMessage, isBangla);
    final whatToDoNext =
        EmergencyDetector.isImmediateDanger(userMessage) ? EmergencyDetector.emergencyStep(isBangla).text : '';

    final claims = a.sourceIds.map((id) {
      final record = LegalProvisionsCatalog.getById(id);
      final text = record != null
          ? (isBangla
              ? '${record.actNameBn} — ${record.section}: ${record.plainExplanation}'
              : '${record.actNameEn} — ${record.section}: ${record.plainExplanationEn}')
          : 'Statutory provision under Bangladesh Code ($id)';
      return Claim(text: text, sourceIds: [id]);
    }).toList();

    return AnswerResponse(
      schemaVersion: 1,
      answerId: 'offline_${DateTime.now().millisecondsSinceEpoch}',
      caseId: request.caseId ?? 'case_offline',
      turnId: request.turnId ?? 'turn_offline',
      revision: 1,
      engineProvenance: provenance,
      outcome: Outcome.answered,
      status: 'completed',
      sourcePackVersion: _corpusVersion,
      allowedDraftOptions: hit.drafts,
      guided: OfflineBank.instance?.guidedFor(hit, isBangla: isBangla),
      problemSummary: ProblemSummary(
        identifiedIssue: hit.title,
        understanding: '',
        additionalInfoNeeded: const [],
      ),
      plainLanguageExplanation: PlainLanguageExplanation(
        heading: null,
        meaning: meaning,
        userRightsAndOptions: const [],
        whatToDoNext: whatToDoNext,
      ),
      explanation: claims,
      checklist: checklist,
      userFacts: [
        Fact(fieldId: 'dispute_category', value: hit.category, status: FactStatus.inferred, originalText: userMessage),
        Fact(fieldId: 'offline_bank_intent', value: hit.intentId, status: FactStatus.inferred),
        if (hit.flow != null) Fact(fieldId: 'offline_flow', value: hit.flow!, status: FactStatus.inferred),
      ],
      limitations: [
        if (provenance == ProcessingEngine.offlineModel)
          isBangla
              ? 'ইন্টারনেট ছাড়া আপনার ফোনের এআই একটি যাচাই করা উত্তর আপনার প্রশ্নের মতো করে সাজিয়েছে; প্রতিটি সংখ্যা, ধারা ও অর্থ যাচাই করা হয়েছে। যাচাই করা উত্তরটি অনলাইন সহকারী লিখেছিল; আইনজীবীর পর্যালোচনা এখনো বাকি।'
              : 'The AI on your phone fitted a verified answer to your question, offline; every number, section and meaning was checked. The verified answer was written by the online assistant; a lawyer\'s review is still pending.'
        else
          isBangla
              ? 'এটি ফোনে রাখা একটি যাচাই করা উত্তর (অনলাইন সহকারী লিখেছে, আইনের ধারার সাথে মিলিয়ে দেখা), ইন্টারনেট ছাড়াই দেখানো হচ্ছে। আইনজীবীর পর্যালোচনা এখনো বাকি।'
              : 'A verified answer stored on your phone (written by the online assistant, checked against the law sections), shown without internet. A lawyer\'s review is still pending.',
      ],
    );
  }
}
