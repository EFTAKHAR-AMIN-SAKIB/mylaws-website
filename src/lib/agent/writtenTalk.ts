/** The written talk as both sides see it. Shared by the browser and the server; no secrets here. */
import { fileForModel, type CaseFile } from './caseFile';
import { letterForModel } from './letter';
import { AGENT_TOOLS, SILENT_TOOLS } from './toolNames';
import type { TalkEntry } from './transcript';

export interface WrittenCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
  /** The model's own mark on the call, sent back unchanged. */
  mark?: string;
}
export type WrittenTurn =
  | { role: 'user'; text: string }
  | { role: 'agent'; text: string }
  | { role: 'calls'; calls: WrittenCall[] }
  | { role: 'result'; id: string; result: Record<string, unknown> };
export interface WrittenReply {
  text: string;
  calls: WrittenCall[];
}

/** Chat models like headings and stars; the talk shows plain sentences. */
export const cleanWritten = (text: string): string =>
  text
    .replace(/\*\*|__|`/g, '')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*[*•]\s+/gm, '- ')
    .replace(/\s*[([]?law_id\s*[:=]\s*[\w.-]+[)\]]?/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** Starts a written talk from what is on screen, for example after a spoken one. */
export function turnsFromTalk(entries: readonly TalkEntry[], file: CaseFile): WrittenTurn[] {
  const said = entries.filter((e) => e.who !== 'law' && e.text.trim()).slice(-16);
  const turns: Array<{ role: 'user' | 'agent'; text: string }> = [];
  for (const e of said) {
    const role = e.who === 'you' ? 'user' : 'agent';
    const text = e.letter ? letterForModel(e.letter, e === said[said.length - 1]) : e.text;
    const last = turns[turns.length - 1];
    if (last?.role === role) last.text = `${last.text}\n${text}`.slice(-6_000);
    else turns.push({ role, text: text.slice(0, 6_000) });
  }
  const known = file.title || file.facts.length ? `[The case file so far: ${JSON.stringify(fileForModel(file)).slice(0, 6_000)}]` : '';
  if (turns[0]?.role === 'user') {
    if (known) turns[0].text = `${known}\n${turns[0].text}`;
    return turns;
  }
  return turns.length ? [{ role: 'user', text: known || '[The talk has started.]' }, ...turns] : [];
}

/** Keeps a long talk small: whole exchanges only, so no tool result loses its call. */
export function recentTurns(turns: readonly WrittenTurn[], max = 40): WrittenTurn[] {
  if (turns.length <= max) return [...turns];
  const start = turns.findIndex((t, i) => i >= turns.length - max && t.role === 'user');
  return start >= 0 ? turns.slice(start) : turns.slice(turns.map((t) => t.role).lastIndexOf('user'));
}

/** When the beginning of a long talk is left out, the case file stands in for it. */
function withKnown(sent: WrittenTurn[], all: number, known: () => string): WrittenTurn[] {
  const [first, ...rest] = sent;
  const facts = sent.length < all && first?.role === 'user' ? known() : '';
  return facts && first.role === 'user' ? [{ role: 'user', text: `[The case file so far: ${facts.slice(0, 5_000)}]\n${first.text}`.slice(0, 7_900) }, ...rest] : sent;
}

/**
 * The first thing a person writes is looked up before a model reads it, so the answer starts from the law, one round
 * sooner. Nothing is added when nothing was found ("hello"). For a photographed paper, about
 * holds its own searches, and these are always made.
 */
export async function searchFirst(turns: WrittenTurn[], run: (call: WrittenCall) => Promise<Record<string, unknown>>, about: string[] = []): Promise<void> {
  const last = turns[turns.length - 1];
  if (last?.role !== 'user' || (!about.length && (searched(turns) || last.text.trim().split(/\s+/).length < 3))) return;
  for (const problem of about.length ? about : [last.text.slice(0, 900)]) {
    const call: WrittenCall = { id: `first_${turns.length}`, name: AGENT_TOOLS.findLaw, args: { problem } };
    const result = await run(call);
    if (Array.isArray(result.sections) && result.sections.length) turns.push({ role: 'calls', calls: [call] }, { role: 'result', id: call.id, result });
  }
}

/** What is asked for the case file after an answer. It is not part of the talk. */
export const notesRequest = (file: CaseFile): string =>
  `[Do not answer. Call ${AGENT_TOOLS.updateCase} once for the talk above. The file now: ${JSON.stringify(fileForModel(file)).slice(0, 5_000)}. Give a title. Add every fact the person gave, every paper you named (for one already in the file, its exact name), every date, the law_ids your answers rest on, next_steps and quick_replies. Rows in the file may have been corrected by the person: leave them unless they said something newer.]`;

const MAX_ROUNDS = 6;

/** Words that state the law: a section, a right, a punishment, a time limit. */
const STATES_LAW = /(?:ধারা|section)\s*[০-৯0-9]|আইন(?:ত|ে| অনুযায়ী|ানুযায়ী)\s|অধিকার|শাস্তি|জরিমানা|কারাদণ্ড|কর্মদিবস|দিনের মধ্যে|\b(?:by law|the law says|entitled|your right|penalt\w*|imprison\w*)\b/iu;
const searched = (turns: readonly WrittenTurn[]) => turns.some((t) => t.role === 'calls' && t.calls.some((c) => c.name === AGENT_TOOLS.findLaw));

/**
 * One typed message, to its answer: asks the server, runs the tools it wants in this browser, and asks again until
 * there are words to show. Adds everything to `turns`. Throws the server's error name when it fails.
 */
export async function writtenAnswer(
  turns: WrittenTurn[],
  ask: (turns: WrittenTurn[], finish: boolean) => Promise<WrittenReply>,
  run: (call: WrittenCall) => Promise<Record<string, unknown>>,
  { doubts = () => [], known = () => '' }: { doubts?: (text: string) => string[]; known?: () => string } = {}
): Promise<string> {
  let sentBack = false;
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const reply = await ask(withKnown(recentTurns(turns), turns.length, known), round === MAX_ROUNDS);
    if (reply.calls.length) {
      const results = await Promise.all(reply.calls.map(async (call): Promise<WrittenTurn> => ({ role: 'result', id: call.id, result: await run(call) })));
      turns.push({ role: 'calls', calls: reply.calls }, ...results);
      // Words that came with note-taking are the answer already; words before a search are only "let me look".
      if (!reply.text || reply.calls.some((c) => !SILENT_TOOLS.has(c.name))) continue;
    }
    // The rule is "search first". An answer that states the law without a search is not shown; it is asked for again.
    if (!sentBack && round < MAX_ROUNDS - 1 && !searched(turns) && STATES_LAW.test(reply.text.normalize('NFC'))) {
      sentBack = true;
      turns.push({ role: 'user', text: '[Check: you were about to state the law without searching. Call find_law now, then answer from what it returns.]' });
      continue;
    }
    // A fee, time limit or number that is in none of the sources gets one chance to be put right.
    const unsure = !sentBack && round < MAX_ROUNDS - 1 ? doubts(reply.text) : [];
    if (unsure.length) {
      sentBack = true;
      turns.push({
        role: 'user',
        text: `[Check: your draft was not shown. It said: "${reply.text.slice(0, 1500)}". These are in nothing that find_law returned: ${unsure.join('; ')}. Write the answer again without them, or with what find_law really says. Search again if you need to. Do not mention this check.]`,
      });
      continue;
    }
    turns.push({ role: 'agent', text: reply.text });
    return reply.text;
  }
  throw new Error('agent_unavailable');
}
