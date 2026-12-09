/**
 * Faithful translation of the answer on screen (2026-12-08): the translation keeps every number and step,
 * comes back in the right language, needs a signed-in account and takes no daily question.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { numbersIn, sanitizeTexts, translationProblem } from '../src/lib/answerTranslate';

const source = {
  meaning: 'Apply to your education board through your school within 30 days. For free legal help call 16699.',
  checklist: ['Collect your birth certificate.', 'Ask the head teacher to forward the application.'],
};

const goodBn = {
  meaning: 'আপনার স্কুলের মাধ্যমে ৩০ দিনের মধ্যে শিক্ষা বোর্ডে আবেদন করুন। বিনামূল্যে আইনি সহায়তার জন্য ১৬৬৯৯ নম্বরে কল করুন।',
  checklist: ['আপনার জন্ম নিবন্ধন সনদ সংগ্রহ করুন।', 'প্রধান শিক্ষককে আবেদনটি পাঠাতে বলুন।'],
};

describe('translationProblem', () => {
  it('accepts a faithful Bangla translation with Bangla digits', () => {
    expect(translationProblem(source, goodBn, 'bn')).toBeNull();
  });

  it('rejects a changed number', () => {
    const bad = { ...goodBn, meaning: goodBn.meaning.replace('৩০', '৪৫') };
    expect(translationProblem(source, bad, 'bn')).toMatch(/number/);
  });

  it('rejects a dropped helpline', () => {
    const bad = { ...goodBn, meaning: 'আপনার স্কুলের মাধ্যমে ৩০ দিনের মধ্যে শিক্ষা বোর্ডে আবেদন করুন।' };
    expect(translationProblem(source, bad, 'bn')).toMatch(/number/);
  });

  it('rejects a merged or missing step', () => {
    const bad = { ...goodBn, checklist: [goodBn.checklist.join(' ')] };
    expect(translationProblem(source, bad, 'bn')).toMatch(/exactly 2/);
  });

  it('rejects text left in the source language', () => {
    const bad = { ...goodBn, checklist: [goodBn.checklist[0], source.checklist[1]] };
    expect(translationProblem(source, bad, 'bn')).toMatch(/language/);
  });

  it('rejects a missing field', () => {
    expect(translationProblem(source, { checklist: goodBn.checklist }, 'bn')).toMatch(/missing "meaning"/);
  });

  it('reads Bangla and ASCII digits the same way', () => {
    expect(numbersIn('ধারা ১৫, ৯০ দিন')).toEqual(numbersIn('Section 15, 90 days'));
  });
});

describe('sanitizeTexts', () => {
  it('keeps only known keys and drops empty values', () => {
    expect(sanitizeTexts({ meaning: ' x ', evil: 'y', checklist: ['a', 3], understanding: '' })).toEqual({ meaning: 'x', checklist: ['a'] });
    expect(sanitizeTexts({})).toBeNull();
    expect(sanitizeTexts('nope')).toBeNull();
  });
});

describe('/api/translate faithful mode', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    vi.doUnmock('../src/lib/userDb');
    vi.doUnmock('../src/lib/meta');
  });

  async function post(body: unknown, auth = true) {
    const { POST } = await import('../src/app/api/translate/route');
    return POST(
      new NextRequest('http://localhost/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: 'Bearer test-token' } : {}) },
        body: JSON.stringify(body),
      })
    );
  }

  it('needs a signed-in account', async () => {
    const res = await post({ texts: source, targetLang: 'bn' }, false);
    expect(res.status).toBe(401);
    expect((await res.json()).code).toBe('signin_required');
  });

  it('returns the checked translation and takes no daily question', async () => {
    const reserveQuota = vi.fn();
    vi.doMock('../src/lib/userDb', async (orig) => ({
      ...(await orig<typeof import('../src/lib/userDb')>()),
      verifyFirebaseToken: vi.fn(async () => ({ uid: 'u1' })),
      reserveQuota,
    }));
    vi.doMock('../src/lib/meta', async (orig) => {
      const real = await orig<typeof import('../src/lib/meta')>();
      return {
        ...real,
        isMetaConfigured: () => true,
        callLLMWithFailover: vi.fn(async (_i: string, _input: string, opts: any) => ({
          result: opts.parseAndValidate(JSON.stringify(goodBn), { provider: 'meta', model: 'm' }),
          provider: 'meta',
          model: 'm',
        })),
      };
    });
    const res = await post({ texts: source, targetLang: 'bn' });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.provenance).toBe('faithful_translation');
    expect(data.translated.checklist).toHaveLength(2);
    expect(data.translated.meaning).toContain('১৬৬৯৯');
    expect(reserveQuota).not.toHaveBeenCalled();
  });

  it('a translation that fails the check is a 502, never shown', async () => {
    vi.doMock('../src/lib/userDb', async (orig) => ({
      ...(await orig<typeof import('../src/lib/userDb')>()),
      verifyFirebaseToken: vi.fn(async () => ({ uid: 'u1' })),
    }));
    vi.doMock('../src/lib/meta', async (orig) => {
      const real = await orig<typeof import('../src/lib/meta')>();
      return {
        ...real,
        isMetaConfigured: () => true,
        callLLMWithFailover: vi.fn(async (_i: string, _input: string, opts: any) => ({
          result: opts.parseAndValidate(JSON.stringify({ ...goodBn, meaning: 'ভুল ৪৫ দিন ১৬৬৯৯' }), { provider: 'meta', model: 'm' }),
          provider: 'meta',
          model: 'm',
        })),
      };
    });
    const res = await post({ texts: source, targetLang: 'bn' });
    expect(res.status).toBe(502);
    expect((await res.json()).code).toBe('translation_failed');
  });
});
