import { defineConfig, configDefaults } from 'vitest/config';
import { loadEnv } from 'vite';
import path from 'path';

/**
 * Unit tests must never reach the network: no live LLM provider, no live Cloudflare D1,
 * no Firebase REST call. Secrets from .env are therefore only loaded when the caller
 * explicitly opts in with RUN_LIVE_LLM_TESTS=true. In the default run every secret is
 * forced to an empty string, so a key exported in the developer's shell cannot leak in either.
 */
const SECRET_KEYS = [
  'MODEL_API_KEY',
  'GEMINI_API_KEY',
  'GEMINI_LIVE_API_KEY',
  'GROQ_API_KEY',
  'OPENROUTER_API_KEY',
  'CLOUDFLARE_ACCOUNT_ID',
  'CLOUDFLARE_API_TOKEN',
  'CLOUDFLARE_D1_DATABASE_ID',
  'CLOUDFLARE_VECTORIZE_INDEX',
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'FIREBASE_SERVICE_ACCOUNT_JSON',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'KV_REST_API_URL',
  'KV_REST_API_TOKEN',
  'VERCEL_TOKEN',
  'VERCEL_OIDC_TOKEN',
];

export default defineConfig(({ mode }) => {
  const live = process.env.RUN_LIVE_LLM_TESTS === 'true';
  const loaded = loadEnv(mode, process.cwd(), '');
  const env: Record<string, string> = live
    ? { ...loaded, RUN_LIVE_LLM_TESTS: 'true' }
    : Object.fromEntries(Object.entries(loaded).filter(([k]) => !SECRET_KEYS.includes(k)));
  if (!live) {
    for (const k of SECRET_KEYS) env[k] = '';
  }
  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      environment: 'node',
      env,
      testTimeout: 25000,
      exclude: [...configDefaults.exclude, 'flutter-app/**'],
    },
  };
});
