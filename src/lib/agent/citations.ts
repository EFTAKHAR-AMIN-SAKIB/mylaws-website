/**
 * A last check on what the agent said: section numbers that are in none of the sections the law search returned.
 * Speech cannot be stopped before it is heard, so the screen says when a number could not be matched.
 */
import type { Provision } from '@/data/legal';

const toAscii = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const MENTION = /(?:ধারা|অনুচ্ছেদ|বিধি|sections?|articles?|rules?)\s*(?:নম্বর|নং|no\.?)?\s*(\d{1,4})/giu;
const MENTION_AFTER = /(\d{1,4})\s*(?:নম্বর|নং)?\s*(?:ধারা|অনুচ্ছেদ|বিধি)/giu;

function sectionNumbers(said: string): Set<string> {
  const text = toAscii(said.normalize('NFC'));
  return new Set([...text.matchAll(MENTION), ...text.matchAll(MENTION_AFTER)].map((m) => m[1]));
}

/** The found sections the agent named, for the case file. A number that two laws share is left out: it could be either. */
export function namedSections(said: string, found: ReadonlyArray<Provision>): string[] {
  return [...sectionNumbers(said)].flatMap((n) => {
    const fits = found.filter((p) => toAscii(p.section ?? '').match(/\d+/)?.[0] === n);
    return fits.length === 1 ? [fits[0].id] : [];
  });
}

export function unmatchedSections(said: string, found: ReadonlyArray<Provision>): string[] {
  const numbers = sectionNumbers(said);
  if (!numbers.size) return [];
  const known = new Set<string>();
  for (const p of found) {
    const all = toAscii([p.section, p.title.bn, p.title.en, p.quote, p.explanation.bn, p.explanation.en, p.caution?.bn, p.caution?.en].join(' '));
    for (const m of all.matchAll(/\d{1,4}/g)) known.add(m[0]);
  }
  return [...numbers].filter((n) => !known.has(n));
}
