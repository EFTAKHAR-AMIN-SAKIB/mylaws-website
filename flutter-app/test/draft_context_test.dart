import 'package:flutter_test/flutter_test.dart';
import 'package:mylaws/domain/models/draft_document.dart';
import 'package:mylaws/features/answer/draft_context.dart';

/// The draft offered must be the one the citizen's situation needs, or none (2026-12-08).
void main() {
  DocumentType? r(String q, {String issue = '', String answer = '', List<String> steps = const [], String? server}) =>
      DraftContext.resolve(question: q, issue: issue, answerText: answer, steps: steps, serverType: server);

  // Wave 2.2: succession certificate (Succession Act 1925 Part X); land stays with mutation.
  group('succession certificate', () {
    test('a succession-certificate or deceased bank-money question gets the petition', () {
      expect(r('বাবা মারা গেছেন, ব্যাংকের টাকা তুলতে সাকসেশন সার্টিফিকেট কীভাবে পাব?'),
          DocumentType.succession_certificate_petition);
      expect(r('succession certificate kivabe pabo'), DocumentType.succession_certificate_petition);
      expect(r('মৃত বাবার সঞ্চয়পত্রের টাকা তুলব কীভাবে?'), DocumentType.succession_certificate_petition);
    });

    test('a land mutation after a death stays a mutation; the type round-trips', () {
      expect(r('বাবা মারা গেছেন, জমির নামজারি করব'), DocumentType.land_mutation);
      expect(DocumentType.fromString('succession_certificate_petition'), DocumentType.succession_certificate_petition);
      final text = DraftDocument.createDefault(type: DocumentType.succession_certificate_petition).paragraphs.join(' ');
      expect(text, contains('ধারা ৩৭২'));
      expect(text, contains(DocumentType.succession_certificate_petition.recipientDefaultBn));
    });
  });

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
      expect(r('আমার এনআইডিতে নামের বানান ভুল'), DocumentType.nid_correction_statement);
      expect(r('আমার এনআইডি কার্ড হারিয়ে গেছে', server: 'gd'), DocumentType.gd);
    });

    test('affidavit for name correction is detected when asking for an affidavit format', () {
      expect(
        r('নাম সংশোধনের জন্য এফিডেভিট বা হলফনামা ফরম্যাট লিখব কীভাবে?'),
        DocumentType.affidavit_name_correction,
      );
      expect(
        r("I need a sample affidavit format to correct my father's name spelling"),
        DocumentType.affidavit_name_correction,
      );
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
      DocumentType.nid_correction_statement,
      DocumentType.affidavit_name_correction,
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

    test("statutory bases match Wave 1 corpus; affidavit_name_correction is explicitly marked format-only", () {
      String t(DocumentType x) => DraftDocument.createDefault(type: x).paragraphs.join(" ");
      expect(t(DocumentType.birth_registration_correction), contains("ধারা ১৫"));
      expect(t(DocumentType.nid_correction_statement), contains("ধারা ৮"));
      expect(t(DocumentType.board_certificate_correction), contains("ধারা ১৮ ও ৩৯"));
      expect(t(DocumentType.affidavit_name_correction), contains("কেবল নমুনা ফরম্যাট"));
      expect(t(DocumentType.affidavit_name_correction), contains("Format Only"));
      expect(t(DocumentType.affidavit_name_correction), isNot(contains("ধারা")));
      // Legacy saved wire name still resolves to nid_correction_statement.
      expect(DocumentType.fromString('nid_correction'), DocumentType.nid_correction_statement);
      expect(DocumentType.fromString('nid_correction_statement'), DocumentType.nid_correction_statement);
      expect(DocumentType.fromString('affidavit_name_correction'), DocumentType.affidavit_name_correction);
    });

    // Wave 1.2 / 1.3 / 1.5: fee amounts and time limits come from the corpus, never hardcoded in templates.
    test("Wave 1 correction and affidavit drafts name no hardcoded fee amount or time limit, and number parts in Bangla", () {
      for (final type in [
        DocumentType.board_certificate_correction,
        DocumentType.birth_registration_correction,
        DocumentType.nid_correction_statement,
        DocumentType.affidavit_name_correction,
      ]) {
        final text = DraftDocument.createDefault(type: type).paragraphs.join("\n");
        expect(text, isNot(matches(RegExp(r'[0-9০-৯]+\s*(টাকা|taka|tk|স্ট্যাম্প|stamp)', caseSensitive: false))),
            reason: type.name);
        expect(text, isNot(matches(RegExp(r'কার্যদিবস|দিনের\s*মধ্যে|বছরের\s*মধ্যে|working\s+days|within\s+\d+\s+(?:days|years)'))),
            reason: type.name);
        final paras = DraftDocument.createDefault(type: type).paragraphs;
        expect(paras.where((p) => RegExp(r'^[0-9]\. ').hasMatch(p)), isEmpty, reason: type.name);
      }
      for (final type in [
        DocumentType.board_certificate_correction,
        DocumentType.birth_registration_correction,
        DocumentType.nid_correction_statement,
      ]) {
        final text = DraftDocument.createDefault(type: type).paragraphs.join("\n");
        expect(text, contains("নির্ধারিত ফি"), reason: type.name);
      }
    });
  });
}
