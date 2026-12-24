/**
 * "Show in the other language": regenerate the answer in the target language from the same verified
 * provisions, instead of machine-translating the text.
 *
 * Why not machine translation: the old route sent the answer (which can echo the citizen's own facts)
 * to a third-party translation service, and a translated "7 days" or "Section 123" was never checked.
 * Here the answer is rebuilt from corpus provisions: by the model under the same source checker as
 * /api/answer when the citizen is signed in and has a question left today (the model answer takes one,
 * given back if the model fails), otherwise by the free deterministic bilingual workflow. No third
 * party, nothing logged but the outcome.
 */
import { NextRequest, NextResponse } from 'next/server';
import { planRetrieval, type ChatTurn } from '@/lib/answerRetrieval';
import { createLegalWorkflow } from '@/lib/workflow';
import { isSmallTalk } from '@/lib/everydayAnswers';
import { emergencyStep, isImmediateDanger, isSelfHarmRisk, selfHarmStep } from '@/lib/emergency';
import { generateMetaVerifiedAnswer, isMetaConfigured } from '@/lib/meta';
import { checkRateLimitShared } from '@/lib/rateLimit';
import { verifyFirebaseToken, reserveQuota, refundQuota, DEFAULT_DAILY_LIMIT as DAILY_LIMIT, type QuotaReservation } from '@/lib/userDb';
import { decideQuota } from '@/lib/quotaGuard';
import {
  generateCapabilityResponse,
  generateGeneralConversationalResponse,
  generateFollowUpResponse,
  generateGreetingResponse,
  isCapabilityQuery,
  isGreetingQuery,
} from '@/lib/followup';
import { provisions, type Provision } from '@/data/legal';
import type { AnswerRequest } from '@/types/contracts';
import { logEvent, errorFields } from '@/lib/log';
import { sanitizeTexts, translateAnswerTexts } from '@/lib/answerTranslate';

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const byId = new Map(provisions.map((p) => [p.id, p]));

export interface RegeneratedAnswer {
  understanding?: string;
  meaning?: string;
  whatToDoNext?: string;
  directAnswer?: string;
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function sanitizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatTurn[] = [];
  for (const m of raw.slice(-6)) {
    if (m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string') {
      out.push({ role: m.role, content: m.content.slice(0, 1000) });
    }
  }
  return out;
}

/** Provisions the deterministic answer rests on: every source cited by its explanation and checklist. */
function workflowSourceIds(w: { relevantProvisions?: Provision[]; explanation?: { sourceIds?: string[] }[]; checklist?: { sourceIds?: string[] }[] }): string[] {
  const ids = [
    ...(w.relevantProvisions || []).map((p) => p.id),
    ...(w.explanation || []).flatMap((e) => e.sourceIds || []),
    ...(w.checklist || []).flatMap((c) => c.sourceIds || []),
  ];
  return [...new Set(ids)].filter((id) => byId.has(id));
}

/** In an emergency the regenerated answer leads with the same 999 step as /api/answer. */
function withEmergency(answer: RegeneratedAnswer, question: string, lang: 'en' | 'bn'): RegeneratedAnswer {
  const selfHarm = isSelfHarmRisk(question);
  if (!selfHarm && !isImmediateDanger(question)) return answer;
  const step = selfHarm ? selfHarmStep(lang).text : emergencyStep(lang).text;
  if (answer.whatToDoNext?.startsWith(step)) return answer;
  return { ...answer, whatToDoNext: answer.whatToDoNext ? `${step} ${answer.whatToDoNext}` : step };
}

/** Any unexpected failure (retrieval, workflow) is a JSON 500, never the framework default (audit L3). */
export async function POST(req: NextRequest) {
  try {
    return await regenerate(req);
  } catch (err) {
    logEvent('error', 'route_error', { route: 'translate', ...errorFields(err) });
    return json({ error: 'Internal server error regenerating the answer.' }, 500);
  }
}

async function regenerate(req: NextRequest) {
  const isTestRunner = process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || '127.0.0.1';
  if (!isTestRunner && !(await checkRateLimitShared(`translate:${ip}`, 60))) {
    return json({ error: 'Too many requests. Please wait a minute.' }, 429);
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Malformed JSON payload in request body.' }, 400);
  }

  const targetLang: 'en' | 'bn' | null = body?.targetLang === 'bn' ? 'bn' : body?.targetLang === 'en' ? 'en' : null;

  // Faithful mode (app and website from 2026-12-08): translate the exact texts on screen. Signed-in
  // only (the model costs money) and rate-limited per account, but it does not take a daily question:
  // the citizen already asked it.
  if (body?.texts !== undefined) {
    const texts = sanitizeTexts(body.texts);
    if (!texts || !targetLang) {
      return json({ error: 'texts (an object of strings) and targetLang ("en" or "bn") are required.' }, 400);
    }
    const token = (req.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i)?.[1];
    const user = token ? await verifyFirebaseToken(token) : null;
    if (!user) return json({ error: 'Sign in to translate answers.', code: 'signin_required' }, 401);
    if (!isMetaConfigured()) return json({ error: 'Translation is not available right now.', code: 'unavailable' }, 503);
    if (!isTestRunner && !(await checkRateLimitShared(`translate-texts:${user.uid}`, 20))) {
      return json({ error: 'Too many translations. Please wait a minute.', code: 'rate_limited' }, 429);
    }
    try {
      const translated = await translateAnswerTexts(texts, targetLang);
      logEvent('info', 'answer_translated', { targetLang, fields: Object.keys(texts).length });
      return json({ targetLang, provenance: 'faithful_translation', translated });
    } catch (err) {
      logEvent('warn', 'answer_translate_failed', { targetLang, ...errorFields(err) });
      return json({ error: 'The translation could not be checked. The answer stays as written.', code: 'translation_failed' }, 502);
    }
  }

  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question || question.length > 3000 || !targetLang) {
    return json({ error: 'question (non-empty, under 3000 characters) and targetLang ("en" or "bn") are required.' }, 400);
  }
  const history = sanitizeHistory(body?.conversationHistory);
  const sourceIds: string[] = Array.isArray(body?.sourceIds)
    ? body.sourceIds.filter((id: unknown): id is string => typeof id === 'string').slice(0, 10)
    : [];

  // Non-legal turns have fixed bilingual texts.
  if (isGreetingQuery(question)) {
    return json({ targetLang, provenance: 'fixed_text', translated: { directAnswer: generateGreetingResponse(targetLang, question).directAnswer } });
  }
  if (isCapabilityQuery(question)) {
    return json({ targetLang, provenance: 'fixed_text', translated: { directAnswer: generateCapabilityResponse(targetLang).directAnswer } });
  }
  if (isSmallTalk(question)) {
    return json({
      targetLang,
      provenance: 'fixed_text',
      translated: { directAnswer: generateGeneralConversationalResponse(question, targetLang).directAnswer },
    });
  }

  // Same retrieval and workflow as /api/answer, in the target language.
  const plan = await planRetrieval(question, history);
  const candidates = plan.matches.map((m) => m.provision);
  const request: AnswerRequest = {
    requestId: crypto.randomUUID(),
    originalMessage: question,
    language: targetLang,
    facts: [],
    conversationHistory: history,
    requestedMode: 'online',
  } as AnswerRequest;
  const workflow = createLegalWorkflow(request, 'online', candidates.slice(0, 3));
  // A follow-up ("and if the police won't take it?") is answered by the same follow-up reply as
  // /api/answer, not by the workflow for the original topic (which would explain the theft again).
  const followUp = plan.isFollowUp
    ? generateFollowUpResponse({
        query: question,
        language: targetLang,
        conversationHistory: history,
        facts: workflow.userFacts || [],
        issueType: workflow.userFacts?.find((f) => f.fieldId === 'issue_type')?.value || '',
        candidateSources: candidates,
      })
    : null;
  const deterministic: RegeneratedAnswer = followUp
    ? {
        // No workflow summary: it restates the original topic, whose sources this reply does not cite.
        meaning: followUp.directAnswer,
        whatToDoNext: followUp.suggestedNextStep,
        directAnswer: followUp.directAnswer,
      }
    : {
        understanding: workflow.problemSummary?.understanding,
        meaning: workflow.plainLanguageExplanation?.meaning,
        whatToDoNext: workflow.plainLanguageExplanation?.whatToDoNext,
        directAnswer: workflow.plainLanguageExplanation?.meaning || workflow.problemSummary?.understanding,
      };

  // The model path costs money: only for a signed-in citizen with a question left today (audit M1: it
  // takes one of the daily questions, given back if the model fails), and only on corpus provisions.
  // Out of questions, or D1 down and over the fail-safe limit: the free deterministic answer below.
  const token = (req.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i)?.[1];
  const user = token && isMetaConfigured() ? await verifyFirebaseToken(token) : null;
  let reservation: QuotaReservation | null = null;
  if (user && workflow.status !== 'clarifying') {
    reservation = await reserveQuota(user.uid, DAILY_LIMIT);
    const decision = await decideQuota(reservation, user.uid, 'translate', { skipLimiter: isTestRunner });
    if (!decision.allow) reservation = null;
  }
  if (user && reservation) {
    const fromAnswer = sourceIds.map((id) => byId.get(id)).filter((p): p is Provision => Boolean(p));
    const context = [...new Map([...fromAnswer, ...candidates].map((p) => [p.id, p])).values()].slice(0, 7);
    try {
      const res = await generateMetaVerifiedAnswer(question, context, targetLang, history);
      return json({
        targetLang,
        provenance: 'online_meta',
        ...(reservation.status === 'reserved' ? { userQuota: reservation.quota } : {}),
        sourceIds: res.sourceIds,
        translated: withEmergency(
          {
            understanding: res.understanding || deterministic.understanding,
            meaning: res.answer,
            whatToDoNext: res.whatToDoNext || deterministic.whatToDoNext,
            directAnswer: res.answer,
          },
          question,
          targetLang
        ),
      });
    } catch {
      // The model failed or the source checker rejected it twice: fall back to the verified workflow,
      // which is free, so the question is given back.
      logEvent('warn', 'answer_fallback', { route: 'translate', targetLang });
      if (reservation.status === 'reserved') await refundQuota(user.uid, reservation.day).catch(() => false);
    }
  }

  return json({
    targetLang,
    provenance: 'deterministic',
    sourceIds: followUp ? (followUp.sourceIds || []).filter((id) => byId.has(id)) : workflowSourceIds(workflow),
    translated: withEmergency(deterministic, question, targetLang),
  });
}
