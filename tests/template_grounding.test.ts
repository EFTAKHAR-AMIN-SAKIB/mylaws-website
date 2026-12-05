import { describe, it, expect } from 'vitest';
import { generateFollowUpResponse } from '../src/lib/followup';
import { provisions } from '../src/data/legal';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';

/**
 * Every fixed follow-up reply (shown as-is to anonymous users, and when the model is down) must meet the
 * same bar as a model answer: each cited id is a real provision, and every section number, quantity and
 * long number in the visible text is backed by the text of the provisions it cites.
 */
const byId = new Map(provisions.map((p) => [p.id, p]));

type Turn = { role: 'user' | 'assistant'; content: string };
const CONTEXTS: Array<{ issueType: string; history: Turn[] }> = [
  { issueType: 'police_gd_vehicle_theft', history: [{ role: 'user', content: 'amar bike churi hoyeche' }] },
  { issueType: 'police_fir_shop_theft', history: [{ role: 'user', content: 'amar dokan theke maal cori hoyeche' }] },
  { issueType: 'police_gd_theft', history: [{ role: 'user', content: 'amar mobile phone churi hoyeche' }] },
  { issueType: 'wage_arrears', history: [{ role: 'user', content: 'amar beton 3 mash baki' }] },
  { issueType: 'assault', history: [{ role: 'user', content: 'amake knife diye aghat koreche' }] },
  { issueType: '', history: [{ role: 'user', content: 'ekta jhamela hoyeche' }] },
];
const QUERIES = [
  'gd ar fir er parthokko ki?',
  'জিডি আর মামলার পার্থক্য কী?',
  'na, beton 20 hajar noy, 12 hajar',
  'eitar jonno ki ki proman ba kagojpotro lagte pare?',
  'bujhlam na, sohoj kore bolun',
  'ami age kothay jabo?',
  'police jodi amar mamla na ney tahole ki korbo?',
  'shasti ki hobe?',
  'what is the punishment?',
  'do I need a lawyer?',
  'ar kichu bolben?',
];

describe('fixed follow-up replies are grounded', () => {
  for (const ctx of CONTEXTS) {
    for (const query of QUERIES) {
      for (const language of ['bn', 'en'] as const) {
        it(`${ctx.issueType || 'no issue'} | ${language} | ${query}`, () => {
          const res = generateFollowUpResponse({ query, language, facts: [], issueType: ctx.issueType, conversationHistory: ctx.history });
          const ids = res.sourceIds ?? [];
          for (const id of ids) expect(byId.has(id), `unknown source id ${id}`).toBe(true);
          const visible = [res.directAnswer, ...(res.keyPoints ?? []), res.suggestedNextStep ?? ''].join('\n');
          const grounding = ids.map((id) => provisionGroundingText(byId.get(id)!));
          // The user's own corrected figure is echoed back, not a legal claim.
          if (res.updatedFact) grounding.push(res.updatedFact.value);
          expect(findUngroundedClaims(visible, grounding)).toEqual([]);
        });
      }
    }
  }
});

describe('every source id written in the answer code exists in the corpus', () => {
  it.each(['src/lib/workflow.ts', 'src/lib/followup.ts', 'src/lib/meta.ts', 'src/app/api/answer/route.ts', 'src/data/offices.ts'])('%s', async (file) => {
    const fs = await import('node:fs');
    const src = fs.readFileSync(file, 'utf8');
    const missing: string[] = [];
    for (const m of src.matchAll(/sourceIds\s*:\s*[^\n]*?\[([^\]]*)\]/g)) {
      for (const q of m[1].matchAll(/'([a-z0-9-]+)'/g)) if (!byId.has(q[1])) missing.push(q[1]);
    }
    expect(missing).toEqual([]);
  });
});
