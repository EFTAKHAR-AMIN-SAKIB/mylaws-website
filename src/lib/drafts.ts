import type {
  DocumentType,
  DraftDocument,
  DraftFacts,
} from '@/types/contracts';
import templatesJson from '@/data/drafts/templates.json';
import {
  renderTemplate,
  templateFields,
  activeTemplateFields,
  isFieldActive,
  type DraftTemplateCatalog,
  type DraftFieldSpec,
} from './draftTemplateEngine.mjs';

export { activeTemplateFields, isFieldActive };
import { isSuccessionCertificateQuery } from './queryLexicon';

/**
 * Draft templates live in src/data/drafts/templates.json, the same file the Flutter app is generated from and the
 * over-the-air law pack ships (drafts/templates.json). This module only adapts it to the website's types.
 */
export const DRAFT_TEMPLATES = templatesJson as unknown as DraftTemplateCatalog;
export const DRAFT_TEMPLATES_VERSION: string = DRAFT_TEMPLATES.templatesVersion;

/** The law pack this website's drafts were last checked against (the pack's own version is in the manifest). */
const SOURCE_PACK_VERSION = 'bd-pilot-2026-11-03.2';

export interface DraftTypeMetadata {
  id: DocumentType;
  titleBn: string;
  titleEn: string;
  category: 'court' | 'admin' | 'police' | 'notice';
  categoryLabelBn: string;
  categoryLabelEn: string;
  recipientDefaultBn: string;
  recipientDefaultEn: string;
  shortDescBn: string;
  shortDescEn: string;
}

export const DRAFT_CATALOG: DraftTypeMetadata[] = DRAFT_TEMPLATES.templates.map((t) => ({
  id: t.id as DocumentType,
  titleBn: t.titleBn,
  titleEn: t.titleEn,
  category: t.category,
  categoryLabelBn: t.categoryLabelBn,
  categoryLabelEn: t.categoryLabelEn,
  recipientDefaultBn: t.recipientDefaultBn,
  recipientDefaultEn: t.recipientDefaultEn,
  shortDescBn: t.shortDescBn,
  shortDescEn: t.shortDescEn,
}));

/** Every field any template asks for, labelled "Bangla / English". */
export const draftFieldLabels: Record<string, string> = Object.fromEntries(
  Object.entries(DRAFT_TEMPLATES.fields).map(([key, f]) => [key, `${f.bn} / ${f.en}`])
);

/**
 * Old field ids that saved drafts or callers may still send, mapped to the id the templates use now.
 */
const FIELD_ALIASES: Record<string, string> = Object.fromEntries(
  Object.entries(DRAFT_TEMPLATES.fields).flatMap(([key, f]) => (f.aliases ?? []).map((a) => [a, key]))
);

/**
 * The field [fieldId] fills in a draft of [type]. The template's own field always wins; an old id (chequeDetails, or
 * date on a bail petition) is mapped only when this template has the field it stands for.
 */
export function canonicalDraftFieldKey(fieldId: string, type: DocumentType): string {
  const own = new Set(getDraftFields(type).map((f) => f.key));
  if (own.has(fieldId)) return fieldId;
  const target = FIELD_ALIASES[fieldId];
  return target && own.has(target) ? target : fieldId;
}

/**
 * The values a draft of [type] is filled with. Values saved under the template's own field ids go in first; old ids
 * then fill only what is still blank. Among several values for one field, the first that is not blank is kept.
 */
export function resolveDraftValues(
  type: DocumentType,
  fields: ReadonlyArray<{ fieldId: string; value?: unknown }>
): Record<string, string> {
  const values: Record<string, string> = {};
  const fill = (key: string, value: unknown) => {
    if (typeof value === 'string' && !values[key]?.trim()) values[key] = value;
  };
  const keyed = fields.map((f) => ({ ...f, key: canonicalDraftFieldKey(f.fieldId, type) }));
  for (const f of keyed) if (f.key === f.fieldId) fill(f.key, f.value);
  for (const f of keyed) if (f.key !== f.fieldId) fill(f.key, f.value);
  return values;
}

/** The form fields of a draft type in order, with labels, kinds and options (choice fields). */
export function getDraftFields(type: DocumentType): DraftFieldSpec[] {
  return templateFields(DRAFT_TEMPLATES, type);
}

/** The active form fields of a draft type for [values] (hides conditional fields that do not apply). */
export function getActiveDraftFields(type: DocumentType, values: Record<string, string> = {}): DraftFieldSpec[] {
  return activeTemplateFields(DRAFT_TEMPLATES, type, values);
}

export function getRequiredFields(type: DocumentType): string[] {
  return getDraftFields(type)
    .filter((f) => f.required)
    .map((f) => f.key);
}

export function getActiveRequiredFields(type: DocumentType, values: Record<string, string> = {}): string[] {
  return getActiveDraftFields(type, values)
    .filter((f) => f.required)
    .map((f) => f.key);
}

export function getDraftTitle(type: DocumentType): string {
  const found = DRAFT_CATALOG.find((d) => d.id === type);
  return found ? found.titleBn : 'আইনি দরখাস্ত বা অভিযোগ খসড়া';
}

export function getDefaultRecipient(type: DocumentType): string {
  const found = DRAFT_CATALOG.find((d) => d.id === type);
  return found ? found.recipientDefaultBn : 'ভারপ্রাপ্ত কর্মকর্তা / সংশ্লিষ্ট সরকারি কর্তৃপক্ষ';
}

/**
 * Intelligently analyzes any checklist step or user query to detect
 * which specific legal draft type is required.
 */
export function detectDraftType(stepOrQueryText: string, issueTitle?: string): DocumentType | undefined {
  const text = `${stepOrQueryText} ${issueTitle || ''}`.toLowerCase();
  const nfcText = text.normalize('NFC');
  const correctionWord =
    /সংশোধন|ভুল|বানান|শুদ্ধ|হালনাগাদ|পরিবর্তন|মিল\s*নেই|একই\s*ব্যক্তি|এক\s*ও\s*অভিন্ন|\b(?:correct\w*|wrong|mistake\w*|error|mismatch\w*|misspel\w*|spelt|spelled|same\s+person|fix|songshodh\w*|shongshodh\w*|sangshodh\w*|vul|bhul|thik)\b/u;
  const lostOrStolen = /হারিয়ে|হারানো|চুরি|ছিনতাই|দ্বিনকল|ডুপ্লিকেট|\b(?:lost|stolen|theft|snatch\w*|duplicate|hariye\w*|harano)\b/u;

  // 00. Explicit request for a name-correction affidavit format (Notary Public / First Class Magistrate)
  if (
    /হলফনামা|এফিডেভিট|\baffidavit\b/u.test(nfcText) &&
    correctionWord.test(nfcText) &&
    /ফরম্যাট|নমুনা|খসড়া|খসড়া|লিখব|তৈরি|বানা|\b(?:format|sample|template|draft|write|prepare)\b/u.test(nfcText)
  ) {
    return 'affidavit_name_correction';
  }

  // 0a. Education Board certificate correction (Ordinance 1961 ss. 18 & 39): JSC/JDC/SSC/HSC/marksheet/admit card
  // plus a correction word (excluding lost/duplicate requests).
  if (
    /এসএসসি|এইচএসসি|জেএসসি|জেডিসি|দাখিল\s*(?:পরীক্ষা|সনদ|সার্টিফিকেট|মার্কশিট|বোর্ড|ও\s*আলিম)|আলিম\s*(?:পরীক্ষা|সনদ|সার্টিফিকেট|মার্কশিট|বোর্ড)|শিক্ষা\s*বোর্ড|বোর্ড\s*(?:সনদ|সার্টিফিকেট)|মার্কশিট|রেজিস্ট্রেশন\s*কার্ড|অ্যাডমিট\s*কার্ড|এডমিট\s*কার্ড|পরীক্ষার\s*সনদ|\b(?:ssc|hsc|jsc|jdc|dakhil|alim|bise|education\s+board|board\s+certificate|mark\s*sheet|admit\s+card|exam\w*\s+certificate|academic\s+certificate)\b/u.test(nfcText) &&
    correctionWord.test(nfcText) &&
    !lostOrStolen.test(nfcText)
  ) {
    return 'board_certificate_correction';
  }

  // 0. Birth registration correction (Birth and Death Registration Act 2004 s.15): the birth record and a
  // correction word, as in the app (draft_context.dart).
  if (
    /জন্ম\s*নিবন্ধন|জন্মনিবন্ধন|জন্ম\s*সনদ|জন্ম\s*সার্টিফিকেট|বার্থ\s*সার্টিফিকেট|birth\s*(?:certificate|registration)|bdris|jonmo\s*nibondhon/u.test(nfcText) &&
    /সংশোধন|ভুল|শুদ্ধ|correct|wrong|mistake|error|songshodhon|shongshodhon|vul\b|bhul\b/u.test(nfcText)
  ) {
    return 'birth_registration_correction';
  }

  // 0b. NID correction statement (National Identity Registration Act 2010 s.8): an NID subject and a
  // correction word, excluding lost/stolen card queries (which belong to police GD / online reissue).
  if (
    /এনআইডি|জাতীয়\s*পরিচয়\s*পত্র|জাতীয়\s*পরিচয়পত্র|ভোটার\s*আইডি|স্মার্ট\s*কার্ড|\b(?:nid|nidw|national\s+id\w*|voter\s+id|smart\s+card)\b/u.test(nfcText) &&
    /সংশোধন|ভুল|শুদ্ধ|হালনাগাদ|পরিবর্তন|মিল\s*নেই|\b(?:correct\w*|wrong|mistake\w*|error|mismatch\w*|misspel\w*|songshodh\w*|shongshodh\w*|vul|bhul)\b/u.test(nfcText) &&
    !/হারিয়ে|হারানো|চুরি|ছিনতাই|\b(?:lost|stolen|theft|snatch\w*|hariye\w*|harano)\b/u.test(nfcText)
  ) {
    return 'nid_correction_statement';
  }

  // 0c. Name-correction affidavit (Notary Public / First Class Magistrate — format only).
  if (
    /হলফনামা|এফিডেভিট|নোটারি|\b(?:affidavit|notary)\b/u.test(nfcText) &&
    correctionWord.test(nfcText)
  ) {
    return 'affidavit_name_correction';
  }

  // 1. Domestic Violence Protection & Relief
  if (
    /পারিবারিক\s*সহিংসতা|সুরক্ষা\s*আদেশ|বউ\s*নির্যাতন|স্ত্রীর\s*উপর\s*অত্যাচার|domestic\s*violence|protection\s*order|ধারা\s*১৪|ধারা\s*১৬/u.test(text)
  ) {
    return 'domestic_violence';
  }

  // 2. Family Maintenance & Dower
  if (
    /দেনমোহর|ভরণপোষণ|খোরপোশ|পারিবারিক\s*আদালত|maintenance|dower|mahr|nikahnama/u.test(text)
  ) {
    return 'family_maintenance';
  }

  // 2b. Succession certificate (Succession Act 1925 Part X): heirs collecting a deceased person's bank money,
  // savings certificates or shares through the District Judge. Land (mutation) stays with land_mutation.
  if (
    isSuccessionCertificateQuery(nfcText) &&
    !/নামজারি|মিউটেশন|খতিয়ান|জমি|জমাভাগ|\b(?:mutation|namjari|khatian|land|jomi)\b/u.test(nfcText)
  ) {
    return 'succession_certificate_petition';
  }

  // 3. Land Mutation & Succession
  if (
    /নামজারি|মিউটেশন|উত্তরাধিকার|ওয়ারিশ|ওয়ারিশান|খতিয়ান\s*হালনাগাদ|জমাভাগ|mutation|inheritance|khatian/u.test(text)
  ) {
    return 'land_mutation';
  }

  // 4. Land Topsoil Cutting / Dredging Complaint
  if (
    /মাটি\s*কাটা|ড্রেজার|টপসয়েল|টপ\s*সয়েল|ভূমি\s*অপরাধ|topsoil|dredg|sand\s*filling/u.test(text)
  ) {
    return 'land_crime_complaint';
  }

  // 5. Land Possession Recovery (SRA 9)
  if (
    /দখল\s*উদ্ধার|দখলচ্যুতি|বেদখল|জোরপূর্বক\s*উচ্ছেদ|ধারা\s*৯|dispossess|recovery\s*of\s*possession/u.test(text)
  ) {
    return 'possession_recovery';
  }

  // 6. Cheque Dishonour Notice (NI Act 138)
  if (
    /চেক\s*ডিজঅনার|চেক\s*বাউন্স|১৩৮\s*ধারা|cheque\s*dishonou?r|dishonou?red\s*cheque/u.test(text)
  ) {
    return 'cheque_dishonour';
  }

  // 7. Bail Application
  if (
    /জামিনের\s*আবেদন|জামিন\s*প্রার্থনা|ম্যাজিস্ট্রেটে\s*জামিন|bail\s*petition|regular\s*bail/u.test(text)
  ) {
    return 'bail_petition';
  }

  // 8. Consumer Rights Complaint
  if (
    /ভোক্তা\s*অধিকার|ডিএনসিআরপি|ভেজাল|মেয়াদোত্তীর্ণ|dncrp|consumer\s*rights|short\s*weight/u.test(text)
  ) {
    return 'dncrp';
  }

  // 9. Labour / DIFE Wage Complaint
  if (
    /বকেয়া\s*বেতন|বকেয়া\s*মজুরি|ডিআইএফই|শ্রম\s*অধিদপ্তর|unpaid\s*salary|unpaid\s*wages|dife/u.test(text)
  ) {
    return 'dife';
  }

  // 10. Police General Diary (GD)
  if (
    /সাধারণ\s*ডায়েরি|জিডি|থানায়\s*অভিযোগ|থানায়\s*জানিয়ে|নিরাপত্তা\s*সংরক্ষণ|general\s*diary|\bgd\b|police\s*gd/u.test(text)
  ) {
    return 'gd';
  }

  // A bare "court application" mention used to fall back to the domestic violence petition, which offered a
  // protection-order draft for unrelated cases. With no clear subject, no draft is offered.
  if (/থানায়\s*অভিযোগ|লিখিত\s*অভিযোগ/u.test(text)) {
    return 'gd';
  }

  return undefined;
}


export function prepareDraftDocument(
  type: DocumentType,
  facts: DraftFacts,
  id: string = crypto.randomUUID()
): DraftDocument {
  const supplied = resolveDraftValues(type, facts.fields);
  // A question that does not apply (the IMEI after switching to a threat GD, say) must leave no trace in the draft.
  const active = new Set(getActiveDraftFields(type, supplied).map((f) => f.key));
  const own = new Set(getDraftFields(type).map((f) => f.key));
  const values = Object.fromEntries(Object.entries(supplied).filter(([k]) => active.has(k) || !own.has(k)));

  const { paragraphs, unresolved } = renderTemplate(DRAFT_TEMPLATES, type, values);
  const recipientField = getDraftFields(type).some((f) => f.key === 'recipient');
  const given = (k: string) => {
    const v = values[k]?.trim();
    return v && !v.startsWith('[') ? v : '';
  };
  // The person or office the draft is addressed to: the recipient field, or for a notice the respondent.
  const recipient = recipientField ? given('recipient') : given('respondent');

  return {
    id,
    templateId: `${type}-application-v3`,
    templateVersion: DRAFT_TEMPLATES_VERSION,
    type,
    facts,
    recipient: recipient || `[${getDefaultRecipient(type)} যাচাই করে লিখুন]`,
    paragraphs,
    unresolvedPlaceholders: unresolved,
    reviewStatus: unresolved.length === 0 ? 'needs_review' : 'incomplete',
    sourcePackVersion: SOURCE_PACK_VERSION,
    exportStatus: 'never_exported',
  };
}

export function assembleDraftPlainText(
  doc: DraftDocument,
  reviewed: boolean,
  customBody?: string
): string {
  const headerNotice = 'খসড়া — জমা দেওয়ার আগে তথ্য যাচাই করুন\n';
  const hasPlaceholders = doc.unresolvedPlaceholders.length > 0 || (customBody ? customBody.includes('[') : false);
  const statusLabel =
    hasPlaceholders || !reviewed
      ? 'অসম্পূর্ণ খসড়া\n\n'
      : 'যাচাই করা খসড়া\n\n';

  const body = customBody || doc.paragraphs.join('\n\n');
  const footerLegalDisclaimer =
    '\n\n----------------------------------------\n' +
    'সতর্কতা: এটি MyLaws দ্বারা প্রস্তুতকৃত একটি খসড়া আইনি কাঠামো। এটি আদালত কর্তৃক গৃহীত কোনো চূড়ান্ত ডিক্রি বা অফিশিয়াল দালিলিক সমন নয়। ' +
    'দাখিলের পূর্বে প্রয়োজনীয় কোর্ট ফি, এখতিয়ার ও তথ্যসমূহ বিজ্ঞ আইনজীবী বা সংশ্লিষ্ট দপ্তরে যাচাই করিয়া লইবেন।';

  return headerNotice + statusLabel + body + footerLegalDisclaimer;
}
