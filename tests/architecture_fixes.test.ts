import { describe, it, expect, vi, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as sourcesRoute } from '../src/app/api/sources/route';
import { bangladeshDateString, consumeQuotaAndRecordQuery } from '../src/lib/userDb';
import { validateGroundedModelAnswer, cleanDigestForModel } from '../src/lib/meta';
import { provisions } from '../src/data/legal';

const byId = (id: string) => provisions.find((p) => p.id === id)!;

describe('Sources API serves the compiled corpus with pagination and caching', () => {
  it('returns requested ids only', async () => {
    const res = await sourcesRoute(new NextRequest('http://localhost/api/sources?ids=labour-123,penal-379'));
    const data = await res.json();
    expect(data.provisions.map((p: any) => p.id).sort()).toEqual(['labour-123', 'penal-379']);
  });

  it('paginates listings and reports the total', async () => {
    const res = await sourcesRoute(new NextRequest('http://localhost/api/sources?category=work&page=1&pageSize=10'));
    const data = await res.json();
    expect(data.provisions.length).toBe(10);
    expect(data.total).toBeGreaterThan(10);
    expect(res.headers.get('cache-control')).toContain('s-maxage');
    expect(res.headers.get('etag')).toBeTruthy();
  });
});

describe('Quota uses the Bangladesh calendar day and an atomic consume', () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
    vi.restoreAllMocks();
  });

  it('rolls the day over at Dhaka midnight, not at 06:00 Dhaka time', () => {
    expect(bangladeshDateString(new Date('2026-12-04T17:59:00Z'))).toBe('2026-12-04');
    expect(bangladeshDateString(new Date('2026-12-04T18:00:00Z'))).toBe('2026-12-05');
  });

  it('consumes with one conditional UPDATE ... RETURNING and then logs the query', async () => {
    process.env.CLOUDFLARE_ACCOUNT_ID = 'a';
    process.env.CLOUDFLARE_API_TOKEN = 't';
    process.env.CLOUDFLARE_D1_DATABASE_ID = 'd';
    const sqls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: any) => {
        const body = JSON.parse(init.body);
        sqls.push(body.sql.trim().split(/\s+/)[0].toUpperCase());
        const results = /^\s*UPDATE/i.test(body.sql) ? [{ dailyQueryCount: 4 }] : [];
        return new Response(JSON.stringify({ success: true, result: [{ results }] }), { status: 200 });
      })
    );
    const res = await consumeQuotaAndRecordQuery({ userId: 'u1', question: 'q', language: 'bn', dailyLimit: 30 });
    expect(sqls).toEqual(['UPDATE', 'INSERT']);
    expect(res.allowed).toBe(true);
    expect(res.quota.usedToday).toBe(4);
    expect(res.quota.remaining).toBe(26);
  });
});

describe('Grounding is enforced on the whole visible answer', () => {
  it('rejects a valid citation paired with an invented deadline', () => {
    const r = validateGroundedModelAnswer(
      'Section 123 says your employer must pay you within 3 days.',
      ['labour-123'],
      [byId('labour-123')]
    );
    expect(r.isValid).toBe(false);
    expect(r.reason).toContain('Ungrounded');
  });

  it('allows numbers that come from curated context rules supplied to the model', () => {
    const r = validateGroundedModelAnswer(
      'Call the DIFE helpline 16104. A shop gets 1.5 days of weekly holiday.',
      ['labour-123'],
      [byId('labour-123')],
      ['Labour Act 2006: Weekly holidays belong to Section 103 (1 day for factories, 1.5 days for shops).']
    );
    expect(r.isValid).toBe(true);
  });

  it('drops placeholder forum and templated appliesWhen before sending digests to the model', () => {
    const d = cleanDigestForModel(
      {
        coreRuleBn: 'x',
        coreRuleEn: 'y',
        appliesWhen: 'সংক্ষিপ্ত শিরোনাম (ধারা 1) প্রযোজ্য হলে।',
        doesNotApplyWhen: 'z',
        forum: 'Police Station (GD/FIR 999) or Competent Magistrate/Civil Court',
      },
      'en'
    );
    expect(d).toEqual({ coreRule: 'y', doesNotApplyWhen: 'z' });
  });
});

import { retrieveHybrid } from '../src/lib/hybridRetrieval';
import { createLegalWorkflow } from '../src/lib/workflow';

describe('Retrieval and deterministic answers stay on the citizen’s facts', () => {
  it('does not surface "short title" sections for a substantive question', async () => {
    const r = await retrieveHybrid('যৌতুকের জন্য মারধর করছে', 5);
    expect(r.some((m) => /^short\s*title/i.test(m.provision.title.en))).toBe(false);
  });

  it('never invents facts the user did not state (e.g. "48 hours", "your brother")', () => {
    const wf = createLegalWorkflow(
      { requestId: 't', originalMessage: 'police arrested my friend without warrant', language: 'en', facts: [] } as any,
      'online',
      []
    );
    const text = `${wf.problemSummary?.understanding ?? ''} ${wf.plainLanguageExplanation?.meaning ?? ''}`;
    expect(text).not.toMatch(/48 hours|your brother/i);
  });
});
