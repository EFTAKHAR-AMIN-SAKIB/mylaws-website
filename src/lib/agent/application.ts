/** The agent's application tools. They run in the browser with the same templates as /drafts; nothing is uploaded. */
import { DRAFT_CATALOG, getDefaultRecipient, getDraftFields, prepareDraftDocument } from '@/lib/drafts';
import { dateLabel, timeLabel } from '@/lib/sectionLabel';
import type { DocumentType } from '@/types/contracts';

export function applicationType(raw: unknown): DocumentType | null {
  return DRAFT_CATALOG.find((d) => d.id === raw)?.id ?? null;
}

const bnDate = (daysAgo: number, now: number) => dateLabel(new Date(now + 6 * 3_600_000 - daysAgo * 86_400_000).toISOString(), 'bn');

/** "2026-12-24T19:00:00", as models like to write, in the words of a Bangla application. */
const ISO_DATE = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?(?!\d)/g;
const isoInWords = (raw: string, y: string, m: string, d: string, h?: string, min?: string): string => {
  if (+m < 1 || +m > 12 || +d < 1 || +d > 31 || (h && +h > 23)) return raw;
  const date = dateLabel(`${y}-${m}-${d}`, 'bn');
  return h && min ? `${date}, ${timeLabel(new Date(+y, +m - 1, +d, +h, +min), 'bn')}` : date;
};

/** An application is read days later, by a person: real dates, in words. */
export function withRealDates(raw: string, now: number = Date.now()): string {
  const text = raw.replace(ISO_DATE, isoInWords);
  const alone = (word: string) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${word})(?![\\p{L}\\p{M}])`, 'gu');
  // Already dated, as in "গতকাল (২৪ ডিসেম্বর)": leave it.
  if (/[০-৯0-9]\s*(?:জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর)/u.test(text)) return text;
  return text.replace(alone('গতকাল|গতকালকে'), bnDate(1, now)).replace(alone('আজকে|আজ'), bnDate(0, now));
}

/** Filled in for the person; they can change them on the application page. */
export const automaticFields = (type: DocumentType): Record<string, string> => ({
  recipient: getDefaultRecipient(type),
  applicationDate: bnDate(0, Date.now()),
});

/** What the model gets for get_application_fields. */
export function describeApplication(type: DocumentType, lang: 'bn' | 'en') {
  const auto = automaticFields(type);
  return {
    type,
    fields: getDraftFields(type)
      .filter((f) => !(f.key in auto))
      .map((f) => ({
        key: f.key,
        ask_for: f[lang],
        required: f.required,
        ...(f.options.length ? { options: f.options.map((o) => ({ id: o.id, means: o[lang] })), many: f.kind === 'multichoice' } : {}),
      })),
    note: 'Ask only for required details that are still missing, one at a time. The office name and the date are filled in already.',
  };
}

/** Checks the model's values against the template and works out what is still missing. */
export function buildApplication(type: DocumentType, rawValues: unknown, previous: Record<string, string> = {}) {
  const specs = new Map(getDraftFields(type).map((f) => [f.key, f]));
  const values: Record<string, string> = { ...automaticFields(type), ...previous };
  for (const row of Array.isArray(rawValues) ? rawValues.slice(0, 40) : []) {
    const spec = specs.get(row?.key);
    if (!spec || typeof row.value !== 'string') continue;
    let value = row.value.trim().slice(0, 1500);
    if (spec.options.length) {
      const ids = new Set(spec.options.map((o) => o.id));
      const chosen = value.split(',').map((x: string) => x.trim()).filter((x: string) => ids.has(x));
      value = (spec.kind === 'multichoice' ? chosen : chosen.slice(0, 1)).join(',');
    }
    else value = withRealDates(value);
    if (value) values[spec.key] = value;
  }
  const facts = [...specs.keys()].map((key) => ({ fieldId: key, value: values[key] ?? '', status: 'user_reported' as const, provenance: 'agent' }));
  const doc = prepareDraftDocument(type, { fields: facts });
  const missing = [...specs.values()].filter((f) => f.required && !values[f.key]?.trim()).map((f) => f.key);
  return { values, missing, paragraphs: doc.paragraphs };
}

/** Hands the application to /drafts, where the person reads, corrects and downloads it. */
export function sendToDraftsPage(type: DocumentType, values: Record<string, string>): void {
  const facts = Object.entries(values).map(([fieldId, value]) => ({ fieldId, value, status: 'user_reported', provenance: 'agent' }));
  sessionStorage.setItem('mylaws_pending_draft', JSON.stringify({ type, facts }));
}
