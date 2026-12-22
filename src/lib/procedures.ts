/**
 * Procedures (roadmap 3.1): a government or court service, step by step, from
 * src/data/corpus/procedures.json (compiled and validated by scripts/compile_release.mjs).
 *
 * A procedure is never retrieved on its own. It is offered only when retrieval already found one of
 * the provisions it rests on (its `legalBasis`), so a procedure can never pull an answer away from the
 * law that was actually matched, and every fee, deadline and step it carries traces to a provision
 * (`sourceId`). With an empty procedures.json every function here returns nothing and the answer
 * pipeline behaves exactly as before.
 */
import { canonicalProcedures, type Lang, type Procedure, type Provision } from '../data/legal';
import {
  civilRegistrationGloss,
  crossDocumentGloss,
  educationBoardGloss,
  isCrossDocumentMismatch,
  isExamOffenceQuery,
  nidGloss,
  passportGloss,
} from './queryLexicon';
import { stemToken, tokens } from './retrieval';

/** Every provision id a procedure relies on: its legal basis plus each fee, deadline, step and refusal source. */
export function procedureSourceIds(p: Procedure): string[] {
  const ids = [
    ...p.legalBasis,
    ...p.fees.map((f) => f.sourceId),
    p.timeLimit?.sourceId,
    ...p.steps.map((s) => s.sourceId),
    p.ifRefused?.sourceId,
  ];
  return [...new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))];
}

// Words of 3+ letters only: "of" or "a" in a title must not decide between two procedures.
const termsOf = (text: string) => new Set(tokens(text).filter((t) => t.length >= 3).map(stemToken));

/**
 * Procedures that fit the retrieved provisions, best first. A procedure qualifies only when at least one
 * of its legal-basis provisions was retrieved; ties are broken by how many it shares and by the words of
 * its title and topic that appear in the question.
 */
export function retrieveProcedures(
  query: string,
  retrieved: Provision[],
  limit = 2,
  pool: Procedure[] = canonicalProcedures
): Procedure[] {
  if (pool.length === 0 || retrieved.length === 0) return [];
  const rank = new Map(retrieved.map((p, i) => [p.id, i]));
  // Banglish civil-registration, NID, e-Passport, and Education Board words are glossed so they match procedure titles.
  const q = termsOf(
    `${query} ${civilRegistrationGloss(query)} ${nidGloss(query)} ${passportGloss(query)} ${educationBoardGloss(query)} ${crossDocumentGloss(query)}`
  );
  // Wave 1.6: the cross-document procedure rests on the same provisions as the single-document ones, so it is
  // offered only for a mismatch question (and then first); a plain NID or birth-certificate correction keeps its own.
  const mismatch = isCrossDocumentMismatch(query);
  // Wave 3.1: a question leak or proxy in an SSC/HSC exam is a crime, not a certificate correction.
  const examOffence = isExamOffenceQuery(query);
  const scored: Array<{ p: Procedure; score: number }> = [];
  for (const p of pool) {
    if (p.topic === 'cross_document_mismatch' && !mismatch) continue;
    if (p.topic === 'board_certificate_correction' && examOffence) continue;
    // A school or board mark sheet is not a private-university matter: that procedure needs the university named.
    // The pension procedure needs a pension or retirement word ("freedom fighter" alone also matches the retirement age).
    if (p.topic === 'pension_nominee_claims' && !/pension|retire|\bprl\b|gratuity|provident|\bgpf\b|nominee|পেনশন|অবসর|পিআরএল|আনুতোষিক|ভবিষ্য\s*তহবিল|প্রভিডেন্ট|জিপিএফ|নমিনি/i.test(query)) continue;
    if (p.topic === 'private_universities' && !/universit|varsity|\bugc\b|campus|বিশ্ববিদ্যাল|ইউজিসি|মঞ্জুরী\s*কমিশন|ক্যাম্পাস/i.test(query)) continue;
    const basis = p.legalBasis.filter((id) => rank.has(id));
    if (basis.length === 0) continue;
    // Higher-ranked provisions weigh more (rank 0 -> 1, rank 4 -> 0.2).
    const basisScore = basis.reduce((s, id) => s + 1 / (1 + (rank.get(id) ?? 0)), 0);
    const words = termsOf(`${p.title.bn} ${p.title.en} ${p.topic.replace(/_/g, ' ')}`);
    let overlap = 0;
    // A word of 5+ letters also matches its longer form ("correct" ~ "correction", "সংশোধন" ~ "সংশোধনের").
    const shares = (w: string) => q.has(w) || (w.length >= 5 && [...q].some((x) => x.length >= 5 && (x.startsWith(w) || w.startsWith(x))));
    for (const w of words) if (shares(w)) overlap++;
    const mismatchBoost = mismatch && p.topic === 'cross_document_mismatch' ? 3 : 0;
    scored.push({ p, score: basisScore * 2 + overlap * 0.5 + mismatchBoost });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.p.id.localeCompare(b.p.id))
    .slice(0, limit)
    .map((s) => s.p);
}

/** The procedure as the model sees it (one language, compact). */
export function procedureForModel(p: Procedure, lang: Lang) {
  return {
    id: p.id,
    title: p.title[lang],
    legalBasis: p.legalBasis,
    office: p.office,
    online: p.online ? { url: p.online.url, label: p.online.label[lang] } : undefined,
    documents: p.documents.map((d) => d[lang]),
    fees: p.fees.map((f) => ({ condition: f.condition[lang], amountBdt: f.amountBdt, sourceId: f.sourceId })),
    timeLimit: p.timeLimit ? { text: p.timeLimit[lang], sourceId: p.timeLimit.sourceId } : undefined,
    steps: p.steps.map((s) => ({ order: s.order, text: s[lang], sourceId: s.sourceId ?? undefined })),
    ifRefused: p.ifRefused ? { text: p.ifRefused[lang], sourceId: p.ifRefused.sourceId } : undefined,
    retrievalDate: p.retrievalDate,
    reviewStatus: p.reviewStatus,
  };
}

/**
 * Text of a procedure the model was allowed to see, for claim grounding (src/lib/grounding.ts): a fee
 * or time limit the model copies from a supplied procedure is supported; one it invents is not.
 */
export function procedureGroundingText(p: Procedure): string {
  return [
    p.title.bn,
    p.title.en,
    p.online?.url,
    ...p.documents.flatMap((d) => [d.bn, d.en]),
    ...p.fees.flatMap((f) => [f.condition.bn, f.condition.en, f.amountBdt == null ? '' : `${f.amountBdt} taka`]),
    p.timeLimit?.bn,
    p.timeLimit?.en,
    ...p.steps.flatMap((s) => [s.bn, s.en]),
    p.ifRefused?.bn,
    p.ifRefused?.en,
  ]
    .filter(Boolean)
    .join(' \n ');
}

/**
 * The procedures that may go to the model with these provisions: those with at least one legal-basis
 * provision among the model's allowed sources, so whatever it cites from the procedure is citable.
 */
export function proceduresForSources(procedures: Procedure[] | undefined, sources: Provision[]): Procedure[] {
  if (!procedures || procedures.length === 0) return [];
  const ids = new Set(sources.map((s) => s.id));
  return procedures.filter((p) => p.legalBasis.some((id) => ids.has(id)));
}
