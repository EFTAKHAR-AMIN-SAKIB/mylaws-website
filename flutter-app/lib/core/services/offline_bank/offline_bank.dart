import 'dart:convert';

import 'package:flutter/services.dart';

import '../../logging/app_logger.dart';
import 'offline_bank_matcher.dart';

/// One verified answer from the bank, in one language.
class BankAnswer {
  final String understanding;
  final String answer;
  final List<String> checklist;
  final List<String> sourceIds;

  /// online_meta (the online model, every validator) or online_guided_fallback (the rule-based workflow).
  final String origin;
  final bool handChecked;

  const BankAnswer({
    required this.understanding,
    required this.answer,
    required this.checklist,
    required this.sourceIds,
    required this.origin,
    required this.handChecked,
  });

  factory BankAnswer.fromJson(Map<String, dynamic> j) => BankAnswer(
        understanding: j['understanding'] as String? ?? '',
        answer: j['answer'] as String? ?? '',
        checklist: ((j['checklist'] as List?) ?? const []).cast<String>(),
        sourceIds: ((j['sourceIds'] as List?) ?? const []).cast<String>(),
        origin: j['origin'] as String? ?? '',
        handChecked: j['handChecked'] == true,
      );
}

/// A bank answer chosen for a question.
class BankHit {
  final String intentId;
  final String category;
  final String? flow;

  /// Set when this is the answer to a follow-up inside a guided flow (papers, police_refuse, ...).
  final String? followUpType;
  final BankAnswer answer;
  final BankMatch match;

  /// The matched problem in the answer's language (the intent's canonical question), shown as the heading.
  final String title;

  /// Draft templates offered with this answer (dife, gd, dncrp, ...).
  final List<String> drafts;

  const BankHit({
    required this.title,
    this.drafts = const [],
    required this.intentId,
    required this.category,
    required this.flow,
    required this.followUpType,
    required this.answer,
    required this.match,
  });

  bool get isFollowUp => followUpType != null;
}

class _Intent {
  final String id;
  final String category;
  final String? flow;
  final Map<String, BankAnswer> answers; // bn, en
  final Map<String, String> titles; // bn, en
  final List<String> drafts;
  _Intent(this.id, this.category, this.flow, this.answers, this.titles, this.drafts);
}

/// The offline answer bank (assets/offline_bank/bank.json): verified answers written by the online pipeline,
/// rechecked against the corpus, bundled with the app at one corpus version. A bank built for another corpus
/// version than the app's law pack is not used at all (web and app stay on one corpus version).
class OfflineBank {
  final String corpusVersion;
  final String corpusHash;
  final Map<String, _Intent> _intents;
  final Map<String, Map<String, BankAnswer>> _followUps; // "flow:type" -> lang -> answer
  final OfflineBankMatcher _matcher;
  final OfflineBankMatcher _followUpMatcher;

  OfflineBank._(
      this.corpusVersion, this.corpusHash, this._intents, this._followUps, this._matcher, this._followUpMatcher);

  /// The loaded bank, or null when it is missing or built for another corpus version (settable in tests).
  static OfflineBank? instance;

  factory OfflineBank.fromJson(Map<String, dynamic> bank, Map<String, dynamic> concepts) {
    final intents = <String, _Intent>{};
    final phrases = <BankPhrase>[];
    for (final i in (bank['intents'] as List).cast<Map<String, dynamic>>()) {
      final answers = <String, BankAnswer>{};
      (i['answers'] as Map? ?? const {}).forEach((lang, a) {
        answers[lang as String] = BankAnswer.fromJson((a as Map).cast<String, dynamic>());
      });
      final titles = ((i['titles'] as Map?) ?? const {}).map((k, v) => MapEntry(k as String, v as String));
      final intent = _Intent(i['id'] as String, i['category'] as String, i['flow'] as String?, answers, titles,
          ((i['drafts'] as List?) ?? const []).cast<String>());
      intents[intent.id] = intent;
      for (final p in (i['phrases'] as List).cast<String>()) {
        phrases.add(BankPhrase(intent.id, intent.category, p));
      }
    }
    final fu = (bank['followUps'] as Map?)?.cast<String, dynamic>() ?? const {};
    final fuPhrases = <BankPhrase>[];
    for (final t in ((fu['types'] as List?) ?? const []).cast<Map<String, dynamic>>()) {
      for (final p in (t['phrases'] as List).cast<String>()) {
        fuPhrases.add(BankPhrase(t['id'] as String, 'followup', p));
      }
    }
    final fuAnswers = <String, Map<String, BankAnswer>>{};
    ((fu['answers'] as Map?) ?? const {}).forEach((key, byLang) {
      final m = <String, BankAnswer>{};
      (byLang as Map).forEach((lang, a) => m[lang as String] = BankAnswer.fromJson((a as Map).cast<String, dynamic>()));
      fuAnswers[key as String] = m;
    });
    return OfflineBank._(
      bank['corpusVersion'] as String? ?? '',
      bank['corpusHash'] as String? ?? '',
      intents,
      fuAnswers,
      OfflineBankMatcher(concepts: concepts, phrases: phrases),
      OfflineBankMatcher(concepts: concepts, phrases: fuPhrases, requireProblemConcept: false),
    );
  }

  /// Loads the bundled bank; keeps none if it is missing, unreadable or built for another corpus version.
  static Future<OfflineBank?> load({required String expectedCorpusVersion}) async {
    try {
      final bank = jsonDecode(await rootBundle.loadString('assets/offline_bank/bank.json')) as Map<String, dynamic>;
      final concepts =
          jsonDecode(await rootBundle.loadString('assets/offline_bank/concepts.json')) as Map<String, dynamic>;
      final b = OfflineBank.fromJson(bank, concepts);
      if (expectedCorpusVersion.isEmpty || b.corpusVersion != expectedCorpusVersion) {
        AppLogger.w('Offline bank not used: built for corpus ${b.corpusVersion}, law pack is $expectedCorpusVersion');
        instance = null;
        return null;
      }
      AppLogger.i('Offline bank loaded: ${b._intents.length} intents, corpus ${b.corpusVersion}');
      instance = b;
      return b;
    } catch (e) {
      AppLogger.w('Offline bank not loaded: $e');
      instance = null;
      return null;
    }
  }

  int get intentCount => _intents.length;

  /// The guided flow an earlier user turn started, most recent first (for follow-ups like "how long?").
  String? flowFromHistory(List<String> earlierUserTurns) {
    for (final t in earlierUserTurns.reversed) {
      final m = _matcher.match(t);
      if (m != null && m.accepted) {
        final flow = _intents[m.intentId]?.flow;
        if (flow != null) return flow;
        return null; // the latest problem has no guided flow
      }
    }
    return null;
  }

  /// The verified answer for [question] in the requested language, or null (then the caller shows the
  /// rule-based guide). Inside a guided flow a follow-up ("what papers?") gets the flow's follow-up answer,
  /// unless the question is more clearly a new problem.
  BankHit? lookup(String question, {required bool isBangla, String? activeFlow}) {
    final lang = isBangla ? 'bn' : 'en';
    final im = _matcher.match(question);
    if (activeFlow != null) {
      final fm = _followUpMatcher.match(question);
      if (fm != null && fm.accepted && (im == null || !im.accepted || fm.score > im.score)) {
        final a = _followUps['$activeFlow:${fm.intentId}']?[lang];
        final flowIntent = _intents.values.where((i) => i.flow == activeFlow).firstOrNull;
        if (a != null && flowIntent != null) {
          return BankHit(
            title: flowIntent.titles[lang] ?? '',
            drafts: flowIntent.drafts,
            intentId: flowIntent.id,
            category: flowIntent.category,
            flow: activeFlow,
            followUpType: fm.intentId,
            answer: a,
            match: fm,
          );
        }
      }
    }
    if (im == null || !im.accepted) return null;
    final intent = _intents[im.intentId];
    final a = intent?.answers[lang];
    if (intent == null || a == null) return null;
    return BankHit(
        title: intent.titles[lang] ?? '',
        drafts: intent.drafts,
        intentId: intent.id,
        category: intent.category,
        flow: intent.flow,
        followUpType: null,
        answer: a,
        match: im);
  }
}
