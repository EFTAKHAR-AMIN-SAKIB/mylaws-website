import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { callLLMWithFailover, resetCircuitBreakers } from '@/lib/meta';

/** How long a citizen waits (2026-12-23): Meta first with little hidden thinking; the short second check goes to Gemini. */
describe('answer speed settings', () => {
  const calls: Array<{ url: string; body: any }> = [];
  beforeEach(() => {
    calls.length = 0;
    resetCircuitBreakers();
    vi.stubEnv('MODEL_API_KEY', 'test');
    vi.stubEnv('GEMINI_API_KEY', 'test');
    vi.stubEnv('LLM_PROVIDER_ORDER', 'meta,gemini,groq,openrouter');
    vi.stubGlobal('fetch', async (url: string, init: any) => {
      calls.push({ url: String(url), body: JSON.parse(init.body) });
      return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 });
    });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    resetCircuitBreakers();
  });

  it('asks Meta first, with minimal reasoning', async () => {
    const r = await callLLMWithFailover('i', 'q');
    expect(r.provider).toBe('meta');
    expect(calls[0].body.reasoning_effort).toBe('minimal');
  });

  it('asks Gemini first when a call prefers it', async () => {
    const r = await callLLMWithFailover('i', 'q', { firstProvider: 'gemini' });
    expect(r.provider).toBe('gemini');
    expect(calls).toHaveLength(1);
  });

  it('answers before the installed app gives up', () => {
    const meta = fs.readFileSync(path.join(__dirname, '../src/lib/meta.ts'), 'utf8');
    const app = fs.readFileSync(path.join(__dirname, '../flutter-app/lib/core/config/app_config.dart'), 'utf8');
    const total = Number(meta.match(/TOTAL_BUDGET_MS = (\d+)/)![1]);
    const wait = Number(app.match(/onlineApiTimeout = Duration\(seconds: (\d+)\)/)![1]) * 1000;
    expect(wait - total).toBeGreaterThanOrEqual(2000);
  });
});
