import { describe, it, expect } from 'vitest';
import { retrieve } from '@/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '@/data/legal.generated';

describe('Tier 14 Threats Expansion: CrPC 2026 (act-1640), Nari/Narcotics 2026, Acid Crime, Speedy Trial, Anti-Terrorism, Mobile Court, Special Powers, Explosives, Fire & Food Hoarding', () => {
  it('registers >= 115 Acts and >= 1,736 verified provisions at Tier 14', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(115);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1736);
    expect(CORPUS_VERSION).toBe('2026.12.04-tier14-crpc26-acid-speedy-ata-mobile-spa-explosive-fire-food');
  });

  it('verifies 2026 CrPC Reforms (act-1640) and retrieves arrest memo, shown-arrest, interim discharge & 60-wd investigation', () => {
    const crpc54 = canonicalProvisions.find((x) => x.id === 'crpc-54');
    expect(crpc54?.sourceUrl).toBe('https://bdlaws.minlaw.gov.bd/act-75/section-14518.html');
    expect(crpc54?.originalText).toContain('preventive detention');

    const arrestMemo = retrieve('পুলিশ কাউকে গ্রেপ্তার করলে ২৪ ঘণ্টায় পরিবারকে জানানো, গ্রেপ্তার মেমো ও ১২ ঘণ্টায় আইনজীবী সাক্ষাতের নিয়ম কী?', 3);
    expect(arrestMemo.some((m) => m.provision.id === 'crpc-46a' || m.provision.id === 'crpc-46b')).toBe(true);

    const shownArrest = retrieve('অন্য মামলায় আটক আসামিকে নতুন মামলায় শোন অ্যারেস্ট (shown arrest) দেখানোর ২০২৬ আইনি শর্ত কী?', 3);
    expect(shownArrest.some((m) => m.provision.id === 'crpc-167a')).toBe(true);

    const interim = retrieve('ভুয়া বা প্রমাণহীন এজাহারে নাম থাকলে তদন্ত শেষ হওয়ার আগেই অন্তর্বর্তী প্রতিবেদন দিয়ে অব্যাহতির বিধান কী?', 3);
    expect(interim.some((m) => m.provision.id === 'crpc-173a' || m.provision.id === 'crpc-173b')).toBe(true);
  });

  it('retrieves Nari o Shishu 2026 (24A/26A/32B), Narcotics 2026 (36A/39) & Acid Crime Prevention Act 2002', () => {
    const childTrib = retrieve('শিশু ধর্ষণের বিচারের জন্য শিশু সহিংসতা দমন ট্রাইব্যুনাল ও সাক্ষীর নিরাপত্তা সুরক্ষা ভাতার নিয়ম কী?', 3);
    expect(childTrib.some((m) => m.provision.id === 'nari-shishu-26a' || m.provision.id === 'nari-shishu-32b')).toBe(true);

    const onlineDrugs = retrieve('ফেসবুক বা টেলিগ্রাম অ্যাপে ক্রিপ্টো পেমেন্টে মাদক বিক্রি করলে ২০২৬ মাদক আইনে শাস্তি কী?', 3);
    expect(onlineDrugs.some((m) => m.provision.id === 'narcotics-2018-36a')).toBe(true);

    const acid = retrieve('এসিড নিক্ষেপে মুখ বা চোখ নষ্ট হলে বা নিক্ষেপের চেষ্টা করলে এসিড অপরাধ দমন আইন ২০০২ অনুযায়ী শাস্তি কী?', 3);
    expect(acid.some((m) => ['acid-5', 'acid-6', 'acid-4'].includes(m.provision.id))).toBe(true);
  });

  it('retrieves Speedy Trial Acts 2002 (act-888 & act-896), Anti-Terrorism 2009/2026 & Mobile Court 2009', () => {
    const speedyLo = retrieve('রাস্তা অবরোধ, চাঁদাবাজি, গাড়ি ভাঙচুর ও শক্তির মহড়ায় দ্রুত বিচার আইনে সাজা ও কত কার্যদিবসে বিচার হয়?', 3);
    expect(speedyLo.some((m) => ['speedy-lo-2', 'speedy-lo-4', 'speedy-lo-10'].includes(m.provision.id))).toBe(true);

    const speedyTrib = retrieve('চাঞ্চল্যকর হত্যা বা ধর্ষণ মামলা দ্রুত বিচার ট্রাইব্যুনালে ৯০ কার্যদিবসে নিষ্পত্তির নিয়ম কী?', 3);
    expect(speedyTrib.some((m) => m.provision.id === 'speedy-trib-10' || m.provision.id === 'speedy-trib-6')).toBe(true);

    const ata = retrieve('সন্ত্রাস বিরোধী আইন ২০২৬ সংশোধনীতে নিষিদ্ধ সত্তার সামাজিক মাধ্যমে প্রচারণা বন্ধ ও সন্ত্রাসী অর্থায়নের শাস্তি কী?', 3);
    expect(ata.some((m) => m.provision.id === 'ata-18' || m.provision.id === 'ata-7')).toBe(true);

    const mobileCourt = retrieve('মোবাইল কোর্ট (ভ্রাম্যমাণ আদালত) সর্বোচ্চ কত বছর জেল দিতে পারে এবং অভিযোগ অস্বীকার করলে কী হয়?', 3);
    expect(mobileCourt.some((m) => m.provision.id === 'mobile-court-8' || m.provision.id === 'mobile-court-6')).toBe(true);
  });

  it('retrieves Special Powers 1974, Explosive Substances 1908, Fire Prevention 2003 & Food Hoarding 2023', () => {
    const fakeCash = retrieve('জাল টাকা বা জাল সরকারি স্ট্যাম্প তৈরি ও ব্যবহারের শাস্তি বিশেষ ক্ষমতা আইনে কী?', 3);
    expect(fakeCash.some((m) => m.provision.id === 'spa-25a')).toBe(true);

    const bomb = retrieve('বোমা বা ককটেল বিস্ফোরণ ঘটানো ও সন্দেহজনক অবস্থায় বিস্ফোরক রাখার শাস্তি বিস্ফোরক দ্রব্য আইনে কী?', 3);
    expect(bomb.some((m) => m.provision.id === 'explosive-3' || m.provision.id === 'explosive-4')).toBe(true);

    const fire = retrieve('আবাসিক বা বাণিজ্যিক ভবনে অবৈধ কেমিক্যাল/দাহ্যবস্তু মজুত ও ফায়ার লাইসেন্স ছাড়া কারখানা চালানোর শাস্তি কী?', 3);
    expect(fire.some((m) => m.provision.id === 'fire-19' || m.provision.id === 'fire-4')).toBe(true);

    const hoard = retrieve('অবৈধভাবে চাল-খাদ্যশস্য মজুতদারি ও খাদ্য সংকটের গুজব ছড়ানোর শাস্তি ২০২৩ আইনে কী?', 3);
    expect(hoard.some((m) => m.provision.id === 'food-hoard-4' || m.provision.id === 'food-hoard-3')).toBe(true);
  });
});
