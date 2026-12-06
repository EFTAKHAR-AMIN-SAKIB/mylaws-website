/**
 * "আর যদি থানায় না নেয়?" after a theft asks what to do when the police refuse the complaint. Both the
 * follow-up reply (/api/answer) and the language-switch regeneration (/api/translate) must give the
 * refusal remedy (CrPC s.154, a complaint to the Magistrate under s.190, s.156(3), legal aid 16699), not
 * explain theft again, and stay grounded in the sections they cite.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '../src/app/api/translate/route';
import { generateFollowUpResponse, isPoliceRefusalText } from '../src/lib/followup';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';
import { provisions } from '../src/data/legal';

const byId = new Map(provisions.map((p) => [p.id, p]));
const theft = [{ role: 'user' as const, content: 'আমার মোবাইল চুরি হয়েছে' }];
const bikeTheft = [{ role: 'user' as const, content: 'my bike was stolen' }];

function ungrounded(text: string, ids: string[]) {
  return findUngroundedClaims(text, ids.map((id) => byId.get(id)).filter(Boolean).map((p) => provisionGroundingText(p!)));
}

describe('police refusal wording', () => {
  it.each([
    'আর যদি থানায় না নেয়?',
    'থানা মামলা নিচ্ছে না',
    'পুলিশ অভিযোগ নেয়নি',
    'OC mamla na ney',
    "and if the police won't take it?",
    'the police refused to record my complaint',
  ])('detects "%s"', (q) => expect(isPoliceRefusalText(q)).toBe(true));

  it.each([
    'পুলিশ আমার ভাইকে থানায় আটকে রেখেছে',
    'আমার মোবাইল চুরি হয়েছে',
    'my employer refuses to pay my salary',
    'থানায় জিডি করতে কী লাগে?',
  ])('does not fire on "%s"', (q) => expect(isPoliceRefusalText(q)).toBe(false));
});

describe('follow-up reply for a police refusal', () => {
  for (const [q, history, lang] of [
    ['আর যদি থানায় না নেয়?', theft, 'bn'],
    ["and if the police won't take it?", bikeTheft, 'en'],
  ] as const) {
    it(`"${q}" gets the refusal remedy`, () => {
      const res = generateFollowUpResponse({ query: q, language: lang, conversationHistory: [...history], facts: [], issueType: 'theft' });
      expect(res.sourceIds).toEqual(expect.arrayContaining(['crpc-154', 'crpc-190', 'crpc-156']));
      expect(res.sourceIds).not.toContain('penal-379');
      const text = [res.directAnswer, ...(res.keyPoints || []), res.suggestedNextStep || ''].join('\n');
      expect(text).toMatch(lang === 'bn' ? /১৫৬\(৩\)/ : /156\(3\)/);
      expect(text).toMatch(/16699|১৬৬৯৯/);
      expect(ungrounded(text, res.sourceIds || [])).toEqual([]);
    });
  }
});

describe('/api/translate: a refusal follow-up is not answered as theft', () => {
  beforeEach(() => vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('no network in this test'); })));
  afterEach(() => vi.unstubAllGlobals());

  it('Bangla follow-up after a theft returns the refusal remedy and its sources', async () => {
    const res = await POST(
      new NextRequest('http://localhost/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'আর যদি থানায় না নেয়?', targetLang: 'bn', conversationHistory: theft }),
      })
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.provenance).toBe('deterministic');
    expect(body.sourceIds).toEqual(expect.arrayContaining(['crpc-154', 'crpc-190', 'crpc-156']));
    expect(body.sourceIds).not.toContain('penal-379');
    expect(body.translated.directAnswer).toContain('প্রতিকার');
    // Everything returned must rest on the sources returned (the theft summary cites s.379, which this reply does not).
    expect(body.translated.understanding).toBeUndefined();
    expect(ungrounded([body.translated.directAnswer, body.translated.whatToDoNext].join('\n'), body.sourceIds)).toEqual([]);
  }, 30000);

  it('a first question is still answered by the workflow', async () => {
    const res = await POST(
      new NextRequest('http://localhost/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'আমার মোবাইল চুরি হয়েছে', targetLang: 'bn' }),
      })
    );
    const body = await res.json();
    expect(body.sourceIds).toContain('penal-379');
  }, 30000);
});
