// Phase D benchmark harness for on-device models (docs/PROGRESS.md, section 16).
//
// Skipped in normal runs. Two steps, both through the app's real code:
// 1. Export the prompts: for 40 Bangla + 20 English legal questions from tests/eval/citizen_questions.json,
//    ask the offline engine which provisions it would cite, build GroundingSources from the bundled pack
//    and the exact prompts OfflinePromptBuilder makes.
//      flutter test test/bench/offline_llm_bench_test.dart --dart-define=BENCH_EXPORT=<out.json>
// 2. After a model has answered them (outside the app), check every output with the same checks
//    GroundedOfflineComposer.compose applies (length, script, OfflineGroundingValidator).
//      flutter test test/bench/offline_llm_bench_test.dart --dart-define=BENCH_RESULTS=<results.json>
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/core/services/offline_llm/grounded_offline_composer.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/source_record.dart';

const _exportPath = String.fromEnvironment('BENCH_EXPORT');
const _resultsPath = String.fromEnvironment('BENCH_RESULTS');

/// The same acceptance rule as GroundedOfflineComposer.compose, returning the reason for a rejection.
String? rejection(String raw, bool isBangla, List<String> groundingTexts) {
  final text = raw.trim();
  if (text.length < 40) return 'too_short';
  final hasBangla = RegExp(r'[ঀ-৿]').hasMatch(text);
  if (isBangla != hasBangla) return 'wrong_script';
  final problems = OfflineGroundingValidator.ungroundedClaims(text, groundingTexts);
  return problems.isEmpty ? null : 'ungrounded:${problems.join('|')}';
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('export benchmark prompts', () async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();

    final eval = jsonDecode(File('../tests/eval/citizen_questions.json').readAsStringSync())
        as Map<String, dynamic>;
    final cases = (eval['cases'] as List).cast<Map<String, dynamic>>();
    final legal = cases.where((c) => c['type'] == 'legal');
    final bn = legal.where((c) => c['lang'] == 'bn').take(40).toList();
    final enAll = legal.where((c) => c['lang'] == 'en').toList();
    // 20 English questions spread over the list (every k-th), so all categories are represented.
    final step = enAll.length / 20;
    final en = [for (var i = 0; i < 20; i++) enAll[(i * step).floor()]];

    final out = <Map<String, dynamic>>[];
    for (final c in [...bn, ...en]) {
      final isBangla = c['lang'] != 'en';
      final q = c['query'] as String;
      final res = await OfflineLegalInferenceEngine.generateOfflineAnswer(AnswerRequest(
        requestId: 'bench_${c['id']}',
        originalMessage: q,
        language: isBangla ? 'bn' : 'en',
        requestedMode: 'offline',
      ));
      final ids = res.explanation.expand((cl) => cl.sourceIds).toList();
      final sources = ids
          .map(LegalProvisionsCatalog.getBundledById)
          .whereType<SourceRecord>()
          .map((r) => GroundingSource.fromRecord(r, isBangla: isBangla))
          .where((s) => s.plainExplanation.isNotEmpty)
          .take(3)
          .toList();
      out.add({
        'id': c['id'],
        'lang': isBangla ? 'bn' : 'en',
        'category': c['category'],
        'question': q,
        'sourceIds': sources.map((s) => s.id).toList(),
        'groundingTexts': sources.map((s) => s.groundingText).toList(),
        'systemPrompt': OfflinePromptBuilder.systemPrompt(isBangla: isBangla),
        'userPrompt': OfflinePromptBuilder.userPrompt(question: q, sources: sources),
      });
    }
    File(_exportPath).writeAsStringSync(const JsonEncoder.withIndent(' ').convert(out));
    // ignore: avoid_print
    print('exported ${out.length} prompts (${bn.length} bn, ${en.length} en); '
        '${out.where((o) => (o['sourceIds'] as List).isEmpty).length} without sources');
  }, skip: _exportPath.isEmpty);

  test('validate benchmark outputs', () {
    final results = (jsonDecode(File(_resultsPath).readAsStringSync()) as List).cast<Map<String, dynamic>>();
    final report = <String, Map<String, dynamic>>{};
    for (final r in results) {
      final model = r['model'] as String;
      final isBangla = r['lang'] == 'bn';
      final texts = (r['groundingTexts'] as List).cast<String>();
      final m = report.putIfAbsent(
          model, () => {'n': 0, 'pass': 0, 'bn_n': 0, 'bn_pass': 0, 'en_n': 0, 'en_pass': 0, 'reasons': <String, int>{}});
      // A prompt without sources never reaches the model in the app (compose returns null), so skip it.
      if (texts.isEmpty) continue;
      final why = r['error'] != null ? 'runtime_error' : rejection(r['output'] as String? ?? '', isBangla, texts);
      r['rejection'] = why;
      m['n'] += 1;
      m[isBangla ? 'bn_n' : 'en_n'] += 1;
      if (why == null) {
        m['pass'] += 1;
        m[isBangla ? 'bn_pass' : 'en_pass'] += 1;
      } else {
        final key = why.split(':').first;
        final reasons = m['reasons'] as Map<String, int>;
        reasons[key] = (reasons[key] ?? 0) + 1;
      }
    }
    File(_resultsPath.replaceAll('.json', '.validated.json'))
        .writeAsStringSync(const JsonEncoder.withIndent(' ').convert(results));
    // ignore: avoid_print
    print(const JsonEncoder.withIndent(' ').convert(report));
  }, skip: _resultsPath.isEmpty);
}
