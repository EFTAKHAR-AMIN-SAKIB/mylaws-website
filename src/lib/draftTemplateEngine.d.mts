// Types for draftTemplateEngine.mjs (plain JavaScript so Node scripts can run it without a build step).

export type DraftCategory = 'court' | 'admin' | 'police' | 'notice';
export type DraftFieldKind = 'text' | 'choice' | 'multichoice';

export interface DraftOption {
  id: string;
  bn: string;
  en: string;
  /** Wording placed in the draft; the label is used when absent. */
  text?: string;
}

export interface DraftFieldDef {
  bn: string;
  en: string;
  kind?: DraftFieldKind;
  multiline?: boolean;
  options?: DraftOption[];
  aliases?: string[];
}

export interface DraftCondition {
  field: string;
  is?: string[];
  isNot?: string[];
  filled?: boolean;
}

export interface DraftTemplateFieldRef {
  key: string;
  required?: boolean;
  bn?: string;
  en?: string;
  default?: string | string[];
  when?: DraftCondition;
}

export type DraftParagraph =
  | string
  | { text: string; when: DraftCondition };

export interface DraftTemplate {
  id: string;
  groups: string[];
  icon: string;
  category: DraftCategory;
  titleBn: string;
  titleEn: string;
  categoryLabelBn: string;
  categoryLabelEn: string;
  recipientDefaultBn: string;
  recipientDefaultEn: string;
  shortDescBn: string;
  shortDescEn: string;
  offerBn: string;
  offerEn: string;
  legalBasis: string[];
  fields: DraftTemplateFieldRef[];
  paragraphs: DraftParagraph[];
}

export interface DraftTemplateCatalog {
  schema: string;
  templatesVersion: string;
  notes?: string[];
  fields: Record<string, DraftFieldDef>;
  templates: DraftTemplate[];
}

export interface DraftFieldSpec {
  key: string;
  required: boolean;
  bn: string;
  en: string;
  kind: DraftFieldKind;
  multiline: boolean;
  options: DraftOption[];
  aliases: string[];
  default?: string | string[];
  when?: DraftCondition;
}

export const DRAFT_TEMPLATES_SCHEMA: string;
export const DRAFT_GROUPS: string[];
export const DRAFT_ICONS: string[];
export function bnNumber(n: number): string;
export function findTemplate(catalog: DraftTemplateCatalog, id: string): DraftTemplate | undefined;
export function templateFields(catalog: DraftTemplateCatalog, id: string): DraftFieldSpec[];
export function isFieldActive(
  catalog: DraftTemplateCatalog,
  id: string,
  fieldKey: string,
  values?: Record<string, string>
): boolean;
export function activeTemplateFields(
  catalog: DraftTemplateCatalog,
  id: string,
  values?: Record<string, string>
): DraftFieldSpec[];
export function renderTemplate(
  catalog: DraftTemplateCatalog,
  id: string,
  values?: Record<string, string>
): { paragraphs: string[]; unresolved: string[] };
export function validateCatalog(
  catalog: unknown,
  options?: { provisionIds?: Set<string> }
): { errors: string[]; warnings: string[] };
