/// Grounded offline answer composer (online/offline parity layer).
///
/// STATUS: ready to use, NOT yet wired. The app currently links no on-device LLM runtime, so
/// [OfflineLegalInferenceEngine] answers with its deterministic templates. When a runtime is added
/// (recommended: flutter_gemma + a LiteRT-LM model, see docs/MYLAWS_ARCHITECTURE_AUDIT_2026-12.md),
/// implement [LocalLlmRuntime] and call [GroundedOfflineComposer.compose] with the provisions the
/// offline catalog retrieved. The composer applies the same zero-hallucination contract as the web
/// backend (src/lib/grounding.ts):
///   * the small model may only REPHRASE the retrieved, verified provisions in warm, simple language;
///   * every number it writes (section, days/months/years, taka, %, helpline) must appear in those
///     provisions or in the verified helpline list, otherwise the output is discarded;
///   * on any failure, timeout or validation miss, the caller keeps the deterministic answer.
library;

import '../../../domain/models/source_record.dart';
import 'offline_meaning_validator.dart';

/// Minimal contract for an on-device text generator (llama.cpp, LiteRT-LM, MediaPipe, Gemini Nano …).
abstract class LocalLlmRuntime {
  bool get isReady;

  Future<String> generate({
    required String systemPrompt,
    required String userPrompt,
    int maxTokens = 380,
    double temperature = 0.2,
  });
}

/// One verified provision handed to the model.
class GroundingSource {
  final String id;
  final String actAndSection;
  final String title;
  final String plainExplanation;
  final String? caution;

  const GroundingSource({
    required this.id,
    required this.actAndSection,
    required this.title,
    required this.plainExplanation,
    this.caution,
  });

  /// Built from a bundled corpus record, in the answer's language. Only the record's checked fields are
  /// used, so everything the model may repeat is in the pack.
  factory GroundingSource.fromRecord(SourceRecord r, {required bool isBangla}) {
    final explanation =
        isBangla ? (r.plainExplanation ?? '') : (r.plainExplanationEn ?? r.plainExplanation ?? '');
    final caution = isBangla ? r.cautionBn : (r.cautionEn ?? r.cautionBn);
    return GroundingSource(
      id: r.id,
      actAndSection: '${r.getActName(isBangla)} — ${r.getSection(isBangla)}',
      title: r.getTitle(isBangla),
      plainExplanation: explanation.trim(),
      caution: (caution ?? '').trim().isEmpty ? null : caution!.trim(),
    );
  }

  String get groundingText => '$actAndSection\n$title\n$plainExplanation\n${caution ?? ''}';
}

class OfflinePromptBuilder {
  /// Short on purpose: 0.5B–2B models follow short, concrete rules far better than long ones.
  static String systemPrompt({required bool isBangla}) {
    final lang = isBangla
        ? 'সহজ চলিত বাংলায়, "আপনি" সম্বোধনে'
        : 'simple, warm English';
    return 'You are MyLaws, a kind legal-information helper for people in Bangladesh.\n'
        'Write $lang, in short sentences a school-leaver understands.\n'
        'RULES:\n'
        '1. Use ONLY the facts in SOURCES. Do not add any law, section, deadline, fine or phone number that is not in SOURCES.\n'
        '2. Write every number with ASCII digits, exactly as it appears in SOURCES.\n'
        '3. The person asking is the one who was harmed. A punishment or fine in SOURCES is for the one who broke the law '
        '(the seller, employer, attacker, husband …), never for the person asking: write "the seller can be fined", never "you can be fined".\n'
        '4. Start with one short sentence, in your own words, that shows you understood what happened to the person. '
        'Do not copy the question. Then explain what the law says, naming the act and section once.\n'
        '5. If SOURCES are about a different problem or do not answer the question, say so honestly and suggest calling the free legal aid helpline 16699. Do not explain unrelated laws.\n'
        '6. If someone is in danger, tell them to call 999 first.\n'
        '7. Keep it short: 3 to 5 sentences, at most 80 words. No headings, no lists, no legal jargon.';
  }

  /// Phase D3: the model ADAPTS a verified bank answer to the person's actual question; it does not write
  /// law. Kept short for 2B-class models.
  static String adaptSystemPrompt({required bool isBangla}) {
    final lang = isBangla ? 'সহজ চলিত বাংলায়, "আপনি" সম্বোধনে' : 'simple, warm English';
    return 'You are MyLaws, a kind legal-information helper for people in Bangladesh.\n'
        'You get a VERIFIED ANSWER, the LAW it rests on, and the person\'s QUESTION. Write $lang, in short sentences.\n'
        'RULES:\n'
        '1. Answer the QUESTION using ONLY the VERIFIED ANSWER and the LAW. You may reorder, shorten and make it personal.\n'
        '2. Never add a law, section, number, deadline, fine, office, person or step that is not in VERIFIED ANSWER or LAW.\n'
        '3. Write every number with ASCII digits, exactly as written there.\n'
        '4. The person asking is the one who was harmed. A punishment is for the one who broke the law, never for the person asking.\n'
        '5. Start with one short sentence showing you understood. Do not copy the question.\n'
        '6. If someone is in danger, tell them to call 999 first.\n'
        '7. Keep it short: 3 to 5 sentences, at most 90 words. No headings, no lists.';
  }

  static String adaptUserPrompt({
    required String question,
    required String verifiedAnswer,
    required List<GroundingSource> sources,
    List<String> earlierQuestions = const [],
  }) {
    final b = StringBuffer('VERIFIED ANSWER:\n$verifiedAnswer\n\nLAW:\n');
    for (final s in sources.take(3)) {
      b.writeln('- ${s.actAndSection}: ${s.title}. ${s.plainExplanation}');
    }
    if (earlierQuestions.isNotEmpty) b.writeln('\nEARLIER: ${earlierQuestions.join(' / ')}');
    b.writeln('\nQUESTION: $question');
    b.writeln('\nANSWER:');
    return b.toString();
  }

  static String userPrompt({
    required String question,
    required List<GroundingSource> sources,
  }) {
    final b = StringBuffer('SOURCES:\n');
    for (final s in sources.take(3)) {
      b.writeln('- [${s.id}] ${s.actAndSection}: ${s.title}. ${s.plainExplanation}'
          '${(s.caution ?? '').isNotEmpty ? ' Note: ${s.caution}' : ''}');
    }
    b.writeln('\nQUESTION: $question');
    b.writeln('\nANSWER:');
    return b.toString();
  }
}

/// Dart port of the web backend's claim-level grounding check (src/lib/grounding.ts), simplified for
/// on-device use. Returns the numeric claims in [answer] that are not supported by [groundingTexts].
class OfflineGroundingValidator {
  static const Set<int> verifiedHelplines = {999, 16699, 16357, 16121, 109, 106, 100};

  static const Map<String, int> _bnWords = {
    'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9,
    'দশ': 10, 'বারো': 12, 'পনেরো': 15, 'বিশ': 20, 'পঁচিশ': 25, 'ত্রিশ': 30, 'চল্লিশ': 40,
    'পঞ্চাশ': 50, 'ষাট': 60, 'নব্বই': 90,
  };
  static const Map<String, int> _enWords = {
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8,
    'nine': 9, 'ten': 10, 'twelve': 12, 'fifteen': 15, 'twenty': 20, 'thirty': 30, 'forty': 40,
    'fifty': 50, 'sixty': 60, 'ninety': 90,
  };

  static String normalizeDigits(String input) {
    final b = StringBuffer();
    for (final r in input.runes) {
      if (r >= 0x09E6 && r <= 0x09EF) {
        b.write(r - 0x09E6);
      } else {
        b.writeCharCode(r);
      }
    }
    return b.toString().replaceAllMapped(RegExp(r'(\d),(?=\d{2,3}\b)'), (m) => m.group(1)!);
  }

  static Set<num> collectNumbers(String text) {
    final out = <num>{};
    final t = normalizeDigits(text);
    for (final m in RegExp(r'\d+(?:\.\d+)?').allMatches(t)) {
      final v = num.tryParse(m.group(0)!);
      if (v != null) out.add(v);
    }
    final lower = t.toLowerCase();
    _enWords.forEach((w, v) {
      if (RegExp('\\b$w\\b').hasMatch(lower)) out.add(v);
    });
    _bnWords.forEach((w, v) {
      if (t.contains(w)) out.add(v);
    });
    return out;
  }

  static final RegExp _section = RegExp(
      r'(?:sections?|sec\.?|articles?|ধারা|অনুচ্ছেদ)\s*(\d+)|(\d+)\s*(?:নং\s*)?(?:ধারা|অনুচ্ছেদ)',
      caseSensitive: false);
  static final RegExp _quantity = RegExp(
      r'(\d+(?:\.\d+)?)\s*(?:working\s*days?|days?|months?|years?|hours?|taka|tk|bdt|%|lakh|crore|'
      r'কার্যদিবস|দিন|মাস|বছর|ঘণ্টা|টাকা|লক্ষ|লাখ|কোটি|হাজার|শতাংশ)',
      caseSensitive: false);
  // A number right before a full stop ("call 12345.") is still checked; only a decimal ("1.5") is skipped.
  static final RegExp _longNumber = RegExp(r'(?<![\d.])(\d{3,6})(?!\d|\.\d)');

  static List<String> ungroundedClaims(String answer, List<String> groundingTexts) {
    final text = normalizeDigits(answer);
    final supported = <num>{};
    for (final g in groundingTexts) {
      supported.addAll(collectNumbers(g));
    }
    final problems = <String>{};
    final consumed = <int>{};

    for (final m in _section.allMatches(text)) {
      for (var i = m.start; i < m.end; i++) {
        consumed.add(i);
      }
      final n = num.tryParse(m.group(1) ?? m.group(2) ?? '');
      if (n != null && !supported.contains(n)) problems.add('section ${m.group(1) ?? m.group(2)}');
    }
    for (final m in _quantity.allMatches(text)) {
      if (consumed.contains(m.start)) continue;
      for (var i = m.start; i < m.end; i++) {
        consumed.add(i);
      }
      final n = num.tryParse(m.group(1)!);
      if (n != null && !supported.contains(n)) problems.add(m.group(0)!.trim());
    }
    final year = DateTime.now().year;
    for (final m in _longNumber.allMatches(text)) {
      if (consumed.contains(m.start)) continue;
      final n = int.parse(m.group(1)!);
      if (supported.contains(n) || verifiedHelplines.contains(n)) continue;
      if (n >= 1800 && n <= year + 1) continue; // act years
      problems.add(m.group(1)!);
    }
    return problems.toList();
  }
}

class GroundedOfflineComposer {
  final LocalLlmRuntime? runtime;
  final Duration timeout;

  const GroundedOfflineComposer({this.runtime, this.timeout = const Duration(seconds: 25)});

  /// Returns a warm, validated paragraph, or null when the caller must keep its deterministic text.
  Future<String?> compose({
    required String question,
    required bool isBangla,
    required List<GroundingSource> sources,
    List<String> history = const [],
  }) async {
    final rt = runtime;
    if (rt == null || !rt.isReady || sources.isEmpty) return null;
    // Relevance gate: a source about a different problem never reaches the model (Phase D: the acid law
    // for expired medicine, the easement law for an assault).
    final offTopic = OfflineMeaningValidator.offTopicSourceIds(
        question, sources.map((s) => s.id).toList(), history).toSet();
    final usable = sources.where((s) => !offTopic.contains(s.id)).toList();
    if (usable.isEmpty) return null;
    try {
      final raw = await rt
          .generate(
            systemPrompt: OfflinePromptBuilder.systemPrompt(isBangla: isBangla),
            userPrompt: OfflinePromptBuilder.userPrompt(question: question, sources: usable),
          )
          .timeout(timeout);
      final text = raw.trim();
      if (text.length < 40) return null;
      // Reject wrong-script output (small models often drift into English or other scripts).
      final hasBangla = RegExp(r'[ঀ-৿]').hasMatch(text);
      if (isBangla != hasBangla) return null;
      final problems = OfflineGroundingValidator.ungroundedClaims(
        text,
        usable.map((s) => s.groundingText).toList(),
      );
      if (problems.isNotEmpty) return null;
      final meaning = OfflineMeaningValidator.check(
        answer: text,
        question: question,
        isBangla: isBangla,
        history: history,
        sources: usable.map((s) => MeaningSource(s.id, s.groundingText)).toList(),
      );
      return meaning.isEmpty ? text : null;
    } catch (_) {
      return null;
    }
  }

  /// Why the last [adapt] call returned null (for the benchmark; never contains the citizen's words).
  static String lastAdaptRejection = '';

  /// Phase D3: rewrites [verifiedAnswer] (a bank answer) for [question]. Returns the adapted text only if it
  /// passes the grounding check (every number in the verified answer, the law or the citizen's own words),
  /// names no act the material does not name, passes every meaning check and is in the right script, all
  /// within [timeout]; otherwise null, and the caller shows the verified answer.
  Future<String?> adapt({
    required String question,
    required bool isBangla,
    required String verifiedAnswer,
    required List<GroundingSource> sources,
    List<String> history = const [],
  }) async {
    lastAdaptRejection = '';
    final rt = runtime;
    if (rt == null || !rt.isReady) {
      lastAdaptRejection = 'no_runtime';
      return null;
    }
    try {
      final raw = await rt
          .generate(
            systemPrompt: OfflinePromptBuilder.adaptSystemPrompt(isBangla: isBangla),
            userPrompt: OfflinePromptBuilder.adaptUserPrompt(
              question: question,
              verifiedAnswer: verifiedAnswer,
              sources: sources,
              earlierQuestions: history,
            ),
            maxTokens: 420,
          )
          .timeout(timeout);
      final text = raw.trim();
      if (text.length < 40) {
        lastAdaptRejection = 'too_short';
        return null;
      }
      final hasBangla = RegExp(r'[ঀ-৿]').hasMatch(text);
      final latinLetters = RegExp(r'[A-Za-z]').allMatches(text).length;
      final banglaLetters = RegExp(r'[ঀ-৿]').allMatches(text).length;
      if (isBangla ? (!hasBangla || latinLetters > banglaLetters) : hasBangla) {
        lastAdaptRejection = 'wrong_language';
        return null;
      }
      final material = [verifiedAnswer, ...sources.map((s) => s.groundingText), question, ...history];
      if (OfflineGroundingValidator.ungroundedClaims(text, material).isNotEmpty) {
        lastAdaptRejection = 'ungrounded_number';
        return null;
      }
      if (newActNames(text, material.join('\n')).isNotEmpty) {
        lastAdaptRejection = 'new_law';
        return null;
      }
      final meaning = OfflineMeaningValidator.check(
        answer: text,
        question: question,
        isBangla: isBangla,
        history: history,
        sources: sources.map((s) => MeaningSource(s.id, s.groundingText)).toList(),
      );
      if (meaning.isNotEmpty) {
        lastAdaptRejection = 'meaning_${meaning.first.kind.wire}';
        return null;
      }
      return text;
    } catch (e) {
      lastAdaptRejection = e.runtimeType.toString().contains('Timeout') ? 'timeout' : 'runtime_error';
      return null;
    }
  }

  /// Act names in [text] ("Labour Act", "শ্রম আইন") that [material] does not contain: the model may not
  /// bring in a law the verified answer and its sources do not name.
  static List<String> newActNames(String text, String material) {
    final out = <String>[];
    final m = material.toLowerCase();
    for (final x in RegExp(r"((?:[A-Z][A-Za-z'()-]*\s+){1,5})(Act|Ordinance|Code)\b").allMatches(text)) {
      final words = x.group(1)!.trim().split(RegExp(r'\s+'));
      final name = '${words.last} ${x.group(2)}'.toLowerCase();
      if (!m.contains(name)) out.add(x.group(0)!.trim());
    }
    for (final x in RegExp(r'([ঀ-৿]+)\s+(আইন|অধ্যাদেশ|বিধিমালা)').allMatches(text)) {
      final word = x.group(1)!;
      const generic = {'এই', 'এ', 'ওই', 'সেই', 'কোন', 'কোনো', 'প্রচলিত', 'দেশের', 'বাংলাদেশের', 'সংশ্লিষ্ট', 'উক্ত'};
      if (generic.contains(word)) continue;
      final stem = word.length > 3 ? word.substring(0, word.length - 1) : word;
      if (!material.contains(stem)) out.add(x.group(0)!);
    }
    return out;
  }
}
