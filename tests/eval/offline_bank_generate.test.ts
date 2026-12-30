/**
 * Writes the offline answer bank with the ONLINE pipeline (opt-in, costs real model calls):
 *
 *   RUN_LIVE_LLM_TESTS=true RUN_BANK_GENERATION=true MEANING_JUDGE=on npx vitest run tests/eval/offline_bank_generate.test.ts
 *
 * Every intent's canonical question (tests/eval/offline_bank_questions.json), in Bangla and English, goes
 * through the real /api/answer route handler as a signed-out local request (synthetic account: no D1 reads
 * or writes, no rate limiter): retrieval, the rule-based workflow, the model with every validator, the
 * meaning checks and the judge. Follow-ups for the 10 guided flows are asked with the flow's question and
 * answer as the earlier turns, as the app would send them.
 *
 * The result goes to tests/eval/reports/offline_bank_generated.json; the run resumes where it stopped.
 * scripts/build_offline_bank.mjs turns it (with the hand-check decisions) into the app's bank. Nothing here
 * relaxes a check: a rejected model answer is a fallback to the verified workflow text, as in production.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/answer/route';
import { CORPUS_VERSION, CORPUS_HASH, provisions } from '@/data/legal';
import { findMeaningProblems } from '@/lib/meaning';
import { corpusCarryOverProblem } from './offline_bank_migrations';
import { findUngroundedClaims, provisionGroundingText } from '@/lib/grounding';

const RUN = process.env.RUN_LIVE_LLM_TESTS === 'true' && process.env.RUN_BANK_GENERATION === 'true';
// BANK_OUT lets shards of BANK_ONLY run side by side, each on its own copy (every save rewrites the whole file).
const OUT = process.env.BANK_OUT || path.join(__dirname, 'reports', 'offline_bank_generated.json');
const DELAY_MS = Number(process.env.BANK_DELAY_MS || 2500);
const ONLY = (process.env.BANK_ONLY || '').split(',').filter(Boolean);
const REDO_FALLBACK = process.env.BANK_REDO_FALLBACK === 'true';

const bank = JSON.parse(fs.readFileSync(path.join(__dirname, 'offline_bank_questions.json'), 'utf8'));

/**
 * Where the workflow first asks one question (the fact that changes the answer), the bank holds one answer
 * per choice, as the app's guided flow would send it: the first variant is the intent's main answer.
 */
const FACT_VARIANTS: Record<string, Array<{ suffix: string; facts: Array<{ fieldId: string; value: string }> }>> = {
  // EPZ and government variants were tried: the model still applied the Labour Act, so those choices go to
  // the rule-based guide offline instead of a bank answer.
  wages_unpaid: [{ suffix: '', facts: [{ fieldId: 'employment', value: 'private' }] }],
  // The same first question for the other private-sector work intents; the guided flow asks it offline too.
  final_dues_after_resign: [{ suffix: '', facts: [{ fieldId: 'employment', value: 'private' }] }],
  overtime_unpaid: [{ suffix: '', facts: [{ fieldId: 'employment', value: 'private' }] }],
  maternity_leave: [{ suffix: '', facts: [{ fieldId: 'employment', value: 'private' }] }],
  minimum_wage: [{ suffix: '', facts: [{ fieldId: 'employment', value: 'private' }] }],
  sick_leave: [{ suffix: '', facts: [{ fieldId: 'employment', value: 'private' }] }],
};
const byId = new Map(provisions.map((p) => [p.id, p]));

type Lang = 'bn' | 'en';
interface Turn {
  role: 'user' | 'assistant';
  content: string;
}
export interface GeneratedEntry {
  key: string; // intentId:lang or flow:followUpType:lang
  kind: 'intent' | 'followup';
  intentId?: string;
  flow?: string;
  followUpType?: string;
  lang: Lang;
  question: string;
  history?: Turn[];
  facts?: Array<{ fieldId: string; value: string }>;
  status: string;
  engineProvenance: string;
  understanding: string;
  answer: string;
  checklist: string[];
  sourceIds: string[];
  checks: { ungrounded: string[]; meaning: string[] };
  corpusVersion: string;
  generatedAt: string;
  httpStatus: number;
}

function load(): Record<string, GeneratedEntry> {
  if (!fs.existsSync(OUT)) return {};
  return JSON.parse(fs.readFileSync(OUT, 'utf8')).entries || {};
}
function save(entries: Record<string, GeneratedEntry>) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    JSON.stringify({ schema: 'mylaws-offline-bank-generated/1', corpusVersion: CORPUS_VERSION, corpusHash: CORPUS_HASH, entries }, null, 1) + '\n'
  );
}

async function ask(question: string, lang: Lang, history: Turn[], facts: Array<{ fieldId: string; value: string }> = []) {
  const req = new NextRequest('http://localhost/api/answer', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-mylaws-history': 'off' },
    body: JSON.stringify({
      requestId: `bank-${Date.now()}`,
      originalMessage: question,
      language: lang,
      conversationHistory: history,
      facts: facts.map((f) => ({ ...f, status: 'confirmed', provenance: 'user_choice' })),
    }),
  });
  const res = await POST(req);
  return { status: res.status, body: (await res.json()) as any };
}

function extract(body: any) {
  const fu = body.followUpResponse;
  if (body.isFollowUp && fu && fu.directAnswer) {
    return {
      understanding: '',
      answer: String(fu.directAnswer || ''),
      checklist: [...(fu.keyPoints || []), ...(fu.suggestedNextStep ? [fu.suggestedNextStep] : [])].map(String),
      sourceIds: [...new Set<string>((fu.sourceIds || []).map(String))],
    };
  }
  const answer = String(body.plainLanguageExplanation?.meaning || body.explanation?.[0]?.text || '');
  const ids = new Set<string>();
  for (const e of body.explanation || []) for (const id of e.sourceIds || []) ids.add(String(id));
  for (const s of body.checklist || []) for (const id of s.sourceIds || []) ids.add(String(id));
  return {
    understanding: String(body.problemSummary?.understanding || ''),
    answer,
    checklist: (body.checklist || []).map((s: any) => String(s.text || '')).filter(Boolean),
    sourceIds: [...ids],
  };
}

function recheck(e: Pick<GeneratedEntry, 'answer' | 'understanding' | 'checklist' | 'sourceIds' | 'question' | 'lang' | 'history'>) {
  const cited = e.sourceIds.map((id) => byId.get(id)).filter(Boolean) as typeof provisions;
  const visible = [e.understanding, e.answer, ...e.checklist].filter(Boolean).join('\n');
  // The citizen's own numbers ("three months") may be repeated back; everything else must be in the sources.
  const userText = [e.question, ...(e.history || []).filter((t) => t.role === 'user').map((t) => t.content)];
  const ungrounded = findUngroundedClaims(visible, [...cited.map(provisionGroundingText), ...userText]).map((c) => `${c.kind}=${c.value}`);
  const meaning = findMeaningProblems({
    answer: visible,
    repetitionText: e.answer,
    question: e.question,
    language: e.lang,
    history: (e.history || []).filter((t) => t.role === 'user').map((t) => t.content),
    sources: cited.map((p) => ({ id: p.id, text: provisionGroundingText(p) })),
  }).map((p) => `${p.kind}: ${p.detail}`);
  return { ungrounded, meaning };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe.skipIf(!RUN)('offline bank generation (online pipeline)', () => {
  it(
    'writes every intent and follow-up answer in bn and en',
    async () => {
      const entries = load();
      const langs: Lang[] = ['bn', 'en'];
      let done = 0;
      let made = 0;

      const run = async (key: string, base: Omit<GeneratedEntry, 'status' | 'engineProvenance' | 'understanding' | 'answer' | 'checklist' | 'sourceIds' | 'checks' | 'corpusVersion' | 'generatedAt' | 'httpStatus'>) => {
        if (ONLY.length && !ONLY.some((o) => key.startsWith(o))) return;
        const prev = entries[key];
        // BANK_REDO_FALLBACK=true asks again where the model was unavailable (rate limits, transport) and the
        // route fell back to the rule-based text; a model answer the validators rejected falls back the same
        // way and may be rejected again, which is kept.
        const changed = prev && (prev.question !== base.question || JSON.stringify(prev.facts || []) !== JSON.stringify(base.facts || []));
        const redo = changed || (REDO_FALLBACK && prev && prev.engineProvenance !== 'online_meta');
        if (prev && !redo && prev.httpStatus === 200 && !corpusCarryOverProblem(prev.corpusVersion, CORPUS_VERSION, prev.sourceIds) && prev.answer) {
          done++;
          return;
        }
        const { status, body } = await ask(base.question, base.lang, base.history || [], base.facts || []);
        const x = extract(body);
        const entry: GeneratedEntry = {
          ...base,
          status: String(body.status || ''),
          engineProvenance: String(body.engineProvenance || ''),
          ...x,
          checks: { ungrounded: [], meaning: [] },
          corpusVersion: CORPUS_VERSION,
          generatedAt: new Date().toISOString(),
          httpStatus: status,
        };
        entry.checks = recheck(entry);
        entries[key] = entry;
        save(entries);
        made++;
        console.log(`[bank] ${key} ${status} ${entry.engineProvenance} ${entry.status} words=${entry.answer.split(/\s+/).length} checks=${entry.checks.ungrounded.length + entry.checks.meaning.length}`);
        await sleep(DELAY_MS);
      };

      for (const intent of bank.intents) {
        for (const v of FACT_VARIANTS[intent.id] || [{ suffix: '', facts: [] }]) {
          for (const lang of langs) {
            const key = `${intent.id}${v.suffix}:${lang}`;
            await run(key, { key, kind: 'intent', intentId: intent.id, lang, question: intent.canonical[lang], facts: v.facts });
          }
        }
      }
      for (const flow of bank.followUps.flows as string[]) {
        const flowIntent = bank.intents.find((i: any) => i.flow === flow);
        for (const lang of langs) {
          const baseEntry = entries[`${flowIntent.id}:${lang}`];
          if (!baseEntry || !baseEntry.answer) continue;
          const history: Turn[] = [
            { role: 'user', content: flowIntent.canonical[lang] },
            { role: 'assistant', content: [baseEntry.understanding, baseEntry.answer].filter(Boolean).join(' ').slice(0, 1000) },
          ];
          for (const t of bank.followUps.types) {
            const key = `${flow}:${t.id}:${lang}`;
            // The flow's main answer was generated with these facts (e.g. private employment), so its follow-ups carry them too.
            const facts = (FACT_VARIANTS[flowIntent.id] || [{ suffix: '', facts: [] }])[0].facts;
            await run(key, { key, kind: 'followup', flow, followUpType: t.id, lang, question: t.canonical[lang], history, facts });
          }
        }
      }
      console.log(`[bank] done: ${made} generated, ${done} already present, ${Object.keys(entries).length} total`);
      expect(Object.keys(entries).length).toBeGreaterThan(0);
    },
    6 * 60 * 60 * 1000
  );
});
