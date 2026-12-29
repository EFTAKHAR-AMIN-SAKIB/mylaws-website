import { NextRequest, NextResponse } from 'next/server';
import { findLaw } from '@/lib/agent/findLaw';
import { resolveAgentCaller } from '@/lib/agent/caller';
import { attachGuestDeviceCookie } from '@/lib/guestLimit';
import { checkRateLimitShared } from '@/lib/rateLimit';
import { errorFields, logEvent } from '@/lib/log';

export const maxDuration = 20;
const MAX_CHARS = 1000;

/** The agent's law search. No language model and nothing stored; the searched words are never logged. */
export async function POST(req: NextRequest) {
  const caller = await resolveAgentCaller(req);
  const reply = (body: unknown, status = 200) => {
    const res = NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
    return caller.ok ? attachGuestDeviceCookie(res, caller.cookieToSet) : res;
  };
  if (!caller.ok) return reply({ error: 'session_expired' }, 401);

  const [actorOk, addressOk] = await Promise.all([
    checkRateLimitShared(`agent-law:${caller.actorKey}`, 30, 60_000),
    checkRateLimitShared(`agent-law-ip:${caller.ip}`, 300, 60_000),
  ]);
  if (!actorOk || !addressOk) return reply({ error: 'rate_limited' }, 429);

  const body = (await req.json().catch(() => null)) as { problem?: unknown; legalWords?: unknown; language?: unknown } | null;
  const problem = typeof body?.problem === 'string' ? body.problem.trim().slice(0, MAX_CHARS) : '';
  const words = typeof body?.legalWords === 'string' ? body.legalWords.trim().slice(0, 200) : '';
  if (!problem) return reply({ error: 'invalid_problem' }, 400);

  try {
    return reply(await findLaw(problem, body?.language === 'en' ? 'en' : 'bn', words));
  } catch (err) {
    logEvent('error', 'agent_law_failed', errorFields(err));
    return reply({ error: 'law_search_failed' }, 500);
  }
}
