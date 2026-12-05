import { describe, it, expect } from 'vitest';
import { retrieve } from '@/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '@/data/legal.generated';

describe('Tier 13 Digital Expansion: Telecom 2026 (act-1680), ICT Act 2006 E-Contracts, Cyber Protection 2026 Procedure & BTRC Directives', () => {
  it('registers >= 106 Acts and >= 1,687 verified provisions at Tier 13', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(106);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1687);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
  });

  it('verifies ICT Act 2006 (act-950) fixes and retrieves e-contract & digital signature rules', () => {
    for (const repId of ['ict-54', 'ict-56', 'ict-57']) {
      const p = canonicalProvisions.find((x) => x.id === repId);
      expect(p).toBeDefined();
      expect(p?.legalStatus).toBe('repealed');
      expect(p?.sourceUrl).toMatch(/^https:\/\/bdlaws\.minlaw\.gov\.bd\/act-950\/section-\d+\.html$/);
    }

    const ict65 = canonicalProvisions.find((x) => x.id === 'ict-65');
    expect(ict65?.sourceUrl).toBe('https://bdlaws.minlaw.gov.bd/act-950/section-28876.html');
    expect(ict65?.title.en).toMatch(/Electronic Signature Certificate/i);

    const econtract = retrieve('ইমেইল বা অনলাইন ই-চুক্তি এবং ডিজিটাল স্বাক্ষর কি কাগজের লিখিত চুক্তির মতো আইনত বৈধ?', 3);
    expect(econtract.some((m) => ['ict-6', 'ict-7', 'ict-13', 'ict-15'].includes(m.provision.id))).toBe(true);

    const dispatch = retrieve('When and where is an email e-contract legally deemed dispatched and received in Bangladesh?', 3);
    expect(dispatch.some((m) => m.provision.id === 'ict-15' || m.provision.id === 'ict-14')).toBe(true);

    const tribunal = retrieve('বাংলাদেশে সাইবার ট্রাইব্যুনাল কোন আইনের কোন ধারায় গঠিত হয়?', 3);
    expect(tribunal.some((m) => m.provision.id === 'ict-68' || m.provision.id === 'cyber-prot-41')).toBe(true);
  });

  it('retrieves consolidated 2026 Telecom Amendment (act-1680 -> act-857) rules & safeguards', () => {
    const t66 = canonicalProvisions.find((x) => x.id === 'telecom-66');
    expect(t66?.plainExplanation.en).toContain('49 crore');
    expect(t66?.plainExplanation.bn).toContain('৪৯ কোটি');

    const aiClone = retrieve('AI দিয়ে কারো কণ্ঠস্বর বা ছবি নকল করে ফোনে ক্ষতি করলে টেলিযোগাযোগ আইনের ২০২৬ সংশোধনীতে শাস্তি কী?', 3);
    expect(aiClone.some((m) => m.provision.id === 'telecom-70')).toBe(true);

    const onlineComp = retrieve('বিটিআরসিতে অনলাইনে অভিযোগ করলে কত কার্যদিবসের মধ্যে প্রাথমিক পদক্ষেপ ও চূড়ান্ত নিষ্পত্তি করতে হয়?', 3);
    expect(onlineComp.some((m) => m.provision.id === 'telecom-59a' || m.provision.id === 'btrc-harassment-helpline-100')).toBe(true);

    const cdrTap = retrieve('অনুমোদন ছাড়া বা ছদ্মবেশে কারো কল লিস্ট (CDR) সংগ্রহ ও সিম তথ্য দিয়ে নাগরিকের ওপর নজরদারির দণ্ড কী?', 3);
    expect(cdrTap.some((m) => m.provision.id === 'telecom-72a' || m.provision.id === 'telecom-71')).toBe(true);

    const intercept = retrieve('সরকার কখন আইনানুগ ইন্টারসেপশন বা আড়িপাতার অনুমোদন নিতে পারে এবং সাক্ষ্য হিসেবে কখন গ্রহণযোগ্য হয়?', 3);
    expect(intercept.some((m) => m.provision.id === 'telecom-97a' || m.provision.id === 'telecom-97b')).toBe(true);
  });

  it('retrieves Cyber Protection Act 2026 (act-1710) procedure, blocking, search, preservation & bail rules', () => {
    const blocking = retrieve('কোনো ওয়েবসাইট বা সোশ্যাল মিডিয়া কন্টেন্ট ব্লক করার কত দিনের মধ্যে সাইবার ট্রাইব্যুনালের অনুমোদন নিতে হয়?', 3);
    expect(blocking.some((m) => m.provision.id === 'cyber-prot-8')).toBe(true);

    const screening = retrieve('সাইবার সুরক্ষা আইনের ধারা ২১, ২৫ বা ২৬-এ মামলা হলে ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটের যাচাই ও ভিত্তিহীন মামলা খারিজের নিয়ম কী?', 3);
    expect(screening.some((m) => m.provision.id === 'cyber-prot-31')).toBe(true);

    const warrantless = retrieve('When can cyber police conduct warrantless search or arrest under Cyber Protection Act 2026?', 3);
    expect(warrantless.some((m) => m.provision.id === 'cyber-prot-35' || m.provision.id === 'cyber-prot-34')).toBe(true);

    const preserve = retrieve('তদন্তের স্বার্থে সার্ভারের ডাটা বা লগ কত দিন সংরক্ষণ রাখার আদেশ দেওয়া যায় এবং ল্যাপটপ জব্দের সীমা কী?', 3);
    expect(preserve.some((m) => m.provision.id === 'cyber-prot-36' || m.provision.id === 'cyber-prot-37')).toBe(true);

    const bail = retrieve('সাইবার সুরক্ষা আইন ২০২৬-এর কোন কোন ধারা জামিনযোগ্য ও আদালতের সম্মতিতে আপোষযোগ্য?', 3);
    expect(bail.some((m) => m.provision.id === 'cyber-prot-46')).toBe(true);
  });

  it('verifies updated BTRC 10-SIM limit & NEIR IMEI verification directives', () => {
    const simLimit = canonicalProvisions.find((x) => x.id === 'btrc-sim-limit');
    expect(simLimit?.plainExplanation.en).toContain('10 SIM cards');
    expect(simLimit?.plainExplanation.bn).toContain('১০টি সিম');

    const simQuery = retrieve('একটি এনআইডি (NID) দিয়ে সর্বোচ্চ কয়টি সিম নিবন্ধন ও চালু রাখা যায় এবং *16001# দিয়ে কীভাবে চেক করে?', 3);
    expect(simQuery.some((m) => m.provision.id === 'btrc-sim-limit' || m.provision.id === 'btrc-sim-verification-16001')).toBe(true);

    const neirQuery = retrieve('নতুন মোবাইল ফোন কেনার আগে বিটিআরসির NEIR সিস্টেমে *16161# বা 16002 দিয়ে IMEI বৈধতা কীভাবে যাচাই করব?', 3);
    expect(neirQuery.some((m) => m.provision.id === 'btrc-neir-imei-16161')).toBe(true);
  });
});
