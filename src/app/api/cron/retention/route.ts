import { NextRequest, NextResponse } from 'next/server';
import { purgeExpiredHistory, HISTORY_RETENTION_DAYS } from '@/lib/userDb';
import { hasBearerSecret } from '@/lib/secretCompare';
import { logEvent } from '@/lib/log';

/**
 * Daily retention purge (vercel.json crons; Vercel runs crons on production deployments only).
 * Deletes saved questions older than HISTORY_RETENTION_DAYS. Vercel sends
 * "Authorization: Bearer <CRON_SECRET>" (compared in constant time); without CRON_SECRET configured the route refuses to run.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!hasBearerSecret(req.headers.get('authorization'), secret)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const ok = await purgeExpiredHistory();
  logEvent(ok ? 'info' : 'error', 'history_retention_purge', { ok, retentionDays: HISTORY_RETENTION_DAYS });
  return NextResponse.json({ ok, retentionDays: HISTORY_RETENTION_DAYS }, { status: ok ? 200 : 503 });
}
