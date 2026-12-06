import { describe, expect, it } from 'vitest';
import { planRetrieval } from '@/lib/answerRetrieval';

// Live check on the 1.2.0 preview (2026-12-06): "someone is threatening to post my photos online" retrieved the
// gambling act ("online") and the answer fell back to it. A threat to post, share or leak someone's photos must
// reach the Pornography Control Act s.8 and the cyber law, in English, Bangla and Banglish.
const top = async (q: string) => (await planRetrieval(q, [])).matches.slice(0, 4).map((m) => m.provision.id);

describe('threat to post photos (sextortion) routing', () => {
  for (const q of [
    'someone is threatening to post my photos online',
    'my ex says he will share my pictures on facebook',
    'কেউ আমার ছবি ফাঁস করে দেওয়ার হুমকি দিচ্ছে',
    'amar chobi post kore dibe bolse',
  ]) {
    it(q, async () => {
      const ids = await top(q);
      expect(ids.some((id) => id.startsWith('pornography-8') || id === 'cyber-pornography-8'), ids.join(', ')).toBe(true);
      expect(ids.some((id) => id.startsWith('gambling-')), ids.join(', ')).toBe(false);
    }, 60000);
  }

  it('controls: betting stays gambling; posting your own photos is not sextortion', async () => {
    expect((await top('online betting app took my money'))[0]).toMatch(/^gambling-/);
    const own = await top('how do I post my photos on facebook safely');
    expect(own.some((id) => id.startsWith('pornography-8')), own.join(', ')).toBe(false);
  }, 60000);
});
