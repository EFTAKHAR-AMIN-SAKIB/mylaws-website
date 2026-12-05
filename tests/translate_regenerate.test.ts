/**
 * /api/translate regenerates the answer in the other language from verified provisions; it must never
 * send text to a third-party translation service, and what it returns must stay grounded.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '../src/app/api/translate/route';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';
import { planRetrieval } from '../src/lib/answerRetrieval';
import { createLegalWorkflow } from '../src/lib/workflow';
import { provisions } from '../src/data/legal';

function post(body: unknown) {
  return POST(
    new NextRequest('http://localhost/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  );
}

const bnShare = (t: string) => {
  const letters = t.match(/\p{L}/gu) || [];
  return letters.length ? letters.filter((c) => /[ঀ-৿]/.test(c)).length / letters.length : 0;
};

describe('/api/translate: grounded regeneration, no third party', () => {
  let calls: string[];
  beforeEach(() => {
    calls = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        calls.push(String(url));
        throw new Error('no network in this test');
      })
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('rebuilds an English question as a Bangla answer, offline', async () => {
    const q = 'My employer has not paid my salary for two months';
    const res = await post({ question: q, targetLang: 'bn' });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.provenance).toBe('deterministic');
    const text = [data.translated.understanding, data.translated.meaning, data.translated.whatToDoNext].filter(Boolean).join('\n');
    expect(text.length).toBeGreaterThan(20);
    expect(bnShare(text)).toBeGreaterThan(0.5);
    expect(calls.filter((u) => !u.includes('generativelanguage.googleapis.com'))).toEqual([]);
    expect(calls.some((u) => /mymemory|translate/i.test(u))).toBe(false);

    // Every legal number in the regenerated text is in a provision the workflow cites (or the question).
    const plan = await planRetrieval(q, []);
    const wf = createLegalWorkflow(
      { requestId: 't', originalMessage: q, language: 'bn', facts: [], conversationHistory: [] } as any,
      'online',
      plan.matches.map((m) => m.provision).slice(0, 3)
    );
    const cited = new Set([...(wf.explanation || []), ...(wf.checklist || [])].flatMap((c) => c.sourceIds || []));
    const grounding = [q, ...provisions.filter((p) => cited.has(p.id)).map((p) => provisionGroundingText(p))];
    expect(findUngroundedClaims(text, grounding)).toEqual([]);
  });

  it('rebuilds a Bangla question as an English answer', async () => {
    const res = await post({ question: 'দোকানদার মেয়াদোত্তীর্ণ ওষুধ বিক্রি করেছে', targetLang: 'en' });
    const data = await res.json();
    const text = [data.translated.understanding, data.translated.meaning].filter(Boolean).join('\n');
    expect(text.length).toBeGreaterThan(20);
    expect(bnShare(text)).toBeLessThan(0.05);
  });

  it('answers greetings with the fixed text in the target language', async () => {
    const data = await (await post({ question: 'hello', targetLang: 'bn' })).json();
    expect(data.provenance).toBe('fixed_text');
    expect(bnShare(data.translated.directAnswer)).toBeGreaterThan(0.5);
  });

  it('rejects the old free-text contract and bad input', async () => {
    expect((await post({ text: 'anything', targetLang: 'bn' })).status).toBe(400);
    expect((await post({ question: 'x', targetLang: 'fr' })).status).toBe(400);
    expect((await post({ question: 'x'.repeat(3001), targetLang: 'en' })).status).toBe(400);
  });
});
