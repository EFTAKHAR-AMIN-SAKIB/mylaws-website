/**
 * A model answer in the wrong language is rejected like any other validator failure.
 * Found in the 2026-12-05 live check: "My factory does not give maternity leave" (English) got a
 * complete Bangla answer from the model.
 */
import { describe, expect, it } from 'vitest';
import { answerLanguageMismatch, rejectionCategory } from '../src/lib/meta';

const BANGLA_REPLY =
  'আপনি যদি কোনো বেসরকারি কারখানায় অন্তত 6 মাস ধরে কাজ করে থাকেন, তবে আপনি মোট 120 দিনের মাতৃত্বকালীন ছুটি পাওয়ার অধিকার রাখেন। ' +
  'বাংলাদেশ শ্রম আইন, 2006-এর ধারা 46 অনুযায়ী মালিকপক্ষ এই সুবিধা দিতে বাধ্য। ডিআইএফই (DIFE) হটলাইন 16104 নম্বরে কল করুন।';
const ENGLISH_REPLY =
  'If you have worked at the factory for at least 6 months, Section 46 of the Labour Act 2006 gives you 120 days of paid ' +
  'maternity leave. You can complain to DIFE (কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর) on 16104.';

describe('model answers must be in the requested language', () => {
  it('rejects a Bangla reply to an English question', () => {
    const reason = answerLanguageMismatch(BANGLA_REPLY, 'en');
    expect(reason).toMatch(/requested language/);
    expect(rejectionCategory(reason as string)).toBe('wrong_language');
  });

  it('rejects an English reply to a Bangla question', () => {
    expect(answerLanguageMismatch(ENGLISH_REPLY.replace(/\(.*?\)/, ''), 'bn')).toMatch(/requested language/);
  });

  it('accepts a Bangla reply with English glosses, and an English reply naming a Bangla office', () => {
    expect(answerLanguageMismatch(BANGLA_REPLY, 'bn')).toBeNull();
    expect(answerLanguageMismatch(ENGLISH_REPLY, 'en')).toBeNull();
  });

  it('ignores replies too short to judge', () => {
    expect(answerLanguageMismatch('ধারা 46', 'en')).toBeNull();
  });
});
