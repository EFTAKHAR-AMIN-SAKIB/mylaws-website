import { describe, it, expect } from 'vitest';
import { planRetrieval, expandSearchQuery } from '../src/lib/answerRetrieval';

type Turn = { role: 'user' | 'assistant'; content: string };
const ids = async (q: string, h: Turn[] = []) => (await planRetrieval(q, h)).matches.map((m) => m.provision.id);

describe('follow-ups keep the conversation and find the right law', () => {
  it('"and if the police won\'t take it?" after a theft finds FIR registration, not arrest', async () => {
    const plan = await planRetrieval('আর যদি থানায় না নেয়?', [{ role: 'user', content: 'আমার মোবাইল চুরি হয়েছে' }]);
    const got = plan.matches.map((m) => m.provision.id);
    expect(plan.isFollowUp).toBe(true);
    expect(got.slice(0, 3)).toContain('crpc-154');
    expect(got).not.toContain('constitution-33');
    expect(got).not.toContain('crpc-61');
  }, 30000);

  it('English refusal follow-up finds FIR registration', async () => {
    expect((await ids("police won't take my case", [{ role: 'user', content: 'my bike was stolen' }])).slice(0, 3)).toContain('crpc-154');
  }, 30000);

  it('a real detention question still finds the detention sections', async () => {
    const got = await ids('পুলিশ আমার ভাইকে থানায় আটকে রেখেছে');
    expect(got).toContain('crpc-61');
    expect(got).not.toContain('crpc-154');
  }, 30000);

  it('a long "and if…" message stays on the same topic', async () => {
    const plan = await planRetrieval('and if my employer still refuses to pay me after the notice?', [
      { role: 'user', content: 'my salary is unpaid for 3 months' },
    ]);
    expect(plan.isFollowUp).toBe(true);
    expect(plan.topicShift).toBe(false);
    expect(plan.matches.every((m) => m.provision.id.startsWith('labour-'))).toBe(true);
  }, 30000);

  it('food poisoning at a restaurant finds food safety law', async () => {
    // consumer-53 (negligence that harms a customer's health) is what the answer leads with; food safety law stays beside it.
    const got = (await ids('I got food poisoning at a restaurant, what can I do?')).slice(0, 3);
    expect(got.every((id) => id.startsWith('food-safety-') || id === 'consumer-53'), got.join()).toBe(true);
    expect(got.filter((id) => id.startsWith('food-safety-')).length).toBeGreaterThanOrEqual(2);
  }, 30000);

  it('query expansion only adds wording for police refusal', () => {
    expect(expandSearchQuery('my salary is unpaid')).toBe('my salary is unpaid');
    expect(expandSearchQuery('থানা মামলা নিচ্ছে না')).toContain('police refusal to record fir');
  });
});
