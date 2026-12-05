/**
 * Numbers stated in a piece of legal text: digits (Bangla or ASCII) and the number words statutes
 * use ("ত্রিশ", "sixty"). Number words match whole words only ("ten" is not in "written").
 * Shared by apply_official_text.mjs and fix_auto_checked_text.mjs.
 */
export const NUMBER_WORDS = {
  'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10,
  'এগার': 11, 'বার': 12, 'তের': 13, 'চৌদ্দ': 14, 'পনের': 15, 'ষোল': 16, 'সতের': 17, 'আঠার': 18,
  'বিশ': 20, 'একুশ': 21, 'পঁচিশ': 25, 'ত্রিশ': 30, 'চল্লিশ': 40, 'পঁয়তাল্লিশ': 45, 'পঞ্চাশ': 50,
  'ষাট': 60, 'সত্তর': 70, 'আশি': 80, 'নব্বই': 90, 'একশত': 100, 'একশত বিশ': 120, 'এক লক্ষ': 100000,
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9,
  'ten': 10, 'eleven': 11, 'twelve': 12, 'fourteen': 14, 'fifteen': 15, 'twenty': 20,
  'twenty-four': 24, 'thirty': 30, 'forty': 40, 'forty-five': 45, 'fifty': 50, 'sixty': 60,
  'ninety': 90, 'hundred': 100, 'one hundred': 100, 'thousand': 1000,
};

export function numbersIn(text) {
  const t = String(text || '')
    .normalize('NFC')
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/(\d),(?=\d)/g, '$1');
  const out = new Set((t.match(/\d+(?:\.\d+)?/g) || []).map(Number));
  for (const [w, n] of Object.entries(NUMBER_WORDS)) {
    if (new RegExp(`(^|[^\\p{L}\\p{M}])${w}(?=$|[^\\p{L}\\p{M}])`, 'iu').test(t)) out.add(n);
  }
  // Amounts written with a multiplier: "পঞ্চাশ হাজার", "৫০ হাজার", "two lakh", "1.5 crore".
  const MULT = { 'হাজার': 1e3, 'লক্ষ': 1e5, 'লাখ': 1e5, 'কোটি': 1e7, thousand: 1e3, lakh: 1e5, lakhs: 1e5, crore: 1e7, crores: 1e7 };
  const words = Object.keys(NUMBER_WORDS).sort((a, b) => b.length - a.length).join('|');
  const re = new RegExp(`(\\d+(?:\\.\\d+)?|${words})\\s*(হাজার|লক্ষ|লাখ|কোটি|thousand|lakhs?|crores?)(?=$|[^\\p{L}\\p{M}])`, 'giu');
  for (const m of t.matchAll(re)) {
    const base = /^\d/.test(m[1]) ? Number(m[1]) : NUMBER_WORDS[m[1].toLowerCase()] ?? NUMBER_WORDS[m[1]];
    if (base !== undefined) out.add(Math.round(base * MULT[m[2].toLowerCase()]));
  }
  return out;
}

/** Numbers written as references to a section or article ("Section 33", "ধারা ১৫৫", "s.96", "Article 102"). */
export function sectionReferences(text) {
  const t = String(text || '')
    .normalize('NFC')
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
  const out = new Set();
  const re = /(?:sections?|ss?\.|§|articles?|art\.|ধারা|ধারার|ধারায়|অনুচ্ছেদ|অনুচ্ছেদের)\s*(\d+)(?:\s*(?:,|and|ও|এবং|or|বা|-|–|to)\s*(\d+))*/giu;
  for (const m of t.matchAll(re)) {
    for (const n of m[0].match(/\d+/g) || []) out.add(Number(n));
  }
  return out;
}

export function collectStrings(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectStrings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => collectStrings(x, out));
  return out;
}
