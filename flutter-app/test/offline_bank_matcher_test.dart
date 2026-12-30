import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/core/services/offline_bank/offline_bank_matcher.dart';

/// Mission D2 step 5: measured on held-out rewordings that are never indexed
/// (tests/eval/offline_bank_holdout.json): top-1 >= 85%, and never a match above the threshold whose
/// category is wrong (a question with no bank answer must stay below it).
void main() {
  final questions =
      jsonDecode(File('../tests/eval/offline_bank_questions.json').readAsStringSync()) as Map<String, dynamic>;
  List<Map<String, dynamic>> cases(String file) =>
      ((jsonDecode(File('../tests/eval/$file').readAsStringSync()) as Map)['cases'] as List)
          .cast<Map<String, dynamic>>();
  final concepts = jsonDecode(File('assets/offline_bank/concepts.json').readAsStringSync()) as Map<String, dynamic>;

  final phrases = <BankPhrase>[];
  final categoryOf = <String, String>{};
  for (final i in (questions['intents'] as List).cast<Map<String, dynamic>>()) {
    final id = i['id'] as String;
    final cat = i['category'] as String;
    categoryOf[id] = cat;
    phrases.add(BankPhrase(id, cat, i['canonical']['bn'] as String));
    phrases.add(BankPhrase(id, cat, i['canonical']['en'] as String));
    for (final lang in ['bn', 'banglish', 'en']) {
      for (final q in (i['questions'][lang] as List).cast<String>()) {
        phrases.add(BankPhrase(id, cat, q));
      }
    }
  }
  final matcher = OfflineBankMatcher(concepts: concepts, phrases: phrases);

  // offline_bank_holdout.json was used to tune concepts.json (first, untuned run: 92.7% top-1, 4 wrong-category and
  // 4 no-answer matches above the threshold); offline_bank_holdout2.json was written afterwards. Its first run: 55/55
  // top-1, no wrong category, one no-answer question above the threshold (a visa fee question matched job fraud);
  // visa/abroad then became a weak concept. Both sets are therefore seen now; PROGRESS.md reports the first runs.
  // offline_bank_holdout3.json (Wave 1.2: birth/death registration) was written before the matcher ran on it. Its
  // first run: 11/12 top-1, no wrong category, no no-answer question above the threshold; the miss (a late birth
  // registration question matched birth_certificate_correction) was left as it is, untuned. In Wave 1.3 its
  // NID correction case moved from null to nid_correction.
  // offline_bank_holdout4.json (Wave 1.3: NID correction & lost reissue) was written before the matcher ran on it.
  // In Wave 1.4 its e-passport fee case moved from null to epassport.
  // offline_bank_holdout5.json (Wave 1.4: e-Passport procedure & fees) was written before the matcher ran on it.
  // In Wave 1.5 the SSC/HSC board-certificate cases in holdouts 3–5 moved from null to board_certificate_correction.
  // offline_bank_holdout6.json (Wave 1.5: Education Board certificate correction) was written before running the matcher.
  // offline_bank_holdout7.json (Wave 1.6: name / date-of-birth mismatch across documents) was written before running the matcher.
  for (final file in [
    'offline_bank_holdout.json',
    'offline_bank_holdout2.json',
    'offline_bank_holdout3.json',
    'offline_bank_holdout4.json',
    'offline_bank_holdout5.json',
    'offline_bank_holdout6.json',
    'offline_bank_holdout7.json',
    'offline_bank_holdout8.json',
    'offline_bank_holdout9.json',
  ]) {
    final holdout = cases(file);
    test('$file: top-1 >= 85%, no wrong-category match above the threshold', () {
      var withIntent = 0, top1 = 0, answered = 0, wrongCatAbove = 0, nullAbove = 0;
      final misses = <String>[];
      final byLang = <String, List<int>>{};
      for (final c in holdout) {
        final m = matcher.match(c['query'] as String);
        final want = c['intent'] as String?;
        if (want == null) {
          if (m != null && m.accepted) {
            nullAbove++;
            misses.add('NULL-ABOVE "${c['query']}" -> $m');
          }
          continue;
        }
        withIntent++;
        final s = byLang.putIfAbsent(c['lang'] as String, () => [0, 0]);
        s[1]++;
        if (m != null && m.intentId == want) {
          top1++;
          s[0]++;
          // What the app actually shows: the right intent AND accepted (above the threshold, shared problem concept).
          if (m.accepted) answered++;
        } else {
          misses.add('MISS [$want] "${c['query']}" -> $m');
        }
        if (m != null && m.accepted && m.category != categoryOf[want]) {
          wrongCatAbove++;
          misses.add('WRONG-CATEGORY-ABOVE [$want] "${c['query']}" -> $m');
        }
      }
      final rate = top1 / withIntent;
      // ignore: avoid_print
      print('offline bank matcher $file: top-1 $top1/$withIntent = ${(rate * 100).toStringAsFixed(1)}% '
          '${byLang.map((k, v) => MapEntry(k, '${v[0]}/${v[1]}'))}; wrong category above threshold $wrongCatAbove; '
          'no-answer questions above threshold $nullAbove; '
          'answered with the right bank answer (accepted) $answered/$withIntent\n${misses.join('\n')}');
      expect(rate, greaterThanOrEqualTo(0.85));
      expect(wrongCatAbove, 0);
      expect(nullAbove, 0);
    });
  }

  test('every indexed phrasing finds its own intent', () {
    final wrong =
        phrases.where((p) => matcher.match(p.text)?.intentId != p.intentId).map((p) => '${p.intentId}: ${p.text}');
    expect(wrong, isEmpty);
  });

  test('spelling key folds common Banglish spellings together', () {
    expect(OfflineBankMatcher.spellingKey('bhara'), OfflineBankMatcher.spellingKey('vara'));
    expect(OfflineBankMatcher.spellingKey('shami'), OfflineBankMatcher.spellingKey('sami'));
    expect(OfflineBankMatcher.spellingKey('jomi'), OfflineBankMatcher.spellingKey('zomee'));
  });

  test('nothing in common is no match', () {
    expect(matcher.match('asdf qwerty'), isNull);
    expect(matcher.match(''), isNull);
  });
}
