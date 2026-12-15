/**
 * Wave 1.4 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): e-Passport procedure, fees, helpline, and GRS.
 *
 * Adds to src/data/corpus/ (idempotent: re-running replaces the same ids):
 *   - acts.json        act_dip_official_notices (DIP official fee schedule & Citizen's Charter on dip.gov.bd; not a statute)
 *   - provisions.json  three verified DIP notices verbatim from docs/official_sources/wave1_verified_sources.md
 *                      section 3.1 (retrieved 2026-12-14), all reviewStatus "auto_checked":
 *                        - passport-dip-fee-schedule      (static DIP fee table, Last updated: 19 জানুয়ারী 2020)
 *                        - passport-dip-citizens-charter  (online/PDF application, NID/BRC age rules, A-Challan, NOC/GO, reissue & lost GD)
 *                        - passport-dip-helpline-grs      (helpline 16445 / +8809666716445-6 and 3-tier GRS)
 *   - procedures.json  proc_epassport_application (with official update date on every fee row)
 *   - lifeEvents.json  passport_services points at act_dip_official_notices, the 3 provisions, proc_epassport_application, and offline topic epassport
 *
 * Only verified text is used. Still BLOCKED (manual PDF drop, see wave1_verified_sources.md section 3.2) and
 * therefore NOT ingested: epassport.gov.bd 5-step / fee / urgent pages (HTTP 403), Home Ministry Circular
 * 58.00.0000.043.99.002.24 (Part-2).97 dated 18 Feb 2025 relaxing police verification (scanned image-only PDF),
 * Home Ministry Circular dated 13 Dec 2022 on passport info correction & re-issue (scanned PDF with garbled OCR;
 * hence proc_epassport_correction is NOT created), and the Oct 2026 DIP Citizen's Charter PDF.
 *
 * Run: node scripts/ingest_wave1_epassport.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v, nl = '') => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + nl, 'utf8');

const RETRIEVED = '2026-12-14';
const PASSPORT_ORDER_URL = 'https://bdlaws.minlaw.gov.bd/act-445.html';
const DIP_URL = 'https://dip.gov.bd/';
const DIP_FEE_URL = 'https://dip.gov.bd/pages/static-pages/6922e0bd933eb65569e2868c';
const DIP_CHARTER_URL = 'https://dip.gov.bd/pages/static-pages/6922e033933eb65569e25f86';
const EPASSPORT_PORTAL_URL = 'https://www.epassport.gov.bd/';
const ACT_ID = 'act_dip_official_notices';
const DIP_FORUM = 'ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (বিভাগীয় পাসপোর্ট ও ভিসা অফিস / আঞ্চলিক পাসপোর্ট অফিস — হেল্পলাইন ১৬৪৪৫)';

// ---------------------------------------------------------------------------------------------- act
const act = {
  id: ACT_ID,
  name: {
    en: "e-Passport: official DIP fee schedule, Citizen's Charter, helpline and grievance redress",
    bn: 'ই-পাসপোর্ট: ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তরের (DIP) অফিসিয়াল ফি তালিকা, সেবা প্রদান প্রতিশ্রুতি, হেল্পলাইন ও অভিযোগ প্রতিকার',
  },
  actNumber: 'Official notices on dip.gov.bd (not a statute)',
  year: 2026,
  categories: ['rights'],
  officialUrl: DIP_URL,
  legalStatus: 'active',
  notes: {
    en: "Verbatim official Department of Immigration & Passports (DIP) web pages retrieved 2026-12-14 (docs/official_sources/wave1_verified_sources.md section 3.1), operating under The Bangladesh Passport Order, 1973 (act-445.html). Note: the static DIP fee schedule page displays 'Last updated: 19 জানুয়ারী 2020'. Still blocked (needs manual PDF drop): epassport.gov.bd instruction/fee pages (HTTP 403), Home Ministry 18 Feb 2025 police-verification circular (scanned PDF), Home Ministry 13 Dec 2022 passport correction circular (scanned PDF), and Oct 2026 DIP Charter PDF.",
    bn: '২০২৬-১২-১৪ তারিখে সংগৃহীত ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তরের (DIP) অফিসিয়াল ওয়েবপেজের হুবহু পাঠ (docs/official_sources/wave1_verified_sources.md অধ্যায় ৩.১), যা বাংলাদেশ পাসপোর্ট আদেশ, ১৯৭৩ (act-445.html)-এর অধীনে পরিচালিত। উল্লেখ্য, DIP-এর স্থির ফি পাতায় "Last updated: 19 জানুয়ারী 2020" লেখা আছে। এখনো যোগ করা হয়নি (হাতে PDF যাচাই বাকি): epassport.gov.bd-এর নির্দেশনা ও ফি পাতা (HTTP 403), পুলিশ ভেরিফিকেশন শিথিল সংক্রান্ত ১৮ ফেব্রুয়ারি ২০২৫-এর স্বরাষ্ট্র মন্ত্রণালয়ের পরিপত্র (স্ক্যান করা PDF), তথ্য সংশোধন সংক্রান্ত ১৩ ডিসেম্বর ২০২২-এর পরিপত্র (স্ক্যান করা PDF), এবং অক্টোবর ২০২৬-এর সিটিজেন চার্টার PDF।',
  },
};

// --------------------------------------------------------------------------------------- provisions
const base = {
  actId: ACT_ID,
  categories: ['rights'],
  primaryCategory: 'rights',
  applicableScope: 'administrative_complaint',
  originalLanguage: 'bn',
  retrievalDate: RETRIEVED,
  legalStatus: 'active',
  reviewStatus: 'auto_checked',
};

const provisionsToAdd = [
  {
    ...base,
    id: 'passport-dip-fee-schedule',
    sectionNumber: 'DIP official e-Passport fee schedule (Last updated: 19 January 2020)',
    title: {
      bn: 'DIP অফিসিয়াল ই-পাসপোর্ট ফি তালিকা ও বিতরণের সময় (সর্বশেষ হালনাগাদ: ১৯ জানুয়ারি ২০২০)',
      en: 'DIP official e-Passport fee schedule and delivery timelines (Last updated: 19 January 2020)',
    },
    originalText: [
      'পাসপোর্ট ফি সংক্রান্ত',
      'Last updated: 19 জানুয়ারী 2020',
      'ই-পাসপোর্ট আবেদন অনলাইনে দাখিল করার সময়ে পাসপোর্ট ফি পরিশোধ করা যাবে। পাসপোর্ট ফি স্বয়ংক্রিয়ভাবে হিসাব করা হবে। বাংলাদেশস্থ পাসপোর্ট অফিসের আবেদন দাখিলের ক্ষেত্রে অনলাইনে পেমেন্ট করা যাবে।',
      'অনলাইন পেমেন্ট ছাড়াও ওয়ান ব্যাংক, প্রিমিয়ার ব্যাংক, সোনালী ব্যাংক, ট্রাস্ট ব্যাংক, ব্যাংক এশিয়া এবং ঢাকা ব্যাংকে নির্ধারিত ফি জমা দেওয়া যাবে',
      'আঞ্চলিক পাসপোর্ট অফিসে পাসপোর্ট ফি:',
      'Passport with 48 pages and 5 years validity',
      '- Regular delivery within 21 days: TK 4,025',
      '- Express delivery within 10 days: TK 6,325',
      '- Super Express delivery within 2 days: TK 8,625',
      'Passport with 48 pages and 10 years validity',
      '- Regular delivery within 21 days: TK 5,750',
      '- Express delivery within 10 days: TK 8,050',
      '- Super Express delivery within 2 days: TK 10,350',
      'Passport with 64 pages and 5 years validity',
      '- Regular delivery within 21 days: TK 6,325',
      '- Express delivery within 10 days: TK 8,625',
      '- Super Express delivery within 2 days: TK 12,075',
      'Passport with 64 pages and 10 years validity',
      '- Regular delivery within 21 days: TK 8,050',
      '- Express delivery within 10 days: TK 10,350',
      '- Super Express delivery within 2 days: TK 13,800',
    ].join('\n'),
    plainExplanation: {
      bn: 'ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তরের (dip.gov.bd) প্রকাশিত ফি তালিকা অনুযায়ী (পৃষ্ঠায় সর্বশেষ হালনাগাদ: ১৯ জানুয়ারি ২০২০): আঞ্চলিক পাসপোর্ট অফিসে ৪৮ পৃষ্ঠা ৫ বছর মেয়াদি ই-পাসপোর্ট — সাধারণ (২১ দিনের মধ্যে) ৪,০২৫ টাকা, জরুরি (১০ দিনের মধ্যে) ৬,৩২৫ টাকা, অতি জরুরি (২ দিনের মধ্যে) ৮,৬২৫ টাকা। ৪৮ পৃষ্ঠা ১০ বছর মেয়াদি — সাধারণ ৫,৭৫০ টাকা, জরুরি ৮,০৫০ টাকা, অতি জরুরি ১০,৩৫০ টাকা। ৬৪ পৃষ্ঠা ৫ বছর মেয়াদি — সাধারণ ৬,৩২৫ টাকা, জরুরি ৮,৬২৫ টাকা, অতি জরুরি ১২,০৭৫ টাকা। ৬৪ পৃষ্ঠা ১০ বছর মেয়াদি — সাধারণ ৮,০৫০ টাকা, জরুরি ১০,৩৫০ টাকা, অতি জরুরি ১৩,৮০০ টাকা। অনলাইনে আবেদনের সময় স্বয়ংক্রিয়ভাবে ফি হিসাব ও পরিশোধ করা যায়; এছাড়া ওয়ান ব্যাংক, প্রিমিয়ার ব্যাংক, সোনালী ব্যাংক, ট্রাস্ট ব্যাংক, ব্যাংক এশিয়া ও ঢাকা ব্যাংকে ফি জমা দেওয়া যায়।',
      en: 'Under the fee schedule published on dip.gov.bd (marked Last updated: 19 January 2020): at Regional Passport Offices in Bangladesh, a 48-page 5-year e-Passport costs TK 4,025 (Regular, within 21 days), TK 6,325 (Express, within 10 days), or TK 8,625 (Super Express, within 2 days). A 48-page 10-year e-Passport costs TK 5,750 (Regular), TK 8,050 (Express), or TK 10,350 (Super Express). A 64-page 5-year e-Passport costs TK 6,325 (Regular), TK 8,625 (Express), or TK 12,075 (Super Express). A 64-page 10-year e-Passport costs TK 8,050 (Regular), TK 10,350 (Express), or TK 13,800 (Super Express). Fees are calculated automatically and payable online during submission, or at One Bank, Premier Bank, Sonali Bank, Trust Bank, Bank Asia, and Dhaka Bank.',
    },
    caution: {
      bn: 'DIP-এর এই স্থির ফি পাতায় "Last updated: 19 জানুয়ারী 2020" উল্লেখ রয়েছে এবং epassport.gov.bd-এর ফি পাতা এখনো হাতে যাচাই বাকি। ফি জমা দেওয়ার আগে অনলাইন আবেদনের স্বয়ংক্রিয় হিসাব বা আঞ্চলিক পাসপোর্ট অফিসে সর্বশেষ হার মিলিয়ে নিন।',
      en: 'This static DIP page displays "Last updated: 19 জানুয়ারী 2020" and the live epassport.gov.bd fee page has not been manually verified yet. Confirm the current auto-calculated amount during online application or at the Regional Passport Office before paying.',
    },
    modelDigest: {
      coreRuleBn: 'DIP ফি তালিকা (সর্বশেষ হালনাগাদ ১৯ জানুয়ারি ২০২০): ৪৮ পৃষ্ঠা ৫ বছর — সাধারণ (২১ দিন) ৪,০২৫, জরুরি (১০ দিন) ৬,৩২৫, অতি জরুরি (২ দিন) ৮,৬২৫ টাকা; ৪৮ পৃষ্ঠা ১০ বছর — ৫,৭৫০ / ৮,০৫০ / ১০,৩৫০ টাকা; ৬৪ পৃষ্ঠা ৫ বছর — ৬,৩২৫ / ৮,৬২৫ / ১২,০৭৫ টাকা; ৬৪ পৃষ্ঠা ১০ বছর — ৮,০৫০ / ১০,৩৫০ / ১৩,৮০০ টাকা। অনলাইন বা নির্ধারিত ৬ ব্যাংকে জমা।',
      coreRuleEn: 'DIP fee schedule (Last updated 19 Jan 2020): 48p 5y — Regular (21d) TK 4,025, Express (10d) TK 6,325, Super Express (2d) TK 8,625; 48p 10y — 5,750 / 8,050 / 10,350; 64p 5y — 6,325 / 8,625 / 12,075; 64p 10y — 8,050 / 10,350 / 13,800. Payable online or at 6 designated banks.',
      appliesWhen: 'ই-পাসপোর্ট করার ফি কত, ৪৮ বা ৬৪ পৃষ্ঠার ৫/১০ বছরের খরচ, সাধারণ/জরুরি/অতি জরুরি ডেলিভারির সময় বা কোন ব্যাংকে টাকা জমা দিতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'বিদেশে বাংলাদেশ মিশনের পাসপোর্ট ফি (যাচাই হয়নি) বা পাসপোর্ট প্রত্যাখ্যানের বিরুদ্ধে আপিল (অনুচ্ছেদ ১০)।',
      forum: DIP_FORUM,
      deadline: '21 days (Regular) / 10 days (Express) / 2 days (Super Express)',
    },
    sourceUrl: DIP_FEE_URL,
    keywords: [
      'epassport fee bangladesh',
      'e-passport fee 48 pages 64 pages',
      'passport fee 5 years 10 years',
      'regular express super express passport delivery days',
      'passport bank payment achallan',
      'epassport korte koto taka lage',
      'passport er fee koto',
      'ই-পাসপোর্ট ফি তালিকা',
      'পাসপোর্ট করতে কত টাকা লাগে',
      '৪৮ পৃষ্ঠা ৬৪ পৃষ্ঠা পাসপোর্ট ফি',
      'জরুরি পাসপোর্ট ফি',
    ],
    relatedProvisions: ['passport-5', 'passport-dip-citizens-charter', 'passport-dip-helpline-grs'],
  },
  {
    ...base,
    id: 'passport-dip-citizens-charter',
    sectionNumber: "DIP Citizen's Charter: e-Passport application, documents and re-issue (সেবা প্রদান প্রতিশ্রুতি)",
    title: {
      bn: 'ই-পাসপোর্ট আবেদন পদ্ধতি, প্রয়োজনীয় কাগজপত্র ও রি-ইস্যু নিয়ম (DIP সেবা প্রদান প্রতিশ্রুতি)',
      en: "e-Passport application method, required documents and re-issue rules (DIP Citizen's Charter)",
    },
    originalText: [
      '(ক) ইলেকট্রনিক (E-Passport) পাসপোর্ট ইস্যু',
      'সেবা প্রদান পদ্ধতি: অফলাইন (PDF) অথবা অনলাইনের মাধ্যমে আবেদন গ্রহণ করা হয়। আবেদনকারী যে এলাকায় বসবাস করেন সেই এলাকা সংশ্লিষ্ট বিভাগীয় পাসপোর্ট ও ভিসা অফিস অথবা আঞ্চলিক পাসপোর্ট অফিস হতে এই সেবা প্রদান করা হয়।',
      'প্রয়োজনীয় কাগজপত্র:',
      '১) অনলাইনে /অফলাইনে (PDF) পূরণকৃত আবেদন ১ কপি, উল্লেখ্য হাতে লেখা আবেদন গ্রহণযোগ্য নয়।',
      '২) ১ (এক) কপি জাতীয় পরিচয়পত্র (NID-২০ বছরের ঊর্ধে) অথবা ডিজিটাল জন্ম নিবন্ধন সনদ (BRC-১৮ বছরের নিন্মে) ; ১৮-২০ বছরের বয়সীদের ক্ষেত্রে NID/BRC প্রযোজ্য হবে।',
      '* অপ্রাপ্ত বয়স্ক (১৮ বছরের কম) যাদের NID নাই, তার পিতা / মাতা’র জাতীয় পরিচয়পত্র (NID) প্রযোজ্য হবে।',
      '* উল্লেখ্য যে NID/BRC এর মূল কপি প্রদর্শন বাধ্যতামূলক;',
      '৩) পাসপোর্ট ফি জমাদানের এ-চালান (Automated challan) কপি।',
      '৪) মন্ত্রণালয়/বিভাগ/অধিদপ্তর/ পরিদপ্তর/ অধস্তন অফিস এবং স্বায়ত্বশাসিত সংস্হা/ কর্পোরেশনে কর্মরত কর্মকর্তা/কর্মচারীদের ক্ষেত্রেঃ আবেদনকারীর অনুকুলে প্রদত্ত অনাপত্তিসনদ (NOC/GO)ইস্যুকারী কর্তৃপক্ষের ওয়েবসাইটে আপলোড/প্রদর্শিত থাকা; ১ সেট আবেদন ফরম; ১ (এক) কপি জাতীয় পরিচয়পত্র।',
      '৮) দত্তক/ অভিভাবকত্ব গ্রহণের ক্ষেত্রে স্বরাষ্ট্র মন্ত্রণালয় সুরক্ষা সেবা বিভাগ কর্তৃক জারিকৃত আদেশ।',
      '৯) রি-ইস্যু আবেদনের ক্ষেত্রেঃ অপরিবর্তিত তথ্যের আবেদনে ফরম পূরণ (পৃষ্ঠা-১ এর ক্রমিক ১-৩৭) সহ পাসপোর্ট এর ফটোকপি। পরিবর্তিত তথ্যের আবেদনে ফরম (পৃষ্ঠা-২ও ৩) পূরণসহ পাসপোর্ট এর ফটোকপি। পূর্ববর্তী মূল পাসপোর্ট প্রদর্শন বাধ্যতামূলক। উল্লেখ্য, হারানো (LOST) ই-পাসপোর্ট এর ক্ষেত্রে মূল জিডি (GD) দাখিল করতে হবে।',
      '১০) ০৬ বছর বয়সের নিন্মের আবেদনের ক্ষেত্রে ৩R সাইজের ল্যাব প্রিন্ট রঙ্গিন ছবি।',
      '১১) তথ্য পরিবর্তনের ক্ষেত্রে স্বরাষ্ট্র মন্ত্রণালয় কর্তৃক জারিকৃত পরিপত্র, (৫৮.০০.০০০০.০৪৩.৯৯.০০২.২৪.(অংশ-২).৯৭; তারিখ: ১৮ ফেব্রুয়ারি ২০২৫) এর নির্দেশনা মোতাবেক প্রযোজ্য ডকুমেন্ট দাখিল করতে হবে।',
    ].join('\n'),
    plainExplanation: {
      bn: 'DIP সেবা প্রদান প্রতিশ্রুতি অনুযায়ী: ই-পাসপোর্টের আবেদন অনলাইনে বা অফলাইনে (PDF পূরণ করে) বসবাসের এলাকার সংশ্লিষ্ট বিভাগীয় পাসপোর্ট ও ভিসা অফিস বা আঞ্চলিক পাসপোর্ট অফিসে দিতে হয়; হাতে লেখা আবেদন গ্রহণযোগ্য নয়। প্রয়োজনীয় কাগজপত্র: পূরণকৃত আবেদন ১ কপি; মূল কপি প্রদর্শনসহ ২০ বছরের ঊর্ধ্বে এনআইডি, ১৮ বছরের নিচে ডিজিটাল জন্ম নিবন্ধন সনদ (BRC) ও পিতা/মাতার এনআইডি, এবং ১৮–২০ বছর বয়সীদের ক্ষেত্রে এনআইডি বা BRC; ফি জমাদানের এ-চালান (A-Challan) কপি; ৬ বছরের কম বয়সী শিশুর ৩R সাইজের ল্যাব প্রিন্ট রঙিন ছবি; সরকারি/স্বায়ত্তশাসিত/কর্পোরেশন কর্মীদের ক্ষেত্রে কর্তৃপক্ষের ওয়েবসাইটে আপলোডকৃত NOC/GO; দত্তক/অভিভাবকত্বে স্বরাষ্ট্র মন্ত্রণালয়ের সুরক্ষা সেবা বিভাগের আদেশ। রি-ইস্যুর ক্ষেত্রে আগের মূল পাসপোর্ট দেখানো বাধ্যতামূলক ও ফটোকপি দিতে হয়, আর হারানো ই-পাসপোর্টের ক্ষেত্রে থানার মূল জিডি (GD) দাখিল করতে হয়।',
      en: "Under the DIP Citizen's Charter: e-Passport applications are accepted online or as filled PDF forms (handwritten forms are not accepted) at the Divisional Passport & Visa Office or Regional Passport Office covering the applicant's residence. Required papers: 1 copy filled application; identity document with mandatory display of the original — NID for over 20 years, digital Birth Registration Certificate (BRC) plus parents' NID for minors under 18 without NID, and NID or BRC for ages 18–20; A-Challan fee payment copy; a 3R lab-print colour photo for children under 6; NOC/GO uploaded on the issuing authority's website for government/autonomous/corporation staff; Security Services Division order for adoption/guardianship. For re-issue, showing the previous original passport (with a photocopy) is mandatory, and a lost e-Passport requires submitting the original police General Diary (GD).",
    },
    caution: {
      bn: 'তথ্য পরিবর্তন ও পুলিশ ভেরিফিকেশন সংক্রান্ত ১৮ ফেব্রুয়ারি ২০২৫ এবং ১৩ ডিসেম্বর ২০২২-এর স্বরাষ্ট্র মন্ত্রণালয়ের পরিপত্রগুলো স্ক্যান করা PDF হওয়ায় সেগুলোর পূর্ণ পাঠ এখনো এখানে সংরক্ষিত নেই; তথ্য সংশোধনের কাগজপত্র পাসপোর্ট অফিস থেকে যাচাই করে নিন।',
      en: 'The full texts of the Home Ministry circulars dated 18 February 2025 and 13 December 2022 (police verification and data correction) are scanned PDFs not yet stored here; confirm specific data-change papers with the passport office.',
    },
    modelDigest: {
      coreRuleBn: 'ই-পাসপোর্ট আবেদনে অনলাইন/PDF ফরম (হাতে লেখা নয়), মূল প্রদর্শনসহ NID (>২০ বছর) বা ডিজিটাল জন্ম সনদ BRC (<১৮ বছর, সাথে পিতা/মাতার NID; ১৮–২০ বছরে NID/BRC), এ-চালান কপি, <৬ বছরে ৩R রঙিন ছবি, সরকারি কর্মীদের ওয়েবসাইটে আপলোডকৃত NOC/GO লাগে। রি-ইস্যুতে আগের মূল পাসপোর্ট প্রদর্শন এবং হারানো পাসপোর্টে মূল জিডি বাধ্যতামূলক।',
      coreRuleEn: 'e-Passport needs online/PDF form (no handwritten forms), original display of NID (>20 yrs) or digital BRC (<18 yrs + parents’ NID; 18–20 NID/BRC), A-Challan receipt, 3R colour photo (<6 yrs), website-uploaded NOC/GO for govt staff. Re-issue requires showing previous original passport; lost e-Passport requires original police GD.',
      appliesWhen: 'ই-পাসপোর্ট করতে বা রি-ইস্যু করতে কী কী কাগজপত্র লাগে, বয়সভেদে এনআইডি না জন্ম সনদ লাগে, বা হারানো পাসপোর্টে কী দিতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'পাসপোর্ট জব্দ বা প্রত্যাখ্যানের আইনি আপিল (পাসপোর্ট আদেশ ১৯৭৩ অনুচ্ছেদ ৬, ৭ ও ১০)।',
      forum: DIP_FORUM,
    },
    sourceUrl: DIP_CHARTER_URL,
    keywords: [
      'epassport required documents bangladesh',
      'e-passport application papers nid brc',
      'minor child passport documents 3r photo',
      'lost epassport gd reissue rules',
      'government employee passport noc go',
      'passport korte ki ki kagoj lage',
      'ই-পাসপোর্ট করতে কী কী কাগজপত্র লাগে',
      'শিশুর পাসপোর্ট করতে কী লাগে',
      'পাসপোর্ট রিনিউ বা রি-ইস্যু কাগজপত্র',
      'হারানো পাসপোর্ট জিডি',
    ],
    relatedProvisions: ['passport-5', 'passport-dip-fee-schedule', 'passport-dip-helpline-grs'],
  },
  {
    ...base,
    id: 'passport-dip-helpline-grs',
    sectionNumber: 'DIP helpline 16445 and Grievance Redress System (GRS)',
    title: {
      bn: 'ই-পাসপোর্ট হেল্পলাইন ১৬৪৪৫ ও অভিযোগ প্রতিকার ব্যবস্থাপনা (GRS)',
      en: 'e-Passport helpline 16445 and Grievance Redress System (GRS)',
    },
    originalText: [
      'হেল্পলাইন: বাংলাদেশ থেকে ১৬৪৪৫ এবং প্রবাস/বিদেশ থেকে ০৯৬৬৬৭১৬৪৪৫ / ০৯৬৬৬৭১৬৪৪৬',
      'অভিযোগ প্রতিকার ব্যবস্থাপনা (GRS):',
      '১. দায়িত্বপ্রাপ্ত কর্মকর্তা সমাধান দিতে না পারলে -> অভিযোগ নিষ্পত্তি কর্মকর্তা (অনিক), ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (dadmin@passport.gov.bd) — নিষ্পত্তির সময়সীমা: ৩০ কার্যদিবস (সাধারণ), ৪০ কার্যদিবস (তদন্তের উদ্যোগ গৃহীত হলে)।',
      '২. ফোকাল পয়েন্ট কর্মকর্তা নির্দিষ্ট সময়ে সমাধান দিতে না পারলে -> আপিল কর্মকর্তা, সুরক্ষা সেবা বিভাগ, স্বরাষ্ট্র মন্ত্রণালয় (budget2@ssd.gov.bd) — ২০ কার্যদিবস।',
      '৩. আপিল কর্মকর্তা নির্দিষ্ট সময়ে সমাধান দিতে না পারলে -> মন্ত্রিপরিষদ বিভাগের অভিযোগ ব্যবস্থাপনা সেল (secycnr@cabinet.gov.bd) — ৬০ কার্যদিবস।',
    ].join('\n'),
    plainExplanation: {
      bn: 'ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তরের অফিসিয়াল কল সেন্টার/হেল্পলাইন নম্বর বাংলাদেশ থেকে ১৬৪৪৫ এবং বিদেশ থেকে ০৯৬৬৬৭১৬৪৪৫ বা ০৯৬৬৬৭১৬৪৪৬। পাসপোর্ট সেবা নিয়ে দায়িত্বপ্রাপ্ত কর্মকর্তা সমাধান না দিলে অভিযোগ প্রতিকার ব্যবস্থাপনায় (GRS) তিন ধাপে অভিযোগ করা যায়: (১) অভিযোগ নিষ্পত্তি কর্মকর্তা (অনিক), DIP (dadmin@passport.gov.bd) — সাধারণ ক্ষেত্রে ৩০ কার্যদিবস এবং তদন্ত হলে ৪০ কার্যদিবস; (২) তা না হলে আপিল কর্মকর্তা, সুরক্ষা সেবা বিভাগ, স্বরাষ্ট্র মন্ত্রণালয় (budget2@ssd.gov.bd) — ২০ কার্যদিবস; (৩) এরপর মন্ত্রিপরিষদ বিভাগের অভিযোগ ব্যবস্থাপনা সেল (secycnr@cabinet.gov.bd) — ৬০ কার্যদিবস।',
      en: 'The official Department of Immigration & Passports (DIP) helpline is 16445 from within Bangladesh and 09666716445 or 09666716446 from abroad. Under the DIP Grievance Redress System (GRS), if the responsible officer fails to resolve a service issue, complaints escalate in three stages: (1) GRS Focal Point Officer (ANIK), DIP (dadmin@passport.gov.bd) — 30 working days (40 working days if an inquiry is initiated); (2) Appellate Officer, Security Services Division, Ministry of Home Affairs (budget2@ssd.gov.bd) — 20 working days; (3) Grievance Management Cell, Cabinet Division (secycnr@cabinet.gov.bd) — 60 working days.',
    },
    caution: {
      bn: 'পাসপোর্ট ইস্যু আইনগতভাবে প্রত্যাখ্যান বা জব্দ (impound/revoke) করা হলে বাংলাদেশ পাসপোর্ট আদেশ, ১৯৭৩-এর অনুচ্ছেদ ১০ অনুযায়ী লিখিত আদেশের বিরুদ্ধে নির্ধারিত আপিল কর্তৃপক্ষের কাছে আপিল করার সংবিধিবদ্ধ অধিকারও রয়েছে।',
      en: 'If a passport is formally refused, impounded, or revoked, you also have the statutory right to appeal against the written order under Article 10 of The Bangladesh Passport Order, 1973.',
    },
    modelDigest: {
      coreRuleBn: 'ই-পাসপোর্ট হেল্পলাইন দেশে ১৬৪৪৫, বিদেশে ০৯৬৬৬৭১৬৪৪৫ / ০৯৬৬৬৭১৬৪৪৬। সেবা সমস্যায় GRS অভিযোগ: (১) অনিক, DIP (dadmin@passport.gov.bd) ৩০/৪০ কার্যদিবস; (২) আপিল কর্মকর্তা, সুরক্ষা সেবা বিভাগ (budget2@ssd.gov.bd) ২০ কার্যদিবস; (৩) মন্ত্রিপরিষদ বিভাগ সেল (secycnr@cabinet.gov.bd) ৬০ কার্যদিবস।',
      coreRuleEn: 'e-Passport helpline is 16445 (domestic) and 09666716445 / 09666716446 (abroad). GRS escalation: (1) DIP ANIK (dadmin@passport.gov.bd, 30/40 working days) -> (2) Security Services Division Appellate Officer (budget2@ssd.gov.bd, 20 working days) -> (3) Cabinet Division Cell (secycnr@cabinet.gov.bd, 60 working days).',
      appliesWhen: 'ই-পাসপোর্ট হেল্পলাইন নম্বর ১৬৪৪৫ বা পাসপোর্ট অফিসের বিলম্ব/সেবা সমস্যায় কোথায় অভিযোগ (GRS) করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'এনআইডি হেল্পলাইন (১০৫) বা জন্ম নিবন্ধন হেল্পলাইন (১৬১৫২)।',
      forum: DIP_FORUM,
    },
    sourceUrl: DIP_CHARTER_URL,
    keywords: [
      'epassport helpline 16445',
      'dip call center number',
      'passport complaint grs bangladesh',
      'passport delay complaint email',
      'ই-পাসপোর্ট হেল্পলাইন ১৬৪৪৫',
      'পাসপোর্ট কল সেন্টার নম্বর',
      'পাসপোর্ট অভিযোগ প্রতিকার অনিক',
    ],
    relatedProvisions: ['passport-10', 'passport-5', 'passport-dip-citizens-charter'],
  },
];

// --------------------------------------------------------------------------------------- procedures
const FEE_PROV = 'passport-dip-fee-schedule';
const CHARTER_PROV = 'passport-dip-citizens-charter';
const GRS_PROV = 'passport-dip-helpline-grs';

const BLOCKED_EPASSPORT_PORTAL = {
  item: 'e-Passport Portal 5-Step, Fees, Instructions & Urgent Application Pages (epassport.gov.bd)',
  url: 'https://www.epassport.gov.bd/instructions/five-step-to-your-epassport',
  status: 'BLOCKED — needs manual PDF drop (all 4 epassport.gov.bd instruction/fee URLs returned HTTP 403 Access Denied)',
};
const BLOCKED_POLICE_VERIFICATION = {
  item: 'Ministry of Home Affairs Circular Relaxing Police Verification (৫৮.০০.০০০০.০৪৩.৯৯.০০২.২৪ (অংশ-২).৯৭, 18 February 2025)',
  url: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/dde7e9c842ec4e4e9815fcf377688b71.pdf',
  status: 'BLOCKED — needs manual PDF drop (scanned image-only PDF, empty text layer)',
};
const BLOCKED_CORRECTION_CIRCULAR = {
  item: 'Ministry of Home Affairs Circular on Passport Info Correction & Re-issue (৫৮.০০.০০০০.০৪৩.৩২.০০৭.১৭ (অংশ).১৫৮, 13 December 2022)',
  url: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/6865f2a2b73c4ac6a747007d7cc62a07.pdf',
  status: 'BLOCKED — needs manual PDF drop (scanned PDF with garbled OCR layer; proc_epassport_correction deferred until verified)',
};
const BLOCKED_CHARTER_PDF = {
  item: "DIP Citizen's Charter PDF (Oct 2026) & 18+ 10-Year Validity Circular (23 Jan 2023)",
  url: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2026/10/74b80c70-bfbe-4667-bc2d-55bb466f7155.pdf',
  status: 'BLOCKED — needs manual PDF drop (scanned/unverified PDFs)',
};

const FEE_NOTE_BN = 'DIP ফি তালিকা, সর্বশেষ হালনাগাদ: ১৯ জানুয়ারি ২০২০';
const FEE_NOTE_EN = 'DIP fee schedule, Last updated: 19 January 2020';

const feeRow = (bnLabel, enLabel, amountBdt) => ({
  condition: {
    bn: `${bnLabel} (${FEE_NOTE_BN})`,
    en: `${enLabel} (${FEE_NOTE_EN})`,
  },
  amountBdt,
  sourceId: FEE_PROV,
});

const procedures = [
  {
    id: 'proc_epassport_application',
    lifeStage: 'birth_identity',
    topic: 'passport_services',
    office: 'office_type_passport_office',
    title: {
      bn: 'ই-পাসপোর্ট (e-Passport) আবেদন ও রি-ইস্যু',
      en: 'e-Passport application and re-issue',
    },
    legalBasis: ['passport-5', CHARTER_PROV, FEE_PROV],
    online: {
      url: EPASSPORT_PORTAL_URL,
      label: {
        bn: 'ই-পাসপোর্ট অনলাইন পোর্টাল',
        en: 'e-Passport online portal',
      },
    },
    documents: [
      {
        bn: 'অনলাইনে বা অফলাইনে (PDF) পূরণকৃত আবেদন ফরম ১ কপি (হাতে লেখা আবেদন গ্রহণযোগ্য নয়)।',
        en: '1 copy of the application form filled online or offline as a PDF (handwritten applications are not accepted).',
      },
      {
        bn: 'পরিচয়পত্র (মূল কপি প্রদর্শন বাধ্যতামূলক): ২০ বছরের ঊর্ধ্বে জাতীয় পরিচয়পত্র (NID) ১ কপি; ১৮ বছরের নিচে ডিজিটাল জন্ম নিবন্ধন সনদ (BRC) এবং NID না থাকলে পিতা/মাতার NID; ১৮–২০ বছর বয়সীদের ক্ষেত্রে NID অথবা BRC।',
        en: "Identity document (showing the original is mandatory): 1 copy of NID (over 20 years); digital Birth Registration Certificate (BRC) plus father's/mother's NID for minors under 18 without NID; NID or BRC for ages 18–20.",
      },
      {
        bn: 'পাসপোর্ট ফি জমাদানের এ-চালান (Automated challan / A-Challan) বা অনলাইন/নির্ধারিত ব্যাংকের পেমেন্ট কপি।',
        en: 'A-Challan (Automated challan) or online/designated bank passport fee payment copy.',
      },
      {
        bn: '৬ বছর বয়সের নিচের আবেদনকারীর ক্ষেত্রে ৩R সাইজের ল্যাব প্রিন্ট রঙিন ছবি।',
        en: '3R-size lab-print colour photograph for applicants under 6 years of age.',
      },
      {
        bn: 'সরকারি, স্বায়ত্তশাসিত বা কর্পোরেশনে কর্মরত কর্মকর্তা/কর্মচারীদের ক্ষেত্রে: ইস্যুকারী কর্তৃপক্ষের ওয়েবসাইটে আপলোড/প্রদর্শিত অনাপত্তিসনদ (NOC/GO)।',
        en: "For government, autonomous, or corporation employees: No Objection Certificate (NOC) or Government Order (GO) uploaded and displayed on the issuing authority's website.",
      },
      {
        bn: 'দত্তক বা অভিভাবকত্ব গ্রহণের ক্ষেত্রে: স্বরাষ্ট্র মন্ত্রণালয়ের সুরক্ষা সেবা বিভাগ কর্তৃক জারিকৃত আদেশ।',
        en: 'For adoption or guardianship cases: order issued by the Security Services Division, Ministry of Home Affairs.',
      },
      {
        bn: 'রি-ইস্যু আবেদনের ক্ষেত্রে: পূর্ববর্তী মূল পাসপোর্ট প্রদর্শন বাধ্যতামূলক ও ফটোকপি; হারানো (LOST) ই-পাসপোর্টের ক্ষেত্রে থানার মূল জিডি (GD) কপি।',
        en: 'For re-issue applications: photocopy and mandatory display of the previous original passport; for a lost (LOST) e-Passport, the original police General Diary (GD).',
      },
    ],
    fees: [
      feeRow('৪৮ পৃষ্ঠা, ৫ বছর মেয়াদ — সাধারণ বিতরণ (২১ দিনের মধ্যে)', '48 pages, 5 years validity — Regular delivery (within 21 days)', 4025),
      feeRow('৪৮ পৃষ্ঠা, ৫ বছর মেয়াদ — জরুরি বিতরণ (১০ দিনের মধ্যে)', '48 pages, 5 years validity — Express delivery (within 10 days)', 6325),
      feeRow('৪৮ পৃষ্ঠা, ৫ বছর মেয়াদ — অতি জরুরি বিতরণ (২ দিনের মধ্যে)', '48 pages, 5 years validity — Super Express delivery (within 2 days)', 8625),
      feeRow('৪৮ পৃষ্ঠা, ১০ বছর মেয়াদ — সাধারণ বিতরণ (২১ দিনের মধ্যে)', '48 pages, 10 years validity — Regular delivery (within 21 days)', 5750),
      feeRow('৪৮ পৃষ্ঠা, ১০ বছর মেয়াদ — জরুরি বিতরণ (১০ দিনের মধ্যে)', '48 pages, 10 years validity — Express delivery (within 10 days)', 8050),
      feeRow('৪৮ পৃষ্ঠা, ১০ বছর মেয়াদ — অতি জরুরি বিতরণ (২ দিনের মধ্যে)', '48 pages, 10 years validity — Super Express delivery (within 2 days)', 10350),
      feeRow('৬৪ পৃষ্ঠা, ৫ বছর মেয়াদ — সাধারণ বিতরণ (২১ দিনের মধ্যে)', '64 pages, 5 years validity — Regular delivery (within 21 days)', 6325),
      feeRow('৬৪ পৃষ্ঠা, ৫ বছর মেয়াদ — জরুরি বিতরণ (১০ দিনের মধ্যে)', '64 pages, 5 years validity — Express delivery (within 10 days)', 8625),
      feeRow('৬৪ পৃষ্ঠা, ৫ বছর মেয়াদ — অতি জরুরি বিতরণ (২ দিনের মধ্যে)', '64 pages, 5 years validity — Super Express delivery (within 2 days)', 12075),
      feeRow('৬৪ পৃষ্ঠা, ১০ বছর মেয়াদ — সাধারণ বিতরণ (২১ দিনের মধ্যে)', '64 pages, 10 years validity — Regular delivery (within 21 days)', 8050),
      feeRow('৬৪ পৃষ্ঠা, ১০ বছর মেয়াদ — জরুরি বিতরণ (১০ দিনের মধ্যে)', '64 pages, 10 years validity — Express delivery (within 10 days)', 10350),
      feeRow('৬৪ পৃষ্ঠা, ১০ বছর মেয়াদ — অতি জরুরি বিতরণ (২ দিনের মধ্যে)', '64 pages, 10 years validity — Super Express delivery (within 2 days)', 13800),
    ],
    timeLimit: {
      bn: 'আঞ্চলিক পাসপোর্ট অফিসে বিতরণের সময়সীমা (DIP ফি তালিকা, সর্বশেষ হালনাগাদ ১৯ জানুয়ারি ২০২০): সাধারণ (Regular) ২১ দিনের মধ্যে, জরুরি (Express) ১০ দিনের মধ্যে, অতি জরুরি (Super Express) ২ দিনের মধ্যে।',
      en: 'Regional Passport Office delivery timelines (DIP fee schedule, Last updated 19 January 2020): Regular within 21 days, Express within 10 days, Super Express within 2 days.',
      sourceId: FEE_PROV,
    },
    steps: [
      {
        order: 1,
        bn: 'অনলাইনে বা অফলাইনে (PDF) ই-পাসপোর্টের আবেদন ফরম পূরণ করুন; হাতে লেখা আবেদন গ্রহণযোগ্য নয়।',
        en: 'Fill out the e-Passport application form online or offline as a PDF; handwritten forms are not accepted.',
        sourceId: CHARTER_PROV,
      },
      {
        order: 2,
        bn: 'পৃষ্ঠা সংখ্যা (৪৮ বা ৬৪), মেয়াদ (৫ বা ১০ বছর) ও বিতরণের ধরন অনুযায়ী অনলাইনে অথবা নির্ধারিত ৬টি ব্যাংকে (ওয়ান, প্রিমিয়ার, সোনালী, ট্রাস্ট, ব্যাংক এশিয়া বা ঢাকা ব্যাংক) ফি জমা দিয়ে এ-চালান কপি নিন (স্থির ফি তালিকা ১৯ জানুয়ারি ২০২০ তারিখে হালনাগাদ; জমা দেওয়ার আগে অনলাইন স্বয়ংক্রিয় হিসাব মিলিয়ে নিন)।',
        en: 'Pay the fee online or at one of the 6 designated banks (One, Premier, Sonali, Trust, Bank Asia, or Dhaka Bank) and keep the A-Challan receipt (static DIP fee table last updated 19 January 2020; confirm the live auto-calculated amount before paying).',
        sourceId: FEE_PROV,
      },
      {
        order: 3,
        bn: 'বয়সভেদে মূল NID (>২০ বছর) বা ডিজিটাল জন্ম নিবন্ধন সনদ BRC (<১৮ বছর, সাথে পিতা/মাতার NID; ১৮–২০ বছরে NID/BRC) এবং প্রযোজ্য ক্ষেত্রে ৩R ছবি (<৬ বছর) বা ওয়েবসাইটে আপলোডকৃত NOC/GO প্রস্তুত রাখুন।',
        en: "Prepare the original NID (over 20), digital BRC (under 18, plus parents' NID; ages 18–20 NID or BRC), and where applicable a 3R colour photo (under 6) or website-uploaded NOC/GO.",
        sourceId: CHARTER_PROV,
      },
      {
        order: 4,
        bn: 'রি-ইস্যুর ক্ষেত্রে আগের মূল পাসপোর্ট সাথে নিন, আর ই-পাসপোর্ট হারিয়ে গেলে থানায় জিডি করে মূল জিডি (GD) কপি সংযুক্ত করুন।',
        en: 'For re-issue, bring your previous original passport; if an e-Passport was lost, file a police GD and attach the original GD copy.',
        sourceId: CHARTER_PROV,
      },
      {
        order: 5,
        bn: 'আপনি যে এলাকায় বসবাস করেন সেই এলাকা সংশ্লিষ্ট বিভাগীয় পাসপোর্ট ও ভিসা অফিস বা আঞ্চলিক পাসপোর্ট অফিসে মূল NID/BRC প্রদর্শনসহ আবেদন দাখিল করুন।',
        en: 'Submit the application at the Divisional Passport & Visa Office or Regional Passport Office covering your area of residence, showing your original NID/BRC.',
        sourceId: CHARTER_PROV,
      },
      {
        order: 6,
        bn: 'জমা দেওয়া আবেদন ফরম, এ-চালান ও ডেলিভারি স্লিপের ফটোকপি নিজের কাছে সংরক্ষণ করুন।',
        en: 'Keep photocopies of your submitted application, A-Challan receipt, and delivery slip.',
        sourceId: null,
      },
    ],
    ifRefused: {
      bn: 'সেবা পেতে বিলম্ব বা সমস্যা হলে হেল্পলাইন ১৬৪৪৫ (বিদেশ থেকে ০৯৬৬৬৭১৬৪৪৫ / ০৯৬৬৬৭১৬৪৪৬)-এ যোগাযোগ করুন অথবা DIP-এর অভিযোগ নিষ্পত্তি কর্মকর্তা (অনিক)-এর কাছে (dadmin@passport.gov.bd, নিষ্পত্তি ৩০/৪০ কার্যদিবস) অভিযোগ করুন। লিখিতভাবে পাসপোর্ট প্রত্যাখ্যান বা জব্দ করা হলে বাংলাদেশ পাসপোর্ট আদেশ, ১৯৭৩-এর অনুচ্ছেদ ১০ অনুযায়ী আপিল করা যায়।',
      en: 'For delays or service trouble, call helpline 16445 (09666716445 / 09666716446 from abroad) or complain to the DIP GRS Focal Point Officer (dadmin@passport.gov.bd, decided within 30/40 working days). Formal written refusal or impounding can be appealed under Article 10 of The Bangladesh Passport Order, 1973.',
      sourceId: GRS_PROV,
    },
    draftType: null,
    sourceUrls: [PASSPORT_ORDER_URL, DIP_FEE_URL, DIP_CHARTER_URL],
    blockedSources: [
      BLOCKED_EPASSPORT_PORTAL,
      BLOCKED_POLICE_VERIFICATION,
      BLOCKED_CORRECTION_CIRCULAR,
      BLOCKED_CHARTER_PDF,
    ],
    retrievalDate: RETRIEVED,
    reviewStatus: 'auto_checked',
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
upsert(provisions, provisionsToAdd);
write('provisions.json', provisions);

const existingProcs = fs.existsSync(path.join(CORPUS, 'procedures.json')) ? read('procedures.json') : [];
upsert(existingProcs, procedures);
write('procedures.json', existingProcs, '\n');

// lifeEvents.json: passport_services now points at act_dip_official_notices, the 3 provisions, procedure, and offline topic.
const le = read('lifeEvents.json');
const leBefore = JSON.stringify(le);
const topicPatch = {
  passport_services: {
    actIds: ['act_passport_1973', ACT_ID],
    provisionIds: [
      'passport-3',
      'passport-5',
      'passport-6',
      'passport-7',
      'passport-10',
      'passport-11',
      'passport-dip-fee-schedule',
      'passport-dip-citizens-charter',
      'passport-dip-helpline-grs',
    ],
    procedureIds: ['proc_epassport_application'],
    offlineTopicIds: ['epassport'],
    need: 'epassport.gov.bd 5-step & fee pages (HTTP 403), Home Ministry 18 Feb 2025 police-verification circular, and 13 Dec 2022 correction circular are still BLOCKED (manual PDF drop).',
  },
};
for (const st of le.stages) {
  for (const t of st.topics) {
    if (topicPatch[t.id]) Object.assign(t, topicPatch[t.id]);
  }
}

const compact = (v, width = 80) => {
  const go = (x, ind, prefixLen) => {
    if (Array.isArray(x)) {
      if (x.length === 0) return '[]';
      if (x.every((e) => e === null || typeof e !== 'object')) {
        const inline = `[${x.map((e) => JSON.stringify(e)).join(', ')}]`;
        if (prefixLen + inline.length + 1 <= width) return inline;
      }
      const pad = ' '.repeat(ind + 2);
      return `[\n${x.map((e) => pad + go(e, ind + 2, pad.length)).join(',\n')}\n${' '.repeat(ind)}]`;
    }
    if (x && typeof x === 'object') {
      const keys = Object.keys(x);
      if (!keys.length) return '{}';
      const pad = ' '.repeat(ind + 2);
      return `{\n${keys.map((k) => `${pad}${JSON.stringify(k)}: ${go(x[k], ind + 2, `${pad}${JSON.stringify(k)}: `.length)}`).join(',\n')}\n${' '.repeat(ind)}}`;
    }
    return JSON.stringify(x);
  };
  return go(v, 0, 0);
};
if (JSON.stringify(le) !== leBefore) fs.writeFileSync(path.join(CORPUS, 'lifeEvents.json'), compact(le) + '\n', 'utf8');

console.log(`[wave1.4] act ${ACT_ID}; ${provisionsToAdd.length} provisions; ${procedures.length} procedures; lifeEvents patched`);
