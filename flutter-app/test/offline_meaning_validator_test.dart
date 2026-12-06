import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/services/offline_llm/meaning_rules.g.dart';
import 'package:mylaws/core/services/offline_llm/offline_meaning_validator.dart';

/// The same error set the web runs (tests/meaning.test.ts): every real Phase D error must be caught,
/// every correct answer must pass.
void main() {
  test('embedded rules are the web rules (run node scripts/gen_meaning_rules.mjs after a change)', () {
    String lf(String s) => s.replaceAll('\r\n', '\n').trim();
    expect(lf(meaningRulesJson), lf(File('../src/lib/meaningRules.json').readAsStringSync()));
  });

  final file = jsonDecode(File('../tests/eval/meaning_errors.json').readAsStringSync()) as Map<String, dynamic>;
  final cases = (file['cases'] as List).cast<Map<String, dynamic>>();

  test('the set has the Phase D errors and correct answers', () {
    expect(cases.where((c) => (c['expect'] as List).isNotEmpty).length, greaterThanOrEqualTo(28));
    expect(cases.where((c) => (c['expect'] as List).isEmpty).length, greaterThanOrEqualTo(20));
  });

  for (final c in cases) {
    final expected = (c['expect'] as List).cast<String>();
    test('${c['id']}: ${expected.isEmpty ? 'passes' : 'catches ${expected.join(', ')}'}', () {
      final problems = OfflineMeaningValidator.check(
        answer: c['answer'] as String,
        question: c['question'] as String,
        isBangla: c['language'] == 'bn',
        sources: (c['sources'] as List)
            .map((s) => MeaningSource(s['id'] as String, s['text'] as String))
            .toList(),
      );
      final kinds = problems.map((p) => p.kind.wire).toSet();
      if (expected.isEmpty) {
        expect(problems, isEmpty, reason: problems.join(' | '));
      } else {
        for (final k in expected) {
          expect(kinds.contains(k), isTrue, reason: '$k not found; got ${problems.join(' | ')}');
        }
      }
    });
  }

  test('reads number, unit, negation and referent like the web', () {
    final q = OfflineMeaningValidator.extractQuantities(
        'দাবির সময়সীমা ৬ মাস নয় বরং ১২ (বার) মাস। অনধিক ২ বছর কারাদণ্ড বা পঞ্চাশ হাজার টাকা জরিমানা।');
    expect(q.any((x) => x.value == 6 && x.unit == 'month' && x.negated), isTrue);
    expect(q.any((x) => x.value == 12 && x.unit == 'month' && !x.negated), isTrue);
    expect(q.any((x) => x.value == 2 && x.unit == 'year' && x.ctx == 'penalty'), isTrue);
    expect(q.any((x) => x.value == 50000 && x.unit == 'money'), isTrue);
  });

  test('a short follow-up takes its topic from earlier turns', () {
    expect(OfflineMeaningValidator.offTopicSourceIds('কী কী কাগজ লাগবে?', ['acid-4'], ['মালিক তিন মাসের বেতন দেয়নি']),
        ['acid-4']);
    expect(OfflineMeaningValidator.offTopicSourceIds('কী কী কাগজ লাগবে?', ['labour-123'], ['মালিক তিন মাসের বেতন দেয়নি']),
        isEmpty);
    expect(OfflineMeaningValidator.offTopicSourceIds('হ্যালো', ['acid-4']), isEmpty);
  });
}
