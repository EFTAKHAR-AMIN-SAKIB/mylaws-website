import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier7_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const TODAY = '2026-12-03';

const newActs = [
  {
    id: 'act_shariat_1937',
    name: {
      en: 'The Muslim Personal Law (Shariat) Application Act, 1937',
      bn: 'মুসলিম ব্যক্তিগত আইন (শরীয়ত) প্রয়োগ আইন, ১৯৩৭',
    },
    actNumber: 'Act XXVI of 1937',
    year: 1937,
    categories: ['family', 'rights', 'land'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-173.html',
    legalStatus: 'active',
    notes: {
      en: 'Applies Muslim Personal Law (Shariat) as rule of decision among Muslims for intestate succession (Faraiz), female property, marriage, divorce (talaq, khula, mubaraat), maintenance, dower (mohrana), guardianship, gifts, trusts and waqfs — subject to Muslim Family Laws Ordinance 1961 (e.g. s.4 orphan grandchildren).',
      bn: 'মুসলমানদের উত্তরাধিকার (ফারায়েজ), নারীর সম্পত্তি, বিয়ে, তালাক/খুলা/মুবারাত, ভরণপোষণ, দেনমোহর, অভিভাবকত্ব, দান (হেবা), ট্রাস্ট ও ওয়াকফ বিষয়ে শরীয়ত আইন প্রযোজ্য করে (মুসলিম পারিবারিক আইন অধ্যাদেশ ১৯৬১-এর বিধান সাপেক্ষে)।',
    },
  },
  {
    id: 'act_muslim_marriage_reg_1974',
    name: {
      en: 'The Muslim Marriages and Divorces (Registration) Act, 1974',
      bn: 'মুসলিম বিবাহ ও তালাক (নিবন্ধন) আইন, ১৯৭৪',
    },
    actNumber: 'Act LII of 1974',
    year: 1974,
    categories: ['family', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-476.html',
    legalStatus: 'active',
    notes: {
      en: 'Mandates registration of every Muslim marriage (s.3, s.5 with up to 2 years imprisonment/3,000 BDT fine for non-reporting within 30 days), regulates divorce/talaq-i-tafweez registration (s.6), and guarantees free attested copies of kabinnama/divorce entries to parties (s.9).',
      bn: 'প্রতিটি মুসলিম বিবাহ নিবন্ধন বাধ্যতামূলক করে (ধারা ৩, ৫ — ৩০ দিনের মধ্যে রিপোর্ট ও নিবন্ধন না করলে ২ বছর জেল/৩ হাজার টাকা জরিমানা), তালাক ও তালাক-ই-তৌফিজ নিবন্ধন (ধারা ৬) এবং বিনামূল্যে কাবিননামা/তালাকের সত্যায়িত কপি প্রদান নিশ্চিত করে (ধারা ৯)।',
    },
  },
  {
    id: 'act_nid_2010',
    name: {
      en: 'National Identity Registration Act, 2010',
      bn: 'জাতীয় পরিচয় নিবন্ধন আইন, ২০১০',
    },
    actNumber: 'Act III of 2010',
    year: 2010,
    categories: ['rights', 'digital', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1030.html',
    legalStatus: 'active',
    notes: {
      en: 'Operative NID framework under the Election Commission: grants every voter/citizen entitlement to a single NID (s.4–5), empowers correction free of fee if EC misrecorded data (s.8), and penalizes false info, duplicate NIDs, and NID forgery (up to 7 years + 1 lakh BDT fine, s.14–18). Note: the 2023 Act never entered into force by Gazette notification and was moved for repeal to keep NID under the EC.',
      bn: 'নির্বাচন কমিশনের অধীনে সক্রিয় এনআইডি আইন: এক নাগরিকের জন্য একটি এনআইডি (৪–৫), ভুল তথ্য সংশোধন (৮), এবং মিথ্যা তথ্য, একাধিক এনআইডি ও এনআইডি জালিয়াতির শাস্তি (১৮ ধারায় ৭ বছর জেল ও ১ লাখ টাকা জরিমানা)। ২০২৩ সালের আইন গেজেটে কার্যকর না হয়ে বাতিলের সিদ্ধান্ত হওয়ায় নির্বাচন কমিশনই কর্তৃপক্ষ।',
    },
  },
  {
    id: 'act_passport_1973',
    name: {
      en: 'The Bangladesh Passport Order, 1973',
      bn: 'বাংলাদেশ পাসপোর্ট আদেশ, ১৯৭৩',
    },
    actNumber: "President's Order No. 9 of 1973",
    year: 1973,
    categories: ['rights', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-445.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs issuance, refusal (Art.6), impounding/revocation (Art.7), departmental appeal against passport refusal/impounding (Art.10), valid passport requirement for foreign departure (Art.3), and passport offences (Art.11).',
      bn: 'বাংলাদেশ থেকে বিদেশ গমনে বৈধ পাসপোর্ট বাধ্যতামূলক (অনুচ্ছেদ ৩), পাসপোর্ট ইস্যু/প্রত্যাখ্যানের ভিত্তি (অনুচ্ছেদ ৫–৬), পাসপোর্ট জব্দ/বাতিল (অনুচ্ছেদ ৭), আপিল অধিকার (অনুচ্ছেদ ১০) ও পাসপোর্ট সংক্রান্ত অপরাধের দণ্ড (অনুচ্ছেদ ১১)।',
    },
  },
  {
    id: 'act_arbitration_2001',
    name: {
      en: 'Arbitration Act, 2001',
      bn: 'সালিস আইন, ২০০১',
    },
    actNumber: 'Act I of 2001',
    year: 2001,
    categories: ['consumer', 'land', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-850.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs domestic and international commercial arbitration in Bangladesh: bars parallel court suits where an arbitration agreement exists (s.7), enables interim relief (s.7A), arbitrator appointment by District Judge/Chief Justice (s.12), finality of awards (s.39), 60-day challenge window (s.42–43), and decree-level execution (s.44).',
      bn: 'বাণিজ্যিক ও চুক্তিগত সালিস আইন: সালিস চুক্তি থাকলে আদালতের এখতিয়ার সীমাবদ্ধ (৭), অন্তর্বর্তীকালীন আদেশ (৭ক), সালিসকারী নিয়োগ (১২), রোয়েদাদ চূড়ান্ত (৩৯), ৬০ দিনে রোয়েদাদ বাতিলের আবেদন (৪২–৪৩) ও দেওয়ানি ডিক্রির মতো রোয়েদাদ কার্যকরকরণ (৪৪)।',
    },
  },
  {
    id: 'act_companies_1994',
    name: {
      en: 'Companies Act, 1994',
      bn: 'কোম্পানী আইন, ১৯৯৪',
    },
    actNumber: 'Act XVIII of 1994',
    year: 1994,
    categories: ['consumer', 'work', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-788.html',
    legalStatus: 'active',
    notes: {
      en: 'Core corporate law administered via RJSC & High Court Company Bench: Public/Private incorporation (s.5, s.24), One Person Company (s.392B), name registration (s.11), AGM within 15 months (s.81), min directors (s.90), director removal (s.106), minority shareholder protection against oppression (s.233), and winding up (s.241).',
      bn: 'আরজেএসসি ও হাইকোর্ট কোম্পানি বেঞ্চ সংক্রান্ত মূল আইন: পাবলিক/প্রাইভেট কোম্পানি (৫, ২৪), এক ব্যক্তি কোম্পানি বা ওপিসি (৩৯২খ), নাম নিবন্ধন (১১), বার্ষিক সাধারণ সভা/এজিএম (৮১), পরিচালক সংখ্যা ও অপসারণ (৯০, ১০৬), সংখ্যালঘু শেয়ারহোল্ডার সুরক্ষা (২৩৩) ও অবলুপ্তি (২৪১)।',
    },
  },
  {
    id: 'act_building_construction_1952',
    name: {
      en: 'The Building Construction Act, 1952',
      bn: 'ইমারত নির্মাণ আইন, ১৯৫২',
    },
    actNumber: 'East Bengal Act II of 1953',
    year: 1952,
    categories: ['land', 'consumer', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-254.html',
    legalStatus: 'active',
    notes: {
      en: 'Mandates prior Authorized Officer approval (RAJUK/CDA/KDA/RDA/Pourashava) before building construction or tank excavation (s.3), prohibits improper non-Master Plan use (s.3A), empowers show-cause & demolition of unauthorized structures (s.3B), bans unauthorized hill cutting (s.3C), sets up to 7 years jail / >=50,000 BDT fine (s.12), 30-day appeal (s.15), and statutory BNBC authority (s.18A).',
      bn: 'অনুমোদন ছাড়া ভবন নির্মাণ/পুকুর খনন নিষিদ্ধ (৩), মাস্টার প্ল্যান বহির্ভূত ব্যবহার নিষিদ্ধ (৩এ), অবৈধ স্থাপনা অপসারণ/ভাঙার নোটিশ (৩বি), পাহাড় কাটা নিষিদ্ধ (৩সি), ৭ বছর পর্যন্ত দণ্ড/ন্যূনতম ৫০ হাজার টাকা জরিমানা (১২), ৩০ দিনে আপিল (১৫) ও বিএনবিসি প্রণয়নের ক্ষমতা (১৮এ)।',
    },
  },
  {
    id: 'act_income_tax_2023',
    name: {
      en: 'Income Tax Act, 2023',
      bn: 'আয়কর আইন, ২০২৩',
    },
    actNumber: 'Act XII of 2023',
    year: 2023,
    categories: ['consumer', 'work', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1429.html',
    legalStatus: 'active',
    notes: {
      en: 'Active direct tax code consolidated through Finance Act 2026: mandatory return filing rules (s.166), return timeline & early 5% incentive / late surcharge schedule (s.170, s.170A), universal self-assessment (s.180), TIN registration (s.261), PSR Proof of Submission of Return for 40+ services (s.264), non-filing penalty (s.266), and appeals to Appellate Authority & Tribunal (s.286, s.291).',
      bn: 'অর্থ আইন ২০২৬ পর্যন্ত হালনাগাদকৃত সক্রিয় আয়কর আইন: রিটার্ন দাখিলের বাধ্যবাধকতা (১৬৬), ১ জুলাই–৩০ সেপ্টেম্বর ৫% কর প্রণোদনা ও বিলম্ব করের সময়সূচি (১৭০, ১৭০ক), স্বনির্ধারণী পদ্ধতি (১৮০), টিআইএন (২৬১), রিটার্ন দাখিলের প্রমাণ/পিএসআর বাধ্যতামূলক সেবা তালিকা (২৬৪), জরিমানা (২৬৬) এবং আপিল (২৮৬, ২৯১)।',
    },
  },
  {
    id: 'act_disability_rights_2013',
    name: {
      en: 'Rights and Protection of Persons with Disabilities Act, 2013',
      bn: 'প্রতিবন্ধী ব্যক্তির অধিকার ও সুরক্ষা আইন, ২০১৩',
    },
    actNumber: 'Act XXXIX of 2013',
    year: 2013,
    categories: ['rights', 'work', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1126.html',
    legalStatus: 'active',
    notes: {
      en: 'Comprehensive disability rights charter replacing the 2001 Act: guarantees equal recognition, inheritance, education & employment rights (s.16), Disability ID registration (s.31), 5% reserved seats in all public transport (s.32), ban on educational admission refusal (s.33), public building accessibility per Building Code (s.34), workplace non-discrimination (s.35), District Committee compensation awards (s.36), and criminal penalties up to 3–7 years (s.37).',
      bn: 'প্রতিবন্ধী ব্যক্তির পূর্ণ অধিকার ও সুরক্ষা আইন: সমান অধিকার ও উত্তরাধিকার (১৬), প্রতিবন্ধী পরিচয়পত্র/সুবর্ণ নাগরিক কার্ড নিবন্ধন (৩১), গণপরিবহনে ৫% আসন সংরক্ষণ (৩২), শিক্ষা প্রতিষ্ঠানে ভর্তি বঞ্চনার প্রতিকার (৩৩), গণস্থাপনায় প্রবেশগম্যতা (৩৪), কর্মক্ষেত্রে বৈষম্য নিষিদ্ধ (৩৫), জেলা কমিটিতে ক্ষতিপূরণের আবেদন (৩৬) ও অপরাধের দণ্ড (৩৭)।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_shariat_1937: '1937-10-07',
  act_muslim_marriage_reg_1974: '1974-07-29',
  act_property_transfer_1882: '2026-09-08', // s.122A & s.122B inserted by Transfer of Property (Amendment) Act, 2026
  act_nid_2010: '2010-01-26',
  act_passport_1973: '1973-02-08',
  act_arbitration_2001: '2001-04-10',
  act_companies_1994: '1995-10-01',
  act_building_construction_1952: '1953-03-21',
  act_income_tax_2023: '2023-06-22',
  act_disability_rights_2013: '2013-10-09',
};

function getExt(key) {
  const item = extMap.get(key);
  if (!item || !item.text || item.text.length < 40) {
    throw new Error(`Missing or short extracted text for ${key}`);
  }
  return item;
}

const rawProvisions = [
  // ======================== 1. Shariat Act, 1937 ========================
  {
    id: 'shariat-2',
    actId: 'act_shariat_1937',
    categories: ['family', 'land', 'rights'],
    primaryCategory: 'family',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 2',
    title: {
      en: 'Application of Muslim Personal Law (Shariat) to Intestate Inheritance (Faraiz), Marriage, Dissolution & Gifts',
      bn: 'মুসলমানদের উত্তরাধিকার (ফারায়েজ), বিবাহ, তালাক ও দানে শরীয়ত আইনের প্রয়োগ',
    },
    keywords: [
      'shariat act section 2', 'muslim personal law', 'faraiz', 'muslim inheritance bangladesh',
      'intestate succession muslim', 'heba', 'khula mubaraat talaq',
      'মুসলিম উত্তরাধিকার', 'ফারায়েজ আইন', 'শরীয়ত আইন ধারা ২', 'সম্পত্তি বণ্টন মুসলিম আইন',
    ],
    plainExplanation: {
      en: 'Makes Muslim Personal Law (Shariat) the binding rule of decision when parties are Muslims regarding intestate succession (Faraiz inheritance), female special property, marriage, talaq/khula/mubaraat, maintenance, dower (mohrana), guardianship, gifts, trusts, and waqfs — overriding custom, subject to statute such as MFLO 1961 s.4 (orphan grandchildren). Note: agricultural land exception in s.2 applies unless overridden or settled.',
      bn: 'পক্ষগণ মুসলিম হলে প্রচলিত প্রথা নয় বরং মুসলিম ব্যক্তিগত আইন (শরীয়ত) অনুযায়ী উত্তরাধিকার বণ্টন (ফারায়েজ), নারীর সম্পত্তি, বিয়ে, তালাক/খুলা/মুবারাত, ভরণপোষণ, দেনমোহর, অভিভাবকত্ব, দান (হেবা), ট্রাস্ট ও ওয়াকফ নির্ধারিত হয় (মুসলিম পারিবারিক আইন অধ্যাদেশ ১৯৬১ ধারা ৪ ইত্যাদি সংবিধিবদ্ধ সংশোধন সাপেক্ষে)।',
    },
    caution: {
      en: 'Statutory overrides apply: Muslim Family Laws Ordinance 1961 (s.4 orphan grandchild inheritance, s.7 talaq notice) and Registration Act / TPA Heba rules also govern documentation and registration.',
      bn: 'ফারায়েজ হিসাবের ক্ষেত্রে মুসলিম পারিবারিক আইন অধ্যাদেশ, ১৯৬১-এর ধারা ৪ (মৃত সন্তানের সন্তানদের অংশ) ও ওয়ারিশ সনদ/বণ্টন দলিলের নিবন্ধন বিধি অবশ্যই বিবেচনায় রাখতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'শরীয়ত আইন ধারা ২: মুসলিমদের উত্তরাধিকার (ফারায়েজ), বিয়ে, তালাক, দেনমোহর, ভরণপোষণ, অভিভাবকত্ব ও দানে প্রথার বদলে মুসলিম শরীয়ত আইন প্রযোজ্য (১৯৬১ অধ্যাদেশের ধারা ৪ সাপেক্ষে)।',
      coreRuleEn: 'Shariat Act 1937 s.2: Applies Muslim Personal Law to intestate succession, marriage, divorce, dower, maintenance, guardianship, gifts & waqfs among Muslims.',
      appliesWhen: 'মুসলিম উত্তরাধিকার বা ফারায়েজ বণ্টন, বিবাহ-তালাক, মোহরানা বা পারিবারিক ব্যক্তিগত আইনের ভিত্তি জানতে চাইলে।',
      doesNotApplyWhen: 'হিন্দু, খ্রিষ্টান বা অন্যান্য ধর্মের উত্তরাধিকার, অথবা ১৯৬১ সালের মুসলিম পারিবারিক আইন অধ্যাদেশের ধারা ৪ দ্বারা পরিবর্তিত এতিম নাতি-নাতনির অংশ।',
      forum: 'সহকারী জজ / পারিবারিক আদালত / দেওয়ানি বণ্টন মোকদ্দমা',
    },
    relatedProvisions: ['mflo-4', 'property-122a'],
  },
  {
    id: 'shariat-3',
    actId: 'act_shariat_1937',
    categories: ['family', 'rights'],
    primaryCategory: 'family',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 3',
    title: {
      en: 'Declaration Extending Shariat Law to Wills, Legacies and Adoption',
      bn: 'উইল, ওসিয়ত ও দত্তক বিষয়েও শরীয়ত আইন প্রযোজ্য করার ঘোষণা',
    },
    keywords: [
      'shariat act section 3', 'muslim will legacy declaration', 'muslim wasiyat one third',
      'শরীয়ত আইন ধারা ৩', 'মুসলিম উইল ওসিয়ত ঘোষণা',
    ],
    plainExplanation: {
      en: 'Allows any adult Muslim competent to contract under s.11 of Contract Act 1872 and resident in Bangladesh to file a prescribed declaration extending Shariat rules to adoption, wills (wasiyat), and legacies for themselves and minor descendants.',
      bn: 'চুক্তি আইনের ধারা ১১ অনুযায়ী যোগ্য বাংলাদেশি প্রাপ্তবয়স্ক মুসলিম নির্ধারিত ফরমে ঘোষণা দিয়ে নিজের ও অপ্রাপ্তবয়স্ক সন্তানদের জন্য উইল/ওসিয়ত ও দত্তক বিষয়েও শরীয়ত আইন প্রযোজ্য করতে পারেন।',
    },
    caution: {
      en: 'Under Muslim Personal Law, a wasiyat/will generally cannot exceed one-third of net estate without heirs consent after death.',
      bn: 'মুসলিম আইনে ওয়ারিশদের সম্মতি ছাড়া এক-তৃতীয়াংশের বেশি সম্পত্তির ওসিয়ত (will) কার্যকর হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'শরীয়ত আইন ধারা ৩: নির্ধারিত কর্তৃপক্ষের কাছে ঘোষণাপত্র দাখিল করে উইল, ওসিয়ত ও দত্তক বিষয়েও শরীয়ত আইন নিজের ও অপ্রাপ্তবয়স্ক বংশধরদের ওপর প্রযোজ্য করা যায়।',
      coreRuleEn: 'Shariat Act 1937 s.3: Resident adult Muslims may file a declaration extending Shariat law to adoption, wills, and legacies for themselves and minor descendants.',
      appliesWhen: 'মুসলিম উইল বা ওসিয়ত ক্ষেত্রে শরীয়ত আইনের প্রয়োগ বা ঘোষণা সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'হিন্দু বা খ্রিষ্টান উইল (Succession Act 1925), বা জীবদ্দশায় হেবা/দান দলিল।',
      forum: 'নির্ধারিত কর্তৃপক্ষ / আপিল কর্তৃপক্ষ',
    },
    relatedProvisions: ['shariat-2', 'succession-1925-214'],
  },

  // ======================== 2. Muslim Marriages & Divorces Registration Act, 1974 ========================
  {
    id: 'mmr-3',
    actId: 'act_muslim_marriage_reg_1974',
    categories: ['family', 'rights'],
    primaryCategory: 'family',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 3',
    title: {
      en: 'Compulsory Registration of Every Muslim Marriage',
      bn: 'প্রতিটি মুসলিম বিবাহ নিবন্ধন (কাবিননামা) বাধ্যতামূলক',
    },
    keywords: [
      'muslim marriage registration compulsory', 'kabinnama registration', 'mmr act 1974 section 3',
      'কাবিননামা নিবন্ধন বাধ্যতামূলক', 'মুসলিম বিবাহ নিবন্ধন আইন ধারা ৩', 'বিবাহ রেজিস্ট্রি',
    ],
    plainExplanation: {
      en: 'Overrides all custom or usage and mandates that every marriage solemnized under Muslim law in Bangladesh must be registered in accordance with the 1974 Act.',
      bn: 'যে কোনো প্রথা বা রীতি নির্বিশেষে বাংলাদেশে মুসলিম আইনে সম্পাদিত প্রতিটি বিবাহ ১৯৭৪ সালের আইন অনুযায়ী অবশ্যই নিবন্ধন (কাবিননামা রেজিস্ট্রি) করতে হবে।',
    },
    caution: {
      en: 'Non-registration does not invalidate an otherwise valid nikah under Islamic law, but creates criminal liability under s.5 and severe evidentiary difficulty when claiming mohrana or maintenance.',
      bn: 'নিবন্ধন না করলে বিয়ে বাতিল না হলেও এটি ধারা ৫ অনুযায়ী দণ্ডনীয় অপরাধ এবং দেনমোহর ও ভরণপোষণের প্রমাণ করা কঠিন হয়ে পড়ে।',
    },
    modelDigest: {
      coreRuleBn: 'মুসলিম বিবাহ নিবন্ধন আইন ধারা ৩: বাংলাদেশে মুসলিম আইনে সম্পন্ন প্রতিটি বিবাহ বাধ্যতামূলকভাবে কাজীর নিকট নিবন্ধন করতে হবে।',
      coreRuleEn: 'MMR Act 1974 s.3: Overrides custom and makes registration of every Muslim marriage mandatory under this Act.',
      appliesWhen: 'কাবিননামা বা মুসলিম বিবাহ রেজিস্ট্রি করা বাধ্যতামূলক কি না জানতে চাইলে।',
      doesNotApplyWhen: 'হিন্দু বিবাহ নিবন্ধন আইন ২০১২, খ্রিষ্টান বা স্পেশাল ম্যারেজ অ্যাক্ট ১৮৭২-এর অধীন বিবাহ।',
      forum: 'লাইসেন্সধারী নিকাহ রেজিস্ট্রার (কাজী) / পারিবারিক আদালত',
    },
    relatedProvisions: ['mmr-5', 'mmr-9', 'mflo-5'],
  },
  {
    id: 'mmr-5',
    actId: 'act_muslim_marriage_reg_1974',
    categories: ['family', 'threats'],
    primaryCategory: 'family',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 5',
    title: {
      en: '30-Day Duty to Report Non-Kazi Marriage & 2-Year Penalty for Non-Registration',
      bn: 'কাজী ছাড়া বিয়ে ৩০ দিনের মধ্যে রিপোর্ট ও নিবন্ধন না করলে ২ বছর জেল বা ৩ হাজার টাকা জরিমানা',
    },
    keywords: [
      'marriage not registered punishment', 'bridegroom report marriage 30 days', 'mmr act section 5',
      'কাবিন না করলে শাস্তি', 'বিয়ে নিবন্ধন না করলে দণ্ড', '৩০ দিনের মধ্যে বিয়ে রেজিস্ট্রি',
    ],
    plainExplanation: {
      en: 'If a Nikah Registrar solemnizes the marriage, he must register it at once. If solemnized by someone else, the bridegroom must report it to the concerned Nikah Registrar within 30 days for immediate registration. Contravention carries up to 2 years simple imprisonment, or fine up to 3,000 BDT, or both.',
      bn: 'নিকাহ রেজিস্ট্রার (কাজী) বিয়ে পড়ালে তৎক্ষণাৎ নিবন্ধন করবেন। অন্য কেউ বিয়ে পড়ালে বরকে ৩০ দিনের মধ্যে সংশ্লিষ্ট নিকাহ রেজিস্ট্রারকে জানাতে হবে এবং কাজী তাৎক্ষণিক নিবন্ধন করবেন। লঙ্ঘনে অনধিক ২ বছর বিনাশ্রম কারাদণ্ড বা ৩,০০০ টাকা জরিমানা বা উভয় দণ্ড হতে পারে।',
    },
    caution: {
      en: 'Also check child marriage prohibition (Child Marriage Restraint Act 2017) — minimum marriage age is 21 for male and 18 for female.',
      bn: 'বিয়েতে পাত্রের বয়স কমপক্ষে ২১ ও পাত্রীর ১৮ বছর হতে হবে (বাল্যবিবাহ নিরোধ আইন, ২০১৭)।',
    },
    modelDigest: {
      coreRuleBn: 'মুসলিম বিবাহ নিবন্ধন আইন ধারা ৫: কাজী ছাড়া বিয়ে হলে বর ৩০ দিনের মধ্যে কাজীকে জানাবেন; নিবন্ধন ব্যর্থতায় ২ বছর পর্যন্ত বিনাশ্রম কারাদণ্ড বা ৩,০০০ টাকা জরিমানা বা উভয় দণ্ড।',
      coreRuleEn: 'MMR Act 1974 s.5: Kazi registers at once; if solemnized by another, groom must report within 30 days. Contravention: up to 2 years simple jail and/or 3,000 BDT fine.',
      appliesWhen: 'বিয়ে নিবন্ধন না করলে কী শাস্তি বা মৌখিক/আত্মীয়ের পড়ানো বিয়ে কত দিনে রেজিস্ট্রি করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'অমুসলিম বিবাহ বা নিবন্ধন ফি সংক্রান্ত সিভিল বিরোধ।',
      forum: 'ম্যাজিস্ট্রেট আদালত / সংশ্লিষ্ট নিকাহ রেজিস্ট্রার',
    },
    relatedProvisions: ['mmr-3', 'child-marriage-2', 'child-marriage-7'],
  },
  {
    id: 'mmr-6',
    actId: 'act_muslim_marriage_reg_1974',
    categories: ['family', 'rights'],
    primaryCategory: 'family',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 6',
    title: {
      en: 'Registration of Muslim Divorce & Talaq-i-Tafweez Proof (30-Day Appeal on Refusal)',
      bn: 'তালাক ও তালাক-ই-তৌফিজ নিবন্ধন এবং কাজী প্রত্যাখ্যান করলে ৩০ দিনে আপিল',
    },
    keywords: [
      'divorce registration bangladesh', 'talaq-i-tafweez registration', 'nikah registrar divorce',
      'তালাক নিবন্ধন', 'তালাক-ই-তৌফিজ রেজিস্ট্রি', 'তালাক রেজিস্ট্রি করতে না চাইলে আপিল',
    ],
    plainExplanation: {
      en: 'Authorizes Nikah Registrars to register divorces on oral application of the party effecting divorce (or authorized vakil for parda-nashin woman). For Talaq-i-Tafweez (wife exercising delegated divorce), production of the registered delegation document or attested kabinnama entry is mandatory. If registration is refused, appeal lies to the Registrar within 30 days.',
      bn: 'তালাক প্রদানকারী ব্যক্তির মৌখিক আবেদনে নিকাহ রেজিস্ট্রার তালাক নিবন্ধন করতে পারেন। স্ত্রীর "তালাক-ই-তৌফিজ" নিবন্ধনের জন্য ক্ষমতা প্রদানের নিবন্ধিত দলিল বা কাবিননামার সত্যায়িত কপি দেখাতে হবে। কাজী নিবন্ধনে অস্বীকৃতি জানালে ৩০ দিনের মধ্যে জেলা রেজিস্ট্রারের কাছে আপিল করা যায়।',
    },
    caution: {
      en: 'Divorce registration under s.6 does NOT dispense with mandatory written notice to Union Parishad Chairman/Mayor and spouse under s.7 of MFLO 1961 (90-day iddat period).',
      bn: 'শুধু কাজীর কাছে নিবন্ধন যথেষ্ট নয়; মুসলিম পারিবারিক আইন অধ্যাদেশ ১৯৬১-এর ধারা ৭ অনুযায়ী চেয়ারম্যান/মেয়র ও অপর পক্ষকে লিখিত তালাক নোটিশ দেওয়া বাধ্যতামূলক (৯০ দিন ইদ্দতকাল)।',
    },
    modelDigest: {
      coreRuleBn: 'মুসলিম বিবাহ ও তালাক নিবন্ধন আইন ধারা ৬: তালাক-ই-তৌফিজ নিবন্ধনে কাবিননামার সত্যায়িত কপি/নিবন্ধিত দলিল লাগবে; কাজী তালাক নিবন্ধন প্রত্যাখ্যান করলে ৩০ দিনে রেজিস্ট্রারের কাছে আপিল করা যায়।',
      coreRuleEn: 'MMR Act 1974 s.6: Divorce registration requires oral application; Talaq-i-tafweez requires registered delegation or attested kabinnama. Refusal appealable to Registrar in 30 days.',
      appliesWhen: 'তালাক বা তালাক-ই-তৌফিজ রেজিস্ট্রি করতে কাগজপত্র বা কাজী অসম্মতি নিয়ে প্রশ্ন থাকলে।',
      doesNotApplyWhen: 'তালাকের মূল ৯০ দিনের চেয়ারম্যান নোটিশ প্রক্রিয়া (যা MFLO 1961 ধারা ৭-এ নিয়ন্ত্রিত) বা আদালতের মাধ্যমে ফাসখ।',
      forum: 'নিকাহ রেজিস্ট্রার / জেলা রেজিস্ট্রার (৩০ দিনে আপিল)',
    },
    relatedProvisions: ['mflo-7', 'mflo-8', 'mmr-9'],
  },
  {
    id: 'mmr-9',
    actId: 'act_muslim_marriage_reg_1974',
    categories: ['family', 'rights'],
    primaryCategory: 'family',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 9',
    title: {
      en: 'Free Attested Copy of Registered Marriage (Kabinnama) or Divorce Entry',
      bn: 'বিবাহ (কাবিননামা) বা তালাক নিবন্ধনের সত্যায়িত কপি বিনামূল্যে পাওয়ার অধিকার',
    },
    keywords: [
      'kabinnama copy free', 'attested copy marriage register', 'kazi refusing kabinnama copy',
      'কাবিননামার কপি বিনামূল্যে', 'তালাকনামার নকল', 'কাজী কাবিননামা না দিলে',
    ],
    plainExplanation: {
      en: 'Directs the Nikah Registrar, on completion of registration of any marriage or divorce, to deliver an attested copy of the register entry to the concerned parties completely free of charge.',
      bn: 'ধারা ৯ অনুযায়ী কোনো বিবাহ বা তালাক নিবন্ধন সম্পন্ন হলে নিকাহ রেজিস্ট্রার (কাজী) সংশ্লিষ্ট পক্ষগণকে নিবন্ধন বইয়ের সত্যায়িত অনুলিপি (কাবিননামা/তালাকনামা) সম্পূর্ণ বিনামূল্যে সরবরাহ করতে বাধ্য।',
    },
    caution: {
      en: 'This covers the initial attested copy upon completion of registration; subsequent duplicate/certified search copies later may involve prescribed government copying fees.',
      bn: 'এটি নিবন্ধন সম্পন্ন হওয়ার পর প্রথম সত্যায়িত অনুলিপির ক্ষেত্রে প্রযোজ্য; পরবর্তীকালে নতুন সার্টিফায়েড নকল তুলতে নির্ধারিত সরকারি ফি প্রযোজ্য হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'মুসলিম বিবাহ ও তালাক নিবন্ধন আইন ধারা ৯: বিয়ে বা তালাক নিবন্ধন সম্পন্ন হলে কাজী কোনো ফি ছাড়াই পক্ষদের নিবন্ধনের সত্যায়িত কপি দিতে বাধ্য।',
      coreRuleEn: 'MMR Act 1974 s.9: Upon completing marriage or divorce registration, the Nikah Registrar must give parties an attested copy free of charge.',
      appliesWhen: 'বিয়ে বা তালাক রেজিস্ট্রির পর কাবিননামা/তালাকনামার সত্যায়িত কপি নিতে টাকা দাবি বা না দেওয়ার অভিযোগে।',
      doesNotApplyWhen: 'বহু বছর পরের ডুপ্লিকেট বা সংশোধিত নকল তোলার পরবর্তী সরকারি ফি।',
      forum: 'নিকাহ রেজিস্ট্রার / জেলা রেজিস্ট্রার ও আইন মন্ত্রণালয়',
    },
    relatedProvisions: ['mmr-3', 'mmr-6'],
  },

  // ======================== 3. Transfer of Property Act, 1882 (2026 Amendment s.122A-B) ========================
  {
    id: 'property-122a',
    actId: 'act_property_transfer_1882',
    categories: ['land', 'family', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 122A',
    title: {
      en: 'Gift with Reservation of Lifetime Enjoyment (Lifetime Usufruct Rights — 2026 Amendment)',
      bn: 'জীবনকালীন ভোগাধিকার সংরক্ষণপূর্বক দান / হেবা (২০২৬ সংশোধনী)',
    },
    keywords: [
      'section 122a transfer of property', 'lifetime usufruct gift bangladesh', 'heba with life interest',
      'lifetime enjoyment gift parents children', 'ধারা ১২২ক সম্পত্তি হস্তান্তর', 'জীবনকালীন ভোগাধিকার দান', 'আজীন ভোগস্বত্ব হেবা',
    ],
    plainExplanation: {
      en: 'Inserted by Transfer of Property (Amendment) Act, 2026 (effective 8 Sept 2026): validates a gift of movable or immovable property where the donor reserves lifetime enjoyment (usufruct) of the property. Valid strictly between parents/grandparents and children/grandchildren (or vice versa) or between spouses; immovable property gifts require a registered declaration deed under s.17(1)(a) of Registration Act 1908. If donee dies before donor, property passes to donee’s heirs subject to donor’s continuing lifetime enjoyment.',
      bn: 'Transfer of Property (Amendment) Act, 2026 (৮ সেপ্টেম্বর ২০২৬ থেকে কার্যকর) অনুযায়ী দাতা নিজের জীবনকালীন ভোগাধিকার (lifetime usufruct) সংরক্ষণ করে স্থাবর বা অস্থাবর সম্পত্তি দান করতে পারবেন। এটি কেবল পিতা-মাতা/দাদা-দাদি/নানা-নানির সাথে সন্তান/নাতি-নাতনি (বা বিপরীতক্রমে) এবং স্বামী-স্ত্রীর মধ্যে বৈধ; স্থাবর সম্পত্তিতে রেজিস্ট্রি দলিল বাধ্যতামূলক। গ্রহীতা আগেই মারা গেলে দাতার আজীবন ভোগাধিকার বহাল রেখে মালিকানা গ্রহীতার ওয়ারিশে যাবে।',
    },
    caution: {
      en: 'This distinct mode of transfer applies only among the specified close family relations and does not invalidate ordinary unconditional Heba under Muslim law.',
      bn: 'এই বিশেষ দান কেবল নির্ধারিত নিকটাত্মীয় (মা-বাবা/দাদা-দাদি/সন্তান/নাতি-নাতনি/স্বামী-স্ত্রী)-দের মধ্যেই বৈধ; সাধারণ হেবা এর দ্বারা বাতিল হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'সম্পত্তি হস্তান্তর আইন ধারা ১২২ক (২০২৬ সংশোধনী): মা-বাবা, দাদা-দাদি, সন্তান, নাতি-নাতনি বা স্বামী-স্ত্রীর মধ্যে দাতা জীবনকালীন ভোগাধিকার রেখে রেজিস্ট্রিকৃত দলিলে বৈধ দান করতে পারেন।',
      coreRuleEn: 'Transfer of Property Act s.122A (2026): Allows valid gift reserving donor lifetime usufruct strictly between parent/grandparent-child/grandchild or spouses, via registered deed for land.',
      appliesWhen: 'মা-বাবা জীবদ্দশায় ভোগদখল ও আয় নিজের কাছে রেখে সন্তান বা স্ত্রীকে জমি/বাড়ি দান (lifetime usufruct gift) করতে চাইলে।',
      doesNotApplyWhen: 'রক্তের/বৈবাহিক সম্পর্কহীন অপরিচিত ব্যক্তির কাছে দান বা উইল।',
      forum: 'সাব-রেজিস্ট্রার অফিস (নিবন্ধন) / দেওয়ানি আদালত',
    },
    relatedProvisions: ['property-122', 'property-122b', 'property-123'],
  },
  {
    id: 'property-122b',
    actId: 'act_property_transfer_1882',
    categories: ['land', 'family', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 122B',
    title: {
      en: 'Irrevocability & Exceptions for Revoking/Varying Lifetime Usufruct Gift (2026 Amendment)',
      bn: 'জীবনকালীন ভোগাধিকার দানের অপরিবর্তনীয়তা ও বাতিল/সংশোধনের ব্যতিক্রম (২০২৬ সংশোধনী)',
    },
    keywords: [
      'section 122b transfer of property', 'revoke lifetime usufruct gift', 'cancel gift life interest',
      'ধারা ১২২খ', 'জীবনকালীন ভোগাধিকার দান বাতিল', 'হেবা বাতিল জেলা জজ',
    ],
    plainExplanation: {
      en: 'Inserted in Sept 2026: a lifetime usufruct gift registered under s.122A is irrevocable except: (a) by mutual consent of donor and donee in a registered deed for genuine financial, medical, educational, or family necessity; or (b) where consent cannot be obtained due to minority, disappearance, unsound mind, or incapacity, by order of the District Judge in good faith after notice and inquiry.',
      bn: '২০২৬ সালের ধারা ১২২খ অনুযায়ী ধারা ১২২ক-এর অধীন নিবন্ধিত জীবনকালীন ভোগাধিকারের দান একবার রেজিস্ট্রি হলে একতরফা বাতিলযোগ্য নয়। ব্যতিক্রম: (ক) আর্থিক, চিকিৎসা, শিক্ষা বা প্রকৃত পারিবারিক প্রয়োজনে দাতা ও গ্রহীতার পারস্পরিক সম্মতিতে নিবন্ধিত দলিলে সংশোধন/বাতিল; অথবা (খ) অপর পক্ষ অপ্রাপ্তবয়স্ক/নিখোঁজ/অপ্রকৃতিস্থ হলে জেলা জজের অনুমোদনক্রমে (নোটিশ ও তদন্ত সাপেক্ষে)।',
    },
    caution: {
      en: 'A donor cannot unilaterally revoke a s.122A registered gift without either a registered mutual-consent deed or a District Judge order.',
      bn: 'দাতা একতরফাভাবে নিজের ইচ্ছায় ধারা ১২২ক-এর নিবন্ধিত দান বাতিল করতে পারবেন না।',
    },
    modelDigest: {
      coreRuleBn: 'সম্পত্তি হস্তান্তর আইন ধারা ১২২খ (২০২৬): ধারা ১২২ক-এর দান একতরফা বাতিলযোগ্য নয়; কেবল প্রকৃত প্রয়োজনে উভয়ের নিবন্ধিত সম্মতি বা বিশেষ অক্ষমতায় জেলা জজের আদেশে বাতিল/পরিবর্তন সম্ভব।',
      coreRuleEn: 'Transfer of Property Act s.122B (2026): s.122A gifts are irrevocable except by registered mutual consent for genuine necessity or District Judge order if party incapacitated/missing.',
      appliesWhen: 'জীবনকালীন ভোগাধিকার রেখে দেওয়া দান পরবর্তীতে বাতিল বা পরিবর্তন করা যাবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ হেবা বা প্রতারণামূলক দলিল রদের সাধারণ সুনির্দিষ্ট প্রতিকার মামলা (ধারা ৩৯)।',
      forum: 'সাব-রেজিস্ট্রার (পারস্পরিক দলিল) / জেলা জজ আদালত',
    },
    relatedProvisions: ['property-122a', 'specific-relief-39'],
  },

  // ======================== 4. National Identity Registration Act, 2010 ========================
  {
    id: 'nid-4',
    actId: 'act_nid_2010',
    categories: ['rights', 'digital'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 4',
    title: {
      en: 'Issuance of Only One National Identity Card (NID) per Citizen by Election Commission',
      bn: 'নির্বাচন কমিশন কর্তৃক নাগরিককে কেবল একটি জাতীয় পরিচয়পত্র (NID) প্রদান',
    },
    keywords: [
      'nid act 2010 section 4', 'one nid per citizen', 'election commission nid authority',
      'জাতীয় পরিচয়পত্র আইন ধারা ৪', 'একটি এনআইডি', 'নির্বাচন কমিশন এনআইডি',
    ],
    plainExplanation: {
      en: 'Mandates under the operative 2010 Act that the Bangladesh Election Commission may issue only one National Identity Card (NID) to a citizen.',
      bn: 'ধারা ৪ অনুযায়ী বাংলাদেশের নির্বাচন কমিশন কর্তৃক একজন নাগরিককে কেবল একটি মাত্র জাতীয় পরিচয়পত্র (এনআইডি) প্রদান করা যাবে।',
    },
    caution: {
      en: 'Holding or applying for a second NID while already registered is a criminal offence under s.15.',
      bn: 'আগে এনআইডি থাকার পর দ্বিতীয়বার নতুন এনআইডি করা ধারা ১৫ অনুযায়ী দণ্ডনীয় অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ২০১০ ধারা ৪: একজন নাগরিককে নির্বাচন কমিশন কর্তৃক কেবল একটি জাতীয় পরিচয়পত্র প্রদান করা যাবে।',
      coreRuleEn: 'NID Act 2010 s.4: Only one National Identity Card may be issued to a citizen by the Election Commission.',
      appliesWhen: 'এনআইডি প্রদানকারী কর্তৃপক্ষ কে বা একজন নাগরিক একাধিক এনআইডি নিতে পারেন কি না জানতে চাইলে।',
      doesNotApplyWhen: 'জন্ম নিবন্ধন বা পাসপোর্ট ইস্যু।',
      forum: 'বাংলাদেশ নির্বাচন কমিশন (উপজেলা/থানা নির্বাচন অফিস)',
    },
    relatedProvisions: ['nid-5', 'nid-15'],
  },
  {
    id: 'nid-5',
    actId: 'act_nid_2010',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 5',
    title: {
      en: 'Citizen’s Statutory Right to Obtain a National Identity Card (NID)',
      bn: 'ভোটার ও নাগরিকের জাতীয় পরিচয়পত্র (NID) পাওয়ার আইনগত অধিকার',
    },
    keywords: [
      'right to get nid bangladesh', 'voter list nid card', 'nid eligibility under 18',
      'এনআইডি পাওয়ার অধিকার', 'ভোটার তালিকা এনআইডি', 'জাতীয় পরিচয়পত্র আইন ধারা ৫',
    ],
    plainExplanation: {
      en: 'Guarantees that every citizen registered on the voter roll under the Voter List Act 2009 is entitled to receive an NID subject to prescribed procedure, and empowers the Election Commission to issue NIDs to other citizens (including minors under prescribed rules).',
      bn: 'ধারা ৫ অনুযায়ী ভোটার তালিকা আইন ২০০৯ অনুসারে ভোটার হিসেবে তালিকাভুক্ত প্রত্যেক নাগরিক নির্ধারিত পদ্ধতিতে জাতীয় পরিচয়পত্র পাওয়ার অধিকারী এবং নির্বাচন কমিশন অন্যান্য নাগরিকদেরও বিধি অনুযায়ী এনআইডি প্রদান করতে পারে।',
    },
    caution: {
      en: 'Supporting proof of citizenship, birth registration, and local verification is required at the Upazila/Thana Election Office.',
      bn: 'আবেদনের সময় জন্ম নিবন্ধন সনদ ও প্রাসঙ্গিক নাগরিকত্ব প্রমাণপত্র নির্বাচন অফিসে জমা দিতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ধারা ৫: ভোটার তালিকাভুক্ত প্রত্যেক নাগরিক নির্ধারিত শর্তে এনআইডি পাওয়ার অধিকারী এবং কমিশন অন্যান্য নাগরিককেও এনআইডি দিতে পারে।',
      coreRuleEn: 'NID Act 2010 s.5: Every citizen on the voter roll is entitled to an NID, and the Election Commission may also issue NIDs to other citizens under prescribed rules.',
      appliesWhen: 'নতুন এনআইডি কার্ড পাওয়ার যোগ্যতা ও আইনগত অধিকার জানতে চাইলে।',
      doesNotApplyWhen: 'বিদেশি নাগরিক বা অস্থায়ী ভ্রমণ নথি।',
      forum: 'উপজেলা/থানা নির্বাচন অফিস / বাংলাদেশ নির্বাচন কমিশন',
    },
    relatedProvisions: ['nid-4', 'nid-8'],
  },
  {
    id: 'nid-8',
    actId: 'act_nid_2010',
    categories: ['rights', 'digital'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 8',
    title: {
      en: 'Correction of National Identity Card (Fee-Free If Election Commission Erred)',
      bn: 'জাতীয় পরিচয়পত্র সংশোধন — কমিশনের ভুলে কোনো ফি লাগবে না',
    },
    keywords: [
      'nid correction bangladesh', 'nid name date of birth change fee free', 'ec mistake nid correction',
      'এনআইডি সংশোধন', 'জাতীয় পরিচয়পত্র নাম বয়স সংশোধন', 'এনআইডি সংশোধন ফি',
    ],
    plainExplanation: {
      en: 'Provides two distinct tracks for NID correction: (a) where the underlying citizen data itself needs change, the Election Commission may correct it on application subject to prescribed procedure and fee; (b) where the Commission failed to accurately record/print the submitted data onto the NID or database, it MUST correct the error on application free of any fee.',
      bn: 'ধারা ৮ অনুযায়ী: (ক) প্রদত্ত তথ্যের পরিবর্তনের প্রয়োজন হলে নির্ধারিত পদ্ধতি ও ফি প্রদান সাপেক্ষে নির্বাচন কমিশন এনআইডি সংশোধন করবে; (খ) কিন্তু নাগরিকের প্রদত্ত তথ্য কমিশনের ভুলে এনআইডি বা ডাটাবেজে ভুল লিপিবদ্ধ হলে আবেদনক্রমে সম্পূর্ণ বিনা ফিতে সংশোধন করতে হবে।',
    },
    caution: {
      en: 'Substantive date-of-birth or parent-name changes require authentic primary documents (SSC/JSC certificate, birth registration, passport) and verification.',
      bn: 'জন্ম তারিখ বা পিতা-মাতার নাম বড় ধরনের সংশোধনে শিক্ষা সনদ, জন্ম সনদ বা পাসপোর্টের মতো মূল প্রমাণক প্রয়োজন হয়।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ধারা ৮: নিজের তথ্যের সংশোধনে নির্ধারিত ফি-তে আবেদন করতে হবে; তবে নির্বাচন কমিশন তথ্য ভুল লিপিবদ্ধ করলে কোনো ফি ছাড়াই সংশোধন করে দিতে বাধ্য।',
      coreRuleEn: 'NID Act 2010 s.8: Citizen-initiated NID data edits require prescribed fee, whereas Election Commission transcription/printing mistakes must be corrected completely free of fee.',
      appliesWhen: 'এনআইডি কার্ডের নাম, জন্ম তারিখ বা ঠিকানা ভুল থাকলে সংশোধনের নিয়ম ও ফি সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'জাল সনদ ব্যবহার করে তথ্য পরিবর্তনের চেষ্টা (ধারা ১৪ ও ১৮)।',
      forum: 'বাংলাদেশ নির্বাচন কমিশন (services.nidw.gov.bd / জেলা বা উপজেলা নির্বাচন অফিস)',
    },
    relatedProvisions: ['nid-5', 'nid-14'],
  },
  {
    id: 'nid-10',
    actId: 'act_nid_2010',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 10',
    title: {
      en: 'Automatic Cancellation of NID on Cessation of Citizenship (No Reuse of Number)',
      bn: 'নাগরিকত্ব অবসান হলে এনআইডি বাতিল ও ওই নম্বর অন্য কাউকে ব্যবহার না করা',
    },
    keywords: [
      'nid cancellation citizenship', 'nid number reuse ban',
      'এনআইডি বাতিল', 'জাতীয় পরিচয়পত্র বাতিল ধারা ১০',
    ],
    plainExplanation: {
      en: 'Provides that when a citizen’s citizenship ceases, their National Identity Card is deemed cancelled, and the unique National Identity Number assigned to that card can never be reassigned to another citizen.',
      bn: 'ধারা ১০ অনুযায়ী কোনো নাগরিকের নাগরিকত্ব অবসান হলে তার এনআইডি বাতিল বলে গণ্য হবে এবং ওই এনআইডি নম্বর আর কখনো অন্য কোনো নাগরিকের নামে ব্যবহার করা যাবে না।',
    },
    caution: {
      en: 'Does not apply to dual citizens who lawfully retain Bangladeshi citizenship under the Citizenship Act/Order.',
      bn: 'বৈধ দ্বৈত নাগরিকত্ব থাকলে বাংলাদেশি নাগরিকত্ব বিলুপ্ত না হওয়া পর্যন্ত এই ধারা প্রযোজ্য হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ধারা ১০: নাগরিকত্ব অবসান হলে এনআইডি বাতিল হবে এবং ওই এনআইডি নম্বর অন্য কোনো নাগরিককে পুনর্বরাদ্দ করা যাবে না।',
      coreRuleEn: 'NID Act 2010 s.10: NID is deemed cancelled upon cessation of citizenship, and the assigned NID number cannot be reused for any other person.',
      appliesWhen: 'নাগরিকত্ব ত্যাগ বা অবসানে এনআইডির অবস্থা কী হয় জানতে চাইলে।',
      doesNotApplyWhen: 'তথ্যগত ভুল সংশোধন (ধারা ৮) বা মৃত ব্যক্তির এনআইডি তথ্য সংরক্ষণ।',
      forum: 'বাংলাদেশ নির্বাচন কমিশন',
    },
    relatedProvisions: ['nid-4', 'passport-6'],
  },
  {
    id: 'nid-11',
    actId: 'act_nid_2010',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 11',
    title: {
      en: 'Mandatory Showing of NID for Gazetted Services & Safeguard Before Notification',
      bn: 'নির্ধারিত সেবায় এনআইডি প্রদর্শন ও গেজেট ছাড়া এনআইডি না থাকার কারণে বঞ্চনা নিষিদ্ধ',
    },
    keywords: [
      'mandatory nid for services', 'service denied without nid', 'nid section 11',
      'সেবা গ্রহণে এনআইডি প্রদর্শন', 'এনআইডি না থাকায় সেবা বঞ্চিত', 'জাতীয় পরিচয়পত্র আইন ধারা ১১',
    ],
    plainExplanation: {
      en: 'Allows the Government by Gazette notification to require NID presentation/copy for specified civic services once nationwide NID issuance is complete, while s.11(2) protects citizens from being denied benefits solely for lacking an NID unless/until such notification is issued.',
      bn: 'ধারা ১১ অনুযায়ী সরকার গেজেট প্রজ্ঞাপনে নির্দিষ্ট নাগরিক সেবায় এনআইডি প্রদর্শন বাধ্যতামূলক করতে পারে; তবে প্রজ্ঞাপন জারি না হওয়া পর্যন্ত শুধু এনআইডি না থাকার কারণে কোনো নাগরিককে নাগরিক সুবিধা থেকে বঞ্চিত বা বাধ্য করা যাবে না।',
    },
    caution: {
      en: 'Numerous sector-specific laws/notifications (banking, SIM biometric registration, passport, land registration, TIN) independently require NID.',
      bn: 'সিম নিবন্ধন, ব্যাংক হিসাব, পাসপোর্ট, টিআইএন ও জমি রেজিস্ট্রির মতো বহু বিশেষ খাতে পৃথক বিধি অনুযায়ী এনআইডি বর্তমানে বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ধারা ১১: সরকার গেজেট প্রজ্ঞাপনে নির্দিষ্ট সেবায় এনআইডি বাধ্যতামূলক করতে পারে; প্রজ্ঞাপন ছাড়া এনআইডি না থাকায় নাগরিক সেবা বঞ্চিত করা যাবে না।',
      coreRuleEn: 'NID Act 2010 s.11: Government may notify services requiring NID display; absent such notification, citizens cannot be denied services solely for lacking an NID.',
      appliesWhen: 'কোনো সরকারি/বেসরকারি সেবা নিতে এনআইডি বাধ্যতামূলক কি না বা না থাকায় সেবা অস্বীকার করলে।',
      doesNotApplyWhen: 'ব্যাংকিং, সিম কার্ড বা পাসপোর্ট যেখানে বিশেষ আইন/প্রজ্ঞাপনে ইতিমধ্যে এনআইডি বাধ্যতামূলক।',
      forum: 'বাংলাদেশ নির্বাচন কমিশন / সংশ্লিষ্ট সেবা কর্তৃপক্ষ',
    },
    relatedProvisions: ['nid-5', 'tax-264'],
  },
  {
    id: 'nid-14',
    actId: 'act_nid_2010',
    categories: ['threats', 'digital'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 14',
    title: {
      en: 'Penalty for Furnishing False or Distorted Information or Concealing Facts for NID',
      bn: 'এনআইডি পাওয়ার জন্য মিথ্যা/বিকৃত তথ্য প্রদান বা তথ্য গোপনের দণ্ড',
    },
    keywords: [
      'false information nid punishment', 'nid section 14 penalty', 'concealing facts nid',
      'এনআইডিতে মিথ্যা তথ্য দেওয়ার শাস্তি', 'ভুয়া তথ্যে এনআইডি', 'জাতীয় পরিচয়পত্র আইন ধারা ১৪',
    ],
    plainExplanation: {
      en: 'Criminalizes intentionally or knowingly providing false or distorted information or concealing facts to obtain an NID: punishable with up to 1 year imprisonment, or fine up to 20,000 BDT, or both.',
      bn: 'ধারা ১৪ অনুযায়ী উদ্দেশ্যপ্রণোদিতভাবে বা জ্ঞাতসারে মিথ্যা বা বিকৃত তথ্য দিয়ে বা তথ্য গোপন করে এনআইডি নেওয়ার চেষ্টা করলে অনূর্ধ্ব ১ বছর কারাদণ্ড বা অনধিক ২০,০০০ টাকা জরিমানা বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Providing forged documents (such as fake birth certificates or school records) to support false NID data triggers heavier Penal Code / s.18 forgery liability.',
      bn: 'মিথ্যা তথ্যের পাশাপাশি ভুয়া সনদ বা কাগজ জাল করলে ধারা ১৮ এবং দণ্ডবিধির জালিয়াতি ধারায় আরও কঠোর শাস্তি হবে।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ধারা ১৪: এনআইডি পেতে জেনেশুনে মিথ্যা/বিকৃত তথ্য দিলে বা তথ্য গোপন করলে ১ বছর পর্যন্ত জেল বা ২০ হাজার টাকা জরিমানা বা উভয় দণ্ড।',
      coreRuleEn: 'NID Act 2010 s.14: Knowingly giving false/distorted info or concealing facts for an NID carries up to 1 year jail and/or 20,000 BDT fine.',
      appliesWhen: 'এনআইডি আবেদনে বা সংশোধনে ভুল বয়স, মিথ্যা নাম-ঠিকানা বা তথ্য গোপনের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'অসাবধানতাবশত নির্বাচন কমিশনের নিজের টাইপের ভুল (ধারা ৮(খ))।',
      forum: 'ম্যাজিস্ট্রেট আদালত / থানা পুলিশ',
    },
    relatedProvisions: ['nid-15', 'nid-18'],
  },
  {
    id: 'nid-15',
    actId: 'act_nid_2010',
    categories: ['threats', 'digital'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 15',
    title: {
      en: 'Penalty for Knowingly Obtaining Multiple/Duplicate National Identity Cards (Double NID)',
      bn: 'জ্ঞাতসারে একাধিক জাতীয় পরিচয়পত্র (ডাবল এনআইডি) গ্রহণের দণ্ড',
    },
    keywords: [
      'dual nid punishment', 'multiple nid bangladesh', 'double nid offense', 'nid section 15',
      'একাধিক এনআইডি শাস্তি', 'ডাবল এনআইডি অপরাধ', 'দুইটি জাতীয় পরিচয়পত্র',
    ],
    plainExplanation: {
      en: 'Makes it an offence for any citizen to knowingly obtain more than one National Identity Card, punishable with up to 1 year imprisonment, or fine up to 20,000 BDT, or both.',
      bn: 'ধারা ১৫ অনুযায়ী কোনো নাগরিক জেনেশুনে একাধিক এনআইডি (ডাবল এনআইডি) গ্রহণ করলে অনূর্ধ্ব ১ বছর কারাদণ্ড বা অনধিক ২০,০০০ টাকা জরিমানা বা উভয় দণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Biometric AFIS matching automatically flags duplicate NID enrollments and locks cards until resolved/cancelled by the Election Commission.',
      bn: 'আঙুলের ছাপ যাচাইয়ে (AFIS) ডাবল এনআইডি ধরা পড়লে দুটি কার্ডই ব্লক হতে পারে এবং মামলা দায়ের হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ধারা ১৫: জেনেশুনে একাধিক জাতীয় পরিচয়পত্র (ডাবল এনআইডি) গ্রহণ করলে অনূর্ধ্ব ১ বছর জেল বা ২০ হাজার টাকা জরিমানা বা উভয় দণ্ড।',
      coreRuleEn: 'NID Act 2010 s.15: Knowingly obtaining multiple/duplicate NIDs is punishable with up to 1 year jail and/or 20,000 BDT fine.',
      appliesWhen: 'কেউ দুই জায়গা থেকে ভোটার হয়ে বা দুবার এনআইডি করলে কী শাস্তি বা আইনি ঝুঁকি জানতে চাইলে।',
      doesNotApplyWhen: 'পুরোনো লেমিনেটেড কার্ডের বদলে বৈধ স্মার্ট কার্ড বা নষ্ট কার্ডের রি-ইস্যু নেওয়া।',
      forum: 'ম্যাজিস্ট্রেট আদালত / নির্বাচন কমিশন এনআইডি অনুবিভাগ',
    },
    relatedProvisions: ['nid-4', 'nid-14'],
  },
  {
    id: 'nid-18',
    actId: 'act_nid_2010',
    categories: ['threats', 'digital'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 18',
    title: {
      en: 'Forgery of National Identity Card or Knowingly Carrying/Abetting Forged NID (Up to 7 Years)',
      bn: 'এনআইডি জাল করা, জেনেশুনে জাল এনআইডি বহন বা সহায়তার দণ্ড (৭ বছর জেল ও ১ লক্ষ টাকা জরিমানা)',
    },
    keywords: [
      'fake nid forgery punishment', 'forged nid bangladesh', 'nid section 18',
      'ভুয়া এনআইডি জালিয়াতি শাস্তি', 'জাল জাতীয় পরিচয়পত্র', 'জাতীয় পরিচয়পত্র আইন ধারা ১৮',
    ],
    plainExplanation: {
      en: 'Penalizes forging a National Identity Card, knowingly carrying a forged NID, or abetting/inciting such forgery or carriage with imprisonment up to 7 years and fine up to 100,000 BDT (mandatory imprisonment plus fine wording).',
      bn: 'ধারা ১৮ অনুযায়ী জাতীয় পরিচয়পত্র জাল করলে, জেনেশুনে জাল এনআইডি বহন করলে বা জালিয়াতিতে সহায়তা ও প্ররোচনা দিলে অনূর্ধ্ব ৭ বছর কারাদণ্ড এবং অনধিক ১ লক্ষ টাকা অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'Notice the statutory conjunction is both imprisonment ("এবং") and fine; carrying a knowingly edited/Photoshopped NID card triggers this 7-year offence.',
      bn: 'ফটোশপ বা নকল করে ভুয়া এনআইডি তৈরি বা বহন করলেও ৭ বছর পর্যন্ত জেল ও অর্থদণ্ড উভয়ই প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'জাতীয় পরিচয় নিবন্ধন আইন ধারা ১৮: এনআইডি জাল করলে, জেনেশুনে জাল এনআইডি বহন করলে বা সহায়তা করলে অনূর্ধ্ব ৭ বছর কারাদণ্ড ও ১ লক্ষ টাকা অর্থদণ্ড।',
      coreRuleEn: 'NID Act 2010 s.18: Forging an NID, knowingly carrying a forged NID, or abetting carries up to 7 years jail AND up to 100,000 BDT fine.',
      appliesWhen: 'নকল বা এডিট করা ভুয়া এনআইডি তৈরি, বহন বা বিক্রি সংক্রান্ত অপরাধের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'নিজের হারিয়ে যাওয়া আসল এনআইডির ফটোকপি ব্যবহার বা সাধারণ সংশোধন।',
      forum: 'ফৌজদারি আদালত / থানা পুলিশ',
    },
    relatedProvisions: ['nid-14', 'penal-468', 'penal-471'],
  },

  // ======================== 5. Bangladesh Passport Order, 1973 ========================
  {
    id: 'passport-3',
    actId: 'act_passport_1973',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Article 3',
    title: {
      en: 'Prohibition of Departing Bangladesh Without Valid Passport or Travel Document',
      bn: 'বৈধ পাসপোর্ট বা ভ্রমণ নথি ছাড়া বাংলাদেশ ত্যাগ নিষিদ্ধ',
    },
    keywords: [
      'passport order 1973 article 3', 'leaving bangladesh without passport', 'valid travel document',
      'পাসপোর্ট ছাড়া বিদেশ যাত্রা', 'বাংলাদেশ পাসপোর্ট আদেশ অনুচ্ছেদ ৩',
    ],
    plainExplanation: {
      en: 'Prohibits any person from departing or attempting to depart from Bangladesh unless holding a valid passport or travel document. Contravention is punishable under Article 11.',
      bn: 'অনুচ্ছেদ ৩ অনুযায়ী বৈধ পাসপোর্ট বা অনুমোদিত ভ্রমণ নথি ছাড়া কোনো ব্যক্তি বাংলাদেশ ত্যাগ করতে বা ত্যাগের চেষ্টা করতে পারবেন না। লঙ্ঘন অনুচ্ছেদ ১১-তে দণ্ডনীয়।',
    },
    caution: {
      en: 'Also check Article 11 penalties and Emigration / Overseas Employment rules when travelling abroad for work.',
      bn: 'বিদেশে কাজের উদ্দেশ্যে যাত্রায় বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ২০১৩-এর বিধিও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'বাংলাদেশ পাসপোর্ট আদেশ ১৯৭৩ অনুচ্ছেদ ৩: বৈধ পাসপোর্ট বা ভ্রমণ নথি ছাড়া বাংলাদেশ ত্যাগ করা বা ত্যাগের চেষ্টা করা নিষিদ্ধ।',
      coreRuleEn: 'Bangladesh Passport Order 1973 Art.3: No person may depart or attempt to depart Bangladesh without a valid passport or travel document.',
      appliesWhen: 'বৈধ পাসপোর্ট ছাড়া সীমান্ত/বিমানবন্দর দিয়ে বিদেশ যাওয়ার বৈধতা বা নিষেধাজ্ঞা জানতে চাইলে।',
      doesNotApplyWhen: 'দেশের অভ্যন্তরীণ ভ্রমণ।',
      forum: 'ইমিগ্রেশন কর্তৃপক্ষ / বহিরাগমন ও পাসপোর্ট অধিদপ্তর (DIP)',
    },
    relatedProvisions: ['passport-5', 'passport-11'],
  },
  {
    id: 'passport-5',
    actId: 'act_passport_1973',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Article 5',
    title: {
      en: 'Application for Passport Issuance, Inquiry & Written Order Requirement',
      bn: 'পাসপোর্টের আবেদন, পুলিশ/প্রয়োজনীয় যাচাই ও লিখিত আদেশের নিয়ম',
    },
    keywords: [
      'passport application order in writing', 'passport inquiry bangladesh', 'passport article 5',
      'পাসপোর্ট আবেদন ও আদেশ', 'ই-পাসপোর্ট আবেদন পদ্ধতি', 'বাংলাদেশ পাসপোর্ট আদেশ অনুচ্ছেদ ৫',
    ],
    plainExplanation: {
      en: 'Sets out passport application procedures with prescribed form and fees. On receiving an application and completing necessary inquiries, the passport authority must pass an order in writing to issue, refuse, or restrict endorsed countries.',
      bn: 'অনুচ্ছেদ ৫ অনুযায়ী নির্ধারিত ফরম ও ফি সহ পাসপোর্টের আবেদন করতে হবে; প্রয়োজনীয় তদন্ত/যাচাই শেষে পাসপোর্ট কর্তৃপক্ষ লিখিত আদেশ দিয়ে পাসপোর্ট ইস্যু, প্রত্যাখ্যান বা দেশ সীমাবদ্ধ করতে পারবে।',
    },
    caution: {
      en: 'A written refusal order under Art.5(2) triggers the statutory appeal right under Article 10.',
      bn: 'অনুচ্ছেদ ৫(২)-এ পাসপোর্ট প্রত্যাখ্যানের লিখিত আদেশ পেলে অনুচ্ছেদ ১০ অনুযায়ী আপিল করার সুযোগ রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'পাসপোর্ট আদেশ ১৯৭৩ অনুচ্ছেদ ৫: নির্ধারিত ফরম ও ফিতে আবেদন ও যাচাই শেষে পাসপোর্ট কর্তৃপক্ষ লিখিত আদেশের মাধ্যমে পাসপোর্ট ইস্যু বা প্রত্যাখ্যান করবে।',
      coreRuleEn: 'Bangladesh Passport Order 1973 Art.5: Applications require prescribed form and fee; after inquiry, authority issues, refuses, or restricts by order in writing.',
      appliesWhen: 'পাসপোর্ট আবেদন, যাচাই বা কর্তৃপক্ষের লিখিত আদেশের নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'বিদেশি ভিসা প্রদান (যা সংশ্লিষ্ট বিদেশি দূতাবাসের এখতিয়ার)।',
      forum: 'বহিরাগমন ও পাসপোর্ট অধিদপ্তর (DIP) / আঞ্চলিক পাসপোর্ট অফিস',
    },
    relatedProvisions: ['passport-6', 'passport-10'],
  },
  {
    id: 'passport-6',
    actId: 'act_passport_1973',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Article 6',
    title: {
      en: 'Statutory Grounds on Which Passport May Be Refused',
      bn: 'যে সকল আইনগত কারণে পাসপোর্ট ইস্যু প্রত্যাখ্যান করা যেতে পারে',
    },
    keywords: [
      'grounds for passport refusal bangladesh', 'pending criminal case passport', 'moral turpitude passport',
      'পাসপোর্ট প্রত্যাখ্যানের কারণ', 'মামলা থাকলে পাসপোর্ট', 'পাসপোর্ট না দেওয়ার ভিত্তি',
    ],
    plainExplanation: {
      en: 'Lists specific statutory grounds on which passport issuance may be refused: applicant is not a Bangladesh citizen, convicted of moral turpitude with >=2 years sentence within last 5 years, suspected/convicted of smuggling/trafficking/passport offences, criminal court warrant/departure prohibition pending, security/sovereignty or public interest grounds, etc.',
      bn: 'অনুচ্ছেদ ৬ অনুযায়ী নাগরিকত্ব না থাকলে, বিগত ৫ বছরে নৈতিক স্খলনজনিত অপরাধে ২+ বছর দণ্ডিত হলে, চোরাচালান/নারী পাচার/পাসপোর্ট অপরাধে জড়িত থাকলে, আদালতে ফৌজদারি মামলায় দেশত্যাগ নিষেধাজ্ঞা/গ্রেপ্তারি পরোয়ানা থাকলে বা রাষ্ট্রের নিরাপত্তা/জনস্বার্থের কারণে পাসপোর্ট প্রত্যাখ্যান করা যায়।',
    },
    caution: {
      en: 'Refusal must match the statutory grounds in Article 6; arbitrary refusal without valid Article 6 basis can be challenged via Article 10 appeal or High Court writ under Constitution Art.102.',
      bn: 'অনুচ্ছেদ ৬-এর আইনগত ভিত্তি ছাড়া খেয়ালখুশি মতো পাসপোর্ট আটকালে অনুচ্ছেদ ১০-এ আপিল বা সংবিধানের ১০২ অনুচ্ছেদে রিট করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'পাসপোর্ট আদেশ ১৯৭৩ অনুচ্ছেদ ৬: নাগরিকত্বহীনতা, ৫ বছরের মধ্যে ২+ বছর সাজা, পাচার/চোরাচালান, আদালতের দেশত্যাগ নিষেধাজ্ঞা বা রাষ্ট্রীয় নিরাপত্তার কারণ ছাড়া পাসপোর্ট আটকে রাখা যায় না।',
      coreRuleEn: 'Bangladesh Passport Order 1973 Art.6: Exhaustively lists passport refusal grounds (non-citizenship, >=2yr moral turpitude conviction in 5 yrs, trafficking/smuggling, court departure bar, security).',
      appliesWhen: 'পাসপোর্ট কেন আটকায় বা কোন কোন কারণে পাসপোর্ট দিতে অস্বীকার করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'পুলিশ ভেরিফিকেশনে অনৈতিক বা অযৌক্তিক হয়রানি (যার বিরুদ্ধে রিট/আপিল করা যায়)।',
      forum: 'বহিরাগমন ও পাসপোর্ট অধিদপ্তর / আপিল কর্তৃপক্ষ / হাইকোর্ট বিভাগ (রিট)',
    },
    relatedProvisions: ['passport-5', 'passport-7', 'passport-10', 'constitution-36'],
  },
  {
    id: 'passport-7',
    actId: 'act_passport_1973',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Article 7',
    title: {
      en: 'Impounding, Variation or Revocation of Issued Passport & Written Reasons Right',
      bn: 'ইস্যুকৃত পাসপোর্ট জব্দ (Impound) বা বাতিলের ক্ষমতা ও লিখিত কারণ পাওয়ার অধিকার',
    },
    keywords: [
      'passport impounded revoked bangladesh', 'cancel passport article 7', 'written reasons passport revocation',
      'পাসপোর্ট জব্দ বা বাতিল', 'পাসপোর্ট বাতিল করলে লিখিত কারণ',
    ],
    plainExplanation: {
      en: 'Empowers passport authority to impound or revoke an existing passport on specified grounds (wrongful possession, suppression of material facts, sovereignty/security, >=2yr conviction after issuance, court order). Crucially, the authority must record brief written reasons and furnish a copy on demand (unless withheld for sovereignty/public interest).',
      bn: 'অনুচ্ছেদ ৭ অনুযায়ী প্রতারণায়/তথ্য গোপনে প্রাপ্ত পাসপোর্ট, বেআইনি দখল, ইস্যু পরবর্তী ২+ বছর সাজা বা আদালতের নির্দেশে কর্তৃপক্ষ পাসপোর্ট জব্দ বা বাতিল করতে পারে; তবে লিখিত সংক্ষিপ্ত কারণ লিপিবদ্ধ করে চাহিবামাত্র তার কপি দিতে বাধ্য (রাষ্ট্রীয় নিরাপত্তার ব্যতিক্রম ছাড়া)।',
    },
    caution: {
      en: 'Check whether the revocation/impounding was ordered by Passport Authority (appealable under Art.10) vs directly by Government (no Art.10 appeal; judicial review under Art.102 writ).',
      bn: 'পাসপোর্ট কর্তৃপক্ষ বাতিল করলে অনুচ্ছেদ ১০-এ আপিল ও সরাসরি সরকার আদেশ দিলে হাইকোর্টে রিট করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'পাসপোর্ট আদেশ ১৯৭৩ অনুচ্ছেদ ৭: তথ্য গোপন, সাজা বা আদালতের আদেশে পাসপোর্ট জব্দ/বাতিল করা হলে কর্তৃপক্ষকে লিখিত কারণ নথিভুক্ত করে চাহিদা অনুযায়ী কপি দিতে হবে।',
      coreRuleEn: 'Bangladesh Passport Order 1973 Art.7: Authority may impound/revoke a passport on specified grounds and must record brief written reasons and give a copy on demand (subject to security proviso).',
      appliesWhen: 'বিদ্যমান পাসপোর্ট জব্দ বা বাতিল করলে নাগরিকের লিখিত কারণ জানার অধিকার সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'পাসপোর্টের স্বাভাবিক মেয়াদোত্তীর্ণ হওয়া বা পাসপোর্ট হারিয়ে গেলে থানায় জিডি।',
      forum: 'বহিরাগমন ও পাসপোর্ট অধিদপ্তর / আপিল কর্তৃপক্ষ / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['passport-6', 'passport-10'],
  },
  {
    id: 'passport-10',
    actId: 'act_passport_1973',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Article 10',
    title: {
      en: 'Appeal Against Refusal, Variation, Impounding or Revocation of Passport',
      bn: 'পাসপোর্ট প্রত্যাখ্যান, জব্দ বা বাতিলের আদেশের বিরুদ্ধে আপিলের অধিকার',
    },
    keywords: [
      'appeal passport refusal bangladesh', 'passport article 10 appeal', 'impounded passport appeal',
      'পাসপোর্ট প্রত্যাখ্যানে আপিল', 'পাসপোর্ট জব্দ আপিল',
    ],
    plainExplanation: {
      en: 'Grants any person aggrieved by a passport authority order refusing a passport under Art.5(2) or varying/impounding/revoking a passport under Art.7(1)/(2) a statutory right to appeal to the prescribed appellate authority — except against direct Government orders.',
      bn: 'অনুচ্ছেদ ১০ অনুযায়ী অনুচ্ছেদ ৫(২) বা অনুচ্ছেদ ৭(১)/(২)-এর অধীন পাসপোর্ট কর্তৃপক্ষের প্রত্যাখ্যান, পরিবর্তন, জব্দ বা বাতিলের আদেশে সংক্ষুব্ধ ব্যক্তি নির্ধারিত আপিল কর্তৃপক্ষের নিকট আপিল করতে পারবেন (সরাসরি সরকারের আদেশ ছাড়া)।',
    },
    caution: {
      en: 'Where no statutory appeal lies (e.g., direct Government order or prolonged inaction), Article 102 Constitutional Writ jurisdiction of the High Court Division remains available.',
      bn: 'সরাসরি সরকারের আদেশ বা দীর্ঘসূত্রিতার বিরুদ্ধে সংবিধানের ১০২ অনুচ্ছেদে হাইকোর্ট বিভাগে রিট দায়ের করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'পাসপোর্ট আদেশ ১৯৭৩ অনুচ্ছেদ ১০: পাসপোর্ট কর্তৃপক্ষের প্রত্যাখ্যান, জব্দ বা বাতিলের আদেশের বিরুদ্ধে নির্ধারিত আপিল কর্তৃপক্ষের কাছে আপিল করা যায় (সরকারের আদেশ বাদে)।',
      coreRuleEn: 'Bangladesh Passport Order 1973 Art.10: Any person aggrieved by refusal (Art.5(2)) or variation/impounding/revocation (Art.7) may appeal to the prescribed appellate authority (except direct Govt orders).',
      appliesWhen: 'পাসপোর্ট অফিস আবেদন বাতিল বা পাসপোর্ট জব্দ করলে কোথায় ও কীভাবে আপিল করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি গেজেটকৃত সরাসরি আদেশ (যেখানে হাইকোর্টে রিট প্রযোজ্য)।',
      forum: 'নির্ধারিত আপিল কর্তৃপক্ষ (পাসপোর্ট ও স্বরাষ্ট্র মন্ত্রণালয়) / হাইকোর্ট (রিট)',
    },
    relatedProvisions: ['passport-6', 'passport-7', 'constitution-102'],
  },
  {
    id: 'passport-11',
    actId: 'act_passport_1973',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Article 11',
    title: {
      en: 'Passport Offences: False Info, Tampering, Using Another’s Passport, Unlawful Departure',
      bn: 'পাসপোর্টে মিথ্যা তথ্য, পরিবর্তন, অন্যের পাসপোর্ট ব্যবহার বা পাসপোর্ট ছাড়া যাত্রার দণ্ড',
    },
    keywords: [
      'false info passport penalty', 'using another person passport bangladesh', 'altering passport entries',
      'পাসপোর্টে মিথ্যা তথ্যের শাস্তি', 'অন্যের পাসপোর্ট ব্যবহার', 'পাসপোর্ট জালিয়াতি বা পরিবর্তন',
    ],
    plainExplanation: {
      en: 'Penalizes departing without valid passport, knowingly furnishing false info or suppressing material facts, unlawfully altering passport entries, failing to produce passport for inspection, or knowingly using/lending another person’s passport with up to 6 months jail and/or 2,000 BDT fine (plus separate Penal Code forgery & Passport Offences Act 1952 liability where applicable).',
      bn: 'অনুচ্ছেদ ১১ অনুযায়ী পাসপোর্ট ছাড়া বিদেশ গমন, জেনেশুনে মিথ্যা তথ্য বা তথ্য গোপন, বেআইনিভাবে পাসপোর্টের তথ্য পরিবর্তন, তল্লাশিতে দেখাতে ব্যর্থতা বা অন্যের পাসপোর্ট ব্যবহার/ব্যবহার করতে দিলে ৬ মাস পর্যন্ত জেল বা ২,০০০ টাকা জরিমানা বা উভয় দণ্ড হবে (জালিয়াতির জন্য দণ্ডবিধি/পাসপোর্ট অফেন্স অ্যাক্টও প্রযোজ্য হতে পারে)।',
    },
    caution: {
      en: 'Forging passports or using fake travel documents also attracts heavier felony penalties under Penal Code s.467/468/471 and Passports/Immigration/Human Trafficking statutes.',
      bn: 'জাল পাসপোর্ট তৈরি বা মানবপাচারে জড়িত থাকলে দণ্ডবিধি ও মানবপাচার আইনে বহুগুণ বেশি শাস্তি হয়।',
    },
    modelDigest: {
      coreRuleBn: 'পাসপোর্ট আদেশ ১৯৭৩ অনুচ্ছেদ ১১: পাসপোর্টে মিথ্যা তথ্য/তথ্য গোপন, তথ্য পরিবর্তন, অন্যের পাসপোর্ট ব্যবহার বা বৈধ পাসপোর্ট ছাড়া যাত্রায় ৬ মাস পর্যন্ত জেল বা ২,০০০ টাকা জরিমানা (জালিয়াতিতে অতিরিক্ত দণ্ডবিধি প্রযোজ্য)।',
      coreRuleEn: 'Bangladesh Passport Order 1973 Art.11: False info, unauthorized alteration, using/lending another person’s passport, or leaving without valid passport carries up to 6 months jail and/or 2,000 BDT fine.',
      appliesWhen: 'পাসপোর্ট আবেদনে মিথ্যা তথ্য/দ্বৈত পাসপোর্ট তথ্য গোপন, পাতা পরিবর্তন বা অন্যের পাসপোর্ট ব্যবহারের দণ্ড জানতে চাইলে।',
      doesNotApplyWhen: 'তথ্য সংশোধনের বৈধ সরকারি আবেদন প্রক্রিয়া।',
      forum: 'ম্যাজিস্ট্রেট আদালত / ইমিগ্রেশন ও থানা পুলিশ',
    },
    relatedProvisions: ['passport-3', 'nid-14', 'penal-468'],
  },

  // ======================== 6. Arbitration Act, 2001 ========================
  {
    id: 'arb-7',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'land', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 7',
    title: {
      en: 'Bar on Civil Court Jurisdiction Where Parties Agreed to Arbitration',
      bn: 'চুক্তিতে সালিস শর্ত (Arbitration Clause) থাকলে আদালতের এখতিয়ার বারিত',
    },
    keywords: [
      'arbitration clause bar on civil suit', 'arbitration act 2001 section 7',
      'সালিস আইন ধারা ৭', 'চুক্তিতে সালিস শর্ত থাকলে মামলা', 'আর্বিট্রেশন ক্লজ',
    ],
    plainExplanation: {
      en: 'Provides that where a party to an arbitration agreement files legal proceedings against another party over a matter agreed to be referred to arbitration, no court shall have jurisdiction to hear those legal proceedings except as provided under the Arbitration Act 2001.',
      bn: 'ধারা ৭ অনুযায়ী বৈধ সালিস চুক্তি থাকা সত্ত্বেও কোনো পক্ষ চুক্তিভুক্ত বিরোধ নিয়ে আদালতে মামলা করলে সালিস আইনের বিধান ব্যতীত ওই মামলা শুনানির এখতিয়ার দেওয়ানি আদালতের থাকবে না।',
    },
    caution: {
      en: 'Under s.10, courts stay/refer unless the arbitration agreement is void, inoperative, or incapable of being performed.',
      bn: 'তবে সালিস চুক্তি বাতিল, অকার্যকর বা বাস্তবায়নযোগ্য না হলে ধারা ১০ অনুযায়ী আদালত বিষয়টি পরীক্ষা করতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ২০০১ ধারা ৭: বৈধ সালিস চুক্তি (Arbitration Clause) থাকা বিষয়ে কোনো পক্ষ আদালতে সরাসরি দেওয়ানি মামলা করলে সালিস আইনের বিধান ছাড়া আদালতের শুনানির এখতিয়ার থাকে না।',
      coreRuleEn: 'Arbitration Act 2001 s.7: Bars Courts from hearing suits on matters covered by an arbitration agreement except under the provisions of the Act.',
      appliesWhen: 'ব্যবসায়িক চুক্তিতে সালিস (Arbitration) শর্ত থাকা অবস্থায় এক পক্ষ আদালতে মামলা করলে করণীয় জানতে চাইলে।',
      doesNotApplyWhen: 'কোনো সালিস চুক্তি না থাকলে বা ফৌজদারি অপরাধ (যা সালিসযোগ্য নয়)।',
      forum: 'সালিস ট্রাইব্যুনাল / জেলা জজ বা হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['arb-7a', 'arb-9', 'cpc-9'],
  },
  {
    id: 'arb-7a',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'land', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 7A',
    title: {
      en: 'Interim Protective Orders & Injunctions by District Court / High Court Division Before or During Arbitration',
      bn: 'সালিস চলাকালীন বা পূর্বে আদালত ও হাইকোর্ট কর্তৃক অন্তর্বর্তীকালীন নিষেধাজ্ঞা/সুরক্ষা আদেশ',
    },
    keywords: [
      'arbitration interim relief section 7a', 'injunction pending arbitration bangladesh',
      'সালিস ধারা ৭ক', 'সালিসের আগে বা চলাকালীন নিষেধাজ্ঞা',
    ],
    plainExplanation: {
      en: 'Empowers the High Court Division (for international commercial arbitration) and the District Court (for domestic arbitration), before/during arbitration or before enforcement under s.44/45, to grant interim orders: appointing a guardian, custody/preservation/sale of goods, restraining transfer/removal of property to frustrate the award, attachment, receiver, or interim injunction.',
      bn: 'ধারা ৭ক অনুযায়ী সালিস শুরু হওয়ার আগে বা চলাকালীন কিংবা রোয়েদাদ কার্যকরের আগে আন্তর্জাতিক বাণিজ্যিক সালিসে হাইকোর্ট বিভাগ এবং অন্যান্য সালিসে জেলা জজ আদালত সম্পত্তি হস্তান্তর রোধে নিষেধাজ্ঞা, মালামাল হেফাজত, প্রাপক (Receiver) নিয়োগ ইত্যাদি অন্তর্বর্তীকালীন আদেশ দিতে পারেন।',
    },
    caution: {
      en: 'Once an empowered arbitral tribunal passes an order on the same interim matter, the court’s earlier order ceases to have effect to that extent (s.7A(6)).',
      bn: 'ক্ষমতাপ্রাপ্ত সালিস ট্রাইব্যুনাল একই বিষয়ে আদেশ দিলে আদালতের সংশ্লিষ্ট অন্তর্বর্তীকালীন আদেশ অকার্যকর হয়ে যায় (ধারা ৭ক(৬))।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ২০০১ ধারা ৭ক: সালিসের পূর্বে বা চলাকালীন সম্পত্তি বিক্রি বা সরিয়ে নেওয়া ঠেকাতে জেলা জজ (অভ্যন্তরীণ সালিসে) বা হাইকোর্ট বিভাগ (আন্তর্জাতিক সালিসে) অন্তর্বর্তীকালীন নিষেধাজ্ঞা ও হেফাজত আদেশ দিতে পারেন।',
      coreRuleEn: 'Arbitration Act 2001 s.7A: District Court (domestic) or High Court Division (international) may issue interim injunctions, custody, or asset preservation orders before/during arbitration.',
      appliesWhen: 'সালিস চলাকালীন বা শুরু করার আগে প্রতিপক্ষ সম্পত্তি বা টাকা সরিয়ে ফেলার চেষ্টা করলে জরুরি স্থগিতাদেশ চাইতে।',
      doesNotApplyWhen: 'সালিস চুক্তিহীন সাধারণ দেওয়ানি মোকদ্দমা (সেখানে CPC Order 39 ও s.94 প্রযোজ্য)।',
      forum: 'জেলা জজ আদালত / হাইকোর্ট বিভাগ (আন্তর্জাতিক সালিস)',
    },
    relatedProvisions: ['arb-7', 'arb-44', 'cpc-94'],
  },
  {
    id: 'arb-9',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 9',
    title: {
      en: 'Form of Arbitration Agreement (Written, Electronic, Email, Exchange of Statements)',
      bn: 'সালিস চুক্তির বৈধ ধরন (লিখিত, ই-মেইল, চিঠি বা চুক্তির অনুচ্ছেদ)',
    },
    keywords: [
      'form of arbitration agreement', 'written arbitration clause email', 'arbitration act section 9',
      'সালিস চুক্তির ধরন', 'সালিস আইন ধারা ৯', 'মৌখিক সালিস চুক্তি বৈধ কি',
    ],
    plainExplanation: {
      en: 'Requires an arbitration agreement (clause in a contract or separate agreement) to be in writing — which includes signed documents, letters/telex/telegrams/fax/emails or electronic communications recording agreement, or undisputed claims in exchanged statements, or incorporation by reference to a document containing an arbitration clause.',
      bn: 'ধারা ৯ অনুযায়ী সালিস চুক্তি অবশ্যই লিখিত হতে হবে; স্বাক্ষরিত চুক্তি ছাড়াও চিঠি, ফ্যাক্স, ই-মেইল বা অন্যান্য যোগাযোগ মাধ্যমে কিংবা লিখিত জবাবে অস্বীকৃত না হলে বা অন্য দলিলের সালিস অনুচ্ছেদ উল্লেখ করলে তা বৈধ লিখিত সালিস চুক্তি হিসেবে গণ্য হবে।',
    },
    caution: {
      en: 'Purely oral arbitration understandings without written or electronic record do not qualify as enforceable arbitration agreements under s.9.',
      bn: 'লিখিত বা ইলেকট্রনিক রেকর্ড ছাড়া কেবল মৌখিক সালিস সম্মতি ধারা ৯ অনুযায়ী বলবৎযোগ্য সালিস চুক্তি হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ধারা ৯: সালিস চুক্তি অবশ্যই লিখিত হতে হবে (স্বাক্ষরিত দলিল, চিঠি, ফ্যাক্স, ই-মেইল বা রেফারেন্স দলিল হিসেবে); শুধু মৌখিক চুক্তি সালিস চুক্তি হিসেবে গণ্য নয়।',
      coreRuleEn: 'Arbitration Act 2001 s.9: Arbitration agreements must be in writing, including signed contracts, emails/letters/fax, uncontested pleadings, or incorporation by reference.',
      appliesWhen: 'চুক্তিতে বা ই-মেইলে থাকা সালিস শর্ত আইনগতভাবে বৈধ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'গ্রাম আদালত বা পারিবারিক আদালতের বাধ্যতামূলক মধ্যস্থতা।',
      forum: 'সালিস ট্রাইব্যুনাল / জেলা জজ / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['arb-7', 'arb-12'],
  },
  {
    id: 'arb-12',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 12',
    title: {
      en: 'Appointment of Arbitrators & 30-Day Court Intervention by District Judge / Chief Justice',
      bn: 'সালিসকারী নিয়োগ ও ৩০ দিনের মধ্যে ব্যর্থ হলে জেলা জজ বা প্রধান বিচারপতি কর্তৃক নিয়োগ',
    },
    keywords: [
      'appointment of arbitrator bangladesh', '30 days arbitrator failure district judge', 'arbitration section 12',
      'সালিসকারী নিয়োগ', 'সালিস আইন ধারা ১২', 'প্রতিপক্ষ সালিসকারী না দিলে',
    ],
    plainExplanation: {
      en: 'Allows parties to agree on arbitrator appointment procedures and choose arbitrators of any nationality. If no agreed procedure or a party fails to appoint within 30 days of request, any party may apply to the District Judge (for domestic arbitration) or the Chief Justice / nominated Supreme Court Judge (for international commercial arbitration) to appoint the arbitrator.',
      bn: 'ধারা ১২ অনুযায়ী পক্ষগণ সম্মত পদ্ধতিতে যেকোনো জাতীয়তার সালিসকারী নিয়োগ করতে পারবেন। অনুরোধের ৩০ দিনের মধ্যে কোনো পক্ষ সালিসকারী নিয়োগে ব্যর্থ হলে অভ্যন্তরীণ সালিসে জেলা জজ এবং আন্তর্জাতিক বাণিজ্যিক সালিসে প্রধান বিচারপতি (বা মনোনীত সুপ্রিম কোর্টের বিচারক) সালিসকারী নিয়োগ দেবেন।',
    },
    caution: {
      en: 'Under s.12 explanation, the competent "District Judge" is the District Judge within whose local jurisdiction the arbitration agreement was executed.',
      bn: 'ব্যাখ্যা অনুযায়ী যে জেলা জজের স্থানীয় অধিক্ষেত্রের মধ্যে সালিস চুক্তি সম্পাদিত হয়েছে সেই জেলা জজই নিয়োগের এখতিয়ার রাখেন।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ধারা ১২: নোটিশের ৩০ দিনের মধ্যে সালিসকারী নিয়োগে পক্ষগণ ব্যর্থ হলে অভ্যন্তরীণ সালিসে জেলা জজ এবং আন্তর্জাতিক বাণিজ্যিক সালিসে প্রধান বিচারপতি সালিসকারী নিয়োগ করবেন।',
      coreRuleEn: 'Arbitration Act 2001 s.12: If parties fail to appoint arbitrators within 30 days of request, the District Judge (domestic) or Chief Justice/SC Judge (international) makes the appointment.',
      appliesWhen: 'বিবাদমান অপর পক্ষ সালিসকারী নিয়োগে সহযোগিতা না করলে বা ৩০ দিন পেরিয়ে গেলে কী করবেন জানতে চাইলে।',
      doesNotApplyWhen: 'সালিস চুক্তিবিহীন সাধারণ দেওয়ানি বিরোধ।',
      forum: 'জেলা জজ আদালত / বাংলাদেশ সুপ্রিম কোর্ট (প্রধান বিচারপতি)',
    },
    relatedProvisions: ['arb-9', 'arb-39'],
  },
  {
    id: 'arb-39',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 39',
    title: {
      en: 'Finality and Binding Nature of Arbitral Award',
      bn: 'সালিসী রোয়েদাদ চূড়ান্ত ও পক্ষগণের ওপর বাধ্যকর',
    },
    keywords: [
      'arbitral award final binding', 'arbitration award binding section 39',
      'সালিসী রোয়েদাদ চূড়ান্ত', 'সালিস রায় বাধ্যতামূলক কি', 'সালিস আইন ধারা ৩৯',
    ],
    plainExplanation: {
      en: 'Establishes that an arbitral award made pursuant to an arbitration agreement is final and binding on both the parties and any person claiming through or under them, subject only to the statutory right to seek setting aside under the Act.',
      bn: 'ধারা ৩৯ অনুযায়ী সালিস ট্রাইব্যুনাল কর্তৃক প্রদত্ত রোয়েদাদ (Award) চূড়ান্ত এবং তা সকল পক্ষ ও তাদের মাধ্যমে দাবীদার যেকোনো ব্যক্তির ওপর আইনগতভাবে বাধ্যকর (কেবল আইনের অধীন বাতিল আবেদনের অধিকার সাপেক্ষে)।',
    },
    caution: {
      en: 'There is no ordinary first appeal on merits against an arbitral award; challenge is strictly limited to setting-aside grounds under s.42–43.',
      bn: 'সালিসী রোয়েদাদের গুণাগুণের বিরুদ্ধে সাধারণ আপিল চলে না; কেবল ধারা ৪২–৪৩-এর নির্দিষ্ট কারণে রোয়েদাদ বাতিলের আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ধারা ৩৯: সালিসী রোয়েদাদ চূড়ান্ত এবং তা পক্ষগণ ও তাদের উত্তরাধিকারী বা দাবীদারদের ওপর বাধ্যকর; কেবল আইনের নির্দিষ্ট কারণে বাতিল আবেদনের সুযোগ আছে।',
      coreRuleEn: 'Arbitration Act 2001 s.39: An arbitral award is final and binding on parties and persons claiming under them, subject only to statutory challenge under the Act.',
      appliesWhen: 'সালিসী রায় (রোয়েদাদ) মানা বাধ্যতামূলক কি না জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ সালিস চুক্তি ছাড়া অনুষ্ঠিত অনানুষ্ঠানিক গ্রাম্য সালিশি মীমাংসা।',
      forum: 'সালিস ট্রাইব্যুনাল / জেলা জজ / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['arb-42', 'arb-44'],
  },
  {
    id: 'arb-42',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 42',
    title: {
      en: '60-Day Deadline to Apply to Set Aside an Arbitral Award',
      bn: 'রোয়েদাদ প্রাপ্তির ৬০ দিনের মধ্যে সালিসী রোয়েদাদ বাতিলের আবেদন',
    },
    keywords: [
      'set aside arbitral award 60 days', 'challenge arbitration award bangladesh', 'arbitration section 42',
      'সালিসী রোয়েদাদ বাতিল ৬০ দিন', 'আর্বিট্রেশন অ্যাওয়ার্ড চ্যালেঞ্জ', 'সালিস আইন ধারা ৪২',
    ],
    plainExplanation: {
      en: 'Requires any application to set aside an arbitral award to be filed within 60 days from the receipt of the award — before the District Court for domestic arbitration (s.42(1)), and before the High Court Division for international commercial arbitration held in Bangladesh (s.42(2)).',
      bn: 'ধারা ৪২ অনুযায়ী সালিসী রোয়েদাদ হাতে পাওয়ার পরবর্তী ৬০ দিনের মধ্যে তা বাতিলের আবেদন করতে হবে: অভ্যন্তরীণ সালিসে জেলা জজ আদালতে এবং বাংলাদেশে অনুষ্ঠিত আন্তর্জাতিক বাণিজ্যিক সালিসে হাইকোর্ট বিভাগে।',
    },
    caution: {
      en: 'Once the 60-day period expires without a setting-aside application (or if the application fails), the award becomes directly executable as a Civil Court decree under s.44.',
      bn: '৬০ দিন অতিক্রান্ত হলে বা আবেদন নামঞ্জুর হলে রোয়েদাদ সরাসরি দেওয়ানি আদালতের ডিক্রির মতো কার্যকর করা যায় (ধারা ৪৪)।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ধারা ৪২: সালিসী রোয়েদাদ পাওয়ার ৬০ দিনের মধ্যে অভ্যন্তরীণ সালিসে জেলা জজ আদালতে এবং আন্তর্জাতিক সালিসে হাইকোর্টে রোয়েদাদ বাতিলের আবেদন করতে হবে।',
      coreRuleEn: 'Arbitration Act 2001 s.42: Application to set aside an award must be filed within 60 days of receipt — in District Court (domestic) or High Court Division (international).',
      appliesWhen: 'সালিসী রায়ের বিরুদ্ধে কত দিনের মধ্যে ও কোথায় চ্যালেঞ্জ বা বাতিলের আবেদন করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: '৬০ দিন পেরিয়ে যাওয়া তামাদি আবেদন বা সরাসরি বিদেশি রোয়েদাদ (ধারা ৪৫)।',
      forum: 'জেলা জজ আদালত / হাইকোর্ট বিভাগ (৬০ দিনের মধ্যে)',
    },
    relatedProvisions: ['arb-43', 'arb-44'],
  },
  {
    id: 'arb-43',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 43',
    title: {
      en: 'Limited Statutory Grounds for Setting Aside an Arbitral Award',
      bn: 'সালিসী রোয়েদাদ বাতিলের নির্দিষ্ট আইনগত কারণসমূহ',
    },
    keywords: [
      'grounds set aside arbitral award', 'public policy arbitration bangladesh', 'fraud bias arbitrator',
      'সালিসী রোয়েদাদ বাতিলের কারণ', 'সালিস আইন ধারা ৪৩', 'পক্ষপাতদুষ্ট সালিস রায় বাতিল',
    ],
    plainExplanation: {
      en: 'Permits setting aside an arbitral award strictly on narrow statutory grounds: party incapacity, invalid agreement law, lack of proper notice/inability to present case, award exceeding scope of submission, defective tribunal composition/procedure, non-arbitrable subject matter, or award induced by fraud/corruption or violating Bangladesh public policy.',
      bn: 'ধারা ৪৩ অনুযায়ী কেবল নির্দিষ্ট কারণে রোয়েদাদ বাতিল করা যায়: পক্ষের অক্ষমতা, অবৈধ চুক্তি, যথাযথ নোটিশ না দেওয়া বা আত্মপক্ষ সমর্থনের সুযোগ না পাওয়া, সালিসের পরিধির বাইরের বিষয়ে রায়, ট্রাইব্যুনাল গঠনের ত্রুটি, অথবা রোয়েদাদ প্রতারণা/দুর্নীতি ও বাংলাদেশের জননীতির (public policy) পরিপন্থী হলে।',
    },
    caution: {
      en: 'Courts do not re-weigh factual evidence or sit in general appeal over an arbitral award if none of the narrow s.43 grounds are proven.',
      bn: 'ধারা ৪৩-এর সুনির্দিষ্ট কারণ প্রমাণ না হলে আদালত কেবল সাক্ষ্য পুনর্মূল্যায়ন করে সালিসী রায় বাতিল করেন না।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ধারা ৪৩: যথাযথ নোটিশ ও শুনানির অভাব, এখতিয়ার বহির্ভূত সিদ্ধান্ত, ট্রাইব্যুনাল গঠনে ত্রুটি, প্রতারণা/দুর্নীতি বা বাংলাদেশের জননীতি (Public Policy) ভঙ্গ হলে তবেই রোয়েদাদ বাতিল হতে পারে।',
      coreRuleEn: 'Arbitration Act 2001 s.43: Award may be set aside only on narrow grounds: incapacity, invalid agreement, lack of notice/hearing, excess of scope, defective procedure, non-arbitrability, fraud/corruption, or public policy.',
      appliesWhen: 'কোন কোন কারণে সালিসী রোয়েদাদ আদালত বাতিল করতে পারে জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মামলার রায় বা কেবল পরিমাণগত অসন্তোষ যা ধারা ৪৩-এর আওতাভুক্ত নয়।',
      forum: 'জেলা জজ আদালত / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['arb-42', 'arb-39'],
  },
  {
    id: 'arb-44',
    actId: 'act_arbitration_2001',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 44',
    title: {
      en: 'Execution of Arbitral Award as a Civil Court Decree',
      bn: 'দেওয়ানি আদালতের ডিক্রির ন্যায় সালিসী রোয়েদাদ কার্যকর (জারি মোকদ্দমা)',
    },
    keywords: [
      'enforcement arbitral award execution', 'arbitration award as decree', 'arbitration section 44',
      'সালিসী রোয়েদাদ কার্যকর', 'সালিস রায় ডিক্রি জারি', 'সালিস আইন ধারা ৪৪',
    ],
    plainExplanation: {
      en: 'Once the 60-day challenge window under s.42 expires or a setting-aside application is rejected, the domestic arbitral award is enforced by the Civil Court under the Code of Civil Procedure exactly as if it were a decree of that Court.',
      bn: 'ধারা ৪৪ অনুযায়ী ধারা ৪২-এর অধীন ৬০ দিনের সময়সীমা অতিক্রান্ত হলে বা বাতিলের আবেদন নামঞ্জুর হলে দেওয়ানি কার্যবিধি অনুযায়ী আদালত ওই সালিসী রোয়েদাদকে নিজের ডিক্রি গণ্য করে কার্যকর (জারি) করবে।',
    },
    caution: {
      en: 'Foreign arbitral awards are separately recognized and enforced under s.45–46.',
      bn: 'বিদেশি সালিসী রোয়েদাদ স্বীকৃতি ও বাস্তবায়নের ক্ষেত্রে ধারা ৪৫ ও ৪৬ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'সালিস আইন ধারা ৪৪: রোয়েদাদ বাতিলের ৬০ দিনের মেয়াদ শেষ হলে বা আবেদন খারিজ হলে দেওয়ানি কার্যবিধি অনুযায়ী সালিসী রোয়েদাদ সরাসরি আদালতের ডিক্রি হিসেবে কার্যকর (জারি) করা যাবে।',
      coreRuleEn: 'Arbitration Act 2001 s.44: Once 60-day challenge expires or fails, the award is enforced by the Court under CPC as if it were a decree of that Court.',
      appliesWhen: 'প্রতিপক্ষ সালিসী রায় অনুযায়ী টাকা বা সম্পত্তি না দিলে কীভাবে আদালতের মাধ্যমে কার্যকর করানো যায় জানতে চাইলে।',
      doesNotApplyWhen: '৬০ দিনের বাতিল আবেদনের সময় এখনো চলমান থাকলে বা বিদেশি রোয়েদাদ (ধারা ৪৫)।',
      forum: 'দেওয়ানি আদালত (যে জেলার অধিক্ষেত্রে রোয়েদাদ প্রদত্ত হয়েছে)',
    },
    relatedProvisions: ['arb-39', 'arb-42', 'cpc-151'],
  },

  // ======================== 7. Companies Act, 1994 ========================
  {
    id: 'comp-5',
    actId: 'act_companies_1994',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 5',
    title: {
      en: 'Formation of Public (7+) & Private (2+) Companies and Types of Limited Liability',
      bn: 'পাবলিক ও প্রাইভেট লিমিটেড কোম্পানি গঠনের ন্যূনতম সদস্য ও সীমিতদায়ের ধরন',
    },
    keywords: [
      'company formation bangladesh', 'private limited minimum members 2', 'public company 7 members',
      'কোম্পানি গঠন পদ্ধতি', 'কোম্পানি আইন ধারা ৫', 'লিমিটেড কোম্পানি সদস্য সংখ্যা',
    ],
    plainExplanation: {
      en: 'Allows 7 or more persons to form a public company and 2 or more persons to form a private company for any lawful purpose by subscribing to the Memorandum and registering — as a company limited by shares, limited by guarantee, or unlimited company. (See s.392B for single-person OPC).',
      bn: 'ধারা ৫ অনুযায়ী পাবলিক কোম্পানিতে কমপক্ষে ৭ জন এবং প্রাইভেট কোম্পানিতে কমপক্ষে ২ জন সদস্য সংঘস্মারকে স্বাক্ষর ও নিবন্ধন করে শেয়ার দ্বারা সীমিতদায়, গ্যারান্টি দ্বারা সীমিতদায় বা অসীমিতদায় কোম্পানি গঠন করতে পারেন। (এক ব্যক্তির জন্য ধারা ৩৯২খ-তে OPC রয়েছে)।',
    },
    caution: {
      en: 'Under Companies Act definitions, a private limited company restricts share transfers and caps members at 50 (excluding employees), whereas s.392B governs 1-member OPCs.',
      bn: 'প্রাইভেট লিমিটেড কোম্পানিতে সর্বোচ্চ সদস্য সংখ্যা ৫০ জন (কর্মচারী বাদে); আর ১ জন উদ্যোক্তার জন্য ধারা ৩৯২খ-এর OPC প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ১৯৯৪ ধারা ৫: পাবলিক কোম্পানিতে ৭+ জন এবং প্রাইভেট কোম্পানিতে ২+ জন সদস্য নিয়ে সংঘস্মারক নিবন্ধনের মাধ্যমে শেয়ার/গ্যারান্টি সীমিতদায় কোম্পানি গঠন করা যায়।',
      coreRuleEn: 'Companies Act 1994 s.5: Seven+ persons (public) or 2+ persons (private) may incorporate a limited-by-shares, limited-by-guarantee, or unlimited company by registering a Memorandum.',
      appliesWhen: 'বাংলাদেশে প্রাইভেট বা পাবলিক লিমিটেড কোম্পানি খুলতে ন্যূনতম কতজন সদস্য লাগে জানতে চাইলে।',
      doesNotApplyWhen: '১ ব্যক্তির কোম্পানি (ধারা ৩৯২খ) বা অংশীদারি ব্যবসা (Partnership Act 1932)।',
      forum: 'যৌথমূলধন কোম্পানি ও ফার্মসমূহের নিবন্ধক (RJSC)',
    },
    relatedProvisions: ['comp-24', 'comp-392b', 'comp-90'],
  },
  {
    id: 'comp-11',
    actId: 'act_companies_1994',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 11',
    title: {
      en: 'Restrictions on Identical/Deceptively Similar Company Names & Name Change Procedure',
      bn: 'কোম্পানির নাম নিবন্ধনে সাদৃশ্য নিষেধ ও নাম পরিবর্তনের নিয়ম',
    },
    keywords: [
      'company name change bangladesh', 'similar company name rjsc', 'companies act section 11',
      'কোম্পানির নাম পরিবর্তন', 'একই নামে আরেকটি কোম্পানি', 'কোম্পানি আইন ধারা ১১',
    ],
    plainExplanation: {
      en: 'Bars registering a company with a name identical or deceptively similar to an existing registered company (unless the existing one is being wound up and consents). If inadvertently registered similarly, RJSC can order a name change within 120 days; RJSC must also answer name-availability inquiries within 30 days.',
      bn: 'ধারা ১১ অনুযায়ী বিদ্যমান কোনো কোম্পানির নামের সাথে হুবহু বা প্রতারণামূলক সাদৃশ্যপূর্ণ নামে নতুন কোম্পানি নিবন্ধন করা যাবে না। ভুলবশত নিবন্ধিত হলে নিবন্ধকের নির্দেশে ১২০ দিনের মধ্যে নাম বদলাতে হবে; আর নামের প্রাপ্যতার আবেদন ৩০ দিনের মধ্যে নিবন্ধক জানাবেন।',
    },
    caution: {
      en: 'Name change requires special resolution and Registrar approval, and does not affect prior rights, obligations, or pending lawsuits of the company.',
      bn: 'নাম পরিবর্তন করলে কোম্পানির পূর্বের দায়-দেনা, চুক্তি বা চলমান মামলা ক্ষুণ্ন হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ১১: বিদ্যমান কোম্পানির মতো বা বিভ্রান্তিকর একই নামে কোম্পানি নিবন্ধন নিষিদ্ধ; ভুলবশত হলে ১২০ দিনে পরিবর্তন করতে হবে এবং নাম যাচাইয়ের তথ্য ৩০ দিনে পাওয়া যাবে।',
      coreRuleEn: 'Companies Act 1994 s.11: Bars identical or deceptively similar company names; inadvertent registration requires change within 120 days, and name clearance takes up to 30 days.',
      appliesWhen: 'নতুন কোম্পানির নাম যাচাই, কোম্পানির নাম পরিবর্তন বা একই নামে প্রতারণামূলক কোম্পানি রেজিস্ট্রির আপত্তি নিয়ে।',
      doesNotApplyWhen: 'ট্রেডমার্ক লঙ্ঘন মামলা (যা Trademarks Act 2009-এর আওতায়)।',
      forum: 'যৌথমূলধন কোম্পানি ও ফার্মসমূহের নিবন্ধক (RJSC)',
    },
    relatedProvisions: ['comp-5', 'comp-24'],
  },
  {
    id: 'comp-24',
    actId: 'act_companies_1994',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 24',
    title: {
      en: 'Effect of Registration: Separate Legal Personality & Perpetual Succession',
      bn: 'কোম্পানি নিবন্ধনের ফলাফল — পৃথক আইনি সত্তা ও চিরস্থায়ী উত্তরাধিকার',
    },
    keywords: [
      'certificate of incorporation bangladesh', 'separate legal entity company', 'companies act section 24',
      'কোম্পানির নিগমিতকরণ প্রত্যয়নপত্র', 'পৃথক আইনি সত্তা', 'কোম্পানি আইন ধারা ২৪',
    ],
    plainExplanation: {
      en: 'Upon registering the Memorandum, the Registrar issues a Certificate of Incorporation, creating a separate corporate legal body with perpetual succession distinct from its individual shareholders, with member liability governed on winding up.',
      bn: 'ধারা ২৪ অনুযায়ী সংঘস্মারক নিবন্ধনের পর আরজেএসসি নিগমিতকরণ প্রত্যয়নপত্র (Certificate of Incorporation) প্রদান করলে সদস্যদের থেকে পৃথক চিরস্থায়ী আইনি সত্তাসম্পন্ন কোম্পানি গঠিত হয়।',
    },
    caution: {
      en: 'Under Bangladesh corporate law, personal liability of shareholders is generally limited to unpaid share value unless the corporate veil is pierced for fraud or statutory breach.',
      bn: 'সাধারণত কোম্পানির ঋণের দায় শেয়ারহোল্ডারদের অপরিশোধিত শেয়ারের মূল্যে সীমাবদ্ধ থাকে, ব্যক্তিগত সম্পত্তি নয় (প্রতারণা বাদে)।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ২৪: Certificate of Incorporation ইস্যুর তারিখ থেকে কোম্পানি সদস্যদের থেকে সম্পূর্ণ পৃথক আইনি সত্তা ও চিরস্থায়ী উত্তরাধিকার লাভ করে।',
      coreRuleEn: 'Companies Act 1994 s.24: Certificate of Incorporation constitutes subscribers as a body corporate with separate legal personality and perpetual succession.',
      appliesWhen: 'কোম্পানির নিবন্ধন সনদ ও মালিকের থেকে কোম্পানির পৃথক আইনি দায় সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'একক মালিকানা (Sole Proprietorship) বা অনিবন্ধিত অংশীদারি ব্যবসা যেখানে মালিক ব্যক্তিগতভাবে দায়ী।',
      forum: 'আরজেএসসি / হাইকোর্ট কোম্পানি বেঞ্চ',
    },
    relatedProvisions: ['comp-5', 'comp-392b'],
  },
  {
    id: 'comp-81',
    actId: 'act_companies_1994',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 81',
    title: {
      en: 'Mandatory Annual General Meeting (AGM) Every Calendar Year (Max 15-Month Gap)',
      bn: 'প্রতি বছর বার্ষিক সাধারণ সভা (AGM) বাধ্যতামূলক (সর্বোচ্চ ১৫ মাসের ব্যবধান)',
    },
    keywords: [
      'agm deadline bangladesh', 'annual general meeting 15 months', 'company fails to hold agm',
      'বার্ষিক সাধারণ সভা এজিএম', 'এজিএম না করলে করণীয়', 'কোম্পানি আইন ধারা ৮১',
    ],
    plainExplanation: {
      en: 'Requires every company to hold an AGM each calendar year with no more than 15 months between AGMs (first AGM within 18 months of incorporation; 30-day window to seek Registrar extension). If a company defaults, any member may apply to the High Court Division to call or direct an AGM.',
      bn: 'ধারা ৮১ অনুযায়ী প্রতিটি কোম্পানিকে প্রতি পঞ্জিকা-বর্ষে এজিএম করতে হবে এবং দুটি এজিএমের ব্যবধান ১৫ মাসের বেশি হবে না (প্রথম এজিএম নিবন্ধনের ১৮ মাসের মধ্যে)। ব্যর্থ হলে যেকোনো শেয়ারহোল্ডার হাইকোর্টে আবেদন করে এজিএম আহ্বানের আদেশ নিতে পারেন।',
    },
    caution: {
      en: 'Wait too long and default fines under s.82 attach to the company and responsible officers.',
      bn: 'নির্ধারিত সময়ে এজিএম না করলে ধারা ৮২ অনুযায়ী কোম্পানি ও কর্মকর্তাদের ওপর জরিমানা আরোপ হয়।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ৮১: প্রতি বছর এজিএম করতে হবে (দুটি সভার ব্যবধান ১৫ মাসের বেশি নয়; প্রথম এজিএম ১৮ মাসের মধ্যে)। ব্যর্থ হলে সদস্যদের আবেদনে আদালত এজিএম আহ্বান করতে পারেন।',
      coreRuleEn: 'Companies Act 1994 s.81: Company must hold an AGM each year (<=15 months gap; first AGM <=18 months). On default, any member can apply to High Court to call AGM.',
      appliesWhen: 'কোম্পানির বোর্ড বার্ষিক সাধারণ সভা (AGM) না ডাকলে বা সময়সীমা জানতে চাইলে।',
      doesNotApplyWhen: 'বিশেষ সাধারণ সভা বা ইজিএম (ধারা ৮৪) বা এক ব্যক্তি কোম্পানির সভা (ধারা ৩৯২চ)।',
      forum: 'হাইকোর্ট বিভাগ (কোম্পানি বেঞ্চ) / আরজেএসসি',
    },
    relatedProvisions: ['comp-90', 'comp-233'],
  },
  {
    id: 'comp-90',
    actId: 'act_companies_1994',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 90',
    title: {
      en: 'Minimum Number of Directors (3 Public, 2 Private; Must Be Natural Persons)',
      bn: 'পরিচালকদের ন্যূনতম সংখ্যা (পাবলিক ৩, প্রাইভেট ২ — কেবল প্রাকৃতিক ব্যক্তি)',
    },
    keywords: [
      'minimum directors private company bangladesh', 'director must be natural person', 'companies act section 90',
      'কোম্পানির পরিচালক সংখ্যা', 'পরিচালক যোগ্যতা', 'কোম্পানি আইন ধারা ৯০',
    ],
    plainExplanation: {
      en: 'Mandates at least 3 directors for every public company (and private subsidiaries of public companies), at least 2 directors for other private companies, and specifies that only a natural person (not another company/body corporate) may be appointed as a director.',
      bn: 'ধারা ৯০ অনুযায়ী পাবলিক কোম্পানি (ও তার অধীনস্থ প্রাইভেট কোম্পানি)-তে অন্তত ৩ জন পরিচালক এবং অন্যান্য প্রাইভেট কোম্পানিতে অন্তত ২ জন পরিচালক থাকতে হবে; এবং কেবল স্বাভাবিক ব্যক্তি (natural person)-ই পরিচালক নিযুক্ত হতে পারবেন।',
    },
    caution: {
      en: 'One Person Companies (OPC) under s.392E are governed by their special single-director provision.',
      bn: 'এক ব্যক্তি কোম্পানিতে (OPC) ধারা ৩৯২ঙ অনুযায়ী একমাত্র শেয়ারহোল্ডারই পরিচালক থাকেন।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ৯০: পাবলিক কোম্পানিতে অন্তত ৩ জন এবং প্রাইভেট কোম্পানিতে অন্তত ২ জন পরিচালক থাকতে হবে এবং কেবল মানুষ (natural person)-ই পরিচালক হতে পারেন।',
      coreRuleEn: 'Companies Act 1994 s.90: Minimum 3 directors for public companies and 2 for private companies; only natural persons can be appointed directors.',
      appliesWhen: 'কোম্পানিতে কতজন পরিচালক থাকা বাধ্যতামূলক বা কোনো প্রতিষ্ঠান পরিচালক হতে পারে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'এক ব্যক্তি কোম্পানি (OPC) বা এনজিও/ট্রাস্ট বোর্ড।',
      forum: 'আরজেএসসি / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['comp-5', 'comp-106', 'comp-392b'],
  },
  {
    id: 'comp-106',
    actId: 'act_companies_1994',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 106',
    title: {
      en: 'Removal of Shareholder-Director Before Expiry of Term by Extraordinary Resolution',
      bn: 'বিশেষ সিদ্ধান্তে (Extraordinary Resolution) পরিচালককে মেয়াদ পূর্তির আগে অপসারণ',
    },
    keywords: [
      'remove company director bangladesh', 'extraordinary resolution removal director', 'companies act section 106',
      'পরিচালক অপসারণ', 'ডিরেক্টর বাদ দেওয়ার নিয়ম', 'কোম্পানি আইন ধারা ১০৬',
    ],
    plainExplanation: {
      en: 'Empowers a company by extraordinary resolution to remove any shareholder-director before expiry of their term and appoint another shareholder by ordinary resolution for the remaining term; a removed director cannot be re-appointed by the Board.',
      bn: 'ধারা ১০৬ অনুযায়ী কোম্পানি অসাধারণ সিদ্ধান্ত (extraordinary resolution) গ্রহণ করে কোনো শেয়ারহোল্ডার পরিচালককে মেয়াদ শেষ হওয়ার আগেই অপসারণ করতে পারবে এবং সাধারণ সিদ্ধান্তে বাকি মেয়াদের জন্য নতুন পরিচালক নিয়োগ দিতে পারবে; বোর্ড উক্ত অপসারিত ব্যক্তিকে পুনর্নিয়োগ করতে পারবে না।',
    },
    caution: {
      en: 'Notice requirements and Articles of Association must also be strictly followed; arbitrary/unlawful exclusion of a shareholder-director can be challenged under s.233.',
      bn: 'সঠিক নোটিশ ছাড়া বা বেআইনিভাবে পরিচালককে বাদ দিলে সংক্ষুব্ধ ব্যক্তি ধারা ২৩৩ অনুযায়ী হাইকোর্টে প্রতিকার চাইতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ১০৬: কোম্পানি extraordinary resolution-এর মাধ্যমে মেয়াদের আগেই শেয়ারহোল্ডার পরিচালককে অপসারণ করতে পারে এবং বোর্ড তাঁকে পুনর্নিয়োগ করতে পারবে না।',
      coreRuleEn: 'Companies Act 1994 s.106: A company may remove a shareholder-director early by extraordinary resolution and replace via ordinary resolution; Board cannot re-appoint the removed director.',
      appliesWhen: 'কোম্পানির কোনো পরিচালককে মেয়াদ শেষ হওয়ার আগে কীভাবে অপসারণ করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'বিনা নোটিশে বা মাইনরিটি নিপীড়নের উদ্দেশ্যে অপসারণ (সেক্ষেত্রে ধারা ২৩৩ প্রযোজ্য)।',
      forum: 'কোম্পানির সাধারণ সভা / হাইকোর্ট বিভাগ (কোম্পানি বেঞ্চ)',
    },
    relatedProvisions: ['comp-90', 'comp-233'],
  },
  {
    id: 'comp-233',
    actId: 'act_companies_1994',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 233',
    title: {
      en: 'Protection of Minority Shareholders Against Oppression & Mismanagement (High Court Relief)',
      bn: 'সংখ্যালঘু শেয়ারহোল্ডারদের স্বার্থরক্ষা ও নির্যাতনের বিরুদ্ধে হাইকোর্টে প্রতিকার',
    },
    keywords: [
      'minority shareholder oppression bangladesh', 'companies act section 233', 'high court company bench',
      'সংখ্যালঘু শেয়ারহোল্ডার সুরক্ষা', 'কোম্পানি আইন ধারা ২৩৩', 'শেয়ারহোল্ডার বিরোধ',
    ],
    plainExplanation: {
      en: 'Allows qualifying minority shareholders or debenture holders (meeting s.195 threshold — e.g., 10% shares) to petition the High Court Division when company affairs or directors’ powers are exercised prejudicially or oppressively against minority interests, empowering the Court to regulate management, order share buyouts, or amend articles.',
      bn: 'ধারা ২৩৩ অনুযায়ী নির্ধারিত ন্যূনতম শেয়ারহোল্ডারগণ (ধারা ১৯৫-এর শর্তে যেমন ১০% শেয়ার) যদি দেখান যে কোম্পানির কার্যক্রম বা পরিচালকদের ক্ষমতা তাদের স্বার্থের পরিপন্থী বা বৈষম্যমূলকভাবে চালানো হচ্ছে, তবে হাইকোর্ট বিভাগে আবেদন করে পরিচালনা নিয়ন্ত্রণ, শেয়ার ক্রয়ের নির্দেশ বা সংঘবিধি সংশোধনের প্রতিকার পেতে পারেন।',
    },
    caution: {
      en: 'Shareholder threshold under s.195 (generally not less than 1/10th of issued share capital in share companies) must be satisfied to maintain a s.233 petition.',
      bn: 'ধারা ২৩৩-এর আবেদন গ্রহণযোগ্য হতে ধারা ১৯৫ অনুযায়ী ন্যূনতম শেয়ার মালিকানার শর্ত (যেমন ইস্যুকৃত শেয়ারের এক-দশমাংশ) পূরণ থাকতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ২৩৩: সংখ্যাগুরু পরিচালক/শেয়ারহোল্ডারদের বৈষম্যমূলক বা ক্ষতিকর আচরণের বিরুদ্ধে ধারা ১৯৫-এর শর্ত পূরণকারী সংখ্যালঘু শেয়ারহোল্ডারগণ হাইকোর্ট কোম্পানি বেঞ্চে প্রতিকার চাইতে পারেন।',
      coreRuleEn: 'Companies Act 1994 s.233: Qualifying minority shareholders (meeting s.195 threshold) may petition High Court Division against prejudicial or oppressive management for protective orders.',
      appliesWhen: 'কোম্পানিতে সংখ্যালঘু শেয়ারহোল্ডারদের মুনাফা বঞ্চিত, সভা থেকে বাদ বা নির্যাতন করলে আদালতে প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যবসায়িক অংশীদারিত্ব (Partnership Act) বা সাধারণ ঋণ আদায় মামলা।',
      forum: 'হাইকোর্ট বিভাগ (কোম্পানি বেঞ্চ)',
    },
    relatedProvisions: ['comp-106', 'comp-241', 'comp-81'],
  },
  {
    id: 'comp-241',
    actId: 'act_companies_1994',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 241',
    title: {
      en: 'Grounds for Compulsory Winding Up of a Company by the High Court',
      bn: 'আদালত কর্তৃক কোম্পানির বাধ্যতামূলক অবলুপ্তির (Winding Up) কারণসমূহ',
    },
    keywords: [
      'winding up company bangladesh', 'compulsory liquidation grounds', 'companies act section 241',
      'কোম্পানি অবলুপ্তি', 'কোম্পানি বন্ধ করার নিয়ম', 'কোম্পানি আইন ধারা ২৪১',
    ],
    plainExplanation: {
      en: 'Lists 6 statutory grounds for compulsory winding up by the Court: (a) special resolution, (b) default in statutory meeting/report, (c) failing to commence business within 1 year or suspending for 1 year, (d) members falling below 2 (private) or 7 (public), (e) inability to pay debts, or (f) Court opinion that winding up is just and equitable.',
      bn: 'ধারা ২৪১ অনুযায়ী ৬টি কারণে আদালত কোম্পানি অবলুপ্তি ঘটাতে পারে: বিশেষ সিদ্ধান্ত গ্রহণ, সংবিধিবদ্ধ প্রতিবেদন/সভায় ব্যর্থতা, ১ বছর ব্যবসা শুরু না করা বা বন্ধ থাকা, সদস্য প্রাইভেটে ২ বা পাবলিকে ৭-এর নিচে নামা, ঋণ পরিশোধে অক্ষমতা, বা আদালতের মতে অবলুপ্তি ন্যায়সংগত হলে।',
    },
    caution: {
      en: 'Before winding up on inability to pay debts, a statutory demand notice under s.242 (demanding >=5,000 BDT unpaid for 3 weeks) is usually required.',
      bn: 'ঋণ পরিশোধে ব্যর্থতার কারণে অবলুপ্তির আবেদনের পূর্বে ধারা ২৪২ অনুযায়ী ৩ সপ্তাহের আইনি নোটিশ দেওয়া প্রয়োজন হয়।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ২৪১: বিশেষ সিদ্ধান্ত, ১ বছর ব্যবসা বন্ধ, সদস্য সীমার নিচে নামা, ঋণ পরিশোধে অক্ষমতা বা ন্যায়সংগত কারণে হাইকোর্ট কোম্পানি অবলুপ্তি (Winding Up) ঘটাতে পারেন।',
      coreRuleEn: 'Companies Act 1994 s.241: Lists 6 grounds for High Court compulsory winding up (special resolution, 1-yr dormancy, member floor breach, inability to pay debts, just & equitable).',
      appliesWhen: 'কোম্পানি ঋণ পরিশোধ না করলে বা অচল হয়ে গেলে কীভাবে আদালত কর্তৃক অবলুপ্তি হয় জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত দেউলিয়াত্ব (Bankruptcy Act 1997) বা স্বেচ্ছায় OPC অবলুপ্তি।',
      forum: 'হাইকোর্ট বিভাগ (কোম্পানি বেঞ্চ)',
    },
    relatedProvisions: ['comp-233', 'comp-81'],
  },
  {
    id: 'comp-392b',
    actId: 'act_companies_1994',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 392B',
    title: {
      en: 'Formation of One Person Company (OPC) & Mandatory Nominee Consent (2020 Amendment)',
      bn: 'এক ব্যক্তি কোম্পানি (OPC) গঠন ও বাধ্যতামূলক মনোনীত ব্যক্তির (Nominee) নিয়ম',
    },
    keywords: [
      'one person company bangladesh', 'opc registration companies act 392b', 'opc nominee',
      'এক ব্যক্তি কোম্পানি ওপিসি', 'কোম্পানি আইন ধারা ৩৯২খ', 'একা কোম্পানি রেজিস্ট্রেশন',
    ],
    plainExplanation: {
      en: 'Inserted in 2020: allows a single natural person to form a One Person Company (OPC) with limited liability for any lawful purpose. One natural person may form only ONE OPC, and the Memorandum must name a nominee (with written consent) who succeeds as shareholder upon the sole member’s death or incapacity.',
      bn: '২০২০ সংশোধনী ধারা ৩৯২খ অনুযায়ী একজন স্বাভাবিক ব্যক্তি একাই সীমিতদায় "এক ব্যক্তি কোম্পানি (OPC)" গঠন করতে পারবেন। তবে একজন ব্যক্তি কেবল একটি OPC গঠন করতে পারবেন এবং স্মারকে লিখিত সম্মতিসহ একজন মনোনীত ব্যক্তি (Nominee)-র নাম উল্লেখ করতে হবে।',
    },
    caution: {
      en: 'Paid-up/authorized capital ceilings apply to OPCs under s.392C; an entity/company cannot form an OPC, only a natural person.',
      bn: 'কেবল স্বাভাবিক ব্যক্তি (natural person) ওপিসি গঠন করতে পারেন এবং ধারা ৩৯২গ-তে নির্ধারিত মূলধন সীমা প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'কোম্পানি আইন ধারা ৩৯২খ: একজন স্বাভাবিক ব্যক্তি কেবল একটি "এক ব্যক্তি কোম্পানি (OPC)" গঠন করতে পারবেন এবং স্মারকে লিখিত সম্মতিসহ একজন নমিনির নাম উল্লেখ বাধ্যতামূলক।',
      coreRuleEn: 'Companies Act 1994 s.392B: One natural person may form only one One Person Company (OPC) and must designate a consenting nominee in the Memorandum.',
      appliesWhen: 'অংশীদার ছাড়া একা কীভাবে লিমিটেড কোম্পানি (OPC) গঠন করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'একাধিক মালিকের প্রাইভেট/পাবলিক কোম্পানি (ধারা ৫) বা প্রোপ্রাইটরশিপ ট্রেড লাইসেন্স।',
      forum: 'যৌথমূলধন কোম্পানি ও ফার্মসমূহের নিবন্ধক (RJSC)',
    },
    relatedProvisions: ['comp-5', 'comp-24', 'comp-90'],
  },

  // ======================== 8. Building Construction Act, 1952 ========================
  {
    id: 'bldg-3',
    actId: 'act_building_construction_1952',
    categories: ['land', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 3',
    title: {
      en: 'Mandatory Prior Plan Sanction for Building Construction/Alteration (Valid 3 Years)',
      bn: 'ইমারত নির্মাণ/সম্প্রসারণে পূর্বানুমোদন (নকশা পাস) বাধ্যতামূলক — মেয়াদ ৩ বছর',
    },
    keywords: [
      'building plan approval rajuk', 'building construction act section 3', 'sanction valid 3 years',
      'ভবন নির্মাণের নকশা অনুমোদন', 'ইমারত নির্মাণ আইন ধারা ৩', 'রাজউক নকশা অনুমোদন',
    ],
    plainExplanation: {
      en: 'Prohibits constructing, reconstructing, adding to, or altering any building (or excavating a tank) without prior written sanction from the Authorised Officer (RAJUK, CDA, KDA, RDA, Pourashava, etc.). Sanction remains valid for 3 years from issue, excluding normal repairs to existing buildings.',
      bn: 'ধারা ৩ অনুযায়ী অনুমোদিত কর্মকর্তার (যেমন রাজউক/সিডিএ/পৌরসভা) পূর্বানুমোদন (নকশা পাস) ছাড়া ভবন নির্মাণ, পুনর্নির্মাণ, সম্প্রসারণ বা পরিবর্তন করা নিষিদ্ধ। এই অনুমোদন ৩ বছর পর্যন্ত কার্যকর থাকে (সাধারণ মেরামত এর ব্যতিক্রম)।',
    },
    caution: {
      en: 'Building without plan approval or deviating from approved design triggers demolition notices under s.3B and up to 7 years criminal penalty under s.12.',
      bn: 'নকশা অনুমোদন ছাড়া বা নকশার ব্যত্যয় ঘটিয়ে ভবন তুললে ধারা ৩বি অনুযায়ী ভাঙার নোটিশ ও ধারা ১২-তে ৭ বছর পর্যন্ত শাস্তি হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'ইমারত নির্মাণ আইন ১৯৫২ ধারা ৩: অনুমোদিত কর্মকর্তার পূর্বানুমোদন (নকশা পাস) ছাড়া ভবন নির্মাণ/পরিবর্তন নিষিদ্ধ; নকশা অনুমোদনের মেয়াদ ৩ বছর (সাধারণ মেরামত ব্যতীত)।',
      coreRuleEn: 'Building Construction Act 1952 s.3: Prior Authorised Officer sanction is mandatory for constructing/altering any building; sanction is valid for 3 years (normal repairs exempt).',
      appliesWhen: 'বাড়ি বা ভবন নির্মাণে নকশা অনুমোদন বাধ্যতামূলক কি না ও অনুমোদনের মেয়াদ জানতে চাইলে।',
      doesNotApplyWhen: 'বিদ্যমান ভবনের স্বাভাবিক রক্ষণাবেক্ষণ বা মেরামত কাজ।',
      forum: 'অনুমোদিত কর্মকর্তা (রাজউক / সিডিএ / কেডিএ / আরডিএ / পৌরসভা)',
    },
    relatedProvisions: ['bldg-3b', 'bldg-12', 'bldg-18a'],
  },
  {
    id: 'bldg-3a',
    actId: 'act_building_construction_1952',
    categories: ['land', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 3A',
    title: {
      en: 'Ban on Using Residential/Approved Building for Unauthorized Commercial/Other Purpose',
      bn: 'অনুমোদিত শ্রেণি বহির্ভূত (আবাসিক ভবনে অননুমোদিত বাণিজ্যিক) ব্যবহার নিষিদ্ধ',
    },
    keywords: [
      'commercial use of residential building', 'improper use building bangladesh', 'building act 3a',
      'আবাসিক ভবনে বাণিজ্যিক ব্যবহার', 'মাস্টার প্ল্যান লঙ্ঘন', 'ইমারত নির্মাণ আইন ধারা ৩এ',
    ],
    plainExplanation: {
      en: 'Prohibits any owner or occupier from using a building for a purpose different from what was sanctioned without prior permission. Where land/building use violates the Master Plan, the Authorised Officer may give 6 months notice to discontinue the use or 12 months notice to remove the building.',
      bn: 'ধারা ৩এ অনুযায়ী ভবনের অনুমোদিত ব্যবহারের উদ্দেশ্য (যেমন আবাসিক) পরিবর্তন করে পূর্বানুমতি ছাড়া বাণিজ্যিক বা অন্য কাজে ব্যবহার নিষিদ্ধ। মাস্টার প্ল্যান লঙ্ঘন হলে ব্যবহার বন্ধে ৬ মাস এবং ভবন অপসারণে ১২ মাসের নোটিশ দিয়ে নির্দেশ দেওয়া যায়।',
    },
    caution: {
      en: 'Mixed residential-commercial use is specifically assessed against Master Plan character and whether it constitutes a neighbourhood nuisance.',
      bn: 'মাস্টার প্ল্যান ও পাড়া-প্রতিবেশীর উপদ্রবের বিষয়টি বিবেচনায় নিয়েই অনুমোদনের শর্ত যাচাই করা হয়।',
    },
    modelDigest: {
      coreRuleBn: 'ইমারত নির্মাণ আইন ধারা ৩এ: পূর্বানুমতি ছাড়া নকশায় উল্লিখিত উদ্দেশ্য (যেমন আবাসিক) ভেঙে অন্য কাজে ভবন ব্যবহার নিষিদ্ধ; লঙ্ঘনে ৬ মাসের নোটিশে ব্যবহার বন্ধের নির্দেশ দেওয়া যায়।',
      coreRuleEn: 'Building Construction Act 1952 s.3A: Prohibits using a building for an unsanctioned purpose; non-conforming Master Plan use faces 6-month discontinuance or 12-month removal order.',
      appliesWhen: 'আবাসিক অনুমোদিত ফ্ল্যাট বা বাড়িতে অনুমোদন ছাড়া বাণিজ্যিক অফিস/কারখানা করলে আইনি অবস্থান জানতে চাইলে।',
      doesNotApplyWhen: 'যথাযথ কর্তৃপক্ষের অনুমোদিত বাণিজ্যিক বা মিশ্র-ব্যবহার ভবন।',
      forum: 'রাজউক / উন্নয়ন কর্তৃপক্ষ / পৌরসভা',
    },
    relatedProvisions: ['bldg-3', 'bldg-3b', 'bldg-15'],
  },
  {
    id: 'bldg-3b',
    actId: 'act_building_construction_1952',
    categories: ['land', 'threats'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 3B',
    title: {
      en: 'Show-Cause Notice (>=7 Days) & Demolition Order for Unauthorized Construction',
      bn: 'অননুমোদিত বা নকশা-বহির্ভূত ভবন ভাঙার নির্দেশ ও ন্যূনতম ৭ দিনের কারণ দর্শানোর নোটিশ',
    },
    keywords: [
      'demolition notice unauthorized building rajuk', 'show cause 7 days building', 'building act 3b',
      'অবৈধ ভবন ভাঙার নোটিশ', '৭ দিনের কারণ দর্শানো নোটিশ', 'ইমারত নির্মাণ আইন ধারা ৩বি',
    ],
    plainExplanation: {
      en: 'Where a building is constructed without s.3 sanction or in breach of its conditions, the Authorised Officer/Committee serves a show-cause notice giving at least 7 days to respond, and after hearing (if satisfied) may order the owner/occupier/person-in-charge to remove or dismantle the unauthorized structure within a fixed time.',
      bn: 'ধারা ৩বি অনুযায়ী নকশা অনুমোদন ছাড়া বা শর্ত ভেঙে ভবন নির্মিত হলে কর্তৃপক্ষ মালিক/দখলদারকে ন্যূনতম ৭ দিনের সময় দিয়ে কারণ দর্শানোর নোটিশ দেবেন এবং শুনানি শেষে নির্ধারিত সময়ের মধ্যে অবৈধ অংশ বা স্থাপনা ভেঙে ফেলার নির্দেশ দিতে পারবেন।',
    },
    caution: {
      en: 'Against a s.3B removal order, the aggrieved person may file an appeal within 30 days under s.15 (while also halting ongoing deviation immediately).',
      bn: 'ধারা ৩বি-এর আদেশে সংক্ষুব্ধ হলে আদেশের ৩০ দিনের মধ্যে ধারা ১৫ অনুযায়ী আপিল করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ইমারত নির্মাণ আইন ধারা ৩বি: নকশা ছাড়া বা শর্ত ভেঙে ভবন করলে কর্তৃপক্ষ ন্যূনতম ৭ দিনের শোকজ নোটিশ ও শুনানি দিয়ে অবৈধ স্থাপনা ভেঙে ফেলার নির্দেশ দিতে পারেন।',
      coreRuleEn: 'Building Construction Act 1952 s.3B: For unsanctioned or non-compliant construction, Authorised Officer serves >=7-day show-cause notice and may order removal/demolition.',
      appliesWhen: 'প্রতিবেশী নকশা ভেঙে/জায়গা না ছেড়ে বাড়ি তুললে বা রাজউক ভবন ভাঙার নোটিশ দিলে করণীয় জানতে চাইলে।',
      doesNotApplyWhen: 'সঠিকভাবে অনুমোদিত নকশা ও বিধি মেনে নির্মিত ভবন।',
      forum: 'রাজউক / অনুমোদিত কর্মকর্তা (আপিল: ধারা ১৫)',
    },
    relatedProvisions: ['bldg-3', 'bldg-12', 'bldg-15'],
  },
  {
    id: 'bldg-3c',
    actId: 'act_building_construction_1952',
    categories: ['land', 'threats'],
    primaryCategory: 'land',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 3C',
    title: {
      en: 'Prohibition on Cutting or Razing Hills Without Prior Sanction & Government Approval',
      bn: 'সরকারি অনুমোদন ছাড়া পাহাড় কাটা বা সমতল করা নিষিদ্ধ',
    },
    keywords: [
      'hill cutting ban bangladesh', 'razing hills building act 3c',
      'পাহাড় কাটা নিষিদ্ধ আইন', 'ইমারত নির্মাণ আইন ধারা ৩সি',
    ],
    plainExplanation: {
      en: 'Strictly prohibits cutting or razing any hill without prior written sanction of the Authorised Officer AND prior approval of the Government (granted only if it poses no serious damage to adjacent hills/land, landslides, silting, or environment).',
      bn: 'ধারা ৩সি অনুযায়ী অনুমোদিত কর্মকর্তা এবং সরকারের পূর্বানুমোদন ছাড়া কোনো পাহাড় কাটা বা সমতল করা কঠোরভাবে নিষিদ্ধ; পাশের জমি/পাহাড় বা পরিবেশের ক্ষতি না হওয়ার নিশ্চয়তা ছাড়া এই অনুমতি দেওয়া যাবে না।',
    },
    caution: {
      en: 'Hill cutting also triggers Environment Conservation Act 1995 (s.6B & s.15) criminal prosecution.',
      bn: 'পাহাড় কাটার ক্ষেত্রে পরিবেশ সংরক্ষণ আইন ১৯৯৫ (ধারা ৬খ ও ১৫) অনুযায়ীও পৃথক ফৌজদারি দণ্ড প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ইমারত নির্মাণ আইন ধারা ৩সি: অনুমোদিত কর্মকর্তা ও সরকারের পূর্বানুমোদন ব্যতীত কোনো পাহাড় কাটা বা সমতল করা নিষিদ্ধ।',
      coreRuleEn: 'Building Construction Act 1952 s.3C: Strictly prohibits cutting or razing any hill without prior Authorised Officer sanction and prior Government approval.',
      appliesWhen: 'পাহাড় কাটা বা পাহাড়ি জমিতে খননের বৈধতা ও নিষেধাজ্ঞা জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ সমতল ভূমিতে অনুমোদিত ভিত খনন।',
      forum: 'অনুমোদিত কর্মকর্তা / পরিবেশ অধিদপ্তর / ফৌজদারি আদালত',
    },
    relatedProvisions: ['bldg-12', 'env-6b'],
  },
  {
    id: 'bldg-12',
    actId: 'act_building_construction_1952',
    categories: ['land', 'threats'],
    primaryCategory: 'land',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 12',
    title: {
      en: 'Criminal Penalty: Up to 7 Years Jail or Min 50,000 BDT Fine for Unauthorized Building / BNBC Breach',
      bn: 'অননুমোদিত নির্মাণ ও বিল্ডিং কোড লঙ্ঘনে ৭ বছর জেল বা ন্যূনতম ৫০,০০০ টাকা জরিমানা',
    },
    keywords: [
      'illegal building construction punishment', 'bnbc violation penalty bangladesh', 'building act section 12',
      'অবৈধ ভবন নির্মাণের শাস্তি', 'বিল্ডিং কোড না মানলে সাজা', 'ইমারত নির্মাণ আইন ধারা ১২',
    ],
    plainExplanation: {
      en: 'Punishes constructing without s.3 sanction, disobeying s.3B removal orders, or designing/approving/building in violation of the Bangladesh National Building Code (BNBC) or rules with imprisonment up to 7 years, OR fine not less than 50,000 BDT, OR both, plus court-ordered demolition at the convicted person’s cost.',
      bn: 'ধারা ১২ অনুযায়ী অনুমোদন ছাড়া নির্মাণ, অপসারণ আদেশ অমান্য বা বিএনবিসি (BNBC) লঙ্ঘন করে ভবন নকশা/অনুমোদন/নির্মাণ করলে অনূর্ধ্ব ৭ বছর কারাদণ্ড বা ন্যূনতম ৫০,০০০ টাকা অর্থদণ্ড বা উভয় দণ্ড হতে পারে এবং দণ্ডিতের খরচে ভবন ভাঙার আদেশও আদালত দিতে পারেন।',
    },
    caution: {
      en: 'Both designers/engineers who design or approve non-BNBC plans and owners/builders implementing them face liability under s.12(1)(c)-(d).',
      bn: 'কেবল মালিক নয়, বিএনবিসি লঙ্ঘনকারী নকশাকার বা অনুমোদনকারীও ধারা ১২(১)(গ)-এর অধীনে দায়ী হতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'ইমারত নির্মাণ আইন ধারা ১২: অনুমোদনহীন নির্মাণ, অপসারণ আদেশ অমান্য বা বিএনবিসি লঙ্ঘনে ৭ বছর পর্যন্ত কারাদণ্ড বা ন্যূনতম ৫০ হাজার টাকা জরিমানা বা উভয় দণ্ড ও দোষীর খরচে স্থাপনা ভাঙা হতে পারে।',
      coreRuleEn: 'Building Construction Act 1952 s.12: Unsanctioned building, disobeying removal orders, or BNBC violations carry up to 7 years jail and/or fine >=50,000 BDT plus demolition at convict cost.',
      appliesWhen: 'অনুমোদন ছাড়া ভবন তৈরি, রাস্তার জায়গা দখল করে ভবন বা বিল্ডিং কোড লঙ্ঘনের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মেরামত বা কেবল চুক্তিগত বিল্ডার ডেলিভারি বিলম্ব (যার জন্য রিয়েল এস্টেট আইন ২০১০)।',
      forum: 'উপযুক্ত ম্যাজিস্ট্রেট / ফৌজদারি আদালত (ধারা ১৩ অনুযায়ী)',
    },
    relatedProvisions: ['bldg-3', 'bldg-3b', 'bldg-18a', 'real-estate-19'],
  },
  {
    id: 'bldg-15',
    actId: 'act_building_construction_1952',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 15',
    title: {
      en: '30-Day Appeal Against Building Sanction Refusal, Use Order or Demolition Direction',
      bn: 'নকশা প্রত্যাখ্যান, ব্যবহার পরিবর্তন বা স্থাপনা ভাঙার আদেশের বিরুদ্ধে ৩০ দিনে আপিল',
    },
    keywords: [
      'appeal demolition order rajuk 30 days', 'building construction act section 15',
      'ভবন ভাঙার নোটিশের বিরুদ্ধে আপিল', 'রাজউক আদেশের আপিল ৩০ দিন', 'ইমারত নির্মাণ আইন ধারা ১৫',
    ],
    plainExplanation: {
      en: 'Provides a 30-day appeal from the date of any order under s.3 (sanction), s.3A (use), s.3B (removal), s.3C/3D (hills), s.4, s.5, s.6, or s.9 to the prescribed appellate authority, whose decision is final and barred from Civil Court challenge.',
      bn: 'ধারা ১৫ অনুযায়ী ধারা ৩, ৩এ, ৩বি, ৩সি, ৪, ৫, ৬ বা ৯-এর যেকোনো আদেশের তারিখ থেকে ৩০ দিনের মধ্যে নির্ধারিত আপিল কর্তৃপক্ষের কাছে আপিল করা যাবে এবং সেই সিদ্ধান্ত চূড়ান্ত (দেওয়ানি আদালতে প্রশ্নবিদ্ধ করা যায় না)।',
    },
    caution: {
      en: 'Although s.15 bars ordinary Civil Courts, constitutional judicial review via High Court Writ (Art.102) remains available for jurisdictional or natural-justice errors.',
      bn: 'দেওয়ানি আদালতে মামলা বারিত থাকলেও এখতিয়ার বহির্ভূত বা ন্যায়বিচার পরিপন্থী আদেশে হাইকোর্টে রিট করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ইমারত নির্মাণ আইন ধারা ১৫: ভবন অনুমোদন, ব্যবহার বা অপসারণ আদেশের বিরুদ্ধে আদেশের তারিখ থেকে ৩০ দিনের মধ্যে নির্ধারিত আপিল কর্তৃপক্ষের নিকট আপিল করা যায়; সাধারণ দেওয়ানি আদালতে নয়।',
      coreRuleEn: 'Building Construction Act 1952 s.15: Appeal lies within 30 days to the prescribed authority against orders under ss.3–3D, 4–6, 9; Civil Court suits are barred.',
      appliesWhen: 'রাজউক বা কর্তৃপক্ষ নকশা বাতিল করলে বা ভবন ভাঙার আদেশ দিলে কত দিনে আপিল করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি দণ্ডাদেশের বিরুদ্ধে আপিল (যা ফৌজদারি কার্যবিধিতে পরিচালিত)।',
      forum: 'নির্ধারিত আপিল কর্তৃপক্ষ / হাইকোর্ট বিভাগ (রিট)',
    },
    relatedProvisions: ['bldg-3b', 'bldg-3a', 'constitution-102'],
  },
  {
    id: 'bldg-18a',
    actId: 'act_building_construction_1952',
    categories: ['land', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 18A',
    title: {
      en: 'Statutory Force of Bangladesh National Building Code (BNBC) — Structural, Fire & Safety',
      bn: 'বাংলাদেশ ন্যাশনাল বিল্ডিং কোড (BNBC)-এর আইনি ভিত্তি ও বাধ্যতামূলক নিরাপত্তা মান',
    },
    keywords: [
      'bnbc legal force bangladesh', 'bangladesh national building code 18a', 'fire safety structural design code',
      'বিল্ডিং কোড আইন', 'বিএনবিসি বাধ্যতামূলক', 'অগ্নিনিরাপত্তা ভবন আইন',
    ],
    plainExplanation: {
      en: 'Authorizes the Government by Gazette notification to promulgate the Bangladesh National Building Code (BNBC), covering general building controls, fire protection, materials, structural design, construction safety, building services, alterations, and administration — enforceable criminally under s.12.',
      bn: 'ধারা ১৮এ অনুযায়ী সরকারি গেজেটে জারিকৃত বাংলাদেশ ন্যাশনাল বিল্ডিং কোড (BNBC) ভবন নির্মাণ নিয়ন্ত্রণ, অগ্নিনিরাপত্তা, নির্মাণসামগ্রী, কাঠামোগত নকশা ও নির্মাণ সুরক্ষা নির্ধারণ করে, যা ভঙ্গ করলে ধারা ১২ অনুযায়ী শাস্তিযোগ্য অপরাধ হয়।',
    },
    caution: {
      en: 'Breaching BNBC fire safety or structural requirements exposes owners, developers, and designers to both criminal prosecution (s.12) and sanction cancellation (s.9).',
      bn: 'বিএনবিসি অমান্য করে অগ্নিনিরাপত্তা বা স্ট্রাকচারাল নিরাপত্তা না রাখলে নকশা বাতিল ও ৭ বছর পর্যন্ত দণ্ড হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'ইমারত নির্মাণ আইন ধারা ১৮এ: গেজেটে প্রণীত বাংলাদেশ ন্যাশনাল বিল্ডিং কোড (BNBC) অগ্নিনিরাপত্তা, নির্মাণ ও কাঠামো সুরক্ষার আইনি মানদণ্ড, যার লঙ্ঘন ধারা ১২-তে দণ্ডনীয়।',
      coreRuleEn: 'Building Construction Act 1952 s.18A: Grants statutory force to BNBC covering structural design, fire safety, materials, and construction safety; violations are punishable under s.12.',
      appliesWhen: 'ভবন নির্মাণে বিল্ডিং কোড (BNBC) বা অগ্নিনিরাপত্তা মানদণ্ডের আইনি বাধ্যবাধকতা জানতে চাইলে।',
      doesNotApplyWhen: 'শিল্প কারখানার শ্রমিক কল্যাণ শর্ত (যা শ্রম আইন ২০০৬ দ্বারাও নিয়ন্ত্রিত)।',
      forum: 'অনুমোদিত কর্মকর্তা (রাজউক/পৌরসভা) / ফায়ার সার্ভিস',
    },
    relatedProvisions: ['bldg-3', 'bldg-12', 'disability-34'],
  },

  // ======================== 9. Income Tax Act, 2023 (Consolidated up to Finance Act 2026) ========================
  {
    id: 'tax-166',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 166',
    title: {
      en: 'Who Must File an Annual Income Tax Return & Statutory Exemptions',
      bn: 'কাদের আয়কর রিটার্ন দাখিল করা বাধ্যতামূলক ও অব্যাহতিপ্রাপ্ত ক্ষেত্রসমূহ',
    },
    keywords: [
      'mandatory income tax return bangladesh', 'who must file tax return 2023', 'income tax section 166',
      'আয়কর রিটার্ন কাদের বাধ্যতামূলক', 'আয়কর আইন ধারা ১৬৬', 'টিন থাকলে কি রিটার্ন দিতে হয়',
    ],
    plainExplanation: {
      en: 'Mandates filing an annual income tax return where income exceeds the tax-free threshold, tax was assessed in any of the preceding 3 years, the person is a company/shareholder-director/firm/partner/executive/public servant or foreign entity with PE, enjoys tax exemptions, or is required to submit Proof of Submission of Return (PSR) under s.264 — with explicit exemptions in s.166(2) (e.g., Bangla-medium MPO/primary schools, public universities, non-resident individuals without PE).',
      bn: 'ধারা ১৬৬ অনুযায়ী করমুক্ত সীমার বেশি আয় থাকলে, বিগত ৩ বছরে কর নির্ধারিত হয়ে থাকলে, কোম্পানি/শেয়ারহোল্ডার পরিচালক/ফার্ম/ব্যবস্থাপক/গণকর্মচারী হলে, বা ধারা ২৬৪ অনুযায়ী রিটার্ন দাখিলের প্রমাণ (PSR) প্রয়োজন হলে আয়কর রিটার্ন দাখিল বাধ্যতামূলক। ধারা ১৬৬(২)-তে সরকারি বিশ্ববিদ্যালয়, এমপিওভুক্ত বাংলা মাধ্যম স্কুল ইত্যাদি অব্যাহতিপ্রাপ্ত।',
    },
    caution: {
      en: 'Having a TIN alone makes return filing mandatory if you fall under s.261/s.166 triggers or need any of the s.264 PSR services.',
      bn: 'টিআইএন থাকলেই এবং ধারা ২৬৪-এর কোনো সেবা নিলে জিরো/ন্যূনতম কর সহ হলেও রিটার্ন দাখিল বাধ্যতামূলক হয়ে যায়।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ২০২৩ ধারা ১৬৬: করমুক্ত সীমার বেশি আয়, গত ৩ বছরে কর নির্ধারণ, কোম্পানি/ফার্ম/পরিচালক/গণকর্মচারী পদ অথবা ধারা ২৬৪-এর পিএসআর প্রয়োজন হলে রিটার্ন দাখিল বাধ্যতামূলক।',
      coreRuleEn: 'Income Tax Act 2023 s.166: Mandatory return filing applies if income exceeds tax-free threshold, assessed in prior 3 yrs, company/director/executive/public servant, or needing s.264 PSR.',
      appliesWhen: 'কারা আয়কর রিটার্ন দাখিল করতে বাধ্য এবং কারা রিটার্ন দাখিল থেকে অব্যাহতিপ্রাপ্ত জানতে চাইলে।',
      doesNotApplyWhen: 'মূল্য সংযোজন কর বা ভ্যাট রিটার্ন (VAT & SD Act 2012)।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR) / উপকর কমিশনার (সার্কেল)',
    },
    relatedProvisions: ['tax-170', 'tax-261', 'tax-264'],
  },
  {
    id: 'tax-170',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 170',
    title: {
      en: 'Tax Return Filing Windows, 5% Early Filing Incentive & Late Surcharge Schedule (Finance Act 2026)',
      bn: 'রিটার্ন দাখিলের সময়সূচি, ৫% দ্রুত দাখিল প্রণোদনা ও বিলম্ব করের হার (অর্থ আইন ২০২৬)',
    },
    keywords: [
      'income tax return deadline bangladesh', '5 percent early tax return incentive 2026', 'late tax return penalty',
      'আয়কর রিটার্ন দাখিলের শেষ সময়', 'আয়কর রিটার্ন ৫ শতাংশ প্রণোদনা', 'বিলম্বে রিটার্ন দাখিল',
    ],
    plainExplanation: {
      en: 'As consolidated by Finance Act 2026: individual/HUF taxpayers receive a 5% tax incentive (capped at 25,000 BDT, whichever lower) for filing early between July 1 and September 30; Oct 1–Dec 31 has neither incentive nor extra charge; Jan 1–March 31 attracts 2% or 3,000 BDT extra tax (whichever higher); April 1–June 30 attracts 5% or 5,000 BDT extra tax (whichever higher). First-time filers may file until June 30 at normal rates; returning expatriates get 90 days.',
      bn: 'অর্থ আইন ২০২৬ দ্বারা হালনাগাদকৃত ধারা ১৭০ অনুযায়ী ব্যক্তি করদাতা: (১) ১ জুলাই–৩০ সেপ্টেম্বর রিটার্ন দিলে প্রদেয় করের ৫% (সর্বোচ্চ ২৫ হাজার টাকা) কর প্রণোদনা পাবেন; (২) ১ অক্টোবর–৩১ ডিসেম্বর কোনো অতিরিক্ত কর বা প্রণোদনা নেই; (৩) ১ জানুয়ারি–৩১ মার্চ ২% বা ন্যূনতম ৩ হাজার টাকা অতিরিক্ত কর; (৪) ১ এপ্রিল–৩০ জুন ৫% বা ন্যূনতম ৫ হাজার টাকা অতিরিক্ত কর। নতুন করদাতা ৩০ জুন পর্যন্ত স্বাভাবিক হারে ও বিদেশফেরত প্রবাসী দেশে ফেরার ৯০ দিনের মধ্যে দিতে পারবেন।',
    },
    caution: {
      en: 'Other taxpayers (companies etc.) follow s.170(2) deadlines after income year end, with 2% or min 25,000 BDT late charge.',
      bn: 'কোম্পানি ও অন্যান্য করদাতার জন্য উপ-ধারা (২)-এর সময়সীমা ও ২% বা ন্যূনতম ২৫ হাজার টাকা অতিরিক্ত কর প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ১৭০ (২০২৬ সংশোধিত): ব্যক্তি করদাতা ১ জুলাই–৩০ সেপ্টেম্বর রিটার্ন দিলে ৫% (সর্বোচ্চ ২৫ হাজার টাকা) প্রণোদনা; ১ অক্টো–৩১ ডিসে সাধারণ সময়; জানু–মার্চে ২%/৩ হাজার ও এপ্রি–জুনে ৫%/৫ হাজার টাকা অতিরিক্ত কর।',
      coreRuleEn: 'Income Tax Act 2023 s.170 (Finance Act 2026): Individual filers get 5% early incentive (max 25k) Jul 1–Sep 30; normal Oct 1–Dec 31; 2%/3k surcharge Jan–Mar; 5%/5k surcharge Apr–Jun.',
      appliesWhen: 'আয়কর রিটার্ন জমা দেওয়ার সময়সীমা, দ্রুত জমা দেওয়ার প্রণোদনা বা দেরিতে রিটার্ন দিলে কত অতিরিক্ত কর লাগে জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত বকেয়া জরিমানা মামলা (ধারা ২৬৬)।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR / e-Return) / উপকর কমিশনার',
    },
    relatedProvisions: ['tax-170a', 'tax-166', 'tax-266'],
  },
  {
    id: 'tax-170a',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'digital'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 170A',
    title: {
      en: 'Self-Assessment Filing Mode & Automated Tax Refund for Individuals (Finance Act 2026)',
      bn: 'স্বনির্ধারণী পদ্ধতিতে রিটার্ন দাখিল ও ব্যক্তির জন্য স্বয়ংক্রিয় কর প্রত্যর্পণ (রিফান্ড)',
    },
    keywords: [
      'automated tax refund bangladesh', 'income tax 170a', 'individual self assessment',
      'আয়কর রিফান্ড স্বয়ংক্রিয়', 'আয়কর আইন ধারা ১৭০ক',
    ],
    plainExplanation: {
      en: 'Inserted by Finance Act 2026 (effective 1 July 2026): requires all individual taxpayers to file under universal self-assessment (s.180). For individuals having income strictly from employment, financial assets, and agriculture whose self-assessment return shows a tax refund, automated refund processing applies under s.215.',
      bn: 'অর্থ আইন ২০২৬ দ্বারা সন্নিবেশিত ধারা ১৭০ক (১ জুলাই ২০২৬ থেকে কার্যকর): সকল স্বাভাবিক ব্যক্তি করদাতা ধারা ১৮০-তে স্বনির্ধারণী পদ্ধতিতে রিটার্ন দেবেন এবং শুধু চাকরি, আর্থিক পরিসম্পদ ও কৃষি আয়ের ব্যক্তি করদাতার রিটার্নে রিফান্ড এলে স্বয়ংক্রিয়ভাবে প্রত্যর্পণ (automated refund) প্রদান করা হবে।',
    },
    caution: {
      en: 'For other taxpayers or business returns showing a tax refund, the return automatically moves to normal Deputy Commissioner assessment under s.183.',
      bn: 'ব্যবসায়িক বা অন্যান্য করদাতার রিটার্নে রিফান্ড দেখানো হলে তা স্বয়ংক্রিয়ভাবে ধারা ১৮৩-তে কর নির্ধারণের জন্য বিবেচিত হয়।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ১৭০ক (২০২৬): স্বাভাবিক ব্যক্তি করদাতা স্বনির্ধারণী পদ্ধতিতে রিটার্ন দেবেন; শুধু চাকরি, আর্থিক পরিসম্পদ ও কৃষি আয়ে রিটার্নে রিফান্ড এলে স্বয়ংক্রিয় রিফান্ড পাবেন।',
      coreRuleEn: 'Income Tax Act 2023 s.170A (2026): Individual taxpayers file under s.180 self-assessment; individuals with salary/financial/agricultural income receive automated refunds when eligible.',
      appliesWhen: 'স্বাভাবিক ব্যক্তি করদাতার অতিরিক্ত কাটা উৎসে কর বা রিফান্ড কীভাবে ফেরত পাওয়া যাবে জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যবসা আয় বা কোম্পানি রিফান্ড (যা ধারা ১৮৩ নিয়মিত অ্যাসেসমেন্টে যায়)।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR) / উপকর কমিশনার',
    },
    relatedProvisions: ['tax-180', 'tax-170'],
  },
  {
    id: 'tax-180',
    actId: 'act_income_tax_2023',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 180',
    title: {
      en: 'Universal Self-Assessment & Procedure for Filing a Revised Tax Return',
      bn: 'স্বনির্ধারণী পদ্ধতিতে (Self-Assessment) কর নির্ধারণ ও সংশোধিত রিটার্ন দাখিল',
    },
    keywords: [
      'self assessment income tax bangladesh', 'revised tax return bangladesh', 'income tax section 180',
      'স্বনির্ধারণী কর নির্ধারণ', 'সংশোধিত রিটার্ন', 'আয়কর আইন ধারা ১৮০',
    ],
    plainExplanation: {
      en: 'Provides that a return filed complying with s.169 and tax payment under s.173 completes assessment automatically under Self-Assessment. If the taxpayer later spots an error in declared income, credit, or tax paid, they may file a Revised Return with written reasons — subject to statutory time/audit bars in s.180(3).',
      bn: 'ধারা ১৮০ অনুযায়ী ধারা ১৬৯ ও কর পরিশোধের ধারা ১৭৩ মেনে রিটার্ন দাখিল করলে তা স্বয়ংক্রিয়ভাবে স্বনির্ধারণী পদ্ধতিতে (Self-Assessment) নিষ্পন্ন হয়। পরে আয় বা কর হিসাবে ভুল ধরা পড়লে লিখিত কারণ উল্লেখ করে সংশোধিত রিটার্ন (Revised Return) দাখিল করা যায় (উপ-ধারা ৩-এর সীমা সাপেক্ষে)।',
    },
    caution: {
      en: 'Revised returns generally cannot be filed after audit selection/notices or outside the statutory 180-day window without triggering special restrictions under s.180(3).',
      bn: 'অডিটের জন্য নির্বাচিত হওয়ার পর বা নির্ধারিত সময়সীমা পার হয়ে গেলে সংশোধিত রিটার্ন দাখিল করা যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ১৮০: বিধি ও কর পরিশোধ মেনে রিটার্ন দিলে স্বয়ংক্রিয়ভাবে স্বনির্ধারণী কর নির্ধারণ সম্পন্ন হয়; পরবর্তীতে ভুল ধরা পড়লে শর্ত সাপেক্ষে সংশোধিত রিটার্ন দাখিল করা যায়।',
      coreRuleEn: 'Income Tax Act 2023 s.180: Compliant filing and tax payment completes assessment via Self-Assessment; taxpayers may file a Revised Return with reasons subject to s.180(3) bars.',
      appliesWhen: 'রিটার্নে ভুল তথ্য দিলে বা কর কম/বেশি হিসাব করলে সংশোধিত রিটার্ন দেওয়া যাবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'অডিট বা কর ফাঁকির কার্যধারা শুরু হয়ে যাওয়ার পরবর্তী পর্যায়।',
      forum: 'জাতীয় রাজস্ব বোর্ড (e-Return) / উপকর কমিশনার',
    },
    relatedProvisions: ['tax-170a', 'tax-170'],
  },
  {
    id: 'tax-261',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 261',
    title: {
      en: 'Taxpayer Registration & Electronic TIN (e-TIN) Assignment',
      bn: 'করদাতা নিবন্ধন ও করদাতা শনাক্তকরণ নম্বর (e-TIN) গ্রহণ',
    },
    keywords: [
      'etin registration bangladesh', 'taxpayer identification number section 261',
      'টিআইএন নিবন্ধন', 'ই-টিন কেন নিতে হয়', 'আয়কর আইন ধারা ২৬১',
    ],
    plainExplanation: {
      en: 'Mandates taxpayer registration and issuance of a TIN by NBR for anyone who is a taxpayer, obliged to file a return under s.166, obliged to furnish PSR under s.264, or voluntarily wishes to register; also authorizes tax authorities to compulsorily register eligible persons failing to get a TIN.',
      bn: 'ধারা ২৬১ অনুযায়ী কোনো ব্যক্তি করদাতা হলে, ধারা ১৬৬ বা ২৬৪-এর অধীন বাধ্য হলে অথবা স্বেচ্ছায় কর দিতে চাইলে নিবন্ধিত হয়ে এনবিআর থেকে টিআইএন (TIN) নেবেন; যোগ্য ব্যক্তি টিআইএন না নিলে কর কর্তৃপক্ষ নিজেই নিবন্ধন করতে পারে।',
    },
    caution: {
      en: 'Using a fake/forged TIN or another person’s TIN carries penalties under s.268 and s.317.',
      bn: 'জাল বা অন্যের টিআইএন ব্যবহার করলে ধারা ২৬৮ ও ৩১৭ অনুযায়ী দণ্ড ও জরিমানা প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ২৬১: করদাতা, রিটার্ন দাখিলে বাধ্য বা পিএসআর-আবশ্যক সেবা গ্রহণকারী ব্যক্তিকে নিবন্ধিত হয়ে টিআইএন (TIN) নিতে হবে; ব্যর্থ হলে কর কর্তৃপক্ষ নিবন্ধন করে দিতে পারে।',
      coreRuleEn: 'Income Tax Act 2023 s.261: Taxpayers, return filers (s.166), PSR-obligated persons (s.264), or voluntary applicants must obtain a TIN; authorities may compulsorily register defaulters.',
      appliesWhen: 'কারা ই-টিন (e-TIN) নিতে বাধ্য এবং কীভাবে টিআইএন নিবন্ধন হয় জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যবসা নিবন্ধন (BIN/ভ্যাট) বা ট্রেড লাইসেন্স।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR e-TIN পোর্টাল) / উপকর কমিশনার',
    },
    relatedProvisions: ['tax-166', 'tax-264'],
  },
  {
    id: 'tax-264',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'work', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 264',
    title: {
      en: 'Mandatory Proof of Submission of Return (PSR) for Loans, Land/Flat Deeds, Trade License, DPS/Savings & Jobs',
      bn: 'ব্যাংক ঋণ, জমি/ফ্ল্যাট রেজিস্ট্রি, ট্রেড লাইসেন্স ও সঞ্চয়পত্রে রিটার্ন দাখিলের প্রমাণ (PSR) বাধ্যতামূলক',
    },
    keywords: [
      'psr bangladesh income tax', 'proof of submission of return list', 'section 264 psr',
      'রিটার্ন দাখিলের প্রমাণ পিএসআর', 'জমি রেজিস্ট্রি ও ব্যাংক ঋণে রিটার্ন কপি', 'আয়কর আইন ধারা ২৬৪',
    ],
    plainExplanation: {
      en: 'Lists 40+ transactions requiring Proof of Submission of Return (PSR — return acknowledgement/system certificate): bank loans >20 lakh BDT, becoming company director/sponsor, import/export IRC/ERC, City Corp/Pourashava trade license renewal, land/building/flat sale/transfer/power-of-attorney in city/pourashava/cantonment areas, DPS/FDR >10 lakh BDT, Savings Certificates (Sanchaypatra) >10 lakh BDT, elections, executive salaries, English-medium school admission, utility connections, etc. Service providers failing to verify PSR face up to 10 lakh BDT penalty.',
      bn: 'ধারা ২৬৪ অনুযায়ী ২০ লক্ষ টাকার বেশি ঋণ, কোম্পানির পরিচালক হওয়া, আমদানি/রপ্তানি সনদ, সিটি/পৌর ট্রেড লাইসেন্স নবায়ন, সিটি/পৌরসভায় জমি/ফ্ল্যাট/বিল্ডিং দলিল ও বায়না রেজিস্ট্রি, ১০ লক্ষ টাকার বেশি মেয়াদি আমানত বা সঞ্চয়পত্র ক্রয়, ইংরেজি মাধ্যম স্কুলে ভর্তি, নির্বাচন ও নির্বাহী বেতন-ভাতাসহ নির্ধারিত ক্ষেত্রে রিটার্ন দাখিলের প্রমাণ (PSR) জমা দেওয়া বাধ্যতামূলক।',
    },
    caution: {
      en: 'Because s.264 triggers s.166(1)(f), needing a PSR for any listed service makes filing an annual tax return legally mandatory even if taxable income is below the tax threshold.',
      bn: 'ধারা ২৬৪-এর কোনো সেবা নিতে হলে করযোগ্য আয় না থাকলেও রিটার্ন (শূন্য বা প্রযোজ্য রিটার্ন) দাখিল করা বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ২৬৪: ২০ লাখ+ ঋণ, সিটি/পৌর এলাকায় জমি/ফ্ল্যাট রেজিস্ট্রি, ট্রেড লাইসেন্স নবায়ন, ১০ লাখ+ সঞ্চয়পত্র/মেয়াদি আমানত ও নির্বাচনে রিটার্ন দাখিলের প্রমাণ (PSR) বাধ্যতামূলক।',
      coreRuleEn: 'Income Tax Act 2023 s.264: Mandates Proof of Submission of Return (PSR) for loans >20 lakh, city/pourashava land/flat deeds, trade license renewal, >10 lakh FDR/Sanchaypatra, etc.',
      appliesWhen: 'কোন কোন কাজে আয়কর রিটার্ন জমার প্রমাণপত্র বা পিএসআর (PSR) জমা দিতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'গ্রামীণ এলাকায় সাধারণ কৃষিজমি রেজিস্ট্রি বা ১০ লাখের কম সঞ্চয়পত্র (যদি অন্য কোনো শর্তে পিএসআর না লাগে)।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR) / সংশ্লিষ্ট ব্যাংক, সাব-রেজিস্ট্রি বা সিটি কর্পোরেশন',
    },
    relatedProvisions: ['tax-166', 'tax-261', 'registration-17'],
  },
  {
    id: 'tax-266',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 266',
    title: {
      en: 'Penalty for Failure to File Income Tax Return Without Reasonable Cause',
      bn: 'যুক্তিসঙ্গত কারণ ছাড়া আয়কর রিটার্ন দাখিলে ব্যর্থতার জরিমানা',
    },
    keywords: [
      'penalty not filing tax return bangladesh', 'income tax section 266', 'daily fine unfiled return',
      'রিটার্ন না দিলে জরিমানা', 'আয়কর আইন ধারা ২৬৬',
    ],
    plainExplanation: {
      en: 'For failing to file a mandatory return without reasonable cause, the Deputy Commissioner of Taxes may impose a penalty of 10% of last assessed tax (minimum 1,000 BDT) plus 50 BDT per day of continuing default — capped for individuals at 5,000 BDT (never previously assessed) or 50% of assessed tax / 1,000 BDT whichever higher (previously assessed). Reasonable opportunity of hearing is required under s.280.',
      bn: 'ধারা ২৬৬ অনুযায়ী যুক্তিসঙ্গত কারণ ছাড়া রিটার্ন দাখিলে ব্যর্থ হলে সর্বশেষ নির্ধারিত করের ১০% (ন্যূনতম ১ হাজার টাকা) ও ব্যর্থতা চলমান থাকলে প্রতিদিন ৫০ টাকা হারে জরিমানা হতে পারে; তবে আগে কর নির্ধারিত না হওয়া ব্যক্তির জন্য সর্বোচ্চ সীমা ৫ হাজার টাকা (আর পূর্ব-করদাতার জন্য প্রদেয় করের ৫০% বা ১ হাজার টাকা)।',
    },
    caution: {
      en: 'No penalty under Part 18 may be imposed without granting the taxpayer a reasonable opportunity of being heard (s.280).',
      bn: 'ধারা ২৮০ অনুযায়ী শুনানির সুযোগ না দিয়ে করদাতার ওপর এই জরিমানা আরোপ করা যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ২৬৬: কারণ ছাড়া রিটার্ন না দিলে সর্বশেষ করের ১০% (ন্যূনতম ১,০০০ টাকা) ও দৈনিক ৫০ টাকা জরিমানা হতে পারে; নতুন ব্যক্তি করদাতার ক্ষেত্রে সর্বোচ্চ সীমা ৫,০০০ টাকা।',
      coreRuleEn: 'Income Tax Act 2023 s.266: Failure to file return carries 10% of last tax (min 1,000 BDT) + 50 BDT/day, capped at 5,000 BDT for new individual filers.',
      appliesWhen: 'আয়কর রিটার্ন দাখিল না করলে কত টাকা জরিমানা হয় জানতে চাইলে।',
      doesNotApplyWhen: '১ জুলাই থেকে ৩০ জুনের নির্ধারিত সময়সূচির বিলম্ব কর (ধারা ১৭০)।',
      forum: 'উপকর কমিশনার (DCT) / আপিল কর্তৃপক্ষ',
    },
    relatedProvisions: ['tax-166', 'tax-170', 'tax-286'],
  },
  {
    id: 'tax-286',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 286',
    title: {
      en: 'First Appeal Against Income Tax Assessment or Penalty (1% Pre-Deposit Rule)',
      bn: 'উপকর কমিশনারের কর নির্ধারণ বা জরিমানা আদেশের বিরুদ্ধে আপিল (১% অগ্রিম কর শর্ত)',
    },
    keywords: [
      'income tax appeal bangladesh', 'commissioner of taxes appeals section 286', '1 percent tax appeal deposit',
      'আয়কর আপিল', 'উপকর কমিশনারের আদেশের বিরুদ্ধে আপিল', 'আয়কর আইন ধারা ২৮৬',
    ],
    plainExplanation: {
      en: 'Permits a taxpayer aggrieved by assessment, tax liability, loss carry-forward, penalty, interest, or refund orders to appeal to the Appellate Income Tax Authority (Commissioner of Taxes (Appeals) exclusively for companies, transfer pricing, etc.). Under s.286(5), appealing an assessment requires paying 1% of the difference between assessed tax and admitted tax (unless excused for satisfactory cause where return-based tax was paid).',
      bn: 'ধারা ২৮৬ অনুযায়ী আয় নির্ধারণ, করদায়, জরিমানা, সুদ বা রিফান্ড আদেশে সংক্ষুব্ধ করদাতা আপিল আয়কর কর্তৃপক্ষের কাছে আপিল করতে পারেন (কোম্পানির আপিল কেবল কমিশনার (আপিল)-এর নিকট)। কর নির্ধারণের বিরুদ্ধে আপিল করতে ধার্যকৃত ও স্বীকৃত করের পার্থক্যের ১% পরিশোধ করতে হয়।',
    },
    caution: {
      en: 'Under s.287, the first appeal must generally be filed in prescribed form within 45 days from receipt of the assessment/demand notice.',
      bn: 'ধারা ২৮৭ অনুযায়ী সাধারণত আদেশ ও ডিমান্ড নোটিশ প্রাপ্তির ৪৫ দিনের মধ্যে এই আপিল দায়ের করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ২৮৬: কর নির্ধারণ বা জরিমানায় সংক্ষুব্ধ করদাতা আপিল আয়কর কর্তৃপক্ষের কাছে (সাধারণত ৪৫ দিনে) আপিল করতে পারবেন; কর আদেশে ধার্যকৃত ও স্বীকৃত করের পার্থক্যের ১% জমা দিতে হয়।',
      coreRuleEn: 'Income Tax Act 2023 s.286: Taxpayers may appeal tax/penalty orders to the Appellate Income Tax Authority; assessment appeals require pre-paying 1% of the disputed tax difference (s.286(5)).',
      appliesWhen: 'উপকর কমিশনারের কর নির্ধারণ বা জরিমানা আদেশের বিরুদ্ধে প্রথম আপিল ও কর জমার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'স্বীকৃত আয়ের রিটার্ন নিজে দাখিল করে অকারণে আপিল, বা দ্বিতীয় আপিল (ট্রাইব্যুনাল ধারা ২৯১)।',
      forum: 'আপিল অতিরিক্ত/যুগ্ম কর কমিশনার বা কমিশনার (আপিল)',
    },
    relatedProvisions: ['tax-291', 'tax-266'],
  },
  {
    id: 'tax-291',
    actId: 'act_income_tax_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 291',
    title: {
      en: 'Second Appeal to Taxes Appellate Tribunal Within 60 Days (3% Disputed Tax Deposit)',
      bn: 'কর আপিল ট্রাইব্যুনালে ৬০ দিনের মধ্যে দ্বিতীয় আপিল ও ৩% কর জমার শর্ত',
    },
    keywords: [
      'taxes appellate tribunal bangladesh 60 days', 'income tax section 291', '3 percent tribunal appeal',
      'কর আপিল ট্রাইব্যুনাল ৬০ দিন', 'আয়কর আইন ধারা ২৯১',
    ],
    plainExplanation: {
      en: 'Allows any taxpayer aggrieved by an order of the Additional/Commissioner (Appeals) under s.272 or s.289 to file a second appeal before the Taxes Appellate Tribunal within 60 days of being notified of the order, subject to paying 3% of the difference between tax assessed under the appellate order and admitted tax (plus 1,000 BDT appeal fee).',
      bn: 'ধারা ২৯১ অনুযায়ী কমিশনার (আপিল)/অতিরিক্ত কর কমিশনার (আপিল)-এর আদেশে সংক্ষুব্ধ করদাতা আদেশ জানার ৬০ দিনের মধ্যে কর আপিল ট্রাইব্যুনালে আপিল করতে পারবেন; এজন্য আপিল আদেশের ধার্যকৃত ও স্বীকৃত করের পার্থক্যের ৩% কর ও ১ হাজার টাকা আপিল ফি পরিশোধ করতে হয়।',
    },
    caution: {
      en: 'Against a Tribunal decision on a question of law, further reference/appeal lies to the High Court Division.',
      bn: 'কর আপিল ট্রাইব্যুনালের আইনি প্রশ্নের সিদ্ধান্তের বিরুদ্ধে হাইকোর্ট বিভাগে যাওয়ার বিধান রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'আয়কর আইন ধারা ২৯১: প্রথম আপিল কর্তৃপক্ষের আদেশের বিরুদ্ধে ৬০ দিনের মধ্যে কর আপিল ট্রাইব্যুনালে আপিল করা যায়; পার্থক্যকৃত করের ৩% জমা ও ১,০০০ টাকা ফি প্রযোজ্য।',
      coreRuleEn: 'Income Tax Act 2023 s.291: Aggrieved taxpayers may appeal to the Taxes Appellate Tribunal within 60 days of order receipt, after paying 3% of the disputed tax difference plus 1,000 BDT fee.',
      appliesWhen: 'প্রথম কর আপিলে প্রতিকার না পেলে কর আপিল ট্রাইব্যুনালে কত দিনে ও কোন শর্তে আপিল করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'উপকর কমিশনারের প্রাথমিক আদেশের বিরুদ্ধে সরাসরি প্রথম আপিল (ধারা ২৮৬)।',
      forum: 'কর আপিল ট্রাইব্যুনাল (Taxes Appellate Tribunal)',
    },
    relatedProvisions: ['tax-286', 'tax-266'],
  },

  // ======================== 10. Disability Rights Act, 2013 ========================
  {
    id: 'disability-16',
    actId: 'act_disability_rights_2013',
    categories: ['rights', 'work'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 16',
    title: {
      en: 'Charter of Rights of Persons with Disabilities (Equal Recognition, Inheritance, Jobs, Accessibility)',
      bn: 'প্রতিবন্ধী ব্যক্তির মৌলিক ও আইনগত অধিকারসমূহ (সমান মর্যাদা, উত্তরাধিকার, কর্মসংস্থান ও প্রবেশগম্যতা)',
    },
    keywords: [
      'rights of persons with disabilities bangladesh', 'disability act 2013 section 16',
      'প্রতিবন্ধী ব্যক্তির অধিকার আইন ধারা ১৬', 'প্রতিবন্ধী ব্যক্তির উত্তরাধিকার ও চাকরি অধিকার',
    ],
    plainExplanation: {
      en: 'Enumerates comprehensive statutory rights of every person with disability: full survival and development, equal legal recognition and access to justice, inheritance, freedom of expression and information, family life, accessibility, inclusive education, public and private employment, workplace rehabilitation/compensation, healthcare, cultural/political/NID/voting participation, etc.',
      bn: 'ধারা ১৬ অনুযায়ী প্রতিবন্ধিতার ধরন অনুযায়ী প্রত্যেক প্রতিবন্ধী ব্যক্তির বেঁচে থাকা, সমান আইনি স্বীকৃতি ও বিচারগম্যতা, উত্তরাধিকারপ্রাপ্তি, পরিবারের সাথে বসবাস, প্রবেশগম্যতা, সমন্বিত শিক্ষা, সরকারি-বেসরকারি কর্মসংস্থান, চিকিৎসা, পুনর্বাসন ও ভোটাধিকারসহ পূর্ণ সামাজিক-রাষ্ট্রীয় অংশগ্রহণের অধিকার রয়েছে।',
    },
    caution: {
      en: 'To claim statutory facilities and special benefits under the Act, registration and a Disability ID Card under s.31 are required.',
      bn: 'আইনের বিশেষ সুবিধা ও প্রতিকার গ্রহণের জন্য ধারা ৩১ অনুযায়ী নিবন্ধন ও পরিচয়পত্র (সুবর্ণ নাগরিক কার্ড) থাকা প্রয়োজন।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী ব্যক্তির অধিকার ও সুরক্ষা আইন ধারা ১৬: প্রত্যেক প্রতিবন্ধী ব্যক্তির সমান আইনি স্বীকৃতি, উত্তরাধিকার, সমন্বিত শিক্ষা, চাকরি, প্রবেশগম্যতা, পুনর্বাসন ও ভোটাধিকার আইনগতভাবে স্বীকৃত।',
      coreRuleEn: 'Disabilities Act 2013 s.16: Guarantees persons with disabilities equal legal recognition, access to justice, inheritance, accessibility, inclusive education, employment, and voting rights.',
      appliesWhen: 'বাংলাদেশে প্রতিবন্ধী ব্যক্তিদের আইনগত অধিকার ও সুরক্ষার পরিধি কী কী জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি চাকরি কোটা প্রজ্ঞাপন সংক্রান্ত নির্দিষ্ট নীতিগত কোটা হার।',
      forum: 'জেলা কমিটি / জাতীয় নির্বাহী কমিটি / উপযুক্ত আদালত',
    },
    relatedProvisions: ['disability-31', 'disability-36', 'disability-37'],
  },
  {
    id: 'disability-31',
    actId: 'act_disability_rights_2013',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 31',
    title: {
      en: 'Registration & Disability Identity Card (Suborna Citizen Card) Application Procedure',
      bn: 'প্রতিবন্ধী ব্যক্তির নিবন্ধন ও পরিচয়পত্র (সুবর্ণ নাগরিক কার্ড) প্রাপ্তির নিয়ম',
    },
    keywords: [
      'disability id card bangladesh', 'suborna citizen card', 'disability act section 31',
      'প্রতিবন্ধী পরিচয়পত্র নিবন্ধন', 'সুবর্ণ নাগরিক কার্ড', 'প্রতিবন্ধী আইন ধারা ৩১',
    ],
    plainExplanation: {
      en: 'Allows the person, parents, legal guardian, or disability organization to apply with a Upazila Health Complex or Govt Hospital doctor’s certificate to the Upazila/City Committee President for registration and a Disability ID Card; holding this ID is mandatory to access statutory benefits under the Act.',
      bn: 'ধারা ৩১ অনুযায়ী উপজেলা স্বাস্থ্য কমপ্লেক্স বা সরকারি হাসপাতালের চিকিৎসকের প্রত্যয়নপত্রসহ উপজেলা বা শহর কমিটির সভাপতির কাছে আবেদন করে প্রতিবন্ধী ব্যক্তি নিবন্ধন ও পরিচয়পত্র (সুবর্ণ নাগরিক কার্ড) নিতে পারেন; আইনের সুবিধা পেতে এই পরিচয়পত্র প্রয়োজন।',
    },
    caution: {
      en: 'Using false data to register fraudulently carries up to 1 year jail / 10,000 BDT fine (s.37(5)); forging an ID card carries up to 7 years jail / 5 lakh BDT fine (s.37(6)).',
      bn: 'মিথ্যা তথ্যে নিবন্ধন করলে ১ বছর জেল ও জালিয়াতিতে পরিচয়পত্র বানালে ৭ বছর জেল পর্যন্ত শাস্তি হয় (ধারা ৩৭)।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী অধিকার আইন ধারা ৩১: সরকারি হাসপাতালের ডাক্তারের প্রত্যয়নপত্রসহ উপজেলা/শহর কমিটিতে আবেদন করে প্রতিবন্ধী পরিচয়পত্র (সুবর্ণ নাগরিক কার্ড) নিতে হয়, যা আইনের সুবিধা পাওয়ার জন্য বাধ্যতামূলক।',
      coreRuleEn: 'Disabilities Act 2013 s.31: Persons/guardians apply to Upazila or City Committee with govt doctor certification to get a Disability ID Card, required to access statutory benefits.',
      appliesWhen: 'প্রতিবন্ধী পরিচয়পত্র বা সুবর্ণ নাগরিক কার্ড কীভাবে ও কার মাধ্যমে পাওয়া যায় জানতে চাইলে।',
      doesNotApplyWhen: 'জাতীয় পরিচয়পত্র বা এনআইডি (যা নির্বাচন কমিশনের ধারা ৫-এ প্রযোজ্য)।',
      forum: 'উপজেলা/শহর সমাজসেবা ও প্রতিবন্ধী বিষয়ক কমিটি',
    },
    relatedProvisions: ['disability-16', 'disability-37'],
  },
  {
    id: 'disability-32',
    actId: 'act_disability_rights_2013',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 32',
    title: {
      en: 'Mandatory 5% Reserved Seats in Public Transport & Vehicle Registration Cancellation Penalty',
      bn: 'সকল গণপরিবহনে (সড়ক, নৌ ও আকাশপথ) ৫% আসন সংরক্ষণ — অমান্যে রেজিস্ট্রেশন বাতিল সুপারিশ',
    },
    keywords: [
      '5 percent reserved seat disability bus bangladesh', 'public transport disability seat',
      'গণপরিবহনে প্রতিবন্ধী আসন ৫ শতাংশ', 'বাসে প্রতিবন্ধী সিট না দিলে', 'প্রতিবন্ধী আইন ধারা ৩২',
    ],
    plainExplanation: {
      en: 'Mandates all public transport operators (land, water, air) to reserve 5% of total seats for persons with disabilities. If operators fail to reserve seats or drivers/supervisors/conductors obstruct or refuse assistance in taking reserved seats, the Committee after inquiry may recommend cancellation of that transport’s registration.',
      bn: 'ধারা ৩২ অনুযায়ী সড়ক, নৌ ও আকাশপথের সকল গণপরিবহনে মোট আসনের ৫% প্রতিবন্ধী ব্যক্তিদের জন্য সংরক্ষণ বাধ্যতামূলক। আসন না রাখলে বা চালক/কন্ডাক্টর/সুপারভাইজার বাধা দিলে বা সহায়তা না করলে কমিটি তদন্ত করে ওই পরিবহনের নিবন্ধন বাতিলের সুপারিশ করবে।',
    },
    caution: {
      en: 'Discrimination or denial of statutory rights in transport can also ground a compensation claim before the District Committee under s.36.',
      bn: 'বাসে বা গণপরিবহনে প্রতিবন্ধী ব্যক্তি বৈষম্যের শিকার হলে ধারা ৩৬ অনুযায়ী জেলা কমিটিতে ক্ষতিপূরণের আবেদনও করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী অধিকার আইন ধারা ৩২: সড়ক, জল ও আকাশপথের সকল গণপরিবহনে ৫% আসন প্রতিবন্ধী ব্যক্তির জন্য সংরক্ষণ বাধ্যতামূলক; চালক/হেলপার বাধা দিলে পরিবহনের রেজিস্ট্রেশন বাতিলের সুপারিশ করা যাবে।',
      coreRuleEn: 'Disabilities Act 2013 s.32: Mandates 5% reserved seats for persons with disabilities in all public transport; refusal or obstruction triggers recommendation to cancel vehicle registration.',
      appliesWhen: 'বাস, লঞ্চ বা ট্রেনে প্রতিবন্ধী ব্যক্তির আসন সংরক্ষণ বা বাস স্টাফের বাধা দেওয়ার প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত বা ভাড়ায় চালিত নয় এমন নিজস্ব যানবাহন।',
      forum: 'জেলা/উপজেলা কমিটি / বিআরটিএ / জেলা ম্যাজিস্ট্রেট',
    },
    relatedProvisions: ['disability-36', 'disability-16'],
  },
  {
    id: 'disability-33',
    actId: 'act_disability_rights_2013',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 33',
    title: {
      en: 'Ban on Refusing Educational Admission Solely Due to Disability & Remedy Direction',
      bn: 'কেবল প্রতিবন্ধিতার কারণে স্কুল-কলেজ/বিশ্ববিদ্যালয়ে ভর্তি প্রত্যাখ্যান নিষিদ্ধ ও প্রতিকার',
    },
    keywords: [
      'school admission refused disability bangladesh', 'education discrimination disability act 33',
      'প্রতিবন্ধিতার কারণে স্কুলে ভর্তি না নেওয়া', 'শিক্ষা প্রতিষ্ঠানে প্রতিবন্ধী বৈষম্য',
    ],
    plainExplanation: {
      en: 'Bars any educational institution head or authority from rejecting an admission application solely on grounds of disability if the applicant meets other qualifications. Victims may complain to the Committee, which after hearing can order admission and recommend disciplinary action to the institution’s controlling authority.',
      bn: 'ধারা ৩৩ অনুযায়ী অন্যান্য যোগ্যতা থাকা সত্ত্বেও কেবল প্রতিবন্ধিতার কারণে কোনো শিক্ষা প্রতিষ্ঠান ভর্তির আবেদন প্রত্যাখ্যান করতে পারবে না। বঞ্চিত হলে সংশ্লিষ্ট কমিটিতে অভিযোগ করলে কমিটি শুনানি নিয়ে ভর্তির নির্দেশ ও প্রতিষ্ঠানের বিরুদ্ধে ব্যবস্থার সুপারিশ করতে পারবে।',
    },
    caution: {
      en: 'Compensation for educational discrimination may also be claimed under s.36 before the District Committee.',
      bn: 'ভর্তি বঞ্চনার ফলে ক্ষতিগ্রস্ত হলে ধারা ৩৬ অনুযায়ী ক্ষতিপূরণের আবেদনও করা সম্ভব।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী অধিকার আইন ধারা ৩৩: যোগ্যতা থাকা সত্ত্বেও কেবল প্রতিবন্ধিতার কারণে কোনো শিক্ষা প্রতিষ্ঠান ভর্তি বাতিল বা প্রত্যাখ্যান করতে পারবে না; অভিযোগ পেলে কমিটি ভর্তির নির্দেশ দিতে পারবে।',
      coreRuleEn: 'Disabilities Act 2013 s.33: Educational institutions cannot refuse admission solely for disability if otherwise qualified; Committee may hear complaints and direct admission.',
      appliesWhen: 'কোনো স্কুল, কলেজ বা বিশ্ববিদ্যালয় প্রতিবন্ধিতার অজুহাতে ভর্তি নিতে না চাইলে প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'নির্ধারিত ন্যূনতম একাডেমিক যোগ্যতা না থাকা।',
      forum: 'উপজেলা/শহর/জেলা প্রতিবন্ধী বিষয়ক কমিটি / শিক্ষা বোর্ড',
    },
    relatedProvisions: ['disability-36', 'disability-16'],
  },
  {
    id: 'disability-34',
    actId: 'act_disability_rights_2013',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 34',
    title: {
      en: 'Mandatory Accessibility (Ramps/Access) in All Public Buildings, Parks, Stations & Roads',
      bn: 'সকল সরকারি-বেসরকারি গণস্থাপনায় (ভবন, পার্ক, স্টেশন, রাস্তা) প্রতিবন্ধী প্রবেশগম্যতা বাধ্যতামূলক',
    },
    keywords: [
      'public building accessibility ramp bangladesh', 'disability act section 34',
      'গণস্থাপনায় প্রতিবন্ধী প্রবেশগম্যতা', 'র‍্যাম্প ও হুইলচেয়ার সুবিধা আইন', 'প্রতিবন্ধী আইন ধারা ৩৪',
    ],
    plainExplanation: {
      en: 'Mandates compliance with the Building Construction Act 1952 and rules to ensure accessibility in all new public buildings, and requires existing public facilities (public/private buildings open to public, parks, stations, ports, terminals, roads) to be retrofitted as far as possible for movement and use by persons with disabilities.',
      bn: 'ধারা ৩৪ অনুযায়ী সর্বসাধারণের চলাচলযোগ্য সকল সরকারি-বেসরকারি ভবন, পার্ক, স্টেশন, বন্দর, টার্মিনাল ও সড়কে প্রতিবন্ধী ব্যক্তিদের প্রবেশ ও চলাচলের উপযোগিতা (র‍্যাম্প ইত্যাদি) নিশ্চিত করতে ইমারত নির্মাণ আইন ১৯৫২ অনুসরণ করতে হবে ও বিদ্যমান স্থাপনা যথাশীঘ্র উপযোগী করতে হবে।',
    },
    caution: {
      en: 'Deprivation of statutory accessibility rights can ground a District Committee complaint and order under s.36.',
      bn: 'প্রবেশগম্যতার অধিকার থেকে বঞ্চিত হলে ধারা ৩৬ অনুযায়ী জেলা কমিটিতে প্রতিকার ও আদেশ চাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী অধিকার আইন ধারা ৩৪: সকল সরকারি-বেসরকারি গণস্থাপনা (ভবন, পার্ক, স্টেশন, টার্মিনাল ও সড়ক) ইমারত নির্মাণ আইন ও বিল্ডিং কোড মেনে প্রতিবন্ধী ব্যক্তির চলাচল উপযোগী করতে হবে।',
      coreRuleEn: 'Disabilities Act 2013 s.34: Public/private buildings open to public, parks, stations, ports, and roads must comply with Building Construction Act 1952 for disability accessibility.',
      appliesWhen: 'অফিস, ব্যাংক, শপিং মল বা স্টেশনে হুইলচেয়ার র‍্যাম্প বা প্রবেশগম্যতা না থাকলে আইনি বিধান জানতে চাইলে।',
      doesNotApplyWhen: 'সম্পূর্ণ ব্যক্তিগত আবাসিক একক বাড়ি যা গণস্থাপনা নয়।',
      forum: 'জেলা কমিটি / রাজউক ও ইমারত অনুমোদন কর্তৃপক্ষ',
    },
    relatedProvisions: ['bldg-18a', 'disability-36'],
  },
  {
    id: 'disability-35',
    actId: 'act_disability_rights_2013',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 35',
    title: {
      en: 'Prohibition on Workplace & Hiring Discrimination Due to Disability',
      bn: 'যোগ্যতা থাকা সত্ত্বেও প্রতিবন্ধিতার কারণে চাকরি বা কর্মে বঞ্চনা ও বৈষম্য নিষিদ্ধ',
    },
    keywords: [
      'workplace disability discrimination bangladesh', 'job denied disability act 35',
      'প্রতিবন্ধিতার কারণে চাকরি না দেওয়া', 'কর্মক্ষেত্রে প্রতিবন্ধী বৈষম্য', 'প্রতিবন্ধী আইন ধারা ৩৫',
    ],
    plainExplanation: {
      en: 'Bars depriving, discriminating against, or obstructing a qualified person with disability from suitable employment matching their disability type. Any dispute over whether a particular job is suitable is decided finally by the National Coordination Committee.',
      bn: 'ধারা ৩৫ অনুযায়ী যোগ্যতা থাকা সত্ত্বেও প্রতিবন্ধিতার ধরন অনুযায়ী উপযোগী কাজে নিযুক্ত হওয়া থেকে কোনো প্রতিবন্ধী ব্যক্তিকে বঞ্চিত, বৈষম্য বা বাধাগ্রস্ত করা যাবে না; কোনো কাজ উপযোগী কি না সে প্রশ্ন উঠলে জাতীয় সমন্বয় কমিটির নির্দেশনা চূড়ান্ত হবে।',
    },
    caution: {
      en: 'Employment discrimination can lead to District Committee compensation & enforcement orders (including bank freeze if unpaid) under s.36.',
      bn: 'কর্মক্ষেত্রে বৈষম্য হলে ধারা ৩৬ অনুযায়ী জেলা কমিটিতে ক্ষতিপূরণ দাবি ও প্রয়োজনে দায়ী প্রতিষ্ঠানের ব্যাংক হিসাব জব্দ পর্যন্ত আদেশ হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী অধিকার আইন ধারা ৩৫: যোগ্যতা ও কাজের উপযোগিতা থাকলে প্রতিবন্ধিতার কারণে কাউকে চাকরি থেকে বঞ্চিত বা বৈষম্য করা যাবে না; কাজের উপযোগিতা বিষয়ে জাতীয় সমন্বয় কমিটির সিদ্ধান্ত চূড়ান্ত।',
      coreRuleEn: 'Disabilities Act 2013 s.35: Bars denying or discriminating against qualified persons with disabilities in suitable jobs; National Coordination Committee’s suitability ruling is final.',
      appliesWhen: 'যোগ্যতা থাকা সত্ত্বেও প্রতিবন্ধিতার কারণে চাকরি না দিলে বা চাকরিতে বৈষম্য করলে প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'যখন কোনো শারীরিক সামর্থ্য সেই নির্দিষ্ট কাজের অপরিহার্য শর্ত এবং জাতীয় সমন্বয় কমিটি তা অনুপযোগী বলে সিদ্ধান্ত দেয়।',
      forum: 'জেলা কমিটি / জাতীয় সমন্বয় ও নির্বাহী কমিটি / শ্রম আদালত (বাকি পাওনা)',
    },
    relatedProvisions: ['disability-36', 'disability-16'],
  },
  {
    id: 'disability-36',
    actId: 'act_disability_rights_2013',
    categories: ['rights', 'work', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 36',
    title: {
      en: 'Ban on Disability Discrimination, District Committee Compensation Award & 30-Working-Day Appeal',
      bn: 'বৈষম্য নিষিদ্ধ ও ক্ষতিপূরণের জন্য জেলা কমিটিতে আবেদন (ব্যাংক হিসাব ফ্রিজ ও ৩০ কার্যদিবসে আপিল)',
    },
    keywords: [
      'disability discrimination compensation district committee', 'disability act section 36', 'negligence causing disability suit',
      'প্রতিবন্ধী বৈষম্যের ক্ষতিপূরণ', 'জেলা কমিটি প্রতিবন্ধী অভিযোগ', 'প্রতিবন্ধী আইন ধারা ৩৬',
    ],
    plainExplanation: {
      en: 'Forbids all discrimination against persons with disabilities and lets an aggrieved person apply to the District Committee for compensation and corrective orders. Appeal lies within 30 working days to the National Executive Committee (final). Unpaid awards are recoverable as land revenue arrears (PDR Act 1913) and the National Committee can even request freezing the offender’s bank account. S.36(11) also preserves civil suits where someone’s negligence caused a person’s disability.',
      bn: 'ধারা ৩৬ অনুযায়ী প্রতিবন্ধী ব্যক্তির প্রতি যেকোনো বৈষম্য নিষিদ্ধ; বৈষম্য বা অধিকার বঞ্চনায় সংশ্লিষ্ট জেলা কমিটিতে ক্ষতিপূরণের আবেদন করা যায় (আদেশের ৩০ কার্যদিবসের মধ্যে জাতীয় নির্বাহী কমিটিতে আপিল করা যায়)। ক্ষতিপূরণ না দিলে বকেয়া ভূমি রাজস্ব প্রক্রিয়ায় আদায় ও প্রয়োজনে দায়ী প্রতিষ্ঠানের ব্যাংক হিসাব ফ্রিজ করার অনুরোধ করা যায়। অবহেলায় কেউ প্রতিবন্ধী হলে আদালতেও ক্ষতিপূরণ মামলা করা যাবে (উপ-ধারা ১১)।',
    },
    caution: {
      en: 'Note the 30-working-day appeal deadline (extendable by up to 30 days on reasonable cause) under s.36(5), and National Committee decides within 45 days.',
      bn: 'জেলা কমিটির আদেশের বিরুদ্ধে ৩০ কার্যদিবসের মধ্যে (যুক্তিসঙ্গত কারণে আরও ৩০ দিন) জাতীয় নির্বাহী কমিটিতে আপিল করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী অধিকার আইন ধারা ৩৬: বৈষম্যের শিকার প্রতিবন্ধী ব্যক্তি জেলা কমিটিতে ক্ষতিপূরণ চাইতে পারেন; ৩০ কার্যদিবসে জাতীয় নির্বাহী কমিটিতে আপিল করা যায় এবং না দিলে বকেয়া রাজস্ব প্রক্রিয়া ও ব্যাংক হিসাব ফ্রিজ করে আদায় সম্ভব।',
      coreRuleEn: 'Disabilities Act 2013 s.36: Discrimination victims may claim compensation before District Committee (30-working-day appeal to National Committee; recoverable under PDR Act / bank freeze). s.36(11) allows suits for negligence causing disability.',
      appliesWhen: 'প্রতিবন্ধী ব্যক্তি বৈষম্য বা অধিকার বঞ্চনার শিকার হলে কোথায় ক্ষতিপূরণের আবেদন করবেন বা অবহেলায় পঙ্গুত্বের মামলা জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি দণ্ডাদেশের জন্য সরাসরি ফৌজদারি মামলা (ধারা ৩৭ ও ৩৮)।',
      forum: 'জেলা প্রতিবন্ধী বিষয়ক কমিটি / জাতীয় নির্বাহী কমিটি / দেওয়ানি আদালত (ধারা ৩৬(১১))',
    },
    relatedProvisions: ['disability-37', 'disability-32', 'disability-33', 'disability-35'],
  },
  {
    id: 'disability-37',
    actId: 'act_disability_rights_2013',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 37',
    title: {
      en: 'Criminal Offences: Blocking Legal Redress, Depriving Inheritance, Asset Embezzlement & Media Ridicule (3–7 Years)',
      bn: 'প্রতিবন্ধী ব্যক্তির উত্তরাধিকার বঞ্চনা, সম্পদ আত্মসাৎ, বিচার বাধা ও কটূক্তির দণ্ড (৩–৭ বছর কারাদণ্ড)',
    },
    keywords: [
      'depriving disabled person inheritance penalty', 'embezzlement disabled property', 'mocking disability media bangladesh',
      'প্রতিবন্ধীকে সম্পত্তি থেকে বঞ্চিত করার শাস্তি', 'প্রতিবন্ধী সম্পদ আত্মসাৎ', 'প্রতিবন্ধী আইন ধারা ৩৭',
    ],
    plainExplanation: {
      en: 'Creates strict criminal offences punishable with up to 3 years imprisonment and/or 5 lakh BDT fine for: (1) obstructing a disabled person’s access to justice, (2) depriving a disabled person of due inherited property share, (3) embezzling a disabled person’s assets, or (4) negative/misleading/mocking portrayals of disability in textbooks, publications, or media; plus (5) up to 1 yr/10k BDT for false registration and (6) up to 7 yrs/5 lakh BDT for forging a Disability ID Card.',
      bn: 'ধারা ৩৭ অনুযায়ী প্রতিবন্ধিতার কারণে আইনের আশ্রয়ে বাধা, উত্তরাধিকারের প্রাপ্য সম্পত্তি বণ্টনে বঞ্চনা, প্রতিবন্ধী ব্যক্তির সম্পদ আত্মসাৎ, অথবা পাঠ্যপুস্তক ও গণমাধ্যমে প্রতিবন্ধী ব্যক্তিকে নিয়ে ব্যঙ্গ বা নেতিবাচক প্রচারের দণ্ড অনূর্ধ্ব ৩ বছর কারাদণ্ড বা ৫ লক্ষ টাকা অর্থদণ্ড বা উভয় দণ্ড; ভুয়া পরিচয়পত্র জালিয়াতিতে ৭ বছর পর্যন্ত জেল ও ৫ লক্ষ টাকা জরিমানা।',
    },
    caution: {
      en: 'This section gives specific criminal protection — separate from civil partition — against family members who exclude a disabled sibling/heir from ancestral property.',
      bn: 'পরিবার যদি প্রতিবন্ধী হওয়ার অজুহাতে ওয়ারিশি সম্পত্তির ভাগ না দেয় তবে দেওয়ানি বণ্টনের পাশাপাশি ধারা ৩৭(২)-তে ফৌজদারি মামলা করার সুযোগ রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'প্রতিবন্ধী অধিকার আইন ধারা ৩৭: প্রতিবন্ধী ব্যক্তির বিচারে বাধা, উত্তরাধিকারের সম্পত্তি থেকে বঞ্চনা, সম্পদ আত্মসাৎ বা মিডিয়া/বইয়ে ব্যঙ্গের সাজা ৩ বছর পর্যন্ত জেল ও ৫ লক্ষ টাকা জরিমানা; কার্ড জালিয়াতিতে ৭ বছর জেল।',
      coreRuleEn: 'Disabilities Act 2013 s.37: Obstructing justice, depriving disabled heir of inheritance, asset embezzlement, or media mockery carries up to 3 yrs jail and/or 5 lakh BDT fine; ID card forgery up to 7 yrs.',
      appliesWhen: 'প্রতিবন্ধী ব্যক্তিকে উত্তরাধিকারের সম্পত্তি না দিলে, সম্পদ আত্মসাৎ করলে বা মিডিয়ায় কটূক্তি করলে শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'স্বাভাবিক প্রশাসনিক বৈষম্য ক্ষতিপূরণের আবেদন (ধারা ৩৬)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / থানা পুলিশ (ধারা ৩৮ ও ৩৯)',
    },
    relatedProvisions: ['disability-36', 'disability-16', 'disability-31'],
  },
];

// Upsert Acts cleanly
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of newActs) {
  actMap.set(a.id, a);
}
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// Upsert Provisions cleanly
const provMap = new Map(existing.map((p) => [p.id, p]));
let addedCount = 0;
for (const raw of rawProvisions) {
  const ext = getExt(raw.id);
  const fullProv = {
    id: raw.id,
    actId: raw.actId,
    sectionNumber: raw.sectionNumber,
    primaryCategory: raw.primaryCategory,
    categories: raw.categories,
    applicableScope: raw.applicableScope,
    title: raw.title,
    originalText: ext.text,
    originalLanguage: ext.lang,
    plainExplanation: raw.plainExplanation,
    caution: raw.caution,
    modelDigest: raw.modelDigest,
    sourceUrl: ext.url,
    retrievalDate: TODAY,
    effectiveDate: ACT_EFFECTIVE_DATE[raw.actId] || '2000-01-01',
    legalStatus: 'active',
    reviewStatus: 'verified',
    keywords: raw.keywords,
    relatedProvisions: raw.relatedProvisions || [],
  };
  if (!provMap.has(fullProv.id)) addedCount++;
  provMap.set(fullProv.id, fullProv);
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(actsPath, JSON.stringify(mergedActs, null, 2) + '\n', 'utf8');
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');

console.log(`Tier 7 expansion applied: +${addedCount} new provisions (${rawProvisions.length} upserted).`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
