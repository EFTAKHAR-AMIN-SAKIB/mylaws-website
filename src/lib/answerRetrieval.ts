/**
 * Retrieval planning for /api/answer, shared with the offline eval (scripts/eval_citizen.ts) so the
 * eval measures exactly what the route does: follow-up detection, the topic-shift guard, and the
 * search context. No I/O beyond retrieveHybrid; no user text is logged.
 */
import { retrieveHybrid } from './hybridRetrieval';
import { generateFollowUpResponse, hasFollowUpSignal, hasStrongFollowUpSignal, isFollowUpQuery, isPoliceRefusalText, isPrimaryLegalInquiry } from './followup';
import { retrieveProcedures } from './procedures';
import { readBanglaSpelling } from './banglaSpelling';
import { everydaySources } from './everydayAnswers';
import { parseSectionRequest } from './sectionLookup';
import type { AnswerResult } from '../types/contracts';
import type { Procedure, Provision } from '../data/legal';

export type ChatTurn = { role: 'user' | 'assistant'; content: string };
export type HybridMatches = Awaited<ReturnType<typeof retrieveHybrid>>;

export interface RetrievalPlan {
  isFollowUp: boolean;
  /** true when this message answers a clarifying question from the previous assistant turn */
  isClarificationReply: boolean;
  /** true when a follow-up-looking message was judged to be a new legal area */
  topicShift: boolean;
  searchContext: string;
  matches: HybridMatches;
  /** procedures (roadmap 3.1) resting on the matched provisions; empty until procedures.json has entries */
  procedures: Procedure[];
}

const CLARIFICATION_MESSAGE_RE = /^(?:Additional confirmed details:|অতিরিক্ত নিশ্চিত তথ্য:)/iu;

export function isClarificationMessage(message: string): boolean {
  return CLARIFICATION_MESSAGE_RE.test(message.trim().normalize('NFC'));
}

// Built from NFC strings so composed and decomposed Bangla letters (য়) both match; test NFC text.
const nfcRe = (parts: string[], flags = 'iu') => new RegExp(parts.map((p) => p.normalize('NFC')).join('|'), flags);

/**
 * A message that leans on the previous turn ("and if the police won't take it?", "what about that?").
 * Such a message is a follow-up however few words it has, so the topic-shift guard leaves it alone.
 */
const LEADING_CONTINUATION = nfcRe([
  '^(?:and|but|so|then|what\\s+if|if|ok|okay|accha|acha|ar|aar|tahole|tahle|jodi|kintu)\\b',
  '^(?:it|he|she|they|him|her|this|that|uni|se|o)\\b',
  '^(?:আচ্ছা|আর|যদি|তাহলে|কিন্তু|তো|এখন|ওটা|এটা|সেটা|উনি|সে|ও)',
]);
/** A pronoun pointing back ("what about that?"). Only decisive in a short message: a long one names its own subject. */
const POINTING_BACK = nfcRe([
  '\\b(?:this|that|it|them|eta|eita|oita|seta)\\b',
  'এটা|ওটা|সেটা|এর জন্য|এতে|এক্ষেত্রে',
]);
const POINTING_BACK_MAX_WORDS = 8;

/** The citizen says a new matter is starting ("Also, …", "Another thing, …", "আরেকটা বিষয়, …"). */
const NEW_TOPIC = nfcRe([
  '^(?:also|separately|another\\s+thing|one\\s+more\\s+thing|on\\s+another\\s+matter|apart\\s+from\\s+(?:this|that)|besides|aro\\s+ekta|arekta|onno\\s+ekta)\\b',
  '^(?:আরেকটা|আরও\\s*একটা|আরেক\\s*টা|আলাদা\\s*(?:একটা|বিষয়)|অন্য\\s*একটা|এছাড়া|এ\\s*ছাড়া)',
]);
const NEW_TOPIC_MIN_WORDS = 4;

export function isContinuation(message: string): boolean {
  const m = message.trim().normalize('NFC');
  if (LEADING_CONTINUATION.test(m)) return true;
  return m.split(/\s+/).length <= POINTING_BACK_MAX_WORDS && POINTING_BACK.test(m);
}

export function startsNewTopic(message: string): boolean {
  const m = message.trim().normalize('NFC');
  return m.split(/\s+/).length >= NEW_TOPIC_MIN_WORDS && NEW_TOPIC.test(m);
}

// Police-refusal wording ("থানায় না নেয়") is detected by isPoliceRefusalText in followup.ts.
const POLICE_REFUSAL_EXPANSION = 'police refusal to record fir cr case remedy মামলা গ্রহণ';

/**
 * The request the workflow and the model should answer. After a topic shift ("Also, my landlord…" after
 * a wage question) the earlier history and carried facts belong to the other matter, so they are dropped.
 */
export function requestForPlan<T extends { conversationHistory?: ChatTurn[]; facts?: unknown[] }>(
  request: T,
  plan: Pick<RetrievalPlan, 'topicShift'>
): T {
  return plan.topicShift ? { ...request, conversationHistory: [], facts: [] } : request;
}

/** Keyboard spellings ("জউতুক") as the words they stand for; the request itself when there are none. */
function withReadableSpelling<T extends { originalMessage?: string; conversationHistory?: ChatTurn[] }>(request: T): T {
  const message = request.originalMessage && readBanglaSpelling(request.originalMessage);
  const read = (m: ChatTurn) => (m.role === 'user' ? readBanglaSpelling(m.content) : m.content);
  const history = request.conversationHistory;
  if (message === request.originalMessage && !history?.some((m) => read(m) !== m.content)) return request;
  return { ...request, originalMessage: message, conversationHistory: history?.map((m) => ({ ...m, content: read(m) })) };
}

/**
 * The request the deterministic workflow routes its template on (Wave 0.2): the domain flags read the
 * current message, and earlier user turns only when this message is a true follow-up. One earlier
 * "ফেসবুক হ্যাক" message must not send a later certificate question into the cyber template.
 */
export function requestForWorkflow<T extends { originalMessage?: string; conversationHistory?: ChatTurn[]; facts?: unknown[] }>(
  request: T,
  plan: Pick<RetrievalPlan, 'topicShift' | 'isFollowUp'> & { isClarificationReply?: boolean }
): T {
  const base = withReadableSpelling(requestForPlan(request, plan));
  return plan.isFollowUp || plan.isClarificationReply ? base : { ...base, conversationHistory: [] };
}

/**
 * Turns a workflow result into a follow-up reply (/api/answer step 2.5, shared with the conversation
 * eval): the short follow-up answer, and a corrected fact recorded as the citizen's own.
 */
export function applyFollowUpReply(
  result: AnswerResult,
  message: string,
  language: 'en' | 'bn',
  history: ChatTurn[],
  candidates: Provision[]
): AnswerResult {
  const primaryIssue = result.userFacts.find((f) => f.fieldId === 'issue_type')?.value || '';
  const reply = generateFollowUpResponse({
    query: message,
    language,
    conversationHistory: history,
    facts: result.userFacts,
    issueType: primaryIssue,
    candidateSources: candidates,
  });
  // Never send the same reply twice in a row ("ok" after a question, "where?" after "punishment?" with no
  // fitting fixed text): show the case's full answer and steps instead.
  const lastAssistant = [...history].reverse().find((m) => m.role === 'assistant')?.content || '';
  const same = (a: string, b: string) => a.normalize('NFC').replace(/\s+/g, ' ').trim() === b.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!reply.updatedFact && lastAssistant && same(reply.directAnswer, lastAssistant)) {
    return result;
  }
  result.isFollowUp = true;
  if (reply.updatedFact) {
    const existing = result.userFacts.find((f) => f.fieldId === reply.updatedFact!.fieldId);
    if (existing) {
      existing.value = reply.updatedFact.value;
      existing.status = 'user_confirmed';
    } else {
      result.userFacts.push({
        fieldId: reply.updatedFact.fieldId,
        value: reply.updatedFact.value,
        status: 'user_confirmed',
        provenance: 'user_correction',
      });
    }
  }
  result.followUpResponse = reply;
  return result;
}

export function expandSearchQuery(text: string): string {
  return isPoliceRefusalText(text) ? `${text} ${POLICE_REFUSAL_EXPANSION}` : text;
}

/**
 * When the message is one of the everyday problems, its sections lead what the model reads, so the AI answer and
 * the rule-based answer rest on the same law. Search results follow; a named section always wins.
 */
function leadWithEveryday(message: string, context: string, matches: HybridMatches): HybridMatches {
  if (parseSectionRequest(message)) return matches;
  const lead = everydaySources(message) || everydaySources(context);
  if (!lead) return matches;
  const top = matches[0]?.score ?? 1;
  const led = lead.map((provision) => matches.find((m) => m.provision.id === provision.id) || ({ ...matches[0], provision, score: top } as HybridMatches[number]));
  const ids = new Set(lead.map((p) => p.id));
  return [...led, ...matches.filter((m) => !ids.has(m.provision.id))].slice(0, Math.max(5, matches.length));
}

export async function planRetrieval(
  originalMessage: string,
  history: ChatTurn[],
  options?: { isClarificationReply?: boolean }
): Promise<RetrievalPlan> {
  const message = readBanglaSpelling(originalMessage.trim());
  const isClarificationReply =
    history.length > 0 && (Boolean(options?.isClarificationReply) || isClarificationMessage(message));
  if (isClarificationReply) {
    const prevQueries = history
      .filter((m) => m.role === 'user')
      .map((m) => readBanglaSpelling(m.content))
      .slice(-2)
      .join(' ');
    const searchContext = prevQueries ? `${prevQueries} ${message}` : message;
    const matches = leadWithEveryday(message, searchContext, await retrieveHybrid(expandSearchQuery(searchContext), 5));
    const procedures = retrieveProcedures(searchContext, matches.map((m) => m.provision));
    return {
      isFollowUp: false,
      isClarificationReply: true,
      topicShift: false,
      searchContext,
      matches,
      procedures,
    };
  }

  const isPrimary = isPrimaryLegalInquiry(message);
  let isFollowUp = !isPrimary && isFollowUpQuery(message, history.length);
  let topicShift = false;

  // Fresh inquiries search strictly with the current message, to prevent cross-topic pollution;
  // follow-ups include the recent user turns.
  let searchContext = message;
  let matches: HybridMatches | null = null;
  if (isFollowUp) {
    const prevQueries = history
      .filter((m) => m.role === 'user')
      .map((m) => readBanglaSpelling(m.content))
      .slice(-2)
      .join(' ');
    // Topic-shift guard: a self-contained message in an ongoing chat ("my landlord is evicting me"
    // after a salary question) is a new problem. If the message alone retrieves a different legal area
    // than the earlier turns, treat it as a fresh inquiry instead of mixing both topics into retrieval.
    // A message that explicitly continues the last turn ("and if…", "what about that?") is never a new
    // topic; one that says so ("Also, …", "আরেকটা বিষয়, …") always is. Otherwise: 3-5 words are checked
    // unless they carry any follow-up wording ("কোথায় যাব?"); 6-10 words unless they ask about the case
    // already described (papers, punishment, court, deadline, a refusal, a correction); 11+ always.
    const wordCount = message.split(/\s+/).length;
    const check =
      wordCount >= 11 ||
      (wordCount >= 6 && !hasStrongFollowUpSignal(message)) ||
      (wordCount >= 3 && wordCount < 6 && !hasFollowUpSignal(message));
    if (prevQueries && startsNewTopic(message)) {
      isFollowUp = false;
      topicShift = true;
    } else if (prevQueries && !isContinuation(message) && check) {
      const [standalone, previous] = await Promise.all([
        retrieveHybrid(expandSearchQuery(message), 5),
        retrieveHybrid(prevQueries, 3),
      ]);
      const standaloneCat = standalone[0]?.provision.primaryCategory || standalone[0]?.provision.category;
      const previousCat = previous[0]?.provision.primaryCategory || previous[0]?.provision.category;
      // Wave 0.2: earlier turns that retrieved nothing are no topic to continue, so a long self-contained
      // message (11+ words) that retrieves something on its own is a new topic too.
      const previousFoundNothing = previous.length === 0 && wordCount >= 11;
      if (standalone.length > 0 && (previousFoundNothing || (previousCat && standaloneCat && standaloneCat !== previousCat))) {
        isFollowUp = false;
        topicShift = true;
        matches = standalone;
      }
    }
    if (isFollowUp) {
      searchContext = prevQueries ? `${prevQueries} ${message}` : message;
    }
  }
  if (!matches) matches = await retrieveHybrid(expandSearchQuery(searchContext), 5);
  matches = leadWithEveryday(message, searchContext, matches);
  const procedures = retrieveProcedures(searchContext, matches.map((m) => m.provision));
  return { isFollowUp, isClarificationReply: false, topicShift, searchContext, matches, procedures };
}
