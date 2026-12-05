import { describe, it, expect } from 'vitest';
import { retrieve } from '@/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '@/data/legal.generated';

describe('Tier 10 Procedural Codes, Stamp, Court-Fees, Easements & 2026 Refinements', () => {
  it('registers >= 91 Acts and >= 1,572 verified provisions with corrected Legal Aid Act URL', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(91);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1572);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
    const legalAidAct = canonicalActs.find((a) => a.id === 'act_legal_aid_2000');
    expect(legalAidAct?.officialUrl).toBe('https://bdlaws.minlaw.gov.bd/act-834.html');
  });

  it('retrieves 2026 Legal Aid mandatory pre-case mediation (s.21B/21C) and Nari o Shishu s.9B', () => {
    const med = retrieve('তফসিলভুক্ত বিরোধে মামলার আগে লিগ্যাল এইডে বাধ্যতামূলক মামলাপূর্ব মধ্যস্থতা ২১খ', 3);
    expect(med.some((m) => m.provision.id === 'legalaid-21b' || m.provision.id === 'legalaid-21c')).toBe(true);

    const marriagePromise = retrieve('বিয়ের প্রলোভন দেখিয়ে শারীরিক সম্পর্ক ধারা ৯খ শাস্তি কী', 3);
    expect(marriagePromise.some((m) => m.provision.id === 'nari-shishu-9b')).toBe(true);
  });

  it('retrieves SAT 1950 khaikhalashi 7-year mortgage redemption (s.95) and diluvion 30-year recovery (s.86)', () => {
    const mortgage = retrieve('খাইখালাসি জমি বন্ধক ৭ বছর মেয়াদ শেষ হলে জমি ফেরত SAT ৯৫', 3);
    expect(mortgage.some((m) => m.provision.id === 'sat-95')).toBe(true);

    const diluvion = retrieve('নদীভাঙনে হারানো জমি ৩০ বছরের মধ্যে জেগে উঠলে মালিকানা', 3);
    expect(diluvion.some((m) => m.provision.id === 'sat-86')).toBe(true);
  });

  it('retrieves Stamp Act s.35 validation penalty, Court-Fees remand refund s.13, and CPC s.51 decree execution', () => {
    const stamp = retrieve('সাদা কাগজে বা স্ট্যাম্প ছাড়া লেখা চুক্তিপত্র আদালতে প্রমাণ হিসেবে চলবে কিনা', 3);
    expect(stamp.some((m) => m.provision.id === 'stamp-35')).toBe(true);

    const fees = retrieve('আপিলের পর মামলা রিমান্ডে পাঠালে জমা দেওয়া কোর্ট-ফি ফেরত পাবো কিনা', 3);
    expect(fees.some((m) => m.provision.id === 'courtfees-13' || m.provision.id === 'cpc-149')).toBe(true);

    const exec = retrieve('দেওয়ানি মামলায় ডিক্রি পাওয়ার পর বিবাদী জমি না ছাড়লে ডিক্রি জারি ৫১', 3);
    expect(exec.some((m) => m.provision.id === 'cpc-51')).toBe(true);
  });

  it('retrieves Easements Act s.13 landlocked necessity & s.15/35 20-year right of way injunction', () => {
    const necessity = retrieve('পেছনের জমি কিনে রাস্তাহীন হয়ে পড়লে যাতায়াতের অপরিহার্য পথ ইজমেন্ট ১৩', 3);
    expect(necessity.some((m) => m.provision.id === 'easement-13')).toBe(true);

    const wall = retrieve('টানা ২০ বছর ব্যবহার করা চলাচলের পথ প্রতিবেশী দেয়াল দিয়ে বন্ধ করলে নিষেধাজ্ঞা', 3);
    expect(wall.some((m) => m.provision.id === 'easement-15' || m.provision.id === 'easement-35')).toBe(true);
  });
});
