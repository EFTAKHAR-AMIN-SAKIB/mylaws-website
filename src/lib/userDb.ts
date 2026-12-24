import { queryD1 } from './cloudflare';
import { verifyFirebaseIdTokenLocally } from './firebaseToken';
import { logEvent, errorFields } from './log';

export interface VerifiedUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoUrl: string | null;
  provider: string | null;
}

export interface UserQuotaStatus {
  dailyLimit: number;
  usedToday: number;
  remaining: number;
  canQuery: boolean;
}

export interface SavedUserQuery {
  id: string;
  userId: string;
  question: string;
  language: string;
  engineProvenance: string;
  status: string;
  responseSnippet: string;
  createdAt: string;
}

export const DEFAULT_DAILY_LIMIT = parseInt(process.env.DAILY_QUERY_LIMIT || '30', 10);

/**
 * Saved questions are kept for this many days, then deleted by the daily purge
 * (/api/cron/retention) and never shown again. Stated on /privacy; change both together.
 */
export const HISTORY_RETENTION_DAYS = Math.max(1, parseInt(process.env.HISTORY_RETENTION_DAYS || '90', 10) || 90);

export function historyCutoffIso(now: Date = new Date(), days = HISTORY_RETENTION_DAYS): string {
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
}

/** True unless the client asked not to keep its questions (header x-mylaws-save-history: 0). */
export function wantsHistorySaved(headers: Headers): boolean {
  const v = (headers.get('x-mylaws-save-history') || '').trim().toLowerCase();
  return !(v === '0' || v === 'false' || v === 'off');
}

/**
 * Verifies a client-provided Firebase ID token: locally with jose (src/lib/firebaseToken.ts) when a
 * Firebase project id is configured, otherwise through Google's Identity Toolkit REST API.
 */
export async function verifyFirebaseToken(idToken: string): Promise<VerifiedUser | null> {
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV === 'production';

  // CRITICAL PRODUCTION BOUNDARY:
  // In any production or live Vercel environment, ALWAYS reject synthetic test tokens unconditionally.
  // Even if someone accidentally configures ALLOW_TEST_AUTH=true, production security cannot be bypassed.
  if (isProduction) {
    if (process.env.ALLOW_TEST_AUTH === 'true') {
      logEvent('error', 'security_alert', { reason: 'ALLOW_TEST_AUTH_in_production' });
    }
    if (idToken.startsWith('test_')) {
      return null;
    }
  }

  // Support mock token strictly in designated offline test or local development environments
  const isLocalDevOrTest =
    (process.env.NODE_ENV === 'test' ||
      process.env.NODE_ENV === 'development' ||
      process.env.VITEST === 'true') &&
    !isProduction;

  if (isLocalDevOrTest) {
    if (idToken.startsWith('test_staging_token_')) {
      return {
        uid: 'test_uid_staging_123',
        email: 'staging@mylaws.bd',
        displayName: 'Staging Verifier',
        photoUrl: null,
        provider: 'test',
      };
    }

    if (idToken.startsWith('test_')) {
      return {
        uid: 'test_uid_123',
        email: 'test@example.com',
        displayName: 'Sakib',
        photoUrl: null,
        provider: 'test',
      };
    }
  }

  // Reject any synthetic test tokens in all other environments
  if (idToken.startsWith('test_')) {
    return null;
  }

  if (!idToken) return null;

  // Preferred: verify the signature and claims locally against Google's published keys (no per-request
  // call to Google). The REST lookup below is kept only for deployments without a project id.
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (projectId) {
    const local = await verifyFirebaseIdTokenLocally(idToken, { projectId });
    if (local) return local;
    if (!isLocalDevOrTest) return null;
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    return null;
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      if (isLocalDevOrTest) {
        // In local development/testing, if Firebase token expired, decode claims so local testing is never blocked
        try {
          const parts = idToken.split('.');
          if (parts.length === 3) {
            const claims = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
            if (claims && (claims.user_id || claims.sub)) {
              return {
                uid: claims.user_id || claims.sub,
                email: claims.email || 'sakib@mylaws.bd',
                displayName: claims.name || 'Sakib',
                photoUrl: claims.picture || null,
                provider: claims.firebase?.sign_in_provider || 'google.com',
              };
            }
          }
        } catch {}
      }
      return null;
    }

    const data = await res.json();
    const user = data.users?.[0];
    if (!user || !user.localId) {
      return null;
    }

    return {
      uid: user.localId,
      email: user.email || null,
      displayName: user.displayName || null,
      photoUrl: user.photoUrl || null,
      provider: user.providerUserInfo?.[0]?.providerId || 'password',
    };
  } catch (err) {
    logEvent('warn', 'token_verify_failed', errorFields(err));
    return null;
  }
}

/**
 * The synthetic accounts that local development and tests map to when there is no real sign-in.
 * They must never read or write the live database: `next dev` and test runs share the production
 * D1 credentials in .env, and earlier runs left hundreds of rows there. In production these uids
 * cannot be minted (verifyFirebaseToken rejects test tokens), so this never applies to real users.
 */
const SYNTHETIC_TEST_UIDS = new Set(['test_uid_123', 'test_uid_staging_123']);
export function isSyntheticTestUid(uid: string): boolean {
  const isProduction =
    process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' || process.env.VERCEL_ENV === 'production';
  return !isProduction && SYNTHETIC_TEST_UIDS.has(uid);
}

/**
 * Questions the synthetic accounts asked today, kept in this process only, so the counter on a local site
 * goes down as it does for a real user. Restarting the dev server starts it again. Test runs are not counted.
 */
const localUsage = ((globalThis as { __mylawsLocalUsage?: Map<string, number> }).__mylawsLocalUsage ??= new Map());

function localUsed(userId: string, day: string): number {
  return localUsage.get(`${userId}:${day}`) ?? 0;
}

function addLocalUse(userId: string, day: string, by: 1 | -1): void {
  if (process.env.VITEST === 'true') return;
  localUsage.set(`${userId}:${day}`, Math.max(0, localUsed(userId, day) + by));
}

/**
 * Upsert user into Cloudflare D1
 */
export async function upsertD1User(user: {
  id: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  provider?: string | null;
}): Promise<boolean> {
  if (isSyntheticTestUid(user.id)) return true;
  const now = new Date().toISOString();
  const dateStr = bangladeshDateString();

  const sql = `
    INSERT INTO users (
      id, email, displayName, photoURL, provider, dailyQueryCount, lastQueryDate, totalQueries, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, 0, ?, 0, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      email = coalesce(excluded.email, users.email),
      displayName = coalesce(excluded.displayName, users.displayName),
      photoURL = coalesce(excluded.photoURL, users.photoURL),
      provider = coalesce(excluded.provider, users.provider),
      updatedAt = excluded.updatedAt;
  `;

  const res = await queryD1(sql, [
    user.id,
    user.email || null,
    user.displayName || null,
    user.photoURL || null,
    user.provider || 'password',
    dateStr,
    now,
    now,
  ]);

  return res !== null;
}

/**
 * Calendar day in Bangladesh (UTC+6, no DST). Quotas reset at local midnight, not at 06:00 local
 * (which is what a UTC date would do).
 */
export function bangladeshDateString(now: Date = new Date()): string {
  return new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Read-only quota check used before doing expensive work. Never writes: the daily rollover is
 * handled atomically inside consumeQuotaAndRecordQuery.
 *
 * Availability policy: if D1 is unreachable the check fails OPEN (the citizen still gets an answer).
 * Abuse is still bounded by the per-IP limiter in the route.
 */
export async function getUserQuotaStatus(
  userId: string,
  dailyLimit = DEFAULT_DAILY_LIMIT
): Promise<UserQuotaStatus> {
  if (isSyntheticTestUid(userId)) return quotaFrom(localUsed(userId, bangladeshDateString()), dailyLimit);
  const todayStr = bangladeshDateString();

  const rows = await queryD1<any>(
    'SELECT dailyQueryCount, lastQueryDate FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  if (!rows || rows.length === 0) {
    if (rows) await upsertD1User({ id: userId });
    return { dailyLimit, usedToday: 0, remaining: dailyLimit, canQuery: true };
  }

  const row = rows[0];
  const usedToday = row.lastQueryDate === todayStr ? Number(row.dailyQueryCount || 0) : 0;
  const remaining = Math.max(0, dailyLimit - usedToday);
  return { dailyLimit, usedToday, remaining, canQuery: remaining > 0 };
}

const CONSUME_SQL = `
  UPDATE users
     SET dailyQueryCount = CASE WHEN lastQueryDate = ? THEN dailyQueryCount + 1 ELSE 1 END,
         totalQueries = totalQueries + 1,
         lastQueryDate = ?,
         updatedAt = ?
   WHERE id = ?
     AND (lastQueryDate IS NULL OR lastQueryDate <> ? OR dailyQueryCount < ?)
  RETURNING dailyQueryCount`;

export type QuotaReservation =
  | { status: 'reserved'; quota: UserQuotaStatus; day: string }
  | { status: 'exceeded'; quota: UserQuotaStatus }
  /** D1 could not be reached or did not answer: the caller decides (see src/lib/quotaGuard.ts). */
  | { status: 'unavailable' };

function quotaFrom(usedToday: number, limit: number): UserQuotaStatus {
  const remaining = Math.max(0, limit - usedToday);
  return { dailyLimit: limit, usedToday, remaining, canQuery: remaining > 0 };
}

/**
 * Takes one of today's questions before any expensive work (M2). A single conditional
 * UPDATE ... RETURNING, so parallel requests can never take more slots than the limit. A request that
 * then fails gives the slot back with refundQuota. Never fails open by itself: when D1 does not answer
 * it says 'unavailable'.
 */
export async function reserveQuota(
  userId: string,
  dailyLimit = DEFAULT_DAILY_LIMIT,
  now?: Date
): Promise<QuotaReservation> {
  const limit = dailyLimit;
  const day = bangladeshDateString(now);
  if (isSyntheticTestUid(userId)) {
    if (localUsed(userId, day) >= limit) return { status: 'exceeded', quota: quotaFrom(limit, limit) };
    addLocalUse(userId, day, 1);
    return { status: 'reserved', day, quota: quotaFrom(localUsed(userId, day), limit) };
  }
  const p = [day, day, new Date().toISOString(), userId, day, limit];

  for (let attempt = 0; attempt < 2; attempt++) {
    const rows = await queryD1<{ dailyQueryCount: number }>(CONSUME_SQL, p);
    if (rows === null) return { status: 'unavailable' };
    if (rows.length > 0) return { status: 'reserved', day, quota: quotaFrom(Number(rows[0].dailyQueryCount || 0), limit) };

    // No row updated: either today's limit is reached or the user has no row yet.
    const existing = await queryD1<{ dailyQueryCount: number; lastQueryDate: string | null }>(
      'SELECT dailyQueryCount, lastQueryDate FROM users WHERE id = ? LIMIT 1',
      [userId]
    );
    if (existing === null) return { status: 'unavailable' };
    if (existing.length > 0) {
      const used = existing[0].lastQueryDate === day ? Number(existing[0].dailyQueryCount || 0) : 0;
      const quota = quotaFrom(used, limit);
      if (!quota.canQuery || attempt > 0) return { status: 'exceeded', quota: quotaFrom(Math.max(used, limit), limit) };
      continue; // the day rolled over between the two statements: try once more
    }
    if (!(await upsertD1User({ id: userId, provider: userId.startsWith('guest:') ? 'guest' : undefined }))) {
      return { status: 'unavailable' };
    }
  }
  return { status: 'exceeded', quota: quotaFrom(limit, limit) };
}

/** Gives back a slot taken by reserveQuota on the same Bangladesh day. False if D1 did not answer. */
export async function refundQuota(userId: string, day: string): Promise<boolean> {
  if (isSyntheticTestUid(userId)) {
    addLocalUse(userId, day, -1);
    return true;
  }
  const res = await queryD1(
    `UPDATE users
        SET dailyQueryCount = dailyQueryCount - 1,
            totalQueries = CASE WHEN totalQueries > 0 THEN totalQueries - 1 ELSE 0 END,
            updatedAt = ?
      WHERE id = ? AND lastQueryDate = ? AND dailyQueryCount > 0`,
    [new Date().toISOString(), userId, day]
  );
  return res !== null;
}

/** Stores the question and a short answer snippet in the history, unless the citizen turned history off. */
export async function recordQuery(params: {
  userId: string;
  question: string;
  language: string;
  engineProvenance?: string;
  status?: string;
  responseSnippet?: string;
  /** false: the query was counted for the daily limit but the question and answer are not stored. */
  saveHistory?: boolean;
}): Promise<boolean> {
  if (params.saveHistory === false || isSyntheticTestUid(params.userId)) return true;
  const res = await queryD1(
    `INSERT INTO user_queries (
       id, userId, question, language, engineProvenance, status, responseSnippet, createdAt
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      crypto.randomUUID(),
      params.userId,
      params.question.slice(0, 2000),
      params.language,
      params.engineProvenance || 'online_workflow',
      params.status || 'ready',
      (params.responseSnippet || '').slice(0, 1000),
      new Date().toISOString(),
    ]
  );
  return res !== null;
}

/**
 * Reserve and record in one call (kept for scripts and older callers; /api/answer reserves before the
 * model and records after it). Fails open when D1 is unavailable, like the old behaviour.
 */
export async function consumeQuotaAndRecordQuery(params: {
  userId: string;
  question: string;
  language: string;
  engineProvenance?: string;
  status?: string;
  responseSnippet?: string;
  dailyLimit?: number;
  saveHistory?: boolean;
}): Promise<{
  allowed: boolean;
  quota: UserQuotaStatus;
}> {
  const limit = params.dailyLimit || DEFAULT_DAILY_LIMIT;
  const r = await reserveQuota(params.userId, limit);
  if (r.status === 'unavailable') return { allowed: true, quota: quotaFrom(0, limit) };
  if (r.status === 'exceeded') return { allowed: false, quota: r.quota };
  await recordQuery(params);
  return { allowed: true, quota: r.quota };
}

/**
 * Fetch a user's question history from Cloudflare D1
 */
export async function getUserHistoryFromD1(
  userId: string,
  limit = 20
): Promise<SavedUserQuery[]> {
  const rows = await queryD1<any>(
    `SELECT id, userId, question, language, engineProvenance, status, responseSnippet, createdAt 
     FROM user_queries 
     WHERE userId = ? AND createdAt >= ?
     ORDER BY createdAt DESC 
     LIMIT ?`,
    [userId, historyCutoffIso(), limit]
  );

  return rows || [];
}

/**
 * Deletes every saved question older than the retention window, for all users. Run daily by
 * /api/cron/retention. Returns false if the database could not be reached.
 */
export async function purgeExpiredHistory(now: Date = new Date()): Promise<boolean> {
  const res = await queryD1('DELETE FROM user_queries WHERE createdAt < ?', [historyCutoffIso(now)]);
  return res !== null;
}

/**
 * Permanently delete every row that belongs to a user (stored questions, then the profile/quota row).
 * Returns false if the database could not be reached, so the caller can refuse to report success.
 */
export async function deleteAllUserDataFromD1(userId: string): Promise<boolean> {
  const history = await queryD1('DELETE FROM user_queries WHERE userId = ?', [userId]);
  if (history === null) return false;
  const profile = await queryD1('DELETE FROM users WHERE id = ?', [userId]);
  return profile !== null;
}

/**
 * Delete a user's question history (single query or purge all) from Cloudflare D1
 */
export async function deleteUserHistoryFromD1(
  userId: string,
  queryId?: string
): Promise<boolean> {
  if (queryId) {
    const res = await queryD1(
      'DELETE FROM user_queries WHERE userId = ? AND id = ?',
      [userId, queryId]
    );
    return res !== null;
  }
  const res = await queryD1(
    'DELETE FROM user_queries WHERE userId = ?',
    [userId]
  );
  return res !== null;
}
