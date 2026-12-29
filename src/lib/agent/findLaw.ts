/**
 * The agent's "find the law" tool (server only). It uses the same search and rule-based workflow as /api/answer and
 * no language model, so what comes back is real library records, checked guides and checked steps.
 */
import { isSmallTalk } from '@/lib/everydayAnswers';
import { isGreetingQuery } from '@/lib/followup';
import { planRetrieval, requestForWorkflow, type RetrievalPlan } from '@/lib/answerRetrieval';
import { createLegalWorkflow } from '@/lib/workflow';
import { urgentKind, type UrgentKind } from '@/lib/emergency';
import { detectDraftType, DRAFT_CATALOG } from '@/lib/drafts';
import { parseSectionRequest, provisionsForSection } from '@/lib/sectionLookup';
import { provisions as library, type Procedure, type Provision } from '@/data/legal';
import type { AnswerRequest, DocumentType } from '@/types/contracts';
import type { Guide } from './caseFile';
import { namedSections } from './citations';

const MAX_SECTIONS = 4;
/** With legal words the agent added itself, a few more sections may come back. */
const MAX_WITH_WORDS = 6;
const MAX_STEPS = 5;

export interface LawForAgent {
  sections: Array<{ law_id: string; law: string; section: string; says: string; be_careful?: string; status?: string }>;
  /** The official way to get this done: papers, exact fees, time limits. */
  guide?: {
    title: string;
    papers: string[];
    fees: Array<{ for: string; taka: number | null }>;
    time_limit?: string;
    steps: string[];
    apply_online?: string;
    if_refused?: string;
  };
  next_steps: string[];
  /** What decides which law applies, when the story leaves it open. */
  ask_first?: { question: string; answers?: string[] };
  application: { type: DocumentType; name: string } | null;
  note: string;
}

export interface FindLawResult {
  /** What the model reads. */
  law: LawForAgent;
  /** The full records, for the section drawer in the browser. */
  provisions: Provision[];
  /** The same guide, for the case file. */
  guide: Guide | null;
  /** Immediate danger or self-harm in the words searched for. */
  urgent: UrgentKind | null;
}

let byId: Map<string, Provision> | null = null;
const provisionById = (id: string) => (byId ??= new Map(library.map((p) => [p.id, p]))).get(id);
const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max).replace(/\s+\S*$/u, '')}…` : s);
const unique = (list: Provision[]) => [...new Map(list.map((p) => [p.id, p])).values()];

/** The NID card rules also mention lost things and wrong names; they only help someone who has an NID problem. */
const ABOUT_NID = /এনআইডি|পরিচয়\s*পত্র|ভোটার|স্মার্ট\s*কার্ড|\b(?:nid|voter|smart card)\b/iu;

function guideForModel(p: Procedure, lang: 'bn' | 'en'): NonNullable<LawForAgent['guide']> {
  return {
    title: p.title[lang],
    papers: p.documents.map((d) => d[lang]),
    fees: p.fees.map((f) => ({ for: f.condition[lang], taka: f.amountBdt })),
    ...(p.timeLimit ? { time_limit: p.timeLimit[lang] } : {}),
    steps: p.steps.map((s) => s[lang]),
    ...(p.online ? { apply_online: p.online.url } : {}),
    ...(p.ifRefused ? { if_refused: p.ifRefused[lang] } : {}),
  };
}

const guideForFile = (p: Procedure, lang: 'bn' | 'en'): Guide => ({
  id: p.id,
  title: p.title[lang],
  papers: p.documents.map((d) => d[lang]),
  fees: p.fees.map((f) => ({ for: f.condition[lang], taka: f.amountBdt })),
  limit: p.timeLimit?.[lang] ?? '',
  online: p.online ? { url: p.online.url, label: p.online.label[lang] } : null,
  checked: p.retrievalDate,
});

/**
 * legalWords: the legal name of the matter, when the agent knows it ("যৌন হয়রানি, কর্মক্ষেত্র"). People tell a story in
 * their own words; the story leads, and these words add what it alone would miss.
 */
export async function findLaw(problem: string, language: 'bn' | 'en', legalWords = ''): Promise<FindLawResult> {
  // "১২৩ ধারা" of a named law: that section and nothing else.
  const request = parseSectionRequest(problem);
  const asked = request ? provisionsForSection(request).filter((p) => p.legalStatus !== 'repealed') : [];
  if (request && !asked.length) {
    return {
      urgent: urgentKind(problem),
      provisions: [],
      guide: null,
      law: {
        sections: [],
        next_steps: [],
        application: null,
        note: `Our library does not have section ${request.section} of ${request.actName.en}. Say so plainly and do not guess what it says. ${request.officialUrl ? `The official text is at ${request.officialUrl}.` : ''}`,
      },
    };
  }

  // "Hello, how are you?" shares a word or two with some section, and is about none.
  if (!legalWords.trim() && (isGreetingQuery(problem) || isSmallTalk(problem))) {
    return { urgent: null, provisions: [], guide: null, law: { sections: [], next_steps: [], application: null, note: 'This is not a legal problem yet. Ask what happened.' } };
  }

  const [plan, second]: [RetrievalPlan, RetrievalPlan | null] = await Promise.all([
    planRetrieval(problem, []),
    legalWords.trim() && !request ? planRetrieval(legalWords.trim(), []) : null,
  ]);
  const found = plan.matches.map((m) => m.provision);
  const answer: AnswerRequest = { requestId: 'agent', originalMessage: problem, language, facts: [], conversationHistory: [] };
  const result = createLegalWorkflow(requestForWorkflow(answer, plan), 'online', found.slice(0, 3));
  const outside = !asked.length && !second?.matches.length && (Boolean(result.isOutOfScope) || result.status === 'unsupported');

  // As in /api/answer: the sections the checked answer cites, then search results from the same laws.
  const cited = [...(result.explanation || []), ...(result.checklist || [])]
    .flatMap((x) => x.sourceIds || [])
    .map(provisionById)
    .filter((p): p is Provision => Boolean(p));
  const acts = new Set(cited.map((p) => p.actId));
  const related = cited.length ? found.filter((p) => acts.has(p.actId)) : found;
  const nid = ABOUT_NID.test(`${problem} ${legalWords}`.normalize('NFC'));
  const fits = (p: Provision) => nid || !p.id.startsWith('nid-');
  const first = unique([...cited, ...related.slice(0, 3)].filter(fits)).slice(0, MAX_SECTIONS);
  // A step that names a section ("ধারা ১৫৪") must come with that section, or a right answer looks unchecked.
  const named = (result.checklist || []).slice(0, MAX_STEPS).flatMap((s) => {
    const basis = (s.sourceIds || []).map(provisionById).filter((p): p is Provision => Boolean(p));
    const ids = namedSections(s.text, basis);
    return basis.filter((p) => ids.includes(p.id));
  });
  const more = (second?.matches ?? []).map((m) => m.provision).filter(fits).slice(0, 3);
  const provisions = outside ? [] : asked.length ? asked.slice(0, MAX_SECTIONS) : unique([...first, ...named.filter(fits), ...more]).slice(0, MAX_WITH_WORDS);

  const shown = new Set(provisions.map((p) => p.id));
  const procedure = [...plan.procedures, ...(second?.procedures ?? [])].find((p) => p.legalBasis.some((id) => shown.has(id)));
  const type = result.draftOffer?.documentType || procedure?.draftType || detectDraftType(problem);
  const draft = outside ? undefined : DRAFT_CATALOG.find((d) => d.id === type);
  const question = outside || asked.length ? undefined : result.clarificationQuestions?.[0];

  return {
    urgent: urgentKind(problem),
    provisions,
    guide: procedure ? guideForFile(procedure, language) : null,
    law: {
      sections: provisions.map((p) => ({
        law_id: p.id,
        law: p.act[language],
        section: p.section,
        says: clip(p.explanation[language], 520),
        ...(p.caution?.[language] ? { be_careful: clip(p.caution[language], 220) } : {}),
        ...(p.legalStatus && p.legalStatus !== 'active' ? { status: p.legalStatus } : {}),
      })),
      ...(procedure ? { guide: guideForModel(procedure, language) } : {}),
      next_steps: outside ? [] : (result.checklist || []).slice(0, MAX_STEPS).map((s) => clip(s.text, 260)),
      ...(question ? { ask_first: { question: question.question[language], ...(question.options?.length ? { answers: question.options.map((o) => o.label[language]) } : {}) } } : {}),
      application: draft ? { type: draft.id, name: language === 'bn' ? draft.titleBn : draft.titleEn } : null,
      note: provisions.length
        ? 'Use only sections that really fit this person. If none fits, search again with legal_words. If it still does not fit, say you did not find it.'
        : 'Nothing in the library fits. Do not state any law. Ask for more detail and search again with legal_words, or suggest the free legal aid helpline 16699.',
    },
  };
}
