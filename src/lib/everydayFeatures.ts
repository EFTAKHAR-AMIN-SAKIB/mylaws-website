/**
 * Text features for the everyday classifier. scripts/build_everyday_classifier.mjs imports this same file, so the
 * features a model is trained on and the ones it sees in production cannot differ. Only erasable TypeScript here
 * (node runs it directly).
 */
export const BUCKETS = 8192;

/** Lower case, NFC, Latin digits collapsed to 0, punctuation removed. */
export function normalizeForModel(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[০-৯]/g, '0')
    .replace(/\d+/g, '0')
    .replace(/[^\p{L}\p{M}0]+/gu, ' ')
    .trim();
}

/** Banglish has no fixed spelling: "dische", "dicche", "dichhe". Folds the usual variants together. */
function foldBanglish(word: string): string {
  return word
    .replace(/(.)\1+/g, '$1')
    .replace(/bh/g, 'v')
    .replace(/ch|sh|s|c/g, 's')
    .replace(/z|jh/g, 'j')
    .replace(/ph/g, 'f')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/w/g, 'o')
    .replace(/[aeiouy]+$/, '')
    .replace(/ee/g, 'i');
}

function bucket(s: string): number {
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i);
    x = Math.imul(x, 16777619);
  }
  x ^= x >>> 15;
  return (x >>> 0) % BUCKETS;
}

/** Words, folded words, word pairs and letter runs of 3 to 5, hashed: bucket -> weight. */
export function features(text: string): Map<number, number> {
  const out = new Map<number, number>();
  const add = (key: string, v: number) => {
    const b = bucket(key);
    out.set(b, (out.get(b) || 0) + v);
  };
  const words = normalizeForModel(text).split(' ').filter(Boolean);
  words.forEach((w, i) => {
    add('w' + w, 1);
    if (/^[a-z]+$/.test(w)) add('l' + foldBanglish(w), 1);
    if (words[i + 1]) add('b' + w + '_' + words[i + 1], 0.7);
    const p = ' ' + w + ' ';
    for (let n = 3; n <= 5; n++) for (let j = 0; j + n <= p.length; j++) add('c' + p.slice(j, j + n), 0.35);
  });
  return out;
}

/** Unit-length tf-idf vector as [bucket, weight] pairs. */
export function vectorize(text: string, idf: ArrayLike<number>): Array<[number, number]> {
  const v: Array<[number, number]> = [];
  let norm = 0;
  features(text).forEach((tf, k) => {
    const w = (1 + Math.log(1 + tf)) * idf[k];
    if (!w) return;
    v.push([k, w]);
    norm += w * w;
  });
  const n = Math.sqrt(norm) || 1;
  return v.map(([k, w]) => [k, w / n]);
}
