import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Audit 2026-12-21: one demo question waited 45 s and still got no model answer. Groq refused every
 * request as too large (413), and nothing capped the total time of the provider chain.
 */
describe('model provider chain', () => {
  const savedEnv = { ...process.env };
  afterEach(() => {
    process.env = { ...savedEnv };
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  async function loadWith(order: string) {
    process.env.LLM_PROVIDER_ORDER = order;
    process.env.GROQ_API_KEY = 'test';
    process.env.GEMINI_API_KEY = 'test';
    delete process.env.MODEL_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    vi.resetModules();
    return import('../src/lib/meta');
  }

  it('retries once with the compact input when a provider answers 413', async () => {
    const { callLLMWithFailover } = await loadWith('groq');
    const inputs: string[] = [];
    vi.stubGlobal('fetch', async (_url: string, init: any) => {
      const body = JSON.parse(init.body);
      inputs.push(body.messages[1].content);
      if (inputs.length === 1) return new Response('{"error":{"message":"Request too large"}}', { status: 413 });
      return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 });
    });
    const { result } = await callLLMWithFailover<string>('sys', 'FULL', { compactInput: 'SHORT' });
    expect(result).toBe('ok');
    expect(inputs).toEqual(['FULL', 'SHORT']);
  });

  it('still tries the model when every provider failed a moment ago with a short outage', async () => {
    const { callLLMWithFailover } = await loadWith('groq');
    delete process.env.GEMINI_API_KEY;
    let calls = 0;
    vi.stubGlobal('fetch', async () => {
      calls += 1;
      if (calls === 1) return new Response('busy', { status: 503 });
      return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 });
    });
    await expect(callLLMWithFailover<string>('sys', 'in')).rejects.toThrow();
    // Groq's circuit is now open for a short outage; the next question still reaches the model.
    const { result } = await callLLMWithFailover<string>('sys', 'in');
    expect(result).toBe('ok');
    expect(calls).toBe(2);
  });

  it('a request too large for one provider does not shut that provider for the next question', async () => {
    const { callLLMWithFailover, getConfiguredProviders } = await loadWith('groq');
    delete process.env.GEMINI_API_KEY;
    vi.stubGlobal('fetch', async () => new Response('too large', { status: 413 }));
    await expect(callLLMWithFailover<string>('sys', 'in')).rejects.toThrow();
    expect(getConfiguredProviders().find((p) => p.id === 'groq')?.circuitOpen).toBe(false);
  });

  it('stops trying providers once the total time budget is used', async () => {
    const { callLLMWithFailover } = await loadWith('gemini,groq');
    let calls = 0;
    vi.stubGlobal('fetch', async (_url: string, init: any) => {
      calls += 1;
      // Hangs until the per-call timeout aborts it.
      return new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
      });
    });
    const t = Date.now();
    await expect(callLLMWithFailover<string>('sys', 'in', { totalBudgetMs: 5000 })).rejects.toThrow();
    // Gemini used the budget; Groq never started.
    expect(Date.now() - t).toBeLessThan(7000);
    expect(calls).toBe(1);
  }, 15000);
});
