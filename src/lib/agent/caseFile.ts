/**
 * The case file the agent fills in while it talks, and the person corrects by hand. It lives in this browser tab only
 * (sessionStorage) and is never stored on our server. What comes from a language model is checked and cut to size.
 */
import type { DocumentType } from '@/types/contracts';
import { normalizeDigits } from '@/lib/claimNumbers';
import { MONTHS, withRealDates } from './realDates';

export interface Fact {
  label: string;
  value: string;
  /** What it said before the person corrected it: the agent may repeat that, and it must not come back. */
  was?: string;
}
export interface Paper {
  name: string;
  have: boolean;
  /** Ticked or unticked by the person: only they change it again. */
  mine?: boolean;
  /** From a checked guide, not from the language model. */
  guide?: boolean;
}
/** A checked official procedure from our library (src/data/corpus/procedures.json), never written by the model. */
export interface Guide {
  id: string;
  title: string;
  papers: string[];
  fees: Array<{ for: string; taka: number | null }>;
  limit: string;
  online: { url: string; label: string } | null;
  /** The day it was checked against the official source. */
  checked: string;
}
export interface CaseFile {
  title: string;
  facts: Fact[];
  papers: Paper[];
  dates: Array<{ what: string; when: string }>;
  lawIds: string[];
  nextSteps: string[];
  /** Steps the person ticked off, by their text. */
  done: string[];
  /** Rows the person removed, which the agent must not write again. */
  removed: string[];
  /** Short answers or questions the person can tap next. */
  asks: string[];
  guide: Guide | null;
  application: { type: DocumentType; values: Record<string, string>; missing: string[] } | null;
}

export const EMPTY_CASE: CaseFile = { title: '', facts: [], papers: [], dates: [], lawIds: [], nextSteps: [], done: [], removed: [], asks: [], guide: null, application: null };

const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const list = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.slice(0, 40).filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object') : [];
const texts = (v: unknown, max: number, count: number) => (Array.isArray(v) ? v : []).map((s) => text(s, max)).filter(Boolean).slice(0, count);
const plain = (s: string) => s.normalize('NFC').toLowerCase().replace(/[\s,।.;:()-]+/g, ' ').trim();
const same = (a: string, b: string) => plain(a) === plain(b);

/** Adds new rows and replaces rows with the same name. */
function upsert<T>(old: T[], next: T[], key: (row: T) => string, max: number, merge: (old: T, next: T) => T = (_, n) => n): T[] {
  const out = [...old];
  for (const row of next) {
    const i = out.findIndex((o) => same(key(o), key(row)));
    if (i >= 0) out[i] = merge(out[i], row);
    else out.push(row);
  }
  return out.slice(0, max);
}

const MONTH = MONTHS.join('|');
const DETAIL = new RegExp(
  `(?<![\\p{L}\\p{M}])আমার\\s(?:\\S+\\s)?(?:নাম|ঠিকানা|নম্বর|নাম্বার|বয়স)(?![\\p{L}\\p{M}])|\\bmy (?:\\w+ )?(?:name|address|number|age) is\\b|(?<![\\p{L}\\p{M}])(?:${MONTH})(?:তে|ের|র|ে)?(?![\\p{L}\\p{M}])`.normalize('NFC'),
  'iu'
);
/** "My address is Dhaka": one tap would put a made-up detail in an application. Such a suggestion is left out. */
function inventsDetail(ask: string, said: string): boolean {
  const own = normalizeDigits(said);
  if ((normalizeDigits(ask).match(/\d+/g) ?? []).some((n) => !own.includes(n))) return true;
  return DETAIL.test(ask.normalize('NFC')) && !/[?？]\s*$/.test(ask) && !plain(said).includes(plain(ask));
}

/** Applies one update_case_file call. knownLaws: only sections the law search returned can enter the file. */
export function applyCaseUpdate(file: CaseFile, args: Record<string, unknown>, knownLaws: ReadonlySet<string>, said = ''): CaseFile {
  const dated = (v: unknown, max: number) => withRealDates(text(v, max), Date.now(), said);
  const kept = (name: string) => !file.removed.some((r) => same(r, name));
  const facts: Fact[] = list(args.facts).map((f) => ({ label: text(f.label, 60), value: dated(f.value, 300) })).filter((f) => f.label && f.value && kept(f.label));
  const papers: Paper[] = list(args.papers).map((p) => ({ name: text(p.name, 400), have: p.have === true })).filter((p) => p.name && kept(p.name));
  const dates = list(args.dates).map((d) => ({ what: text(d.what, 160), when: dated(d.when, 80) })).filter((d) => d.what && d.when && kept(d.what));
  const laws = (Array.isArray(args.law_ids) ? args.law_ids : []).filter((id): id is string => typeof id === 'string' && knownLaws.has(id));
  const steps = texts(args.next_steps, 240, 4);
  return {
    ...file,
    title: text(args.title, 80) || file.title,
    facts: upsert(file.facts, facts, (f) => f.label, 20, (o, n) => (o.was && same(o.was, n.value) ? o : n)),
    papers: upsert(file.papers, papers, (p) => p.name, 15, (o, n) => (o.mine ? o : { ...o, have: n.have })),
    dates: upsert(file.dates, dates, (d) => d.what, 10),
    lawIds: [...new Set([...file.lawIds, ...laws])].slice(0, 8),
    nextSteps: steps.length ? steps : file.nextSteps,
    asks: texts(args.quick_replies, 60, 3).filter((ask) => !inventsDetail(ask, said)),
  };
}

/** Puts a checked guide in the file, with its papers to tick off. A new guide takes the place of the last one. */
export function withGuide(file: CaseFile, guide: Guide | null): CaseFile {
  if (!guide || file.guide?.id === guide.id) return file;
  const papers = file.papers.filter((p) => !p.guide || p.have);
  const fresh: Paper[] = guide.papers.map((name) => ({ name, have: false, guide: true }));
  return { ...file, guide, papers: upsert(papers, fresh, (p) => p.name, 15, (o) => o) };
}

export const addLaws = (file: CaseFile, ids: readonly string[]): CaseFile => {
  const lawIds = [...new Set([...file.lawIds, ...ids])].slice(0, 8);
  return lawIds.length === file.lawIds.length ? file : { ...file, lawIds };
};

/* ---- What the person does by hand ---- */
export const correctFact = (file: CaseFile, label: string, value: string): CaseFile => ({
  ...file,
  facts: file.facts.map((f) => (f.label === label && text(value, 300) && text(value, 300) !== f.value ? { label, value: text(value, 300), was: f.value } : f)),
});
export const removeFact = (file: CaseFile, label: string): CaseFile => ({ ...file, facts: file.facts.filter((f) => f.label !== label), removed: [...file.removed, label].slice(-20) });
export const togglePaper = (file: CaseFile, name: string): CaseFile => ({ ...file, papers: file.papers.map((p) => (p.name === name ? { ...p, have: !p.have, mine: true } : p)) });
export const toggleStep = (file: CaseFile, step: string): CaseFile => ({ ...file, done: file.done.includes(step) ? file.done.filter((s) => s !== step) : [...file.done, step].slice(-20) });

/** What a language model is told about the file. What was typed into the application stays in the browser. */
export function fileForModel(file: CaseFile): Record<string, unknown> {
  return {
    title: file.title,
    facts: file.facts.map(({ label, value }) => ({ label, value })),
    papers: file.papers.map(({ name, have }) => ({ name, have })),
    dates: file.dates,
    law_ids: file.lawIds,
    next_steps: file.nextSteps.map((step) => ({ step, done: file.done.includes(step) })),
    ...(file.guide ? { guide: { title: file.guide.title, fees: file.guide.fees, time_limit: file.guide.limit } } : {}),
    ...(file.application ? { application: { type: file.application.type, still_missing: file.application.missing } } : {}),
  };
}

/** How many of the file's parts have something in them (the number on the phone's case file button). */
export function caseItemCount(file: CaseFile): number {
  return file.facts.length + file.papers.length + file.dates.length + file.lawIds.length + file.nextSteps.length + (file.application ? 1 : 0);
}

const taka = (n: number | null, lang: 'bn' | 'en') => (n === null ? '' : n === 0 ? (lang === 'bn' ? 'ফি নেই' : 'free') : lang === 'bn' ? `${n} টাকা` : `${n} taka`);
export const feeText = (fee: Guide['fees'][number], lang: 'bn' | 'en') => ({ what: fee.for, amount: taka(fee.taka, lang) });

/** The case file as plain text, to copy and show to a lawyer or a legal aid office. */
export function caseFileText(file: CaseFile, lang: 'bn' | 'en', lawLabel: (id: string) => string): string {
  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const block = (title: string, rows: string[]) => (rows.length ? [`${title}\n${rows.map((r) => `- ${r}`).join('\n')}`] : []);
  return [
    file.title || t('কেস ফাইল', 'Case file'),
    ...block(t('যা হয়েছে', 'What happened'), file.facts.map((f) => `${f.label}: ${f.value}`)),
    ...block(t('তারিখ', 'Dates'), file.dates.map((d) => `${d.what}: ${d.when}`)),
    ...block(t('কাগজপত্র', 'Papers'), file.papers.map((p) => `${p.name} (${p.have ? t('আছে', 'have it') : t('লাগবে', 'still needed')})`)),
    ...block(t('ফি', 'Fees'), (file.guide?.fees ?? []).map((f) => feeText(f, lang)).map((f) => (f.amount ? `${f.what}: ${f.amount}` : f.what))),
    ...block(t('সময়সীমা', 'Time limit'), file.guide?.limit ? [file.guide.limit] : []),
    ...block(t('আইন', 'Law'), file.lawIds.map(lawLabel)),
    ...block(t('এরপর যা করবেন', 'What to do next'), file.nextSteps.map((s) => (file.done.includes(s) ? `${s} (${t('হয়ে গেছে', 'done')})` : s))),
    t('MyLaws এজেন্টের সাথে কথা বলে তৈরি। ব্যবহারের আগে সব তথ্য মিলিয়ে নিন।', 'Prepared in a talk with the MyLaws agent. Check every detail before you use it.'),
  ].join('\n\n');
}
