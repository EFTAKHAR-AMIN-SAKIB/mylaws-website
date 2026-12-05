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
 * Run: node scripts/apply_official_text.mjs [--dry-run]   then node scripts/compile_release.mjs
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
const today = new Date().toISOString().slice(0, 10);

const WORDS = {
  // Bangla number words used in statutes (subset that appears in the corpus).
  'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10,
  'এগার': 11, 'বার': 12, 'তের': 13, 'চৌদ্দ': 14, 'পনের': 15, 'ষোল': 16, 'বিশ': 20, 'পঁচিশ': 25,
  'ত্রিশ': 30, 'চল্লিশ': 40, 'পঁয়তাল্লিশ': 45, 'পঞ্চাশ': 50, 'ষাট': 60, 'নব্বই': 90, 'একশত': 100,
  'একশত বিশ': 120, 'এক বৎসর': 1, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6,
  'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'fourteen': 14, 'fifteen': 15, 'thirty': 30,
  'sixty': 60, 'ninety': 90,
};

function numbersIn(text) {
  const t = String(text || '').replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
  const out = new Set((t.match(/\d+(?:\.\d+)?/g) || []).map(Number));
  // Whole words only ("ten" must not match "written").
  for (const [w, n] of Object.entries(WORDS)) {
    if (new RegExp(`(^|[^\\p{L}\\p{M}])${w}(?=$|[^\\p{L}\\p{M}])`, 'iu').test(t)) out.add(n);
  }
  return out;
}

function collectStrings(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectStrings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => collectStrings(x, out));
  return out;
}

const fixes = JSON.parse(fs.readFileSync(fixesPath, 'utf8'));
const provisions = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const problems = [];
const applied = [];

for (const fix of fixes.fixes) {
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
  const official = numbersIn(s.text);
  // Section and sub-section numbers that the text refers to are allowed too ("ধারা ২৩(২)").
  for (const ref of fix.allowNumbers || []) official.add(ref);
  for (const str of collectStrings(fix.set || {})) {
    for (const n of numbersIn(str)) {
      if (!official.has(n)) problems.push(`${fix.id}: number ${n} in the new wording is not in the official text: "${str.slice(0, 90)}"`);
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
