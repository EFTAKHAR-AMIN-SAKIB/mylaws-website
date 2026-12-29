/** A draft follows the person's situation: what they chose decides what is stated, asked and warned about. */
import { describe, it, expect } from 'vitest';
import { getActiveRequiredFields, prepareDraftDocument } from '@/lib/drafts';
import { draftWarnings, parseDraftDate } from '@/lib/draftWarnings';
import type { DocumentType } from '@/types/contracts';

const text = (type: DocumentType, values: Record<string, string>) =>
  prepareDraftDocument(
    type,
    { fields: Object.entries(values).map(([fieldId, value]) => ({ fieldId, value, status: 'user_confirmed' as const, provenance: 'user_editor' })) },
    'd1'
  ).paragraphs.join('\n').normalize('NFC');
const has = (s: string) => s.normalize('NFC');

describe('drafts follow the situation', () => {
  it('bail: custody and surrender are different petitions', () => {
    const surrender = text('bail_petition', { custodyStatus: 'surrender', arrestDate: '১ মে ২০২৬', bailGrounds: 'sick' });
    expect(surrender).toContain(has('আত্মসমর্পণ'));
    expect(surrender).not.toContain(has('গ্রেপ্তার করা হয়'));
    expect(surrender).not.toContain(has('হাজতে'));
    expect(surrender).not.toContain(has('সংযুক্ত')); // being sick does not mean papers were attached
    expect(getActiveRequiredFields('bail_petition', { custodyStatus: 'surrender' })).not.toContain('arrestDate');
    expect(text('bail_petition', { custodyStatus: 'custody', arrestDate: '১ মে ২০২৬' })).toContain(has('হাজতে আটক আছেন'));
  });

  it('wages: only the rule for the person\'s own position is cited (Labour Act s.123)', () => {
    const working = text('dife', { employmentStatus: 'working' });
    const ended = text('dife', { employmentStatus: 'ended' });
    expect(working).toContain(has('১২৩(১)'));
    expect(working).not.toContain(has('৩০ (ত্রিশ)'));
    expect(ended).toContain(has('১২৩(২)'));
    expect(ended).not.toContain(has('৭ (সাত)'));
  });

  it('mutation: a buyer is not written up as an heir', () => {
    const bought = text('land_mutation', { mutationBasis: 'purchase', previousOwner: 'করিম', deedDetails: '১২৩' });
    expect(bought).toContain(has('ক্রয়সূত্রে'));
    expect(bought).not.toMatch(/ওয়ারিশ|মৃত|উত্তরাধিকার/u);
    expect(text('land_mutation', {})).toContain(has('উত্তরাধিকার সূত্রে'));
  });

  it('land complaint: cites only the law on what is happening', () => {
    const filling = text('land_crime_complaint', { landActivity: 'filling' });
    expect(filling).not.toContain(has('উপরি-স্তর'));
    const kiln = text('land_crime_complaint', { landActivity: 'brickKiln' });
    expect(kiln).toContain(has('১৪(১)(ঘ)'));
    expect(kiln).not.toContain(has('ভূমি অপরাধ'));
  });

  it('possession: does not claim to be in time when it is not', () => {
    expect(text('possession_recovery', { filedInTime: 'within' })).toContain(has('উক্ত সময়ের মধ্যে দায়ের করা হইল'));
    expect(text('possession_recovery', { filedInTime: 'late' })).not.toContain(has('উক্ত সময়ের মধ্যে দায়ের করা হইল'));
    expect(draftWarnings('possession_recovery', { filedInTime: 'late' })).toHaveLength(1);
  });

  it('birth record: a parent applies for the child', () => {
    const child = text('birth_registration_correction', { correctionFor: 'other', registeredPerson: 'আলিফ' });
    expect(child).toContain(has('আলিফ'));
    expect(child).not.toContain(has('আমার জন্ম নিবন্ধন সনদে'));
  });
});

describe('deadline notes', () => {
  it('reads the ways people write a date, and nothing it is unsure of', () => {
    const day = Date.UTC(2026, 9, 15);
    for (const s of ['১৫ অক্টোবর ২০২৬', 'গত ১৫ অক্টোবর, ২০২৬', '15 October 2026', '১৫/১০/২০২৬', '2026-10-15']) expect(parseDraftDate(s), s).toBe(day);
    for (const s of ['', 'অক্টোবরের মাঝামাঝি', '৩১ জুন ২০২৬', '১৫ অক্টোবর']) expect(parseDraftDate(s), s).toBeNull();
  });

  it('warns after the last day, not on it', () => {
    const at = (date: string) => draftWarnings('dncrp', { date, applicationDate: '৩১ অক্টোবর ২০২৬' });
    expect(at('১ অক্টোবর ২০২৬')).toEqual([]);
    expect(at('৩০ সেপ্টেম্বর ২০২৬')).toHaveLength(1);
    expect(draftWarnings('cheque_dishonour', { dishonourDate: '১ জুলাই ২০২৬', applicationDate: '৩১ অক্টোবর ২০২৬' })).toHaveLength(1);
    const possession = (date: string) => draftWarnings('possession_recovery', { date, applicationDate: '২৮ ফেব্রুয়ারি ২০২৭' });
    expect(possession('৩১ আগস্ট ২০২৬')).toEqual([]);
    expect(possession('২৭ আগস্ট ২০২৬')).toHaveLength(1);
  });
});
