/**
 * When the grounding validator rejects a model answer, the same model gets one more try with a
 * correction note; the rejection is logged as a category only, never with the question or answer text.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AnswerRejectedError,
  clearMetaResponseCache,
  generateMetaVerifiedAnswer,
  rejectionCategory,
  resetCircuitBreakers,
} from '../src/lib/meta';
import { provisions } from '../src/data/legal';

const SAVED_ENV = { ...process.env };
const QUESTION = 'My employer Rahim Traders has not paid my salary of 18500 taka';
const BAD_ANSWER = 'Under Section 123 of the Labour Act 2006 you must be paid within 45 days.';
const GOOD_ANSWER = 'Section 123 of the Labour Act 2006 says wages must be paid within 7 working days after the wage period ends.';

function reply(answer: string) {
  return new Response(
    JSON.stringify({
      choices: [
        {
          message: {
            content: JSON.stringify({
              issueTitle: 'Getting your unpaid salary',
              understanding: 'Your salary has not been paid.',
              answer,
              whatToDoNext: 'Ask your employer in writing for the unpaid wages.',
              checklist: [{ text: 'Write to your employer asking for the wages', condition: 'First step' }],
              sourceIds: ['labour-123'],
              extractedFacts: [],
            }),
          },
        },
      ],
    }),
    { status: 200 }
  );
}

describe('answer rejection: one corrected retry, category-only logs', () => {
  const sample = provisions.filter((p) => p.id === 'labour-123');
  let warnings: string[];

  beforeEach(() => {
    resetCircuitBreakers();
    clearMetaResponseCache();
    delete process.env.MODEL_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
    process.env.LLM_PROVIDER_ORDER = 'gemini';
    warnings = [];
    vi.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
      warnings.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    resetCircuitBreakers();
    process.env = { ...SAVED_ENV };
  });

  it('retries the same model once with a correction note and returns the corrected answer', async () => {
    const bodies: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        bodies.push(String(init.body));
        return reply(bodies.length === 1 ? BAD_ANSWER : GOOD_ANSWER);
      })
    );

    const res = await generateMetaVerifiedAnswer(QUESTION, sample, 'en', undefined, { useCache: false });
    expect(res.answer).toContain('7 working days');
    expect(bodies).toHaveLength(2);
    expect(JSON.parse(bodies[0]).model).toBe(JSON.parse(bodies[1]).model);
    expect(bodies[0]).not.toContain('CORRECTION FROM THE SOURCE CHECKER');
    expect(bodies[1]).toContain('CORRECTION FROM THE SOURCE CHECKER');

    const logged = warnings.join('\n');
    expect(logged).toContain('"event":"answer_rejected"');
    expect(logged).toContain('"category":"ungrounded_claim"');
    expect(logged).toContain('"retrying":true');
    expect(logged).not.toContain('Rahim');
    expect(logged).not.toContain('18500');
    expect(logged).not.toContain('45 days');
  });

  it('gives up after the corrected retry is also rejected, and the error carries only the category', async () => {
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        calls += 1;
        return reply(BAD_ANSWER);
      })
    );

    const err = await generateMetaVerifiedAnswer(QUESTION, sample, 'en', undefined, { useCache: false }).catch((e) => e);
    expect(err).toBeInstanceOf(Error);
    expect(String(err.message)).toContain('rejected:ungrounded_claim');
    expect(String(err.message)).not.toContain('45');
    expect(calls).toBe(2); // first try + one corrected retry; no third attempt on the same model
    const logged = warnings.join('\n');
    expect(logged).toContain('"retrying":false');
    expect(logged).not.toContain('Rahim');
    expect(logged).not.toContain('45 days');
  });

  it('maps validator reasons to fixed categories', () => {
    expect(rejectionCategory('Ungrounded legal claims not found in supplied sources: days=45')).toBe('ungrounded_claim');
    expect(rejectionCategory('Model cited unauthorized or hallucinated ID [x-1] not present in retrieved context')).toBe('unknown_source_id');
    expect(rejectionCategory('Model asserted specific statutory sections without citing supporting candidate sources')).toBe('uncited_section');
    expect(new AnswerRejectedError('ungrounded_claim', 'note').message).not.toContain('note');
  });
});
