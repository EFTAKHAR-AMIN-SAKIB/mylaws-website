import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '../src/data/legal';

describe('Tier 4 Corpus Expansion (Evidence, CPC, Environment, ACC) & Legacy Digest Boundaries', () => {
  it('registers at least 63 Acts and 1,309 provisions including Tier 4 statutes', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(63);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1309);
    expect(CORPUS_VERSION.startsWith('2026.12.')).toBe(true);
  });

  it('retrieves Evidence Act 65B for WhatsApp screenshot / call recording admissibility queries', () => {
    const matchesBn = retrieve('হোয়াটসঅ্যাপ স্ক্রিনশট বা কল রেকর্ড কি আদালতে প্রমাণ হিসেবে গ্রহণযোগ্য?', 5);
    expect(matchesBn.some((m) => m.provision.id === 'evidence-65b')).toBe(true);

    const matchesEn = retrieve('Is a CCTV footage or WhatsApp screenshot admissible as digital evidence in court?', 5);
    expect(matchesEn.some((m) => m.provision.id === 'evidence-65b')).toBe(true);
  });

  it('retrieves Evidence Act 25/26 for police confession queries', () => {
    const matches = retrieve('থানায় পুলিশের কাছে স্বীকারোক্তি দিলে তা কি আদালতে প্রমাণ হিসেবে নেওয়া যায়?', 5);
    expect(matches.some((m) => m.provision.id === 'evidence-25' || m.provision.id === 'evidence-26')).toBe(true);
  });

  it('retrieves CPC 89A for mandatory civil mediation and court-fee refund queries', () => {
    const matches = retrieve('দেওয়ানি মামলায় মধ্যস্থতা করলে কি কোর্ট ফি ফেরত পাওয়া যায়?', 5);
    expect(matches.some((m) => m.provision.id === 'cpc-89a')).toBe(true);
  });

  it('retrieves CPC 80 for 2-month notice before suing Government', () => {
    const matches = retrieve('সরকারের বিরুদ্ধে দেওয়ানি মামলা করতে কত দিনের নোটিশ দিতে হয়?', 5);
    expect(matches.some((m) => m.provision.id === 'cpc-80')).toBe(true);
  });

  it('retrieves Environment Conservation Act provisions for hill cutting, wetland filling & polythene', () => {
    const hillMatches = retrieve('পাহাড় বা টিলা কাটার শাস্তি ও আইন কী?', 5);
    expect(hillMatches.some((m) => m.provision.id === 'env-6b')).toBe(true);

    const pondMatches = retrieve('জলাধার বা পুকুর ভরাট করা কি নিষিদ্ধ?', 5);
    expect(pondMatches.some((m) => m.provision.id === 'env-6e')).toBe(true);

    const polyMatches = retrieve('পলিথিন শপিং ব্যাগ বিক্রি বা উৎপাদনের বিরুদ্ধে পরিবেশ আইন কী বলে?', 5);
    expect(polyMatches.some((m) => m.provision.id === 'env-6a' || m.provision.id === 'env-15')).toBe(true);
  });

  it('retrieves ACC Act 2004 provisions for bribery, disproportionate wealth & whistleblower protection', () => {
    const accMatches = retrieve('সরকারি অফিসে ঘুষ দাবি করলে দুদকে কীভাবে অভিযোগ করব?', 5);
    expect(accMatches.some((m) => m.provision.id === 'acc-17')).toBe(true);

    const wbMatches = retrieve('দুর্নীতির তথ্য প্রদানকারীর পরিচয় কি গোপন রাখা হয়?', 5);
    expect(wbMatches.some((m) => m.provision.id === 'acc-28b')).toBe(true);

    const wealthMatches = retrieve('জ্ঞাত আয় বহির্ভূত অবৈধ সম্পদ অর্জনের শাস্তি কী?', 5);
    expect(wealthMatches.some((m) => m.provision.id === 'acc-27')).toBe(true);
  });

  it('ensures clean non-polluted modelDigest boundaries on high-traffic legacy provisions', () => {
    const checkIds = ['consumer-51', 'sra-8', 'penal-420', 'crpc-154', 'land-crime-13', 'labour-123'];
    for (const id of checkIds) {
      const p = canonicalProvisions.find((x) => x.id === id);
      expect(p?.modelDigest?.appliesWhen).toBeTruthy();
      expect(p?.modelDigest?.doesNotApplyWhen).toBeTruthy();
      expect(p?.modelDigest?.doesNotApplyWhen).not.toMatch(/^Preserve the sales receipt|^Limitation is strictly 12 years/);
    }
  });
});
