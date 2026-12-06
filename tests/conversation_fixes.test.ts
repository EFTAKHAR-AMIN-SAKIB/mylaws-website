/**
 * Fixes found by the conversation eval (tests/eval/conversation_eval.test.ts):
 * - an emergency in the middle of a chat got its 999 step only in the checklist, which a follow-up reply
 *   does not show; the reply itself now opens with it;
 * - a correction ("না, ৩ মাস না, ৫ মাস") kept the whole sentence (Bangla digits were not read) and was
 *   taken for a new topic;
 * - after a topic shift the old history and facts still steered the workflow;
 * - the same fixed reply could be sent twice in a row;
 * - "I cannot afford a lawyer" / "ukil kivabe pabo" did not get the legal aid answer.
 */
import { describe, expect, it } from 'vitest';
import { withEmergencyStep } from '../src/lib/emergency';
import { generateFollowUpResponse, hasStrongFollowUpSignal } from '../src/lib/followup';
import { applyFollowUpReply, requestForPlan } from '../src/lib/answerRetrieval';
import type { AnswerResult } from '../src/types/contracts';

describe('999 in a follow-up reply', () => {
  it('opens the reply, once, in the reply language', () => {
    const r = { checklist: [], followUpResponse: { directAnswer: 'Where to go first: the police station.', sourceIds: [] } } as unknown as AnswerResult;
    withEmergencyStep(r, 'he is outside my house right now with a knife', 'en');
    withEmergencyStep(r, 'he is outside my house right now with a knife', 'en');
    expect(r.followUpResponse!.directAnswer.startsWith('If you or anyone else is in danger right now, call 999')).toBe(true);
    expect(r.followUpResponse!.directAnswer.match(/999/g)).toHaveLength(1);
    expect(r.checklist[0].id).toBe('emergency-999');
  });

  it('leaves a reply alone when there is no danger now', () => {
    const r = { checklist: [], followUpResponse: { directAnswer: 'x', sourceIds: [] } } as unknown as AnswerResult;
    withEmergencyStep(r, 'my neighbour hit me last month', 'en');
    expect(r.followUpResponse!.directAnswer).toBe('x');
  });
});

describe('corrections', () => {
  const ask = (query: string) =>
    generateFollowUpResponse({ query, language: 'bn', conversationHistory: [{ role: 'user', content: 'মালিক তিন মাসের বেতন আটকে রেখেছে' }], facts: [], issueType: 'wage_arrears' });

  it.each([
    ['না, ৩ মাস না, ৫ মাস', '৫ মাস'],
    ['না, ২ লাখ না, ৩ লাখ টাকা', '৩ লাখ'],
    ['না, বেতন ২০ হাজার নয়, ১২ হাজার।', '১২ হাজার'],
    ['no, 20 thousand not, 12 thousand', '12 thousand'],
  ])('"%s" records %s', (q, v) => expect(ask(q).updatedFact?.value).toBe(v));

  it('a correction is follow-up wording, never a new topic', () => {
    expect(hasStrongFollowUpSignal('না, ৩ মাস না, ৫ মাস')).toBe(true);
    expect(hasStrongFollowUpSignal('থানা যদি মামলা না নেয়?')).toBe(true);
    expect(hasStrongFollowUpSignal('my landlord is evicting me')).toBe(false);
  });
});

describe('topic shift and repeats', () => {
  it('a new matter is answered without the old history and facts', () => {
    const req = { originalMessage: 'x', conversationHistory: [{ role: 'user' as const, content: 'salary' }], facts: [{ fieldId: 'issue_type' }] };
    expect(requestForPlan(req, { topicShift: true })).toMatchObject({ conversationHistory: [], facts: [] });
    expect(requestForPlan(req, { topicShift: false })).toBe(req);
  });

  it('the same fixed reply is not sent twice in a row', () => {
    const history = [{ role: 'user' as const, content: 'The shop sold me expired medicine' }];
    const first = generateFollowUpResponse({ query: 'ok', language: 'en', conversationHistory: history, facts: [] });
    const result = { userFacts: [], checklist: [] } as unknown as AnswerResult;
    applyFollowUpReply(result, 'ok', 'en', [...history, { role: 'assistant', content: first.directAnswer }], []);
    expect(result.isFollowUp).toBeFalsy();
    expect(result.followUpResponse).toBeUndefined();
  });
});

describe('lawyer questions', () => {
  it.each([
    ['I cannot afford a lawyer', 'en'],
    ['ukil kivabe pabo?', 'bn'],
  ] as const)('"%s" gets the legal aid answer', (q, lang) => {
    const r = generateFollowUpResponse({ query: q, language: lang, conversationHistory: [{ role: 'user', content: 'police took my son' }], facts: [] });
    expect(r.directAnswer).toMatch(/16699|১৬৬৯৯/);
  });
});
