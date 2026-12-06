/**
 * The guided cyber-blackmail answer must state the punishments the official text gives.
 * Production live check of 1.2.0 (2026-12-06): follow-ups in a sextortion conversation came from this template,
 * which said "up to 7 years" (that is s.8(1), producing pornography; blackmail under s.8(2) is 5 years and 2 lakh)
 * and cited cyber-22 (the repealed Cyber Security Act 2023 s.22, digital forgery) as the 2026 law.
 */
import { describe, it, expect } from 'vitest';
import { planRetrieval } from '@/lib/answerRetrieval';
import { createLegalWorkflow } from '@/lib/workflow';
import { findUngroundedClaims, provisionGroundingText } from '@/lib/grounding';
import { provisions } from '@/data/legal';

const byId = new Map(provisions.map((p) => [p.id, p]));

async function run(q: string, language: 'bn' | 'en') {
  const plan = await planRetrieval(q, []);
  const result = createLegalWorkflow(
    { requestId: 't', originalMessage: q, language, facts: [], conversationHistory: [], requestedMode: 'online' } as any,
    'online',
    plan.matches.map((m) => m.provision).slice(0, 3)
  );
  const issue = (result.userFacts || []).find((f) => f.fieldId === 'issue_type')?.value;
  const cited = new Set<string>();
  for (const c of result.explanation || []) for (const id of c.sourceIds || []) cited.add(id);
  for (const s of result.checklist || []) for (const id of s.sourceIds || []) cited.add(id);
  const explanation = (result.explanation || []).map((e) => e.text).join('\n');
  return { issue, cited, explanation };
}

describe('cyber blackmail template', () => {
  const cases: Array<[string, 'bn' | 'en']> = [
    ['someone is threatening to post my photos online, blackmail', 'en'],
    ['amar private chobi viral kore dibe bole blackmail korche', 'bn'],
    ['আমার ছবি ভাইরাল করে দেওয়ার ভয় দেখিয়ে ব্ল্যাকমেইল করছে', 'bn'],
  ];
  for (const [q, lang] of cases) {
    it(q, async () => {
      const { issue, cited, explanation } = await run(q, lang);
      expect(issue).toBe('cyber_blackmail_intimate_media');
      expect(explanation).not.toMatch(/7 years|৭ বছর|non-bailable|অজামিনযোগ্য/);
      expect(explanation).toMatch(/5 years|৫ বছর/);
      expect(cited.has('pornography-8-2')).toBe(true);
      expect(cited.has('cyber-prot-25')).toBe(true);
      for (const id of cited) {
        expect(byId.has(id), id).toBe(true);
        expect((byId.get(id) as any).legalStatus, id).not.toBe('repealed');
      }
      const grounding = [q, ...[...cited].map((id) => provisionGroundingText(byId.get(id) as any))];
      expect(findUngroundedClaims(explanation, grounding)).toEqual([]);
    }, 60000);
  }
});
