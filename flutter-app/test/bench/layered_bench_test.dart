// Phase D3 benchmark of the LAYERED offline system (bank -> model adapts -> checks -> fallback), not the raw
// model. Skipped in normal runs. Three steps, all through the app's real code:
//
// 1. Export: for the Phase D set (40 Bangla + 20 English legal questions from tests/eval/citizen_questions.json)
//    and 40 follow-up turns (10 guided flows x 2 Bangla + 2 English), run the offline engine with a recording
//    runtime and save the exact adapt prompts it would give the model.
//      flutter test test/bench/layered_bench_test.dart --dart-define=BENCH_D3_EXPORT=<dir>
//    writes <dir>/d3_cases.json (every case) and <dir>/d3_prompts.json (cases where the model is asked).
// 2. Run a model over d3_prompts.json outside the app (E:/mylaws-bench/run_bench.py; same .litertlm file the
//    app downloads, run on a PC CPU: its speed is NOT phone speed).
// 3. Replay: every model output goes back through the engine (the runtime returns the recorded text), so the
//    same checks and fallbacks decide what is shown.
//      flutter test test/bench/layered_bench_test.dart --dart-define=BENCH_D3_RESULTS=<outputs.json> \
//        --dart-define=BENCH_D3_EXPORT=<dir>
//    writes <dir>/d3_report.json: pass-through and fallback rates, reasons, and every final shown answer for
//    the hand-check.
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/core/services/offline_llm/grounded_offline_composer.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';

const _dir = String.fromEnvironment('BENCH_D3_EXPORT');
const _results = String.fromEnvironment('BENCH_D3_RESULTS');

class _Recorder implements LocalLlmRuntime {
  final String Function(String system, String user) reply;
  String system = '';
  String user = '';
  _Recorder(this.reply);
  @override
  bool get isReady => true;
  @override
  Future<String> generate({
    required String systemPrompt,
    required String userPrompt,
    int maxTokens = 380,
    double temperature = 0.2,
  }) async {
    system = systemPrompt;
    user = userPrompt;
    return reply(systemPrompt, userPrompt);
  }
}

List<Map<String, dynamic>> _cases() {
  final eval = jsonDecode(File('../tests/eval/citizen_questions.json').readAsStringSync()) as Map<String, dynamic>;
  final legal = (eval['cases'] as List).cast<Map<String, dynamic>>().where((c) => c['type'] == 'legal');
  final bn = legal.where((c) => c['lang'] == 'bn').take(40).toList();
  final enAll = legal.where((c) => c['lang'] == 'en').toList();
  final step = enAll.length / 20;
  final en = [for (var i = 0; i < 20; i++) enAll[(i * step).floor()]]; // the Phase D selection
  final out = <Map<String, dynamic>>[
    for (final c in [...bn, ...en])
      {'id': c['id'], 'kind': 'question', 'lang': c['lang'], 'question': c['query'], 'history': <String>[]},
  ];
  final bank = jsonDecode(File('../tests/eval/offline_bank_questions.json').readAsStringSync()) as Map<String, dynamic>;
  final flows = ((bank['followUps'] as Map)['flows'] as List).cast<String>();
  final types = ((bank['followUps'] as Map)['types'] as List).cast<Map<String, dynamic>>();
  final intents = (bank['intents'] as List).cast<Map<String, dynamic>>();
  for (var i = 0; i < flows.length; i++) {
    final flowIntent = intents.firstWhere((x) => x['flow'] == flows[i]);
    for (final (lang, picks) in [
      ('bn', [i % 5, (i + 1) % 5]),
      ('en', [(i + 2) % 5, (i + 3) % 5]),
    ]) {
      for (final k in picks) {
        final t = types[k];
        final phrasings = (t['questions'][lang] as List).cast<String>(); // not the canonical wording
        out.add({
          'id': 'fu-${flows[i]}-${t['id']}-$lang',
          'kind': 'followup',
          'lang': lang,
          'question': phrasings[i % phrasings.length],
          'history': [(flowIntent['canonical'] as Map)[lang] as String],
          'flow': flows[i],
        });
      }
    }
  }
  return out;
}

Future<AnswerResponse> _run(Map<String, dynamic> c) {
  final history = (c['history'] as List).cast<String>();
  return OfflineLegalInferenceEngine.generateOfflineAnswer(AnswerRequest(
    requestId: 'bench-${c['id']}',
    originalMessage: c['question'] as String,
    language: c['lang'] as String,
    requestedMode: 'offline',
    conversationHistory: [
      for (final h in history) ...[
        {'role': 'user', 'content': h},
        {'role': 'assistant', 'content': '...'},
      ],
      {'role': 'user', 'content': c['question'] as String},
    ],
  ));
}

String? _fact(AnswerResponse r, String id) => r.userFacts.where((f) => f.fieldId == id).firstOrNull?.value;

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });
  tearDown(() => OfflineLegalInferenceEngine.localRuntime = null);

  test('export D3 cases and adapt prompts', () async {
    final cases = _cases();
    expect(cases.length, 100);
    final prompts = <Map<String, dynamic>>[];
    for (final c in cases) {
      final rt = _Recorder((_, __) => ''); // empty reply: rejected, so the bank answer is what export sees
      OfflineLegalInferenceEngine.localRuntime = rt;
      final r = await _run(c);
      c['bankIntent'] = _fact(r, 'offline_bank_intent');
      c['category'] = _fact(r, 'dispute_category');
      c['modelAsked'] = rt.user.isNotEmpty;
      if (rt.user.isNotEmpty) {
        prompts.add({
          'id': c['id'],
          'lang': c['lang'],
          'category': c['category'],
          'question': c['question'],
          'sourceIds': r.explanation.expand((e) => e.sourceIds).toList(),
          'groundingTexts': const <String>[],
          'systemPrompt': rt.system,
          'userPrompt': rt.user,
        });
      }
    }
    Directory(_dir).createSync(recursive: true);
    File('$_dir/d3_cases.json').writeAsStringSync(const JsonEncoder.withIndent(' ').convert(cases));
    File('$_dir/d3_prompts.json').writeAsStringSync(const JsonEncoder.withIndent(' ').convert(prompts));
    // ignore: avoid_print
    print('D3 export: ${cases.length} cases, ${prompts.length} reach the model (bank match), '
        '${cases.length - prompts.length} go to the rule-based guide');
  }, skip: _dir.isEmpty || _results.isNotEmpty ? 'set BENCH_D3_EXPORT (and not BENCH_D3_RESULTS) to export' : false);

  test('replay model outputs through the layered system', () async {
    final cases = (jsonDecode(File('$_dir/d3_cases.json').readAsStringSync()) as List).cast<Map<String, dynamic>>();
    final outputs = {
      for (final o in (jsonDecode(File(_results).readAsStringSync()) as List).cast<Map<String, dynamic>>())
        o['id'] as String: o,
    };
    final rows = <Map<String, dynamic>>[];
    final reasons = <String, int>{};
    var asked = 0, passed = 0;
    for (final c in cases) {
      final o = outputs[c['id']];
      OfflineLegalInferenceEngine.localRuntime = _Recorder((_, __) {
        if (o == null) throw StateError('no output recorded');
        if (o['error'] != null) throw StateError('${o['error']}');
        return (o['output'] as String?) ?? '';
      });
      final r = await _run(c);
      final outcome = OfflineLegalInferenceEngine.lastBankAdaptOutcome;
      final label = switch (r.engineProvenance) {
        ProcessingEngine.offlineModel => 'On-device AI · checked',
        ProcessingEngine.offlineBank => 'Offline checked answer',
        _ => 'Offline guide',
      };
      // The bank must route each case the same way as at export time; otherwise the export is stale.
      // No model call: no bank match, a bank answer that failed the meaning re-check (both go to the guide),
      // or a flow follow-up the bank holds no answer for (honest note plus the flow's main answer).
      final noModel = outcome == 'no_bank_match' || outcome == 'unanswered_follow_up' || outcome.startsWith('bank_answer_');
      expect(noModel, c['modelAsked'] != true,
          reason: '${c['id']}: bank routing changed since export; export again');
      if (c['modelAsked'] == true) {
        asked++;
        if (r.engineProvenance == ProcessingEngine.offlineModel) passed++;
        reasons[outcome] = (reasons[outcome] ?? 0) + 1;
      }
      rows.add({
        ...c,
        'label': label,
        'adaptOutcome': c['modelAsked'] == true ? outcome : 'not_asked',
        'modelSeconds': o?['seconds'],
        'modelOutput': o?['output'],
        'shownAnswer': r.plainLanguageExplanation?.meaning ?? '',
        'shownChecklist': r.checklist.map((s) => s.text).toList(),
        'sourceIds': r.explanation.expand((e) => e.sourceIds).toList(),
      });
    }
    final byLabel = <String, int>{};
    for (final row in rows) {
      byLabel[row['label'] as String] = (byLabel[row['label'] as String] ?? 0) + 1;
    }
    final summary = {
      'cases': rows.length,
      'modelAsked': asked,
      'passThrough': passed,
      'passThroughRate': asked == 0 ? 0 : passed / asked,
      'fallbackToBank': asked - passed,
      'fallbackRate': asked == 0 ? 0 : (asked - passed) / asked,
      'rejectionReasons': reasons,
      'shownByLabel': byLabel,
    };
    File('$_dir/d3_report.json')
        .writeAsStringSync(const JsonEncoder.withIndent(' ').convert({'summary': summary, 'rows': rows}));
    // ignore: avoid_print
    print('D3 replay: $summary');
  }, skip: _dir.isEmpty || _results.isEmpty ? 'set BENCH_D3_EXPORT and BENCH_D3_RESULTS to replay' : false);
}
