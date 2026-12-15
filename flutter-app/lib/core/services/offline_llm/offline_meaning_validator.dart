/// Meaning checks for on-device model answers: the Dart port of src/lib/meaning.ts.
///
/// [OfflineGroundingValidator] only proves that every number is in the sources. The Phase D benchmark
/// found answers that passed it and were still wrong: the victim told *they* may be jailed, the
/// question echoed so the user sounds like the offender, the husband's dower debt put on the wife,
/// the acid law explained for expired medicine, "12 months, not 6" swapped, a sentence repeated three
/// times. These rules catch those. They are read from the same JSON as the web
/// (src/lib/meaningRules.json, embedded by scripts/gen_meaning_rules.mjs), and the same error set
/// (tests/eval/meaning_errors.json) runs against both. Every rule only adds a reason to reject.
library;

import 'dart:convert';

import 'meaning_rules.g.dart';

enum MeaningProblemKind {
  victimPenalty('victim_penalty'),
  userAsOffender('user_as_offender'),
  wrongParty('wrong_party'),
  offTopicSource('off_topic_source'),
  numberMisuse('number_misuse'),
  repetition('repetition'),
  wrongLanguage('wrong_language');

  const MeaningProblemKind(this.wire);
  final String wire;
}

class MeaningProblem {
  final MeaningProblemKind kind;
  final String detail;
  const MeaningProblem(this.kind, this.detail);
  @override
  String toString() => '${kind.wire}: $detail';
}

class MeaningSource {
  final String id;
  final String text;
  const MeaningSource(this.id, this.text);
}

class MeaningQuantity {
  final num value;
  final String unit;
  final bool negated;
  final String ctx; // penalty | deadline | none
  const MeaningQuantity(this.value, this.unit, this.negated, this.ctx);
  @override
  String toString() => '$value $unit${negated ? ' (not)' : ''} [$ctx]';
}

/// Bangla digits to ASCII, thousands separators removed, nukta letters decomposed.
String normalizeMeaningText(String text) {
  final b = StringBuffer();
  for (final r in text.runes) {
    if (r >= 0x09E6 && r <= 0x09EF) {
      b.write(r - 0x09E6);
    } else if (r == 0x09DF) {
      b.write('য়');
    } else if (r == 0x09DC) {
      b.write('ড়');
    } else if (r == 0x09DD) {
      b.write('ঢ়');
    } else {
      b.writeCharCode(r);
    }
  }
  return b.toString().replaceAllMapped(RegExp(r'(\d),(?=\d{2,3}\b)'), (m) => m.group(1)!);
}

String _normalizePattern(String p) {
  final b = StringBuffer();
  for (final r in p.runes) {
    if (r >= 0x09E6 && r <= 0x09EF) {
      b.write(r - 0x09E6);
    } else if (r == 0x09DF) {
      b.write('য়');
    } else if (r == 0x09DC) {
      b.write('ড়');
    } else if (r == 0x09DD) {
      b.write('ঢ়');
    } else {
      b.writeCharCode(r);
    }
  }
  return b.toString();
}

RegExp _re(String p) => RegExp(_normalizePattern(p), caseSensitive: false, unicode: true);
RegExp _any(List<dynamic> ps) => _re(ps.map((p) => '(?:$p)').join('|'));
List<String> _strs(dynamic v) => (v as List).map((e) => e.toString()).toList();
List<String> _normAll(List<String> ws) => ws.map(normalizeMeaningText).toList();

class _Topic {
  final String id;
  final RegExp re;
  final RegExp? onlyRe;
  final List<String> allow;
  final List<String> suppresses;
  _Topic(this.id, this.re, this.onlyRe, this.allow, this.suppresses);
}

class _Party {
  final String id;
  final String message;
  final List<RegExp> all;
  final List<RegExp> none;
  final bool unlessAskerPays;
  final RegExp? ifQuestion;
  _Party(this.id, this.message, this.all, this.none, this.unlessAskerPays, this.ifQuestion);
}

class _Offender {
  final RegExp re;
  final bool subjectless;
  _Offender(this.re, this.subjectless);
}

class _Rules {
  late final List<String> genericPrefixes;
  late final List<_Topic> topics;
  late final RegExp selfLiability;
  late final RegExp askerIsPayer;
  late final RegExp sentenceSplit;
  late final RegExp clauseSplit;
  late final List<_Offender> offenders;
  late final List<_Party> parties;
  late final List<String> unitNames;
  late final List<List<String>> unitCompatible;
  late final Map<String, num> numberWords;
  late final Map<String, num> multipliers;
  late final RegExp quantity;
  late final RegExp negatedAfter;
  late final RegExp negatedBefore;
  late final RegExp penaltyCtx;
  late final RegExp deadlineCtx;
  late final int loopNgram;
  late final int loopMinRepeats;
  late final int dupMinChars;
  late final List<String> suffixes;
  late final Set<String> secondBn;
  late final RegExp secondEn;
  late final List<String> thirdBn;
  late final RegExp thirdEn;
  late final List<String> penaltyBn;
  late final RegExp penaltyEn;
  late final List<String> receivingBnPrefixes;
  late final Set<String> receivingBnExact;
  late final RegExp receivingEn;
  late final Set<String> negationBn;
  late final List<String> negationBnSuffixes;
  late final RegExp negationEn;

  _Rules(Map<String, dynamic> j) {
    genericPrefixes = _strs(j['genericSourcePrefixes']);
    topics = (j['topics'] as List).map((t) {
      final m = t as Map<String, dynamic>;
      return _Topic(
        m['id'] as String,
        _any(m['patterns'] as List),
        m['onlyWith'] == null ? null : _any(m['onlyWith'] as List),
        _strs(m['allow']),
        m['suppresses'] == null ? const [] : _strs(m['suppresses']),
      );
    }).toList();
    selfLiability = _any(j['selfLiabilityQuestion'] as List);
    askerIsPayer = _any(j['askerIsPayer'] as List);
    sentenceSplit = _re(j['sentenceSplit'] as String);
    clauseSplit = _re(j['clauseSplit'] as String);
    offenders = [
      ...(j['offenderBn'] as List),
      ...(j['offenderEn'] as List),
    ].map((o) => _Offender(_re(o['p'] as String), o['subjectless'] == true)).toList();
    parties = (j['partyRules'] as List).map((r) {
      final m = r as Map<String, dynamic>;
      return _Party(
        m['id'] as String,
        m['message'] as String,
        _strs(m['all']).map(_re).toList(),
        m['none'] == null ? const [] : _strs(m['none']).map(_re).toList(),
        m['unlessQuestion'] == 'askerIsPayer',
        m['ifQuestion'] == null ? null : _re(m['ifQuestion'] as String),
      );
    }).toList();
    final units = (j['quantityUnits'] as List).cast<Map<String, dynamic>>();
    unitNames = units.map((u) => u['unit'] as String).toList();
    unitCompatible = (j['unitCompatible'] as List).map((g) => _strs(g)).toList();
    numberWords = {
      for (final e in (j['numberWords'] as Map<String, dynamic>).entries)
        normalizeMeaningText(e.key).toLowerCase(): e.value as num,
    };
    multipliers = {
      for (final e in (j['moneyMultipliers'] as Map<String, dynamic>).entries)
        normalizeMeaningText(e.key).toLowerCase(): e.value as num,
    };
    int byLength(String a, String b) => b.length - a.length;
    final words = numberWords.keys.toList()..sort(byLength);
    final mults = multipliers.keys.toList()..sort(byLength);
    quantity = RegExp(
      '(?:^|[\\s(,;:—-])(?:(\\d+(?:\\.\\d+)?)|(${words.map(RegExp.escape).join('|')})(?=[\\s(]))'
      '\\s*(?:\\([^)]{1,15}\\)\\s*)?'
      '(?:(${mults.map(RegExp.escape).join('|')})\\s*)?'
      '(?:${units.map((u) => '(${_normalizePattern(u['pattern'] as String)})').join('|')})?',
      caseSensitive: false,
      unicode: true,
    );
    negatedAfter = _re(j['negatedAfter'] as String);
    negatedBefore = _re(j['negatedBefore'] as String);
    penaltyCtx = _re(j['penaltyContext'] as String);
    deadlineCtx = _re(j['deadlineContext'] as String);
    loopNgram = j['loopNgram'] as int;
    loopMinRepeats = j['loopMinRepeats'] as int;
    dupMinChars = j['duplicateSentenceMinChars'] as int;
    suffixes = _normAll(_strs(j['tokenSuffixesBn']));
    secondBn = _normAll(_strs(j['secondPersonBn'])).toSet();
    secondEn = _re(j['secondPersonEn'] as String);
    thirdBn = _normAll(_strs(j['thirdPartyBn']));
    thirdEn = _re(j['thirdPartyEn'] as String);
    penaltyBn = _normAll(_strs(j['penaltyBn']));
    penaltyEn = _re(j['penaltyEn'] as String);
    receivingBnPrefixes = _normAll(_strs(j['receivingBnPrefixes']));
    receivingBnExact = _normAll(_strs(j['receivingBnExact'])).toSet();
    receivingEn = _re(j['receivingEn'] as String);
    negationBn = _normAll(_strs(j['negationBnTokens'])).toSet();
    negationBnSuffixes = _normAll(_strs(j['negationBnSuffixes']));
    negationEn = _re(j['negationEn'] as String);
  }
}

class OfflineMeaningValidator {
  static _Rules _r = _Rules(jsonDecode(meaningRulesJson) as Map<String, dynamic>);

  /// Uses the rules of a downloaded law pack ([json]), or the generated constant when [json] is null.
  /// Throws (and keeps the current rules) when [json] is not a valid rule set.
  static void useRules(String? json) {
    _r = _Rules(jsonDecode(json ?? meaningRulesJson) as Map<String, dynamic>);
  }

  /// Throws when [json] is not a rule set this validator can use (every pattern must compile).
  static void validateRules(String json) {
    _Rules(jsonDecode(json) as Map<String, dynamic>);
  }

  static final RegExp _tokenSplit = RegExp(r'''[\s,;:।!?"'“”‘’()\[\]{}—–\-./]+''', unicode: true);
  static final RegExp _boundaryBefore = RegExp(r'''[\s,;:।!?"'(]''', unicode: true);
  static final RegExp _boundaryAfter = RegExp(r'''[\s,;:।!?"')]''', unicode: true);
  static final RegExp _nonWord = RegExp(r'[^\p{L}\p{M}\p{N}]+', unicode: true);

  static List<String> _sentences(String text) =>
      text.split(_r.sentenceSplit).map((s) => s.trim()).where((s) => s.isNotEmpty).toList();

  static List<String> _tokens(String text) =>
      text.toLowerCase().split(_tokenSplit).where((t) => t.isNotEmpty).toList();

  static bool _bnWordMatch(String token, List<String> words) {
    for (final w in words) {
      if (!token.startsWith(w)) continue;
      if (_r.suffixes.contains(token.substring(w.length))) return true;
    }
    return false;
  }

  static bool _hasThirdParty(String text) =>
      _r.thirdEn.hasMatch(text) || _tokens(text).any((t) => _bnWordMatch(t, _r.thirdBn));

  static bool _isNegated(String text) {
    if (_r.negationEn.hasMatch(text)) return true;
    return _tokens(text).any((t) =>
        _r.negationBn.contains(t) ||
        _r.negationBnSuffixes.any((s) => t.length > s.length + 1 && t.endsWith(s)));
  }

  static bool _isReceiving(String text) {
    if (_r.receivingEn.hasMatch(text)) return true;
    return _tokens(text).any((t) =>
        _r.receivingBnExact.contains(t) || _r.receivingBnPrefixes.any((p) => t.startsWith(p)));
  }

  static int _secondPersonIndex(String text) {
    var best = -1;
    final m = _r.secondEn.firstMatch(text);
    if (m != null) best = m.start;
    final lower = text.toLowerCase();
    for (final w in _r.secondBn) {
      var from = 0;
      while (from < lower.length) {
        final i = lower.indexOf(w, from);
        if (i < 0) break;
        final end = i + w.length;
        final before = i == 0 ? ' ' : lower[i - 1];
        final after = end < lower.length ? lower[end] : '';
        if (_boundaryBefore.hasMatch(before) && (after.isEmpty || _boundaryAfter.hasMatch(after))) {
          if (best < 0 || i < best) best = i;
          break;
        }
        from = i + 1;
      }
    }
    return best;
  }

  static int _penaltyIndexAfter(String text, int from) {
    final tail = text.substring(from);
    final m = _r.penaltyEn.firstMatch(tail);
    var best = m?.start ?? -1;
    var pos = 0;
    final endings = [..._r.suffixes, 'ের', 'এর'];
    for (final part in RegExp(r'\S+|\s+').allMatches(tail)) {
      final raw = part.group(0)!;
      final t = raw.toLowerCase().replaceAll(RegExp(r'''[,;:।!?"'()]'''), '');
      if (t.isNotEmpty && _r.penaltyBn.any((w) => t.startsWith(w) && endings.contains(t.substring(w.length)))) {
        if (best < 0 || pos < best) best = pos;
        break;
      }
      pos += raw.length;
    }
    return best < 0 ? -1 : from + best;
  }

  static List<MeaningProblem> _victimPenalty(List<String> sentences, String question) {
    if (_r.selfLiability.hasMatch(question)) return const [];
    final out = <MeaningProblem>[];
    for (final s in sentences) {
      for (final clause in s.split(_r.clauseSplit)) {
        if (clause.trim().isEmpty) continue;
        final i = _secondPersonIndex(clause);
        if (i < 0) continue;
        final j = _penaltyIndexAfter(clause, i);
        if (j < 0) continue;
        final between = clause.substring(i, j).replaceFirst(RegExp(r'^\S+'), '');
        if (_hasThirdParty(between)) continue;
        if (_isReceiving(clause) || _isNegated(clause)) continue;
        out.add(MeaningProblem(MeaningProblemKind.victimPenalty, clause.trim()));
      }
    }
    return out;
  }

  static List<MeaningProblem> _offender(List<String> sentences, String question) {
    if (_r.selfLiability.hasMatch(question)) return const [];
    final out = <MeaningProblem>[];
    for (final s in sentences) {
      for (final o in _r.offenders) {
        for (final m in o.re.allMatches(s)) {
          final matched = m.group(0)!;
          if (o.subjectless) {
            final comma = s.lastIndexOf(',', m.start);
            final clauseStart = comma < 0 ? 0 : comma;
            if (_hasThirdParty(s.substring(clauseStart, m.end))) continue;
          } else {
            final rest = matched.replaceFirst(RegExp(r'^\s*\S+'), '');
            if (_hasThirdParty(rest) || RegExp('আপনাকে|তোমাকে').hasMatch(rest)) continue;
          }
          out.add(MeaningProblem(MeaningProblemKind.userAsOffender, matched.trim()));
          break;
        }
      }
    }
    return out;
  }

  static List<MeaningProblem> _parties(List<String> sentences, String question) {
    final out = <MeaningProblem>[];
    final askerPays = _r.askerIsPayer.hasMatch(question);
    for (final s in sentences) {
      for (final p in _r.parties) {
        if (p.unlessAskerPays && askerPays) continue;
        if (p.ifQuestion != null && !p.ifQuestion!.hasMatch(question)) continue;
        if (!p.all.every((x) => x.hasMatch(s))) continue;
        if (p.none.any((x) => x.hasMatch(s))) continue;
        out.add(MeaningProblem(MeaningProblemKind.wrongParty, '${p.id}: ${p.message}'));
      }
    }
    return out;
  }

  /// Topics a question is about (after suppression); empty when no topic is recognised.
  static List<String> questionTopics(String question, [List<String> history = const []]) {
    final text = normalizeMeaningText([question, ...history].join('\n'));
    final hit = _r.topics.where((t) => t.re.hasMatch(text) && (t.onlyRe == null || t.onlyRe!.hasMatch(text))).toList();
    final suppressed = hit.expand((t) => t.suppresses).toSet();
    return hit.where((t) => !suppressed.contains(t.id)).map((t) => t.id).toList();
  }

  /// Source ids about a different problem than the question (empty when the topic is unknown). Used as
  /// a relevance gate before the model sees the sources, and again on its answer.
  static List<String> offTopicSourceIds(String question, List<String> sourceIds,
      [List<String> history = const []]) {
    final topics = questionTopics(question, history);
    if (topics.isEmpty) return const [];
    final allowed = [
      ..._r.genericPrefixes,
      ..._r.topics.where((t) => topics.contains(t.id)).expand((t) => t.allow),
    ];
    return sourceIds.where((id) => !allowed.any(id.startsWith)).toList();
  }

  static bool _compatible(String a, String b) =>
      a == b || _r.unitCompatible.any((g) => g.contains(a) && g.contains(b));

  /// Number + unit pairs with polarity and referent (prison term or deadline).
  static List<MeaningQuantity> extractQuantities(String raw) {
    final text = normalizeMeaningText(raw);
    final out = <MeaningQuantity>[];
    for (final sentence in _sentences(text)) {
      final clauses = sentence.split(_r.clauseSplit).where((c) => c.isNotEmpty).toList();
      for (final m in _r.quantity.allMatches(sentence)) {
        if (m.group(0)!.isEmpty) continue;
        final num? base = m.group(1) != null
            ? num.tryParse(m.group(1)!)
            : _r.numberWords[(m.group(2) ?? '').toLowerCase()];
        final num? mult = m.group(3) != null ? _r.multipliers[m.group(3)!.toLowerCase()] : null;
        String? unit;
        for (var k = 0; k < _r.unitNames.length; k++) {
          if (m.group(4 + k) != null) {
            unit = _r.unitNames[k];
            break;
          }
        }
        if (unit == null && mult != null) unit = 'money';
        if (unit == null || base == null) continue;
        final value = unit == 'money' && mult != null ? base * mult : base;
        final end = m.end;
        final after = sentence.substring(end, (end + 25).clamp(0, sentence.length));
        final before = sentence.substring((m.start - 25).clamp(0, sentence.length), (m.start + 1).clamp(0, sentence.length));
        final negated = _r.negatedAfter.hasMatch(after) || _r.negatedBefore.hasMatch(before);
        final key = m.group(0)!.trim();
        final clause = clauses.firstWhere((c) => c.contains(key), orElse: () => sentence);
        final pen = _r.penaltyCtx.hasMatch(clause);
        final dl = _r.deadlineCtx.hasMatch(clause);
        out.add(MeaningQuantity(value, unit, negated, pen && !dl ? 'penalty' : (dl && !pen ? 'deadline' : 'none')));
      }
    }
    return out;
  }

  static List<MeaningProblem> _numbers(String answer, List<MeaningSource> sources, List<String> userTexts) {
    final out = <MeaningProblem>[];
    final src = sources.expand((s) => extractQuantities(s.text)).toList();
    final user = userTexts.expand(extractQuantities).toList();
    final seen = <String>{};
    for (final a in extractQuantities(answer)) {
      if (!seen.add('${a.value}:${a.unit}:${a.negated}:${a.ctx}')) continue;
      if (user.any((u) => u.value == a.value && _compatible(u.unit, a.unit))) continue;
      final same = src.where((s) => s.value == a.value && _compatible(s.unit, a.unit)).toList();
      if (same.isEmpty) {
        final other = src.where((s) => s.value == a.value && s.unit != 'money' && a.unit != 'money');
        if (other.isNotEmpty) {
          out.add(MeaningProblem(MeaningProblemKind.numberMisuse,
              '${a.value} ${a.unit}: the sources give ${a.value} as ${other.first.unit}'));
        }
        continue;
      }
      if (a.negated && same.every((s) => !s.negated)) {
        out.add(MeaningProblem(MeaningProblemKind.numberMisuse, '${a.value} ${a.unit}: the answer rules it out, the sources state it'));
      } else if (!a.negated && same.every((s) => s.negated)) {
        out.add(MeaningProblem(MeaningProblemKind.numberMisuse, '${a.value} ${a.unit}: the sources rule it out, the answer states it'));
      } else if (a.ctx == 'penalty' && same.every((s) => s.ctx == 'deadline')) {
        out.add(MeaningProblem(MeaningProblemKind.numberMisuse, '${a.value} ${a.unit}: a deadline in the sources, a prison term in the answer'));
      } else if (a.ctx == 'deadline' && same.every((s) => s.ctx == 'penalty')) {
        out.add(MeaningProblem(MeaningProblemKind.numberMisuse, '${a.value} ${a.unit}: a prison term in the sources, a deadline in the answer'));
      }
    }
    return out;
  }

  static List<MeaningProblem> _repetition(String text) {
    final counts = <String, int>{};
    for (final s in _sentences(text)) {
      final key = s.toLowerCase().replaceAll(_nonWord, '');
      if (key.length < _r.dupMinChars) continue;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    if (counts.values.any((n) => n >= 2)) {
      return const [MeaningProblem(MeaningProblemKind.repetition, 'a sentence is repeated')];
    }
    final toks = _tokens(text);
    final grams = <String, int>{};
    for (var i = 0; i + _r.loopNgram <= toks.length; i++) {
      final g = toks.sublist(i, i + _r.loopNgram).join(' ');
      grams[g] = (grams[g] ?? 0) + 1;
    }
    if (grams.values.any((n) => n >= _r.loopMinRepeats)) {
      return const [MeaningProblem(MeaningProblemKind.repetition, 'the answer loops')];
    }
    return const [];
  }

  static List<MeaningProblem> _language(String text, bool isBangla) {
    final bn = RegExp(r'[ঀ-৿]').allMatches(text).length;
    final latin = RegExp(r'[A-Za-z]').allMatches(text).length;
    if (bn + latin < 20) return const [];
    final share = bn / (bn + latin);
    if (!isBangla && share > 0.5) {
      return const [MeaningProblem(MeaningProblemKind.wrongLanguage, 'English requested, the answer is mostly Bangla')];
    }
    if (isBangla && share < 0.5) {
      return const [MeaningProblem(MeaningProblemKind.wrongLanguage, 'Bangla requested, the answer is mostly English')];
    }
    return const [];
  }

  /// Every meaning problem in [answer]. Empty means none of the rule checks objected.
  static List<MeaningProblem> check({
    required String answer,
    required String question,
    required bool isBangla,
    required List<MeaningSource> sources,
    List<String> history = const [],
  }) {
    final a = normalizeMeaningText(answer);
    final q = normalizeMeaningText(question);
    final h = history.map(normalizeMeaningText).toList();
    if (a.trim().isEmpty) return const [];
    final sentences = _sentences(a);
    return [
      ..._language(a, isBangla),
      ..._repetition(a),
      ..._victimPenalty(sentences, q),
      ..._offender(sentences, q),
      ..._parties(sentences, q),
      ...offTopicSourceIds(q, sources.map((s) => s.id).toList(), h)
          .map((id) => MeaningProblem(MeaningProblemKind.offTopicSource, '$id is about a different problem')),
      ..._numbers(a, sources, [q, ...h]),
    ];
  }
}
