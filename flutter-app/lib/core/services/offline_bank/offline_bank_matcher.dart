import 'dart:math' as math;

/// One indexed phrasing of a bank intent (or of a follow-up type).
class BankPhrase {
  final String intentId;
  final String category;
  final String text;
  const BankPhrase(this.intentId, this.category, this.text);
}

/// The best bank intent for a question. [accepted] is false when the score is under the threshold:
/// then no bank answer is shown for it.
class BankMatch {
  final String intentId;
  final String category;
  final double score;
  final double runnerUpScore;
  final bool accepted;
  const BankMatch(this.intentId, this.category, this.score, this.runnerUpScore, this.accepted);

  @override
  String toString() => '$intentId($category) ${score.toStringAsFixed(3)} '
      '(next ${runnerUpScore.toStringAsFixed(3)})${accepted ? '' : ' below threshold'}';
}

class _Doc {
  final BankPhrase phrase;
  final Map<String, double> features;
  final double norm;
  _Doc(this.phrase, this.features, this.norm);
}

/// Lexical matcher for the offline answer bank, Bangla, Banglish and English.
///
/// A question becomes a set of features: concepts (synonyms across the three ways of writing, from
/// assets/offline_bank/concepts.json) and content words (Banglish/English through a spelling key, Bangla by
/// stem). Features are weighted by how rare they are across intents; an intent's score is the best cosine
/// between the question and one of its phrasings. Nothing here decides law: it only picks which verified
/// answer, if any, is about the same problem.
class OfflineBankMatcher {
  /// Scores under this are not a match. Tuned on the indexed phrasings only and checked on the held-out
  /// rewordings (test/offline_bank_matcher_test.dart).
  static const double defaultThreshold = 0.34;

  final double threshold;

  /// Whether a match must share a concept that names the problem (see concepts.json "weak"). Off only for
  /// follow-up questions inside a guided flow ("do I need a lawyer?"), where the problem is already known.
  final bool requireProblemConcept;
  final List<_Doc> _docs = [];
  final Map<String, double> _idf = {};
  final List<_Concept> _concepts = [];
  final Set<String> _weak = {};
  final Map<String, bool> _strongShared = {};
  final Set<String> _stopBn;
  final Set<String> _stopLatin;

  OfflineBankMatcher._(this.threshold, this.requireProblemConcept, this._stopBn, this._stopLatin);

  factory OfflineBankMatcher({
    required Map<String, dynamic> concepts,
    required List<BankPhrase> phrases,
    double threshold = defaultThreshold,
    bool requireProblemConcept = true,
  }) {
    final stop = (concepts['stopwords'] as Map).cast<String, dynamic>();
    final m = OfflineBankMatcher._(
      threshold,
      requireProblemConcept,
      ((stop['bn'] as List).cast<String>()).map(normalizeBangla).toSet(),
      ((stop['latin'] as List).cast<String>()).map(spellingKey).toSet(),
    );
    for (final c in (concepts['concepts'] as List).cast<Map<String, dynamic>>()) {
      m._concepts.add(_Concept(
        c['id'] as String,
        ((c['bn'] as List?) ?? const []).cast<String>().map(normalizeBangla).toList(),
        ((c['latin'] as List?) ?? const [])
            .cast<String>()
            .map((s) => s.toLowerCase().replaceAll(RegExp(r'[^a-z0-9 ]'), ' ').replaceAll(RegExp(r'\s+'), ' ').trim())
            .toList(),
        weak: c['weak'] == true,
      ));
      if (c['weak'] == true) m._weak.add('c:${c['id']}');
    }
    // Document frequency is counted per intent, so a word every phrasing of one intent uses stays strong.
    final raw = <BankPhrase, Set<String>>{};
    final df = <String, Set<String>>{};
    for (final p in phrases) {
      final f = m._featureKeys(p.text);
      raw[p] = f;
      for (final k in f) {
        (df[k] ??= <String>{}).add(p.intentId);
      }
    }
    final n = phrases.map((p) => p.intentId).toSet().length;
    df.forEach((k, ids) => m._idf[k] = math.log(1 + n / ids.length));
    for (final p in phrases) {
      final w = m._weigh(raw[p]!);
      m._docs.add(_Doc(p, w, _norm(w)));
    }
    return m;
  }

  /// Bangla digits to ASCII, nukta letters decomposed, lower case, punctuation to spaces.
  static String normalizeBangla(String s) {
    const digits = '০১২৩৪৫৬৭৮৯';
    final b = StringBuffer();
    for (final r in s.toLowerCase().runes) {
      final ch = String.fromCharCode(r);
      final d = digits.indexOf(ch);
      if (d >= 0) {
        b.write(d);
      } else if (r == 0x09DF) {
        b.write('য়');
      } else if (r == 0x09DC) {
        b.write('ড়');
      } else if (r == 0x09DD) {
        b.write('ঢ়');
      } else {
        b.write(ch);
      }
    }
    return b
        .toString()
        .replaceAll(RegExp(r'[।,.?!;:"“”‘’()\[\]{}/\\|\-–—]+'), ' ')
        .replaceAll(RegExp(r'\s+'), ' ')
        .trim();
  }

  /// One key for the many ways a Bangla word is written in Latin letters (and for English inflection).
  static String spellingKey(String w) {
    var s = w.toLowerCase().replaceAll(RegExp(r"[^a-z0-9]"), '');
    if (s.isEmpty) return s;
    s = s
        .replaceAll('chh', 'c')
        .replaceAll('ch', 'c')
        .replaceAll('sh', 's')
        .replaceAll('bh', 'b')
        .replaceAll('ph', 'f')
        .replaceAll('kh', 'k')
        .replaceAll('gh', 'g')
        .replaceAll('dh', 'd')
        .replaceAll('th', 't')
        .replaceAll('ck', 'k')
        .replaceAll('q', 'k')
        .replaceAll('v', 'b')
        .replaceAll('z', 'j')
        .replaceAll('w', 'o')
        .replaceAll('y', 'i')
        .replaceAll('ee', 'i')
        .replaceAll('oo', 'u')
        .replaceAll('a', 'o');
    s = s.replaceAllMapped(RegExp(r'([a-z])\1+'), (m) => m[1]!);
    return s;
  }

  /// The spelling key, but only for words long enough that folding cannot make two different short words
  /// one (bag and vag, share and sore).
  static String wordKey(String raw) {
    final k = spellingKey(raw);
    return k.length >= 4 ? k : raw.toLowerCase();
  }

  static bool _isBangla(String token) => token.runes.any((r) => r >= 0x0980 && r <= 0x09FF);

  Set<String> _featureKeys(String text) {
    final norm = normalizeBangla(text);
    final tokens = norm.split(' ').where((t) => t.isNotEmpty).toList();
    final latinTokens = <String>[];
    final out = <String>{};
    for (final t in tokens) {
      if (_isBangla(t)) {
        if (_stopBn.contains(t)) continue;
        out.add('w:${_bnStem(t)}');
      } else {
        final raw = t.replaceAll(RegExp(r'[^a-z0-9]'), '');
        if (raw.isEmpty) continue;
        latinTokens.add(raw);
        final k = wordKey(raw);
        if (k.length < 2 || _stopLatin.contains(spellingKey(raw))) continue;
        out.add('w:${_latinStem(k)}');
      }
    }
    final latinJoined = ' ${latinTokens.join(' ')} ';
    final latinKeys = latinTokens.map(spellingKey).toList();
    final bnJoined = ' $norm ';
    for (final c in _concepts) {
      if (c.matches(tokens, bnJoined, latinTokens, latinKeys, latinJoined)) out.add('c:${c.id}');
    }
    return out;
  }

  /// Bangla words carry case endings; a short stem keeps বেতন, বেতনের, বেতনটা together.
  static String _bnStem(String t) {
    const endings = [
      'গুলোকে',
      'গুলোর',
      'গুলো',
      'দেরকে',
      'দের',
      'কে',
      'রা',
      'টার',
      'টাকে',
      'টা',
      'টি',
      'য়ের',
      'ের',
      'তে',
      'র',
      'য়',
      'ে'
    ];
    for (final e in endings) {
      final ne = normalizeBangla(e);
      if (t.length - ne.length >= 2 && t.endsWith(ne)) return t.substring(0, t.length - ne.length);
    }
    return t;
  }

  static String _latinStem(String k) {
    for (final e in ['ing', 'ed', 'es', 's', 'er']) {
      if (k.length - e.length >= 3 && k.endsWith(e)) return k.substring(0, k.length - e.length);
    }
    return k;
  }

  Map<String, double> _weigh(Set<String> keys) {
    final w = <String, double>{};
    for (final k in keys) {
      final idf = _idf[k];
      if (idf == null) continue; // a word no intent uses says nothing about which intent it is
      w[k] = (k.startsWith('c:') ? 2.0 : 1.0) * idf;
    }
    return w;
  }

  static double _norm(Map<String, double> w) => math.sqrt(w.values.fold<double>(0, (a, v) => a + v * v));

  /// Every intent ranked for [question], best first, with its best phrasing's score.
  List<MapEntry<BankPhrase, double>> rank(String question) {
    final keys = _featureKeys(question);
    final q = _weigh(keys);
    // Unknown words still count against the match: a long question about something else must not ride on
    // one shared word.
    final unknown = keys.where((k) => !_idf.containsKey(k)).length;
    final qNorm = math.sqrt(_norm(q) * _norm(q) + unknown * 1.0);
    final best = <String, MapEntry<BankPhrase, double>>{};
    _strongShared.clear();
    if (qNorm == 0) return const [];
    for (final d in _docs) {
      var dot = 0.0;
      q.forEach((k, v) {
        final dv = d.features[k];
        if (dv != null) dot += v * dv;
      });
      if (dot == 0) continue;
      final s = dot / (qNorm * d.norm);
      final prev = best[d.phrase.intentId];
      if (prev == null || s > prev.value) {
        best[d.phrase.intentId] = MapEntry(d.phrase, s);
        _strongShared[d.phrase.intentId] =
            q.keys.any((k) => k.startsWith('c:') && !_weak.contains(k) && d.features.containsKey(k));
      }
    }
    final list = best.values.toList()..sort((a, b) => b.value.compareTo(a.value));
    return list;
  }

  /// The features [text] is read as, for tests and tuning.
  Set<String> features(String text) => _featureKeys(text);

  /// The best intent for [question], or null when nothing shares a word with it.
  BankMatch? match(String question) {
    final r = rank(question);
    if (r.isEmpty) return null;
    final top = r.first;
    final next = r.length > 1 ? r[1].value : 0.0;
    // A score alone is not enough: the question and the phrasing must share a concept that names the
    // problem (unpaid, stolen, dowry), not only a thing or a person (a car, a husband, the police).
    final accepted = top.value >= threshold && (!requireProblemConcept || (_strongShared[top.key.intentId] ?? false));
    return BankMatch(top.key.intentId, top.key.category, top.value, next, accepted);
  }
}

class _Concept {
  final String id;
  final List<String> bn;
  final List<String> latin;
  final bool weak;
  late final List<String> latinKeys = latin.map(OfflineBankMatcher.spellingKey).toList();
  _Concept(this.id, this.bn, this.latin, {this.weak = false});

  bool matches(
      List<String> tokens, String bnJoined, List<String> latinTokens, List<String> tokenKeys, String latinJoined) {
    for (final e in bn) {
      if (e.contains(' ')) {
        if (bnJoined.contains(' $e')) return true;
      } else if (tokens.any((t) => t.startsWith(e))) {
        return true;
      }
    }
    for (var i = 0; i < latin.length; i++) {
      final e = latin[i];
      if (e.isEmpty) continue;
      if (e.contains(' ')) {
        if (latinJoined.contains(' $e ')) return true;
        continue;
      }
      if (latinTokens.any((t) => e.length >= 4 ? t.startsWith(e) : t == e)) return true;
      // Banglish spellings vary (bhara, vara); folding is only safe for longer words.
      final k = latinKeys[i];
      if (k.length >= 4 && tokenKeys.any((t) => t.startsWith(k))) return true;
    }
    return false;
  }
}
