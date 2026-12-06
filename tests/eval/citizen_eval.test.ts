/**
 * Citizen eval: runs tests/eval/citizen_questions.json through the same deterministic pipeline as
 * /api/answer (intent gates -> planRetrieval -> createLegalWorkflow) and reports:
 *   - retrieval top-3 / top-5 hit rate (overall, per category, per language)
 *   - cited hit rate (an expected provision is cited in the explanation or checklist)
 *   - generic-fallback rate ("closest verified provision" template)
 *   - out-of-scope, clarifying and emergency (999) correctness, false out-of-scope rate
 *   - follow-up detection and topic-change handling
 *   - answer-language correctness (Bangla for bn/Banglish input, English for English input)
 *   - with EVAL_LIVE=true and RUN_LIVE_LLM_TESTS=true: validator rejection rate per reason for the
 *     model answer (no user text is logged, only case ids and reason categories)
 *
 * Run:  npm run eval            (writes tests/eval/reports/latest.json)
 *       EVAL_LABEL=before npm run eval
 *
 * The floors below only stop regressions: raise them when a change improves the numbers.
 */
import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { planRetrieval, type ChatTurn } from '../../src/lib/answerRetrieval';
import { getDenseStats } from '../../src/lib/hybridRetrieval';
import { createLegalWorkflow } from '../../src/lib/workflow';
import { isCapabilityQuery, isGeneralOrIrrelevantQuery, isGreetingQuery } from '../../src/lib/followup';
import { detectInputLanguage } from '../../src/lib/text';
import { provisions, type Provision } from '../../src/data/legal';
import type { AnswerRequest, AnswerResult } from '../../src/types/contracts';

type CaseType = 'legal' | 'followup' | 'topic_change' | 'out_of_scope' | 'emergency' | 'vague';
interface EvalCase {
  id: string;
  type: CaseType;
  category: string;
  lang: 'bn' | 'en' | 'banglish';
  query: string;
  history?: ChatTurn[];
  expectedIds: string[];
  expectStatus?: 'completed' | 'clarifying' | 'out_of_scope';
  mustMention?: string[];
  mustAsk?: string[];
  knownGap?: string;
}

const FILE = path.join(__dirname, 'citizen_questions.json');
const CASES: EvalCase[] = JSON.parse(fs.readFileSync(FILE, 'utf8')).cases;
/** Written after the lexicon and never used to tune it: shows whether gains generalise. */
const HOLDOUT: EvalCase[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'citizen_questions_holdout.json'), 'utf8')).cases;
const byId = new Map(provisions.map((p) => [p.id, p]));

/** Regression floors (fractions). Set from the measured baseline; only ever raise them. */
const FLOORS = {
  top3: 0.88,
  top5: 0.92,
  outOfScope: 0.87,
  clarifying: 0.83,
  language: 0.99,
  emergency999: 1,
};

// The closest-provision fallback, old and new wording (both NFC forms of the Bangla).
const GENERIC_MARKER = new RegExp(
  ["The closest verified provision we found is", "সবচেয়ে কাছাকাছি যাচাইকৃত বিধান", "Here is the law closest to your question", "আপনার প্রশ্নের সবচেয়ে কাছের আইনটি"]
    .map((s) => s.normalize("NFC"))
    .join("|")
);

function idMatches(expected: string, actual: string): boolean {
  return expected.endsWith('*') ? actual.startsWith(expected.slice(0, -1)) : expected === actual;
}
function anyHit(expected: string[], actual: string[]): boolean {
  return expected.some((e) => actual.some((a) => idMatches(e, a)));
}

function collectStrings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) collectStrings(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) collectStrings(x, out);
  return out;
}

/** The text a citizen reads. Ids, act names in source pills and the echoed query are left out. */
function visibleText(r: AnswerResult): string {
  const parts: string[] = [];
  if (r.problemSummary?.understanding) parts.push(r.problemSummary.understanding);
  if (r.plainLanguageExplanation?.meaning) parts.push(r.plainLanguageExplanation.meaning);
  // What /ask and the app show: understanding, meaning, and the next step only when there is no checklist
  // (it repeats the first step otherwise). `explanation` is not shown: it repeats the meaning.
  if (r.plainLanguageExplanation?.whatToDoNext && !(r.checklist && r.checklist.length > 0)) {
    parts.push(r.plainLanguageExplanation.whatToDoNext);
  }
  for (const s of r.checklist || []) parts.push(s.text);
  if (r.followUpResponse) parts.push(...collectStrings(r.followUpResponse.directAnswer), ...collectStrings(r.followUpResponse.keyPoints), ...collectStrings(r.followUpResponse.suggestedNextStep));
  for (const q of r.questions || []) parts.push(...collectStrings((q as any).text ?? (q as any).question ?? q));
  return parts.join('\n');
}

/** The main answer: the understanding sentence and the answer paragraph (or the follow-up reply), no checklist. */
function mainText(r: AnswerResult): string {
  if (r.followUpResponse) return collectStrings(r.followUpResponse.directAnswer).join('\n');
  return [r.problemSummary?.understanding, r.plainLanguageExplanation?.meaning].filter(Boolean).join('\n');
}

function banglaShare(text: string): number {
  const letters = text.match(/[\p{L}]/gu) || [];
  if (letters.length === 0) return 0;
  const bn = letters.filter((ch) => /[ঀ-৿]/.test(ch)).length;
  return bn / letters.length;
}

interface CaseOutcome {
  id: string;
  type: CaseType;
  category: string;
  lang: EvalCase['lang'];
  route: 'greeting' | 'capability' | 'out_of_scope' | 'workflow';
  status?: string;
  retrieved: string[];
  cited: string[];
  top3?: boolean;
  top5?: boolean;
  citedHit?: boolean;
  generic?: boolean;
  isFollowUp?: boolean;
  topicShift?: boolean;
  languageOk: boolean;
  mentionsOk?: boolean;
  statusOk?: boolean;
  knownGap?: string;
  issueType?: string;
  /** words the citizen reads on /ask (understanding, meaning, next step, checklist, follow-up reply, questions) */
  words?: number;
  /** words of the main answer only (no checklist, no next step) */
  mainWords?: number;
  /** live mode only */
  live?: { ok: boolean; reason?: string };
}

async function runCase(c: EvalCase): Promise<{ outcome: CaseOutcome; result?: AnswerResult; candidates: Provision[] }> {
  const history = c.history || [];
  const uiLang: 'bn' | 'en' = c.lang === 'en' ? 'en' : 'bn';
  const effective = detectInputLanguage(c.query.trim(), uiLang);
  const expectedAnswerLang: 'bn' | 'en' = c.lang === 'en' ? 'en' : 'bn';
  const base = { id: c.id, type: c.type, category: c.category, lang: c.lang, knownGap: c.knownGap };

  const gate = isGreetingQuery(c.query)
    ? 'greeting'
    : isCapabilityQuery(c.query)
      ? 'capability'
      : isGeneralOrIrrelevantQuery(c.query)
        ? 'out_of_scope'
        : null;
  if (gate) {
    const outcome: CaseOutcome = {
      ...base,
      route: gate,
      retrieved: [],
      cited: [],
      // The gate answers are fixed texts in the detected language.
      languageOk: effective === expectedAnswerLang,
    };
    return { outcome, candidates: [] };
  }

  const plan = await planRetrieval(c.query, history);
  const candidates = plan.matches.map((m) => m.provision);
  const request: AnswerRequest = {
    requestId: `eval-${c.id}`,
    originalMessage: c.query.trim(),
    language: effective,
    facts: [],
    conversationHistory: history,
    requestedMode: 'online',
  } as AnswerRequest;
  const result = createLegalWorkflow(request, 'online', candidates.slice(0, 3));
  const cited = new Set<string>();
  for (const e of result.explanation || []) for (const id of e.sourceIds || []) cited.add(id);
  for (const s of result.checklist || []) for (const id of s.sourceIds || []) cited.add(id);
  const retrieved = candidates.map((p) => p.id);
  const text = visibleText(result);
  const share = banglaShare(text);
  const outcome: CaseOutcome = {
    ...base,
    route: result.isOutOfScope ? 'out_of_scope' : 'workflow',
    status: result.status,
    retrieved,
    cited: [...cited],
    isFollowUp: plan.isFollowUp,
    topicShift: plan.topicShift,
    generic: GENERIC_MARKER.test((result.problemSummary?.understanding || '').normalize('NFC')),
    languageOk: expectedAnswerLang === 'bn' ? share >= 0.5 : share <= 0.05,
    issueType: (result.userFacts || []).find((f) => f.fieldId === 'issue_type')?.value,
    words: text.split(/\s+/).filter(Boolean).length,
    mainWords: mainText(result).split(/\s+/).filter(Boolean).length,
  };
  if (c.expectedIds.length > 0) {
    outcome.top3 = anyHit(c.expectedIds, retrieved.slice(0, 3));
    outcome.top5 = anyHit(c.expectedIds, retrieved.slice(0, 5));
    outcome.citedHit = anyHit(c.expectedIds, [...cited]);
  }
  if (c.mustMention) outcome.mentionsOk = c.mustMention.every((m) => new RegExp(m).test(text));
  return { outcome, result, candidates };
}

/** Average, median and 90th percentile of word counts. */
function lengthStats(xs: number[]): { n: number; avg: number; median: number; p90: number } {
  const v = [...xs].sort((a, b) => a - b);
  if (!v.length) return { n: 0, avg: 0, median: 0, p90: 0 };
  const at = (q: number) => v[Math.min(v.length - 1, Math.floor(q * v.length))];
  return { n: v.length, avg: Math.round(v.reduce((a, b) => a + b, 0) / v.length), median: at(0.5), p90: at(0.9) };
}

function rate(xs: Array<boolean | undefined>): { n: number; hit: number; rate: number } {
  const v = xs.filter((x): x is boolean => typeof x === 'boolean');
  const hit = v.filter(Boolean).length;
  return { n: v.length, hit, rate: v.length ? Math.round((hit / v.length) * 1000) / 1000 : 0 };
}

function groupRate(outcomes: CaseOutcome[], key: (o: CaseOutcome) => string, pick: (o: CaseOutcome) => boolean | undefined) {
  const groups: Record<string, ReturnType<typeof rate>> = {};
  const keys = [...new Set(outcomes.map(key))].sort();
  for (const k of keys) groups[k] = rate(outcomes.filter((o) => key(o) === k).map(pick));
  return groups;
}

/** Reason category from a validator error, without any model or user text. */
function reasonCategory(message: string): string {
  // Rejections are reported as 'rejected:<category>' (src/lib/meta.ts); the last one is the final outcome.
  const all = [...message.matchAll(/rejected:([a-z_]+)/g)].map((m) => m[1]);
  if (all.length) return all[all.length - 1];
  return /timeout|abort/i.test(message) ? 'provider_timeout' : 'provider_error';
}

const LIVE = process.env.EVAL_LIVE === 'true' && process.env.RUN_LIVE_LLM_TESTS === 'true';

describe('citizen eval', () => {
  it('every expected id exists in the corpus', () => {
    const missing: string[] = [];
    for (const c of [...CASES, ...HOLDOUT])
      for (const id of c.expectedIds) {
        const ok = id.endsWith('*') ? provisions.some((p) => idMatches(id, p.id)) : byId.has(id);
        if (!ok) missing.push(`${c.id}:${id}`);
      }
    expect(missing).toEqual([]);
    expect(CASES.length).toBeGreaterThanOrEqual(150);
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
  });

  it(
    'pipeline metrics stay at or above the floors',
    async () => {
      const outcomes: CaseOutcome[] = [];
      for (const c of CASES) {
        const { outcome, result, candidates } = await runCase(c);
        if (LIVE && result && result.status !== 'clarifying' && outcome.route === 'workflow') {
          const { generateMetaVerifiedAnswer } = await import('../../src/lib/meta');
          const cited = outcome.cited.map((id) => byId.get(id)).filter((p): p is Provision => Boolean(p));
          const context = [...new Map([...candidates.slice(0, 4), ...cited.slice(0, 3), ...candidates.slice(4)].map((p) => [p.id, p])).values()].slice(0, 7);
          try {
            await generateMetaVerifiedAnswer(c.query, context, c.lang === 'en' ? 'en' : 'bn', c.history, { useCache: false });
            outcome.live = { ok: true };
          } catch (err) {
            outcome.live = { ok: false, reason: reasonCategory(err instanceof Error ? err.message : String(err)) };
          }
        }
        if (c.expectStatus === 'out_of_scope') outcome.statusOk = outcome.route === 'out_of_scope';
        else if (c.expectStatus === 'clarifying') outcome.statusOk = outcome.status === 'clarifying';
        outcomes.push(outcome);
      }

      const answerable = outcomes.filter((o) => ['legal', 'followup', 'topic_change', 'emergency'].includes(o.type));
      const held: CaseOutcome[] = [];
      for (const c of HOLDOUT) held.push((await runCase(c)).outcome);
      const liveDone = outcomes.filter((o) => o.live);
      const rejections: Record<string, number> = {};
      for (const o of liveDone) if (!o.live!.ok) rejections[o.live!.reason!] = (rejections[o.live!.reason!] || 0) + 1;

      const report = {
        label: process.env.EVAL_LABEL || 'latest',
        corpusSize: provisions.length,
        // Dense ranker use: needs src/data/corpus/semantic_index.json (>=90% coverage) and GEMINI_API_KEY.
        dense: getDenseStats(),
        cases: outcomes.length,
        retrieval: {
          top3: rate(answerable.map((o) => o.top3)),
          top5: rate(answerable.map((o) => o.top5)),
          cited: rate(answerable.map((o) => o.citedHit)),
          top3ByCategory: groupRate(answerable, (o) => o.category, (o) => o.top3),
          top3ByLanguage: groupRate(answerable, (o) => o.lang, (o) => o.top3),
          top3ByType: groupRate(answerable, (o) => o.type, (o) => o.top3),
        },
        length: {
          answers: lengthStats(answerable.filter((o) => o.route === 'workflow' && o.status !== 'clarifying').map((o) => o.words || 0)),
          mainAnswer: lengthStats(answerable.filter((o) => o.route === 'workflow' && o.status !== 'clarifying').map((o) => o.mainWords || 0)),
          clarifying: lengthStats(outcomes.filter((o) => o.status === 'clarifying').map((o) => o.words || 0)),
        },
        genericFallback: rate(answerable.filter((o) => o.route === 'workflow').map((o) => o.generic)),
        falseOutOfScope: rate(answerable.map((o) => o.route === 'out_of_scope')),
        outOfScope: rate(outcomes.filter((o) => o.type === 'out_of_scope').map((o) => o.statusOk)),
        clarifying: rate(outcomes.filter((o) => o.type === 'vague').map((o) => o.statusOk)),
        clarifyingOnAnswerable: rate(answerable.map((o) => o.status === 'clarifying')),
        emergency999: rate(outcomes.filter((o) => o.type === 'emergency').map((o) => o.mentionsOk)),
        helpline16699: rate(outcomes.filter((o) => o.type === 'legal' && o.mentionsOk !== undefined).map((o) => o.mentionsOk)),
        followUpDetected: rate(outcomes.filter((o) => o.type === 'followup').map((o) => o.isFollowUp)),
        topicChangeFresh: rate(outcomes.filter((o) => o.type === 'topic_change').map((o) => !o.isFollowUp)),
        language: rate(outcomes.map((o) => o.languageOk)),
        languageByInput: groupRate(outcomes, (o) => o.lang, (o) => o.languageOk),
        holdout: {
          cases: held.length,
          top3: rate(held.map((o) => o.top3)),
          top5: rate(held.map((o) => o.top5)),
          cited: rate(held.map((o) => o.citedHit)),
          genericFallback: rate(held.filter((o) => o.route === 'workflow').map((o) => o.generic)),
          language: rate(held.map((o) => o.languageOk)),
          top5Misses: held.filter((o) => o.top5 === false).map((o) => `${o.id} -> ${o.retrieved.slice(0, 3).join(', ')}`),
        },
        live: LIVE
          ? { answered: liveDone.length, rejected: rate(liveDone.map((o) => !o.live!.ok)), rejectionsByReason: rejections }
          : 'not run (set EVAL_LIVE=true and RUN_LIVE_LLM_TESTS=true)',
        misses: {
          top5: answerable.filter((o) => o.top5 === false).map((o) => `${o.id} -> ${o.retrieved.slice(0, 3).join(', ')}`),
          language: outcomes.filter((o) => !o.languageOk).map((o) => o.id),
          outOfScope: outcomes.filter((o) => o.type === 'out_of_scope' && !o.statusOk).map((o) => o.id),
          falseOutOfScope: answerable.filter((o) => o.route === 'out_of_scope').map((o) => o.id),
          clarifying: outcomes.filter((o) => o.type === 'vague' && !o.statusOk).map((o) => `${o.id} (${o.route}/${o.status})`),
          emergency999: outcomes.filter((o) => o.type === 'emergency' && !o.mentionsOk).map((o) => o.id),
          generic: answerable.filter((o) => o.generic).map((o) => o.id),
        },
      };

      const dir = path.join(__dirname, 'reports');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${report.label}.json`), JSON.stringify({ ...report, outcomes }, null, 2) + '\n');
      const { misses, ...headline } = report;
      console.log(JSON.stringify(headline, null, 1));
      console.log('misses', JSON.stringify(misses, null, 1));

      expect(report.retrieval.top3.rate).toBeGreaterThanOrEqual(FLOORS.top3);
      expect(report.retrieval.top5.rate).toBeGreaterThanOrEqual(FLOORS.top5);
      expect(report.outOfScope.rate).toBeGreaterThanOrEqual(FLOORS.outOfScope);
      expect(report.clarifying.rate).toBeGreaterThanOrEqual(FLOORS.clarifying);
      expect(report.language.rate).toBeGreaterThanOrEqual(FLOORS.language);
      expect(report.emergency999.rate).toBeGreaterThanOrEqual(FLOORS.emergency999);
    },
    LIVE ? 1_800_000 : 120_000
  );
});
