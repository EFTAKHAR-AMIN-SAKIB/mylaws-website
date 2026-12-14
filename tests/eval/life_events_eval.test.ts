/**
 * Wave 0.6 Life-Events Eval (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md Sections 4, 6 & 9):
 * Evaluates 5 realistic citizen questions per topic across all 69 topics in Stages A–M (345 questions,
 * mixing Bangla, Banglish, and English in every topic) through the same deterministic pipeline as
 * /api/answer (conversational gates -> planRetrieval -> requestForPlan -> createLegalWorkflow).
 *
 * Scoring rules:
 *   - Topics with no law in the corpus yet carry `expectedIds: []` and `corpusGap`; they score 0/5 today
 *     so that every later wave visibly raises the overall pass rate.
 *   - Quality Gate (Section 9): once recorded in `baseline`, no topic's Top-3 hit count may ever drop
 *     below its baseline, and overall Top-3 / Top-5 hit counts may never decrease.
 *
 * Run:  npx vitest run tests/eval/life_events_eval.test.ts
 *       UPDATE_LIFE_EVENTS_BASELINE=true npx vitest run tests/eval/life_events_eval.test.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { planRetrieval, requestForPlan } from '../../src/lib/answerRetrieval';
import { getDenseStats } from '../../src/lib/hybridRetrieval';
import { createLegalWorkflow } from '../../src/lib/workflow';
import { isCapabilityQuery, isGeneralOrIrrelevantQuery, isGreetingQuery } from '../../src/lib/followup';
import { detectInputLanguage } from '../../src/lib/text';
import { provisions } from '../../src/data/legal';
import type { AnswerRequest, AnswerResult } from '../../src/types/contracts';

interface LifeEventCase {
  id: string;
  type: 'legal';
  stage: string;
  lifeStage: string;
  topic: string;
  lang: 'bn' | 'en' | 'banglish';
  query: string;
  expectedIds: string[];
  corpusGap?: string;
}

interface LifeEventsBaseline {
  measuredOn: string;
  corpusVersion: string;
  overallTop3Hits: number;
  overallTop5Hits: number;
  overallCitedHits: number;
  topicTop3Hits: Record<string, number>;
}

interface LifeEventsEvalFile {
  schema: string;
  notes: string[];
  baseline?: LifeEventsBaseline;
  cases: LifeEventCase[];
}

const EVAL_PATH = path.join(__dirname, 'life_events.json');
const TAXONOMY_PATH = path.resolve(__dirname, '../../src/data/corpus/lifeEvents.json');
const VERSION_PATH = path.resolve(__dirname, '../../src/data/corpus/version.json');

const EVAL_DATA: LifeEventsEvalFile = JSON.parse(fs.readFileSync(EVAL_PATH, 'utf8'));
const CASES: LifeEventCase[] = EVAL_DATA.cases;
const TAXONOMY = JSON.parse(fs.readFileSync(TAXONOMY_PATH, 'utf8'));
const CORPUS_VERSION: string = JSON.parse(fs.readFileSync(VERSION_PATH, 'utf8')).corpusVersion;

const activeProvisions = provisions.filter((p) => p.legalStatus !== 'repealed');
const activeById = new Map(activeProvisions.map((p) => [p.id, p]));

const GENERIC_MARKER = new RegExp(
  [
    'The closest verified provision we found is',
    'সবচেয়ে কাছাকাছি যাচাইকৃত বিধান',
    'Here is the law closest to your question',
    'আপনার প্রশ্নের সবচেয়ে কাছের আইনটি',
  ]
    .map((s) => s.normalize('NFC'))
    .join('|')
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

function visibleText(r: AnswerResult): string {
  const parts: string[] = [];
  if (r.problemSummary?.understanding) parts.push(r.problemSummary.understanding);
  if (r.plainLanguageExplanation?.meaning) parts.push(r.plainLanguageExplanation.meaning);
  if (r.plainLanguageExplanation?.whatToDoNext && !(r.checklist && r.checklist.length > 0)) {
    parts.push(r.plainLanguageExplanation.whatToDoNext);
  }
  for (const s of r.checklist || []) parts.push(s.text);
  if (r.followUpResponse) {
    parts.push(
      ...collectStrings(r.followUpResponse.directAnswer),
      ...collectStrings(r.followUpResponse.keyPoints),
      ...collectStrings(r.followUpResponse.suggestedNextStep)
    );
  }
  for (const q of r.questions || []) {
    parts.push(...collectStrings((q as { text?: unknown; question?: unknown }).text ?? (q as { question?: unknown }).question ?? q));
  }
  if (parts.length === 0 && r.disclaimer) {
    parts.push(r.disclaimer);
  }
  return parts.join('\n');
}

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

interface LifeEventOutcome {
  id: string;
  type: 'legal';
  stage: string;
  lifeStage: string;
  topic: string;
  lang: LifeEventCase['lang'];
  inCorpus: boolean;
  corpusGap?: string;
  route: 'greeting' | 'capability' | 'out_of_scope' | 'workflow';
  status?: string;
  retrieved: string[];
  cited: string[];
  procedures: string[];
  top3: boolean;
  top5: boolean;
  citedHit: boolean;
  generic?: boolean;
  languageOk: boolean;
  words?: number;
  mainWords?: number;
}

async function runLifeEventCase(c: LifeEventCase): Promise<LifeEventOutcome> {
  const uiLang: 'bn' | 'en' = c.lang === 'en' ? 'en' : 'bn';
  const effective = detectInputLanguage(c.query.trim(), uiLang);
  const expectedAnswerLang: 'bn' | 'en' = c.lang === 'en' ? 'en' : 'bn';
  const inCorpus = c.expectedIds.length > 0;
  const base = {
    id: c.id,
    type: c.type,
    stage: c.stage,
    lifeStage: c.lifeStage,
    topic: c.topic,
    lang: c.lang,
    inCorpus,
    ...(c.corpusGap ? { corpusGap: c.corpusGap } : {}),
  };

  const gate = isGreetingQuery(c.query)
    ? 'greeting'
    : isCapabilityQuery(c.query)
      ? 'capability'
      : isGeneralOrIrrelevantQuery(c.query)
        ? 'out_of_scope'
        : null;

  if (gate) {
    return {
      ...base,
      route: gate,
      retrieved: [],
      cited: [],
      procedures: [],
      top3: false,
      top5: false,
      citedHit: false,
      languageOk: effective === expectedAnswerLang,
    };
  }

  const plan = await planRetrieval(c.query, []);
  const candidates = plan.matches.map((m) => m.provision);
  const rawReq: AnswerRequest = {
    requestId: `le-${c.id}`,
    originalMessage: c.query.trim(),
    language: effective,
    facts: [],
    conversationHistory: [],
    requestedMode: 'online',
  };
  const request = requestForPlan(rawReq, plan);
  const result = createLegalWorkflow(request, 'online', candidates.slice(0, 3));

  const cited = new Set<string>();
  for (const e of result.explanation || []) for (const id of e.sourceIds || []) cited.add(id);
  for (const s of result.checklist || []) for (const id of s.sourceIds || []) cited.add(id);

  const retrieved = candidates.map((p) => p.id);
  const text = visibleText(result);
  const share = banglaShare(text);

  return {
    ...base,
    route: result.isOutOfScope ? 'out_of_scope' : 'workflow',
    status: result.status,
    retrieved,
    cited: [...cited],
    procedures: (plan.procedures || []).map((p) => p.id),
    top3: inCorpus ? anyHit(c.expectedIds, retrieved.slice(0, 3)) : false,
    top5: inCorpus ? anyHit(c.expectedIds, retrieved.slice(0, 5)) : false,
    citedHit: inCorpus ? anyHit(c.expectedIds, [...cited]) : false,
    generic: GENERIC_MARKER.test((result.problemSummary?.understanding || '').normalize('NFC')),
    languageOk: expectedAnswerLang === 'bn' ? share >= 0.5 : share <= 0.05,
    words: text.split(/\s+/).filter(Boolean).length,
    mainWords: mainText(result).split(/\s+/).filter(Boolean).length,
  };
}

function rate(xs: boolean[]): { n: number; hit: number; rate: number } {
  const hit = xs.filter(Boolean).length;
  return { n: xs.length, hit, rate: xs.length ? Math.round((hit / xs.length) * 1000) / 1000 : 0 };
}

function groupRate(
  outcomes: LifeEventOutcome[],
  key: (o: LifeEventOutcome) => string,
  pick: (o: LifeEventOutcome) => boolean
) {
  const groups: Record<string, ReturnType<typeof rate>> = {};
  const keys = [...new Set(outcomes.map(key))].sort();
  for (const k of keys) groups[k] = rate(outcomes.filter((o) => key(o) === k).map(pick));
  return groups;
}

describe('Wave 0.6 life-events eval (Stages A-M)', () => {
  it('covers all 69 Section 4 topics with 5 bn/banglish/en questions each and valid active expectedIds', () => {
    const allTopics: Array<{ stageCode: string; stageId: string; topicId: string }> = [];
    for (const s of TAXONOMY.stages) {
      for (const t of s.topics) {
        allTopics.push({ stageCode: s.code, stageId: s.id, topicId: t.id });
      }
    }
    expect(allTopics.length).toBe(69);
    expect(CASES.length).toBe(allTopics.length * 5);
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);

    for (const { stageCode, stageId, topicId } of allTopics) {
      const forTopic = CASES.filter((c) => c.topic === topicId);
      expect(forTopic.length, `topic ${topicId} count`).toBeGreaterThanOrEqual(5);
      for (const c of forTopic) {
        expect(c.stage).toBe(stageCode);
        expect(c.lifeStage).toBe(stageId);
      }
      const langs = new Set(forTopic.map((c) => c.lang));
      expect(langs.has('bn'), `topic ${topicId} has bn`).toBe(true);
      expect(langs.has('banglish'), `topic ${topicId} has banglish`).toBe(true);
      expect(langs.has('en'), `topic ${topicId} has en`).toBe(true);
    }

    const badIds: string[] = [];
    for (const c of CASES) {
      const hasBnScript = /[\u0980-\u09FF]/.test(c.query);
      expect(c.lang === 'bn' ? hasBnScript : !hasBnScript, `script check ${c.id}`).toBe(true);

      if (c.corpusGap) {
        expect(c.expectedIds, `${c.id} gap expectedIds`).toEqual([]);
      } else {
        expect(c.expectedIds.length, `${c.id} non-empty expectedIds`).toBeGreaterThan(0);
      }
      for (const id of c.expectedIds) {
        const ok = id.endsWith('*')
          ? activeProvisions.some((p) => idMatches(id, p.id))
          : activeById.has(id);
        if (!ok) badIds.push(`${c.id}:${id}`);
      }
    }
    expect(badIds).toEqual([]);

    // Explicit roadmap scenarios: JSC/SSC/HSC parent-name board certificate correction & birth registration
    const boardQueries = CASES.filter((c) => c.topic === 'board_certificate_correction').map((c) => c.query).join(' ');
    expect(boardQueries).toMatch(/এসএসসি/);
    expect(boardQueries).toMatch(/বাবার নাম/);
    expect(boardQueries).toMatch(/JSC,\s*SSC,\s*and\s*HSC/i);

    const birthQueries = CASES.filter((c) => c.topic === 'birth_registration' || c.topic === 'birth_certificate_correction')
      .map((c) => c.query)
      .join(' ');
    expect(birthQueries).toMatch(/জন্ম নিবন্ধন/);
    expect(birthQueries).toMatch(/jonmo nibondhon/i);
    expect(birthQueries).toMatch(/birth registration/i);
  });

  it(
    'evaluates all life-stage questions, writes reports/life_events.json, and never regresses any topic',
    async () => {
      const outcomes: LifeEventOutcome[] = [];
      for (const c of CASES) {
        outcomes.push(await runLifeEventCase(c));
      }

      const inCorpusOutcomes = outcomes.filter((o) => o.inCorpus);
      const gapOutcomes = outcomes.filter((o) => !o.inCorpus);

      const byTopicTop3 = groupRate(outcomes, (o) => o.topic, (o) => o.top3);
      const byTopicTop5 = groupRate(outcomes, (o) => o.topic, (o) => o.top5);

      const report = {
        label: 'life_events',
        corpusVersion: CORPUS_VERSION,
        corpusSize: provisions.length,
        dense: getDenseStats(),
        cases: outcomes.length,
        topics: Object.keys(byTopicTop3).length,
        inCorpusCases: inCorpusOutcomes.length,
        gapCases: gapOutcomes.length,
        overall: {
          top3: rate(outcomes.map((o) => o.top3)),
          top5: rate(outcomes.map((o) => o.top5)),
          cited: rate(outcomes.map((o) => o.citedHit)),
          language: rate(outcomes.map((o) => o.languageOk)),
          top3ByStage: groupRate(outcomes, (o) => o.stage, (o) => o.top3),
          top5ByStage: groupRate(outcomes, (o) => o.stage, (o) => o.top5),
          top3ByLanguage: groupRate(outcomes, (o) => o.lang, (o) => o.top3),
          languageByInput: groupRate(outcomes, (o) => o.lang, (o) => o.languageOk),
          top3ByTopic: byTopicTop3,
          top5ByTopic: byTopicTop5,
        },
        inCorpus: {
          top3: rate(inCorpusOutcomes.map((o) => o.top3)),
          top5: rate(inCorpusOutcomes.map((o) => o.top5)),
          cited: rate(inCorpusOutcomes.map((o) => o.citedHit)),
          language: rate(inCorpusOutcomes.map((o) => o.languageOk)),
          genericFallback: rate(
            inCorpusOutcomes.filter((o) => o.route === 'workflow').map((o) => Boolean(o.generic))
          ),
          falseOutOfScope: rate(inCorpusOutcomes.map((o) => o.route === 'out_of_scope')),
          top3ByLanguage: groupRate(inCorpusOutcomes, (o) => o.lang, (o) => o.top3),
        },
        inCorpusMisses: {
          top3: inCorpusOutcomes
            .filter((o) => !o.top3)
            .map((o) => `${o.id} (${o.topic}) -> ${o.retrieved.slice(0, 3).join(', ') || o.route}`),
          top5: inCorpusOutcomes
            .filter((o) => !o.top5)
            .map((o) => `${o.id} (${o.topic}) -> ${o.retrieved.slice(0, 5).join(', ') || o.route}`),
          language: outcomes.filter((o) => !o.languageOk).map((o) => `${o.id} (${o.lang}, route=${o.route})`),
        },
      };

      const reportsDir = path.join(__dirname, 'reports');
      fs.mkdirSync(reportsDir, { recursive: true });
      fs.writeFileSync(
        path.join(reportsDir, 'life_events.json'),
        JSON.stringify({ ...report, outcomes }, null, 2) + '\n',
        'utf8'
      );

      if (process.env.UPDATE_LIFE_EVENTS_BASELINE === 'true') {
        const topicTop3Hits: Record<string, number> = {};
        for (const [topicId, stats] of Object.entries(byTopicTop3)) {
          topicTop3Hits[topicId] = stats.hit;
        }
        const updated: LifeEventsEvalFile = {
          schema: EVAL_DATA.schema,
          notes: EVAL_DATA.notes,
          baseline: {
            measuredOn: new Date().toISOString().slice(0, 10),
            corpusVersion: CORPUS_VERSION,
            overallTop3Hits: report.overall.top3.hit,
            overallTop5Hits: report.overall.top5.hit,
            overallCitedHits: report.overall.cited.hit,
            topicTop3Hits,
          },
          cases: EVAL_DATA.cases,
        };
        fs.writeFileSync(EVAL_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');
      }

      console.log(
        JSON.stringify(
          {
            cases: report.cases,
            inCorpusCases: report.inCorpusCases,
            gapCases: report.gapCases,
            overallTop3: report.overall.top3,
            overallTop5: report.overall.top5,
            overallCited: report.overall.cited,
            inCorpusTop3: report.inCorpus.top3,
            inCorpusTop5: report.inCorpus.top5,
            inCorpusCited: report.inCorpus.cited,
            language: report.overall.language,
            top3ByStage: report.overall.top3ByStage,
          },
          null,
          2
        )
      );

      expect(report.overall.language.rate).toBeGreaterThanOrEqual(0.95);

      const baseline = EVAL_DATA.baseline;
      if (baseline && process.env.UPDATE_LIFE_EVENTS_BASELINE !== 'true') {
        expect(report.overall.top3.hit, 'overall Top-3 hits vs baseline').toBeGreaterThanOrEqual(
          baseline.overallTop3Hits
        );
        expect(report.overall.top5.hit, 'overall Top-5 hits vs baseline').toBeGreaterThanOrEqual(
          baseline.overallTop5Hits
        );
        const regressions: string[] = [];
        for (const [topicId, minHits] of Object.entries(baseline.topicTop3Hits)) {
          const actualHits = byTopicTop3[topicId]?.hit ?? 0;
          if (actualHits < minHits) {
            regressions.push(`${topicId}: ${actualHits} < baseline ${minHits}`);
          }
        }
        expect(regressions, 'per-topic Top-3 non-regression gate').toEqual([]);
      }
    },
    180_000
  );
});
