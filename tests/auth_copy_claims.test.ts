/**
 * The sign-in screens must state the real daily limit and must not promise "100%" citations
 * (some provisions are still auto_checked, see docs/corpus_review/).
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { DEFAULT_DAILY_LIMIT } from '../src/lib/userDb';

const FILES = ['src/app/login/page.tsx', 'src/components/AuthModal.tsx'];
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toBn = (n: number) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

describe('Sign-in copy matches the product', () => {
  it('the default daily limit is 30', () => {
    expect(DEFAULT_DAILY_LIMIT).toBe(30);
  });

  for (const file of FILES) {
    it(`${file} states the real daily limit in both languages`, () => {
      const s = fs.readFileSync(file, 'utf8');
      expect(s.toLowerCase()).toContain(`up to ${DEFAULT_DAILY_LIMIT} free ai questions a day`);
      expect(s).toContain(`${toBn(DEFAULT_DAILY_LIMIT)}টি বিনামূল্যে এআই প্রশ্ন`);
      expect(s).not.toMatch(/10 (free|verified) AI/);
      expect(s).not.toMatch(/১০টি (ফ্রি|এআই)|বিনামূল্যে ১০টি/);
      expect(s).not.toMatch(/100% statutory|শতভাগ নির্ভরযোগ্য/);
    });
  }
});
