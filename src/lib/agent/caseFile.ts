/**
 * The case file the agent fills in while it talks. It lives in this browser tab only (sessionStorage) and is never
 * sent to our server. Everything here comes from a language model, so every value is checked and cut to size.
 */
import type { DocumentType } from '@/types/contracts';
import { withRealDates } from './realDates';

export interface CaseFile {
  title: string;
  facts: Array<{ label: string; value: string }>;
  papers: Array<{ name: string; have: boolean }>;
  dates: Array<{ what: string; when: string }>;
  lawIds: string[];
  nextSteps: string[];
  application: { type: DocumentType; values: Record<string, string>; missing: string[] } | null;
}

export const EMPTY_CASE: CaseFile = { title: '', facts: [], papers: [], dates: [], lawIds: [], nextSteps: [], application: null };

const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const list = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.slice(0, 40).filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object') : [];
const same = (a: string, b: string) => a.normalize('NFC').toLowerCase() === b.normalize('NFC').toLowerCase();

/** Adds new rows and replaces rows with the same name. */
function upsert<T>(old: T[], next: T[], key: (row: T) => string, max: number): T[] {
  const out = [...old];
  for (const row of next) {
    const i = out.findIndex((o) => same(key(o), key(row)));
    if (i >= 0) out[i] = row;
    else out.push(row);
  }
  return out.slice(0, max);
}

/** Applies one update_case_file call. knownLaws: only sections the law search returned can enter the file. */
export function applyCaseUpdate(file: CaseFile, args: Record<string, unknown>, knownLaws: ReadonlySet<string>, said = ''): CaseFile {
  const dated = (v: unknown, max: number) => withRealDates(text(v, max), Date.now(), said);
  const facts = list(args.facts).map((f) => ({ label: text(f.label, 60), value: dated(f.value, 300) })).filter((f) => f.label && f.value);
  const papers = list(args.papers).map((p) => ({ name: text(p.name, 120), have: p.have === true })).filter((p) => p.name);
  const dates = list(args.dates).map((d) => ({ what: text(d.what, 160), when: dated(d.when, 80) })).filter((d) => d.what && d.when);
  const laws = (Array.isArray(args.law_ids) ? args.law_ids : []).filter((id): id is string => typeof id === 'string' && knownLaws.has(id));
  const steps = (Array.isArray(args.next_steps) ? args.next_steps : []).map((s) => text(s, 240)).filter(Boolean).slice(0, 4);
  return {
    ...file,
    title: text(args.title, 80) || file.title,
    facts: upsert(file.facts, facts, (f) => f.label, 20),
    papers: upsert(file.papers, papers, (p) => p.name, 15),
    dates: upsert(file.dates, dates, (d) => d.what, 10),
    lawIds: [...new Set([...file.lawIds, ...laws])].slice(0, 8),
    nextSteps: steps.length ? steps : file.nextSteps,
  };
}

/** How many of the file's parts have something in them (the number on the phone's case file button). */
export function caseItemCount(file: CaseFile): number {
  return file.facts.length + file.papers.length + file.dates.length + file.lawIds.length + file.nextSteps.length + (file.application ? 1 : 0);
}

/** The case file as plain text, to copy and show to a lawyer or a legal aid office. */
export function caseFileText(file: CaseFile, lang: 'bn' | 'en', lawLabel: (id: string) => string): string {
  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const block = (title: string, rows: string[]) => (rows.length ? [`${title}\n${rows.map((r) => `- ${r}`).join('\n')}`] : []);
  return [
    file.title || t('কেস ফাইল', 'Case file'),
    ...block(t('যা হয়েছে', 'What happened'), file.facts.map((f) => `${f.label}: ${f.value}`)),
    ...block(t('তারিখ', 'Dates'), file.dates.map((d) => `${d.what}: ${d.when}`)),
    ...block(t('কাগজপত্র', 'Papers'), file.papers.map((p) => `${p.name} (${p.have ? t('আছে', 'have it') : t('লাগবে', 'still needed')})`)),
    ...block(t('আইন', 'Law'), file.lawIds.map(lawLabel)),
    ...block(t('এরপর যা করবেন', 'What to do next'), file.nextSteps),
    t('MyLaws এজেন্টের সাথে কথা বলে তৈরি। ব্যবহারের আগে সব তথ্য মিলিয়ে নিন।', 'Prepared in a talk with the MyLaws agent. Check every detail before you use it.'),
  ].join('\n\n');
}
