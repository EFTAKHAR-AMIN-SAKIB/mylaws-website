import { describe, expect, it } from 'vitest';
import { answerTextClass } from '@/lib/answerTextClass';

describe('answer text style', () => {
  it('English answers use the Latin font, Bangla answers the Bangla font', () => {
    expect(answerTextClass('**Section 10** says')).toContain('answer-text-latin');
    expect(answerTextClass('১. ধারা ১০ (Section 10) বলে')).not.toContain('answer-text-latin');
  });
  it('does not change while the text is typed out', () => {
    const text = '1. Ask the ভূমি office first';
    const seen = new Set<string>();
    for (let i = 4; i <= text.length; i++) seen.add(answerTextClass(text.slice(0, i)));
    expect(seen.size).toBe(1);
  });
});
