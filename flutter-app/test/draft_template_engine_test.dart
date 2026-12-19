import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/domain/drafts/draft_template_catalog.dart';
import 'package:mylaws/domain/drafts/draft_templates.g.dart';
import 'package:mylaws/domain/models/draft_document.dart';
import 'package:mylaws/domain/models/fact.dart';

/// The app's template engine must render exactly what the website's does (src/lib/draftTemplateEngine.mjs):
/// test/fixtures/draft_templates_golden.json is written by scripts/gen_draft_templates.mjs from the website
/// engine, and tests/draft_templates.test.ts checks the website against the same file.
void main() {
  final catalog = DraftTemplateCatalog.bundled;

  test('the generated constant is src/data/drafts/templates.json', () {
    final json = File('../src/data/drafts/templates.json').readAsStringSync().replaceAll('\r\n', '\n').trimRight();
    expect(draftTemplatesJson.replaceAll('\r\n', '\n'), '$json\n');
  });

  test('renders every golden case exactly as the website engine does', () {
    final golden = jsonDecode(File('test/fixtures/draft_templates_golden.json').readAsStringSync()) as Map<String, dynamic>;
    expect(golden['templatesVersion'], catalog.templatesVersion);
    final cases = (golden['cases'] as List).cast<Map<String, dynamic>>();
    expect(cases.length, greaterThan(50));
    for (final c in cases) {
      final values = (c['values'] as Map<String, dynamic>).map((k, v) => MapEntry(k, v as String));
      final out = catalog.render(c['template'] as String, values);
      final expected = c['expected'] as Map<String, dynamic>;
      final where = '${c['template']} $values';
      expect(out.paragraphs, (expected['paragraphs'] as List).cast<String>(), reason: where);
      expect(out.unresolved, (expected['unresolved'] as List).cast<String>(), reason: where);
    }
  });

  test('every built-in draft type has a template with fields and an offer text', () {
    for (final t in DocumentType.builtIn) {
      expect(catalog.has(t.name), isTrue, reason: t.name);
      expect(t.fields, isNotEmpty, reason: t.name);
      expect(t.offerBn, isNotEmpty, reason: t.name);
      expect(t.groups, isNotEmpty, reason: t.name);
    }
    expect(DocumentType.values.length, DocumentType.builtIn.length);
  });

  test('the recipient starts as the usual office and the application date must be filled', () {
    final doc = DraftDocument.createDefault(type: DocumentType.gd);
    expect(doc.recipient, DocumentType.gd.recipientDefaultBn);
    expect(doc.unresolvedPlaceholders, isNot(contains('recipient')));
    expect(doc.unresolvedPlaceholders, contains('applicationDate')); // was exportable with "[আবেদনের তারিখ লিখুন]"
    expect(doc.templateId, 'gd-application-v3');
    expect(doc.templateVersion, catalog.templatesVersion);
  });

  test('a cheque notice is addressed to the drawer; an older draft\'s recipient carries over', () {
    final doc = DraftDocument.createDefault(type: DocumentType.cheque_dishonour, facts: const [
      Fact(fieldId: 'recipient', value: 'করিম উদ্দিন', status: FactStatus.userConfirmed, provenance: 'user'),
      Fact(fieldId: 'chequeDetails', value: 'চেক নং ১২৩', status: FactStatus.userConfirmed, provenance: 'user'),
    ]);
    expect(doc.recipient, 'করিম উদ্দিন');
    expect(doc.body, contains('প্রাপক (চেক প্রদানকারী):\nকরিম উদ্দিন'));
    expect(doc.body, contains('চেক নং ১২৩'));
    expect(doc.unresolvedPlaceholders, isNot(contains('respondent')));
    expect(doc.unresolvedPlaceholders, isNot(contains('chequeNo')));
  });

  test('bail: an older draft\'s "date" is the arrest date; grounds appear only when chosen', () {
    final values = {'date': '১ জুন'};
    final text = DraftDocument.getTemplateText(DocumentType.bail_petition, factsMap: values);
    expect(text, contains('গত ১ জুন তারিখে অত্র মামলায় গ্রেপ্তার'));
    expect(text, isNot(contains('জামিনের বিবেচ্য বিষয়')));
    final chosen = DraftDocument.getTemplateText(DocumentType.bail_petition, factsMap: {'bailGrounds': 'woman,noRecord'});
    expect(chosen, contains('ক. আসামি একজন নারী'));
    expect(chosen, contains('খ. আসামি ইতিপূর্বে কোনো মামলায় দণ্ডিত হন নাই'));
  });

  test('the parser refuses broken files', () {
    expect(() => DraftTemplateCatalog.parse('{}'), throwsFormatException);
    expect(() => DraftTemplateCatalog.parse('{"schema":"mylaws-draft-templates/1","templatesVersion":"1"}'),
        throwsFormatException);
    final j = jsonDecode(draftTemplatesJson) as Map<String, dynamic>;
    ((j['templates'] as List).first as Map)['fields'] = [
      {'key': 'noSuchField'}
    ];
    expect(() => DraftTemplateCatalog.parse(jsonEncode(j)), throwsFormatException);
    expect(DraftTemplateCatalog.validatePackJson('{"schema":"mylaws-draft-templates/2"}'), isFalse);
    expect(DraftTemplateCatalog.validatePackJson(draftTemplatesJson), isTrue);
  });

  test("every built-in draft has a subject taken from its subject paragraph", () {
    for (final type in DocumentType.builtIn) {
      final subject = DraftDocument.subjectOf(type, DraftDocument.getTemplateParagraphs(type));
      expect(subject, isNot(type.titleBn), reason: type.name);
      expect(subject.startsWith("\u09AC\u09BF\u09B7"), isFalse, reason: "${type.name}: prefix kept");
      expect(subject.length, greaterThan(15), reason: type.name);
    }
    // য় stored as য + nukta is read too.
    expect(DraftDocument.subjectOf(DocumentType.gd, ["\u09AC\u09BF\u09B7\u09AF\u09BC: X Y"]), "X Y");
    expect(DraftDocument.subjectOf(DocumentType.gd, const ["no subject"]), DocumentType.gd.titleBn);
  });
}
