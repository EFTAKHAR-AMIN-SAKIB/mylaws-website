/**
 * Retrieval planning for /api/answer, shared with the offline eval (scripts/eval_citizen.ts) so the
 * eval measures exactly what the route does: follow-up detection, the topic-shift guard, and the
 * search context. No I/O beyond retrieveHybrid; no user text is logged.
 */
import { retrieveHybrid } from './hybridRetrieval';
import { hasFollowUpSignal, isFollowUpQuery, isPoliceRefusalText, isPrimaryLegalInquiry } from './followup';

export type ChatTurn = { role: 'user' | 'assistant'; content: string };
export type HybridMatches = Awaited<ReturnType<typeof retrieveHybrid>>;

export interface RetrievalPlan {
  isFollowUp: boolean;
  /** true when a follow-up-looking message was judged to be a new legal area */
  topicShift: boolean;
  searchContext: string;
  matches: HybridMatches;
}

// Built from NFC strings so composed and decomposed Bangla letters (য়) both match; test NFC text.
const nfcRe = (parts: string[], flags = 'iu') => new RegExp(parts.map((p) => p.normalize('NFC')).join('|'), flags);

/**
 * A message that leans on the previous turn ("and if the police won't take it?", "what about that?").
 * Such a message is a follow-up however few words it has, so the topic-shift guard leaves it alone.
 */
const LEADING_CONTINUATION = nfcRe([
  '^(?:and|but|so|then|what\\s+if|if|ok|okay|ar|aar|tahole|tahle|jodi|kintu)\\b',
  '^(?:it|he|she|they|him|her|this|that|uni|se|o)\\b',
  '^(?:আর|যদি|তাহলে|কিন্তু|তো|এখন|ওটা|এটা|সেটা|উনি|সে|ও)',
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

export function expandSearchQuery(text: string): string {
  return isPoliceRefusalText(text) ? `${text} ${POLICE_REFUSAL_EXPANSION}` : text;
}

export async function planRetrieval(originalMessage: string, history: ChatTurn[]): Promise<RetrievalPlan> {
  const message = originalMessage.trim();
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
      .map((m) => m.content)
      .slice(-2)
      .join(' ');
    // Topic-shift guard: a self-contained message in an ongoing chat ("my landlord is evicting me"
    // after a salary question) is a new problem. If the message alone retrieves a different legal area
    // than the earlier turns, treat it as a fresh inquiry instead of mixing both topics into retrieval.
    // A message that explicitly continues the last turn ("and if…", "what about that?") is never a new
    // topic; one that says so ("Also, …", "আরেকটা বিষয়, …") always is. Short messages (3-5 words) are
    // checked only when they carry no follow-up wording ("what papers?", "কোথায় যাব?").
    const wordCount = message.split(/\s+/).length;
    if (prevQueries && startsNewTopic(message)) {
      isFollowUp = false;
      topicShift = true;
    } else if (
      prevQueries &&
      !isContinuation(message) &&
      (wordCount >= 6 || (wordCount >= 3 && !hasFollowUpSignal(message)))
    ) {
      const [standalone, previous] = await Promise.all([
        retrieveHybrid(expandSearchQuery(message), 5),
        retrieveHybrid(prevQueries, 3),
      ]);
      const standaloneCat = standalone[0]?.provision.primaryCategory || standalone[0]?.provision.category;
      const previousCat = previous[0]?.provision.primaryCategory || previous[0]?.provision.category;
      if (standalone.length > 0 && previousCat && standaloneCat && standaloneCat !== previousCat) {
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
  return { isFollowUp, topicShift, searchContext, matches };
}
