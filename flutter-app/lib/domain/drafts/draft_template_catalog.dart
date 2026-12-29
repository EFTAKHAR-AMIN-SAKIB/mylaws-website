import 'dart:convert';

import '../../core/logging/app_logger.dart';
import 'draft_templates.g.dart';

/// Draft templates (schema "mylaws-draft-templates/1"): what each draft asks for and the fixed text it is
/// built from. The one source is src/data/drafts/templates.json; the app starts from the copy generated into
/// draft_templates.g.dart and switches to the law pack's drafts/templates.json when a pack brings newer
/// templates, so a wording or legal correction reaches the app without an APK.
///
/// This is a line-for-line port of src/lib/draftTemplateEngine.mjs (the website's engine). Both are checked
/// against test/fixtures/draft_templates_golden.json, so the two render the same draft. The language:
///
///   {{key}}         the value; if empty "[<label> লিখুন]" (a choice: "বেছে নিন") and key counts as unresolved
///   {{key?}}        optional: the value or nothing      {{key?text}}  optional: the value or [text]
///   {{key|date}}    "গত " before the value              {{key|amount}} " টাকা" after it unless it names one
///   {{key|list}}    a multiple choice as lines "ক. …"   {{key|join}}  as "a, b ও c" (option labels)
///   {{#}}           the next paragraph number, counted over the paragraphs shown
class DraftTemplateCatalog {
  static const String schema = 'mylaws-draft-templates/1';

  final String templatesVersion;
  final Map<String, DraftFieldDef> fields;
  final List<DraftTemplate> templates;
  final Map<String, DraftTemplate> _byId;

  DraftTemplateCatalog._(this.templatesVersion, this.fields, this.templates)
      : _byId = {for (final t in templates) t.id: t};

  /// The templates in use. Starts as the bundled copy; [usePackJson] swaps in a law pack's.
  static DraftTemplateCatalog instance = bundled;

  /// The templates this build of the app was made with.
  static final DraftTemplateCatalog bundled = DraftTemplateCatalog.parse(draftTemplatesJson);

  /// Parses and checks [text]; throws [FormatException] when it is not a usable template file.
  factory DraftTemplateCatalog.parse(String text) {
    final raw = jsonDecode(text);
    if (raw is! Map<String, dynamic>) throw const FormatException('draft templates: not an object');
    if (raw['schema'] != schema) throw FormatException('draft templates: schema ${raw['schema']}');
    final version = raw['templatesVersion'];
    if (version is! String || !RegExp(r'^\d+\.\d+\.\d+$').hasMatch(version)) {
      throw const FormatException('draft templates: templatesVersion');
    }
    final rawFields = raw['fields'];
    final rawTemplates = raw['templates'];
    if (rawFields is! Map<String, dynamic> || rawTemplates is! List || rawTemplates.isEmpty) {
      throw const FormatException('draft templates: fields or templates missing');
    }
    final fields = {
      for (final e in rawFields.entries) e.key: DraftFieldDef._fromJson(e.key, e.value),
    };
    final templates = [for (final t in rawTemplates) DraftTemplate._fromJson(t, fields)];
    final ids = <String>{};
    for (final t in templates) {
      if (!ids.add(t.id)) throw FormatException('draft templates: ${t.id} twice');
    }
    final catalog = DraftTemplateCatalog._(version, fields, List.unmodifiable(templates));
    for (final t in templates) {
      catalog.render(t.id, const {}); // every template must render
    }
    return catalog;
  }

  /// Checks a pack's templates the way the app will use them; throws on a broken file.
  /// Returns false (ignore, do not fail the pack) when the file is of a schema this app does not read.
  static bool validatePackJson(String text) {
    final raw = jsonDecode(text);
    if (raw is Map && raw['schema'] != schema) return false;
    DraftTemplateCatalog.parse(text);
    return true;
  }

  /// Uses a law pack's templates when they are of this schema and not older than the bundled ones.
  /// Anything else keeps the bundled templates. Returns whether the pack's are now in use.
  static bool usePackJson(String? text) {
    if (text == null) {
      instance = bundled;
      return false;
    }
    try {
      final c = DraftTemplateCatalog.parse(text);
      if (_compareVersions(c.templatesVersion, bundled.templatesVersion) < 0) {
        instance = bundled;
        return false;
      }
      final missing = bundled.templates.where((t) => !c.has(t.id)).map((t) => t.id).toList();
      if (missing.isNotEmpty) {
        // A pack may correct or add templates, never take one away from this build.
        AppLogger.w('Draft templates from the law pack not used: missing $missing');
        instance = bundled;
        return false;
      }
      instance = c;
      return true;
    } catch (e) {
      AppLogger.w('Draft templates from the law pack not used ($e)');
      instance = bundled;
      return false;
    }
  }

  DraftTemplate? template(String id) => _byId[id];
  bool has(String id) => _byId.containsKey(id);

  /// The form fields of template [id] in order (empty if there is no such template).
  List<DraftFieldSpec> fieldsOf(String id) {
    final t = _byId[id];
    if (t == null) return const [];
    return [for (final f in t.fields) _spec(f)];
  }

  /// Whether field [fieldKey] is active for template [id] given [values].
  bool isFieldActive(String id, String fieldKey, [Map<String, String> values = const {}]) {
    final t = _byId[id];
    if (t == null) return false;
    final f = t.fields.where((x) => x.key == fieldKey).firstOrNull;
    if (f == null) return false;
    return f.when == null || _whenHolds(t, values, f.when!);
  }

  /// The active form fields of template [id] for [values], in order.
  List<DraftFieldSpec> activeFieldsOf(String id, [Map<String, String> values = const {}]) {
    final t = _byId[id];
    if (t == null) return const [];
    return [
      for (final f in t.fields)
        if (f.when == null || _whenHolds(t, values, f.when!)) _spec(f),
    ];
  }

  DraftFieldSpec _spec(DraftFieldRef f) {
    final base = fields[f.key];
    return DraftFieldSpec(
      key: f.key,
      required: f.required,
      bn: f.bn ?? base?.bn ?? f.key,
      en: f.en ?? base?.en ?? f.key,
      kind: base?.kind ?? DraftFieldKind.text,
      multiline: base?.multiline ?? false,
      options: base?.options ?? const [],
      aliases: base?.aliases ?? const [],
      defaultValue: f.defaultValue,
      when: f.when,
    );
  }

  /// Renders template [id] with [values] (field key -> text; a choice holds option ids, "a" or "a,b").
  DraftRender render(String id, Map<String, String> values) {
    final t = _byId[id];
    if (t == null) throw ArgumentError('no draft template $id');
    final specs = {for (final f in t.fields) f.key: _spec(f)};
    final unresolved = <String>[];
    final paragraphs = <String>[];
    var number = 0;
    for (final p in t.paragraphs) {
      if (p.when != null && !_whenHolds(t, values, p.when!)) continue;
      final local = <String>[];
      final keptLines = <String>[];
      for (final line in p.text.split('\n')) {
        var hasNonEmptyToken = false;
        var hasEmptyOptional = false;
        final lineUnresolved = <String>[];
        final outLine = line.replaceAllMapped(_tokenRe, (m) {
          final key = m.group(1)!;
          if (key == '#') return _numberMark;
          final filter = m.group(2);
          final optional = m.group(3) != null;
          final fallback = m.group(4) ?? '';
          final spec = specs[key] ?? _spec(DraftFieldRef(key: key));
          final v = _valueOf(values, spec);
          if (!v.isEmpty) {
            hasNonEmptyToken = true;
            return _format(spec, v, filter);
          }
          if (optional) {
            final fb = fallback.trim();
            if (fb.isNotEmpty) {
              hasNonEmptyToken = true;
            } else {
              hasEmptyOptional = true;
            }
            return fb;
          }
          hasNonEmptyToken = true;
          lineUnresolved.add(key);
          final verb = spec.isChoice ? 'বেছে নিন' : 'লিখুন';
          return '[${spec.bn} $verb]';
        });
        if (hasEmptyOptional && !hasNonEmptyToken) continue;
        for (final k in lineUnresolved) {
          if (!local.contains(k)) local.add(k);
        }
        keptLines.add(outLine);
      }
      final out = keptLines.join('\n');
      if (out.replaceAll(_numberMark, '').replaceAll(_blankRe, '').isEmpty) continue;
      final numbered = out.contains(_numberMark) ? out.replaceAll(_numberMark, bnNumber(++number)) : out;
      for (final k in local) {
        if (!unresolved.contains(k)) unresolved.add(k);
      }
      paragraphs.add(numbered);
    }
    return DraftRender(paragraphs, unresolved);
  }

  bool _whenHolds(DraftTemplate t, Map<String, String> values, DraftCondition when) {
    final ref = t.fields.where((f) => f.key == when.field).firstOrNull ?? DraftFieldRef(key: when.field);
    final v = _valueOf(values, _spec(ref));
    final ids = v.ids ?? (v.text.isEmpty ? const <String>[] : [v.text]);
    if (when.filled != null) return when.filled == !v.isEmpty;
    if (when.isAny != null) return ids.any(when.isAny!.contains);
    if (when.isNot != null) return !ids.any(when.isNot!.contains);
    return true;
  }

  static final _tokenRe = RegExp(r'\{\{\s*(#|[A-Za-z][A-Za-z0-9_]*)(?:\|([a-z]+))?(\?([^}]*))?\s*\}\}');
  static final _blankRe = RegExp(r'[\s.:।]');
  static const _numberMark = '\u0000#\u0000';
  static const _bnDigits = '০১২৩৪৫৬৭৮৯';
  static const _bnLetters = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ', 'ট', 'ঠ'];

  static String bnNumber(int n) =>
      n.toString().replaceAllMapped(RegExp(r'\d'), (m) => _bnDigits[int.parse(m.group(0)!)]);

  static String _raw(Map<String, String> values, DraftFieldSpec spec) {
    for (final k in [spec.key, ...spec.aliases]) {
      final v = values[k]?.trim();
      if (v != null && v.isNotEmpty && !v.startsWith('[')) return v;
    }
    return '';
  }

  static _Value _valueOf(Map<String, String> values, DraftFieldSpec spec) {
    var v = _raw(values, spec);
    if (v.isEmpty && spec.defaultValue != null) v = spec.defaultValue!.join(',');
    if (spec.isChoice) {
      return _Value.ids(v.isEmpty ? const [] : v.split(',').map((s) => s.trim()).where((s) => s.isNotEmpty).toList());
    }
    return _Value.text(v);
  }

  static String _optionText(DraftFieldSpec spec, String id, bool label) {
    final o = spec.options.where((x) => x.id == id).firstOrNull;
    if (o == null) return id;
    return label ? o.bn : (o.text ?? o.bn);
  }

  static String _joinBn(List<String> parts) {
    if (parts.length <= 1) return parts.join();
    return '${parts.sublist(0, parts.length - 1).join(', ')} ও ${parts.last}';
  }

  static String _format(DraftFieldSpec spec, _Value v, String? filter) {
    final ids = v.ids;
    if (ids != null) {
      if (filter == 'list') {
        return [
          for (var i = 0; i < ids.length; i++)
            '${i < _bnLetters.length ? _bnLetters[i] : bnNumber(i + 1)}. ${_optionText(spec, ids[i], false)}',
        ].join('\n');
      }
      if (filter == 'join') return _joinBn([for (final id in ids) _optionText(spec, id, true)]);
      return _joinBn([for (final id in ids) _optionText(spec, id, false)]);
    }
    final t = v.text;
    if (filter == 'date') return t.startsWith('গত ') ? t : 'গত $t';
    if (filter == 'amount') {
      return RegExp(r'টাকা|bdt|tk|/-', caseSensitive: false).hasMatch(t) ? t : '$t টাকা';
    }
    return t;
  }

  static int _compareVersions(String a, String b) {
    final pa = a.split('.').map((s) => int.tryParse(s) ?? 0).toList();
    final pb = b.split('.').map((s) => int.tryParse(s) ?? 0).toList();
    for (var i = 0; i < 3; i++) {
      final d = (i < pa.length ? pa[i] : 0) - (i < pb.length ? pb[i] : 0);
      if (d != 0) return d;
    }
    return 0;
  }
}

class _Value {
  final String text;
  final List<String>? ids;
  const _Value.text(this.text) : ids = null;
  const _Value.ids(List<String> this.ids) : text = '';
  bool get isEmpty => ids != null ? ids!.isEmpty : text.isEmpty;
}

class DraftRender {
  final List<String> paragraphs;

  /// Field keys still shown as "[… লিখুন]", in order of first appearance.
  final List<String> unresolved;
  const DraftRender(this.paragraphs, this.unresolved);
}

enum DraftFieldKind { text, choice, multichoice }

class DraftOption {
  final String id;
  final String bn;
  final String en;
  final String? text;
  const DraftOption({required this.id, required this.bn, required this.en, this.text});
}

class DraftFieldDef {
  final String bn;
  final String en;
  final DraftFieldKind kind;
  final bool multiline;
  final List<DraftOption> options;
  final List<String> aliases;
  const DraftFieldDef({
    required this.bn,
    required this.en,
    this.kind = DraftFieldKind.text,
    this.multiline = false,
    this.options = const [],
    this.aliases = const [],
  });

  factory DraftFieldDef._fromJson(String key, dynamic j) {
    if (j is! Map<String, dynamic> || j['bn'] is! String || j['en'] is! String) {
      throw FormatException('draft templates: field $key');
    }
    final kind = switch (j['kind']) {
      null || 'text' => DraftFieldKind.text,
      'choice' => DraftFieldKind.choice,
      'multichoice' => DraftFieldKind.multichoice,
      final k => throw FormatException('draft templates: field $key kind $k'),
    };
    final options = <DraftOption>[
      for (final o in (j['options'] as List? ?? const []))
        if (o is Map<String, dynamic> && o['id'] is String && o['bn'] is String && o['en'] is String)
          DraftOption(id: o['id'] as String, bn: o['bn'] as String, en: o['en'] as String, text: o['text'] as String?)
        else
          throw FormatException('draft templates: field $key option'),
    ];
    if (kind != DraftFieldKind.text && options.isEmpty) throw FormatException('draft templates: $key has no options');
    return DraftFieldDef(
      bn: j['bn'] as String,
      en: j['en'] as String,
      kind: kind,
      multiline: j['multiline'] == true,
      options: List.unmodifiable(options),
      aliases: [for (final a in (j['aliases'] as List? ?? const [])) a.toString()],
    );
  }
}

class DraftFieldRef {
  final String key;
  final bool required;
  final String? bn;
  final String? en;
  final List<String>? defaultValue;
  final DraftCondition? when;
  const DraftFieldRef({required this.key, this.required = false, this.bn, this.en, this.defaultValue, this.when});
}

/// A field as the form shows it: its template's labels over the shared ones.
class DraftFieldSpec {
  final String key;
  final bool required;
  final String bn;
  final String en;
  final DraftFieldKind kind;
  final bool multiline;
  final List<DraftOption> options;
  final List<String> aliases;
  final List<String>? defaultValue;
  final DraftCondition? when;
  const DraftFieldSpec({
    required this.key,
    required this.required,
    required this.bn,
    required this.en,
    required this.kind,
    required this.multiline,
    required this.options,
    required this.aliases,
    this.defaultValue,
    this.when,
  });

  bool get isChoice => kind != DraftFieldKind.text;
  String label(bool isBn) => isBn ? bn : en;
}

class DraftCondition {
  final String field;
  final List<String>? isAny;
  final List<String>? isNot;
  final bool? filled;
  const DraftCondition({required this.field, this.isAny, this.isNot, this.filled});
}

class DraftParagraph {
  final String text;
  final DraftCondition? when;
  const DraftParagraph(this.text, [this.when]);
}

class DraftTemplate {
  final String id;
  final List<String> groups;
  final String icon;
  final String category;
  final String titleBn;
  final String titleEn;
  final String categoryLabelBn;
  final String categoryLabelEn;
  final String recipientDefaultBn;
  final String recipientDefaultEn;
  final String shortDescBn;
  final String shortDescEn;
  final String offerBn;
  final String offerEn;
  final List<String> legalBasis;
  final List<DraftFieldRef> fields;
  final List<DraftParagraph> paragraphs;

  const DraftTemplate({
    required this.id,
    required this.groups,
    required this.icon,
    required this.category,
    required this.titleBn,
    required this.titleEn,
    required this.categoryLabelBn,
    required this.categoryLabelEn,
    required this.recipientDefaultBn,
    required this.recipientDefaultEn,
    required this.shortDescBn,
    required this.shortDescEn,
    required this.offerBn,
    required this.offerEn,
    required this.legalBasis,
    required this.fields,
    required this.paragraphs,
  });

  bool hasField(String key) => fields.any((f) => f.key == key);

  factory DraftTemplate._fromJson(dynamic j, Map<String, DraftFieldDef> fieldDefs) {
    if (j is! Map<String, dynamic> || j['id'] is! String) throw const FormatException('draft templates: template');
    final id = j['id'] as String;
    String s(String k) {
      final v = j[k];
      if (v is! String || v.trim().isEmpty) throw FormatException('draft templates: $id.$k');
      return v;
    }

    List<String> strings(dynamic v) => [for (final x in (v as List? ?? const [])) x.toString()];
    DraftCondition? parseWhen(dynamic w, String where) {
      if (w == null) return null;
      if (w is Map<String, dynamic> && w['field'] is String) {
        return DraftCondition(
          field: w['field'] as String,
          isAny: w['is'] == null ? null : strings(w['is']),
          isNot: w['isNot'] == null ? null : strings(w['isNot']),
          filled: w['filled'] as bool?,
        );
      }
      throw FormatException('draft templates: $where condition');
    }

    final fields = <DraftFieldRef>[];
    for (final f in (j['fields'] as List? ?? const [])) {
      if (f is! Map<String, dynamic> || f['key'] is! String) throw FormatException('draft templates: $id field');
      final key = f['key'] as String;
      if (!fieldDefs.containsKey(key)) throw FormatException('draft templates: $id.$key is not a field');
      final d = f['default'];
      fields.add(DraftFieldRef(
        key: key,
        required: f['required'] == true,
        bn: f['bn'] as String?,
        en: f['en'] as String?,
        defaultValue: d == null ? null : (d is List ? strings(d) : [d.toString()]),
        when: parseWhen(f['when'], '$id field $key'),
      ));
    }
    final paragraphs = <DraftParagraph>[];
    for (final p in (j['paragraphs'] as List? ?? const [])) {
      if (p is String) {
        paragraphs.add(DraftParagraph(p));
      } else if (p is Map<String, dynamic> && p['text'] is String) {
        paragraphs.add(DraftParagraph(p['text'] as String, parseWhen(p['when'], '$id paragraph')));
      } else {
        throw FormatException('draft templates: $id paragraph');
      }
    }
    if (fields.isEmpty || paragraphs.isEmpty) throw FormatException('draft templates: $id is empty');
    return DraftTemplate(
      id: id,
      groups: strings(j['groups']),
      icon: s('icon'),
      category: s('category'),
      titleBn: s('titleBn'),
      titleEn: s('titleEn'),
      categoryLabelBn: s('categoryLabelBn'),
      categoryLabelEn: s('categoryLabelEn'),
      recipientDefaultBn: s('recipientDefaultBn'),
      recipientDefaultEn: s('recipientDefaultEn'),
      shortDescBn: s('shortDescBn'),
      shortDescEn: s('shortDescEn'),
      offerBn: s('offerBn'),
      offerEn: s('offerEn'),
      legalBasis: strings(j['legalBasis']),
      fields: List.unmodifiable(fields),
      paragraphs: List.unmodifiable(paragraphs),
    );
  }
}
