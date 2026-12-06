/**
 * Fixed follow-up replies (src/lib/followup.ts): short, no repeated invitation, and nothing the citizen
 * did not say. Each case below failed on the old texts:
 * - the bike-theft documents reply called a police complaint "অভিযোগপত্র" (a charge sheet);
 * - the shop-theft replies told the citizen to photograph the cut lock, though nobody said a lock was cut;
 * - the police-refusal reply called escalating to the SP a "statutory remedy" and 16699 "toll-free";
 * - the general fallback asked "what would you like?" in the answer and again in the next step;
 * - the correction reply added a next step offering a "final draft review".
 */
import { describe, expect, it } from 'vitest';
import { generateFollowUpResponse } from '../src/lib/followup';

const bike = [{ role: 'user' as const, content: 'kale amr bike cori hoyeche, ami ekhon ki korbo' }];
const shop = [{ role: 'user' as const, content: 'amar dokan theke maal cori hoyeche' }];
const wage = [{ role: 'user' as const, content: 'malik 3 mash beton dey nai' }];

function ask(query: string, history: typeof bike, language: 'bn' | 'en', issueType = '') {
  return generateFollowUpResponse({ query, language, conversationHistory: history, facts: [], issueType });
}
function allText(r: ReturnType<typeof ask>): string {
  return [r.directAnswer, ...(r.keyPoints || []), r.suggestedNextStep || ''].join('\n').normalize('NFC');
}
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

describe('follow-up fixed texts', () => {
  it('bike documents: a police complaint, never a charge sheet', () => {
    const r = ask('amar kache ki ki proman ba kagojpotro lagte pare?', bike, 'bn', 'police_gd_vehicle_theft');
    expect(allText(r)).not.toContain('অভিযোগপত্র');
    expect(allText(r)).toContain('অভিযোগ');
  });

  it.each(['bn', 'en'] as const)('shop theft (%s): a broken lock is only mentioned as a possibility', (lang) => {
    for (const q of ['ki ki kagoj lagbe?', 'sohoj kore bolun']) {
      const t = allText(ask(q, shop, lang, 'police_fir_shop_theft'));
      expect(t).not.toMatch(/তালা কাটার|broken locks|damaged locks/i);
    }
  });

  it.each(['bn', 'en'] as const)('police refusal (%s): no "statutory remedies", no "toll-free"', (lang) => {
    const t = allText(ask('police jodi amar mamla na ney tahole ami ki korte pari?', shop, lang, 'police_fir_shop_theft'));
    expect(t).not.toMatch(/statutory remed|toll-free|টোল-ফ্রি|উচ্চতর প্রতিকার/i);
    expect(t).toMatch(/16699|১৬৬৯৯/);
  });

  it.each([
    ['bike', bike, 'police_gd_vehicle_theft'],
    ['shop', shop, 'police_fir_shop_theft'],
    ['wage', wage, 'wage_arrears'],
    ['other', [{ role: 'user' as const, content: 'amar ekta jhamela hoyeche' }], ''],
  ] as const)('general fallback (%s): one question, no separate next step', (_n, history, issueType) => {
    for (const lang of ['bn', 'en'] as const) {
      const r = ask('accha', [...history], lang, issueType);
      expect(r.suggestedNextStep).toBeUndefined();
      expect(words(r.directAnswer)).toBeLessThanOrEqual(30);
      expect(r.directAnswer).not.toMatch(/I am here to assist|I understand your inquiry|statutory remedies|আমি প্রস্তুত/);
    }
  });

  it('correction: confirms the figure, adds no extra step', () => {
    const r = ask('না, বেতন ২০ হাজার নয়, ১২ হাজার।', wage, 'bn', 'wage_arrears');
    expect(r.directAnswer).toContain('১২');
    expect(r.suggestedNextStep).toBeUndefined();
    expect(r.keyPoints).toBeUndefined();
  });

  it('the simplification reply for a bike is shorter than before (was 60+ words)', () => {
    const r = ask('bujhlam na, sohoj kore bolun', bike, 'bn', 'police_gd_vehicle_theft');
    expect(words(r.directAnswer)).toBeLessThanOrEqual(45);
    expect(r.directAnswer).not.toContain('ফেঁসে');
  });
});
