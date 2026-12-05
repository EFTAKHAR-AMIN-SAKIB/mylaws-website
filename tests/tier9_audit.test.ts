import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '../src/data/legal';

describe('Tier 9 Final Pre-Sync Hardening (Cyber 2026 Act, Pourashava, Public Service 2018, Partnership 1932, NHRC 2026)', () => {
  it('registers >= 88 Acts and >= 1,544 clean non-empty provisions from Tier 9 onwards', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(88);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1544);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
    expect(canonicalProvisions.find((p) => p.id === 'children-2013-94')).toBeUndefined();
  });

  it('upgrades Cyber Protection Act 2026 (act-1710), marks omitted s.20 repealed, and retrieves bail/savings rules', () => {
    const cy18 = canonicalProvisions.find((p) => p.id === 'cyber-prot-18');
    const cy20 = canonicalProvisions.find((p) => p.id === 'cyber-prot-20');
    const cy46 = canonicalProvisions.find((p) => p.id === 'cyber-prot-46');
    const cy51 = canonicalProvisions.find((p) => p.id === 'cyber-prot-51');

    expect(cy18?.sourceUrl).toContain('/act-1710/');
    expect(cy20?.legalStatus).toBe('repealed');
    expect(cy46?.sectionNumber).toBe('Section 46');
    expect(cy51?.originalText).toContain('অধ্যাদেশ');

    const bail = retrieve('সাইবার সুরক্ষা আইন ২০২৬-এর কোন ধারা জামিনযোগ্য ও আদালতের সম্মতিতে আপোষযোগ্য?', 5);
    expect(bail.some((m) => m.provision.id === 'cyber-prot-46')).toBe(true);
  });

  it('retrieves Pourashava Act 2009 Citizen Charter, clinic registration & holding tax review', () => {
    const pouro = retrieve('পৌরসভার নাগরিক সনদ ও পৌর কর বা হোল্ডিং মূল্যায়ন বেশি হলে মেয়রের কাছে আপত্তি করার নিয়ম কী?', 5);
    expect(pouro.some((m) => m.provision.id === 'pouro-53' || m.provision.id === 'pouro-104')).toBe(true);
  });

  it('retrieves Public Service Act 2018 retirement (59/60), suspension acquittal, arrest permission & pension delay', () => {
    const psaRet = retrieve('সরকারি চাকরি আইন ২০১৮ অনুযায়ী সরকারি কর্মচারীর অবসরের বয়স ৫৯ বা ৬০ বছর এবং পেনশন বিলম্বে প্রতিকার কী?', 5);
    expect(psaRet.some((m) => m.provision.id === 'psa-43' || m.provision.id === 'psa-50')).toBe(true);

    const psaArrest = retrieve('সরকারি কর্মচারীর দায়িত্ব সংক্রান্ত ফৌজদারি মামলায় গ্রেপ্তারের পূর্বানুমতি ও খালাস পেলে সাময়িক বরখাস্ত প্রত্যাহার', 5);
    expect(psaArrest.some((m) => m.provision.id === 'psa-41' || m.provision.id === 'psa-39')).toBe(true);
  });

  it('retrieves Partnership Act 1932 unlimited partner liability and s.69 unregistered firm bar', () => {
    const unreg = retrieve('অনিবন্ধিত পার্টনারশিপ ফার্ম বা অংশীদারি ব্যবসা কি চুক্তি ভঙ্গের মামলা করতে পারে?', 5);
    expect(unreg.some((m) => m.provision.id === 'partner-69')).toBe(true);

    const liab = retrieve('পার্টনারশিপ ব্যবসায় অংশীদারদের অসীম দায় ও আদালতের মাধ্যমে ফার্ম বিলোপের কারণ কী?', 5);
    expect(liab.some((m) => m.provision.id === 'partner-25' || m.provision.id === 'partner-44')).toBe(true);
  });

  it('retrieves National Human Rights Commission Act 2026 free complaints, interim orders & compensation recovery', () => {
    const nhrcComplaint = retrieve('জাতীয় মানবাধিকার কমিশনে বিনা ফিতে ৬ মাসের মধ্যে অভিযোগ ও অন্তর্বর্তীকালীন সুরক্ষা আদেশ পাওয়ার নিয়ম কী?', 5);
    expect(nhrcComplaint.some((m) => m.provision.id === 'nhrc-14' || m.provision.id === 'nhrc-18')).toBe(true);

    const nhrcRec = retrieve('মানবাধিকার কমিশনের ধার্য করা ক্ষতিপূরণ না দিলে ম্যাজিস্ট্রেটের পরোয়ানায় আদায় ও জেল হয় কি?', 5);
    expect(nhrcRec.some((m) => m.provision.id === 'nhrc-24')).toBe(true);
  });
});
