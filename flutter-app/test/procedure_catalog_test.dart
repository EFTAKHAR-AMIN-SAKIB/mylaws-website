import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/data/local/bundled_pack_repository.dart';
import 'package:mylaws/data/local/bundled_procedure_catalog.dart';
import 'package:mylaws/domain/models/procedure_record.dart';

/// Wave 0.7 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): procedures.json (roadmap 3.1) ships with the
/// app, matches the website copy and version.json, and parses into ProcedureRecord.
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  final appProcedures = jsonDecode(File('assets/corpus/procedures.json').readAsStringSync()) as List<dynamic>;
  final version = jsonDecode(File('assets/corpus/version.json').readAsStringSync()) as Map<String, dynamic>;

  // A test-only record in the roadmap 3.1 shape (not legal content; never shipped).
  final fixture = <String, dynamic>{
    'id': 'proc_test_unpaid_wages_claim',
    'lifeStage': 'work_livelihood',
    'topic': 'unpaid_wages',
    'title': {'bn': 'বকেয়া মজুরির দাবি', 'en': 'Claiming unpaid wages'},
    'legalBasis': ['labour-123'],
    'office': 'office_type_labour_court',
    'online': {
      'url': 'https://example.gov.bd',
      'label': {'bn': 'অনলাইন আবেদন', 'en': 'Apply online'},
    },
    'documents': [
      {'bn': 'নিয়োগপত্র', 'en': 'Appointment letter'},
    ],
    'fees': [
      {
        'condition': {'bn': 'আবেদন ফি', 'en': 'Application fee'},
        'amountBdt': 300,
        'sourceId': 'labour-123',
      },
    ],
    'timeLimit': {'bn': '7 কর্মদিবস', 'en': '7 working days', 'sourceId': 'labour-123'},
    'steps': [
      {'order': 2, 'bn': 'ফটোকপি রাখুন', 'en': 'Keep a photocopy'},
      {'order': 1, 'bn': 'লিখিতভাবে জানান', 'en': 'Ask in writing', 'sourceId': 'labour-124'},
    ],
    'ifRefused': null,
    'draftType': null,
    'sourceUrls': ['https://bdlaws.minlaw.gov.bd/act-952.html'],
    'retrievalDate': '2026-12-14',
    'reviewStatus': 'auto_checked',
    'contentHash': 'abc',
  };

  test('the app ships the website procedures and version.json counts them', () {
    final web = jsonDecode(File('../src/data/corpus/procedures.json').readAsStringSync()) as List<dynamic>;
    expect(appProcedures, equals(web));
    expect(version['procedureCount'], appProcedures.length);
  });

  test('the bundled catalog loads (empty until wave 1) and the pack info counts it', () async {
    final all = await BundledProcedureCatalog().all();
    expect(all.length, appProcedures.length);
    expect(await BundledProcedureCatalog().forMatchedProvisions(['labour-123']), hasLength(lessThanOrEqualTo(all.length)));
    final info = await BundledPackRepository().info();
    expect(info.procedureCount, appProcedures.length);
  });

  test('ProcedureRecord parses the roadmap 3.1 shape', () {
    final p = ProcedureRecord.fromJson(fixture);
    expect(p.id, 'proc_test_unpaid_wages_claim');
    expect(p.title.of('bn'), 'বকেয়া মজুরির দাবি');
    expect(p.onlineUrl, 'https://example.gov.bd');
    expect(p.onlineLabel?.of('en'), 'Apply online');
    expect(p.fees.single.amountBdt, 300);
    expect(p.timeLimit?.sourceId, 'labour-123');
    expect(p.steps.map((s) => s.order), [1, 2], reason: 'steps are shown in order');
    expect(p.steps.last.sourceId, isNull, reason: 'neutral advice may have no source');
    expect(p.ifRefused, isNull);
    expect(p.sourceIds, unorderedEquals(['labour-123', 'labour-124']));
  });

  test('a procedure is offered only when one of its legal-basis provisions was matched', () {
    final wages = ProcedureRecord.fromJson(fixture);
    final birth = ProcedureRecord.fromJson({
      ...fixture,
      'id': 'proc_test_birth',
      'legalBasis': ['birth-death-15'],
    });
    final pool = [wages, birth];
    List<String> pick(List<String> ids) =>
        BundledProcedureCatalog.selectForMatchedProvisions(pool, ids).map((p) => p.id).toList();

    expect(pick(['labour-123']), ['proc_test_unpaid_wages_claim']);
    expect(pick(['consumer-51']), isEmpty);
    expect(pick([]), isEmpty);
    expect(pick(['birth-death-15', 'labour-123']), ['proc_test_birth', 'proc_test_unpaid_wages_claim']);
    expect(BundledProcedureCatalog.selectForMatchedProvisions(pool, ['labour-123', 'birth-death-15'], limit: 1).single.id,
        'proc_test_unpaid_wages_claim');
  });
}
