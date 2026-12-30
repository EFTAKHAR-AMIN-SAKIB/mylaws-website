import { NextRequest, NextResponse } from 'next/server';
import { resolveAgentCaller } from '@/lib/agent/caller';
import { attachGuestDeviceCookie, guestBucketKey, refundGuestQuota, reserveGuestQuota } from '@/lib/guestLimit';
import { checkRateLimitShared } from '@/lib/rateLimit';
import { dictationKey } from './transcribe';

const limit = (raw: string | undefined, fallback: number) => {
  const n = parseInt(raw || '', 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

/** Who is asking and whether they may: the same for both ways of voice typing, which share one daily limit. */
export async function dictationGuard(req: NextRequest) {
  const caller = await resolveAgentCaller(req);
  const reply = (body: unknown, status = 200) => {
    const res = NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
    return caller.ok ? attachGuestDeviceCookie(res, caller.cookieToSet) : res;
  };
  if (!caller.ok) return { reply, refused: reply({ error: 'session_expired' }, 401) };
  if (!dictationKey()) return { reply, refused: reply({ error: 'not_configured' }, 503) };

  const [actorOk, addressOk] = await Promise.all([
    checkRateLimitShared(`dictate:${caller.actorKey}`, 12, 60_000),
    checkRateLimitShared(`dictate-ip:${caller.ip}`, 90, 60_000),
  ]);
  if (!actorOk || !addressOk) return { reply, refused: reply({ error: 'rate_limited' }, 429) };

  /** Takes one from today's number; giveBack returns it when nothing came of it. */
  const take = async () => {
    const held = await reserveGuestQuota(
      { deviceBucketIds: caller.buckets.map((b) => guestBucketKey('dev', `dictate:${b}`)), ipBucketId: guestBucketKey('ip', `dictate:${caller.addressBucket}`) },
      { deviceLimit: caller.signedIn ? limit(process.env.DICTATION_DAILY, 100) : limit(process.env.DICTATION_GUEST_DAILY, 30), ipLimit: 600 }
    );
    return held.status === 'exceeded' ? null : { giveBack: () => refundGuestQuota(held) };
  };
  return { reply, take };
}
