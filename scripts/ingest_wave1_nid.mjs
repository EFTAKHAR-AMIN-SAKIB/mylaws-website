/**
 * Wave 1.3 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): National Identity Card (NID) statutory status,
 * correction, and lost/damaged card reissue.
 *
 * Adds to src/data/corpus/ (idempotent: re-running replaces the same ids):
 *   - acts.json        updates act_nid_2010 notes with verified 2010-vs-2023 statutory status; adds
 *                      act_nid_official_notices (EC NID portal services.nidw.gov.bd FAQ & helpline; not a statute)
 *   - provisions.json  adds nid-9 (Act 2010 s.9 lost/damaged reissue, verbatim from act-details-1030.html) and
 *                      three verified EC NID portal FAQ notices (nid-ec-portal-services,
 *                      nid-ec-correction-documents, nid-ec-lost-reissue-faq), verbatim from
 *                      docs/official_sources/wave1_verified_sources.md section 2 (retrieved 2026-12-14),
 *                      all reviewStatus "auto_checked"
 *   - procedures.json  proc_nid_correction, proc_nid_lost
 *   - lifeEvents.json  nid_services points at the new act, provisions, procedures, offline topics, and draft
 *
 * Only verified text is used. Still BLOCKED (manual PDF drop, see wave1_verified_sources.md section 2.3) and
 * therefore NOT ingested: the EC NID fee schedule (/nid-pub/fees requires NID + CAPTCHA; ecs.gov.bd 403;
 * nidw.gov.bd ECONNRESET), the EC correction categories SOP (ক/খ/গ/ঘ), the NIDW PDF forms
 * (New_Correction_Form.pdf, New_Lost_Form.pdf), and any separate 2025/2026 BG Press Gazette repeal ordinance
 * of NID Act 2023. Procedures list no invented BDT fee amounts or category rules; each carries `blockedSources`.
 *
 * Run: node scripts/ingest_wave1_nid.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v, nl = '') => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + nl, 'utf8');

const RETRIEVED = '2026-12-14';
const ACT_2010_URL = 'https://bdlaws.minlaw.gov.bd/act-1030.html';
const ACT_2010_DETAILS_URL = 'https://bdlaws.minlaw.gov.bd/act-details-1030.html';
const ACT_2010_S8_URL = 'https://bdlaws.minlaw.gov.bd/act-1030/section-40107.html';
const PORTAL_URL = 'https://services.nidw.gov.bd/nid-pub/';
const FEES_URL = 'https://services.nidw.gov.bd/nid-pub/fees';
const FAQ_GENERAL_URL = 'https://services.nidw.gov.bd/nid-pub/faq?tab=faq-general';
const FAQ_CORRECTION_URL = 'https://services.nidw.gov.bd/nid-pub/faq?tab=faq-correction';
const FAQ_LOST_URL = 'https://services.nidw.gov.bd/nid-pub/faq?tab=faq-lost';
const ACT_ID = 'act_nid_official_notices';
const EC_FORUM = 'বাংলাদেশ নির্বাচন কমিশন (উপজেলা/থানা নির্বাচন অফিস — services.nidw.gov.bd, হেল্পলাইন ১০৫)';

// ---------------------------------------------------------------------------------------------- acts
const actNid2010Notes = {
  en: 'Active operating NID statute under the Bangladesh Election Commission (checked 2026-12-14 on bdlaws.minlaw.gov.bd: act-1030.html has no [রহিত] tag). Grants one NID per citizen (ss.4–5), correction free of fee if the Commission recorded data wrongly (s.8), reissue of lost/damaged NID on application and prescribed fee (s.9), and penalties for false info, duplicate NIDs, and forgery (ss.14–18). National Identity Registration Act, 2023 (act-1458.html, Act 40 of 2023) has deferred commencement by Government Gazette notification (s.1(2)) and an EC transitional saving clause (s.30(3)(খ)); any separate 2025/2026 BG Press repeal ordinance is not indexed on bdlaws through act-1760 (BLOCKED — manual PDF drop).',
  bn: 'বাংলাদেশ নির্বাচন কমিশনের অধীনে সক্রিয় এনআইডি আইন (২০২৬-১২-১৪ তারিখে bdlaws.minlaw.gov.bd-এ যাচাইকৃত: act-1030.html-এ [রহিত] ট্যাগ নেই)। এক নাগরিকের জন্য একটি এনআইডি (ধারা ৪–৫), কমিশনের ভুলে বিনা ফিতে সংশোধন (ধারা ৮), হারানো বা নষ্ট এনআইডি পুনঃপ্রদান (ধারা ৯), এবং মিথ্যা তথ্য, একাধিক এনআইডি ও জালিয়াতির দণ্ড (ধারা ১৪–১৮)। জাতীয় পরিচয় নিবন্ধন আইন, ২০২৩ (act-1458.html, ২০২৩ সনের ৪০ নং আইন)-এ সরকারি গেজেটে প্রজ্ঞাপন দ্বারা কার্যকর হওয়ার শর্ত (ধারা ১(২)) এবং নির্বাচন কমিশনের অন্তর্বর্তীকালীন হেফাজত বিধান (ধারা ৩০(৩)(খ)) রয়েছে; ২০২৫/২০২৬ সালের কোনো পৃথক রহিতকরণ অধ্যাদেশের গেজেট bdlaws-এ act-1760 পর্যন্ত তালিকাভুক্ত নেই (হাতে PDF যাচাই বাকি)।',
};

const noticesAct = {
  id: ACT_ID,
  name: {
    en: 'National Identity (NID): official Election Commission portal FAQ, documents and helpline',
    bn: 'জাতীয় পরিচয়পত্র (এনআইডি): নির্বাচন কমিশনের অফিসিয়াল পোর্টাল প্রশ্নোত্তর, কাগজপত্র ও হেল্পলাইন',
  },
  actNumber: 'Official notices on services.nidw.gov.bd (not a statute)',
  year: 2026,
  categories: ['rights', 'digital'],
  officialUrl: PORTAL_URL,
  legalStatus: 'active',
  notes: {
    en: 'Verbatim official Election Commission NID portal pages retrieved 2026-12-14 (docs/official_sources/wave1_verified_sources.md section 2.2). They operate under the National Identity Registration Act, 2010 (act-1030.html); Act 40 of 2023 (act-1458.html) has deferred commencement (s.1(2)) and an EC saving clause (s.30(3)(খ)). Not ingested yet (blocked, needs a manual PDF drop): the EC fee schedule (/nid-pub/fees requires NID + CAPTCHA), the ক/খ/গ/ঘ correction categories SOP, the NIDW PDF forms, and any 2025/2026 BG Press Gazette repeal ordinance.',
    bn: '২০২৬-১২-১৪ তারিখে সংগৃহীত নির্বাচন কমিশনের অফিসিয়াল এনআইডি পোর্টাল ওয়েবপেজের হুবহু পাঠ (docs/official_sources/wave1_verified_sources.md অধ্যায় ২.২)। এগুলো জাতীয় পরিচয় নিবন্ধন আইন, ২০১০ (act-1030.html)-এর অধীনে পরিচালিত; ২০২৩ সনের ৪০ নং আইনে (act-1458.html) প্রজ্ঞাপন-সাপেক্ষ প্রবর্তন (ধারা ১(২)) ও নির্বাচন কমিশনের হেফাজত বিধান (ধারা ৩০(৩)(খ)) রয়েছে। এখনো যোগ করা হয়নি (হাতে PDF যাচাই বাকি): ফি তালিকা, ক/খ/গ/ঘ সংশোধন ক্যাটাগরি SOP, NIDW PDF ফরম ও ২০২৫/২০২৬ সালের কোনো বিজি প্রেস রহিতকরণ গেজেট।',
  },
};

// --------------------------------------------------------------------------------------- provisions
const noticeBase = {
  actId: ACT_ID,
  categories: ['rights', 'digital'],
  primaryCategory: 'rights',
  applicableScope: 'administrative_complaint',
  originalLanguage: 'bn',
  retrievalDate: RETRIEVED,
  legalStatus: 'active',
  reviewStatus: 'auto_checked',
};

const provisionsToAdd = [
  {
    id: 'nid-9',
    actId: 'act_nid_2010',
    sectionNumber: 'Section 9',
    categories: ['rights', 'digital'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'হারানো বা নষ্ট জাতীয় পরিচয়পত্রের জন্য নূতন পরিচয়পত্র প্রদান (রিইস্যু)',
      en: 'Issuance of a New National Identity Card (Reissue) When Lost or Damaged',
    },
    originalText: [
      '৯। (১) কোন নাগরিকের জাতীয় পরিচয়পত্র হারাইয়া গেলে বা অন্যভাবে নষ্ট হইয়া গেলে তিনি নির্ধারিত পদ্ধতিতে ও ফি প্রদান সাপেক্ষে নূতন জাতীয় পরিচয়পত্রের জন্য আবেদন করিতে পারিবেন।',
      '(২) উপ-ধারা (১) এর অধীন আবেদন প্রাপ্তির পর কমিশন উক্ত নাগরিক বরাবরে নির্ধারিত পদ্ধতিতে ও সময়ে নূতন পরিচয়পত্র প্রদান করিবে।',
    ].join('\n'),
    originalLanguage: 'bn',
    plainExplanation: {
      bn: 'জাতীয় পরিচয় নিবন্ধন আইন, ২০১০-এর ধারা ৯ অনুযায়ী কোনো নাগরিকের এনআইডি হারিয়ে গেলে বা নষ্ট হয়ে গেলে তিনি নির্ধারিত পদ্ধতিতে ও ফি দিয়ে নতুন জাতীয় পরিচয়পত্রের (রিইস্যু) জন্য আবেদন করতে পারবেন। আবেদন পেলে নির্বাচন কমিশন নির্ধারিত পদ্ধতি ও সময়ে নতুন পরিচয়পত্র প্রদান করবে।',
      en: 'Under Section 9 of the National Identity Registration Act, 2010, if a citizen’s National Identity Card is lost or otherwise damaged, they may apply for a new National Identity Card (reissue) in the prescribed manner and on payment of the prescribed fee. On receiving the application, the Election Commission issues the new card in the prescribed manner and time.',
    },
    caution: {
      bn: 'রিইস্যুর বর্তমান ফি পরিমাণ এখানে সংরক্ষিত নেই (অফিসিয়াল ফি ক্যালকুলেটরে এনআইডি নম্বর ও ক্যাপচা লাগে)। আবেদন করার আগে services.nidw.gov.bd/nid-pub/fees বা উপজেলা/থানা নির্বাচন অফিসে নির্ধারিত ফি জেনে নিন।',
      en: 'The exact reissue fee schedule is not stored here (the official calculator requires an NID number and CAPTCHA). Check the prescribed fee on services.nidw.gov.bd/nid-pub/fees or at the Upazila/Thana Election Office before applying.',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন, ২০১০ ধারা ৯: এনআইডি হারিয়ে বা নষ্ট হয়ে গেলে নির্ধারিত পদ্ধতি ও ফি দিয়ে নতুন কার্ডের (রিইস্যু) আবেদন করা যায়; আবেদন পেলে নির্বাচন কমিশন নির্ধারিত পদ্ধতি ও সময়ে নতুন কার্ড দেবে।',
      coreRuleEn: 'NID Act 2010 s.9: If an NID is lost or damaged, the citizen may apply for a new card (reissue) under the prescribed procedure and fee, and the Election Commission issues it in the prescribed manner and time.',
      appliesWhen: 'এনআইডি বা স্মার্ট কার্ড হারিয়ে গেলে বা নষ্ট হয়ে গেলে নতুন কার্ড (রিইস্যু) পাওয়ার আইনি নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'তথ্য সংশোধন (ধারা ৮) বা থানায় সাধারণ ডায়েরি (জিডি) করা।',
      forum: EC_FORUM,
    },
    sourceUrl: ACT_2010_DETAILS_URL,
    retrievalDate: RETRIEVED,
    effectiveDate: '2010-01-28',
    legalStatus: 'active',
    reviewStatus: 'auto_checked',
    keywords: [
      'lost nid card reissue section 9',
      'damaged nid replacement bangladesh',
      'nid act 2010 section 9',
      'harano nid card reissue',
      'nid nosto hoye gese notun card',
      'হারানো এনআইডি নতুন কার্ড',
      'নষ্ট এনআইডি রিইস্যু ধারা ৯',
      'জাতীয় পরিচয়পত্র হারিয়ে গেলে',
    ],
    relatedProvisions: ['nid-8', 'nid-ec-lost-reissue-faq', 'nid-ec-portal-services'],
  },
  {
    ...noticeBase,
    id: 'nid-ec-portal-services',
    sectionNumber: 'NIDW online services, fee calculator pointer and helpline 105 (services.nidw.gov.bd)',
    title: {
      bn: 'নির্বাচন কমিশন এনআইডি অনলাইন সেবা (NIDW), ফি ক্যালকুলেটর ও হেল্পলাইন ১০৫',
      en: 'Election Commission NID online services (NIDW), fee calculator and helpline 105',
    },
    originalText: [
      'বাংলাদেশ নির্বাচন কমিশন | ই-মেইলঃ info@nidw.gov.bd | হেল্পলাইনঃ ১০৫, +৮৮ ০১৭০৮-৫০১২৬১ | যোগাযোগের সময়ঃ রবিবার-বৃহস্পতিবার, সকাল ৯:০০টা - বিকাল ৫:০০টা পর্যন্ত।',
      'অনলাইন পোর্টাল: https://services.nidw.gov.bd/nid-pub/',
      'ফি ক্যালকুলেটর: https://services.nidw.gov.bd/nid-pub/fees',
      'আবেদনের ধরন (/nid-pub/fees): জাতীয় পরিচয়পত্র সংশোধন | অন্যান্য তথ্য সংশোধন | জাতীয় পরিচয়পত্র ও অন্যান্য তথ্য সংশোধন | রিইস্যু',
      'ফরম ডাউনলোড: https://services.nidw.gov.bd/nid-pub/form/download',
    ].join('\n'),
    plainExplanation: {
      bn: 'বাংলাদেশ নির্বাচন কমিশনের অফিসিয়াল এনআইডি অনলাইন পোর্টাল হলো services.nidw.gov.bd/nid-pub/। এখানে জাতীয় পরিচয়পত্র সংশোধন, অন্যান্য তথ্য সংশোধন, উভয় তথ্য সংশোধন ও রিইস্যু আবেদন করা যায় এবং services.nidw.gov.bd/nid-pub/fees-এ নির্ধারিত ফি দেখা যায়। অফিসিয়াল হেল্পলাইন ১০৫ ও +৮৮ ০১৭০৮-৫০১২৬১ (রবিবার–বৃহস্পতিবার, সকাল ৯:০০টা থেকে বিকাল ৫:০০টা), ই-মেইল info@nidw.gov.bd।',
      en: 'The Bangladesh Election Commission’s official NID online portal is services.nidw.gov.bd/nid-pub/. It supports NID correction, other information correction, combined correction, and reissue applications, with fee calculation at services.nidw.gov.bd/nid-pub/fees. Official helpline: 105 and +88 01708-501261 (Sunday–Thursday, 9:00 AM–5:00 PM); email: info@nidw.gov.bd.',
    },
    caution: {
      bn: 'শুধু অফিসিয়াল services.nidw.gov.bd ঠিকানা ব্যবহার করুন। এনআইডি সংশোধন ও রিইস্যুর নির্দিষ্ট টাকার তালিকা ও ক/খ/গ/ঘ ক্যাটাগরি SOP উন্মুক্ত ওয়েবে না থাকায় (ফি ক্যালকুলেটরে এনআইডি ও ক্যাপচা লাগে) টাকা জমা দেওয়ার আগে services.nidw.gov.bd/nid-pub/fees বা নির্বাচন অফিসে যাচাই করুন।',
      en: 'Use only the official services.nidw.gov.bd portal. Because the static BDT fee schedule and correction category SOP are not publicly readable without an NID/CAPTCHA check, verify the exact fee on services.nidw.gov.bd/nid-pub/fees or at your Election Office before paying.',
    },
    modelDigest: {
      coreRuleBn: 'নির্বাচন কমিশনের অফিসিয়াল এনআইডি পোর্টাল services.nidw.gov.bd/nid-pub/, ফি ক্যালকুলেটর services.nidw.gov.bd/nid-pub/fees, হেল্পলাইন ১০৫ ও +৮৮ ০১৭০৮-৫০১২৬১ (রবিবার–বৃহস্পতিবার সকাল ৯:০০টা–বিকাল ৫:০০টা), ই-মেইল info@nidw.gov.bd।',
      coreRuleEn: 'Official Election Commission NID portal is services.nidw.gov.bd/nid-pub/, fee calculator at services.nidw.gov.bd/nid-pub/fees, helpline 105 and +88 01708-501261 (Sun–Thu 9:00 AM–5:00 PM), email info@nidw.gov.bd.',
      appliesWhen: 'অনলাইনে এনআইডি সেবা কোথায় পাওয়া যায়, ফি কোথায় দেখতে হয় বা নির্বাচন কমিশনের এনআইডি হেল্পলাইন ১০৫ জানতে চাইলে।',
      doesNotApplyWhen: 'জন্ম নিবন্ধন (bdris.gov.bd, ১৬১৫২) বা পাসপোর্ট সেবা (epassport.gov.bd)।',
      forum: EC_FORUM,
    },
    sourceUrl: FAQ_GENERAL_URL,
    keywords: [
      'nidw portal',
      'services nidw gov bd',
      'nid helpline 105',
      'election commission nid contact',
      'nid fee calculator',
      'nid online application',
      'এনআইডি হেল্পলাইন ১০৫',
      'এনআইডি অনলাইন পোর্টাল',
      'এনআইডি ফি ক্যালকুলেটর',
      'নির্বাচন কমিশন এনআইডি সেবা',
    ],
    relatedProvisions: ['nid-8', 'nid-9', 'nid-ec-correction-documents', 'nid-ec-lost-reissue-faq'],
  },
  {
    ...noticeBase,
    id: 'nid-ec-correction-documents',
    sectionNumber: 'NIDW FAQ: correction documents, attestation and one-time correction limit (faq-correction)',
    title: {
      bn: 'এনআইডি তথ্য সংশোধনের প্রয়োজনীয় কাগজপত্র, সত্যায়ন ও একবার সংশোধনের নিয়ম (NIDW প্রশ্নোত্তর)',
      en: 'Required documents, attestation and one-time limit for NID correction (NIDW FAQ)',
    },
    originalText: [
      'জাতীয় পরিচয়পত্রের তথ্য হালনাগাদের জন্য কি কি দলিলাদি প্রয়োজন?',
      '(১) জাতীয় পরিচয়পত্রধারীর নাম (বাংলা/ইংরেজি) এবং জন্মতারিখ সংশোধনের ক্ষেত্রে, উক্ত সংশোধনের স্বপক্ষে, ক্ষেত্রমত, নিম্নবর্ণিত কাগজপত্র/তথ্যাদি জমা দিতে হইবে, যথা:-',
      '- শিক্ষাগত যোগ্যতা ন্যূনতম এসএসসি/সমমান হইলে এসএসসি/সমমান সনদপত্র',
      '- শিক্ষাগত যোগ্যতা ন্যূনতম এসএসসি/সমমান না হইলে এবং তিনি সরকারি, স্বায়ত্বশাসিত, আধা-স্বায়ত্বশাসিত কিংবা সংবিধিবদ্ধ কোনো সংস্থায় চাকুরীরত হইলে, চাকুরী বই/মান্থলি পেমেন্ট অর্ডার (এমপিও)',
      '- অন্যান্য ক্ষেত্রে, জাতীয় পরিচয়পত্রধারীর পাসপোর্ট/জন্ম নিবন্ধন সনদ/ড্রাইভিং লাইসেন্স/ট্রেড লাইসেন্স/কাবিননামার সত্যায়িত অনুলিপি',
      '- নামের আমূল পরিবর্তনের ক্ষেত্রে, প্রার্থিত পরিবর্তনের যথার্থতা সম্পর্কে গ্রহণযোগ্য দলিলাদি [এসএসসি সনদ/পাসপোর্ট/চাকুরী বই/মান্থলি পেমেন্ট অর্ডার (এমপিও)/ড্রার্ইভিং লাইসেন্স, যাহার ক্ষেত্রে যেটি প্রযোজ্য] ছাড়াও ম্যাজিস্ট্রেট আদালতে সম্পাদিত হলফনামা ও জাতীয় দৈনিক পত্রিকায় প্রকাশিত বিজ্ঞপ্তির কপি',
      '- ধর্ম পরিবর্তনের কারণে নাম পরিবর্তনের ক্ষেত্রে, ম্যাজিস্ট্রেট আদালতে সম্পাদিত হলফনামা ও জাতীয় দৈনিক পত্রিকায় প্রকাশিত বিজ্ঞপ্তির কপি এবং আবেদনের যথার্থতা সম্পর্কে গ্রহণযোগ্য দলিলাদি (শিক্ষাগত যোগ্যতার সনদপত্র/পাসপোর্ট/ড্রাইভিং লাইসেন্স/জন্ম নিবন্ধন সনদ, ইত্যাদি যাহার ক্ষেত্রে যেটি প্রযোজ্য)।',
      '(২) বিবাহ বা বিবাহ বিচ্ছেদ বা অন্য কোন কারণে কোনো মহিলা তাহার নামের সহিত স্বামীর নামের অংশ (টাইটেল) সংযোজন বা বিয়োজন বা সংশোধন করিতে চাহিলে, তাহাকে কাবিননামা/তালাকনামা/মৃত্যু সনদ/ম্যাজিস্ট্রেট আদালতে সম্পাদিত হলফনামা/বিবাহ বিচ্ছেদ ডিক্রির সত্যায়িত অনুলিপি জমা দিতে হইবে। এক্ষেত্রে দায়িত্বপ্রাপ্ত কর্মকর্তা, প্রয়োজনে, সরেজমিন তদন্ত করিতে পারিবেন।',
      '(৩) পিতা/মাতার নাম সংশোধনের ক্ষেত্রে, জাতীয় পরিচয়পত্রধারীর এসএসসি, এইচএসসি বা সমমান সনদপত্র (যদি উহাতে পিতা/মাতার নাম উল্লিখিত থাকে) এবং জাতীয় পরিচয়পত্রধারীর পিতা, মাতা, ভাই ও বোনের জাতীয় পরিচয়পত্রের সত্যায়িত অনুলিপি জমা দিতে হইবে। এক্ষেত্রে দায়িত্বপ্রাপ্ত কর্মকর্তা, প্রয়োজনে, সরেজমিন তদন্ত করিতে পারিবেন।',
      '(৪) পিতা/মাতার নামের পূর্বে “মৃত” অভিব্যক্তিটি সংযোজন বা বিয়োজন করিতে চাহিলে, প্রযোজ্য ক্ষেত্রে, পিতা/মাতার মৃত্যু সনদের সত্যায়িত অনুলিপি বা তাহাদের জাতীয় পরিচয়পত্রের সত্যায়িত অনুলিপি ও জীবিত থাকিবার সমর্থনে সংশ্লিষ্ট এলাকার ইউপি চেয়ারম্যান/পৌর মেয়র/কাউন্সিলরের প্রত্যয়নপত্র জমা দিতে হইবে।',
      '(৫) ঠিকানা (বাসা/হোল্ডিং/গ্রাম/রাস্তা/ডাকঘর) সংশোধনের ক্ষেত্রে, সঠিক ঠিকানার স্বপক্ষে বাড়ির দলিল/টেলিফোন, গ্যাস বা পানির বিল/বাড়ি ভাড়ার চুক্তিপত্র/বাড়িভাড়া রশিদের সত্যায়িত অনুলিপি জমা দিতে হইবে।',
      '(৬) রক্তের গ্রুপ সংযোজন বা সংশোধনের ক্ষেত্রে, উহার স্বপক্ষে ডাক্তারী সনদপত্র জমা দিতে হইবে।',
      '(৭) শিক্ষাগত যোগ্যতা সংশোধনের জন্য জাতীয় পরিচয়পত্রধারীর সর্বোচ্চ শিক্ষাগত যোগ্যতার সনদপত্রের সত্যায়িত অনুলিপি জমা দিতে হইবে।',
      '(৮) টিআইএন/ড্রাইভিং লাইসেন্স নম্বর/পাসপোর্ট নম্বর সংশোধনের ক্ষেত্রে, প্রয়োজনে, টিআইএন সনদ/ড্রাইভিং লাইসেন্স/পাসপোর্টের সত্যায়িত অনুলিপি জমা দিতে হইবে।',
      '(১০) আবেদনপত্রের সহিত দাখিলকৃত অনুলিপিসমূহ নিম্নবর্ণিত ব্যক্তিবর্গ সত্যায়ন করিতে পারিবেন: সংসদ সদস্য; স্থানীয় সরকারের নির্বাচিত জনপ্রতিনিধি; গেজেটেড সরকারি কর্মকর্তা; মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা প্রতিষ্ঠানের প্রধান।',
      '(১১) অসম্পূর্ণ বা ত্রুটিপূর্ণ আবেদন বাতিল বলিয়া গণ্য হইবে।',
      '২২। প্রশ্নঃ একটি কার্ড কতবার সংশোধন করা যায়? উত্তরঃ এক তথ্য শুধুমাত্র একবার সংশোধন করা যাবে। তবে যুক্তিযুক্ত না হলে কোন সংশোধন গ্রহণযোগ্য হবে না।',
      '৯। প্রশ্নঃ বিভিন্ন দলিলে আমার বিভিন্ন বয়স/নাম আছে। কোনটা ভোটার রেজিস্ট্রেশনের ক্ষেত্রে প্রযোজ্য হবে? উত্তরঃ এসএসসি অথবা সমমানের পরীক্ষার সনদে উল্লেখিত বয়স ও নাম। ভবিষ্যতে ৫ম/৮ম সমাপনী পরীক্ষার সনদ ও গ্রহণযোগ্য হবে। লেখাপড়া না জানা থাকলে জন্ম সনদ,পাসপোর্ট,ড্রাইভিং লাইসেন্স দিয়ে ও আবেদন করা যাবে।',
    ].join('\n'),
    plainExplanation: {
      bn: 'নির্বাচন কমিশনের অফিসিয়াল প্রশ্নোত্তর অনুযায়ী: এনআইডির একটি তথ্য কেবল একবার সংশোধন করা যায় এবং তা যুক্তিযুক্ত হতে হবে; অসম্পূর্ণ বা ত্রুটিপূর্ণ আবেদন বাতিল গণ্য হয়। নিজের নাম ও জন্মতারিখ সংশোধনে এসএসসি/সমমান সনদ (থাকলে), না থাকলে চাকরি বই/এমপিও বা পাসপোর্ট/জন্ম সনদ/ড্রাইভিং লাইসেন্স/ট্রেড লাইসেন্স/কাবিননামার সত্যায়িত কপি লাগে; নামের আমূল পরিবর্তন বা ধর্ম পরিবর্তনে ম্যাজিস্ট্রেট আদালতের হলফনামা ও জাতীয় দৈনিক পত্রিকার বিজ্ঞপ্তিও লাগে। পিতা/মাতার নাম সংশোধনে এসএসসি/এইচএসসি সনদ এবং পিতা, মাতা, ভাই ও বোনের এনআইডির সত্যায়িত কপি লাগে। ঠিকানা সংশোধনে বাড়ির দলিল, গ্যাস/পানি/টেলিফোন বিল বা বাড়িভাড়ার চুক্তি/রশিদ; রক্তের গ্রুপে ডাক্তারি সনদ লাগে। কপি সত্যায়ন করতে পারেন সংসদ সদস্য, স্থানীয় সরকারের নির্বাচিত জনপ্রতিনিধি, গেজেটেড সরকারি কর্মকর্তা বা মাধ্যমিক/উচ্চ মাধ্যমিক শিক্ষাপ্রতিষ্ঠানের প্রধান।',
      en: 'Under the Election Commission’s official FAQ: any single NID detail can only be corrected once and must be on reasonable grounds, and incomplete or defective applications are treated as cancelled. For your own name or date of birth, submit your SSC/equivalent certificate (if you have at least SSC), or a service book/MPO (if in government/autonomous/statutory service without SSC), or an attested copy of your passport, birth registration certificate, driving licence, trade licence, or kabinnama; radical name changes or changes on conversion also require a Magistrate’s Court affidavit and a notice published in a national daily newspaper. For father’s or mother’s name, submit SSC/HSC or equivalent certificates (if parents’ names appear) plus attested copies of father’s, mother’s, brothers’ and sisters’ NIDs. For address, submit an attested house deed, utility bill (gas/water/telephone), or rent agreement/receipt; for blood group, a medical certificate. Copies may be attested by an MP, an elected local government representative, a gazetted government officer, or the head of a secondary/higher secondary institution.',
    },
    caution: {
      bn: 'সংশোধনের নির্দিষ্ট ফি তালিকা ও ক/খ/গ/ঘ ক্যাটাগরি SOP এখানে সংরক্ষিত নেই (অফিসিয়াল নথি হাতে যাচাই বাকি)। ফি জানতে services.nidw.gov.bd/nid-pub/fees দেখুন।',
      en: 'The exact correction fee amounts and ক/খ/গ/ঘ category SOP are not stored here (pending verified official PDFs). Check services.nidw.gov.bd/nid-pub/fees for fees.',
    },
    modelDigest: {
      coreRuleBn: 'এনআইডির এক তথ্য কেবল একবার যুক্তিযুক্ত কারণে সংশোধন করা যায়; অসম্পূর্ণ আবেদন বাতিল হয়। নাম/জন্মতারিখে এসএসসি সনদ (বা চাকরি বই/পাসপোর্ট/জন্ম সনদ), আমূল পরিবর্তনে ম্যাজিস্ট্রেট হলফনামা ও জাতীয় দৈনিক বিজ্ঞপ্তি, পিতা/মাতার নামে এসএসসি/এইচএসসি সনদ ও পিতা-মাতা-ভাই-বোনের এনআইডি, ঠিকানায় দলিল/বিল/ভাড়ার চুক্তি, রক্তের গ্রুপে ডাক্তারি সনদ লাগে।',
      coreRuleEn: 'Each NID detail can be corrected only once on reasonable grounds; incomplete applications are cancelled. Name/DOB needs SSC certificate (or service book/passport/birth cert), radical change adds Magistrate affidavit + national newspaper notice, parent name needs SSC/HSC + parents’ and siblings’ NIDs, address needs deed/utility bill/rent receipt, blood group needs medical certificate.',
      appliesWhen: 'এনআইডি সংশোধন করতে কী কাগজপত্র লাগে, কে সত্যায়ন করতে পারেন বা কতবার সংশোধন করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'হারানো এনআইডি পুনঃমুদ্রণ (ধারা ৯ ও রিইস্যু প্রশ্নোত্তর) বা জন্ম নিবন্ধন সংশোধন।',
      forum: EC_FORUM,
    },
    sourceUrl: FAQ_CORRECTION_URL,
    keywords: [
      'nid correction documents',
      'nid name correction papers',
      'nid father mother name correction',
      'nid date of birth correction documents',
      'nid address blood group correction',
      'nid correction attestation',
      'how many times nid correction',
      'nid songshodhon kagojpotro',
      'এনআইডি সংশোধন কাগজপত্র',
      'এনআইডি নাম সংশোধন দলিলাদি',
      'এনআইডি পিতা মাতার নাম সংশোধন',
      'এনআইডি ঠিকানা রক্তের গ্রুপ সংশোধন',
      'এনআইডি কতবার সংশোধন',
    ],
    relatedProvisions: ['nid-8', 'nid-ec-portal-services', 'nid-ec-lost-reissue-faq'],
  },
  {
    ...noticeBase,
    id: 'nid-ec-lost-reissue-faq',
    sectionNumber: 'NIDW FAQ: lost card reissue and no simultaneous correction (faq-lost)',
    title: {
      bn: 'হারানো এনআইডি অনলাইনে রিইস্যু ও একসাথে সংশোধন না করার নিয়ম (NIDW প্রশ্নোত্তর)',
      en: 'Online reissue of a lost NID and rule against simultaneous correction (NIDW FAQ)',
    },
    originalText: [
      '১। প্রশ্নঃ আইডি কার্ড হারিয়ে গিয়েছে। কিভাবে নতুন কার্ড পেতে পারি? উত্তরঃ অনলাইনে পুনরায় মুদ্রণের (রিইস্যু) জন্য আবেদন করুন। আবেদন অনুমোদিত হওয়ার পর আপনার মোবাইল অথবা ইমেইলে বার্তা পাঠানো হবে। এরপর অনলাইন থেকে আপনার এনআইডি কার্ড এর কপি ডাউনলোড করে নিন।',
      '৩। প্রশ্নঃ হারানো ও সংশোধন একই সাথে করা যায় কি? উত্তরঃ হারানো ও সংশোধন একই সাথে সম্ভব নয়। আগে হারানো কার্ড তুলতে হবে, পরবর্তীতে সংশোধনের জন্য আবেদন করা যাবে।',
    ].join('\n'),
    plainExplanation: {
      bn: 'নির্বাচন কমিশনের অফিসিয়াল প্রশ্নোত্তর অনুযায়ী: এনআইডি হারিয়ে গেলে অনলাইনে পুনরায় মুদ্রণের (রিইস্যু) আবেদন করতে হয়। আবেদন অনুমোদিত হলে মোবাইল বা ই-মেইলে বার্তা পাঠানো হয়, এরপর অনলাইন থেকে এনআইডি কার্ডের কপি ডাউনলোড করা যায়। হারানো কার্ড তোলা ও তথ্য সংশোধনের আবেদন একসাথে করা যায় না — আগে হারানো কার্ড তুলতে হবে, পরে সংশোধনের আবেদন করতে হবে।',
      en: 'Under the Election Commission’s official FAQ: if your NID card is lost, apply online for reprinting (reissue). Once approved, a notification is sent to your mobile or email, after which you can download a copy of your NID card online. Lost-card reissue and data correction cannot be done at the same time — you must recover the lost card first, then apply for correction.',
    },
    caution: {
      bn: 'রিইস্যু আবেদনের বর্তমান ফি পরিমাণ জানতে services.nidw.gov.bd/nid-pub/fees দেখুন। হারানো কার্ডের অপব্যবহার রোধে থানায় সাধারণ ডায়েরি (জিডি) করার বিষয়টি আলাদা।',
      en: 'Check services.nidw.gov.bd/nid-pub/fees for the current reissue fee. Filing a police General Diary (GD) to protect against misuse of a lost card is a separate step.',
    },
    modelDigest: {
      coreRuleBn: 'হারানো এনআইডির জন্য অনলাইনে রিইস্যুর আবেদন করুন; অনুমোদনের পর SMS/ই-মেইল এলে অনলাইন থেকে কপি ডাউনলোড করুন। হারানো কার্ড তোলা ও সংশোধন একসাথে করা যায় না — আগে হারানো কার্ড তুলে পরে সংশোধনের আবেদন করতে হয়।',
      coreRuleEn: 'Apply online for reissue of a lost NID; after SMS/email approval, download the copy online. Lost reissue and correction cannot be combined — recover the lost card first, then apply for correction.',
      appliesWhen: 'এনআইডি কার্ড হারিয়ে গেলে অনলাইনে কীভাবে নতুন কার্ড (রিইস্যু) তুলবে বা হারানো কার্ড ও সংশোধন একসাথে করা যাবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'তথ্য সংশোধনের কাগজপত্র (nid-ec-correction-documents) বা থানায় চুরি/হারানো জিডি।',
      forum: EC_FORUM,
    },
    sourceUrl: FAQ_LOST_URL,
    keywords: [
      'lost nid card reissue online',
      'nid reissue download copy',
      'lost nid and correction together',
      'harano nid card kivabe tulbo',
      'nid hariye gese reissue',
      'হারানো এনআইডি রিইস্যু',
      'এনআইডি কার্ড হারিয়ে গেছে নতুন কার্ড',
      'হারানো ও সংশোধন একসাথে',
    ],
    relatedProvisions: ['nid-9', 'nid-8', 'nid-ec-portal-services'],
  },
];

// --------------------------------------------------------------------------------------- procedures
const PORTAL = 'nid-ec-portal-services';
const DOCS = 'nid-ec-correction-documents';
const LOST_FAQ = 'nid-ec-lost-reissue-faq';

const BLOCKED_FEES = {
  item: 'Official EC NID Correction & Re-issue Fee Table (BDT + 15% VAT)',
  url: FEES_URL,
  status: 'BLOCKED — needs manual PDF drop (/nid-pub/fees calculator requires NID number + CAPTCHA; ecs.gov.bd returned Cloudflare 403; nidw.gov.bd ECONNRESET)',
};
const BLOCKED_SOP = {
  item: 'Official EC Standard Operating Procedure (SOP) for NID Correction Categories (ক, খ, গ, ঘ / ক-১, খ-১, গ-১)',
  url: 'https://www.ecs.gov.bd/',
  status: 'BLOCKED — needs manual PDF drop (ecs.gov.bd returned Cloudflare 403; nidw.gov.bd ECONNRESET)',
};
const BLOCKED_FORMS = {
  item: 'Official NIDW PDF Forms (New_Correction_Form.pdf, New_Lost_Form.pdf)',
  url: 'https://services.nidw.gov.bd/resources/forms/New_Correction_Form.pdf',
  status: 'BLOCKED — needs manual PDF drop (New_Correction_Form.pdf is scanned image; New_Lost_Form.pdf uses legacy SutonnyMJ encoding)',
};
const BLOCKED_GAZETTE = {
  item: 'Any 2025/2026 BG Press Official Gazette Repeal Ordinance of NID Act 2023',
  url: 'https://bdlaws.minlaw.gov.bd/laws-of-bangladesh-chronological-index.html',
  status: 'BLOCKED — needs manual PDF drop (not indexed on bdlaws through act-1760; Act 2010 act-1030.html remains active without [রহিত] tag and Act 2023 act-1458.html has deferred commencement s.1(2) and EC saving clause s.30(3)(খ))',
};

const procBase = {
  office: 'office_type_election_office',
  retrievalDate: RETRIEVED,
  reviewStatus: 'auto_checked',
};

const ecHelplineRefusal = {
  bn: 'আবেদন বাতিল বা সমস্যা হলে বাংলাদেশ নির্বাচন কমিশনের এনআইডি হেল্পলাইন ১০৫ বা +৮৮ ০১৭০৮-৫০১২৬১ (রবিবার–বৃহস্পতিবার, সকাল ৯:০০টা–বিকাল ৫:০০টা) অথবা info@nidw.gov.bd-এ যোগাযোগ করুন।',
  en: 'If the application is cancelled or runs into trouble, contact the Election Commission NID helpline 105 or +88 01708-501261 (Sunday–Thursday, 9:00 AM–5:00 PM) or info@nidw.gov.bd.',
  sourceId: PORTAL,
};

const procedures = [
  {
    ...procBase,
    id: 'proc_nid_correction',
    lifeStage: 'birth_identity',
    topic: 'nid_services',
    title: {
      bn: 'জাতীয় পরিচয়পত্রের (এনআইডি) তথ্য সংশোধন',
      en: 'Correcting National Identity Card (NID) details',
    },
    legalBasis: ['nid-8', DOCS],
    online: {
      url: PORTAL_URL,
      label: {
        bn: 'নির্বাচন কমিশন এনআইডি অনলাইন সেবা (NIDW)',
        en: 'Election Commission NID online services (NIDW)',
      },
    },
    documents: [
      {
        bn: 'নিজের নাম ও জন্মতারিখ সংশোধনে: ন্যূনতম এসএসসি/সমমান হলে এসএসসি/সমমান সনদ; তা না হলে এবং সরকারি/স্বায়ত্তশাসিত/সংবিধিবদ্ধ সংস্থায় চাকরিরত হলে চাকরি বই বা এমপিও; অন্য ক্ষেত্রে পাসপোর্ট/জন্ম নিবন্ধন সনদ/ড্রাইভিং লাইসেন্স/ট্রেড লাইসেন্স/কাবিননামার সত্যায়িত অনুলিপি।',
        en: 'Own name and date of birth: SSC/equivalent certificate (if at least SSC); or service book/MPO (if below SSC and employed in a government/autonomous/statutory body); otherwise attested copy of passport, birth registration certificate, driving licence, trade licence, or kabinnama.',
      },
      {
        bn: 'নামের আমূল পরিবর্তন বা ধর্ম পরিবর্তনের কারণে নাম পরিবর্তনে: প্রযোজ্য প্রমাণপত্রসহ ম্যাজিস্ট্রেট আদালতে সম্পাদিত হলফনামা ও জাতীয় দৈনিক পত্রিকায় প্রকাশিত বিজ্ঞপ্তির কপি।',
        en: 'Radical name change or name change on religious conversion: applicable supporting documents plus a Magistrate’s Court affidavit and a copy of a notice published in a national daily newspaper.',
      },
      {
        bn: 'বিবাহ বা বিবাহবিচ্ছেদে মহিলার নামের সাথে স্বামীর নামের অংশ সংযোজন/বিয়োজন/সংশোধনে: কাবিননামা/তালাকনামা/মৃত্যু সনদ/ম্যাজিস্ট্রেট আদালতের হলফনামা/বিবাহবিচ্ছেদ ডিক্রির সত্যায়িত অনুলিপি।',
        en: 'Adding, removing, or correcting a husband’s name/title after marriage or divorce: attested copy of kabinnama, talaknama, death certificate, Magistrate’s Court affidavit, or divorce decree.',
      },
      {
        bn: 'পিতা বা মাতার নাম সংশোধনে: এসএসসি/এইচএসসি বা সমমান সনদ (পিতা/মাতার নাম থাকলে) এবং পিতা, মাতা, ভাই ও বোনের এনআইডির সত্যায়িত অনুলিপি।',
        en: 'Father’s or mother’s name correction: SSC/HSC or equivalent certificate (if parents’ names appear) and attested copies of father’s, mother’s, brothers’ and sisters’ NIDs.',
      },
      {
        bn: 'ঠিকানা সংশোধনে: বাড়ির দলিল, টেলিফোন/গ্যাস/পানির বিল, বাড়িভাড়ার চুক্তিপত্র বা বাড়িভাড়ার রশিদের সত্যায়িত অনুলিপি।',
        en: 'Address correction: attested copy of house deed, telephone/gas/water bill, house rent agreement, or rent receipt.',
      },
      {
        bn: 'রক্তের গ্রুপের জন্য ডাক্তারি সনদ; শিক্ষাগত যোগ্যতায় সর্বোচ্চ সনদের সত্যায়িত কপি; টিআইএন/ড্রাইভিং লাইসেন্স/পাসপোর্ট নম্বরে সংশ্লিষ্ট দলিলের সত্যায়িত কপি।',
        en: 'Blood group: medical certificate; educational qualification: attested copy of highest certificate; TIN/driving licence/passport number: attested copy of the relevant document.',
      },
      {
        bn: 'অনুলিপি সত্যায়নকারী (যেকোনো একজন): সংসদ সদস্য, স্থানীয় সরকারের নির্বাচিত জনপ্রতিনিধি, গেজেটেড সরকারি কর্মকর্তা, অথবা মাধ্যমিক/উচ্চ মাধ্যমিক শিক্ষাপ্রতিষ্ঠানের প্রধান।',
        en: 'Attestation of copies (any one): Member of Parliament, elected local government representative, gazetted government officer, or head of a secondary/higher secondary educational institution.',
      },
    ],
    fees: [
      {
        condition: {
          bn: 'নির্বাচন কমিশনের ভুলে এনআইডি বা তথ্য-উপাত্তে ভুল লিপিবদ্ধ হলে সংশোধন (ধারা ৮(খ))',
          en: 'Correction where the Election Commission recorded the data wrongly on the NID or database (s.8(b))',
        },
        amountBdt: 0,
        sourceId: 'nid-8',
      },
      {
        condition: {
          bn: 'নাগরিকের প্রয়োজনে তথ্য সংশোধনের নির্ধারিত ফি (ধারা ৮(ক) — সঠিক পরিমাণ জানতে services.nidw.gov.bd/nid-pub/fees দেখুন)',
          en: 'Prescribed fee for citizen-requested data correction (s.8(a) — check services.nidw.gov.bd/nid-pub/fees for the exact amount)',
        },
        amountBdt: null,
        sourceId: 'nid-8',
      },
    ],
    timeLimit: null,
    steps: [
      {
        order: 1,
        bn: 'কার্ড হারিয়ে থাকলে আগে রিইস্যু করে তুলুন; হারানো কার্ড তোলা ও তথ্য সংশোধন একসাথে করা যায় না।',
        en: 'If your card is lost, get it reissued first; lost-card reissue and data correction cannot be done at the same time.',
        sourceId: LOST_FAQ,
      },
      {
        order: 2,
        bn: 'মনে রাখুন: একটি তথ্য কেবল একবার এবং যুক্তিযুক্ত কারণে সংশোধন করা যায়; তাই সংশোধনের সব তথ্য ও প্রমাণপত্র আগেই মিলিয়ে নিন।',
        en: 'Note that each piece of information can only be corrected once and only on reasonable grounds; check all details and documents before applying.',
        sourceId: DOCS,
      },
      {
        order: 3,
        bn: 'প্রযোজ্য প্রমাণপত্র সংগ্রহ করুন এবং অনুলিপিগুলো সংসদ সদস্য, স্থানীয় সরকারের নির্বাচিত জনপ্রতিনিধি, গেজেটেড সরকারি কর্মকর্তা বা মাধ্যমিক/উচ্চ মাধ্যমিক শিক্ষাপ্রতিষ্ঠানের প্রধানের মাধ্যমে সত্যায়িত করুন।',
        en: 'Gather the required supporting documents and have copies attested by an MP, elected local government representative, gazetted government officer, or head of a secondary/higher secondary institution.',
        sourceId: DOCS,
      },
      {
        order: 4,
        bn: 'নির্বাচন কমিশনের ভুলে ভুল লিপিবদ্ধ হলে বিনা ফিতে সংশোধন হয়; নিজের তথ্যের সংশোধনে নির্ধারিত ফি দেখতে https://services.nidw.gov.bd/nid-pub/fees ব্যবহার করুন।',
        en: 'Correction is free if the Election Commission recorded the data wrongly; for citizen-requested edits, check the prescribed fee at https://services.nidw.gov.bd/nid-pub/fees.',
        sourceId: 'nid-8',
      },
      {
        order: 5,
        bn: 'অফিসিয়াল পোর্টাল https://services.nidw.gov.bd/nid-pub/ -এ প্রযোজ্য ধরনে (জাতীয় পরিচয়পত্র সংশোধন / অন্যান্য তথ্য সংশোধন / উভয়) আবেদন করুন; অসম্পূর্ণ বা ত্রুটিপূর্ণ আবেদন বাতিল গণ্য হয়।',
        en: 'Apply on the official portal https://services.nidw.gov.bd/nid-pub/ under the relevant correction type; incomplete or defective applications are treated as cancelled.',
        sourceId: DOCS,
      },
      {
        order: 6,
        bn: 'প্রয়োজনে দায়িত্বপ্রাপ্ত কর্মকর্তা সরেজমিন তদন্ত করতে পারেন (বিশেষত স্বামীর নাম বা পিতা/মাতার নাম সংশোধনে); ডাকলে মূল কাগজপত্র নিয়ে উপস্থিত থাকুন।',
        en: 'The responsible officer may conduct a field inquiry if needed (especially for husband’s or parents’ name corrections); keep originals ready if called.',
        sourceId: DOCS,
      },
      {
        order: 7,
        bn: 'বর্তমান এনআইডি, সত্যায়িত কাগজপত্র ও আবেদনের রসিদের ফটোকপি নিজের কাছে সংরক্ষণ করুন।',
        en: 'Keep photocopies of your current NID, attested supporting documents, and the application receipt.',
        sourceId: null,
      },
    ],
    ifRefused: ecHelplineRefusal,
    draftType: 'nid_correction_statement',
    sourceUrls: [ACT_2010_URL, ACT_2010_S8_URL, FAQ_CORRECTION_URL, FEES_URL],
    blockedSources: [BLOCKED_FEES, BLOCKED_SOP, BLOCKED_FORMS, BLOCKED_GAZETTE],
  },
  {
    ...procBase,
    id: 'proc_nid_lost',
    lifeStage: 'birth_identity',
    topic: 'nid_services',
    title: {
      bn: 'হারানো বা নষ্ট জাতীয় পরিচয়পত্র (এনআইডি) পুনঃমুদ্রণ (রিইস্যু)',
      en: 'Reissuing a lost or damaged National Identity Card (NID)',
    },
    legalBasis: ['nid-9', LOST_FAQ],
    online: {
      url: PORTAL_URL,
      label: {
        bn: 'এনআইডি রিইস্যু অনলাইন আবেদন (NIDW)',
        en: 'NID reissue online application (NIDW)',
      },
    },
    documents: [],
    fees: [
      {
        condition: {
          bn: 'হারানো বা নষ্ট এনআইডি পুনঃমুদ্রণ (রিইস্যু) আবেদনের নির্ধারিত ফি (ধারা ৯ — সঠিক পরিমাণ জানতে services.nidw.gov.bd/nid-pub/fees দেখুন)',
          en: 'Prescribed fee for reissuing a lost or damaged NID (s.9 — check services.nidw.gov.bd/nid-pub/fees for the exact amount)',
        },
        amountBdt: null,
        sourceId: 'nid-9',
      },
    ],
    timeLimit: null,
    steps: [
      {
        order: 1,
        bn: 'নির্বাচন কমিশনের অফিসিয়াল পোর্টাল https://services.nidw.gov.bd/nid-pub/ -এ পুনরায় মুদ্রণের (রিইস্যু) জন্য অনলাইনে আবেদন করুন।',
        en: 'Apply online for reprinting (reissue) on the official Election Commission portal https://services.nidw.gov.bd/nid-pub/.',
        sourceId: LOST_FAQ,
      },
      {
        order: 2,
        bn: 'জাতীয় পরিচয় নিবন্ধন আইন, ২০১০-এর ধারা ৯ অনুযায়ী নির্ধারিত ফি জমা দিন; বর্তমান ফি জানতে https://services.nidw.gov.bd/nid-pub/fees দেখুন।',
        en: 'Pay the prescribed fee under Section 9 of the National Identity Registration Act, 2010; check https://services.nidw.gov.bd/nid-pub/fees for the current amount.',
        sourceId: 'nid-9',
      },
      {
        order: 3,
        bn: 'আবেদন অনুমোদিত হলে আপনার মোবাইল বা ই-মেইলে বার্তা পাঠানো হবে; এরপর অনলাইন থেকে এনআইডি কার্ডের কপি ডাউনলোড করে নিন।',
        en: 'Once approved, a message is sent to your mobile or email; then download the copy of your NID card online.',
        sourceId: LOST_FAQ,
      },
      {
        order: 4,
        bn: 'কার্ডে কোনো তথ্য সংশোধনের প্রয়োজন থাকলেও হারানো ও সংশোধন একসাথে আবেদন করবেন না — আগে হারানো কার্ড তুলে পরে সংশোধনের আবেদন করুন।',
        en: 'Even if your details need correction, do not combine lost reissue and correction — get the reissued card first, then apply for correction separately.',
        sourceId: LOST_FAQ,
      },
      {
        order: 5,
        bn: 'আবেদনের রসিদ ও ডাউনলোড করা কপি সংরক্ষণ করুন।',
        en: 'Keep the application receipt and the downloaded copy safely.',
        sourceId: null,
      },
    ],
    ifRefused: ecHelplineRefusal,
    draftType: null,
    sourceUrls: [ACT_2010_URL, ACT_2010_DETAILS_URL, FAQ_LOST_URL, FEES_URL],
    blockedSources: [BLOCKED_FEES, BLOCKED_FORMS, BLOCKED_GAZETTE],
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
const act2010 = acts.find((a) => a.id === 'act_nid_2010');
if (!act2010) throw new Error('act_nid_2010 missing from acts.json');
act2010.notes = actNid2010Notes;
upsert(acts, [noticesAct]);
write('acts.json', acts, '\n');

const provisions = read('provisions.json');
upsert(provisions, provisionsToAdd);
write('provisions.json', provisions);

const existingProcs = fs.existsSync(path.join(CORPUS, 'procedures.json')) ? read('procedures.json') : [];
upsert(existingProcs, procedures);
write('procedures.json', existingProcs, '\n');

// lifeEvents.json: nid_services now points at the new act, provisions, procedures, offline topics, and draft.
const le = read('lifeEvents.json');
const leBefore = JSON.stringify(le);
const topicPatch = {
  nid_services: {
    actIds: ['act_nid_2010', ACT_ID],
    provisionIds: [
      'nid-4',
      'nid-5',
      'nid-8',
      'nid-9',
      'nid-10',
      'nid-11',
      'nid-14',
      'nid-15',
      'nid-18',
      'nid-ec-portal-services',
      'nid-ec-correction-documents',
      'nid-ec-lost-reissue-faq',
    ],
    procedureIds: ['proc_nid_correction', 'proc_nid_lost'],
    offlineTopicIds: ['nid_correction', 'nid_lost'],
    draftIds: ['nid_correction_statement'],
    need: 'EC NID fee schedule (/nid-pub/fees requires NID + CAPTCHA), ক/খ/গ/ঘ correction categories SOP, NIDW PDF forms, and any 2025/2026 BG Press repeal gazette are still BLOCKED (manual PDF drop).',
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

console.log(`[wave1.3] act ${ACT_ID}; ${provisionsToAdd.length} provisions; ${procedures.length} procedures; lifeEvents patched`);
