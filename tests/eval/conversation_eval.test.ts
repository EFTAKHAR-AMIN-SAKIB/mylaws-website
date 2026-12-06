/**
 * Conversation eval: multi-turn chats replayed the way /ask and /api/answer handle them, with no model:
 * each turn gets the history so far (user turns, and the assistant text /ask stores), the facts carried
 * from earlier answers, the same gates (greeting, capability, out of scope), the retrieval plan
 * (follow-up detection, topic-shift guard), the rule-based workflow and the 999 step.
 *
 * "Shown" text is what /ask renders for that turn: for a follow-up reply only the reply (its answer, key
 * points and next step; the checklist is not shown), otherwise the understanding, meaning, checklist and
 * questions. Metrics are written to tests/eval/reports/conversations-<CONV_LABEL|latest>.json.
 *
 *   npx vitest run tests/eval/conversation_eval.test.ts
 */
import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { applyFollowUpReply, planRetrieval, requestForPlan, type ChatTurn } from '../../src/lib/answerRetrieval';
import { createLegalWorkflow } from '../../src/lib/workflow';
import { withEmergencyStep, isImmediateDanger } from '../../src/lib/emergency';
import {
  generateCapabilityResponse,
  generateGeneralConversationalResponse,
  generateGreetingResponse,
  isCapabilityQuery,
  isGeneralOrIrrelevantQuery,
  isGreetingQuery,
} from '../../src/lib/followup';
import { detectInputLanguage, toEnglishNum } from '../../src/lib/text';
import { provisions } from '../../src/data/legal';
import type { AnswerRequest, AnswerResult, FactValue } from '../../src/types/contracts';

interface Turn {
  say: string;
  followUp?: boolean;
  fresh?: boolean;
  emergency?: boolean;
  ids?: string[];
  mention?: string[];
  notMention?: string[];
  correction?: string;
}
interface Conversation {
  id: string;
  category: string;
  lang: 'bn' | 'en' | 'banglish';
  turns: Turn[];
}

const FILE = path.join(__dirname, 'conversations.json');
const CONVERSATIONS: Conversation[] = JSON.parse(fs.readFileSync(FILE, 'utf8')).conversations;
const LABEL = process.env.CONV_LABEL || 'latest';

/** Regression floors (fractions). Set from the measured baseline; only ever raise them. */
// Baseline before the fixes (conversations-before.json): followUpCorrect 0.925, emergency999First 0.25,
// mention 0.615, notMention 0.667, correction 0, notRepeated 0.687.
const FLOORS = {
  followUpCorrect: 0.98,
  topicChangeFresh: 1,
  emergency999First: 1,
  sourcesTop5: 0.95,
  mention: 0.92,
  notMention: 1,
  correction: 1,
  language: 0.99,
  nonEmpty: 1,
  notRepeated: 1,
};

const byIdPrefix = (expected: string, actual: string) =>
  expected.endsWith('*') ? actual.startsWith(expected.slice(0, -1)) : expected === actual;

function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) strings(x, out);
  return out;
}

/** What /ask renders for this turn (see src/app/ask/page.tsx). */
function shown(r: AnswerResult): { text: string; first: string } {
  if (r.isFollowUp && r.followUpResponse) {
    const f = r.followUpResponse;
    const parts = [f.directAnswer, ...strings(f.keyPoints), ...strings(f.suggestedNextStep)].filter(Boolean);
    return { text: parts.join('\n'), first: f.directAnswer || '' };
  }
  const parts: string[] = [];
  if (r.problemSummary?.understanding) parts.push(r.problemSummary.understanding);
  if (r.plainLanguageExplanation?.meaning) parts.push(r.plainLanguageExplanation.meaning);
  if (r.plainLanguageExplanation?.whatToDoNext && !(r.checklist && r.checklist.length > 0)) {
    parts.push(r.plainLanguageExplanation.whatToDoNext);
  }
  for (const s of r.checklist || []) parts.push(s.text);
  for (const q of r.questions || []) parts.push(...strings((q as any).text ?? (q as any).question));
  // The 999 step opens the checklist; it counts as first when the checklist opens with it.
  const first = r.checklist?.[0]?.id === 'emergency-999' ? r.checklist[0].text : r.problemSummary?.understanding || '';
  return { text: parts.join('\n'), first };
}

function banglaShare(text: string): number {
  const letters = text.match(/[\p{L}]/gu) || [];
  if (!letters.length) return 0;
  return letters.filter((ch) => /[ঀ-৿]/.test(ch)).length / letters.length;
}

/** Runs one turn as the route does, without the model. */
async function answerTurn(say: string, history: ChatTurn[], facts: FactValue[], uiLang: 'bn' | 'en', id: string) {
  const lang = detectInputLanguage(say.trim(), uiLang);
  const gate = isGreetingQuery(say)
    ? generateGreetingResponse(lang, say)
    : isCapabilityQuery(say)
      ? generateCapabilityResponse(lang)
      : isGeneralOrIrrelevantQuery(say)
        ? generateGeneralConversationalResponse(say, lang)
        : null;
  if (gate) {
    const result = { isFollowUp: true, followUpResponse: gate, checklist: [], userFacts: facts } as unknown as AnswerResult;
    return { result, isFollowUp: true, topicShift: false, retrieved: [] as string[] };
  }
  const plan = await planRetrieval(say, history);
  const candidates = plan.matches.map((m) => m.provision);
  const request = requestForPlan(
    {
      requestId: id,
      originalMessage: say.trim(),
      language: lang,
      facts,
      conversationHistory: history,
      requestedMode: 'online',
    } as AnswerRequest,
    plan
  );
  const result = createLegalWorkflow(request, 'online', candidates.slice(0, 3));
  if (plan.isFollowUp) applyFollowUpReply(result, say.trim(), lang, history, candidates);
  withEmergencyStep(result, say, lang);
  return { result, isFollowUp: plan.isFollowUp, topicShift: plan.topicShift, retrieved: candidates.map((p) => p.id) };
}

function rate(xs: Array<boolean | undefined>) {
  const v = xs.filter((x): x is boolean => typeof x === 'boolean');
  const hit = v.filter(Boolean).length;
  return { n: v.length, hit, rate: v.length ? Math.round((hit / v.length) * 1000) / 1000 : 0 };
}

interface TurnOutcome {
  conv: string;
  turn: number;
  say: string;
  isFollowUp: boolean;
  followUpCorrect?: boolean;
  fresh?: boolean;
  emergency999First?: boolean;
  idsTop5?: boolean;
  idsCited?: boolean;
  mention?: boolean;
  notMention?: boolean;
  correction?: boolean;
  language: boolean;
  nonEmpty: boolean;
  notRepeated?: boolean;
  words: number;
}

describe('conversation eval', () => {
  it('has 40+ conversations of 3-4 turns over all 7 categories, with the required situations', () => {
    expect(CONVERSATIONS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(CONVERSATIONS.map((c) => c.id)).size).toBe(CONVERSATIONS.length);
    for (const c of CONVERSATIONS) expect(c.turns.length >= 3 && c.turns.length <= 4, c.id).toBe(true);
    expect(new Set(CONVERSATIONS.map((c) => c.category)).size).toBe(7);
    const all = CONVERSATIONS.flatMap((c) => c.turns);
    expect(all.filter((t) => t.fresh).length).toBeGreaterThanOrEqual(5);
    expect(all.filter((t) => t.emergency).length).toBeGreaterThanOrEqual(3);
    expect(all.filter((t) => t.correction).length).toBeGreaterThanOrEqual(2);
    expect(all.filter((t) => /^(?:ok|accha|হ্যাঁ|আর\?|ar\?)$/i.test(t.say.trim())).length).toBeGreaterThanOrEqual(8);
    const ids = new Set(provisions.map((p) => p.id));
    const missing = all.flatMap((t) => t.ids || []).filter((e) => !(e.endsWith('*') ? provisions.some((p) => byIdPrefix(e, p.id)) : ids.has(e)));
    expect(missing).toEqual([]);
  });

  it('conversation metrics stay at or above the floors', async () => {
    const outcomes: TurnOutcome[] = [];
    for (const c of CONVERSATIONS) {
      const uiLang: 'bn' | 'en' = c.lang === 'en' ? 'en' : 'bn';
      const history: ChatTurn[] = [];
      const facts = new Map<string, FactValue>();
      let previousShown = '';
      for (let i = 0; i < c.turns.length; i++) {
        const t = c.turns[i];
        const { result, isFollowUp, retrieved } = await answerTurn(t.say, history, [...facts.values()], uiLang, `${c.id}-${i}`);
        const { text, first } = shown(result);
        const expectFollowUp = i === 0 || t.fresh ? false : t.emergency ? undefined : t.followUp ?? true;
        const share = banglaShare(text);
        const cited = new Set<string>([
          ...(result.explanation || []).flatMap((e) => e.sourceIds || []),
          ...(result.checklist || []).flatMap((s) => s.sourceIds || []),
          ...(result.followUpResponse?.sourceIds || []),
        ]);
        const o: TurnOutcome = {
          conv: c.id,
          turn: i + 1,
          say: t.say,
          isFollowUp,
          followUpCorrect: expectFollowUp === undefined ? undefined : isFollowUp === expectFollowUp,
          language: c.lang === 'en' ? share <= 0.05 : share >= 0.5,
          nonEmpty: text.trim().length > 0,
          words: text.split(/\s+/).filter(Boolean).length,
        };
        if (t.fresh) o.fresh = !isFollowUp;
        if (t.emergency) o.emergency999First = /999|৯৯৯/.test(first.slice(0, 200));
        if (t.ids) {
          o.idsTop5 = t.ids.some((e) => retrieved.slice(0, 5).some((a) => byIdPrefix(e, a)));
          o.idsCited = t.ids.some((e) => [...cited].some((a) => byIdPrefix(e, a)));
        }
        if (t.mention) o.mention = t.mention.every((m) => new RegExp(m, 'iu').test(text.normalize('NFC')));
        if (t.notMention) o.notMention = t.notMention.every((m) => !new RegExp(m, 'iu').test(text.normalize('NFC')));
        if (t.correction) {
          const v = toEnglishNum(result.followUpResponse?.updatedFact?.value || '');
          const nums = v.match(/\d+/g) || [];
          o.correction = nums.length === 1 && nums[0] === t.correction;
        }
        if (i > 0 && expectFollowUp) o.notRepeated = text.trim() !== previousShown.trim();
        outcomes.push(o);

        // What /ask sends with the next turn.
        history.push({ role: 'user', content: t.say });
        history.push({
          role: 'assistant',
          content: result.followUpResponse?.directAnswer || result.plainLanguageExplanation?.meaning || result.problemSummary?.understanding || '',
        });
        for (const f of result.userFacts || []) facts.set(f.fieldId, f);
        previousShown = text;
      }
    }

    const words = outcomes.map((o) => o.words).sort((a, b) => a - b);
    const report = {
      label: LABEL,
      conversations: CONVERSATIONS.length,
      turns: outcomes.length,
      followUpCorrect: rate(outcomes.map((o) => o.followUpCorrect)),
      topicChangeFresh: rate(outcomes.map((o) => o.fresh)),
      emergency999First: rate(outcomes.map((o) => o.emergency999First)),
      sourcesTop5: rate(outcomes.map((o) => o.idsTop5)),
      sourcesCited: rate(outcomes.map((o) => o.idsCited)),
      mention: rate(outcomes.map((o) => o.mention)),
      notMention: rate(outcomes.map((o) => o.notMention)),
      correction: rate(outcomes.map((o) => o.correction)),
      language: rate(outcomes.map((o) => o.language)),
      nonEmpty: rate(outcomes.map((o) => o.nonEmpty)),
      notRepeated: rate(outcomes.map((o) => o.notRepeated)),
      shownWords: {
        avg: Math.round(words.reduce((a, b) => a + b, 0) / words.length),
        median: words[Math.floor(words.length / 2)],
        p90: words[Math.floor(words.length * 0.9)],
      },
      failures: outcomes
        .filter((o) =>
          [o.followUpCorrect, o.fresh, o.emergency999First, o.mention, o.notMention, o.correction, o.language, o.nonEmpty, o.notRepeated].some((x) => x === false)
        )
        .map((o) => ({
          at: `${o.conv}#${o.turn}`,
          failed: Object.entries(o)
            .filter(([k, v]) => v === false && k !== 'isFollowUp')
            .map(([k]) => k),
          isFollowUp: o.isFollowUp,
        })),
    };
    const out = path.join(__dirname, 'reports', `conversations-${LABEL}.json`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(report, null, 1) + '\n', 'utf8');
    console.log(JSON.stringify({ ...report, failures: report.failures.length }, null, 1));

    for (const [k, floor] of Object.entries(FLOORS)) {
      expect((report as any)[k].rate, `${k} (see ${path.basename(out)})`).toBeGreaterThanOrEqual(floor);
    }
  }, 300_000);
});

// Kept for readers of this file: the emergency check above relies on the same detector the route uses.
void isImmediateDanger;
