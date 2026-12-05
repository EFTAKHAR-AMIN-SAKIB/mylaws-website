/**
 * Smoke case work-05: "dismissed without notice" (Bangla) used to get the unpaid-wages template,
 * which asked for the workplace district and cited wage sections. A job that was ended now gets the
 * termination answer (Labour Act 2006 ss.26, 23-24, 30, 33), in Bangla, Banglish and English, and
 * every number it states is in the cited provisions. Lookalikes ("the case was dismissed", "fired a
 * gun", a landlord evicting "without notice", unpaid wages alone) are not routed here.
 */
import { describe, expect, it } from 'vitest';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { createLegalWorkflow, isTerminationQuestion } from '../src/lib/workflow';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';
import { provisions } from '../src/data/legal';
import type { AnswerRequest, AnswerResult } from '../src/types/contracts';

const byId = new Map(provisions.map((p) => [p.id, p]));

const TERMINATION: Array<[string, 'bn' | 'en']> = [
  // Bangla
  ['কোনো নোটিশ ছাড়াই আমাকে চাকরি থেকে বাদ দিয়েছে', 'bn'],
  ['মালিক হঠাৎ আমাকে চাকরি থেকে বের করে দিয়েছে', 'bn'],
  ['আমাকে কারখানা থেকে ছাঁটাই করেছে, কোনো টাকা দেয়নি', 'bn'],
  ['অফিস আমাকে বরখাস্ত করেছে', 'bn'],
  // Banglish (answered in Bangla)
  ['boss amake notice chara chakri theke ber kore diyeche', 'bn'],
  ['company amake fire kore diyeche', 'bn'],
  ['amar chakri chole geche, kono notice dey nai', 'bn'],
  // English
  ['I was fired without any notice after 6 years of work', 'en'],
  ['My employer terminated me yesterday without paying anything', 'en'],
  ['The factory laid me off with no notice', 'en'],
  ['I got sacked from my job', 'en'],
];

const NOT_TERMINATION = [
  'The court dismissed my case',
  'My landlord evicted me without notice',
  'বাড়িওয়ালা নোটিশ ছাড়াই বাসা থেকে বের করে দিয়েছে',
  'Someone fired a gun near our house',
  'My lease was terminated by the owner',
  'My employer has not paid my salary for two months',
  'মালিক তিন মাসের বেতন আটকে রেখেছে',
  'amar company 2 mash beton dey nai',
];

async function answer(q: string, lang: 'bn' | 'en'): Promise<AnswerResult> {
  const plan = await planRetrieval(q, []);
  const request = {
    requestId: 't',
    originalMessage: q,
    language: lang,
    facts: [],
    conversationHistory: [],
    requestedMode: 'online',
  } as AnswerRequest;
  return createLegalWorkflow(request, 'online', plan.matches.map((m) => m.provision).slice(0, 3));
}

function cited(r: AnswerResult): string[] {
  const ids = new Set<string>();
  for (const e of r.explanation || []) for (const id of e.sourceIds || []) ids.add(id);
  for (const s of r.checklist || []) for (const id of s.sourceIds || []) ids.add(id);
  return [...ids];
}

function visible(r: AnswerResult): string {
  return [
    r.problemSummary?.understanding,
    r.plainLanguageExplanation?.meaning,
    r.plainLanguageExplanation?.whatToDoNext,
    ...(r.plainLanguageExplanation?.userRightsAndOptions || []),
    ...(r.explanation || []).map((e) => e.text),
    ...(r.checklist || []).map((s) => s.text),
    ...(r.limitations || []),
  ]
    .filter(Boolean)
    .join('\n');
}

describe('termination questions (smoke case work-05)', () => {
  for (const [q, lang] of TERMINATION) {
    it(`routes "${q}" to the termination answer`, async () => {
      expect(isTerminationQuestion(q)).toBe(true);
      const r = await answer(q, lang);
      expect(r.status).toBe('completed');
      expect(r.userFacts.find((f) => f.fieldId === 'issue_type')?.value).toBe('termination');
      const ids = cited(r);
      expect(ids).toEqual(expect.arrayContaining(['labour-26', 'labour-33']));
      expect(ids).not.toContain('labour-123');
      for (const id of ids) expect(byId.has(id), `${id} is in the corpus`).toBe(true);

      const text = visible(r);
      // Language: Bangla answers are in Bangla, English answers carry no Bangla.
      if (lang === 'bn') expect(text).toMatch(/[ঀ-৿]/);
      else expect(text).not.toMatch(/[ঀ-৿]/);
      // Every number is in the cited provisions (the same check the model's answers must pass).
      const grounding = ids.map((id) => provisionGroundingText(byId.get(id)!));
      expect(findUngroundedClaims(text, grounding)).toEqual([]);
    });
  }

  for (const q of NOT_TERMINATION) {
    it(`does not treat "${q}" as a termination question`, () => {
      expect(isTerminationQuestion(q)).toBe(false);
    });
  }

  it('unpaid wages alone still get the wage answer', async () => {
    const r = await answer('My employer has not paid my salary for two months', 'en');
    expect(r.userFacts.find((f) => f.fieldId === 'issue_type')?.value).toBe('unpaid_wages');
  });

  it('the corpus carries the official s.33 grievance period (30 days, not 15)', () => {
    const s33 = byId.get('labour-33')!;
    expect(s33.reviewStatus).toBe('verified');
    expect(provisionGroundingText(s33)).not.toMatch(/15 days|১৫ দিন/);
    expect((s33 as unknown as { originalText?: string }).originalText ?? s33.quote).toMatch(/ত্রিশ\] দিনের মধ্যে অভিযোগ সম্পর্কে তদন্ত/);
  });
});
