/**
 * Tests the upgraded two-part legal answer contract:
 *  - Block 1 (`understanding`): short at-a-glance plain-language summary telling the citizen BOTH what concrete
 *    legal action they can take right now AND the main grounded outcome/consequence (for criminal offences,
 *    the headline maximum prison term/fine the third-party accused can face; for civil/labour/consumer/family
 *    claims, the headline relief, reward share, or statutory deadline), with NO Act names, NO Act years, and
 *    NO Section/Article numbers.
 *  - Block 2 (`answer` / `meaning`): clear everyday language understandable to both ordinary citizens and
 *    professionals, naming each applicable Act (with year) and specific Section(s), what the rule says,
 *    wrongdoer penalty/liability (never phrased around "you"), and the user's remedy/forum/deadline.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearMetaResponseCache,
  generateMetaVerifiedAnswer,
  resetCircuitBreakers,
  validateGroundedModelAnswer,
} from '@/lib/meta';
import { findMeaningProblems } from '@/lib/meaning';
import { provisionGroundingText } from '@/lib/grounding';
import { createLegalWorkflow } from '@/lib/workflow';
import { provisions } from '@/data/legal';
import type { AnswerRequest } from '@/types/contracts';

const SAVED_ENV = { ...process.env };
const SECTION_OR_YEAR_RE = /(section\s+\d+|article\s+\d+|ধারা\s+[\u09e6-\u09ef\d]+|অনুচ্ছেদ\s+[\u09e6-\u09ef\d]+|\b(18\d\d|19\d\d|20\d\d)\b|[১৮১৯২০][\u09e6-\u09ef]{3})/i;

function makeRequest(originalMessage: string, language: 'en' | 'bn'): AnswerRequest {
  return {
    requestId: `test-aq-${Math.random().toString(36).slice(2, 8)}`,
    originalMessage,
    language,
    facts: [],
    conversationHistory: [],
    requestedMode: 'online',
  } as unknown as AnswerRequest;
}

describe('two-part answer quality contract: prompt & validation', () => {
  const landSources = provisions.filter((p) => ['land-crime-7', 'land-crime-8'].includes(p.id));
  const blackmailSources = provisions.filter((p) =>
    ['cyber-prot-25', 'pornography-8-2', 'penal-503', 'penal-506'].includes(p.id)
  );

  beforeEach(() => {
    resetCircuitBreakers();
    clearMetaResponseCache();
    delete process.env.MODEL_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    process.env.GEMINI_MODEL = 'gemini-2.5-flash';
    process.env.LLM_PROVIDER_ORDER = 'gemini';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    resetCircuitBreakers();
    process.env = { ...SAVED_ENV };
  });

  it('sends the at-a-glance two-part structure instructions and returns both blocks cleanly', async () => {
    const understanding =
      'আপনার প্রাক্তন ব্যক্তিগত ছবি ছড়িয়ে দেওয়ার ভয় দেখিয়ে টাকা চাইছেন; ভয়ে কোনো টাকা দেবেন না। আপনি স্ক্রিনশট ও লিংক রেখে থানায় বা সাইবার ট্রাইব্যুনালে মামলা করতে পারবেন, আর আইনি পদক্ষেপ নিলে এই অপরাধে আসামির সর্বোচ্চ 5 বছর সশ্রম কারাদণ্ড এবং 2 লাখ টাকা পর্যন্ত জরিমানা হতে পারে।';
    const answer =
      'সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা 25 অনুযায়ী ডিজিটাল মাধ্যমে অন্তরঙ্গ ছবি বা ভিডিও প্রকাশের হুমকি দিয়ে ব্ল্যাকমেইল ও হয়রানি করা অপরাধ। পর্নোগ্রাফি নিয়ন্ত্রণ আইন, ২০১২-এর ধারা 8(2) অনুযায়ী এমন ছবি দিয়ে ভয় দেখিয়ে টাকা বা সুবিধা আদায় করলে আসামির সর্বোচ্চ 5 বছর সশ্রম কারাদণ্ড এবং 2 লাখ টাকা পর্যন্ত জরিমানা হতে পারে। পাশাপাশি দণ্ডবিধি, ১৮৬০-এর ধারা 503 ও 506 অনুযায়ী সুনাম বা ক্ষতির হুমকিও দণ্ডনীয় অপরাধ। আপনি প্রমাণ নিয়ে থানা বা সাইবার ট্রাইব্যুনালে অভিযোগ করতে পারেন, আর আইনজীবীর খরচ নিয়ে চিন্তা থাকলে 16699 নম্বরে ফোন করতে পারেন।';

    let capturedBody = '';
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        capturedBody = String(init.body);
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    issueTitle: 'ছবি ছড়ানোর হুমকি ও টাকা দাবি',
                    understanding,
                    answer,
                    whatToDoNext: '',
                    checklist: [
                      { text: 'হুমকিদাতার প্রোফাইল লিংক, মেসেজ ও স্ক্রিনশট নিরাপদে রাখুন।', condition: 'প্রমাণ সংরক্ষণ' },
                      { text: 'কোনো টাকা না দিয়ে থানায় লিখিত অভিযোগ বা জিডি করুন।', condition: 'আইনি পদক্ষেপ' },
                      { text: 'আইনি সহায়তার জন্য 16699 নম্বরে ফোন করুন।', condition: 'লিগ্যাল এইড' },
                    ],
                    sourceIds: ['cyber-prot-25', 'pornography-8-2', 'penal-503', 'penal-506'],
                    extractedFacts: [],
                  }),
                },
              },
            ],
          }),
          { status: 200 }
        );
      })
    );

    const question = 'আমার প্রাক্তন আমার ব্যক্তিগত ছবি ফেসবুকে ছড়িয়ে দেওয়ার হুমকি দিয়ে টাকা চাইছে। আমি কী করব?';
    const res = await generateMetaVerifiedAnswer(question, blackmailSources, 'bn', undefined, { useCache: false });

    expect(capturedBody).toContain('AT A GLANCE');
    expect(capturedBody).toContain('NO Act names, NO Act years, NO section/article numbers');
    expect(capturedBody).toContain('headline maximum prison term');
    expect(res.understanding).toBe(understanding);
    expect(res.answer).toContain('সাইবার সুরক্ষা আইন, 2026-এর ধারা 25');
    expect(res.answer).toContain('পর্নোগ্রাফি নিয়ন্ত্রণ আইন, 2012-এর ধারা 8(2)');
    expect(res.understanding).not.toMatch(SECTION_OR_YEAR_RE);
    expect(res.understanding).toMatch(/5\s*বছর/);
    expect(res.understanding).toMatch(/2\s*লাখ/);
    expect(res.answer).toMatch(/সাইবার সুরক্ষা আইন.*ধারা\s*25/);
    expect(res.answer).toMatch(/পর্নোগ্রাফি নিয়ন্ত্রণ আইন.*ধারা\s*8\(2\)/);
  });

  it('passes grounding and meaning checks for Bangla cyber blackmail (with আসামির and হুমকিদাতার) and land-grab answers', () => {
    const bmQuestion = 'আমার প্রাক্তন আমার ব্যক্তিগত ছবি ফেসবুকে ছড়িয়ে দেওয়ার হুমকি দিয়ে টাকা চাইছে। আমি কী করব?';
    for (const actor of ['আসামির', 'হুমকিদাতার', 'ব্ল্যাকমেইলকারীর']) {
      const bmUnderstanding = `ভয়ে কোনো টাকা দেবেন না; আপনি সব স্ক্রিনশট রেখে থানায় বা সাইবার ট্রাইব্যুনালে অভিযোগ করলে ${actor} সর্বোচ্চ 5 বছর সশ্রম কারাদণ্ড এবং 2 লাখ টাকা পর্যন্ত জরিমানা হতে পারে।`;
      const bmAnswer =
        'পর্নোগ্রাফি নিয়ন্ত্রণ আইন, ২০১২-এর ধারা 8(2) অনুযায়ী ব্যক্তিগত ছবি দিয়ে ভয় দেখিয়ে টাকা দাবি করলে অভিযুক্ত ব্যক্তির সর্বোচ্চ 5 বছর সশ্রম কারাদণ্ড এবং 2 লাখ টাকা পর্যন্ত জরিমানা হতে পারে। সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা 25 অনুযায়ী ডিজিটাল মাধ্যমে এমন হুমকিও অপরাধ।';
      const combined = `${bmUnderstanding}\n${bmAnswer}`;
      expect(bmUnderstanding).not.toMatch(SECTION_OR_YEAR_RE);
      expect(validateGroundedModelAnswer(combined, blackmailSources.map((s) => s.id), blackmailSources)).toEqual({
        isValid: true,
      });
      expect(
        findMeaningProblems({
          answer: combined,
          repetitionText: bmAnswer,
          question: bmQuestion,
          language: 'bn',
          history: [],
          sources: blackmailSources.map((p) => ({ id: p.id, text: provisionGroundingText(p) })),
        }),
        `actor=${actor}`
      ).toEqual([]);
    }

    const enUnderstanding =
      'Your uncles are refusing to leave land your late father left your family, which is unlawful. If you take legal action, the unlawful occupiers face up to 2 years in prison and a fine, and you can apply to the Executive Magistrate to restore possession within 3 months.';
    const enAnswer =
      'Under Section 7 of the Land Crime Prevention and Redress Act 2023, anyone who unlawfully keeps or occupies another person’s land without a right from the khatian, inheritance, lawful deed, or court order faces up to 2 years in jail and a fine. Under Section 8 of the same Act, a person put out without a court order can apply to the Executive Magistrate to restore possession, to be decided within 3 months after hearing both sides.';

    const enCombined = `${enUnderstanding}\n${enAnswer}`;
    expect(enUnderstanding).not.toMatch(SECTION_OR_YEAR_RE);
    expect(enUnderstanding).toMatch(/2\s*years/);
    expect(enUnderstanding).toMatch(/3\s*months/);
    expect(validateGroundedModelAnswer(enCombined, ['land-crime-7', 'land-crime-8'], landSources)).toEqual({
      isValid: true,
    });
    expect(
      findMeaningProblems({
        answer: enCombined,
        repetitionText: enAnswer,
        question: 'My uncles have forcibly occupied the land my late father left us and will not leave. How do we get it back?',
        language: 'en',
        history: [],
        sources: landSources.map((p) => ({ id: p.id, text: provisionGroundingText(p) })),
      })
    ).toEqual([]);
  });
});

describe('two-part answer quality contract: deterministic fallbacks', () => {
  const cases: Array<{
    label: string;
    query: string;
    lang: 'en' | 'bn';
    expectInUnderstanding: RegExp;
    expectInMeaning: RegExp;
  }> = [
    {
      label: 'cyber blackmail (bn)',
      query: 'আমার প্রাক্তন আমার ব্যক্তিগত ছবি ফেসবুকে ছড়িয়ে দেওয়ার হুমকি দিয়ে টাকা চাইছে। আমি কী করব?',
      lang: 'bn',
      expectInUnderstanding: /৫\s*বছর.*২\s*লক্ষ/,
      expectInMeaning: /পর্নোগ্রাফি নিয়ন্ত্রণ আইন.*ধারা\s*৮\(২\)/,
    },
    {
      label: 'land grab (en)',
      query: 'My uncles have forcibly occupied the land my late father left us and will not leave. How do we get it back?',
      lang: 'en',
      expectInUnderstanding: /two\s*years/i,
      expectInMeaning: /section\s*7|section\s*8/i,
    },
    {
      label: 'land grab (bn)',
      query: 'আমার বাবার জমি চাচারা জোর করে দখল করে রেখেছেন, কীভাবে ফেরত পাব?',
      lang: 'bn',
      expectInUnderstanding: /২\s*বছর|দুই\s*বছর/,
      expectInMeaning: /ধারা\s*[৭7]|ধারা\s*[৮8]/,
    },
    {
      label: 'wage arrears (en)',
      query: 'My private company employer has not paid my salary for 3 months',
      lang: 'en',
      expectInUnderstanding: /law answers your question|remedy|7\s*working\s*days/i,
      expectInMeaning: /Section 123.*Labour Act|Labour Act.*Section 123/i,
    },
    {
      label: 'wage arrears (bn)',
      query: 'প্রাইভেট কোম্পানিতে ৩ মাসের বেতন বকেয়া, মালিক দিচ্ছে না',
      lang: 'bn',
      expectInUnderstanding: /প্রতিকার|৭\s*কর্মদিবস/,
      expectInMeaning: /শ্রম আইন.*ধারা\s*১২৩/,
    },
    {
      label: 'termination (en)',
      query: 'My employer fired me suddenly without any notice',
      lang: 'en',
      expectInUnderstanding: /30\s*days/i,
      expectInMeaning: /Section 26.*Labour Act|Labour Act.*Section 26/i,
    },
    {
      label: 'consumer expired medicine (bn)',
      query: 'ফার্মেসি থেকে মেয়াদোত্তীর্ণ ওষুধ বিক্রি করেছে',
      lang: 'bn',
      expectInUnderstanding: /এক\s*বছর.*৫০\s*হাজার.*২৫\s*শতাংশ|১\s*বছর.*৫০,০০০.*২৫%/,
      expectInMeaning: /ভোক্তা অধিকার সংরক্ষণ আইন.*ধারা\s*৫১/,
    },
    {
      label: 'family dower (en)',
      query: 'My husband refuses to pay my dower and maintenance',
      lang: 'en',
      expectInUnderstanding: /Family Court/i,
      expectInMeaning: /Section 5.*Family Courts Act|Family Courts Act.*Section 5/i,
    },
    {
      label: 'rent advance (en)',
      query: 'My landlord is not returning my rent advance after I left the flat',
      lang: 'en',
      expectInUnderstanding: /6\s*months/i,
      expectInMeaning: /Section 10.*Premises Rent Control Act|Premises Rent Control Act.*Section 10/i,
    },
    {
      label: 'no licence traffic fine (en)',
      query: 'Traffic police stopped me for driving without a licence',
      lang: 'en',
      expectInUnderstanding: /25,000.*6\s*months/i,
      expectInMeaning: /Section 66.*Road Transport Act|Road Transport Act.*Section 66/i,
    },
    {
      label: 'arrest without warrant (bn)',
      query: 'পুলিশ পরোয়ানা ছাড়া আমার ভাইকে গ্রেফতার করে থানায় আটকে রেখেছে',
      lang: 'bn',
      expectInUnderstanding: /২৪\s*ঘণ্টা/,
      expectInMeaning: /সংবিধানের.*৩৩.*(ধারা\s*৬১|৬১\s*ধারা)/,
    },
  ];

  it.each(cases)(
    '$label surfaces at-a-glance outcome in Block 1 (no citations) and statutory detail in Block 2',
    ({ query, lang, expectInUnderstanding, expectInMeaning }) => {
      const res = createLegalWorkflow(makeRequest(query, lang));
      const understanding = res.problemSummary?.understanding || '';
      const meaning = res.plainLanguageExplanation?.meaning || '';

      expect(understanding.trim().length).toBeGreaterThan(20);
      expect(understanding, `${query} -> understanding`).not.toMatch(SECTION_OR_YEAR_RE);
      expect(understanding, `${query} -> understanding outcome`).toMatch(expectInUnderstanding);
      expect(meaning, `${query} -> meaning`).toMatch(expectInMeaning);
    }
  );
});
