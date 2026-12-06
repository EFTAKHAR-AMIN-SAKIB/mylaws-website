/**
 * Size limits for what a client may send to /api/answer (audit M5, L3). Without them a signed-in
 * client could send thousands of history turns or facts, and every one is scanned by retrieval,
 * follow-up detection and the prompt builder (CPU and token amplification).
 */
import type { FactStatus, FactValue } from '../types/contracts';

export const MAX_HISTORY_TURNS = 6;
export const MAX_TURN_CHARS = 1000;
export const MAX_FACTS = 30;
export const MAX_FACT_CHARS = 500;
const MAX_FIELD_ID_CHARS = 64;
const FACT_STATUSES: FactStatus[] = ['user_reported', 'user_confirmed', 'inferred', 'unknown'];

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

/** The last MAX_HISTORY_TURNS well-formed turns, each cut to MAX_TURN_CHARS. */
export function boundHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatTurn[] = [];
  // Look only at the tail: a huge array is never walked in full.
  for (const m of raw.slice(-MAX_HISTORY_TURNS * 4)) {
    if (m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string') {
      out.push({ role: m.role, content: m.content.slice(0, MAX_TURN_CHARS) });
    }
  }
  return out.slice(-MAX_HISTORY_TURNS);
}

/**
 * The last MAX_FACTS facts, values cut to MAX_FACT_CHARS. A malformed entry (no string fieldId or
 * value) is refused, as before; status must be a known status, otherwise 'user_reported'.
 */
export function boundFacts(raw: unknown): { ok: true; facts: FactValue[] } | { ok: false } {
  if (raw === undefined || raw === null) return { ok: true, facts: [] };
  if (!Array.isArray(raw)) return { ok: false };
  const facts: FactValue[] = [];
  for (const f of raw.slice(-MAX_FACTS)) {
    if (!f || typeof f.fieldId !== 'string' || typeof f.value !== 'string') return { ok: false };
    facts.push({
      fieldId: f.fieldId.trim().slice(0, MAX_FIELD_ID_CHARS),
      value: f.value.trim().slice(0, MAX_FACT_CHARS),
      status: FACT_STATUSES.includes(f.status) ? f.status : 'user_reported',
      provenance: typeof f.provenance === 'string' && f.provenance ? f.provenance.slice(0, 40) : 'user_input',
    });
  }
  return { ok: true, facts };
}

/** A client request id is echoed as answerId only if it looks like an id (L3); otherwise a fresh UUID. */
export function safeRequestId(raw: unknown): string {
  return typeof raw === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(raw) ? raw : crypto.randomUUID();
}
