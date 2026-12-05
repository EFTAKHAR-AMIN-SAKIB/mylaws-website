/**
 * Retrieval planning for /api/answer, shared with the offline eval (scripts/eval_citizen.ts) so the
 * eval measures exactly what the route does: follow-up detection, the topic-shift guard, and the
 * search context. No I/O beyond retrieveHybrid; no user text is logged.
 */
import { retrieveHybrid } from './hybridRetrieval';
import { isFollowUpQuery, isPrimaryLegalInquiry } from './followup';

export type ChatTurn = { role: 'user' | 'assistant'; content: string };
export type HybridMatches = Awaited<ReturnType<typeof retrieveHybrid>>;

export interface RetrievalPlan {
  isFollowUp: boolean;
  /** true when a follow-up-looking message was judged to be a new legal area */
  topicShift: boolean;
  searchContext: string;
  matches: HybridMatches;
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
    // Topic-shift guard: a long, self-contained message in an ongoing chat ("my landlord is evicting me"
    // after a salary question) is a new problem. If the message alone retrieves a different legal area
    // than the earlier turns, treat it as a fresh inquiry instead of mixing both topics into retrieval.
    const wordCount = message.split(/\s+/).length;
    if (prevQueries && wordCount >= 6) {
      const [standalone, previous] = await Promise.all([retrieveHybrid(message, 5), retrieveHybrid(prevQueries, 3)]);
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
  if (!matches) matches = await retrieveHybrid(searchContext, 5);
  return { isFollowUp, topicShift, searchContext, matches };
}
