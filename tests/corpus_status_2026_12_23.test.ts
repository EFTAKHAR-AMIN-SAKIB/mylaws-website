import { describe, expect, it } from 'vitest';
import { provisions } from '@/data/legal';

const byId = (id: string) => provisions.find((p) => p.id === id)!;

describe('entries that must say what is in force', () => {
  it('mflo-5 is omitted law', () => {
    expect(byId('mflo-5').legalStatus).toBe('repealed');
  });

  it.each(['dpdp-31', 'dpdp-32', 'dpdp-35'])('%s says it has not started yet', (id) => {
    const p = byId(id);
    expect(p.legalStatus).toBe('transitional');
    expect(p.explanation.bn).toContain('এখনো চালু হয়নি');
    expect(p.explanation.en).toContain('Not in force yet');
    expect(p.modelDigest?.coreRuleEn).toContain('Not in force yet');
  });

  it('the special marriage ages stand beside the 2017 minimum ages', () => {
    const p = byId('special-marriage-1872-2');
    expect(p.explanation.bn).toMatch(/২০১৭[^।]*২১[^।]*১৮/);
    expect(p.explanation.en).toMatch(/2017[^.]*21[^.]*18/);
  });

  it('passport delivery gives the working days and the police report condition', () => {
    expect(byId('passport-dip-citizens-charter').explanation.en).toMatch(/15 for regular and 7 for urgent, subject to a favourable police report/);
    expect(byId('passport-dip-fee-schedule').caution.en).toMatch(/police report/);
  });
});
