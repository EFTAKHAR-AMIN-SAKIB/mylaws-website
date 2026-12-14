/**
 * Wave 1.1 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): birth and death registration.
 *
 * Adds to src/data/corpus/ (idempotent: re-running replaces the same ids):
 *   - acts.json        act_bdr_official_notices (ORGBDR / BDRIS official notices; not a statute)
 *   - provisions.json  the verified ORGBDR domestic fee schedule, the BDRIS service list and helpline, and
 *                      three ORGBDR FAQ answers, verbatim from docs/official_sources/wave1_verified_sources.md
 *                      section 1.1 (retrieved 2026-12-14), all reviewStatus "auto_checked"
 *   - procedures.json  proc_birth_registration, proc_birth_late_registration,
 *                      proc_birth_certificate_correction, proc_death_registration
 *   - lifeEvents.json  the three Wave 1 topics point at the new provisions, procedures, offline topics and draft
 *
 * Only verified text is used. Still BLOCKED (scanned or non-Unicode PDFs, see the sources doc section 1.2) and
 * therefore NOT ingested: the Birth and Death Registration Rules 2018 (documents, Rule 15 detail, late-registration
 * rules), the BDRIS application/correction manuals, and the foreign-mission fee schedule. Procedures list no
 * required documents and no mission fees for that reason; each carries `blockedSources`.
 *
 * Run: node scripts/ingest_wave1_birth_death.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v, nl = '') => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + nl, 'utf8');

const RETRIEVED = '2026-12-14';
const FEE_URL = 'https://orgbdr.gov.bd/pages/static-pages/69cf48059d736d71f1a34c8c';
const FAQ_URL = 'https://orgbdr.gov.bd/pages/static-pages/6922e065933eb65569e26d6e';
const BDRIS_URL = 'https://bdris.gov.bd/';
const ACT_URL = 'https://bdlaws.minlaw.gov.bd/act-921.html';
const ACT_ID = 'act_bdr_official_notices';
const REGISTRAR_FORUM = 'জন্ম ও মৃত্যু নিবন্ধক (ইউনিয়ন পরিষদ / পৌরসভা / সিটি কর্পোরেশন) — bdris.gov.bd, হেল্পলাইন ১৬১৫২';

// ---------------------------------------------------------------------------------------------- act
const act = {
  id: ACT_ID,
  name: {
    en: 'Birth and Death Registration: official ORGBDR fee schedule, BDRIS services and FAQ',
    bn: 'জন্ম ও মৃত্যু নিবন্ধন: ORGBDR অফিসিয়াল ফি তালিকা, BDRIS সেবা ও প্রশ্নোত্তর',
  },
  actNumber: 'Official notices on orgbdr.gov.bd and bdris.gov.bd (not a statute)',
  year: 2026,
  categories: ['rights', 'family'],
  officialUrl: 'https://orgbdr.gov.bd/',
  legalStatus: 'active',
  notes: {
    en: 'Verbatim official web pages retrieved 2026-12-14 (docs/official_sources/wave1_verified_sources.md section 1.1). They apply the Birth and Death Registration Act, 2004. Not ingested yet (blocked, needs a manual PDF drop): the Birth and Death Registration Rules, 2018, the BDRIS application manuals and the foreign-mission fee schedule.',
    bn: '২০২৬-১২-১৪ তারিখে সংগৃহীত অফিসিয়াল ওয়েবপেজের হুবহু পাঠ। এগুলো জন্ম ও মৃত্যু নিবন্ধন আইন, ২০০৪ প্রয়োগ করে। জন্ম ও মৃত্যু নিবন্ধন বিধিমালা, ২০১৮, BDRIS আবেদন ম্যানুয়াল ও বিদেশে মিশনের ফি তালিকা এখনো যোগ করা হয়নি (স্ক্যান করা PDF, হাতে যাচাই দরকার)।',
  },
};

// --------------------------------------------------------------------------------------- provisions
const base = {
  actId: ACT_ID,
  categories: ['rights', 'family'],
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
    id: 'birth-death-fee-schedule',
    sectionNumber: 'ORGBDR domestic fee schedule (জন্ম ও মৃত্যু নিবন্ধন ফি)',
    title: {
      bn: 'ORGBDR অফিসিয়াল ফি তালিকা: নিবন্ধন, বিলম্ব ও সংশোধনের ফি (দেশের ভেতরে)',
      en: 'ORGBDR official fee schedule: registration, late and correction fees (domestic)',
    },
    originalText: [
      'ক্রম নং | বাবদ | হার',
      '১। | জন্ম বা মৃত্যুর ৪৫ (পঁয়তাল্লিশ) দিন পর্যন্ত কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন - | বিনা ফিসে',
      '২। | জন্ম বা মৃত্যুর ৪৫ (পঁয়তাল্লিশ) দিন পর হইতে ৫ (পাঁচ) বৎসর পর্যন্ত কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন (সাকুল্য) - | ২৫ টাকা',
      '৩। | জন্ম বা মৃত্যুর ৫ (পাঁচ) বৎসর পর হইতে কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন (সাকুল্য) - | ৫০ টাকা',
      '৪। | জন্ম তারিখ সংশোধনের জন্য আবেদন ফি - | ১০০ টাকা',
      '৫। | জন্ম তারিখ ব্যতীত নাম, পিতার নাম, মাতার নাম, ঠিকানা ইত্যাদি অন্যান্য তথ্য সংশোধনের জন্য আবেদন ফি - | ৫০ টাকা',
      '৬। | বাংলা ও ইংরেজি উভয় ভাষায় মূল সনদ বা তথ্য সংশোধনের পর সনদের কপি সরবরাহ | বিনা ফিসে',
      '৭। | বাংলা ও ইংরেজি উভয় ভাষায় সনদের নকল সরবরাহ | ৫০ টাকা',
    ].join('\n'),
    plainExplanation: {
      bn: 'অফিসিয়াল দেশীয় ফি তালিকা অনুযায়ী: জন্ম বা মৃত্যুর ৪৫ দিনের মধ্যে নিবন্ধন বিনা ফিতে; ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত ২৫ টাকা; ৫ বছর পর ৫০ টাকা। জন্ম তারিখ সংশোধনের আবেদন ফি ১০০ টাকা; জন্ম তারিখ ছাড়া নাম, পিতার নাম, মাতার নাম, ঠিকানা ইত্যাদি সংশোধনের আবেদন ফি ৫০ টাকা। বাংলা ও ইংরেজি উভয় ভাষায় মূল সনদ বা সংশোধনের পর সনদের কপি বিনা ফিতে; সনদের নকল ৫০ টাকা।',
      en: "Under the official domestic fee schedule: registering a birth or death within 45 days is free; from 45 days up to 5 years it costs 25 taka; after 5 years, 50 taka. Applying to correct a date of birth costs 100 taka; correcting other details (name, father's name, mother's name, address and so on) costs 50 taka. The original certificate, or the certificate after a correction, in both Bangla and English is free; a duplicate copy costs 50 taka.",
    },
    caution: {
      bn: 'এগুলো দেশের ভেতরের ফি। বিদেশে বাংলাদেশ মিশনের মাধ্যমে নিবন্ধনের ফি এখানে নেই (অফিসিয়াল PDF এখনো যাচাই হয়নি)। ফি বদলাতে পারে; টাকা দেওয়ার আগে bdris.gov.bd বা নিবন্ধকের কার্যালয়ে মিলিয়ে নিন।',
      en: 'These are domestic fees. Fees for registration through Bangladesh missions abroad are not covered (the official PDF has not been verified yet). Fees can change; check bdris.gov.bd or the registrar\'s office before paying.',
    },
    modelDigest: {
      coreRuleBn: 'জন্ম বা মৃত্যুর ৪৫ দিনের মধ্যে নিবন্ধন বিনা ফিতে; ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত ২৫ টাকা; ৫ বছর পর ৫০ টাকা। জন্ম তারিখ সংশোধন ১০০ টাকা; অন্য তথ্য সংশোধন ৫০ টাকা। মূল বা সংশোধিত সনদ বিনা ফিতে; নকল ৫০ টাকা।',
      coreRuleEn: 'Birth or death registration is free within 45 days; 25 taka from 45 days to 5 years; 50 taka after 5 years. Date-of-birth correction 100 taka; other corrections 50 taka. Original or corrected certificate free; duplicate copy 50 taka.',
      appliesWhen: 'জন্ম বা মৃত্যু নিবন্ধন, বিলম্বিত নিবন্ধন, জন্ম/মৃত্যু সনদ সংশোধন বা সনদের নকলের ফি জানতে চাইলে।',
      doesNotApplyWhen: 'বিদেশে বাংলাদেশ মিশনের মাধ্যমে নিবন্ধনের ফি (যাচাই হয়নি); এনআইডি, পাসপোর্ট বা শিক্ষা বোর্ডের সনদ সংশোধনের ফি।',
      forum: REGISTRAR_FORUM,
      deadline: '45 days (free)',
    },
    sourceUrl: FEE_URL,
    keywords: [
      'birth registration fee',
      'death registration fee',
      'birth certificate correction fee',
      'late birth registration fee',
      'jonmo nibondhon fee',
      'jonmo nibondhon songshodhon fee',
      'mrittu nibondhon fee',
      'জন্ম নিবন্ধন ফি',
      'মৃত্যু নিবন্ধন ফি',
      'জন্ম সনদ সংশোধন ফি',
      'জন্ম তারিখ সংশোধন ফি',
      'বিলম্বে জন্ম নিবন্ধন ফি',
      'সনদের নকল',
      'bdris fee',
    ],
    relatedProvisions: ['birth-death-8', 'birth-death-11', 'birth-death-13', 'birth-death-15'],
  },
  {
    ...base,
    id: 'birth-death-bdris-services',
    sectionNumber: 'BDRIS online services and helpline (bdris.gov.bd)',
    title: {
      bn: 'BDRIS অনলাইন সেবা ও হেল্পলাইন ১৬১৫২',
      en: 'BDRIS online services and helpline 16152',
    },
    originalText: [
      'Helpline (bdris.gov.bd header): ১৬১৫২',
      'জন্ম নিবন্ধন আবেদন: https://bdris.gov.bd/br/application',
      'জন্ম নিবন্ধন আবেদনের বর্তমান অবস্থা: https://bdris.gov.bd/br/application/status',
      'জন্ম নিবন্ধন তথ্য সংশোধন আবেদন: https://bdris.gov.bd/br/correction',
      'জন্ম নিবন্ধন সনদ পুনঃ মুদ্রন: https://bdris.gov.bd/br/reprint/add',
      'জন্ম নিবন্ধন তথ্য অনুসন্ধান: https://everify.bdris.gov.bd',
      'নতুন মৃত্যু নিবন্ধন আবেদন: https://bdris.gov.bd/dr/application',
      'মৃত্যু নিবন্ধন তথ্য সংশোধন আবেদন: https://bdris.gov.bd/dr/correction',
      'মৃত্যু নিবন্ধন সনদ পুনঃ মুদ্রন: https://bdris.gov.bd/dr/reprint/add',
      'মৃত্যু নিবন্ধন তথ্য অনুসন্ধান: https://everify.bdris.gov.bd/UDRNVerification',
      'জন্ম নিবন্ধন আবেদন পত্র প্রিন্ট: https://bdris.gov.bd/application/print',
    ].join('\n'),
    plainExplanation: {
      bn: 'জন্ম ও মৃত্যু নিবন্ধনের সরকারি অনলাইন ব্যবস্থা BDRIS (bdris.gov.bd)। এখানে নতুন জন্ম বা মৃত্যু নিবন্ধনের আবেদন, আবেদনের অবস্থা দেখা, তথ্য সংশোধনের আবেদন, সনদ পুনঃমুদ্রণ ও আবেদনপত্র প্রিন্ট করা যায়; সনদ যাচাই হয় everify.bdris.gov.bd-তে। হেল্পলাইন ১৬১৫২।',
      en: 'BDRIS (bdris.gov.bd) is the official online system for birth and death registration. It takes new birth or death registration applications, shows application status, takes correction applications, reprints certificates and prints application forms; certificates are verified at everify.bdris.gov.bd. Helpline 16152.',
    },
    caution: {
      bn: 'শুধু অফিসিয়াল bdris.gov.bd ও everify.bdris.gov.bd ঠিকানা ব্যবহার করুন; নকল ওয়েবসাইট বা দালালকে তথ্য বা টাকা দেবেন না।',
      en: 'Use only the official bdris.gov.bd and everify.bdris.gov.bd addresses; do not give details or money to look-alike websites or middlemen.',
    },
    modelDigest: {
      coreRuleBn: 'জন্ম/মৃত্যু নিবন্ধনের আবেদন, সংশোধন, পুনঃমুদ্রণ ও আবেদনের অবস্থা bdris.gov.bd-তে; সনদ যাচাই everify.bdris.gov.bd-তে; হেল্পলাইন ১৬১৫২।',
      coreRuleEn: 'Birth/death registration, correction, reprint and application status are on bdris.gov.bd; certificate verification at everify.bdris.gov.bd; helpline 16152.',
      appliesWhen: 'অনলাইনে জন্ম বা মৃত্যু নিবন্ধন/সংশোধনের আবেদন কোথায় করবে, সনদ কীভাবে যাচাই বা পুনঃমুদ্রণ করবে বা হেল্পলাইন নম্বর জানতে চাইলে।',
      doesNotApplyWhen: 'এনআইডি (services.nidw.gov.bd) বা পাসপোর্টের অনলাইন সেবা।',
      forum: REGISTRAR_FORUM,
    },
    sourceUrl: BDRIS_URL,
    keywords: [
      'bdris',
      'bdris helpline 16152',
      'birth registration online',
      'birth certificate online application',
      'death registration online',
      'birth certificate verification',
      'everify bdris',
      'birth certificate reprint',
      'jonmo nibondhon online abedon',
      'mrittu nibondhon online',
      'জন্ম নিবন্ধন অনলাইন আবেদন',
      'জন্ম সনদ যাচাই',
      'মৃত্যু নিবন্ধন আবেদন',
      'হেল্পলাইন ১৬১৫২',
    ],
    relatedProvisions: ['birth-death-5', 'birth-death-11', 'birth-death-15'],
  },
  {
    ...base,
    id: 'birth-death-faq-mandatory',
    sectionNumber: 'ORGBDR FAQ 1 (জন্ম নিবন্ধন বাধ্যতামূলক)',
    title: {
      bn: 'ORGBDR প্রশ্নোত্তর: জন্ম সনদ কোথায় লাগে; মৃত্যু নিবন্ধনের আগে জন্ম নিবন্ধন',
      en: 'ORGBDR FAQ: where a birth certificate is required; birth registration before death registration',
    },
    originalText:
      '১। জন্মের ৪৫ দিনের মধ্যে কিংবা পরবর্তী সময়েও নিবন্ধন করতে অনেক সময় পিতা মাতার জন্ম নিবন্ধন পাওয়া যায় না, করণীয় কী?\nজন্ম ও মৃত্যু নিবন্ধন আইন ২০০৪ অনুযায়ী জন্ম নিবন্ধন সকলের জন্য ব্যধ্যতামূলক (ধারা ৫(১), ৬ক এবং ৮(১)) । আইনের এ নির্দেশনা কেউ না মানলে তিনি আইন লঙ্ঘনকারী হিসাবে গণ্য হবেন এবং অনধিক ৫০০০ টাকা অর্থ দণ্ডে দণ্ডিত হতে পারেন। তাছাড়া, এখন বিদ্যালয়ে ভর্তি, চাকরিতে নিয়োগ, পাসপোর্ট, জাতীয় পরিচয় পত্রসহ ১৯ টি ক্ষেত্রে জন্ম সনদ আবশ্যক। আবার জন্ম নিবন্ধন ব্যতীত কোন ব্যক্তির মৃত্যু নিবন্ধন করা যাবে না। মৃত্যু নিবন্ধন না হলে উত্তরাধিকার নিশ্চিত করা যাবে না।',
    plainExplanation: {
      bn: 'জন্ম ও মৃত্যু নিবন্ধন আইন, ২০০৪ অনুযায়ী জন্ম নিবন্ধন সবার জন্য বাধ্যতামূলক; না মানলে অনধিক ৫০০০ টাকা অর্থদণ্ড হতে পারে। বিদ্যালয়ে ভর্তি, চাকরিতে নিয়োগ, পাসপোর্ট, জাতীয় পরিচয়পত্রসহ ১৯টি ক্ষেত্রে জন্ম সনদ লাগে। জন্ম নিবন্ধন ছাড়া কারও মৃত্যু নিবন্ধন করা যায় না, আর মৃত্যু নিবন্ধন না হলে উত্তরাধিকার নিশ্চিত করা যায় না।',
      en: 'Under the Birth and Death Registration Act, 2004, birth registration is compulsory for everyone; not complying can bring a fine of up to 5000 taka. A birth certificate is required in 19 areas, including school admission, job appointment, passport and national ID card. A person\'s death cannot be registered without their birth registration, and without death registration inheritance cannot be confirmed.',
    },
    caution: {
      bn: 'মৃত ব্যক্তির জন্ম নিবন্ধন না থাকলে মৃত্যু নিবন্ধনের আগে সেটি নিয়ে নিবন্ধকের সাথে কথা বলুন।',
      en: 'If the person who died had no birth registration, raise this with the registrar before applying for the death registration.',
    },
    modelDigest: {
      coreRuleBn: 'জন্ম নিবন্ধন সবার জন্য বাধ্যতামূলক (অমান্যে অনধিক ৫০০০ টাকা অর্থদণ্ড); স্কুলে ভর্তি, চাকরি, পাসপোর্ট, এনআইডিসহ ১৯টি ক্ষেত্রে জন্ম সনদ লাগে; জন্ম নিবন্ধন ছাড়া মৃত্যু নিবন্ধন হয় না; মৃত্যু নিবন্ধন ছাড়া উত্তরাধিকার নিশ্চিত হয় না।',
      coreRuleEn: 'Birth registration is compulsory (fine up to 5000 taka); a birth certificate is needed in 19 areas incl. school, jobs, passport, NID; no death registration without birth registration; no confirmed inheritance without death registration.',
      appliesWhen: 'জন্ম নিবন্ধন বাধ্যতামূলক কি না, কোথায় জন্ম সনদ লাগে, বা মৃত্যু নিবন্ধনের আগে জন্ম নিবন্ধন লাগবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'নিবন্ধনের ফি বা সংশোধনের পদ্ধতি (ফি তালিকা ও ধারা ১৫ দেখুন)।',
      forum: REGISTRAR_FORUM,
    },
    sourceUrl: FAQ_URL,
    keywords: [
      'birth registration compulsory',
      'birth certificate required',
      'death registration needs birth registration',
      'jonmo nibondhon badhyotamulok',
      'জন্ম নিবন্ধন বাধ্যতামূলক',
      'মৃত্যু নিবন্ধনের জন্য জন্ম নিবন্ধন',
      '১৯টি ক্ষেত্রে জন্ম সনদ',
    ],
    relatedProvisions: ['birth-death-5', 'birth-death-8', 'birth-death-21'],
  },
  {
    ...base,
    id: 'birth-death-faq-english-correction',
    sectionNumber: 'ORGBDR FAQ 4 (ইংরেজি তথ্য যোগ করা = সংশোধন, বিধি ১৫)',
    title: {
      bn: 'ORGBDR প্রশ্নোত্তর: শুধু বাংলায় থাকা সনদে ইংরেজি যোগ (বিধি ১৫)',
      en: 'ORGBDR FAQ: adding English to a Bangla-only record (rule 15)',
    },
    originalText:
      '৪। পূর্বের যে সকল জন্ম-মৃত্যু নিবন্ধন শুধু বাংলায় আছে সেগুলি কীভাবে ইংরেজিতে করা হবে?\nসফটওয়্যারে কোন তথ্য সংযোজন বা বিয়োজন সংশোধন হিসাবে গণ্য হবে। নিবন্ধনের ক্ষেত্রে প্রথমেই তা উভয় ভাষায় করা প্রয়োজন ছিল। ইংরেজিতে না থাকায় তা এখন সংযোজন করতে গেলে তাও সংশোধন হিসাবে গণ্য হবে এবং তা জন্ম ও মৃত্যু নিবন্ধন বিধিমালা ২০১৮-এর ১৫ বিধি অনুযায়ী সংশোধন করতে হবে।',
    plainExplanation: {
      bn: 'BDRIS সফটওয়্যারে কোনো তথ্য যোগ বা বাদ দেওয়াও সংশোধন হিসেবে গণ্য। আগের যে জন্ম বা মৃত্যু নিবন্ধন শুধু বাংলায় আছে, তাতে ইংরেজি যোগ করতে হলে জন্ম ও মৃত্যু নিবন্ধন বিধিমালা ২০১৮-এর বিধি ১৫ অনুযায়ী সংশোধনের আবেদন করতে হয়।',
      en: 'Adding or removing any detail in the BDRIS software counts as a correction. To add English to an older birth or death registration that exists only in Bangla, you apply for a correction under rule 15 of the Birth and Death Registration Rules 2018.',
    },
    caution: {
      bn: 'বিধিমালা ২০১৮-এর পূর্ণ পাঠ এখনো যাচাই করা যায়নি; বিধি ১৫-এর কাগজপত্রের তালিকা নিবন্ধকের কার্যালয় থেকে জেনে নিন।',
      en: 'The full text of the Rules 2018 has not been verified yet; ask the registrar\'s office for the papers rule 15 requires.',
    },
    modelDigest: {
      coreRuleBn: 'শুধু বাংলায় থাকা নিবন্ধনে ইংরেজি যোগ করা সংশোধন হিসেবে গণ্য; বিধিমালা ২০১৮-এর বিধি ১৫ অনুযায়ী সংশোধনের আবেদন লাগে।',
      coreRuleEn: 'Adding English to a Bangla-only registration counts as a correction under rule 15 of the Rules 2018.',
      appliesWhen: 'পুরোনো জন্ম/মৃত্যু সনদ শুধু বাংলায় আছে, ইংরেজি সনদ বা ইংরেজি নাম যোগ করতে চাইলে।',
      doesNotApplyWhen: 'নতুন নিবন্ধন (তখন শুরু থেকেই উভয় ভাষায় করতে হয়)।',
      forum: REGISTRAR_FORUM,
    },
    sourceUrl: FAQ_URL,
    keywords: [
      'birth certificate english version',
      'add english to birth certificate',
      'english birth certificate correction',
      'jonmo sonod english',
      'ইংরেজি জন্ম সনদ',
      'জন্ম সনদ ইংরেজিতে',
      'বিধি ১৫ সংশোধন',
    ],
    relatedProvisions: ['birth-death-15', 'birth-death-fee-schedule'],
  },
  {
    ...base,
    id: 'birth-death-faq-17-digit',
    sectionNumber: 'ORGBDR FAQ 6 (১৭ ডিজিটের জন্ম নিবন্ধন নম্বর)',
    title: {
      bn: 'ORGBDR প্রশ্নোত্তর: ১৭ ডিজিটের নম্বর',
      en: 'ORGBDR FAQ: getting a 17-digit number',
    },
    originalText:
      '৬। ১৭ ডিজিটের কম জন্ম নিবন্ধন নম্বর কিভাবে ১৭ ডিজিটে উন্নীত করা যাবে?\n১৭ ডিজিটের কম জন্ম নিবন্ধন নম্বর হলে সংশ্লিষ্ট নিবন্ধকের কার্যালয়ে পুরাতন সনদটি জমা প্রদান করে ১৭ ডিজিটের জন্ম নিবন্ধন নম্বর সম্বলিত সনদ নেওয়া যাবে।',
    plainExplanation: {
      bn: 'জন্ম নিবন্ধন নম্বর ১৭ ডিজিটের কম হলে সংশ্লিষ্ট নিবন্ধকের কার্যালয়ে পুরোনো সনদ জমা দিয়ে ১৭ ডিজিটের নম্বরসহ সনদ নেওয়া যায়।',
      en: 'If a birth registration number has fewer than 17 digits, hand in the old certificate at the registrar\'s office concerned and take a certificate with a 17-digit number.',
    },
    caution: {
      bn: 'জমা দেওয়ার আগে পুরোনো সনদের একটি ফটোকপি নিজের কাছে রাখুন।',
      en: 'Keep a photocopy of the old certificate before handing it in.',
    },
    modelDigest: {
      coreRuleBn: '১৭ ডিজিটের কম নম্বরের পুরোনো জন্ম সনদ নিবন্ধকের কার্যালয়ে জমা দিয়ে ১৭ ডিজিটের সনদ নেওয়া যায়।',
      coreRuleEn: 'An old birth certificate with a number under 17 digits is exchanged at the registrar\'s office for one with a 17-digit number.',
      appliesWhen: 'পুরোনো (হাতে লেখা বা ১৭ ডিজিটের কম নম্বরের) জন্ম সনদ অনলাইনে পাওয়া যাচ্ছে না বা ১৭ ডিজিটের নম্বর লাগবে।',
      doesNotApplyWhen: 'সনদের নাম, তারিখ বা অন্য তথ্য ভুল থাকলে (ধারা ১৫ অনুযায়ী সংশোধন)।',
      forum: REGISTRAR_FORUM,
    },
    sourceUrl: FAQ_URL,
    keywords: [
      '17 digit birth registration number',
      'old birth certificate number',
      '17 digit jonmo nibondhon',
      '১৭ ডিজিট জন্ম নিবন্ধন',
      'পুরাতন জন্ম সনদ',
    ],
    relatedProvisions: ['birth-death-11', 'birth-death-bdris-services'],
  },
];

// --------------------------------------------------------------------------------------- procedures
const FEE = 'birth-death-fee-schedule';
const SVC = 'birth-death-bdris-services';
const BLOCKED_RULES = {
  item: 'Birth and Death Registration Rules, 2018 (full text: documents, late registration, rule 15 correction)',
  url: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2024/12/3a0794717d964d90a71794fb8c81857d.pdf',
  status: 'BLOCKED — needs manual PDF drop (non-Unicode SutonnyMJ font and scanned pages)',
};
const BLOCKED_MANUAL = {
  item: 'BDRIS application and correction manuals (required documents, form fields)',
  url: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/3/d8fe4c39-548a-444f-806b-6e844a4a8238.pdf',
  status: 'BLOCKED — needs manual PDF drop (Nikosh text layer reorders vowel signs; bdris.gov.bd form pages returned HTTP 403)',
};
const BLOCKED_MISSION = {
  item: 'BDRIS foreign-mission fee schedule (registration through Bangladesh missions abroad)',
  url: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/3/e3da78e0-cf31-49ca-9d71-3ce162f1ba9d.pdf',
  status: 'BLOCKED — needs manual PDF drop (scanned image-only PDF)',
};
const commonUrls = [ACT_URL, FEE_URL, BDRIS_URL];
const procBase = { office: 'office_type_birth_registrar', documents: [], retrievalDate: RETRIEVED, reviewStatus: 'auto_checked' };
const helplineRefusal = {
  bn: 'আবেদন বা সনদ নিয়ে সমস্যা হলে BDRIS হেল্পলাইন ১৬১৫২-এ যোগাযোগ করুন; আবেদনের রসিদ ও আবেদন নম্বর রেখে দিন।',
  en: 'If the application or certificate runs into trouble, call the BDRIS helpline 16152; keep the application receipt and number.',
  sourceId: SVC,
};

const procedures = [
  {
    ...procBase,
    id: 'proc_birth_registration',
    lifeStage: 'birth_identity',
    topic: 'birth_registration',
    title: { bn: 'জন্ম নিবন্ধন (জন্মের ৪৫ দিনের মধ্যে)', en: 'Birth registration (within 45 days of birth)' },
    legalBasis: ['birth-death-5', 'birth-death-8', 'birth-death-11'],
    online: {
      url: 'https://bdris.gov.bd/br/application',
      label: { bn: 'জন্ম নিবন্ধন আবেদন (BDRIS)', en: 'Birth registration application (BDRIS)' },
    },
    fees: [
      { condition: { bn: 'জন্মের ৪৫ দিনের মধ্যে নিবন্ধন', en: 'Registration within 45 days of the birth' }, amountBdt: 0, sourceId: FEE },
      { condition: { bn: 'বাংলা ও ইংরেজি উভয় ভাষায় মূল সনদ', en: 'Original certificate in both Bangla and English' }, amountBdt: 0, sourceId: FEE },
    ],
    timeLimit: {
      bn: 'শিশুর জন্মের ৪৫ দিনের মধ্যে পিতা, মাতা বা অভিভাবক নিবন্ধকের কাছে জন্মের তথ্য দিতে বাধ্য।',
      en: "The child's father, mother or guardian must give the birth details to the registrar within 45 days of the birth.",
      sourceId: 'birth-death-8',
    },
    steps: [
      { order: 1, bn: 'BDRIS-এ জন্ম নিবন্ধনের আবেদন করুন: https://bdris.gov.bd/br/application', en: 'Apply for birth registration on BDRIS: https://bdris.gov.bd/br/application', sourceId: SVC },
      { order: 2, bn: 'নির্ধারিত পদ্ধতিতে জন্মের তথ্য সংশ্লিষ্ট নিবন্ধকের কাছে পৌঁছাতে হবে।', en: 'The birth details must reach the registrar concerned in the prescribed way.', sourceId: 'birth-death-5' },
      { order: 3, bn: 'তথ্যদাতাকে ঘোষণা দিতে হয় যে তথ্য সঠিক এবং এই জন্ম আগে নিবন্ধিত হয়নি।', en: 'The informant must declare that the details are correct and that the birth has not been registered before.', sourceId: 'birth-death-5' },
      { order: 4, bn: 'আবেদনের অবস্থা দেখুন: https://bdris.gov.bd/br/application/status', en: 'Check the application status: https://bdris.gov.bd/br/application/status', sourceId: SVC },
      { order: 5, bn: 'আবেদনের পর নিবন্ধক জন্ম সনদ দেবেন; বাংলা ও ইংরেজি উভয় ভাষায় মূল সনদ বিনা ফিতে।', en: 'On application the registrar issues the birth certificate; the original in both Bangla and English is free.', sourceId: 'birth-death-11' },
      { order: 6, bn: 'সনদ যাচাই করুন: https://everify.bdris.gov.bd', en: 'Verify the certificate: https://everify.bdris.gov.bd', sourceId: SVC },
      { order: 7, bn: 'আবেদনপত্র ও সনদের ফটোকপি সংরক্ষণ করুন।', en: 'Keep photocopies of the application and the certificate.', sourceId: null },
    ],
    ifRefused: helplineRefusal,
    draftType: null,
    sourceUrls: commonUrls,
    blockedSources: [BLOCKED_RULES, BLOCKED_MANUAL, BLOCKED_MISSION],
  },
  {
    ...procBase,
    id: 'proc_birth_late_registration',
    lifeStage: 'birth_identity',
    topic: 'birth_registration',
    title: { bn: 'বিলম্বিত জন্ম নিবন্ধন (৪৫ দিন পার হলে)', en: 'Late birth registration (after 45 days)' },
    legalBasis: ['birth-death-13', 'birth-death-8'],
    online: {
      url: 'https://bdris.gov.bd/br/application',
      label: { bn: 'জন্ম নিবন্ধন আবেদন (BDRIS)', en: 'Birth registration application (BDRIS)' },
    },
    fees: [
      { condition: { bn: 'জন্মের ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত নিবন্ধন (সাকুল্য)', en: 'Registration from 45 days up to 5 years after the birth (all-inclusive)' }, amountBdt: 25, sourceId: FEE },
      { condition: { bn: 'জন্মের ৫ বছর পর নিবন্ধন (সাকুল্য)', en: 'Registration more than 5 years after the birth (all-inclusive)' }, amountBdt: 50, sourceId: FEE },
    ],
    timeLimit: {
      bn: '৪৫ দিনের মধ্যে তথ্য না দিলেও পরে নির্ধারিত সময়, পদ্ধতি ও ফি দিয়ে জন্ম নিবন্ধন করা যায়।',
      en: 'If the birth was not reported within 45 days, it can still be registered later, subject to the prescribed time, procedure and fee.',
      sourceId: 'birth-death-13',
    },
    steps: [
      { order: 1, bn: 'BDRIS-এ জন্ম নিবন্ধনের আবেদন করুন: https://bdris.gov.bd/br/application', en: 'Apply for birth registration on BDRIS: https://bdris.gov.bd/br/application', sourceId: SVC },
      { order: 2, bn: '৪৫ দিন পার হলে নির্ধারিত পদ্ধতি ও ফি দিয়ে নিবন্ধন হয়।', en: 'After 45 days, registration goes through the prescribed procedure and fee.', sourceId: 'birth-death-13' },
      { order: 3, bn: 'ফি দিন: ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত ২৫ টাকা, ৫ বছর পর ৫০ টাকা।', en: 'Pay the fee: 25 taka from 45 days up to 5 years, 50 taka after 5 years.', sourceId: FEE },
      { order: 4, bn: 'তথ্যদাতাকে ঘোষণা দিতে হয় যে তথ্য সঠিক এবং এই জন্ম আগে নিবন্ধিত হয়নি।', en: 'The informant must declare that the details are correct and that the birth has not been registered before.', sourceId: 'birth-death-5' },
      { order: 5, bn: 'আবেদনের অবস্থা দেখুন: https://bdris.gov.bd/br/application/status', en: 'Check the application status: https://bdris.gov.bd/br/application/status', sourceId: SVC },
      { order: 6, bn: 'আবেদনের পর নিবন্ধক জন্ম সনদ দেবেন।', en: 'On application the registrar issues the birth certificate.', sourceId: 'birth-death-11' },
      { order: 7, bn: 'ফি-র রসিদ ও আবেদনপত্রের ফটোকপি সংরক্ষণ করুন।', en: 'Keep the fee receipt and a photocopy of the application.', sourceId: null },
    ],
    ifRefused: helplineRefusal,
    draftType: null,
    sourceUrls: commonUrls,
    blockedSources: [BLOCKED_RULES, BLOCKED_MANUAL, BLOCKED_MISSION],
  },
  {
    ...procBase,
    id: 'proc_birth_certificate_correction',
    lifeStage: 'birth_identity',
    topic: 'birth_certificate_correction',
    title: { bn: 'জন্ম নিবন্ধন সনদের তথ্য সংশোধন', en: 'Correcting a birth registration certificate' },
    legalBasis: ['birth-death-15'],
    online: {
      url: 'https://bdris.gov.bd/br/correction',
      label: { bn: 'জন্ম নিবন্ধন তথ্য সংশোধন আবেদন (BDRIS)', en: 'Birth registration correction application (BDRIS)' },
    },
    fees: [
      { condition: { bn: 'জন্ম তারিখ সংশোধনের আবেদন', en: 'Application to correct the date of birth' }, amountBdt: 100, sourceId: FEE },
      {
        condition: { bn: 'জন্ম তারিখ ছাড়া নাম, পিতার নাম, মাতার নাম, ঠিকানা ইত্যাদি সংশোধনের আবেদন', en: "Application to correct other details (name, father's name, mother's name, address and so on)" },
        amountBdt: 50,
        sourceId: FEE,
      },
      { condition: { bn: 'সংশোধনের পর বাংলা ও ইংরেজি উভয় ভাষায় সনদের কপি', en: 'The corrected certificate in both Bangla and English' }, amountBdt: 0, sourceId: FEE },
    ],
    timeLimit: {
      bn: 'সনদ দেওয়ার ৯০ দিনের মধ্যে আবেদন করলে নিবন্ধক ৩০ কার্যদিবসের মধ্যে সিদ্ধান্ত দেবেন। ৯০ দিন পরে আবেদন করলে নিবন্ধক ১০ কার্যদিবসের মধ্যে তা উপজেলা নির্বাহী অফিসার, জেলা প্রশাসক বা রেজিস্ট্রার জেনারেলের কাছে পাঠাবেন; তাঁরা ১৫ কার্যদিবসের মধ্যে মঞ্জুর বা নামঞ্জুর করবেন, আর মঞ্জুর হলে নিবন্ধক ৭ কার্যদিবসের মধ্যে সংশোধিত সনদ দেবেন।',
      en: 'If you apply within 90 days of the certificate being issued, the registrar decides within 30 working days. After 90 days, the registrar sends the application within 10 working days to the Upazila Nirbahi Officer, the Deputy Commissioner or the Registrar General, who decides within 15 working days; if approved, the registrar issues the corrected certificate within 7 working days.',
      sourceId: 'birth-death-15',
    },
    steps: [
      { order: 1, bn: 'BDRIS-এ সংশোধনের আবেদন করুন: https://bdris.gov.bd/br/correction', en: 'Apply for the correction on BDRIS: https://bdris.gov.bd/br/correction', sourceId: SVC },
      { order: 2, bn: 'নির্ধারিত ফিসহ সংশ্লিষ্ট নিবন্ধকের বরাবরে আবেদন করতে হয়।', en: 'The application, with the prescribed fee, goes to the registrar concerned.', sourceId: 'birth-death-15' },
      { order: 3, bn: 'ফি দিন: জন্ম তারিখ সংশোধন ১০০ টাকা; নাম, পিতার নাম, মাতার নাম, ঠিকানা ইত্যাদি সংশোধন ৫০ টাকা।', en: "Pay the fee: 100 taka to correct the date of birth; 50 taka for the name, father's name, mother's name, address and so on.", sourceId: FEE },
      { order: 4, bn: 'শুধু বাংলায় থাকা পুরোনো নিবন্ধনে ইংরেজি যোগ করাও সংশোধন হিসেবে আবেদন করতে হয় (বিধিমালা ২০১৮-এর বিধি ১৫)।', en: 'Adding English to an older Bangla-only registration is also applied for as a correction (rule 15 of the Rules 2018).', sourceId: 'birth-death-faq-english-correction' },
      { order: 5, bn: 'মঞ্জুর হলে নিবন্ধক নিবন্ধন বহি সংশোধন করে নতুন সনদ দেবেন এবং পুরোনো সনদ ফেরত নেবেন।', en: 'If approved, the registrar corrects the register, issues a new certificate and takes back the old one.', sourceId: 'birth-death-15' },
      { order: 6, bn: 'সংশোধিত সনদ যাচাই করুন: https://everify.bdris.gov.bd', en: 'Verify the corrected certificate: https://everify.bdris.gov.bd', sourceId: SVC },
      { order: 7, bn: 'পুরোনো সনদ জমা দেওয়ার আগে তার ফটোকপি এবং আবেদনের রসিদ রেখে দিন।', en: 'Keep a photocopy of the old certificate before handing it in, and the application receipt.', sourceId: null },
    ],
    ifRefused: {
      bn: 'আবেদন নামঞ্জুর হলে নিবন্ধক আপনাকে লিখিতভাবে জানাবেন। লিখিত সিদ্ধান্তটি রেখে দিন; পরবর্তী পদক্ষেপের জন্য আইনি পরামর্শ নিন।',
      en: 'If the application is refused, the registrar must tell you in writing. Keep the written decision and take legal advice on the next step.',
      sourceId: 'birth-death-15',
    },
    draftType: 'birth_registration_correction',
    sourceUrls: [ACT_URL, 'https://bdlaws.minlaw.gov.bd/act-921/section-27693.html', FEE_URL, BDRIS_URL, FAQ_URL],
    blockedSources: [BLOCKED_RULES, BLOCKED_MANUAL, BLOCKED_MISSION],
  },
  {
    ...procBase,
    id: 'proc_death_registration',
    lifeStage: 'old_age_death_inheritance',
    topic: 'death_registration',
    title: { bn: 'মৃত্যু নিবন্ধন', en: 'Death registration' },
    legalBasis: ['birth-death-5', 'birth-death-8', 'birth-death-11'],
    online: {
      url: 'https://bdris.gov.bd/dr/application',
      label: { bn: 'নতুন মৃত্যু নিবন্ধন আবেদন (BDRIS)', en: 'New death registration application (BDRIS)' },
    },
    fees: [
      { condition: { bn: 'মৃত্যুর ৪৫ দিনের মধ্যে নিবন্ধন', en: 'Registration within 45 days of the death' }, amountBdt: 0, sourceId: FEE },
      { condition: { bn: 'মৃত্যুর ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত নিবন্ধন (সাকুল্য)', en: 'Registration from 45 days up to 5 years after the death (all-inclusive)' }, amountBdt: 25, sourceId: FEE },
      { condition: { bn: 'মৃত্যুর ৫ বছর পর নিবন্ধন (সাকুল্য)', en: 'Registration more than 5 years after the death (all-inclusive)' }, amountBdt: 50, sourceId: FEE },
    ],
    timeLimit: {
      bn: 'মৃত ব্যক্তির পুত্র, কন্যা বা অভিভাবক মৃত্যুর ৪৫ দিনের মধ্যে নিবন্ধকের কাছে মৃত্যুর তথ্য দিতে বাধ্য; দেরি হলে নির্ধারিত ফি দিয়ে পরে নিবন্ধন করা যায়।',
      en: "The deceased's son, daughter or guardian must give the death details to the registrar within 45 days of the death; if late, it can still be registered later with the prescribed fee.",
      sourceId: 'birth-death-8',
    },
    steps: [
      { order: 1, bn: 'মৃত ব্যক্তির জন্ম নিবন্ধন আছে কি না দেখুন; জন্ম নিবন্ধন ছাড়া মৃত্যু নিবন্ধন করা যায় না।', en: 'Check that the deceased has a birth registration; a death cannot be registered without it.', sourceId: 'birth-death-faq-mandatory' },
      { order: 2, bn: 'BDRIS-এ মৃত্যু নিবন্ধনের আবেদন করুন: https://bdris.gov.bd/dr/application', en: 'Apply for death registration on BDRIS: https://bdris.gov.bd/dr/application', sourceId: SVC },
      { order: 3, bn: 'তথ্যদাতাকে ঘোষণা দিতে হয় যে তথ্য সঠিক এবং এই মৃত্যু আগে নিবন্ধিত হয়নি।', en: 'The informant must declare that the details are correct and that the death has not been registered before.', sourceId: 'birth-death-5' },
      { order: 4, bn: 'ফি: মৃত্যুর ৪৫ দিনের মধ্যে বিনা ফিতে; ৪৫ দিন পর থেকে ৫ বছর পর্যন্ত ২৫ টাকা; ৫ বছর পর ৫০ টাকা।', en: 'Fee: free within 45 days of the death; 25 taka from 45 days up to 5 years; 50 taka after 5 years.', sourceId: FEE },
      { order: 5, bn: 'আবেদনের পর নিবন্ধক মৃত্যু সনদ দেবেন।', en: 'On application the registrar issues the death certificate.', sourceId: 'birth-death-11' },
      { order: 6, bn: 'মৃত্যু সনদ যাচাই করুন: https://everify.bdris.gov.bd/UDRNVerification', en: 'Verify the death certificate: https://everify.bdris.gov.bd/UDRNVerification', sourceId: SVC },
      { order: 7, bn: 'মৃত্যু সনদে ভুল থাকলে সংশোধনের আবেদন: https://bdris.gov.bd/dr/correction', en: 'If the death certificate has a mistake, apply for correction: https://bdris.gov.bd/dr/correction', sourceId: SVC },
      { order: 8, bn: 'উত্তরাধিকার ও অন্যান্য কাজের জন্য মৃত্যু সনদের কয়েকটি ফটোকপি রাখুন।', en: 'Keep several photocopies of the death certificate for inheritance and other matters.', sourceId: null },
    ],
    ifRefused: helplineRefusal,
    draftType: null,
    sourceUrls: [...commonUrls, FAQ_URL],
    blockedSources: [BLOCKED_RULES, BLOCKED_MANUAL, BLOCKED_MISSION],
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

const existing = fs.existsSync(path.join(CORPUS, 'procedures.json')) ? read('procedures.json') : [];
upsert(existing, procedures);
write('procedures.json', existing, '\n');

// lifeEvents.json: the three topics now point at what answers them.
const le = read('lifeEvents.json');
const leBefore = JSON.stringify(le);
const topicPatch = {
  birth_registration: {
    provisionIds: ['birth-death-5', 'birth-death-8', 'birth-death-11', 'birth-death-13', 'birth-death-21', 'birth-death-fee-schedule', 'birth-death-bdris-services', 'birth-death-faq-mandatory', 'birth-death-faq-17-digit'],
    actIds: ['act_birth_death_2004', ACT_ID],
    procedureIds: ['proc_birth_registration', 'proc_birth_late_registration'],
    offlineTopicIds: ['birth_registration'],
    need: 'Rules 2018 full text (documents, late-registration rules) and foreign-mission fees are still BLOCKED (manual PDF drop).',
  },
  birth_certificate_correction: {
    provisionIds: ['birth-death-15', 'birth-death-fee-schedule', 'birth-death-bdris-services', 'birth-death-faq-english-correction', 'birth-death-faq-17-digit'],
    actIds: ['act_birth_death_2004', ACT_ID],
    procedureIds: ['proc_birth_certificate_correction'],
    offlineTopicIds: ['birth_certificate_correction'],
    draftIds: ['birth_registration_correction'],
    need: 'Rules 2018 rule 15 full text (required documents) is still BLOCKED (manual PDF drop).',
  },
  death_registration: {
    provisionIds: ['birth-death-5', 'birth-death-8', 'birth-death-11', 'birth-death-13', 'birth-death-15', 'birth-death-fee-schedule', 'birth-death-bdris-services', 'birth-death-faq-mandatory'],
    actIds: ['act_birth_death_2004', ACT_ID],
    procedureIds: ['proc_death_registration'],
    offlineTopicIds: ['death_registration'],
    need: 'Rules 2018 full text (documents) is still BLOCKED (manual PDF drop).',
  },
};
for (const st of le.stages) {
  for (const t of st.topics) {
    if (topicPatch[t.id]) Object.assign(t, topicPatch[t.id]);
  }
}
// lifeEvents.json is hand-formatted (short string arrays on one line): keep that layout so the diff stays small.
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

console.log(`[wave1] act ${ACT_ID}; ${provisionsToAdd.length} provisions; ${procedures.length} procedures; lifeEvents patched`);
