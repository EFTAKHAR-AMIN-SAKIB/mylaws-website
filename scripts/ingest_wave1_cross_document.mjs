/**
 * Wave 1.6 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): name / parents' names / date-of-birth mismatch
 * across the Birth Registration Certificate, the SSC/HSC (Education Board) certificate, the NID and the
 * e-Passport, and the order in which to correct them.
 *
 * Adds NO new provision. Every legal basis, fee, time limit, step and refusal source is an existing
 * Wave 1.1–1.5 provision id (validated by scripts/validate_procedures.mjs through compile_release):
 *   - birth-death-15, birth-death-fee-schedule          (Birth and Death Registration Act 2004 s.15; ORGBDR fee schedule)
 *   - nid-8, nid-ec-correction-documents, nid-ec-portal-services
 *                                                       (NID Act 2010 s.8; EC NIDW correction FAQ incl. FAQ 9 and 22)
 *   - edu-board-1961-18, edu-board-1961-39              (Intermediate and Secondary Education Ordinance 1961)
 *   - passport-dip-citizens-charter                     (DIP Citizen's Charter: NID/BRC as base document, re-issue with changed data)
 *
 * The ordering rule used here is the one the Election Commission itself publishes (NIDW FAQ 9): where
 * documents show different names or ages, the SSC/equivalent certificate decides; without one, the birth
 * registration certificate, passport or driving licence. Everything else in the order is either a cited
 * provision (the EC one-time correction limit, FAQ 22; the DIP requiring NID/BRC) or neutral practical
 * sequencing advice with sourceId: null. No mandatory cross-document rule, fee or circular is invented.
 *
 * Writes (idempotent: re-running replaces the same ids):
 *   - procedures.json  proc_cross_document_mismatch (reviewStatus "auto_checked")
 *   - lifeEvents.json  Stage A topic cross_document_mismatch linked to the provisions, the procedure,
 *                      the offline topic cross_document_mismatch and the existing Wave 1 drafts
 *
 * Run: node scripts/ingest_wave1_cross_document.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v, nl = '') => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + nl, 'utf8');

const RETRIEVED = '2026-12-14';

const REQUIRED_PROVISIONS = [
  'birth-death-15',
  'birth-death-fee-schedule',
  'nid-8',
  'nid-ec-correction-documents',
  'nid-ec-portal-services',
  'edu-board-1961-18',
  'edu-board-1961-39',
  'passport-dip-citizens-charter',
];

const provisions = read('provisions.json');
const byId = new Map(provisions.map((p) => [p.id, p]));
for (const id of REQUIRED_PROVISIONS) {
  if (!byId.has(id)) throw new Error(`Wave 1.6 needs provision ${id}: run the Wave 1.1–1.5 ingest scripts first`);
}
// The procedure's source URLs are the first-party URLs of the provisions it cites (no new URL is introduced).
const sourceUrls = [...new Set(REQUIRED_PROVISIONS.map((id) => byId.get(id).sourceUrl))];

const procedure = {
  id: 'proc_cross_document_mismatch',
  lifeStage: 'birth_identity',
  topic: 'cross_document_mismatch',
  title: {
    bn: 'জন্ম সনদ, এসএসসি/এইচএসসি সনদ, এনআইডি ও পাসপোর্টে নাম বা জন্মতারিখের অমিল: কোন কাগজ আগে সংশোধন করবেন',
    en: 'Name or date-of-birth mismatch across birth certificate, SSC/HSC certificate, NID and passport: which document to correct first',
  },
  legalBasis: [
    'nid-ec-correction-documents',
    'nid-8',
    'birth-death-15',
    'edu-board-1961-18',
    'passport-dip-citizens-charter',
  ],
  office: 'office_type_identity_document_offices',
  online: null,
  documents: [
    {
      bn: 'যে কাগজগুলোতে অমিল আছে তার প্রতিটির মূল কপি ও ফটোকপি: জন্ম নিবন্ধন সনদ, জেএসসি/এসএসসি/এইচএসসি বা সমমান সনদ, জাতীয় পরিচয়পত্র (এনআইডি) এবং পাসপোর্ট (থাকলে)।',
      en: 'Original and photocopy of every document that shows the mismatch: birth registration certificate, JSC/SSC/HSC or equivalent certificate, National Identity Card (NID) and passport (if any).',
    },
    {
      bn: 'প্রতিটি সংশোধনের জন্য সংশ্লিষ্ট অফিসের নিজস্ব কাগজপত্রের তালিকা আলাদা; এনআইডির জন্য নির্বাচন কমিশনের তালিকা proc_nid_correction-এ দেওয়া আছে। জন্ম নিবন্ধন বিধিমালা ২০১৮ ও শিক্ষা বোর্ডের কাগজপত্রের তালিকা এখনো যাচাই বাকি, তাই সংশ্লিষ্ট অফিস থেকে নিশ্চিত হয়ে নিন।',
      en: "Each correction has its own office's document list; the Election Commission list for NID is in proc_nid_correction. The Birth and Death Registration Rules 2018 and Education Board document lists are not yet verified, so confirm them with the office concerned.",
    },
  ],
  fees: [
    {
      condition: {
        bn: 'জন্ম নিবন্ধন সনদে জন্মতারিখ সংশোধনের আবেদন ফি (ওআরজিবিডিআর ফি তালিকা)',
        en: 'Birth registration: application fee to correct the date of birth (ORGBDR fee schedule)',
      },
      amountBdt: 100,
      sourceId: 'birth-death-fee-schedule',
    },
    {
      condition: {
        bn: 'জন্ম নিবন্ধন সনদে জন্মতারিখ ছাড়া নাম, পিতার নাম, মাতার নাম, ঠিকানা ইত্যাদি সংশোধনের আবেদন ফি',
        en: "Birth registration: application fee to correct the name, father's name, mother's name, address or other details (other than date of birth)",
      },
      amountBdt: 50,
      sourceId: 'birth-death-fee-schedule',
    },
    {
      condition: {
        bn: 'এনআইডি: তথ্য জাতীয় পরিচয়পত্রে বা তথ্য-উপাত্তে সঠিকভাবে লিপিবদ্ধ না হয়ে থাকলে সংশোধন বিনা ফিতে (ধারা ৮(খ))',
        en: 'NID: correction is free where the information was not recorded correctly on the card or in the data (s.8(b))',
      },
      amountBdt: 0,
      sourceId: 'nid-8',
    },
    {
      condition: {
        bn: 'এনআইডি: নাগরিকের আবেদনে অন্যান্য সংশোধনের নির্ধারিত ফি (ধারা ৮(ক)); পরিমাণ নির্বাচন কমিশনের অনলাইন পোর্টালে দেখুন, এখানে কোনো অঙ্ক দেওয়া হয়নি',
        en: "NID: the prescribed fee for other corrections on the citizen's application (s.8(a)); check the amount on the Election Commission portal, no figure is given here",
      },
      amountBdt: null,
      sourceId: 'nid-ec-portal-services',
    },
  ],
  timeLimit: {
    bn: 'জন্ম নিবন্ধন সংশোধন (ধারা ১৫): সনদ প্রদানের ৯০ দিনের মধ্যে আবেদন করলে নিবন্ধক ৩০ কার্যদিবসের মধ্যে নিষ্পত্তি করবেন; ৯০ দিন পরে আবেদন করলে নিবন্ধক ১০ কার্যদিবসের মধ্যে তা উপজেলা নির্বাহী অফিসার, জেলা প্রশাসক বা রেজিস্ট্রার জেনারেলের কাছে পাঠাবেন, যিনি ১৫ কার্যদিবসের মধ্যে মঞ্জুর বা নামঞ্জুর করবেন। এনআইডি, শিক্ষা বোর্ড ও পাসপোর্ট সংশোধনের সময়সীমা এখানে যাচাই করা হয়নি।',
    en: 'Birth registration correction (s.15): if you apply within 90 days of the certificate being issued, the Registrar decides within 30 working days; after 90 days, the Registrar sends it within 10 working days to the Upazila Nirbahi Officer, Deputy Commissioner or Registrar General, who decides within 15 working days. No time limit is verified here for NID, Education Board or passport corrections.',
    sourceId: 'birth-death-15',
  },
  steps: [
    {
      order: 1,
      bn: 'সব কাগজ পাশাপাশি রেখে একটি তালিকা বানান: প্রতিটি কাগজে আপনার নাম (বাংলা ও ইংরেজি বানান), পিতার নাম, মাতার নাম ও জন্মতারিখ ঠিক কীভাবে লেখা আছে। তারপর ঠিক করুন কোন তথ্যটি সঠিক এবং কোন কাগজ তা প্রমাণ করে।',
      en: "Put all your documents side by side and make a list of exactly how each one shows your name (Bangla and English spelling), father's name, mother's name and date of birth. Then decide which entry is correct and which document proves it.",
      sourceId: null,
    },
    {
      order: 2,
      bn: 'নির্বাচন কমিশনের নিয়মে কোন কাগজ প্রাধান্য পায় তা জেনে নিন: বিভিন্ন দলিলে ভিন্ন নাম বা বয়স থাকলে ভোটার নিবন্ধনে এসএসসি বা সমমান সনদের নাম ও বয়স প্রযোজ্য; লেখাপড়া না জানলে জন্ম সনদ, পাসপোর্ট বা ড্রাইভিং লাইসেন্স দিয়ে আবেদন করা যায় (এনআইডি এফএকিউ ৯)। নাম ও জন্মতারিখ সংশোধনেও এসএসসি/সমমান থাকলে সেই সনদই প্রধান প্রমাণ।',
      en: 'Know which document the Election Commission treats as decisive: where documents show different names or ages, the name and age on the SSC or equivalent certificate apply for voter registration; a person without schooling can apply with the birth certificate, passport or driving licence (NID FAQ 9). For a name or date-of-birth correction too, the SSC/equivalent certificate is the main proof if you have one.',
      sourceId: 'nid-ec-correction-documents',
    },
    {
      order: 3,
      bn: 'এসএসসি/এইচএসসি সনদেই যদি ভুল থাকে, তাহলে আগে সেটি সংশ্লিষ্ট শিক্ষা বোর্ডে সংশোধন করুন, কারণ নির্বাচন কমিশন এই সনদের ওপর নির্ভর করে। বোর্ড ধারা ১৮(২)(viii) অনুযায়ী সনদ প্রদান ও প্রত্যাহার করে এবং ধারা ৩৯-এর প্রবিধান অনুযায়ী শর্ত ও ফি ঠিক করে; বোর্ডের কাগজপত্র, ফি ও সময়সীমা বোর্ড বা নিজ শিক্ষাপ্রতিষ্ঠান থেকে জেনে নিন।',
      en: "If the SSC/HSC certificate itself is wrong, correct it first at the issuing Education Board, because the Election Commission relies on it. The Board grants and withdraws certificates under s.18(2)(viii) and sets conditions and fees by regulations under s.39; get the Board's documents, fees and time limits from the Board or your school/college.",
      sourceId: 'edu-board-1961-18',
    },
    {
      order: 4,
      bn: 'জন্ম নিবন্ধন সনদে ভুল থাকলে ধারা ১৫ অনুযায়ী নির্ধারিত ফিসহ সংশ্লিষ্ট নিবন্ধকের (ইউনিয়ন পরিষদ, পৌরসভা বা সিটি কর্পোরেশন) কাছে সংশোধনের আবেদন করুন। আপনার এসএসসি/সমমান সনদ না থাকলে এই কাজটি এনআইডি সংশোধনের আগে করুন, কারণ তখন জন্ম সনদই নির্বাচন কমিশনের কাছে আপনার প্রমাণ হতে পারে।',
      en: "If the birth registration certificate is wrong, apply for correction with the prescribed fee to the Registrar concerned (Union Parishad, Paurashava or City Corporation) under s.15. If you have no SSC/equivalent certificate, do this before the NID correction, because the birth certificate may then be your proof to the Election Commission.",
      sourceId: 'birth-death-15',
    },
    {
      order: 5,
      bn: 'এনআইডি সংশোধনের আবেদন করুন কেবল তখনই, যখন প্রমাণের কাগজটি (এসএসসি সনদ বা জন্ম সনদ) চূড়ান্তভাবে সঠিক হয়েছে, এবং হুবহু সেই বানান ও তারিখ ব্যবহার করুন: নির্বাচন কমিশনের নিয়মে এক তথ্য শুধু একবার সংশোধন করা যায় (এনআইডি এফএকিউ ২২)। পিতা/মাতার নাম সংশোধনে এসএসসি/এইচএসসি সনদ (তাতে নাম থাকলে) এবং পিতা, মাতা, ভাই ও বোনের এনআইডির সত্যায়িত অনুলিপি লাগে।',
      en: "Apply for the NID correction only once the proof document (SSC certificate or birth certificate) is final, and use exactly that spelling and date: under Election Commission rules each item can be corrected only once (NID FAQ 22). A father's or mother's name correction needs the SSC/HSC certificate (if it shows the name) and attested copies of the father's, mother's, brothers' and sisters' NIDs.",
      sourceId: 'nid-ec-correction-documents',
    },
    {
      order: 6,
      bn: 'নির্বাচন কমিশনে এনআইডি সংশোধনের আবেদন করুন (ধারা ৮)। কমিশনের ভুলে তথ্য সঠিকভাবে লিপিবদ্ধ না হয়ে থাকলে সংশোধন বিনা ফিতে হয় (ধারা ৮(খ)); অন্য ক্ষেত্রে নির্ধারিত পদ্ধতি ও ফি প্রযোজ্য (ধারা ৮(ক))।',
      en: 'Apply to the Election Commission for the NID correction (s.8). If the information was not recorded correctly, the correction is free (s.8(b)); otherwise the prescribed procedure and fee apply (s.8(a)).',
      sourceId: 'nid-8',
    },
    {
      order: 7,
      bn: 'পাসপোর্ট সবশেষে করুন: ই-পাসপোর্টের আবেদনে জাতীয় পরিচয়পত্র (২০ বছরের ঊর্ধ্বে) বা ডিজিটাল জন্ম নিবন্ধন সনদ (১৮ বছরের নিচে) লাগে এবং মূল কপি দেখানো বাধ্যতামূলক। তাই আগে এনআইডি/জন্ম সনদ ঠিক করুন, তারপর পরিবর্তিত তথ্যসহ রি-ইস্যুর আবেদন করুন (ফরমের পৃষ্ঠা ২ ও ৩, আগের মূল পাসপোর্ট দেখাতে হবে)। তথ্য পরিবর্তনের প্রযোজ্য কাগজপত্র স্বরাষ্ট্র মন্ত্রণালয়ের ১৮ ফেব্রুয়ারি ২০২৫ তারিখের পরিপত্র অনুযায়ী; সেই পরিপত্র এখনো যাচাই বাকি, তাই পাসপোর্ট অফিস থেকে জেনে নিন।',
      en: 'Do the passport last: an e-Passport application needs the NID (over 20) or the digital birth registration certificate (under 18), and the original must be shown. So correct the NID/birth certificate first, then apply for a re-issue with changed information (form pages 2 and 3, previous original passport shown). The documents for a change of information follow the Home Ministry circular of 18 February 2025, which is not yet verified here, so ask the passport office.',
      sourceId: 'passport-dip-citizens-charter',
    },
    {
      order: 8,
      bn: 'প্রতিটি ধাপের আবেদনপত্র, রসিদ ও সংশোধিত কাগজের কপি রাখুন এবং পরের অফিসে যাওয়ার সময় আগের সংশোধিত কাগজটি সঙ্গে নিন। একই তথ্যের জন্য বিভিন্ন অফিসে বিভিন্ন বানানে একসঙ্গে আবেদন করবেন না।',
      en: 'Keep the application, receipt and corrected copy from each step, and take the already corrected document with you to the next office. Do not apply to several offices at once with different spellings of the same entry.',
      sourceId: null,
    },
  ],
  ifRefused: {
    bn: 'জন্ম নিবন্ধন সংশোধনের আবেদন নামঞ্জুর হলে নিবন্ধক আপনাকে লিখিতভাবে জানাবেন (ধারা ১৫(২)(খ) ও ১৫(৫)); লিখিত সিদ্ধান্তটি সংগ্রহ করুন। অন্য কাগজের ক্ষেত্রে সংশ্লিষ্ট অফিসের নির্দিষ্ট প্রক্রিয়া দেখুন (এনআইডি: proc_nid_correction; শিক্ষা বোর্ড: proc_board_certificate_correction; পাসপোর্ট: proc_epassport_application)।',
    en: 'If a birth registration correction is refused, the Registrar must tell you in writing (s.15(2)(b) and 15(5)); get that written decision. For the other documents, follow the specific procedure of the office concerned (NID: proc_nid_correction; Education Board: proc_board_certificate_correction; passport: proc_epassport_application).',
    sourceId: 'birth-death-15',
  },
  draftType: null,
  sourceUrls,
  retrievalDate: RETRIEVED,
  reviewStatus: 'auto_checked',
  blockedSources: [
    'Birth and Death Registration Rules 2018 full text (document lists for correction, rule 15 detail) — orgbdr.gov.bd copy is non-Unicode SutonnyMJ + scans (BLOCKED, manual PDF drop needed)',
    'Election Commission NID correction category SOP (ক/খ/গ/ঘ) and NID fee schedule — /nid-pub/fees requires NID + CAPTCHA; ecs.gov.bd Cloudflare 403 (BLOCKED, manual PDF drop needed)',
    "Dhaka Education Board Name, Parents' Name & Age/Date-of-Birth Correction regulations / notice and Sonali Sheba fee list — dhakaeducationboard.gov.bd behind anti-bot challenge; fee PDF HTTP 404 (BLOCKED, manual PDF drop needed)",
    'Home Ministry passport data-correction circular of 13 December 2022 and the 18 February 2025 circular cited in the DIP Citizen’s Charter (documents for change of information) — not retrieved (BLOCKED, manual PDF drop needed)',
  ],
};

// --------------------------------------------------------------------------------------- apply
const upsertById = (list, items) => {
  const ids = new Set(items.map((x) => x.id));
  return [...list.filter((x) => !ids.has(x.id)), ...items];
};

const procedures = upsertById(read('procedures.json'), [procedure]);

const lifeEvents = read('lifeEvents.json');
const stageA = lifeEvents.stages.find((s) => s.id === 'birth_identity');
if (!stageA) throw new Error('birth_identity stage missing in lifeEvents.json');
const topic = stageA.topics.find((t) => t.id === 'cross_document_mismatch');
if (!topic) throw new Error('topic cross_document_mismatch missing in lifeEvents.json');
Object.assign(topic, {
  actIds: [
    'act_birth_death_2004',
    'act_bdr_official_notices',
    'act_nid_2010',
    'act_nid_official_notices',
    'act_intermediate_secondary_edu_1961',
    'act_dip_official_notices',
  ],
  provisionIds: REQUIRED_PROVISIONS,
  procedureIds: [
    'proc_cross_document_mismatch',
    'proc_birth_certificate_correction',
    'proc_nid_correction',
    'proc_board_certificate_correction',
    'proc_epassport_application',
  ],
  offlineTopicIds: ['cross_document_mismatch'],
  draftIds: ['birth_registration_correction', 'nid_correction_statement', 'board_certificate_correction'],
  need: 'The ordering rests on EC NID FAQ 9/22, BDR Act s.15, Ordinance 1961 s.18 and the DIP Citizen’s Charter. Still BLOCKED (manual PDF drop): Rules 2018 text, EC ক/খ/গ/ঘ SOP and fee schedule, Dhaka Board correction regulations, Home Ministry passport correction circulars (13 Dec 2022, 18 Feb 2025).',
});

write('procedures.json', procedures, '\n');
write('lifeEvents.json', lifeEvents, '\n');

console.log(`Wave 1.6 cross-document mismatch ingested: ${procedures.length} procedures (no new provisions).`);
