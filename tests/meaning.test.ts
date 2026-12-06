/**
 * Meaning checks (src/lib/meaning.ts). Every real error found in the Phase D benchmark outputs must be
 * caught, and the correct answers in the same file must pass. The Flutter port runs the same file.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  findMeaningProblems,
  offTopicSourceIds,
  questionTopics,
  extractQuantities,
  type MeaningProblemKind,
} from '@/lib/meaning';
import { provisions } from '@/data/legal';

interface Case {
  id: string;
  language: 'en' | 'bn';
  question: string;
  answer: string;
  sources: Array<{ id: string; text: string }>;
  expect: MeaningProblemKind[];
}
const file = JSON.parse(fs.readFileSync(path.join(__dirname, 'eval', 'meaning_errors.json'), 'utf8'));
const cases: Case[] = file.cases;

describe('meaning error set', () => {
  it('has the Phase D errors and correct answers', () => {
    expect(cases.filter((c) => c.expect.length > 0).length).toBeGreaterThanOrEqual(28);
    expect(cases.filter((c) => c.expect.length === 0).length).toBeGreaterThanOrEqual(20);
  });

  for (const c of cases) {
    it(`${c.id}: ${c.expect.length ? `catches ${c.expect.join(', ')}` : 'passes'}`, () => {
      const problems = findMeaningProblems({
        answer: c.answer,
        question: c.question,
        language: c.language,
        sources: c.sources,
      });
      const kinds = new Set(problems.map((p) => p.kind));
      if (c.expect.length === 0) {
        expect(problems, JSON.stringify(problems)).toEqual([]);
      } else {
        for (const k of c.expect) expect(kinds.has(k), `${k} not found; got ${JSON.stringify(problems)}`).toBe(true);
      }
    });
  }
});

describe('meaning rule details', () => {
  it('reads number, unit, negation and what the number refers to', () => {
    const q = extractQuantities('দাবির সময়সীমা ৬ মাস নয় বরং ১২ (বার) মাস। অনধিক ২ বছর কারাদণ্ড বা পঞ্চাশ হাজার টাকা জরিমানা।');
    expect(q).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ value: 6, unit: 'month', negated: true }),
        expect.objectContaining({ value: 12, unit: 'month', negated: false }),
        expect.objectContaining({ value: 2, unit: 'year', ctx: 'penalty' }),
        expect.objectContaining({ value: 50000, unit: 'money' }),
      ])
    );
  });

  it('flags a deadline turned into a prison term', () => {
    const problems = findMeaningProblems({
      question: 'মালিক বেতন দিচ্ছে না',
      language: 'bn',
      answer: 'মালিকের 12 মাস কারাদণ্ড হতে পারে।',
      sources: [{ id: 'labour-132', text: 'শ্রমিক 12 মাসের মধ্যে শ্রম আদালতে আবেদন করতে পারবেন।' }],
    });
    expect(problems.map((p) => p.kind)).toContain('number_misuse');
  });

  it('flags a unit swap (6 years in the source, 6 months in the answer)', () => {
    const problems = findMeaningProblems({
      question: 'Someone stole my motorbike',
      language: 'en',
      answer: 'The thief can be jailed for 6 months.',
      sources: [{ id: 'penal-379', text: 'Theft is punishable with imprisonment up to 6 years.' }],
    });
    expect(problems.map((p) => p.kind)).toContain('number_misuse');
  });

  it('keeps a number the citizen gave', () => {
    const problems = findMeaningProblems({
      question: 'মালিক তিন মাসের বেতন আটকে রেখেছে',
      language: 'bn',
      answer: 'মালিক 3 মাসের বেতন আটকে রাখলে আপনি কলকারখানা অধিদপ্তরে অভিযোগ করতে পারেন।',
      sources: [{ id: 'labour-123', text: 'মজুরিকাল শেষ হওয়ার পরবর্তী সাত কর্মদিবসের মধ্যে মজুরি দিতে হবে।' }],
    });
    expect(problems).toEqual([]);
  });

  it('flags a looping answer', () => {
    const answer = 'আপনি থানায় যেতে পারেন এবং অভিযোগ করতে পারেন। '.repeat(1) + 'থানায় যেতে পারেন এবং অভিযোগ করতে পারেন এখনই আজই '.repeat(3);
    const problems = findMeaningProblems({ question: 'চুরি হয়েছে', language: 'bn', answer, sources: [] });
    expect(problems.map((p) => p.kind)).toContain('repetition');
  });

  it('gives no off-topic verdict when the topic is unknown', () => {
    expect(questionTopics('হ্যালো')).toEqual([]);
    expect(offTopicSourceIds('হ্যালো', ['acid-4'])).toEqual([]);
  });

  it('uses earlier turns to know the topic of a short follow-up', () => {
    expect(offTopicSourceIds('কী কী কাগজ লাগবে?', ['acid-4'], ['মালিক তিন মাসের বেতন দেয়নি'])).toEqual(['acid-4']);
    expect(offTopicSourceIds('কী কী কাগজ লাগবে?', ['labour-123'], ['মালিক তিন মাসের বেতন দেয়নি'])).toEqual([]);
  });

  /**
   * The off-topic rule must never reject a source the citizen eval expects for its question: for every
   * legal question in tests/eval/citizen_questions.json and the hold-out set, the expected ids pass.
   */
  it('never calls an expected source of the citizen eval off topic', () => {
    const misses: string[] = [];
    for (const f of ['citizen_questions.json', 'citizen_questions_holdout.json']) {
      const set = JSON.parse(fs.readFileSync(path.join(__dirname, 'eval', f), 'utf8'));
      for (const c of set.cases) {
        if (!Array.isArray(c.expectedIds) || c.expectedIds.length === 0) continue;
        const ids = (c.expectedIds as string[]).flatMap((e) =>
          e.endsWith('*') ? provisions.filter((p) => p.id.startsWith(e.slice(0, -1))).map((p) => p.id).slice(0, 1) : [e]
        );
        const off = offTopicSourceIds(c.query, ids);
        // A case passes when at least one expected id is on topic (expectedIds is any-of).
        if (ids.length > 0 && off.length === ids.length) misses.push(`${c.id} [${questionTopics(c.query).join(',')}]: ${off.join(',')}`);
      }
    }
    expect(misses).toEqual([]);
  });
});
