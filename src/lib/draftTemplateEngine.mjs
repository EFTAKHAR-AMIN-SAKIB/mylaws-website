/**
 * Draft template engine (schema "mylaws-draft-templates/1"). Plain JavaScript so the website (src/lib/drafts.ts),
 * the law-pack builder (scripts/law_pack/lib.mjs) and the generator (scripts/gen_draft_templates.mjs) all run
 * the same code. The Flutter app has a line-for-line port in
 * flutter-app/lib/domain/drafts/draft_template_catalog.dart; both are checked against one golden file
 * (flutter-app/test/fixtures/draft_templates_golden.json), so the website and the app produce the same draft.
 *
 * The templates are DATA (src/data/drafts/templates.json, shipped in the over-the-air law pack as
 * drafts/templates.json). A template can only place the citizen's own values into fixed text: there are no
 * expressions, loops or code. The whole language:
 *
 *   {{key}}            the value of field [key]; if empty: "[<label> লিখুন]" (or "বেছে নিন" for a choice) and
 *                      [key] is reported as unresolved, so the draft cannot be exported yet
 *   {{key?}}           optional: the value, or nothing
 *   {{key?text}}       optional: the value, or [text] (never unresolved)
 *   {{key|date}}       "গত " before the value (once)
 *   {{key|amount}}     " টাকা" after the value unless it already names the currency
 *   {{key|list}}       a multiple choice as lines "ক. …", "খ. …" (option texts)
 *   {{key|join}}       a multiple choice as "a, b ও c" (option labels)
 *   {{#}}              the next paragraph number (১, ২, ৩ …), counted over the paragraphs actually shown
 *
 * A paragraph is a string, or { "text": "...", "when": { "field": "k", "is" | "isNot": [ids] } } or
 * { "text": "...", "when": { "field": "k", "filled": true | false } }. A paragraph that renders empty is left out.
 * A choice field stores option ids ("a" or "a,b"); an id that is not an option is shown as written.
 */

export const DRAFT_TEMPLATES_SCHEMA = 'mylaws-draft-templates/1';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const BN_LETTERS = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ', 'ট', 'ঠ'];
const FILTERS = new Set(['date', 'amount', 'list', 'join']);
/** The library tabs a template can sit under (the app's saved-drafts screen). */
export const DRAFT_GROUPS = ['police', 'labour_consumer', 'identity', 'land', 'court', 'notice'];
/** The icons the app can draw for a template; anything else would need an app update. */
export const DRAFT_ICONS = ['police', 'receipt', 'work', 'shopping', 'shield', 'heart', 'location', 'warning', 'home', 'gavel', 'school', 'child', 'badge', 'factcheck', 'document'];
const TOKEN_RE = /\{\{\s*(#|[A-Za-z][A-Za-z0-9_]*)(?:\|([a-z]+))?(\?([^}]*))?\s*\}\}/g;
const NUMBER_MARK = '\u0000#\u0000';

export const bnNumber = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

/** The template with [id], or undefined. */
export function findTemplate(catalog, id) {
  return catalog?.templates?.find((t) => t.id === id);
}

/**
 * The form fields of a template in order: { key, required, bn, en, kind, multiline, options, default }.
 * Labels come from the template's own entry when it has one, else from the shared field list.
 */
export function templateFields(catalog, id) {
  const t = findTemplate(catalog, id);
  if (!t) return [];
  return t.fields.map((f) => fieldSpec(catalog, f));
}

function fieldSpec(catalog, f) {
  const base = catalog.fields?.[f.key] ?? {};
  return {
    key: f.key,
    required: f.required === true,
    bn: f.bn ?? base.bn ?? f.key,
    en: f.en ?? base.en ?? f.key,
    kind: base.kind ?? 'text',
    multiline: base.multiline === true,
    options: base.options ?? [],
    aliases: base.aliases ?? [],
    default: f.default,
    ...(f.when ? { when: f.when } : {}),
  };
}

/** Whether field [fieldKey] is active for template [id] given [values]. */
export function isFieldActive(catalog, id, fieldKey, values = {}) {
  const t = findTemplate(catalog, id);
  if (!t) return false;
  const f = t.fields.find((x) => x.key === fieldKey);
  if (!f) return false;
  return !f.when || whenHolds(catalog, t, values, f.when);
}

/** The active form fields of template [id] for [values], in order. */
export function activeTemplateFields(catalog, id, values = {}) {
  const t = findTemplate(catalog, id);
  if (!t) return [];
  return t.fields
    .filter((f) => !f.when || whenHolds(catalog, t, values, f.when))
    .map((f) => fieldSpec(catalog, f));
}

function rawValue(values, spec) {
  for (const k of [spec.key, ...spec.aliases]) {
    const v = values?.[k];
    if (typeof v === 'string' && v.trim() && !v.trim().startsWith('[')) return v.trim();
  }
  return '';
}

/** The field's value after its default: a string for text, a list of ids for a choice. */
function valueOf(values, spec) {
  let v = rawValue(values, spec);
  if (!v && spec.default !== undefined) v = Array.isArray(spec.default) ? spec.default.join(',') : String(spec.default);
  if (spec.kind === 'choice' || spec.kind === 'multichoice') {
    return v ? v.split(',').map((s) => s.trim()).filter(Boolean) : [];
  }
  return v;
}

const isEmpty = (v) => (Array.isArray(v) ? v.length === 0 : !v);

function optionText(spec, id, useLabel) {
  const o = spec.options.find((x) => x.id === id);
  if (!o) return id;
  return useLabel ? o.bn : o.text ?? o.bn;
}

function joinBn(parts) {
  if (parts.length <= 1) return parts.join('');
  return `${parts.slice(0, -1).join(', ')} ও ${parts[parts.length - 1]}`;
}

function format(spec, value, filter) {
  if (Array.isArray(value)) {
    if (filter === 'list') return value.map((id, i) => `${BN_LETTERS[i] ?? bnNumber(i + 1)}. ${optionText(spec, id, false)}`).join('\n');
    if (filter === 'join') return joinBn(value.map((id) => optionText(spec, id, true)));
    return joinBn(value.map((id) => optionText(spec, id, false)));
  }
  if (filter === 'date') return value.startsWith('গত ') ? value : `গত ${value}`;
  if (filter === 'amount') return /টাকা|bdt|tk|\/-/i.test(value) ? value : `${value} টাকা`;
  return value;
}

function whenHolds(catalog, template, values, when) {
  if (!when) return true;
  const f = template.fields.find((x) => x.key === when.field);
  const spec = fieldSpec(catalog, f ?? { key: when.field });
  const v = valueOf(values, spec);
  const ids = Array.isArray(v) ? v : v ? [v] : [];
  if (when.filled !== undefined) return when.filled === !isEmpty(v);
  if (when.is) return ids.some((id) => when.is.includes(id));
  if (when.isNot) return !ids.some((id) => when.isNot.includes(id));
  return true;
}

/**
 * Renders template [id] with [values] (field key -> string). Returns { paragraphs, unresolved } where
 * unresolved lists, in order of first appearance, the keys still shown as "[… লিখুন]".
 * Throws if there is no such template.
 */
export function renderTemplate(catalog, id, values = {}) {
  const t = findTemplate(catalog, id);
  if (!t) throw new Error(`no draft template ${id}`);
  const specs = new Map(t.fields.map((f) => [f.key, fieldSpec(catalog, f)]));
  const unresolved = [];
  const paragraphs = [];
  let number = 0;
  for (const p of t.paragraphs) {
    const text = typeof p === 'string' ? p : p.text;
    if (typeof p !== 'string' && !whenHolds(catalog, t, values, p.when)) continue;
    const local = [];
    const keptLines = [];
    for (const line of text.split('\n')) {
      let hasNonEmptyToken = false;
      let hasEmptyOptional = false;
      const lineUnresolved = [];
      const outLine = line.replace(TOKEN_RE, (_m, key, filter, q, fallback) => {
        if (key === '#') return NUMBER_MARK;
        const spec = specs.get(key) ?? fieldSpec(catalog, { key });
        const v = valueOf(values, spec);
        if (!isEmpty(v)) {
          hasNonEmptyToken = true;
          return format(spec, v, filter);
        }
        if (q !== undefined) {
          const fb = (fallback ?? '').trim();
          if (fb) hasNonEmptyToken = true;
          else hasEmptyOptional = true;
          return fb;
        }
        hasNonEmptyToken = true;
        lineUnresolved.push(key);
        const verb = spec.kind === 'choice' || spec.kind === 'multichoice' ? 'বেছে নিন' : 'লিখুন';
        return `[${spec.bn} ${verb}]`;
      });
      if (hasEmptyOptional && !hasNonEmptyToken) continue;
      for (const k of lineUnresolved) if (!local.includes(k)) local.push(k);
      keptLines.push(outLine);
    }
    const out = keptLines.join('\n');
    if (!out.replaceAll(NUMBER_MARK, '').replace(/[\s.:।]/g, '')) continue;
    const numbered = out.includes(NUMBER_MARK) ? out.replaceAll(NUMBER_MARK, bnNumber(++number)) : out;
    for (const k of local) if (!unresolved.includes(k)) unresolved.push(k);
    paragraphs.push(numbered);
  }
  return { paragraphs, unresolved };
}

/**
 * Structural check of a catalog. Returns { errors, warnings }. [provisionIds] (optional Set) checks that every
 * template's legalBasis names a provision of the corpus it ships with.
 */
export function validateCatalog(catalog, { provisionIds } = {}) {
  const errors = [];
  const warnings = [];
  if (!catalog || typeof catalog !== 'object') return { errors: ['not an object'], warnings };
  if (catalog.schema !== DRAFT_TEMPLATES_SCHEMA) errors.push(`schema ${catalog.schema}, expected ${DRAFT_TEMPLATES_SCHEMA}`);
  if (typeof catalog.templatesVersion !== 'string' || !/^\d+\.\d+\.\d+$/.test(catalog.templatesVersion)) {
    errors.push('templatesVersion missing or not x.y.z');
  }
  const fields = catalog.fields;
  if (!fields || typeof fields !== 'object') errors.push('fields missing');
  for (const [k, f] of Object.entries(fields ?? {})) {
    if (!f.bn || !f.en) errors.push(`field ${k}: bn/en label missing`);
    if (f.kind && !['text', 'choice', 'multichoice'].includes(f.kind)) errors.push(`field ${k}: unknown kind ${f.kind}`);
    if ((f.kind === 'choice' || f.kind === 'multichoice') && (!Array.isArray(f.options) || f.options.length === 0)) {
      errors.push(`field ${k}: a choice needs options`);
    }
    const ids = new Set();
    for (const o of f.options ?? []) {
      if (!o.id || !/^[a-z][a-zA-Z0-9_]*$/.test(o.id) || ids.has(o.id)) errors.push(`field ${k}: bad or duplicate option id ${o.id}`);
      ids.add(o.id);
      if (!o.bn || !o.en) errors.push(`field ${k}: option ${o.id} needs bn/en`);
    }
  }
  if (!Array.isArray(catalog.templates) || catalog.templates.length === 0) {
    errors.push('no templates');
    return { errors, warnings };
  }
  const seen = new Set();
  const metaKeys = ['titleBn', 'titleEn', 'category', 'categoryLabelBn', 'categoryLabelEn', 'recipientDefaultBn', 'recipientDefaultEn', 'shortDescBn', 'shortDescEn', 'offerBn', 'offerEn', 'icon'];
  for (const t of catalog.templates) {
    const where = `template ${t?.id}`;
    if (!t?.id || !/^[a-z][a-z0-9_]*$/.test(t.id)) errors.push(`${where}: bad id`);
    if (seen.has(t.id)) errors.push(`${where}: duplicate id`);
    seen.add(t.id);
    for (const k of metaKeys) if (typeof t[k] !== 'string' || !t[k].trim()) errors.push(`${where}: ${k} missing`);
    if (!['court', 'admin', 'police', 'notice'].includes(t.category)) errors.push(`${where}: category ${t.category}`);
    if (!Array.isArray(t.groups) || t.groups.length === 0 || t.groups.some((g) => !DRAFT_GROUPS.includes(g))) {
      errors.push(`${where}: groups must be some of ${DRAFT_GROUPS.join(', ')}`);
    }
    if (!DRAFT_ICONS.includes(t.icon)) errors.push(`${where}: icon ${t.icon} is not one the app draws`);
    if (!Array.isArray(t.legalBasis)) errors.push(`${where}: legalBasis must be a list (empty for a format-only template)`);
    if (!Array.isArray(t.fields) || !Array.isArray(t.paragraphs) || t.paragraphs.length === 0) {
      errors.push(`${where}: fields or paragraphs missing`);
      continue;
    }
    const keys = new Set();
    for (const f of t.fields) {
      if (!fields?.[f.key]) errors.push(`${where}: field ${f.key} is not in the shared field list`);
      if (keys.has(f.key)) errors.push(`${where}: field ${f.key} twice`);
      keys.add(f.key);
      const spec = fields?.[f.key];
      if (f.default !== undefined && spec && (spec.kind === 'choice' || spec.kind === 'multichoice')) {
        for (const d of [f.default].flat()) {
          if (!spec.options.some((o) => o.id === d)) errors.push(`${where}: default ${d} is not an option of ${f.key}`);
        }
      }
    }
    const used = new Set();
    for (const f of t.fields) {
      if (f.when) {
        const w = f.when;
        if (!keys.has(w.field)) errors.push(`${where}: field ${f.key} when.field ${w.field} is not a field of this template`);
        used.add(w.field);
        const n = ['is', 'isNot', 'filled'].filter((k) => w[k] !== undefined).length;
        if (n !== 1) errors.push(`${where}: field ${f.key} when needs exactly one of is / isNot / filled`);
        for (const id of [...(w.is ?? []), ...(w.isNot ?? [])]) {
          if (!fields?.[w.field]?.options?.some((o) => o.id === id)) errors.push(`${where}: field ${f.key} when option ${id} is not an option of ${w.field}`);
        }
      }
    }
    for (const p of t.paragraphs) {
      const text = typeof p === 'string' ? p : p?.text;
      if (typeof text !== 'string' || !text.trim()) {
        errors.push(`${where}: empty paragraph`);
        continue;
      }
      if (typeof p !== 'string' && p.when) {
        const w = p.when;
        if (!keys.has(w.field)) errors.push(`${where}: when.field ${w.field} is not a field of this template`);
        used.add(w.field);
        const n = ['is', 'isNot', 'filled'].filter((k) => w[k] !== undefined).length;
        if (n !== 1) errors.push(`${where}: when needs exactly one of is / isNot / filled`);
        for (const id of [...(w.is ?? []), ...(w.isNot ?? [])]) {
          if (!fields?.[w.field]?.options?.some((o) => o.id === id)) errors.push(`${where}: when option ${id} is not an option of ${w.field}`);
        }
      }
      const stripped = text.replace(TOKEN_RE, (_m, key, filter) => {
        if (key !== '#') {
          used.add(key);
          if (!keys.has(key)) errors.push(`${where}: {{${key}}} is not a field of this template`);
          if (filter && !FILTERS.has(filter)) errors.push(`${where}: unknown filter |${filter}`);
          const kind = fields?.[key]?.kind ?? 'text';
          if ((filter === 'list' || filter === 'join') && kind !== 'multichoice') errors.push(`${where}: |${filter} needs a multichoice (${key})`);
        }
        return '';
      });
      if (/\{\{|\}\}/.test(stripped)) errors.push(`${where}: malformed placeholder in "${text.slice(0, 60)}"`);
    }
    for (const f of t.fields) {
      if (f.key !== 'attachments' && !used.has(f.key)) warnings.push(`${where}: field ${f.key} is never used`);
    }
    // A required field must be able to block export: it must appear somewhere without a fallback.
    for (const f of t.fields.filter((x) => x.required)) {
      const plain = t.paragraphs.some((p) => {
        const text = typeof p === 'string' ? p : p.text;
        return new RegExp(`\\{\\{\\s*${f.key}(\\|[a-z]+)?\\s*\\}\\}`).test(text);
      });
      if (!plain) errors.push(`${where}: required field ${f.key} never appears without a fallback`);
    }
    if (provisionIds) {
      for (const pid of t.legalBasis ?? []) if (!provisionIds.has(pid)) errors.push(`${where}: legalBasis ${pid} is not in the corpus`);
    }
    try {
      renderTemplate(catalog, t.id, {});
    } catch (e) {
      errors.push(`${where}: does not render (${e.message})`);
    }
  }
  return { errors, warnings };
}
