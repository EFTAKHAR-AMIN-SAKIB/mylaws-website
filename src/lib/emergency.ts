/**
 * Immediate danger: when a citizen describes danger happening now (an attack, a break-in, a kidnapping,
 * a fire), the first thing they read must be to call 999, before any legal explanation.
 *
 * The step is worded conditionally ("if you or anyone else is in danger right now"), so it never states
 * a fact the citizen did not say. 999 is a verified helpline (src/lib/grounding.ts).
 */
import type { AnswerResult, ChecklistStep } from '../types/contracts';

/** Danger words that only matter together with "now" (an old beating is not an emergency). */
const DANGER =
  /\b(beat\w*|attack\w*|kill\w*|hit(?:ting)?|hurt\w*|break\w*\s+in(?:to)?|breaking|follow\w*|knife|gun|weapon|fire|threat\w*|stab\w*|marte|marche|mere|khun)\b|মারতে|মারছে|মেরে|খুন|ছুরি|অস্ত্র|আগুন|হামলা|হুমকি|পেটাচ্ছে/i;
const NOW = /\b(right\s+now|now|at\s+the\s+moment|tonight|currently|ekhon\w*|ekhuni)\b|এখনই|এখন|এই\s*মুহূর্তে|এই\s*মুহূর্তে|আজ\s*রাতে/i;
/** On their own these describe an emergency. */
const ALWAYS =
  /\b(kidnap\w*|abduct\w*|on\s+fire|trapped|bleeding|unconscious|going\s+to\s+kill|scared\s+(?:he|she|they)\s+will\s+(?:attack|hurt|kill))\b|অপহরণ|আগুন\s*লেগেছে|আটকা\s*পড়েছে|আটকা\s*পড়েছে|রক্ত\s*ঝরছে|বাঁচান|বাঁচাও|\bbachao\b|\bbachan\b/i;

export function isImmediateDanger(text: string): boolean {
  return ALWAYS.test(text) || (NOW.test(text) && DANGER.test(text));
}

/**
 * Thoughts of suicide or self-harm, in English, Bangla or Banglish. A false positive only adds a caring
 * line and the 999 step; a miss leaves a person in crisis reading about dower law (audit 2026-12-21).
 */
const SELF_HARM =
  /\b(suicid\w*|kill(?:ing)?\s+my\s*self|end(?:ing)?\s+(?:my|this)\s+life|take\s+my\s+(?:own\s+)?life|want\s+to\s+die|wanna\s+die|don'?t\s+want\s+to\s+(?:live|be\s+alive)|no\s+reason\s+to\s+live|hurt(?:ing)?\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|atto?ho(?:t|tt)a|atmo?ho(?:t|tt)a|attohoton|more\s+jete\s+chai|mor(?:e|te)\s+jabo|morte\s+chai|bachte\s+chai\s*na|nijeke\s+(?:shesh|mere)\s+(?:kore|felbo|dibo))\b|আত্মহত্যা|আত্মহনন|মরে\s*যেতে\s*চাই|মরতে\s*চাই|মরে\s*যাব|বাঁচতে\s*চাই\s*না|বাঁচার\s*ইচ্ছা\s*নেই|নিজেকে\s*(?:শেষ|মেরে)\s*(?:করে|ফেল)|গলায়\s*দড়ি|বিষ\s*খে(?:য়ে|তে|ব)/i;

export function isSelfHarmRisk(text: string): boolean {
  return SELF_HARM.test(text.normalize('NFC'));
}

export type UrgentKind = 'self_harm' | 'danger';

/** What kind of urgent help a message calls for, or null. Self-harm first: its wording is the more careful one. */
export function urgentKind(text: string): UrgentKind | null {
  if (isSelfHarmRisk(text)) return 'self_harm';
  return isImmediateDanger(text) ? 'danger' : null;
}

/** Opening words for a person who may be thinking of self-harm: care first, then 999, then the law. */
export function selfHarmNotice(language: 'en' | 'bn'): string {
  return language === 'bn'
    ? `${urgentGuidance('self_harm', 'bn')} আপনার সমস্যার আইনি প্রতিকারও আছে, নিচে ধাপে ধাপে দেওয়া হলো।`
    : `${urgentGuidance('self_harm', 'en')} There are also legal remedies for your problem, set out step by step below.`;
}

/**
 * The urgent help on its own, with no legal steps after it. Shown as soon as an urgent message is sent, and the
 * whole reply when the sender cannot be answered now (not signed in, or over a limit).
 */
export function urgentGuidance(kind: UrgentKind, language: 'en' | 'bn'): string {
  if (kind === 'self_harm') {
    return language === 'bn'
      ? 'আপনি যা বলছেন তা শুনে খুব খারাপ লাগছে। আপনি যদি নিজের ক্ষতি করার কথা ভাবছেন বা এই মুহূর্তে বিপদে থাকেন, এখনই ৯৯৯ নম্বরে ফোন করুন, অথবা কাছের কোনো বিশ্বস্ত মানুষকে এখনই পাশে থাকতে বলুন। আপনি একা নন।'
      : "I'm really sorry you are going through this. If you are thinking of harming yourself or are in danger right now, please call 999 now, or ask someone you trust to stay with you. You are not alone.";
  }
  return language === 'bn'
    ? 'আপনি বা অন্য কেউ এই মুহূর্তে বিপদে থাকলে এখনই ৯৯৯ নম্বরে (জাতীয় জরুরি সেবা) ফোন করুন। সম্ভব হলে নিরাপদ জায়গায় সরে যান।'
    : 'If you or anyone else is in danger right now, call 999 (National Emergency Service). Move to a safe place if you can.';
}

export function selfHarmStep(language: 'en' | 'bn'): ChecklistStep {
  return {
    id: 'emergency-self-harm',
    text:
      language === 'bn'
        ? 'নিজের ক্ষতি করার চিন্তা এলে এখনই ৯৯৯ নম্বরে ফোন করুন বা কাছের কোনো বিশ্বস্ত মানুষের সাথে কথা বলুন। একা থাকবেন না।'
        : 'If you are thinking of harming yourself, call 999 now or talk to someone you trust. Do not stay alone.',
    sourceIds: [],
  };
}

/** Puts the caring notice before any answer text, once. */
function prefixOnce(text: string | undefined, notice: string): string | undefined {
  if (!text) return text;
  return text.startsWith(notice) ? text : `${notice}\n\n${text}`;
}

export function emergencyStep(language: 'en' | 'bn'): ChecklistStep {
  return {
    id: 'emergency-999',
    text:
      language === 'bn'
        ? 'আপনি বা অন্য কেউ এই মুহূর্তে বিপদে থাকলে সবার আগে ৯৯৯ নম্বরে (জাতীয় জরুরি সেবা) ফোন করুন। নিরাপদ জায়গায় সরে যান, তারপর নিচের ধাপগুলো দেখুন।'
        : 'If you or anyone else is in danger right now, call 999 (National Emergency Service) before anything else. Move to a safe place, then follow the steps below.',
    sourceIds: [],
  };
}

/**
 * Puts the 999 step first when the message describes immediate danger and the checklist does not
 * already open with it. A follow-up reply is shown without the checklist (/ask and the app render only
 * the reply), so its answer opens with the same 999 sentence. Safe to call more than once (e.g. after a
 * model rewrote the checklist or the reply).
 */
export function withEmergencyStep<
  T extends Pick<AnswerResult, 'checklist'> &
    Partial<Pick<AnswerResult, 'followUpResponse' | 'plainLanguageExplanation' | 'problemSummary'>>,
>(result: T, message: string, language: 'en' | 'bn'): T {
  if (isSelfHarmRisk(message)) {
    const notice = selfHarmNotice(language);
    const step = selfHarmStep(language);
    const rest = (result.checklist || []).filter((s) => s.id !== step.id);
    result.checklist = [step, ...rest];
    if (result.followUpResponse) {
      result.followUpResponse.directAnswer = prefixOnce(result.followUpResponse.directAnswer, notice) || notice;
    }
    if (result.plainLanguageExplanation) {
      result.plainLanguageExplanation.meaning = prefixOnce(result.plainLanguageExplanation.meaning, notice) || notice;
    }
    if (result.problemSummary) {
      result.problemSummary.understanding = prefixOnce(result.problemSummary.understanding, notice) || notice;
    }
    return result;
  }
  if (!isImmediateDanger(message)) return result;
  const step = emergencyStep(language);
  const checklist = result.checklist || [];
  if (checklist[0]?.id !== 'emergency-999') {
    result.checklist = [step, ...checklist.filter((s) => s.id !== 'emergency-999')];
  }
  const reply = result.followUpResponse;
  if (reply && !reply.directAnswer.startsWith(step.text)) {
    reply.directAnswer = `${step.text}\n\n${reply.directAnswer}`;
  }
  return result;
}
