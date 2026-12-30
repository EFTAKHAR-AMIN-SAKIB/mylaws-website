import { NextRequest } from 'next/server';
import { dictationGuard } from '@/lib/dictation/guard';
import { isOurWav, transcribe } from '@/lib/dictation/transcribe';
import { MAX_WAV_BYTES } from '@/lib/dictation/wav';

export const maxDuration = 45;

/** Voice typing in Chat when the live line did not work: a WAV comes in, its words go back. Nothing is stored or logged. */
export async function POST(req: NextRequest) {
  const { reply, refused, take } = await dictationGuard(req);
  if (refused) return refused;

  if (Number(req.headers.get('content-length')) > MAX_WAV_BYTES) return reply({ error: 'too_long' }, 413);
  const wav = new Uint8Array(await req.arrayBuffer().catch(() => new ArrayBuffer(0)));
  if (wav.length > MAX_WAV_BYTES) return reply({ error: 'too_long' }, 413);
  if (!isOurWav(wav)) return reply({ error: 'invalid_sound' }, 400);

  const held = await take();
  if (!held) return reply({ error: 'daily_limit' }, 429);
  const text = await transcribe(wav, req.nextUrl.searchParams.get('lang') === 'en' ? 'en' : 'bn');
  if (text !== null) return reply({ text });
  await held.giveBack();
  return reply({ error: 'unavailable' }, 502);
}
