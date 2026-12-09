import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';

// Wave 0.1 + 0.2 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): an earlier cyber message in the thread
// must not put cyber-template rights or a cyber heading on a later certificate-correction question.
const state = { metaOn: true };

vi.mock('@/lib/meta', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/meta')>();
  return {
    ...actual,
    isMetaConfigured: () => state.metaOn,
    // A model that finds no section in the law pack for this question.
    generateMetaVerifiedAnswer: vi.fn(async () => ({
      answer: 'সনদের ভুল সংশোধনের জন্য সংশ্লিষ্ট শিক্ষা বোর্ডে আবেদন করতে হয়।',
      sourceIds: [],
      checklist: [],
      whatToDoNext: [],
      groundingLevel: 'general',
    })),
  };
});

const CYBER_RE = /পর্নোগ্রাফি|pornography|৩৮৪|\b384\b|সাইবার|cyber|৯৯৯/i;

async function ask() {
  const { POST } = await import('../src/app/api/answer/route');
  const req = new NextRequest('http://localhost:3000/api/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestId: 'topic_' + Date.now() + Math.random(),
      originalMessage:
        'আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব এবং কী কী কাগজ লাগবে?',
      language: 'bn',
      facts: [],
      conversationHistory: [
        { role: 'user', content: 'আমার ফেসবুক আইডি হ্যাক হয়েছে, ইন্টারনেটে ছবি ছড়িয়ে দেওয়ার হুমকি দিচ্ছে' },
        { role: 'assistant', content: 'আপনার অভিযোগটি সাইবার অপরাধের মধ্যে পড়তে পারে।' },
      ],
    }),
  });
  const res = await POST(req);
  expect(res.status).toBe(200);
  return res.json();
}

function expectNoCyberTemplate(data: { plainLanguageExplanation?: { heading?: string; userRightsAndOptions?: unknown[] } }) {
  const ple = data.plainLanguageExplanation || {};
  expect(ple.heading || '').not.toMatch(CYBER_RE);
  expect(JSON.stringify(ple.userRightsAndOptions || [])).not.toMatch(CYBER_RE);
}

describe('/api/answer topic routing with an earlier cyber turn', () => {
  it('0.1: model cites nothing, so no template rights or heading are shown', async () => {
    state.metaOn = true;
    const data = await ask();
    expectNoCyberTemplate(data);
    expect(data.plainLanguageExplanation?.userRightsAndOptions || []).toEqual([]);
  });

  it('0.2: without the model, the template is chosen from the current message, not the cyber history', async () => {
    state.metaOn = false;
    const data = await ask();
    expectNoCyberTemplate(data);
  });

  it('0.2: a new inquiry that is not flagged as a topic shift still routes on the current message only', async () => {
    const { requestForWorkflow } = await import('../src/lib/answerRetrieval');
    const { createLegalWorkflow } = await import('../src/lib/workflow');
    const history = [
      { role: 'user' as const, content: 'আমার ফেসবুক আইডি হ্যাক হয়েছে, ইন্টারনেটে ছবি ছড়িয়ে দেওয়ার হুমকি দিচ্ছে' },
      { role: 'assistant' as const, content: 'সাইবার অপরাধ' },
    ];
    const request = {
      requestId: 'w02',
      originalMessage: 'আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব?',
      language: 'bn' as const,
      facts: [],
      conversationHistory: history,
      requestedMode: 'online' as const,
    };
    // Before Wave 0.2 the whole history fed the template flags, and this produced the cyber template.
    const routed = requestForWorkflow(request, { isFollowUp: false, topicShift: false });
    expect(routed.conversationHistory).toEqual([]);
    expectNoCyberTemplate(createLegalWorkflow(routed, 'online', []));
    // A true follow-up keeps its history.
    expect(requestForWorkflow(request, { isFollowUp: true, topicShift: false })).toBe(request);
  });
});
