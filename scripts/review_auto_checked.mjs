#!/usr/bin/env node
/**
 * Reviews provisions whose reviewStatus is "auto_checked" against their official bdlaws section page.
 *
 * For each one it fetches sourceUrl (bdlaws.minlaw.gov.bd, section pages only), strips the HTML, and
 * measures how much of the stored originalText appears on the official page: the share of the
 * provision's word bigrams found on the page (digits and whitespace normalised; Bangla and ASCII
 * digits treated alike). The result is written to docs/corpus_review/auto_checked_<date>.json:
 *
 *   match     >= 0.90  stored text is the official text
 *   partial   0.50 - 0.90  close, but words differ (amendment, paraphrase or OCR): needs a human look
 *   mismatch  < 0.50  stored text is not the text on that page
 *   no_section_url / fetch_failed  could not be checked
 *
 * With --apply, provisions classed "match" get reviewStatus "verified" and retrievalDate = today in
 * src/data/corpus/provisions.json; nothing else is changed. Run compile_release.mjs afterwards.
 *
 * Pages are cached in .cache/bdlaws/ (gitignored) and fetched one at a time with a pause.
 *
 * Run: node scripts/review_auto_checked.mjs [--apply]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const provisionsPath = path.join(root, 'src/data/corpus/provisions.json');
const cacheDir = path.join(root, '.cache/bdlaws');
const today = new Date().toISOString().slice(0, 10);
const apply = process.argv.includes('--apply');

const SECTION_URL = /^https?:\/\/bdlaws\.minlaw\.gov\.bd\/act-\d+\/section-\d+\.html$/;

function normalise(text) {
  return text
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[‌‍]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

function bigrams(text) {
  const words = text.split(' ').filter(Boolean);
  const out = [];
  for (let i = 0; i + 1 < words.length; i++) out.push(`${words[i]} ${words[i + 1]}`);
  return out;
}

async function fetchPage(url) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const file = path.join(cacheDir, crypto.createHash('sha1').update(url).digest('hex') + '.html');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const res = await fetch(url.replace(/^http:/, 'https:'), { headers: { 'User-Agent': 'mylaws-corpus-review/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  // bdlaws serves some pages as UTF-16 (with a byte-order mark) and others as UTF-8.
  const buf = Buffer.from(await res.arrayBuffer());
  const html =
    buf[0] === 0xff && buf[1] === 0xfe
      ? new TextDecoder('utf-16le').decode(buf.subarray(2))
      : buf[0] === 0xfe && buf[1] === 0xff
        ? new TextDecoder('utf-16be').decode(buf.subarray(2))
        : new TextDecoder('utf-8').decode(buf);
  await new Promise((r) => setTimeout(r, 6000));
  // bdlaws answers a throttled or unknown page with HTTP 200 and a "404 Not Found" body: never cache that.
  if (/404 Not Found/.test(html) && html.length < 5000) throw new Error('bdlaws returned its 404 page');
  fs.writeFileSync(file, html, 'utf8');
  return html;
}

const provisions = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const targets = provisions.filter((p) => p.reviewStatus === 'auto_checked');
const results = [];
for (const p of targets) {
  const url = (p.sourceUrl || '').trim();
  if (!SECTION_URL.test(url)) {
    results.push({ id: p.id, actId: p.actId, url, verdict: 'no_section_url' });
    continue;
  }
  let html;
  try {
    html = await fetchPage(url);
  } catch (err) {
    results.push({ id: p.id, actId: p.actId, url, verdict: 'fetch_failed', error: String(err.message || err) });
    continue;
  }
  const page = new Set(bigrams(normalise(html)));
  const stored = bigrams(normalise(p.originalText || ''));
  const found = stored.filter((b) => page.has(b)).length;
  const score = stored.length ? found / stored.length : 0;
  const verdict = score >= 0.9 ? 'match' : score >= 0.5 ? 'partial' : 'mismatch';
  results.push({ id: p.id, actId: p.actId, url, verdict, score: Number(score.toFixed(3)) });
}

const summary = results.reduce((acc, r) => ((acc[r.verdict] = (acc[r.verdict] || 0) + 1), acc), {});
const outDir = path.join(root, 'docs/corpus_review');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, `auto_checked_${today}.json`),
  JSON.stringify({ reviewedAt: today, method: 'word-bigram recall of originalText on the bdlaws section page', summary, results }, null, 2) + '\n',
  'utf8'
);
console.log(summary);

if (apply) {
  const matched = new Set(results.filter((r) => r.verdict === 'match').map((r) => r.id));
  let n = 0;
  for (const p of provisions) {
    if (matched.has(p.id)) {
      p.reviewStatus = 'verified';
      p.retrievalDate = today;
      n++;
    }
  }
  fs.writeFileSync(provisionsPath, JSON.stringify(provisions, null, 2), 'utf8');
  console.log(`marked ${n} provisions verified (text matches bdlaws section page)`);
}
