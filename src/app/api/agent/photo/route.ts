import { NextRequest, NextResponse } from 'next/server';
import { agentSettings } from '@/lib/agent/config';
import { resolveAgentCaller } from '@/lib/agent/caller';
import { photoReader, readPhoto } from '@/lib/agent/photo';
import { isCompleteImage, readImageHeader } from '@/lib/evidence';
import { attachGuestDeviceCookie, guestBucketKey, refundGuestQuota, reserveGuestQuota } from '@/lib/guestLimit';
import { checkRateLimitShared } from '@/lib/rateLimit';

export const maxDuration = 60;

/** The host refuses bodies above 4.5 MB; the browser sends a JPEG it has made smaller itself. */
const MAX_BYTES = 4_000_000;

/** Copies out the words of one photographed notice or letter. The body is the JPEG. Nothing is stored or logged. */
export async function POST(req: NextRequest) {
  const caller = await resolveAgentCaller(req);
  const reply = (body: unknown, status = 200) => {
    const res = NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store, max-age=0' } });
    return caller.ok ? attachGuestDeviceCookie(res, caller.cookieToSet) : res;
  };
  if (!caller.ok) return reply({ error: 'session_expired' }, 401);
  if (!photoReader()) return reply({ error: 'agent_not_configured' }, 503);

  const [actorOk, addressOk] = await Promise.all([
    checkRateLimitShared(`agent-photo:${caller.actorKey}`, 6, 60_000),
    checkRateLimitShared(`agent-photo-ip:${caller.ip}`, 40, 60_000),
  ]);
  if (!actorOk || !addressOk) return reply({ error: 'rate_limited' }, 429);

  if (Number(req.headers.get('content-length')) > MAX_BYTES) return reply({ error: 'photo_too_big' }, 413);
  const jpeg = new Uint8Array(await req.arrayBuffer().catch(() => new ArrayBuffer(0)));
  if (jpeg.length > MAX_BYTES) return reply({ error: 'photo_too_big' }, 413);
  if (readImageHeader(jpeg)?.type !== 'jpeg' || !isCompleteImage(jpeg, 'jpeg')) return reply({ error: 'invalid_photo' }, 400);

  const settings = agentSettings();
  const held = await reserveGuestQuota(
    { deviceBucketIds: caller.buckets.map((b) => guestBucketKey('dev', `photo:${b}`)), ipBucketId: guestBucketKey('ip', `photo:${caller.addressBucket}`) },
    { deviceLimit: caller.signedIn ? settings.dailyPhotosPerUser : settings.dailyPhotosPerGuest, ipLimit: settings.dailyPhotosPerAddress }
  );
  if (held.status === 'exceeded') return reply({ error: 'photo_limit' }, 429);

  const reading = await readPhoto(jpeg);
  if (reading) return reply(reading);
  await refundGuestQuota(held);
  return reply({ error: 'agent_unavailable' }, 502);
}
