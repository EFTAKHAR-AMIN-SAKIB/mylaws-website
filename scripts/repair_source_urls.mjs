#!/usr/bin/env node
/**
 * Finds the correct bdlaws section page for provisions whose sourceUrl is dead or points to another
 * section, using the act's own index page on bdlaws (act-<n>.html lists every section with its number).
 *
 * Input: the latest docs/corpus_review/auto_checked_<date>.json (from review_auto_checked.mjs).
 * Targets: provisions there classed fetch_failed, mismatch or partial.
 *
 * For each target: section number -> section link on the act index -> fetch that page -> compare the
 * stored originalText (same word-bigram recall as the review). Outcomes:
 *   url_repaired      stored text matches the official page (>= 0.90): the URL was wrong, the text is right
 *   text_differs      the right page exists but the stored text does not match it: needs a text fix
 *   section_not_found the act index has no such section number
 *   act_unavailable   the act index could not be fetched
 *
 * Writes docs/corpus_review/url_repairs_<date>.json. With --apply, url_repaired provisions get the new
 * sourceUrl, retrievalDate = today and reviewStatus "verified"; nothing else changes. Run
 * compile_release.mjs afterwards.
 *
 * Run: node scripts/repair_source_urls.mjs [--apply]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const provisionsPath = path.join(root, 'src/data/corpus/provisions.json');
const reviewDir = path.join(root, 'docs/corpus_review');
const cacheDir = path.join(root, '.cache/bdlaws');
const today = new Date().toISOString().slice(0, 10);
const apply = process.argv.includes('--apply');
const BASE = 'https://bdlaws.minlaw.gov.bd';

function decode(buf) {
  if (buf[0] === 0xff && buf[1] === 0xfe) return new TextDecoder('utf-16le').decode(buf.subarray(2));
  if (buf[0] === 0xfe && buf[1] === 0xff) return new TextDecoder('utf-16be').decode(buf.subarray(2));
  return new TextDecoder('utf-8').decode(buf);
}

async function fetchPage(url) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const file = path.join(cacheDir, crypto.createHash('sha1').update(url).digest('hex') + '.html');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const res = await fetch(url, { headers: { 'User-Agent': 'mylaws-corpus-review/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = decode(Buffer.from(await res.arrayBuffer()));
  await new Promise((r) => setTimeout(r, 3000));
  if (/404 Not Found/.test(html) && html.length < 5000) throw new Error('bdlaws 404 page');
  fs.writeFileSync(file, html, 'utf8');
  return html;
}

function normalise(text) {
  return text
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[‌‍]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}
const bigrams = (t) => {
  const w = t.split(' ').filter(Boolean);
  const out = [];
  for (let i = 0; i + 1 < w.length; i++) out.push(`${w[i]} ${w[i + 1]}`);
  return out;
};
function score(stored, html) {
  const page = new Set(bigrams(normalise(html)));
  const s = bigrams(normalise(stored || ''));
  return s.length ? s.filter((b) => page.has(b)).length / s.length : 0;
}

const BN_LETTER = { 'ক': 'A', 'খ': 'B', 'গ': 'C', 'ঘ': 'D', 'ঙ': 'E', 'চ': 'F' };
/** "৩৭৷ title" / "37. title" / "28B. title" -> "37" / "28B" */
function sectionKey(label) {
  const t = label.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)).trim();
  const m = t.match(/^(\d+)\s*([A-Za-zকখগঘঙচ]?)\s*[৷।.:]/u);
  if (!m) return null;
  return m[1] + (BN_LETTER[m[2]] || m[2] || '').toUpperCase();
}
function provisionKey(p) {
  // sectionNumber reads 'Section 46', 'Article 11', 'ধারা ৪৬'...: take the number and an optional letter.
  const s = String(p.sectionNumber || '').replace(/^\D*?(?=[0-9০-৯])/u, '').replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
  const m = s.match(/^(\d+)\s*([A-Za-zকখগঘঙচ]?)/u);
  return m ? m[1] + (BN_LETTER[m[2]] || m[2] || '').toUpperCase() : null;
}

const reviewFile = fs.readdirSync(reviewDir).filter((f) => /^auto_checked_.*\.json$/.test(f)).sort().pop();
const review = JSON.parse(fs.readFileSync(path.join(reviewDir, reviewFile), 'utf8'));
const targets = new Set(review.results.filter((r) => ['fetch_failed', 'mismatch', 'partial'].includes(r.verdict)).map((r) => r.id));
const provisions = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));

const indexCache = new Map();
async function actIndex(actNo) {
  if (indexCache.has(actNo)) return indexCache.get(actNo);
  let map = null;
  try {
    const html = await fetchPage(`${BASE}/act-${actNo}.html`);
    map = new Map();
    for (const m of html.matchAll(/<a[^>]+href="(\/act-\d+\/section-\d+\.html)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const key = sectionKey(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
      if (key && !map.has(key)) map.set(key, BASE + m[1]);
    }
  } catch {
    map = null;
  }
  indexCache.set(actNo, map);
  return map;
}

const results = [];
for (const p of provisions) {
  if (!targets.has(p.id)) continue;
  const actNo = (p.sourceUrl || '').match(/act-(\d+)/)?.[1];
  const key = provisionKey(p);
  if (!actNo || !key) {
    results.push({ id: p.id, outcome: 'section_not_found', oldUrl: p.sourceUrl, section: p.sectionNumber });
    continue;
  }
  const index = await actIndex(actNo);
  if (!index) {
    results.push({ id: p.id, outcome: 'act_unavailable', oldUrl: p.sourceUrl });
    continue;
  }
  const url = index.get(key);
  if (!url) {
    results.push({ id: p.id, outcome: 'section_not_found', oldUrl: p.sourceUrl, section: p.sectionNumber, act: actNo });
    continue;
  }
  let s = 0;
  try {
    s = score(p.originalText, await fetchPage(url));
  } catch (err) {
    results.push({ id: p.id, outcome: 'act_unavailable', oldUrl: p.sourceUrl, candidate: url, error: String(err.message || err) });
    continue;
  }
  results.push({
    id: p.id,
    outcome: s >= 0.9 ? 'url_repaired' : 'text_differs',
    oldUrl: p.sourceUrl,
    newUrl: url,
    score: Number(s.toFixed(3)),
    originalLanguage: p.originalLanguage,
  });
}

const summary = results.reduce((a, r) => ((a[r.outcome] = (a[r.outcome] || 0) + 1), a), {});
fs.writeFileSync(
  path.join(reviewDir, `url_repairs_${today}.json`),
  JSON.stringify({ checkedAt: today, basedOn: reviewFile, summary, results }, null, 2) + '\n',
  'utf8'
);
console.log(summary);

if (apply) {
  const fix = new Map(results.filter((r) => r.outcome === 'url_repaired').map((r) => [r.id, r.newUrl]));
  for (const p of provisions) {
    if (!fix.has(p.id)) continue;
    p.sourceUrl = fix.get(p.id);
    p.retrievalDate = today;
    p.reviewStatus = 'verified';
  }
  fs.writeFileSync(provisionsPath, JSON.stringify(provisions, null, 2), 'utf8');
  console.log(`repaired ${fix.size} source URLs`);
}
