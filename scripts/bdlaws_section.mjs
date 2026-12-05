#!/usr/bin/env node
/**
 * Reads one section page from bdlaws.minlaw.gov.bd and returns its official text exactly as the page
 * shows it: the heading (txt-head) and the body (#sec-dec). Footnote markers (the small superscript
 * numbers) are removed and their notes returned separately; amendment brackets such as "[(৩) ...]"
 * are kept because they are part of the printed text. Nothing is paraphrased or reordered.
 *
 * Pages are cached in .cache/bdlaws/ (gitignored, shared with review_auto_checked.mjs) and fetched
 * one at a time with a pause. bdlaws serves some pages as UTF-16 and its 404 page with HTTP 200.
 *
 * CLI: node scripts/bdlaws_section.mjs <section-url> [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(root, '.cache/bdlaws');
export const SECTION_URL = /^https?:\/\/bdlaws\.minlaw\.gov\.bd\/act-\d+\/section-\d+\.html$/;

export async function fetchBdlawsPage(url, { delayMs = 6000 } = {}) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const file = path.join(cacheDir, crypto.createHash('sha1').update(url).digest('hex') + '.html');
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const res = await fetch(url.replace(/^http:/, 'https:'), { headers: { 'User-Agent': 'mylaws-corpus-review/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const html =
    buf[0] === 0xff && buf[1] === 0xfe
      ? new TextDecoder('utf-16le').decode(buf.subarray(2))
      : buf[0] === 0xfe && buf[1] === 0xff
        ? new TextDecoder('utf-16be').decode(buf.subarray(2))
        : new TextDecoder('utf-8').decode(buf);
  await new Promise((r) => setTimeout(r, delayMs));
  if (/404 Not Found/.test(html) && html.length < 5000) throw new Error('bdlaws returned its 404 page');
  fs.writeFileSync(file, html, 'utf8');
  return html;
}

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    // Named entities bdlaws uses in section bodies (the page shows these characters).
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rsquo;/g, '’')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&zwnj;/g, '‌')
    .replace(/&zwj;/g, '‍')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

/** Plain text of an HTML fragment: block breaks become one space, whitespace collapsed. */
function plain(fragment) {
  return decodeEntities(
    fragment
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/(p|div|li|tr|td)>/gi, ' ')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/[\t\r\n ]+/g, ' ')
    .trim();
}

/** The inner HTML of the element that starts at `start` (an index of its opening tag). */
function innerOfDiv(html, start) {
  const open = html.indexOf('>', start) + 1;
  let depth = 1;
  const re = /<div\b|<\/div>/gi;
  re.lastIndex = open;
  let m;
  while ((m = re.exec(html))) {
    depth += m[0].toLowerCase() === '</div>' ? -1 : 1;
    if (depth === 0) return html.slice(open, m.index);
  }
  throw new Error('unterminated div');
}

export function parseSectionPage(html) {
  const headAt = html.search(/class="[^"]*\btxt-head\b/);
  const bodyAt = html.search(/id="sec-dec"/);
  if (bodyAt < 0) throw new Error('no section body (#sec-dec) on the page');
  const bodyStart = html.lastIndexOf('<div', bodyAt);
  let body = innerOfDiv(html, bodyStart);
  const notes = [];
  // Footnote marker: <span class='footnote' title='NOTE'><span ...><sup ...><a ...>N</a></sup></span></span>
  body = body.replace(
    /<span class=['"]footnote['"]\s+title=(['"])([\s\S]*?)\1>\s*<span[^>]*>\s*<sup[^>]*>[\s\S]*?<\/sup>\s*<\/span>\s*<\/span>/gi,
    (_, _q, note) => {
      notes.push(plain(note));
      return '';
    }
  );
  const heading = headAt >= 0 ? plain(innerOfDiv(html, html.lastIndexOf('<div', headAt))) : '';
  return { heading, text: plain(body), footnotes: notes };
}

export async function getSection(url) {
  if (!SECTION_URL.test(url)) throw new Error('not a bdlaws section URL');
  return parseSectionPage(await fetchBdlawsPage(url));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const url = process.argv[2];
  const s = await getSection(url);
  if (process.argv.includes('--json')) console.log(JSON.stringify(s, null, 2));
  else console.log(`${s.heading}\n\n${s.text}${s.footnotes.length ? '\n\nFootnotes:\n- ' + s.footnotes.join('\n- ') : ''}`);
}
