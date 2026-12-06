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
export function withEmergencyStep<T extends Pick<AnswerResult, 'checklist'> & Partial<Pick<AnswerResult, 'followUpResponse'>>>(
  result: T,
  message: string,
  language: 'en' | 'bn'
): T {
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
