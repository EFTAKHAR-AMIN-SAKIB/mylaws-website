import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { isChildCustodyQuery } from '../src/lib/queryLexicon';

/** Guards for the corpus audit of 2026-12-22 (scripts/fix_corpus_audit_2026_12_22.mjs). */
type P = {
  id: string;
  originalText: string;
  originalLanguage: string;
  sourceUrl: string;
  legalStatus: string;
  reviewStatus: string;
  relatedProvisions?: string[];
  title: { en: string; bn: string };
  plainExplanation: { en: string; bn: string };
  modelDigest?: Record<string, string>;
};
const provisions: P[] = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/corpus/provisions.json'), 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const get = (id: string) => byId.get(id)!;

describe('corpus audit 2026-12-22', () => {
  it('no official text is shortened with "..."', () => {
    const cut = provisions.filter((p) => /bdlaws/.test(p.sourceUrl) && /\.\.\.|…/.test(p.originalText)).map((p) => p.id);
    expect(cut).toEqual([]);
  });

  it('every related provision exists', () => {
    const dangling = provisions.flatMap((p) => (p.relatedProvisions || []).filter((r) => !byId.has(r)).map((r) => `${p.id}->${r}`));
    expect(dangling).toEqual([]);
  });

  it('text labelled Bangla contains Bangla', () => {
    const wrong = provisions.filter((p) => p.originalLanguage === 'bn' && !/[\u0980-\u09FF]/.test(p.originalText)).map((p) => p.id);
    expect(wrong).toEqual([]);
  });

  it('sections bdlaws splits over several pages are whole', () => {
    expect(get('penal-506').originalText).toContain('seven years');
    expect(get('penal-499').originalText).toContain('First Exception');
    expect(get('penal-499').originalText).toContain('Tenth Exception');
    expect(get('divorce-1869-10').originalText).toContain('Any wife may present a petition');
    expect(get('penal-390').originalText).toContain('Extortion is “robbery”');
  });

  it('Penal Code ss.499 and 506 point at their own pages', () => {
    expect(get('penal-499').sourceUrl).toMatch(/section-3540\.html$/);
    expect(get('penal-506').sourceUrl).toMatch(/section-3568\.html$/);
    expect(get('penal-499').originalLanguage).toBe('en');
  });

  it('labour-151 is the Labour Act text and names no taka figure the section does not have', () => {
    const p = get('labour-151');
    expect(p.sourceUrl).toMatch(/act-952\//);
    expect(p.originalText).toMatch(/^১৫১।/);
    expect(p.originalText).toContain('পঞ্চম তফসিলের');
    expect(JSON.stringify([p.plainExplanation, p.modelDigest])).not.toMatch(/200,?000|250,?000|২,০০,০০০|২,৫০,০০০|দুই লক্ষ/);
  });

  it('property-54 holds the whole section, with the registered-instrument rule and no taka threshold', () => {
    const p = get('property-54');
    expect(p.originalText).toContain('can be made only by a registered instrument');
    expect(JSON.stringify([p.plainExplanation, p.modelDigest])).not.toMatch(/100 taka|১০০ টাকা/);
  });

  it('s.143A of the State Acquisition and Tenancy Act is marked omitted; mutation is s.143', () => {
    const p = get('sat-143a');
    expect(p.legalStatus).toBe('repealed');
    expect(p.originalText).toMatch(/Omitted/);
    expect(p.relatedProvisions).toEqual(['sat-143']);
  });

  it('changed text is auto_checked, never verified by an agent', () => {
    for (const id of ['penal-506', 'penal-499', 'labour-151', 'property-54', 'sat-143a', 'crpc-155', 'divorce-1869-10']) {
      expect(get(id).reviewStatus, id).toBe('auto_checked');
    }
  });

  it('child custody is told apart from police custody', () => {
    expect(isChildCustodyQuery('Who gets custody of my son after divorce?')).toBe(true);
    expect(isChildCustodyQuery('তালাকের পর সন্তানের হেফাজত কে পাবে?')).toBe(true);
    expect(isChildCustodyQuery('The police took custody of my son last night')).toBe(false);
    expect(isChildCustodyQuery('my brother is in police custody')).toBe(false);
  });
});
