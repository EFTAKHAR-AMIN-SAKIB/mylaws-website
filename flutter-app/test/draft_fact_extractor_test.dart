import 'package:flutter_test/flutter_test.dart';

import 'package:mylaws/domain/models/draft_document.dart';
import 'package:mylaws/features/drafts/draft_fact_extractor.dart';

/// Same cases as tests/draft_fact_extractor.test.ts on the website.
void main() {
  test('reads name, phone, thana, date, amount and employer from a Bangla wage complaint', () {
    final f = DraftFactExtractor.extract([
      'আমার নাম রহিম উদ্দিন। আমি আল-আমিন গার্মেন্টস লিমিটেড এ কাজ করতাম, ৩ মাসের বেতন ২৪,০০০ টাকা দিচ্ছে না।',
      'আমি মিরপুর থানা এলাকায় থাকি, ঢাকা জেলা। মোবাইল ০১৭১২৩৪৫৬৭৮। ১৫/১০/২০২৬ তারিখে ছাঁটাই করেছে।',
    ], DocumentType.dife);
    expect(f['name'], 'রহিম উদ্দিন');
    expect(f['contact'], '01712345678');
    expect(f['place'], 'মিরপুর থানা, ঢাকা জেলা');
    expect(f['date'], '15/10/2026');
    expect(f['amount'], '24,000 টাকা');
    expect(f['respondent'], 'আল-আমিন গার্মেন্টস লিমিটেড');
  });

  test('reads cheque and case numbers in English', () {
    final f = DraftFactExtractor.extract(
        ['My name is Karim Hasan. Cheque no 004512 for Tk 50,000 bounced on 3 March 2026. Case no 123/2026.']);
    expect(f['name'], 'Karim Hasan');
    expect(f['chequeNo'], '004512');
    expect(f['amount'], '50,000 টাকা');
    expect(f['date'], '3 March 2026');
    expect(f['caseNo'], '123/2026');
  });

  test('fills the certificate-correction fields only from what was written', () {
    final f = DraftFactExtractor.extract([
      'আমার এসএসসি ২০১৮ সালের সনদে, ঢাকা বোর্ড, রোল নং ১২৩৪৫৬, বাবার নাম আব্দুল করিম এর জায়গায় আব্দুল কবির লেখা হয়েছে। আমি মতিঝিল মডেল উচ্চ বিদ্যালয় থেকে পাস করেছি।'
    ], DocumentType.board_certificate_correction);
    expect(f['documentDetails'], 'এসএসসি, 2018, ঢাকা বোর্ড, রোল 123456');
    expect(f['correctEntry'], 'আব্দুল করিম');
    expect(f['wrongEntry'], 'আব্দুল কবির');
    expect(f['institution'], 'মতিঝিল মডেল উচ্চ বিদ্যালয়');
    expect(f.containsKey('date'), isFalse);
  });

  test('reads an English NID correction', () {
    final f = DraftFactExtractor.extract(
        ['My NID no 1234567890 has my name written as "Mst Rina" instead of "Rina Akter".'], DocumentType.nid_correction_statement);
    expect(f['documentDetails'], 'NID 1234567890');
    expect(f['wrongEntry'], 'Mst Rina');
    expect(f['correctEntry'], 'Rina Akter');
  });

  test('does not invent: "আমার নাম ভুল এসেছে" is not a name, and missing fields stay absent', () {
    final f = DraftFactExtractor.extract(
        ['আমার নাম ভুল এসেছে জন্ম নিবন্ধনে, কী করব?'], DocumentType.birth_registration_correction);
    expect(f.containsKey('name'), isFalse);
    expect(f.containsKey('contact'), isFalse);
    expect(f.containsKey('wrongEntry'), isFalse);
    expect(f.containsKey('correctEntry'), isFalse);
  });

  test('a later message wins over an earlier one', () {
    final f = DraftFactExtractor.extract(['আমার নম্বর 01711111111', 'ভুল হয়েছে, আমার মোবাইল 01822222222']);
    expect(f['contact'], '01822222222');
  });

  test('extracts GD lost mobile details, IMEI 1/2, father name, time and Thana recipient', () {
    final f = DraftFactExtractor.extract([
      'আমার নাম রহিম উদ্দিন, পিতার নাম করিম উদ্দিন। আমার Samsung Galaxy A54 ফোন মিরপুর থানা, ঢাকা জেলা এলাকায় হারিয়ে গেছে। সকাল ১০:৩০ দিকে। IMEI 1: 356938035643809, IMEI 2: 356938035643817।',
    ], DocumentType.gd);
    expect(f['gdKind'], 'lost_mobile');
    expect(f['name'], 'রহিম উদ্দিন');
    expect(f['fatherOrHusbandName'], 'করিম উদ্দিন');
    expect(f['phoneBrandModel'], 'Samsung Galaxy A54');
    expect(f['phoneImei1'], '356938035643809');
    expect(f['phoneImei2'], '356938035643817');
    expect(f['incidentTime'], 'সকাল 10:30');
    expect(f['place'], 'মিরপুর থানা, ঢাকা জেলা');
    expect(f['recipient'], 'ভারপ্রাপ্ত কর্মকর্তা (OC), মিরপুর থানা, ঢাকা জেলা');
  });

  test('classifies GD lost NID, missing person and threat accurately', () {
    final nid = DraftFactExtractor.extract(['আমার এনআইডি নম্বর ১২৩৪৫৬৭৮৯০ হারিয়ে গেছে।'], DocumentType.gd);
    expect(nid['gdKind'], 'lost_document');
    expect(nid['lostDocType'], 'nid');
    expect(nid['lostDocNumber'], '1234567890');
    expect(nid['nidNumber'], '1234567890');

    final missing = DraftFactExtractor.extract(['আমার ছোট ভাই নিখোঁজ হয়ে গেছে।'], DocumentType.gd);
    expect(missing['gdKind'], 'missing_person');

    final threat = DraftFactExtractor.extract(['অপরিচিত নম্বর 01912345678 থেকে আমাকে হুমকি দিচ্ছে।'], DocumentType.gd);
    expect(threat['gdKind'], 'threat');
    expect(threat['threatChannel'], '01912345678');
  });
}
