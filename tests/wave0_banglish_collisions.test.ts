import { describe, it, expect } from 'vitest';
import { intentCategories, searchVariant, retrieve, detectLanguage } from '@/lib/retrieval';
import { isCivilRegistration } from '@/lib/queryLexicon';
import {
  generateFollowUpResponse,
  hasStrongFollowUpSignal,
  isFollowUpQuery,
  isPrimaryLegalInquiry,
} from '@/lib/followup';
import { planRetrieval, type ChatTurn } from '@/lib/answerRetrieval';

/**
 * Wave 0.4 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): Banglish and word collisions.
 * - "jonmo nibondhon" (Banglish) must reach the Birth and Death Registration Act like the Bangla does.
 * - "নিবন্ধন" next to a house/land word must not add deed-registration terms.
 * - "মৃত্যু" / "death" alone (a death certificate, a death threat) must not force the land-inheritance expansion.
 * - "certificate", "সংশোধন", "ভুল হয়েছে" must not be read as a follow-up or a fact correction.
 */

const DEED = 'deed registration 17';
const INHERITANCE = 'succession act 1925 warish inheritance';
const BIRTH_DEATH = 'birth death act 5 8 11 13 15 21';
const isBirthDeath = (id: string) => id.startsWith('birth-death');

const BIRTH_DEATH_QUERIES = [
  'jonmo nibondhon',
  'jonmo nibondhon korbo kivabe',
  'jonmer sonod kivabe tulbo',
  'jonmo sonode nam bhul hoyeche',
  'mrittu sonod kothay pabo',
  'জন্ম নিবন্ধন করব কীভাবে?',
  'আমার বাড়িতে বসে জন্ম নিবন্ধন করব কীভাবে?',
  'বাবার মৃত্যু সনদ কোথায় পাব?',
  'জন্ম সনদে নাম ভুল হয়েছে, সংশোধন করব কীভাবে?',
  'death certificate kivabe pabo',
  'my birth certificate has the wrong date of birth',
];

describe('Wave 0.4: birth/death registration in any spelling', () => {
  it.each(BIRTH_DEATH_QUERIES)('"%s" is a birth/death registration query in the rights category', (q) => {
    expect(isCivilRegistration(q)).toBe(true);
    expect(intentCategories(q)).toContain('rights');
    expect(searchVariant(q)).toContain(BIRTH_DEATH);
  });

  it.each(BIRTH_DEATH_QUERIES)('"%s" retrieves the Birth and Death Registration Act first', (q) => {
    const top = retrieve(q, 3).map((m) => m.provision.id);
    expect(top.length).toBeGreaterThan(0);
    expect(isBirthDeath(top[0])).toBe(true);
  });

  it('Banglish "jonmo nibondhon" is answered in Bangla', () => {
    expect(detectLanguage('jonmo nibondhon')).toBe('bn');
    expect(detectLanguage('jonmo nibondhon korbo kivabe')).toBe('bn');
  });

  it('does not fire on unrelated words', () => {
    for (const q of ['my landlord wants to evict me', 'জমির দলিল রেজিস্ট্রি', 'amar beton deynai', 'death threat from neighbour']) {
      expect(isCivilRegistration(q)).toBe(false);
    }
  });
});

describe('Wave 0.4: নিবন্ধন / register next to a land word', () => {
  it('a birth registration "at home" adds no land or deed-registration terms', () => {
    const v = searchVariant('আমার বাড়িতে বসে জন্ম নিবন্ধন করব কীভাবে?');
    expect(v).not.toContain(DEED);
    expect(v).not.toContain('land property title');
    expect(intentCategories('আমার বাড়িতে বসে জন্ম নিবন্ধন করব কীভাবে?')).not.toContain('land');
  });

  it('a real deed registration still gets the deed-registration terms', () => {
    expect(searchVariant('জমির দলিল নিবন্ধন করতে কত খরচ?')).toContain(DEED);
    expect(searchVariant('how do I register my land deed')).toContain(DEED);
    expect(searchVariant('বাড়ির জমি নিবন্ধন করব')).toContain(DEED);
  });

  it('a birth record needed for a land matter keeps the land terms', () => {
    const v = searchVariant('জমির দলিলে জন্ম নিবন্ধন সনদ লাগবে?');
    expect(v).toContain('land property title');
    expect(v).toContain(BIRTH_DEATH);
  });
});

describe('Wave 0.4: মৃত্যু / death alone is not an inheritance matter', () => {
  it('a death certificate does not add land-inheritance terms', () => {
    expect(searchVariant('বাবার মৃত্যু সনদ কোথায় পাব?')).not.toContain(INHERITANCE);
    expect(searchVariant('death certificate kivabe pabo')).not.toContain(INHERITANCE);
    expect(searchVariant('মৃত্যু নিবন্ধন কত দিনের মধ্যে করতে হয়?')).not.toContain(INHERITANCE);
  });

  it('a death threat does not add land-inheritance terms', () => {
    expect(searchVariant('he gave me a death threat')).not.toContain(INHERITANCE);
    expect(searchVariant('মৃত্যুর হুমকি দিচ্ছে')).not.toContain(INHERITANCE);
  });

  it('a death with property, or an heir word, still does', () => {
    expect(searchVariant('my father died, how is his land divided?')).toContain(INHERITANCE);
    expect(searchVariant('বাবার মৃত্যুর পর সম্পত্তি কীভাবে ভাগ হবে?')).toContain(INHERITANCE);
    expect(searchVariant('baba mara geche')).toContain(INHERITANCE);
    expect(searchVariant('ওয়ারিশ সনদ লাগবে')).toContain(INHERITANCE);
    expect(searchVariant('death certificate for namjari')).toContain(INHERITANCE);
  });

  it('"date of birth" is not an expiry date (consumer)', () => {
    expect(searchVariant('my birth certificate has the wrong date of birth')).not.toContain('expired goods');
    expect(searchVariant('the medicine was past its date')).toContain('expired goods');
  });
});

describe('Wave 0.4: certificate / সংশোধন / ভুল হয়েছে are not follow-up words', () => {
  const cyberHistory: ChatTurn[] = [
    { role: 'user', content: 'আমার ফেসবুক আইডি হ্যাক হয়েছে, ইন্টারনেটে ছবি ছড়িয়ে দেওয়ার হুমকি দিচ্ছে' },
    { role: 'assistant', content: 'আপনার অভিযোগটি সাইবার অপরাধের মধ্যে পড়তে পারে।' },
  ];

  it('a named record certificate is not a strong follow-up signal; a supporting one still is', () => {
    expect(hasStrongFollowUpSignal('birth certificate correction process')).toBe(false);
    expect(hasStrongFollowUpSignal('my SSC certificate has a spelling mistake in my name')).toBe(false);
    expect(hasStrongFollowUpSignal('I have injuries, do I need a medical certificate?')).toBe(true);
    expect(hasStrongFollowUpSignal('do I need a certificate?')).toBe(true);
    expect(hasStrongFollowUpSignal('which documents do I need')).toBe(true);
  });

  it.each([
    'জন্ম সনদে নাম ভুল হয়েছে, সংশোধন করব কীভাবে?',
    'jonmo sonode nam bhul hoyeche',
    'birth certificate e vul hoyeche, ki korbo',
    'jonmo nibondhon er jonno ki kagoj lagbe',
  ])('"%s" in an ongoing chat is a new primary question', (q) => {
    expect(isPrimaryLegalInquiry(q)).toBe(true);
    expect(isFollowUpQuery(q, 2)).toBe(false);
  });

  it.each([
    'জন্ম সনদে নাম ভুল হয়েছে, সংশোধন করব কীভাবে?',
    'jonmo sonode nam bhul hoyeche',
    'my NID has the wrong name, correction lagbe',
  ])('"%s" is not taken as a correction of an earlier fact', (q) => {
    const r = generateFollowUpResponse({
      query: q,
      language: 'bn',
      facts: [],
      conversationHistory: cyberHistory,
    } as any);
    expect(r.updatedFact).toBeUndefined();
  });

  it('a real figure correction still is', () => {
    for (const q of ['না, ৩ মাস না, ৫ মাস', '20 hajar noy, 12 hajar', 'বেতন ভুল হয়েছে, ১২ হাজার']) {
      const r = generateFollowUpResponse({ query: q, language: 'bn', facts: [], conversationHistory: cyberHistory } as any);
      expect(r.updatedFact?.fieldId).toBe('corrected_fact');
    }
  });

  it('after a cyber turn, a certificate correction retrieves birth/death sections, not cyber ones', async () => {
    const plan = await planRetrieval('জন্ম সনদে নাম ভুল হয়েছে, সংশোধন করব কীভাবে?', cyberHistory);
    expect(plan.isFollowUp).toBe(false);
    expect(plan.searchContext).not.toMatch(/ফেসবুক|হ্যাক/);
    expect(isBirthDeath(plan.matches[0].provision.id)).toBe(true);
  });

  it('after a cyber turn, Banglish "jonmo nibondhon" is not mixed with the cyber question', async () => {
    const plan = await planRetrieval('jonmo nibondhon korbo kivabe', cyberHistory);
    expect(plan.isFollowUp).toBe(false);
    expect(isBirthDeath(plan.matches[0].provision.id)).toBe(true);
  });
});
