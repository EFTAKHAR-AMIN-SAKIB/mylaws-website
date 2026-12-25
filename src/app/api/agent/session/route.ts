import { NextRequest, NextResponse } from 'next/server';
import { agentApiKey, agentSettings } from '@/lib/agent/config';
import { agentLiveSetup } from '@/lib/agent/setup';
import { resolveAgentCaller } from '@/lib/agent/caller';
import {
  attachGuestDeviceCookie,
  guestBucketKey,
  refundGuestQuota,
  reserveGuestQuota,
  type GuestQuotaReservation,
} from '@/lib/guestLimit';
import { checkRateLimitShared } from '@/lib/rateLimit';
import { errorFields, logEvent } from '@/lib/log';

export const maxDuration = 20;

const TOKEN_URL = 'https://generativelanguage.googleapis.com/v1beta/auth_tokens';
type Reserved = Extract<GuestQuotaReservation, { status: 'reserved' }>;

/** A token for one conversation with one model, or null when Google refuses. */
async function mintToken(key: string, model: string, language: 'bn' | 'en', expiresAt: number, startBy: number) {
  try {
    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(expiresAt).toISOString(),
        newSessionExpireTime: new Date(startBy).toISOString(),
        bidiGenerateContentSetup: agentLiveSetup(language, undefined, model),
      }),
      signal: AbortSignal.timeout(12_000),
    });
    const data = res.ok ? ((await res.json()) as { name?: unknown }) : null;
    if (typeof data?.name === 'string' && data.name) return { token: data.name, model: `models/${model}` };
    logEvent('error', 'agent_token_refused', { status: res.status, model });
  } catch (err) {
    logEvent('error', 'agent_token_failed', { ...errorFields(err), model });
  }
  return null;
}

/**
 * Starts one Agent Mode call: counts it against today's limits and returns a short-lived Google token that works
 * only with our model, instructions and tools. The API key stays on the server.
 */
export async function POST(req: NextRequest) {
  const caller = await resolveAgentCaller(req);
  const reply = (body: unknown, status = 200) => {
    const res = NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
    return caller.ok ? attachGuestDeviceCookie(res, caller.cookieToSet) : res;
  };
  if (!caller.ok) return reply({ error: 'session_expired' }, 401);

  const key = agentApiKey();
  if (!key) return reply({ error: 'agent_not_configured' }, 503);

  const [actorOk, addressOk] = await Promise.all([
    checkRateLimitShared(`agent-start:${caller.actorKey}`, 5, 60_000),
    checkRateLimitShared(`agent-start-ip:${caller.ip}`, 60, 60_000),
  ]);
  if (!actorOk || !addressOk) return reply({ error: 'rate_limited' }, 429);

  const body = (await req.json().catch(() => null)) as { language?: unknown } | null;
  const language = body?.language === 'en' ? 'en' : 'bn';
  const settings = agentSettings();

  // This person's calls today, then the whole site's. The second one caps what a day can cost.
  const held: Reserved[] = [];
  const giveBack = () => Promise.all(held.map(refundGuestQuota));
  const own = await reserveGuestQuota(
    { deviceBucketIds: caller.buckets, ipBucketId: caller.addressBucket },
    { deviceLimit: caller.signedIn ? settings.dailyPerUser : settings.dailyPerGuest, ipLimit: settings.dailyPerAddress }
  );
  if (own.status === 'exceeded') {
    return reply({ error: caller.signedIn ? 'agent_daily_limit' : 'agent_guest_limit' }, 429);
  }
  held.push(own);
  const total = await reserveGuestQuota(
    { deviceBucketIds: [], ipBucketId: guestBucketKey('ip', 'agent:everyone') },
    { ipLimit: settings.dailyTotal }
  );
  if (total.status === 'exceeded') {
    await giveBack();
    logEvent('warn', 'agent_total_limit');
    return reply({ error: 'agent_busy' }, 503);
  }
  held.push(total);

  const now = Date.now();
  const expiresAt = now + settings.minutes * 60_000;
  // The backup may be needed at any moment of the call, so its token can still start late.
  const [first, second] = await Promise.all([
    mintToken(key, settings.model, language, expiresAt, now + 60_000),
    settings.backupModel ? mintToken(key, settings.backupModel, language, expiresAt, expiresAt) : null,
  ]);
  const main = first ?? second;
  if (main) {
    logEvent('info', 'agent_session_started', { signedIn: caller.signedIn, language });
    return reply({ ...main, expiresAt, ...(first && second ? { backup: second } : {}) });
  }
  await giveBack();
  return reply({ error: 'agent_unavailable' }, 502);
}
