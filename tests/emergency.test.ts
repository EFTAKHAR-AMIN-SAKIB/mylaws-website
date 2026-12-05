import { describe, expect, it } from 'vitest';
import { emergencyStep, isImmediateDanger, withEmergencyStep } from '../src/lib/emergency';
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
