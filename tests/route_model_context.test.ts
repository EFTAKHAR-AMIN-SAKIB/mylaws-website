import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Capture the provisions the route hands to the model, without any network call.
const seen: { ids: string[] } = { ids: [] };

vi.mock('@/lib/meta', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/meta')>();
  return {
    ...actual,
    isMetaConfigured: () => true,
    generateMetaVerifiedAnswer: vi.fn(async (_q: string, provs: Array<{ id: string }>) => {
      seen.ids = provs.map((p) => p.id);
      // Simulate a model that only cites the offence section.
      return {
        answer: 'মেয়াদ উত্তীর্ণ ঔষধ বিক্রি করা অপরাধ।',
        sourceIds: ['consumer-51'],
        checklist: [],
        whatToDoNext: [],
        groundingLevel: 'statutory',
      };
    }),
  };
});

describe('/api/answer model context', () => {
  beforeEach(() => {
    seen.ids = [];
  });

  it('passes the procedure provisions cited by the workflow to the model (expired medicine)', async () => {
    const { POST } = await import('../src/app/api/answer/route');
    const req = new NextRequest('http://localhost:3000/api/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestId: 'ctx_' + Date.now(),
        originalMessage:
          'ফার্মেসিতে আমাকে ৬ মাস আগের মেয়াদোত্তীর্ণ অ্যান্টিবায়োটিক ওষুধ বিক্রি করেছে, এখন টাকা ফেরত দিচ্ছে না',
        language: 'bn',
        facts: [],
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(seen.ids).toContain('consumer-51');
    expect(seen.ids).toContain('consumer-60');
    expect(seen.ids).toContain('consumer-76');
    expect(seen.ids.length).toBeLessThanOrEqual(7);

    // Even when the model cites only the offence section, the citizen still sees the procedure sources.
    const relevant = (data.relevantProvisions || []).map((p: { id: string }) => p.id);
    expect(relevant).toContain('consumer-51');
    expect(relevant).toContain('consumer-60');
    expect(relevant).toContain('consumer-76');
  });
});
