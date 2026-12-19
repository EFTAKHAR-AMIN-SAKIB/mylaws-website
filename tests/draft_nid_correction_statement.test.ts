/**
 * Wave 1.3 draft: nid_correction_statement (roadmap section 11). The same draft exists in the app
 * (flutter-app/lib/domain/models/draft_document.dart). Its basis is the National Identity Registration
 * Act, 2010 s.8 (corpus: nid-8) and proc_nid_correction; no unsourced fee amount or deadline is hardcoded.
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

const TYPE = 'nid_correction_statement' as const;

describe('nid_correction_statement draft (web)', () => {
  it('is in the catalog with the Upazila/Thana Election Officer as default recipient', () => {
    const meta = DRAFT_CATALOG.find((d) => d.id === TYPE);
    expect(meta).toBeDefined();
    expect(meta!.category).toBe('admin');
    expect(getDefaultRecipient(TYPE)).toContain('নির্বাচন কর্মকর্তা');
  });

  it('asks for the NID details, wrong entry and correct entry, each with a label', () => {
    const req = getRequiredFields(TYPE);
    for (const f of ['documentDetails', 'wrongEntry', 'correctEntry', 'name', 'recipient', 'applicationDate']) {
      expect(req).toContain(f);
    }
    for (const f of req) expect(draftFieldLabels[f], f).toBeTruthy();
  });

  it('is detected from an NID correction query in Bangla, English and Banglish', () => {
    for (const q of [
      'আমার এনআইডিতে নামের বানান ভুল এসেছে',
      'জাতীয় পরিচয়পত্রে বাবার নাম সংশোধন করতে চাই',
      'my NID card has the wrong date of birth',
      'voter id te nam vul ase kivabe songshodhon korbo',
      'smart card spelling mistake fix',
    ]) {
      expect(detectDraftType(q), q).toBe(TYPE);
    }
  });

  it('is NOT offered for a lost NID card, a plain new NID question, or a birth certificate correction', () => {
    expect(detectDraftType('আমার এনআইডি কার্ড হারিয়ে গেছে')).not.toBe(TYPE);
    expect(detectDraftType('I lost my NID card and want to file a GD')).not.toBe(TYPE);
    expect(detectDraftType('নতুন এনআইডি কার্ড কীভাবে করব?')).not.toBe(TYPE);
    expect(detectDraftType('জন্ম সনদে আমার নাম ভুল')).toBe('birth_registration_correction');
  });

  it('cites National Identity Registration Act 2010 s.8 and hardcodes NO unsourced fee amount or deadline', () => {
    const text = assembleDraftPlainText(prepareDraftDocument(TYPE, { fields: [] } as any, 'nid-1'), false);
    expect(text).toContain('জাতীয় পরিচয় নিবন্ধন আইন, ২০১০-এর ধারা ৮');
    expect(text).toContain('বিনা ফিতে');
    expect(text).toContain('নির্ধারিত ফি');
    expect(text).not.toMatch(/(?:[0-9০-৯]+)\s*(?:টাকা|taka|tk|ভ্যাট|vat)/i);
    expect(text).not.toMatch(/কার্যদিবস|দিনের\s*মধ্যে|working\s+days|within\s+\d+\s+days/i);
  });

  it('keeps unfilled fields as visible placeholders and fills given ones', () => {
    const doc = prepareDraftDocument(
      TYPE,
      {
        fields: [
          { fieldId: 'name', value: 'করিম উদ্দিন', status: 'user_confirmed', provenance: 'user' },
          { fieldId: 'documentDetails', value: 'NID 1234567890', status: 'user_confirmed', provenance: 'user' },
        ],
      } as any,
      'nid-2'
    );
    const body = doc.paragraphs.join('\n');
    expect(body).toContain('করিম উদ্দিন');
    expect(body).toContain('NID 1234567890');
    expect(doc.unresolvedPlaceholders).toContain('wrongEntry');
    expect(doc.unresolvedPlaceholders).toContain('correctEntry');
    expect(doc.reviewStatus).toBe('incomplete');
  });

  it('extracts NID number, wrong entry and correct entry via draftFactExtractor', () => {
    const f = extractDraftFacts(
      ['My NID no 1234567890 has my name written as "Mst Rina" instead of "Rina Akter".'],
      TYPE
    );
    expect(f.documentDetails).toBe('NID 1234567890');
    expect(f.wrongEntry).toBe('Mst Rina');
    expect(f.correctEntry).toBe('Rina Akter');
  });

  it('matches the app draft: same subject line and recipient', () => {
    const nfc = (x: string) => x.normalize('NFC');
    const dart = nfc(
      fs.readFileSync(path.join(__dirname, '..', 'flutter-app', 'lib', 'domain', 'drafts', 'draft_templates.g.dart'), 'utf8')
    );
    const subject = prepareDraftDocument(TYPE, { fields: [] } as any, 'nid-3').paragraphs.find((x) => x.startsWith('বিষ'))!;
    expect(nfc(subject)).toContain('ধারা ৮');
    expect(dart).toContain(nfc(subject));
    expect(dart).toContain(nfc(getDefaultRecipient(TYPE)));
  });

  it('is the draft the NID correction procedure names', () => {
    const procs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'corpus', 'procedures.json'), 'utf8'));
    const list = Array.isArray(procs) ? procs : procs.procedures;
    expect(list.find((p: any) => p.id === 'proc_nid_correction').draftType).toBe(TYPE);
  });
});
