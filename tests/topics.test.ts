import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { provisions } from '@/data/legal';
import { HOME_TOPIC_IDS, TOPICS } from '@/data/topics';
import { DRAFT_CATALOG } from '@/lib/drafts';
import { dateLabel, plainTitle, sectionLabel, timeLabel } from '@/lib/sectionLabel';

/** Refusal of a case at the police station is filed under "rights" in the corpus; people meet it with threats and theft. */
const CROSS_LISTED = new Set(['threats:crpc-154']);

const byId = new Map(provisions.map((p) => [p.id, p]));

describe('topics ("আইন ও বিষয়")', () => {
  it('covers every category of the law library once', () => {
    expect(TOPICS.map((t) => t.id).sort()).toEqual(['consumer', 'digital', 'family', 'land', 'rights', 'threats', 'work']);
    expect(HOME_TOPIC_IDS.length).toBeGreaterThanOrEqual(4);
    expect(HOME_TOPIC_IDS.length).toBeLessThanOrEqual(6);
  });

  it.each(TOPICS.map((t) => [t.id, t] as const))('%s: laws are in the corpus, in force and in the category; drafts exist', (id, topic) => {
    expect(topic.lawIds.length).toBeGreaterThan(0);
    for (const lawId of topic.lawIds) {
      const law = byId.get(lawId);
      expect(law, lawId).toBeDefined();
      expect(law!.legalStatus, lawId).toBe('active');
      if (!CROSS_LISTED.has(`${id}:${lawId}`)) expect(law!.categories, lawId).toContain(id);
    }
    for (const draftId of topic.draftIds) {
      expect(DRAFT_CATALOG.some((d) => d.id === draftId), draftId).toBe(true);
    }
    for (const q of topic.questions) {
      expect(q.bn).toMatch(/[\u0980-\u09FF]/);
      expect(q.en).not.toMatch(/[\u0980-\u09FF]/);
    }
  });
});

describe('sectionLabel', () => {
  it.each([
    ['Section 10', 'ধারা ১০'],
    ['Section 124A', 'ধারা ১২৪ক'],
    ['Section 53C', 'ধারা ৫৩গ'],
    ['Article 102(1)', 'অনুচ্ছেদ ১০২(১)'],
    ['Clause 3.1.4 & 3.1.5', 'দফা ৩.১.৪ ও ৩.১.৫'],
    ['Section 108(1)–(2)', 'ধারা ১০৮(১)–(২)'],
  ])('%s in Bangla', (en, bn) => {
    expect(sectionLabel(en, 'bn')).toBe(bn);
    expect(sectionLabel(en, 'en')).toBe(en);
  });

  it('drops a section number the title repeats', () => {
    expect(plainTitle('কমিটি নিয়োগ (ধারা ১০)')).toBe('কমিটি নিয়োগ');
    expect(plainTitle('Penalties (Section 8(2))')).toBe('Penalties');
    expect(plainTitle('মজুরি (১০ দিন)')).toBe('মজুরি (১০ দিন)');
  });

  it('writes the time of day in words in Bangla', () => {
    expect(timeLabel(new Date(2026, 11, 24, 11, 3), 'bn')).toBe('সকাল ১১:০৩');
    expect(timeLabel(new Date(2026, 11, 24, 0, 30), 'bn')).toBe('রাত ১২:৩০');
    expect(timeLabel(new Date(2026, 11, 24, 17, 5), 'en')).toBe('05:05 PM');
  });

  it('writes dates in the reader’s language', () => {
    expect(dateLabel('2026-12-06', 'bn')).toBe('৬ ডিসেম্বর, ২০২৬');
    expect(dateLabel('2026-12-06', 'en')).toBe('6 December 2026');
  });
});

describe('the consumer complaint time limit (section 60)', () => {
  it('is a limit for complaining, never a promise of a result in 30 days', () => {
    const files = ['src/app/page.tsx', 'src/data/topics.ts', 'src/components/CasePreview.tsx'];
    for (const file of files) {
      const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
      expect(text, file).not.toMatch(/৩০ দিনে প্রতিকার|statutory 30-day claims|within 30 days are entitled|within 30 days of purchase|ক্রয়ের তারিখ থেকে ৩০ দিন/);
    }
  });
});
