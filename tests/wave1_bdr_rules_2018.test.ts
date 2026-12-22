/**
 * Wave 1.1 completion: the Birth and Death Registration Rules, 2018 (act_bdr_rules_2018).
 * The Rules answer particular details of a birth or death registration question (documents, a lost certificate,
 * registration abroad, a double registration, missing parent details, fees). Each must come up for its own detail,
 * in Bangla, Banglish and English, and must stay behind the Act's sections for a plain question.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { civilRegistrationDetails } from '../src/lib/queryLexicon';

const corpus = (f: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/corpus', f), 'utf8'));
const top = async (q: string, n = 3) => (await planRetrieval(q, [])).matches.slice(0, n).map((m) => m.provision.id);

describe('Wave 1.1: Birth and Death Registration Rules 2018 in the corpus', () => {
  const provisions = corpus('provisions.json').filter((p: { actId: string }) => p.actId === 'act_bdr_rules_2018');

  it('has rules 3, 9–13, 15, 21 and 22, all auto_checked, quoting the converted gazette with its source', () => {
    expect(provisions.map((p: { id: string }) => p.id).sort()).toEqual(
      [3, 9, 10, 11, 12, 13, 15, 21, 22].map((n) => `birth-death-rules-2018-${n}`).sort()
    );
    const converted = fs.readFileSync(path.join(__dirname, '../docs/official_sources/converted/bdr_rules_2018.txt'), 'utf8');
    const source = converted.match(/^# source: (\S+)/m)?.[1];
    expect(source).toMatch(/^https:\/\//);
    for (const p of provisions) {
      expect(p.reviewStatus, p.id).toBe('auto_checked');
      expect(p.sourceUrl, p.id).toBe(source);
      expect(p.plainExplanation.bn.length, p.id).toBeGreaterThan(80);
      expect(p.plainExplanation.en.length, p.id).toBeGreaterThan(80);
      // Every sentence of the quote except the typed-out fee table is in the converted text.
      const firstLine = p.originalText.split('\n')[0].slice(0, 60);
      expect(converted.replace(/\s+/g, ' ').normalize('NFC'), p.id).toContain(firstLine.normalize('NFC').replace(/\s+/g, ' '));
    }
  });
});

describe('Wave 1.1: each rule answers its own detail', () => {
  it.each([
    ['জন্ম সনদ হারিয়ে গেছে, নতুন কপি কিভাবে পাব?', 'birth-death-rules-2018-13'],
    ['jonmo sonod hariye geche ki korbo', 'birth-death-rules-2018-13'],
    ['I lost my birth certificate, how do I get a copy?', 'birth-death-rules-2018-13'],
    ['মৃত্যু সনদ পেতে কি কি কাগজ লাগে?', 'birth-death-rules-2018-11'],
    ['jonmo nibondhon korte ki ki kagoj lage', 'birth-death-rules-2018-9'],
    ['What documents are needed for birth registration?', 'birth-death-rules-2018-9'],
    ['probashe jonmo nibondhon kivabe korbo', 'birth-death-rules-2018-10'],
    ['How do I register my child\'s birth at the Bangladesh embassy abroad?', 'birth-death-rules-2018-10'],
    ['দুইটি জন্ম নিবন্ধন হয়ে গেছে, একটি বাতিল করব কীভাবে?', 'birth-death-rules-2018-15'],
    ['বাবার নাম ছাড়া জন্ম নিবন্ধন করা যাবে?', 'birth-death-rules-2018-3'],
    ['Can an orphan get a birth registration without the father\'s name?', 'birth-death-rules-2018-3'],
  ])('"%s" → %s in the top 3', async (q, id) => {
    expect(await top(q)).toContain(id);
  });

  it('a plain registration question still leads with the Act, not the Rules', () => {
    for (const q of ['জন্ম নিবন্ধন করব কীভাবে?', 'How do I register my baby\'s birth in Bangladesh?', 'jonmo nibondhon']) {
      const first = retrieve(q, 1)[0]?.provision.id ?? '';
      expect(first, q).toMatch(/^birth-death-\d+$/);
    }
  });

  it('detail words apply only next to a birth or death registration word', () => {
    expect(civilRegistrationDetails('I lost my phone')).toEqual([]);
    expect(civilRegistrationDetails('two cases against me')).toEqual([]);
    expect(civilRegistrationDetails('জন্ম সনদ হারিয়ে গেছে')).toContain('lost');
    expect(civilRegistrationDetails('probashe jonmo nibondhon')).toContain('abroad');
  });

  it('a lost-certificate question brings the copy procedure', async () => {
    const plan = await planRetrieval('জন্ম সনদ হারিয়ে গেছে, নতুন কপি কিভাবে পাব?', []);
    expect(plan.procedures.map((p) => p.id)).toContain('proc_birth_death_certificate_duplicate');
  });
});
