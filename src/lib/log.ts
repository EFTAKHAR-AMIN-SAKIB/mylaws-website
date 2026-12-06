/**
 * One structured log line per event, for the server (Vercel function logs):
 *   {"ts":"…","level":"warn","event":"quota_check_failed","route":"answer","outcome":"failsafe_allowed"}
 *
 * Rules: never the citizen's text, never a secret, never an IP or user id. Field values are numbers,
 * booleans, null or short identifier-like strings; any other string (free text, an error message that
 * may echo a prompt or a model reply, a URL with a key) is replaced by "[redacted]". Errors are logged
 * by name and HTTP status only (errorFields).
 */
export type LogValue = string | number | boolean | null | undefined;
export type LogLevel = 'info' | 'warn' | 'error';

const SAFE = /^[A-Za-z0-9_.:\-/]{0,80}$/;

function clean(v: LogValue): string | number | boolean | null {
  if (v === undefined || v === null) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'boolean') return v;
  return SAFE.test(v) ? v : '[redacted]';
}

export function logEvent(level: LogLevel, event: string, fields: Record<string, LogValue> = {}): string {
  const out: Record<string, string | number | boolean | null> = { ts: new Date().toISOString(), level, event: clean(event) as string };
  for (const [k, v] of Object.entries(fields)) {
    if (k === 'ts' || k === 'level' || k === 'event' || !SAFE.test(k)) continue;
    out[k] = clean(v);
  }
  const line = JSON.stringify(out);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
  return line;
}

/** An error as loggable fields: its class name and, if present, an HTTP status. Never its message. */
export function errorFields(err: unknown): Record<string, LogValue> {
  if (!(err instanceof Error)) return { error: typeof err };
  const status = (err as { status?: unknown }).status;
  return { error: err.name, ...(typeof status === 'number' ? { status } : {}) };
}
