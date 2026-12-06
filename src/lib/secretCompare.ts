import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * True when the request carries "Authorization: Bearer <secret>". Constant-time (audit L1): both sides
 * are hashed first, so neither the content nor the length of the secret leaks through timing. An unset
 * or empty secret never matches.
 */
export function hasBearerSecret(authorization: string | null, secret: string | undefined): boolean {
  if (!secret) return false;
  const given = createHash('sha256').update(authorization || '').digest();
  const expected = createHash('sha256').update(`Bearer ${secret}`).digest();
  return timingSafeEqual(given, expected);
}

/** Secret for the protected parts of /api/status: STATUS_SECRET, or CRON_SECRET when that is unset. */
export function statusSecret(): string | undefined {
  return process.env.STATUS_SECRET || process.env.CRON_SECRET || undefined;
}
