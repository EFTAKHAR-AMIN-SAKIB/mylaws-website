/**
 * Latency probe for choosing the function region (audit H13: iad1 vs sin1). Run from inside a
 * deployment through the protected `/api/status?probe=1`. It measures what an answer waits on besides
 * the model's own generation time:
 * - D1: a read of a user id that does not exist (no user data is read or written);
 * - each configured LLM provider: GET <base>/models, which lists models and costs nothing.
 * Returns timings and HTTP statuses only.
 */
import { queryD1 } from './cloudflare';
import { providerEndpoints } from './meta';

const PROBE_SQL = 'SELECT dailyQueryCount, lastQueryDate FROM users WHERE id = ? LIMIT 1';

function summary(ms: number[]) {
  const s = [...ms].sort((a, b) => a - b);
  return { n: s.length, min: Math.round(s[0]), median: Math.round(s[Math.floor(s.length / 2)]), max: Math.round(s[s.length - 1]) };
}

async function timed<T>(fn: () => Promise<T>): Promise<[number, T]> {
  const t0 = performance.now();
  const out = await fn();
  return [performance.now() - t0, out];
}

export async function runRegionProbe(rounds = 5) {
  const d1: number[] = [];
  let d1Ok = true;
  for (let i = 0; i < rounds; i++) {
    const [ms, rows] = await timed(() => queryD1(PROBE_SQL, ['region-probe-nonexistent']));
    d1.push(ms);
    if (rows === null) d1Ok = false;
  }

  const providers = [];
  for (const p of providerEndpoints()) {
    const url = p.url.replace(/\/chat\/completions\/?$/, '/models');
    const times: number[] = [];
    let status = 0;
    for (let i = 0; i < rounds; i++) {
      const [ms, res] = await timed(() =>
        fetch(url, { headers: { Authorization: `Bearer ${p.apiKey}`, ...(p.extraHeaders || {}) }, signal: AbortSignal.timeout(8000) })
          .then(async (r) => {
            await r.arrayBuffer();
            return r.status;
          })
          .catch(() => 0)
      );
      times.push(ms);
      status = res;
    }
    providers.push({ id: p.id, host: new URL(url).host, status, ms: summary(times) });
  }

  return { region: process.env.VERCEL_REGION ?? null, d1: { ok: d1Ok, ms: summary(d1) }, providers };
}
