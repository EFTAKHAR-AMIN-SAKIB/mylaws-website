/**
 * The written side of Agent Mode (server only): the same instructions and tools as the live voice, answered by the
 * chat's language models. Typing works without a voice line, and goes on when no voice line is free.
 */
import { providerEndpoints, type ProviderEndpoint } from '@/lib/meta';
import { errorFields, logEvent } from '@/lib/log';
import { agentInstruction, agentToolDeclarations } from './setup';
import { AGENT_TOOLS } from './toolNames';
import { cleanWritten, type WrittenCall, type WrittenReply, type WrittenTurn } from './writtenTalk';

const MAX_TURNS = 60;
const MAX_TEXT = 8_000;
const MAX_RESULT = 24_000;
const MAX_TOTAL = 160_000;
const TOOL_NAMES: ReadonlySet<string> = new Set(Object.values(AGENT_TOOLS));

/** Quick ones first: a person is waiting for each reply, and one reply may need two or three rounds. */
const ORDER = ['gemini', 'groq', 'meta'] as const;
const TIMEOUT_MS: Record<string, number> = { gemini: 12_000, groq: 12_000, meta: 22_000 };

/** Checks what the browser sent. Returns null when it is not a talk we could have made. */
export function readTurns(raw: unknown): WrittenTurn[] | null {
  if (!Array.isArray(raw) || !raw.length || raw.length > MAX_TURNS) return null;
  const turns: WrittenTurn[] = [];
  const waiting = new Set<string>();
  let total = 0;
  for (const t of raw) {
    if (!t || typeof t !== 'object') return null;
    if (t.role === 'user' || t.role === 'agent') {
      if (typeof t.text !== 'string' || !t.text.trim() || t.text.length > MAX_TEXT || waiting.size) return null;
      turns.push({ role: t.role, text: t.text });
      total += t.text.length;
    } else if (t.role === 'calls') {
      if (!Array.isArray(t.calls) || !t.calls.length || t.calls.length > 8 || waiting.size) return null;
      const calls: WrittenCall[] = [];
      for (const c of t.calls) {
        if (typeof c?.id !== 'string' || !c.id || c.id.length > 200 || !TOOL_NAMES.has(c.name) || !c.args || typeof c.args !== 'object') return null;
        waiting.add(c.id);
        calls.push({ id: c.id, name: c.name, args: c.args, ...(typeof c.mark === 'string' ? { mark: c.mark } : {}) });
      }
      total += JSON.stringify(calls).length;
      turns.push({ role: 'calls', calls });
    } else if (t.role === 'result') {
      if (typeof t.id !== 'string' || !waiting.delete(t.id) || !t.result || typeof t.result !== 'object') return null;
      const size = JSON.stringify(t.result).length;
      if (size > MAX_RESULT) return null;
      total += size;
      turns.push({ role: 'result', id: t.id, result: t.result });
    } else return null;
    if (total > MAX_TOTAL) return null;
  }
  const last = turns[turns.length - 1].role;
  return waiting.size || turns[0].role !== 'user' || (last !== 'user' && last !== 'result') ? null : turns;
}

/** Our tool descriptions use Google's capital type names; the chat models want plain JSON Schema. */
function schema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(schema);
  if (!node || typeof node !== 'object') return node;
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, k === 'type' && typeof v === 'string' ? v.toLowerCase() : schema(v)]));
}

function messages(turns: WrittenTurn[], provider: string) {
  return turns.map((t) => {
    if (t.role === 'user') return { role: 'user', content: t.text };
    if (t.role === 'agent') return { role: 'assistant', content: t.text };
    if (t.role === 'result') return { role: 'tool', tool_call_id: t.id, content: JSON.stringify(t.result) };
    if (t.role !== 'calls') throw new Error('unknown turn');
    return {
      role: 'assistant',
      content: null,
      tool_calls: t.calls.map((c) => ({
        id: c.id,
        type: 'function',
        function: { name: c.name, arguments: JSON.stringify(c.args) },
        // Gemini wants its own mark back with each call; for a call another model made, Google documents this value.
        ...(provider === 'gemini' ? { extra_content: { google: { thought_signature: c.mark || 'skip_thought_signature_validator' } } } : {}),
      })),
    };
  });
}

export function readReply(data: any): WrittenReply | null {
  const m = data?.choices?.[0]?.message;
  if (!m) return null;
  const calls: WrittenCall[] = [];
  for (const c of Array.isArray(m.tool_calls) ? m.tool_calls.slice(0, 8) : []) {
    const name = c?.function?.name;
    if (!TOOL_NAMES.has(name)) continue;
    let args: unknown;
    try {
      args = JSON.parse(c.function.arguments || '{}');
    } catch {
      continue;
    }
    if (!args || typeof args !== 'object' || Array.isArray(args)) continue;
    const mark = c?.extra_content?.google?.thought_signature;
    calls.push({ id: String(c.id || `call_${name}_${calls.length}`).slice(0, 200), name, args: args as Record<string, unknown>, ...(typeof mark === 'string' ? { mark } : {}) });
  }
  const text = cleanWritten(typeof m.content === 'string' ? m.content : '');
  return text || calls.length ? { text, calls } : null;
}

export const writtenProviders = (): ProviderEndpoint[] => {
  const all = providerEndpoints();
  return ORDER.map((id) => all.find((p) => p.id === id)).filter((p): p is ProviderEndpoint => Boolean(p));
};

/**
 * One round: either tool calls for the browser to run, or the words to show. The case file is not the answer's work:
 * it is written in a round of its own (notes) after the answer is on screen, so the person waits less and the file is
 * filled in every time.
 */
export async function writtenRound(turns: WrittenTurn[], language: 'bn' | 'en', finish: boolean, notes = false): Promise<WrittenReply | null> {
  const system = agentInstruction(language, new Date(), true);
  const tools = agentToolDeclarations(language).filter((d) => (d.name === AGENT_TOOLS.updateCase) === notes).map(({ name, description, parameters }) => ({
    type: 'function',
    function: { name, description, parameters: schema(parameters) },
  }));
  // Meta takes no tool_choice but "auto": there the last round has no tools at all, and says so.
  const choose = (provider: string) =>
    provider === 'meta'
      ? finish ? {} : { tools, tool_choice: 'auto' }
      : { tools, tool_choice: notes ? { type: 'function', function: { name: AGENT_TOOLS.updateCase } } : finish ? 'none' : 'auto' };
  const until = Date.now() + 40_000;
  for (const p of writtenProviders()) {
    const left = until - Date.now();
    if (left < 4_000) break;
    const started = Date.now();
    try {
      const res = await fetch(p.url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${p.apiKey}`, 'Content-Type': 'application/json', ...(p.extraHeaders || {}) },
        body: JSON.stringify({
          model: p.models[0],
          messages: [{ role: 'system', content: finish ? `${system}\n\nAnswer the person now, in words. You have no tools in this turn.` : system }, ...messages(turns, p.id)],
          ...choose(p.id),
          max_tokens: 1800,
          ...(p.id === 'groq' ? { reasoning_effort: 'low' } : p.id === 'meta' ? { reasoning_effort: 'minimal' } : {}),
        }),
        signal: AbortSignal.timeout(Math.min(left, TIMEOUT_MS[p.id] ?? 12_000)),
      });
      const reply = res.ok ? readReply(await res.json()) : null;
      if (reply && notes && !reply.calls.some((c) => c.name === AGENT_TOOLS.updateCase)) continue;
      if (reply && (!finish || reply.text)) return finish ? { text: reply.text, calls: [] } : reply;
      logEvent('warn', 'agent_written_refused', { provider: p.id, status: res.status, ms: Date.now() - started });
    } catch (err) {
      logEvent('warn', 'agent_written_failed', { provider: p.id, ms: Date.now() - started, ...errorFields(err) });
    }
  }
  return null;
}
