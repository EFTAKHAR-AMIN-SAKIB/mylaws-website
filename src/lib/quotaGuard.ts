/**
 * What a route does with a quota reservation (src/lib/userDb.ts reserveQuota).
 *
 * - reserved: go ahead.
 * - exceeded: refuse with 429 quota_exceeded.
 * - unavailable (D1 down or slow): keep answering, but only under a per-user fail-safe limit of
 *   FAILSAFE_PER_HOUR questions an hour, and log the failure. Before this, a D1 outage removed the
 *   daily limit entirely (fail open) and nothing was logged.
 *
 * Logs are one JSON line with the event, route and outcome only: no IP, no user id, no question text.
 */
import { checkRateLimitShared } from './rateLimit';
import type { QuotaReservation } from './userDb';
import { logEvent } from './log';

export const FAILSAFE_PER_HOUR = 10;
const HOUR_MS = 60 * 60 * 1000;

export type QuotaDecision =
  | { allow: true; failSafe: boolean }
  | { allow: false; reason: 'quota_exceeded' | 'failsafe_limited' };

export async function decideQuota(
  reservation: QuotaReservation,
  caller: string,
  route: string,
  deps: { limiter?: (key: string, limit: number, windowMs: number) => Promise<boolean>; skipLimiter?: boolean } = {}
): Promise<QuotaDecision> {
  if (reservation.status === 'reserved') return { allow: true, failSafe: false };
  if (reservation.status === 'exceeded') return { allow: false, reason: 'quota_exceeded' };

  const limiter = deps.limiter ?? checkRateLimitShared;
  const ok = deps.skipLimiter ? true : await limiter(`quota-failsafe:${caller}`, FAILSAFE_PER_HOUR, HOUR_MS);
  logEvent('warn', 'quota_check_failed', { route, outcome: ok ? 'failsafe_allowed' : 'failsafe_limited' });
  return ok ? { allow: true, failSafe: true } : { allow: false, reason: 'failsafe_limited' };
}

/** Bilingual body for a request refused by the fail-safe limit (429 rate_limited). */
export function failsafeRefusalBody() {
  return {
    error: 'rate_limited',
    message: 'গত এক ঘণ্টায় অনেক প্রশ্ন এসেছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
    messageEn: 'Too many questions in the last hour. Please try again a little later.',
  };
}
