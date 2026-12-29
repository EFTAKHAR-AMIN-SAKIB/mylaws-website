import 'agent_text.dart';

/// The case file the agent fills in while it works, and the person corrects by hand. It lives in this app's memory
/// only and is never stored on our server. What comes from a language model is checked and cut to size.
/// A port of src/lib/agent/caseFile.ts, held to it by test/fixtures/agent_parity.json.
class CaseFact {
  final String label;
  final String value;

  /// What it said before the person corrected it: the agent may repeat that, and it must not come back.
  final String? was;
  const CaseFact(this.label, this.value, {this.was});
}

class CasePaper {
  final String name;
  final bool have;

  /// Ticked or unticked by the person: only they change it again.
  final bool mine;

  /// From a checked guide, not from the language model.
  final bool guide;
  const CasePaper(this.name, {this.have = false, this.mine = false, this.guide = false});
  CasePaper copyWith({bool? have, bool? mine}) =>
      CasePaper(name, have: have ?? this.have, mine: mine ?? this.mine, guide: guide);
}

class CaseDate {
  final String what;
  final String when;
  const CaseDate(this.what, this.when);
}

class GuideFee {
  final String what;
  final num? taka;
  const GuideFee(this.what, this.taka);
}

/// A checked official procedure from our library, never written by the model.
class CaseGuide {
  final String id;
  final String title;
  final List<String> papers;
  final List<GuideFee> fees;
  final String limit;
  final String? url;
  final String? urlLabel;

  /// The day it was checked against the official source.
  final String checked;
  const CaseGuide({
    required this.id,
    required this.title,
    this.papers = const [],
    this.fees = const [],
    this.limit = '',
    this.url,
    this.urlLabel,
    this.checked = '',
  });

  static CaseGuide? fromJson(dynamic j) {
    if (j is! Map || j['id'] is! String || j['title'] is! String) return null;
    final online = j['online'];
    final url = online is Map ? online['url'] : null;
    return CaseGuide(
      id: j['id'] as String,
      title: j['title'] as String,
      papers: [
        for (final p in _list(j['papers']))
          if (p is String) p
      ],
      fees: [
        for (final f in _list(j['fees']))
          if (f is Map && f['for'] is String)
            GuideFee(f['for'] as String, f['taka'] is num ? f['taka'] as num : null),
      ],
      limit: j['limit'] is String ? j['limit'] as String : '',
      url: url is String && url.startsWith('https://') ? url : null,
      urlLabel: online is Map && online['label'] is String ? online['label'] as String : null,
      checked: j['checked'] is String ? j['checked'] as String : '',
    );
  }

  Map<String, dynamic> toJson() => {
        'title': title,
        'fees': [
          for (final f in fees) {'for': f.what, 'taka': f.taka}
        ],
        'time_limit': limit,
      };
}

class CaseApplication {
  final String type;
  final Map<String, String> values;
  final List<String> missing;
  const CaseApplication(this.type, this.values, this.missing);
}

class CaseFile {
  final String title;
  final List<CaseFact> facts;
  final List<CasePaper> papers;
  final List<CaseDate> dates;
  final List<String> lawIds;
  final List<String> nextSteps;

  /// Steps the person ticked off, by their text.
  final List<String> done;

  /// Rows the person removed, which the agent must not write again.
  final List<String> removed;

  /// Short answers or questions the person can tap next.
  final List<String> asks;
  final CaseGuide? guide;
  final CaseApplication? application;

  const CaseFile({
    this.title = '',
    this.facts = const [],
    this.papers = const [],
    this.dates = const [],
    this.lawIds = const [],
    this.nextSteps = const [],
    this.done = const [],
    this.removed = const [],
    this.asks = const [],
    this.guide,
    this.application,
  });

  static const empty = CaseFile();

  CaseFile copyWith({
    String? title,
    List<CaseFact>? facts,
    List<CasePaper>? papers,
    List<CaseDate>? dates,
    List<String>? lawIds,
    List<String>? nextSteps,
    List<String>? done,
    List<String>? removed,
    List<String>? asks,
    CaseGuide? guide,
    CaseApplication? application,
  }) =>
      CaseFile(
        title: title ?? this.title,
        facts: facts ?? this.facts,
        papers: papers ?? this.papers,
        dates: dates ?? this.dates,
        lawIds: lawIds ?? this.lawIds,
        nextSteps: nextSteps ?? this.nextSteps,
        done: done ?? this.done,
        removed: removed ?? this.removed,
        asks: asks ?? this.asks,
        guide: guide ?? this.guide,
        application: application ?? this.application,
      );

  /// How many things are written in the file.
  int get itemCount =>
      facts.length +
      papers.length +
      dates.length +
      lawIds.length +
      nextSteps.length +
      (application != null ? 1 : 0);

  /// The four parts of a case, in order: the story, the law, the papers, the application.
  List<bool> get partsDone => [
        facts.isNotEmpty,
        lawIds.isNotEmpty,
        papers.isNotEmpty,
        application != null && application!.missing.isEmpty,
      ];

  /// What a language model is told about the file. What was typed into the application stays on this phone.
  Map<String, dynamic> forModel() => {
        'title': title,
        'facts': [
          for (final f in facts) {'label': f.label, 'value': f.value}
        ],
        'papers': [
          for (final p in papers) {'name': p.name, 'have': p.have}
        ],
        'dates': [
          for (final d in dates) {'what': d.what, 'when': d.when}
        ],
        'law_ids': lawIds,
        'next_steps': [
          for (final s in nextSteps) {'step': s, 'done': done.contains(s)}
        ],
        if (guide != null) 'guide': guide!.toJson(),
        if (application != null)
          'application': {'type': application!.type, 'still_missing': application!.missing},
      };

  /// One update_case_file call. Only sections the law search returned ([knownLaws]) can enter the file.
  CaseFile applyUpdate(Map<String, dynamic> args, Set<String> knownLaws,
      {String said = '', required DateTime now}) {
    String dated(dynamic v, int max) => withRealDates(_text(v, max), now: now, said: said);
    bool kept(String name) => !removed.any((r) => _same(r, name));
    final newFacts = [
      for (final f in _rows(args['facts'])) CaseFact(_text(f['label'], 60), dated(f['value'], 300)),
    ].where((f) => f.label.isNotEmpty && f.value.isNotEmpty && kept(f.label)).toList();
    final newPapers = [
      for (final p in _rows(args['papers'])) CasePaper(_text(p['name'], 400), have: p['have'] == true),
    ].where((p) => p.name.isNotEmpty && kept(p.name)).toList();
    final newDates = [
      for (final d in _rows(args['dates'])) CaseDate(_text(d['what'], 160), dated(d['when'], 80)),
    ].where((d) => d.what.isNotEmpty && d.when.isNotEmpty && kept(d.what)).toList();
    final laws = _list(args['law_ids']).whereType<String>().where(knownLaws.contains);
    final steps = _texts(args['next_steps'], 240, 4);
    final newTitle = _text(args['title'], 80);
    return copyWith(
      title: newTitle.isEmpty ? title : newTitle,
      facts: _upsert<CaseFact>(
          facts, newFacts, (f) => f.label, 20, (o, n) => o.was != null && _same(o.was!, n.value) ? o : n),
      papers: _upsert<CasePaper>(
          papers, newPapers, (p) => p.name, 15, (o, n) => o.mine ? o : o.copyWith(have: n.have)),
      dates: _upsert<CaseDate>(dates, newDates, (d) => d.what, 10, (_, n) => n),
      lawIds: {...lawIds, ...laws}.take(8).toList(),
      nextSteps: steps.isEmpty ? nextSteps : steps,
      asks: _texts(args['quick_replies'], 60, 3).where((a) => !_inventsDetail(a, said)).toList(),
    );
  }

  /// Puts a checked guide in the file, with its papers to tick off. A new guide takes the place of the last one.
  CaseFile withGuide(CaseGuide? next) {
    if (next == null || guide?.id == next.id) return this;
    final own = papers.where((p) => !p.guide || p.have).toList();
    return copyWith(
      guide: next,
      papers: _upsert<CasePaper>(
          own, [for (final n in next.papers) CasePaper(n, guide: true)], (p) => p.name, 15, (o, _) => o),
    );
  }

  CaseFile withLaws(Iterable<String> ids) => copyWith(lawIds: {...lawIds, ...ids}.take(8).toList());

  /* ---- What the person does by hand ---- */
  CaseFile correctFact(String label, String value) {
    final v = _text(value, 300);
    return copyWith(facts: [
      for (final f in facts)
        f.label == label && v.isNotEmpty && v != f.value ? CaseFact(label, v, was: f.value) : f,
    ]);
  }

  CaseFile removeFact(String label) => copyWith(
        facts: facts.where((f) => f.label != label).toList(),
        removed: _last([...removed, label], 20),
      );

  CaseFile togglePaper(String name) =>
      copyWith(papers: [for (final p in papers) p.name == name ? p.copyWith(have: !p.have, mine: true) : p]);

  CaseFile toggleStep(String step) => copyWith(
      done: done.contains(step) ? done.where((s) => s != step).toList() : _last([...done, step], 20));
}

List<dynamic> _list(dynamic v) => v is List ? v : const [];
List<T> _last<T>(List<T> l, int n) => l.length > n ? l.sublist(l.length - n) : l;
String _text(dynamic v, int max) => v is String ? cutTo(v.replaceAll(RegExp(r'\s+'), ' ').trim(), max) : '';
Iterable<Map> _rows(dynamic v) => _list(v).take(40).whereType<Map>();
List<String> _texts(dynamic v, int max, int count) =>
    _list(v).map((s) => _text(s, max)).where((s) => s.isNotEmpty).take(count).toList();
String _plain(String s) => nfc(s).toLowerCase().replaceAll(RegExp(r'[\s,।.;:()-]+'), ' ').trim();
bool _same(String a, String b) => _plain(a) == _plain(b);

/// Adds new rows and merges rows with the same name.
List<T> _upsert<T>(
    List<T> old, List<T> next, String Function(T) key, int max, T Function(T old, T next) merge) {
  final out = [...old];
  for (final row in next) {
    final i = out.indexWhere((o) => _same(key(o), key(row)));
    if (i >= 0) {
      out[i] = merge(out[i], row);
    } else {
      out.add(row);
    }
  }
  return out.take(max).toList();
}

final _detail = RegExp(
  nfc('(?<![\\p{L}\\p{M}])আমার\\s(?:\\S+\\s)?(?:নাম|ঠিকানা|নম্বর|নাম্বার|বয়স)(?![\\p{L}\\p{M}])'
      '|\\bmy (?:\\w+ )?(?:name|address|number|age) is\\b'
      '|(?<![\\p{L}\\p{M}])(?:${months.join('|')})(?:তে|ের|র|ে)?(?![\\p{L}\\p{M}])'),
  caseSensitive: false,
  unicode: true,
);

/// "My address is Dhaka": one tap would put a made-up detail in an application. Such a suggestion is left out.
bool _inventsDetail(String ask, String said) {
  final own = normalizeDigits(said);
  if (RegExp(r'\d+').allMatches(normalizeDigits(ask)).any((m) => !own.contains(m[0]!))) return true;
  return _detail.hasMatch(nfc(ask)) &&
      !RegExp(r'[?？]\s*$').hasMatch(ask) &&
      !_plain(said).contains(_plain(ask));
}
