/**
 * Faithful translation of an answer that is already on screen (2026-12-08).
 *
 * The older "show in the other language" rebuilt a *new* answer from the question. It could say
 * something different from the answer the citizen had read, it never translated the checklist, and
 * without the model it fell back to a template that, for questions the corpus does not cover, named
 * unrelated laws. This translates the exact texts instead, with the same model provider that wrote the
 * answer (no new third party), and refuses a translation that changes any number, section or helpline,
 * drops or adds a step, or comes back in the wrong language.
 */
import { AnswerRejectedError, answerLanguageMismatch, callLLMWithFailover } from '@/lib/meta';

export type TranslatableTexts = {
  understanding?: string;
  meaning?: string;
  whatToDoNext?: string;
  directAnswer?: string;
  draftTitle?: string;
  draftDescription?: string;
  checklist?: string[];
  keyPoints?: string[];
};

const STRING_KEYS = ['understanding', 'meaning', 'whatToDoNext', 'directAnswer', 'draftTitle', 'draftDescription'] as const;
const LIST_KEYS = ['checklist', 'keyPoints'] as const;
const MAX_TEXT = 4000;
const MAX_ITEMS = 12;

/** Keeps only known keys with non-empty strings, cut to a safe size. Returns null when nothing is left. */
export function sanitizeTexts(raw: unknown): TranslatableTexts | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const out: TranslatableTexts = {};
  for (const k of STRING_KEYS) {
    const v = r[k];
    if (typeof v === 'string' && v.trim()) out[k] = v.trim().slice(0, MAX_TEXT);
  }
  for (const k of LIST_KEYS) {
    const v = r[k];
    if (Array.isArray(v)) {
      const items = v.filter((x): x is string => typeof x === 'string').map((x) => x.trim().slice(0, 1200)).slice(0, MAX_ITEMS);
      if (items.length && items.every((x) => x.length > 0)) out[k] = items;
    }
  }
  return Object.keys(out).length ? out : null;
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Every number in a text, with Bangla digits read as ASCII and thousands separators removed. */
export function numbersIn(text: string): string[] {
  const ascii = text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
  return (ascii.match(/\d+(?:[.,]\d+)*/g) || []).map((n) => n.replace(/,(?=\d{2,3}\b)/g, '')).sort();
}

function sameMultiset(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((x, i) => x === b[i]);
}

/** Why a translation is unusable, or null. Exported for tests. */
export function translationProblem(source: TranslatableTexts, out: unknown, target: 'en' | 'bn'): string | null {
  if (!out || typeof out !== 'object') return 'not a JSON object';
  const o = out as Record<string, unknown>;
  const pairs: Array<[string, string, string]> = [];
  for (const k of STRING_KEYS) {
    const src = source[k];
    if (src === undefined) continue;
    const t = o[k];
    if (typeof t !== 'string' || !t.trim()) return `missing "${k}"`;
    pairs.push([k, src, t]);
  }
  for (const k of LIST_KEYS) {
    const src = source[k];
    if (src === undefined) continue;
    const t = o[k];
    if (!Array.isArray(t) || t.length !== src.length || !t.every((x) => typeof x === 'string' && x.trim())) {
      return `"${k}" must have exactly ${src.length} non-empty items in the same order`;
    }
    src.forEach((s, i) => pairs.push([`${k}[${i + 1}]`, s, t[i] as string]));
  }
  for (const [k, src, t] of pairs) {
    const lang = answerLanguageMismatch(t, target);
    if (lang) return `"${k}": ${lang}`;
    if (!sameMultiset(numbersIn(src), numbersIn(t))) {
      return `"${k}" changed, dropped or added a number (keep every number, section and phone number exactly, written in digits)`;
    }
  }
  return null;
}

function instructions(target: 'en' | 'bn'): string {
  const lang = target === 'bn' ? 'Bangla (polite "আপনি" form, everyday words a citizen understands)' : 'plain English';
  return [
    `You translate a Bangladeshi legal-information answer into ${lang}.`,
    'Translate faithfully: the same meaning, the same advice, the same order. Do not add, remove, explain or soften anything.',
    'Keep every number exactly as a number in digits: deadlines, amounts, section numbers, years and phone numbers (999, 16699, 16430...). Bangla digits are fine in Bangla.',
    'Keep the names of laws, offices and websites recognisable; use the official Bangla or English name where one exists.',
    ...(target === 'bn'
      ? [
          // Seen 2026-12-19: faithful but stiff Bangla ("আঞ্চলিক এখতিয়ার", "আইনগত পরিশোধের সময়সীমা") and an
          // English act name left inside a Bangla sentence.
          'Write the Bangla a villager or a garment worker would say and understand: short sentences and everyday words, not word-for-word or office Bangla. Translate the meaning, not the English sentence structure.',
          'Prefer common words: "মালিক" over "নিয়োগকর্তা", "জমা দিন" over "দাখিল করুন" or "উপস্থাপন করুন", "মামলা/অভিযোগ করুন" over "দায়ের করুন", "সময়সীমা" only with what it is for. Keep a legal term only when no everyday word says the same thing, and then you may add the everyday word in brackets.',
          'Inside Bangla text write the law\'s Bangla name (for example "হস্তান্তরযোগ্য দলিল আইন, ১৮৮১" for the Negotiable Instruments Act 1881, "বাংলাদেশ শ্রম আইন, ২০০৬", "বাড়ি ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১"), not the English name.',
          'Simpler words must not change the meaning: keep every condition, deadline, amount, office and step, and do not leave out "only if", "within" or "up to".',
        ]
      : ['Use short, plain sentences a non-lawyer understands, with the same facts and conditions.']),
    'Keep markdown such as **bold** where it is.',
    'Reply with one JSON object that has exactly the same keys as the input. Lists must keep the same number of items in the same order.',
  ].join('\n');
}

/** Translates the texts. Throws when no provider gives a translation that passes [translationProblem]. */
export async function translateAnswerTexts(texts: TranslatableTexts, target: 'en' | 'bn'): Promise<TranslatableTexts> {
  const { result } = await callLLMWithFailover<TranslatableTexts>(instructions(target), JSON.stringify(texts), {
    jsonMode: true,
    timeoutMs: 25000,
    maxTokens: 3000,
    retryOnRejection: true,
    parseAndValidate: (raw) => {
      let parsed: unknown;
      try {
        const cleaned = raw.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
        parsed = JSON.parse(cleaned.slice(cleaned.indexOf('{'), cleaned.lastIndexOf('}') + 1));
      } catch {
        throw new AnswerRejectedError('malformed_json', 'Reply with one valid JSON object only.');
      }
      const problem = translationProblem(texts, parsed, target);
      if (problem) throw new AnswerRejectedError('translation_check', `Your translation was rejected: ${problem}. Fix it.`);
      const p = parsed as Record<string, unknown>;
      const out: TranslatableTexts = {};
      for (const k of STRING_KEYS) if (texts[k] !== undefined) out[k] = (p[k] as string).trim();
      for (const k of LIST_KEYS) if (texts[k] !== undefined) out[k] = (p[k] as string[]).map((x) => x.trim());
      return out;
    },
  });
  return result;
}
