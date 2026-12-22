/**
 * Wave 1.1 completion (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): the Birth and Death Registration Rules, 2018.
 *
 * The Rules were BLOCKED because the official gazette PDF on orgbdr.gov.bd is typed in Bijoy (SutonnyMJ). It is now
 * converted deterministically by scripts/extract_bijoy_pdf.mjs into docs/official_sources/converted/bdr_rules_2018.txt
 * (source URL, SHA-256 and check result in its header). Every excerpt below is read from that file, not typed here,
 * and was compared with the rendered gazette page (2026-12-22): rule 3 (p. 2864), rule 9 (pp. 2867–2869) and the
 * rule 21 fee table (pp. 2879–2880). The fee table's cells are verbatim; only its layout is turned into rows.
 *
 * Adds (idempotent: re-running replaces the same ids). Run AFTER scripts/ingest_wave1_birth_death.mjs and
 * scripts/ingest_wave1_cross_document.mjs, which create the procedures patched here:
 *   - acts.json        act_bdr_rules_2018
 *   - provisions.json  birth-death-rules-2018-3, -9, -10, -11, -12, -13, -15, -21, -22 (reviewStatus "auto_checked")
 *   - procedures.json  documents, steps and legal basis from the Rules in proc_birth_registration,
 *                      proc_birth_late_registration, proc_birth_certificate_correction, proc_death_registration;
 *                      new proc_birth_death_certificate_duplicate; the Rules 2018 blocker removed everywhere
 *   - lifeEvents.json  the Stage A / M birth and death topics point at the new provisions
 *
 * Run: node scripts/ingest_wave1_bdr_rules_2018.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadConverted, excerpt } from './lib/convertedSource.mjs';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v, nl = '') => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + nl, 'utf8');

const SOURCE = 'bdr_rules_2018';
const { header, lines } = loadConverted(SOURCE);
const RULES_URL = header.source;
const RETRIEVED = header.retrieved;
if (!RULES_URL?.startsWith('https://') || !/^\d{4}-\d{2}-\d{2}$/.test(RETRIEVED || '')) {
  throw new Error(`docs/official_sources/converted/${SOURCE}.txt has no source/retrieved header: run scripts/extract_bijoy_pdf.mjs`);
}
const EXPECTED_SHA = '977874f52a80708ad95801ccda6a2dd505cd94c661cfe7d7a5b6afbf6557f4db';
if (header.sha256 !== EXPECTED_SHA) {
  throw new Error(`the Rules 2018 PDF changed (sha256 ${header.sha256}); compare it with the gazette again before ingesting`);
}

const ACT_ID = 'act_bdr_rules_2018';
const FEE = 'birth-death-rules-2018-21';
const GAZETTE_HEADER = /বাংলাদেশ গেজেট, অতিরিক্ত, মার্চ ৮, ২০১৮/;
const rule = (n, next) => excerpt(lines, n, next, { dropLine: (l) => GAZETTE_HEADER.test(l) });

/** Guard against silent drift: each excerpt must contain the phrases checked against the gazette page. */
const must = (text, id, ...phrases) => {
  const nfc = text.normalize("NFC");
  for (const p of phrases) if (!nfc.includes(p.normalize("NFC"))) throw new Error(`${id}: expected phrase not found: ${p}`);
  return text;
};

// Rule 21: intro and sub-rules (2)–(7) verbatim from the converted text; the table typed out row by row from the
// gazette page (each cell verbatim).
const r21 = rule(21, 22);
const r21Intro = r21.slice(0, r21.indexOf('যথা:—') + 'যথা:—'.length);
const r21Rest = r21.slice(r21.indexOf('(২) জমনি ফরম-১৪'));
if (!r21Intro.startsWith('২১। ফিস।') || !r21Rest.startsWith('(২)')) throw new Error('rule 21 layout changed');
const FEE_TABLE = [
  'ক্রমিক নং | বাবদ | ফিসের হার: দেশে | ফিসের হার: বিদেশে',
  '১। | জন্ম বা মৃত্যুর ৪৫ (পঁয়তাল্লিশ) দিন পর্যন্ত কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন | বিনা ফিসে | বিনা ফিসে',
  '২। | জন্ম বা মৃত্যুর ৪৫ (পঁয়তাল্লিশ) দিন পর হইতে ৫ (পাঁচ) বৎসর পর্যন্ত কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন (সাকুল্যে) | ২৫ টাকা | ১ মার্কিন ডলার',
  '৩। | জন্ম বা মৃত্যুর ৫ (পাঁচ) বৎসর পর হইতে কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন (সাকুল্যে) | ৫০ টাকা | ১ মার্কিন ডলার',
  '৪। | তথ্য সংশোধনের জন্য আবেদন ফি | ১০০ টাকা | ২ মার্কিন ডলার',
  '৫। | জন্ম তারিখ ব্যতীত নাম, পিতার নাম, মাতার নাম, ঠিকানা, ইত্যাদি অন্যান্য তথ্য সংশোধনের জন্য আবেদন ফি | ৫০ টাকা | ১ মার্কিন ডলার',
  '৬। | বাংলা ও ইংরেজি উভয় ভাষায় মূল সনদ বা তথ্য সংশোধনের পর সনদের কপি সরবরাহ | বিনা ফিসে | বিনা ফিসে',
  '৭। | বাংলা ও ইংরেজি উভয় ভাষায় সনদের নকল সরবরাহ | ৫০ টাকা | ১ মার্কিন ডলার',
].join('\n');
// The converted table cells must say the same (so the typed rows cannot drift from the source text).
for (const cell of ['বিনা ফিসে', '২৫ টাকা ১ মার্কিন ডলার', '৫০ টাকা ১ মার্কিন ডলার', 'তথ্য সংশোধনের জন্য আবেদন ফি ১০০ টাকা ২ মার্কিন ডলার', 'সনদের নকল সরবরাহ ৫০ টাকা ১ মার্কিন ডলার']) {
  must(r21, FEE, cell);
}

// ---------------------------------------------------------------------------------------------- act
const act = {
  id: ACT_ID,
  name: {
    en: 'Birth and Death Registration Rules, 2018',
    bn: 'জন্ম ও মৃত্যু নিবন্ধন বিধিমালা, ২০১৮',
  },
  actNumber: 'S.R.O. No. 79-Law/2018 (Bangladesh Gazette Extraordinary, 8 March 2018), made under section 23 of the Birth and Death Registration Act, 2004',
  year: 2018,
  categories: ['rights', 'family'],
  officialUrl: RULES_URL,
  legalStatus: 'active',
  notes: {
    en: `Official gazette PDF published by the Office of the Registrar General, Birth and Death Registration (orgbdr.gov.bd). The PDF is typed in Bijoy (SutonnyMJ); its text was converted to Unicode with scripts/extract_bijoy_pdf.mjs (docs/official_sources/converted/${SOURCE}.txt, retrieved ${RETRIEVED}) and checked against the rendered gazette pages. Rule 26 repeals the Birth and Death Registration Rules, 2017. Check orgbdr.gov.bd for later amendments; the ORGBDR domestic fee page (2026) still matches the rule 21 table.`,
    bn: `জন্ম ও মৃত্যু নিবন্ধন রেজিস্ট্রার জেনারেলের কার্যালয়ের (orgbdr.gov.bd) প্রকাশিত গেজেট PDF। PDF-টি বিজয় (SutonnyMJ) ফন্টে লেখা; scripts/extract_bijoy_pdf.mjs দিয়ে ইউনিকোডে রূপান্তর করে (docs/official_sources/converted/${SOURCE}.txt, সংগ্রহ ${RETRIEVED}) গেজেটের পাতার সঙ্গে মিলিয়ে দেখা হয়েছে। বিধি ২৬ জন্ম ও মৃত্যু নিবন্ধন বিধিমালা, ২০১৭ রহিত করেছে। পরবর্তী সংশোধনের জন্য orgbdr.gov.bd দেখুন; ২০২৬ সালের ORGBDR দেশীয় ফি পাতা এখনো বিধি ২১-এর টেবিলের সঙ্গে মেলে।`,
  },
};

// --------------------------------------------------------------------------------------- provisions
const REGISTRAR = 'জন্ম ও মৃত্যু নিবন্ধক (ইউনিয়ন পরিষদ / পৌরসভা / সিটি কর্পোরেশন / ক্যান্টনমেন্ট বোর্ড; বিদেশে বাংলাদেশ দূতাবাস)';
const base = {
  actId: ACT_ID,
  categories: ['rights', 'family'],
  primaryCategory: 'rights',
  applicableScope: 'administrative_complaint',
  originalLanguage: 'bn',
  sourceUrl: RULES_URL,
  retrievalDate: RETRIEVED,
  effectiveDate: '2018-03-08',
  legalStatus: 'active',
  reviewStatus: 'auto_checked',
};
const CONVERTED_NOTE_BN = 'মূল পাঠ বিজয় ফন্টের গেজেট PDF থেকে ইউনিকোডে রূপান্তরিত; আইনি কাজে গেজেটের মূল কপি মিলিয়ে নিন।';
const CONVERTED_NOTE_EN = 'The original text was converted to Unicode from the Bijoy-font gazette PDF; check the gazette copy for legal use.';

const provisionsToAdd = [
  {
    ...base,
    id: 'birth-death-rules-2018-3',
    sectionNumber: 'Rule 3',
    title: {
      bn: 'নিবন্ধনে কী তথ্য লাগে; তথ্যের ঘাটতির কারণে এতিম, প্রতিবন্ধী, তৃতীয় লিঙ্গ বা ঠিকানাহীন মানুষের নিবন্ধন প্রত্যাখ্যান করা যাবে না (বিধি ৩)',
      en: 'What a registration records; no refusal for missing details of orphans, persons with disabilities, third-gender, homeless or other marginalised people (Rule 3)',
    },
    originalText: must(rule(3, 4), 'birth-death-rules-2018-3', 'প্রত্যাখ্যান করিতে পারিবেন না', '“অপ্রাপ্য”'),
    plainExplanation: {
      bn: 'জন্ম নিবন্ধনে নাম, জন্মতারিখ, লিঙ্গ, জন্মস্থান, কততম সন্তান, পিতা-মাতার নাম ও তাঁদের জন্ম নিবন্ধন বা এনআইডি নম্বর (থাকলে) এবং বর্তমান ও স্থায়ী ঠিকানা লেখা হয়; মৃত্যু নিবন্ধনে মৃত্যুর তারিখ, স্থান ও কারণসহ তথ্য লেখা হয়। কেউ এতিম, প্রতিবন্ধী, তৃতীয় লিঙ্গের, পিতৃ বা মাতৃপরিচয়হীন, বেদে, ভবঘুরে, পথবাসী, ঠিকানাহীন বা যৌনকর্মী হওয়ায় তথ্য কম থাকলে নিবন্ধক নিবন্ধন প্রত্যাখ্যান করতে পারবেন না; যে তথ্য নেই সেখানে "অপ্রাপ্য" লিখে নিবন্ধন করতে হবে। পরে অজানা তথ্য জানা গেলে আদালতের নির্দেশে সনদ সংশোধন করা হয়।',
      en: "A birth registration records the name, date of birth, sex, place of birth, birth order, the parents' names and their birth registration or NID numbers (if any), and the present and permanent address; a death registration records the date, place and cause of death and related details. The registrar cannot refuse a registration because details are missing for a person who is an orphan, has a disability, is third-gender, has no known father or mother, is a Bede, a vagrant, lives on the street, has no address or is a sex worker; the missing items are written as \"অপ্রাপ্য\" (not available). Details that come to light later are added by correction on a court's direction.",
    },
    caution: {
      bn: `নিবন্ধক তথ্যের ঘাটতি দেখিয়ে এমন মানুষের নিবন্ধন না নিলে বিধি ৩(১)(গ) দেখিয়ে লিখিত কারণ চান এবং আইনের ধারা ২০ অনুযায়ী আপিল করুন। ${CONVERTED_NOTE_BN}`,
      en: `If a registrar refuses such a person for missing details, cite rule 3(1)(c), ask for the reason in writing and appeal under section 20 of the Act. ${CONVERTED_NOTE_EN}`,
    },
    modelDigest: {
      coreRuleBn: 'এতিম, প্রতিবন্ধী, তৃতীয় লিঙ্গ, পিতৃ/মাতৃপরিচয়হীন, বেদে, ভবঘুরে, পথবাসী, ঠিকানাহীন বা যৌনকর্মী হওয়ায় তথ্য কম থাকলে জন্ম বা মৃত্যু নিবন্ধন প্রত্যাখ্যান করা যাবে না; অনুপস্থিত তথ্যের জায়গায় "অপ্রাপ্য" লিখতে হবে।',
      coreRuleEn: 'A birth or death registration cannot be refused for missing details of an orphan, person with disability, third-gender, unknown-parentage, Bede, vagrant, street-dwelling, homeless person or sex worker; missing items are written as "not available".',
      appliesWhen: 'বাবা-মায়ের পরিচয় বা ঠিকানা না থাকায় জন্ম বা মৃত্যু নিবন্ধন না নিতে চাইলে; জন্ম নিবন্ধনে কী কী তথ্য লেখা হয় জানতে চাইলে।',
      doesNotApplyWhen: 'এনআইডি বা পাসপোর্টের আবেদন।',
      forum: REGISTRAR,
    },
    keywords: [
      'birth registration without father name',
      'orphan birth registration',
      'third gender birth registration',
      'street child birth registration',
      'অপ্রাপ্য',
      'এতিম শিশুর জন্ম নিবন্ধন',
      'বাবার নাম ছাড়া জন্ম নিবন্ধন',
      'ঠিকানা ছাড়া জন্ম নিবন্ধন',
      'হিজড়া জন্ম নিবন্ধন',
      'জন্ম নিবন্ধন প্রত্যাখ্যান',
      'jonmo nibondhon baba nai',
    ],
    relatedProvisions: ['birth-death-5', 'birth-death-rules-2018-9', 'birth-death-rules-2018-11'],
  },
  {
    ...base,
    id: 'birth-death-rules-2018-9',
    sectionNumber: 'Rule 9',
    title: {
      bn: 'জন্ম নিবন্ধন: কী কী কাগজ লাগে (৪৫ দিনের মধ্যে ও পরে) এবং নিবন্ধকের সময়সীমা (বিধি ৯)',
      en: 'Birth registration: documents required (within and after 45 days) and the registrar\'s time limits (Rule 9)',
    },
    originalText: must(
      rule(9, 10),
      'birth-death-rules-2018-9',
      'জমনি ফরম-১',
      'ইপিআই কর্মীর প্রত্যয়ন',
      'পরবর্তী ১৫ (পনের) কার্য দিবসের মধ্যে',
      'সর্বোচ্চ ৫ (পাঁচ) কার্য দিবসের',
      'ধারা ২০ এর বিধান অনুসারে আপীল',
    ),
    plainExplanation: {
      bn: 'জন্ম নিবন্ধনের আবেদন (জমনি ফরম-১, কাগজে বা অনলাইনে) করতে হয় যে নিবন্ধকের এলাকায় ব্যক্তি বাস করেন বা জন্মেছেন সেখানে। জন্মের ৪৫ দিনের মধ্যে আবেদনে লাগে: জন্মস্থান ও জন্মতারিখের প্রমাণ (হাসপাতালের ছাড়পত্র বা জন্ম সনদের সত্যায়িত কপি, বার্থ অ্যাটেনডেন্টের প্রত্যয়ন বা অন্য প্রমাণ); স্থায়ী ঠিকানার প্রমাণ (নিজ বা পিতা-মাতা বা দাদা-দাদির নামে বাড়ির হালনাগাদ কর পরিশোধের রসিদ, অথবা পিতা-মাতা বা দাদা-দাদির এনআইডি বা পাসপোর্টে লেখা স্থায়ী ঠিকানা বা অন্য প্রমাণ); প্রযোজ্য ক্ষেত্রে পিতা-মাতার জন্ম নিবন্ধন বা এনআইডি নম্বরসহ সনদ; এবং আগে নিবন্ধন হয়নি এই ঘোষণা। নদীভাঙনে ঠিকানা হারালে জমি/বাড়ি কেনার দলিল বা খাজনা-কর রসিদ দিয়ে নতুন ঠিকানা দেওয়া যায়; স্থায়ী ঠিকানা না থাকলে "অপ্রাপ্য" লিখে জন্মস্থানে নিবন্ধন হয়। ৪৫ দিন পরে আবেদন করলে এর সঙ্গে আরও লাগে: ৫ বছরের মধ্যে হলে ইপিআই কর্মীর প্রত্যয়ন বা ইপিআই (টিকা) কার্ডের কপি; ৫ বছর পরে হলে বয়স প্রমাণে চিকিৎসকের প্রত্যয়নপত্র; অথবা প্রাথমিক শিক্ষা সমাপনী, জেএসসি বা এসএসসি/সমমানের সনদ। নিবন্ধক ১৫ কার্যদিবসের মধ্যে সনদ দেওয়ার সম্ভাব্য তারিখ লিখে রসিদ দেবেন এবং কাগজ ঠিক থাকলে সর্বোচ্চ ৫ কার্যদিবসে নিবন্ধন করে সনদ দেবেন। সিদ্ধান্তে সংক্ষুব্ধ হলে আইনের ধারা ২০ অনুযায়ী আপিল করা যায়। জন্মতারিখ একবার নিবন্ধিত হলে পরে কেবল ধারা ১৫ অনুযায়ী সংশোধন করা যায়।',
      en: "Apply on Form 1 (জমনি ফরম-১, on paper or online) to the registrar of the area where the person lives or was born. Within 45 days of the birth the application needs: proof of the place and date of birth (the hospital's discharge paper or an attested copy of its birth certificate, a birth attendant's certification or other proof); proof of the permanent address (an up-to-date tax receipt for the home declared as the permanent address in the name of the person, a parent or a grandparent, or the permanent address on a parent's or grandparent's NID or passport, or other proof); where relevant, the parents' birth registration or NID numbers with their certificates; and a declaration that the birth was not registered before. A family that lost its address to river erosion can give a new address with a land/house deed or rent and tax receipts; a person with no permanent address is registered at the place of birth with the address written as \"not available\". After 45 days the application also needs: within 5 years, an EPI worker's certification or a copy of the EPI (vaccination) card; after 5 years, a doctor's certificate of age; or the primary completion (PEC), JSC or SSC/equivalent certificate. The registrar signs the receipt with a likely delivery date within 15 working days and, if the papers are complete, registers the birth and hands over the certificate within at most 5 working days. A person aggrieved by the registrar's decision can appeal under section 20 of the Act. Once registered, a date of birth can only be changed by correction under section 15.",
    },
    caution: {
      bn: `গেজেটে জন্মস্থান-জন্মতারিখের প্রমাণ (অ) ও স্থায়ী ঠিকানার প্রমাণ (আ) "অথবা" দিয়ে যুক্ত; আপনার নিবন্ধক কোনটি চাইবেন তা আগে জেনে নিন, সাধারণত দুটোই সঙ্গে রাখা ভালো। ${CONVERTED_NOTE_BN}`,
      en: `The gazette joins the birth proof (a) and the address proof (b) with "or"; ask your registrar which they need, and it is usually safest to bring both. ${CONVERTED_NOTE_EN}`,
    },
    modelDigest: {
      coreRuleBn: 'জন্ম নিবন্ধন (জমনি ফরম-১): জন্মস্থান-জন্মতারিখের প্রমাণ, স্থায়ী ঠিকানার প্রমাণ, পিতা-মাতার জন্ম নিবন্ধন/এনআইডি নম্বর, আগে নিবন্ধন হয়নি এই ঘোষণা। ৪৫ দিন পরে: ৫ বছরের মধ্যে ইপিআই কার্ড/প্রত্যয়ন, ৫ বছর পরে চিকিৎসকের বয়সের প্রত্যয়ন, অথবা পিইসি/জেএসসি/এসএসসি সনদ। রসিদ ১৫ কার্যদিবসে, নিবন্ধন সর্বোচ্চ ৫ কার্যদিবসে; আপিল ধারা ২০।',
      coreRuleEn: 'Birth registration (Form 1): proof of place and date of birth, proof of permanent address, parents\' birth registration/NID numbers, declaration of no earlier registration. After 45 days also: within 5 years EPI card/certification; after 5 years a doctor\'s age certificate; or PEC/JSC/SSC certificate. Receipt within 15 working days; registration within 5 working days; appeal under s.20.',
      appliesWhen: 'জন্ম নিবন্ধন বা বিলম্বিত জন্ম নিবন্ধনে কী কাগজ লাগে, কতদিনে সনদ পাওয়া যায় বা কোথায় আবেদন করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'বিদেশে দূতাবাসে জন্ম নিবন্ধন (বিধি ১০); জন্ম সনদ সংশোধন (ধারা ১৫, বিধি ১৫)।',
      forum: REGISTRAR,
      deadline: 'receipt 15 working days; registration 5 working days',
    },
    keywords: [
      'birth registration documents',
      'birth certificate documents required',
      'late birth registration documents',
      'jonmo nibondhon kagoj',
      'jonmo nibondhon korte ki lage',
      'জন্ম নিবন্ধন করতে কি কি লাগে',
      'জন্ম নিবন্ধনের কাগজপত্র',
      'বিলম্বে জন্ম নিবন্ধন কাগজ',
      'ইপিআই কার্ড',
      'টিকা কার্ড জন্ম নিবন্ধন',
      'জমনি ফরম-১',
      'বয়স প্রমাণের প্রত্যয়ন',
    ],
    relatedProvisions: ['birth-death-5', 'birth-death-8', 'birth-death-13', 'birth-death-15', 'birth-death-rules-2018-21'],
  },
  {
    ...base,
    id: 'birth-death-rules-2018-10',
    sectionNumber: 'Rule 10',
    title: {
      bn: 'বিদেশে বাংলাদেশ দূতাবাসে প্রবাসীদের জন্ম নিবন্ধন: কাগজপত্র ও সময়সীমা (বিধি ১০)',
      en: 'Birth registration abroad at a Bangladesh mission: documents and time limits (Rule 10)',
    },
    originalText: must(rule(10, 11), 'birth-death-rules-2018-10', 'মেশিন রিডেবল পাসপোর্টের প্রথম ০৭ (সাত) পাতার'),
    plainExplanation: {
      bn: 'বিদেশে থাকা বা জন্ম নেওয়া বাংলাদেশিদের জন্ম নিবন্ধন করেন সংশ্লিষ্ট বাংলাদেশ দূতাবাসের নিবন্ধক (জমনি ফরম-১, কাগজে বা অনলাইনে)। লাগে: হাসপাতালের ছাড়পত্র বা জন্ম সনদের কপি, বার্থ অ্যাটেনডেন্টের প্রত্যয়ন বা ব্যক্তির মেশিন রিডেবল পাসপোর্টের প্রথম ২ পাতার কপি; পিতা বা মাতার মেশিন রিডেবল পাসপোর্টের প্রথম ৭ পাতার কপি; এবং আগে নিবন্ধন হয়নি এই ঘোষণা। পাসপোর্টে লেখা স্থায়ী ঠিকানাই স্থায়ী ঠিকানা ধরা হয়; বাংলাদেশি পাসপোর্ট দেখাতে না পারলে নিবন্ধক ঠিকানার অন্য কাগজ চাইতে পারেন। দূতাবাস ৭ কার্যদিবসে রসিদ এবং কাগজ ঠিক থাকলে পরের ৭ কার্যদিবসে সনদ দেবে; কাগজ কম থাকলে লিখিতভাবে জানাবে।',
      en: "Births of Bangladeshis living or born abroad are registered by the registrar at the Bangladesh mission (Form 1, on paper or online). The application needs: the hospital discharge paper or a copy of its birth certificate, a birth attendant's certification, or the first 2 pages of the person's machine-readable passport; the first 7 pages of the father's or mother's machine-readable passport; and a declaration that the birth was not registered before. The permanent address on the passport is taken as the permanent address; a person who cannot show a Bangladeshi passport may be asked for other address papers. The mission signs the receipt within 7 working days and, if the papers are complete, issues the certificate within the next 7 working days; if papers are missing it says so in writing.",
    },
    caution: {
      bn: `দূতাবাসে ফি বিধি ২১ অনুযায়ী ডলারে (৪৫ দিনের মধ্যে বিনা ফিতে)। কোনো মিশনের নিজস্ব হালনাগাদ ফি তালিকা থাকলে সেটি মিলিয়ে নিন। ${CONVERTED_NOTE_BN}`,
      en: `Mission fees are in US dollars under rule 21 (free within 45 days). If a mission publishes a newer fee list, check it. ${CONVERTED_NOTE_EN}`,
    },
    modelDigest: {
      coreRuleBn: 'প্রবাসে জন্ম নিবন্ধন দূতাবাসে: জন্মের প্রমাণ বা ব্যক্তির পাসপোর্টের প্রথম ২ পাতা, পিতা/মাতার পাসপোর্টের প্রথম ৭ পাতা, ঘোষণা; রসিদ ৭ কার্যদিবসে, সনদ পরের ৭ কার্যদিবসে।',
      coreRuleEn: 'Birth registration abroad at the mission: birth proof or first 2 passport pages of the person, first 7 passport pages of a parent, declaration; receipt within 7 working days, certificate within the next 7.',
      appliesWhen: 'বিদেশে থাকা অবস্থায় সন্তানের বা নিজের জন্ম নিবন্ধন করতে চাইলে।',
      doesNotApplyWhen: 'দেশের ভেতরে জন্ম নিবন্ধন (বিধি ৯)।',
      forum: 'বিদেশে বাংলাদেশ দূতাবাস/মিশনের জন্ম ও মৃত্যু নিবন্ধক',
      deadline: '7 + 7 working days',
    },
    keywords: [
      'birth registration abroad',
      'birth registration embassy',
      'probashi jonmo nibondhon',
      'প্রবাসে জন্ম নিবন্ধন',
      'দূতাবাসে জন্ম নিবন্ধন',
      'বিদেশে জন্ম নেওয়া শিশুর জন্ম নিবন্ধন',
    ],
    relatedProvisions: ['birth-death-rules-2018-9', 'birth-death-rules-2018-21'],
  },
  {
    ...base,
    id: 'birth-death-rules-2018-11',
    sectionNumber: 'Rule 11',
    title: {
      bn: 'মৃত্যু নিবন্ধন: কোথায় আবেদন, কী কাগজ লাগে, ৭ কার্যদিবস, বিলম্বের ব্যাখ্যা (বিধি ১১)',
      en: 'Death registration: where to apply, documents, 7 working days, explaining a delay (Rule 11)',
    },
    originalText: must(
      rule(11, 12),
      'birth-death-rules-2018-11',
      '৩ জুলাই, ২০০৬ এর পূর্বে',
      'ময়না তদন্ত প্রতিবেদনের',
      '৭ (সাত) কার্যদিবসের মধ্যে মৃত্যু নিবন্ধন',
      'বিলম্বের কারণ সম্বলিত ব্যাখ্যা',
    ),
    plainExplanation: {
      bn: 'মৃত্যু নিবন্ধনের আবেদন (জমনি ফরম-৪, কাগজে বা অনলাইনে) করতে হয় সেই নিবন্ধকের কাছে যেখানে মৃত ব্যক্তির জন্ম নিবন্ধন হয়েছিল; জন্ম নিবন্ধন অনলাইনে থাকলে আইনানুগ উত্তরাধিকারী মৃত্যুর আগে মৃত ব্যক্তি যেখানে স্থায়ীভাবে থাকতেন সেখানকার নিবন্ধকের কাছেও আবেদন করতে পারেন। ৪৫ দিনের মধ্যে আবেদনে এক বা একাধিক কাগজ লাগে: হাসপাতাল বা চিকিৎসকের মৃত্যু প্রত্যয়ন, স্বাস্থ্যকর্মীর প্রত্যয়ন, ময়নাতদন্ত প্রতিবেদনের সত্যায়িত কপি, কবরস্থান বা শ্মশানের দাফন/সৎকার রসিদ, ইউপি সদস্য বা কাউন্সিলরের প্রত্যয়ন, জানাজা পড়ানো ইমাম বা সৎকারকারী পুরোহিতের প্রত্যয়ন, এসব না পেলে নিবন্ধক যে কাগজ চান; সঙ্গে মৃত ব্যক্তির জন্ম নিবন্ধন সনদ এবং আবেদনকারীর জন্ম নিবন্ধন সনদ বা এনআইডির কপি। কাগজ ঠিক থাকলে নিবন্ধক ৭ কার্যদিবসের মধ্যে মৃত্যু নিবন্ধন করে সনদ দেবেন। মৃত ব্যক্তির কোথাও জন্ম নিবন্ধন না থাকলে নিবন্ধক আগে জন্ম নিবন্ধন করে তারপর মৃত্যু নিবন্ধন করবেন। মৃত্যুর ৪৫ দিন পরে আবেদন করলে বিলম্বের কারণের ব্যাখ্যাও দিতে হয়। সনদ দিতে না পারলে নিবন্ধক কারণসহ লিখিতভাবে জানাবেন। আইন কার্যকরের তারিখ ৩ জুলাই ২০০৬-এর আগে মারা যাওয়া ব্যক্তির মৃত্যু নিবন্ধন এই আইন বা বিধিমালায় করা যায় না।',
      en: "Apply on Form 4 (জমনি ফরম-৪, on paper or online) to the registrar where the deceased's birth was registered; if the birth registration is online, a legal heir may also apply to the registrar of the place where the deceased last lived permanently. Within 45 days the application needs one or more of: a death certificate from the hospital or doctor, a health worker's certification, an attested copy of the post-mortem report, the burial or cremation receipt from the graveyard or cremation ground, a certification from the Union Parishad member or the councillor, a certification from the imam who led the janaza or the priest or person who performed the last rites, or, if none of these can be had, another paper the registrar asks for; together with the deceased's birth registration certificate and the applicant's birth registration certificate or NID copy. If the papers are complete the registrar registers the death and issues the certificate within 7 working days. If the deceased was never birth-registered, the registrar registers the birth first and then the death. An application made more than 45 days after the death must also explain the delay. If the certificate cannot be issued, the registrar must say why in writing. A death that happened before the Act came into force on 3 July 2006 cannot be registered under the Act or these Rules.",
    },
    caution: {
      bn: `২০০৬ সালের ৩ জুলাইয়ের আগের মৃত্যুর জন্য এই পথে সনদ পাওয়া যায় না; উত্তরাধিকারের কাজে তখন অন্য প্রমাণ (যেমন ওয়ারিশ সনদ, আদালতের আদেশ) লাগতে পারে। ${CONVERTED_NOTE_BN}`,
      en: `No death certificate can be issued this way for a death before 3 July 2006; inheritance matters may then need other proof (for example an heirship certificate or a court order). ${CONVERTED_NOTE_EN}`,
    },
    modelDigest: {
      coreRuleBn: 'মৃত্যু নিবন্ধন (জমনি ফরম-৪) জন্ম নিবন্ধনের নিবন্ধকের কাছে; চিকিৎসক/হাসপাতাল, স্বাস্থ্যকর্মী, ময়নাতদন্ত, দাফন/সৎকার রসিদ, ইউপি সদস্য/কাউন্সিলর বা ইমাম/পুরোহিতের যেকোনো প্রত্যয়ন + মৃতের জন্ম সনদ + আবেদনকারীর জন্ম সনদ/এনআইডি; ৭ কার্যদিবসে সনদ; ৪৫ দিন পরে বিলম্বের ব্যাখ্যা; ৩ জুলাই ২০০৬-এর আগের মৃত্যু নিবন্ধন হয় না।',
      coreRuleEn: 'Death registration (Form 4) at the registrar of the birth registration; any of doctor/hospital, health worker, post-mortem, burial/cremation receipt, UP member/councillor or imam/priest certification + deceased\'s birth certificate + applicant\'s birth certificate/NID; certificate in 7 working days; after 45 days explain the delay; deaths before 3 July 2006 cannot be registered.',
      appliesWhen: 'মৃত্যু সনদ পেতে কী কাগজ লাগে, কোথায় আবেদন করতে হয়, দেরিতে আবেদন বা জন্ম নিবন্ধন ছাড়া মারা গেলে কী করবেন জানতে চাইলে।',
      doesNotApplyWhen: 'প্রবাসে মৃত্যু (বিধি ১২); ওয়ারিশ সনদ বা উত্তরাধিকার সনদ।',
      forum: REGISTRAR,
      deadline: '7 working days; 45 days',
    },
    keywords: [
      'death certificate documents',
      'death registration documents',
      'death certificate kivabe pabo',
      'mrittu sonod',
      'mrittu nibondhon kagoj',
      'মৃত্যু সনদ পেতে কি লাগে',
      'মৃত্যু নিবন্ধনের কাগজপত্র',
      'দাফনের রসিদ',
      'ইমামের প্রত্যয়ন',
      'জমনি ফরম-৪',
      'পুরনো মৃত্যু নিবন্ধন',
    ],
    relatedProvisions: ['birth-death-8', 'birth-death-11', 'birth-death-rules-2018-21', 'birth-death-rules-2018-12'],
  },
  {
    ...base,
    id: 'birth-death-rules-2018-12',
    sectionNumber: 'Rule 12',
    title: {
      bn: 'প্রবাসে মারা যাওয়া বাংলাদেশির মৃত্যু নিবন্ধন (বিধি ১২)',
      en: 'Death registration of a Bangladeshi who died abroad (Rule 12)',
    },
    originalText: must(rule(12, 13), 'birth-death-rules-2018-12', 'প্রবাসে কোন বাংলাদেশীর মৃত্যু হইলে'),
    plainExplanation: {
      bn: 'প্রবাসে কোনো বাংলাদেশি মারা গেলে দূতাবাস/মিশনের নিবন্ধক মৃত্যু নিবন্ধন করেন (কাগজে বা অনলাইনে)। লাগে এক বা একাধিক: চিকিৎসকের মৃত ঘোষণার প্রত্যয়ন, হাসপাতালের মৃত্যু প্রত্যয়ন, ময়নাতদন্ত প্রতিবেদনের কপি বা নিবন্ধক যে অন্য কাগজ চান। রসিদ ৭ কার্যদিবসে এবং কাগজ ঠিক থাকলে পরের ৭ কার্যদিবসে সনদ। দূতাবাস মৃত্যুর তথ্য সেই নিবন্ধকের কার্যালয়ে পাঠায় যেখানে মৃত ব্যক্তির জন্ম নিবন্ধন হয়েছিল, এবং আবেদনের প্রিন্ট কপি আবেদনকারী, নিকটাত্মীয় বা সঙ্গীকে দেয়।',
      en: "When a Bangladeshi dies abroad, the registrar at the mission registers the death (on paper or online). It needs one or more of: a doctor's certificate declaring death, the hospital's death certificate, a copy of the post-mortem report, or another paper the registrar asks for. Receipt within 7 working days and, if the papers are complete, the certificate within the next 7 working days. The mission sends the death details to the registrar's office where the deceased's birth was registered and gives the printed application to the applicant, a close relative or a companion of the deceased.",
    },
    caution: { bn: CONVERTED_NOTE_BN, en: CONVERTED_NOTE_EN },
    modelDigest: {
      coreRuleBn: 'প্রবাসে মৃত্যু: দূতাবাসে মৃত্যু নিবন্ধন (চিকিৎসক/হাসপাতালের প্রত্যয়ন, ময়নাতদন্ত বা অন্য কাগজ), ৭ + ৭ কার্যদিবস; তথ্য দেশে জন্ম নিবন্ধকের কাছে যায়।',
      coreRuleEn: 'Death abroad: registered at the mission (doctor/hospital certificate, post-mortem or other paper), 7 + 7 working days; details go to the home birth registrar.',
      appliesWhen: 'বিদেশে মারা যাওয়া প্রবাসীর মৃত্যু সনদ লাগলে।',
      doesNotApplyWhen: 'দেশে মৃত্যু (বিধি ১১)।',
      forum: 'বিদেশে বাংলাদেশ দূতাবাস/মিশনের নিবন্ধক',
      deadline: '7 + 7 working days',
    },
    keywords: [
      'death abroad certificate',
      'probashi mrittu sonod',
      'প্রবাসে মৃত্যু সনদ',
      'বিদেশে মারা গেলে মৃত্যু নিবন্ধন',
      'দূতাবাস মৃত্যু সনদ',
    ],
    relatedProvisions: ['birth-death-rules-2018-11', 'birth-death-rules-2018-21'],
  },
  {
    ...base,
    id: 'birth-death-rules-2018-13',
    sectionNumber: 'Rule 13',
    title: {
      bn: 'হারানো বা নষ্ট জন্ম/মৃত্যু সনদের প্রতিলিপি: কে আবেদন করতে পারেন, ৭ কার্যদিবস (বিধি ১৩)',
      en: 'Copy of a lost or damaged birth/death certificate: who may apply, 7 working days (Rule 13)',
    },
    originalText: must(rule(13, 14), 'birth-death-rules-2018-13', 'জমনি ফরম-৭', 'Duplicate', '৭ (সাত) কার্য দিবসের মধ্যে'),
    plainExplanation: {
      bn: 'জন্ম বা মৃত্যু সনদ হারিয়ে গেলে বা নষ্ট হলে জমনি ফরম-৭-এ বিধি ২১-এর ফি দিয়ে প্রতিলিপির আবেদন করা যায়; নিবন্ধক আবেদন পাওয়ার ৭ কার্যদিবসের মধ্যে প্রতিলিপি দেবেন। আবেদন করতে পারেন: যাঁর সনদ, তাঁর বয়স ১৮ বা তার বেশি হলে তিনি নিজে; জন্ম বা মৃত্যুর তথ্যদাতা; বা জন্ম/মৃত্যুর তথ্যে সংক্ষুব্ধ ব্যক্তি। প্রতিলিপির ওপরে "প্রতিলিপি" বা "Duplicate" লেখা থাকে, প্রথম সনদের ইস্যুর তারিখ বহাল থাকে এবং প্রতিলিপির তারিখও লেখা হয়।',
      en: 'If a birth or death certificate is lost or damaged, apply on Form 7 (জমনি ফরম-7) with the rule 21 fee; the registrar gives the copy within 7 working days of the application. Who may apply: the person named, if 18 or older; the person who gave the birth or death details; or a person aggrieved by the birth or death details. The copy is marked "প্রতিলিপি" or "Duplicate", keeps the original issue date and also shows the date of the copy.',
    },
    caution: {
      bn: `ফি: দেশে ৫০ টাকা, বিদেশে ১ মার্কিন ডলার (বিধি ২১, ক্রমিক ৭)। ${CONVERTED_NOTE_BN}`,
      en: `Fee: 50 taka in Bangladesh, 1 US dollar abroad (rule 21, item 7). ${CONVERTED_NOTE_EN}`,
    },
    modelDigest: {
      coreRuleBn: 'হারানো/নষ্ট জন্ম বা মৃত্যু সনদের প্রতিলিপি: জমনি ফরম-৭, ফি ৫০ টাকা, ৭ কার্যদিবস; আবেদনকারী ১৮+ নিজে, তথ্যদাতা বা সংক্ষুব্ধ ব্যক্তি।',
      coreRuleEn: 'Copy of a lost/damaged birth or death certificate: Form 7, fee 50 taka, 7 working days; the person (18+), the informant or an aggrieved person may apply.',
      appliesWhen: 'জন্ম সনদ বা মৃত্যু সনদ হারিয়ে গেলে, ছিঁড়ে গেলে বা নতুন কপি লাগলে।',
      doesNotApplyWhen: 'সনদে ভুল সংশোধন (ধারা ১৫, বিধি ১৫)।',
      forum: REGISTRAR,
      deadline: '7 working days',
    },
    keywords: [
      'lost birth certificate',
      'duplicate birth certificate',
      'birth certificate copy',
      'jonmo sonod hariye geche',
      'জন্ম সনদ হারিয়ে গেছে',
      'জন্ম সনদের প্রতিলিপি',
      'মৃত্যু সনদ হারানো',
      'সনদের নকল',
      'জমনি ফরম-৭',
    ],
    relatedProvisions: ['birth-death-rules-2018-21', 'birth-death-bdris-services'],
  },
  {
    ...base,
    id: 'birth-death-rules-2018-15',
    sectionNumber: 'Rule 15',
    title: {
      bn: 'জন্ম বা মৃত্যু সনদ সংশোধন ও বাতিল: জমনি ফরম-৮, একাধিক নিবন্ধন বাতিল (বিধি ১৫)',
      en: 'Correcting or cancelling a birth or death certificate: Form 8, cancelling duplicate registrations (Rule 15)',
    },
    originalText: must(rule(15, 16), 'birth-death-rules-2018-15', 'জমনি ফরম-৮', 'একাধিক জন্ম বা মৃত্যু'),
    plainExplanation: {
      bn: 'আইনের ধারা ১১, ১৩ ও ১৫ অনুযায়ী জন্ম বা মৃত্যু সনদ সংশোধন বা বাতিল করা যায়; আবেদন জমনি ফরম-৮-এ বিধি ২১-এর ফি দিয়ে। সরল বিশ্বাসে বা যুক্তিসংগত কারণে কারও নামে একাধিক জন্ম বা মৃত্যু সনদ হয়ে থাকলে ব্যক্তি বা তাঁর আইনানুগ অভিভাবকের আবেদনে নিবন্ধক যাচাই করে অপ্রয়োজনীয় সনদটি বাতিল করবেন। অসৎ উদ্দেশ্যে মিথ্যা তথ্যে একাধিক সনদ নেওয়া হলে নিবন্ধক সেটি বাতিল করে ধারা ২১ অনুযায়ী দণ্ডমূলক ব্যবস্থা নিতে পারেন; বাতিলে সংক্ষুব্ধ ব্যক্তি আবেদন করলে নিবন্ধক শুনানি নেবেন। বাতিল সনদের কথা অফিসের নোটিশ বোর্ডে জানানো হয়।',
      en: 'A birth or death certificate can be corrected or cancelled under sections 11, 13 and 15 of the Act, by applying on Form 8 (জমনি ফরম-৮) with the rule 21 fee. If a person was given more than one birth or death certificate in good faith or for another reasonable cause, the registrar, on the application of the person or their legal guardian, checks and cancels the unneeded one. If several certificates were obtained dishonestly on false information, the registrar can cancel them and take penal action under section 21; a person aggrieved by such a cancellation can ask for a hearing. Cancelled certificates are announced on the office notice board.',
    },
    caution: {
      bn: `সংশোধনের সময়সীমা আইনের ধারা ১৫-তে (৯০ দিনের মধ্যে ৩০ কার্যদিবস; পরে উপজেলা নির্বাহী অফিসার/জেলা প্রশাসক/রেজিস্ট্রার জেনারেল)। ফি: জন্মতারিখসহ তথ্য সংশোধন ১০০ টাকা, অন্য তথ্য ৫০ টাকা (বিধি ২১)। ${CONVERTED_NOTE_BN}`,
      en: `The time limits for a correction are in section 15 of the Act (30 working days if applied within 90 days; after that the UNO/DC/Registrar General decides). Fees: correction 100 taka; other details 50 taka (rule 21). ${CONVERTED_NOTE_EN}`,
    },
    modelDigest: {
      coreRuleBn: 'সংশোধন বা বাতিলের আবেদন জমনি ফরম-৮-এ ফি দিয়ে; সরল বিশ্বাসে একাধিক নিবন্ধন হলে অপ্রয়োজনীয়টি বাতিল; মিথ্যা তথ্যে একাধিক সনদ হলে বাতিল ও ধারা ২১-এ ব্যবস্থা।',
      coreRuleEn: 'Correction or cancellation on Form 8 with the fee; a duplicate registration made in good faith is cancelled on application; certificates obtained on false information are cancelled with action under s.21.',
      appliesWhen: 'জন্ম সনদ সংশোধনের ফরম, দুইটি জন্ম নিবন্ধন থাকলে কী করবেন, বা সনদ বাতিলের প্রশ্নে।',
      doesNotApplyWhen: 'এনআইডি, শিক্ষা বোর্ড বা পাসপোর্ট সংশোধন।',
      forum: REGISTRAR,
    },
    keywords: [
      'two birth certificates',
      'double birth registration',
      'cancel birth certificate',
      'birth certificate correction form',
      'দুইটি জন্ম নিবন্ধন',
      'জন্ম নিবন্ধন বাতিল',
      'একাধিক জন্ম সনদ',
      'জমনি ফরম-৮',
      'jonmo nibondhon batil',
      'duita jonmo nibondhon',
    ],
    relatedProvisions: ['birth-death-15', 'birth-death-21', 'birth-death-rules-2018-21'],
  },
  {
    ...base,
    id: FEE,
    sectionNumber: 'Rule 21',
    title: {
      bn: 'জন্ম ও মৃত্যু নিবন্ধনের ফি (দেশে ও বিদেশে), রসিদ ও ফি মওকুফ (বিধি ২১)',
      en: 'Birth and death registration fees (in Bangladesh and abroad), receipts and fee waivers (Rule 21)',
    },
    originalText: `${r21Intro}\n${FEE_TABLE}\n${r21Rest}`,
    plainExplanation: {
      bn: 'ফি (দেশে / বিদেশে): জন্ম বা মৃত্যুর ৪৫ দিনের মধ্যে নিবন্ধন বিনা ফিতে; ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত ২৫ টাকা / ১ মার্কিন ডলার; ৫ বছর পরে ৫০ টাকা / ১ ডলার; তথ্য সংশোধনের আবেদন ১০০ টাকা / ২ ডলার; জন্মতারিখ ছাড়া নাম, পিতা-মাতার নাম, ঠিকানা ইত্যাদি সংশোধন ৫০ টাকা / ১ ডলার; বাংলা ও ইংরেজিতে মূল বা সংশোধিত সনদ বিনা ফিতে; সনদের নকল ৫০ টাকা / ১ ডলার। রসিদ ছাড়া কোনো ফি নেওয়া যাবে না; মৃত্যু নিবন্ধনের জন্য জন্ম নিবন্ধন করতে হলে সেই জন্ম নিবন্ধনে ফি লাগে না। সহায়-সম্বলহীন ব্যক্তির সন্তান, প্রতিবন্ধী, ১৮ বছরের কম এতিম ইত্যাদির ক্ষেত্রে নিবন্ধক ফি সম্পূর্ণ বা আংশিক মওকুফ করতে পারেন; সরকারও মওকুফ বা গেজেটে ফি নতুন করে ঠিক করতে পারে।',
      en: 'Fees (in Bangladesh / abroad): registering a birth or death within 45 days is free; from 45 days to 5 years, 25 taka / 1 US dollar; after 5 years, 50 taka / 1 dollar; an application to correct information, 100 taka / 2 dollars; correcting details other than the date of birth (name, parents\' names, address and so on), 50 taka / 1 dollar; the original or corrected certificate in Bangla and English, free; a copy of the certificate, 50 taka / 1 dollar. No fee may be taken without a receipt; a birth registration needed for a death registration is free. The registrar may waive the fee fully or partly for the children of destitute people, persons with disabilities, orphans under 18 and similar cases; the government may also waive fees or re-fix them by gazette notification.',
    },
    caution: {
      bn: `গেজেটের ক্রমিক ৪ "তথ্য সংশোধনের জন্য আবেদন ফি ১০০ টাকা" আর ক্রমিক ৫ জন্মতারিখ ছাড়া অন্য তথ্য ৫০ টাকা; ORGBDR-এর ওয়েবসাইট ক্রমিক ৪-কে "জন্ম তারিখ সংশোধন" বলে দেখায়। সরকার ফি পুনর্নির্ধারণ করতে পারে; টাকা দেওয়ার আগে bdris.gov.bd বা নিবন্ধকের কার্যালয়ে মিলিয়ে নিন এবং রসিদ নিন। ${CONVERTED_NOTE_BN}`,
      en: `Item 4 of the gazette reads "application fee for correcting information: 100 taka" and item 5 covers details other than the date of birth at 50 taka; the ORGBDR website shows item 4 as "date of birth correction". The government can re-fix fees; check bdris.gov.bd or the registrar's office before paying and always take a receipt. ${CONVERTED_NOTE_EN}`,
    },
    modelDigest: {
      coreRuleBn: '৪৫ দিনের মধ্যে বিনা ফিতে; ৪৫ দিন–৫ বছর ২৫ টাকা (বিদেশে ১ ডলার); ৫ বছর পরে ৫০ টাকা (১ ডলার); সংশোধন ১০০ টাকা (২ ডলার), জন্মতারিখ ছাড়া অন্য তথ্য ৫০ টাকা (১ ডলার); মূল/সংশোধিত সনদ বিনা ফিতে; নকল ৫০ টাকা (১ ডলার); রসিদ বাধ্যতামূলক; দরিদ্র, প্রতিবন্ধী, এতিমের ফি মওকুফ হতে পারে।',
      coreRuleEn: 'Free within 45 days; 45 days–5 years 25 taka (1 USD abroad); after 5 years 50 taka (1 USD); correction 100 taka (2 USD), details other than date of birth 50 taka (1 USD); original/corrected certificate free; copy 50 taka (1 USD); receipt required; waiver possible for the destitute, persons with disabilities and orphans.',
      appliesWhen: 'জন্ম বা মৃত্যু নিবন্ধন, সংশোধন বা সনদের নকলের ফি, দূতাবাসের ফি, রসিদ বা ফি মওকুফ জানতে চাইলে।',
      doesNotApplyWhen: 'এনআইডি, পাসপোর্ট বা শিক্ষা বোর্ডের ফি।',
      forum: REGISTRAR,
      deadline: '45 days (free)',
    },
    keywords: [
      'birth registration fee abroad',
      'embassy birth registration fee dollar',
      'birth registration fee waiver',
      'birth registration receipt',
      'জন্ম নিবন্ধন ফি',
      'দূতাবাসে জন্ম নিবন্ধন ফি',
      'ফি মওকুফ',
      'জন্ম নিবন্ধনের রসিদ',
      'মৃত্যু নিবন্ধন ফি',
      'jonmo nibondhon fee koto',
    ],
    relatedProvisions: ['birth-death-fee-schedule', 'birth-death-15', 'birth-death-rules-2018-9', 'birth-death-rules-2018-13', 'birth-death-rules-2018-15'],
  },
  {
    ...base,
    id: 'birth-death-rules-2018-22',
    sectionNumber: 'Rule 22',
    title: {
      bn: 'কোন কোন কাজে জন্ম নিবন্ধন সনদ লাগে (বিধি ২২)',
      en: 'Where a birth registration certificate is used (Rule 22)',
    },
    originalText: must(rule(22, 23), 'birth-death-rules-2018-22', 'ব্যাংক হিসাব খোলা', 'ট্রেড লাইসেন্স প্রাপ্তি'),
    plainExplanation: {
      bn: 'বয়স প্রমাণে আইনের ধারা ১৮(৩)-এর ক্ষেত্রগুলো ছাড়াও এসব কাজে জন্ম নিবন্ধন সনদ বা তার সত্যায়িত কপি ব্যবহার করা যায়: ব্যাংক হিসাব খোলা; আমদানি-রপ্তানি লাইসেন্স; গ্যাস, পানি, টেলিফোন ও বিদ্যুৎ সংযোগ; টিআইএন; ঠিকাদারি লাইসেন্স; বাড়ির নকশা অনুমোদন; গাড়ির রেজিস্ট্রেশন; ট্রেড লাইসেন্স; টিকাসহ যেকোনো চিকিৎসা সেবা; স্থানীয় সরকার প্রতিষ্ঠানের যেকোনো সেবা; এবং সরকার গেজেটে যে কাজ যোগ করে।',
      en: 'Besides the cases in section 18(3) of the Act for proving age, a birth registration certificate or an attested copy can be used for: opening a bank account; import and export licences; gas, water, telephone and electricity connections; a TIN; a contractor\'s licence; approval of a building plan; vehicle registration; a trade licence; any medical service, including vaccination; any service from a local government institution; and any other use the government adds by gazette notification.',
    },
    caution: { bn: CONVERTED_NOTE_BN, en: CONVERTED_NOTE_EN },
    modelDigest: {
      coreRuleBn: 'ব্যাংক হিসাব, আমদানি-রপ্তানি ও ঠিকাদারি লাইসেন্স, গ্যাস-পানি-বিদ্যুৎ-টেলিফোন সংযোগ, টিআইএন, বাড়ির নকশা, গাড়ির রেজিস্ট্রেশন, ট্রেড লাইসেন্স, চিকিৎসা ও স্থানীয় সরকারের সেবায় জন্ম সনদ ব্যবহার করা যায়।',
      coreRuleEn: 'A birth certificate can be used for bank accounts, import/export and contractor licences, utility connections, TIN, building plans, vehicle registration, trade licences, medical care and local government services.',
      appliesWhen: 'কোন কাজে জন্ম সনদ লাগে বা জন্ম সনদ দিয়ে কোন সেবা নেওয়া যায় জানতে চাইলে।',
      doesNotApplyWhen: 'জন্ম সনদ না দেখানোর শাস্তি বা বাধ্যতামূলক কাজের তালিকা (আইনের ধারা ১৮)।',
      forum: REGISTRAR,
    },
    keywords: [
      'where birth certificate needed',
      'birth certificate uses',
      'জন্ম সনদ কোথায় লাগে',
      'জন্ম নিবন্ধন কেন দরকার',
      'jonmo sonod kothay lage',
    ],
    relatedProvisions: ['birth-death-18', 'birth-death-rules-2018-9'],
  },
];

// ------------------------------------------------------------------------------------------- apply
const upsert = (list, items) => {
  for (const it of items) {
    const i = list.findIndex((x) => x.id === it.id);
    if (i >= 0) list[i] = { ...it, ...(list[i].contentHash ? { contentHash: list[i].contentHash } : {}) };
    else list.push(it);
  }
};

const acts = read('acts.json');
upsert(acts, [act]);
write('acts.json', acts, '\n');

const provisions = read('provisions.json');
const ids = new Set(provisions.map((p) => p.id));
// relatedProvisions may only point at provisions that exist (birth-death-18 may not be in the corpus).
for (const p of provisionsToAdd) {
  p.relatedProvisions = p.relatedProvisions.filter((r) => ids.has(r) || provisionsToAdd.some((q) => q.id === r));
}
upsert(provisions, provisionsToAdd);
write('provisions.json', provisions);

// ------------------------------------------------------------------------------------------ procedures
const procedures = read('procedures.json');
const byId = new Map(procedures.map((p) => [p.id, p]));
for (const id of ['proc_birth_registration', 'proc_birth_late_registration', 'proc_birth_certificate_correction', 'proc_death_registration']) {
  if (!byId.has(id)) throw new Error(`${id} missing: run scripts/ingest_wave1_birth_death.mjs first`);
}
const addBasis = (pr, ...more) => {
  pr.legalBasis = [...new Set([...pr.legalBasis, ...more])];
};
const addUrl = (pr) => {
  pr.sourceUrls = [...new Set([...pr.sourceUrls, RULES_URL])];
};
const renumber = (steps) => steps.map((s, i) => ({ ...s, order: i + 1 }));
const appealRefusal = {
  bn: 'নিবন্ধক নিবন্ধন না করলে বা সনদ না দিলে লিখিত কারণ চান; সিদ্ধান্তে সংক্ষুব্ধ হলে আইনের ধারা ২০ অনুযায়ী আপিল করা যায় (বিধি ৯(৪), বিধি ২৩)। সমস্যা হলে BDRIS হেল্পলাইন ১৬১৫২-এ যোগাযোগ করুন এবং আবেদনের রসিদ রেখে দিন।',
  en: 'If the registrar does not register the birth or issue the certificate, ask for the reason in writing; a person aggrieved by the decision can appeal under section 20 of the Act (rule 9(4), rule 23). For other trouble call the BDRIS helpline 16152 and keep the application receipt.',
  sourceId: 'birth-death-rules-2018-9',
};
const birthDocsWithin45 = [
  {
    bn: 'জমনি ফরম-১ অনুযায়ী আবেদনপত্র (কাগজে বা অনলাইনে; অনলাইনে করলে প্রিন্ট কপি নিবন্ধকের কাছে জমা দিতে হয়)। নিজের জন্ম নিবন্ধনের জন্য আবেদন করলে আবেদনকারীর পাসপোর্ট সাইজ ছবি।',
    en: "Application on Form 1 (জমনি ফরম-১; on paper or online — an online application's printout is handed to the registrar). A passport-size photo of the applicant when applying for one's own birth registration.",
  },
  {
    bn: 'জন্মস্থান ও জন্মতারিখের প্রমাণ: হাসপাতাল বা চিকিৎসা প্রতিষ্ঠানের ছাড়পত্র বা জন্ম সংক্রান্ত সনদের সত্যায়িত কপি, বার্থ অ্যাটেনডেন্টের প্রত্যয়ন বা অন্য কোনো প্রমাণপত্র।',
    en: "Proof of the place and date of birth: the hospital's discharge paper or an attested copy of its birth certificate, a birth attendant's certification, or other proof.",
  },
  {
    bn: 'স্থায়ী ঠিকানার প্রমাণ: নিজ, পিতা-মাতা বা দাদা-দাদির নামে স্থায়ী ঠিকানার বাড়ির হালনাগাদ কর পরিশোধের রসিদ, অথবা পিতা-মাতা বা দাদা-দাদির এনআইডি বা পাসপোর্টে লেখা স্থায়ী ঠিকানা, বা অন্য প্রমাণ। নদীভাঙনে ঠিকানা হারালে জমি/বাড়ি কেনার দলিল বা খাজনা-কর রসিদ; স্থায়ী ঠিকানা না থাকলে "অপ্রাপ্য" লিখে জন্মস্থানে নিবন্ধন।',
    en: 'Proof of the permanent address: an up-to-date tax receipt for the home declared as the permanent address in the name of the person, a parent or a grandparent, or the permanent address on a parent\'s or grandparent\'s NID or passport, or other proof. After river erosion, a land/house deed or rent and tax receipts; with no permanent address, registration at the place of birth with the address written as "not available".',
  },
  {
    bn: 'প্রযোজ্য ক্ষেত্রে পিতা ও মাতার জন্ম নিবন্ধন নম্বর বা জাতীয় পরিচয়পত্র নম্বরসহ তাঁদের সনদ।',
    en: "Where relevant, the father's and mother's birth registration or NID numbers with their certificates.",
  },
  {
    bn: 'আগে জন্ম নিবন্ধন হয়নি এই মর্মে আবেদন ফরমে আবেদনকারীর ঘোষণা।',
    en: "The applicant's declaration on the form that the birth was not registered before.",
  },
];
const birthDocsLate = [
  {
    bn: 'জন্মের ৫ বছরের মধ্যে আবেদন করলে: আবেদনপত্রে ইপিআই কর্মীর প্রত্যয়ন অথবা ইপিআই (টিকা) কার্ডের কপি।',
    en: "If applying within 5 years of the birth: an EPI worker's certification on the form or a copy of the EPI (vaccination) card.",
  },
  {
    bn: 'জন্মের ৫ বছর পরে আবেদন করলে: বয়স প্রমাণে উপযুক্ত চিকিৎসকের প্রত্যয়নপত্র।',
    en: "If applying more than 5 years after the birth: a qualified doctor's certificate of age.",
  },
  {
    bn: 'অথবা: প্রাথমিক শিক্ষা সমাপনী, জুনিয়র স্কুল সার্টিফিকেট, বা মাধ্যমিক স্কুল সার্টিফিকেট (এসএসসি) বা সমমান পরীক্ষার সনদ।',
    en: 'Or: the Primary Education Completion, Junior School Certificate, or Secondary School Certificate (SSC) or equivalent certificate.',
  },
];

// proc_birth_registration
{
  const pr = byId.get('proc_birth_registration');
  addBasis(pr, 'birth-death-rules-2018-9', 'birth-death-rules-2018-3');
  addUrl(pr);
  pr.documents = birthDocsWithin45;
  const keep = pr.steps.filter((s) => !/birth-death-rules-2018/.test(s.sourceId || ''));
  const i = keep.findIndex((s) => s.sourceId === 'birth-death-11');
  keep.splice(
    i,
    0,
    {
      bn: 'নিবন্ধক ১৫ কার্যদিবসের মধ্যে সনদ দেওয়ার সম্ভাব্য তারিখ লিখে আবেদনকারীর অংশে সই করে ফেরত দেবেন।',
      en: "Within 15 working days the registrar signs the applicant's part of the form with the likely delivery date and hands it back.",
      sourceId: 'birth-death-rules-2018-9',
    },
    {
      bn: 'কাগজপত্র ঠিক থাকলে এবং আগে কোথাও নিবন্ধন না থাকলে নিবন্ধক সর্বোচ্চ ৫ কার্যদিবসে নিবন্ধন করে জন্ম সনদ দেবেন।',
      en: 'If the papers are complete and there is no earlier registration, the registrar registers the birth and hands over the certificate within at most 5 working days.',
      sourceId: 'birth-death-rules-2018-9',
    },
    {
      bn: 'এতিম, প্রতিবন্ধী, তৃতীয় লিঙ্গ, পিতৃ/মাতৃপরিচয়হীন বা ঠিকানাহীন হওয়ায় তথ্য কম থাকলে নিবন্ধক প্রত্যাখ্যান করতে পারবেন না; যে তথ্য নেই সেখানে "অপ্রাপ্য" লেখা হবে।',
      en: 'The registrar cannot refuse because details are missing for an orphan, a person with disability, a third-gender person, a person of unknown parentage or with no address; the missing items are written as "not available".',
      sourceId: 'birth-death-rules-2018-3',
    },
  );
  pr.steps = renumber(keep);
  pr.ifRefused = appealRefusal;
}

// proc_birth_late_registration
{
  const pr = byId.get('proc_birth_late_registration');
  addBasis(pr, 'birth-death-rules-2018-9');
  addUrl(pr);
  pr.documents = [...birthDocsWithin45, ...birthDocsLate];
  pr.fees = pr.fees.filter((f) => f.sourceId !== FEE);
  pr.fees.push(
    {
      condition: {
        bn: 'বিদেশে বাংলাদেশ দূতাবাসের মাধ্যমে: ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত ১ মার্কিন ডলার, ৫ বছর পরে ১ মার্কিন ডলার (বিধি ২১)',
        en: 'Abroad, through a Bangladesh mission: 1 US dollar from 45 days to 5 years, 1 US dollar after 5 years (rule 21)',
      },
      amountBdt: null,
      sourceId: FEE,
    },
    {
      condition: {
        bn: 'সহায়-সম্বলহীন ব্যক্তির সন্তান, প্রতিবন্ধী বা ১৮ বছরের কম এতিমের ক্ষেত্রে নিবন্ধক ফি সম্পূর্ণ বা আংশিক মওকুফ করতে পারেন',
        en: 'The registrar may waive the fee fully or partly for the child of a destitute person, a person with disability or an orphan under 18',
      },
      amountBdt: 0,
      sourceId: FEE,
    },
  );
  const keep = pr.steps.filter((s) => !/birth-death-rules-2018/.test(s.sourceId || ''));
  const i = keep.findIndex((s) => s.sourceId === 'birth-death-11');
  keep.splice(
    i,
    0,
    {
      bn: '৪৫ দিন পরের আবেদনে সাধারণ কাগজের সঙ্গে বয়সের প্রমাণ দিন: ৫ বছরের মধ্যে ইপিআই কার্ড বা ইপিআই কর্মীর প্রত্যয়ন; ৫ বছর পরে চিকিৎসকের প্রত্যয়ন; অথবা পিইসি, জেএসসি বা এসএসসি/সমমান সনদ।',
      en: "For an application after 45 days add proof of age: within 5 years an EPI card or EPI worker's certification; after 5 years a doctor's certificate; or a PEC, JSC or SSC/equivalent certificate.",
      sourceId: 'birth-death-rules-2018-9',
    },
    {
      bn: 'নিবন্ধক ১৫ কার্যদিবসের মধ্যে সম্ভাব্য তারিখসহ রসিদ দেবেন এবং কাগজ ঠিক থাকলে সর্বোচ্চ ৫ কার্যদিবসে নিবন্ধন করবেন।',
      en: 'The registrar gives a receipt with the likely date within 15 working days and, if the papers are complete, registers within at most 5 working days.',
      sourceId: 'birth-death-rules-2018-9',
    },
  );
  pr.steps = renumber(keep);
  pr.ifRefused = appealRefusal;
}

// proc_birth_certificate_correction
{
  const pr = byId.get('proc_birth_certificate_correction');
  addBasis(pr, 'birth-death-rules-2018-15');
  addUrl(pr);
  pr.documents = [
    {
      bn: 'জমনি ফরম-৮ অনুযায়ী সংশোধনের আবেদন (অনলাইনে bdris.gov.bd/br/correction থেকেও করা যায়)।',
      en: 'The correction application on Form 8 (জমনি ফরম-৮; it can also be made online at bdris.gov.bd/br/correction).',
    },
    {
      bn: 'বিধি ২১-এর ফি পরিশোধের রসিদ (রসিদ ছাড়া কোনো ফি নেওয়া যায় না)।',
      en: 'The receipt for the rule 21 fee (no fee may be taken without a receipt).',
    },
    {
      bn: 'যে তথ্যটি সঠিক তা প্রমাণের কাগজ, যেমন এসএসসি/সমমান সনদ বা পিতা-মাতার এনআইডি; বিধিমালায় নির্দিষ্ট তালিকা নেই, তাই নিবন্ধকের কার্যালয় থেকে জেনে নিন।',
      en: "Papers that prove the correct entry, such as the SSC/equivalent certificate or the parents' NIDs; the Rules give no fixed list, so ask the registrar's office.",
    },
  ];
  pr.fees = pr.fees.filter((f) => f.sourceId !== FEE);
  pr.fees.push({
    condition: {
      bn: 'বিদেশে বাংলাদেশ দূতাবাসের মাধ্যমে: তথ্য সংশোধন ২ মার্কিন ডলার; জন্মতারিখ ছাড়া অন্য তথ্য সংশোধন ১ মার্কিন ডলার (বিধি ২১)',
      en: 'Abroad, through a Bangladesh mission: correction 2 US dollars; details other than the date of birth 1 US dollar (rule 21)',
    },
    amountBdt: null,
    sourceId: FEE,
  });
  const keep = pr.steps.filter((s) => !/birth-death-rules-2018/.test(s.sourceId || ''));
  keep.push({
    bn: 'একই ব্যক্তির নামে ভুল করে দুটি জন্ম নিবন্ধন হয়ে থাকলে নিজে বা আইনানুগ অভিভাবক আবেদন করলে নিবন্ধক যাচাই করে অপ্রয়োজনীয়টি বাতিল করবেন।',
    en: 'If one person was registered twice by mistake, the person or their legal guardian can apply and the registrar will check and cancel the unneeded registration.',
    sourceId: 'birth-death-rules-2018-15',
  });
  pr.steps = renumber(keep);
}

// proc_death_registration
{
  const pr = byId.get('proc_death_registration');
  addBasis(pr, 'birth-death-rules-2018-11');
  addUrl(pr);
  pr.documents = [
    {
      bn: 'জমনি ফরম-৪ অনুযায়ী মৃত্যু নিবন্ধনের আবেদন (কাগজে বা অনলাইনে; অনলাইনে করলে প্রিন্ট কপি নিবন্ধকের কাছে জমা দিতে হয়)।',
      en: "The death registration application on Form 4 (জমনি ফরম-৪; on paper or online — an online application's printout is handed to the registrar).",
    },
    {
      bn: 'নিচের যেকোনো এক বা একাধিক: হাসপাতাল বা চিকিৎসকের মৃত্যু প্রত্যয়নপত্র; স্বাস্থ্যকর্মীর প্রত্যয়ন; ময়নাতদন্ত প্রতিবেদনের সত্যায়িত কপি; কবরস্থান বা শ্মশানের কেয়ারটেকারের দাফন/সৎকার রসিদের কপি; ইউপি সদস্য, পৌরসভা/সিটি কর্পোরেশনের কাউন্সিলর বা ক্যান্টনমেন্ট এক্সিকিউটিভ অফিসারের প্রত্যয়ন; জানাজা পড়ানো ইমাম বা অন্য ধর্মে পুরোহিত/সৎকারকারীর প্রত্যয়ন; এসব না পেলে নিবন্ধক যে কাগজ চান।',
      en: "One or more of: the hospital's or doctor's death certificate; a health worker's certification; an attested copy of the post-mortem report; a copy of the burial or cremation receipt from the graveyard or cremation-ground caretaker; a certification from the Union Parishad member, the Pourashava or City Corporation councillor or the Cantonment Executive Officer; a certification from the imam who led the janaza or, in other religions, the priest or person who performed the last rites; or, if none of these can be had, another paper the registrar asks for.",
    },
    {
      bn: 'মৃত ব্যক্তির জন্ম নিবন্ধন সনদ।',
      en: "The deceased's birth registration certificate.",
    },
    {
      bn: 'আবেদনকারীর জন্ম নিবন্ধন সনদ বা জাতীয় পরিচয়পত্রের কপি।',
      en: "A copy of the applicant's birth registration certificate or NID.",
    },
    {
      bn: 'মৃত্যুর ৪৫ দিন পরে আবেদন করলে: বিলম্বের কারণের লিখিত ব্যাখ্যা।',
      en: 'If applying more than 45 days after the death: a written explanation of the delay.',
    },
  ];
  pr.fees = pr.fees.filter((f) => f.sourceId !== FEE);
  pr.fees.push({
    condition: {
      bn: 'মৃত্যু নিবন্ধনের জন্য মৃত ব্যক্তির জন্ম নিবন্ধন করতে হলে সেই জন্ম নিবন্ধনে কোনো ফি নেই (বিধি ২১(২) শর্তাংশ)',
      en: "No fee for the deceased's birth registration when it is needed for the death registration (rule 21(2) proviso)",
    },
    amountBdt: 0,
    sourceId: FEE,
  });
  const keep = pr.steps.filter((s) => !/birth-death-rules-2018/.test(s.sourceId || ''));
  const i = keep.findIndex((s) => s.sourceId === 'birth-death-11');
  keep.splice(
    i,
    0,
    {
      bn: 'আবেদন করুন সেই নিবন্ধকের কাছে যেখানে মৃত ব্যক্তির জন্ম নিবন্ধন হয়েছিল; জন্ম নিবন্ধন অনলাইনে থাকলে আইনানুগ উত্তরাধিকারী মৃত ব্যক্তির শেষ স্থায়ী বাসস্থানের নিবন্ধকের কাছেও আবেদন করতে পারেন।',
      en: "Apply to the registrar where the deceased's birth was registered; if that birth registration is online, a legal heir may also apply to the registrar of the deceased's last permanent home.",
      sourceId: 'birth-death-rules-2018-11',
    },
    {
      bn: 'মৃত ব্যক্তির কোথাও জন্ম নিবন্ধন না থাকলে নিবন্ধক আগে জন্ম নিবন্ধন করে তারপর মৃত্যু নিবন্ধন করবেন।',
      en: 'If the deceased was never birth-registered, the registrar registers the birth first and then the death.',
      sourceId: 'birth-death-rules-2018-11',
    },
    {
      bn: 'কাগজপত্র ঠিক থাকলে নিবন্ধক ৭ কার্যদিবসের মধ্যে মৃত্যু নিবন্ধন করে সনদ দেবেন; না দিতে পারলে কারণসহ লিখিতভাবে জানাবেন।',
      en: 'If the papers are complete the registrar registers the death and issues the certificate within 7 working days; if not, the registrar must give the reason in writing.',
      sourceId: 'birth-death-rules-2018-11',
    },
    {
      bn: '৩ জুলাই ২০০৬-এর আগে মারা যাওয়া ব্যক্তির মৃত্যু নিবন্ধন এই আইন বা বিধিমালায় করা যায় না।',
      en: 'A death before 3 July 2006 cannot be registered under the Act or the Rules.',
      sourceId: 'birth-death-rules-2018-11',
    },
  );
  pr.steps = renumber(keep);
  pr.ifRefused = {
    bn: 'নিবন্ধক সনদ না দিলে কারণসহ লিখিত জবাব চান (বিধি ১১(১০)); সিদ্ধান্তে সংক্ষুব্ধ হলে আইনের ধারা ২০ অনুযায়ী আপিল করা যায়। সমস্যা হলে BDRIS হেল্পলাইন ১৬১৫২।',
    en: 'If the registrar does not issue the certificate, ask for the written reason (rule 11(10)); a person aggrieved by the decision can appeal under section 20 of the Act. For other trouble call the BDRIS helpline 16152.',
    sourceId: 'birth-death-rules-2018-11',
  };
}

// New: proc_birth_death_certificate_duplicate (lost or damaged certificate)
const duplicate = {
  id: 'proc_birth_death_certificate_duplicate',
  lifeStage: 'birth_identity',
  topic: 'birth_registration',
  title: {
    bn: 'হারানো বা নষ্ট জন্ম/মৃত্যু সনদের প্রতিলিপি (নকল) পাওয়া',
    en: 'Getting a copy of a lost or damaged birth or death certificate',
  },
  legalBasis: ['birth-death-rules-2018-13'],
  office: 'office_type_birth_registrar',
  online: {
    url: 'https://bdris.gov.bd/br/reprint/add',
    label: { bn: 'BDRIS: জন্ম নিবন্ধন সনদ পুনঃমুদ্রণ', en: 'BDRIS: reprint a birth registration certificate' },
  },
  documents: [
    {
      bn: 'জমনি ফরম-৭ অনুযায়ী প্রতিলিপির আবেদন।',
      en: 'The application for a copy on Form 7 (জমনি ফরম-৭).',
    },
    {
      bn: 'ফি পরিশোধের রসিদ।',
      en: 'The fee receipt.',
    },
    {
      bn: 'সনদের জন্ম নিবন্ধন নম্বর জানা থাকলে তা; না জানলে everify.bdris.gov.bd-এ নাম ও জন্মতারিখ দিয়ে খুঁজে দেখুন।',
      en: 'The birth registration number if you know it; if not, search everify.bdris.gov.bd with the name and date of birth.',
    },
  ],
  fees: [
    {
      condition: {
        bn: 'বাংলা ও ইংরেজি উভয় ভাষায় সনদের নকল (দেশে)',
        en: 'A copy of the certificate in both Bangla and English (in Bangladesh)',
      },
      amountBdt: 50,
      sourceId: FEE,
    },
    {
      condition: {
        bn: 'বিদেশে বাংলাদেশ দূতাবাসের মাধ্যমে নকল: ১ মার্কিন ডলার',
        en: 'A copy through a Bangladesh mission abroad: 1 US dollar',
      },
      amountBdt: null,
      sourceId: FEE,
    },
  ],
  timeLimit: {
    bn: 'আবেদন পাওয়ার ৭ কার্যদিবসের মধ্যে নিবন্ধক প্রতিলিপি দেবেন।',
    en: 'The registrar gives the copy within 7 working days of the application.',
    sourceId: 'birth-death-rules-2018-13',
  },
  steps: renumber([
    {
      bn: 'কে আবেদন করতে পারেন: যাঁর সনদ, তাঁর বয়স ১৮ বা বেশি হলে তিনি নিজে; জন্ম বা মৃত্যুর তথ্যদাতা; বা জন্ম/মৃত্যুর তথ্যে সংক্ষুব্ধ ব্যক্তি।',
      en: 'Who may apply: the person named, if 18 or older; the person who gave the birth or death details; or a person aggrieved by those details.',
      sourceId: 'birth-death-rules-2018-13',
    },
    {
      bn: 'যে নিবন্ধকের কার্যালয়ে নিবন্ধন হয়েছিল সেখানে জমনি ফরম-৭-এ আবেদন করুন এবং ফি দিয়ে রসিদ নিন; জন্ম সনদ পুনঃমুদ্রণের অনলাইন আবেদন: https://bdris.gov.bd/br/reprint/add',
      en: 'Apply on Form 7 at the registrar\'s office where the registration was made, pay the fee and take a receipt; online reprint of a birth certificate: https://bdris.gov.bd/br/reprint/add',
      sourceId: 'birth-death-bdris-services',
    },
    {
      bn: 'নিবন্ধক আবেদন ও ফি ঠিক থাকলে আবেদনকারীর অংশে সই করে দেবেন এবং ৭ কার্যদিবসের মধ্যে প্রতিলিপি দেবেন।',
      en: "If the application and fee are in order, the registrar signs the applicant's part and gives the copy within 7 working days.",
      sourceId: 'birth-death-rules-2018-13',
    },
    {
      bn: 'প্রতিলিপির ওপরে "প্রতিলিপি" বা "Duplicate" লেখা থাকে এবং প্রথম সনদের ইস্যুর তারিখই বহাল থাকে।',
      en: 'The copy is marked "প্রতিলিপি" or "Duplicate" and keeps the original issue date.',
      sourceId: 'birth-death-rules-2018-13',
    },
    {
      bn: 'নতুন সনদের কয়েকটি সত্যায়িত ফটোকপি করে রাখুন।',
      en: 'Keep a few attested photocopies of the new certificate.',
      sourceId: null,
    },
  ]),
  ifRefused: {
    bn: 'প্রতিলিপি না দিলে লিখিত কারণ চান; সিদ্ধান্তে সংক্ষুব্ধ হলে আইনের ধারা ২০ অনুযায়ী আপিল করা যায়। BDRIS হেল্পলাইন ১৬১৫২।',
    en: 'If the copy is not given, ask for the reason in writing; a person aggrieved by the decision can appeal under section 20 of the Act. BDRIS helpline 16152.',
    sourceId: 'birth-death-bdris-services',
  },
  draftType: null,
  sourceUrls: [RULES_URL, 'https://bdris.gov.bd/'],
  retrievalDate: RETRIEVED,
  reviewStatus: 'auto_checked',
  blockedSources: [],
};
upsert(procedures, [duplicate]);

// The Rules 2018 are no longer blocked anywhere. The mission-fee PDF stays listed (a newer mission list may differ).
for (const pr of procedures) {
  if (!Array.isArray(pr.blockedSources)) continue;
  pr.blockedSources = pr.blockedSources
    .filter((b) => b.url !== RULES_URL && !/Rules,? 2018|বিধিমালা,? ২০১৮/.test(typeof b === 'string' ? b : b.item || ''))
    .map((b) =>
      typeof b === 'object' && /foreign-mission fee/i.test(b.item || '')
        ? {
            ...b,
            item: 'BDRIS foreign-mission fee list (newer than the Rules 2018 rule 21 dollar fees, if it differs)',
            status: 'BLOCKED — scanned image-only PDF; the rule 21 dollar fees from the Rules 2018 are used meanwhile',
          }
        : b,
    );
}
write('procedures.json', procedures, '\n');

// ------------------------------------------------------------------------------------------ lifeEvents
const le = read('lifeEvents.json');
const leBefore = JSON.stringify(le);
const addTo = (t, key, more) => {
  t[key] = [...new Set([...(t[key] || []), ...more])];
};
for (const st of le.stages) {
  for (const t of st.topics) {
    if (t.id === 'birth_registration') {
      addTo(t, 'actIds', [ACT_ID]);
      addTo(t, 'provisionIds', ['birth-death-rules-2018-3', 'birth-death-rules-2018-9', 'birth-death-rules-2018-10', 'birth-death-rules-2018-13', FEE, 'birth-death-rules-2018-22']);
      addTo(t, 'procedureIds', ['proc_birth_death_certificate_duplicate']);
      t.need = 'Done (Rules 2018 converted from the Bijoy gazette). Still open: a newer foreign-mission fee list, if any (scanned PDF).';
    }
    if (t.id === 'birth_certificate_correction') {
      addTo(t, 'actIds', [ACT_ID]);
      addTo(t, 'provisionIds', ['birth-death-rules-2018-15', FEE]);
      t.need = 'Done (Rules 2018 rule 15 and fees). The Rules give no fixed list of supporting papers for a correction.';
    }
    if (t.id === 'death_registration') {
      addTo(t, 'actIds', [ACT_ID]);
      addTo(t, 'provisionIds', ['birth-death-rules-2018-11', 'birth-death-rules-2018-12', 'birth-death-rules-2018-13', FEE]);
      t.need = 'Done (Rules 2018 rules 11–13 and fees).';
    }
  }
}
// lifeEvents.json is plain 2-space JSON with a final newline.
if (JSON.stringify(le) !== leBefore) write('lifeEvents.json', le, '\n');

console.log(
  `[wave1.1] ${ACT_ID}: ${provisionsToAdd.length} provisions; 4 procedures filled from the Rules; proc_birth_death_certificate_duplicate added; lifeEvents patched`,
);
