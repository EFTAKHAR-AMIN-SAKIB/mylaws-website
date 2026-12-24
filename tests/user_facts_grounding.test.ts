import { describe, expect, it } from 'vitest';
import { findUngroundedClaims } from '@/lib/grounding';

const Q = ['একজন বিকাশ অফিসার পরিচয় দিয়ে ফোন করে আমার OTP নিয়ে নেয়, তারপর অ্যাকাউন্ট থেকে ২০,০০০ টাকা চলে গেছে। এখন কী করব?'];
const LAW = ['ধারা ২৪: অনধিক ১ বছর কারাদণ্ড, অনধিক ১০ লক্ষ টাকা জরিমানা'];

describe("the citizen's own amounts and periods in an answer", () => {
  it('may be repeated as their fact, in any way of writing the number', () => {
    for (const a of ['আপনার 20,000 টাকা ফেরত চেয়ে থানায় লিখিত অভিযোগ দিন।', 'আপনার ২০ হাজার টাকা চলে গেছে।'])
      expect(findUngroundedClaims(a, LAW, Q)).toEqual([]);
    expect(findUngroundedClaims('Your employer owes you 3 months of salary.', [], ['I was not paid for 3 months'])).toEqual([]);
  });

  it('never pass as a fine, a fee or a limit', () => {
    for (const a of ['ধারা 24 অনুযায়ী জরিমানা 20,000 টাকা।', 'এর জন্য সর্বোচ্চ 20,000 টাকা দিতে হয়।'])
      expect(findUngroundedClaims(a, LAW, Q)).toHaveLength(1);
    expect(findUngroundedClaims('He can be fined 20,000 taka.', [], ['I lost 20,000 taka'])).toHaveLength(1);
  });

  it('never pass as a deadline, a prison term or a section', () => {
    const q = ['My boss has not paid me for 3 months. Is it section 420?'];
    expect(findUngroundedClaims('You must complain within 3 months.', [], q)).toHaveLength(1);
    expect(findUngroundedClaims('It is punishable with 3 months in jail.', [], q)).toHaveLength(1);
    expect(findUngroundedClaims('Section 420 covers this.', [], q)).toHaveLength(1);
    expect(findUngroundedClaims('৩ মাসের মধ্যে অভিযোগ করতে হবে।', [], ['৩ মাস ধরে বেতন পাই না'])).toHaveLength(1);
  });

  it('other numbers and other units are still refused', () => {
    expect(findUngroundedClaims('আপনার 25,000 টাকা গেছে।', LAW, Q)).toHaveLength(1);
    expect(findUngroundedClaims('You waited 3 years.', [], ['I waited 3 months'])).toHaveLength(1);
    expect(findUngroundedClaims('আপনার 20,000 টাকা গেছে।', LAW)).toHaveLength(1);
  });
});

describe('a number right before a full stop', () => {
  it('is checked like any other', () => {
    expect(findUngroundedClaims('Call the labour office on 16104.', LAW)).toHaveLength(1);
    expect(findUngroundedClaims('Call the labour office on 16357.', LAW)).toEqual([]);
  });
});

describe('the bKash helpline', () => {
  it('is accepted only in a sentence about bKash, and only the checked number', () => {
    expect(findUngroundedClaims('এখনই বিকাশের হেল্পলাইন 16247 নম্বরে ফোন করুন।', LAW)).toEqual([]);
    expect(findUngroundedClaims('Call the bank on 16247.', LAW)).toHaveLength(1);
    expect(findUngroundedClaims('Call bKash on 16248.', LAW)).toHaveLength(1);
  });
});
