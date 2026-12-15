/**
 * Wave 1.5 Screenshot Regression Test (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md Section 1.2 & Wave 1.5).
 *
 * Verifies the exact user screenshot bug:
 *   "আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব এবং কী কী কাগজ লাগবে?"
 * Both fresh and immediately after an earlier cyber/photo-blackmail turn:
 *   1. Retrieves the new Intermediate and Secondary Education Ordinance, 1961 provisions (edu-board-1961-18 / 39)
 *   2. Retrieves proc_board_certificate_correction
 *   3. Offers the board_certificate_correction draft (via /api/answer draftOffer + allowedDraftOptions)
 *   4. Returns ZERO unrelated cyber, Pornography Control Act, Penal Code s.384, or Special Marriage Act citations.
 */
import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { planRetrieval } from '@/lib/answerRetrieval';

vi.mock('@/lib/meta', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/meta')>();
  return {
    ...actual,
    // Test deterministic /api/answer behavior without external LLM dependency.
    isMetaConfigured: () => false,
  };
});

const SCREENSHOT_QUERY =
  'আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব এবং কী কী কাগজ লাগবে?';

const CYBER_HISTORY = [
  {
    role: 'user' as const,
    content: 'আমার ফেসবুক আইডি হ্যাক হয়েছে, ইন্টারনেটে ছবি ছড়িয়ে দেওয়ার হুমকি দিচ্ছে',
  },
  {
    role: 'assistant' as const,
    content: 'আপনার অভিযোগটি সাইবার অপরাধের মধ্যে পড়তে পারে। পর্নোগ্রাফি নিয়ন্ত্রণ আইন ধারা ৮ ও ৯৯৯ নম্বরে যোগাযোগ করুন।',
  },
];

const UNRELATED_ID_RE = /^(?:pornography-|cyber-|ict-|special-marriage-|penal-384)/i;
const UNRELATED_TEXT_RE = /পর্নোগ্রাফি|pornography|special\s+marriage|বিশেষ\s*বিবাহ|সাইবার|cyber|৩৮৪|\b384\b/i;

async function postAnswer(conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>) {
  const { POST } = await import('@/app/api/answer/route');
  const req = new NextRequest('http://localhost:3000/api/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestId: `screenshot_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      originalMessage: SCREENSHOT_QUERY,
      language: 'bn',
      facts: [],
      conversationHistory,
    }),
  });
  const res = await POST(req);
  expect(res.status).toBe(200);
  return res.json();
}

function assertCleanBoardAnswer(data: any) {
  const relIds: string[] = (data.relevantProvisions || []).map((p: any) => p.id);
  const citedIds: string[] = [
    ...(data.explanation || []).flatMap((e: any) => e.sourceIds || []),
    ...(data.checklist || []).flatMap((c: any) => c.sourceIds || []),
  ];
  const allIds = [...new Set([...relIds, ...citedIds])];

  // Must surface the new 1961 Education Board Ordinance provisions
  expect(relIds.some((id) => id === 'edu-board-1961-18' || id === 'edu-board-1961-39')).toBe(true);
  expect(allIds.some((id) => id.startsWith('edu-board-1961-'))).toBe(true);

  // Must offer the board_certificate_correction draft
  expect(data.allowedDraftOptions).toContain('board_certificate_correction');
  expect(data.draftOffer?.documentType).toBe('board_certificate_correction');

  // Must return ZERO unrelated cyber / Pornography / Penal 384 / Special Marriage Act citations or text
  for (const id of allIds) {
    expect(id, `unexpected unrelated provision id: ${id}`).not.toMatch(UNRELATED_ID_RE);
  }
  const visible = JSON.stringify({
    heading: data.plainLanguageExplanation?.heading || '',
    meaning: data.plainLanguageExplanation?.meaning || '',
    rights: data.plainLanguageExplanation?.userRightsAndOptions || [],
    explanation: data.explanation || [],
  });
  expect(visible).not.toMatch(UNRELATED_TEXT_RE);
}

describe('Wave 1.5 screenshot regression: SSC father name spelling correction', () => {
  it('fresh conversation: retrieves edu-board-1961 provisions + proc_board_certificate_correction and offers draft', async () => {
    const plan = await planRetrieval(SCREENSHOT_QUERY, []);
    const topIds = plan.matches.slice(0, 5).map((m) => m.provision.id);
    expect(topIds.some((id) => id === 'edu-board-1961-18' || id === 'edu-board-1961-39')).toBe(true);
    expect(topIds.some((id) => UNRELATED_ID_RE.test(id))).toBe(false);
    expect(plan.procedures.map((p) => p.id)).toContain('proc_board_certificate_correction');

    const data = await postAnswer([]);
    assertCleanBoardAnswer(data);
  });

  it('after an earlier cyber turn: isolates topic, retrieves edu-board provisions + procedure, offers draft, zero cyber/Special Marriage citations', async () => {
    const plan = await planRetrieval(SCREENSHOT_QUERY, CYBER_HISTORY);
    const topIds = plan.matches.slice(0, 5).map((m) => m.provision.id);
    expect(topIds.some((id) => id === 'edu-board-1961-18' || id === 'edu-board-1961-39')).toBe(true);
    expect(topIds.some((id) => UNRELATED_ID_RE.test(id))).toBe(false);
    expect(plan.procedures.map((p) => p.id)).toContain('proc_board_certificate_correction');

    const data = await postAnswer(CYBER_HISTORY);
    assertCleanBoardAnswer(data);
  });
});
