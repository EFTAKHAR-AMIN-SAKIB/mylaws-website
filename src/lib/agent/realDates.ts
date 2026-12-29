/** Dates a language model wrote, made fit for a paper that is read days later: in words, and in the right year. */
import { dateLabel, timeLabel } from '@/lib/sectionLabel';

const DHAKA_MS = 6 * 3_600_000;
export const bnDate = (daysAgo: number, now: number) => dateLabel(new Date(now + DHAKA_MS - daysAgo * 86_400_000).toISOString(), 'bn');

/** "2026-12-24T19:00:00", as models like to write, in the words of a Bangla application. */
const ISO_DATE = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?(?!\d)/g;
const isoInWords = (raw: string, y: string, m: string, d: string, h?: string, min?: string): string => {
  if (+m < 1 || +m > 12 || +d < 1 || +d > 31 || (h && +h > 23)) return raw;
  const date = dateLabel(`${y}-${m}-${d}`, 'bn');
  return h && min ? `${date}, ${timeLabel(new Date(+y, +m - 1, +d, +h, +min), 'bn')}` : date;
};

export const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'].map((m) => m.normalize('NFC'));
const MONTH = MONTHS.join('|');
const latin = (s: string) => s.replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6));
const bangla = (s: string) => s.replace(/\d/g, (c) => String.fromCharCode(0x09e6 + +c));

/**
 * Models sometimes write last year for "yesterday". A year the person never said is moved to this year, unless that
 * would put the date in the future. said: everything the person has said or typed.
 */
export function rightYear(text: string, said: string, now: number = Date.now()): string {
  const today = new Date(now + DHAKA_MS);
  const year = today.getUTCFullYear();
  const heard = latin(said);
  if (/গত বছর|আগের বছর|বছর আগে|last year|years? ago/i.test(said)) return text;
  return text.replace(new RegExp(`([০-৯0-9]{1,2})(\\s+)(${MONTH})(,?\\s+)([০-৯0-9]{4})(?![০-৯0-9])`, 'gu'), (all, d: string, gap: string, month: string, gap2: string, y: string) => {
    if (+latin(y) !== year - 1 || heard.includes(latin(y))) return all;
    if (Date.UTC(year, MONTHS.indexOf(month), +latin(d)) > today.getTime()) return all;
    return `${d}${gap}${month}${gap2}${bangla(String(year))}`;
  });
}

/** Real dates, in words, and in the year the person means. */
export function withRealDates(raw: string, now: number = Date.now(), said = ''): string {
  // The same dates sometimes come in Bangla digits: ২০২৬-১২-২৪.
  const plain = raw.replace(/[০-৯]{4}-[০-৯]{2}-[০-৯]{2}(?:[T ][০-৯]{2}:[০-৯]{2}(?::[০-৯]{2})?)?/g, latin);
  const text = rightYear(plain.replace(ISO_DATE, isoInWords).normalize('NFC'), said, now);
  const alone = (word: string) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${word})(?![\\p{L}\\p{M}])`, 'gu');
  // Already dated, as in "গতকাল (২৪ ডিসেম্বর)": leave it.
  if (new RegExp(`[০-৯0-9]\\s*(?:${MONTH})`, 'u').test(text)) return text;
  return text.replace(alone('গতকাল|গতকালকে'), bnDate(1, now)).replace(alone('আজকে|আজ'), bnDate(0, now));
}
