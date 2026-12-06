/**
 * A draft must not state facts the citizen never gave. The possession-recovery suit used to fill the
 * boundaries ("north: the defendant's land, south: a road, east: a government canal...") and the
 * domestic violence application said "physical, mental and verbal" violence on its own.
 */
import { describe, it, expect } from 'vitest';
import { prepareDraftDocument, assembleDraftPlainText, DRAFT_CATALOG } from '@/lib/drafts';

const EMPTY = { fields: [] } as any;

describe('drafts state no assumed facts', () => {
  it('possession recovery leaves the boundaries blank', () => {
    const text = assembleDraftPlainText(prepareDraftDocument('possession_recovery' as any, EMPTY, 'd1'), true);
    expect(text).toContain('চৌহদ্দি: উত্তরে ________');
    expect(text).not.toMatch(/সরকারি খাল|বিবাদীর জমি, দক্ষিণে|অপর জোতদার/);
  });

  it('no draft type invents the kind of violence or the boundaries', () => {
    expect(DRAFT_CATALOG.length).toBeGreaterThan(5);
    for (const d of DRAFT_CATALOG) {
      const text = assembleDraftPlainText(prepareDraftDocument(d.id as any, EMPTY, `d-${d.id}`), true);
      expect(text, d.id).not.toMatch(/শারীরিক, মানসিক ও মৌখিক পারিবারিক সহিংসতার শিকার হন/);
      expect(text, d.id).not.toMatch(/পূর্বে সরকারি খাল/);
    }
  });
});
