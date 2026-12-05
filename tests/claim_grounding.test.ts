import { describe, it, expect } from 'vitest';
import { collectNumbers, findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';
import { provisions } from '../src/data/legal';

const byId = (id: string) => provisions.find((p) => p.id === id)!;

describe('Claim-level grounding (numbers, sections, helplines)', () => {
  it('parses Bangla digits, Bangla/English number words and multipliers', () => {
    const n = collectNumbers('৩০ (ত্রিশ) দিনের মধ্যে, three years, পঞ্চাশ হাজার টাকা, 1.5 crore, 1,000 workers');
    for (const v of [30, 3, 50_000, 15_000_000, 1000]) expect(n.has(v)).toBe(true);
  });

  it('accepts an answer whose deadline and section come from the cited provision', () => {
    const src = [provisionGroundingText(byId('labour-123'))];
    const answer = 'শ্রম আইনের ধারা 123 অনুযায়ী মজুরি মেয়াদ শেষ হওয়ার 7 কর্মদিবসের মধ্যে বেতন দিতে হয়; চাকরি শেষ হলে 30 কর্মদিবসের মধ্যে সব মজুরি। DIFE হেল্পলাইন 16104।';
    expect(findUngroundedClaims(answer, src)).toEqual([]);
  });

  it('rejects the old paraphrase rule that s.123 does not contain (1,000 workers / 10 days)', () => {
    const src = [provisionGroundingText(byId('labour-123'))];
    const claims = findUngroundedClaims('1,000 জনের বেশি শ্রমিক থাকলে 10 কার্যদিবস।', src);
    expect(claims.length).toBeGreaterThan(0);
  });

  it('a sub-section marker such as "(৩)" does not ground a quantity', () => {
    const claims = findUngroundedClaims('Pay within 3 days.', ['(৩) সকল মজুরী কর্মদিবসে পরিশোধ করিতে হইবে।']);
    expect(claims.map((c) => c.kind)).toContain('quantity');
  });

  it('rejects an invented deadline even when the citation itself is valid', () => {
    const src = [provisionGroundingText(byId('labour-123'))];
    const claims = findUngroundedClaims('Under Section 123 your employer must pay within 3 days.', src);
    expect(claims.map((c) => c.kind)).toContain('quantity');
  });

  it('rejects a section number that is not in the supplied sources', () => {
    const src = [provisionGroundingText(byId('penal-379'))];
    const claims = findUngroundedClaims('দণ্ডবিধির ৩৮০ ধারায় এর শাস্তি হতে পারে।', src);
    expect(claims).toEqual([{ kind: 'section', value: '380' }]);
  });

  it('rejects an invented helpline but allows verified directory numbers', () => {
    const src = [provisionGroundingText(byId('penal-379'))];
    expect(findUngroundedClaims('Call 16699 or 999 for help.', src)).toEqual([]);
    expect(findUngroundedClaims('Call the theft hotline 33445 now.', src)).toEqual([{ kind: 'number', value: '33445' }]);
  });

  it('accepts prison term written as a numeral when the source spells it out in words', () => {
    const src = [provisionGroundingText(byId('penal-379'))];
    expect(findUngroundedClaims('Theft under Section 379 can lead to up to 3 years in prison.', src)).toEqual([]);
  });

  it('ignores act years and ordinary step numbering', () => {
    const src = [provisionGroundingText(byId('consumer-60'))];
    expect(findUngroundedClaims('Step 1: Under the Consumer Rights Protection Act 2009, file within 30 days.', src)).toEqual([]);
  });
});
