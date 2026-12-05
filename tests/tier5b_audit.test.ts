import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '../src/data/legal';

describe('Tier 5B Citizen-Urgent Statutes (Drugs 2023, Migrants 2013, Artha Rin, MRA, Village Courts, Admin Tribunal)', () => {
  it('registers at least 69 Acts and 1,355 provisions including Tier 5B statutes', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(69);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1355);
    expect(CORPUS_VERSION.startsWith('2026.12.')).toBe(true);
  });

  it('retrieves active Drugs & Cosmetics Act 2023 instead of repealed 1982 Ordinance', () => {
    const expiredMed = retrieve('ফার্মেসি মেয়াদোত্তীর্ণ ঔষধ বা প্রেসক্রিপশন ছাড়া এন্টিবায়োটিক বিক্রি করলে কোন আইন প্রযোজ্য?', 5);
    expect(expiredMed.some((m) => m.provision.id === 'drugs-2023-40')).toBe(true);

    const busMed = retrieve('বাসে বা ফুটপাতে ফেরি করে ঔষধ বিক্রি করা কি আইনত বৈধ?', 5);
    expect(busMed.some((m) => m.provision.id === 'drugs-2023-70')).toBe(true);

    const fakeMed = retrieve('নকল ঔষধ বা নকল কসমেটিকস বিক্রির বিরুদ্ধে ২০২৩ সালের আইন কী বলে?', 5);
    expect(fakeMed.some((m) => m.provision.id.startsWith('drugs-2023-'))).toBe(true);
  });

  it('retrieves Overseas Employment & Migrants Act 2013 for visa fraud, dalal, and withheld passport', () => {
    const visaFraud = retrieve('বিদেশ পাঠানোর নামে দালাল টাকা নিয়েছে এবং পাসপোর্ট আটকে রেখেছে, কীভাবে টাকা উদ্ধার করব?', 5);
    expect(visaFraud.some((m) => m.provision.id === 'migrants-31' || m.provision.id === 'migrants-43')).toBe(true);

    const visaSale = retrieve('অবৈধভাবে ভিসা কেনাবেচা ও ভুয়া চাকরির আশ্বাসের শাস্তি কী?', 5);
    expect(visaSale.some((m) => m.provision.id === 'migrants-33' || m.provision.id === 'migrants-31')).toBe(true);
  });

  it('retrieves Artha Rin Adalat Ain 2003 for 200% interest cap, 50% appeal deposit, and heirs exemption', () => {
    const interest = retrieve('ব্যাংক আসল ঋণের ওপর ২০০% সুদের বেশি দাবি করে অর্থঋণ আদালতে মামলা করতে পারে কি?', 5);
    expect(interest.some((m) => m.provision.id === 'artharin-47')).toBe(true);

    const appeal = retrieve('অর্থঋণ আদালতের রায়ের বিরুদ্ধে আপিল করতে কত শতাংশ টাকা জমা দিতে হয়?', 5);
    expect(appeal.some((m) => m.provision.id === 'artharin-41')).toBe(true);

    const heirs = retrieve('মূল ঋণগ্রহীতা মারা গেলে তার ওয়ারিশদের কি অর্থঋণ মামলায় দেওয়ানি জেলে পাঠানো যায়?', 5);
    expect(heirs.some((m) => m.provision.id === 'artharin-34')).toBe(true);
  });

  it('retrieves Microcredit Regulatory Authority Act 2006 for unlicensed NGO/samity loans', () => {
    const mra = retrieve('এমআরএ সনদ ছাড়া এনজিও বা সমিতি ক্ষুদ্রঋণ ব্যবসা করলে কী শাস্তি হবে?', 5);
    expect(mra.some((m) => m.provision.id === 'mra-15' || m.provision.id === 'mra-35')).toBe(true);
  });

  it('retrieves Village Courts Act 2006 for 3 lakh BDT jurisdiction and lawyer ban', () => {
    const cap = retrieve('ইউনিয়ন পরিষদের গ্রাম আদালতে সর্বোচ্চ কত টাকার বিরোধ বিচার করা যায়?', 5);
    expect(cap.some((m) => m.provision.id === 'gram-7' || m.provision.id === 'gram-3')).toBe(true);

    const noLawyer = retrieve('গ্রাম আদালতে মামলা পরিচালনার জন্য উকিল বা আইনজীবী নিয়োগ করা যায় কি?', 5);
    expect(noLawyer.some((m) => m.provision.id === 'gram-14')).toBe(true);
  });

  it('retrieves Administrative Tribunals Act 1980 for civil servant dismissal and court bar', () => {
    const govtJob = retrieve('সরকারি চাকরিজীবী বরখাস্ত বা পেনশন নিয়ে প্রশাসনিক ট্রাইব্যুনালে কত দিনের মধ্যে আবেদন করবেন?', 5);
    expect(govtJob.some((m) => m.provision.id === 'admin-trib-4' || m.provision.id === 'admin-trib-10')).toBe(true);
  });
});
