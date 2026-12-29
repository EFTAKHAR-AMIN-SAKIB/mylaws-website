/**
 * A last check on what the agent said: section numbers that are in none of the sections the law search returned.
 * Speech cannot be stopped before it is heard, so the screen says when a number could not be matched.
 */
import type { Provision } from '@/data/legal';

const toAscii = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
// Not the end of a longer word: দণ্ডবিধি ১৮৬০ is the Penal Code and its year, not rule 1860.
const MENTION = /(?<![\p{L}\p{M}])(?:ধারা|অনুচ্ছেদ|বিধি|sections?|articles?|rules?)\s*(?:নম্বর|নং|no\.?)?\s*(\d{1,4})/giu;
const MENTION_AFTER = /(?<!\d)(\d{1,4})\s*(?:নম্বর|নং)?\s*(?:ধারা|অনুচ্ছেদ|বিধি)/giu;

function sectionNumbers(said: string): Set<string> {
  const text = toAscii(said.normalize('NFC'));
  return new Set([...text.matchAll(MENTION), ...text.matchAll(MENTION_AFTER)].map((m) => m[1]).filter((n) => +n < 1800 || +n > 2100));
}

/** The found sections the agent named, for the case file. A number that two laws share is left out: it could be either. */
export function namedSections(said: string, found: ReadonlyArray<Provision>): string[] {
  return [...sectionNumbers(said)].flatMap((n) => {
    const fits = found.filter((p) => toAscii(p.section ?? '').match(/\d+/)?.[0] === n);
    return fits.length === 1 ? [fits[0].id] : [];
  });
}

const plainAct = (s: string) => s.normalize('NFC').toLowerCase().replace(/\(.*?\)/g, ' ').split(',')[0].replace(/^(?:the|bangladesh|বাংলাদেশ)\s+/, '').replace(/\s+/g, ' ').trim();

/**
 * The found sections an answer rests on: those it named by number, and for a law it named without a number, the best
 * match from that law. latest: the last search's sections, best first.
 */
export function usedSections(said: string, found: ReadonlyArray<Provision>, latest: readonly string[]): string[] {
  const named = namedSections(said, found);
  const text = said.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');
  const acts = new Set(found.filter((p) => named.includes(p.id)).map((p) => p.actId));
  for (const id of latest) {
    const p = found.find((x) => x.id === id);
    if (!p || acts.has(p.actId)) continue;
    if ([p.act?.bn, p.act?.en].some((n) => n && plainAct(n).length > 5 && text.includes(plainAct(n)))) {
      acts.add(p.actId);
      named.push(id);
    }
  }
  return [...new Set(named)];
}

/** "I did not find section 999" is not a claim about section 999. "Under section 99 they cannot dismiss you" is one. */
const NOT_FOUND =
  /পাইনি|পাওয়া যায়নি|পাচ্ছি না|(?:ধারা|অনুচ্ছেদ|বিধি)\s+(?:বলে\s+)?(?:কিছু\s+|কোনো কিছু\s+)?(?:নেই|নাই)|(?:\bnot|n't|\bcannot) (?:find|have|contain)\b|\b(?:there is|has) no\b/iu;
const NOT_FOUND_NFC = new RegExp(NOT_FOUND.source.normalize('NFC'), 'iu');

export function unmatchedSections(all: string, found: ReadonlyArray<Provision>): string[] {
  const said = all.normalize('NFC').split(/(?<=[।?!\n])/u).filter((s) => !NOT_FOUND_NFC.test(s)).join(' ');
  const numbers = sectionNumbers(said);
  if (!numbers.size) return [];
  const known = new Set<string>();
  for (const p of found) {
    const all = toAscii([p.section, p.title.bn, p.title.en, p.quote, p.explanation.bn, p.explanation.en, p.caution?.bn, p.caution?.en].join(' '));
    for (const m of all.matchAll(/\d{1,4}/g)) known.add(m[0]);
  }
  return [...numbers].filter((n) => !known.has(n));
}
