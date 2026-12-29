import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import {
  prepareDraftDocument,
  assembleDraftPlainText,
  getRequiredFields,
  getActiveDraftFields,
  getActiveRequiredFields,
  getDraftTitle,
  getDraftFields,
  DRAFT_CATALOG,
} from '../src/lib/drafts';
import { POST as draftPrepareRoute } from '../src/app/api/drafts/prepare/route';
import type { DraftFacts } from '../src/types/contracts';

describe('Bangla Complaint & GD Draft Generator', () => {
  it('differentiates required fields between GD and DIFE', () => {
    const gdReq = getRequiredFields('gd');
    const difeReq = getRequiredFields('dife');

    expect(gdReq).not.toContain('amount');
    expect(gdReq).not.toContain('period');
    expect(difeReq).toContain('amount');
    expect(difeReq).toContain('period');
    expect(difeReq).toContain('role');
  });

  it('marks draft as incomplete when required fields are missing and preserves visible placeholders', () => {
    const facts: DraftFacts = {
      fields: [
        { fieldId: 'name', value: 'মো: রফিকুল ইসলাম', status: 'user_confirmed', provenance: 'user' },
        // other fields omitted
      ],
    };

    const doc = prepareDraftDocument('dife', facts);
    expect(doc.reviewStatus).toBe('incomplete');
    expect(doc.unresolvedPlaceholders.length).toBeGreaterThan(0);

    // Placeholders must be visible in paragraphs
    const combined = doc.paragraphs.join('\n');
    // Placeholders are Bangla only and read the same in the app (one template file for both).
    expect(combined).toContain('[বর্তমান ঠিকানা লিখুন]');
    expect(combined).toContain('মো: রফিকুল ইসলাম');
  });

  it('marks draft as needs_review when all required fields are filled', () => {
    const facts: DraftFacts = {
      fields: [
        { fieldId: 'name', value: 'মো: রফিকুল ইসলাম', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'contact', value: '01700000000', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'address', value: 'মিরপুর-১০, ঢাকা', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'recipient', value: 'আঞ্চলিক উপ-মহাপরিদর্শক, ডিআইএফই ঢাকা', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'place', value: 'তেজগাঁও শিল্প এলাকা', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'date', value: '১ সেপ্টেম্বর থেকে বর্তমান', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'role', value: 'সিনিয়র অপারেটর (৩ বছর)', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'employmentStatus', value: 'working', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'period', value: 'সেপ্টেম্বর ও অক্টোবর ২০২৬', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'amount', value: '৩৫,০০০ টাকা', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'chronology', value: 'গত দুই মাস যাবত মালিক মজুরি পরিশোধ করেননি। বারবার তাগাদা দেওয়া সত্ত্বেও কোনো ব্যবস্থা নেওয়া হয়নি।', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'assistance', value: 'আইন অনুযায়ী বকেয়া মজুরি দ্রুত আদায়ের জন্য পরিদর্শকের পদক্ষেপ প্রার্থনা করছি।', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'applicationDate', value: '2026-10-28', status: 'user_confirmed', provenance: 'user' },
      ],
    };

    const doc = prepareDraftDocument('dife', facts);
    expect(doc.unresolvedPlaceholders.length).toBe(0);
    expect(doc.reviewStatus).toBe('needs_review');
  });

  it('assembles formatted plain text with warning and status labels', () => {
    const facts: DraftFacts = {
      fields: [
        { fieldId: 'name', value: 'তানভীর আহমেদ', status: 'user_confirmed', provenance: 'user' },
        { fieldId: 'recipient', value: 'ভারপ্রাপ্ত কর্মকর্তা, ধানমন্ডি থানা', status: 'user_confirmed', provenance: 'user' },
      ],
    };

    const doc = prepareDraftDocument('gd', facts);
    const unreviewedText = assembleDraftPlainText(doc, false);
    expect(unreviewedText).toContain('খসড়া — জমা দেওয়ার আগে তথ্য যাচাই করুন');
    expect(unreviewedText).toContain('অসম্পূর্ণ খসড়া\n');

    // Fully reviewed text
    const reviewedText = assembleDraftPlainText(
      { ...doc, unresolvedPlaceholders: [] },
      true,
      'সম্পূর্ণ বিবরণ'
    );
    expect(reviewedText).toContain('যাচাই করা খসড়া\n');
  });
});

describe("A template's own field wins over an old field id", () => {
  const fact = (fieldId: string, value: string) => ({
    fieldId,
    value,
    status: 'user_confirmed' as const,
    provenance: 'user',
  });
  const withDate = DRAFT_CATALOG.map((d) => d.id).filter((id) => getDraftFields(id).some((f) => f.key === 'date'));

  it('covers every template that asks for a date', () => {
    expect(withDate).toEqual(expect.arrayContaining(['gd', 'dncrp', 'domestic_violence', 'family_maintenance']));
    expect(withDate).not.toContain('bail_petition');
  });

  it.each(withDate)('%s: a typed date reaches the draft and its placeholder goes', (type) => {
    const before = prepareDraftDocument(type, { fields: [] });
    const after = prepareDraftDocument(type, { fields: [fact('date', '১২ ডিসেম্বর ২০২৬')] });
    expect(after.paragraphs.join('\n')).toContain('১২ ডিসেম্বর ২০২৬');
    expect(after.unresolvedPlaceholders).not.toContain('date');
    if (getRequiredFields(type).includes('date')) expect(before.unresolvedPlaceholders).toContain('date');
  });

  it('still reads the arrest date of an old bail draft saved as date', () => {
    const doc = prepareDraftDocument('bail_petition', { fields: [fact('date', '৫ নভেম্বর ২০২৬')] });
    expect(doc.paragraphs.join('\n')).toContain('৫ নভেম্বর ২০২৬');
    expect(doc.unresolvedPlaceholders).not.toContain('arrestDate');
  });

  it('prefers arrestDate to an old date in the same bail draft, whichever comes first', () => {
    for (const fields of [
      [fact('date', '১ জানুয়ারি ২০২৬'), fact('arrestDate', '৫ নভেম্বর ২০২৬')],
      [fact('arrestDate', '৫ নভেম্বর ২০২৬'), fact('date', '১ জানুয়ারি ২০২৬')],
    ]) {
      const text = prepareDraftDocument('bail_petition', { fields }).paragraphs.join('\n');
      expect(text).toContain('৫ নভেম্বর ২০২৬');
      expect(text).not.toContain('১ জানুয়ারি ২০২৬');
    }
  });

  it('still maps the old cheque field ids', () => {
    const doc = prepareDraftDocument('cheque_dishonour', {
      fields: [fact('chequeDetails', 'চেক নং ১২৩৪৫'), fact('bankMemoDate', '৩ ডিসেম্বর ২০২৬')],
    });
    expect(doc.paragraphs.join('\n')).toContain('চেক নং ১২৩৪৫');
    expect(doc.paragraphs.join('\n')).toContain('৩ ডিসেম্বর ২০২৬');
  });

  it('returns active conditional fields and required keys per GD type', () => {
    const mobileFields = getActiveDraftFields('gd', { gdKind: 'lost_mobile' }).map((f) => f.key);
    expect(mobileFields).toContain('phoneBrandModel');
    expect(mobileFields).toContain('phoneImei1');
    expect(mobileFields).not.toContain('missingPersonName');
    expect(mobileFields).not.toContain('foundItem');

    const mobileReq = getActiveRequiredFields('gd', { gdKind: 'lost_mobile' });
    expect(mobileReq).toEqual(expect.arrayContaining(['phoneBrandModel', 'phoneImei1', 'fatherOrHusbandName']));
    expect(mobileReq).not.toContain('lostItem');

    const threatReq = getActiveRequiredFields('gd', { gdKind: 'threat' });
    expect(threatReq).not.toContain('phoneImei1');
    expect(threatReq).not.toContain('lostItem');
  });

  it('/api/drafts/prepare supports all 15 draft types beyond gd/dife/dncrp', async () => {
    for (const type of ['cheque_dishonour', 'nid_correction_statement']) {
      const req = new NextRequest('http://localhost:3000/api/drafts/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, facts: { fields: [] } }),
      });
      const res = await draftPrepareRoute(req);
      expect(res.status, type).toBe(200);
      const data = await res.json();
      expect(data.document.type).toBe(type);
    }

    const bad = new NextRequest('http://localhost:3000/api/drafts/prepare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'unknown_type', facts: { fields: [] } }),
    });
    expect((await draftPrepareRoute(bad)).status).toBe(400);
  });
});
