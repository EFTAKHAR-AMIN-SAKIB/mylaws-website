/** Who is calling an agent route: a signed-in person, or a guest device. Same identities as /api/answer. */
import type { NextRequest } from 'next/server';
import { verifyFirebaseToken } from '@/lib/userDb';
import { guestBucketKey, resolveGuestIdentity } from '@/lib/guestLimit';

export type AgentCaller =
  | { ok: false }
  | {
      ok: true;
      signedIn: boolean;
      ip: string;
      /** Key for per-minute limits. */
      actorKey: string;
      /** Hashed daily counters of the agent, kept apart from the chat's question counters. */
      buckets: string[];
      addressBucket: string;
      cookieToSet: string | null;
    };

export async function resolveAgentCaller(req: NextRequest): Promise<AgentCaller> {
  const ip =
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    req.headers.get('cf-connecting-ip') ||
    '127.0.0.1';
  const addressBucket = guestBucketKey('ip', `agent:${ip}`);
  const token = (req.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i)?.[1];
  if (token) {
    const user = await verifyFirebaseToken(token);
    if (!user) return { ok: false };
    return { ok: true, signedIn: true, ip, actorKey: user.uid, buckets: [guestBucketKey('dev', `agent:${user.uid}`)], addressBucket, cookieToSet: null };
  }
  const guest = resolveGuestIdentity(req, ip);
  return {
    ok: true,
    signedIn: false,
    ip,
    actorKey: guest.primaryKey,
    buckets: guest.deviceBucketIds.map((id) => guestBucketKey('dev', `agent:${id}`)),
    addressBucket,
    cookieToSet: guest.cookieToSet,
  };
}
