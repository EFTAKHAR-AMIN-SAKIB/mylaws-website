import { NextRequest, NextResponse } from 'next/server';
import { withinAskLimits } from '@/lib/rateLimit';
import { applyFollowUpReply, planRetrieval, requestForPlan, requestForWorkflow } from '@/lib/answerRetrieval';
import { selfHarmStep, urgentGuidance, urgentKind, withEmergencyStep, type UrgentKind } from '@/lib/emergency';
import { createLegalWorkflow } from '@/lib/workflow';
import { readBanglaSpelling } from '@/lib/banglaSpelling';
import { isSmallTalk } from '@/lib/everydayAnswers';
import { CORPUS_VERSION } from '@/data/legal';
import {
  isGreetingQuery,
  hasFollowUpSignal,
  isCapabilityQuery,
  detectInputLanguage,
  generateGreetingResponse,
  generateCapabilityResponse,
  generateGeneralConversationalResponse,
  inferDomainFromContext,
  inferDistrictFromContext,
} from '@/lib/followup';
import { rankLawyersForContext } from '@/data/lawyers';
import { officeForStepText } from '@/data/offices';
import { DRAFT_CATALOG } from '@/lib/drafts';
import {
  isMetaConfigured,
  generateMetaVerifiedAnswer,
  generateMetaConversationalAnswer,
} from '@/lib/meta';
import {
  verifyFirebaseToken,
  getUserQuotaStatus,
  reserveQuota,
  refundQuota,
  recordQuery,
  wantsHistorySaved,
  type QuotaReservation,
} from '@/lib/userDb';
import {
  attachGuestDeviceCookie,
  guestLimitRefusalBody,
  guestNetworkRefusalBody,
  refundGuestQuota,
  reserveGuestQuota,
  resolveGuestIdentity,
  type GuestIdentity,
  type GuestQuotaReservation,
} from '@/lib/guestLimit';
import { decideQuota, failsafeRefusalBody } from '@/lib/quotaGuard';
import { boundFacts, boundHistory, safeRequestId } from '@/lib/requestBounds';
import type { AnswerRequest, AnswerResult, FactValue } from '@/types/contracts';
import { provisions as corpusProvisions, type Provision } from '@/data/legal';
import { logEvent, errorFields } from '@/lib/log';
import { offTopicSourceIds } from '@/lib/meaning';

let provisionIndex: Map<string, Provision> | null = null;
/** The model chain may take 33 s (TOTAL_BUDGET_MS in lib/meta.ts); the host must not cut the request before that. */
export const maxDuration = 60;

function provisionById(id: string): Provision | undefined {
  if (!provisionIndex) provisionIndex = new Map(corpusProvisions.map((p) => [p.id, p]));
  return provisionIndex.get(id);
}

function mergeProvisions(...lists: Provision[][]): Provision[] {
  const seen = new Set<string>();
  const out: Provision[] = [];
  for (const list of lists) {
    for (const p of list) {
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        out.push(p);
      }
    }
  }
  return out;
}

/** Issue types whose template checklist is kept even when a model writes the answer text. */
const SAFETY_TEMPLATE_ISSUES = new Set(['domestic_violence', 'dowry_demand', 'unlawful_arrest_detention', 'workplace_injury']);

/** Corpus provisions cited by the deterministic workflow (explanation + checklist), in citation order. */
function collectWorkflowCitedProvisions(result: AnswerResult, alreadyRetrieved: Provision[]): Provision[] {
  const ids: string[] = [];
  for (const e of result.explanation || []) ids.push(...(e.sourceIds || []));
  for (const s of result.checklist || []) ids.push(...(s.sourceIds || []));
  const retrievedIds = new Set(alreadyRetrieved.map((p) => p.id));
  const out: Provision[] = [];
  for (const id of ids) {
    if (out.some((p) => p.id === id)) continue;
    const p = retrievedIds.has(id) ? alreadyRetrieved.find((r) => r.id === id) : provisionById(id);
    if (p) out.push(p);
  }
  return out;
}

/** The whole reply to an urgent message whose sender is refused: 999 first, no legal answer, no model, no quota. */
function emergencyOnlyResult(
  kind: UrgentKind,
  language: 'en' | 'bn',
  requestId: string,
  blockedReason: AnswerResult['blockedReason']
): AnswerResult {
  const guidance = urgentGuidance(kind, language);
  return {
    schemaVersion: 1,
    answerId: requestId,
    mode: 'online',
    engineProvenance: 'online_guided_fallback',
    status: 'completed',
    questions: [],
    userFacts: [],
    checklist: [kind === 'self_harm' ? selfHarmStep(language) : { id: 'emergency-999', text: guidance, sourceIds: [] }],
    explanation: [],
    limitations: [],
    sourcePackVersion: CORPUS_VERSION,
    allowedDraftOptions: [],
    isFollowUp: true,
    emergencyOnly: true,
    blockedReason,
    followUpResponse: { directAnswer: guidance, sourceIds: [] },
    problemSummary: {
      identifiedIssue: language === 'bn' ? 'জরুরি সাহায্য' : 'Urgent help',
      understanding: guidance,
    },
  };
}

export async function POST(req: NextRequest) {
  // A slot taken from the daily quota before the expensive work; given back if the request then fails.
  let reservation: QuotaReservation | null = null;
  let reservedFor = '';
  let guestReservation: Extract<GuestQuotaReservation, { status: 'reserved' }> | null = null;
  let guestIdentity: GuestIdentity | null = null;

  const respond = (payload: unknown, status = 200) => {
    const res = NextResponse.json(payload, {
      status,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
    return guestIdentity ? attachGuestDeviceCookie(res, guestIdentity.cookieToSet) : res;
  };

  try {
    // 0. Danger and self-harm are read from the message before anyone can be refused. A web visitor who is then
    // refused (expired session, guest or account limit, too many requests) still gets the 999 guidance. The Android
    // app keeps its documented 401 and 429 replies; it shows its own 999 step on the phone.
    let body: any = null;
    let malformedBody = false;
    try {
      body = await req.json();
    } catch {
      malformedBody = true;
    }
    const sentMessage = typeof body?.originalMessage === 'string' ? body.originalMessage.slice(0, 3000) : '';
    const urgent = urgentKind(sentMessage);
    const refuse = (payload: unknown, status: number, reason: AnswerResult['blockedReason']) => {
      if (!urgent || isFlutterApp) return respond(payload, status);
      const urgentLanguage = detectInputLanguage(sentMessage.trim(), body.language === 'en' ? 'en' : 'bn');
      return respond(emergencyOnlyResult(urgent, urgentLanguage, safeRequestId(body.requestId), reason));
    };

    // 1. Resolve caller: signed-in Firebase user OR unauthenticated web guest (4 questions a day per device).
    const authHeader = req.headers.get('authorization') || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const token = match?.[1];

    let verifiedUser: { uid: string; email: string | null; displayName: string | null } | null = null;

    const isProduction =
      process.env.NODE_ENV === 'production' ||
      process.env.VERCEL === '1' ||
      process.env.VERCEL_ENV === 'production';
    const isLocalTestRunner = (process.env.NODE_ENV === 'test' || process.env.VITEST === 'true') && !isProduction;
    const isFlutterApp = (req.headers.get('x-client-platform') || '').trim().toLowerCase() === 'flutter-android';

    // x-forwarded-for may be a list ("client, proxy1, proxy2"); the first entry is the client.
    const ip =
      (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      req.headers.get('cf-connecting-ip') ||
      '127.0.0.1';

    if (token) {
      verifiedUser = await verifyFirebaseToken(token);
      if (!verifiedUser) {
        return refuse(
          {
            error: 'unauthorized',
            message: 'আপনার লগইন সেশনের মেয়াদ শেষ হয়েছে। দয়া করে পুনরায় সাইন ইন করুন।',
            messageEn: 'Your session has expired. Please sign in again.',
          },
          401,
          'session_expired'
        );
      }
    } else if (isFlutterApp) {
      // The Android app has its own offline guest mode; online /api/answer requires sign-in.
      return respond(
        {
          error: 'unauthorized',
          message: 'আইনি পরামর্শ ও এআই সহকারী ব্যবহারের জন্য অনুগ্রহ করে সাইন ইন করুন।',
          messageEn: 'Please sign in to access verified legal guidance.',
        },
        401
      );
    } else {
      guestIdentity = resolveGuestIdentity(req, ip);
    }

    // Local dev and test runs (never production) use synthetic accounts that never touch live D1 (userDb.ts).
    const DAILY_LIMIT = parseInt(process.env.DAILY_QUERY_LIMIT || '30', 10);

    // 3. Per-minute rate limits: 10 questions a minute per user/guest. Mobile operators put many
    // subscribers behind one address, so the address itself has a higher per-minute ceiling.
    const actorKey = verifiedUser ? verifiedUser.uid : guestIdentity!.primaryKey;
    const isStagingAudit = isLocalTestRunner && authHeader.includes('test_staging_token');
    if (!isLocalTestRunner && !isStagingAudit && !(await withinAskLimits(actorKey, ip))) {
      return refuse(
        { error: 'Too many requests. Please wait a minute before asking again.' },
        429,
        'rate_limited'
      );
    }

    if (malformedBody || body === null || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Malformed JSON payload in request body.' },
        { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    const {
      requestId: rawRequestId,
      originalMessage,
      language = 'en',
      facts = [],
      conversationHistory = [],
      location = null,
      date = null,
      isClarificationSubmission = false,
    } = body as Partial<AnswerRequest>;
    const requestId = safeRequestId(rawRequestId);

    if (
      typeof originalMessage !== 'string' ||
      !originalMessage.trim() ||
      originalMessage.length > 3000
    ) {
      return NextResponse.json(
        { error: 'Invalid question: must be a non-empty string under 3000 characters.' },
        { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    if (!['en', 'bn'].includes(language)) {
      return NextResponse.json(
        { error: 'Invalid language: allowed values are "en" or "bn".' },
        { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    // Strict validation of facts array
    if (facts !== undefined && !Array.isArray(facts)) {
      return NextResponse.json(
        { error: 'Invalid facts structure: must be an array of FactValue objects.' },
        { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    // At most 30 facts of 500 characters and the last 6 turns of 1,000 (M5).
    const boundedFacts = boundFacts(facts);
    if (!boundedFacts.ok) {
      return NextResponse.json(
        { error: 'Invalid fact item: each entry must have fieldId and value strings.' },
        { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }
    const sanitizedFacts: FactValue[] = boundedFacts.facts;
    const sanitizedHistory = boundHistory(conversationHistory);

    // Auto-detect language if English or Banglish
    const detectedLang = detectInputLanguage(originalMessage.trim(), language);
    const effectiveLanguage: 'en' | 'bn' = detectedLang;

    // Enforce the hidden daily guest allowance BEFORE answering any message (including greetings and
    // capability queries): GUEST_DAILY_LIMIT questions per device per Bangladesh day, under a much looser
    // daily cap per network address (GUEST_DAILY_IP_LIMIT) that only catches abuse.
    if (guestIdentity && (!isLocalTestRunner || process.env.ENFORCE_GUEST_LIMIT_IN_TEST === 'true')) {
      const gr = await reserveGuestQuota(guestIdentity);
      if (gr.status === 'exceeded') {
        return gr.scope === 'device'
          ? refuse(guestLimitRefusalBody(), 401, 'guest_limit')
          : refuse(guestNetworkRefusalBody(), 401, 'network_limit');
      }
      guestReservation = gr;
    }

    // Check Greeting Intent
    if (isGreetingQuery(originalMessage)) {
      const greetingRes = generateGreetingResponse(effectiveLanguage, originalMessage);
      const answerResult: AnswerResult = {
        schemaVersion: 1,
        answerId: requestId,
        mode: 'online',
        engineProvenance: isMetaConfigured() ? 'online_meta' : 'online_guided_fallback',
        status: 'completed',
        questions: [],
        userFacts: sanitizedFacts,
        checklist: [],
        explanation: [],
        limitations: [],
        sourcePackVersion: CORPUS_VERSION,
        allowedDraftOptions: [],
        isFollowUp: true,
        isGreeting: true,
        followUpResponse: greetingRes,
        problemSummary: {
          identifiedIssue: effectiveLanguage === 'bn' ? 'স্বাগতম ও পরিচিতি' : 'Welcome & Introduction',
          understanding: greetingRes.directAnswer,
        },
      };

      // For signed-in citizens a greeting is not a legal question and spends no quota.
      if (verifiedUser) {
        answerResult.userQuota = await getUserQuotaStatus(verifiedUser.uid, DAILY_LIMIT);
      }
      guestReservation = null;
      return respond(answerResult);
    }

    // Check Capability Intent
    if (isCapabilityQuery(originalMessage)) {
      const capabilityRes = generateCapabilityResponse(effectiveLanguage);
      const answerResult: AnswerResult = {
        schemaVersion: 1,
        answerId: requestId,
        mode: 'online',
        engineProvenance: isMetaConfigured() ? 'online_meta' : 'online_guided_fallback',
        status: 'completed',
        questions: [],
        userFacts: sanitizedFacts,
        checklist: [],
        explanation: [],
        limitations: [],
        sourcePackVersion: CORPUS_VERSION,
        allowedDraftOptions: [],
        isFollowUp: true,
        isCapability: true,
        followUpResponse: capabilityRes,
        problemSummary: {
          identifiedIssue: effectiveLanguage === 'bn' ? 'MyLaws-এর সেবাসমূহ ও সক্ষমতা' : 'MyLaws Capabilities & Services',
          understanding: capabilityRes.directAnswer,
        },
      };

      // For signed-in citizens "What can you do?" spends no quota.
      if (verifiedUser) {
        answerResult.userQuota = await getUserQuotaStatus(verifiedUser.uid, DAILY_LIMIT);
      }
      guestReservation = null;
      return respond(answerResult);
    }

    // 2. For signed-in users, take one of today's questions before any model call (M2: reserve first,
    // refund on failure). Guests already reserved their slot above.
    let reservedQuota: AnswerResult['userQuota'] = undefined;
    if (verifiedUser) {
      reservation = await reserveQuota(verifiedUser.uid, DAILY_LIMIT);
      reservedFor = verifiedUser.uid;
      const decision = await decideQuota(reservation, verifiedUser.uid, 'answer', { skipLimiter: isLocalTestRunner });
      if (!decision.allow) {
        const userQuota = reservation.status === 'exceeded' ? reservation.quota : undefined;
        reservation = null;
        return refuse(
          decision.reason === 'quota_exceeded'
            ? {
                error: 'quota_exceeded',
                message: `আপনার আজকের দৈনিক কোটা (${DAILY_LIMIT}টি প্রশ্ন) পূর্ণ হয়েছে। দয়া করে আগামীকাল আবার চেষ্টা করুন।`,
                messageEn: `Daily limit of ${DAILY_LIMIT} questions reached. Please try again tomorrow.`,
                userQuota,
              }
            : failsafeRefusalBody(),
          429,
          decision.reason === 'quota_exceeded' ? 'quota_exceeded' : 'rate_limited'
        );
      }
      reservedQuota = reservation.status === 'reserved' ? reservation.quota : undefined;
    }

    // Check General / Casual Out-of-Scope Intent
    if (isSmallTalk(readBanglaSpelling(originalMessage))) {
      let generalRes = generateGeneralConversationalResponse(originalMessage, effectiveLanguage);
      let provenance: 'online_meta' | 'online_guided_fallback' = 'online_guided_fallback';

      if (isMetaConfigured()) {
        try {
          const metaConvRes = await generateMetaConversationalAnswer(
            originalMessage,
            effectiveLanguage,
            sanitizedHistory
          );
          generalRes = {
            directAnswer: metaConvRes.answer,
            keyPoints: generalRes.keyPoints,
            suggestedNextStep: generalRes.suggestedNextStep,
            suggestedTopics: metaConvRes.suggestedTopics,
            // Small talk cites nothing: no provision was retrieved or checked for it.
            sourceIds: [],
          };
          provenance = 'online_meta';
        } catch (metaErr) {
          logEvent('warn', 'conversational_fallback', { route: 'answer', ...errorFields(metaErr) });
        }
      }

      const answerResult: AnswerResult = {
        schemaVersion: 1,
        answerId: requestId,
        mode: 'online',
        engineProvenance: provenance,
        status: 'completed',
        questions: [],
        userFacts: sanitizedFacts,
        checklist: [],
        explanation: [],
        limitations: [],
        sourcePackVersion: CORPUS_VERSION,
        allowedDraftOptions: [],
        isFollowUp: true,
        isOutOfScope: true,
        followUpResponse: generalRes,
        problemSummary: {
          identifiedIssue: effectiveLanguage === 'bn' ? 'সাধারণ আলোচনা ও আইনি সেবা সংযোগ' : 'General Conversation & Legal Guidance',
          understanding: generalRes.directAnswer,
        },
      };

      // A message about self-harm or danger now opens with care and 999, even when it names no legal matter.
      withEmergencyStep(answerResult, originalMessage, effectiveLanguage);

      // The slot was taken above; store the question for signed-in users only (guests stay local).
      if (verifiedUser) {
        await recordQuery({
          userId: verifiedUser.uid,
          question: originalMessage,
          language: effectiveLanguage,
          engineProvenance: provenance,
          status: 'completed',
          responseSnippet: generalRes.directAnswer,
          saveHistory: wantsHistorySaved(req.headers),
        });
        answerResult.userQuota = reservedQuota;
      }
      reservation = null;
      guestReservation = null;
      return respond(answerResult);
    }

    const request: AnswerRequest = {
      requestId,
      originalMessage: originalMessage.trim(),
      language: effectiveLanguage,
      facts: sanitizedFacts,
      conversationHistory: sanitizedHistory,
      location: typeof location === 'string' ? location.slice(0, 200) : null,
      date: typeof date === 'string' ? date.slice(0, 100) : null,
      requestedMode: 'online',
    };

    // 1. Follow-up or new inquiry, topic-shift guard and retrieval (shared with the offline eval).
    const isClarificationReply =
      Boolean(isClarificationSubmission) ||
      /^(?:Additional confirmed details:|অতিরিক্ত নিশ্চিত তথ্য:)/i.test(request.originalMessage);
    const plan = await planRetrieval(request.originalMessage, sanitizedHistory, { isClarificationReply });
    const isFollowUp = plan.isFollowUp;
    const matches = plan.matches;
    const candidateProvisions = matches.map((m) => m.provision);

    // A new matter in an ongoing chat starts clean: the earlier topic's history and facts (its issue type)
    // must not steer the answer to the new one (shared with the conversation eval).
    const caseRequest = requestForPlan(request, plan);
    const caseHistory = caseRequest.conversationHistory || [];

    // 2. Generate canonical Action Checklist & legal workflow (keep deterministic fallback display focused on top 3)
    // Template flags read the current message; earlier turns only for a true follow-up (Wave 0.2).
    const workflowResult = createLegalWorkflow(requestForWorkflow(request, plan), 'online', candidateProvisions.slice(0, 3));
    workflowResult.engineProvenance = 'online_guided_fallback';

    // The workflow's explanation and checklist can cite verified procedure provisions that retrieval did
    // not rank in its top 5 (e.g. consumer-60 "how to file" and consumer-76 "25% reward" next to
    // consumer-51 "selling expired medicine"). Keep them: they are real corpus records, and the model
    // must see them in its context, otherwise it can never cite the procedure the citizen needs.
    const workflowCitedProvisions = collectWorkflowCitedProvisions(workflowResult, candidateProvisions);
    // Shown sources: the sections the answer cites. A search result is added only when the answer cites
    // none, or when it is from the same Act as a cited one (audit 2026-12-21: a traffic-fine answer listed
    // a tobacco section that search had ranked third).
    const citedActs = new Set(workflowCitedProvisions.map((p) => p.actId));
    const relatedRetrieved = workflowCitedProvisions.length === 0
      ? candidateProvisions.slice(0, 3)
      : candidateProvisions.slice(0, 3).filter((p) => citedActs.has(p.actId));
    workflowResult.relevantProvisions = mergeProvisions(workflowCitedProvisions, relatedRetrieved).slice(0, 5);

    // 2.5 Handle Follow-up Response Generation
    if (isFollowUp) {
      applyFollowUpReply(workflowResult, readBanglaSpelling(request.originalMessage), effectiveLanguage, sanitizedHistory, candidateProvisions);
    }

    // Safety-critical matters (violence at home, dowry, an arrest) keep the template's checked steps and
    // statements: a model may phrase the answer, but must not drop the protection order, 109 or Art. 33
    // (audit 2026-12-21: a model checklist for "husband beats me for dowry" said only "file a GD").
    const issueType = workflowResult.userFacts.find((f) => f.fieldId === 'issue_type')?.value || '';
    const keepTemplateSteps = SAFETY_TEMPLATE_ISSUES.has(issueType);
    const templateChecklist = [...workflowResult.checklist];
    const templateExplanation = [...workflowResult.explanation];

    // 3. If Meta API is configured and inquiry is concrete, attempt model-assisted verification
    // A question back from us must not hold up an answer: asked "how many days do I have?" instead of our
    // question's answer, the person gets that answered.
    const asksInstead = isFollowUp && !isClarificationReply && workflowResult.status === 'clarifying' && hasFollowUpSignal(request.originalMessage);
    if (isMetaConfigured() && (workflowResult.status !== 'clarifying' || asksInstead) && workflowResult.status !== 'unsupported' && !workflowResult.isOutOfScope) {
      try {
        // Top retrieval hits first, then the procedure provisions the workflow cites (bounded to keep
        // the prompt small). Every id here is a real corpus record, so grounding stays as strict as before.
        const modelQuestion = plan.isClarificationReply ? plan.searchContext : request.originalMessage;
        const available = mergeProvisions(
          candidateProvisions.slice(0, 4),
          workflowCitedProvisions.slice(0, 3),
          candidateProvisions.slice(4)
        );
        // An answer that cites a law about another problem is refused (meaning.ts), so the model is not offered one.
        const offTopic = new Set(
          offTopicSourceIds(
            modelQuestion,
            available.map((p) => p.id),
            caseHistory.filter((m) => m.role === 'user').map((m) => m.content)
          )
        );
        const onTopic = available.filter((p) => !offTopic.has(p.id));
        const modelContextProvisions = (onTopic.length > 0 ? onTopic : available).slice(0, 7);

        const metaRes = await generateMetaVerifiedAnswer(
          modelQuestion,
          modelContextProvisions,
          effectiveLanguage,
          caseHistory,
          // Roadmap 3.1: step-by-step procedures resting on the retrieved law (none until wave 1 adds them).
          plan.procedures.length > 0 ? { procedures: plan.procedures } : undefined
        );

        if (asksInstead) workflowResult.status = 'completed';
        workflowResult.engineProvenance = 'online_meta';
        workflowResult.groundingLevel = metaRes.groundingLevel;

        if (workflowResult.isFollowUp && workflowResult.followUpResponse) {
          // A validated model answer replaces the template reply as a whole: its key points, next step and
          // sources too, so the user never sees template claims beside a different, checked answer.
          // (Lawyer recommendations, when there are any, stay with their own template text.)
          const fu = workflowResult.followUpResponse;
          if (metaRes.answer && metaRes.answer.length > 30 && !(fu.recommendedLawyers && fu.recommendedLawyers.length > 0)) {
            fu.directAnswer = metaRes.answer;
            fu.keyPoints = (metaRes.checklist || []).map((s) => s.text).filter(Boolean).slice(0, 3);
            fu.suggestedNextStep = metaRes.whatToDoNext || undefined;
            fu.sourceIds = metaRes.sourceIds;
          }
        } else {
          // Prepend verified claim to explanation
          workflowResult.explanation.unshift({
            text: metaRes.answer,
            sourceIds: metaRes.sourceIds,
          });

          // Enrich the plainLanguageExplanation so model output is prominent
          if (workflowResult.plainLanguageExplanation) {
            workflowResult.plainLanguageExplanation.meaning = metaRes.answer;
            if (metaRes.whatToDoNext && metaRes.whatToDoNext.length > 0) {
              workflowResult.plainLanguageExplanation.whatToDoNext = metaRes.whatToDoNext;
            }
          }

          // If Meta returned tailored checklist steps, use them while preserving directory officeId-linked steps
          const hasOfficeLinkedWorkflow = workflowResult.checklist.some((s) => Boolean(s.officeId));
          if (metaRes.checklist && metaRes.checklist.length > 0) {
            if (!hasOfficeLinkedWorkflow || metaRes.checklist.length >= workflowResult.checklist.length) {
              // Link a model step to an office only when the step names that office's forum, and only
              // offices this case's workflow already linked (never by position: step 2 of the model's
              // list is not step 2 of the workflow's).
              const caseOfficeIds = new Set(
                workflowResult.checklist.map((s) => s.officeId).filter((id): id is string => Boolean(id))
              );
              const mapped = metaRes.checklist.map((step, idx) => {
                const officeId = officeForStepText(step.text, caseOfficeIds);
                return {
                  id: `meta-step-${idx + 1}`,
                  text: step.text,
                  condition: step.condition,
                  sourceIds: step.sourceIds || [],
                  ...(officeId ? { officeId } : {}),
                };
              });
              workflowResult.checklist = mapped;
              // The template's next step belongs to the template's own steps (a lent laptop got "photograph the
              // broken lock"); the app puts this text in copied answers and drafts.
              if (!keepTemplateSteps && !metaRes.whatToDoNext && workflowResult.plainLanguageExplanation) {
                workflowResult.plainLanguageExplanation.whatToDoNext = mapped[0].text;
              }
            }
          }

          // Ensure explanation & source pills accurately match Meta citations + mandatory workflow provisions
          if (metaRes.sourceIds.length === 0) {
            workflowResult.explanation = [
              {
                text: metaRes.answer,
                sourceIds: [],
              },
            ];
            // Clear irrelevant canned candidate provisions if Meta verified no direct statute applies
            workflowResult.relevantProvisions = [];
            // The template's rights and heading describe whatever law the template matched (seen 2026-12-08:
            // a certificate-correction question got Pornography Control Act rights from an earlier cyber
            // message in the thread). With no cited section, none of them belong to this answer.
            if (workflowResult.plainLanguageExplanation) {
              workflowResult.plainLanguageExplanation.userRightsAndOptions = [];
              workflowResult.plainLanguageExplanation.heading = '';
            }
          } else {
            workflowResult.explanation = [
              {
                text: metaRes.answer,
                sourceIds: metaRes.sourceIds,
              },
            ];
            const modelMatched = modelContextProvisions.filter((p) =>
              metaRes.sourceIds.includes(p.id)
            );
            const workflowRequired = workflowResult.relevantProvisions.filter(
              (wp) => !modelMatched.some((m) => m.id === wp.id)
            );
            workflowResult.relevantProvisions = [...modelMatched, ...workflowRequired].slice(0, 5);
          }

          // Dynamically reflect model-tailored issue title & understanding
          // A title too short for the language check may still be in the other language; keep ours then.
          const titleBn = (metaRes.issueTitle?.match(/[\u0980-\u09FF]/g) || []).length;
          const titleLatin = (metaRes.issueTitle?.match(/[A-Za-z]/g) || []).length;
          const titleWrongLanguage = effectiveLanguage === 'en' ? titleBn > titleLatin : titleBn === 0;
          if (metaRes.issueTitle && metaRes.issueTitle.trim().length > 0 && !titleWrongLanguage) {
            if (!workflowResult.problemSummary) {
              workflowResult.problemSummary = {
                identifiedIssue: metaRes.issueTitle.trim(),
                understanding: '',
                additionalInfoNeeded: [],
              };
            } else {
              workflowResult.problemSummary.identifiedIssue = metaRes.issueTitle.trim();
            }
          }

          if (metaRes.understanding && metaRes.understanding.trim().length > 0) {
            if (!workflowResult.problemSummary) {
              workflowResult.problemSummary = {
                identifiedIssue: '',
                understanding: metaRes.understanding.trim(),
                additionalInfoNeeded: [],
              };
            } else {
              workflowResult.problemSummary.understanding = metaRes.understanding.trim();
            }
          }
        }

        if (keepTemplateSteps && !workflowResult.isFollowUp) {
          workflowResult.checklist = templateChecklist;
          const modelClaims = workflowResult.explanation.filter(
            (c) => !templateExplanation.some((t) => t.text === c.text)
          );
          workflowResult.explanation = [...modelClaims.slice(0, 1), ...templateExplanation];
        }

        // If the model extracted any facts that the user hadn't provided yet, attach them as inferred facts
        if (metaRes.extractedFacts && metaRes.extractedFacts.length > 0) {
          for (const ef of metaRes.extractedFacts) {
            if (!workflowResult.userFacts.some((f) => f.fieldId === ef.fieldId)) {
              workflowResult.userFacts.push({
                fieldId: ef.fieldId,
                value: ef.value,
                status: 'inferred',
                provenance: 'meta_extraction',
              });
            }
          }
        }
      } catch (metaErr) {
        // Fall back gracefully to deterministic verified guidance; do not fail or fabricate
        logEvent('warn', 'answer_fallback', { route: 'answer', ...errorFields(metaErr) });
        workflowResult.engineProvenance = 'online_guided_fallback';
      }
    }

    // A model-written checklist replaces the workflow's: keep "call 999" first for immediate danger.
    withEmergencyStep(workflowResult, readBanglaSpelling(request.originalMessage), effectiveLanguage);

    // Roadmap 3.1 + 11: when retrieval matched a procedure with a canonical draftType and grounded
    // provisions remain attached, surface that draft offer if the workflow did not already pick one.
    if (
      !workflowResult.draftOffer &&
      workflowResult.allowedDraftOptions.length === 0 &&
      (workflowResult.relevantProvisions?.length || 0) > 0 &&
      plan.procedures.length > 0
    ) {
      const procDraftId = plan.procedures.find((p) => p.draftType)?.draftType;
      const meta = procDraftId ? DRAFT_CATALOG.find((d) => d.id === procDraftId) : undefined;
      if (meta) {
        workflowResult.allowedDraftOptions = [meta.id];
        workflowResult.draftOffer = {
          documentType: meta.id,
          documentTitle: effectiveLanguage === 'bn' ? meta.titleBn : meta.titleEn,
          description: effectiveLanguage === 'bn' ? meta.shortDescBn : meta.shortDescEn,
          prompt:
            effectiveLanguage === 'bn'
              ? 'আপনি কি এই বিষয়ে একটি আনুষ্ঠানিক খসড়া আবেদন প্রস্তুত করতে চান?'
              : 'Would you like to prepare a formal draft application for this matter?',
          missingDetails: [],
        };
      }
    }

    // 4. The slot was taken in step 2; store the question in cloud history for signed-in users only.
    if (verifiedUser) {
      await recordQuery({
        userId: verifiedUser.uid,
        question: request.originalMessage,
        language: effectiveLanguage,
        engineProvenance: workflowResult.engineProvenance,
        status: workflowResult.status,
        responseSnippet:
          workflowResult.followUpResponse?.directAnswer ||
          workflowResult.plainLanguageExplanation?.meaning ||
          workflowResult.explanation?.[0]?.text ||
          '',
        saveHistory: wantsHistorySaved(req.headers),
      });
    }

    // 3.5 Ensure contextual lawyer recommendations are preserved and attached
    if (workflowResult.followUpResponse?.recommendedLawyers) {
      workflowResult.recommendedLawyers = workflowResult.followUpResponse.recommendedLawyers;
    } else if (
      /(?:\b(lawyer|advocate|attorney)\b|উকিল|আইনজীবী|আইনজীবি|চেম্বার)/i.test(request.originalMessage) ||
      (/\b(lawyer|advocate)\b/i.test(request.originalMessage) && /\b(need|find|recommend|list|call)\b/i.test(request.originalMessage))
    ) {
      const primaryIssue = workflowResult.userFacts.find((f) => f.fieldId === 'issue_type')?.value || '';
      const histText = sanitizedHistory.map((m) => m.content).join(' ');
      const domain = inferDomainFromContext(request.originalMessage, histText, primaryIssue);
      const district = inferDistrictFromContext(request.originalMessage, histText);
      const isLegalAid = /বিনামূল্যে|লিগ্যাল এইড|free|legal aid|টাকা ছাড়া/i.test(request.originalMessage);
      const isHighCourt = /হাইকোর্ট|সুপ্রিম কোর্ট|রিট|high court|supreme court|writ/i.test(request.originalMessage);
      const matches = rankLawyersForContext({
        domain,
        district,
        legalAidOnly: isLegalAid,
        courtLevel: isHighCourt ? 'high_court' : undefined,
        limit: 2,
      });
      logEvent('info', 'lawyer_match', { domain, matches: matches.length });
      if (matches.length > 0) {
        workflowResult.recommendedLawyers = matches;
      }
    }

    if (verifiedUser) {
      workflowResult.userQuota = reservedQuota;
    }
    reservation = null;
    guestReservation = null;

    return respond(workflowResult);
  } catch (err) {
    logEvent('error', 'route_error', { route: 'answer', ...errorFields(err) });
    if (reservation?.status === 'reserved') {
      const refunded = await refundQuota(reservedFor, reservation.day).catch(() => false);
      logEvent('warn', 'quota_refund', { route: 'answer', ok: refunded });
    }
    if (guestReservation) {
      await refundGuestQuota(guestReservation).catch(() => {});
      logEvent('warn', 'guest_quota_refund', { route: 'answer' });
    }
    return NextResponse.json(
      { error: 'Internal server error processing legal request.' },
      { status: 500, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }
}
