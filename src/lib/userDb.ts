import { queryD1 } from './cloudflare';
import { verifyFirebaseIdTokenLocally } from './firebaseToken';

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
      console.error('[SECURITY ALERT] ALLOW_TEST_AUTH is set in a production environment! Test auth bypass is strictly blocked.');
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
    console.error('Failed to verify Firebase ID token:', err);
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
  if (isSyntheticTestUid(userId)) return { dailyLimit, usedToday: 0, remaining: dailyLimit, canQuery: true };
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

/**
 * Atomically consumes one query (single conditional UPDATE ... RETURNING, so two parallel requests
 * can never both take the last slot) and logs the query. 2 D1 round-trips instead of up to 6.
 */
export async function consumeQuotaAndRecordQuery(params: {
  userId: string;
  question: string;
  language: string;
  engineProvenance?: string;
  status?: string;
  responseSnippet?: string;
  dailyLimit?: number;
  /** false: count the query for the daily limit but do not store the question or answer. */
  saveHistory?: boolean;
}): Promise<{
  allowed: boolean;
  quota: UserQuotaStatus;
}> {
  const limit = params.dailyLimit || DEFAULT_DAILY_LIMIT;
  if (isSyntheticTestUid(params.userId)) return { allowed: true, quota: { dailyLimit: limit, usedToday: 0, remaining: limit, canQuery: true } };
  const now = new Date().toISOString();
  const todayStr = bangladeshDateString();
  const consumeParams = [todayStr, todayStr, now, params.userId, todayStr, limit];

  let rows = await queryD1<{ dailyQueryCount: number }>(CONSUME_SQL, consumeParams);

  if (rows === null) {
    // D1 unavailable: fail open, do not block the citizen.
    return { allowed: true, quota: { dailyLimit: limit, usedToday: 0, remaining: limit, canQuery: true } };
  }

  if (rows.length === 0) {
    // Either the user row does not exist yet, or today's limit is reached.
    const current = await getUserQuotaStatus(params.userId, limit);
    if (!current.canQuery) return { allowed: false, quota: current };
    rows = (await queryD1<{ dailyQueryCount: number }>(CONSUME_SQL, consumeParams)) || [];
    if (rows.length === 0) return { allowed: false, quota: await getUserQuotaStatus(params.userId, limit) };
  }

  const usedToday = Number(rows[0].dailyQueryCount || 0);

  if (params.saveHistory !== false) await queryD1(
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
      now,
    ]
  );

  const remaining = Math.max(0, limit - usedToday);
  return {
    allowed: true,
    quota: { dailyLimit: limit, usedToday, remaining, canQuery: remaining > 0 },
  };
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
