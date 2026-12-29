/**
 * Deadline notes for the Draft form. Screen text only: nothing here is printed in the draft. A date the person typed
 * in words is read where it can be; when it cannot, no note is shown (a wrong warning is worse than none).
 */
import type { DocumentType } from '@/types/contracts';

const MONTHS: string[][] = [
  ['জানুয়ারি', 'জানুয়ারী', 'january', 'jan'],
  ['ফেব্রুয়ারি', 'ফেব্রুয়ারী', 'february', 'feb'],
  ['মার্চ', 'march', 'mar'],
  ['এপ্রিল', 'april', 'apr'],
  ['মে', 'may'],
  ['জুন', 'june', 'jun'],
  ['জুলাই', 'july', 'jul'],
  ['আগস্ট', 'আগষ্ট', 'august', 'aug'],
  ['সেপ্টেম্বর', 'september', 'sept', 'sep'],
  ['অক্টোবর', 'october', 'oct'],
  ['নভেম্বর', 'november', 'nov'],
  ['ডিসেম্বর', 'december', 'dec'],
].map((names) => names.map((n) => n.normalize('NFC')));

/** The day a typed date means, as UTC midnight, or null. Reads "১৫ অক্টোবর ২০২৬", "15 October 2026", 15/10/2026, 2026-10-15. */
export function parseDraftDate(raw: string): number | null {
  const s = raw
    .normalize('NFC')
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6))
    .toLowerCase()
    .trim();
  const day = (y: number, m: number, d: number): number | null => {
    const t = Date.UTC(y, m - 1, d);
    const back = new Date(t);
    return back.getUTCMonth() === m - 1 && back.getUTCDate() === d ? t : null;
  };
  let m = s.match(/^(?:গত )?(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return day(+m[1], +m[2], +m[3]);
  m = s.match(/^(?:গত )?(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) return day(+m[3], +m[2], +m[1]);
  m = s.match(/^(?:গত )?(\d{1,2})\s+([^\s\d,]+),?\s+(\d{4})$/);
  if (m) {
    const month = MONTHS.findIndex((names) => names.includes(m![2]));
    return month < 0 ? null : day(+m[3], month + 1, +m[1]);
  }
  return null;
}

const DAY = 86_400_000;

function addMonths(t: number, months: number): number {
  const d = new Date(t);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months + 1, 0)).getUTCDate();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, Math.min(d.getUTCDate(), last));
}

export interface DraftWarning {
  /** The field the note is about. */
  field: string;
  bn: string;
  en: string;
}

/** What the person should know before filing, from the dates and choices given. */
export function draftWarnings(type: DocumentType, values: Record<string, string>): DraftWarning[] {
  const out: DraftWarning[] = [];
  const filed = parseDraftDate(values.applicationDate ?? '');
  const passed = (field: string, end: (t: number) => number) => {
    const from = parseDraftDate(values[field] ?? '');
    return from !== null && filed !== null && filed > end(from);
  };

  if (type === 'dncrp' && passed('date', (t) => t + 30 * DAY)) {
    out.push({
      field: 'date',
      bn: 'ঘটনার পর ৩০ দিন পার হয়ে গেছে। ভোক্তা-অধিকার আইনের ধারা ৬০ অনুযায়ী ৩০ দিনের মধ্যে অভিযোগ না করলে তা গ্রহণযোগ্য হয় না।',
      en: 'More than 30 days have passed. Under section 60 of the Consumer Rights Act, a complaint must be made within 30 days.',
    });
  }
  if (type === 'cheque_dishonour' && passed('dishonourDate', (t) => t + 30 * DAY)) {
    out.push({
      field: 'dishonourDate',
      bn: 'চেক ফেরতের খবর পাওয়ার পর ৩০ দিন পার হয়ে গেছে। ধারা ১৩৮ অনুযায়ী ৩০ দিনের মধ্যে নোটিশ দিতে হয়। আইনজীবীর পরামর্শ নিন।',
      en: 'More than 30 days have passed since the bank told you. Section 138 requires the notice within 30 days. Ask a lawyer.',
    });
  }
  if (type === 'possession_recovery' && (values.filedInTime === 'late' || passed('date', (t) => addMonths(t, 6)))) {
    out.push({
      field: 'filedInTime',
      bn: 'দখল হারানোর পর ৬ মাস পার হলে ধারা ৯-এর মামলা করা যায় না। স্বত্বের মামলা বা এক্সিকিউটিভ ম্যাজিস্ট্রেটের কাছে আবেদন (ভূমি অপরাধ আইন, ২০২৩, ধারা ৮) নিয়ে আইনজীবীর সাথে কথা বলুন।',
      en: 'A section 9 suit cannot be filed once 6 months have passed. Ask a lawyer about a title suit, or an application to the Executive Magistrate (Land Crime Act 2023, s. 8).',
    });
  }
  return out;
}
