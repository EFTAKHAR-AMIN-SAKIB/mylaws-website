import { describe, expect, it } from 'vitest';
import { withoutLawLabel } from '@/lib/text';

describe('the heading "আইনের মতে:" is not said twice', () => {
  it.each([
    ['আইনের মতে: ধারা ২৫ অনুযায়ী…', 'ধারা ২৫ অনুযায়ী…'],
    ['**আইনের মতে:** ধারা ২৫', 'ধারা ২৫'],
    ['What the Law Says: Under section 25', 'Under section 25'],
    ['আইনের মতে আপনি টাকা ফেরত পাবেন।', 'আইনের মতে আপনি টাকা ফেরত পাবেন।'],
    ['বাংলাদেশের আইনের মতে: এমন', 'বাংলাদেশের আইনের মতে: এমন'],
  ])('%s', (text, out) => expect(withoutLawLabel(text)).toBe(out));
});
