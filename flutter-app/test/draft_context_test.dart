import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/domain/models/draft_document.dart';
import 'package:mylaws/features/answer/draft_context.dart';

/// The draft offered must be the one the citizen's situation needs, or none (2026-12-08).
void main() {
  DocumentType? r(String q, {String issue = '', String answer = '', List<String> steps = const [], String? server}) =>
      DraftContext.resolve(question: q, issue: issue, answerText: answer, steps: steps, serverType: server);

  group('correction drafts', () {
    test('the screenshot question gets the education board correction', () {
      expect(
        r('আমার জেডিসি, এসএসসি ও এইচএসসি রেজিস্ট্রেশন সার্টিফিকেট আমার বাবার নামে ভুল হয়েছে এখন এটা সংশোধন কি করতে হবে'),
        DocumentType.board_certificate_correction,
      );
      expect(r("My SSC certificate has my father's name wrong. How do I correct it"),
          DocumentType.board_certificate_correction);
    });

    test('a stale server GD offer does not override the certificate question', () {
      expect(r('এসএসসি সনদে আমার নাম ভুল', server: 'gd'), DocumentType.board_certificate_correction);
    });

    test('birth certificate correction', () {
      expect(r('জন্ম নিবন্ধনে আমার জন্মতারিখ ভুল এসেছে'), DocumentType.birth_registration_correction);
      expect(r('my birth certificate has the wrong date of birth'), DocumentType.birth_registration_correction);
      expect(r('জন্ম সার্টিফিকেটে মায়ের নাম ভুল'), DocumentType.birth_registration_correction);
    });

    test('NID correction, but a lost NID is a GD', () {
      expect(r('আমার এনআইডিতে নামের বানান ভুল'), DocumentType.nid_correction);
      expect(r('আমার এনআইডি কার্ড হারিয়ে গেছে', server: 'gd'), DocumentType.gd);
    });

    test('asking how to get a birth certificate (no mistake) is not a correction draft', () {
      expect(r('জন্ম নিবন্ধন কিভাবে করব?'), isNull);
    });
  });

  group('older drafts match the question, not stray words', () {
    test('"check your documents" in the answer is not a cheque notice', () {
      expect(
        r('My employer has not paid my salary for two months',
            answer: 'Check that your appointment letter and payslips match.', server: 'cheque_dishonour'),
        DocumentType.dife,
      );
    });

    test('a bounced cheque', () {
      expect(r('আমাকে যে চেক দিয়েছিল তা বাউন্স করেছে'), DocumentType.cheque_dishonour);
      expect(r('The cheque he gave me bounced'), DocumentType.cheque_dishonour);
    });

    test('land mutation even when the answer mentions other things', () {
      expect(r('বাবার মৃত্যুর পর জমির নামজারি করতে চাই', answer: 'থানায় যোগাযোগ করুন। চেক করে নিন।'),
          DocumentType.land_mutation);
    });

    test('answer text alone never picks a draft', () {
      expect(r('আমার কী করা উচিত?', answer: 'বকেয়া বেতন আদায়ে ডিআইএফই-তে অভিযোগ করুন।', server: 'dife'), isNull);
    });

    test('the issue line counts when the question is a short follow-up', () {
      expect(r('এখন কী করব?', issue: 'বকেয়া বেতন আদায়', answer: 'মালিকের কাছে লিখিতভাবে বেতন চান।'), DocumentType.dife);
    });

    test('no default draft for an unrelated question', () {
      expect(r('ফেসবুক আইডি কীভাবে খুলব?', server: 'gd'), isNull);
    });

    test('a passport or licence application is done at the portal; a lost one is a GD', () {
      expect(r('পাসপোর্ট করতে কী লাগে?', server: 'gd'), isNull);
      expect(r('আমার পাসপোর্ট হারিয়ে গেছে'), DocumentType.gd);
    });

    test('family quarrels and distress get no formal draft', () {
      expect(r('আব্বু আম্মু ঝগড়া করছে, আমার ভয় লাগছে'), isNull);
    });
  });

  group('the draft button sits on the filing step', () {
    test('board correction step', () {
      expect(
          DraftContext.stepFiles(DocumentType.board_certificate_correction,
              'প্রধান শিক্ষকের মাধ্যমে শিক্ষা বোর্ডে সংশোধনের আবেদন জমা দিন।'),
          isTrue);
      expect(DraftContext.stepFiles(DocumentType.board_certificate_correction, 'সব কাগজের ফটোকপি রাখুন।'), isFalse);
    });

    test('a GD step mentioning the police station', () {
      expect(DraftContext.stepFiles(DocumentType.gd, 'নিকটস্থ থানায় জিডি দায়ের করুন।'), isTrue);
    });
  });

  group("correction templates", () {
    for (final type in [
      DocumentType.board_certificate_correction,
      DocumentType.birth_registration_correction,
      DocumentType.nid_correction,
    ]) {
      test("${type.name} asks for the document, the wrong and the correct entry", () {
        final d = DraftDocument.createDefault(type: type);
        final text = d.paragraphs.join(' ');
        expect(d.unresolvedPlaceholders, containsAll(["documentDetails", "wrongEntry", "correctEntry"]));
        expect(d.unresolvedPlaceholders, isNot(contains("respondent")));
        expect(text, contains(type.recipientDefaultBn));
        expect(DocumentType.fromString(type.name), type);
      });
    }

    test("only the birth correction cites a section (s.15, which the corpus holds)", () {
      String t(DocumentType x) => DraftDocument.createDefault(type: x).paragraphs.join(" ");
      expect(t(DocumentType.birth_registration_correction), contains("ধারা ১৫"));
      expect(t(DocumentType.board_certificate_correction), isNot(contains("ধারা")));
      expect(t(DocumentType.nid_correction), isNot(contains("ধারা")));
    });

    // Wave 1.2: the fee amounts and time limits of a birth correction are in the corpus
    // (proc_birth_certificate_correction, ORGBDR fee schedule, s.15); the template names none of them.
    test("the birth correction names no fee amount or time limit, and numbers its parts in Bangla", () {
      final text = DraftDocument.createDefault(type: DocumentType.birth_registration_correction).paragraphs.join("\n");
      expect(text, contains("নির্ধারিত ফি"));
      expect(text, isNot(matches(RegExp(r'[0-9০-৯]+\s*(টাকা|taka|tk)', caseSensitive: false))));
      expect(text, isNot(matches(RegExp(r'কার্যদিবস|দিনের\s*মধ্যে|working\s+days'))));
      for (final type in [
        DocumentType.board_certificate_correction,
        DocumentType.birth_registration_correction,
        DocumentType.nid_correction,
      ]) {
        final paras = DraftDocument.createDefault(type: type).paragraphs;
        expect(paras.where((p) => RegExp(r'^[0-9]\. ').hasMatch(p)), isEmpty, reason: type.name);
      }
    });
  });
}
