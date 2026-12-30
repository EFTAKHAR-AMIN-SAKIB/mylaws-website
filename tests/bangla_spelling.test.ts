/** Bangla as a real phone keyboard wrote it from Latin letters (2026-12-30), and the template for a lent thing. */
import { describe, expect, it } from 'vitest';
import { planRetrieval, requestForWorkflow } from '../src/lib/answerRetrieval';
import { readBanglaSpelling } from '../src/lib/banglaSpelling';
import { createLegalWorkflow } from '../src/lib/workflow';
import type { AnswerRequest } from '../src/types/contracts';

const answer = async (q: string) => {
  const request = { requestId: 'q', originalMessage: q, language: 'bn', facts: [], conversationHistory: [], requestedMode: 'online' } as unknown as AnswerRequest;
  const plan = await planRetrieval(q, []);
  return { ids: plan.matches.map((m) => m.provision.id), result: createLegalWorkflow(requestForWorkflow(request, plan), 'online', plan.matches.slice(0, 3).map((m) => m.provision)) };
};

describe('keyboard spellings', () => {
  for (const [typed, right] of [
    ['বারিওয়ালা বাসা মেরাম্মত করে না পানি পরে', 'বাড়িওয়ালা বাসা মেরামত করে না পানি পরে'],
    ['শশুর বারি জউতুক ছায়', 'শ্বশুর বাড়ি যৌতুক চায়'],
    ['ধার এর তাকা ফেরত দেয় না', 'ধার এর টাকা ফেরত দেয় না'],
    ['স্বামি আমাকে মারে', 'স্বামী আমাকে মারে'],
    ['জন্ম নিবন্ধন এ নাম ভুল', 'জন্ম নিবন্ধন এ নাম ভুল'],
  ]) {
    it(`finds the same law as the right spelling: ${typed}`, async () => {
      const [a, b] = await Promise.all([answer(typed), answer(right)]);
      expect(a.ids).toEqual(b.ids);
      expect(a.result.checklist).toEqual(b.result.checklist);
      expect(a.ids.length).toBeGreaterThan(0);
    }, 20000);
  }

  it('leads with the law on the matter', async () => {
    expect((await answer('বারিওয়ালা বাসা মেরাম্মত করে না পানি পরে')).ids[0]).toBe('premises-rent-21');
    expect((await answer('শশুর বারি জউতুক ছায়')).ids.some((id) => id.startsWith('dowry-'))).toBe(true);
  }, 20000);

  it('leaves correct Bangla and other languages alone', () => {
    for (const s of ['চোর ধরা পড়েছে', 'সব জেনে সই করেছি', 'ক্ষতিপূরণ পেতে কী লাগবে', 'ছুরি দেখিয়ে টাকা নিয়েছে', 'কাঁচের জিনিস ভেঙেছে', 'ঢাকা', 'my landlord wants me out', 'bariwala basa charte bolche', '']) {
      expect(readBanglaSpelling(s)).toBe(s);
    }
  });
});

describe('a lent thing that is kept', () => {
  for (const q of ['আমার বন্ধু আমার ল্যাপটপ নিয়ে ফেরত দেয় না', 'amar bondhu amar laptop niye ferot dey na', 'my friend borrowed my bike and will not return it']) {
    it(`gets its own steps and draft, not a burglary's: ${q}`, async () => {
      const { result } = await answer(q);
      expect(result.explanation[0].sourceIds).toEqual(['penal-405', 'penal-406']);
      expect(result.draftOffer?.documentTitle).toContain('ব্যবহার করতে দেওয়া জিনিস ফেরত না দেওয়া');
      expect(JSON.stringify(result)).not.toMatch(/ভাঙা তালা|দোকানে চুরি/);
    }, 20000);
  }

  it('a stolen laptop is still theft', async () => {
    expect(JSON.stringify((await answer('বাসা থেকে আমার ল্যাপটপ চুরি হয়েছে')).result)).toContain('penal-380');
  }, 20000);
});
