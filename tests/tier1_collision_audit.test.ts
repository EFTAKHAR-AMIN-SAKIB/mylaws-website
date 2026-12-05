import { describe, it, expect } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalProvisions, canonicalActs, CORPUS_VERSION } from '../src/data/legal';

describe('Tier-1 Corpus Structure & Collision-Free Retrieval', () => {
  it('enforces primaryCategory, applicableScope, and compact modelDigest across all provisions', () => {
    expect(CORPUS_VERSION).toBe('2026.12.05-tier14-digest-placeholders-removed');
    expect(canonicalActs.length).toBeGreaterThanOrEqual(115);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1736);

    const bareSectionRegex = /^(?:ধারা|section|sec\.?|article|অনুচ্ছেদ)\s*[০-৯\d]+(?:\([০-৯\d]+\))?$/i;

    for (const p of canonicalProvisions) {
      expect(p.primaryCategory).toBeTruthy();
      expect(p.applicableScope).toBeTruthy();
      expect(p.modelDigest).toBeDefined();
      expect(p.modelDigest!.coreRuleBn.length).toBeGreaterThan(10);
      expect(p.modelDigest!.coreRuleBn.length).toBeLessThanOrEqual(400);
      expect(p.modelDigest!.coreRuleEn.length).toBeGreaterThan(10);
      expect(p.modelDigest!.coreRuleEn.length).toBeLessThanOrEqual(400);
      expect(p.modelDigest!.doesNotApplyWhen?.length).toBeGreaterThan(10);
      // A forum is stated only where one fits the act; the generic "police or court" placeholder and an
      // appliesWhen that only repeats the title were removed from the corpus (2026-12-05) and must not return.
      if (p.modelDigest!.forum !== undefined) expect(p.modelDigest!.forum.length).toBeGreaterThan(3);
      expect(p.modelDigest!.forum).not.toBe('Police Station (GD/FIR 999) or Competent Magistrate/Civil Court');
      if (p.title?.bn && p.modelDigest!.appliesWhen) {
        expect(p.modelDigest!.appliesWhen.startsWith(p.title.bn) && /প্রযোজ্য হলে।s*$/u.test(p.modelDigest!.appliesWhen)).toBe(false);
      }

      const bare = (p.keywords || []).filter((k) => bareSectionRegex.test(k.trim()));
      expect(bare).toEqual([]);
    }
  });

  it('retrieves NI Act Section 138 for cheque bounce in Bangla, Banglish, and English', () => {
    const bn = retrieve('ব্যাংক চেক বাউন্স বা ডিজঅনার হলে কী মামলা করব', 3).map((m) => m.provision.id);
    const banglish = retrieve('amar taka na thakay party er cheque bounce korse ki korbo', 3).map((m) => m.provision.id);
    const en = retrieve('A client gave me a cheque that bounced due to insufficient funds', 3).map((m) => m.provision.id);

    expect(bn.some((id) => id.startsWith('ni-138') || id === 'ni-141')).toBe(true);
    expect(banglish.some((id) => id.startsWith('ni-138') || id === 'ni-141')).toBe(true);
    expect(en.some((id) => id.startsWith('ni-138') || id === 'ni-141')).toBe(true);
  });

  it('routes EPZ factory salary queries to EPZ Labour Act 2019 without confusing with DIFE', () => {
    const res = retrieve('চট্টগ্রাম ইপিজেড কারখানায় বেতন বকেয়া থাকলে বেপজা বা কোথায় অভিযোগ করব', 3).map((m) => m.provision.id);
    expect(res.some((id) => id.startsWith('epz-labour-'))).toBe(true);
  });

  it('retrieves Cyber Protection Ordinance 2025 for MFS fraud and deepfake blackmail', () => {
    const mfs = retrieve('অনুমতি ছাড়া আমার বিকাশ অ্যাকাউন্ট থেকে টাকা সরিয়ে নিয়েছে', 3).map((m) => m.provision.id);
    const deepfake = retrieve('এআই ডিপফেক ছবি বানিয়ে অনলাইনে ব্ল্যাকমেইল ও যৌন হয়রানি করছে', 3).map((m) => m.provision.id);

    expect(mfs).toContain('cyber-prot-24');
    expect(deepfake.some((id) => id === 'cyber-prot-25' || id === 'pornography-8')).toBe(true);
  });

  it('retrieves Torture Prevention Act 2013 for police remand torture', () => {
    const res = retrieve('পুলিশ হেফাজতে বা রিমান্ডে নিয়ে মারধর ও নির্যাতন করলে কোন আইনে বিচার হবে', 3).map((m) => m.provision.id);
    expect(res.some((id) => id.startsWith('torture-prevention-') || id === 'custodial-torture-13')).toBe(true);
  });

  it('retrieves Nari o Shishu Act Section 25A when police refuse to file FIR over area jurisdiction', () => {
    const res = retrieve('নারী নির্যাতনের ঘটনায় অন্য থানার এলাকা বলে ওসি মামলা নিতে না চাইলে কী করব', 3).map((m) => m.provision.id);
    expect(res).toContain('nari-shishu-25a');
  });

  it('retrieves Road Transport Act 2018 for fatal accidents and extra bus fare', () => {
    const accident = retrieve('বেপরোয়া গাড়ি চালিয়ে সড়ক দুর্ঘটনায় মৃত্যু ও ক্ষতিপূরণ আইন কী', 3).map((m) => m.provision.id);
    const fare = retrieve('বাসে অতিরিক্ত ভাড়া আদায় করলে জরিমানা কত', 3).map((m) => m.provision.id);

    expect(accident.some((id) => id === 'road-105' || id === 'road-52' || id === 'road-98')).toBe(true);
    expect(fare).toContain('road-80');
  });
});
