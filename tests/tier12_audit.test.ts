import { describe, it, expect } from 'vitest';
import { retrieve } from '@/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '@/data/legal.generated';

describe('Tier 12 Land Reforms 2023, Agri-Land 2026, Disappearance/Trafficking 2026, BMDC/Clinics, Tobacco, WPPF & SC 2009 Guidelines', () => {
  it('registers >= 106 Acts and >= 1,650 verified provisions at Tier 12', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(106);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1650);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
  });

  it('retrieves Land Reforms Act 2023 (60 bigha, benami ban, tebhaga/borga) & Agri-Land Protection 2026', () => {
    const benami = retrieve('টাকা দিয়ে অন্যের নামে জমি কিনলে (বেনামি লেনদেন) ভূমি সংস্কার আইন ২০২৩ অনুযায়ী মালিক কে হবে?', 3);
    expect(benami.some((m) => m.provision.id === 'landref-5')).toBe(true);

    const tebhaga = retrieve('বর্গা জমির উৎপন্ন ফসল তেভাগা নিয়মে কীভাবে ভাগ হয় এবং বর্গাদারের ক্রয়াধিকার কী?', 3);
    expect(tebhaga.some((m) => m.provision.id === 'landref-12' || m.provision.id === 'landref-13')).toBe(true);

    const agriland = retrieve('তিন ফসলি কৃষি জমি ভরাট করে আবাসন বা রিসোর্ট নির্মাণের বিরুদ্ধে ২০২৬ সালের আইন কী?', 3);
    expect(agriland.some((m) => m.provision.id === 'agriland-7' || m.provision.id === 'agriland-14')).toBe(true);
  });

  it('retrieves Enforced Disappearance Act 2026 & Human Trafficking Act 2026', () => {
    const gum = retrieve('গুম প্রতিরোধ ও প্রতিকার আইন ২০২৬ অনুযায়ী গুম ও গোপন আটককেন্দ্রের শাস্তি কী?', 3);
    expect(gum.some((m) => ['disapp-5', 'disapp-6', 'disapp-8', 'disapp-4'].includes(m.provision.id))).toBe(true);

    const traffick = retrieve('অবৈধ নৌপথে অভিবাসী চোরাচালান ও জবরদস্তি ঋণ-দাস শ্রমের শাস্তি ২০২৬ আইনে কী?', 3);
    expect(traffick.some((m) => m.provision.id === 'traffick-15' || m.provision.id === 'traffick-9')).toBe(true);
  });

  it('retrieves BMDC Act 2010 (fake Dr. title, negligence), Private Clinics 1982 & Tobacco Control 2026', () => {
    const bmdc = retrieve('ভুয়া ডাক্তার বা MBBS/BDS ছাড়া নামের আগে ডাক্তার পদবি ব্যবহারের শাস্তি BMDC আইনে কী?', 3);
    expect(bmdc.some((m) => m.provision.id === 'bmdc-29' || m.provision.id === 'bmdc-22')).toBe(true);

    const clinic = retrieve('প্রাইভেট ক্লিনিক বা হাসপাতালে ফির মূল্যতালিকা টানানো ও লাইসেন্স ছাড়া চালানোর বিধান কী?', 3);
    expect(clinic.some((m) => m.provision.id === 'clinic-7' || m.provision.id === 'clinic-8' || m.provision.id === 'clinic-3')).toBe(true);

    const tobacco = retrieve('স্কুল বা হাসপাতালের ১০০ মিটারের মধ্যে তামাক ও সিগারেট বিক্রি নিষিদ্ধের বিধান কী?', 3);
    expect(tobacco.some((m) => m.provision.id === 'tobacco-6b')).toBe(true);
  });

  it('retrieves Labour WPPF 5% (80:10:10), Trade Union anti-retaliation (196A) & 2009 SC Sexual Harassment Guidelines', () => {
    const wppf = retrieve('কোম্পানির নিট মুনাফার ৫% প্রফিট শেয়ার (WPPF) কোন কোম্পানিতে ও কত দিনে দিতে হয়?', 3);
    expect(wppf.some((m) => m.provision.id === 'labour-234' || m.provision.id === 'labour-232')).toBe(true);

    const union = retrieve('ট্রেড ইউনিয়ন করার কারণে কর্মচারীর ওপর প্রতিশোধমূলক ছাঁটাই করলে প্রতিকার কী?', 3);
    expect(union.some((m) => m.provision.id === 'labour-196a' || m.provision.id === 'labour-176')).toBe(true);

    const harass = retrieve('অফিস বা বিশ্ববিদ্যালয়ে যৌন হয়রানি হলে ২০০৯ সালের সুপ্রীম কোর্ট রায়ে অভিযোগ কমিটির নিয়ম কী?', 3);
    expect(harass.some((m) => m.provision.id === 'hc-harass-workplace-2009' || m.provision.id === 'hc-harass-edu-2009')).toBe(true);
  });
});
