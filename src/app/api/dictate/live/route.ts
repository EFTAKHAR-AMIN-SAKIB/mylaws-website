import { NextRequest } from 'next/server';
import { dictationGuard } from '@/lib/dictation/guard';
import { liveDictationToken } from '@/lib/dictation/transcribe';

export const maxDuration = 20;

/** A one-time Google pass for the browser, good only for writing out speech. The API key stays on the server. */
export async function POST(req: NextRequest) {
  const { reply, refused, take } = await dictationGuard(req);
  if (refused) return refused;
  const held = await take();
  if (!held) return reply({ error: 'daily_limit' }, 429);
  const pass = await liveDictationToken(req.nextUrl.searchParams.get('lang') === 'en' ? 'en' : 'bn');
  if (pass) return reply(pass);
  await held.giveBack();
  return reply({ error: 'unavailable' }, 502);
}
