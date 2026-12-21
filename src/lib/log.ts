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

/**
 * Known failure shapes, matched against an error's message and logged as a fixed code. The message
 * itself is never logged (it can quote a prompt or a model reply); only the code is.
 */
const REASONS: Array<[RegExp, string]> = [
  [/No LLM API provider key/i, 'no_provider_key'],
  [/circuits are temporarily open/i, 'all_circuits_open'],
  [/rejected:([a-z_]+)/i, 'rejected'],
  [/All LLM providers failed/i, 'all_providers_failed'],
  [/Malformed JSON/i, 'malformed_json'],
  [/Invalid JSON structure or empty answer/i, 'empty_answer'],
  [/timed? ?out|aborted|AbortError/i, 'timeout'],
  [/fetch failed|ECONNRESET|ENOTFOUND|network/i, 'network'],
];

function errorReason(message: string): string | undefined {
  for (const [re, code] of REASONS) {
    const m = message.match(re);
    if (!m) continue;
    // "All LLM providers failed: [groq:x] rejected:ungrounded_claim | …" → the first rejection's category.
    const rejected = message.match(/rejected:([a-z_]+)/i);
    if (code === 'all_providers_failed' && rejected) return `all_rejected_${rejected[1]}`.slice(0, 60);
    if (code === 'rejected') return `rejected_${m[1]}`.slice(0, 60);
    return code;
  }
  return undefined;
}

/**
 * An error as loggable fields: its class name, a fixed reason code when the failure is a known one,
 * and, if present, an HTTP status. Never its message.
 */
export function errorFields(err: unknown): Record<string, LogValue> {
  if (!(err instanceof Error)) return { error: typeof err };
  const status = (err as { status?: unknown }).status;
  const category = (err as { category?: unknown }).category;
  const reason = typeof category === 'string' ? `rejected_${category}` : errorReason(err.message || '');
  return {
    error: err.name,
    ...(reason ? { reason } : {}),
    ...(typeof status === 'number' ? { status } : {}),
  };
}
