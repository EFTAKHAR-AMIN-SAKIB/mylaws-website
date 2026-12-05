/**
 * Scoped statutory rules (src/lib/meta.ts) give the model context and extend the validator's grounding.
 * They must never vouch for a number that no provision of their own acts contains.
 */
import { describe, expect, it } from 'vitest';
import { SCOPED_STATUTORY_RULES, buildScopedStatutoryGuidance, verifiedScopedRule } from '../src/lib/meta';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';
import { provisions } from '../src/data/legal';

describe('scoped statutory rules are backed by the corpus', () => {
  for (const rule of SCOPED_STATUTORY_RULES) {
    it(`${rule.id}: every kept sentence is grounded in the rule's own provisions`, () => {
      const backing = provisions
        .filter((p) => (p.actId ? (rule.actIds || []).includes(p.actId) : false) || (rule.prefixes || []).some((pre) => p.id.startsWith(pre)))
        .map((p) => provisionGroundingText(p));
      const { kept } = verifiedScopedRule(rule);
      if (kept) expect(findUngroundedClaims(kept, backing)).toEqual([]);
    });
  }

  it('every rule prefix names provisions that exist (a wrong prefix silently drops the backing of a rule)', () => {
    for (const rule of SCOPED_STATUTORY_RULES) {
      for (const pre of rule.prefixes || []) expect(provisions.some((p) => p.id.startsWith(pre)), `${rule.id}: ${pre}`).toBe(true);
    }
  });

  it('unbacked sentences stay out of the prompt and the grounding (all 14 earlier gaps now backed by official text)', () => {
    const dropped = SCOPED_STATUTORY_RULES.flatMap((r) => verifiedScopedRule(r).dropped);
    expect(dropped).toEqual([]);
    const all = SCOPED_STATUTORY_RULES.map((r) => buildScopedStatutoryGuidance(r.id, provisions.filter((p) => (r.prefixes || []).some((pre) => p.id.startsWith(pre))).slice(0, 1)).join('\n')).join('\n');
    for (const sentence of dropped) expect(all.includes(sentence)).toBe(false);
  });
});
