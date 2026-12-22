/**
 * Bijoy (SutonnyMJ ANSI) → Unicode Bangla converter.
 *
 * Many official Bangladesh gazettes, rules and circulars (BG Press, LGD, ORGBDR, ministries) are PDFs typed in the
 * legacy Bijoy keyboard with the SutonnyMJ font. Their text layer is not Unicode: `pdftotext -raw -enc UTF-8` gives
 * Latin-1/Windows-1252 code points such as "¯’vbxq miKvi" for "স্থানীয় সরকার". This module maps those code points to
 * Unicode with a fixed table and fixes the visual order Bijoy uses (pre-base vowel signs and reph typed before / after
 * the consonant cluster). It is deterministic: no model, no guessing.
 *
 * Use `pdftotext -raw` (content-stream order). The default and `-layout` modes reorder zero-width glyphs and break
 * words, which this converter cannot repair.
 *
 * Accuracy is measured, not assumed: scripts/check_bijoy_conversion.mjs converts a document and reports the share of
 * words found in the verified corpus vocabulary, plus any code point it did not map. An ingest must not use converted
 * text whose check fails, and every provision built from it stays `auto_checked` with a note saying it was converted
 * from a SutonnyMJ PDF.
 */

// Longest sequences first (sorted at load). Values are Unicode.
const MAP = {
  // Conjunct glyphs and glyph pairs
  'i¨': 'র‍্য',
  'ª¨': '্র্য',
  '°': 'ক্ক',
  '±': 'ক্ট',
  '³': 'ক্ত',
  'K¡': 'ক্ব',
  '¯Œ': 'স্ক্র',
  'µ': 'ক্র',
  'K¬': 'ক্ল',
  '¶': 'ক্ষ',
  'ÿ': 'ক্ষ',
  '·': 'ক্স',
  '¸': 'গু',
  '»': 'গ্ধ',
  'Mœ': 'গ্ন',
  'M¥': 'গ্ম',
  'Mø': 'গ্ল',
  'Mªy': 'গ্রু',
  '¼': 'ঙ্ক',
  '•¶': 'ঙ্ক্ষ',
  '•L': 'ঙ্খ',
  '½': 'ঙ্গ',
  '•N': 'ঙ্ঘ',
  '•': 'ক্স',
  '”Q¡': 'চ্ছ্ব',
  '”P': 'চ্চ',
  '”Q': 'চ্ছ',
  '”T': 'চ্ঞ',
  '¾¡': 'জ্জ্ব',
  '¾': 'জ্জ',
  'À': 'জ্ঝ',
  'Á': 'জ্ঞ',
  'R¡': 'জ্ব',
  'Â': 'ঞ্চ',
  'Ã': 'ঞ্ছ',
  'Ä': 'ঞ্জ',
  'Å': 'ঞ্ঝ',
  'Æ': 'ট্ট',
  'U¡': 'ট্ব',
  'U¥': 'ট্ম',
  'Ç': 'ড্ড',
  'È': 'ণ্ট',
  'É': 'ণ্ঠ',
  'Ý': 'ন্স',
  'Ê': 'ণ্ড',
  'Ð': 'ণ্ড',
  'š‘': 'ন্তু',
  'Y^': 'ণ্ব',
  'Ë¡': 'ত্ত্ব',
  'Ë': 'ত্ত',
  'Ì': 'ত্থ',
  'Zœ': 'ত্ন',
  'Z¥': 'ত্ম',
  'šÍ¡': 'ন্ত্ব',
  'Z¡': 'ত্ব',
  'Î': 'ত্র',
  '_¡': 'থ্ব',
  '˜M': 'দ্গ',
  '˜N': 'দ্ঘ',
  'Ï': 'দ্দ',
  '×': 'দ্ধ',
  '˜¡': 'দ্ব',
  'Ø': 'দ্ব',
  '™¢': 'দ্ভ',
  'Ù': 'দ্ম',
  '`ª“': 'দ্রু',
  'aŸ': 'ধ্ব',
  'a¥': 'ধ্ম',
  '›U': 'ন্ট',
  'Ú': 'ন্ঠ',
  'Û': 'ন্ড',
  'šÍ': 'ন্ত',
  'š¿': 'ন্ত্র',
  'š’': 'ন্থ',
  '›`': 'ন্দ',
  '›Ø': 'ন্দ্ব',
  'Ü': 'ন্ধ',
  'bœ': 'ন্ন',
  'š^': 'ন্ব',
  'b¥': 'ন্ম',
  'Þ': 'প্ট',
  'ß': 'প্ত',
  'cœ': 'প্ন',
  'à': 'প্প',
  'c­': 'প্ল',
  'á': 'প্স',
  'd¬': 'ফ্ল',
  'â': 'ব্জ',
  'ã': 'ব্দ',
  'ä': 'ব্ধ',
  'eŸ': 'ব্ব',
  'e­': 'ব্ল',
  'å': 'ভ্র',
  'gœ': 'ম্ন',
  '¤ú': 'ম্প',
  'ç': 'ম্ফ',
  '¤^': 'ম্ব',
  '¤¦': 'ম্ব',
  '¤¢': 'ম্ভ',
  '¤£': 'ম্ভ্র',
  '¤§': 'ম্ম',
  '¤­': 'ম্ল',
  'i“': 'রু',
  'iƒ': 'রূ',
  'é': 'ল্ক',
  'ê': 'ল্গ',
  'ë': 'ল্ট',
  'ì': 'ল্ড',
  'í': 'ল্প',
  'î': 'ল্ফ',
  'j¦': 'ল্ব',
  'j¥': 'ল্ম',
  'jø': 'ল্ল',
  'ï': 'শু',
  'ð': 'শ্চ',
  'kœ': 'শ্ন',
  'k¦': 'শ্ব',
  'k¥': 'শ্ম',
  'kø': 'শ্ল',
  '®‹': 'ষ্ক',
  '®Œ': 'ষ্ক্র',
  'ó': 'ষ্ট',
  'ô': 'ষ্ঠ',
  'ò': 'ষ্ণ',
  '®ú': 'ষ্প',
  'õ': 'ষ্ফ',
  '®§': 'ষ্ম',
  '¯‹': 'স্ক',
  '÷': 'স্ট',
  'ö': 'স্খ',
  '¯Í': 'স্ত',
  '¯‘': 'স্তু',
  '¯¿': 'স্ত্র',
  '¯’': 'স্থ',
  'mœ': 'স্ন',
  '¯ú': 'স্প',
  'ù': 'স্ফ',
  '¯^': 'স্ব',
  '¯§': 'স্ম',
  '¯­': 'স্ল',
  'û': 'হু',
  'nè': 'হ্ণ',
  'nŸ': 'হ্ব',
  'ý': 'হ্ন',
  'þ': 'হ্ম',
  'n¬': 'হ্ল',
  'ü': 'হৃ',
  '©': '\uE000', // reph marker, placed by reorder()
  // Independent vowels
  'Av': 'আ',
  A: 'অ',
  B: 'ই',
  C: 'ঈ',
  D: 'উ',
  E: 'ঊ',
  F: 'ঋ',
  G: 'এ',
  H: 'ঐ',
  I: 'ও',
  J: 'ঔ',
  // Consonants
  K: 'ক',
  L: 'খ',
  M: 'গ',
  N: 'ঘ',
  O: 'ঙ',
  P: 'চ',
  Q: 'ছ',
  R: 'জ',
  S: 'ঝ',
  T: 'ঞ',
  U: 'ট',
  V: 'ঠ',
  W: 'ড',
  X: 'ঢ',
  Y: 'ণ',
  Z: 'ত',
  _: 'থ',
  '`': 'দ',
  a: 'ধ',
  b: 'ন',
  c: 'প',
  d: 'ফ',
  e: 'ব',
  f: 'ভ',
  g: 'ম',
  h: 'য',
  i: 'র',
  j: 'ল',
  k: 'শ',
  l: 'ষ',
  m: 'স',
  n: 'হ',
  o: '\u09DC', // ড়
  p: '\u09DD', // ঢ়
  q: '\u09DF', // য়
  r: 'ৎ',
  s: 'ং',
  t: 'ঃ',
  u: 'ঁ',
  // Digits
  0: '০',
  1: '১',
  2: '২',
  3: '৩',
  4: '৪',
  5: '৫',
  6: '৬',
  7: '৭',
  8: '৮',
  9: '৯',
  // Dependent vowel signs (ি ে ৈ are typed before the cluster; fixed in reorder())
  v: 'া',
  w: 'ি',
  x: 'ী',
  y: 'ু',
  z: 'ু',
  '“': 'ু',
  '–': 'ু',
  'æ': 'ু',
  '~': 'ূ',
  'ƒ': 'ূ',
  '‚': 'ূ',
  '„„': 'ৃ',
  '„': 'ৃ',
  '…': 'ৃ',
  '‡': 'ে',
  '†': 'ে',
  '‰': 'ৈ',
  'ˆ': 'ৈ',
  'Š': 'ৗ',
  // Phala (subjoined) forms and half forms
  '&': '্‌',
  '^': '্ব',
  '‘': '্তু',
  '’': '্থ',
  '‹': '্ক',
  'Œ': '্ক্র',
  'Í': '্ত',
  '¨': '্য',
  'ª': '্র',
  'Ö': '্র',
  '«': '্র',
  '¬': '্ল',
  '­': '্ল',
  'ø': '্ল',
  'œ': '্ন',
  'Ÿ': '্ব',
  '¡': '্ব',
  '¢': '্ভ',
  '£': '্ভ্র',
  '¥': '্ম',
  '¦': '্ব',
  '§': '্ম',
  'ú': '্প',
  '®': 'ষ্',
  '¯': 'স্',
  '¤': 'ম্',
  // Punctuation
  '|': '।',
  '\uF8E7': '—',
  'Ô': '‘',
  'Õ': '’',
  'Ò': '“',
  'Ó': '”',
};

const KEYS = Object.keys(MAP).sort((a, b) => b.length - a.length);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TOKEN = new RegExp(KEYS.map(escape).join('|'), 'g');

/** Bijoy code points that this table knows; anything else above U+007E in the input is reported by unmapped(). */
const KNOWN = new Set([...KEYS.join(''), '—', '–', '―', '⎯']); // dashes pass through

const C = '[\u0995-\u09B9\u09DC\u09DD\u09DF\u09CE]'; // ক–হ, ড় ঢ় য়, ৎ
const ZW = '[\u200c\u200d]?';
const CLUSTER = `${C}(?:${ZW}্${ZW}${C})*`;
const KARS = '[ািীুূৃেৈোৌৗ]*';

/** Fix Bijoy's visual order in Unicode text. */
function reorder(t) {
  // 1. Pre-base vowel signs (ি ে ৈ) are typed before the consonant cluster: move them after it.
  t = t.replace(new RegExp(`([িেৈ])(${CLUSTER})`, 'g'), '$2$1');
  // 2. ে followed by া or ৗ makes ো / ৌ.
  t = t.replace(/ে([\u200c\u200d]?)া/g, 'ো').replace(/ে([\u200c\u200d]?)ৗ/g, 'ৌ');
  // 3. Reph (©) is typed after the cluster and its vowel signs: put র্ before the cluster.
  t = t.replace(new RegExp(`(${CLUSTER})(${KARS})\uE000`, 'g'), 'র্$1$2');
  // 4. A phala typed after the vowel sign (ত ু ্য for মৃত্যু) belongs to the cluster: put it before the sign.
  t = t.replace(/([ুূৃ])(্[যরবলমন])/g, '$2$1');
  // 5. Candrabindu is typed before the vowel sign (হ ঁ া): Unicode puts it after (হাঁ).
  t = t.replace(/ঁ([ািীুূৃেৈোৌ])/g, '$1ঁ');
  // 6. A half form followed by a phala gives a doubled hasanta (ম্ + ্ন): keep one.
  t = t.replace(/্([\u200c\u200d]?)্/g, '্$1');
  return t.replace(/\uE000/g, 'র্');
}

/** Convert one Bijoy (SutonnyMJ) string to Unicode Bangla. ASCII punctuation and spaces pass through. */
export function bijoyToUnicode(input) {
  const mapped = input.replace(TOKEN, (m) => MAP[m]);
  // Keep the precomposed ড় ঢ় য় (U+09DC/09DD/09DF) the corpus uses; NFC would decompose them.
  return reorder(mapped).replace(/\u09A1\u09BC/g, '\u09DC').replace(/\u09A2\u09BC/g, '\u09DD').replace(/\u09AF\u09BC/g, '\u09DF');
}

/** Code points above U+007E in the Bijoy input that the table does not map (a sign the conversion is incomplete). */
export function unmapped(input) {
  const out = {};
  for (const ch of input) {
    if (ch.charCodeAt(0) > 0x7e && !KNOWN.has(ch) && !/\s/.test(ch)) out[ch] = (out[ch] || 0) + 1;
  }
  return out;
}
