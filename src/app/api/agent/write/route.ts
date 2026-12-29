import { NextRequest, NextResponse } from 'next/server';
import { agentSettings } from '@/lib/agent/config';
import { resolveAgentCaller } from '@/lib/agent/caller';
import { readTurns, writtenProviders, writtenRound } from '@/lib/agent/written';
import { attachGuestDeviceCookie, guestBucketKey, refundGuestQuota, reserveGuestQuota } from '@/lib/guestLimit';
import { checkRateLimitShared } from '@/lib/rateLimit';

export const maxDuration = 60;

/** One round of a typed talk with the agent. Nothing is stored and the words are never logged. */
export async function POST(req: NextRequest) {
  const caller = await resolveAgentCaller(req);
  const reply = (body: unknown, status = 200) => {
    const res = NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
    return caller.ok ? attachGuestDeviceCookie(res, caller.cookieToSet) : res;
  };
  if (!caller.ok) return reply({ error: 'session_expired' }, 401);
  if (!writtenProviders().length) return reply({ error: 'agent_not_configured' }, 503);

  const [actorOk, addressOk] = await Promise.all([
    checkRateLimitShared(`agent-write:${caller.actorKey}`, 40, 60_000),
    checkRateLimitShared(`agent-write-ip:${caller.ip}`, 300, 60_000),
  ]);
  if (!actorOk || !addressOk) return reply({ error: 'rate_limited' }, 429);

  const body = (await req.json().catch(() => null)) as { turns?: unknown; language?: unknown; finish?: unknown; notes?: unknown } | null;
  const turns = readTurns(body?.turns);
  if (!turns) return reply({ error: 'invalid_talk' }, 400);

  // Counted by the round, apart from the voice calls.
  const settings = agentSettings();
  const held = await reserveGuestQuota(
    { deviceBucketIds: caller.buckets.map((b) => guestBucketKey('dev', `write:${b}`)), ipBucketId: guestBucketKey('ip', `write:${caller.addressBucket}`) },
    { deviceLimit: caller.signedIn ? settings.dailyRoundsPerUser : settings.dailyRoundsPerGuest, ipLimit: settings.dailyRoundsPerAddress }
  );
  if (held.status === 'exceeded') return reply({ error: caller.signedIn ? 'agent_daily_limit' : 'agent_guest_limit' }, 429);

  const answer = await writtenRound(turns, body?.language === 'en' ? 'en' : 'bn', body?.finish === true, body?.notes === true);
  if (answer) return reply(answer);
  await refundGuestQuota(held);
  return reply({ error: 'agent_unavailable' }, 502);
}
