/** What is said into the chat box, as one WAV file: 16 kHz, 16-bit mono. */
const RATE = 16_000;

/** The host refuses bodies above 4.5 MB. */
export const MAX_WAV_BYTES = 4_000_000;
/** One dictation: stays below MAX_WAV_BYTES (32 KB a second). */
export const MAX_SECONDS = 120;

export function wavOf(pieces: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const size = pieces.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(44 + size);
  const v = new DataView(out.buffer);
  const tag = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  tag(0, 'RIFF');
  v.setUint32(4, 36 + size, true);
  tag(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true);
  v.setUint32(28, RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  tag(36, 'data');
  v.setUint32(40, size, true);
  let at = 44;
  for (const p of pieces) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export function fromBase64(s: string): Uint8Array {
  const raw = atob(s);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** Spoken words go behind what is in the box already. */
export const joinWords = (before: string, words: string) => [before.trimEnd(), words.trim()].filter(Boolean).join(' ');
