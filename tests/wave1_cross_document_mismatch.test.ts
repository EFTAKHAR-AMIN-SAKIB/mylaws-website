/**
 * Wave 1.6 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): name / parents' name / date-of-birth mismatch across
 * the birth certificate, SSC/HSC certificate, NID and passport.
 *
 * - isCrossDocumentMismatch fires on Bangla, Banglish and English mismatch questions, and never on generic
 *   "different" / "আলাদা" wording, a single-document correction, or a land record question.
 * - proc_cross_document_mismatch is offered (first) only for a mismatch question; a plain NID, birth-certificate
 *   or board-certificate correction keeps its own procedure.
 * - Every source of the procedure is an existing Wave 1.1–1.5 provision and every fee traces to one.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { isCrossDocumentMismatch, lexiconConcepts } from '../src/lib/queryLexicon';
import { intentCategories } from '../src/lib/retrieval';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { procedureSourceIds } from '../src/lib/procedures';
import { canonicalProcedures, provisions } from '../src/data/legal';

const MISMATCH = [
  'আমার জন্ম সনদ, এনআইডি আর এসএসসি সার্টিফিকেটে বাবার নাম তিন রকম—কোনটা আগে সংশোধন করতে হবে?',
  'জন্ম নিবন্ধন ও পাসপোর্টে জন্মতারিখ এক কিন্তু এনআইডি ও এইচএসসি সনদে আলাদা, কোন ক্রমে ঠিক করব?',
  'এনআইডি ও জন্ম নিবন্ধনে নামের বানান ভিন্ন',
  'এসএসসি সনদ আর এনআইডিতে নামের অমিল',
  'দুই কাগজে দুই নাম, কি করব?',
  'jonmo sonod, nid ar ssc certificate e namer banan mil nai, age konta thik korbo?',
  'nid ar passport e name mismatch, ki korbo',
  'My name and date of birth differ across my birth certificate, NID, SSC certificate, and passport—which document do I fix first?',
  "My father's name on my NID does not match my JSC, SSC, and HSC certificates—what is the proper sequence to correct them?",
  'different spelling of my name in NID and SSC certificate',
  'dob mismatch between birth certificate and nid',
];

const NOT_MISMATCH = [
  // single-document corrections keep their own procedure
  'আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব?',
  'how do I correct my name on my NID',
  'জন্ম সনদে জন্মতারিখ ভুল, সংশোধন করতে কত টাকা লাগে',
  // generic "different" / "আলাদা" without a name/date-of-birth field or a second document
  'is the e-passport fee different for 48 pages and 64 pages?',
  'আমি আর আমার ভাই আলাদা বাসায় থাকি, বাবার জমি কীভাবে ভাগ হবে',
  'my landlord charges a different rent every month',
  // land records also carry names
  'দলিল আর খতিয়ানে মালিকের নাম আলাদা, কী করব',
  'my name is different in the land deed and the mutation khatian',
];

describe('Wave 1.6 cross-document mismatch detector', () => {
  it.each(MISMATCH)('fires on: %s', (q) => {
    expect(isCrossDocumentMismatch(q)).toBe(true);
    expect(lexiconConcepts(q)).toContain('cross-document name / date-of-birth mismatch');
    expect(intentCategories(q)).toEqual(['rights']);
  });

  it.each(NOT_MISMATCH)('stays off on: %s', (q) => {
    expect(isCrossDocumentMismatch(q)).toBe(false);
  });
});

describe('Wave 1.6 procedure retrieval', () => {
  it.each(MISMATCH)('offers proc_cross_document_mismatch first for: %s', async (q) => {
    const plan = await planRetrieval(q, []);
    expect(plan.procedures[0]?.id).toBe('proc_cross_document_mismatch');
    const top3 = plan.matches.slice(0, 3).map((m) => m.provision.id);
    const basis = ['nid-ec-correction-documents', 'nid-8', 'birth-death-15', 'edu-board-1961-18', 'passport-dip-citizens-charter'];
    expect(top3.some((id) => basis.includes(id))).toBe(true);
    // a mismatch question is a government-service matter: no cyber, family or marriage statute in the top 3
    expect(top3.some((id) => /^(cyber|ict|penal|mflo|dmma|special-marriage|nari-shishu)/.test(id))).toBe(false);
  });

  it.each([
    ['how do I correct my name on my NID', 'proc_nid_correction'],
    ['আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব?', 'proc_board_certificate_correction'],
  ])('keeps the single-document procedure for: %s', async (q, want) => {
    const plan = await planRetrieval(q, []);
    const ids = plan.procedures.map((p) => p.id);
    expect(ids).not.toContain('proc_cross_document_mismatch');
    expect(ids[0]).toBe(want);
  });
});

describe('Wave 1.6 procedure grounding (Section 9)', () => {
  const proc = canonicalProcedures.find((p) => p.id === 'proc_cross_document_mismatch');
  const ids = new Set(provisions.map((p) => p.id));

  it('exists, is auto_checked, and rests only on existing provisions', () => {
    expect(proc).toBeDefined();
    expect(proc!.reviewStatus).toBe('auto_checked');
    for (const id of procedureSourceIds(proc!)) expect(ids.has(id), id).toBe(true);
  });

  it('every fee traces to the ORGBDR schedule or the NID Act / EC portal; no Board or passport fee is invented', () => {
    for (const f of proc!.fees) expect(['birth-death-fee-schedule', 'nid-8', 'nid-ec-portal-services']).toContain(f.sourceId);
    const amounts = proc!.fees.map((f) => f.amountBdt);
    expect(amounts).toEqual([100, 50, 0, null]);
  });

  it('lists the still-blocked downstream rules (the Rules 2018 are no longer blocked: Wave 1.1)', () => {
    const blocked = (proc as unknown as { blockedSources: string[] }).blockedSources.join('\n');
    expect(blocked).not.toMatch(/Rules 2018/);
    expect(blocked).toMatch(/ক\/খ\/গ\/ঘ/);
    expect(blocked).toMatch(/Dhaka Education Board/);
    expect(blocked).toMatch(/13 December 2022/);
  });

  it('is linked from the Stage A lifeEvents topic with its offline topic', () => {
    const le = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/corpus/lifeEvents.json'), 'utf8'));
    const t = le.stages.find((s: { id: string }) => s.id === 'birth_identity').topics.find((x: { id: string }) => x.id === 'cross_document_mismatch');
    expect(t.procedureIds).toContain('proc_cross_document_mismatch');
    expect(t.offlineTopicIds).toEqual(['cross_document_mismatch']);
  });
});
