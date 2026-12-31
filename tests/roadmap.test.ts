import { describe, expect, it } from 'vitest';
import {
  AGENT_CONCEPT,
  currentPhase,
  journeySentence,
  PHASES,
  PLANNED_NOTE,
  READY_EXAMPLE,
  roadmapProgress,
  STATUS_LABEL,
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
const ALL_TEXT = pairs([PHASES, STATUS_LABEL, PLANNED_NOTE, READY_EXAMPLE, AGENT_CONCEPT, journeySentence()]);

describe('roadmap data', () => {
  it('has six phases in order', () => {
    expect(PHASES.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('runs complete, then exactly one current, then planned', () => {
    expect(PHASES.map((p) => p.status)).toEqual(['complete', 'complete', 'current', 'planned', 'planned', 'planned']);
    expect(PHASES.filter((p) => p.status === 'current')).toHaveLength(1);
    expect(currentPhase()?.title.en).toBe('Agent Mode');
  });

  it('counts the completed phases', () => {
    expect(roadmapProgress()).toEqual({ total: 6, done: 2 });
    expect(roadmapProgress(withStatus(3, 'complete'))).toEqual({ total: 6, done: 3 });
    expect(roadmapProgress([])).toEqual({ total: 0, done: 0 });
  });

  it('writes the summary sentence from the data', () => {
    expect(journeySentence()).toEqual({
      bn: '৬টা ধাপের ২টা শেষ। এখন কাজ চলছে: এজেন্ট মোড।',
      en: '2 of 6 phases complete. Agent Mode is in progress.',
    });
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

  it('names no database size in what is ready, because it keeps growing', () => {
    for (const { bn, en } of pairs(PHASES.filter((p) => p.status === 'complete'))) {
      expect(en).not.toMatch(/\d/);
      expect(bn).not.toMatch(/[\d০-৯]/);
    }
  });

  it('offers a link only for what can be tried today', () => {
    for (const p of PHASES) expect(Boolean(p.link), `phase ${p.id}`).toBe(p.status !== 'planned');
  });

  it('ticks nothing in a planned phase', () => {
    for (const p of PHASES.filter((x) => x.status === 'planned')) expect(p.tasks.some((task) => task.done), `phase ${p.id}`).toBe(false);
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
