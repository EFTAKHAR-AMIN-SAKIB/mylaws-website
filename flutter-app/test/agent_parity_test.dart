import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/services/emergency_detector.dart';
import 'package:mylaws/data/remote/agent_service.dart';
import 'package:mylaws/domain/agent/agent_application.dart';
import 'package:mylaws/domain/agent/agent_text.dart';
import 'package:mylaws/domain/agent/case_file.dart';
import 'package:mylaws/domain/agent/claim_numbers.dart';
import 'package:mylaws/domain/agent/letter.dart';

/// The website's tests/agent_parity.test.ts writes and reads the same file: the same words must give the same
/// dates, checks and case file on both.
void main() {
  final j = jsonDecode(File('test/fixtures/agent_parity.json').readAsStringSync()) as Map<String, dynamic>;
  final now = DateTime.parse(j['now'] as String);
  final said = j['said'] as String;
  List<Map<String, dynamic>> rows(String key) => (j[key] as List).cast<Map<String, dynamic>>();

  test('dates and cleaning', () {
    for (final r in rows('dates')) {
      expect(withRealDates(r['text'], now: now, said: r['said']), r['out'], reason: r['text']);
    }
    for (final r in rows('cleaned')) {
      expect(cleanWritten(r['text']), r['out']);
    }
  });

  test('numbers and urgent words', () {
    for (final r in rows('numbers')) {
      expect((collectNumbers(r['text']).toList()..sort()), r['out'], reason: r['text']);
    }
    for (final r in rows('urgent')) {
      expect(EmergencyDetector.urgentKind(r['text']), r['out'], reason: r['text']);
    }
  });

  test('which sections an answer rests on, and what could not be matched', () {
    final found = [for (final p in rows('provisions')) OnlineAgentService.provision(p)];
    for (final r in rows('answers')) {
      final text = r['text'] as String;
      expect(usedSections(text, found, [for (final p in found) p.id]), r['used'], reason: 'used: $text');
      expect(unmatchedSections(text, found), r['unmatched'], reason: 'unmatched: $text');
      expect(unsureClaims(text, found, const [], [said]), r['unsure'], reason: 'unsure: $text');
    }
  });

  test('the case file, step by step', () {
    var file = CaseFile.empty;
    for (final (i, s) in rows('story').indexed) {
      final a = s['a'] as String? ?? '';
      file = switch (s['do']) {
        'update' => file.applyUpdate(s['args'], {'labour-123'}, said: said, now: now),
        'correct' => file.correctFact(a, s['b']),
        'remove' => file.removeFact(a),
        'paper' => file.togglePaper(a),
        'step' => file.toggleStep(a),
        _ => file.withGuide(CaseGuide.fromJson(s['guide'])),
      };
      expect({...file.forModel(), 'asks': file.asks}, s['out'], reason: 'step $i');
    }
  });

  test('a photographed paper: what the agent is told, what is looked up, what is compared', () {
    for (final r in rows('letters')) {
      final letter = Letter.fromJson(r['letter'])!;
      expect(letter.forModel(), r['told']);
      expect(letter.forModel(answer: false), r['quoted']);
      expect(letter.searches, r['searches']);
      expect(Letter.keyNumbers(letter.text), r['numbers']);
    }
    final paper = j['paper'] as String;
    for (final r in rows('deadlines')) {
      expect(unsureClaims(r['text'], const [], const [], [paper], [paper]), r['out'], reason: r['text']);
    }
    for (final r in rows('keyed')) {
      expect(Letter.keyNumbers(r['text']), r['out'], reason: r['text']);
    }
  });

  test('applications', () {
    for (final r in rows('applications')) {
      final a =
          AgentApplication.build(AgentApplication.typeOf(r['type'])!, r['values'], said: said, now: now);
      expect({'values': a.values, 'missing': a.missing}, r['out'], reason: r['type']);
    }
  });
}
