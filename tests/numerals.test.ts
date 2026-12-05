import { describe, expect, it } from 'vitest';
import { formatDigits } from '../src/lib/text';

describe('numerals setting', () => {
  it('keeps ASCII digits by default and in English', () => {
    expect(formatDigits('ধারা ১২৩, 7 কার্যদিবস', 'bn', 'latin')).toBe('ধারা 123, 7 কার্যদিবস');
    expect(formatDigits('Section 123 within 7 days', 'en', 'bangla')).toBe('Section 123 within 7 days');
  });
  it('shows Bangla digits in Bangla text when chosen', () => {
    expect(formatDigits('ধারা 123, 16699 নম্বরে', 'bn', 'bangla')).toBe('ধারা ১২৩, ১৬৬৯৯ নম্বরে');
  });
  it('handles empty input', () => {
    expect(formatDigits(undefined, 'bn', 'bangla')).toBe('');
  });
});
