import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { validateProcedures } from './validate_procedures.mjs';

function sha256(text) {
  return crypto.createHash('sha256').update(text || '', 'utf8').digest('hex');
}

function computeHash(p) {
  const payload = [
    p.id,
    p.actId,
    p.sectionNumber,
    p.originalText,
    p.originalLanguage,
    p.plainExplanation?.bn,
    p.plainExplanation?.en,
    p.caution?.bn,
    p.caution?.en,
    p.sourceUrl,
    p.effectiveDate,
    p.legalStatus,
    // The digest is what the model reads; a digest change is a corpus change the app must pick up.
    p.modelDigest ? JSON.stringify(p.modelDigest, Object.keys(p.modelDigest).sort()) : '',
  ].join('|');
  return sha256(payload);
}

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const proceduresPath = path.join(workspaceDir, 'src/data/corpus/procedures.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const provisions = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
// Roadmap 3.1: procedures (a government or court service, step by step). Optional until wave 1 fills it.
const procedures = fs.existsSync(proceduresPath) ? JSON.parse(fs.readFileSync(proceduresPath, 'utf8')) : [];

const actMap = new Map();
for (const a of acts) {
  actMap.set(a.id, a);
}

function truncateSentence(text, maxLen = 320) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastStop = Math.max(sliced.lastIndexOf('।'), sliced.lastIndexOf('.'));
  if (lastStop > maxLen * 0.5) return sliced.slice(0, lastStop + 1).trim();
  return sliced.trim() + '…';
}

const VALID_CATEGORIES = new Set(['work', 'threats', 'digital', 'consumer', 'land', 'family', 'rights']);

function normalizeCategories(p, act) {
  const raw = Array.isArray(p.categories) && p.categories.length > 0
    ? p.categories
    : [p.primaryCategory || p.category || act?.categories?.[0] || 'rights'];
  const mapped = raw
    .map((c) => (c === 'crime' ? 'threats' : c))
    .filter((c) => VALID_CATEGORIES.has(c));
  return mapped.length > 0 ? [...new Set(mapped)] : ['rights'];
}

function inferPrimaryCategory(p, act) {
  if (p.primaryCategory && VALID_CATEGORIES.has(p.primaryCategory)) return p.primaryCategory;
  const cats = normalizeCategories(p, act);
  return cats[0];
}

function inferApplicableScope(p) {
  if (p.applicableScope) return p.applicableScope;
  if (p.legalStatus === 'repealed') return 'repealed_reference';
  if (p.actId === 'act_constitution_1972') return 'against_state_writ';
  if (
    p.actId === 'act_consumer_2009' ||
    p.actId === 'act_food_safety_2013' ||
    p.actId === 'act_bsti_2018' ||
    p.actId === 'act_rti_2009' ||
    p.actId === 'act_digital_commerce_2021' ||
    p.actId === 'act_btrc_directives' ||
    p.actId === 'act_environment_1995' ||
    p.actId === 'act_drugs_cosmetics_2023' ||
    p.actId === 'act_microcredit_2006' ||
    p.actId === 'act_nid_2010' ||
    p.actId === 'act_income_tax_2023' ||
    p.actId === 'act_building_construction_1952' ||
    p.actId === 'act_disability_rights_2013' ||
    p.actId === 'act_union_parishad_2009' ||
    p.actId === 'act_city_corporation_2009' ||
    p.actId === 'act_vat_2012' ||
    p.actId === 'act_bank_company_1991' ||
    p.actId === 'act_deposit_protection_2026' ||
    p.actId === 'act_insurance_2010' ||
    p.actId === 'act_pourashava_2009' ||
    p.actId === 'act_public_service_2018' ||
    p.actId === 'act_nhrc_2026' ||
    p.actId === 'act_personal_data_protection_2026' ||
    p.actId === 'act_customs_2023' ||
    p.actId === 'act_cooperative_2001' ||
    p.actId === 'act_agricultural_land_protection_2026' ||
    p.actId === 'act_private_clinics_1982' ||
    p.actId === 'act_tobacco_control_2005' ||
    p.actId === 'act_sexual_harassment_guidelines_2009' ||
    p.actId === 'act_mobile_court_2009' ||
    p.actId === 'act_fire_prevention_2003'
  ) {
    return 'administrative_complaint';
  }
  if (
    p.actId === 'act_penal_code_1860' ||
    p.actId === 'act_crpc_1898' ||
    p.actId === 'act_pornography_2012' ||
    p.actId === 'act_nari_o_shishu_2000' ||
    p.actId === 'act_arms_1878' ||
    p.actId === 'act_narcotics_2018' ||
    p.actId === 'act_torture_prevention_2013' ||
    p.actId === 'act_land_crime_2023' ||
    p.actId === 'act_cyber_protection_2026' ||
    p.actId === 'act_road_transport_2018' ||
    p.actId === 'act_ni_1881' ||
    p.actId === 'act_acc_2004' ||
    p.actId === 'act_overseas_employment_2013' ||
    p.actId === 'act_passport_1973' ||
    p.actId === 'act_gambling_prevention_2026' ||
    p.actId === 'act_money_laundering_2012' ||
    p.actId === 'act_fera_1947' ||
    p.actId === 'act_dmp_1976' ||
    p.actId === 'act_enforced_disappearance_2026' ||
    p.actId === 'act_human_trafficking_2026' ||
    p.actId === 'act_bmdc_2010' ||
    p.actId === 'act_acid_crime_2002' ||
    p.actId === 'act_speedy_trial_law_order_2002' ||
    p.actId === 'act_speedy_trial_tribunal_2002' ||
    p.actId === 'act_anti_terrorism_2009' ||
    p.actId === 'act_special_powers_1974' ||
    p.actId === 'act_explosive_substances_1908' ||
    p.actId === 'act_food_hoarding_2023'
  ) {
    return 'criminal_offense';
  }
  return 'private_dispute';
}

function inferDefaultForum(p) {
  const actId = p.actId || '';
  if (p.legalStatus === 'repealed') return 'Repealed statute (historical/savings reference only)';
  if (actId === 'act_constitution_1972') return 'High Court Division (Writ under Article 102)';
  if (actId === 'act_labour_2006' || actId === 'act_labour_rules_2015' || actId === 'act_minimum_wage_rmg_2023') {
    return 'DIFE Helpline 16357 / Labour Court';
  }
  if (actId === 'act_epz_labour_2019') return 'BEPZA Industrial Relations / EPZ Labour Tribunal';
  if (actId === 'act_consumer_2009' || actId === 'act_digital_commerce_2021') return 'DNCRP Hotline 16121 / Consumer Directorate';
  if (actId === 'act_family_courts_2023') return 'Family Court';
  if (actId === 'act_mflo_1961' || actId === 'act_dmma_1939' || actId === 'act_guardians_1890') {
    return 'Family Court / Arbitration Council (Union/City Corp)';
  }
  if (actId === 'act_domestic_violence_2010') return 'Judicial Magistrate or Metropolitan Magistrate Court / Hotline 109';
  if (actId === 'act_nari_o_shishu_2000') return 'Nari o Shishu Nirjatan Daman Tribunal / Police 999 / Hotline 109';
  if (actId === 'act_land_crime_2023' || actId === 'act_sat_1950') return 'Executive Magistrate / Land Court / AC Land';
  if (actId === 'act_specific_relief_1877' || actId === 'act_partition_1893' || actId === 'act_property_transfer_1882' || actId === 'act_cpc_1908') {
    return 'Civil Court (Assistant Judge / Joint District Judge)';
  }
  if (actId === 'act_ni_1881') return 'Joint Sessions Judge / Metropolitan Joint Sessions Judge Court (after 30-day statutory notice)';
  if (actId === 'act_rti_2009') return 'Designated Officer -> Appellate Authority -> Information Commission';
  if (actId === 'act_legal_aid_2000') return 'Directorate of Legal Aid Helpline 16699 / District Legal Aid Office';
  if (actId === 'act_cyber_protection_2026') return 'Cyber Tribunal / Police Station / Cyber Police';
  if (actId === 'act_pornography_2012') return 'Police Station / Criminal Court (or a court or tribunal the Government names, s.11)';
  if (actId === 'act_telecom_2001' || actId === 'act_btrc_directives') return 'BTRC Helpline 100 / Online Portal (s.59A) / Magistrate Court';
  if (actId === 'act_ict_2006') return 'Cyber Tribunal / Controller of Certifying Authorities (CCA) / Civil Court';
  if (actId === 'act_acid_crime_2002') return 'Acid Crime Prevention Tribunal / Police 999 / Hotline 109';
  if (actId === 'act_speedy_trial_law_order_2002') return 'Speedy Trial Court (Magistrate) / Police 999';
  if (actId === 'act_speedy_trial_tribunal_2002') return 'Speedy Trial Tribunal (Sessions Judge) / High Court Division';
  if (actId === 'act_anti_terrorism_2009') return 'Anti-Terrorism Special Tribunal / Police 999';
  if (actId === 'act_mobile_court_2009') return 'Executive Magistrate (Mobile Court) -> District Magistrate -> Sessions Judge';
  if (actId === 'act_special_powers_1974' || actId === 'act_explosive_substances_1908') return 'Special Tribunal (Sessions Judge) / Police 999';
  if (actId === 'act_fire_prevention_2003') return 'Fire Service & Civil Defence (102 / 16163) / Magistrate Court';
  if (actId === 'act_food_hoarding_2023') return 'Food Special Court / Mobile Court / Directorate of Food';
  if (actId === 'act_environment_1995') return 'Department of Environment (DoE) / Environment Court';
  if (actId === 'act_acc_2004') return 'Anti-Corruption Commission (Hotline 106) / Special Judge Court';
  if (actId === 'act_evidence_1872') return 'Trial Court (Civil, Criminal, or Cyber Tribunal)';
  if (actId === 'act_nid_2010') return 'Bangladesh Election Commission (Upazila/Thana Election Office)';
  if (actId === 'act_passport_1973') return 'Department of Immigration & Passports (DIP) / Appellate Authority';
  if (actId === 'act_arbitration_2001') return 'Arbitral Tribunal / District Judge or High Court Division';
  if (actId === 'act_companies_1994') return 'RJSC / High Court Division (Company Bench)';
  if (actId === 'act_building_construction_1952') return 'Authorised Officer (RAJUK / CDA / KDA / RDA / Pourashava)';
  if (actId === 'act_income_tax_2023') return 'National Board of Revenue (NBR) / Deputy Commissioner of Taxes';
  if (actId === 'act_disability_rights_2013') return 'District / Upazila Disability Committee / National Executive Committee';
  if (actId === 'act_union_parishad_2009') return 'Union Parishad / UNO / Deputy Commissioner';
  if (actId === 'act_city_corporation_2009') return 'City Corporation / Local Government Division';
  if (actId === 'act_vat_2012') return 'NBR VAT Commissionerate / Customs, Excise & VAT Appellate Tribunal';
  if (actId === 'act_bank_company_1991' || actId === 'act_deposit_protection_2026') {
    return 'Bangladesh Bank / Deposit Protection Department';
  }
  if (actId === 'act_insurance_2010') return 'Insurance Development & Regulatory Authority (IDRA)';
  if (actId === 'act_pourashava_2009') return 'Pourashava (Mayor/CEO) / Local Government Division';
  if (actId === 'act_public_service_2018') return 'Appointing Authority / Ministry / Administrative Tribunal';
  if (actId === 'act_partnership_1932') return 'RJSC (Registration) / Civil Court';
  if (actId === 'act_nhrc_2026') return 'National Human Rights Commission (NHRC) / 1st Class Magistrate (Comp. s.24)';
  if (actId === 'act_stamp_1899') return 'District Collector / Sub-Registry Office / Civil Court';
  if (actId === 'act_court_fees_1870' || actId === 'act_easements_1882') return 'Civil Court (Assistant Judge / Joint District Judge)';
  if (actId === 'act_gambling_prevention_2026') return 'Police Cyber Unit / BTRC / Mobile Court / Magistrate Court';
  if (actId === 'act_personal_data_protection_2026') return 'Personal Data Protection Authority';
  if (actId === 'act_customs_2023') return 'Customs House -> Commissioner (Appeal) -> Customs Appellate Tribunal';
  if (actId === 'act_money_laundering_2012') return 'BFIU / ACC / CID -> Special Judge Court (High Court Appeal s.16)';
  if (actId === 'act_fera_1947') return 'Bangladesh Bank -> Special Tribunal (FERA s.23A)';
  if (actId === 'act_cooperative_2001') return 'Department of Cooperatives (Registrar) / District Judge (s.52)';
  if (actId === 'act_dmp_1976') return 'Dhaka Metropolitan Police (DMP) / Metropolitan Magistrate Court';
  if (actId === 'act_land_reforms_2023' || actId === 'act_agricultural_land_protection_2026') {
    return 'Prescribed Land Authority / AC Land / Deputy Commissioner / Mobile Court';
  }
  if (actId === 'act_enforced_disappearance_2026') return 'Special Tribunal / NHRC / High Court Division (Habeas Corpus)';
  if (actId === 'act_human_trafficking_2026') return 'Anti-Human Trafficking Tribunal / Police 999';
  if (actId === 'act_bmdc_2010' || actId === 'act_private_clinics_1982') {
    return 'BMDC / DGHS / DNCRP Hotline 16121 / Mobile Court';
  }
  if (actId === 'act_tobacco_control_2005') return 'Mobile Court / Executive Magistrate / National Tobacco Control Cell';
  if (actId === 'act_sexual_harassment_guidelines_2009') return 'Institutional Sexual Harassment Complaint Committee / UGC / Helpline 109';
  // No act-specific forum: say nothing rather than a generic "police or court" that is wrong for many
  // acts (land acquisition compensation, food safety, copyright...). Consumers treat it as optional.
  return null;
}

/** Placeholders older builds wrote into digests: a forum that fits no act in particular, and an
 * "appliesWhen" that only repeats the section title and act name. Both are removed at compile time. */
const GENERIC_FORUM = 'Police Station (GD/FIR 999) or Competent Magistrate/Civil Court';
const TEMPLATED_APPLIES_WHEN = /\u09aa\u09cd\u09b0\u09af\u09cb\u099c\u09cd\u09af \u09b9\u09b2\u09c7\u0964\s*$/u;
function stripDigestPlaceholders(d, p) {
  const out = { ...d };
  if (out.forum === GENERIC_FORUM || !out.forum) delete out.forum;
  const title = p.title?.bn || '';
  if (!out.appliesWhen || (TEMPLATED_APPLIES_WHEN.test(out.appliesWhen) && title && out.appliesWhen.startsWith(title))) {
    delete out.appliesWhen;
  }
  return out;
}

function inferDoesNotApplyWhen(p) {
  if (p.legalStatus === 'repealed') {
    return 'REPEALED statute: Do NOT advise as active law; explain repeal/transitional status only.';
  }
  if (p.actId === 'act_labour_2006') {
    return 'Not for EPZ factory workers (use EPZ Labour Act 2019) or govt civil servants (Administrative Tribunal).';
  }
  if (p.actId === 'act_epz_labour_2019') {
    return 'Applies ONLY inside Export Processing Zones (BEPZA); non-EPZ workers use Bangladesh Labour Act 2006.';
  }
  if (p.actId === 'act_constitution_1972') {
    return 'Constitutional rights primarily bind the State/public authorities (writ); private disputes need ordinary statutes.';
  }
  if (p.actId === 'act_consumer_2009') {
    return 'Consumer disputes (30-day DNCRP 16121 filing); general unpaid loans go to Civil Court and food standards to BFSA.';
  }
  return 'Refer to primaryCategory/applicableScope; verify whether a special tribunal (Labour, EPZ, Family, Cyber, Land) overrides.';
}

function buildModelDigest(p, act) {
  if (p.modelDigest && p.modelDigest.coreRuleBn && p.modelDigest.coreRuleEn) {
    return stripDigestPlaceholders(p.modelDigest, p);
  }
  const coreRuleBn = truncateSentence(p.plainExplanation?.bn || p.title?.bn || '', 300);
  const coreRuleEn = truncateSentence(p.plainExplanation?.en || p.title?.en || '', 300);
  // appliesWhen is written by hand per provision (refine_legacy_model_digests.mjs); a title is not one.
  const doesNotApplyWhen = inferDoesNotApplyWhen(p);
  const forum = inferDefaultForum(p);
  const cautionText = `${p.caution?.en || ''} ${p.caution?.bn || ''}`;
  const deadlineMatch = cautionText.match(/(\d+\s*(?:days?|months?|years?|working days?|hours?|দিন|মাস|বছর|কার্যদিবস|ঘণ্টা))/i);

  return {
    coreRuleBn,
    coreRuleEn,
    ...(doesNotApplyWhen ? { doesNotApplyWhen } : {}),
    ...(forum ? { forum } : {}),
    ...(deadlineMatch ? { deadline: deadlineMatch[1] } : {}),
  };
}

/** Stable JSON (sorted keys) so a procedure's hash does not depend on key order. */
function stableJson(v) {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stableJson(v[k])}`).join(',')}}`;
  }
  return JSON.stringify(v ?? null);
}

// 1. Recompute individual content hashes and enrich canonical structure
for (const p of provisions) {
  const act = actMap.get(p.actId);
  p.categories = normalizeCategories(p, act);
  p.primaryCategory = inferPrimaryCategory(p, act);
  p.applicableScope = inferApplicableScope(p);
  p.modelDigest = buildModelDigest(p, act);
  p.contentHash = computeHash(p);
}

// 1b. Validate and hash procedures
validateProcedures(procedures, new Set(provisions.map((p) => p.id)));
for (const pr of procedures) {
  const { contentHash: _old, ...body } = pr;
  pr.contentHash = sha256(stableJson(body));
}

// 2. Compute release hash. Procedures join the hash only when there are some, so an empty
// procedures.json leaves the release hash (and every client's cached pack) unchanged.
const sorted = [...provisions].sort((a, b) => a.id.localeCompare(b.id));
const provisionDigest = sorted.map(p => `${p.id}:${p.contentHash}`).join('||');
const sortedProcedures = [...procedures].sort((a, b) => a.id.localeCompare(b.id));
const releaseHash = sha256(
  sortedProcedures.length === 0
    ? provisionDigest
    : `${provisionDigest}##procedures##${sortedProcedures.map((p) => `${p.id}:${p.contentHash}`).join('||')}`
);

const CORPUS_VERSION = '2026.12.06-tier14-official-text-pass5';
const PUBLISHED_AT = new Date().toISOString();

// 3. Update provisions.json
fs.writeFileSync(provisionsPath, JSON.stringify(provisions, null, 2), 'utf8');
fs.writeFileSync(proceduresPath, JSON.stringify(procedures, null, 2) + '\n', 'utf8');

// 4. Update version.json
const versionInfo = {
  corpusVersion: CORPUS_VERSION,
  publishedAt: PUBLISHED_AT,
  contentHash: releaseHash,
  provisionCount: provisions.length,
  actsCount: acts.length,
  procedureCount: procedures.length
};
fs.writeFileSync(path.join(workspaceDir, 'src/data/corpus/version.json'), JSON.stringify(versionInfo, null, 2), 'utf8');

// 5. Generate legal.generated.ts
const code = `/**
 * AUTOGENERATED FILE - DO NOT EDIT DIRECTLY.
 * Generated from src/data/corpus/provisions.json, acts.json and procedures.json by scripts/compile_release.mjs
 * Published Corpus Version: ${CORPUS_VERSION}
 *
 * Server-only: the corpus is read from src/data/corpus/*.json with fs once per server instance (it
 * used to be embedded here as a ~9 MB string that every API route parsed as JavaScript on cold start).
 * Client components may import types from this module, never values. The JSON files are shipped
 * with the server functions by outputFileTracingIncludes in next.config.ts.
 */
import fs from 'node:fs';
import path from 'node:path';

function readCorpusJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/corpus', file), 'utf8')) as T;
}


export type Lang = 'en' | 'bn';
export type Category = 'work' | 'threats' | 'digital' | 'consumer' | 'land' | 'family' | 'rights';
export type LegalStatus = 'active' | 'amended' | 'repealed' | 'transitional';
export type ReviewStatus = 'draft' | 'auto_checked' | 'human_reviewed' | 'verified';
export type ApplicableScope =
  | 'private_dispute'
  | 'criminal_offense'
  | 'against_state_writ'
  | 'administrative_complaint'
  | 'repealed_reference';

export interface ModelDigest {
  coreRuleBn: string;
  coreRuleEn: string;
  appliesWhen?: string;
  doesNotApplyWhen: string;
  forum?: string;
  deadline?: string;
  bailable?: boolean | null;
  cognizable?: boolean | null;
}

export interface ActMetadata {
  id: string;
  name: { en: string; bn: string };
  actNumber: string;
  year: number;
  categories: Category[];
  officialUrl: string;
  legalStatus: LegalStatus;
  notes?: { en: string; bn: string };
}

export interface CanonicalProvision {
  id: string;
  actId: string;
  sectionNumber: string;
  primaryCategory?: Category;
  categories: Category[];
  applicableScope?: ApplicableScope;
  disambiguationGroup?: string;
  title: { en: string; bn: string };
  originalText: string;
  originalLanguage: Lang;
  plainExplanation: { en: string; bn: string };
  caution: { en: string; bn: string };
  modelDigest?: ModelDigest;
  sourceUrl: string;
  retrievalDate: string;
  effectiveDate?: string;
  legalStatus: LegalStatus;
  reviewStatus: ReviewStatus;
  contentHash: string;
  keywords: string[];
  relatedProvisions?: string[];
}

export interface Provision {
  id: string;
  category: Category;
  primaryCategory?: Category;
  categories?: Category[];
  applicableScope?: ApplicableScope;
  disambiguationGroup?: string;
  act: { en: string; bn: string };
  section: string;
  title: { en: string; bn: string };
  quote: string;
  sourceLanguage: Lang;
  sourceUrl: string;
  checkedOn: string;
  explanation: { en: string; bn: string };
  caution: { en: string; bn: string };
  modelDigest?: ModelDigest;
  keywords: string[];
  actId?: string;
  effectiveDate?: string;
  legalStatus?: LegalStatus;
  reviewStatus?: ReviewStatus;
  contentHash?: string;
  versionNote?: { en: string; bn: string };
}

/** Roadmap 3.1: a government or court service, step by step (src/data/corpus/procedures.json). */
export type ProcedureReviewStatus = 'auto_checked' | 'verified' | 'lawyer_reviewed';
export interface BilingualText { bn: string; en: string }
export interface ProcedureFee { condition: BilingualText; amountBdt: number | null; sourceId: string }
export interface ProcedureStep extends BilingualText { order: number; sourceId?: string | null }
export interface Procedure {
  id: string;
  lifeStage: string;
  topic: string;
  title: BilingualText;
  /** provision ids the procedure rests on */
  legalBasis: string[];
  office: string;
  online?: { url: string; label: BilingualText } | null;
  documents: BilingualText[];
  fees: ProcedureFee[];
  timeLimit?: (BilingualText & { sourceId: string }) | null;
  steps: ProcedureStep[];
  ifRefused?: (BilingualText & { sourceId: string }) | null;
  draftType?: string | null;
  sourceUrls: string[];
  retrievalDate: string;
  reviewStatus: ProcedureReviewStatus;
  contentHash: string;
}

export const CORPUS_VERSION = ${JSON.stringify(CORPUS_VERSION)};
export const CORPUS_HASH = ${JSON.stringify(releaseHash)};
export const PUBLISHED_AT = ${JSON.stringify(PUBLISHED_AT)};
export const CORPUS_PUBLISHED_AT = PUBLISHED_AT;

export const canonicalActs: ActMetadata[] = readCorpusJson<ActMetadata[]>('acts.json');

export const canonicalProvisions: CanonicalProvision[] = readCorpusJson<CanonicalProvision[]>('provisions.json');

export const canonicalProcedures: Procedure[] = readCorpusJson<Procedure[]>('procedures.json');

export const provisions: Provision[] = canonicalProvisions.map((cp) => {
  const act = canonicalActs.find((a) => a.id === cp.actId);
  return {
    id: cp.id,
    category: cp.primaryCategory || cp.categories[0] || 'rights',
    primaryCategory: cp.primaryCategory || cp.categories[0] || 'rights',
    categories: cp.categories,
    applicableScope: cp.applicableScope,
    disambiguationGroup: cp.disambiguationGroup,
    actId: cp.actId,
    act: {
      en: act?.name?.en || cp.actId,
      bn: act?.name?.bn || cp.actId,
    },
    section: cp.sectionNumber,
    title: cp.title,
    quote: cp.originalText,
    sourceLanguage: cp.originalLanguage,
    sourceUrl: cp.sourceUrl,
    checkedOn: cp.retrievalDate,
    effectiveDate: cp.effectiveDate,
    legalStatus: cp.legalStatus,
    reviewStatus: cp.reviewStatus,
    contentHash: cp.contentHash,
    explanation: cp.plainExplanation,
    caution: cp.caution,
    modelDigest: cp.modelDigest,
    keywords: cp.keywords || [],
    versionNote: {
      en: \`Official text sourced from \${cp.sourceUrl}; status: \${cp.legalStatus}.\`,
      bn: \`সরকারি সূত্র: \${cp.sourceUrl}; স্থিতি: \${cp.legalStatus}.\`
    }
  };
});
`;

fs.writeFileSync(path.join(workspaceDir, 'src/data/legal.generated.ts'), code, 'utf8');

// 6. Generate public/packs/mylaws_corpus_latest.json
const offlinePack = {
  version: CORPUS_VERSION,
  publishedAt: PUBLISHED_AT,
  contentHash: releaseHash,
  provisionCount: provisions.length,
  actsCount: acts.length,
  procedureCount: procedures.length,
  acts,
  procedures,
  provisions: provisions.map((cp) => {
    const act = actMap.get(cp.actId);
    return {
      id: cp.id,
      category: cp.primaryCategory || cp.categories[0] || 'rights',
      primaryCategory: cp.primaryCategory || cp.categories[0] || 'rights',
      categories: cp.categories,
      applicableScope: cp.applicableScope,
      disambiguationGroup: cp.disambiguationGroup,
      actId: cp.actId,
      act: {
        en: act?.name?.en || cp.actId,
        bn: act?.name?.bn || cp.actId,
      },
      section: cp.sectionNumber,
      title: cp.title,
      quote: cp.originalText,
      sourceLanguage: cp.originalLanguage,
      sourceUrl: cp.sourceUrl,
      checkedOn: cp.retrievalDate,
      effectiveDate: cp.effectiveDate,
      legalStatus: cp.legalStatus,
      reviewStatus: cp.reviewStatus,
      contentHash: cp.contentHash,
      explanation: cp.plainExplanation,
      caution: cp.caution,
      modelDigest: cp.modelDigest,
      keywords: cp.keywords || [],
    };
  })
};

fs.writeFileSync(path.join(workspaceDir, 'public/packs/mylaws_corpus_latest.json'), JSON.stringify(offlinePack, null, 2), 'utf8');

// 7. Generate compact Qwen 2.5 / Llama 3.2 Mobile Offline RAG Pack (token-budgeted + offline semantic neighbors)
function buildTrigramSet(text) {
  const clean = String(text || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6))
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const counts = new Map();
  for (const w of clean.split(' ')) {
    if (w.length < 2) continue;
    const p = `_${w}_`;
    for (let i = 0; i <= p.length - 3; i += 1) {
      const tri = p.slice(i, i + 3);
      counts.set(tri, (counts.get(tri) ?? 0) + 1);
    }
  }
  return counts;
}

const offlineVectors = provisions.map((cp) => {
  const act = actMap.get(cp.actId);
  const txt = [
    cp.title?.bn || '',
    cp.title?.en || '',
    act?.name?.bn || '',
    cp.modelDigest?.coreRuleBn || '',
    cp.modelDigest?.appliesWhen || '',
    ...(cp.keywords || []).slice(0, 6),
  ].join(' ');
  return buildTrigramSet(txt);
});

const triDf = new Map();
for (const m of offlineVectors) {
  for (const k of m.keys()) triDf.set(k, (triDf.get(k) ?? 0) + 1);
}
const triN = provisions.length;
const triNorms = offlineVectors.map((m) => {
  const weighted = new Map();
  let sq = 0;
  for (const [k, c] of m.entries()) {
    const df = triDf.get(k) ?? 0;
    if (df > triN * 0.35) continue;
    const w = (1 + Math.log(c)) * Math.log(1 + (triN - df + 0.5) / (df + 0.5));
    weighted.set(k, w);
    sq += w * w;
  }
  return { weighted, norm: Math.sqrt(sq) || 1 };
});

const activeSet = new Set(provisions.filter((cp) => cp.legalStatus !== 'repealed').map((cp) => cp.id));
const computedNeighborsMap = new Map();
for (let i = 0; i < provisions.length; i += 1) {
  const cp = provisions[i];
  const picks = [];
  const seen = new Set([cp.id]);
  for (const relId of cp.relatedProvisions || []) {
    if (activeSet.has(relId) && !seen.has(relId)) {
      picks.push(relId);
      seen.add(relId);
    }
  }
  if (picks.length < 4) {
    const a = triNorms[i];
    const topCos = [];
    for (let j = 0; j < provisions.length; j += 1) {
      if (i === j || !activeSet.has(provisions[j].id) || seen.has(provisions[j].id)) continue;
      const b = triNorms[j];
      let dot = 0;
      for (const [k, v] of a.weighted.entries()) {
        const bv = b.weighted.get(k);
        if (bv) dot += v * bv;
      }
      if (dot <= 0) continue;
      const cos = dot / (a.norm * b.norm);
      if (topCos.length < 4 || cos > topCos[topCos.length - 1].cos) {
        topCos.push({ id: provisions[j].id, cos });
        topCos.sort((x, y) => y.cos - x.cos);
        if (topCos.length > 4) topCos.length = 4;
      }
    }
    for (const tc of topCos) {
      if (picks.length >= 4) break;
      picks.push(tc.id);
    }
  }
  computedNeighborsMap.set(cp.id, picks);
}

const compactMobilePack = {
  schema: 'mylaws-mobile-rag-v2',
  targetModels: ['qwen-2.5', 'llama-3.2'],
  semanticNeighborsIncluded: true,
  mobilePromptGuide: {
    bn: 'আপনি MyLaws বাংলাদেশ-এর সহায়ক আইনি সহকারী। প্রদত্ত বিধান ও এর সংযুক্ত প্রতিবেশী ধারাগুলোর আলোকে সহজ, আন্তরিক ও প্রাকৃতিক কথ্য বাংলায় ("আপনি") উত্তর দিন। কঠিন আদালতি বা সাধু ভাষা এড়িয়ে চলুন, সব সংখ্যা ইংরেজি অঙ্কে (1, 7, 24, 16699) লিখুন, এবং প্রদত্ত উৎসের বাইরে কোনো ধারা বা শাস্তি বানিয়ে বলবেন না।',
    en: 'You are the MyLaws Bangladesh legal assistant. Explain the supplied provisions and their semantic neighbor remedies in warm, plain everyday English ("you"), avoiding stiff legalese. Never invent section numbers or deadlines outside the supplied context.',
  },
  version: CORPUS_VERSION,
  publishedAt: PUBLISHED_AT,
  contentHash: releaseHash,
  provisionCount: provisions.length,
  actsCount: acts.length,
  provisions: provisions.map((cp) => {
    const act = actMap.get(cp.actId);
    const neighbors = computedNeighborsMap.get(cp.id) || [];
    return {
      id: cp.id,
      actId: cp.actId,
      actEn: act?.name?.en || cp.actId,
      actBn: act?.name?.bn || cp.actId,
      sec: cp.sectionNumber,
      primaryCategory: cp.primaryCategory,
      categories: cp.categories,
      scope: cp.applicableScope,
      status: cp.legalStatus,
      ...(cp.disambiguationGroup ? { disambig: cp.disambiguationGroup } : {}),
      titleBn: cp.title?.bn || '',
      titleEn: cp.title?.en || '',
      digest: cp.modelDigest,
      sourceUrl: cp.sourceUrl,
      keywords: cp.keywords || [],
      neighbors,
    };
  }),
};

fs.writeFileSync(path.join(workspaceDir, 'public/packs/mylaws_offline_rag_compact.json'), JSON.stringify(compactMobilePack), 'utf8');

console.log('Successfully compiled release!');
console.log(`Provisions: ${provisions.length}`);
console.log(`Acts: ${acts.length}`);
console.log(`Release Hash: ${releaseHash}`);

// 6. One corpus for web and app: write the Flutter app's bundled corpus assets from the same files.
const { exportAppCorpus } = await import('./export_app_corpus.mjs');
exportAppCorpus();
