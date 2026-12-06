// Phase D2 step 6: guided offline flows for the 10 most common problems. Every tappable reply must lead
// somewhere real offline: an option sends the title question of a bank intent (answered from the bank), a
// follow-up chip is only offered when the bank holds that follow-up in that language, and tapping it inside
// the flow returns that verified follow-up.
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:mylaws/core/data/legal_provisions_catalog.dart';
import 'package:mylaws/core/services/offline_bank/offline_bank.dart';
import 'package:mylaws/core/services/offline_legal_inference_engine.dart';
import 'package:mylaws/domain/models/answer_request.dart';
import 'package:mylaws/domain/models/answer_response.dart';
import 'package:mylaws/domain/models/guided_prompt.dart';
import 'package:mylaws/features/answer/guided_replies.dart';

Future<AnswerResponse> _ask(String q, String lang, [List<String> earlier = const []]) =>
    OfflineLegalInferenceEngine.generateOfflineAnswer(AnswerRequest(
      requestId: 'r${q.hashCode}',
      originalMessage: q,
      language: lang,
      requestedMode: 'offline',
      conversationHistory: [
        for (final e in earlier) ...[
          {'role': 'user', 'content': e},
          {'role': 'assistant', 'content': '...'},
        ],
        {'role': 'user', 'content': q},
      ],
    ));

String? _fact(AnswerResponse r, String id) => r.userFacts.where((f) => f.fieldId == id).firstOrNull?.value;

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  final flows = jsonDecode(File('assets/offline_bank/flows.json').readAsStringSync()) as Map<String, dynamic>;
  final bank = jsonDecode(File('assets/offline_bank/bank.json').readAsStringSync()) as Map<String, dynamic>;
  final intents = (bank['intents'] as List).cast<Map<String, dynamic>>();
  final flowIds = ((bank['followUps'] as Map)['flows'] as List).cast<String>();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await LegalProvisionsCatalog.initialize();
    await OfflineLegalInferenceEngine.initialize();
  });

  test('flows.json covers the 10 flows and points only at bank intents and known notes', () {
    expect(flowIds.length, 10);
    final ids = intents.map((i) => i['id']).toSet();
    final defs = (flows['flows'] as Map).cast<String, dynamic>();
    expect(defs.keys.toSet(), flowIds.toSet());
    for (final d in defs.values) {
      for (final o in ((d as Map)['options'] as List).cast<Map<String, dynamic>>()) {
        if (o['intent'] != null) expect(ids, contains(o['intent']));
        if (o['note'] != null) expect((flows['notesText'] as Map).containsKey(o['note']), isTrue);
        expect((o['label'] as Map).keys, containsAll(['bn', 'en']));
      }
    }
  });

  for (final flow in flowIds) {
    for (final lang in ['bn', 'en']) {
      test('$flow ($lang): options and follow-ups all answer offline', () async {
        final intent = intents.firstWhere((i) => i['flow'] == flow);
        final title = (intent['titles'] as Map)[lang] as String;
        final r = await _ask(title, lang);
        if ((intent['answers'] as Map)[lang] == null) {
          // No verified answer in this language: the guide answers, and no chips promise more.
          expect(r.engineProvenance, ProcessingEngine.offlineGuided);
          return;
        }
        expect(r.engineProvenance, ProcessingEngine.offlineBank);
        final g = r.guided;
        expect(g, isNotNull, reason: 'no guided prompt for $flow');
        expect(g!.flow, flow);
        for (final o in g.options.where((o) => o.send != null)) {
          final next = await _ask(o.send!, lang, [title]);
          expect(next.engineProvenance, ProcessingEngine.offlineBank, reason: '"${o.label}" did not reach the bank');
        }
        for (final f in g.followUps) {
          final next = await _ask(f.send!, lang, [title]);
          expect(next.engineProvenance, ProcessingEngine.offlineBank, reason: 'follow-up "${f.label}"');
          expect(_fact(next, 'offline_flow'), flow, reason: 'follow-up "${f.label}" left the flow');
          // The follow-up just answered is not offered again.
          expect(next.guided?.followUps.map((x) => x.label) ?? const [], isNot(contains(f.label)));
        }
      });
    }
  }

  test('the stolen/lost question switches between the two bank answers', () async {
    final r = await _ask('amar mobile churi hoye geche', 'bn');
    expect(_fact(r, 'offline_bank_intent'), 'theft_gd');
    final lost = r.guided!.options.firstWhere((o) => o.label.contains('হারিয়ে'));
    final next = await _ask(lost.send!, 'bn', ['amar mobile churi hoye geche']);
    expect(_fact(next, 'offline_bank_intent'), 'lost_phone_nid_gd');
  });

  test('a follow-up outside any flow does not borrow another problem\'s answer', () async {
    final r = await _ask('কী কী কাগজ লাগবে?', 'bn');
    expect(r.userFacts.any((f) => f.fieldId == 'offline_flow'), isFalse);
  });

  group('GuidedReplies widget', () {
    const prompt = GuidedPrompt(
      flow: 'unpaid_wages',
      question: 'আপনি কোথায় কাজ করেন?',
      options: [
        QuickReply(label: 'বেসরকারি কোম্পানি বা কারখানা'),
        QuickReply(label: 'ইপিজেড', note: 'নিয়ম আলাদা হতে পারে।'),
      ],
      followUps: [QuickReply(label: 'কী কী কাগজ লাগবে?', send: 'এর জন্য কী কী কাগজপত্র লাগবে?')],
    );

    Future<List<String>> pump(WidgetTester tester) async {
      final sent = <String>[];
      await tester.pumpWidget(MaterialApp(
        home: Scaffold(body: GuidedReplies(prompt: prompt, isBangla: true, onSend: sent.add)),
      ));
      return sent;
    }

    testWidgets('a follow-up chip sends its question; chips are at least 48 dp tall', (tester) async {
      final sent = await pump(tester);
      expect(find.text('আপনি কোথায় কাজ করেন?'), findsOneWidget);
      expect(find.text('আরও জানতে চাইলে'), findsOneWidget);
      expect(tester.getSize(find.byType(ActionChip).first).height, greaterThanOrEqualTo(48));
      await tester.tap(find.text('কী কী কাগজ লাগবে?'));
      expect(sent, ['এর জন্য কী কী কাগজপত্র লাগবে?']);
    });

    testWidgets('a note option shows its note in place and hides the other options', (tester) async {
      final sent = await pump(tester);
      await tester.tap(find.text('ইপিজেড'));
      await tester.pump();
      expect(find.text('নিয়ম আলাদা হতে পারে।'), findsOneWidget);
      expect(find.text('বেসরকারি কোম্পানি বা কারখানা'), findsNothing);
      expect(sent, isEmpty);
    });
  });
}
