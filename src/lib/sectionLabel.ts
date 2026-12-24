import { toBanglaNum } from '@/lib/text';

const WORDS: ReadonlyArray<[RegExp, string]> = [
  [/\bSections?\b/gi, 'ধারা'],
  [/\bArticle\b/gi, 'অনুচ্ছেদ'],
  [/\bRules?\b/gi, 'বিধি'],
  [/\bClause\b/gi, 'দফা'],
  [/\b(?:Guideline|Directive)\b/gi, 'নির্দেশনা'],
  [/\bSchedules?\b/gi, 'তফসিল'],
  [/\bconditions?\b/gi, 'শর্ত'],
  [/\bGazette\b/gi, 'গেজেট'],
  [/\s*(?:&|\band\b)\s*/gi, ' ও '],
];
const LETTERS: Record<string, string> = { A: 'ক', B: 'খ', C: 'গ', D: 'ঘ', E: 'ঙ' };

/**
 * A section reference for display. The corpus stores it in English ("Section 124A"); Bangla mode shows it the
 * way Bangladeshi laws write it ("ধারা ১২৪ক"). Only the reference changes, never the quoted law.
 */
export function sectionLabel(section: string, lang: 'bn' | 'en'): string {
  if (lang === 'en' || !section) return section;
  let out = section;
  for (const [pattern, word] of WORDS) out = out.replace(pattern, word);
  out = out.replace(/(\d)([A-E]{1,2})(?![A-Za-z])/g, (_, digit: string, letters: string) => digit + [...letters].map((c) => LETTERS[c]).join(''));
  return toBanglaNum(out);
}

/** A provision title without a trailing "(ধারা ১০)" / "(Section 10)", for places that already show the section. */
export function plainTitle(title: string): string {
  return title.replace(/\s*\((?:ধারা|অনুচ্ছেদ|Section|Article)\s[^()]*(?:\([^()]*\))?\)\s*$/, '') || title;
}

/** An ISO date (2026-12-06) as "৬ ডিসেম্বর ২০২৬" or "6 December 2026"; anything else is returned unchanged. */
export function dateLabel(iso: string, lang: 'bn' | 'en'): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso)) return lang === 'bn' ? toBanglaNum(iso) : iso;
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** The time of day: "সকাল ১১:০৩" or "11:03 AM". */
export function timeLabel(value: string | number | Date, lang: 'bn' | 'en'): string {
  const date = new Date(value);
  if (lang === 'en') return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const h = date.getHours();
  const part = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
  return toBanglaNum(`${part} ${h % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}`);
}
