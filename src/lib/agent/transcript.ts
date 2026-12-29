/** The written conversation. Captions arrive in small pieces and sometimes late; these pure steps keep them in order. */
import type { Letter } from './letter';

export interface TalkEntry {
  id: number;
  who: 'you' | 'agent' | 'law';
  text: string;
  /** you: a paper they photographed, in words. text is what it is. */
  letter?: Letter;
  /** Still being spoken or written. */
  open?: boolean;
  /** law: the sections found, or null while searching. */
  lawIds?: string[] | null;
  /** agent: section numbers that match nothing the law search returned. */
  unmatched?: string[];
  /** agent: fees, time limits and numbers that match nothing it was given. */
  unsure?: string[];
  /** agent: the sections this answer rests on. */
  used?: string[];
}

export const MAX_ENTRIES = 200;
const nextId = (list: TalkEntry[]) => list.reduce((m, e) => Math.max(m, e.id), 0) + 1;
const cap = (list: TalkEntry[]) => (list.length > MAX_ENTRIES ? list.slice(-MAX_ENTRIES) : list);
function lastOpen(list: TalkEntry[], who: TalkEntry['who']): number {
  for (let i = list.length - 1; i >= 0; i--) if (list[i].who === who && list[i].open) return i;
  return -1;
}

/**
 * After a look at its tools the voice sometimes starts its sentence again ("আপনার দেওয়া তথ্যের  আপনার দেওয়া তথ্যের ভিত্তিতে"):
 * the broken start is left out. The app does the same in agent_text.dart.
 */
export const tidyCaption = (text: string): string =>
  text.replace(/মাই\s?লজ/g, 'MyLaws').replace(/(^|[।?!]\s*)(\S+(?:\s+\S+)+?)\s+\2(?=\s)/gu, '$1$2');

/** A piece of caption. The person's caption can arrive after the agent has begun answering: it goes above that answer. */
export function addCaption(list: TalkEntry[], who: 'you' | 'agent', piece: string): TalkEntry[] {
  if (!piece) return list;
  const i = lastOpen(list, who);
  const said = (text: string) => (who === 'agent' ? tidyCaption(text) : text);
  if (i >= 0) return list.map((e, k) => (k === i ? { ...e, text: said(e.text + (/[।?!]$/.test(e.text) && /^\p{L}/u.test(piece) ? ' ' : '') + piece) } : e));
  const entry: TalkEntry = { id: nextId(list), who, text: said(piece.trimStart()), open: true };
  const answer = who === 'you' ? lastOpen(list, 'agent') : -1;
  if (answer >= 0) return cap([...list.slice(0, answer), entry, ...list.slice(answer)]);
  return cap([...list, entry]);
}

export const addTyped = (list: TalkEntry[], text: string, letter?: Letter): TalkEntry[] => cap([...closeAll(list), { id: nextId(list), who: 'you', text, ...(letter ? { letter } : {}) }]);

/** Everything the person said, wrote or showed: the numbers and names in it are theirs to hear again. */
export const wordsOfPerson = (list: readonly TalkEntry[]): string[] => list.filter((e) => e.who === 'you').map((e) => (e.letter ? `${e.text} ${e.letter.text}` : e.text));

export function addLawSearch(list: TalkEntry[]): { list: TalkEntry[]; id: number } {
  const id = nextId(list);
  return { id, list: cap([...list.map((e) => (e.who === 'agent' ? { ...e, open: false } : e)), { id, who: 'law', text: '', lawIds: null }]) };
}

/** A look at the law before the answer that found nothing is no news: "hello" has no section. */
export const dropEntry = (list: TalkEntry[], id: number): TalkEntry[] => list.filter((e) => e.id !== id);

export const finishLawSearch = (list: TalkEntry[], id: number, lawIds: string[]): TalkEntry[] =>
  list.map((e) => (e.id === id ? { ...e, lawIds } : e));

/** The turn is over, or the person spoke over the agent. */
export function closeAll(list: TalkEntry[]): TalkEntry[] {
  return list.some((e) => e.open || e.lawIds === null)
    ? list.map((e) => ({ ...e, open: false, ...(e.lawIds === null ? { lawIds: [] } : {}) }))
    : list;
}
