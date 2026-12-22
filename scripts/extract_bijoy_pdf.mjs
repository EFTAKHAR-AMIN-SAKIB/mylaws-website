/**
 * Download an official Bijoy (SutonnyMJ) PDF, convert its text layer to Unicode and save it for review and ingest.
 *
 *   node scripts/extract_bijoy_pdf.mjs --url <official PDF URL> --name <file-stem> [--retrieved YYYY-MM-DD]
 *        [--kha-semicolon] [--replace "from=>to" ...] [--min 0.85]
 *
 * Writes docs/official_sources/converted/<name>.txt: a header (source URL, SHA-256 of the PDF, retrieval date,
 * converter check result, document-specific fixes) and the converted text. The PDF itself is not committed.
 *
 * Document-specific fixes, each one checked against the rendered PDF page before it is used:
 *   --kha-semicolon   the document's semicolon glyph extracts as "L" (খ): a word-final খ becomes ";" unless the
 *                     word (তারিখ, উল্লেখ, ...) is in the verified corpus vocabulary.
 *   --replace a=>b    literal replacement after conversion (for words set in a Latin font, which the Bijoy table
 *                     turns into Bangla letters: "উঁঢ়ষরপধঃব=>Duplicate").
 *
 * Needs `pdftotext` (poppler) on PATH. Exits 1 if the vocabulary check is below --min.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { bijoyToUnicode, unmapped } from './lib/bijoyToUnicode.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const url = opt('--url');
const name = opt('--name');
if (!url || !name) {
  console.error('usage: node scripts/extract_bijoy_pdf.mjs --url <pdf> --name <stem> [--kha-semicolon] [--replace a=>b]');
  process.exit(2);
}
const retrieved = opt('--retrieved', new Date().toISOString().slice(0, 10));
const min = Number(opt('--min', '0.85'));

const tmp = path.join(os.tmpdir(), `mylaws-${name}.pdf`);
const res = await fetch(url);
if (!res.ok) throw new Error(`download failed: HTTP ${res.status} for ${url}`);
const buf = Buffer.from(await res.arrayBuffer());
fs.writeFileSync(tmp, buf);
const sha256 = crypto.createHash('sha256').update(buf).digest('hex');

const raw = execFileSync('pdftotext', ['-raw', '-enc', 'UTF-8', tmp, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
let text = bijoyToUnicode(raw).replace(/\r/g, '');

// Corpus vocabulary, for the semicolon fix and the quality check.
const WORD = /[\u0980-\u09FF\u200c\u200d]+/g;
const provisions = JSON.parse(fs.readFileSync('src/data/corpus/provisions.json', 'utf8'));
const vocab = new Set();
for (const p of provisions) for (const w of String(p.originalText || '').match(WORD) || []) vocab.add(w);

const fixes = [];
if (args.includes('--kha-semicolon')) {
  let n = 0;
  text = text.replace(/([\u0980-\u09FF]+?|\))খ(?=[\s,)]|$)/gm, (m, stem) => {
    if (vocab.has(m)) return m;
    n++;
    return `${stem};`;
  });
  fixes.push(`kha-semicolon: ${n} word-final খ read as ";" (words in the corpus vocabulary kept)`);
}
for (const r of all('--replace')) {
  const [from, to] = r.split('=>');
  const n = text.split(from).length - 1;
  text = text.split(from).join(to);
  fixes.push(`replace "${from}" → "${to}": ${n}`);
}

let total = 0;
let hit = 0;
for (const w of text.match(WORD) || []) {
  if (w.length < 2 || /^[০-৯]+$/.test(w)) continue;
  total++;
  if (vocab.has(w)) hit++;
}
const share = total ? hit / total : 0;
const um = unmapped(raw);

const header = [
  `# Converted from a Bijoy (SutonnyMJ) PDF by scripts/extract_bijoy_pdf.mjs. Do not edit by hand; re-run the script.`,
  `# source: ${url}`,
  `# sha256: ${sha256}`,
  `# retrieved: ${retrieved}`,
  `# words in corpus vocabulary (exact form): ${hit}/${total} (${(share * 100).toFixed(1)}%)`,
  `# unmapped code points: ${Object.keys(um).length ? JSON.stringify(um) : 'none'}`,
  ...fixes.map((f) => `# fix: ${f}`),
  '',
].join('\n');
const outDir = path.join('docs', 'official_sources', 'converted');
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `${name}.txt`);
fs.writeFileSync(out, header + text, 'utf8');
console.log(`${out}: ${total} words, ${(share * 100).toFixed(1)}% exact vocabulary match, sha256 ${sha256.slice(0, 12)}…`);
for (const f of fixes) console.log(`  fix: ${f}`);
if (share < min) {
  console.error(`FAIL: ${(share * 100).toFixed(1)}% < ${(min * 100).toFixed(0)}%`);
  process.exit(1);
}
