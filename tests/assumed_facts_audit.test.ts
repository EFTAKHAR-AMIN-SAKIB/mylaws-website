/**
 * Final audit H3/H4: no template may assume a fact the citizen did not state.
 * - A timeline word is stored as said, with no legal conclusion ("within the 30-day limitation").
 * - Theft templates need a theft; a car is not called a motorbike; the assistant's own words do not
 *   pick the template; "No, the police refused…" is not a fact correction.
 */
import { describe, expect, it } from 'vitest';
import { createLegalWorkflow } from '../src/lib/workflow';
import { generateFollowUpResponse } from '../src/lib/followup';
import type { AnswerRequest } from '../src/types/contracts';

const wf = (message: string, language: 'en' | 'bn' = 'en') =>
  createLegalWorkflow({
    requestId: 't',
    originalMessage: message,
    language,
    facts: [],
    conversationHistory: [],
    requestedMode: 'online',
  } as unknown as AnswerRequest);

const fu = (query: string, history: { role: 'user' | 'assistant'; content: string }[], language: 'en' | 'bn' = 'en', issueType = '') => {
  const r = generateFollowUpResponse({ query, language, conversationHistory: history, facts: [], issueType });
  return { ...r, text: [r.directAnswer, ...(r.keyPoints || []), r.suggestedNextStep || ''].join('\n') };
};

describe('timeline words carry no legal conclusion', () => {
  it.each([
    ["I'm asking today about last year's dismissal", 'en'],
    ['গতকাল দোকান থেকে মেয়াদোত্তীর্ণ ওষুধ কিনেছি', 'bn'],
  ] as const)('%s', (msg, lang) => {
    const fact = wf(msg, lang).userFacts.find((f) => f.fieldId === 'occurrence_date');
    expect(fact).toBeDefined();
    expect(fact!.value).not.toMatch(/30|৩০|limitation|মেয়াদ/);
  });

  it('"আজ" inside a longer word is not a date', () => {
    expect(wf('আজীবন সদস্যপদ বাতিল করেছে', 'bn').userFacts.find((f) => f.fieldId === 'occurrence_date')).toBeUndefined();
  });
});

describe('follow-up templates need what they assume', () => {
  it('a consumer complaint about a shop does not get the shop-theft FIR list', () => {
    const r = fu('what documents do I need?', [{ role: 'user', content: 'The dokan sold me a broken fan and refuses to replace it' }]);
    expect(r.sourceIds).not.toContain('penal-380');
    expect(r.text).not.toMatch(/stolen|theft|FIR/i);
  });

  it('a car accident penalty question does not get theft penalties', () => {
    const r = fu('what is the punishment?', [{ role: 'user', content: 'A car hit my brother on the road' }]);
    expect(r.sourceIds || []).not.toContain('penal-379');
    expect(r.text).not.toMatch(/theft|motorbike/i);
  });

  it('a stolen car is called a car, not a motorbike', () => {
    const r = fu('what documents do I need?', [{ role: 'user', content: 'my car was stolen last night' }]);
    expect(r.text).toMatch(/\bcar\b/i);
    expect(r.text).not.toMatch(/motorbike|\bbike\b/i);
  });

  it('a stolen bike still gets the bike wording', () => {
    const r = fu('ki ki kagoj lagbe?', [{ role: 'user', content: 'আমার বাইক চুরি হয়েছে' }], 'bn');
    expect(r.text).toContain('বাইক');
  });

  it("the assistant's earlier words do not choose the template", () => {
    const r = fu('what documents do I need?', [
      { role: 'user', content: 'my landlord will not return my deposit' },
      { role: 'assistant', content: 'If goods were stolen from your dokan you could file an FIR…' },
    ]);
    expect(r.sourceIds || []).not.toContain('penal-380');
  });

  it('"No, the police refused…" gets the refusal remedy, not a fact correction', () => {
    const r = fu('No, the police refused to take my complaint', [{ role: 'user', content: 'my phone was stolen' }]);
    expect(r.updatedFact).toBeUndefined();
    expect(r.sourceIds).toEqual(expect.arrayContaining(['crpc-154', 'crpc-190']));
  });

  it('a real correction is still a correction', () => {
    const r = fu('না, ৩ মাস না, ৫ মাস', [{ role: 'user', content: 'মালিক ৩ মাস বেতন দেয়নি' }], 'bn');
    expect(r.updatedFact).toBeDefined();
  });
});
