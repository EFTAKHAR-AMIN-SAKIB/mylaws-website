import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { planRetrieval, requestForWorkflow } from '../src/lib/answerRetrieval';
import { POST as answerRoute } from '../src/app/api/answer/route';

describe('QA fixes: clarifying follow-ups, retrieval, honest copy, and checklist labels', () => {
  const unpaidHistory = [
    {
      role: 'user' as const,
      content:
        'My employer has not paid my wages for two months. What is the legal time limit for wage payment and where can I complain?',
    },
    {
      role: 'assistant' as const,
      content: 'Was the job at a private business, in an EPZ, or in government service?',
    },
  ];

  it('keeps unpaid-wages context when isClarificationReply is true', async () => {
    const plan = await planRetrieval('Additional confirmed details: Private enterprise / shop / factory', unpaidHistory, {
      isClarificationReply: true,
    });
    expect(plan.isClarificationReply).toBe(true);
    expect(plan.isFollowUp).toBe(false);
    expect(plan.topicShift).toBe(false);
    expect(plan.searchContext).toContain('not paid my wages');
    expect(plan.matches.some((m) => m.provision.id.startsWith('labour-'))).toBe(true);
    expect(plan.matches.map((m) => m.provision.id)).not.toContain('constitution-29');

    const routed = requestForWorkflow(
      { conversationHistory: unpaidHistory, facts: [] },
      plan
    );
    expect(routed.conversationHistory).toEqual(unpaidHistory);
  }, 30000);

  it('detects legacy clarification prefix even without the boolean flag', async () => {
    const plan = await planRetrieval('Additional confirmed details: employment: private', unpaidHistory);
    expect(plan.isClarificationReply).toBe(true);
    expect(plan.topicShift).toBe(false);
    expect(plan.matches.some((m) => m.provision.id.startsWith('labour-'))).toBe(true);
    expect(plan.matches.map((m) => m.provision.id)).not.toContain('constitution-29');
  }, 30000);

  it('returns completed Labour Act guidance on /api/answer clarification submission', async () => {
    const req = new NextRequest('http://localhost:3000/api/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestId: 'clarify_labour_' + Date.now(),
        originalMessage: 'Additional confirmed details: Private enterprise / shop / factory',
        language: 'en',
        isClarificationSubmission: true,
        facts: [
          {
            fieldId: 'employment',
            value: 'private',
            status: 'user_confirmed',
            provenance: 'clarification_response',
          },
        ],
        conversationHistory: unpaidHistory,
      }),
    });
    const res = await answerRoute(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('completed');
    expect(data.isFollowUp).toBeFalsy();
    const provIds: string[] = (data.relevantProvisions || []).map((p: { id: string }) => p.id);
    expect(provIds.some((id) => id.startsWith('labour-'))).toBe(true);
    expect(provIds).not.toContain('constitution-29');
  }, 30000);

  it('still detects a genuine topic shift on Turn 3 after a labour clarification', async () => {
    const historyAfterClarify = [
      ...unpaidHistory,
      { role: 'user' as const, content: 'Additional confirmed details: Private enterprise / shop / factory' },
      { role: 'assistant' as const, content: 'Under Section 123 of the Bangladesh Labour Act, wages must be paid within 7 working days.' },
    ];
    const plan = await planRetrieval('Also, my landlord is trying to evict me without notice', historyAfterClarify);
    expect(plan.isClarificationReply).toBe(false);
    expect(plan.topicShift).toBe(true);
  }, 30000);

  it('retrieves penal-506 for an armed break-in threat query', async () => {
    const plan = await planRetrieval(
      'Someone is threatening to break into my house right now with weapons, what should I do?',
      []
    );
    const ids = plan.matches.map((m) => m.provision.id);
    expect(ids).toContain('penal-506');
  }, 30000);

  it('removes misleading no-sign-up claims from homepage and raw source IDs from Checklist', () => {
    const root = process.cwd();
    const home = fs.readFileSync(path.join(root, 'src/app/page.tsx'), 'utf8');
    expect(home).not.toMatch(/No Sign-up Needed|No Registration Needed|without sign-up|লগইন ছাড়া ব্যবহার্য/i);

    const checklist = fs.readFileSync(path.join(root, 'src/components/Checklist.tsx'), 'utf8');
    expect(checklist).toContain('SourceChipLabel');
    expect(checklist).not.toContain('<span>{srcId}</span>');
  });
});
