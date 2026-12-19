import { describe, expect, it } from 'vitest';
import { isConsumerQuestion } from '@/lib/workflow';

// 2026-12-19: "আমার বাড়িওয়ালা অগ্রিম টাকা ফেরত দিচ্ছে না" got the consumer checklist (receipts, medicine
// photos, DNCRP) because "টাকা ফেরত" alone made it a consumer question.
describe('a rent or landlord refund is not a consumer complaint', () => {
  it('rent and landlord questions are not consumer questions', () => {
    for (const q of [
      'আমার বাড়িওয়ালা অগ্রিম টাকা ফেরত দিচ্ছে না, কী করব?',
      'বাসা ছেড়ে দিয়েছি কিন্তু বাড়ির মালিক জামানতের টাকা ফেরত দিচ্ছে না',
      'My landlord is not refunding my security deposit',
      'bariwala advance er taka ferot dicche na, fraud korche',
    ]) {
      expect(isConsumerQuestion(q), q).toBe(false);
    }
  });

  it('shop, product and delivery complaints stay consumer questions', () => {
    for (const q of [
      'দোকানদার মেয়াদোত্তীর্ণ ওষুধ বিক্রি করেছে, টাকা ফেরত দিচ্ছে না',
      'অনলাইনে অর্ডার করেছি, ডেলিভারি দেয়নি, টাকা ফেরত দিচ্ছে না',
      'The shop sold me a fake product and will not give a refund',
      'নকল পণ্য দিয়েছে, টাকা ফেরত চাই',
      'আমার দোকান ভাড়ার জায়গায় মেয়াদ শেষ পণ্য বিক্রি করছে পাশের দোকান',
    ]) {
      expect(isConsumerQuestion(q), q).toBe(true);
    }
  });
});
