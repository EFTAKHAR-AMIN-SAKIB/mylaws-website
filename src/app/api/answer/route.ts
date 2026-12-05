import { NextRequest, NextResponse } from 'next/server';
import { retrieveHybrid } from '@/lib/hybridRetrieval';
import { createLegalWorkflow } from '@/lib/workflow';
import { CORPUS_VERSION } from '@/data/legal';
import {
  isFollowUpQuery,
  generateFollowUpResponse,
  isGreetingQuery,
  isCapabilityQuery,
  isGeneralOrIrrelevantQuery,
  detectInputLanguage,
  isPrimaryLegalInquiry,
  generateGreetingResponse,
  generateCapabilityResponse,
  generateGeneralConversationalResponse,
  inferDomainFromContext,
  inferDistrictFromContext,
} from '@/lib/followup';
import { rankLawyersForContext } from '@/data/lawyers';
import {
  checkRateLimit,
  isMetaConfigured,
  generateMetaVerifiedAnswer,
  generateMetaConversationalAnswer,
} from '@/lib/meta';
import { isCloudflareConfigured } from '@/lib/cloudflare';
import {
  verifyFirebaseToken,
  getUserQuotaStatus,
  consumeQuotaAndRecordQuery,
} from '@/lib/userDb';
import type { AnswerRequest, AnswerResult, FactValue } from '@/types/contracts';
import { provisions as corpusProvisions, type Provision } from '@/data/legal';

let provisionIndex: Map<string, Provision> | null = null;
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

export async function POST(req: NextRequest) {
  try {
    // 1. Enforce Authentication with Firebase ID Token
    const authHeader = req.headers.get('authorization') || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const token = match?.[1];

    let verifiedUser: { uid: string; email: string | null; displayName: string | null } | null = null;

    const isProduction =
      process.env.NODE_ENV === 'production' ||
      process.env.VERCEL === '1' ||
      process.env.VERCEL_ENV === 'production';
    const isLocalDevOrTest = !isProduction;

    if (isLocalDevOrTest && !token) {
      verifiedUser = {
        uid: 'test_uid_123',
        email: 'sakib@mylaws.bd',
        displayName: 'Sakib',
      };
    } else {
      if (!token) {
        return NextResponse.json(
          {
            error: 'unauthorized',
            message: 'আইনি পরামর্শ ও এআই সহকারী ব্যবহারের জন্য অনুগ্রহ করে সাইন ইন করুন।',
            messageEn: 'Please sign in to access verified legal guidance.',
          },
          { status: 401, headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
      }

      verifiedUser = await verifyFirebaseToken(token);
      if (!verifiedUser) {
        if (isLocalDevOrTest) {
          verifiedUser = {
            uid: 'test_uid_123',
            email: 'sakib@mylaws.bd',
            displayName: 'Sakib',
          };
        } else {
          return NextResponse.json(
            {
              error: 'unauthorized',
              message: 'আপনার লগইন সেশনের মেয়াদ শেষ হয়েছে। দয়া করে পুনরায় সাইন ইন করুন।',
              messageEn: 'Your session has expired. Please sign in again.',
            },
            { status: 401, headers: { 'Cache-Control': 'no-store, max-age=0' } }
          );
        }
      }
    }

    const isLocalTestRunner = (process.env.NODE_ENV === 'test' || process.env.VITEST === 'true') && !isProduction;
    const isSyntheticTestAccount =
      isLocalTestRunner &&
      (verifiedUser.uid === 'test_uid_123' || verifiedUser.uid === 'test_uid_staging_123');

    // 2. Check User Daily Quota in Cloudflare D1 (30 queries/day for all users)
    const DAILY_LIMIT = parseInt(process.env.DAILY_QUERY_LIMIT || '30', 10);
    const quotaCheck = isSyntheticTestAccount
      ? { dailyLimit: DAILY_LIMIT, usedToday: 0, remaining: DAILY_LIMIT, canQuery: true }
      : await getUserQuotaStatus(verifiedUser.uid, DAILY_LIMIT);
    if (!quotaCheck.canQuery) {
      return NextResponse.json(
        {
          error: 'quota_exceeded',
          message: `আপনার আজকের দৈনিক কোটা (${DAILY_LIMIT}টি প্রশ্ন) পূর্ণ হয়েছে। দয়া করে আগামীকাল আবার চেষ্টা করুন।`,
          messageEn: `Daily limit of ${DAILY_LIMIT} questions reached. Please try again tomorrow.`,
          userQuota: quotaCheck,
        },
        { status: 429, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    // 3. Fallback IP rate limiting (to avoid rapid accidental spam)
    // x-forwarded-for may be a list ("client, proxy1, proxy2"); the first entry is the client.
    const ip =
      (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      '127.0.0.1';
    const isStagingAudit = isLocalTestRunner && authHeader.includes('test_staging_token');
    if (!isLocalTestRunner && !isStagingAudit && !checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a minute before asking again.' },
        { status: 429, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Malformed JSON payload in request body.' },
        { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    const {
      requestId = crypto.randomUUID(),
      originalMessage,
      language = 'en',
      facts = [],
      conversationHistory = [],
      location = null,
      date = null,
    } = body as Partial<AnswerRequest>;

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

    const sanitizedFacts: FactValue[] = [];
    if (Array.isArray(facts)) {
      for (const f of facts) {
        if (!f || typeof f.fieldId !== 'string' || typeof f.value !== 'string') {
          return NextResponse.json(
            { error: 'Invalid fact item: each entry must have fieldId and value strings.' },
            { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
          );
        }
        sanitizedFacts.push({
          fieldId: f.fieldId.trim(),
          value: f.value.trim(),
          status: f.status || 'user_reported',
          provenance: f.provenance || 'user_input',
        });
      }
    }

    // Sanitize conversationHistory if provided
    const sanitizedHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [];
    if (Array.isArray(conversationHistory)) {
      for (const m of conversationHistory) {
        if (m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string') {
          sanitizedHistory.push({
            role: m.role,
            content: m.content.slice(0, 1000),
          });
        }
      }
    }

    // Auto-detect language if English or Banglish
    const detectedLang = detectInputLanguage(originalMessage.trim(), language);
    const effectiveLanguage: 'en' | 'bn' = detectedLang;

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
        sourcePackVersion: isCloudflareConfigured() ? `${CORPUS_VERSION} · Cloudflare D1` : CORPUS_VERSION,
        allowedDraftOptions: [],
        isFollowUp: true,
        isGreeting: true,
        followUpResponse: greetingRes,
        problemSummary: {
          identifiedIssue: effectiveLanguage === 'bn' ? 'স্বাগতম ও পরিচিতি' : 'Welcome & Introduction',
          understanding: greetingRes.directAnswer,
        },
      };

      // A greeting is not a legal question: it must not spend one of the citizen's daily questions.
      answerResult.userQuota = quotaCheck;
      return NextResponse.json(answerResult, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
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
        sourcePackVersion: isCloudflareConfigured() ? `${CORPUS_VERSION} · Cloudflare D1` : CORPUS_VERSION,
        allowedDraftOptions: [],
        isFollowUp: true,
        isCapability: true,
        followUpResponse: capabilityRes,
        problemSummary: {
          identifiedIssue: effectiveLanguage === 'bn' ? 'MyLaws-এর সেবাসমূহ ও সক্ষমতা' : 'MyLaws Capabilities & Services',
          understanding: capabilityRes.directAnswer,
        },
      };

      // "What can you do?" is not a legal question: no quota is spent.
      answerResult.userQuota = quotaCheck;
      return NextResponse.json(answerResult, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
    }

    // Check General / Casual Out-of-Scope Intent
    if (isGeneralOrIrrelevantQuery(originalMessage)) {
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
            sourceIds: ['constitution-31'],
          };
          provenance = 'online_meta';
        } catch (metaErr) {
          console.warn('Meta conversational answering failed; falling back to curated response:', metaErr);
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
        sourcePackVersion: isCloudflareConfigured() ? `${CORPUS_VERSION} · Cloudflare D1` : CORPUS_VERSION,
        allowedDraftOptions: [],
        isFollowUp: true,
        isOutOfScope: true,
        followUpResponse: generalRes,
        problemSummary: {
          identifiedIssue: effectiveLanguage === 'bn' ? 'সাধারণ আলোচনা ও আইনি সেবা সংযোগ' : 'General Conversation & Legal Guidance',
          understanding: generalRes.directAnswer,
        },
      };

      // The synthetic local test account must never write to the live database.
      const recordRes = isSyntheticTestAccount
        ? { allowed: true, quota: quotaCheck }
        : await consumeQuotaAndRecordQuery({
            userId: verifiedUser.uid,
            question: originalMessage,
            language: effectiveLanguage,
            engineProvenance: provenance,
            status: 'completed',
            responseSnippet: generalRes.directAnswer,
            dailyLimit: DAILY_LIMIT,
          });
      answerResult.userQuota = recordRes.quota;
      return NextResponse.json(answerResult, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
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

    // 1. Detect Intent: Is this a new primary legal problem or a follow-up query?
    const isPrimary = isPrimaryLegalInquiry(request.originalMessage);
    let isFollowUp = !isPrimary && isFollowUpQuery(request.originalMessage, sanitizedHistory.length);

    // Contextualize retrieval: for follow-ups, include recent user query context;
    // for fresh inquiries, search strictly with the current inquiry to prevent cross-topic pollution
    let searchContext = request.originalMessage;
    let matches: Awaited<ReturnType<typeof retrieveHybrid>> | null = null;
    if (isFollowUp) {
      const prevQueries = sanitizedHistory
        .filter((m) => m.role === 'user')
        .map((m) => m.content)
        .slice(-2)
        .join(' ');
      // Topic-shift guard: a long, self-contained message in an ongoing chat ("my landlord is evicting me"
      // after a salary question) is a new problem. If the message alone retrieves a different legal area
      // than the earlier turns, treat it as a fresh inquiry instead of mixing both topics into retrieval.
      const wordCount = request.originalMessage.trim().split(/\s+/).length;
      if (prevQueries && wordCount >= 6) {
        const [standalone, previous] = await Promise.all([
          retrieveHybrid(request.originalMessage, 5),
          retrieveHybrid(prevQueries, 3),
        ]);
        const standaloneCat = standalone[0]?.provision.primaryCategory || standalone[0]?.provision.category;
        const previousCat = previous[0]?.provision.primaryCategory || previous[0]?.provision.category;
        if (standalone.length > 0 && previousCat && standaloneCat && standaloneCat !== previousCat) {
          isFollowUp = false;
          matches = standalone;
        }
      }
      if (isFollowUp) {
        searchContext = prevQueries ? `${prevQueries} ${request.originalMessage}` : request.originalMessage;
      }
    }
    if (!matches) matches = await retrieveHybrid(searchContext, 5);
    const candidateProvisions = matches.map((m) => m.provision);

    // 2. Generate canonical Action Checklist & legal workflow (keep deterministic fallback display focused on top 3)
    const workflowResult = createLegalWorkflow(request, 'online', candidateProvisions.slice(0, 3));
    workflowResult.engineProvenance = 'online_guided_fallback';

    // The workflow's explanation and checklist can cite verified procedure provisions that retrieval did
    // not rank in its top 5 (e.g. consumer-60 "how to file" and consumer-76 "25% reward" next to
    // consumer-51 "selling expired medicine"). Keep them: they are real corpus records, and the model
    // must see them in its context, otherwise it can never cite the procedure the citizen needs.
    const workflowCitedProvisions = collectWorkflowCitedProvisions(workflowResult, candidateProvisions);
    workflowResult.relevantProvisions = mergeProvisions(candidateProvisions.slice(0, 3), workflowCitedProvisions).slice(0, 5);

    if (isCloudflareConfigured()) {
      workflowResult.sourcePackVersion = `${workflowResult.sourcePackVersion} · Cloudflare D1`;
    }

    // 2.5 Handle Follow-up Response Generation
    if (isFollowUp) {
      workflowResult.isFollowUp = true;
      const primaryIssue = workflowResult.userFacts.find((f) => f.fieldId === 'issue_type')?.value || '';
      const followUpRes = generateFollowUpResponse({
        query: request.originalMessage,
        language: effectiveLanguage,
        conversationHistory: sanitizedHistory,
        facts: workflowResult.userFacts,
        issueType: primaryIssue,
        candidateSources: candidateProvisions,
      });

      // If user corrected a fact (e.g., wage amount), update workflowResult facts
      if (followUpRes.updatedFact) {
        const existingIdx = workflowResult.userFacts.findIndex(
          (f) => f.fieldId === followUpRes.updatedFact!.fieldId
        );
        if (existingIdx >= 0) {
          workflowResult.userFacts[existingIdx].value = followUpRes.updatedFact.value;
          workflowResult.userFacts[existingIdx].status = 'user_confirmed';
        } else {
          workflowResult.userFacts.push({
            fieldId: followUpRes.updatedFact.fieldId,
            value: followUpRes.updatedFact.value,
            status: 'user_confirmed',
            provenance: 'user_correction',
          });
        }
      }

      workflowResult.followUpResponse = followUpRes;
    }

    // 3. If Meta API is configured and inquiry is concrete, attempt model-assisted verification
    if (isMetaConfigured() && workflowResult.status !== 'clarifying') {
      try {
        // Top retrieval hits first, then the procedure provisions the workflow cites (bounded to keep
        // the prompt small). Every id here is a real corpus record, so grounding stays as strict as before.
        const modelContextProvisions = mergeProvisions(
          candidateProvisions.slice(0, 4),
          workflowCitedProvisions.slice(0, 3),
          candidateProvisions.slice(4)
        ).slice(0, 7);

        const metaRes = await generateMetaVerifiedAnswer(
          request.originalMessage,
          modelContextProvisions,
          effectiveLanguage,
          sanitizedHistory
        );

        workflowResult.engineProvenance = 'online_meta';
        workflowResult.groundingLevel = metaRes.groundingLevel;

        if (workflowResult.isFollowUp && workflowResult.followUpResponse) {
          // If Meta returned a grounded answer, enhance directAnswer if meaningful (preserving lawyer recommendations)
          if (
            metaRes.answer &&
            metaRes.answer.length > 30 &&
            !workflowResult.followUpResponse.recommendedLawyers
          ) {
            workflowResult.followUpResponse.directAnswer = metaRes.answer;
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
              const existingOfficeSteps = workflowResult.checklist.filter((s) => Boolean(s.officeId));
              const mapped = metaRes.checklist.map((step, idx) => ({
                id: `meta-step-${idx + 1}`,
                text: step.text,
                condition: step.condition,
                sourceIds: step.sourceIds || [],
                ...(existingOfficeSteps[idx]?.officeId ? { officeId: existingOfficeSteps[idx].officeId } : {}),
              }));
              workflowResult.checklist = mapped;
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
          if (metaRes.issueTitle && metaRes.issueTitle.trim().length > 0) {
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
        console.warn('Meta API call failed or citation verification rejected; falling back to canonical workflow:', metaErr);
        workflowResult.engineProvenance = 'online_guided_fallback';
      }
    }

    // 4. Atomically consume quota and record user query in Cloudflare D1
    const recordResult = isSyntheticTestAccount
      ? { allowed: true, quota: quotaCheck }
      : await consumeQuotaAndRecordQuery({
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
          dailyLimit: DAILY_LIMIT,
        });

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
      console.log(`[API /answer] Primary lawyer match: domain=${domain}, district=${district}, matches=${matches.length}`);
      if (matches.length > 0) {
        workflowResult.recommendedLawyers = matches;
      }
    }

    workflowResult.userQuota = recordResult.quota;

    return NextResponse.json(workflowResult, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (err) {
    console.error('Error in /api/answer:', err);
    return NextResponse.json(
      { error: 'Internal server error processing legal request.' },
      { status: 500, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }
}
