import { describe, it, expect } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalProvisions } from '../src/data/legal';

describe('Tier-3 Complete Constitution of Bangladesh Coverage & Retrieval', () => {
  it('contains all 167 Constitutional provisions covering Articles 1 through 153', () => {
    const constProvs = canonicalProvisions.filter((p) => p.actId === 'act_constitution_1972');
    expect(constProvs.length).toBe(167);
    expect(constProvs.some((p) => p.id === 'constitution-1')).toBe(true);
    expect(constProvs.some((p) => p.id === 'constitution-7')).toBe(true);
    expect(constProvs.some((p) => p.id === 'constitution-141a')).toBe(true);
    expect(constProvs.some((p) => p.id === 'constitution-153')).toBe(true);

    const art102 = constProvs.find((p) => p.id === 'constitution-102-1');
    expect(art102?.sourceUrl).toBe('https://bdlaws.minlaw.gov.bd/act-367/section-24659.html');
  });

  it('retrieves Article 7 for people sovereignty & constitutional supremacy', () => {
    const res = retrieve('সংবিধানের ৭ অনুচ্ছেদ অনুযায়ী সকল ক্ষমতার মালিক কে এবং সর্বোচ্চ আইন কী', 3).map((m) => m.provision.id);
    expect(res).toContain('constitution-7');
  });

  it('retrieves Emergency Articles 141A-141C when asking about emergency suspension of rights', () => {
    const res = retrieve('দেশে জরুরি অবস্থা ঘোষণা করলে নাগরিকের মৌলিক অধিকার কী হয়', 3).map((m) => m.provision.id);
    expect(res.some((id) => id === 'constitution-141a' || id === 'constitution-141b' || id === 'constitution-141c')).toBe(true);
  });

  it('retrieves Article 117 & 135 for civil servant Administrative Tribunal vs dismissal safeguards', () => {
    const res = retrieve('সরকারি কর্মচারী বরখাস্ত হলে প্রশাসনিক ট্রাইব্যুনালে যাওয়ার সাংবিধানিক বিধান কী', 3).map((m) => m.provision.id);
    expect(res.some((id) => id === 'constitution-117' || id === 'constitution-135')).toBe(true);
  });

  it('retrieves Article 122 for minimum voter eligibility age', () => {
    const res = retrieve('বাংলাদেশে ভোটার তালিকায় নাম ওঠার সাংবিধানিক যোগ্যতা ও বয়স কী', 3).map((m) => m.provision.id);
    expect(res).toContain('constitution-122');
  });

  it('retrieves Article 77 for Ombudsman and Article 8(2) for State Policy enforceability', () => {
    const omb = retrieve('সংবিধানে ন্যায়পাল (Ombudsman) প্রতিষ্ঠার বিধান কোন অনুচ্ছেদে', 3).map((m) => m.provision.id);
    const prin = retrieve('সংবিধানের দ্বিতীয় ভাগের রাষ্ট্র পরিচালনার মূলনীতি আদালতে বলবৎযোগ্য কি না', 3).map((m) => m.provision.id);

    expect(omb).toContain('constitution-77');
    expect(prin).toContain('constitution-8');
  });
});
