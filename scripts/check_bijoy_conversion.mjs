/**
 * Measure how well a Bijoy (SutonnyMJ) PDF converts to Unicode before any of its text is used.
 *
 *   node scripts/check_bijoy_conversion.mjs <file.pdf | file.txt> [--out converted.txt] [--min 0.9]
 *
 * Extracts the text with `pdftotext -raw -enc UTF-8` (a .txt input is taken as already extracted), converts it with
 * scripts/lib/bijoyToUnicode.mjs and reports:
 *   - unmapped Bijoy code points (should be none or a handful);
 *   - the share of Bangla words found in the vocabulary of the verified corpus (every `originalText` in
 *     src/data/corpus/provisions.json, plus that text's words with common case endings removed);
 *   - the most frequent words not found, so a mapping error shows up as a repeated odd word.
 * Exits 1 when the share is below --min (default 0.9): converted text from such a file must not be ingested.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bijoyToUnicode, unmapped } from './lib/bijoyToUnicode.mjs';

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
  console.error('usage: node scripts/check_bijoy_conversion.mjs <file.pdf|file.txt> [--out out.txt] [--min 0.9]');
  process.exit(2);
}
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const min = Number(opt('--min', '0.9'));

const raw = file.toLowerCase().endsWith('.pdf')
  ? execFileSync('pdftotext', ['-raw', '-enc', 'UTF-8', file, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  : fs.readFileSync(file, 'utf8');
const text = bijoyToUnicode(raw);
const out = opt('--out', null);
if (out) fs.writeFileSync(out, text, 'utf8');

const WORD = /[\u0980-\u09FF\u200c\u200d]+/g;
const strip = (w) => w.replace(/[\u200c\u200d]/g, '');
const ENDINGS = ['গুলির', 'গুলো', 'সমূহের', 'সমূহ', 'দিগের', 'দের', 'েরা', 'ের', 'কে', 'রা', 'তে', 'য়', 'র', 'ে', 'ও'];
const base = (w) => {
  for (const e of ENDINGS) if (w.length > e.length + 1 && w.endsWith(e)) return w.slice(0, -e.length);
  return w;
};

const provisions = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/corpus/provisions.json'), 'utf8'));
const vocab = new Set();
for (const p of provisions) {
  for (const w of String(p.originalText || '').match(WORD) || []) {
    const s = strip(w);
    vocab.add(s);
    vocab.add(base(s));
  }
}

let total = 0;
let hit = 0;
const misses = new Map();
for (const w of text.match(WORD) || []) {
  const s = strip(w);
  if (/^[০-৯]+$/.test(s) || s.length < 2) continue;
  total++;
  if (vocab.has(s) || vocab.has(base(s))) hit++;
  else misses.set(s, (misses.get(s) || 0) + 1);
}
const share = total ? hit / total : 0;
const um = unmapped(raw);
console.log(`file: ${file}`);
console.log(`bangla words: ${total}, in corpus vocabulary: ${hit} (${(share * 100).toFixed(1)}%)`);
console.log(`unmapped code points: ${Object.keys(um).length ? JSON.stringify(um) : 'none'}`);
console.log('most frequent words not in the vocabulary:');
console.log(
  [...misses.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 60)
    .map(([w, n]) => `${w}×${n}`)
    .join('  '),
);
if (share < min) {
  console.error(`FAIL: ${(share * 100).toFixed(1)}% < ${(min * 100).toFixed(0)}%`);
  process.exit(1);
}
