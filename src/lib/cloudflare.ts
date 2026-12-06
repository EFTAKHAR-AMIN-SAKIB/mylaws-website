/**
 * Cloudflare D1 over the REST API. D1 holds accounts and history (users, user_queries; schema in db/schema.sql)
 * and a 4-row offices table nothing reads. The legal corpus and office list are bundled with the app.
 * The old D1 corpus copy was dropped on 2026-12-06 (PROGRESS section 13).
 */
import { logEvent, errorFields } from './log';
export interface CloudflareD1Config {
  accountId: string;
  token: string;
  databaseId: string;
}

export function getCloudflareConfig(): CloudflareD1Config | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim();

  if (!accountId || !token || !databaseId) {
    return null;
  }

  return { accountId, token, databaseId };
}

export function isCloudflareConfigured(): boolean {
  return getCloudflareConfig() !== null;
}

/**
 * Execute an arbitrary SQL query against Cloudflare D1
 */
export async function queryD1<T = any>(
  sql: string,
  params: any[] = [],
  timeoutMs = 6000
): Promise<T[] | null> {
  const config = getCloudflareConfig();
  if (!config) return null;

  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${config.accountId}/d1/database/${config.databaseId}/query`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ sql, params }),
          signal: AbortSignal.timeout(timeoutMs),
        }
      );

      if (!res.ok) {
        if (res.status >= 500 && attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 250));
          continue;
        }
        logEvent('warn', 'd1_error', { transport: 'rest', status: res.status });
        return null;
      }

      const data = await res.json();
      if (!data.success) {
        logEvent('warn', 'd1_error', { transport: 'rest', code: data.errors?.[0]?.code });
        return null;
      }

      return (data.result?.[0]?.results as T[]) || [];
    } catch (err) {
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 250));
        continue;
      }
      logEvent('warn', 'd1_error', { transport: 'rest', ...errorFields(err) });
      return null;
    }
  }
  return null;
}
