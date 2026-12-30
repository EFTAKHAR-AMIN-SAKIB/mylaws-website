/**
 * Writes out what a person said into the chat box (server only). Google's transcription model hears it; the sound is
 * held in memory for this one request, never stored or logged, and Google is told not to keep the exchange.
 */
import { errorFields, logEvent } from '@/lib/log';

const URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const TIMEOUT_MS = 20_000;

/** Each model has its own limit at Google: the second takes over when the first is busy or down. */
const models = () =>
  [process.env.GEMINI_TRANSCRIBE_MODEL || 'gemini-transcribe-1', process.env.GEMINI_TRANSCRIBE_BACKUP_MODEL ?? 'gemini-3.5-transcribe']
    .map((m) => m.trim())
    .filter((m, i, all) => m && all.indexOf(m) === i);

/** Legal words people say that are easy to hear as something else. */
const WORDS = [
  'নামজারি', 'খতিয়ান', 'দলিল', 'এজাহার', 'জিডি', 'এফআইআর', 'এনআইডি', 'যৌতুক', 'দেনমোহর', 'তালাক', 'ওয়ারিশ', 'জামিন', 'উচ্ছেদ', 'বাড়িওয়ালা',
  'শ্রম আইন', 'দণ্ডবিধি', 'লিগ্যাল এইড', 'mutation', 'khatian', 'GD', 'FIR', 'NID', 'denmohor', 'DNCRP', 'DIFE',
];

const languages = (lang: 'bn' | 'en') => (lang === 'en' ? ['en-US', 'bn-BD'] : ['bn-BD', 'en-US']);

export const dictationKey = () =>
  (process.env.GEMINI_TRANSCRIBE_API_KEY || process.env.GEMINI_LIVE_API_KEY || process.env.GEMINI_API_KEY || '').trim();

/** 16 kHz, 16-bit mono WAV, as our own page makes it. */
export const WAV_HEADER = 44;
export function isOurWav(b: Uint8Array): boolean {
  if (b.length <= WAV_HEADER) return false;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (at: number) => String.fromCharCode(...b.subarray(at, at + 4));
  return (
    tag(0) === 'RIFF' && tag(8) === 'WAVE' && tag(12) === 'fmt ' && tag(36) === 'data' &&
    v.getUint16(20, true) === 1 && v.getUint16(22, true) === 1 && v.getUint32(24, true) === 16_000 && v.getUint16(34, true) === 16
  );
}

/** The words in Google's answer; '' when nobody spoke, null when it is not an answer. */
export function readTranscript(data: any): string | null {
  if (data?.status !== 'completed') return null;
  const parts = (Array.isArray(data.steps) ? data.steps : []).flatMap((s: any) => (Array.isArray(s?.content) ? s.content : []));
  return parts
    .map((c: any) => (typeof c?.text === 'string' ? c.text : ''))
    .join('')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function transcribe(wav: Uint8Array, lang: 'bn' | 'en'): Promise<string | null> {
  const key = dictationKey();
  const sound = Buffer.from(wav).toString('base64');
  for (const model of models()) {
    const started = Date.now();
    try {
      const res = await fetch(URL, {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          store: false,
          input: [{ type: 'audio', data: sound, mime_type: 'audio/wav' }],
          generation_config: {
            transcription_config: { language_codes: languages(lang), custom_vocabulary: WORDS },
          },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const text = res.ok ? readTranscript(await res.json()) : null;
      logEvent(text === null ? 'warn' : 'info', 'dictation', { model, status: res.status, ms: Date.now() - started, ok: text !== null });
      if (text !== null) return text;
    } catch (err) {
      logEvent('warn', 'dictation', { model, ms: Date.now() - started, ok: false, ...errorFields(err) });
    }
  }
  return null;
}

/** One line to the live model, for the words while the person speaks. It can start for a minute and lasts three. */
export async function liveDictationToken(lang: 'bn' | 'en'): Promise<{ token: string; model: string } | null> {
  const name = (process.env.GEMINI_TRANSCRIBE_LIVE_MODEL ?? 'gemini-transcribe-live-1').trim();
  if (!name) return null;
  const model = `models/${name}`;
  const now = Date.now();
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
      method: 'POST',
      headers: { 'x-goog-api-key': dictationKey(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 180_000).toISOString(),
        newSessionExpireTime: new Date(now + 60_000).toISOString(),
        bidiGenerateContentSetup: {
          model,
          generationConfig: { responseModalities: ['TEXT'] },
          inputAudioTranscription: { languageCodes: languages(lang), customVocabulary: WORDS },
        },
      }),
      signal: AbortSignal.timeout(8_000),
    });
    const data = res.ok ? ((await res.json()) as { name?: unknown }) : null;
    if (typeof data?.name === 'string' && data.name) return { token: data.name, model };
    logEvent('warn', 'dictation_live', { model: name, status: res.status });
  } catch (err) {
    logEvent('warn', 'dictation_live', { model: name, ...errorFields(err) });
  }
  return null;
}
