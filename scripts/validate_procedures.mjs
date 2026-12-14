/**
 * Validates src/data/corpus/procedures.json (roadmap 3.1 schema, section 9 quality gates).
 * Used by scripts/compile_release.mjs before anything is written, and by tests/procedures_wiring.test.ts.
 */
const PROCEDURE_REVIEW = new Set(['auto_checked', 'verified', 'lawyer_reviewed']);
const isBi = (x) => x && typeof x === 'object' && typeof x.bn === 'string' && x.bn.trim() && typeof x.en === 'string' && x.en.trim();

/**
 * Roadmap 3.1 + 9 quality gates. Every legal basis and every fee, time limit, step or refusal source must be
 * a real provision id (a rule or gazette notice is added to the corpus as a provision first). A step may
 * have no source only when it is neutral practical advice. Throws one error listing every problem found.
 */
export function validateProcedures(list, provisionIds) {
  if (!Array.isArray(list)) throw new Error('procedures.json must be a JSON array');
  const seen = new Set();
  const errors = [];
  const src = (id, where) => {
    if (typeof id !== 'string' || !provisionIds.has(id)) errors.push(`${where}: sourceId "${id}" is not a provision id`);
  };
  for (const [i, pr] of list.entries()) {
    const at = `procedures[${i}] ${pr?.id ?? '(no id)'}`;
    if (typeof pr?.id !== 'string' || !/^proc_[a-z0-9_]+$/.test(pr.id)) errors.push(`${at}: id must look like proc_snake_case`);
    else if (seen.has(pr.id)) errors.push(`${at}: duplicate id`);
    else seen.add(pr.id);
    for (const k of ['lifeStage', 'topic', 'office']) if (typeof pr?.[k] !== 'string' || !pr[k]) errors.push(`${at}: ${k} is required`);
    if (!isBi(pr?.title)) errors.push(`${at}: title needs bn and en`);
    if (!Array.isArray(pr?.legalBasis) || pr.legalBasis.length === 0) errors.push(`${at}: legalBasis needs at least one provision id`);
    else pr.legalBasis.forEach((id) => src(id, `${at} legalBasis`));
    if (!Array.isArray(pr?.documents) || !pr.documents.every(isBi)) errors.push(`${at}: documents must be [{bn,en}]`);
    if (!Array.isArray(pr?.fees)) errors.push(`${at}: fees must be an array`);
    else pr.fees.forEach((f, j) => {
      if (!isBi(f?.condition)) errors.push(`${at} fees[${j}]: condition needs bn and en`);
      if (f?.amountBdt !== null && !(typeof f?.amountBdt === 'number' && f.amountBdt >= 0)) errors.push(`${at} fees[${j}]: amountBdt must be a number or null`);
      src(f?.sourceId, `${at} fees[${j}]`);
    });
    if (pr?.timeLimit != null) {
      if (!isBi(pr.timeLimit)) errors.push(`${at}: timeLimit needs bn and en`);
      src(pr.timeLimit.sourceId, `${at} timeLimit`);
    }
    if (!Array.isArray(pr?.steps) || pr.steps.length === 0) errors.push(`${at}: steps are required`);
    else pr.steps.forEach((st, j) => {
      if (st?.order !== j + 1) errors.push(`${at} steps[${j}]: order must be ${j + 1}`);
      if (!isBi(st)) errors.push(`${at} steps[${j}]: needs bn and en`);
      if (st?.sourceId != null) src(st.sourceId, `${at} steps[${j}]`);
    });
    if (pr?.ifRefused != null) {
      if (!isBi(pr.ifRefused)) errors.push(`${at}: ifRefused needs bn and en`);
      src(pr.ifRefused.sourceId, `${at} ifRefused`);
    }
    if (pr?.online != null && !(typeof pr.online.url === 'string' && pr.online.url.startsWith('https://') && isBi(pr.online.label))) {
      errors.push(`${at}: online needs an https url and a bn/en label`);
    }
    if (!Array.isArray(pr?.sourceUrls) || pr.sourceUrls.length === 0 || !pr.sourceUrls.every((u) => typeof u === 'string' && u.startsWith('https://'))) {
      errors.push(`${at}: sourceUrls needs at least one https URL`);
    }
    if (typeof pr?.retrievalDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(pr.retrievalDate)) errors.push(`${at}: retrievalDate must be YYYY-MM-DD`);
    if (!PROCEDURE_REVIEW.has(pr?.reviewStatus)) errors.push(`${at}: reviewStatus must be one of ${[...PROCEDURE_REVIEW].join(', ')}`);
  }
  if (errors.length) throw new Error(`procedures.json failed validation:\n  ${errors.join('\n  ')}`);
}
