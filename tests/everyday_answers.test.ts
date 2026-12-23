/**
 * The everyday answers (src/lib/everydayContent.ts) are what a citizen reads when no AI model answers, so they are
 * checked like the corpus: every cited section exists and is in force, every number in the text is in a cited
 * section, both languages are complete, and near-miss questions do not get someone else's answer.
 */
import { describe, expect, it } from 'vitest';
import { provisions } from '@/data/legal';
import { EVERYDAY } from '@/lib/everydayContent';
import { everydaySources, everydayWorkflow, matchEveryday } from '@/lib/everydayAnswers';
import { findUngroundedClaims, provisionGroundingText } from '@/lib/grounding';
import type { AnswerRequest } from '@/types/contracts';

const byId = new Map(provisions.map((p) => [p.id, p]));
const entries = Object.entries(EVERYDAY);
const request = { requestId: 't', originalMessage: 'x', language: 'bn', facts: [] } as unknown as AnswerRequest;

/** Not in any section: hotlines confirmed on 2026-12-23 (bb.org.bd contact page; national press for the other two), and the myth of a 24-hour wait. */
const CONFIRMED_ELSEWHERE = /^(16236|16122|16155|24 ঘণ্টা|24 hours?)$/;

describe('everyday answers: content', () => {
  it.each(entries)('%s cites sections that exist and are in force', (_, e) => {
    const ids = [...e.lead, ...e.steps.flatMap((s) => s[2])];
    expect(e.lead.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(byId.has(id), id).toBe(true);
      expect(byId.get(id)!.legalStatus, id).not.toBe('repealed');
    }
  });

  it.each(entries)('%s is complete and natural in both languages', (_, e) => {
    for (const part of [e.bn, e.en]) for (const v of [part.title, part.understanding, part.meaning]) expect(v.trim().length).toBeGreaterThan(5);
    expect(e.steps.length).toBeGreaterThanOrEqual(3);
    const bn = [e.bn.title, e.bn.understanding, e.bn.meaning, ...e.steps.map((s) => s[0])].join(' ');
    const en = [e.en.title, e.en.understanding, e.en.meaning, ...e.steps.map((s) => s[1])].join(' ');
    expect(en).not.toMatch(/[\u0980-\u09FF]/);
    expect(bn).not.toMatch(/প্রযোজ্য কর্তৃপক্ষ|সংরক্ষণপূর্বক|বিধান সমূহ/);
    expect(bn + en).not.toMatch(/[—–]/);
  });

  // findUngroundedClaims is the check the AI model's own answers must pass.
  it.each(entries)('%s states no section or figure its cited sections do not contain', (id, e) => {
    for (const bn of [true, false]) {
      const r = everydayWorkflow(id, request, 'online', bn, [], 'v');
      const cited = [...new Set([...e.lead, ...e.steps.flatMap((s) => s[2])])].map((x) => provisionGroundingText(byId.get(x)!));
      const claims = [r.plainLanguageExplanation!.meaning, r.problemSummary!.understanding, ...r.checklist.map((s) => s.text)];
      const unsupported = findUngroundedClaims(claims.join('\n'), cited).filter((c) => !CONFIRMED_ELSEWHERE.test(c.value));
      expect(unsupported, `${id} ${bn ? 'bn' : 'en'}`).toEqual([]);
    }
  });
});

describe('everyday answers: who gets which', () => {
  it.each([
    ['আমার ভাইয়েরা আমাকে বাবার জমির ভাগ দিচ্ছে না', 'sister_share'],
    ['shami denmohor dey na', 'dower'],
    ['nogod e bhul number e taka pathaisi', 'wrong_number'],
    ['Someone keeps calling me again and again from different numbers', 'phone_abuse'],
    ['amake keu phone e mere felar humki dicche', 'phone_threat'],
    ['স্বামী ৪ বছর ধরে নিখোঁজ, আমি কি আবার বিয়ে করতে পারব?', 'husband_absent'],
  ])('%s', (q, id) => expect(matchEveryday(q)).toEqual({ id }));

  it.each([
    // Named procedures and other fields of law need the section itself, not an everyday answer.
    'তামাদির মেয়াদ শেষ হওয়ার পর আপিল দায়ের করতে দেরি হলে বিলম্ব মওকুফ পাওয়া যায় কি?',
    'আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, কীভাবে সংশোধন করব?',
    'বীমা কোম্পানি ৯০ দিনের মধ্যে বীমা দাবির টাকা দিচ্ছে না, আইনে কী সুদ পাব?',
    'What legal safeguards protect patients against abuse under the Mental Health Act 2018?',
    // "নকল" does not contain "কল", "দিবস" does not contain "বস".
    'নকল সনদ কীভাবে চেনা যায়?',
    'বিজয় দিবসের ছুটি কি বাধ্যতামূলক?',
    'আজকের আবহাওয়া কেমন?',
  ])('no everyday answer for: %s', (q) => expect(matchEveryday(q)).toBeNull());

  it('"beton" (wages) is not a bet', () => expect(matchEveryday('malik beton dey na 2 mash')).toEqual({ hint: 'wages' }));

  it.each([
    // Said without the usual words: the classifier's part.
    ['জানালার গ্রিল কেটে ঘরের সব গয়না নিয়ে গেছে', { id: 'home_theft' }],
    ['jamai pray raitei mod khaiya aisha maiya re pitay', { hint: 'family_violence' }],
    ['The man who sold us the plot still farms it and will not leave', { id: 'seller_possession' }],
  ])('understands: %s', (q, want) => expect(matchEveryday(q)).toEqual(want));

  it('a short follow-up never starts a new subject mid-conversation', () => {
    for (const q of ['এরপর কী করব?', 'what if they refuse?', 'koto din lagbe?', 'হ্যাঁ', 'ঢাকা', 'proman na thakle?']) expect(matchEveryday(q, true), q).toBeNull();
  });

  it('the AI model reads the same sections the rule-based answer leads with', () => {
    expect(everydaySources('shami denmohor dey na')!.map((p) => p.id)).toEqual(EVERYDAY.dower.lead);
    expect(everydaySources('আজকের আবহাওয়া কেমন?')).toBeNull();
  });
});
