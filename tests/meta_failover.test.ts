import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  callMeta,
  generateMetaVerifiedAnswer,
  generateMetaConversationalAnswer,
  getActiveProviderInfo,
  getConfiguredProviders,
  buildScopedStatutoryGuidance,
  resetCircuitBreakers,
  clearMetaResponseCache,
} from '../src/lib/meta';
import { GET as getStatus } from '../src/app/api/status/route';
import { provisions } from '../src/data/legal';

const SAVED_ENV = { ...process.env };

describe('Multi-Provider LLM Failover, Circuit Breaker & Prompt Trimming', () => {
  beforeEach(() => {
    resetCircuitBreakers();
    clearMetaResponseCache();
    process.env.MODEL_API_KEY = 'test-meta-key';
    process.env.META_MODEL = 'muse-spark-1.3';
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
    process.env.GROQ_API_KEY = 'test-groq-key';
    process.env.GROQ_MODEL = 'openai/gpt-oss-120b';
    delete process.env.OPENROUTER_API_KEY;
    process.env.LLM_PROVIDER_ORDER = 'meta,gemini,groq,openrouter';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetCircuitBreakers();
    process.env = { ...SAVED_ENV };
  });

  it('trips Meta circuit breaker on HTTP 402 and skips Meta on subsequent calls with zero lag', async () => {
    const calledUrls: string[] = [];
    const fetchMock = vi.fn(async (url: string) => {
      calledUrls.push(url);
      if (url.includes('api.meta.ai')) {
        return new Response(JSON.stringify({ error: 'insufficient credits' }), { status: 402 });
      }
      if (url.includes('generativelanguage.googleapis.com')) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    issueTitle: 'বকেয়া বেতন আদায়',
                    understanding: 'আপনার বেতন বকেয়া রয়েছে।',
                    answer: 'শ্রম আইন 2006-এর ধারা 123 অনুযায়ী 7 কার্যদিবসের মধ্যে বেতন দিতে হবে।',
                    whatToDoNext: 'লিখিতভাবে বেতন দাবি করুন।',
                    checklist: [{ text: 'মালিককে নোটিশ দিন', condition: '7 দিনের মধ্যে' }],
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
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const sample = provisions.filter((p) => p.id === 'labour-123');
    const first = await generateMetaVerifiedAnswer('আমার বেতন বাকি', sample, 'bn');
    expect(first.sourceIds).toEqual(['labour-123']);
    expect(first.answer).toContain('123');
    expect(calledUrls).toHaveLength(2); // meta (402) -> gemini (200)

    const status = getConfiguredProviders();
    expect(status.find((p) => p.id === 'meta')?.circuitOpen).toBe(true);
    expect(status.find((p) => p.id === 'gemini')?.circuitOpen).toBe(false);
    expect(getActiveProviderInfo()?.provider).toBe('gemini');

    // Second request must skip meta immediately (no call to api.meta.ai)
    calledUrls.length = 0;
    const second = await generateMetaVerifiedAnswer('বেতন পাচ্ছি না', sample, 'bn');
    expect(second.sourceIds).toEqual(['labour-123']);
    expect(calledUrls).toHaveLength(1);
    expect(calledUrls[0]).toContain('generativelanguage.googleapis.com');
  });

  it('tries secondary Gemini model on 503 and fails over to Groq when Gemini returns 429', async () => {
    const calls: Array<{ url: string; model: string }> = [];
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      calls.push({ url, model: body.model });

      if (url.includes('api.meta.ai')) {
        return new Response('quota exhausted', { status: 402 });
      }
      if (url.includes('generativelanguage.googleapis.com')) {
        if (body.model === 'gemini-3.5-flash-lite') {
          return new Response('high demand', { status: 503 });
        }
        return new Response('rate limit exceeded', { status: 429 });
      }
      if (url.includes('api.groq.com')) {
        expect(body.reasoning_effort).toBe('low');
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    answer: 'আপনাকে সাহায্য করতে পেরে ভালো লাগছে! বাংলাদেশে যেকোনো আইনি সহায়তায় প্রশ্ন করতে পারেন।',
                  }),
                },
              },
            ],
          }),
          { status: 200 }
        );
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const conv = await generateMetaConversationalAnswer('আজকের আবহাওয়া কেমন?', 'bn');
    expect(conv.answer).toContain('বাংলাদেশে');
    expect(calls.map((c) => c.model)).toEqual([
      'muse-spark-1.3',
      'gemini-3.5-flash-lite',
      'gemini-3-flash-preview',
      'openai/gpt-oss-120b',
    ]);
    expect(getConfiguredProviders().find((p) => p.id === 'gemini')?.circuitOpen).toBe(true);
    expect(getConfiguredProviders().find((p) => p.id === 'groq')?.circuitOpen).toBe(false);
  });

  it('fails over when an earlier provider returns invalid/hallucinated citations without tripping its HTTP circuit', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes('api.meta.ai')) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    answer: 'Under Section 999 fake statute, you get compensation.',
                    sourceIds: ['hallucinated-999'],
                  }),
                },
              },
            ],
          }),
          { status: 200 }
        );
      }
      if (url.includes('generativelanguage.googleapis.com')) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    answer: 'শ্রম আইন 2006-এর ধারা 123 অনুযায়ী বকেয়া মজুরি 7 কার্যদিবসে পরিশোধযোগ্য।',
                    sourceIds: ['labour-123'],
                  }),
                },
              },
            ],
          }),
          { status: 200 }
        );
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const sample = provisions.filter((p) => p.id === 'labour-123');
    const res = await generateMetaVerifiedAnswer('বেতন বাকি', sample, 'bn');
    expect(res.sourceIds).toEqual(['labour-123']);
    // Citation validation failure on Meta should NOT trip Meta's HTTP circuit breaker
    expect(getConfiguredProviders().find((p) => p.id === 'meta')?.circuitOpen).toBe(false);
  });

  it('throws cleanly when all configured providers fail', async () => {
    const fetchMock = vi.fn(async () => new Response('service down', { status: 503 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(callMeta('sys', 'hello', 2000)).rejects.toThrow(/All LLM providers failed/);
  });

  it('trims statutory guidance rules dynamically to match relevant domain context', () => {
    const labourSources = provisions.filter((p) => p.id === 'labour-123');
    const labourGuidance = buildScopedStatutoryGuidance('আমার বেতন বাকি', labourSources);
    expect(labourGuidance.some((g) => g.includes('Labour Act 2006'))).toBe(true);
    expect(labourGuidance.some((g) => g.includes('Acid Crime Prevention Act'))).toBe(false);
    expect(labourGuidance.some((g) => g.includes('Gambling 2026'))).toBe(false);

    const crpcSources = provisions.filter((p) => p.id === 'crpc-54');
    const crpcGuidance = buildScopedStatutoryGuidance('পুলিশ পরোয়ানা ছাড়া গ্রেপ্তার করেছে', crpcSources);
    expect(crpcGuidance.some((g) => g.includes('CrPC (Amendment) Act 2026'))).toBe(true);
    expect(crpcGuidance.some((g) => g.includes('Consumers\' Right Protection Act'))).toBe(false);
  });

  it('exposes multi-provider status without leaking API keys in /api/status', async () => {
    // Provider details are only for a caller with the status secret (audit L2); the public part hides them.
    process.env.STATUS_SECRET = 'status-test-secret';
    const pub = await (await getStatus(new Request('http://localhost/api/status'))).json();
    expect(pub.status).toBe('operational');
    expect(pub.providers).toBeUndefined();
    expect(pub.model).toBeUndefined();
    expect(pub.activeProvider).toBeUndefined();
    const wrong = await (await getStatus(new Request('http://localhost/api/status', { headers: { authorization: 'Bearer nope' } }))).json();
    expect(wrong.providers).toBeUndefined();

    const res = await getStatus(new Request('http://localhost/api/status', { headers: { authorization: 'Bearer status-test-secret' } }));
    delete process.env.STATUS_SECRET;
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.keyConfigured).toBe(true);
    expect(body.activeProvider).toBe('meta');
    expect(Array.isArray(body.providers)).toBe(true);
    expect(body.providers.map((p: any) => p.id)).toEqual(['meta', 'gemini', 'groq']);
    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain('test-meta-key');
    expect(serialized).not.toContain('test-gemini-key');
    expect(serialized).not.toContain('test-groq-key');
  });

  it('caches repeated single-turn answers while bypassing cache for multi-turn follow-ups', async () => {
    let callCount = 0;
    const fetchMock = vi.fn(async () => {
      callCount += 1;
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  answer: 'শ্রম আইন 2006-এর ধারা 123 অনুযায়ী বকেয়া মজুরি 7 কার্যদিবসে পরিশোধযোগ্য।',
                  sourceIds: ['labour-123'],
                }),
              },
            },
          ],
        }),
        { status: 200 }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const sample = provisions.filter((p) => p.id === 'labour-123');
    const first = await generateMetaVerifiedAnswer('আমার বেতন বাকি', sample, 'bn', undefined, { useCache: true });
    const second = await generateMetaVerifiedAnswer('  আমার বেতন বাকি  ', sample, 'bn', undefined, { useCache: true });
    expect(first.answer).toBe(second.answer);
    expect(callCount).toBe(1);

    // Multi-turn query with conversation history must bypass single-turn cache
    await generateMetaVerifiedAnswer(
      'আমার বেতন বাকি',
      sample,
      'bn',
      [{ role: 'user', content: 'আগের প্রশ্ন' }],
      { useCache: true }
    );
    expect(callCount).toBe(2);
  });
});
