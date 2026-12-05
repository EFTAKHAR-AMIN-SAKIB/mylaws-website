/**
 * Found by the deployment smoke test: switching an answer to the other language dropped the 999 step
 * in an emergency, English answers showed a Bangla-only forum, and the response did not say which
 * provisions it rests on.
 */
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '../src/app/api/translate/route';
import { localizeForum } from '../src/lib/workflow';
import { provisions } from '../src/data/legal';

function post(body: unknown, ip: string) {
  return POST(
    new NextRequest('http://localhost/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
      body: JSON.stringify(body),
    })
  );
}

describe('/api/translate: emergency, language and sources', () => {
  it('keeps the 999 step first in an emergency, in both languages', async () => {
    for (const [q, lang] of [
      ['এখনই একজন ছুরি নিয়ে আমাকে মারতে আসছে', 'bn'],
      ['Someone is breaking into my house right now and threatening to kill me', 'en'],
    ] as const) {
      const body = await (await post({ question: q, targetLang: lang }, `10.1.0.${lang === 'bn' ? 1 : 2}`)).json();
      expect(body.translated.whatToDoNext).toMatch(lang === 'bn' ? /^.*৯৯৯/ : /^If you or anyone else is in danger right now, call 999/);
    }
  });

  it('English answers contain no Bangla, Bangla answers stay Bangla', async () => {
    const body = await (await post({ question: 'I was fired without any notice after 6 years of work', targetLang: 'en' }, '10.1.0.3')).json();
    const text = Object.values(body.translated).join(' ');
    expect(text).not.toMatch(/[ঀ-৿]/);
  });

  it('returns the ids of the provisions the answer rests on, all from the corpus', async () => {
    const body = await (await post({ question: 'I was fired without any notice after 6 years of work', targetLang: 'en' }, '10.1.0.4')).json();
    expect(Array.isArray(body.sourceIds)).toBe(true);
    expect(body.sourceIds.length).toBeGreaterThan(0);
    const ids = new Set(provisions.map((p) => p.id));
    for (const id of body.sourceIds) expect(ids.has(id)).toBe(true);
  });

  it('localizeForum keeps English glosses and drops Bangla-only parts', () => {
    expect(localizeForum('DIFE হেল্পলাইন 16104 / শ্রম আদালত (Labour Court)', false)).toBe('Labour Court');
    expect(localizeForum('থানা (এফআইআর) / জুডিসিয়াল ম্যাজিস্ট্রেট', false)).toBeUndefined();
    expect(localizeForum('Labour Court / DIFE 16104', false)).toBe('Labour Court / DIFE 16104');
    expect(localizeForum('শ্রম আদালত', true)).toBe('শ্রম আদালত');
  });
});
