/**
 * Wave 2.4: pension, provident fund and nominee claims. Public Service Act 2018 (the Public Servants (Retirement)
 * Act 1974 is repealed), Administrative Tribunals Act 1980 s.4, Pensions Act 1871, Provident Funds Act 1925, and
 * the bank-deposit nominee (Bank Company Act 1991 s.103, already in the corpus).
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { isPensionOrFundQuery, isSuccessionCertificateQuery } from '../src/lib/queryLexicon';

const corpus = (f: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/corpus', f), 'utf8'));
const NEW_IDS = [
  'psa-23',
  'psa-26',
  'psa-44',
  'psa-47',
  'psa-51',
  'pensions-1871-4',
  'pensions-1871-5',
  'pensions-1871-6',
  'pensions-1871-11',
  'pensions-1871-12',
  'provident-funds-1925-2',
  'provident-funds-1925-3',
  'provident-funds-1925-4',
  'provident-funds-1925-5',
];

describe('Wave 2.4: corpus', () => {
  const provisions = corpus('provisions.json');
  const acts = corpus('acts.json');
  const byId = (id: string) => provisions.find((p: { id: string }) => p.id === id);

  it('adds the Pensions Act 1871 and the Provident Funds Act 1925, not the repealed Retirement Act 1974', () => {
    const ids = acts.map((a: { id: string }) => a.id);
    expect(ids).toEqual(expect.arrayContaining(['act_pensions_1871', 'act_provident_funds_1925']));
    expect(acts.find((a: { id: string }) => a.id === 'act_pensions_1871').actNumber).toBe('Act XXIII of 1871');
    expect(acts.find((a: { id: string }) => a.id === 'act_provident_funds_1925').actNumber).toBe('Act XIX of 1925');
    expect(JSON.stringify(acts)).not.toMatch(/Public Servants \(Retirement\) Act/);
  });

  it.each(NEW_IDS)('%s is official bdlaws text, auto_checked, with its section number in the text', (id) => {
    const p = byId(id);
    expect(p, id).toBeDefined();
    expect(p.reviewStatus).toBe('auto_checked');
    expect(p.sourceUrl).toMatch(/^https:\/\/bdlaws\.minlaw\.gov\.bd\/act-(1271|23|136)\/section-\d+\.html$/);
    const n = id.split('-').pop()!;
    const bn = n.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    expect(p.originalText.startsWith(`${n}.`) || p.originalText.startsWith(`${bn}।`), id).toBe(true);
  });

  it('keeps the statutory figures exactly', () => {
    expect(byId('psa-44').originalText).toContain('২৫ (পঁচিশ) বৎসর');
    expect(byId('psa-44').originalText).toContain('৩০ (ত্রিশ) দিন');
    expect(byId('psa-47').originalText).toContain('১ (এক) বৎসর');
    expect(byId('provident-funds-1925-4').originalText).toContain('does not exceed five thousand [Taka]');
    expect(byId('provident-funds-1925-5').originalText).toContain('to the exclusion of all other persons');
    expect(byId('pensions-1871-11').originalText).toContain('shall be liable to seizure, attachment or sequestration');
  });

  it('proc_government_pension_claim rests on the statutes and invents no papers or fees', () => {
    const pr = corpus('procedures.json').find((p: { id: string }) => p.id === 'proc_government_pension_claim');
    expect(pr.reviewStatus).toBe('auto_checked');
    expect(pr.documents).toEqual([]);
    expect(pr.fees).toEqual([]);
    expect(pr.timeLimit.sourceId).toBe('admin-trib-4');
    expect(pr.ifRefused.sourceId).toBe('admin-trib-4');
    expect(pr.legalBasis).toEqual(expect.arrayContaining(['psa-50', 'psa-26', 'admin-trib-4', 'provident-funds-1925-5']));
    const unsourced = pr.steps.filter((s: { sourceId: string | null }) => s.sourceId === null);
    expect(unsourced).toHaveLength(1);
    expect(unsourced[0].en).toMatch(/not in the Acts/);
    // The papers are blocked on the scanned Finance Division order, and say so.
    expect(pr.blockedSources.map((b: { item: string }) => b.item).join(' ')).toMatch(/পেনশন সহজীকরণ আদেশ, ২০২০/);
  });

  it('is linked from the pension_nominee_claims life-event topic', () => {
    const t = corpus('lifeEvents.json')
      .stages.flatMap((s: { topics: unknown[] }) => s.topics)
      .find((x: { id: string }) => x.id === 'pension_nominee_claims');
    expect(t.procedureIds).toContain('proc_government_pension_claim');
    expect(t.provisionIds).toEqual(expect.arrayContaining(['provident-funds-1925-5', 'bank-103']));
  });
});

describe('Wave 2.4: lexicon', () => {
  it('recognises pension, gratuity, PRL and provident fund in three languages, and not "suspension"', () => {
    for (const q of ['পারিবারিক পেনশন', 'জিপিএফের টাকা', 'pension file atke ache', 'family pension and gratuity', 'PRL koto din']) {
      expect(isPensionOrFundQuery(q), q).toBe(true);
    }
    expect(isPensionOrFundQuery('suspension pending inquiry')).toBe(false);
    expect(isSuccessionCertificateQuery('বাবা মারা গেছেন, তাঁর পেনশনের টাকা কিভাবে পাব?')).toBe(false);
  });
});

describe('Wave 2.4: retrieval', () => {
  it.each([
    ['অবসরপ্রাপ্ত সরকারি কর্মচারী মারা যাওয়ার পর তার বিধবা স্ত্রী ও সন্তানরা পারিবারিক পেনশনের জন্য কীভাবে আবেদন করবেন?', /^(psa-50|psa-26|admin-trib-4)$/],
    ['baba sorkari chakri theke retire korar por pension file atke thakle kothay obhijog korbo?', /^(psa-26|psa-50)$/],
    ['How does a surviving spouse claim family pension and gratuity after the death of a retired government employee in Bangladesh?', /^(psa-50|admin-trib-4)$/],
    ['বাবা মারা গেছেন, তাঁর জিপিএফের টাকা কে পাবে? নমিনি কি একাই পাবে?', /^(provident-funds-1925-[345]|psa-51)$/],
    ['পাওনাদার কি আমার পেনশন ক্রোক করতে পারে?', /^pensions-1871-11$/],
    ['স্বেচ্ছায় অবসর নিতে কত বছর চাকরি লাগে?', /^psa-4[47]$/],
    ['Does a bank deposit nominee become the absolute owner of the money, or do they hold it as trustee for the legal heirs?', /^bank-103$/],
  ])('"%s" leads with the right law', async (q, first) => {
    const plan = await planRetrieval(q, []);
    expect(plan.matches[0].provision.id, q).toMatch(first);
  });

  it('a pension question after a death is not sent to land mutation or the family court', async () => {
    for (const q of [
      'How does a surviving spouse claim family pension and gratuity after the death of a retired government employee in Bangladesh?',
      'বাবা মারা গেছেন, তাঁর জিপিএফের টাকা কে পাবে? নমিনি কি একাই পাবে?',
      'অবসরপ্রাপ্ত সরকারি কর্মচারী মারা যাওয়ার পর তার বিধবা স্ত্রী ও সন্তানরা পারিবারিক পেনশনের জন্য কীভাবে আবেদন করবেন?',
    ]) {
      const ids = (await planRetrieval(q, [])).matches.slice(0, 3).map((m) => m.provision.id).join(' ');
      expect(ids, q).not.toMatch(/sat-143|family-court/);
    }
  });

  it('offers the pension procedure', async () => {
    const plan = await planRetrieval('pension file 6 mash dhore atke ache, ki korbo?', []);
    expect(plan.procedures.map((p) => p.id)).toContain('proc_government_pension_claim');
  });
});
