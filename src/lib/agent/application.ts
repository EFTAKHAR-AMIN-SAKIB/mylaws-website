/** The agent's application tools. They run in the browser with the same templates as /drafts; nothing is uploaded. */
import { DRAFT_CATALOG, getDefaultRecipient, getDraftFields, getActiveDraftFields, prepareDraftDocument } from '@/lib/drafts';
import { bnDate, withRealDates } from './realDates';
import type { DocumentType } from '@/types/contracts';

export function applicationType(raw: unknown): DocumentType | null {
  return DRAFT_CATALOG.find((d) => d.id === raw)?.id ?? null;
}

export { withRealDates } from './realDates';

/** Filled in for the person; they can change them on the application page. */
export const automaticFields = (type: DocumentType): Record<string, string> => ({
  recipient: getDefaultRecipient(type),
  applicationDate: bnDate(0, Date.now()),
});

/** What the model gets for get_application_fields. */
export function describeApplication(type: DocumentType, lang: 'bn' | 'en') {
  const auto = automaticFields(type);
  const all = getDraftFields(type);
  const labels = new Map(all.map((f) => [f.key, f]));
  const describeWhen = (when: NonNullable<(typeof all)[number]['when']>) => {
    const target = labels.get(when.field);
    const optLabel = (id: string) => target?.options.find((o) => o.id === id)?.[lang] ?? id;
    if (when.is?.length) return `${when.field} is ${when.is.map(optLabel).join(' or ')}`;
    if (when.isNot?.length) return `${when.field} is not ${when.isNot.map(optLabel).join(' or ')}`;
    if (when.filled !== undefined) return `${when.field} is ${when.filled ? 'filled' : 'empty'}`;
    return undefined;
  };
  return {
    type,
    fields: all
      .filter((f) => !(f.key in auto) && f.key !== 'nidNumber')
      .map((f) => {
        const onlyWhen = f.when ? describeWhen(f.when) : undefined;
        return {
          key: f.key,
          ask_for: f[lang],
          required: f.required,
          ...(onlyWhen ? { only_when: onlyWhen } : {}),
          ...(f.options.length ? { options: f.options.map((o) => ({ id: o.id, means: o[lang] })), many: f.kind === 'multichoice' } : {}),
        };
      }),
    note: 'Ask only for required details that are still missing, one at a time. Never ask for an NID number. The office name and the date are filled in already. For a papers… or attachments field, give only what the person has said they have and will attach; leave it out otherwise.',
  };
}

/** Checks the model's values against the template and works out what is still missing. */
export function buildApplication(type: DocumentType, rawValues: unknown, previous: Record<string, string> = {}, said = '') {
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
    else value = withRealDates(value, Date.now(), said);
    if (value) values[spec.key] = value;
  }
  const facts = [...specs.keys()].map((key) => ({ fieldId: key, value: values[key] ?? '', status: 'user_reported' as const, provenance: 'agent' }));
  const doc = prepareDraftDocument(type, { fields: facts });
  const missing = getActiveDraftFields(type, values).filter((f) => f.required && !values[f.key]?.trim()).map((f) => f.key);
  return { values, missing, paragraphs: doc.paragraphs };
}

/** Hands the application to /drafts, where the person reads, corrects and downloads it. */
export function sendToDraftsPage(type: DocumentType, values: Record<string, string>): void {
  const facts = Object.entries(values).map(([fieldId, value]) => ({ fieldId, value, status: 'user_reported', provenance: 'agent' }));
  sessionStorage.setItem('mylaws_pending_draft', JSON.stringify({ type, facts }));
}
