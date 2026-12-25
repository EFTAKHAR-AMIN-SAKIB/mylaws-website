/** The written conversation. Captions arrive in small pieces and sometimes late; these pure steps keep them in order. */
export interface TalkEntry {
  id: number;
  who: 'you' | 'agent' | 'law';
  text: string;
  /** Still being spoken or written. */
  open?: boolean;
  /** law: the sections found, or null while searching. */
  lawIds?: string[] | null;
  /** agent: section numbers that match nothing the law search returned. */
  unmatched?: string[];
}

export const MAX_ENTRIES = 200;
const nextId = (list: TalkEntry[]) => list.reduce((m, e) => Math.max(m, e.id), 0) + 1;
const cap = (list: TalkEntry[]) => (list.length > MAX_ENTRIES ? list.slice(-MAX_ENTRIES) : list);
function lastOpen(list: TalkEntry[], who: TalkEntry['who']): number {
  for (let i = list.length - 1; i >= 0; i--) if (list[i].who === who && list[i].open) return i;
  return -1;
}

/** A piece of caption. The person's caption can arrive after the agent has begun answering: it goes above that answer. */
export function addCaption(list: TalkEntry[], who: 'you' | 'agent', piece: string): TalkEntry[] {
  if (!piece) return list;
  const i = lastOpen(list, who);
  if (i >= 0) return list.map((e, k) => (k === i ? { ...e, text: e.text + (/[।?!]$/.test(e.text) && /^\p{L}/u.test(piece) ? ' ' : '') + piece } : e));
  const entry: TalkEntry = { id: nextId(list), who, text: piece.trimStart(), open: true };
  const answer = who === 'you' ? lastOpen(list, 'agent') : -1;
  if (answer >= 0) return cap([...list.slice(0, answer), entry, ...list.slice(answer)]);
  return cap([...list, entry]);
}

export const addTyped = (list: TalkEntry[], text: string): TalkEntry[] => cap([...closeAll(list), { id: nextId(list), who: 'you', text }]);

export function addLawSearch(list: TalkEntry[]): { list: TalkEntry[]; id: number } {
  const id = nextId(list);
  return { id, list: cap([...list.map((e) => (e.who === 'agent' ? { ...e, open: false } : e)), { id, who: 'law', text: '', lawIds: null }]) };
}

export const finishLawSearch = (list: TalkEntry[], id: number, lawIds: string[]): TalkEntry[] =>
  list.map((e) => (e.id === id ? { ...e, lawIds } : e));

/** The turn is over, or the person spoke over the agent. */
export function closeAll(list: TalkEntry[]): TalkEntry[] {
  return list.some((e) => e.open || e.lawIds === null)
    ? list.map((e) => ({ ...e, open: false, ...(e.lawIds === null ? { lawIds: [] } : {}) }))
    : list;
}
