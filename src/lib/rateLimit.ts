import { createHash } from 'node:crypto';
import { checkRateLimit } from './meta';
import { logEvent } from './log';

/**
 * Rate limiting shared across serverless instances.
 *
 * Each Vercel instance has its own memory, so the in-memory limiter in meta.ts only limits per
 * instance. When a Redis REST store is configured (Upstash, or Vercel KV which uses the same
 * protocol), counts live there: a fixed window per key, INCR plus an expiry, one round trip.
 *
 *   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN   or   KV_REST_API_URL + KV_REST_API_TOKEN
 *
 * The store never sees an IP address: keys are a salted SHA-256 of the caller key. If the store is
 * not configured, slow (> 800 ms) or failing, the per-instance limiter decides, so a store outage
 * neither blocks citizens nor removes limiting.
 */
function storeConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

export function isSharedRateLimitConfigured(): boolean {
  return storeConfig() !== null;
}

function storeKey(key: string, windowMs: number, now: number): string {
  const salt = process.env.RATE_LIMIT_SALT || 'mylaws-rl';
  const digest = createHash('sha256').update(`${salt}:${key}`).digest('hex').slice(0, 32);
  return `rl:${digest}:${windowMs}:${Math.floor(now / windowMs)}`;
}

export async function checkRateLimitShared(
  key: string,
  limit = 10,
  windowMs = 60_000,
  deps: { fetchImpl?: typeof fetch; now?: number } = {}
): Promise<boolean> {
  const cfg = storeConfig();
  if (!cfg) return checkRateLimit(key, limit, windowMs);
  const now = deps.now ?? Date.now();
  const k = storeKey(key, windowMs, now);
  try {
    const res = await (deps.fetchImpl ?? fetch)(`${cfg.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([
        ['INCR', k],
        ['PEXPIRE', k, String(windowMs * 2)],
      ]),
      signal: AbortSignal.timeout(800),
    });
    if (!res.ok) throw new Error(`store ${res.status}`);
    const out = (await res.json()) as Array<{ result?: unknown; error?: string }>;
    const count = Number(out?.[0]?.result);
    if (!Number.isFinite(count)) throw new Error('store reply');
    return count <= limit;
  } catch {
    logEvent('warn', 'rate_limit_store_unavailable');
    return checkRateLimit(key, limit, windowMs);
  }
}

export const ASKS_PER_MINUTE_PER_USER = 10;
export const ASKS_PER_MINUTE_PER_ADDRESS = 300;

/** True when this signed-in user may ask now, and their network address is not flooding the service. */
export async function withinAskLimits(
  uid: string,
  ip: string,
  limiter: (key: string, limit: number, windowMs: number) => Promise<boolean> = checkRateLimitShared
): Promise<boolean> {
  const [user, address] = await Promise.all([
    limiter(`ask-user:${uid}`, ASKS_PER_MINUTE_PER_USER, 60_000),
    limiter(`ask-ip:${ip}`, ASKS_PER_MINUTE_PER_ADDRESS, 60_000),
  ]);
  return user && address;
}
