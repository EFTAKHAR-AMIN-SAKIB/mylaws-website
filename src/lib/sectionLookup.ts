/**
 * "What does section 999 of the Labour Act say?" names an exact section. When that section is not in
 * the verified corpus, the honest answer is that we do not have it: never an answer about some other
 * section that retrieval found nearby (audit 2026-12-21: section 999 got the unpaid-wages answer).
 *
 * Only acts named plainly are recognised; anything else goes through the normal answer.
 */
import { canonicalActs as acts, provisions, type Provision } from '../data/legal';

const ACT_ALIASES: Array<[RegExp, string]> = [
  [/\blabou?r\s+(?:act|law|code)\b|শ্রম\s*আইন/i, 'act_labour_2006'],
  [/\bpenal\s+code\b|দণ্ডবিধি|দন্ডবিধি/i, 'act_penal_code_1860'],
  [/\bcr\.?\s*p\.?\s*c\b|criminal\s+procedure|ফৌজদারি\s*কার্যবিধি/i, 'act_crpc_1898'],
  [/\bconstitution\b|সংবিধান/i, 'act_constitution_1972'],
  [/\bconsumers?['’]?\s*(?:right|rights)?\s*(?:protection)?\s+act\b|ভোক্তা[\s-]*অধিকার\s*সংরক্ষণ\s*আইন/i, 'act_consumer_2009'],
  [/\bcyber\s+protection\s+act\b|সাইবার\s*সুরক্ষা\s*আইন/i, 'act_cyber_protection_2026'],
  [/\bfamily\s+courts?\s+act\b|পারিবারিক\s*আদালত\s*আইন/i, 'act_family_courts_2023'],
  [/\bdomestic\s+violence\s+act\b|পারিবারিক\s*সহিংসতা[^।]{0,30}আইন/i, 'act_domestic_violence_2010'],
  [/\bdowry\s+(?:prohibition\s+)?act\b|যৌতুক\s*নিরোধ\s*আইন/i, 'act_dowry_2018'],
  [/\bevidence\s+act\b|সাক্ষ্য\s*আইন/i, 'act_evidence_1872'],
  [/\blegal\s+aid\s+(?:services\s+)?act\b|আইনগত\s*সহায়তা\s*প্রদান\s*আইন/i, 'act_legal_aid_2000'],
  [/\bmuslim\s+family\s+laws?\s+ordinance\b|\bmflo\b|মুসলিম\s*পারিবারিক\s*আইন\s*অধ্যাদেশ/i, 'act_mflo_1961'],
  [/\bpremises\s+rent\s+control\s+act\b|বাড়ি\s*ভাড়া\s*নিয়ন্ত্রণ\s*আইন/i, 'act_premises_rent_1991'],
  [/\bnari\s*o\s*shishu|women\s+and\s+children\s+repression|নারী\s*ও\s*শিশু\s*নির্যাতন\s*দমন\s*আইন/i, 'act_nari_o_shishu_2000'],
  [/\bland\s+crime\s+(?:prevention\s+)?(?:and\s+redress\s+)?act\b|ভূমি\s*অপরাধ\s*প্রতিরোধ/i, 'act_land_crime_2023'],
];

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
function asciiDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** "Section 108(1)–(2)" → "108", "Section 124A" → "124a", "Article 33" → "33". */
function sectionKey(p: Provision): string | null {
  const raw = asciiDigits(String(p.section || (p as { sectionNumber?: string }).sectionNumber || ''));
  const m = raw.match(/(\d+)\s*([A-Za-z])?(?![A-Za-z])/);
  return m ? `${m[1]}${(m[2] || '').toLowerCase()}` : null;
}

export interface SectionRequest {
  actId: string;
  actName: { en: string; bn: string };
  officialUrl?: string;
  section: string; // e.g. "999", "124a"
  kind: 'section' | 'article';
}

/** The exact section an act-and-number question names, or null when the question names none. */
export function parseSectionRequest(text: string): SectionRequest | null {
  const t = asciiDigits(text.normalize('NFC'));
  const m =
    t.match(/\b(section|sec\.?|s\.|article|art\.?)\s*(\d{1,4})\s*([A-Za-z])?(?![A-Za-z\d])/i) ||
    t.match(/(ধারা|অনুচ্ছেদ)\s*(\d{1,4})\s*(?:(ক|খ|গ)(?![\u0980-\u09FF]))?/);
  if (!m) return null;
  const kindWord = m[1].toLowerCase();
  const kind: 'section' | 'article' = /^(article|art|অনুচ্ছেদ)/.test(kindWord) ? 'article' : 'section';
  const letterMap: Record<string, string> = { ক: 'a', খ: 'b', গ: 'c' };
  const letter = m[3] ? (letterMap[m[3]] || m[3]).toLowerCase() : '';
  const alias = ACT_ALIASES.find(([re]) => re.test(t));
  const actId = alias ? alias[1] : kind === 'article' ? 'act_constitution_1972' : null;
  if (!actId) return null;
  const act = acts.find((a) => a.id === actId);
  if (!act) return null;
  return {
    actId,
    actName: act.name,
    officialUrl: act.officialUrl,
    section: `${m[2]}${letter}`,
    kind,
  };
}

/** The corpus provisions for the named section (empty when the corpus does not hold it). */
export function provisionsForSection(req: SectionRequest): Provision[] {
  return provisions.filter((p) => p.actId === req.actId && sectionKey(p) === req.section);
}

/** A named section that the verified corpus does not hold. */
export function missingSectionRequest(text: string): SectionRequest | null {
  const req = parseSectionRequest(text);
  if (!req) return null;
  return provisionsForSection(req).length === 0 ? req : null;
}
