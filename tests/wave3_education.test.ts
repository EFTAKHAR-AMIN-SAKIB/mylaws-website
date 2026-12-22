/**
 * Wave 3.1: compulsory primary education, public-examination offences, private universities.
 * Primary Education (Compulsory) Act 1990; Public Examinations (Offences) Act 1980 as amended by Act 100 of 2026;
 * Private University Act 2010.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { isEducationBoardQuery, isExamOffenceQuery, isPrimarySchoolQuery } from '../src/lib/queryLexicon';

const corpus = (f: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/corpus', f), 'utf8'));
const PE = [2, 3, 4, 5, 6, 7].map((n) => `primary-edu-1990-${n}`);
const PX = ['2', '3', '3a', '4', '5', '5a', '6', '7', '8', '9', '9a', '10', '10a', '11', '12', '12a', '13', '13a', '13b', '14'].map(
  (n) => `public-exams-1980-${n}`
);
const PU = [3, 4, 9, 13, 35, 40, 42, 46, 48, 49].map((n) => `private-univ-2010-${n}`);
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const BN_LETTER: Record<string, string> = { a: 'ক', b: 'খ' };

describe('Wave 3.1: corpus', () => {
  const provisions = corpus('provisions.json');
  const acts = corpus('acts.json');
  const byId = (id: string) => provisions.find((p: { id: string }) => p.id === id);
  const textOf = (id: string) => byId(id).originalText.normalize('NFC');

  it('adds the three Acts with their bdlaws numbers', () => {
    const act = (id: string) => acts.find((a: { id: string }) => a.id === id);
    expect(act('act_primary_education_1990').actNumber).toBe('Act No. 27 of 1990');
    expect(act('act_public_exams_1980').actNumber).toBe('Act No. XLII of 1980');
    expect(act('act_private_university_2010').actNumber).toBe('Act No. 35 of 2010');
    expect(act('act_public_exams_1980').notes.en).toMatch(/Act 100 of 2026 \(16 July 2026\)/);
  });

  it.each([...PE, ...PX, ...PU])('%s is official bdlaws text, auto_checked, opening with its own section number', (id) => {
    const p = byId(id);
    expect(p, id).toBeDefined();
    expect(p.reviewStatus).toBe('auto_checked');
    expect(p.sourceUrl).toMatch(/^https:\/\/bdlaws\.minlaw\.gov\.bd\/act-(738|610|1057)\/section-\d+\.html$/);
    const n = id.split('-').pop()!;
    const num = n.replace(/[a-z]$/, '');
    const letter = n.slice(num.length);
    if (id.startsWith('public-exams')) {
      // Inserted sections are printed in brackets: "[3A. Whoever ...".
      expect(p.originalText.replace(/^\[/, '').startsWith(`${num}${letter.toUpperCase()}.`), id).toBe(true);
    } else {
      const bn = num.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) + (BN_LETTER[letter] ?? '');
      expect(/^[০-৯]+[৷।]/.test(p.originalText) && p.originalText.startsWith(bn), id).toBe(true);
    }
  });

  it('keeps the statutory figures, including the 2026 cuts to five years', () => {
    expect(textOf('primary-edu-1990-2')).toContain('ছয় বত্সরের কম নহে এবং দশ বত্সরের অধিক নহে'.normalize('NFC'));
    expect(textOf('primary-edu-1990-6')).toContain('অনধিক দুইশত টাকা'.normalize('NFC'));
    for (const id of ['public-exams-1980-4', 'public-exams-1980-6', 'public-exams-1980-8']) {
      expect(byId(id).originalText, id).toMatch(/five years\] and shall not be less than three years/);
      expect(byId(id).effectiveDate, id).toBe('2026-07-16');
    }
    expect(byId('public-exams-1980-4').originalText).toContain('including online platform');
    expect(byId('public-exams-1980-3').originalText).toContain('five years and shall not be less than one year');
    expect(byId('public-exams-1980-14').originalText).toContain('summary trial of summons cases');
    expect(textOf('private-univ-2010-9')).toContain('শতকরা তিন ভাগ আসন মুক্তিযোদ্ধাদের সন্তান'.normalize('NFC'));
    expect(textOf('private-univ-2010-48')).toContain('৬০ (ষাট) দিনের মধ্যে'.normalize('NFC'));
    expect(textOf('private-univ-2010-49')).toContain('১০ (দশ) লক্ষ টাকা'.normalize('NFC'));
  });

  it('proc_private_university_complaint rests on the Act and invents no papers or fees', () => {
    const pr = corpus('procedures.json').find((p: { id: string }) => p.id === 'proc_private_university_complaint');
    expect(pr.reviewStatus).toBe('auto_checked');
    expect(pr.documents).toEqual([]);
    expect(pr.fees).toEqual([]);
    expect(pr.timeLimit.sourceId).toBe('private-univ-2010-48');
    expect(pr.steps.filter((s: { sourceId: string | null }) => s.sourceId === null)).toHaveLength(1);
    expect(pr.blockedSources[0].status).toMatch(/NOT VERIFIED/);
  });

  it('links the three education life-event topics', () => {
    const topics = corpus('lifeEvents.json').stages.flatMap((s: { topics: unknown[] }) => s.topics);
    const t = (id: string) => topics.find((x: { id: string }) => x.id === id);
    expect(t('compulsory_primary_education').actIds).toContain('act_primary_education_1990');
    expect(t('exam_malpractice').actIds).toContain('act_public_exams_1980');
    expect(t('private_universities').procedureIds).toContain('proc_private_university_complaint');
  });
});

describe('Wave 3.1: lexicon', () => {
  it('tells an exam offence from a board certificate question', () => {
    for (const q of [
      'পাবলিক পরীক্ষার প্রশ্নপত্র ফাঁস করলে কী শাস্তি?',
      'বোর্ড পরীক্ষায় নকল সরবরাহ বা ভুয়া প্রবেশপত্র ব্যবহার করলে কোন আইনে বিচার হয়?',
      'ssc ba hsc porikkhay proshno fash korle koto bochor jel?',
      'someone impersonates a candidate in a board exam',
      'jal certificate diye chakri',
    ]) {
      expect(isExamOffenceQuery(q), q).toBe(true);
      expect(isEducationBoardQuery(q), q).toBe(false);
    }
    // A certified copy ("নকল") or a mark-sheet correction is not an offence.
    expect(isExamOffenceQuery('এসএসসি সনদের সত্যায়িত নকল কোথায় পাব?')).toBe(false);
    expect(isExamOffenceQuery('আমার এসএসসির মার্কশিটে নামের বানান ভুল')).toBe(false);
    expect(isEducationBoardQuery('আমার এসএসসির মার্কশিটে নামের বানান ভুল')).toBe(true);
  });

  it('recognises a primary-school admission question', () => {
    expect(isPrimarySchoolQuery('সরকারি প্রাথমিক বিদ্যালয়ে বাচ্চাকে ভর্তি না নিলে')).toBe(true);
    expect(isPrimarySchoolQuery('Can a government primary school refuse admission?')).toBe(true);
    expect(isPrimarySchoolQuery('school e vorti korate koto boyos lage?')).toBe(true);
    expect(isPrimarySchoolQuery('child custody after divorce')).toBe(false);
  });
});

describe('Wave 3.1: retrieval', () => {
  it.each([
    ['সরকারি প্রাথমিক বিদ্যালয়ে বাচ্চাকে ভর্তি না নিলে কোথায় অভিযোগ করা যায়?', /^primary-edu-1990-[35]$/],
    ['Can a government primary school refuse admission to a child living in its catchment area in Bangladesh?', /^primary-edu-1990-[235]$/],
    ['What is the criminal penalty for leaking public examination question papers in Bangladesh?', /^public-exams-1980-4$/],
    ['বোর্ড পরীক্ষায় নকল সরবরাহ বা ভুয়া প্রবেশপত্র ব্যবহার করলে কোন আইনে বিচার হয়?', /^public-exams-1980-(9|3)$/],
    ['What happens under the Public Examinations Crimes law if someone impersonates a candidate in a board exam?', /^public-exams-1980-3$/],
    ['মোবাইল নিয়ে পরীক্ষার হলে ঢুকলে কী শাস্তি?', /^public-exams-1980-3a$/],
    ['jal certificate diye chakri nile ki hobe?', /^public-exams-1980-6$/],
    ['অনুমোদনহীন আউটার ক্যাম্পাসে বেসরকারি বিশ্ববিদ্যালয় ভর্তি নিলে তা কি বৈধ?', /^private-univ-2010-13$/],
    ['private university original certificate dite extra taka chaile ugc te kivabe complain korbo?', /^private-univ-2010-(48|42)$/],
    ['Are private universities in Bangladesh legally required to reserve tuition waivers for freedom fighters and poor meritorious students?', /^private-univ-2010-9$/],
  ])('"%s" leads with the right law', async (q, first) => {
    const plan = await planRetrieval(q, []);
    expect(plan.matches[0].provision.id, q).toMatch(first);
  });

  it('keeps school admission off the family court and exam crimes off the board-correction procedure', async () => {
    const school = await planRetrieval('Can a government primary school refuse admission to a child living in its catchment area in Bangladesh?', []);
    expect(school.matches.slice(0, 3).map((m) => m.provision.id).join(' ')).not.toMatch(/family-court/);
    const leak = await planRetrieval('ssc ba hsc porikkhay proshno fash korle koto bochor jel hote pare?', []);
    expect(leak.procedures.map((p) => p.id)).not.toContain('proc_board_certificate_correction');
  });

  it('offers the UGC procedure only for a university question, and not the pension procedure for fee waivers', async () => {
    const uni = await planRetrieval('Are private universities in Bangladesh legally required to reserve tuition waivers for freedom fighters and poor meritorious students?', []);
    const ids = uni.procedures.map((p) => p.id);
    expect(ids).toContain('proc_private_university_complaint');
    expect(ids).not.toContain('proc_government_pension_claim');
    const board = await planRetrieval('আমার এসএসসির মার্কশিটে নামের বানান ভুল, কীভাবে ঠিক করব?', []);
    expect(board.procedures.map((p) => p.id)).toEqual(['proc_board_certificate_correction']);
  });
});
