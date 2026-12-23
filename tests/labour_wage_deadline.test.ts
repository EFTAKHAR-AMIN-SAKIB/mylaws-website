/**
 * Labour Act 2006 s.123 (official text, bdlaws act-952/section-29450, checked 2026-12-05):
 * wages within 7 working days after the wage period; all wages within 30 working days after the job
 * ends; payment on a working day. An earlier paraphrase added "10 working days where more than 1,000
 * workers are employed", which the section does not say. It must not come back anywhere.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { provisions } from '../src/data/legal';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';
import { createLegalWorkflow } from '../src/lib/workflow';

const INVENTED = /1,?000\+?\s*workers|১,?০০০(-এর|\+)?\s*(বেশি|অধিক)?\s*শ্রমিক|১০০০-এর/;

describe('Labour Act s.123 wage deadline follows the official text', () => {
  it('labour-123 is the official text and states 7 and 30 working days', () => {
    const p = provisions.find((x) => x.id === 'labour-123')!;
    // auto_checked since the 2026-12-23 field audit changed its helpline (16104 to 16357); a person has to verify it again.
    expect(p.reviewStatus).toBe('auto_checked');
    expect(p.quote).toContain('সাত কর্মদিবসের মধ্যে');
    expect(p.quote).toContain('ত্রিশ] কর্মদিবসের মধ্যে');
    expect(INVENTED.test(provisionGroundingText(p))).toBe(false);
  });

  it('no provision and no workflow template states the invented 1,000-worker rule', () => {
    for (const p of provisions) expect(INVENTED.test(provisionGroundingText(p)), p.id).toBe(false);
    expect(INVENTED.test(fs.readFileSync('src/lib/workflow.ts', 'utf8'))).toBe(false);
  });

  for (const [language, q] of [
    ['bn', 'মালিক ৩ মাস ধরে বেতন দিচ্ছে না'],
    ['en', 'My employer has not paid my salary for 3 months'],
  ] as const) {
    it(`unpaid-wages answer (${language}) is grounded in the provisions it cites`, () => {
      const out = createLegalWorkflow({ originalMessage: q, language } as any, 'online', provisions.filter((p) => p.id === 'labour-123'));
      const text = JSON.stringify([out.explanation, out.checklist]);
      expect(INVENTED.test(text)).toBe(false);
      const cited = new Set<string>();
      for (const e of out.explanation || []) for (const id of e.sourceIds || []) cited.add(id);
      for (const c of out.checklist || []) for (const id of (c as any).sourceIds || []) cited.add(id);
      const sources = provisions.filter((p) => cited.has(p.id)).map(provisionGroundingText);
      const claims = [...(out.explanation || []).map((e) => e.text), ...(out.checklist || []).map((c: any) => c.text)].join('\n');
      expect(findUngroundedClaims(claims, sources)).toEqual([]);
    });
  }
});
