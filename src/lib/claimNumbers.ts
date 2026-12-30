/**
 * Claim-level grounding for model answers ("zero-hallucination" guard).
 *
 * The citation check in meta.ts only proves that a model cited IDs we gave it. It cannot
 * see a model that cites a real section and then invents the deadline, the fine, the
 * section number or the helpline. This module closes that gap: every legally meaningful
 * number in the answer (section/article numbers, deadlines, prison terms, money amounts,
 * percentages, phone/helpline numbers, act years) must appear in the context we supplied
 * (retrieved provisions + curated guidance + the verified helpline directory). If one does
 * not, the answer is rejected and the pipeline fails over to the next provider or to the
 * deterministic, pre-verified workflow.
 *
 * Works for Bangla and English, Bangla or ASCII digits, and Bangla/English number words
 * (e.g. "৩০ (ত্রিশ) দিন", "three years", "পঞ্চাশ হাজার টাকা", "1.5 crore").
 *
 * This file never loads the law corpus, so the browser may use it. Server code uses grounding.ts, which also knows
 * the year of every act.
 */
import type { Provision } from '../data/legal';
import { verifiedOffices } from '../data/offices';

const BN_DIGIT_START = 0x09e6;

/** Converts Bangla digits to ASCII and removes thousands separators inside numbers. */
export function normalizeDigits(text: string): string {
  return text
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - BN_DIGIT_START))
    .replace(/(\d),(?=\d{2,3}\b)/g, '$1');
}

const NUMBER_WORD_PAIRS: Array<[string, number]> = [
  // English
  ['one', 1], ['two', 2], ['three', 3], ['four', 4], ['five', 5], ['six', 6], ['seven', 7], ['eight', 8],
  ['nine', 9], ['ten', 10], ['eleven', 11], ['twelve', 12], ['thirteen', 13], ['fourteen', 14],
  ['fifteen', 15], ['sixteen', 16], ['seventeen', 17], ['eighteen', 18], ['nineteen', 19], ['twenty', 20],
  ['thirty', 30], ['forty', 40], ['fifty', 50], ['sixty', 60], ['seventy', 70], ['eighty', 80], ['ninety', 90],
  // Bangla (common statutory spellings, incl. sadhu-bhasha variants)
  ['এক', 1], ['দুই', 2], ['দু', 2], ['তিন', 3], ['চার', 4], ['পাঁচ', 5], ['ছয়', 6], ['ছয়', 6], ['সাত', 7],
  ['আট', 8], ['নয়', 9], ['দশ', 10], ['এগার', 11], ['এগারো', 11], ['বার', 12], ['বারো', 12], ['তের', 13],
  ['তেরো', 13], ['চৌদ্দ', 14], ['পনের', 15], ['পনেরো', 15], ['ষোল', 16], ['ষোলো', 16], ['সতের', 17],
  ['সতেরো', 17], ['আঠার', 18], ['আঠারো', 18], ['উনিশ', 19], ['বিশ', 20], ['কুড়ি', 20], ['একুশ', 21],
  ['বাইশ', 22], ['চব্বিশ', 24], ['পঁচিশ', 25], ['ত্রিশ', 30], ['তিরিশ', 30], ['পঁয়ত্রিশ', 35],
  ['চল্লিশ', 40], ['পঁয়তাল্লিশ', 45], ['পঞ্চাশ', 50], ['ষাট', 60], ['সত্তর', 70], ['পঁচাত্তর', 75],
  ['আশি', 80], ['নব্বই', 90], ['নব্বুই', 90],
];

// Bangla "য়" can be one code point (U+09DF) or two (U+09AF U+09BC); register both forms.
const NUMBER_WORDS: Record<string, number> = {};
for (const [w, v] of NUMBER_WORD_PAIRS) {
  NUMBER_WORDS[w] = v;
  NUMBER_WORDS[w.normalize('NFC')] = v;
  NUMBER_WORDS[w.normalize('NFD')] = v;
  NUMBER_WORDS[w.replace(/\u09AF\u09BC/g, '\u09DF')] = v;
  NUMBER_WORDS[w.replace(/\u09DF/g, '\u09AF\u09BC')] = v;
}

const MULTIPLIERS: Record<string, number> = {
  hundred: 100, thousand: 1_000, lakh: 100_000, lakhs: 100_000, lac: 100_000, lacs: 100_000,
  million: 1_000_000, crore: 10_000_000, crores: 10_000_000, cr: 10_000_000,
  'শত': 100, 'শ': 100, 'হাজার': 1_000, 'লক্ষ': 100_000, 'লাখ': 100_000, 'কোটি': 10_000_000,
};

const WORD_SPLIT = /[\s,.;:()\[\]{}"'“”‘’!?৷।\-–—/]+/u;

function stripBnSuffix(word: string): string {
  // "দিনের", "বছরের", "হাজারের", "টাকার" → base form for number-word / multiplier lookup
  return word.replace(/(?:টি|টা|জন|ের|এর|র|ে|য়|য়|তম)$/u, '');
}

export function wordValue(raw: string): number | undefined {
  const w = raw.toLowerCase();
  if (NUMBER_WORDS[w] !== undefined) return NUMBER_WORDS[w];
  const s = stripBnSuffix(raw);
  return NUMBER_WORDS[s];
}

function multiplierValue(raw: string): number | undefined {
  const w = raw.toLowerCase();
  if (MULTIPLIERS[w] !== undefined) return MULTIPLIERS[w];
  return MULTIPLIERS[stripBnSuffix(raw)];
}

/** Every numeric value a text "supports": raw numerals, numerals × multiplier, and number words. */
export function collectNumbers(text: string): Set<number> {
  const out = new Set<number>();
  if (!text) return out;
  const t = normalizeDigits(text);

  const numWithMult = /(\d+(?:\.\d+)?)\s*([A-Za-zঀ-৿]+)?/gu;
  let m: RegExpExecArray | null;
  while ((m = numWithMult.exec(t)) !== null) {
    const base = Number(m[1]);
    if (!Number.isFinite(base)) continue;
    // "(৩)" / "(2)" alone in parentheses is a sub-section or list marker, not a quantity the source
    // states: it must not let "pay within 3 days" pass as grounded.
    if (t[m.index - 1] === '(' && t[m.index + m[1].length] === ')') continue;
    out.add(base);
    if (m[2]) {
      const mult = multiplierValue(m[2]);
      if (mult) out.add(Math.round(base * mult));
    }
  }

  const words = t.split(WORD_SPLIT).filter(Boolean);
  for (let i = 0; i < words.length; i += 1) {
    const v = wordValue(words[i]);
    if (v === undefined) continue;
    out.add(v);
    const next = words[i + 1];
    const mult = next ? multiplierValue(next) : undefined;
    if (mult) out.add(v * mult);
  }
  return out;
}

const UNIT_PATTERN =
  '(?:working\\s*days?|days?|weeks?|months?|years?|yrs?|hours?|hrs?|minutes?|taka|tk\\.?|bdt|lakhs?|lacs?|crores?|cr|thousand|percent|%|times|bighas?|workers?|' +
  'কার্যদিবস|কর্মদিবস|দিন|সপ্তাহ|মাস|বছর|বৎসর|ঘণ্টা|ঘন্টা|মিনিট|টাকা|লক্ষ|লাখ|কোটি|হাজার|শতাংশ|শতকরা|গুণ|বিঘা|শ্রমিক)';

const SECTION_BEFORE =
  /(?:\b(?:sections?|secs?\.?|ss?\.|articles?|arts?\.?|rules?|order)\s*|(?:ধারা|ধারার|ধারায়|ধারায়|অনুচ্ছেদ|অনুচ্ছেদের|বিধি)\s*)(\d+[A-Za-z]?)/giu;
const SECTION_AFTER = /(\d+[A-Za-z]?)\s*(?:নং|নম্বর)?\s*(?:ধারা|অনুচ্ছেদ)/gu;
const QUANTITY = new RegExp(`(?:৳\\s*)?(\\d+(?:\\.\\d+)?)\\s*(?:\\(?[^\\d\\s)]{0,12}\\)?\\s*)?${UNIT_PATTERN}`, 'giu');
const STANDALONE_LONG = /(?<![\d.])(\d{3,6})(?!\d|\.\d)/g;
/**
 * Phone-like numbers: 7+ digits in a row, or a Bangladeshi number written with spaces or dashes
 * ("01712-345678", "+880 1712 345678"). A phone number is a claim like any other: it must be in the
 * supplied sources or the verified office directory.
 */
const PHONE_LIKE = /(?<![\d.])(?:\+?880[\s-]?1\d{3}[\s-]?\d{6}|01\d{3}[\s-]\d{6}|\d{7,15})(?!\d|\.\d)/g;

/** Digits only, with the Bangladesh country code folded into the national form (+8801… → 01…). */
function phoneKey(raw: string): string {
  const d = raw.replace(/\D/g, '');
  return d.startsWith('880') && d.length >= 13 ? `0${d.slice(3)}` : d;
}

function phoneKeys(text: string): Set<string> {
  const out = new Set<string>();
  const t = normalizeDigits(text || '');
  PHONE_LIKE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = PHONE_LIKE.exec(t)) !== null) out.add(phoneKey(m[0]));
  return out;
}

let cachedDirectoryPhones: Set<string> | null = null;
function directoryPhones(): Set<string> {
  if (cachedDirectoryPhones) return cachedDirectoryPhones;
  const s = new Set<string>();
  for (const o of verifiedOffices) for (const k of phoneKeys(`${o.phone || ''} ${o.notes?.en || ''}`)) s.add(k);
  cachedDirectoryPhones = s;
  return s;
}

export interface UngroundedClaim {
  kind: 'section' | 'quantity' | 'number';
  value: string;
}

/**
 * Company helplines checked on the company's own contact page. A model may state one only in a sentence that
 * names that company. bKash: bkash.com/en/help/contact-us (2026-12-23).
 */
export const PROVIDER_HELPLINES = [{ number: 16247, name: 'bKash', mentions: /\bbkash\b|বিকাশ/iu }] as const;

/** Prompt lines for the companies this question names (empty when none). */
export function providerHelplineGuidance(question: string): string[] {
  return PROVIDER_HELPLINES.filter((p) => p.mentions.test(question)).map(
    (p) => `   - The official ${p.name} helpline is ${p.number}. You may give it, always naming ${p.name} in the same sentence. Give no other company number.`
  );
}

let cachedHelplines: Set<number> | null = null;

/** Verified phone/helpline numbers from the office directory (the only phone numbers a model may state freely). */
export function verifiedHelplineNumbers(): Set<number> {
  if (cachedHelplines) return cachedHelplines;
  const s = new Set<number>([999]);
  for (const o of verifiedOffices) {
    for (const n of collectNumbers(`${o.phone || ''} ${o.notes?.en || ''}`)) s.add(n);
  }
  cachedHelplines = s;
  return s;
}

/** Text of a provision that the model was allowed to see. */
export function provisionGroundingText(p: Provision): string {
  return [
    p.section,
    p.act?.en,
    p.act?.bn,
    p.title?.en,
    p.title?.bn,
    p.quote,
    p.explanation?.en,
    p.explanation?.bn,
    p.caution?.en,
    p.caution?.bn,
    p.modelDigest?.coreRuleEn,
    p.modelDigest?.coreRuleBn,
    p.modelDigest?.deadline,
    p.modelDigest?.forum,
  ]
    .filter(Boolean)
    .join(' \n ');
}

type FactUnit = 'money' | 'day' | 'week' | 'month' | 'year' | null;

function factUnit(quantity: string): FactUnit {
  if (/taka|tk|bdt|৳|lakh|lac|crore|thousand|টাকা|হাজার|লক্ষ|লাখ|কোটি/i.test(quantity)) return 'money';
  if (/week|সপ্তাহ/i.test(quantity)) return 'week';
  if (/month|মাস/i.test(quantity)) return 'month';
  if (/year|yr|বছর|বৎসর/i.test(quantity)) return 'year';
  if (/working|কার্য|কর্ম/i.test(quantity)) return null;
  if (/day|দিন/i.test(quantity)) return 'day';
  return null;
}

/** "20,000 taka" and "২০ হাজার টাকা" give the same key; null when the unit is not a money amount or a time. */
function factKey(quantity: string): string | null {
  const unit = factUnit(quantity);
  const values = [...collectNumbers(quantity)];
  return unit && values.length > 0 ? `${unit}:${Math.max(...values)}` : null;
}

function userFactKeys(userTexts: string[]): Set<string> {
  const out = new Set<string>();
  for (const t of userTexts) {
    for (const m of normalizeDigits(t || '').matchAll(QUANTITY)) {
      const key = factKey(m[0]);
      if (key) out.add(key);
    }
  }
  return out;
}

// Wording that turns an amount into a penalty, fee, entitlement or limit, and wording that turns a period into a rule.
const AMOUNT_RULE =
  /\b(?:fine[ds]?|penalt\w*|punish\w*|jail|prison\w*|imprison\w*|fees?|up\s*to|at\s*(?:most|least)|maximum|minimum|limit|compensation|entitled)\b|জরিমানা|অর্থদণ্ড|দণ্ডে|দণ্ডনীয়|কারাদণ্ড|শাস্তি|সাজা|জেল|(?:^|\s)ফি(?:\s|$)|অনধিক|সর্বোচ্চ|সর্বনিম্ন|ন্যূনতম|ক্ষতিপূরণ|পর্যন্ত/iu;
const PERIOD_RULE =
  /\b(?:within|deadline|must|sections?|articles?|acts?|law|notice|before|after|every|per)\b|মধ্যে|ভেতর|ভিতর|সময়সীমা|মেয়াদ|ধারা|অনুচ্ছেদ|আইন|বিধি|নোটিশ|আগে|পরে|প্রতি/iu;

const AMOUNT_RULE_NFC = new RegExp(AMOUNT_RULE.source.normalize('NFC'), 'iu');
const PERIOD_RULE_NFC = new RegExp(PERIOD_RULE.source.normalize('NFC'), 'iu');

// A time limit written in a paper the person showed may be repeated as the paper's, but not as what the law says.
const NAMES_LAW = /ধারা|অনুচ্ছেদ|বিধি|আইন(?!ি|জীবী)|\b(?:law|sections?|articles?|acts?)\b/iu;
const NAMES_LAW_NFC = new RegExp(NAMES_LAW.source.normalize('NFC'), 'iu');

/** Like factKey, for a time limit as papers write it: "৭ (সাত) কর্মদিবস" too. */
const paperKey = (quantity: string): string | null => factKey(quantity) ?? (/working|কার্য|কর্ম/i.test(quantity) ? `workday:${Math.max(...collectNumbers(quantity))}` : null);
const paperKeys = (papers: string[]): Set<string | null> =>
  new Set(papers.flatMap((p) => [...normalizeDigits(p.replace(/\s*\([^)\n]{1,60}\)/g, '')).matchAll(QUANTITY)].map((m) => paperKey(m[0]))));

/** The sentence of `text` around `at` (a full stop inside a number does not end it). */
function sentenceAround(text: string, at: number): string {
  let start = 0;
  for (const m of text.matchAll(/[।?!\n]|\.(?=\s|$)/gu)) {
    if (m.index >= at) return text.slice(start, m.index);
    start = m.index + 1;
  }
  return text.slice(start);
}

/**
 * Returns the numeric claims in `answer` that are not supported by `groundingTexts`.
 * An empty array means every legal number in the answer is traceable to supplied context.
 *
 * `userTexts` are the citizen's own messages. The answer may repeat an amount or a period they gave ("the
 * 20,000 taka you lost", "3 months of unpaid salary"), but only as their fact: never in a sentence that states
 * a penalty, fee or limit, and a period never in a sentence about the law or a deadline.
 * `papers` are the words of papers they showed: a time limit in one may be repeated as a deadline, but not as the law's.
 */
export function ungroundedClaims(
  answer: string,
  groundingTexts: string[],
  userTexts: string[],
  years: ReadonlySet<number>,
  papers: string[] = []
): UngroundedClaim[] {
  const text = normalizeDigits(answer || '');
  if (!text.trim()) return [];

  const supported = new Set<number>();
  for (const g of groundingTexts) for (const n of collectNumbers(g)) supported.add(n);
  const ownFacts = userFactKeys(userTexts);
  const inPapers = paperKeys(papers);
  const isOwnFact = (quantity: string, index: number): boolean => {
    if (inPapers.size) {
      const around = sentenceAround(text, index).normalize('NFC');
      const key = paperKey(quantity);
      if (key && inPapers.has(key) && !AMOUNT_RULE_NFC.test(around) && !NAMES_LAW_NFC.test(around)) return true;
    }
    const key = factKey(quantity);
    if (!key || !ownFacts.has(key)) return false;
    const sentence = sentenceAround(text, index).normalize('NFC');
    if (AMOUNT_RULE_NFC.test(sentence)) return false;
    return key.startsWith('money:') || !PERIOD_RULE_NFC.test(sentence);
  };
  const helplines = verifiedHelplineNumbers();
  const thisYear = new Date().getFullYear();

  const out: UngroundedClaim[] = [];
  const seen = new Set<string>();
  const push = (kind: UngroundedClaim['kind'], value: string) => {
    const key = `${kind}:${value}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ kind, value });
    }
  };

  const consumed: Array<[number, number]> = [];
  const markConsumed = (start: number, len: number) => consumed.push([start, start + len]);
  const isConsumed = (idx: number) => consumed.some(([a, b]) => idx >= a && idx < b);

  // Phone-like numbers first, so their digit groups are not read as sections or quantities.
  const sourcePhones = new Set<string>();
  for (const g of groundingTexts) for (const k of phoneKeys(g)) sourcePhones.add(k);
  PHONE_LIKE.lastIndex = 0;
  let ph: RegExpExecArray | null;
  while ((ph = PHONE_LIKE.exec(text)) !== null) {
    markConsumed(ph.index, ph[0].length);
    const key = phoneKey(ph[0]);
    const asNumber = /^\d+$/.test(ph[0]) ? Number(ph[0]) : NaN;
    if (sourcePhones.has(key) || directoryPhones().has(key) || supported.has(asNumber)) continue;
    push('number', ph[0].trim());
  }

  for (const re of [SECTION_BEFORE, SECTION_AFTER]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      markConsumed(m.index, m[0].length);
      const num = Number((m[1].match(/^\d+/) || ['NaN'])[0]);
      if (!supported.has(num)) push('section', m[1]);
    }
  }

  QUANTITY.lastIndex = 0;
  let q: RegExpExecArray | null;
  while ((q = QUANTITY.exec(text)) !== null) {
    if (isConsumed(q.index)) continue;
    markConsumed(q.index, q[0].length);
    const raw = q[0];
    const base = Number(q[1]);
    const values = collectNumbers(raw);
    values.add(base);
    const ok = [...values].some((v) => supported.has(v));
    if (!ok && !isOwnFact(raw, q.index)) push('quantity', raw.trim());
  }

  STANDALONE_LONG.lastIndex = 0;
  let s: RegExpExecArray | null;
  while ((s = STANDALONE_LONG.exec(text)) !== null) {
    if (isConsumed(s.index)) continue;
    const n = Number(s[1]);
    if (supported.has(n) || helplines.has(n)) continue;
    if (PROVIDER_HELPLINES.some((p) => p.number === n && p.mentions.test(sentenceAround(text, s!.index)))) continue;
    if (n >= 1800 && n <= thisYear + 1 && (years.has(n) || n >= thisYear - 1)) continue;
    push('number', s[1]);
  }

  return out;
}
