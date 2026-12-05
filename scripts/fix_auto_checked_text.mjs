#!/usr/bin/env node
/**
 * For provisions still marked auto_checked, replaces the stored originalText with the official
 * section text from bdlaws.minlaw.gov.bd, but only when that is unambiguous:
 *
 *   1. the provision is a whole section or article (not a sub-clause such as "2(65)" or "102(1)",
 *      whose official page holds more than the provision covers);
 *   2. the section page (the index-mapped URL from url_repairs_<date>.json, else sourceUrl) starts
 *      with the same section number;
 *   3. every number in the provision's title, explanation, caution and digest also appears in the
 *      official text, so nothing the model is shown contradicts the new text. Not counted: the
 *      section's own number, references to other sections ("Section 33"), verified helpline numbers
 *      and the years of Acts in the corpus.
 *
 * Everything else is left unchanged and listed with the reason. With --apply, fixed provisions get
 * the official text, the checked URL, retrievalDate = today and reviewStatus "verified".
 * Report: docs/corpus_review/auto_checked_fix_<date>.json. Run compile_release.mjs afterwards.
 *
 * Run: node scripts/fix_auto_checked_text.mjs [--apply] [--status auto_checked|verified] [--ids a,b]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getSection, SECTION_URL } from './bdlaws_section.mjs';
import { numbersIn, collectStrings, sectionReferences } from './corpus_numbers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const today = new Date().toISOString().slice(0, 10);
const apply = process.argv.includes('--apply');
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const status = arg('--status') || 'auto_checked';
const onlyIds = arg('--ids') ? new Set(arg('--ids').split(',')) : null;

const provisionsPath = path.join(root, 'src/data/corpus/provisions.json');
const provisions = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const actsRaw = JSON.parse(fs.readFileSync(path.join(root, 'src/data/corpus/acts.json'), 'utf8'));
const acts = new Map((Array.isArray(actsRaw) ? actsRaw : actsRaw.acts).map((a) => [a.id, a]));

const repairFile = fs
  .readdirSync(path.join(root, 'docs/corpus_review'))
  .filter((f) => /^url_repairs_\d{4}-\d{2}-\d{2}\.json$/.test(f))
  .sort()
  .pop();
const mappedUrl = new Map();
if (repairFile) {
  for (const r of JSON.parse(fs.readFileSync(path.join(root, 'docs/corpus_review', repairFile), 'utf8')).results) {
    if (r.outcome === 'text_differs' && r.newUrl) mappedUrl.set(r.id, r.newUrl);
  }
}

const toAscii = (s) => String(s).replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
// Bangla letter suffixes used in section numbers (১২৪ক = 124A).
const BN_SUFFIX = { 'ক': 'A', 'খ': 'B', 'গ': 'C', 'ঘ': 'D', 'ঙ': 'E', 'চ': 'F' };

function ownNumber(sectionNumber) {
  const m = /^(?:Section|Article|Rule|Order)\s+([0-9]+[A-Z]?)(\(.+\))?\s*$/i.exec(String(sectionNumber || '').trim());
  if (!m) return { whole: false, number: null };
  return { whole: !m[2], number: m[1].toUpperCase() };
}

function leadingNumber(text) {
  const m = /^\s*\[?\s*([0-9০-৯]+)\s*([কখগঘঙচA-Z]?)\s*[৷।.]/u.exec(text);
  if (!m) return null;
  return toAscii(m[1]) + (BN_SUFFIX[m[2]] || m[2] || '').toUpperCase();
}

// Verified helplines (src/data/offices.ts) and the years of Acts in the corpus are facts of their own,
// not claims about this section; grounding accepts them the same way.
const helplines = new Set([999, ...[...fs.readFileSync(path.join(root, 'src/data/offices.ts'), 'utf8').matchAll(/phone:\s*'(\d+)'/g)].map((m) => Number(m[1]))]);
const actYears = new Set([...acts.values()].map((a) => Number(a.year)).filter(Number.isFinite));

const targets = provisions.filter((p) => (onlyIds ? onlyIds.has(p.id) : p.reviewStatus === status));
const results = [];
for (const p of targets) {
  const url = mappedUrl.get(p.id) || (p.sourceUrl || '').trim();
  const own = ownNumber(p.sectionNumber);
  const skip = (reason, extra = {}) => results.push({ id: p.id, sectionNumber: p.sectionNumber, url, outcome: 'left_unchanged', reason, ...extra });
  if (!own.whole) {
    skip(own.number ? 'sub-clause: the official page holds the whole section, not just this part' : `not a numbered section: "${p.sectionNumber}"`);
    continue;
  }
  if (!SECTION_URL.test(url)) {
    skip('no bdlaws section page for this provision');
    continue;
  }
  let s;
  try {
    s = await getSection(url);
  } catch (err) {
    skip(`could not read the section page: ${err.message || err}`);
    continue;
  }
  const lead = leadingNumber(s.text);
  if (lead !== own.number) {
    skip(`page is section ${lead ?? '(no number)'}, provision is ${own.number}`, { officialHeading: s.heading });
    continue;
  }
  const official = numbersIn(s.text);
  official.add(Number.parseInt(own.number, 10));
  const year = acts.get(p.actId)?.year;
  if (year) official.add(Number(year));
  const shown = collectStrings([p.title, p.plainExplanation, p.caution, p.modelDigest]);
  const missing = new Set();
  for (const str of shown) {
    const refs = sectionReferences(str);
    for (const n of numbersIn(str)) if (!official.has(n) && !helplines.has(n) && !actYears.has(n) && !refs.has(n)) missing.add(n);
  }
  if (missing.size) {
    skip(`explanation or digest states numbers not in the official text: ${[...missing].join(', ')}`, { officialHeading: s.heading });
    continue;
  }
  results.push({
    id: p.id,
    sectionNumber: p.sectionNumber,
    url,
    outcome: 'official_text_applied',
    officialHeading: s.heading,
    officialTextSha256: crypto.createHash('sha256').update(s.text).digest('hex'),
    footnotes: s.footnotes.length,
  });
  if (apply) {
    p.originalText = s.text;
    p.originalLanguage = /[ঀ-৿]/.test(s.text) ? 'bn' : 'en';
    p.sourceUrl = url;
    p.retrievalDate = today;
    p.reviewStatus = 'verified';
  }
}

const summary = results.reduce((a, r) => ((a[r.outcome] = (a[r.outcome] || 0) + 1), a), {});
const out = path.join(root, 'docs/corpus_review', `${status === 'auto_checked' && !onlyIds ? 'auto_checked' : 'selected'}_fix_${today}.json`);
fs.writeFileSync(
  out,
  JSON.stringify(
    {
      checkedAt: today,
      applied: apply,
      rule: 'whole section; page starts with the same section number; every number shown to the model is in the official text',
      summary,
      results,
    },
    null,
    2
  ) + '\n',
  'utf8'
);
if (apply) fs.writeFileSync(provisionsPath, JSON.stringify(provisions, null, 2), 'utf8');
console.log(summary);
