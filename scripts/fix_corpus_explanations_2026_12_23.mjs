/**
 * Corpus explanation audit (2026-12-23). Every provision's title, explanation, caution and digest was read against
 * its own official text; entries that said something the section does not say are corrected here.
 *
 * 1. Cut text: four provisions held only part of their section.
 * 2. Entries labelled with two or more sections held the text of only one; the others are added from bdlaws.
 * 3. Wording: `data/corpus_explanation_fixes_2026_12_23.json` holds the corrections by provision id. `why` says what
 *    was wrong; every phrase in `check` must be in the official text. An empty `deadline` removes a deadline the
 *    section does not set.
 *
 * Everything changed here is marked auto_checked: a person has to review it before it is verified again.
 * Idempotent. Run: node scripts/fix_corpus_explanations_2026_12_23.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { getSection } from './bdlaws_section.mjs';

const FILE = path.join(process.cwd(), 'src/data/corpus/provisions.json');
const FIXES = path.join(process.cwd(), 'scripts/data/corpus_explanation_fixes_2026_12_23.json');
const provisions = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const TODAY = '2026-12-23';
const nfc = (s) => s.normalize('NFC');
const letters = (t) => nfc(t).replace(/[^\p{L}\p{M}\p{N}]/gu, '');
// bdlaws prints the conjunct ক্ষ of its old font as ৰ, a letter Bangla does not use.
const repairFont = (t) => t.replace(/ৰ/g, 'ক্ষ');

function setText(p, text) {
  if (p.originalText === text) return 0;
  p.originalText = text;
  p.retrievalDate = TODAY;
  p.reviewStatus = 'auto_checked';
  return 1;
}

/* 1. Cut text. */
let completed = 0;
for (const id of ['domestic-13', 'family-court-5', 'penal-464', 'labour-104']) {
  const p = byId.get(id);
  const text = repairFont((await getSection(p.sourceUrl)).text);
  if (!letters(text).startsWith(letters(p.originalText).slice(0, 25))) throw new Error(`${id}: the page does not open like the stored text`);
  if (letters(text).length < letters(p.originalText).length) throw new Error(`${id}: the page is shorter than the stored text`);
  completed += setText(p, text);
}

/* 2. The missing sections, in order; `before` goes ahead of the stored section. */
const act = (n, s) => `https://bdlaws.minlaw.gov.bd/act-${n}/section-${s}.html`;
const MORE = {
  'crpc-46b': { after: [act(75, 55084)] },
  'speedy-trib-6': { before: [act(896, 28089)] },
  'speedy-trib-14': { after: [act(896, 28115), act(896, 28116)] },
  'ata-18': { after: [act(1009, 39292)] },
  'ata-28': { after: [act(1009, 39283), act(1009, 39273)] },
  'mobile-court-6': { after: [act(1025, 40352)] },
  'mobile-court-8': { after: [act(1025, 40354)] },
  'spa-26': { after: [act(462, 11108)] },
  'explosive-4': { after: [act(87, 6362)] },
  'fire-4': { after: [act(900, 28272)] },
  'fire-19': { after: [act(900, 28276)] },
  'food-hoard-3': { after: [act(1438, 52079)] },
  'food-hoard-4': { after: [act(1438, 52086)] },
};
for (const [id, { before = [], after = [] }] of Object.entries(MORE)) {
  const p = byId.get(id);
  let text = p.originalText;
  const add = async (url, join) => {
    const section = repairFont((await getSection(url)).text);
    if (section.length < 40) throw new Error(`${id}: no text at ${url}`);
    if (!text.includes(section)) text = join(section);
  };
  for (const url of before) await add(url, (s) => `${s}\n\n${text}`);
  for (const url of after) await add(url, (s) => `${text}\n\n${s}`);
  completed += setText(p, text);
}

/* 3. Wording. */
const fixes = JSON.parse(fs.readFileSync(FIXES, 'utf8'));
for (const [id, f] of Object.entries(fixes)) {
  const p = byId.get(id);
  if (!p) throw new Error(`${id} is not in the corpus`);
  if (!f.check?.length) throw new Error(`${id}: no phrase to check`);
  for (const c of f.check) if (!nfc(p.originalText).includes(nfc(c))) throw new Error(`${id}: not in the official text: ${c}`);
  const digest = { ...p.modelDigest };
  if (f.bn) p.plainExplanation = { bn: f.bn, en: f.en };
  if (f.bn || f.digestBn || f.digestEn) {
    digest.coreRuleBn = f.digestBn || f.bn || digest.coreRuleBn;
    digest.coreRuleEn = f.digestEn || f.en || digest.coreRuleEn;
    if (digest.coreRuleBn.length > 400 || digest.coreRuleEn.length > 400) throw new Error(`${id}: digest over 400 characters`);
  }
  for (const k of ['deadline', 'forum', 'appliesWhen', 'bailable', 'cognizable']) {
    if (!(k in f)) continue;
    if (f[k] === '') delete digest[k];
    else digest[k] = f[k];
  }
  p.modelDigest = digest;
  if (f.title) p.title = f.title;
  if (f.caution) p.caution = f.caution;
  p.reviewStatus = 'auto_checked';
}

/* 4. Search words. The corrected wording dropped everyday words people search with; these put them on the section
 *    that is really about the question. */
const SEARCH = {
  'legalaid-16': ['free lawyer for poor people', 'cannot afford a lawyer', 'গরিব মানুষের বিনা খরচে আইনজীবী', 'gorib manusher free ukil'],
  'special-marriage-1872-2': ['legal conditions for a civil marriage', 'who can marry under the special marriage act'],
  'special-marriage-1872-10': ['witness declaration for a civil marriage', 'declaration requirements before marriage registrar'],
  'payment-settlement-24': ['unauthorised atm withdrawal', 'এটিএম থেকে টাকা তুলে নিয়েছে', 'atm theke taka tule nise'],
  'disability-32': ['bus e protibondhi seat', 'reserved seat for disabled in public bus'],
  'labour-94a': ['housing for disabled workers', 'প্রতিবন্ধী শ্রমিকের আবাসন'],
};
/** Section 94A is only about housing, so these led people with other questions to it. */
const NOT_ABOUT = { 'labour-94a': ['disabled workers facilities', 'ramp and accessibility', 'accessible workplace'] };
for (const [id, words] of Object.entries(SEARCH)) {
  const p = byId.get(id);
  p.keywords = [...new Set([...p.keywords, ...words])].filter((k) => !NOT_ABOUT[id]?.includes(k));
}

fs.writeFileSync(FILE, JSON.stringify(provisions, null, 2) + '\n', 'utf8');
console.log(`[explanation-fix] ${completed} official texts completed, ${Object.keys(fixes).length} entries corrected`);
