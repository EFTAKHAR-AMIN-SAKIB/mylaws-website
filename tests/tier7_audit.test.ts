import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalActs, canonicalProvisions, provisions, CORPUS_VERSION } from '../src/data/legal';

describe('Tier 7 Citizen Everyday Domains (Personal/Gift 2026, NID, Passport, Arbitration, Companies, Building, Tax 2026, Disability)', () => {
  it('preserves all 78 Tier 7 Acts and >=1,472 provisions at Tier 7+ corpus versions', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(78);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1472);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
  });

  it('retrieves Shariat inheritance, Muslim marriage registration (free copy), and TPA 2026 lifetime usufruct gift', () => {
    const faraiz = retrieve('মুসলিম উত্তরাধিকার বা ফারায়েজ অনুযায়ী সম্পত্তি বণ্টন কোন আইনে হয়?', 5);
    expect(faraiz.some((m) => m.provision.id === 'shariat-2')).toBe(true);

    const kabin = retrieve('বিবাহ রেজিস্ট্রির পর কাজীর কাছ থেকে কাবিননামার সত্যায়িত কপি কি বিনামূল্যে পাওয়া যায়?', 5);
    expect(kabin.some((m) => m.provision.id === 'mmr-9' || m.provision.id === 'mmr-3')).toBe(true);

    const usufruct = retrieve('মা-বাবা জীবদ্দশায় জীবনকালীন ভোগাধিকার রেখে সন্তানকে জমি দান (lifetime usufruct gift) করতে পারেন কি?', 5);
    expect(usufruct.some((m) => m.provision.id === 'property-122a')).toBe(true);
  });

  it('retrieves Election Commission NID correction rules and Bangladesh Passport Order appeal/reasons', () => {
    const nidFix = retrieve('নির্বাচন কমিশনের ভুলে আমার এনআইডি কার্ডে নাম বা জন্ম তারিখ ভুল হলে কি ফি ছাড়া সংশোধন করা যায়?', 5);
    expect(nidFix.some((m) => m.provision.id === 'nid-8')).toBe(true);

    const nidDual = retrieve('একাধিক বা ডাবল এনআইডি নিলে এবং এনআইডি জাল করলে শাস্তি কী?', 5);
    expect(nidDual.some((m) => m.provision.id === 'nid-15' || m.provision.id === 'nid-18')).toBe(true);

    const passportAppeal = retrieve('পাসপোর্ট প্রত্যাখ্যান বা জব্দ (impound) করলে কোথায় আপিল ও লিখিত কারণ পাওয়া যায়?', 5);
    expect(passportAppeal.some((m) => m.provision.id === 'passport-10' || m.provision.id === 'passport-7')).toBe(true);
  });

  it('retrieves Arbitration Act 2001, Companies Act 1994 (incl. OPC & minority), and Building Construction Act 1952', () => {
    const arbChallenge = retrieve('সালিসী রোয়েদাদ বা Arbitration award বাতিলের আবেদন কত দিনের মধ্যে করতে হয়?', 5);
    expect(arbChallenge.some((m) => m.provision.id === 'arb-42')).toBe(true);

    const opc = retrieve('বাংলাদেশে অংশীদার ছাড়া এক ব্যক্তি কোম্পানি (One Person Company / OPC) কীভাবে গঠন করা যায়?', 5);
    expect(opc.some((m) => m.provision.id === 'comp-392b')).toBe(true);

    const rajuk = retrieve('নকশা অনুমোদন ছাড়া অবৈধ ভবন নির্মাণে রাজউক ভাঙার নোটিশ ও আপিল সময়সীমা কত দিন?', 5);
    expect(rajuk.some((m) => m.provision.id === 'bldg-3b' || m.provision.id === 'bldg-15')).toBe(true);
  });

  it('retrieves Finance Act 2026 Income Tax early-filing incentive (s.170), PSR (s.264), and Disability Rights 2013', () => {
    const taxEarly = retrieve('আয়কর রিটার্ন ১ জুলাই থেকে ৩০ সেপ্টেম্বরের মধ্যে জমা দিলে ৫% কর প্রণোদনা কি পাওয়া যায়?', 5);
    expect(taxEarly.some((m) => m.provision.id === 'tax-170')).toBe(true);

    const psr = retrieve('ব্যাংক ঋণ, ফ্ল্যাট রেজিস্ট্রি ও সঞ্চয়পত্রে রিটার্ন দাখিলের প্রমাণ বা পিএসআর (PSR) কোথায় লাগে?', 5);
    expect(psr.some((m) => m.provision.id === 'tax-264')).toBe(true);

    const busSeat = retrieve('গণপরিবহনে বা বাসে প্রতিবন্ধী ব্যক্তিদের জন্য কত শতাংশ আসন সংরক্ষণ বাধ্যতামূলক?', 5);
    expect(busSeat.some((m) => m.provision.id === 'disability-32')).toBe(true);

    const disabledHeir = retrieve('প্রতিবন্ধিতার কারণে উত্তরাধিকারের সম্পত্তি থেকে বঞ্চিত করলে বা সম্পদ আত্মসাৎ করলে শাস্তি কী?', 5);
    expect(disabledHeir.some((m) => m.provision.id === 'disability-37')).toBe(true);
  });

  it('keeps Tier 7 Corpus metadata accurate on Election Commission NID & Finance Act 2026 Income Tax', () => {
    const nid4 = provisions.find((p) => p.id === 'nid-4');
    const tax170 = canonicalProvisions.find((p) => p.id === 'tax-170');
    const prop122a = canonicalProvisions.find((p) => p.id === 'property-122a');

    expect(nid4?.act.en).toContain('2010');
    expect(tax170?.originalText).toContain('৫%');
    expect(prop122a?.originalText).toContain('lifetime usufruct rights');
  });
});
