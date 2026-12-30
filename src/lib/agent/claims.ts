/**
 * The last check on what the agent said, in the browser: fees, fines, time limits and phone numbers that are in none of
 * the sources it was given. Section numbers are checked in citations.ts. Speech cannot be stopped before it is heard,
 * so for a spoken answer the screen says so; a written one is sent back once first.
 */
import type { Provision } from '@/data/legal';
import { normalizeDigits, provisionGroundingText, ungroundedClaims, wordValue } from '@/lib/claimNumbers';

/** "দুই মাস" as "2 মাস", so that repeating it as "২ মাস" is seen as the person's own fact. */
const wordsAsDigits = (text: string) => text.replace(/[\p{L}\p{M}]+/gu, (w) => { const v = wordValue(w); return v === undefined ? w : String(v); });

const FEE = /(?<![\p{L}\p{M}])ফি(?:স)?(?![\p{L}\p{M}])|\bfees?\b/iu;
const COMPARED = /(?<![\p{L}\p{M}])(?:কম|বেশি|বাড়ে|বাড়তি|অতিরিক্ত|সামান্য|অল্প)(?![\p{L}\p{M}])|\b(?:lower|higher|less|more|extra|small|reduced|increases?)\b/iu;
const FEE_NFC = new RegExp(FEE.source.normalize('NFC'), 'iu');
const COMPARED_NFC = new RegExp(COMPARED.source.normalize('NFC'), 'iu');

/** "The fee is lower within 90 days": a claim about a fee with no amount in it, which no number check can catch. */
function vagueFees(said: string, sources: string): string[] {
  return said
    .normalize('NFC')
    .split(/(?<=[।?!\n])/u)
    .map((x) => x.trim())
    .filter((x) => FEE_NFC.test(x) && COMPARED_NFC.test(x) && !/[?]$/.test(x) && !/\d\s*(?:টাকা|taka|tk)/i.test(normalizeDigits(x)))
    .filter((x) => !sources.normalize('NFC').split(/[।\n]/u).some((s) => FEE_NFC.test(s) && COMPARED_NFC.test(s)))
    .map((x) => (x.length > 90 ? `${x.slice(0, 90).trim()}…` : x));
}

/** What could not be matched, as it was said. sources: every tool result of this talk. told: what the person said. papers: what the papers they showed say. */
export function unsureClaims(said: string, found: readonly Provision[], sources: readonly string[], told: readonly string[], papers: readonly string[] = []): string[] {
  const texts = [...found.map(provisionGroundingText), ...sources];
  const own = told.flatMap((x) => [x, wordsAsDigits(x)]);
  // A phone number, an amount or a year the person gave is theirs to hear again.
  const ownNumbers = new Set(own.flatMap((x) => normalizeDigits(x).replace(/(\d)[\s-](?=\d)/g, '$1').match(/\d{4,}/g) ?? []));
  const claims = ungroundedClaims(said, texts, own, new Set(), papers.flatMap((x) => [x, wordsAsDigits(x)]))
    .filter((c) => c.kind !== 'section')
    .filter((c) => !ownNumbers.has(c.value.replace(/\D/g, '')))
    .filter((c) => !(c.kind === 'number' && +c.value >= 1800 && +c.value <= 2100))
    .map((c) => c.value);
  return [...new Set([...claims, ...vagueFees(said, texts.join('\n'))])].slice(0, 4);
}
