/**
 * Online use of the meaning checks: a model answer that passes grounding but is wrong in meaning is
 * rejected (one corrected retry, then the route's deterministic fallback), and the judge's verdict
 * rejects an answer the rules let through. Logs carry the category only.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearMetaResponseCache,
  generateMetaVerifiedAnswer,
  judgeAnswerMeaning,
  meaningJudgeEnabled,
  resetCircuitBreakers,
} from '../src/lib/meta';
import { provisions } from '../src/data/legal';

const SAVED_ENV = { ...process.env };
const QUESTION = 'The shop sold me expired medicine';
const VICTIM_PENALTY = 'Under Section 45 of the Consumer Rights Protection Act 2009 you may be fined up to 50,000 taka or jailed for 1 year.';
const GOOD = 'Under Section 45 of the Consumer Rights Protection Act 2009 the seller can be jailed for up to 1 year or fined up to 50,000 taka.';

function modelReply(content: string) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
}
function answerReply(answer: string) {
  return modelReply(
    JSON.stringify({
      issueTitle: 'Expired medicine',
      understanding: 'You were sold expired medicine.',
      answer,
      whatToDoNext: '',
      checklist: [{ text: 'Keep the medicine and the cash memo', condition: 'Evidence' }],
      sourceIds: ['consumer-45'],
      extractedFacts: [],
    })
  );
}

describe('meaning checks in the online pipeline', () => {
  const sources = provisions.filter((p) => p.id === 'consumer-45');
  let warnings: string[];

  beforeEach(() => {
    resetCircuitBreakers();
    clearMetaResponseCache();
    delete process.env.MODEL_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.MEANING_JUDGE;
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

  it('rejects "you may be fined" and accepts the corrected answer', async () => {
    const bodies: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_u: string, init: RequestInit) => {
        bodies.push(String(init.body));
        return answerReply(bodies.length === 1 ? VICTIM_PENALTY : GOOD);
      })
    );
    const res = await generateMetaVerifiedAnswer(QUESTION, sources, 'en', undefined, { useCache: false });
    expect(res.answer).toContain('the seller can be jailed');
    expect(bodies.length).toBe(2);
    expect(bodies[1]).toContain('never for the person asking');
    expect(warnings.join('\n')).toContain('meaning_victim_penalty');
    expect(warnings.join('\n')).not.toContain('50,000');
  });

  it('gives up when the retry is wrong too (the route then shows the verified workflow)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => answerReply(VICTIM_PENALTY)));
    await expect(generateMetaVerifiedAnswer(QUESTION, sources, 'en', undefined, { useCache: false })).rejects.toThrow();
  });

  it('runs the judge only when enabled; under unit tests it is off unless MEANING_JUDGE=on', () => {
    expect(meaningJudgeEnabled()).toBe(false);
    process.env.MEANING_JUDGE = 'on';
    expect(meaningJudgeEnabled()).toBe(true);
    process.env.MEANING_JUDGE = 'off';
    expect(meaningJudgeEnabled()).toBe(false);
  });

  it('rejects an answer the judge finds wrong, after the rules passed', async () => {
    process.env.MEANING_JUDGE = 'on';
    let call = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        call += 1;
        if (call === 1) return answerReply(GOOD);
        return modelReply(JSON.stringify({ problems: [{ kind: 'wrong_party', quote: 'the seller can be jailed' }] }));
      })
    );
    await expect(generateMetaVerifiedAnswer(QUESTION, sources, 'en', undefined, { useCache: false })).rejects.toThrow(/judge_wrong_party/);
  });

  it('writes the answer once more after a wrong verdict, and keeps it only when the judge clears it', async () => {
    process.env.MEANING_JUDGE = 'on';
    const wrong = JSON.stringify({ problems: [{ kind: 'wrong_party', quote: 'x' }] });
    const run = async (secondVerdict: string) => {
      const replies = [answerReply(GOOD), modelReply(wrong), answerReply(GOOD), modelReply(secondVerdict)];
      const f = vi.fn(async () => replies.shift() ?? modelReply(wrong));
      vi.stubGlobal('fetch', f);
      return generateMetaVerifiedAnswer(QUESTION, sources, 'en', undefined, { useCache: false });
    };
    expect((await run('{"problems":[]}')).answer).toBe(GOOD);
    await expect(run(wrong)).rejects.toThrow(/judge_wrong_party/);
  });

  it('keeps the answer when the judge finds nothing', async () => {
    process.env.MEANING_JUDGE = 'on';
    let call = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        call += 1;
        return call === 1 ? answerReply(GOOD) : modelReply('{"problems":[]}');
      })
    );
    const res = await generateMetaVerifiedAnswer(QUESTION, sources, 'en', undefined, { useCache: false });
    expect(res.answer).toBe(GOOD);
  });

  it('returns no verdict (null) when the judge cannot be reached, and ignores unknown kinds', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => modelReply('not json')));
    expect(await judgeAnswerMeaning(QUESTION, { answer: GOOD, sourceIds: ['consumer-45'] }, sources, 'en')).toBeNull();
    resetCircuitBreakers();
    vi.stubGlobal('fetch', vi.fn(async () => modelReply('{"problems":[{"kind":"style","quote":"x"}]}')));
    expect(await judgeAnswerMeaning(QUESTION, { answer: GOOD, sourceIds: ['consumer-45'] }, sources, 'en')).toEqual([]);
  });
});
