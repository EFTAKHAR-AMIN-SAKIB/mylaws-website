/**
 * Wave 2.2: succession certificate (Succession Act 1925 Part X, Court-fees Act 1870 Schedule I Article 11).
 * The procedure, the court-fee provision, retrieval in Bangla / Banglish / English, and the draft
 * succession_certificate_petition (web; the app's copy is generated from the same templates.json).
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { isSuccessionCertificateQuery } from '../src/lib/queryLexicon';
import {
  DRAFT_CATALOG,
  detectDraftType,
  getDefaultRecipient,
  getRequiredFields,
  prepareDraftDocument,
  assembleDraftPlainText,
} from '@/lib/drafts';

const corpus = (f: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/corpus', f), 'utf8'));
const TYPE = 'succession_certificate_petition' as const;

describe('Wave 2.2: corpus', () => {
  const provisions = corpus('provisions.json');
  const byId = (id: string) => provisions.find((p: { id: string }) => p.id === id);

  it('Part X is complete: ss.370–389 in the corpus (s.390 is omitted in the Bangladesh text)', () => {
    for (let n = 370; n <= 389; n++) expect(byId(`succession-1925-${n}`), `s.${n}`).toBeDefined();
    expect(byId('succession-1925-390')).toBeUndefined();
  });

  it('the court fee comes from Schedule I Article 11 of the Court-fees Act, quoted from the official PDF', () => {
    const p = byId('courtfees-sch1-11');
    expect(p.reviewStatus).toBe('auto_checked');
    expect(p.sourceUrl).toBe('https://bdlaws.minlaw.gov.bd/upload/act/21___Schedule.pdf');
    expect(p.originalText).toContain('11. Certificate under the Succession Act, 1925.');
    expect(p.originalText).toMatch(/exceeds taka twenty thousand but dose not exceed taka one lakh \| One per centum/);
    expect(p.originalText).toMatch(/exceeds taka one lakh \| Two per centum/);
    const converted = fs.readFileSync(path.join(__dirname, '../docs/official_sources/converted/court_fees_schedule.txt'), 'utf8');
    expect(converted).toContain('# source: https://bdlaws.minlaw.gov.bd/upload/act/21___Schedule.pdf');
  });

  it('proc_succession_certificate rests on Part X, states no taka amount, and names its draft', () => {
    const pr = corpus('procedures.json').find((p: { id: string }) => p.id === 'proc_succession_certificate');
    expect(pr.reviewStatus).toBe('auto_checked');
    expect(pr.legalBasis).toEqual(expect.arrayContaining(['succession-1925-371', 'succession-1925-372', 'succession-1925-373', 'courtfees-sch1-11']));
    for (const f of pr.fees) expect(f.amountBdt).toBeNull();
    expect(pr.fees.map((f: { sourceId: string }) => f.sourceId)).toEqual(['courtfees-sch1-11', 'courtfees-sch1-11', 'succession-1925-379']);
    expect(pr.ifRefused.sourceId).toBe('succession-1925-384');
    expect(pr.draftType).toBe(TYPE);
    // Only the practical note about supporting papers is unsourced, and it says so.
    const unsourced = pr.steps.filter((s: { sourceId: string | null }) => s.sourceId === null);
    expect(unsourced).toHaveLength(1);
    expect(unsourced[0].en).toMatch(/The Act lists no supporting papers/);
  });

  it('is linked from the succession_certificate life-event topic', () => {
    const le = corpus('lifeEvents.json');
    const t = le.stages.flatMap((s: { topics: unknown[] }) => s.topics).find((x: { id: string }) => x.id === 'succession_certificate');
    expect(t.procedureIds).toContain('proc_succession_certificate');
    expect(t.draftIds).toContain(TYPE);
  });
});

describe('Wave 2.2: retrieval', () => {
  it.each([
    'বাবা মারা গেছেন, ব্যাংকের টাকা তুলতে সাকসেশন সার্টিফিকেট কীভাবে পাব?',
    'মৃত বাবার সঞ্চয়পত্রের টাকা তুলতে কোন আদালতে আবেদন করব?',
    'succession certificate kivabe pabo',
    "How do I get a succession certificate to withdraw my late father's bank money?",
    'সাকসেশন সার্টিফিকেটের কোর্ট ফি কত?',
  ])('"%s" → Succession Act Part X (or its court fee) first, with the procedure', async (q) => {
    const plan = await planRetrieval(q, []);
    // A fee question rightly leads with the Court-fees Act Schedule I Article 11.
    expect(plan.matches[0].provision.id, q).toMatch(/^(?:succession-1925-|courtfees-sch1-11$)/);
    expect(plan.procedures.map((p) => p.id), q).toContain('proc_succession_certificate');
  });

  it('pension, provident fund and land are not succession-certificate questions', () => {
    expect(isSuccessionCertificateQuery('বাবা মারা গেছেন, তাঁর পেনশনের টাকা কিভাবে পাব?')).toBe(false);
    expect(isSuccessionCertificateQuery('my father died, how do I claim his provident fund?')).toBe(false);
    expect(isSuccessionCertificateQuery('I have a bank account, how do I close it?')).toBe(false);
    expect(isSuccessionCertificateQuery('বাবার মৃত্যুর পর ব্যাংকের টাকা কে পাবে?')).toBe(true);
  });

  it('a land-mutation question after a death still gets the land sections', async () => {
    const plan = await planRetrieval('বাবা মারা গেছেন, জমির নামজারি কিভাবে করব?', []);
    expect(plan.matches.slice(0, 3).map((m) => m.provision.id).join(' ')).toMatch(/sat-143/);
  });
});

describe('Wave 2.2: succession_certificate_petition draft (web)', () => {
  it('is in the catalog for the District Judge, as a court draft', () => {
    const meta = DRAFT_CATALOG.find((d) => d.id === TYPE);
    expect(meta?.category).toBe('court');
    expect(getDefaultRecipient(TYPE)).toContain('জেলা জজ');
  });

  it('asks for every particular s.372(1) requires', () => {
    expect(getRequiredFields(TYPE)).toEqual(
      expect.arrayContaining(['deceasedName', 'date', 'place', 'heirs', 'deceasedRelation', 'debtsSecurities', 'name', 'recipient'])
    );
  });

  it('is detected for succession-certificate questions, not for land mutation or a warish certificate', () => {
    for (const q of [
      'সাকসেশন সার্টিফিকেটের দরখাস্ত কিভাবে লিখব',
      'succession certificate er jonno abedon',
      'my father died, how do I withdraw his bank money and savings certificates?',
    ]) {
      expect(detectDraftType(q), q).toBe(TYPE);
    }
    expect(detectDraftType('বাবা মারা গেছেন, জমির নামজারি করব')).toBe('land_mutation');
    expect(detectDraftType('ওয়ারিশ সনদ কোথায় পাব')).not.toBe(TYPE);
  });

  it('cites ss.372–374 and the fee rule, and computes no fee amount', () => {
    const text = assembleDraftPlainText(prepareDraftDocument(TYPE, { fields: [] } as any, 'sc-1'), false);
    expect(text).toContain('উত্তরাধিকার আইন, ১৯২৫-এর ধারা ৩৭২');
    expect(text).toContain('ধারা ৩৭৩');
    expect(text).toContain('ধারা ৩৭৪');
    expect(text).not.toMatch(/(?:[0-9০-৯]+)\s*%|শতাংশ|per\s*cent/i);
  });

  it('matches the app copy (generated from the same templates.json)', () => {
    const nfc = (x: string) => x.normalize('NFC');
    const dart = nfc(fs.readFileSync(path.join(__dirname, '..', 'flutter-app', 'lib', 'domain', 'drafts', 'draft_templates.g.dart'), 'utf8'));
    const subject = prepareDraftDocument(TYPE, { fields: [] } as any, 'sc-2').paragraphs.find((x) => x.startsWith('বিষ'))!;
    expect(dart).toContain(nfc(subject));
  });
});
