/**
 * Everyday eval: the problems ordinary people ask about most (harassment, blackmail, online fraud, money gone
 * from bKash/Nagad/a bank, theft, threats, phone abuse, land, dower ...), in Bangla, Banglish and English, through
 * the same path as /api/answer when no AI model answers.
 *
 * A question passes when the law the answer LEADS with (the first explanation) is one of the topic's `expect`
 * ids. That is stricter than "somewhere in the retrieved list": it is what the citizen reads first. A trailing *
 * matches an id prefix. A clarifying question fails (it also keeps the AI model from answering), except for `wages`,
 * where a private, EPZ or government job leads to different laws and the answer has to ask.
 *
 *   questions  used while writing the answers and rules
 *   holdout    looked at while tuning the rules on 2026-12-23: a regression check, no longer unseen
 *   unseen     written by another author, first scored after the work was done (2026-12-23: 58/240 before the
 *              everyday answers, 219/240 after, 230/240 with more training examples). Read this number to judge real quality. Do not write a rule or a
 *              training example from its misses; write new questions instead.
 *   none       questions none of the everyday answers fits: they must not get one
 *
 * None of these may be in scripts/data/everyday_training.json (tested below).
 *
 * Run: npx vitest run tests/eval/everyday_eval.test.ts      EVERYDAY_DUMP=file.json writes every answer.
 */
import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { planRetrieval, requestForPlan, requestForWorkflow } from '../../src/lib/answerRetrieval';
import { createLegalWorkflow } from '../../src/lib/workflow';
import { isCapabilityQuery, isGreetingQuery } from '../../src/lib/followup';
import { detectInputLanguage } from '../../src/lib/text';
import { isSmallTalk, matchEveryday } from '../../src/lib/everydayAnswers';
import { provisions } from '../../src/data/legal';
import type { AnswerRequest } from '../../src/types/contracts';

interface Topic { topic: string; expect: string[]; questions: string[]; holdout: string[]; unseen: string[] }
const SET: { topics: Topic[]; none: string[] } = JSON.parse(fs.readFileSync(path.join(__dirname, 'everyday_questions.json'), 'utf8'));
const TOPICS = SET.topics;
const known = provisions.map((p) => p.id);

/** Fractions of questions whose answer leads with the right law. Only ever raise them. */
const FLOORS = { questions: 0.99, holdout: 0.98, unseen: 0.94 };
/** At most this share of the `none` questions may get an everyday answer. */
const NONE_CEILING = 0.04;

const matches = (e: string, id: string) => (e.endsWith('*') ? id.startsWith(e.slice(0, -1)) : e === id);

async function run(topic: Topic, query: string) {
  const language = detectInputLanguage(query, 'bn');
  if (isGreetingQuery(query) || isCapabilityQuery(query) || isSmallTalk(query)) {
    return { topic: topic.topic, query, ok: false, status: 'gated_out', lead: [] as string[] };
  }
  const plan = await planRetrieval(query, []);
  const request = requestForPlan({
    requestId: 'everyday', originalMessage: query, language, facts: [], conversationHistory: [], requestedMode: 'online',
  } as unknown as AnswerRequest, plan);
  const r = createLegalWorkflow(requestForWorkflow(request, plan), 'online', plan.matches.map((m) => m.provision).slice(0, 3));
  const lead = r.explanation?.[0]?.sourceIds || [];
  const ok = (r.status === 'completed' || (r.status === 'clarifying' && topic.topic === 'wages')) && lead.some((id) => topic.expect.some((e) => matches(e, id)));
  return {
    topic: topic.topic, query, ok, status: r.status, lead,
    issue: r.userFacts.find((f) => f.fieldId === 'issue_type')?.value,
    title: r.problemSummary?.identifiedIssue,
    understanding: r.problemSummary?.understanding,
    meaning: r.plainLanguageExplanation?.meaning,
    steps: r.checklist.map((s) => s.text),
    top: plan.matches.slice(0, 5).map((m) => m.provision.id),
  };
}

describe('Everyday questions', () => {
  it('every expected id exists in the corpus', () => {
    const missing = TOPICS.flatMap((t) => t.expect.filter((e) => !known.some((id) => matches(e, id))).map((e) => `${t.topic}:${e}`));
    expect(missing).toEqual([]);
  });

  it('answers lead with the right law', async () => {
    const rows: Array<Awaited<ReturnType<typeof run>> & { set: 'questions' | 'holdout' | 'unseen' }> = [];
    for (const t of TOPICS) {
      for (const q of t.questions) rows.push({ ...(await run(t, q)), set: 'questions' });
      for (const q of t.holdout) rows.push({ ...(await run(t, q)), set: 'holdout' });
      for (const q of t.unseen) rows.push({ ...(await run(t, q)), set: 'unseen' });
    }
    if (process.env.EVERYDAY_DUMP) fs.writeFileSync(process.env.EVERYDAY_DUMP, JSON.stringify(rows, null, 1));
    const rate = (set: string) => {
      const xs = rows.filter((r) => r.set === set);
      return { n: xs.length, hit: xs.filter((r) => r.ok).length, rate: xs.filter((r) => r.ok).length / xs.length };
    };
    const a = rate('questions');
    const h = rate('holdout');
    const u = rate('unseen');
    console.log(`everyday: questions ${a.hit}/${a.n}, holdout ${h.hit}/${h.n}, unseen ${u.hit}/${u.n}`);
    for (const r of rows.filter((x) => !x.ok && (x.set !== 'unseen' || process.env.EVERYDAY_SHOW_UNSEEN))) console.log(`MISS [${r.set}] ${r.topic} | ${r.query} -> ${r.status} ${r.lead.join(',')}`);
    expect(a.rate).toBeGreaterThanOrEqual(FLOORS.questions);
    expect(h.rate).toBeGreaterThanOrEqual(FLOORS.holdout);
    expect(u.rate).toBeGreaterThanOrEqual(FLOORS.unseen);
  }, 180000);

  it('leaves other questions alone', () => {
    const taken = SET.none.filter((q) => matchEveryday(q));
    expect(taken.length / SET.none.length, taken.join(' | ')).toBeLessThanOrEqual(NONE_CEILING);
  });

  it('the classifier was not trained on any of these questions', () => {
    const examples = JSON.parse(fs.readFileSync(path.join(__dirname, '../../scripts/data/everyday_training.json'), 'utf8')).examples;
    const trained = new Set(Object.values(examples as Record<string, string[]>).flat());
    const all = [...TOPICS.flatMap((t) => [...t.questions, ...t.holdout, ...t.unseen]), ...SET.none];
    expect(all.filter((q) => trained.has(q))).toEqual([]);
  });
});
