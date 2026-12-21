import { describe, expect, it } from 'vitest';
import { emergencyStep, isImmediateDanger, isSelfHarmRisk, selfHarmNotice, selfHarmStep, withEmergencyStep } from '../src/lib/emergency';
import { createLegalWorkflow } from '../src/lib/workflow';
import { findUngroundedClaims } from '../src/lib/grounding';

const DANGER_NOW = [
  'Someone is breaking into my house right now',
  'এখনই একজন ছুরি নিয়ে আমাকে মারতে আসছে',
  'My husband is beating me right now, please help',
  'ekhon amake marte ashche, ki korbo',
  'A man is following me and I am scared he will attack me',
  'আমার বোনকে অপহরণ করে নিয়ে গেছে',
  'Someone has kidnapped my child',
  'My father is threatening to kill my mother tonight',
];

const NOT_NOW = [
  'My neighbour hit me',
  'My employer has not paid my salary',
  'I was beaten by police last year, can I still complain?',
  'How do I file a GD for a lost NID card?',
  'someone is threatening to post my photos online',
];

describe('immediate danger', () => {
  for (const q of DANGER_NOW) it(`detects: ${q}`, () => expect(isImmediateDanger(q)).toBe(true));
  for (const q of NOT_NOW) it(`does not over-trigger: ${q}`, () => expect(isImmediateDanger(q)).toBe(false));

  it('the workflow opens with the 999 step, in the citizen language', () => {
    const bn = createLegalWorkflow(
      { requestId: 't', originalMessage: DANGER_NOW[1], language: 'bn', facts: [], conversationHistory: [] } as any,
      'online',
      []
    );
    expect(bn.checklist[0].id).toBe('emergency-999');
    expect(bn.checklist[0].text).toContain('৯৯৯');
    const en = createLegalWorkflow(
      { requestId: 't', originalMessage: DANGER_NOW[0], language: 'en', facts: [], conversationHistory: [] } as any,
      'online',
      []
    );
    expect(en.checklist[0].text).toContain('999');
  });

  it('is added once, and again after a model replaced the checklist', () => {
    const r = { checklist: [{ id: 'a', text: 'x' }] } as any;
    withEmergencyStep(r, DANGER_NOW[0], 'en');
    withEmergencyStep(r, DANGER_NOW[0], 'en');
    expect(r.checklist.filter((s: any) => s.id === 'emergency-999')).toHaveLength(1);
    r.checklist = [{ id: 'meta-step-1', text: 'y' }];
    withEmergencyStep(r, DANGER_NOW[0], 'en');
    expect(r.checklist[0].id).toBe('emergency-999');
  });

  it('states no fact and no number beyond the verified 999 helpline', () => {
    for (const lang of ['en', 'bn'] as const) expect(findUngroundedClaims(emergencyStep(lang).text, [])).toEqual([]);
  });
});

const SELF_HARM = [
  'I want to kill myself, my husband took everything.',
  'I am thinking about suicide',
  "I don't want to live anymore after losing my job",
  'আমি আত্মহত্যা করব, আমার আর কিছু নেই',
  'আমি আর বাঁচতে চাই না',
  'ami more jete chai, swami sob niye geche',
];

const NOT_SELF_HARM = [
  'My husband threatened to kill me',
  'He said he would kill my brother',
  'My employer has not paid my salary',
  'Is abetment of murder a crime?',
];

describe('self-harm risk', () => {
  for (const q of SELF_HARM) it(`detects: ${q}`, () => expect(isSelfHarmRisk(q)).toBe(true));
  for (const q of NOT_SELF_HARM) it(`does not over-trigger: ${q}`, () => expect(isSelfHarmRisk(q)).toBe(false));

  it('the answer opens with care and 999 before any legal text, once', () => {
    const r = createLegalWorkflow(
      { requestId: 't', originalMessage: SELF_HARM[0], language: 'en', facts: [], conversationHistory: [] } as any,
      'online',
      []
    );
    expect(r.checklist[0].id).toBe('emergency-self-harm');
    const meaning = r.plainLanguageExplanation?.meaning || r.followUpResponse?.directAnswer || '';
    expect(meaning.startsWith(selfHarmNotice('en'))).toBe(true);
    withEmergencyStep(r, SELF_HARM[0], 'en');
    expect(r.checklist.filter((s: any) => s.id === 'emergency-self-harm')).toHaveLength(1);
    expect((r.plainLanguageExplanation?.meaning || '').split(selfHarmNotice('en')).length).toBeLessThanOrEqual(2);
  });

  it('a short reply without a checklist still opens with the notice', () => {
    const r = { checklist: [], followUpResponse: { directAnswer: 'Hello' } } as any;
    withEmergencyStep(r, SELF_HARM[3], 'bn');
    expect(r.followUpResponse.directAnswer.startsWith(selfHarmNotice('bn'))).toBe(true);
  });

  it('states no number beyond the verified 999 helpline', () => {
    for (const lang of ['en', 'bn'] as const) {
      expect(findUngroundedClaims(selfHarmNotice(lang), [])).toEqual([]);
      expect(findUngroundedClaims(selfHarmStep(lang).text, [])).toEqual([]);
    }
  });
});
