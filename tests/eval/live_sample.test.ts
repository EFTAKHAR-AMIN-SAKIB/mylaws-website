/**
 * Live sample of model answers (opt-in, costs real model calls):
 *
 *   RUN_LIVE_LLM_TESTS=true LIVE_SAMPLE_LABEL=before npx vitest run tests/eval/live_sample.test.ts
 *
 * 20 questions from the citizen eval (7 Bangla, 7 Banglish, 6 English, spread over the 7 categories)
 * go through the same steps as /api/answer for a signed-in user: retrieval, the rule-based workflow
 * (for the procedure provisions it cites), then the model with the source checker. The report records
 * per answer: accepted or fallback, the reason of every checker rejection, words, language and whether
 * a cited source is one the eval expects. It is written to tests/eval/reports/live-<label>.json.
 *
 * Nothing here relaxes a check: a rejected answer counts as a fallback, exactly as in production.
 */
import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { planRetrieval } from '@/lib/answerRetrieval';
import { createLegalWorkflow } from '@/lib/workflow';
import { generateMetaVerifiedAnswer, isMetaConfigured } from '@/lib/meta';
import { provisions as corpusProvisions, type Provision } from '@/data/legal';

const byId = new Map(corpusProvisions.map((p) => [p.id, p]));
const provisionById = (id: string) => byId.get(id);

const LIVE = process.env.RUN_LIVE_LLM_TESTS === 'true';
const LABEL = process.env.LIVE_SAMPLE_LABEL || 'latest';

interface EvalCase {
  id: string;
  type: string;
  category: string;
  lang: 'bn' | 'en' | 'banglish';
  query: string;
  expectedIds: string[];
  knownGap?: string;
}

const file = JSON.parse(fs.readFileSync(path.join(__dirname, 'citizen_questions.json'), 'utf8'));
const ALL: EvalCase[] = file.cases;

/** Deterministic pick: walk the file, take one case per category in turn until `n` are chosen. */
export function pickSample(lang: EvalCase['lang'], n: number): EvalCase[] {
  const pool = ALL.filter((c) => c.type === 'legal' && c.lang === lang && c.expectedIds.length > 0 && !c.knownGap);
  const byCat = new Map<string, EvalCase[]>();
  for (const c of pool) byCat.set(c.category, [...(byCat.get(c.category) || []), c]);
  const out: EvalCase[] = [];
  while (out.length < n && [...byCat.values()].some((v) => v.length)) {
    for (const v of byCat.values()) {
      const c = v.shift();
      if (c && out.length < n) out.push(c);
    }
  }
  return out;
}

const SAMPLE = [...pickSample('bn', 7), ...pickSample('banglish', 7), ...pickSample('en', 6)];

function idMatches(expected: string, actual: string): boolean {
  return expected.endsWith('*') ? actual.startsWith(expected.slice(0, -1)) : expected === actual;
}
function words(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}
function banglaShare(text: string): number {
  const letters = text.match(/[\p{L}]/gu) || [];
  if (!letters.length) return 0;
  return letters.filter((ch) => /[ঀ-৿]/.test(ch)).length / letters.length;
}
function mergeProvisions(...lists: Provision[][]): Provision[] {
  const seen = new Set<string>();
  const out: Provision[] = [];
  for (const list of lists) for (const p of list) if (p && !seen.has(p.id)) (seen.add(p.id), out.push(p));
  return out;
}

describe('live answer sample', () => {
  it('has 20 questions: 7 bn, 7 Banglish, 6 en, all 7 categories', () => {
    expect(SAMPLE.length).toBe(20);
    expect(new Set(SAMPLE.map((c) => c.category)).size).toBe(7);
  });

  it.runIf(LIVE && isMetaConfigured())('answers 20 questions through the model and the source checker', async () => {
    const rejections: Record<string, number> = {};
    const warn = vi.spyOn(console, 'warn').mockImplementation((msg: unknown) => {
      if (typeof msg === 'string' && msg.startsWith('{')) {
        try {
          const e = JSON.parse(msg);
          if (e.event === 'answer_rejected') rejections[e.category] = (rejections[e.category] || 0) + 1;
        } catch {
          /* not ours */
        }
      }
    });
    const rows: any[] = [];
    try {
      for (const c of SAMPLE) {
        const lang: 'bn' | 'en' = c.lang === 'en' ? 'en' : 'bn';
        const plan = await planRetrieval(c.query, []);
        const candidates = plan.matches.map((m) => m.provision);
        const wf = createLegalWorkflow(
          { requestId: `live-${c.id}`, originalMessage: c.query, language: lang, facts: [], conversationHistory: [], requestedMode: 'online' } as any,
          'online',
          candidates.slice(0, 3)
        );
        const citedIds = [...(wf.explanation || []).flatMap((e) => e.sourceIds || []), ...(wf.checklist || []).flatMap((s) => s.sourceIds || [])];
        const wfCited = [...new Set(citedIds)].map((id) => candidates.find((p) => p.id === id) || provisionById(id)).filter(Boolean) as Provision[];
        const context = mergeProvisions(candidates.slice(0, 4), wfCited.slice(0, 3), candidates.slice(4)).slice(0, 7);
        const started = Date.now();
        try {
          const r = await generateMetaVerifiedAnswer(c.query, context, lang, [], { useCache: false });
          const main = [r.understanding || '', r.answer].join('\n');
          const visible = [main, ...(r.checklist || []).map((s) => s.text)].join('\n');
          const share = banglaShare(visible);
          rows.push({
            id: c.id,
            lang: c.lang,
            category: c.category,
            query: c.query,
            ok: true,
            ms: Date.now() - started,
            mainWords: words(main),
            totalWords: words(visible) + words(r.whatToDoNext || ''),
            checklistSteps: (r.checklist || []).length,
            languageOk: lang === 'bn' ? share >= 0.5 : share <= 0.05,
            sourceHit: c.expectedIds.some((e) => r.sourceIds.some((a) => idMatches(e, a))),
            sourceIds: r.sourceIds,
            understanding: r.understanding,
            answer: r.answer,
            whatToDoNext: r.whatToDoNext,
            checklist: (r.checklist || []).map((s) => s.text),
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          const all = [...msg.matchAll(/rejected:([a-z_]+)/g)].map((m) => m[1]);
          rows.push({
            id: c.id,
            lang: c.lang,
            category: c.category,
            query: c.query,
            ok: false,
            ms: Date.now() - started,
            reason: all.length ? all[all.length - 1] : /timeout|abort/i.test(msg) ? 'provider_timeout' : 'provider_error',
          });
        }
      }
    } finally {
      warn.mockRestore();
    }

    const ok = rows.filter((r) => r.ok);
    const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
    const report = {
      label: LABEL,
      date: new Date().toISOString(),
      n: rows.length,
      accepted: ok.length,
      fallbackRate: Number(((rows.length - ok.length) / rows.length).toFixed(3)),
      fallbackReasons: rows.filter((r) => !r.ok).reduce((m: Record<string, number>, r) => ((m[r.reason] = (m[r.reason] || 0) + 1), m), {}),
      checkerRejectionsByReason: rejections,
      avgMainWords: avg(ok.map((r) => r.mainWords)),
      avgTotalWords: avg(ok.map((r) => r.totalWords)),
      mainWordsIn80to150: ok.filter((r) => r.mainWords >= 80 && r.mainWords <= 150).length,
      languageOk: ok.filter((r) => r.languageOk).length,
      sourceHit: ok.filter((r) => r.sourceHit).length,
      avgMs: avg(rows.map((r) => r.ms)),
      rows,
    };
    fs.writeFileSync(path.join(__dirname, 'reports', `live-${LABEL}.json`), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ ...report, rows: undefined }, null, 2));
    expect(rows.length).toBe(20);
  }, 20 * 60_000);
});
