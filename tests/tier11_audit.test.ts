import { describe, it, expect } from 'vitest';
import { retrieve } from '@/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '@/data/legal.generated';

describe('Tier 11 Gambling 2026, DPDP 2026, Customs 2023, AML/FERA, Cooperative & DMP', () => {
  it('registers >= 98 Acts and >= 1,615 verified provisions from Tier 11 onwards', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(98);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1615);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
  });

  it('retrieves Prevention of Gambling Act 2026 (replacing repealed 1867 & Cyber s.20) for online betting & ads', () => {
    const betting = retrieve('অনলাইন বেটিং বা 1xBet অ্যাপ চালানো ও খেলার শাস্তি ২০২৬ আইনে কী?', 3);
    expect(betting.some((m) => ['gambling-6', 'gambling-17', 'gambling-5', 'gambling-16'].includes(m.provision.id))).toBe(true);

    const promo = retrieve('ইনফ্লুয়েন্সার বা ইউটিউবার জুয়ার বিজ্ঞাপন ও রেফারেল করলে কোন ধারায় অপরাধ হবে?', 3);
    expect(promo.some((m) => m.provision.id === 'gambling-11' || m.provision.id === 'gambling-38')).toBe(true);
  });

  it('retrieves Personal Data Protection Act 2026 for erasure, breach, administrative fines & compensation', () => {
    const erase = retrieve('অ্যাপ বা কোম্পানি থেকে নিজের সকল ব্যক্তিগত তথ্য মুছে ফেলার অধিকার DPDP ১৩', 3);
    expect(erase.some((m) => m.provision.id === 'dpdp-13')).toBe(true);

    const fine = retrieve('ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ অনুযায়ী ডেটা অধিকার লঙ্ঘনে জরিমানা কত?', 3);
    expect(fine.some((m) => m.provision.id === 'dpdp-32' || m.provision.id === 'dpdp-35')).toBe(true);
  });

  it('retrieves Customs Act 2023 baggage temporary detention (DM) and 3-month appeal', () => {
    const baggage = retrieve('বিমানবন্দরে সঠিক ঘোষণা দিয়ে পণ্য সাময়িক আটক রেখে ফেরত নেওয়া কাস্টমস ১৫৭', 3);
    expect(baggage.some((m) => m.provision.id === 'customs-157' || m.provision.id === 'customs-154')).toBe(true);

    const appeal = retrieve('কাস্টমস জরিমানা বা বাজেয়াপ্তির আদেশের বিরুদ্ধে কত দিনে আপিল করতে হয় ২২০', 3);
    expect(appeal.some((m) => m.provision.id === 'customs-220' || m.provision.id === 'customs-203')).toBe(true);
  });

  it('retrieves Money Laundering Act 2012 (BFIU freeze/appeal) & FERA 1947 (hundi ban)', () => {
    const bfiu = retrieve('বিএফআইইউ (BFIU) বা আদালতের মাধ্যমে ব্যাংক হিসাব অবরুদ্ধ হলে হাইকোর্টে আপিল কত দিনে?', 3);
    expect(bfiu.some((m) => m.provision.id === 'aml-16' || m.provision.id === 'aml-23' || m.provision.id === 'aml-14')).toBe(true);

    const hundi = retrieve('হুন্ডির মাধ্যমে বিদেশে টাকা পাঠানো বা অনুমোদন ছাড়া ডলার কেনাবেচার শাস্তি FERA', 3);
    expect(hundi.some((m) => m.provision.id === 'fera-5' || m.provision.id === 'fera-4' || m.provision.id === 'fera-23')).toBe(true);
  });

  it('retrieves Cooperative Societies Act 2001 (bank word ban, 10% inquiry) & DMP Ordinance 1976', () => {
    const coop = retrieve('সমবায় সমিতির নামে ব্যাংক শব্দ ব্যবহার ও অনুমোদন ছাড়া ব্যাংকিং ব্যবসায় শাস্তি ২৩ক ২৩খ', 3);
    expect(coop.some((m) => m.provision.id === 'coop-23b' || m.provision.id === 'coop-23a')).toBe(true);

    const inquiry = retrieve('সমবায় সমিতির ১০% সদস্য আবেদন করলে নিবন্ধক তদন্ত করতে পারেন কিনা ৪৯', 3);
    expect(inquiry.some((m) => m.provision.id === 'coop-49')).toBe(true);

    const dmp = retrieve('ঢাকায় রাস্তা বা জনস্থানে নারী উত্ত্যক্ত (ইভটিজিং) করলে ডিএমপি আইনে শাস্তি ৭৬', 3);
    expect(dmp.some((m) => m.provision.id === 'dmp-76')).toBe(true);
  });
});
