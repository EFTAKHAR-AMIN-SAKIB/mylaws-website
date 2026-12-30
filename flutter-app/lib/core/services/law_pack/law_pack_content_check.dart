import 'dart:convert';

import '../../../domain/drafts/draft_template_catalog.dart';
import '../../../domain/models/procedure_record.dart';
import '../../../domain/models/source_record.dart';
import '../bangla_spelling.dart';
import '../offline_bank/offline_bank.dart';
import '../offline_llm/offline_meaning_validator.dart';
import '../offline_topic_guides.dart';
import 'law_pack_manifest.dart';

/// Parse-test of an unpacked pack: everything the loaders will do with it, done once in staging,
/// before the pack is switched on. Pure Dart, run off the UI isolate. Throws [LawPackException] (corrupt).
class LawPackContentCheck {
  static void check(Map<String, String> texts, LawPackManifest m) {
    dynamic parse(String path) {
      final t = texts[path];
      if (t == null) throw LawPackException(LawPackError.corrupt, 'missing $path');
      try {
        return jsonDecode(t);
      } catch (_) {
        throw LawPackException(LawPackError.corrupt, '$path is not JSON');
      }
    }

    T as<T>(dynamic v, String what) {
      if (v is! T) throw LawPackException(LawPackError.corrupt, what);
      return v;
    }

    final version = as<Map<String, dynamic>>(parse('corpus/version.json'), 'version.json');
    if (version['corpusVersion'] != m.corpusVersion || version['contentHash'] != m.contentHash) {
      throw const LawPackException(LawPackError.corrupt, 'version.json does not match the manifest');
    }
    final published = DateTime.tryParse(version['publishedAt'] as String? ?? '');
    if (published == null || !published.toUtc().isAtSameMomentAs(m.corpusPublishedAt)) {
      throw const LawPackException(LawPackError.corrupt, 'version.json publishedAt');
    }
    final provisions = as<List<dynamic>>(parse('corpus/provisions.json'), 'provisions.json');
    final acts = as<List<dynamic>>(parse('corpus/acts.json'), 'acts.json');
    final procedures = as<List<dynamic>>(parse('corpus/procedures.json'), 'procedures.json');
    void count(String key, List<dynamic> list) {
      if (version[key] != list.length) throw LawPackException(LawPackError.corrupt, '$key does not match');
    }

    count('provisionCount', provisions);
    count('actsCount', acts);
    count('procedureCount', procedures);
    if (provisions.isEmpty) throw const LawPackException(LawPackError.corrupt, 'no provisions');
    final ids = <String>{};
    for (final p in provisions) {
      final map = as<Map<String, dynamic>>(p, 'provision');
      final id = map['id'];
      if (id is! String || id.isEmpty || !ids.add(id)) throw const LawPackException(LawPackError.corrupt, 'provision id');
      SourceRecord.fromJson(map); // what LegalProvisionsCatalog does with it
    }
    for (final a in acts) {
      as<Map<String, dynamic>>(a, 'act');
    }
    for (final pr in procedures) {
      ProcedureRecord.fromJson(as<Map<String, dynamic>>(pr, 'procedure'));
    }

    final bank = as<Map<String, dynamic>>(parse('offline_bank/bank.json'), 'bank.json');
    final concepts = as<Map<String, dynamic>>(parse('offline_bank/concepts.json'), 'concepts.json');
    final flows = as<Map<String, dynamic>>(parse('offline_bank/flows.json'), 'flows.json');
    if (bank['corpusVersion'] != m.corpusVersion) {
      // OfflineBank refuses a bank built for another corpus: corpus and bank must ship together.
      throw const LawPackException(LawPackError.corrupt, 'bank is for another corpus');
    }
    final OfflineBank b;
    try {
      b = OfflineBank.fromJson(bank, concepts, flows: flows);
    } catch (e) {
      throw LawPackException(LawPackError.corrupt, 'bank: $e');
    }
    if (b.intentCount == 0) throw const LawPackException(LawPackError.corrupt, 'bank has no intents');

    try {
      OfflineMeaningValidator.validateRules(texts['meaning/meaning_rules.json'] ?? '');
    } catch (e) {
      throw LawPackException(LawPackError.corrupt, 'meaning rules: $e');
    }

    // Guides and spelling words are optional too, with the same rule: another schema is left alone (the app keeps
    // its bundled copy), a broken file of a schema this app reads makes the pack corrupt.
    bool ours(String path, String schema) {
      if (!texts.containsKey(path)) return false;
      final j = parse(path);
      return j is! Map || j['schema'] == schema;
    }

    if (ours('offline_bank/guides.json', OfflineTopicGuide.schema)) {
      try {
        final (everyday, topics) = OfflineTopicGuide.parse(texts['offline_bank/guides.json']!);
        for (final id in [...everyday, ...topics].expand((g) => g.sourceIds)) {
          if (!ids.contains(id)) throw FormatException('unknown provision $id');
        }
      } catch (e) {
        throw LawPackException(LawPackError.corrupt, 'guides: $e');
      }
    }
    if (ours('offline_bank/spelling.json', BanglaSpelling.schema)) {
      try {
        BanglaSpelling.parse(texts['offline_bank/spelling.json']!);
      } catch (e) {
        throw LawPackException(LawPackError.corrupt, 'spelling: $e');
      }
    }

    // Draft templates are optional. A file of a schema this app does not read is left alone (the app keeps
    // its bundled templates); a broken one of its own schema makes the pack corrupt.
    final drafts = texts['drafts/templates.json'];
    if (drafts != null) {
      try {
        DraftTemplateCatalog.validatePackJson(drafts);
      } catch (e) {
        throw LawPackException(LawPackError.corrupt, 'draft templates: $e');
      }
    }
  }
}
