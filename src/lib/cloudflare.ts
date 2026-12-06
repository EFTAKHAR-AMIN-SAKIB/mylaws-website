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
  return getCloudflareConfig() !== null || getD1ProxyConfig() !== null;
}

/**
 * Optional transport (Phase C): the mylaws-d1-proxy Worker (cloudflare/d1-proxy) with a D1 binding,
 * used only when D1_TRANSPORT=proxy and D1_PROXY_URL + D1_PROXY_SECRET are set. Default: REST.
 * If the proxy fails, the same query goes over REST when REST is configured.
 */
export function getD1ProxyConfig(): { url: string; secret: string } | null {
  if ((process.env.D1_TRANSPORT || 'rest').trim() !== 'proxy') return null;
  const url = process.env.D1_PROXY_URL?.trim().replace(/\/+$/, '');
  const secret = process.env.D1_PROXY_SECRET?.trim();
  return url && secret ? { url, secret } : null;
}

export async function signD1ProxyBody(secret: string, ts: string, body: string): Promise<string> {
  const { createHmac } = await import('node:crypto');
  return createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');
}

async function queryD1Proxy<T>(cfg: { url: string; secret: string }, sql: string, params: any[], timeoutMs: number): Promise<T[] | null> {
  try {
    const body = JSON.stringify({ sql, params });
    const ts = String(Date.now());
    const res = await fetch(`${cfg.url}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-mylaws-ts': ts, 'x-mylaws-sig': await signD1ProxyBody(cfg.secret, ts, body) },
      body,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const data = (await res.json().catch(() => null)) as { success?: boolean; results?: T[]; error?: string } | null;
    if (!res.ok || !data?.success) {
      logEvent('warn', 'd1_error', { transport: 'proxy', status: res.status, code: data?.error });
      return null;
    }
    return data.results || [];
  } catch (err) {
    logEvent('warn', 'd1_error', { transport: 'proxy', ...errorFields(err) });
    return null;
  }
}

/**
 * Runs one statement against D1 and returns its rows, or null when D1 could not be reached
 * (callers treat null as "unavailable", never as "no rows").
 */
export async function queryD1<T = any>(
  sql: string,
  params: any[] = [],
  timeoutMs = 6000
): Promise<T[] | null> {
  const proxy = getD1ProxyConfig();
  if (proxy) {
    const rows = await queryD1Proxy<T>(proxy, sql, params, timeoutMs);
    if (rows !== null || !getCloudflareConfig()) return rows;
    logEvent('warn', 'd1_proxy_fallback_to_rest');
  }
  return queryD1Rest<T>(sql, params, timeoutMs);
}

async function queryD1Rest<T>(sql: string, params: any[], timeoutMs: number): Promise<T[] | null> {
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
