/**
 * Whole typed talks with the agent, with the real language models, through the same steps as the browser
 * (useAgentCall): look up first, answer, check, then the case file. The other agent tests use made-up replies and
 * cannot see a wrong fee or an empty case file.
 *
 * Costs about 100 short model calls. Run it after a change to the agent's instructions, tools or search:
 *   RUN_LIVE_LLM_TESTS=true npx vitest run tests/eval/agent_live.test.ts     AGENT_DUMP=file.json writes every talk.
 * Gemini and Groq have small daily limits, which the live site may share. To leave them alone and use only Meta,
 * put GEMINI_API_KEY= GROQ_API_KEY= (empty) in front. AGENT_TALKS=wages,section plays only those.
 */
import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { applicationType, buildApplication, describeApplication } from '@/lib/agent/application';
import { addLaws, applyCaseUpdate, EMPTY_CASE, fileForModel, withGuide } from '@/lib/agent/caseFile';
import { unmatchedSections, usedSections } from '@/lib/agent/citations';
import { unsureClaims } from '@/lib/agent/claims';
import { findLaw } from '@/lib/agent/findLaw';
import { AGENT_TOOLS } from '@/lib/agent/toolNames';
import { writtenRound } from '@/lib/agent/written';
import { notesRequest, recentTurns, searchFirst, writtenAnswer, type WrittenCall, type WrittenTurn } from '@/lib/agent/writtenTalk';
import { normalizeDigits } from '@/lib/claimNumbers';
import type { Provision } from '@/data/legal';

interface Turn { you: string; say?: string; never?: string; law?: string[] }
interface Talk { id: string; lang?: 'en'; turns: Turn[]; papers?: number; replies?: number; application?: string }
const TALKS: Talk[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'agent_talks.json'), 'utf8')).talks;
const live = process.env.RUN_LIVE_LLM_TESTS === 'true';
/** Models vary from run to run: this share of all checks must hold. */
const FLOOR = 0.9;

async function play(talk: Talk) {
  const lang = talk.lang ?? 'bn';
  let file = EMPTY_CASE;
  let latest: string[] = [];
  const found = new Map<string, Provision>();
  const sources: string[] = [];
  const said: string[] = [];
  const turns: WrittenTurn[] = [];
  const failed: string[] = [];
  const log: unknown[] = [];
  let checks = 0;
  const check = (ok: boolean, what: string) => { checks++; if (!ok) failed.push(`${talk.id}: ${what}`); };
  const searches: unknown[] = [];

  const run = async ({ name, args }: WrittenCall): Promise<Record<string, unknown>> => {
    if (name === AGENT_TOOLS.findLaw) {
      const r = await findLaw(String(args.problem ?? ''), lang, String(args.legal_words ?? ''));
      searches.push({ ...args, ids: r.provisions.map((p) => p.id), guide: r.guide?.id });
      for (const p of r.provisions) found.set(p.id, p);
      if (r.provisions.length) latest = r.provisions.map((p) => p.id);
      sources.push(JSON.stringify(r.law));
      file = withGuide(file, r.guide);
      return r.law as unknown as Record<string, unknown>;
    }
    const type = applicationType(args.type);
    if (name === AGENT_TOOLS.applicationFields && type) return describeApplication(type, lang);
    if (name === AGENT_TOOLS.prepareApplication && type) {
      const { values, missing } = buildApplication(type, args.values, file.application?.values, said.join(' '));
      file = { ...file, application: { type, values, missing } };
      return { shown_on_screen: true, still_missing: missing };
    }
    return { shown_on_screen: true };
  };
  const doubts = (text: string) => unsureClaims(text, [...found.values()], sources, [...said, ...file.facts.map((f) => f.value)]);

  for (const turn of talk.turns) {
    said.push(turn.you);
    turns.push({ role: 'user', text: turn.you });
    const from = turns.length;
    const at = Date.now();
    let rounds = 0;
    const ask = async (sent: WrittenTurn[], finish: boolean, notes = false) => {
      rounds++;
      const reply = (await writtenRound(sent, lang, finish, notes)) ?? (await writtenRound(sent, lang, finish, notes));
      if (!reply) throw new Error('no model answered');
      return reply;
    };
    await searchFirst(turns, run);
    const text = await writtenAnswer(turns, ask, run, { doubts, known: () => JSON.stringify(fileForModel(file)) });
    const ms = Date.now() - at;
    const unsure = doubts(text);
    const unmatched = unmatchedSections(text, [...found.values()]);
    file = addLaws(file, usedSections(text, [...found.values()], latest));
    // In the browser an answer stays when its notes fail, so here they count as one failed check.
    const notes = await ask([...recentTurns(turns), { role: 'user', text: notesRequest(file) }], false, true).catch(() => null);
    check(Boolean(notes), 'no notes were written');
    for (const c of notes?.calls ?? []) file = applyCaseUpdate(file, c.args, new Set(found.keys()), said.join(' '));

    const ascii = normalizeDigits(text);
    if (turn.say) check(new RegExp(turn.say, 'iu').test(ascii), `does not say ${turn.say}`);
    if (turn.never) check(!new RegExp(turn.never, 'iu').test(ascii), `says ${turn.never}`);
    if (turn.law) check(turn.law.some((l) => file.lawIds.some((id) => (l.endsWith('*') ? id.startsWith(l.slice(0, -1)) : id === l))), `law ${turn.law} not in the file: ${file.lawIds}`);
    check(!unsure.length, `unsure: ${unsure}`);
    check(!unmatched.length, `unmatched: ${unmatched}`);
    log.push({ you: turn.you, agent: text, ms, rounds, sentBack: turns.slice(from).filter((t) => t.role === 'user').length, unsure, unmatched, searches: searches.splice(0), laws: file.lawIds, asks: file.asks });
  }
  if (talk.papers) check(file.papers.length >= talk.papers, `only ${file.papers.length} papers`);
  if (talk.replies) check(file.asks.length >= talk.replies, 'nothing to tap');
  if (talk.application) check(file.application?.type === talk.application, `application is ${file.application?.type}`);
  return { id: talk.id, log, file, checks, failed };
}

describe.runIf(live)('whole talks with the real models', () => {
  it('gives checked answers and a filled case file', { timeout: 170_000 }, async () => {
    vi_quiet();
    const only = process.env.AGENT_TALKS?.split(',');
    const queue = TALKS.filter((t) => !only || only.includes(t.id));
    const done: Awaited<ReturnType<typeof play>>[] = [];
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        for (let talk = queue.shift(); talk; talk = queue.shift()) {
          done.push(await play(talk).catch((e) => ({ id: talk!.id, log: [], file: EMPTY_CASE, checks: 1, failed: [`${talk!.id}: ${e.message}`] })));
        }
      })
    );
    if (process.env.AGENT_DUMP) fs.writeFileSync(process.env.AGENT_DUMP, JSON.stringify(done, null, 1));
    const failed = done.flatMap((d) => d.failed);
    const checks = done.reduce((n, d) => n + d.checks, 0);
    console.info(`Agent talks: ${checks - failed.length}/${checks} checks hold${failed.length ? `\n${failed.join('\n')}` : ''}`);
    expect((checks - failed.length) / checks).toBeGreaterThanOrEqual(FLOOR);
  });
});

/** The provider log lines would bury the result. */
function vi_quiet() {
  if (process.env.AGENT_LOGS) return;
  console.warn = () => {};
  console.log = () => {};
}
