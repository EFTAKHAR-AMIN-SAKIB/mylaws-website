/**
 * The agent's "find the law" tool (server only). It uses the same search and rule-based workflow as /api/answer and
 * no language model, so what comes back is real library records and checked steps.
 */
import { planRetrieval, requestForWorkflow } from '@/lib/answerRetrieval';
import { createLegalWorkflow } from '@/lib/workflow';
import { urgentKind, type UrgentKind } from '@/lib/emergency';
import { detectDraftType, DRAFT_CATALOG } from '@/lib/drafts';
import { provisions as library, type Provision } from '@/data/legal';
import type { AnswerRequest, DocumentType } from '@/types/contracts';

const MAX_SECTIONS = 4;
const MAX_STEPS = 5;

export interface LawForAgent {
  sections: Array<{ law_id: string; law: string; section: string; says: string; be_careful?: string; status?: string }>;
  next_steps: string[];
  application: { type: DocumentType; name: string } | null;
  note: string;
}

export interface FindLawResult {
  /** What the model reads. */
  law: LawForAgent;
  /** The full records, for the section drawer in the browser. */
  provisions: Provision[];
  /** Immediate danger or self-harm in the words searched for. */
  urgent: UrgentKind | null;
}

let byId: Map<string, Provision> | null = null;
const provisionById = (id: string) => (byId ??= new Map(library.map((p) => [p.id, p]))).get(id);
const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max).replace(/\s+\S*$/u, '')}…` : s);

/** The NID card rules also mention lost things and wrong names; they only help someone who has an NID problem. */
const ABOUT_NID = /এনআইডি|পরিচয়\s*পত্র|ভোটার|স্মার্ট\s*কার্ড|\b(?:nid|voter|smart card)\b/iu;

export async function findLaw(problem: string, language: 'bn' | 'en'): Promise<FindLawResult> {
  const plan = await planRetrieval(problem, []);
  const found = plan.matches.map((m) => m.provision);
  const request: AnswerRequest = { requestId: 'agent', originalMessage: problem, language, facts: [], conversationHistory: [] };
  const result = createLegalWorkflow(requestForWorkflow(request, plan), 'online', found.slice(0, 3));
  const outside = Boolean(result.isOutOfScope) || result.status === 'unsupported';

  // As in /api/answer: the sections the checked answer cites, then search results from the same laws.
  const cited = [...(result.explanation || []), ...(result.checklist || [])]
    .flatMap((x) => x.sourceIds || [])
    .map(provisionById)
    .filter((p): p is Provision => Boolean(p));
  const acts = new Set(cited.map((p) => p.actId));
  const related = cited.length ? found.filter((p) => acts.has(p.actId)) : found;
  const nid = ABOUT_NID.test(problem.normalize('NFC'));
  const fits = (p: Provision) => nid || !p.id.startsWith('nid-');
  const provisions = outside ? [] : [...new Map([...cited, ...related.slice(0, 3)].filter(fits).map((p) => [p.id, p])).values()].slice(0, MAX_SECTIONS);

  const type = result.draftOffer?.documentType || detectDraftType(problem);
  const draft = outside ? undefined : DRAFT_CATALOG.find((d) => d.id === type);

  return {
    urgent: urgentKind(problem),
    provisions,
    law: {
      sections: provisions.map((p) => ({
        law_id: p.id,
        law: p.act[language],
        section: p.section,
        says: clip(p.explanation[language], 520),
        ...(p.caution?.[language] ? { be_careful: clip(p.caution[language], 220) } : {}),
        ...(p.legalStatus && p.legalStatus !== 'active' ? { status: p.legalStatus } : {}),
      })),
      next_steps: outside ? [] : (result.checklist || []).slice(0, MAX_STEPS).map((s) => clip(s.text, 260)),
      application: draft ? { type: draft.id, name: language === 'bn' ? draft.titleBn : draft.titleEn } : null,
      note: provisions.length
        ? 'Use only sections that really fit this person. If none fits, say you did not find it.'
        : 'Nothing in the library fits. Do not state any law. Ask for more detail and search again, or suggest the free legal aid helpline 16699.',
    },
  };
}
