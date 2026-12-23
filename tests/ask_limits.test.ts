import { describe, expect, it } from 'vitest';
import { ASKS_PER_MINUTE_PER_ADDRESS, withinAskLimits } from '@/lib/rateLimit';

/** A counting limiter like the shared store. */
function limiter() {
  const counts = new Map<string, number>();
  return async (key: string, limit: number) => {
    counts.set(key, (counts.get(key) || 0) + 1);
    return counts.get(key)! <= limit;
  };
}

describe('question limits', () => {
  it('200 people behind one mobile operator address can all ask', async () => {
    const l = limiter();
    const ok = await Promise.all(Array.from({ length: 200 }, (_, i) => withinAskLimits(`u${i}`, '103.0.0.1', l)));
    expect(ok.every(Boolean)).toBe(true);
  });

  it('one user is stopped after 10 a minute, whatever the address', async () => {
    const l = limiter();
    const ok: boolean[] = [];
    for (let i = 0; i < 12; i++) ok.push(await withinAskLimits('u1', `10.0.0.${i}`, l));
    expect(ok.filter(Boolean)).toHaveLength(10);
  });

  it('a flood from one address is still stopped', async () => {
    const l = limiter();
    const ok = await Promise.all(Array.from({ length: ASKS_PER_MINUTE_PER_ADDRESS + 50 }, (_, i) => withinAskLimits(`u${i}`, '10.0.0.1', l)));
    expect(ok.filter(Boolean)).toHaveLength(ASKS_PER_MINUTE_PER_ADDRESS);
  });
});
