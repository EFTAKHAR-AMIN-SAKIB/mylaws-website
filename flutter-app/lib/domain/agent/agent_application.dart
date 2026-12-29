import '../drafts/draft_template_catalog.dart';
import '../models/draft_document.dart';
import '../models/fact.dart';
import 'agent_text.dart';
import 'case_file.dart';

/// The agent's application tools. They run on this phone with the same templates as the Drafts screen; nothing is
/// uploaded. A port of src/lib/agent/application.ts.
class AgentApplication {
  AgentApplication._();

  static DraftTemplateCatalog get _catalog => DraftTemplateCatalog.instance;

  static DocumentType? typeOf(dynamic raw) =>
      raw is String && _catalog.has(raw) && DocumentType.values.any((t) => t.name == raw)
          ? DocumentType.fromString(raw)
          : null;

  /// Filled in for the person; they can change them on the draft's own page.
  static Map<String, String> automaticFields(DocumentType type, DateTime now) => {
        'recipient': type.recipientDefaultBn,
        'applicationDate': bnDate(0, now),
      };

  /// What the model gets for get_application_fields.
  static Map<String, dynamic> describe(DocumentType type, bool isBangla, DateTime now) {
    final auto = automaticFields(type, now);
    final all = type.fields;
    final byKey = {for (final f in all) f.key: f};
    String? describeWhen(DraftCondition w) {
      String label(String id) =>
          byKey[w.field]?.options.where((o) => o.id == id).map((o) => isBangla ? o.bn : o.en).firstOrNull ??
          id;
      if (w.isAny?.isNotEmpty ?? false) return '${w.field} is ${w.isAny!.map(label).join(' or ')}';
      if (w.isNot?.isNotEmpty ?? false) return '${w.field} is not ${w.isNot!.map(label).join(' or ')}';
      if (w.filled != null) return '${w.field} is ${w.filled! ? 'filled' : 'empty'}';
      return null;
    }

    return {
      'type': type.name,
      'fields': [
        for (final f in all)
          if (!auto.containsKey(f.key) && f.key != 'nidNumber')
            {
              'key': f.key,
              'ask_for': f.label(isBangla),
              'required': f.required,
              if (f.when != null && describeWhen(f.when!) != null) 'only_when': describeWhen(f.when!),
              if (f.options.isNotEmpty) ...{
                'options': [
                  for (final o in f.options) {'id': o.id, 'means': isBangla ? o.bn : o.en}
                ],
                'many': f.kind == DraftFieldKind.multichoice,
              },
            },
      ],
      'note':
          'Ask only for required details that are still missing, one at a time. Never ask for an NID number. The office name and the date are filled in already. For a papers… or attachments field, give only what the person has said they have and will attach; leave it out otherwise.',
    };
  }

  /// Checks the model's values against the template and works out what is still missing.
  static CaseApplication build(
    DocumentType type,
    dynamic rawValues, {
    Map<String, String> previous = const {},
    String said = '',
    required DateTime now,
  }) {
    final specs = {for (final f in type.fields) f.key: f};
    final values = {...automaticFields(type, now), ...previous};
    for (final row in rawValues is List ? rawValues.take(40) : const <dynamic>[]) {
      if (row is! Map || row['value'] is! String) continue;
      final spec = specs[row['key']];
      if (spec == null) continue;
      var value = cutTo((row['value'] as String).trim(), 1500);
      if (spec.options.isNotEmpty) {
        final ids = {for (final o in spec.options) o.id};
        final chosen = value.split(',').map((x) => x.trim()).where(ids.contains);
        value = (spec.kind == DraftFieldKind.multichoice ? chosen : chosen.take(1)).join(',');
      } else {
        value = withRealDates(value, now: now, said: said);
      }
      if (value.isNotEmpty) values[spec.key] = value;
    }
    final missing = [
      for (final f in type.activeFields(values))
        if (f.required && (values[f.key]?.trim() ?? '').isEmpty) f.key,
    ];
    return CaseApplication(type.name, values, missing);
  }

  /// The draft to open, read and correct on the Drafts editor.
  static DraftDocument toDraft(CaseApplication application) => DraftDocument.createDefault(
        type: DocumentType.fromString(application.type),
        facts: [
          for (final e in application.values.entries)
            if (e.value.trim().isNotEmpty) Fact(fieldId: e.key, value: e.value, isExtracted: true),
        ],
      );
}
