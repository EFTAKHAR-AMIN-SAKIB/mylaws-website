/**
 * Stricter grounding (final audit H1, H2): phone numbers are claims, and an answer may only rest on the
 * provisions it cites. Nothing here loosens an existing check.
 */
import { describe, expect, it } from 'vitest';
import { findUngroundedClaims } from '../src/lib/grounding';
import { validateGroundedModelAnswer } from '../src/lib/meta';
import { provisions } from '../src/data/legal';

const byId = new Map(provisions.map((p) => [p.id, p]));
const get = (id: string) => {
  const p = byId.get(id);
  if (!p) throw new Error(`missing ${id}`);
  return p;
};

describe('phone numbers are checked', () => {
  it.each([
    'Call the officer at 01712345678.',
    'ফোন করুন ০১৭১২-৩৪৫৬৭৮ নম্বরে।',
    'Call +880 1712 345678 for help.',
    'The helpline is 0961234567.',
  ])('an invented number is ungrounded: %s', (text) => {
    expect(findUngroundedClaims(text, []).length).toBeGreaterThan(0);
  });

  it('verified helplines still pass', () => {
    expect(findUngroundedClaims('Call 999 now, or 16699 for free legal aid.', [])).toEqual([]);
  });

  it('a phone number in the cited source passes', () => {
    expect(findUngroundedClaims('Call 01712345678.', ['Contact: 01712-345678'])).toEqual([]);
  });
});

describe('the validator only counts cited provisions', () => {
  const labour = get('labour-123');
  const penal = get('penal-379');

  it('a number found only in an uncited candidate is rejected', () => {
    // s.379's "three years" is in the candidates, but the answer cites only labour-123.
    const r = validateGroundedModelAnswer('Theft is punishable with up to 3 years.', ['labour-123'], [labour, penal]);
    expect(r.isValid).toBe(false);
  });

  it('the same number passes when its provision is cited', () => {
    const r = validateGroundedModelAnswer('Theft is punishable with up to 3 years (Penal Code s.379).', ['penal-379'], [labour, penal]);
    expect(r.isValid).toBe(true);
  });

  it('general guidance (no sources) may not state a legal number', () => {
    const r = validateGroundedModelAnswer('You must complain within 30 days.', [], [labour, penal]);
    expect(r.isValid).toBe(false);
  });

  it('general guidance may still give 999 and 16699', () => {
    const r = validateGroundedModelAnswer('If you are in danger call 999. For free legal aid call 16699.', [], [labour, penal]);
    expect(r.isValid).toBe(true);
  });
});
