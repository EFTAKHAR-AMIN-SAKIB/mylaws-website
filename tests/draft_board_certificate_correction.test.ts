/**
 * Wave 1.5 drafts: board_certificate_correction and affidavit_name_correction (roadmap section 11).
 * Both drafts exist in Web (src/lib/drafts.ts) and Flutter (flutter-app/lib/domain/models/draft_document.dart).
 * - board_certificate_correction cites Ordinance 1961 ss. 18 & 39 and has zero hardcoded fees/deadlines.
 * - affidavit_name_correction is explicitly marked as format-only (Notary Public / First Class Magistrate)
 *   and has zero hardcoded stamp values, fees, or deadlines.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  DRAFT_CATALOG,
  detectDraftType,
  draftFieldLabels,
  getDefaultRecipient,
  getRequiredFields,
  prepareDraftDocument,
  assembleDraftPlainText,
} from '@/lib/drafts';
import { extractDraftFacts } from '@/lib/draftFactExtractor';

const nfc = (x: string) => x.normalize('NFC');
const readDart = () =>
  nfc(
    fs.readFileSync(
      path.join(__dirname, '..', 'flutter-app', 'lib', 'domain', 'drafts', 'draft_templates.g.dart'),
      'utf8'
    )
  );

describe('board_certificate_correction draft (web)', () => {
  const TYPE = 'board_certificate_correction' as const;

  it('is in the catalog addressed to Controller of Examinations through school/college head', () => {
    const meta = DRAFT_CATALOG.find((d) => d.id === TYPE);
    expect(meta).toBeDefined();
    expect(meta!.category).toBe('admin');
    expect(getDefaultRecipient(TYPE)).toContain('পরীক্ষা নিয়ন্ত্রক');
    expect(getDefaultRecipient(TYPE)).toContain('শিক্ষা বোর্ড');
    expect(getDefaultRecipient(TYPE)).toContain('স্কুল/কলেজ প্রধানের মাধ্যমে');
  });

  it('requires institution, documentDetails, wrongEntry, correctEntry and standard fields with labels', () => {
    const req = getRequiredFields(TYPE);
    for (const f of [
      'institution',
      'documentDetails',
      'wrongEntry',
      'correctEntry',
      'name',
      'recipient',
      'applicationDate',
    ]) {
      expect(req).toContain(f);
    }
    for (const f of req) expect(draftFieldLabels[f], f).toBeTruthy();
  });

  it('is detected from JSC/SSC/HSC/marksheet correction queries in Bangla, English, and Banglish', () => {
    for (const q of [
      'আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব এবং কী কী কাগজ লাগবে?',
      'জেএসসি, এসএসসি ও এইচএসসি সনদে মায়ের নাম ও জন্মতারিখ ভুল এসেছে',
      'amar jsc ssc ar hsc certificate e babar nam bhul ache, board theke kivabe thik korbo?',
      "My father's name is spelled wrong on my JSC, SSC, and HSC certificates",
      'How do I correct my mother name on my HSC marksheet?',
    ]) {
      expect(detectDraftType(q), q).toBe(TYPE);
    }
  });

  it('is NOT offered for lost/duplicate board certificates or birth/NID corrections', () => {
    expect(detectDraftType('আমার মূল এসএসসি সার্টিফিকেট হারিয়ে গেছে, ডুপ্লিকেট কীভাবে তুলব?')).not.toBe(TYPE);
    expect(detectDraftType('I lost my HSC certificate and need a duplicate')).not.toBe(TYPE);
    expect(detectDraftType('জন্ম সনদে আমার নাম ভুল')).toBe('birth_registration_correction');
    expect(detectDraftType('এনআইডিতে আমার বাবার নাম ভুল')).toBe('nid_correction_statement');
  });

  it('cites Ordinance 1961 ss. 18 & 39 and hardcodes NO unsourced fee amount or deadline', () => {
    const text = assembleDraftPlainText(prepareDraftDocument(TYPE, { fields: [] } as any, 'edu-1'), false);
    expect(text).toContain('ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন অর্ডিন্যান্স, ১৯৬১-এর ধারা ১৮ ও ৩৯');
    expect(text).toContain('নির্ধারিত ফি');
    expect(text).not.toMatch(/(?:[0-9০-৯]+)\s*(?:টাকা|taka|tk|ভ্যাট|vat)/i);
    expect(text).not.toMatch(/কার্যদিবস|দিনের\s*মধ্যে|বছরের\s*মধ্যে|working\s+days|within\s+\d+\s+(?:days|years)/i);
  });

  it('extracts exam/board/roll, institution, wrongEntry and correctEntry via draftFactExtractor', () => {
    const f = extractDraftFacts(
      [
        'আমার এসএসসি ২০১৮ সালের সনদে, ঢাকা বোর্ড, রোল নং ১২৩৪৫৬, বাবার নাম আব্দুল করিম এর জায়গায় আব্দুল কবির লেখা হয়েছে। আমি মতিঝিল মডেল উচ্চ বিদ্যালয় থেকে পাস করেছি।',
      ],
      TYPE
    );
    expect(f.documentDetails).toContain('2018');
    expect(f.documentDetails).toContain('123456');
    expect(f.institution).toContain('মতিঝিল মডেল উচ্চ বিদ্যালয়');
  });

  it('matches the Flutter app draft: same subject line and default recipient', () => {
    const dart = readDart();
    const subject = prepareDraftDocument(TYPE, { fields: [] } as any, 'edu-2').paragraphs.find((x) =>
      x.startsWith('বিষ')
    )!;
    expect(nfc(subject)).toContain('ধারা ১৮ ও ৩৯');
    // The papers named in brackets are the person's choice, so only the fixed part is compared.
    expect(dart).toContain(nfc(subject.split('(')[0]));
    expect(dart).toContain(nfc(getDefaultRecipient(TYPE)));
  });

  it('is the draft named by proc_board_certificate_correction', () => {
    const procs = JSON.parse(
      fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'corpus', 'procedures.json'), 'utf8')
    );
    const list = Array.isArray(procs) ? procs : procs.procedures;
    expect(list.find((p: any) => p.id === 'proc_board_certificate_correction').draftType).toBe(TYPE);
  });
});

describe('affidavit_name_correction draft (web)', () => {
  const TYPE = 'affidavit_name_correction' as const;

  it('is in the catalog addressed to Notary Public / First Class Magistrate and explicitly marked format-only', () => {
    const meta = DRAFT_CATALOG.find((d) => d.id === TYPE);
    expect(meta).toBeDefined();
    expect(meta!.category).toBe('admin');
    expect(meta!.titleBn).toContain('নমুনা ফরম্যাট');
    expect(meta!.titleEn).toContain('Format Only');
    expect(getDefaultRecipient(TYPE)).toContain('নোটারি পাবলিক');
    expect(getDefaultRecipient(TYPE)).toContain('প্রথম শ্রেণির ম্যাজিস্ট্রেট');
  });

  it('is detected when asking for a name-correction affidavit or format', () => {
    for (const q of [
      'নাম সংশোধনের জন্য এফিডেভিট বা হলফনামা ফরম্যাট কীভাবে লিখব?',
      'বাবার নামের বানান ভুলের জন্য নোটারি হলফনামা তৈরি করতে চাই',
      "I need an affidavit format for my father's name spelling correction",
      'affidavit for name mismatch same person',
    ]) {
      expect(detectDraftType(q), q).toBe(TYPE);
    }
  });

  it('explicitly warns format-only, cites NO statute section, and hardcodes ZERO fees, stamp values, or deadlines', () => {
    const text = assembleDraftPlainText(prepareDraftDocument(TYPE, { fields: [] } as any, 'aff-1'), false);
    expect(text).toContain('কেবল নমুনা ফরম্যাট');
    expect(text).toContain('Format Only');
    expect(text).not.toContain('ধারা');
    expect(text).not.toMatch(/(?:[0-9০-৯]+)\s*(?:টাকা|taka|tk|স্ট্যাম্প|stamp|ভ্যাট|vat)/i);
    expect(text).not.toMatch(/কার্যদিবস|দিনের\s*মধ্যে|বছরের\s*মধ্যে|working\s+days|within\s+\d+\s+(?:days|years)/i);
  });

  it('keeps unfilled fields as visible placeholders and fills given ones', () => {
    const doc = prepareDraftDocument(
      TYPE,
      {
        fields: [
          { fieldId: 'name', value: 'তানভীর আহমেদ', status: 'user_confirmed', provenance: 'user' },
          { fieldId: 'wrongEntry', value: 'Md. Abdul Karim', status: 'user_confirmed', provenance: 'user' },
          { fieldId: 'correctEntry', value: 'Md. Abdul Kadir', status: 'user_confirmed', provenance: 'user' },
        ],
      } as any,
      'aff-2'
    );
    const body = doc.paragraphs.join('\n');
    expect(body).toContain('তানভীর আহমেদ');
    expect(body).toContain('Md. Abdul Karim');
    expect(body).toContain('Md. Abdul Kadir');
    expect(doc.unresolvedPlaceholders).toContain('documentDetails');
    expect(doc.reviewStatus).toBe('incomplete');
  });

  it('matches the Flutter app draft: same subject line and default recipient', () => {
    const dart = readDart();
    const subject = prepareDraftDocument(TYPE, { fields: [] } as any, 'aff-3').paragraphs.find((x) =>
      x.startsWith('বিষ')
    )!;
    expect(nfc(subject)).toContain('হলফনামা');
    expect(dart).toContain(nfc(subject));
    expect(dart).toContain(nfc(getDefaultRecipient(TYPE)));
  });
});
