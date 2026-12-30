import '../models/source_record.dart';
import 'agent_text.dart';

/// Every legal number in an answer must be in what the agent was given. A port of src/lib/claimNumbers.ts,
/// src/lib/agent/claims.ts and src/lib/agent/citations.ts, held to them by test/fixtures/agent_parity.json.

const Map<String, int> _wordPairs = {
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, //
  'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16,
  'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
  'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
  'এক': 1, 'দুই': 2, 'দু': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10,
  'এগার': 11, 'এগারো': 11, 'বার': 12, 'বারো': 12, 'তের': 13, 'তেরো': 13, 'চৌদ্দ': 14, 'পনের': 15, 'পনেরো': 15,
  'ষোল': 16, 'ষোলো': 16, 'সতের': 17, 'সতেরো': 17, 'আঠার': 18, 'আঠারো': 18, 'উনিশ': 19, 'বিশ': 20, 'কুড়ি': 20,
  'একুশ': 21, 'বাইশ': 22, 'চব্বিশ': 24, 'পঁচিশ': 25, 'ত্রিশ': 30, 'তিরিশ': 30, 'পঁয়ত্রিশ': 35, 'চল্লিশ': 40,
  'পঁয়তাল্লিশ': 45, 'পঞ্চাশ': 50, 'ষাট': 60, 'সত্তর': 70, 'পঁচাত্তর': 75, 'আশি': 80, 'নব্বই': 90,
  'নব্বুই': 90,
};
final Map<String, int> _words = {for (final e in _wordPairs.entries) nfc(e.key): e.value};

const Map<String, int> _multipliers = {
  'hundred': 100, 'thousand': 1000, 'lakh': 100000, 'lakhs': 100000, 'lac': 100000, 'lacs': 100000, //
  'million': 1000000, 'crore': 10000000, 'crores': 10000000, 'cr': 10000000,
  'শত': 100, 'শ': 100, 'হাজার': 1000, 'লক্ষ': 100000, 'লাখ': 100000, 'কোটি': 10000000,
};

final _split = RegExp(r'''[\s,.;:()\[\]{}"'“”‘’!?৷।\-–—/]+''');
final _suffix = RegExp(nfc(r'(?:টি|টা|জন|ের|এর|র|ে|য়|তম)$'));
String _base(String w) => w.replaceFirst(_suffix, '');

int? wordValue(String raw) {
  final w = nfc(raw);
  return _words[w.toLowerCase()] ?? _words[_base(w)];
}

int? _multiplier(String raw) {
  final w = nfc(raw);
  return _multipliers[w.toLowerCase()] ?? _multipliers[_base(w)];
}

final _numberThenWord = RegExp(r'(\d+(?:\.\d+)?)\s*([A-Za-zঀ-৿]+)?');

/// Every value a text supports: numerals, numerals with হাজার or lakh, and number words.
Set<num> collectNumbers(String text) {
  final out = <num>{};
  if (text.isEmpty) return out;
  final t = normalizeDigits(text);
  for (final m in _numberThenWord.allMatches(t)) {
    final base = num.parse(m[1]!);
    final end = m.start + m[1]!.length;
    // "(৩)" alone is a sub-section or a list mark, not a quantity.
    if (m.start > 0 && t[m.start - 1] == '(' && end < t.length && t[end] == ')') continue;
    out.add(base);
    final mult = m[2] == null ? null : _multiplier(m[2]!);
    if (mult != null) out.add((base * mult).round());
  }
  final words = t.split(_split).where((w) => w.isNotEmpty).toList();
  for (var i = 0; i < words.length; i++) {
    final v = wordValue(words[i]);
    if (v == null) continue;
    out.add(v);
    final mult = i + 1 < words.length ? _multiplier(words[i + 1]) : null;
    if (mult != null) out.add(v * mult);
  }
  return out;
}

const _unit =
    r'(?:working\s*days?|days?|weeks?|months?|years?|yrs?|hours?|hrs?|minutes?|taka|tk\.?|bdt|lakhs?|lacs?|crores?|cr|thousand|percent|%|times|bighas?|workers?|'
    'কার্যদিবস|কর্মদিবস|দিন|সপ্তাহ|মাস|বছর|বৎসর|ঘণ্টা|ঘন্টা|মিনিট|টাকা|লক্ষ|লাখ|কোটি|হাজার|শতাংশ|শতকরা|গুণ|বিঘা|শ্রমিক)';
final _sectionBefore = RegExp(
    nfc(r'(?:\b(?:sections?|secs?\.?|ss?\.|articles?|arts?\.?|rules?|order)\s*|(?:ধারা|ধারার|ধারায়|অনুচ্ছেদ|অনুচ্ছেদের|বিধি)\s*)(\d+[A-Za-z]?)'),
    caseSensitive: false,
    unicode: true);
final _sectionAfter = RegExp(r'(\d+[A-Za-z]?)\s*(?:নং|নম্বর)?\s*(?:ধারা|অনুচ্ছেদ)', unicode: true);
final _quantity = RegExp('(?:৳\\s*)?(\\d+(?:\\.\\d+)?)\\s*(?:\\(?[^\\d\\s)]{0,12}\\)?\\s*)?$_unit',
    caseSensitive: false, unicode: true);
final _standalone = RegExp(r'(?<![\d.])(\d{3,6})(?!\d|\.\d)');
final _phoneLike =
    RegExp(r'(?<![\d.])(?:\+?880[\s-]?1\d{3}[\s-]?\d{6}|01\d{3}[\s-]\d{6}|\d{7,15})(?!\d|\.\d)');

String _phoneKey(String raw) {
  final d = raw.replaceAll(RegExp(r'\D'), '');
  return d.startsWith('880') && d.length >= 13 ? '0${d.substring(3)}' : d;
}

/// National helplines, checked for core/data/helplines.dart and the offline validator.
const Set<int> _helplines = {999, 16699, 16357, 16121, 109, 106, 100};
final _bkash = RegExp(r'\bbkash\b|বিকাশ', caseSensitive: false, unicode: true);

String provisionText(SourceRecord p) => [
      p.section, p.actNameEn, p.actNameBn, p.titleEn, p.title, p.originalText, p.plainExplanationEn, //
      p.plainExplanation, p.cautionEn, p.cautionBn, p.modelDigestEn, p.modelDigestBn, p.deadline, p.forum,
    ].where((s) => s != null && s.isNotEmpty).join(' \n ');

RegExp _i(String p) => RegExp(p, caseSensitive: false);
final _money = _i('taka|tk|bdt|৳|lakh|lac|crore|thousand|টাকা|হাজার|লক্ষ|লাখ|কোটি');
final _week = _i('week|সপ্তাহ');
final _monthUnit = _i('month|মাস');
final _yearUnit = _i('year|yr|বছর|বৎসর');
final _workingDay = _i('working|কার্য|কর্ম');
final _day = _i('day|দিন');

String? _factUnit(String q) {
  if (_money.hasMatch(q)) return 'money';
  if (_week.hasMatch(q)) return 'week';
  if (_monthUnit.hasMatch(q)) return 'month';
  if (_yearUnit.hasMatch(q)) return 'year';
  if (_workingDay.hasMatch(q)) return null;
  return _day.hasMatch(q) ? 'day' : null;
}

String? _factKey(String q) {
  final unit = _factUnit(q);
  final values = collectNumbers(q);
  if (unit == null || values.isEmpty) return null;
  return '$unit:${values.reduce((a, b) => a > b ? a : b)}';
}

final _amountRule = RegExp(
    nfc(r'\b(?:fine[ds]?|penalt\w*|punish\w*|jail|prison\w*|imprison\w*|fees?|up\s*to|at\s*(?:most|least)|maximum|minimum|limit|compensation|entitled)\b|জরিমানা|অর্থদণ্ড|দণ্ডে|দণ্ডনীয়|কারাদণ্ড|শাস্তি|সাজা|জেল|(?:^|\s)ফি(?:\s|$)|অনধিক|সর্বোচ্চ|সর্বনিম্ন|ন্যূনতম|ক্ষতিপূরণ|পর্যন্ত'),
    caseSensitive: false,
    unicode: true);
final _periodRule = RegExp(
    nfc(r'\b(?:within|deadline|must|sections?|articles?|acts?|law|notice|before|after|every|per)\b|মধ্যে|ভেতর|ভিতর|সময়সীমা|মেয়াদ|ধারা|অনুচ্ছেদ|আইন|বিধি|নোটিশ|আগে|পরে|প্রতি'),
    caseSensitive: false,
    unicode: true);

// A time limit written in a paper the person showed may be repeated as the paper's, but not as what the law says.
final _namesLaw = RegExp(nfc(r'ধারা|অনুচ্ছেদ|বিধি|আইন(?!ি|জীবী)|\b(?:law|sections?|articles?|acts?)\b'),
    caseSensitive: false, unicode: true);

/// Like [_factKey], for a time limit as papers write it: "৭ (সাত) কর্মদিবস" too.
String? _paperKey(String q) =>
    _factKey(q) ??
    (_workingDay.hasMatch(q) ? 'workday:${collectNumbers(q).reduce((a, b) => a > b ? a : b)}' : null);

String _sentenceAround(String text, int at) {
  var start = 0;
  for (final m in RegExp(r'[।?!\n]|\.(?=\s|$)').allMatches(text)) {
    if (m.start >= at) return text.substring(start, m.start);
    start = m.start + 1;
  }
  return text.substring(start);
}

class UngroundedClaim {
  final String kind; // section, quantity or number
  final String value;
  const UngroundedClaim(this.kind, this.value);
}

/// The numbers in [answer] that are in none of [sources]. The person's own amounts and periods ([told]) may be
/// repeated, but never in a sentence that states a penalty, a fee, a limit or a deadline. A time limit in the
/// [papers] they showed may be repeated as a deadline, but not as the law's.
List<UngroundedClaim> ungroundedClaims(String answer, List<String> sources, List<String> told,
    [List<String> papers = const []]) {
  final text = normalizeDigits(answer);
  if (text.trim().isEmpty) return const [];
  final supported = {for (final s in sources) ...collectNumbers(s)};
  final own = <String>{
    for (final t in told)
      for (final m in _quantity.allMatches(normalizeDigits(t)))
        if (_factKey(m[0]!) case final String key) key,
  };
  final inPapers = {
    for (final p in papers)
      for (final m in _quantity.allMatches(normalizeDigits(p.replaceAll(RegExp(r'\s*\([^)\n]{1,60}\)'), ''))))
        if (_paperKey(m[0]!) case final String key) key,
  };
  bool isOwn(String q, int at) {
    if (inPapers.contains(_paperKey(q))) {
      final around = nfc(_sentenceAround(text, at));
      if (!_amountRule.hasMatch(around) && !_namesLaw.hasMatch(around)) return true;
    }
    final key = _factKey(q);
    if (key == null || !own.contains(key)) return false;
    final sentence = nfc(_sentenceAround(text, at));
    if (_amountRule.hasMatch(sentence)) return false;
    return key.startsWith('money:') || !_periodRule.hasMatch(sentence);
  }

  final thisYear = DateTime.now().year;
  final out = <String, UngroundedClaim>{};
  void push(String kind, String value) => out.putIfAbsent('$kind:$value', () => UngroundedClaim(kind, value));
  final consumed = <(int, int)>[];
  bool used(int i) => consumed.any((r) => i >= r.$1 && i < r.$2);

  final phones = {
    for (final s in sources)
      for (final m in _phoneLike.allMatches(normalizeDigits(s))) _phoneKey(m[0]!),
  };
  for (final m in _phoneLike.allMatches(text)) {
    consumed.add((m.start, m.end));
    final whole = int.tryParse(m[0]!);
    if (phones.contains(_phoneKey(m[0]!)) || (whole != null && supported.contains(whole))) continue;
    push('number', m[0]!.trim());
  }
  for (final re in [_sectionBefore, _sectionAfter]) {
    for (final m in re.allMatches(text)) {
      consumed.add((m.start, m.end));
      if (!supported.contains(int.parse(RegExp(r'^\d+').firstMatch(m[1]!)![0]!))) push('section', m[1]!);
    }
  }
  for (final m in _quantity.allMatches(text)) {
    if (used(m.start)) continue;
    consumed.add((m.start, m.end));
    final values = {...collectNumbers(m[0]!), num.parse(m[1]!)};
    if (!values.any(supported.contains) && !isOwn(m[0]!, m.start)) push('quantity', m[0]!.trim());
  }
  for (final m in _standalone.allMatches(text)) {
    if (used(m.start)) continue;
    final n = int.parse(m[1]!);
    if (supported.contains(n) || _helplines.contains(n)) continue;
    if (n == 16247 && _bkash.hasMatch(_sentenceAround(text, m.start))) continue;
    if (n >= thisYear - 1 && n <= thisYear + 1) continue;
    push('number', m[1]!);
  }
  return out.values.toList();
}

/* ---- What could not be matched, as it was said ---- */

final _letters = RegExp(r'[\p{L}\p{M}]+', unicode: true);
String _wordsAsDigits(String t) => t.replaceAllMapped(_letters, (m) => wordValue(m[0]!)?.toString() ?? m[0]!);
final _fee =
    RegExp(r'(?<![\p{L}\p{M}])ফি(?:স)?(?![\p{L}\p{M}])|\bfees?\b', caseSensitive: false, unicode: true);
final _compared = RegExp(
    nfc(r'(?<![\p{L}\p{M}])(?:কম|বেশি|বাড়ে|বাড়তি|অতিরিক্ত|সামান্য|অল্প)(?![\p{L}\p{M}])|\b(?:lower|higher|less|more|extra|small|reduced|increases?)\b'),
    caseSensitive: false,
    unicode: true);
final _sentences = RegExp(r'(?<=[।?!\n])');

/// "The fee is lower within 90 days": a claim about a fee with no amount in it.
List<String> _vagueFees(String said, String sources) {
  bool about(String s) => _fee.hasMatch(s) && _compared.hasMatch(s);
  if (nfc(sources).split(RegExp(r'[।\n]')).any(about)) return const [];
  return nfc(said)
      .split(_sentences)
      .map((x) => x.trim())
      .where((x) =>
          about(x) &&
          !x.endsWith('?') &&
          !RegExp(r'\d\s*(?:টাকা|taka|tk)', caseSensitive: false).hasMatch(normalizeDigits(x)))
      .map((x) => x.length > 90 ? '${x.substring(0, 90).trim()}…' : x)
      .toList();
}

/// Fees, fines, time limits and phone numbers that are in nothing the agent was given. [sources]: every tool result
/// of this talk. [told]: what the person wrote. [papers]: what the papers they showed say.
List<String> unsureClaims(
    String said, Iterable<SourceRecord> found, List<String> sources, List<String> told,
    [List<String> papers = const []]) {
  final texts = [...found.map(provisionText), ...sources];
  final own = [
    for (final t in told) ...[t, _wordsAsDigits(t)]
  ];
  final ownNumbers = {
    for (final t in own)
      for (final m in RegExp(r'\d{4,}')
          .allMatches(normalizeDigits(t).replaceAllMapped(RegExp(r'(\d)[\s-](?=\d)'), (m) => m[1]!)))
        m[0]!,
  };
  final claims = ungroundedClaims(said, texts, own, [
    for (final p in papers) ...[p, _wordsAsDigits(p)]
  ])
      .where((c) => c.kind != 'section')
      .where((c) => !ownNumbers.contains(c.value.replaceAll(RegExp(r'\D'), '')))
      .where((c) => !(c.kind == 'number' &&
          (int.tryParse(c.value) ?? 0) >= 1800 &&
          (int.tryParse(c.value) ?? 0) <= 2100))
      .map((c) => c.value);
  return {...claims, ..._vagueFees(said, texts.join('\n'))}.take(4).toList();
}

/* ---- Section numbers ---- */

final _mention = RegExp(
    r'(?<![\p{L}\p{M}])(?:ধারা|অনুচ্ছেদ|বিধি|sections?|articles?|rules?)\s*(?:নম্বর|নং|no\.?)?\s*(\d{1,4})',
    caseSensitive: false,
    unicode: true);
final _mentionAfter =
    RegExp(r'(?<!\d)(\d{1,4})\s*(?:নম্বর|নং)?\s*(?:ধারা|অনুচ্ছেদ|বিধি)', caseSensitive: false, unicode: true);

Set<String> _sectionNumbers(String said) {
  final text = latinDigits(nfc(said));
  return {
    for (final m in [..._mention.allMatches(text), ..._mentionAfter.allMatches(text)])
      if (int.parse(m[1]!) < 1800 || int.parse(m[1]!) > 2100) m[1]!,
  };
}

String _actKey(SourceRecord p) => p.actNameEn ?? p.actNameBn ?? p.id;
String _plainAct(String s) => nfc(s)
    .toLowerCase()
    .replaceAll(RegExp(r'\(.*?\)'), ' ')
    .split(',')
    .first
    .replaceFirst(RegExp(r'^(?:the|bangladesh|বাংলাদেশ)\s+'), '')
    .replaceAll(RegExp(r'\s+'), ' ')
    .trim();

/// The found sections an answer rests on: those it named by number, and for a law it named without a number, the
/// best match from that law. [latest]: the last search's sections, best first.
List<String> usedSections(String said, List<SourceRecord> found, List<String> latest) {
  final named = <String>[];
  for (final n in _sectionNumbers(said)) {
    // A number that two laws share is left out: it could be either.
    final fits =
        found.where((p) => RegExp(r'\d+').firstMatch(latinDigits(p.section ?? ''))?[0] == n).toList();
    if (fits.length == 1) named.add(fits.single.id);
  }
  final text = nfc(said).toLowerCase().replaceAll(RegExp(r'\s+'), ' ');
  final acts = {
    for (final p in found)
      if (named.contains(p.id)) _actKey(p)
  };
  for (final id in latest) {
    final p = found.where((x) => x.id == id).firstOrNull;
    if (p == null || acts.contains(_actKey(p))) continue;
    final names = [p.actNameBn, p.actNameEn].whereType<String>().map(_plainAct);
    if (names.any((n) => n.length > 5 && text.contains(n))) {
      acts.add(_actKey(p));
      named.add(id);
    }
  }
  return named.toSet().toList();
}

/// "I did not find section 999" is not a claim about section 999.
final _notFound = RegExp(
    nfc(r"পাইনি|পাওয়া যায়নি|পাচ্ছি না|(?:ধারা|অনুচ্ছেদ|বিধি)\s+(?:বলে\s+)?(?:কিছু\s+|কোনো কিছু\s+)?(?:নেই|নাই)|(?:\bnot|n't|\bcannot) (?:find|have|contain)\b|\b(?:there is|has) no\b"),
    caseSensitive: false,
    unicode: true);

/// Section numbers in the answer that are in none of the sections the law search returned.
List<String> unmatchedSections(String all, List<SourceRecord> found) {
  final said = nfc(all).split(_sentences).where((s) => !_notFound.hasMatch(s)).join(' ');
  final numbers = _sectionNumbers(said);
  if (numbers.isEmpty) return const [];
  final known = <String>{
    for (final p in found)
      for (final m in RegExp(r'\d{1,4}').allMatches(latinDigits([
        p.section, p.title, p.titleEn, p.originalText, p.plainExplanation, p.plainExplanationEn, p.cautionBn,
        p.cautionEn, //
      ].whereType<String>().join(' '))))
        m[0]!,
  };
  return numbers.where((n) => !known.contains(n)).toList();
}
