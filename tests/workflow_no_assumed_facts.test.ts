/**
 * The deterministic workflow must not tell citizens things about their own situation that they
 * never said ("your brother", "48 hours", "3 months", "your family was forcibly evicted", "the
 * husband refused dower", "attacked with a knife on the street"...), and every legal number it
 * states must be traceable to a provision it cites. Queries are phrased the way people write,
 * not the way the templates were written, and run through the same retrieval as /api/answer.
 */
import { describe, expect, it } from 'vitest';
import { retrieveHybrid } from '../src/lib/hybridRetrieval';
import { createLegalWorkflow } from '../src/lib/workflow';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';
import { provisions } from '../src/data/legal';

type Lang = 'bn' | 'en';
interface Case {
  q: string;
  lang: Lang;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  /** issue_type values this query must NOT be routed to */
  notIssueTypes?: string[];
}

const CASES: Case[] = [
  { q: 'আমার মালিক বেতন দিচ্ছে না', lang: 'bn' },
  { q: 'My employer has not paid my salary', lang: 'en' },
  { q: 'ফার্মেসি থেকে ওষুধ কিনেছি, বাসায় এসে দেখি মেয়াদ নেই', lang: 'bn' },
  { q: 'The shop sold me medicine that is past its date', lang: 'en' },
  { q: "My husband left and isn't giving money for our child", lang: 'en' },
  { q: 'স্ত্রী দেনমোহর চাইছে, আমি কী করব', lang: 'bn' },
  { q: 'someone is threatening to post my photos online', lang: 'en' },
  { q: 'একজন আমার ছবি ছড়িয়ে দেওয়ার হুমকি দিচ্ছে', lang: 'bn' },
  { q: 'Police took my son yesterday without any warrant', lang: 'en' },
  { q: 'My uncle is trying to take our land', lang: 'en' },
  { q: 'চাচা আমাদের জমি দখল করতে চাইছে', lang: 'bn' },
  { q: 'My landlord is asking me to leave the flat', lang: 'en', notIssueTypes: ['land_dispossession_recovery'] },
  { q: 'Shopkeeper gave less rice than I paid for', lang: 'en' },
  { q: 'how do I get my father’s land in my name', lang: 'en' },
  { q: 'I cannot afford a lawyer', lang: 'en' },
  { q: 'bus e amar phone churi hoye geche', lang: 'bn' },
  { q: 'My neighbour hit me', lang: 'en', notIssueTypes: ['land_dispossession_recovery'] },
  { q: 'online order er taka diyechi kintu product pai nai', lang: 'bn' },
  { q: 'Someone is cutting soil from the field next to our house', lang: 'en' },
  { q: 'my motorcycle was stolen from outside the market', lang: 'en' },
  { q: 'my car was stolen last night', lang: 'en' },
  {
    q: 'he also works there, they did not pay him either',
    lang: 'en',
    history: [
      { role: 'user', content: 'My employer has not paid my salary' },
      { role: 'assistant', content: 'Which district is the workplace in?' },
    ],
  },
];

/**
 * [phrase, words the citizen would have to have used for it to be fine, where to look].
 * "all": anywhere in the answer. "summary": only where the answer narrates the citizen's situation
 * (topic words such as hacking or Facebook are fine in general legal text or evidence examples).
 */
const ASSUMED_FACTS: Array<[RegExp, RegExp, ('all' | 'summary')?]> = [
  [/\b(?:your|my)\s+brother\b|আপনার\s+ভাই(?!রাল)/i, /brother|ভাই(?!রাল)|bhai/i],
  [/\b48\s*hours\b|৪৮\s*ঘণ্টা/i, /48|৪৮/],
  [/\b(?:3|three)\s*months?\b|৩\s*মাস/i, /\b3\b|three|৩/i],
  [/husband\s+(?:has\s+)?refused|স্বামী\s+ভরণপোষণ\s+দিচ্ছে\s+না/i, /husband|স্বামী/i],
  [/forcibly\s+evicted|ancestral\s+house|পৈতৃক\s+বাড়ি/i, /evict|ancestral|পৈতৃক|উচ্ছেদ/i],
  [/\bknife\b|ছুরি/i, /knife|ছুরি|churi\s+diye|chaku|চাকু/i],
  [/\bon\s+the\s+street\b|রাস্তা/i, /street|road|রাস্তা/i],
  [/\b(?:motor)?bike\b|বাইক/i, /bike|motorcycle|বাইক|মোটর/i],
  [/demise\s+of\s+your\s+father|father\s+(?:has\s+)?(?:died|passed)|বাবার\s+মৃত্যু/i, /died|passed|death|deceased|মারা|মৃত্যু/i],
  [/\bhack(?:ed|ing)?\b|হ্যাক/i, /hack|হ্যাক/i, 'summary'],
  [/\bfacebook\b|ফেসবুক/i, /facebook|\bfb\b|ফেসবুক/i, 'summary'],
  [/dredger|ড্রেজার/i, /dredg|ড্রেজার/i, 'summary'],
  [/\bextortion\b|টাকা\s*দাবি/i, /money|taka|টাকা|extort|blackmail|ব্ল্যাকমেইল/i, 'summary'],
];

/** Summary forms that announce a review and then state the citizen's facts after a colon. */
const FACT_ASSERTING_SUMMARY = /We have (?:carefully )?(?:reviewed|analy[sz]ed) your (?:situation|inquiry):|পর্যালোচনা করেছি:|বিশ্লেষণ করেছি:/;

const byId = new Map(provisions.map((p) => [p.id, p]));

async function run(c: Case) {
  const query = [c.q, ...(c.history || []).filter((m) => m.role === 'user').map((m) => m.content)].join(' ');
  const matches = await retrieveHybrid(query, 5);
  const result = createLegalWorkflow(
    { requestId: 't', originalMessage: c.q, language: c.lang, facts: [], conversationHistory: c.history || [] } as any,
    'online',
    matches.map((m) => m.provision).slice(0, 3)
  );
  const cited = new Set<string>();
  for (const cl of result.explanation || []) for (const id of cl.sourceIds || []) cited.add(id);
  for (const st of result.checklist || []) for (const id of st.sourceIds || []) cited.add(id);
  const grounding = [
    c.q,
    ...(c.history || []).map((m) => m.content),
    ...[...cited].map((id) => byId.get(id)).filter(Boolean).map((p) => provisionGroundingText(p as any)),
  ];
  const summary = [result.problemSummary?.understanding, result.plainLanguageExplanation?.meaning].filter(Boolean).join('\n');
  const all = [
    summary,
    ...(result.explanation || []).map((cl) => cl.text),
    ...(result.checklist || []).map((st) => st.text),
  ].join('\n');
  const issueType = (result.userFacts || []).find((f) => f.fieldId === 'issue_type')?.value;
  return { result, grounding, summary, all, issueType, said: query, cited };
}

describe('workflow: no assumed facts, no unsourced numbers', () => {
  for (const c of CASES) {
    it(c.q, async () => {
      const { grounding, summary, all, issueType, said, cited } = await run(c);

      for (const id of cited) expect(byId.has(id), `cited ${id} must exist in the corpus`).toBe(true);

      // 16122 is the land service hotline: in no section, confirmed separately (see everyday_answers.test.ts).
      const unsupported = findUngroundedClaims(all, grounding).filter((c) => c.value !== '16122');
      expect(unsupported, 'every legal number must come from a cited provision').toEqual([]);

      expect(summary).not.toMatch(FACT_ASSERTING_SUMMARY);

      for (const [phrase, trigger, scope = 'all'] of ASSUMED_FACTS) {
        if (trigger.test(said)) continue;
        const hit = (scope === 'summary' ? summary : all).match(phrase);
        expect(hit?.[0], `answer assumes a fact the citizen did not state (${phrase})`).toBeUndefined();
      }

      for (const t of c.notIssueTypes || []) expect(issueType).not.toBe(t);
    });
  }
});
