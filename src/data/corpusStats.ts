import corpusVersion from './corpus/version.json';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toBn = (s: string) => s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

/**
 * Corpus counts shown on the site, read from the compiled corpus (src/data/corpus/version.json) so the
 * copy never drifts from what is shipped (audit 2026-12-21: pages said 1,736 sections from 115 Acts
 * while the corpus held 1,753 from 120).
 */
export const CORPUS = {
  provisions: corpusVersion.provisionCount,
  acts: corpusVersion.actsCount,
  provisionsEn: corpusVersion.provisionCount.toLocaleString('en-US'),
  provisionsBn: toBn(corpusVersion.provisionCount.toLocaleString('en-US')),
  actsEn: String(corpusVersion.actsCount),
  actsBn: toBn(String(corpusVersion.actsCount)),
  /** Government services with a step-by-step guide (src/data/corpus/procedures.json). */
  procedures: corpusVersion.procedureCount,
  proceduresEn: String(corpusVersion.procedureCount),
  proceduresBn: toBn(String(corpusVersion.procedureCount)),
} as const;
