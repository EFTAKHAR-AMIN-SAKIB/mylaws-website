import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { LAWYERS, rankLawyersForContext } from '../src/data/lawyers';
import { LAW_LINKS } from '../src/data/legalHelp';
import { generateFollowUpResponse } from '../src/lib/followup';

const provisions: { id: string; sourceUrl: string }[] = JSON.parse(
  fs.readFileSync('src/data/corpus/provisions.json', 'utf8'),
);
const byId = new Map(provisions.map((p) => [p.id, p]));

describe('legal help (no unverified lawyer listings)', () => {
  it('lists no individual lawyers until each field has a checked source', () => {
    expect(LAWYERS).toHaveLength(0);
    expect(rankLawyersForContext({ domain: 'work', district: 'Dhaka', limit: 2 })).toHaveLength(0);
  });

  it('links each law on /lawyers to its official page in the corpus', () => {
    for (const l of LAW_LINKS) {
      const p = byId.get(l.id);
      expect(p, l.id).toBeDefined();
      expect(l.url).toBe(p!.sourceUrl);
      expect(l.url.startsWith('https://bdlaws.minlaw.gov.bd/')).toBe(true);
    }
  });

  for (const [lang, query] of [
    ['bn', 'আমার একজন উকিল লাগবে, কোথায় পাব?'],
    ['en', 'Do I need a lawyer for this?'],
  ] as const) {
    it(`answers a lawyer question (${lang}) with legal aid, citing sections that exist`, () => {
      const res = generateFollowUpResponse({
        query,
        language: lang,
        conversationHistory: [{ role: 'user', content: 'my employer has not paid my salary for 3 months' }],
        facts: [],
        issueType: 'wage_arrears',
      });
      expect(res.recommendedLawyers ?? []).toHaveLength(0);
      expect(res.directAnswer).toMatch(/16699|১৬৬৯৯/);
      expect(res.sourceIds?.length).toBeGreaterThan(0);
      for (const id of res.sourceIds ?? []) expect(byId.has(id), id).toBe(true);
      expect(res.sourceIds).not.toContain('constitution-31');
      expect(JSON.stringify(res)).not.toMatch(/verified advocates|যাচাইকৃত ডিরেক্টরি/i);
    });
  }
});
