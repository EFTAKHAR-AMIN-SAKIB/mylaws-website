/**
 * Read rule / section excerpts from a converted official source (docs/official_sources/converted/<name>.txt,
 * written by scripts/extract_bijoy_pdf.mjs). Header lines start with "#".
 */
import fs from 'node:fs';
import path from 'node:path';

const BN = '০১২৩৪৫৬৭৮৯';
export const bnNum = (n) => String(n).replace(/\d/g, (d) => BN[d]);

export function loadConverted(name) {
  const file = path.join(process.cwd(), 'docs', 'official_sources', 'converted', `${name}.txt`);
  const all = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const header = Object.fromEntries(
    all
      .filter((l) => l.startsWith('# ') && l.includes(': '))
      .map((l) => l.slice(2).split(/: (.*)/s).slice(0, 2)),
  );
  return { header, lines: all.filter((l) => !l.startsWith('#')) };
}

/**
 * The text of rule/section n: from the line starting "n। " to the line before "next। ".
 * Running page headers (`dropLine`) and chapter headings ("… অধ্যায়" and the title line after it) are removed;
 * lines are joined with a space, or with nothing after a line-final hyphen.
 */
export function excerpt(lines, n, next, { dropLine = () => false } = {}) {
  const start = lines.findIndex((l) => l.startsWith(`${bnNum(n)}। `));
  if (start < 0) throw new Error(`rule ${n} not found`);
  let end = lines.findIndex((l, i) => i > start && l.startsWith(`${bnNum(next)}। `));
  if (end < 0) throw new Error(`rule ${next} not found after rule ${n}`);
  const out = [];
  for (let i = start; i < end; i++) {
    const l = lines[i].trim();
    if (!l || dropLine(l)) continue;
    if (/^\S+ অধ্যা(?:\u09DF|\u09AF\u09BC)$/.test(l)) {
      i++; // the chapter title line
      continue;
    }
    out.push(l);
  }
  return out.reduce((acc, l) => (acc === '' ? l : acc.endsWith('-') ? acc + l : `${acc} ${l}`), '');
}
