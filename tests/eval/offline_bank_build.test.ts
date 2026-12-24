/**
 * Builds the app's offline answer bank from the generated answers and the hand-check (opt-in, no model calls):
 *
 *   RUN_BANK_BUILD=true npx vitest run tests/eval/offline_bank_build.test.ts
 *
 * In:  tests/eval/reports/offline_bank_generated.json (online pipeline output, offline_bank_generate.test.ts)
 *      tests/eval/offline_bank_review.json            (hand-check decisions: keep / fix / drop, with notes)
 *      tests/eval/offline_bank_questions.json          (phrasings the app matches against)
 * Out: flutter-app/assets/offline_bank/bank.json       (corpus version + hash, answers, phrasings)
 *      docs/offline_bank_review.csv                    (every answer, for later lawyer review: "pending human review")
 *      tests/eval/reports/offline_bank_build.json      (what was kept or left out, and why)
 *
 * An answer goes into the bank only if the route completed it (not a clarifying question), every cited source
 * is in the corpus and about the same problem (off-topic citations are removed, never added), and the visible
 * text passes the grounding check and every meaning check against what remains. A hand-check "drop" keeps it
 * out; a "fix" replaces text, and the fixed text must pass the same checks. Nothing here relaxes a check.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { CORPUS_VERSION, CORPUS_HASH, provisions } from '@/data/legal';
import { findMeaningProblems, offTopicSourceIds } from '@/lib/meaning';
import { findUngroundedClaims, provisionGroundingText } from '@/lib/grounding';
import { corpusCarryOverProblem } from './offline_bank_migrations';
import { answerLanguageMismatch } from '@/lib/meta';

const RUN = process.env.RUN_BANK_BUILD === 'true';
const ROOT = path.join(__dirname, '..', '..');
const GEN = path.join(__dirname, 'reports', 'offline_bank_generated.json');
const REVIEW = path.join(__dirname, 'offline_bank_review.json');
const QUESTIONS = path.join(__dirname, 'offline_bank_questions.json');
const OUT_BANK = path.join(ROOT, 'flutter-app', 'assets', 'offline_bank', 'bank.json');
const OUT_CSV = path.join(ROOT, 'docs', 'offline_bank_review.csv');
const OUT_REPORT = path.join(__dirname, 'reports', 'offline_bank_build.json');

type Lang = 'bn' | 'en';
interface Turn {
  role: 'user' | 'assistant';
  content: string;
}
interface Gen {
  key: string;
  kind: 'intent' | 'followup';
  intentId?: string;
  flow?: string;
  followUpType?: string;
  lang: Lang;
  question: string;
  history?: Turn[];
  status: string;
  engineProvenance: string;
  understanding: string;
  answer: string;
  checklist: string[];
  sourceIds: string[];
  corpusVersion: string;
  httpStatus: number;
}
interface Review {
  decision: 'keep' | 'fix' | 'drop';
  note: string;
  fixed?: { understanding?: string; answer?: string; checklist?: string[]; dropSourceIds?: string[]; addSourceIds?: string[] };
  /** First 16 hex of sha256(understanding, answer, checklist joined by newlines) of the generated text that was judged. */
  answerHash?: string;
}

const textHash = (e: { understanding: string; answer: string; checklist: string[] }) =>
  crypto.createHash('sha256').update([e.understanding, e.answer, ...e.checklist].join('\n')).digest('hex').slice(0, 16);
export interface BankAnswer {
  understanding: string;
  answer: string;
  checklist: string[];
  sourceIds: string[];
  origin: string; // online_meta (model, all validators) or online_guided_fallback (rule-based workflow text)
  handChecked: boolean;
  humanReview: 'pending human review';
}

const byId = new Map(provisions.map((p) => [p.id, p]));

/** Draft templates the app offers with an answer: the same topic → draft pairs as the rule-based offline guide. */
const DRAFTS: Record<string, string[]> = {
  ...Object.fromEntries(['wages_unpaid', 'termination_no_notice', 'final_dues_after_resign', 'overtime_unpaid', 'maternity_leave', 'workplace_injury', 'minimum_wage'].map((i) => [i, ['dife']])),
  ...Object.fromEntries(['expired_product', 'overcharge_mrp', 'short_weight', 'online_not_delivered', 'wrong_product_online', 'adulterated_food'].map((i) => [i, ['dncrp']])),
  ...Object.fromEntries(['theft_gd', 'lost_phone_nid_gd', 'cyber_blackmail', 'facebook_hacked', 'fake_profile', 'harassing_calls', 'bkash_fraud'].map((i) => [i, ['gd']])),
  cheque_bounce: ['magistrate_court'],
  ...Object.fromEntries(['land_grabbing', 'boundary_dispute', 'forged_deed', 'partition_suit', 'rent_eviction', 'rent_advance_receipt'].map((i) => [i, ['civil_court']])),
  ...Object.fromEntries(['maintenance_wife', 'dower_unpaid', 'child_custody'].map((i) => [i, ['family_court']])),
  birth_certificate_correction: ['birth_registration_correction'],
  nid_correction: ['nid_correction_statement'],
  board_certificate_correction: ['board_certificate_correction'],
  // Wave 1.6: a mismatch is fixed document by document, so each correction draft is offered.
  cross_document_mismatch: ['board_certificate_correction', 'birth_registration_correction', 'nid_correction_statement'],
};

/**
 * The online answer may end with one question back to the citizen. Offline nobody can take the reply,
 * so closing questions are removed. Where the question was whether the workplace is in an EPZ (the
 * labour answers are for workplaces outside EPZs), it becomes a plain statement instead.
 */
export function offlineAnswerText(answer: string, lang: Lang): string {
  const sentences = answer.trim().split(/(?<=[.?!।])\s+/);
  const drop = new Set<number>();
  let epz = false;
  sentences.forEach((s, i) => {
    if (!/[?？]$/.test(s.trim())) return;
    drop.add(i);
    const isEpz = /EPZ|ইপিজেড|রপ্তানি প্রক্রিয়াকরণ অঞ্চল/i.test(s);
    if (isEpz) epz = true;
    // The sentence after it that only makes sense as the question's follow-on ("then the office is
    // different", "knowing this tells…") goes with it.
    const next = sentences[i + 1] || '';
    if ((isEpz && /আলাদা|different/i.test(next)) || /^(?:তাহলে|এটা জানলে|এটি জানলে|That decides|It decides)/i.test(next)) drop.add(i + 1);
  });
  const kept = sentences.filter((_, i) => !drop.has(i));
  if (!kept.length) return answer;
  sentences.length = 0;
  sentences.push(...kept);
  if (epz) {
    sentences.push(
      lang === 'bn'
        ? 'কর্মস্থল EPZ-এর ভেতরে হলে নিয়ম ও অভিযোগের জায়গা আলাদা।'
        : 'If your workplace is inside an EPZ, different rules and a different complaint office apply.',
    );
  }
  return sentences.join(' ');
}

/**
 * Helpline numbers that were wrong when the answers were generated. DIFE lists 16357 on dife.gov.bd and
 * lima.dife.gov.bd (read 2026-12-23); 16104 is on neither. The generated and reviewed texts stay as they were written.
 */
const correctHelpline = (t: string) => t.replace(/16104/g, '16357').replace(/১৬১০৪/g, '১৬৩৫৭');

export function checkAnswer(a: Pick<BankAnswer, 'understanding' | 'answer' | 'checklist' | 'sourceIds'>, question: string, lang: Lang, history: Turn[] = []) {
  const cited = a.sourceIds.map((id) => byId.get(id)).filter(Boolean) as typeof provisions;
  const visible = [a.understanding, a.answer, ...a.checklist].filter(Boolean).join('\n');
  const userTurns = history.filter((t) => t.role === 'user').map((t) => t.content);
  const problems = [
    ...findUngroundedClaims(visible, [...cited.map(provisionGroundingText), question, ...userTurns]).map((c) => `ungrounded ${c.kind}=${c.value}`),
    ...findMeaningProblems({
      answer: visible,
      repetitionText: a.answer,
      question,
      language: lang,
      history: userTurns,
      sources: cited.map((p) => ({ id: p.id, text: provisionGroundingText(p) })),
    }).map((p) => `${p.kind}: ${p.detail}`),
  ];
  // The language check also runs per part and per sentence: a mostly-English answer with a Bangla
  // checklist, or one Bangla sentence inside an English answer, passes a check on the whole text.
  const parts: Array<[string, string]> = [
    ['understanding', a.understanding],
    ...a.answer.split(/(?<=[.?!।])\s+/).map((t, i): [string, string] => [`answer sentence ${i + 1}`, t]),
    ...a.checklist.map((c, i): [string, string] => [`checklist ${i + 1}`, c]),
  ];
  for (const [where, text] of parts) {
    const m = answerLanguageMismatch(text || '', lang);
    if (m) problems.push(`language (${where}): ${m}`);
  }
  if (cited.length === 0) problems.push('no corpus source left');
  return problems;
}

function csvCell(v: unknown): string {
  const s = String(v ?? '').replace(/\r?\n/g, ' / ');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

describe.skipIf(!RUN)('offline bank build', () => {
  it('writes bank.json, the review CSV and the build report', () => {
    const gen = JSON.parse(fs.readFileSync(GEN, 'utf8'));
    const entries: Record<string, Gen> = gen.entries;
    const reviews: Record<string, Review> = fs.existsSync(REVIEW) ? JSON.parse(fs.readFileSync(REVIEW, 'utf8')).reviews : {};
    const q = JSON.parse(fs.readFileSync(QUESTIONS, 'utf8'));

    const report: Array<{ key: string; included: boolean; reasons: string[]; removedSources: string[] }> = [];
    const csv: string[][] = [];

    const build = (e: Gen | undefined, key: string): BankAnswer | null => {
      if (!e) {
        report.push({ key, included: false, reasons: ['not generated'], removedSources: [] });
        return null;
      }
      const reasons: string[] = [];
      // A review applies only to the exact generated text it judged; a regenerated answer is unreviewed again.
      const stale = !!reviews[key] && reviews[key].answerHash !== textHash(e);
      const review = stale ? undefined : reviews[key];
      // An older corpus version is accepted only along a recorded migration that changed none of the cited provisions.
      const carry = corpusCarryOverProblem(e.corpusVersion, CORPUS_VERSION, [...e.sourceIds, ...(review?.fixed?.addSourceIds || [])]);
      if (carry) reasons.push(carry);
      if (e.httpStatus !== 200) reasons.push(`http ${e.httpStatus}`);
      // A hand-checked keep/fix admits an answer the pipeline marked e.g. 'unsupported'; it still has to pass every check below.
      if (e.status !== 'completed' && !(review && review.decision !== 'drop')) reasons.push(`status ${e.status}`);
      if (!e.answer.trim()) reasons.push('empty answer');
      const history = e.history || [];
      const userTurns = history.filter((t) => t.role === 'user').map((t) => t.content);
      let ids = e.sourceIds.filter((id) => byId.has(id));
      const off = new Set([...offTopicSourceIds(e.question, ids, userTurns), ...(review?.fixed?.dropSourceIds || [])]);
      const removed = [...e.sourceIds.filter((id) => !byId.has(id)), ...ids.filter((id) => off.has(id))];
      ids = ids.filter((id) => !off.has(id));
      // Sources a reviewer added because the text relies on them; they must exist and pass the same relevance gate.
      for (const id of review?.fixed?.addSourceIds || []) {
        if (!byId.has(id)) reasons.push(`hand-check added unknown source ${id}`);
        else if (!ids.includes(id)) ids.push(id);
      }
      for (const id of offTopicSourceIds(e.question, ids, userTurns)) {
        if (review?.fixed?.addSourceIds?.includes(id)) reasons.push(`hand-check added off-topic source ${id}`);
      }
      const a: BankAnswer = {
        understanding: correctHelpline(review?.fixed?.understanding ?? e.understanding),
        answer: correctHelpline(offlineAnswerText(review?.fixed?.answer ?? e.answer, e.lang)),
        checklist: (review?.fixed?.checklist ?? e.checklist).map(correctHelpline),
        sourceIds: ids,
        origin: e.engineProvenance,
        handChecked: !!review,
        humanReview: 'pending human review',
      };
      const problems = reasons.length ? [] : checkAnswer(a, e.question, e.lang, history);
      reasons.push(...problems);
      if (review?.decision === 'drop') reasons.push(`hand-check drop: ${review.note}`);
      const included = reasons.length === 0;
      report.push({ key, included, reasons, removedSources: removed });
      csv.push([
        key,
        e.kind,
        e.intentId || `${e.flow}:${e.followUpType}`,
        e.lang,
        e.engineProvenance,
        e.question,
        a.understanding,
        a.answer,
        a.checklist.join(' | '),
        a.sourceIds.join(' '),
        removed.join(' '),
        problems.join(' | ') || 'pass',
        review ? review.decision : stale ? 'not hand-checked (review was for an older answer)' : 'not hand-checked',
        review?.note || '',
        included ? 'in bank' : 'left out',
        'pending human review',
      ]);
      return included ? a : null;
    };

    const intents = q.intents.map((i: any) => {
      const answers: Partial<Record<Lang, BankAnswer>> = {};
      for (const lang of ['bn', 'en'] as Lang[]) {
        const key = `${i.id}:${lang}`;
        const a = build(entries[key], key);
        if (a) answers[lang] = a;
      }
      return {
        id: i.id,
        category: i.category,
        ...(i.flow ? { flow: i.flow } : {}),
        titles: { bn: i.canonical.bn, en: i.canonical.en },
        drafts: DRAFTS[i.id] || [],
        phrases: [i.canonical.bn, i.canonical.en, ...i.questions.bn, ...i.questions.banglish, ...i.questions.en],
        answers,
      };
    });
    const followUpAnswers: Record<string, Partial<Record<Lang, BankAnswer>>> = {};
    for (const flow of q.followUps.flows as string[]) {
      for (const t of q.followUps.types) {
        for (const lang of ['bn', 'en'] as Lang[]) {
          const key = `${flow}:${t.id}:${lang}`;
          const a = build(entries[key], key);
          if (a) (followUpAnswers[`${flow}:${t.id}`] ||= {})[lang] = a;
        }
      }
    }
    const bank = {
      schema: 'mylaws-offline-bank/1',
      corpusVersion: CORPUS_VERSION,
      corpusHash: CORPUS_HASH,
      reviewStatus: 'pending human review',
      notes: [
        'Verified offline answers written by the online pipeline (model + every validator, or its rule-based fallback), rechecked against the corpus with the grounding and meaning checks, partly hand-checked by the developer. Not reviewed by a lawyer: docs/offline_bank_review.csv is the list for that review.',
        'Built by tests/eval/offline_bank_build.test.ts; do not edit by hand.',
      ],
      intents,
      followUps: {
        flows: q.followUps.flows,
        types: q.followUps.types.map((t: any) => ({ id: t.id, phrases: [t.canonical.bn, t.canonical.en, ...t.questions.bn, ...t.questions.banglish, ...t.questions.en] })),
        answers: followUpAnswers,
      },
    };
    fs.writeFileSync(OUT_BANK, JSON.stringify(bank, null, 1) + '\n');

    const header = ['key', 'kind', 'intent_or_flow', 'lang', 'origin', 'question', 'understanding', 'answer', 'checklist', 'sources', 'sources_removed_as_off_topic', 'automatic_checks', 'developer_hand_check', 'hand_check_note', 'bank', 'lawyer_review'];
    fs.writeFileSync(OUT_CSV, '﻿' + [header, ...csv].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n');

    const included = report.filter((r) => r.included).length;
    const summary = {
      corpusVersion: CORPUS_VERSION,
      total: report.length,
      included,
      leftOut: report.length - included,
      handChecked: Object.keys(reviews).length,
      intentsWithBothLanguages: intents.filter((i: any) => i.answers.bn && i.answers.en).length,
      intentsWithNoAnswer: intents.filter((i: any) => !i.answers.bn && !i.answers.en).map((i: any) => i.id),
      report,
    };
    fs.writeFileSync(OUT_REPORT, JSON.stringify(summary, null, 1) + '\n');
    console.log(`[bank-build] ${included}/${report.length} answers in the bank; ${summary.intentsWithBothLanguages} intents in both languages; no answer: ${summary.intentsWithNoAnswer.join(', ') || 'none'}`);
    expect(included).toBeGreaterThan(0);
  });
});
