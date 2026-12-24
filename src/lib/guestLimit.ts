import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';
import { bangladeshDateString, refundQuota, reserveQuota } from './userDb';
import { logEvent } from './log';

/**
 * Hidden daily guest allowance: a device that is not signed in can ask this many questions per Bangladesh
 * calendar day (UTC+6) before being asked to sign in or create a free account.
 */
export const GUEST_DAILY_LIMIT = Math.max(
  1,
  parseInt(process.env.GUEST_DAILY_QUERY_LIMIT || '4', 10) || 4
);

/**
 * Daily abuse cap for one network address. Mobile operators put many people behind the same address, so this is
 * far above what one person asks; it only stops a script that keeps changing its device ID.
 */
export const GUEST_DAILY_IP_LIMIT = Math.max(
  GUEST_DAILY_LIMIT,
  parseInt(process.env.GUEST_DAILY_IP_QUERY_LIMIT || '300', 10) || 300
);

export const GUEST_DEVICE_COOKIE = 'mylaws_did';
export const GUEST_DEVICE_HEADER = 'x-mylaws-device-id';

const DEVICE_ID_RE = /^[a-zA-Z0-9_-]{16,64}$/;
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 1 year
const REDIS_GUEST_TTL_SECONDS = 60 * 60 * 30; // 30 hours (covers full BD day + margin)

export interface GuestIdentity {
  /** Deduplicated hashed quota buckets of this device (signed cookie and device header). */
  deviceBucketIds: string[];
  /** Hashed bucket of the network address, under the loose daily abuse cap. */
  ipBucketId: string;
  /** This device's hashed key for per-minute rate limiting (the address has its own, higher, per-minute limit). */
  primaryKey: string;
  /** Signed cookie value to attach to the response if the visitor did not send a valid one. */
  cookieToSet: string | null;
}

export type GuestBucketBackend = 'd1' | 'redis' | 'memory';

export interface ReservedGuestBucket {
  bucketId: string;
  backend: GuestBucketBackend;
}

export type GuestQuotaReservation =
  | { status: 'reserved'; day: string; reserved: ReservedGuestBucket[] }
  | { status: 'exceeded'; scope: 'device' | 'network' };

// Local in-memory fallback / dev counter (never touches live D1 during `next dev`).
const memoryGuestUsage = (
  (globalThis as { __mylawsGuestUsage?: Map<string, number> }).__mylawsGuestUsage ??= new Map()
);

/** Clears the in-memory guest counter (for unit tests). */
export function resetMemoryGuestUsage(): void {
  memoryGuestUsage.clear();
}

function isProductionRuntime(): boolean {
  return (
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV === 'production'
  );
}

function guestSecret(): string {
  return (
    process.env.RATE_LIMIT_SALT ||
    process.env.D1_PROXY_SECRET ||
    process.env.CRON_SECRET ||
    'mylaws-guest-device-v1'
  );
}

function signDeviceId(deviceId: string): string {
  const sig = createHmac('sha256', guestSecret()).update(`did:${deviceId}`).digest('hex').slice(0, 32);
  return `${deviceId}.${sig}`;
}

export function verifySignedDeviceCookie(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const dot = raw.lastIndexOf('.');
  if (dot <= 0) return null;
  const deviceId = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  if (!DEVICE_ID_RE.test(deviceId) || !/^[0-9a-f]{32}$/.test(sig)) return null;
  const expected = createHmac('sha256', guestSecret()).update(`did:${deviceId}`).digest('hex').slice(0, 32);
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return deviceId;
}

export function sanitizeClientDeviceId(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return DEVICE_ID_RE.test(trimmed) ? trimmed : null;
}

/**
 * Hashes an IP or device identifier with a server salt so raw IPs and device tokens are never
 * written to D1, Redis, or logs.
 */
export function guestBucketKey(kind: 'ip' | 'dev', rawValue: string): string {
  const normalized = kind === 'ip' ? rawValue.trim().toLowerCase() : rawValue.trim();
  const digest = createHash('sha256')
    .update(`${guestSecret()}:guest:${kind}:${normalized}`)
    .digest('hex')
    .slice(0, 32);
  return `guest:${kind}:${digest}`;
}

/**
 * Resolves the guest's device and address buckets from the request.
 *
 * - The daily allowance belongs to the device (signed cookie and/or client device ID), so it follows the device
 *   to another network, and people sharing one address do not use up each other's questions.
 * - The address has only the loose abuse cap. A visitor who clears cookies and storage gets a new allowance; that is
 *   accepted, up to the cap.
 */
export function resolveGuestIdentity(req: NextRequest, ip: string): GuestIdentity {
  const cookieRaw = req.cookies?.get?.(GUEST_DEVICE_COOKIE)?.value ?? null;
  const cookieDeviceId = verifySignedDeviceCookie(cookieRaw);
  const headerDeviceId = sanitizeClientDeviceId(req.headers.get(GUEST_DEVICE_HEADER));

  const canonicalDeviceId = cookieDeviceId || headerDeviceId || randomUUID();
  const cookieToSet = cookieDeviceId ? null : signDeviceId(canonicalDeviceId);

  const buckets = new Set<string>();
  if (cookieDeviceId) buckets.add(guestBucketKey('dev', cookieDeviceId));
  if (headerDeviceId) buckets.add(guestBucketKey('dev', headerDeviceId));
  if (!cookieDeviceId && !headerDeviceId) {
    buckets.add(guestBucketKey('dev', canonicalDeviceId));
  }

  const deviceBucketIds = [...buckets];
  return {
    deviceBucketIds,
    ipBucketId: guestBucketKey('ip', ip || '127.0.0.1'),
    primaryKey: deviceBucketIds[0],
    cookieToSet,
  };
}

/** Attaches the signed HttpOnly device cookie to a response when needed. */
export function attachGuestDeviceCookie(res: NextResponse, cookieToSet: string | null): NextResponse {
  if (!cookieToSet) return res;
  res.cookies.set(GUEST_DEVICE_COOKIE, cookieToSet, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProductionRuntime(),
    path: '/',
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
  return res;
}

function redisStoreConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

function redisDailyKey(bucketId: string, day: string): string {
  return `gl:${bucketId}:${day}`;
}

async function reserveInRedis(
  bucketId: string,
  day: string,
  limit: number
): Promise<'reserved' | 'exceeded' | 'unavailable'> {
  const cfg = redisStoreConfig();
  if (!cfg) return 'unavailable';
  const key = redisDailyKey(bucketId, day);
  try {
    const res = await fetch(`${cfg.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, String(REDIS_GUEST_TTL_SECONDS)],
      ]),
      signal: AbortSignal.timeout(800),
    });
    if (!res.ok) return 'unavailable';
    const out = (await res.json()) as Array<{ result?: unknown }>;
    const count = Number(out?.[0]?.result);
    if (!Number.isFinite(count)) return 'unavailable';
    if (count > limit) {
      // Undo the over-limit increment so counts stay accurate.
      void refundInRedis(bucketId, day).catch(() => {});
      return 'exceeded';
    }
    return 'reserved';
  } catch {
    return 'unavailable';
  }
}

async function refundInRedis(bucketId: string, day: string): Promise<void> {
  const cfg = redisStoreConfig();
  if (!cfg) return;
  const key = redisDailyKey(bucketId, day);
  try {
    await fetch(`${cfg.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([['DECR', key]]),
      signal: AbortSignal.timeout(800),
    });
  } catch {}
}

function reserveInMemory(bucketId: string, day: string, limit: number): 'reserved' | 'exceeded' {
  // Prune stale days if map grows large
  if (memoryGuestUsage.size > 2000) {
    for (const k of memoryGuestUsage.keys()) {
      if (!k.endsWith(`:${day}`)) memoryGuestUsage.delete(k);
    }
  }
  const key = `${bucketId}:${day}`;
  const used = memoryGuestUsage.get(key) ?? 0;
  if (used >= limit) return 'exceeded';
  memoryGuestUsage.set(key, used + 1);
  return 'reserved';
}

function refundInMemory(bucketId: string, day: string): void {
  const key = `${bucketId}:${day}`;
  const used = memoryGuestUsage.get(key) ?? 0;
  if (used > 0) memoryGuestUsage.set(key, used - 1);
}

async function reserveSingleBucket(
  bucketId: string,
  day: string,
  limit: number,
  options: { usePersistentStore: boolean; now?: Date }
): Promise<{ status: 'reserved'; backend: GuestBucketBackend } | { status: 'exceeded' }> {
  if (!options.usePersistentStore) {
    const r = reserveInMemory(bucketId, day, limit);
    return r === 'reserved' ? { status: 'reserved', backend: 'memory' } : { status: 'exceeded' };
  }

  // Primary persistent store: Cloudflare D1 (reuses existing allowlisted `users` quota SQL).
  const d1Res = await reserveQuota(bucketId, limit, options.now);
  if (d1Res.status === 'reserved') {
    return { status: 'reserved', backend: 'd1' };
  }
  if (d1Res.status === 'exceeded') {
    return { status: 'exceeded' };
  }

  // D1 temporarily unavailable: fall back to Upstash Redis, then per-instance memory so the
  // hidden guest limit is never silently lifted during a D1 hiccup.
  logEvent('warn', 'guest_quota_d1_unavailable', { fallback: redisStoreConfig() ? 'redis' : 'memory' });
  const redisRes = await reserveInRedis(bucketId, day, limit);
  if (redisRes === 'reserved') return { status: 'reserved', backend: 'redis' };
  if (redisRes === 'exceeded') return { status: 'exceeded' };

  const memRes = reserveInMemory(bucketId, day, limit);
  return memRes === 'reserved' ? { status: 'reserved', backend: 'memory' } : { status: 'exceeded' };
}

export async function refundGuestQuota(
  reservation: Extract<GuestQuotaReservation, { status: 'reserved' }>
): Promise<void> {
  await Promise.all(
    reservation.reserved.map(async ({ bucketId, backend }) => {
      if (backend === 'd1') {
        await refundQuota(bucketId, reservation.day).catch(() => false);
      } else if (backend === 'redis') {
        await refundInRedis(bucketId, reservation.day);
      } else {
        refundInMemory(bucketId, reservation.day);
      }
    })
  );
}

/**
 * Reserves one guest question: the device's buckets first, then the address.
 * If any bucket is at its daily limit, every bucket counted earlier in this call is refunded, so a device over its
 * limit never adds to an address, and an address over its cap never uses up a device's questions.
 */
export async function reserveGuestQuota(
  identity: Pick<GuestIdentity, 'deviceBucketIds' | 'ipBucketId'>,
  options: { now?: Date; usePersistentStore?: boolean; deviceLimit?: number; ipLimit?: number } = {}
): Promise<GuestQuotaReservation> {
  const buckets = [
    ...identity.deviceBucketIds.map((bucketId) => ({
      bucketId,
      limit: options.deviceLimit ?? GUEST_DAILY_LIMIT,
      scope: 'device' as const,
    })),
    { bucketId: identity.ipBucketId, limit: options.ipLimit ?? GUEST_DAILY_IP_LIMIT, scope: 'network' as const },
  ];
  const day = bangladeshDateString(options.now);
  const usePersistentStore = options.usePersistentStore ?? isProductionRuntime();
  const reserved: ReservedGuestBucket[] = [];

  for (const { bucketId, limit, scope } of buckets) {
    const r = await reserveSingleBucket(bucketId, day, limit, { usePersistentStore, now: options.now });
    if (r.status === 'exceeded') {
      if (reserved.length > 0) {
        await refundGuestQuota({ status: 'reserved', day, reserved });
      }
      return { status: 'exceeded', scope };
    }
    reserved.push({ bucketId, backend: r.backend });
  }

  return { status: 'reserved', day, reserved };
}

/**
 * Bilingual 401 body returned when a guest has used up today's allowance and must sign in or
 * create an account to continue. Intentionally omits the numeric limit.
 */
export function guestLimitRefusalBody() {
  return {
    error: 'guest_limit_reached',
    requiresAuth: true,
    message: 'আরও প্রশ্ন করতে অনুগ্রহ করে লগইন করুন বা একটি ফ্রি অ্যাকাউন্ট তৈরি করুন।',
    messageEn: 'Please sign in or create a free account to continue asking questions.',
  };
}

/** 401 body when the network address has reached the loose abuse cap. This device may still have questions left. */
export function guestNetworkRefusalBody() {
  return {
    error: 'guest_network_limit_reached',
    requiresAuth: true,
    message: 'এই ইন্টারনেট সংযোগ থেকে আজ অনেক প্রশ্ন এসেছে। প্রশ্ন করতে অনুগ্রহ করে লগইন করুন বা একটি ফ্রি অ্যাকাউন্ট তৈরি করুন।',
    messageEn: 'Many questions came from this internet connection today. Please sign in or create a free account to ask.',
  };
}
