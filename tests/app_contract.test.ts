import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';

/**
 * Web side of the web <-> Flutter app contract.
 *
 * The app talks to the same /api/answer as the website. This test drives the real route (offline:
 * no model, no D1) for the situations the app must handle and checks the result against the JSON
 * fixtures in flutter-app/test/fixtures/web_contract/, which the Flutter adapter tests parse.
 *
 * Shapes are compared, not text: the answer wording may change, the field names and types may not.
 * After an intentional contract change run:  UPDATE_CONTRACT_FIXTURES=true npx vitest run tests/app_contract.test.ts
 */

const quotaState = { exhausted: false };

vi.mock('@/lib/userDb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/userDb')>();
  return {
    ...actual,
    verifyFirebaseToken: vi.fn(async (token: string) =>
      token === 'contract-user-token'
        ? { uid: 'contract_user', email: null, displayName: null, photoUrl: null, provider: 'google.com' }
        : null
    ),
    getUserQuotaStatus: vi.fn(async (_uid: string, limit = 30) =>
      quotaState.exhausted
        ? { dailyLimit: limit, usedToday: limit, remaining: 0, canQuery: false }
        : { dailyLimit: limit, usedToday: 3, remaining: limit - 3, canQuery: true }
    ),
    consumeQuotaAndRecordQuery: vi.fn(async (p: { dailyLimit?: number }) => ({
      allowed: true,
      quota: { dailyLimit: p.dailyLimit ?? 30, usedToday: 4, remaining: (p.dailyLimit ?? 30) - 4, canQuery: true },
    })),
    // The route now reserves the slot before the model call and records the question after it (M2).
    reserveQuota: vi.fn(async (_uid: string, limit = 30) =>
      quotaState.exhausted
        ? { status: 'exceeded', quota: { dailyLimit: limit, usedToday: limit, remaining: 0, canQuery: false } }
        : { status: 'reserved', day: '2026-12-06', quota: { dailyLimit: limit, usedToday: 4, remaining: limit - 4, canQuery: true } }
    ),
    recordQuery: vi.fn(async () => true),
    refundQuota: vi.fn(async () => true),
  };
});

const FIXTURE_DIR = path.resolve(__dirname, '../flutter-app/test/fixtures/web_contract');
const UPDATE = process.env.UPDATE_CONTRACT_FIXTURES === 'true';

type Shape = string | Shape[] | { [k: string]: Shape };
/** Structural fingerprint: object keys + value types, array element shape (first element). */
function shapeOf(v: unknown): Shape {
  if (v === null) return 'null';
  if (Array.isArray(v)) return v.length ? [shapeOf(v[0])] : [];
  if (typeof v === 'object') {
    const out: Record<string, Shape> = {};
    for (const k of Object.keys(v as object).sort()) out[k] = shapeOf((v as any)[k]);
    return out;
  }
  return typeof v;
}

async function call(body: Record<string, unknown>, headers: Record<string, string> = {}) {
  const { POST } = await import('../src/app/api/answer/route');
  const res = await POST(
    new NextRequest('http://localhost:3000/api/answer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Platform': 'flutter-android',
        Authorization: 'Bearer contract-user-token',
        ...headers,
      },
      body: JSON.stringify({ requestId: 'contract_req', ...body }),
    })
  );
  return { status: res.status, body: await res.json() };
}

function checkFixture(name: string, payload: { status: number; body: any }) {
  const file = path.join(FIXTURE_DIR, `${name}.json`);
  // Stable ids/timestamps so fixture diffs only show real contract changes.
  const stable = JSON.parse(JSON.stringify(payload).replace(/"answerId":"[^"]*"/g, '"answerId":"contract_req"'));
  if (UPDATE || !fs.existsSync(file)) {
    fs.mkdirSync(FIXTURE_DIR, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(stable, null, 2) + '\n', 'utf8');
    return;
  }
  const committed = JSON.parse(fs.readFileSync(file, 'utf8'));
  expect(committed.status).toBe(stable.status);
  expect(shapeOf(stable.body)).toEqual(shapeOf(committed.body));
}

describe('web -> app contract (/api/answer)', () => {
  it('greeting: answered without spending quota, text in followUpResponse.directAnswer', async () => {
    const r = await call({ originalMessage: 'আসসালামু আলাইকুম', language: 'bn', facts: [] });
    expect(r.status).toBe(200);
    expect(r.body.isGreeting).toBe(true);
    expect(typeof r.body.followUpResponse.directAnswer).toBe('string');
    checkFixture('greeting_bn', r);
  });

  it('legal question that needs one more fact: status clarifying with a bilingual question', async () => {
    const r = await call({
      originalMessage: 'মালিক তিন মাস ধরে আমার বেতন দিচ্ছে না, আমি কী করব?',
      language: 'bn',
      facts: [],
    });
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('clarifying');
    expect(r.body.clarificationQuestions[0].question.bn).toBeTruthy();
    expect(r.body.clarificationQuestions[0].question.en).toBeTruthy();
    checkFixture('clarifying_bn', r);
  });

  it('legal question in Bangla: explanation claims with source ids, checklist, provisions, quota', async () => {
    const r = await call({
      originalMessage: 'ফার্মেসিতে আমাকে মেয়াদোত্তীর্ণ ওষুধ বিক্রি করেছে, এখন টাকা ফেরত দিচ্ছে না',
      language: 'bn',
      facts: [],
    });
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('completed');
    expect(r.body.explanation.length).toBeGreaterThan(0);
    expect(r.body.checklist.length).toBeGreaterThan(0);
    expect(r.body.relevantProvisions.length).toBeGreaterThan(0);
    expect(r.body.userQuota).toEqual({ dailyLimit: 30, usedToday: 4, remaining: 26, canQuery: true });
    checkFixture('legal_bn', r);
  });

  it('legal question in English', async () => {
    const r = await call({
      originalMessage: 'My landlord wants to evict me from my flat without any notice. What can I do?',
      language: 'en',
      facts: [],
    });
    expect(r.status).toBe(200);
    checkFixture('legal_en', r);
  });

  it('follow-up uses conversationHistory entries of the form {role, content}', async () => {
    const r = await call({
      originalMessage: 'কোথায় অভিযোগ করব?',
      language: 'bn',
      facts: [],
      conversationHistory: [
        { role: 'user', content: 'মালিক তিন মাস ধরে আমার বেতন দিচ্ছে না' },
        { role: 'assistant', content: 'বকেয়া মজুরি আদায়ের জন্য আপনি শ্রম আইন অনুযায়ী অভিযোগ করতে পারেন।' },
      ],
    });
    expect(r.status).toBe(200);
    expect(r.body.isFollowUp).toBe(true);
    checkFixture('follow_up_bn', r);
  });

  it('out-of-scope question is flagged isOutOfScope', async () => {
    const r = await call({ originalMessage: 'What is the best recipe for chicken biryani?', language: 'en', facts: [] });
    expect(r.status).toBe(200);
    expect(r.body.isOutOfScope).toBe(true);
    checkFixture('out_of_scope_en', r);
  });

  it('401 in production without a token carries bilingual messages', async () => {
    const prev = process.env.VERCEL;
    process.env.VERCEL = '1';
    try {
      const r = await call({ originalMessage: 'হ্যালো', language: 'bn' }, { Authorization: '' });
      expect(r.status).toBe(401);
      expect(r.body.error).toBe('unauthorized');
      expect(r.body.message).toBeTruthy();
      expect(r.body.messageEn).toBeTruthy();
      checkFixture('error_401', r);
    } finally {
      process.env.VERCEL = prev ?? '';
    }
  });

  it('429 quota_exceeded carries bilingual messages and the quota', async () => {
    quotaState.exhausted = true;
    try {
      const r = await call({ originalMessage: 'আমার জমি দখল হয়ে গেছে', language: 'bn', facts: [] });
      expect(r.status).toBe(429);
      expect(r.body.error).toBe('quota_exceeded');
      expect(r.body.userQuota.canQuery).toBe(false);
      checkFixture('error_429_quota', r);
    } finally {
      quotaState.exhausted = false;
    }
  });
});
