import { describe, it, expect } from 'vitest';
import { extractDraftFacts } from '../src/lib/draftFactExtractor';

describe('extractDraftFacts (citizen words only, no guessing)', () => {
  it('reads name, phone, thana, date, amount and employer from a Bangla wage complaint', () => {
    const f = extractDraftFacts(
      [
        'আমার নাম রহিম উদ্দিন। আমি আল-আমিন গার্মেন্টস লিমিটেড এ কাজ করতাম, ৩ মাসের বেতন ২৪,০০০ টাকা দিচ্ছে না।',
        'আমি মিরপুর থানা এলাকায় থাকি, ঢাকা জেলা। মোবাইল ০১৭১২৩৪৫৬৭৮। ১৫/১০/২০২৬ তারিখে ছাঁটাই করেছে।',
      ],
      'dife'
    );
    expect(f.name).toBe('রহিম উদ্দিন');
    expect(f.contact).toBe('01712345678');
    expect(f.place).toBe('মিরপুর থানা, ঢাকা জেলা');
    expect(f.date).toBe('15/10/2026');
    expect(f.amount).toBe('24,000 টাকা');
    expect(f.respondent).toBe('আল-আমিন গার্মেন্টস লিমিটেড');
  });

  it('reads cheque and case numbers in English', () => {
    const f = extractDraftFacts(['My name is Karim Hasan. Cheque no 004512 for Tk 50,000 bounced on 3 March 2026. Case no 123/2026.']);
    expect(f.name).toBe('Karim Hasan');
    expect(f.chequeNo).toBe('004512');
    expect(f.amount).toBe('50,000 টাকা');
    expect(f.date).toBe('3 March 2026');
    expect(f.caseNo).toBe('123/2026');
  });

  it('fills the certificate-correction fields only from what was written', () => {
    const f = extractDraftFacts(
      ['আমার এসএসসি ২০১৮ সালের সনদে, ঢাকা বোর্ড, রোল নং ১২৩৪৫৬, বাবার নাম আব্দুল করিম এর জায়গায় আব্দুল কবির লেখা হয়েছে। আমি মতিঝিল মডেল উচ্চ বিদ্যালয় থেকে পাস করেছি।'],
      'board_certificate_correction'
    );
    expect(f.documentDetails).toBe('এসএসসি, 2018, ঢাকা বোর্ড, রোল 123456');
    expect(f.correctEntry).toBe('আব্দুল করিম');
    expect(f.wrongEntry).toBe('আব্দুল কবির');
    expect(f.institution).toBe('মতিঝিল মডেল উচ্চ বিদ্যালয়');
    expect(f.date).toBeUndefined();
  });

  it('reads an English NID correction', () => {
    const f = extractDraftFacts(['My NID no 1234567890 has my name written as "Mst Rina" instead of "Rina Akter".'], 'nid_correction');
    expect(f.documentDetails).toBe('NID 1234567890');
    expect(f.wrongEntry).toBe('Mst Rina');
    expect(f.correctEntry).toBe('Rina Akter');
  });

  it('does not invent: "আমার নাম ভুল এসেছে" is not a name, and missing fields stay absent', () => {
    const f = extractDraftFacts(['আমার নাম ভুল এসেছে জন্ম নিবন্ধনে, কী করব?'], 'birth_registration_correction');
    expect(f.name).toBeUndefined();
    expect(f.contact).toBeUndefined();
    expect(f.wrongEntry).toBeUndefined();
    expect(f.correctEntry).toBeUndefined();
  });

  it('a later message wins over an earlier one', () => {
    const f = extractDraftFacts(['আমার নম্বর 01711111111', 'ভুল হয়েছে, আমার মোবাইল 01822222222']);
    expect(f.contact).toBe('01822222222');
  });
});
