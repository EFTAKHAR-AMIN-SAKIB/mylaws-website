/** A date in the case file as a calendar entry the person can add on their own phone. Nothing is sent to us. */
import { MONTHS } from './realDates';

const EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const latin = (s: string) => s.replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6));

/** "১০ জানুয়ারি, ২০২৭" or "10 January 2027" as 2027-01-10. Null unless the day, the month and the year are all there. */
export function calendarDay(when: string): string | null {
  const s = latin(when.normalize('NFC')).toLowerCase();
  const m = s.match(new RegExp(`(?<!\\d)(\\d{1,2})\\s*(${[...MONTHS, ...EN].join('|')}),?\\s*(\\d{4})(?!\\d)`, 'u'));
  if (!m) return null;
  const month = Math.max(MONTHS.indexOf(m[2]), EN.indexOf(m[2]));
  const date = new Date(Date.UTC(+m[3], month, +m[1]));
  return date.getUTCDate() === +m[1] ? date.toISOString().slice(0, 10) : null;
}

/** Today in Bangladesh, as 2026-12-28. */
export const dhakaToday = (now = Date.now()) => new Date(now + 6 * 3_600_000).toISOString().slice(0, 10);

const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
/** Calendar lines may hold 75 bytes; a longer one goes on after a line break and a space. */
function fold(line: string): string {
  const bytes = new TextEncoder();
  const out: string[] = [''];
  for (const c of line) {
    if (bytes.encode(out[out.length - 1] + c).length > 73) out.push('');
    out[out.length - 1] += c;
  }
  return out.join('\r\n ');
}

/** An all-day entry with an alarm at nine in the morning of the day before. */
export function reminderFile(what: string, day: string, note: string, now = new Date()): string {
  const next = new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const compact = (d: string) => d.replace(/-/g, '');
  const stamp = `${now.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MyLaws//Agent//BN', 'BEGIN:VEVENT',
    `UID:${stamp}-${compact(day)}@mylaws.app`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${compact(day)}`, `DTEND;VALUE=DATE:${compact(next)}`,
    `SUMMARY:${escape(what)}`, `DESCRIPTION:${escape(note)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(what)}`, 'TRIGGER:-PT15H', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].map(fold).join('\r\n');
}
