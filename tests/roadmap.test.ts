import { describe, expect, it } from 'vitest';
import corpusVersion from '@/data/corpus/version.json';
import { CORPUS } from '@/data/corpusStats';
import {
  AGENT_CONCEPT,
  journeySentence,
  nextPhase,
  PHASES,
  PLANNED_NOTE,
  roadmapProgress,
  STATUS_LABEL,
  tasksDone,
  type Phase,
} from '@/data/roadmap';
import type { Pair } from '@/data/topics';
import sitemap from '@/app/sitemap';

const withStatus = (id: number, status: Phase['status']) => PHASES.map((p) => (p.id === id ? { ...p, status } : p));

/** Every { bn, en } pair anywhere inside a value. */
function pairs(value: unknown): Pair[] {
  if (!value || typeof value !== 'object') return [];
  if ('bn' in value && 'en' in value) return [value as Pair];
  return Object.values(value).flatMap(pairs);
}
const ALL_TEXT = pairs([PHASES, STATUS_LABEL, PLANNED_NOTE, AGENT_CONCEPT, journeySentence(), PHASES.map(tasksDone)]);

describe('roadmap data', () => {
  it('has six phases in order', () => {
    expect(PHASES.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('runs complete, then exactly one next, then planned', () => {
    expect(PHASES.map((p) => p.status)).toEqual(['complete', 'complete', 'next', 'planned', 'planned', 'planned']);
    expect(PHASES.filter((p) => p.status === 'next')).toHaveLength(1);
    expect(nextPhase()?.title.en).toBe('Agent Mode');
  });

  it('calculates progress from the completed phases', () => {
    expect(roadmapProgress()).toEqual({ total: 6, done: 2, percent: 33, remaining: 67 });
    expect(roadmapProgress(withStatus(3, 'complete'))).toEqual({ total: 6, done: 3, percent: 50, remaining: 50 });
    expect(roadmapProgress([])).toEqual({ total: 0, done: 0, percent: 0, remaining: 100 });
  });

  it('writes the summary sentence from the data', () => {
    expect(journeySentence()).toEqual({
      bn: '৬টি ফেজের ২টি সম্পূর্ণ। এরপর এজেন্ট মোড।',
      en: '2 of 6 phases complete. Agent Mode is next.',
    });
    expect(tasksDone(PHASES[0])).toEqual({ bn: '৪টির ৪টি কাজ শেষ', en: '4 of 4 done' });
  });

  it('has all tasks done in a complete phase, and never in the others', () => {
    for (const p of PHASES) {
      expect(p.tasks.length).toBeGreaterThan(0);
      expect(p.tasks.every((task) => task.done), `phase ${p.id}`).toBe(p.status === 'complete');
    }
  });

  it('has Bangla and English for every item', () => {
    expect(ALL_TEXT.length).toBeGreaterThan(50);
    for (const { bn, en } of ALL_TEXT) {
      expect(bn, en).toMatch(/[\u0980-\u09FF]/);
      expect(en.trim(), bn).not.toBe('');
      expect(en).not.toMatch(/[\u0980-\u09FF]/);
      // Bangla text uses Bangla digits; "A4" is the paper size.
      expect(bn.replace(/A4/g, '')).not.toMatch(/\d/);
    }
  });

  it('reads the counts from the corpus', () => {
    expect(CORPUS.procedures).toBe(corpusVersion.procedureCount);
    const text = JSON.stringify(PHASES);
    for (const n of [CORPUS.actsBn, CORPUS.actsEn, CORPUS.provisionsBn, CORPUS.provisionsEn, CORPUS.proceduresBn, CORPUS.proceduresEn]) {
      expect(text).toContain(n);
    }
  });

  it('offers a link only for what works today', () => {
    for (const p of PHASES) expect(Boolean(p.link), `phase ${p.id}`).toBe(p.status === 'complete');
  });

  it('keeps the note about the planned phases true', () => {
    expect(PLANNED_NOTE.en).toContain('three');
    expect(PHASES.filter((p) => p.status === 'planned')).toHaveLength(3);
  });

  it('makes no promise it should not', () => {
    const en = ALL_TEXT.map((p) => p.en).join('\n');
    const bn = ALL_TEXT.map((p) => p.bn).join('\n');
    expect(en).not.toMatch(/AI lawyer|auction|bidding|\bbid\b|donat|patron|%|\b20\d\d\b/i);
    expect(bn).not.toMatch(/এআই আইনজীবী|নিলাম|অনুদান|%|২০[২-৯][০-৯]/);
  });

  it('is in the sitemap', () => {
    expect(sitemap().some((entry) => entry.url.endsWith('/roadmap'))).toBe(true);
  });
});
