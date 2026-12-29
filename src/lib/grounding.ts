/**
 * Claim-level grounding on the server: claimNumbers.ts with the years of every act in the corpus. What it checks and
 * why is described there.
 */
import { canonicalActs } from '../data/legal';
import { ungroundedClaims, type UngroundedClaim } from './claimNumbers';

export {
  collectNumbers,
  normalizeDigits,
  PROVIDER_HELPLINES,
  providerHelplineGuidance,
  provisionGroundingText,
  verifiedHelplineNumbers,
  type UngroundedClaim,
} from './claimNumbers';

let cachedActYears: Set<number> | null = null;
function actYears(): Set<number> {
  return (cachedActYears ??= new Set(canonicalActs.map((a) => a.year).filter((y) => Number.isFinite(y))));
}

/** The numeric claims in `answer` that `groundingTexts` do not support. See ungroundedClaims in claimNumbers.ts. */
export function findUngroundedClaims(answer: string, groundingTexts: string[], userTexts: string[] = []): UngroundedClaim[] {
  return ungroundedClaims(answer, groundingTexts, userTexts, actYears());
}
