/**
 * Production live check of 1.2.0 (2026-12-06), conversation conv-rights-02:
 *   "পুলিশ ওয়ারেন্ট ছাড়া আমার ভাইকে ধরে নিয়ে গেছে" then "কত ঘণ্টার মধ্যে আদালতে নিতে হবে?"
 * The follow-up got the kidnapping answer (Penal Code s.363, "call 999, file an FIR"), because "ধরে নিয়ে গেছে"
 * matched the kidnapping pattern. Police taking someone is an arrest: the answer is the 24-hour rule.
 * A real kidnapping, even one where the thana will not take the case, must still get the kidnapping answer.
 */
import { describe, it, expect } from 'vitest';
import { applyFollowUpReply, planRetrieval, requestForPlan, type ChatTurn } from '@/lib/answerRetrieval';
import { createLegalWorkflow } from '@/lib/workflow';
import { findUngroundedClaims, provisionGroundingText } from '@/lib/grounding';
import { provisions } from '@/data/legal';

const byId = new Map(provisions.map((p) => [p.id, p]));

async function turn(say: string, history: ChatTurn[], language: 'bn' | 'en') {
  const plan = await planRetrieval(say, history);
  const cands = plan.matches.map((m) => m.provision);
  const req = requestForPlan(
    { requestId: 't', originalMessage: say, language, facts: [], conversationHistory: history, requestedMode: 'online' } as any,
    plan
  );
  const r: any = createLegalWorkflow(req, 'online', cands.slice(0, 3));
  if (plan.isFollowUp) applyFollowUpReply(r, say, language, history, cands);
  const issue = (r.userFacts || []).find((f: any) => f.fieldId === 'issue_type')?.value as string | undefined;
  const shown = r.followUpResponse?.directAnswer ?? (r.explanation || []).map((e: any) => e.text).join(' ');
  return { r, issue, shown, isFollowUp: plan.isFollowUp };
}

describe('police arrest is not a kidnapping', () => {
  const cases: Array<[string, string, 'bn' | 'en']> = [
    ['পুলিশ ওয়ারেন্ট ছাড়া আমার ভাইকে ধরে নিয়ে গেছে', 'কত ঘণ্টার মধ্যে আদালতে নিতে হবে?', 'bn'],
    ['The police took my son without a warrant', 'how many hours before they must take him to court?', 'en'],
  ];

  // Banglish: the first turn only. ("koto ghontar moddhe court e nite hobe?" is read as a new question, not a
  // follow-up, because it names the court; that is follow-up detection, outside this fix.)
  it('police amar baba ke dhore niye geche is an arrest', async () => {
    const { issue } = await turn('police amar baba ke dhore niye geche, kono karon bole nai', [], 'bn');
    expect(issue ?? '').not.toMatch(/abduct|kidnap/);
  }, 60000);
  for (const [first, second, lang] of cases) {
    it(`${first} → ${second}`, async () => {
      const a = await turn(first, [], lang);
      expect(a.issue ?? '').not.toMatch(/abduct|kidnap/);
      const history: ChatTurn[] = [{ role: 'user', content: first }, { role: 'assistant', content: a.shown }];
      const b = await turn(second, history, lang);
      expect(b.isFollowUp).toBe(true);
      expect(b.issue ?? '').not.toMatch(/abduct|kidnap/);
      expect(b.shown).toMatch(/24|২৪/);
      expect(b.shown).not.toMatch(/363|৩৬৩|অপহরণ|kidnap/i);
      const ids: string[] = b.r.followUpResponse?.sourceIds ?? [];
      expect(ids).toEqual(expect.arrayContaining(['constitution-33', 'crpc-61']));
      const grounding = [first, second, ...ids.map((id) => provisionGroundingText(byId.get(id) as any))];
      expect(findUngroundedClaims(b.shown, grounding)).toEqual([]);
    }, 60000);
  }

  it('a kidnapping stays a kidnapping, even when the thana will not take the case', async () => {
    for (const q of ['আমার মেয়েকে কেউ ধরে নিয়ে গেছে, থানা মামলা নিচ্ছে না', 'My daughter was kidnapped and the police are not helping']) {
      const { issue } = await turn(q, [], /[ঀ-৿]/.test(q) ? 'bn' : 'en');
      expect(issue ?? '', q).toMatch(/abduct|kidnap/);
    }
  }, 60000);
});
