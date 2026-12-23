/** Sections added for everyday problems (scripts/ingest_everyday_problems.mjs, 2026-12-23). */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const provisions = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/corpus/provisions.json'), 'utf8'));
const byId = (id: string) => provisions.find((p: { id: string }) => p.id === id);
const NEW_IDS = [
  'penal-182', 'penal-211', 'penal-268', 'penal-290', 'penal-294', 'penal-352', 'penal-403', 'penal-494', 'penal-495', 'penal-504',
  'contract-72', 'child-marriage-2', 'payment-settlement-11', 'payment-settlement-24',
  'money-lenders-1940-30', 'money-lenders-1940-41', 'hindu-separate-1946-2', 'hindu-separate-1946-3',
];

describe('everyday problems: corpus', () => {
  it.each(NEW_IDS)('%s is official bdlaws text, auto_checked, with its section number in the text', (id) => {
    const p = byId(id);
    expect(p, id).toBeDefined();
    expect(p.reviewStatus).toBe('auto_checked');
    expect(p.sourceUrl).toMatch(/^https:\/\/bdlaws\.minlaw\.gov\.bd\/act-\d+\/section-\d+\.html$/);
    const n = id.split('-').pop()!;
    const bn = n.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    expect(p.originalText.replace(/^\[/, '').startsWith(`${n}.`) || p.originalText.startsWith(`${bn}।`), id).toBe(true);
  });

  it('keeps the statutory figures exactly', () => {
    expect(byId('child-marriage-2').originalText).toMatch(/২১ \(একুশ\)|একুশ/);
    expect(byId('money-lenders-1940-30').originalText).toMatch(/twice/);
    expect(byId('real-estate-15').plainExplanation.bn).toContain('১৫%');
    expect(byId('pornography-8').plainExplanation.bn).toContain('৭ বছর');
  });

  it('no active section ends in the middle of a sentence because its text was cut', () => {
    for (const id of ['domestic-3', 'dowry-2018-3', 'mflo-7', 'mflo-9']) expect(byId(id).originalText.trim(), id).toMatch(/[।.\]”"’';:-]$/);
  });
});
