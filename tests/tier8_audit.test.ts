import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '../src/data/legal';

describe('Tier 8 Local Govt, VAT, Banking/Deposit Protection 2026, Insurance & Labour 2026 Amendments', () => {
  it('preserves all 84 Tier 8 Acts and >=1,515 provisions at Tier 8+ corpus versions', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(84);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1515);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
  });

  it('retrieves Union Parishad & City Corporation Citizen Charter, holding tax objections, and clinic registration', () => {
    const upCharter = retrieve('ইউনিয়ন পরিষদের নাগরিক সনদ ও ওয়ারিশ/নাগরিক সেবার সময়সীমা কোথায় বাধ্যতামূলক?', 5);
    expect(upCharter.some((m) => m.provision.id === 'up-49')).toBe(true);

    const ccTax = retrieve('সিটি কর্পোরেশন হোল্ডিং ট্যাক্স বেশি নির্ধারণ করলে কীভাবে আপত্তি ও আপিল করা যায়?', 5);
    expect(ccTax.some((m) => m.provision.id === 'cc-88' || m.provision.id === 'cc-116')).toBe(true);
  });

  it('retrieves VAT Act 2012 BIN display, Mushak-6.3 invoice, 3-month refunds, and fake chalan offences', () => {
    const vatInvoice = retrieve('দোকান বা রেস্টুরেন্ট ভ্যাট নেওয়ার পর কর চালানপত্র মূসক ৬.৩ না দিলে ও সনদ না টানালে আইন কী?', 5);
    expect(vatInvoice.some((m) => m.provision.id === 'vat-51' || m.provision.id === 'vat-13')).toBe(true);

    const vatRefund = retrieve('অতিরিক্ত বা ঋণাত্মক ভ্যাট রিফান্ড কত দিনের মধ্যে পাওয়া যায়?', 5);
    expect(vatRefund.some((m) => m.provision.id === 'vat-68' || m.provision.id === 'vat-72')).toBe(true);
  });

  it('retrieves Bank Company 1991 (unclaimed 10y, nominee/heirs, willful defaulter 27B) & Deposit Protection 2026', () => {
    const unclaimed = retrieve('১০ বছর অদাবিকৃত বা নিষ্ক্রিয় ব্যাংক আমানতের টাকা কি মালিক বা ওয়ারিশ ফেরত পেতে পারেন?', 5);
    expect(unclaimed.some((m) => m.provision.id === 'bank-35')).toBe(true);

    const nominee = retrieve('ব্যাংক আমানতে নমিনি বনাম ওয়ারিশদের আইনি অধিকার ও ব্যাংক লকার খোলার নিয়ম কী?', 5);
    expect(nominee.some((m) => m.provision.id === 'bank-103' || m.provision.id === 'bank-107')).toBe(true);

    const willful = retrieve('ইচ্ছাকৃত খেলাপি ঋণগ্রহীতা হলে বিদেশ ভ্রমণ ও ট্রেড লাইসেন্স নিষেধাজ্ঞা ও আপিল প্রক্রিয়া কী?', 5);
    expect(willful.some((m) => m.provision.id === 'bank-27b')).toBe(true);

    const depCap = retrieve('ব্যাংক বন্ধ বা অবসায়ন হলে আমানত সুরক্ষা আইন ২০২৬ অনুযায়ী কত টাকা ও কত দিনে ফেরত পাওয়া যায়?', 5);
    expect(depCap.some((m) => m.provision.id === 'dep-protect-21' || m.provision.id === 'dep-protect-23')).toBe(true);
  });

  it('retrieves Insurance Act 2010 90-day +5% delay interest, 2-year incontestability & surrender value', () => {
    const delayInt = retrieve('৯০ দিনের মধ্যে বীমা দাবি পরিশোধ না করলে কোম্পানি কত শতাংশ সুদ দিতে বাধ্য?', 5);
    expect(delayInt.some((m) => m.provision.id === 'ins-72')).toBe(true);

    const surrender = retrieve('২ বছর চালু থাকার পর জীবন বীমা পলিসি বাতিল করে সারেন্ডার ভ্যালু বা অসত্য তথ্য অভিযোগ থেকে সুরক্ষা', 5);
    expect(surrender.some((m) => m.provision.id === 'ins-89' || m.provision.id === 'ins-68')).toBe(true);
  });

  it('confirms Bangladesh Labour (Amendment) Act 2026 updates inside corpus & retrieval', () => {
    const mat46 = canonicalProvisions.find((p) => p.id === 'labour-46');
    const fest118 = canonicalProvisions.find((p) => p.id === 'labour-118');
    const house32 = canonicalProvisions.find((p) => p.id === 'labour-32');
    const eisf151a = canonicalProvisions.find((p) => p.id === 'labour-151a');

    expect(mat46?.originalText).toContain('৬০ (ষাট) দিন');
    expect(fest118?.originalText).toContain('১৩ (তের)');
    expect(house32?.originalText).toContain('৬ (ছয়) মাসের');
    expect(eisf151a?.sectionNumber).toBe('Section 151A');

    const holiday = retrieve('শ্রমিকদের বছরে উৎসব ছুটি কত দিন ও উৎসব ছুটিতে কাজ করালে মজুরি কত?', 5);
    expect(holiday.some((m) => m.provision.id === 'labour-118')).toBe(true);
  });
});
