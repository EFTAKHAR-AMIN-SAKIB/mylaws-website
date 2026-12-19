/**
 * Wave 1.2 draft: birth_registration_correction (roadmap section 11). The same draft exists in the app
 * (flutter-app/lib/domain/models/draft_document.dart). Its basis is the Birth and Death Registration
 * Act 2004 s.15; the fee amounts and time limits stay in the corpus (proc_birth_certificate_correction),
 * never in the template.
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

const TYPE = 'birth_registration_correction' as const;

describe('birth_registration_correction draft (web)', () => {
  it('is in the catalog with the registrar as default recipient', () => {
    const meta = DRAFT_CATALOG.find((d) => d.id === TYPE);
    expect(meta).toBeDefined();
    expect(meta!.category).toBe('admin');
    expect(getDefaultRecipient(TYPE)).toContain('নিবন্ধক');
  });

  it('asks for the record, the wrong entry and the correct entry, each with a label', () => {
    const req = getRequiredFields(TYPE);
    for (const f of ['documentDetails', 'wrongEntry', 'correctEntry', 'name', 'recipient', 'applicationDate']) expect(req).toContain(f);
    for (const f of req) expect(draftFieldLabels[f], f).toBeTruthy();
  });

  it('is detected from a correction of a birth record, in Bangla, English and Banglish', () => {
    for (const q of [
      'জন্ম নিবন্ধনে আমার জন্মতারিখ ভুল এসেছে',
      'জন্ম সনদে বাবার নাম সংশোধন করতে চাই',
      'my birth certificate has the wrong date of birth',
      'Apply for the correction online on the BDRIS portal',
      'jonmo nibondhon e nam vul',
    ]) {
      expect(detectDraftType(q), q).toBe(TYPE);
    }
  });

  it('is not offered for a plain registration question or another document', () => {
    expect(detectDraftType('জন্ম নিবন্ধন কিভাবে করব')).not.toBe(TYPE);
    expect(detectDraftType('How do I register my child\'s birth?')).not.toBe(TYPE);
    expect(detectDraftType('এনআইডি তে নাম ভুল')).not.toBe(TYPE);
  });

  it('cites s.15 and names no fee amount or time limit', () => {
    const text = assembleDraftPlainText(prepareDraftDocument(TYPE, { fields: [] } as any, 'brc-1'), false);
    expect(text).toContain('ধারা ১৫');
    expect(text).toContain('নির্ধারিত ফি');
    expect(text).not.toMatch(/(?:[0-9০-৯]+)\s*(?:টাকা|taka|tk)/i);
    expect(text).not.toMatch(/কার্যদিবস|দিনের\s*মধ্যে|working\s+days|within\s+\d+\s+days/i);
  });

  it('keeps unfilled fields as visible placeholders and fills given ones', () => {
    const doc = prepareDraftDocument(
      TYPE,
      {
        fields: [
          { fieldId: 'name', value: 'রহিমা খাতুন', status: 'user_confirmed', provenance: 'user' },
          { fieldId: 'wrongEntry', value: 'পিতার নাম: আব্দুল করিম', status: 'user_confirmed', provenance: 'user' },
        ],
      } as any,
      'brc-2'
    );
    const body = doc.paragraphs.join('\n');
    expect(body).toContain('রহিমা খাতুন');
    expect(body).toContain('পিতার নাম: আব্দুল করিম');
    expect(doc.unresolvedPlaceholders).toContain('correctEntry');
    expect(doc.reviewStatus).toBe('incomplete');
  });

  it('matches the app draft: same subject line and recipient', () => {
    // Both files write য় sometimes as one code point and sometimes as য + nukta: compare in NFC.
    const nfc = (x: string) => x.normalize('NFC');
    const dart = nfc(fs.readFileSync(path.join(__dirname, '..', 'flutter-app', 'lib', 'domain', 'drafts', 'draft_templates.g.dart'), 'utf8'));
    const subject = prepareDraftDocument(TYPE, { fields: [] } as any, 'brc-3').paragraphs.find((x) => x.startsWith('বিষ'))!;
    expect(nfc(subject)).toContain('ধারা ১৫');
    expect(dart).toContain(nfc(subject));
    expect(dart).toContain(nfc(getDefaultRecipient(TYPE)));
  });

  it('is the draft the correction procedure names', () => {
    const procs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'corpus', 'procedures.json'), 'utf8'));
    const list = Array.isArray(procs) ? procs : procs.procedures;
    expect(list.find((p: any) => p.id === 'proc_birth_certificate_correction').draftType).toBe(TYPE);
  });
});
