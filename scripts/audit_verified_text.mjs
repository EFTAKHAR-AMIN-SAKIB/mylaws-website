#!/usr/bin/env node
/**
 * Report-only audit: does each provision's stored originalText match the official text of its
 * bdlaws section page? Unlike review_auto_checked.mjs it compares against the section body only
 * (scripts/bdlaws_section.mjs), not the whole page, and it covers provisions of any status
 * (default: verified). It never edits the corpus.
 *
 *   score = share of the stored text's word bigrams found in the official section body
 *   match >= 0.90 · partial 0.50-0.90 · mismatch < 0.50 · no_section_url · fetch_failed
 *
 * Writes docs/corpus_review/text_audit_<status>_<date>.json after every 25 provisions, so a long
 * run can be read while it is going. Pages are cached in .cache/bdlaws/.
 *
 * Run: node scripts/audit_verified_text.mjs [--status verified] [--ids a,b,c]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSection, SECTION_URL } from './bdlaws_section.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const status = arg('--status') || 'verified';
const ids = arg('--ids') ? new Set(arg('--ids').split(',')) : null;
const today = new Date().toISOString().slice(0, 10);

export function normalise(text) {
  return String(text)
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

const provisions = JSON.parse(fs.readFileSync(path.join(root, 'src/data/corpus/provisions.json'), 'utf8'));
const targets = provisions.filter((p) => (ids ? ids.has(p.id) : p.reviewStatus === status));
const outFile = path.join(root, 'docs/corpus_review', `text_audit_${ids ? 'selected' : status}_${today}.json`);
const results = [];

function write(done) {
  const summary = results.reduce((a, r) => ((a[r.verdict] = (a[r.verdict] || 0) + 1), a), {});
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(
    outFile,
    JSON.stringify(
      {
        auditedAt: today,
        status: ids ? 'selected' : status,
        complete: done,
        checked: results.length,
        of: targets.length,
        method: 'word-bigram recall of originalText in the bdlaws section body (#sec-dec)',
        summary,
        results,
      },
      null,
      2
    ) + '\n',
    'utf8'
  );
  return summary;
}

for (const p of targets) {
  const url = (p.sourceUrl || '').trim();
  if (!SECTION_URL.test(url)) {
    results.push({ id: p.id, actId: p.actId, url, verdict: 'no_section_url' });
  } else {
    try {
      const s = await getSection(url);
      const official = new Set(bigrams(normalise(s.text)));
      const stored = bigrams(normalise(p.originalText || ''));
      const score = stored.length ? stored.filter((b) => official.has(b)).length / stored.length : 0;
      results.push({
        id: p.id,
        actId: p.actId,
        url,
        verdict: score >= 0.9 ? 'match' : score >= 0.5 ? 'partial' : 'mismatch',
        score: Number(score.toFixed(3)),
      });
    } catch (err) {
      results.push({ id: p.id, actId: p.actId, url, verdict: 'fetch_failed', error: String(err.message || err) });
    }
  }
  if (results.length % 25 === 0) write(false);
}
console.log(write(true));
