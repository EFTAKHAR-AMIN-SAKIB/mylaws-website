/**
 * Violence or a dowry demand in the family must get a protection answer (999 when in danger, a
 * protection order under the Domestic Violence Act 2010), never the dower/maintenance template.
 * Before this fix "আমার স্বামী আমাকে মারধর করে" was answered with dower and Family Court jurisdiction,
 * and "I want to file a complaint" got the dower template through a retrieved family provision.
 */
import { describe, it, expect } from 'vitest';
import { planRetrieval } from '@/lib/answerRetrieval';
import { createLegalWorkflow, isDomesticViolenceText } from '@/lib/workflow';
import { findUngroundedClaims, provisionGroundingText } from '@/lib/grounding';
import { provisions } from '@/data/legal';

const byId = new Map(provisions.map((p) => [p.id, p]));

async function run(q: string, language: 'bn' | 'en') {
  const plan = await planRetrieval(q, []);
  const result = createLegalWorkflow(
    { requestId: 't', originalMessage: q, language, facts: [], conversationHistory: [], requestedMode: 'online' } as any,
    'online',
    plan.matches.map((m) => m.provision).slice(0, 3)
  );
  const issue = (result.userFacts || []).find((f) => f.fieldId === 'issue_type')?.value;
  const cited = new Set<string>();
  for (const c of result.explanation || []) for (const id of c.sourceIds || []) cited.add(id);
  for (const s of result.checklist || []) for (const id of s.sourceIds || []) cited.add(id);
  const text = [
    result.problemSummary?.understanding,
    result.plainLanguageExplanation?.meaning,
    ...(result.checklist || []).map((s) => s.text),
  ].join('\n');
  return { result, issue, cited, text };
}

// শাশুড়ি with ড় written as ড + nukta (as some keyboards type it)
const DECOMPOSED_MIL = 'শাশুড়ি';

describe('family violence routing', () => {
  const violence: Array<[string, 'bn' | 'en']> = [
    ['আমার স্বামী আমাকে মারধর করে', 'bn'],
    ['My husband beats me at home, what protection can I get?', 'en'],
    ['পারিবারিক নির্যাতনের শিকার, সুরক্ষা আদেশ চাই', 'bn'],
    [`আমার ${DECOMPOSED_MIL} আমাকে প্রতিদিন মারে`, 'bn'],
    ['amar shami amake mare', 'bn'],
  ];
  for (const [q, lang] of violence) {
    it(`protection answer, not dower: ${q}`, async () => {
      const { result, issue, cited, text } = await run(q, lang);
      expect(issue).toBe('domestic_violence');
      expect(cited.has('domestic-11')).toBe(true);
      expect(text).toMatch(/999|৯৯৯/);
      expect(text).not.toMatch(/দেনমোহর|dower/i);
      expect(result.status).toBe('completed');
      for (const id of cited) expect(byId.has(id), id).toBe(true);
      const grounding = [q, ...[...cited].map((id) => provisionGroundingText(byId.get(id) as any))];
      expect(findUngroundedClaims(text, grounding)).toEqual([]);
    });
  }

  it('dowry with violence cites the Dowry Act and the 2000 Act s.11', async () => {
    const { issue, cited } = await run('My in-laws are demanding dowry and beating me', 'en');
    expect(issue).toBe('domestic_violence');
    expect(cited.has('dowry-2018-3')).toBe(true);
    expect(cited.has('nari-shishu-11')).toBe(true);
  });

  it('a dowry demand alone is a dowry answer', async () => {
    const { issue, cited, text } = await run('শ্বশুরবাড়ি থেকে যৌতুক চাইছে', 'bn');
    expect(issue).toBe('dowry_demand');
    expect(cited.has('dowry-2018-3')).toBe(true);
    expect(text).not.toMatch(/দেনমোহর/);
  });

  it('dower and maintenance still get the dower answer', async () => {
    const { issue } = await run('স্বামী দেনমোহর ও ভরণপোষণ দিচ্ছে না', 'bn');
    expect(issue).toBe('family_dower_maintenance');
  });

  it('land words are not family words (জা inside জমি)', async () => {
    const { issue } = await run('আমাদের আবাদি জমির উপরিভাগের মাটি জোর করে কেটে নিয়ে যাচ্ছে', 'bn');
    expect(issue).not.toBe('family_dower_maintenance');
    expect(issue).not.toBe('domestic_violence');
  });

  it('"I want to file a complaint" asks what happened instead of guessing a template', async () => {
    const { result } = await run('I want to file a complaint', 'en');
    expect(result.status).toBe('clarifying');
  });

  const harassment: Array<[string, 'bn' | 'en', string, string]> = [
    ['Someone has kidnapped my child', 'en', 'abduction', 'nari-shishu-7'],
    ['আমার বোনকে অপহরণ করে নিয়ে গেছে', 'bn', 'abduction', 'penal-363'],
    ['amar supervisor office e amake jouno hoyrani kore', 'bn', 'workplace_sexual_harassment', 'hc-harass-workplace-2009'],
    ['My manager keeps touching me and sending sexual messages at work', 'en', 'workplace_sexual_harassment', 'nari-shishu-10'],
    ['Boys keep harassing my sister on her way to school', 'en', 'street_harassment', 'penal-509'],
    ['রাস্তায় কিছু ছেলে মেয়েদের উত্যক্ত করে', 'bn', 'street_harassment', 'penal-509'],
  ];
  for (const [q, lang, kind, mustCite] of harassment) {
    it(`${kind}: ${q}`, async () => {
      const { issue, cited, text } = await run(q, lang);
      expect(issue).toBe(kind);
      expect(cited.has(mustCite)).toBe(true);
      expect(text).not.toMatch(/দেনমোহর|dower/i);
      // victim neutral: never "your sister/child" unless said, and no unsourced number
      if (!/sister|বোন/i.test(q)) expect(text).not.toMatch(/your sister|আপনার বোন/i);
      if (kind === 'abduction') expect(text).toMatch(/999|৯৯৯/);
      const grounding = [q, ...[...cited].map((id) => provisionGroundingText(byId.get(id) as any))];
      expect(findUngroundedClaims(text, grounding)).toEqual([]);
    });
  }

  it('English words need word boundaries ("about" is not "bou")', () => {
    expect(isDomesticViolenceText('I read about a beating in the news')).toBe(false);
    expect(isDomesticViolenceText('My wife hits me')).toBe(true);
  });
});
