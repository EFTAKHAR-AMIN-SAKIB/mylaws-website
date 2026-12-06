#!/usr/bin/env node
/**
 * Replaces a provision's originalText with the official text of its bdlaws section page, exactly as
 * scripts/bdlaws_section.mjs reads it, and applies the hand-written field updates listed for it in
 * docs/corpus_review/official_text_fixes.json (explanations and digest must say what the official
 * text says: grounding accepts numbers from them).
 *
 * Each fix entry: { id, url, reason, set?: { "plainExplanation": {...}, "modelDigest": {...}, ... },
 *                   unset?: ["modelDigest.deadline"] }
 * For each entry the script:
 *   - fetches the section (cached), refuses if the page has no section body;
 *   - checks that every number in the new explanation/caution/digest appears in the official text
 *     (digits or Bangla/English number words), and refuses the whole run otherwise;
 *   - sets originalText, sourceUrl, retrievalDate (today), reviewStatus "verified";
 *   - records { id, url, retrievedAt, officialTextSha256, reason } in the fixes file's "applied" log.
 *
 * Run: node scripts/apply_official_text.mjs [--dry-run] [--only=id1,id2]   then node scripts/compile_release.mjs
 * --only applies just those fixes, so a later fix does not re-date every earlier one.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getSection } from './bdlaws_section.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const provisionsPath = path.join(root, 'src/data/corpus/provisions.json');
const fixesPath = path.join(root, 'docs/corpus_review/official_text_fixes.json');
const dryRun = process.argv.includes('--dry-run');
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',').filter(Boolean)) : null;
const today = new Date().toISOString().slice(0, 10);

const WORDS = {
  // Bangla number words used in statutes (subset that appears in the corpus).
  'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10,
  'এগার': 11, 'বার': 12, 'তের': 13, 'চৌদ্দ': 14, 'পনের': 15, 'ষোল': 16, 'বিশ': 20, 'পঁচিশ': 25,
  'আঠার': 18, 'আঠারো': 18, 'ত্রিশ': 30, 'চল্লিশ': 40, 'পঁয়তাল্লিশ': 45, 'আটচল্লিশ': 48, 'পঞ্চাশ': 50,
  'ছাপ্পান্ন': 56, 'ষাট': 60, 'নব্বই': 90, 'একশত': 100, 'একশত বিশ': 120, 'একশত পঞ্চাশ': 150, 'এক বৎসর': 1, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6,
  'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'fourteen': 14, 'fifteen': 15, 'eighteen': 18,
  'nineteen': 19, 'উনিশ': 19, 'thirty': 30,
  'sixty': 60, 'ninety': 90,
};

const MULT = {
  hundred: 100, thousand: 1000, lakh: 100000, lakhs: 100000, crore: 10000000, crores: 10000000,
  'শত': 100, 'হাজার': 1000, 'লক্ষ': 100000, 'লাখ': 100000, 'কোটি': 10000000,
};
const MULT_PATTERN = Object.keys(MULT).join('|');

// "য়" is stored either as one code point (U+09DF) or as য + nukta (U+09AF U+09BC); compare one form.
const oneYa = (s) => String(s).normalize('NFC').replace(/য়/g, 'য়');

function numbersIn(text) {
  // Bangla digits to ASCII, and "50,000" to "50000" (grounding's normalizeDigits does the same).
  const t = oneYa(
    String(text || '')
      .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
      .replace(/(\d),(?=\d)/g, '$1'),
  );
  const out = new Set((t.match(/\d+(?:\.\d+)?/g) || []).map(Number));
  // Whole words only ("ten" must not match "written").
  for (const [w, n] of Object.entries(WORDS)) {
    if (new RegExp(`(^|[^\\p{L}\\p{M}])${oneYa(w)}(?=$|[^\\p{L}\\p{M}])`, 'iu').test(t)) out.add(n);
    // "one thousand", "পঞ্চাশ হাজার": a number word followed by a multiplier, as grounding reads it.
    const withMult = new RegExp(`(^|[^\\p{L}\\p{M}])${oneYa(w)}\\)?\\s+(${MULT_PATTERN})(?=$|[^\\p{L}\\p{M}])`, 'giu');
    for (const m of t.matchAll(withMult)) out.add(n * MULT[m[2].toLowerCase()]);
  }
  // "১ (এক) লক্ষ": a number, an optional word in brackets, then a multiplier.
  for (const m of t.matchAll(new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(?:\\([^)]{1,20}\\)\\s*)?(${MULT_PATTERN})(?=$|[^\\p{L}\\p{M}])`, 'giu'))) {
    out.add(Math.round(Number(m[1]) * MULT[m[2].toLowerCase()]));
  }
  return out;
}

function collectStrings(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectStrings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => collectStrings(x, out));
  return out;
}

const ALWAYS_GROUNDED = new Set([
  999,
  ...JSON.parse(fs.readFileSync(path.join(root, 'src/data/corpus/acts.json'), 'utf8'))
    .map((a) => a.year)
    .filter((y) => Number.isFinite(y)),
  ...[...fs.readFileSync(path.join(root, 'src/data/offices.ts'), 'utf8').matchAll(/phone: '(\d+)'/g)].map((m) => Number(m[1])),
]);

const fixes = JSON.parse(fs.readFileSync(fixesPath, 'utf8'));
const provisions = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const problems = [];
const applied = [];

for (const fix of fixes.fixes) {
  if (only && !only.has(fix.id)) continue;
  const p = byId.get(fix.id);
  if (!p) {
    problems.push(`${fix.id}: not in the corpus`);
    continue;
  }
  const s = await getSection(fix.url);
  if (!s.text) {
    problems.push(`${fix.id}: empty section body`);
    continue;
  }
  if (fix.expectHeading && !s.heading.normalize('NFC').includes(fix.expectHeading.normalize('NFC'))) {
    problems.push(`${fix.id}: page heading "${s.heading}" does not contain "${fix.expectHeading}"`);
    continue;
  }
  // A provision that covers one clause of a long section (e.g. one definition in section 2) keeps
  // only that clause: the exact official substring from clause.start up to (not including) clause.end.
  if (fix.clause) {
    const from = s.text.indexOf(fix.clause.start);
    const to = fix.clause.end ? s.text.indexOf(fix.clause.end, from + 1) : s.text.length;
    if (from < 0 || to < 0 || s.text.indexOf(fix.clause.start, from + 1) >= 0) {
      problems.push(`${fix.id}: clause markers not found exactly once in the official text`);
      continue;
    }
    s.text = s.text.slice(from, to).trim();
  }
  const official = numbersIn(s.text);
  // Section and sub-section numbers that the text refers to are allowed too ("ধারা ২৩(২)").
  for (const ref of fix.allowNumbers || []) official.add(ref);
  for (const str of collectStrings(fix.set || {})) {
    for (const n of numbersIn(str)) {
      if (!official.has(n) && !ALWAYS_GROUNDED.has(n)) problems.push(`${fix.id}: number ${n} in the new wording is not in the official text: "${str.slice(0, 90)}"`);
    }
  }
  const before = JSON.stringify(p);
  p.originalText = s.text;
  p.originalLanguage = /[ঀ-৿]/.test(s.text) ? 'bn' : 'en';
  p.sourceUrl = fix.url;
  p.retrievalDate = today;
  p.reviewStatus = 'verified';
  for (const [key, value] of Object.entries(fix.set || {})) {
    if (key === 'modelDigest') p.modelDigest = { ...(p.modelDigest || {}), ...value };
    else p[key] = value;
  }
  for (const dotted of fix.unset || []) {
    const [a, b] = dotted.split('.');
    if (b) delete p[a]?.[b];
    else delete p[a];
  }
  // Fields the fix left untouched must not keep numbers the official text lacks either. Grounding
  // (src/lib/grounding.ts) also accepts act years and the verified helpline directory, so do the same.
  const reported = new Set();
  const groundingFields = {
    title: p.title,
    plainExplanation: p.plainExplanation,
    caution: p.caution,
    modelDigest: [p.modelDigest?.coreRuleBn, p.modelDigest?.coreRuleEn, p.modelDigest?.deadline, p.modelDigest?.forum],
  };
  for (const [key, value] of Object.entries(groundingFields)) {
    if (fix.set && key in fix.set && key !== 'modelDigest') continue;
    for (const str of collectStrings(value || {})) {
      for (const n of numbersIn(str)) {
        if (!official.has(n) && !ALWAYS_GROUNDED.has(n) && !reported.has(`${key}:${n}`)) {
          reported.add(`${key}:${n}`);
          problems.push(`${fix.id}: kept ${key} has number ${n} that is not in the official text: "${str.slice(0, 90)}"`);
        }
      }
    }
  }
  if (JSON.stringify(p) !== before) {
    applied.push({
      id: fix.id,
      url: fix.url,
      retrievedAt: today,
      officialHeading: s.heading,
      officialTextSha256: crypto.createHash('sha256').update(s.text).digest('hex'),
      reason: fix.reason,
    });
  }
}

if (problems.length) {
  console.error('Refused, nothing written:\n- ' + problems.join('\n- '));
  process.exit(1);
}
if (dryRun) {
  console.log(`dry run: ${applied.length} provisions would change`);
  process.exit(0);
}
fs.writeFileSync(provisionsPath, JSON.stringify(provisions, null, 2), 'utf8');
const log = new Map((fixes.applied || []).map((a) => [a.id, a]));
for (const a of applied) log.set(a.id, a);
fixes.applied = [...log.values()];
fs.writeFileSync(fixesPath, JSON.stringify(fixes, null, 2) + '\n', 'utf8');
console.log(`applied official text to ${applied.length} provisions: ${applied.map((a) => a.id).join(', ')}`);
