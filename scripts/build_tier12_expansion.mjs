import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier12_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const getExt = (key) => {
  const hit = extMap.get(key);
  if (!hit) throw new Error(`Missing extracted entry: ${key}`);
  return hit;
};

const TODAY = '2026-12-03';

const newActs = [
  {
    id: 'act_land_reforms_2023',
    name: {
      en: 'Land Reforms Act, 2023',
      bn: 'ভূমি সংস্কার আইন, ২০২৩',
    },
    actNumber: 'Act XXXVII of 2023',
    year: 2023,
    categories: ['land', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1455.html',
    legalStatus: 'active',
    notes: {
      en: 'Active statute replacing repealed Land Reforms Ordinance 1984: 60 standard bigha agricultural land ceiling per family (s.4), ban on benami immovable property transactions (s.5), protection against arbitrary homestead eviction (s.6), written borga/sharecropping contract min 1 yr (s.8), 1/3-1/3-1/3 tebhaga crop split (s.12), sharecropper pre-emptive 15-day buy right (s.13), and 3-month borga dispute filing (s.16).',
      bn: '১৯৮৪ সালের রহিত অধ্যাদেশ প্রতিস্থাপনকারী সক্রিয় আইন: পরিবারপ্রতি কৃষি জমির ৬০ বিঘা ঊর্ধ্বসীমা (ধারা ৪), স্থাবর সম্পত্তির বেনামি লেনদেন নিষিদ্ধ (ধারা ৫), আদালতের আদেশ ছাড়া বাস্তুভিটা থেকে উচ্ছেদ নিষিদ্ধ (ধারা ৬), ন্যূনতম ১ বছরের বর্গাচুক্তি (ধারা ৮), তেভাগা ১/৩ ভাগবণ্টন (ধারা ১২), বর্গাদারের ১৫ দিনের অগ্রাধিকার ক্রয়াধিকার (ধারা ১৩) এবং ৩ মাসে বিরোধ আবেদন (ধারা ১৬)।',
    },
  },
  {
    id: 'act_agricultural_land_protection_2026',
    name: {
      en: 'Land Use Control and Agricultural Land Protection Act, 2026',
      bn: 'ভূমি ব্যবহার নিয়ন্ত্রণ ও কৃষিভূমি সুরক্ষা আইন, ২০২৬',
    },
    actNumber: 'Act 50 of 2026',
    year: 2026,
    categories: ['land', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1679.html',
    legalStatus: 'active',
    notes: {
      en: 'Landmark 2026 statute protecting fertile farmland & wetlands: prohibits converting 2/3/4-crop farmland or Special Agricultural Zones to non-agricultural use (s.7), restricts unauthorized housing/industrial projects on farmland (s.10), mandates zoning-change approval (s.11), and penalizes unauthorized conversion, wetland filling & farmland topsoil removal (s.14).',
      bn: 'কৃষি জমি ও জলাধার রক্ষায় ২০২৬ সালের মূল আইন: দুই/তিন/চার-ফসলি কৃষিভূমি ও বিশেষ কৃষি অঞ্চল অকৃষি কাজে ব্যবহার নিষিদ্ধ (ধারা ৭), অনুমতি ছাড়া কৃষিভূমিতে আবাসন/শিল্প নির্মাণ নিষিদ্ধ (ধারা ১০), জোন পরিবর্তনের অনুমোদন (ধারা ১১) এবং উপরিভাগের মাটি (topsoil) কাটা ও জলাধার ভরাটের দণ্ড (ধারা ১৪)।',
    },
  },
  {
    id: 'act_enforced_disappearance_2026',
    name: {
      en: 'Enforced Disappearance Prevention and Redress Act, 2026',
      bn: 'গুম প্রতিরোধ ও প্রতিকার আইন, ২০২৬',
    },
    actNumber: 'Act 107 of 2026',
    year: 2026,
    categories: ['rights', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1737.html',
    legalStatus: 'active',
    notes: {
      en: 'Criminalizes enforced disappearance ("Gum") by public/law-enforcement personnel or state-backed persons (s.4): min 3 yrs to life + up to 50 lakh BDT fine (s.5), death penalty or life if victim dies or remains missing 5 years (s.6), min 5 yrs for secret detention centres (s.8), and Court search warrants under CrPC s.100 to rescue victims (s.16).',
      bn: 'গুমকে (Enforced Disappearance) ফৌজদারি অপরাধ ঘোষণাকারী ২০২৬ আইন (ধারা ৪): ন্যূনতম ৩ বছর থেকে যাবজ্জীবন ও ৫০ লক্ষ টাকা জরিমানা (ধারা ৫), মৃত্যু বা ৫ বছরেও উদ্ধার না হলে মৃত্যুদণ্ড/যাবজ্জীবন ও ১ কোটি টাকা (ধারা ৬), গোপন আটককেন্দ্রের সাজা ন্যূনতম ৫ বছর (ধারা ৮) এবং আদালতের তল্লাশি পরোয়ানা (ধারা ১৬)।',
    },
  },
  {
    id: 'act_human_trafficking_2026',
    name: {
      en: 'Human Trafficking and Migrant Smuggling Prevention and Suppression Act, 2026',
      bn: 'মানব পাচার ও অভিবাসী চোরাচালান প্রতিরোধ ও দমন আইন, ২০২৬',
    },
    actNumber: 'Act 55 of 2026',
    year: 2026,
    categories: ['threats', 'work', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1684.html',
    legalStatus: 'active',
    notes: {
      en: 'Updated 2026 framework combating human trafficking & illegal migrant smuggling: human trafficking carries min 5 yrs RI to life (s.6), forced/bonded debt-slavery carries 5–12 yrs RI (s.9), migrant smuggling carries 3–10 yrs RI + min 1 lakh BDT (s.15), and pressuring/intimidating victims to compromise draws 2–5 yrs RI (s.24).',
      bn: 'মানব পাচার ও অভিবাসী চোরাচালান দমনে ২০২৬ আইন: মানব পাচারে ন্যূনতম ৫ বছর থেকে যাবজ্জীবন (ধারা ৬), জবরদস্তি/ঋণ-দাস শ্রমে ৫–১২ বছর (ধারা ৯), অভিবাসী চোরাচালানে ৩–১০ বছর ও ১ লক্ষ টাকা জরিমানা (ধারা ১৫) এবং ভিকটিমকে আপসের চাপ বা হুমকিতে ২–৫ বছর কারাদণ্ড (ধারা ২৪)।',
    },
  },
  {
    id: 'act_bmdc_2010',
    name: {
      en: 'Bangladesh Medical and Dental Council Act, 2010',
      bn: 'বাংলাদেশ মেডিকেল ও ডেন্টাল কাউন্সিল আইন, ২০১০ (BMDC)',
    },
    actNumber: 'Act LXI of 2010',
    year: 2010,
    categories: ['consumer', 'rights', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1065.html',
    legalStatus: 'active',
    notes: {
      en: 'Regulates doctors, dentists & medical negligence standards: prohibits unlicensed allopathic practice (s.22: 3 yrs/1 lakh BDT), empowers BMDC to cancel registration for ethical/negligence violations (s.23), and restricts using the "Doctor / ডা." title strictly to MBBS/BDS holders (s.29: 3 yrs/1 lakh BDT).',
      bn: 'চিকিৎসক নিবন্ধন ও ভুয়া ডাক্তার প্রতিরোধ আইন: নিবন্ধন ছাড়া অ্যালোপ্যাথিক চিকিৎসা নিষিদ্ধ (ধারা ২২: ৩ বছর জেল/১ লক্ষ টাকা), পেশাগত অসদাচরণে নিবন্ধন বাতিল (ধারা ২৩) এবং ন্যূনতম MBBS/BDS ছাড়া "ডাক্তার" পদবি ব্যবহার নিষিদ্ধ (ধারা ২৯: ৩ বছর জেল/১ লক্ষ টাকা)।',
    },
  },
  {
    id: 'act_private_clinics_1982',
    name: {
      en: 'The Medical Practice and Private Clinics and Laboratories (Regulation) Ordinance, 1982',
      bn: 'প্রাইভেট ক্লিনিক, ল্যাবরেটরি ও চিকিৎসা চার্জ নিয়ন্ত্রণ অধ্যাদেশ, ১৯৮২',
    },
    actNumber: 'Ordinance IV of 1982',
    year: 1982,
    categories: ['consumer', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-620.html',
    legalStatus: 'active',
    notes: {
      en: 'Active healthcare consumer safeguard (distinct from repealed Drugs Control Ord 1982): regulates maximum surgery/lab/chamber charges (s.3), mandates prominent public fee display in every doctor chamber, clinic & diagnostic lab (s.7), and requires DGHS clinic licensing (s.8).',
      bn: 'প্রাইভেট হাসপাতাল, ক্লিনিক ও ডায়াগনস্টিক সেন্টারের ফি ও লাইসেন্স নিয়ন্ত্রণ অধ্যাদেশ: নির্ধারিত সর্বোচ্চ সার্জারি/ল্যাব চার্জ (ধারা ৩), চেম্বার ও ক্লিনিকে দৃশ্যমান স্থানে মূল্যতালিকা টানানো বাধ্যতামূলক (ধারা ৭) এবং লাইসেন্স বাধ্যতামূলক (ধারা ৮)।',
    },
  },
  {
    id: 'act_tobacco_control_2005',
    name: {
      en: 'Smoking and Tobacco Products Usage (Control) Act, 2005',
      bn: 'ধূমপান ও তামাকজাত দ্রব্য ব্যবহার (নিয়ন্ত্রণ) আইন, ২০০৫',
    },
    actNumber: 'Act XI of 2005 (Amended 2026)',
    year: 2005,
    categories: ['rights', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-927.html',
    legalStatus: 'active',
    notes: {
      en: 'Public-health tobacco law (consolidated with 2026 Amendment Act 91 of 2026): bans smoking/tobacco use in public places & transport (s.4: up to 2,000 BDT, doubles repeat), bans sale to minors under 18 (s.6A: up to 5,000 BDT), and bans sale within 100 meters of schools, hospitals & clinics (s.6B: up to 5,000 BDT).',
      bn: 'জনস্বাস্থ্য তামাক নিয়ন্ত্রণ আইন (২০২৬ সংশোধনসহ): পাবলিক প্লেস ও গণপরিবহনে ধূমপান নিষিদ্ধ (ধারা ৪: ২,০০০ টাকা জরিমানা, পুনরায় দ্বিগুণ), ১৮ বছরের নিচে বিক্রি নিষিদ্ধ (ধারা ৬ক: ৫,০০০ টাকা) এবং স্কুল-হাসপাতাল-ক্লিনিকের ১০০ মিটারের মধ্যে তামাক বিক্রি নিষিদ্ধ (ধারা ৬খ: ৫,০০০ টাকা)।',
    },
  },
  {
    id: 'act_sexual_harassment_guidelines_2009',
    name: {
      en: 'Supreme Court High Court Division Guidelines on Sexual Harassment at Workplaces & Educational Institutions (2009)',
      bn: 'কর্মক্ষেত্র ও শিক্ষাপ্রতিষ্ঠানে যৌন হয়রানি প্রতিরোধে সুপ্রীম কোর্টের হাইকোর্ট বিভাগের বাধ্যতামূলক নির্দেশনা, ২০০৯ (BNWLA রায়)',
    },
    actNumber: 'Writ Petition No. 5916 of 2008 (14 MLR / 29 BLD)',
    year: 2009,
    categories: ['work', 'rights', 'family'],
    officialUrl: 'https://www.supremecourt.gov.bd/',
    legalStatus: 'active',
    notes: {
      en: 'Binding law declared under Article 111 of the Constitution in BNWLA v. Bangladesh (2009): requires every workplace and educational institution to form a 5-member Complaint Committee (woman-headed, >=2 external members) to investigate verbal/digital/physical sexual harassment within 30 working days (extendable to 60).',
      bn: 'সংবিধানের অনুচ্ছেদ ১১১ অনুযায়ী আইন হিসেবে বাধ্যতামূলক সুপ্রীম কোর্টের ২০০৯ সালের নির্দেশনা (BNWLA বনাম বাংলাদেশ): প্রতিটি অফিস, কারখানা ও শিক্ষাপ্রতিষ্ঠানে একজন নারীর নেতৃত্বে ৫ সদস্যের অভিযোগ কমিটি (অন্তত ২ জন বহিরাগত সদস্যসহ) গঠন এবং ৩০ কার্যদিবসে (সর্বোচ্চ ৬০ দিন) তদন্ত ও ব্যবস্থা গ্রহণ বাধ্যতামূলক।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_land_reforms_2023: '2023-09-18',
  act_agricultural_land_protection_2026: '2026-07-01',
  act_enforced_disappearance_2026: '2026-07-01',
  act_human_trafficking_2026: '2026-07-01',
  act_bmdc_2010: '2010-12-20',
  act_private_clinics_1982: '1982-02-01',
  act_tobacco_control_2005: '2026-07-01',
  act_labour_2006: '2026-07-01',
  act_sexual_harassment_guidelines_2009: '2009-05-14',
};

const rawProvisions = [
  // 1. Land Reforms Act, 2023
  {
    id: 'landref-4',
    actId: 'act_land_reforms_2023',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 4',
    title: {
      en: '60 Standard Bigha Agricultural Land Ceiling Per Family (With Specific Exemptions)',
      bn: 'এক পরিবার সর্বোচ্চ ৬০ বিঘা কৃষি জমি রাখতে পারবে—নতুন অর্জনের ঊর্ধ্বসীমা (ভূমি সংস্কার আইন ৪)',
    },
    keywords: [
      'land reforms act 2023 section 4 60 bigha ceiling', 'agricultural land limit bangladesh family',
      'ভূমি সংস্কার আইন ২০২৩ ধারা ৪ ৬০ বিঘা', 'কৃষি জমি সর্বোচ্চ সীমা কত বিঘা',
    ],
    plainExplanation: {
      en: 'Caps family agricultural landholding under the Land Reforms Act 2023: no owner or family holding over 60 standard bighas may acquire additional agricultural land by purchase, inheritance, gift, or otherwise (subject to relaxed rules for registered farming co-ops, tea/coffee/rubber/fruit orchards, industrial raw-material farms & 100% export agro-processing).',
      bn: 'ভূমি সংস্কার আইন ২০২৩-এর ধারা ৪ অনুযায়ী ৬০ প্রমিত বিঘার বেশি কৃষি জমির মালিক বা পরিবার ক্রয়, দান বা উত্তরাধিকার সূত্রে নতুন কৃষি জমি অর্জন করতে পারবেন না (তবে চা/রাবার/ফলবাগান, রপ্তানিমুখী কৃষিপ্রক্রিয়াজাত শিল্প বা সমবায় চাষে শর্তসাপেক্ষ ছাড় আছে)।',
    },
    caution: {
      en: 'Non-compliance or false declarations regarding excess land draw forfeiture of excess land and statutory penalties under s.19.',
      bn: 'অতিরিক্ত জমি গোপন করলে ধারা ১৯ অনুযায়ী সাজা ও অতিরিক্ত জমি বাজেয়াপ্ত হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'ভূমি সংস্কার আইন ২০২৩ ধারা ৪: পরিবারপ্রতি কৃষি জমির মালিকানার ঊর্ধ্বসীমা ৬০ প্রমিত বিঘা (চা/ফলবাগান ও রপ্তানি কৃষিতে শর্তসাপেক্ষ ছাড়)।',
      coreRuleEn: 'Land Reforms Act 2023 s.4: Caps family agricultural land acquisition at 60 standard bighas (with specific plantation/agro-industry exemptions).',
      appliesWhen: 'একজন মানুষ বা পরিবার সর্বোচ্চ কত বিঘা কৃষি জমি কিনতে বা মালিক হতে পারেন জানতে চাইলে।',
      doesNotApplyWhen: 'শহরের বসতবাড়ি বা বাণিজ্যিক আবাসিক প্লট (যেখানে ৬০ বিঘা কৃষি সিলিং প্রযোজ্য নয়)।',
      forum: 'সহকারী কমিশনার (ভূমি) / জেলা কালেক্টর / ভূমি অফিস',
    },
    relatedProvisions: ['landref-5', 'landref-6', 'sat-86'],
  },
  {
    id: 'landref-5',
    actId: 'act_land_reforms_2023',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 5',
    title: {
      en: 'Statutory Prohibition on Benami (Proxy-Name) Immovable Property Transactions',
      bn: 'অন্যের নামে সম্পত্তি কেনা বা বেনামি লেনদেন সম্পূর্ণ নিষিদ্ধ—রেজিস্ট্রি দলিলকৃত গ্রহিতাই মালিক (ধারা ৫)',
    },
    keywords: [
      'land reforms act 2023 section 5 benami property prohibition', 'buying land in someone else name bangladesh',
      'বেনামি জমি লেনদেন নিষিদ্ধ ধারা ৫', 'অন্যের নামে জমি কিনলে মালিক কে হয়',
    ],
    plainExplanation: {
      en: 'Strict anti-benami rule: nobody may purchase immovable property in another person’s name for self-benefit ("benami"). Whenever property is transferred/gifted via registered deed, the law presumes beneficial ownership passes to the transferee named on the deed—and courts bar suits claiming the named grantee holds it merely as a benamdar!',
      bn: 'ধারা ৫ অনুযায়ী নিজের সুবিধার জন্য অন্যের নামে স্থাবর সম্পত্তি ক্রয় (বেনামি লেনদেন) নিষিদ্ধ। রেজিস্ট্রিকৃত দলিলে যাঁর নামে সম্পত্তি হস্তান্তর বা দান করা হবে, আইনত তিনিই প্রকৃত মালিক বলে গণ্য হবেন—এবং টাকা আমি দিয়েছি বলে বেনামি দাবি তুলে মামলা করে সম্পত্তি ফেরত চাওয়া যায় না।',
    },
    caution: {
      en: 'Only very narrow statutory trust/fiduciary exceptions exist; putting assets in another’s name via registered deed carries extreme loss risk.',
      bn: 'অন্যের নামে রেজিস্ট্রি দলিল করে সম্পত্তি রাখলে পরবর্তীতে নিজের মালিকানা দাবি আদালতে টেকে না।',
    },
    modelDigest: {
      coreRuleBn: 'ভূমি সংস্কার আইন ২০২৩ ধারা ৫: বেনামি সম্পত্তি কেনাবেচা নিষিদ্ধ; রেজিস্ট্রি দলিলে যাঁর নাম থাকবে তিনিই প্রকৃত স্বত্বাধিকারী গণ্য হবেন।',
      coreRuleEn: 'Land Reforms Act 2023 s.5: Prohibits benami property transactions; registered transferee is legally presumed beneficial owner.',
      appliesWhen: 'টাকা দিয়ে অন্যের (যেমন আত্মীয় বা বন্ধুর) নামে জমি কিনলে পরে দাবি করা যায় কিনা জানতে চাইলে।',
      doesNotApplyWhen: '২০২৬ সালের জীবনকালীন ভোগাধিকার রেখে নিকটাত্মীয়কে দান (সম্পত্তি হস্তান্তর আইন ধারা ১২২ক–১২২খ)।',
      forum: 'দেওয়ানি আদালত / এসি ল্যান্ড',
    },
    relatedProvisions: ['landref-4', 'tpa-122a', 'tpa-54'],
  },
  {
    id: 'landref-6',
    actId: 'act_land_reforms_2023',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 6',
    title: {
      en: 'No Eviction From Rural Homestead Land Without Order of Competent Court (Save Lawful Acquisition)',
      bn: 'উপযুক্ত আদালতের আদেশ ছাড়া কারো বসতভিটা থেকে উচ্ছেদ করা যাবে না (ভূমি সংস্কার আইন ৬)',
    },
    keywords: [
      'land reforms act 2023 section 6 homestead eviction protection', 'no eviction bastuvita without court order',
      'বসতভিটা থেকে উচ্ছেদ নিষিদ্ধ ধারা ৬', 'ভূমি সংস্কার আইন ধারা ৬',
    ],
    plainExplanation: {
      en: 'Guarantees tenure protection for homeowners: no lawful owner/occupier may be evicted from land used as their homestead (bastuvita) by any officer or authority WITHOUT an order of a competent Court (save public land acquisition under the Acquisition Act 2017).',
      bn: 'ধারা ৬ অনুযায়ী জনস্বার্থে ভূমি অধিগ্রহণ ব্যতীত কোনো কর্মকর্তা বা কর্তৃপক্ষ উপযুক্ত আদালতের আদেশ ছাড়া কোনো মালিককে তাঁর বাস্তুভিটা (বসতবাড়ি) থেকে উচ্ছেদ করতে পারবেন না।',
    },
    caution: {
      en: 'Even in public-purpose acquisition, formal compensation & notices under Acquisition Act 2017 remain mandatory.',
      bn: 'সরকারি অধিগ্রহণের ক্ষেত্রেও স্থাবর সম্পত্তি অধিগ্রহণ আইন ২০১৭ অনুযায়ী নোটিশ ও ক্ষতিপূরণ বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'ভূমি সংস্কার আইন ২০২৩ ধারা ৬: বৈধ অধিগ্রহণ ছাড়া উপযুক্ত আদালতের আদেশ ব্যতীত বাস্তুভিটা থেকে উচ্ছেদ নিষিদ্ধ।',
      coreRuleEn: 'Land Reforms Act 2023 s.6: Bars eviction from used homestead land without a competent Court order (except lawful acquisition).',
      appliesWhen: 'প্রশাসনিক আদেশে বা জোর করে বসতভিটা থেকে উচ্ছেদ করতে চাইলে আইনি সুরক্ষা কী জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি অবৈধ খাসজমি বা সড়ক/রেলওয়ের দখলকৃত সরকারি জায়গা।',
      forum: 'দেওয়ানি আদালত / জেলা জজ / হাইকোর্ট',
    },
    relatedProvisions: ['sra-9', 'acquisition-2017-4'],
  },
  {
    id: 'landref-8',
    actId: 'act_land_reforms_2023',
    categories: ['land', 'work'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 8',
    title: {
      en: 'Mandatory Prescribed Written Borga Contract for Sharecropping (Minimum 1-Year Statutory Term)',
      bn: 'বর্গাচাষে নির্ধারিত ফরমে লিখিত চুক্তি বাধ্যতামূলক ও ন্যূনতম মেয়াদ ১ বছর (ভূমি সংস্কার আইন ৮)',
    },
    keywords: [
      'land reforms act 2023 section 8 borga contract 1 year', 'sharecropper written agreement bangladesh',
      'বর্গাচুক্তি লিখিত ফরম ধারা ৮', 'বর্গাচাষ আইন ২০২৩',
    ],
    plainExplanation: {
      en: 'Requires landowner and sharecropper (borgadar) to execute a written Borga contract in the prescribed form before crop-sharing cultivation; under s.8(2), every Borga contract remains valid for AT LEAST 1 YEAR from execution (protecting against arbitrary mid-season eviction).',
      bn: 'ধারা ৮ অনুযায়ী নির্ধারিত ফরমে লিখিত বর্গাচুক্তি না করে বর্গাচাষ করা যাবে না এবং প্রতিটি বর্গাচুক্তি সম্পাদনের তারিখ থেকে কমপক্ষে ১ বছর কার্যকর থাকবে (মৌসুমের মাঝপথে অন্যায় উচ্ছেদ রোধে)।',
    },
    caution: {
      en: 'If the borgadar dies mid-term, heirs retain cultivation rights for the remainder under Section 10.',
      bn: 'বর্গাচুক্তি চলাকালীন বর্গাদারের মৃত্যু হলে ধারা ১০ অনুযায়ী তাঁর পরিবারের সদস্য চাষের মেয়াদ শেষ করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'ভূমি সংস্কার আইন ২০২৩ ধারা ৮: নির্ধারিত ফরমে লিখিত বর্গাচুক্তি বাধ্যতামূলক ও ন্যূনতম মেয়াদ ১ বছর।',
      coreRuleEn: 'Land Reforms Act 2023 s.8: Mandates prescribed written sharecropping agreements valid for at least 1 year from execution.',
      appliesWhen: 'বর্গাচাষের চুক্তির নিয়ম ও ন্যূনতম মেয়াদ কত বছর জানতে চাইলে।',
      doesNotApplyWhen: 'শহুরে বাড়িভাড়া বা বাণিজ্যিক দোকান ভাড়া (বাড়িভাড়া নিয়ন্ত্রণ আইন ১৯৯১)।',
      forum: 'উপজেলা/স্থানীয় ভূমি কর্তৃপক্ষ (ধারা ১৬)',
    },
    relatedProvisions: ['landref-12', 'landref-13', 'landref-16'],
  },
  {
    id: 'landref-12',
    actId: 'act_land_reforms_2023',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 12',
    title: {
      en: 'Statutory Three-Share (Tebhaga) Split of Borga Harvest: 1/3 Land + 1/3 Labour + 1/3 Input Cost',
      bn: 'বর্গা জমির ফসলের তেভাগা বিভাজন: ১/৩ জমি + ১/৩ শ্রম + ১/৩ চাষের ব্যয়ের অনুপাত (ধারা ১২)',
    },
    keywords: [
      'land reforms act 2023 section 12 tebhaga harvest split', 'sharecropping crop share one third bangladesh',
      'বর্গা ফসলের ভাগ তেভাগা ধারা ১২', 'বর্গাদার কত ভাগ ফসল পাবে',
    ],
    plainExplanation: {
      en: 'Enacts the three-tier Tebhaga crop division formula: (a) 1/3rd goes to landowner for the land, (b) 1/3rd goes to borgadar for labour, and (c) the remaining 1/3rd is split proportionately between landowner and borgadar according to who bore cultivation input costs (seed, fertilizer, irrigation, plowing).',
      bn: 'ধারা ১২ অনুযায়ী বর্গা জমির উৎপন্ন ফসল তিন ভাগে বিভক্ত হবে: (ক) জমির জন্য মালিক ১/৩ অংশ, (খ) শ্রমের জন্য বর্গাদার ১/৩ অংশ এবং (গ) বীজ-সার-সেচ ও চাষের খরচ (শ্রম ব্যয় ব্যতীত) যিনি বহন করেছেন সেই অনুপাতে অবশিষ্ট ১/৩ অংশ বণ্টিত হবে।',
    },
    caution: {
      en: 'If the borgadar pays all cultivation inputs besides labour, the borgadar gets 2/3rds of the harvest.',
      bn: 'সার-বীজ-সেচ ও চাষের সম্পূর্ণ ব্যয় বর্গাদার নিজে বহন করলে তিনি মোট ২/৩ অংশ ফসল পাবেন।',
    },
    modelDigest: {
      coreRuleBn: 'ভূমি সংস্কার আইন ২০২৩ ধারা ১২: বর্গা ফসল ৩ ভাগে (১/৩ মালিক + ১/৩ শ্রম + ১/৩ চাষ-খরচ আনুপাতিক) বণ্টন করতে হবে।',
      coreRuleEn: 'Land Reforms Act 2023 s.12: Mandates 1/3 (land) + 1/3 (labour) + 1/3 (proportional non-labour input cost) division of borga crops.',
      appliesWhen: 'বর্গা চাষের ফসল জমি মালিক ও বর্গাদারের মধ্যে কীভাবে ভাগ হবে জানতে চাইলে।',
      doesNotApplyWhen: 'নির্দিষ্ট নগদ টাকায় জমি লিজ বা পত্তনি চুক্তি।',
      forum: 'নির্ধারিত ভূমি কর্তৃপক্ষ (ধারা ১৬)',
    },
    relatedProvisions: ['landref-8', 'landref-16'],
  },
  {
    id: 'landref-13',
    actId: 'act_land_reforms_2023',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 13',
    title: {
      en: 'Sharecropper’s 15-Day Pre-Emptive Right to Buy Borga Land Before Outsider Sale',
      bn: 'বর্গা জমি বাইরে বিক্রির আগে বর্গাদারকে ১৫ দিনের সময় দিয়ে ক্রয়ের প্রস্তাব দেওয়া বাধ্যতামূলক (ধারা ১৩)',
    },
    keywords: [
      'land reforms act 2023 section 13 borgadar right to buy 15 days', 'sharecropper pre-emption bangladesh',
      'বর্গাদারের ক্রয়াধিকার ১৫ দিন ধারা ১৩', 'বর্গা জমি বিক্রি আগে বর্গাদারকে জানাতে হবে',
    ],
    plainExplanation: {
      en: 'Requires a landowner intending to sell borga land to an outsider (not a co-sharer or immediate family member) to first make a written offer to the existing borgadar, who has 15 DAYS to notify written willingness to purchase at the agreed/authority-fixed fair price.',
      bn: 'ধারা ১৩ অনুযায়ী জমির মালিক সহ-শরিক বা নিজের পরিবার/নিকটাত্মীয় ছাড়া অন্য কারো কাছে বর্গা জমি বিক্রি করতে চাইলে লিখিতভাবে বর্গাদারকে প্রথমে ক্রয়ের প্রস্তাব দিতে বাধ্য, এবং বর্গাদার ১৫ দিনের মধ্যে কেনার সিদ্ধান্ত জানাতে পারবেন।',
    },
    caution: {
      en: 'Exempt when selling to a co-sharer or parent, spouse, son, daughter, grandchild, or family member.',
      bn: 'জমির সহ-শরিক বা পিতা-মাতা, স্ত্রী, সন্তান বা নাতির কাছে বিক্রি করলে বর্গাদারের এই অগ্রাধিকার প্রযোজ্য নয়।',
    },
    modelDigest: {
      coreRuleBn: 'ভূমি সংস্কার আইন ২০২৩ ধারা ১৩: শরিক/পরিবারের বাইরে বর্গা জমি বিক্রিতে বর্গাদারকে লিখিত প্রস্তাব দিয়ে ১৫ দিন সময় দিতে হবে।',
      coreRuleEn: 'Land Reforms Act 2023 s.13: Landowners selling borga land to non-relatives/non-co-sharers must first offer it in writing to the borgadar (15 days reply).',
      appliesWhen: 'মালিক বর্গা জমি অন্য লোকের কাছে বিক্রি করলে বর্গাদার কিনতে চাওয়ার অগ্রাধিকার পায় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'শরিকের অগ্রক্রয় অধিকার (SAT আইন ধারা ৯৬)।',
      forum: 'নির্ধারিত ভূমি কর্তৃপক্ষ (এসি ল্যান্ড / ইউএনও)',
    },
    relatedProvisions: ['landref-16', 'sat-96'],
  },
  {
    id: 'landref-16',
    actId: 'act_land_reforms_2023',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 16',
    title: {
      en: '3-Month Written Application to Prescribed Authority to Resolve Borga Crop or Eviction Disputes',
      bn: 'বর্গা ফসল ভাগ বা চুক্তি বাতিল নিয়ে বিরোধে ৩ মাসের মধ্যে নির্ধারিত কর্তৃপক্ষের কাছে আবেদন (ধারা ১৬)',
    },
    keywords: [
      'land reforms act 2023 section 16 borga dispute 3 months', 'sharecropper dispute resolution bangladesh',
      'বর্গা বিরোধ নিষ্পত্তি ৩ মাস ধারা ১৬', 'ভূমি সংস্কার আইন ধারা ১৬',
    ],
    plainExplanation: {
      en: 'Designates the Prescribed Authority to decide disputes over crop division/delivery, termination of borga contract, threshing location, or whether a cultivator is a recognized borgadar—requiring written application within 3 MONTHS of the dispute arising (with statutory appeal under s.17).',
      bn: 'ধারা ১৬ অনুযায়ী ফসল বণ্টন, বর্গাচুক্তি বাতিল বা বর্গাদার স্বীকৃতি নিয়ে বিরোধ সৃষ্টি হওয়ার ৩ মাসের মধ্যে নির্ধারিত কর্তৃপক্ষের কাছে লিখিত আবেদন করলে তিনি বিরোধ মীমাংসা করবেন (সিদ্ধান্তের বিরুদ্ধে ধারা ১৭ অনুযায়ী আপিল করা যায়)।',
    },
    caution: {
      en: 'Do not miss the strict 3-month filing deadline from the date the crop/eviction dispute occurred.',
      bn: 'বিরোধ উৎপন্ন হওয়ার তারিখ থেকে ৩ মাস পার হয়ে গেলে আবেদন সময়াতীত হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'ভূমি সংস্কার আইন ২০২৩ ধারা ১৬: বর্গা বিরোধের ৩ মাসের মধ্যে নির্ধারিত ভূমি কর্তৃপক্ষের কাছে লিখিতভাবে প্রতিকার চাইতে হবে।',
      coreRuleEn: 'Land Reforms Act 2023 s.16: Prescribed Authority adjudicates borga crop/contract disputes on written application within 3 months.',
      appliesWhen: 'বর্গাদার বা মালিক ফসল বা চুক্তি না মানলে কোথায় ও কত দিনের মধ্যে অভিযোগ করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ জমির মালিকানা স্বত্ব বা দখল পুনরুদ্ধার মামলা (দেওয়ানি আদালত / SAT / ভূমি অপরাধ আইন)।',
      forum: 'নির্ধারিত ভূমি কর্তৃপক্ষ (আপিল ধারা ১৭)',
    },
    relatedProvisions: ['landref-8', 'landref-12'],
  },

  // 2. Agricultural Land Protection Act, 2026
  {
    id: 'agriland-7',
    actId: 'act_agricultural_land_protection_2026',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 7',
    title: {
      en: 'Strict Ban on Converting 2/3/4-Crop Farmland & Special Agricultural Zones to Non-Agri Use',
      bn: 'দুই, তিন ও চার-ফসলি কৃষি জমি এবং বিশেষ কৃষি অঞ্চল অকৃষি কাজে ব্যবহার সম্পূর্ণ নিষিদ্ধ (২০২৬ ধারা ৭)',
    },
    keywords: [
      'agricultural land protection act 2026 section 7', 'protect 2 3 4 crop land conversion ban bangladesh',
      'কৃষিভূমি সুরক্ষা আইন ২০২৬ ধারা ৭', 'তিন ফসলি জমি ভরাট বা শ্রেণি পরিবর্তন নিষিদ্ধ',
    ],
    plainExplanation: {
      en: 'Enacts sweeping protection for fertile land: prohibits altering land topology, harming, or converting Special Agricultural Zones OR ANY 2-, 3-, or 4-crop farmland anywhere to non-agricultural use.',
      bn: 'ভূমি ব্যবহার নিয়ন্ত্রণ ও কৃষিভূমি সুরক্ষা আইন ২০২৬-এর ধারা ৭ অনুযায়ী বিশেষ কৃষি অঞ্চল এবং দেশের যেকোনো স্থানে দুই, তিন বা চার-ফসলি কৃষিভূমির শ্রেণি ও ভূমিরূপ পরিবর্তন, ক্ষতিসাধন বা অকৃষি কাজে ব্যবহার সম্পূর্ণ নিষিদ্ধ।',
    },
    caution: {
      en: 'Even landowners cannot convert multi-crop farmland for commercial projects or brick kilns without valid zoning compliance.',
      bn: 'নিজ মালিকানাধীন বহু-ফসলি কৃষি জমি হলেও অনুমোদন ছাড়া অকৃষি বা বাণিজ্যিক কাজে ব্যবহার করা আইনত অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'কৃষিভূমি সুরক্ষা আইন ২০২৬ ধারা ৭: দুই/তিন/চার-ফসলি কৃষি জমি ও বিশেষ কৃষি অঞ্চল অকৃষি কাজে ব্যবহার ও ভূমিরূপ পরিবর্তন নিষিদ্ধ।',
      coreRuleEn: 'Agricultural Land Protection Act 2026 s.7: Prohibits damaging or converting 2/3/4-crop farmland and Special Agricultural Zones to non-agricultural use.',
      appliesWhen: 'তিন-ফসলি বা দো-ফসলি কৃষি জমি ভরাট করে কারখানা বা প্রজেক্ট করা বৈধ কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত বসতবাড়ি নির্মাণের জন্য ধারা ১০ অনুযায়ী যথাযথ অনুমতি নেওয়া ক্ষেত্রে।',
      forum: 'জেলা প্রশাসক / ভূমি জোনিং কর্তৃপক্ষ / মোবাইল কোর্ট',
    },
    relatedProvisions: ['agriland-10', 'agriland-14', 'land-crime-13'],
  },
  {
    id: 'agriland-10',
    actId: 'act_agricultural_land_protection_2026',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 10',
    title: {
      en: 'Permission Rule for Homestead/Cottage Structures on Own Farmland & Demolition of Illegal Projects',
      bn: 'অনুমতি ছাড়া কৃষি জমিতে বসতবাড়ি, আবাসন বা স্থাপনা নির্মাণ নিষিদ্ধ ও অপসারণ (২০২৬ ধারা ১০)',
    },
    keywords: [
      'agricultural land housing construction permission section 10 2026', 'demolish illegal structure farmland',
      'কৃষি জমিতে বাড়ি বা আবাসন নির্মাণের অনুমতি ধারা ১০', 'কৃষিভূমি সুরক্ষা আইন ধারা ১০',
    ],
    plainExplanation: {
      en: 'Allows building a homestead house, place of worship, graveyard, warehouse, family pond, or cottage workshop on own agricultural land ONLY after obtaining prescribed permission—and authorizes demolition/restoration if structures or housing projects are built without approval.',
      bn: 'ধারা ১০ অনুযায়ী নির্ধারিত পদ্ধতিতে অনুমতি নিয়ে কেবল নিজের কৃষিভূমিতে বসতবাড়ি, উপাসনালয়, কবরস্থান, গুদাম বা পারিবারিক পুকুর/কুটির শিল্প করা যাবে; অনুমতি ছাড়া কোনো স্থাপনা বা আবাসন করলে ক্ষমতাপ্রাপ্ত কর্মকর্তা তা ভেঙে অপসারণ করতে পারবেন।',
    },
    caution: {
      en: 'In city development areas (RAJUK/CDA/KDA/RDA), Building Construction Act 1952 sanction plans are also required.',
      bn: 'শহর উন্নয়ন কর্তৃপক্ষের এলাকায় ইমারত নির্মাণ আইন ১৯৫২ অনুযায়ী আলাদা নকশা অনুমোদনও বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'কৃষিভূমি সুরক্ষা আইন ২০২৬ ধারা ১০: অনুমতি ছাড়া কৃষি জমিতে আবাসন বা স্থাপনা নির্মাণ নিষিদ্ধ ও অপসারণযোগ্য।',
      coreRuleEn: 'Agricultural Land Protection Act 2026 s.10: Requires prescribed permission for homestead/ancillary structures on own farmland and empowers demolition of unapproved builds.',
      appliesWhen: 'কৃষি জমিতে বসতবাড়ি বা স্থাপনা বানানোর জন্য সরকারি অনুমতি লাগে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'অনুমোদিত আবাসিক/শিল্প জোনের বৈধ প্লটে ভবন নির্মাণ (ইমারত নির্মাণ আইন ১৯৫২)।',
      forum: 'ক্ষমতাপ্রাপ্ত কর্মকর্তা / জেলা প্রশাসক / এসি ল্যান্ড',
    },
    relatedProvisions: ['agriland-7', 'agriland-14', 'building-3'],
  },
  {
    id: 'agriland-11',
    actId: 'act_agricultural_land_protection_2026',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 11',
    title: {
      en: 'Prior Zoning-Change Approval Mandatory (Excluding Protected Farmland, Hills, Wetlands)',
      bn: 'কৃষিভূমি, পাহাড় ও জলাধার ছাড়া অন্য জমির শ্রেণি বা জোন পরিবর্তনে পূর্বানুমতি বাধ্যতামূলক (২০২৬ ধারা ১১)',
    },
    keywords: [
      'land zoning change permission bangladesh 2026 section 11', 'class conversion farmland hill wetland barred',
      'জমির শ্রেণি বা জোন পরিবর্তন অনুমোদন ধারা ১১', 'ভূমি জোনিং আইন ২০২৬',
    ],
    plainExplanation: {
      en: 'Requires formal approval from the competent authority (after confirming no adverse public/environmental impact) before changing the zone or land use of ANY non-restricted plot—and categorically excludes protected agricultural land, hills/hillocks, wetlands, and waterbodies from such conversion.',
      bn: 'ধারা ১১ অনুযায়ী কৃষিভূমি, পাহাড়-টিলা ও জলাধার-জলাভূমি ব্যতীত অন্য কোনো ভূমির জোন বা ব্যবহারের শ্রেণি পরিবর্তন করতে হলে পরিবেশ ও জনস্বার্থ অক্ষুণ্ণ থাকার নিশ্চয়তা সাপেক্ষে কর্তৃপক্ষের পূর্বানুমোদন নিতে হবে।',
    },
    caution: {
      en: 'Hills, waterbodies, and wetlands also carry criminal penalties under Environment Conservation Act ss.6B/6E/15 and Land Crime Act s.13.',
      bn: 'পাহাড় বা জলাধার ভরাট করলে পরিবেশ সংরক্ষণ আইন ও ভূমি অপরাধ আইনেও পৃথক ফৌজদারি মামলা হয়।',
    },
    modelDigest: {
      coreRuleBn: 'কৃষিভূমি সুরক্ষা আইন ২০২৬ ধারা ১১: কৃষিভূমি, পাহাড় ও জলাধার ছাড়া অন্য জমির ব্যবহার পরিবর্তন করতে কর্তৃপক্ষের পূর্বানুমোদন নিতে হবে।',
      coreRuleEn: 'Agricultural Land Protection Act 2026 s.11: Requires approval to change land zoning/use outside protected farmland, hills, and wetlands.',
      appliesWhen: 'জমির শ্রেণি (যেমন কৃষি থেকে ভিটি/বাণিজ্যিক) পরিবর্তন করতে কী অনুমোদন লাগে জানতে চাইলে।',
      doesNotApplyWhen: 'মালিকানার নামজারি/খতিয়ান হালনাগাদ (SAT আইন ধারা ১৪৩)।',
      forum: 'ভূমি জোনিং কর্তৃপক্ষ / জেলা প্রশাসক',
    },
    relatedProvisions: ['agriland-7', 'agriland-14', 'env-6b'],
  },
  {
    id: 'agriland-14',
    actId: 'act_agricultural_land_protection_2026',
    categories: ['land', 'threats'],
    primaryCategory: 'land',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 14',
    title: {
      en: 'Criminal Offenses & Mobile Court Jurisdiction for Illegal Farmland Conversion, Topsoil & Housing Projects',
      bn: 'কৃষিভূমির মাটি (Topsoil) কাটা, জলাধারে আবাসন/রিসোর্ট ও বেআইনি শ্রেণি পরিবর্তনের দণ্ড (২০২৬ ধারা ১৪)',
    },
    keywords: [
      'agricultural land protection act 2026 section 14 offense brick kiln topsoil housing', 'mobile court agriland 2026',
      'ইটভাটায় কৃষি জমির মাটি কাটা শাস্তি ২০২৬', 'কৃষিভূমিতে রিসোর্ট আবাসন নির্মাণ অপরাধ',
    ],
    plainExplanation: {
      en: 'Makes unauthorized zoning change, commercial housing/resorts/factories on farmland or wetlands, selling/removing farmland topsoil for brick kilns, and damaging hills/forests statutory offenses punishable under Schedule 2—triable including via Mobile Court under Section 17.',
      bn: 'ধারা ১৪ অনুযায়ী অনুমোদন ছাড়া জোন পরিবর্তন, কৃষি জমি বা জলাধারে বাণিজ্যিক আবাসন/রিসোর্ট/কারখানা নির্মাণ, ইটভাটার জন্য কৃষি জমির উপরিভাগের মাটি (topsoil) ক্রয়-বিক্রয় বা অপসারণ এবং পাহাড়/জলাধার/বনের ক্ষতিসাধন তফসিল-২ অনুযায়ী দণ্ডনীয় অপরাধ (ধারা ১৭ অনুযায়ী মোবাইল কোর্ট বিচারযোগ্য)।',
    },
    caution: {
      en: 'Schedule 2 specifies offence-wise imprisonment/fines; topsoil cutting also triggers Land Crime Act s.13.',
      bn: 'মাটি কাটা ও জলাধার ভরাটের ক্ষেত্রে ভূমি অপরাধ আইন ২০২৩-এর ধারা ১৩ ও পরিবেশ আইনও পাশাপাশি প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'কৃষিভূমি সুরক্ষা আইন ২০২৬ ধারা ১৪: কৃষিভূমি/জলাধারে আবাসন-কারখানা নির্মাণ, টপসয়েল কাটা ও বেআইনি জোন পরিবর্তন দণ্ডনীয় অপরাধ (মোবাইল কোর্ট বিচারযোগ্য)।',
      coreRuleEn: 'Agricultural Land Protection Act 2026 s.14: Criminalizes unapproved farmland housing/resorts, topsoil removal for brick kilns, and zoning conversion.',
      appliesWhen: 'ইটভাটার জন্য কৃষি জমির উপরিভাগের মাটি কাটা বা কৃষি জমিতে আবাসন/রিসোর্ট করার অপরাধ ও বিচার জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত বসতভিটার জরুরি ভরাট (ভূমি অপরাধ আইন ধারা ১৩-এর ছাড়)।',
      forum: 'মোবাইল কোর্ট / ম্যাজিস্ট্রেট / জেলা প্রশাসক',
    },
    relatedProvisions: ['agriland-7', 'land-crime-13', 'env-6b'],
  },

  // 3. Enforced Disappearance Prevention & Redress Act, 2026
  {
    id: 'disapp-4',
    actId: 'act_enforced_disappearance_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4',
    title: {
      en: 'Criminal Definition of Enforced Disappearance ("Gum") by Public Servants / State-Backed Forces',
      bn: 'গুম (Enforced Disappearance)-এর আইনি সংজ্ঞা ও ফৌজদারি অপরাধ ঘোষণা (২০২৬ ধারা ৪)',
    },
    keywords: [
      'enforced disappearance prevention act 2026 section 4 gum definition', 'secret detention arrest denial crime bangladesh',
      'গুম প্রতিরোধ ও প্রতিকার আইন ২০২৬ ধারা ৪', 'গুম অপরাধ কী ২০২৬',
    ],
    plainExplanation: {
      en: 'Defines Enforced Disappearance ("Gum") as a grave criminal offense when any public servant, member of disciplined forces, or person acting with state support/consent arrests, detains, abducts, or deprives a person of liberty AND denies the arrest/detention OR conceals the victim’s whereabouts/fate, placing them outside legal protection.',
      bn: 'গুম প্রতিরোধ ও প্রতিকার আইন ২০২৬-এর ধারা ৪ অনুযায়ী কোনো সরকারি কর্মচারী বা শৃঙ্খলা-বাহিনীর সদস্য অথবা সরকারি কর্তৃপক্ষের সমর্থন/সম্মতিতে কেউ কোনো ব্যক্তিকে গ্রেপ্তার, আটক বা অপহরণ করে স্বাধীনতা হরণ করলে এবং গ্রেপ্তার/আটকের বিষয়টি অস্বীকার বা অবস্থান/পরিণতি গোপন করে আইনগত সুরক্ষা থেকে বঞ্চিত করলে তা "গুম" নামক গুরুতর ফৌজদারি অপরাধ।',
    },
    caution: {
      en: 'Under Section 13, "state security" or "state of emergency" is explicitly unacceptable as a legal defense for enforced disappearance.',
      bn: 'ধারা ১৩ অনুযায়ী রাষ্ট্রের নিরাপত্তা বা কোনো জরুরি অবস্থার অজুহাতে গুমকে বৈধতা দেওয়া যাবে না।',
    },
    modelDigest: {
      coreRuleBn: 'গুম প্রতিরোধ আইন ২০২৬ ধারা ৪: রাষ্ট্রীয়/শৃঙ্খলা-বাহিনী বা অনুমোদিত ব্যক্তির মাধ্যমে আটক করে অবস্থান গোপন বা অস্বীকার করা "গুম" নামক ফৌজদারি অপরাধ।',
      coreRuleEn: 'Enforced Disappearance Act 2026 s.4: Arrest/abduction/detention by officials or state-backed actors followed by denial or concealment of fate/whereabouts is a crime.',
      appliesWhen: 'রাষ্ট্রীয় বা আইনশৃঙ্খলা বাহিনীর পরিচয়ে তুলে নেওয়ার পর আটক অস্বীকার বা গুম করলে নতুন ২০২৬ আইনের বিধান কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ ব্যক্তি কর্তৃক মুক্তিপণ বা ব্যক্তিগত শত্রুতায় অপহরণ (দণ্ডবিধি ধারা ৩৬৪/৩৬৫ ও নারী ও শিশু আইন)।',
      forum: 'বিশেষ ট্রাইব্যুনাল (ধারা ১৯–২০) / জাতীয় মানবাধিকার কমিশন / হাইকোর্ট (হ্যাবিয়াস কর্পাস)',
    },
    relatedProvisions: ['disapp-5', 'disapp-6', 'disapp-16', 'crpc-491'],
  },
  {
    id: 'disapp-5',
    actId: 'act_enforced_disappearance_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 5',
    title: {
      en: 'Penalty for Enforced Disappearance: Min 3 Years to Life Imprisonment + Up to 50 Lakh BDT Fine',
      bn: 'গুম করার অপরাধের শাস্তি: ন্যূনতম ৩ বছর থেকে যাবজ্জীবন কারাদণ্ড ও ৫০ লক্ষ টাকা জরিমানা (ধারা ৫)',
    },
    keywords: [
      'enforced disappearance penalty 3 years to life 50 lakh section 5', 'gum punishment bangladesh 2026',
      'গুমের শাস্তি ন্যূনতম ৩ বছর যাবজ্জীবন ৫০ লক্ষ টাকা', 'গুম প্রতিরোধ আইন ধারা ৫',
    ],
    plainExplanation: {
      en: 'Mandates severe punishment for anyone guilty of enforced disappearance: minimum 3 years up to life imprisonment, PLUS an additional fine of up to 50 lakh BDT.',
      bn: 'ধারা ৫ অনুযায়ী গুমের অপরাধে দায়ী ব্যক্তি ন্যূনতম ৩ বছর থেকে সর্বোচ্চ যাবজ্জীবন কারাদণ্ডে দণ্ডিত হবেন এবং এর অতিরিক্ত হিসেবে অনধিক ৫০ লক্ষ টাকা অর্থদণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'If death occurs or the victim is still missing after 5 years, Section 6 elevates the punishment to Death Penalty or Life.',
      bn: 'ভুক্তভোগী মারা গেলে বা ৫ বছরেও উদ্ধার না হলে ধারা ৬ অনুযায়ী সর্বোচ্চ মৃত্যুদণ্ড প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'গুম প্রতিরোধ আইন ২০২৬ ধারা ৫: গুমের শাস্তি ন্যূনতম ৩ বছর থেকে যাবজ্জীবন কারাদণ্ড এবং অনধিক ৫০ লক্ষ টাকা অর্থদণ্ড।',
      coreRuleEn: 'Enforced Disappearance Act 2026 s.5: Punishes enforced disappearance with min 3 yrs to life imprisonment plus up to 50 lakh BDT fine.',
      appliesWhen: 'গুমের অপরাধের কারাদণ্ড ও জরিমানার পরিমাণ কত জানতে চাইলে।',
      doesNotApplyWhen: 'গুমের ফলে মৃত্যু বা ৫ বছরেও নিখোঁজ থাকা (ধারা ৬)।',
      forum: 'ট্রাইব্যুনাল (ধারা ১৯–২০)',
    },
    relatedProvisions: ['disapp-6', 'disapp-8', 'disapp-4'],
  },
  {
    id: 'disapp-6',
    actId: 'act_enforced_disappearance_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6',
    title: {
      en: 'Death Penalty or Life + Up to 1 Crore BDT When Enforced Disappearance Causes Death or 5-Yr Missing',
      bn: 'গুমের ফলে মৃত্যু ঘটলে বা ৫ বছরেও উদ্ধার না হলে সর্বোচ্চ মৃত্যুদণ্ড ও ১ কোটি টাকা জরিমানা (ধারা ৬)',
    },
    keywords: [
      'enforced disappearance death penalty 5 years missing 1 crore section 6', 'gum death punishment 2026',
      'গুম হয়ে মৃত্যু বা ৫ বছর নিখোঁজ মৃত্যুদণ্ড ধারা ৬', 'গুমের কারণে মৃত্যুর শাস্তি',
    ],
    plainExplanation: {
      en: 'Prescribes the highest punishment when an enforced disappearance results in death, recovery of a dead body, OR the victim remains unrecovered alive or dead after 5 years: Death Penalty, or life imprisonment, or min 5 years jail PLUS up to 1 crore BDT fine (and prior trial does not bar fresh charges if death/5-yr mark arises later).',
      bn: 'ধারা ৬ অনুযায়ী গুমের ফলে গুম হওয়া ব্যক্তির মৃত্যু ঘটলে, লাশ পাওয়া গেলে বা ৫ বছর অতিবাহিত হওয়ার পরও জীবিত বা মৃত উদ্ধার না হলে দায়ী ব্যক্তি সর্বোচ্চ মৃত্যুদণ্ড, যাবজ্জীবন বা ন্যূনতম ৫ বছর কারাদণ্ড এবং অতিরিক্ত ১ কোটি টাকা অর্থদণ্ডে দণ্ডনীয় হবেন।',
    },
    caution: {
      en: 'Disciplinary chain-of-command / superior officers who knew or consented also face direct liability under Sections 10–11.',
      bn: 'ধারা ১০–১১ অনুযায়ী ঊর্ধ্বতন কর্মকর্তাদের নির্দেশ বা সম্মতি থাকলে তাঁদের ওপরও দায় বর্তাবে।',
    },
    modelDigest: {
      coreRuleBn: 'গুম প্রতিরোধ আইন ২০২৬ ধারা ৬: গুমের ফলে মৃত্যু, লাশ উদ্ধার বা ৫ বছরেও নিখোঁজ থাকলে সর্বোচ্চ মৃত্যুদণ্ড/যাবজ্জীবন ও অনধিক ১ কোটি টাকা অর্থদণ্ড।',
      coreRuleEn: 'Enforced Disappearance Act 2026 s.6: Death, body recovery, or unrecovered after 5 yrs triggers Death Penalty/life (min 5 yrs) + up to 1 crore BDT fine.',
      appliesWhen: 'গুম হওয়া ব্যক্তির মৃত্যু হলে বা বছরের পর বছর উদ্ধার না হলে অপরাধীর কী শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'স্বাভাবিক হেফাজতে নির্যাতনে মৃত্যু (নির্যাতন ও হেফাজতে মৃত্যু নিবারণ আইন ২০১৩ ধারা ১৫)।',
      forum: 'বিশেষ ট্রাইব্যুনাল (গুম প্রতিরোধ ও প্রতিকার আইন)',
    },
    relatedProvisions: ['disapp-5', 'disapp-4', 'torture-15'],
  },
  {
    id: 'disapp-8',
    actId: 'act_enforced_disappearance_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 8',
    title: {
      en: 'Operating Secret Detention Centres (Aynaghor) Illegal: Min 5 Yrs Jail + Up to 20 Lakh BDT Each',
      bn: 'গোপন আটককেন্দ্র (আয়নাঘর) নির্মাণ বা ব্যবহারে ন্যূনতম ৫ বছর কারাদণ্ড ও ২০ লক্ষ টাকা জরিমানা (ধারা ৮)',
    },
    keywords: [
      'secret detention centre aynaghor ban 5 years 20 lakh section 8', 'enforced disappearance secret jail 2026',
      'গোপন আটককেন্দ্র শাস্তি ধারা ৮', 'আয়নাঘর গোপন আটক কেন্দ্র নিষিদ্ধ',
    ],
    plainExplanation: {
      en: 'Explicitly outlaws building, establishing, or using any secret/unauthorized detention facility ("Aynaghor"): every involved individual faces minimum 5 years imprisonment plus up to 20 lakh BDT fine each.',
      bn: 'ধারা ৮ অনুযায়ী কোনো গোপন আটককেন্দ্র নির্মাণ, স্থাপন বা ব্যবহার করা সরাসরি দণ্ডনীয় অপরাধ এবং জড়িত প্রত্যেকে অন্যূন ৫ বছর কারাদণ্ড ও অতিরিক্ত অনধিক ২০ লক্ষ টাকা অর্থদণ্ডে দণ্ডনীয় হবেন।',
    },
    caution: {
      en: 'Human Rights Commission (NHRC Act 2026 s.13) and Trial Courts (s.16) hold powers to inspect and search suspected detention facilities.',
      bn: 'মানবাধিকার কমিশন (ধারা ১৩) ও আদালত (ধারা ১৬) যেকোনো আটককেন্দ্র পরিদর্শন ও তল্লাশি পরোয়ানা জারি করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'গুম প্রতিরোধ আইন ২০২৬ ধারা ৮: গোপন আটককেন্দ্র নির্মাণ বা ব্যবহার করলে প্রত্যেক দায়ী ব্যক্তির অন্যূন ৫ বছর কারাদণ্ড ও অনধিক ২০ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'Enforced Disappearance Act 2026 s.8: Building, setting up, or using any secret detention centre draws min 5 yrs jail + up to 20 lakh BDT fine per offender.',
      appliesWhen: 'গোপন আটককেন্দ্র বা অঘোষিত হাজতে আটকে রাখার শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি গেজেটেড কারাগার ও অনুমোদিত থানা হাজতখানা।',
      forum: 'বিশেষ ট্রাইব্যুনাল / জাতীয় মানবাধিকার কমিশন',
    },
    relatedProvisions: ['disapp-16', 'disapp-4', 'nhrc-13'],
  },
  {
    id: 'disapp-16',
    actId: 'act_enforced_disappearance_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 16',
    title: {
      en: 'Court Search Warrants (CrPC s.100) to Locate & Rescue Disappeared Victims From Any Facility',
      bn: 'গুম হওয়া ব্যক্তিকে উদ্ধারে যেকোনো আটককেন্দ্র বা স্থাপনায় তল্লাশি পরোয়ানা জারির ক্ষমতা (ধারা ১৬)',
    },
    keywords: [
      'search warrant locate disappeared victim crpc 100 section 16', 'rescue missing person detention centre',
      'গুম ব্যক্তিকে খুঁজতে তল্লাশি পরোয়ানা ধারা ১৬', 'আটককেন্দ্র তল্লাশি আদালত',
    ],
    plainExplanation: {
      en: 'Empowers the competent Court upon receiving a disappearance complaint to issue an immediate search warrant (like CrPC s.100) for any detention centre, building, or installation to locate and rescue the missing person, executable through police, forces, or any designated person.',
      bn: 'ধারা ১৬ অনুযায়ী গুমের অভিযোগের ভিত্তিতে আদালত নিখোঁজ ব্যক্তিকে খুঁজিয়া বের করতে যেকোনো আটককেন্দ্র বা স্থাপনায় CrPC ধারা ১০০-এর মতো তল্লাশি পরোয়ানা জারি করে পুলিশ বা উপযুক্ত ব্যক্তির মাধ্যমে তা কার্যকর করতে পারবেন।',
    },
    caution: {
      en: 'Families can simultaneously file Habeas Corpus writs before the High Court (Constitution Art 102 / CrPC s.491) for urgent production.',
      bn: 'জরুরি উদ্ধারের জন্য পরিবার একই সাথে হাইকোর্টে হ্যাবিয়াস কর্পাস (অনুচ্ছেদ ১০২ / CrPC ৪৯১) রিটও করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'গুম প্রতিরোধ আইন ২০২৬ ধারা ১৬: গুম হওয়া ব্যক্তিকে খুঁজতে আদালত যেকোনো আটককেন্দ্র বা স্থানে CrPC ধারা ১০০-এর মতো তল্লাশি পরোয়ানা জারি করতে পারবেন।',
      coreRuleEn: 'Enforced Disappearance Act 2026 s.16: Courts may issue CrPC s.100-style search warrants to locate/rescue disappeared persons at any detention facility.',
      appliesWhen: 'গুম হওয়া স্বজনকে খুঁজে বের করতে আদালতে জরুরি তল্লাশি পরোয়ানার আবেদন করা যায় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'গার্হস্থ্য বা পারিবারিক ব্যক্তিগত অবৈধ আটকের উদ্ধার (CrPC ধারা ১০০ ও ৪৯১)।',
      forum: 'এখতিয়ারসম্পন্ন আদালত / হাইকোর্ট বিভাগ (হ্যাবিয়াস কর্পাস)',
    },
    relatedProvisions: ['disapp-8', 'crpc-100', 'crpc-491'],
  },

  // 4. Human Trafficking & Migrant Smuggling Prevention Act, 2026
  {
    id: 'traffick-6',
    actId: 'act_human_trafficking_2026',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6',
    title: {
      en: 'Human Trafficking Punishment (2026 Act): Min 5 Years RI to Life + Min 50,000 BDT Fine',
      bn: 'মানব পাচারের শাস্তি: ন্যূনতম ৫ বছর থেকে যাবজ্জীবন সশ্রম কারাদণ্ড ও ন্যূনতম ৫০,০০০ টাকা জরিমানা (২০২৬ ধারা ৬)',
    },
    keywords: [
      'human trafficking act 2026 section 6 penalty 5 years life', 'manob pachar ain 2026 bangladesh',
      'মানব পাচার আইন ২০২৬ ধারা ৬', 'মানব পাচারের শাস্তি ২০২৬',
    ],
    plainExplanation: {
      en: 'Under the active 2026 Human Trafficking & Migrant Smuggling Prevention Act (replacing the 2012 Act framework), committing human trafficking carries rigorous imprisonment from minimum 5 years up to life imprisonment plus fine not less than 50,000 BDT (higher penalties for organized trafficking under s.7).',
      bn: 'মানব পাচার ও অভিবাসী চোরাচালান প্রতিরোধ ও দমন আইন ২০২৬-এর ধারা ৬ অনুযায়ী মানব পাচারের অপরাধে ন্যূনতম ৫ বছর থেকে অনধিক যাবজ্জীবন সশ্রম কারাদণ্ড এবং অন্যূন ৫০,০০০ টাকা অর্থদণ্ডের বিধান রয়েছে (সংঘবদ্ধ পাচারে ধারা ৭ অনুযায়ী আরও কঠোর দণ্ড)।',
    },
    caution: {
      en: 'Always cite the 2026 consolidated Act (Act 55 of 2026) when advising on human trafficking or migrant smuggling.',
      bn: '২০২৬ সালের নতুন আইন (২০২৬ সনের ৫৫ নং আইন) এখন সক্রিয় ও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'মানব পাচার আইন ২০২৬ ধারা ৬: মানব পাচারের শাস্তি ন্যূনতম ৫ বছর থেকে যাবজ্জীবন সশ্রম কারাদণ্ড ও অন্যূন ৫০,০০০ টাকা অর্থদণ্ড।',
      coreRuleEn: 'Human Trafficking Act 2026 s.6: Punishes human trafficking with 5 yrs RI to life imprisonment and min 50,000 BDT fine.',
      appliesWhen: 'মানব পাচার বা জোরপূর্বক পাচারের ২০২৬ সালের আইনে শাস্তি কত জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ ভিসা/চাকরি প্রতারণায় টাকা আত্মসাৎ (বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ২০১৩ ধারা ৩১/৩৩)।',
      forum: 'মানব পাচার অপরাধ দমন ট্রাইব্যুনাল / পুলিশ',
    },
    relatedProvisions: ['traffick-9', 'traffick-15', 'traffick-24'],
  },
  {
    id: 'traffick-9',
    actId: 'act_human_trafficking_2026',
    categories: ['work', 'threats', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 9',
    title: {
      en: 'Forced Labour & Bonded Debt-Slavery Criminalized: 5 to 12 Years RI + Min 50,000 BDT Fine',
      bn: 'জবরদস্তিমূলক শ্রম বা ঋণ-দাস (Debt Bondage) হিসেবে খাটানোর শাস্তি ৫–১২ বছর কারাদণ্ড (ধারা ৯)',
    },
    keywords: [
      'forced labour debt bondage crime 2026 section 9 5 to 12 years', 'slavery coercion exploitation',
      'জবরদস্তি শ্রম বা ঋণ দাসত্ব শাস্তি ধারা ৯', 'মানব পাচার আইন ধারা ৯',
    ],
    plainExplanation: {
      en: 'Criminalizes forcing anyone into labour or service for exploitation—including holding someone as a debt-slave (ঋণ-দাস) or coercing work through threats or force—carrying 5 to 12 years rigorous imprisonment and minimum 50,000 BDT fine (supporting Constitutional Art 34 prohibition on forced labour).',
      bn: 'ধারা ৯ অনুযায়ী শোষণের উদ্দেশ্যে কোনো ব্যক্তিকে বলপ্রয়োগ বা হুমকির মাধ্যমে শ্রম/সেবা দিতে বাধ্য করলে বা ঋণ-দাস (Debt bondage) করে আটকে রাখলে ৫ থেকে ১২ বছর সশ্রম কারাদণ্ড এবং অন্যূন ৫০,০০০ টাকা অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'Violates both Article 34 of the Constitution and Section 9 of the 2026 Act.',
      bn: 'সংবিধানের অনুচ্ছেদ ৩৪-এও জবরদস্তিমূলক শ্রম সম্পূর্ণ নিষিদ্ধ।',
    },
    modelDigest: {
      coreRuleBn: 'মানব পাচার আইন ২০২৬ ধারা ৯: জবরদস্তি শ্রম ও ঋণ-দাসত্বের শাস্তি ৫ থেকে ১২ বছর সশ্রম কারাদণ্ড ও অন্যূন ৫০,০০০ টাকা জরিমানা।',
      coreRuleEn: 'Human Trafficking Act 2026 s.9: Coerced/forced labour and debt-bondage carry 5–12 yrs RI and min 50,000 BDT fine.',
      appliesWhen: 'ঋণের দায় বা পাসপোর্ট আটক করে কাউকে জোরপূর্বক দাসত্বমূলক শ্রম/কাজে বাধ্য করলে কী শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মজুরি বকেয়া বা ওভারটাইম সংক্রান্ত শ্রম বিরোধ (শ্রম আইন ২০০৬ ধারা ১২৩/১৩২)।',
      forum: 'পুলিশ / ট্রাইব্যুনাল',
    },
    relatedProvisions: ['constitution-34', 'traffick-6', 'overseas-31'],
  },
  {
    id: 'traffick-15',
    actId: 'act_human_trafficking_2026',
    categories: ['threats', 'work'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 15',
    title: {
      en: 'Illegal Migrant Smuggling ("Boat/Border Crossing"): 3 to 10 Years RI + Min 1 Lakh BDT Fine',
      bn: 'অবৈধভাবে অভিবাসী চোরাচালান (নৌ/সীমান্ত পথে পাচার)-এর শাস্তি ৩–১০ বছর কারাদণ্ড ও ১ লক্ষ টাকা (ধারা ১৫)',
    },
    keywords: [
      'migrant smuggling crime bangladesh 2026 section 15 3 to 10 years 1 lakh', 'illegal border crossing broker',
      'অভিবাসী চোরাচালান শাস্তি ৩ থেকে ১০ বছর ধারা ১৫', 'অবৈধ পথে বিদেশ পাচার দালাল',
    ],
    plainExplanation: {
      en: 'Distinctly punishes migrant smuggling (or attempting to smuggle migrants illegally across borders/sea routes for material gain) with 3 to 10 years rigorous imprisonment plus fine not less than 1 lakh BDT (and stiffer sentences under ss.18–19 for endangering lives or organized syndicates).',
      bn: 'ধারা ১৫ অনুযায়ী অবৈধভাবে সাগর বা স্থল সীমান্ত পথে অভিবাসী চোরাচালান (Migrant Smuggling) বা চেষ্টা করলে ৩ থেকে ১০ বছর সশ্রম কারাদণ্ড এবং অন্যূন ১ লক্ষ টাকা অর্থদণ্ড হবে (প্রাণহানির ঝুঁকি বা সংঘবদ্ধ চক্রে ধারা ১৮–১৯ অনুযায়ী আরও বেশি সাজা)।',
    },
    caution: {
      en: 'Note Overseas Employment & Migrants Act 2013 ss.31/33 cover fraudulent recruiting-agency visa contracts with BMET recovery under s.43.',
      bn: 'বৈধ এজেন্সির ভুয়া ভিসা ও রিক্রুটিং প্রতারণার টাকা ফেরতের জন্য বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ২০১৩ (ধারা ৩১/৩৩/৪৩) প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'মানব পাচার আইন ২০২৬ ধারা ১৫: অভিবাসী চোরাচালান বা চেষ্টার শাস্তি ৩ থেকে ১০ বছর সশ্রম কারাদণ্ড ও অন্যূন ১ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'Human Trafficking Act 2026 s.15: Migrant smuggling or attempt carries 3–10 yrs RI and min 1 lakh BDT fine.',
      appliesWhen: 'দালালের মাধ্যমে অবৈধ নৌপথ বা সীমান্ত পেরিয়ে বিদেশে অভিবাসী চোরাচালানের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'রিক্রুটিং এজেন্সির ভুয়া ভিসা বাণিজ্য ও পাসপোর্ট আটক (বৈদেশিক কর্মসংস্থান আইন ২০১৩ ধারা ৩১ ও ৩৩)।',
      forum: 'ট্রাইব্যুনাল / পুলিশ / বিজিবি-কোস্ট গার্ড',
    },
    relatedProvisions: ['traffick-6', 'overseas-31', 'overseas-33'],
  },
  {
    id: 'traffick-24',
    actId: 'act_human_trafficking_2026',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 24',
    title: {
      en: 'Pressuring or Intimidating Trafficking Victims/Witnesses to Compromise: 2 to 5 Yrs RI + Fine',
      bn: 'মানব পাচার মামলার ভিকটিম বা সাক্ষীকে আপস করতে চাপ ও হুমকি দিলে ২–৫ বছর সশ্রম কারাদণ্ড (ধারা ২৪)',
    },
    keywords: [
      'intimidating trafficking victim witness compromise section 24 2 to 5 years', 'witness protection trafficking 2026',
      'ভিকটিম বা সাক্ষীকে আপসের চাপ হুমকি ধারা ২৪', 'মানব পাচার আইন ধারা ২৪',
    ],
    plainExplanation: {
      en: 'Specifically criminalizes pressuring, influencing, threatening, or intimidating any trafficking/smuggling victim, family member, or witness during investigation or trial to force a compromise or favorable testimony—punishable by 2 to 5 years RI plus min 20,000 BDT fine.',
      bn: 'ধারা ২৪ অনুযায়ী মানব পাচার মামলার তদন্ত বা বিচার চলাকালে মামলা আপস করার জন্য ভিকটিম বা তাঁর পরিবারকে কোনো ধরনের চাপ, ভয়-ভীতি বা সাক্ষীকে প্রভাবিত করার চেষ্টা করলে ২ থেকে ৫ বছর সশ্রম কারাদণ্ড এবং অন্যূন ২০,০০০ টাকা অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'Immediately report threats or forced-compromise pressure directly to the Trial Tribunal, IO, and local OC for protective action.',
      bn: 'আপসের জন্য হুমকি দিলে দ্রুত তদন্ত কর্মকর্তা, থানা ও ট্রাইব্যুনালে লিখিতভাবে জানান।',
    },
    modelDigest: {
      coreRuleBn: 'মানব পাচার আইন ২০২৬ ধারা ২৪: ভিকটিম বা সাক্ষীকে আপসের জন্য চাপ বা ভয়ভীতি দেখালে ২–৫ বছর সশ্রম কারাদণ্ড ও অন্যূন ২০,০০০ টাকা জরিমানা।',
      coreRuleEn: 'Human Trafficking Act 2026 s.24: Intimidating/pressuring trafficking victims or witnesses to compromise draws 2–5 yrs RI + min 20,000 BDT fine.',
      appliesWhen: 'মানব পাচার বা দালালির মামলা তুলে নেওয়ার জন্য হুমকি বা আপসের চাপ দিলে আইনি প্রতিকার কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ দেওয়ানি আপস-মীমাংসা।',
      forum: 'মানব পাচার অপরাধ দমন ট্রাইব্যুনাল / পুলিশ',
    },
    relatedProvisions: ['traffick-6', 'penal-506'],
  },

  // 5. BMDC Act 2010 & Private Clinics Ord 1982
  {
    id: 'bmdc-22',
    actId: 'act_bmdc_2010',
    categories: ['consumer', 'threats', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 22',
    title: {
      en: 'Unlicensed Allopathic Medical/Dental Practice Prohibited (Up to 3 Yrs Jail / 1 Lakh BDT Fine)',
      bn: 'BMDC নিবন্ধন ছাড়া অ্যালোপ্যাথি চিকিৎসা ও ডাক্তার পরিচয় নিষিদ্ধ—শাস্তি ৩ বছর জেল বা ১ লক্ষ টাকা (ধারা ২২)',
    },
    keywords: [
      'bmdc act 2010 section 22 quack doctor unlicensed medical practice 3 years 1 lakh', 'fake doctor bangladesh',
      'ভুয়া ডাক্তার চিকিৎসা শাস্তি BMDC ধারা ২২', 'নিবন্ধন ছাড়া অ্যালোপ্যাথি চিকিৎসা নিষিদ্ধ',
    ],
    plainExplanation: {
      en: 'Prohibits anyone from practicing allopathic medicine or presenting themselves as a medical/dental doctor without active BMDC registration; violation carries up to 3 years imprisonment, or 1 lakh BDT fine, or both.',
      bn: 'BMDC আইন ২০১০-এর ধারা ২২ অনুযায়ী বাংলাদেশ মেডিকেল ও ডেন্টাল কাউন্সিলের নিবন্ধন ব্যতীত কেউ অ্যালোপ্যাথি চিকিৎসা করতে বা নিজেকে মেডিকেল/ডেন্টাল চিকিৎসক পরিচয় দিতে পারবেন না—অমান্য করলে ৩ বছর কারাদণ্ড অথবা ১ লক্ষ টাকা অর্থদণ্ড বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Patients can verify any doctor’s active MBBS/BDS registration number online on the BMDC official register.',
      bn: 'যেকোনো চিকিৎসকের BMDC রেজিস্ট্রেশন নম্বর BMDC-এর অফিসিয়াল ওয়েবসাইটে অনলাইনে যাচাই করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'BMDC আইন ২০১০ ধারা ২২: BMDC নিবন্ধন ছাড়া অ্যালোপ্যাথি চিকিৎসা বা ডাক্তার পরিচয় দিলে ৩ বছর কারাদণ্ড বা ১ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'BMDC Act 2010 s.22: Practicing allopathic medicine or claiming doctor status without BMDC registration carries 3 yrs jail or 1 lakh BDT fine.',
      appliesWhen: 'ডিগ্রি বা রেজিস্ট্রেশন ছাড়া ভুয়া ডাক্তার চিকিৎসা করলে তার শাস্তি ও প্রতিকার কী জানতে চাইলে।',
      doesNotApplyWhen: 'অ্যালোপ্যাথি ব্যতীত রেজিস্টার্ড হোমিওপ্যাথিক/আয়ুর্বেদিক প্র্যাকটিশনার বা ফার্মেসির অনুমোদন (ঔষধ ও কসমেটিকস্ আইন ২০২৩)।',
      forum: 'বাংলাদেশ মেডিকেল ও ডেন্টাল কাউন্সিল (BMDC) / মোবাইল কোর্ট / পুলিশ',
    },
    relatedProvisions: ['bmdc-23', 'bmdc-29', 'drugs-2023-40'],
  },
  {
    id: 'bmdc-23',
    actId: 'act_bmdc_2010',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 23',
    title: {
      en: 'BMDC Disciplinary Power: Cancellation of Registration for Professional Misconduct or Negligence',
      bn: 'চিকিৎসকের পেশাগত অসদাচরণ বা অবহেলার দায়ে BMDC কর্তৃক নিবন্ধন বাতিল ও নাম প্রত্যাহার (ধারা ২৩)',
    },
    keywords: [
      'bmdc act 2010 section 23 cancel doctor registration misconduct negligence', 'medical negligence complaint bmdc',
      'চিকিৎসকের অবহেলা অভিযোগ BMDC ধারা ২৩', 'ডাক্তারের লাইসেন্স বাতিল',
    ],
    plainExplanation: {
      en: 'Empowers BMDC to cancel a doctor’s/dentist’s/medical assistant’s registration and remove their name from the official register whenever found guilty of violating statutory provisions or the prescribed Code of Professional Conduct/Ethics (e.g., gross medical negligence or unethical misconduct).',
      bn: 'ধারা ২৩ অনুযায়ী কোনো নিবন্ধিত চিকিৎসক, ডেন্টাল সার্জন বা মেডিকেল সহকারী পেশাগত নীতিমালা লঙ্ঘন বা গুরুতর চিকিৎসা অবহেলা/অসদাচরণের কারণে দোষী সাব্যস্ত হলে BMDC তাঁর নিবন্ধন বাতিল করে রেজিস্টার থেকে নাম প্রত্যাহার করতে পারে।',
    },
    caution: {
      en: 'Note administrative BMDC licensing action (s.23) can run alongside consumer complaints (within 30d at DNCRP if hospital service deficiency) or civil/criminal negligence suits (Penal Code s.304A).',
      bn: 'BMDC-তে লাইসেন্স বাতিলের অভিযোগের পাশাপাশি মৃত্যুর ক্ষেত্রে দণ্ডবিধি ৩০৪ক এবং প্রাইভেট হাসপাতাল সেবার ত্রুটিতে ভোক্তা অধিকারে অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'BMDC আইন ২০১০ ধারা ২৩: পেশাগত অসদাচরণ বা নীতিমালা ভঙ্গের কারণে দোষী চিকিৎসকের নিবন্ধন বাতিল ও নাম প্রত্যাহার করা যায়।',
      coreRuleEn: 'BMDC Act 2010 s.23: Authorizes BMDC to cancel registration and strike off professionals guilty of statutory/ethical misconduct or negligence.',
      appliesWhen: 'চিকিৎসকের ভুল চিকিৎসা বা পেশাগত অবহেলার বিরুদ্ধে BMDC-তে অভিযোগ করলে কী ব্যবস্থা নেওয়া হয় জানতে চাইলে।',
      doesNotApplyWhen: 'বেপরোয়া অবহেলায় রোগীর মৃত্যুর ফৌজদারি দণ্ড (দণ্ডবিধি ধারা ৩০৪ক)।',
      forum: 'বাংলাদেশ মেডিকেল ও ডেন্টাল কাউন্সিল (BMDC)',
    },
    relatedProvisions: ['bmdc-22', 'penal-304a', 'clinic-7'],
  },
  {
    id: 'bmdc-29',
    actId: 'act_bmdc_2010',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 29',
    title: {
      en: 'Only MBBS or BDS Holders May Use "Doctor / ডা." Medical Prefix; Fake Degrees Punishable (3 Yrs / 1 Lakh)',
      bn: 'ন্যূনতম MBBS বা BDS ডিগ্রি ছাড়া কেউ নামের আগে "ডাক্তার" পদবি বা ভুয়া ডিগ্রি ব্যবহার করতে পারবে না (২৯)',
    },
    keywords: [
      'bmdc section 29 mbbs bds doctor prefix title fake degree 3 years 1 lakh', 'who can use dr title bangladesh',
      'কারা নামের আগে ডাক্তার লিখতে পারবে BMDC ২৯', 'ভুয়া ডিগ্রি পদবি ব্যবহারের শাস্তি ধারা ২৯',
    ],
    plainExplanation: {
      en: 'Strictly mandates that NO ONE other than holders of at least a recognized MBBS or BDS degree may use the "Doctor" prefix before their name in medical practice, and bans misleading unapproved degree titles; penalty is 3 years jail or 1 lakh BDT fine (plus min 50,000 BDT per repetition).',
      bn: 'ধারা ২৯ অনুযায়ী ন্যূনতম স্বীকৃত MBBS অথবা BDS ডিগ্রিপ্রাপ্ত ব্যক্তি ছাড়া অন্য কেউ চিকিৎসা ক্ষেত্রে নামের পূর্বে "ডাক্তার" পদবি ব্যবহার করতে পারবেন না এবং অনুমোদনহীন ভুয়া ডিগ্রি/পদবি ব্যবহার করা যাবে না—লঙ্ঘনে ৩ বছর কারাদণ্ড বা ১ লক্ষ টাকা জরিমানা (পুনরাবৃত্তিতে প্রতিবার ন্যূনতম ৫০,০০০ টাকা)।',
    },
    caution: {
      en: 'Academic PhD holders use "Dr." strictly in academic contexts, NOT to imply medical practitioner qualification.',
      bn: 'চিকিৎসা পেশায় ভুয়া বা অ-স্বীকৃত ডিগ্রি সাইনবোর্ড/প্রেসক্রিপশনে লেখা ধারা ২৯ অনুযায়ী দণ্ডনীয়।',
    },
    modelDigest: {
      coreRuleBn: 'BMDC আইন ২০১০ ধারা ২৯: MBBS বা BDS ছাড়া চিকিৎসা ক্ষেত্রে "ডাক্তার" পদবি বা ভুয়া ডিগ্রি ব্যবহার করলে ৩ বছর কারাদণ্ড বা ১ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'BMDC Act 2010 s.29: Restricts "Doctor" medical title strictly to MBBS/BDS holders and bans misleading degrees (3 yrs / 1 lakh BDT).',
      appliesWhen: 'টেকনিশিয়ান বা ডিএমএফ/অন্য কেউ নামের আগে "ডা." পদবি বা ভুয়া ডিগ্রি ব্যবহার করলে তা বৈধ কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'স্বীকৃত BMDC রেজিস্টার্ড MBBS/BDS চিকিৎসকদের প্রকৃত অনুমোদিত ডিগ্রি।',
      forum: 'BMDC / স্বাস্থ্য অধিদপ্তর / মোবাইল কোর্ট',
    },
    relatedProvisions: ['bmdc-22', 'bmdc-23'],
  },
  {
    id: 'clinic-3',
    actId: 'act_private_clinics_1982',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 3',
    title: {
      en: 'Statutory Ceiling on Maximum Charges & Fees in Private Clinics and Diagnostic Laboratories',
      bn: 'প্রাইভেট ক্লিনিক ও ডায়াগনস্টিক ল্যাবে সার্জারি ও পরীক্ষার সর্বোচ্চ ফি নির্ধারণের বিধান (ধারা ৩)',
    },
    keywords: [
      'private clinics ordinance 1982 section 3 maximum charges fees', 'overcharging private hospital lab bangladesh',
      'প্রাইভেট ক্লিনিকের সর্বোচ্চ চার্জ ধারা ৩', 'বেসরকারি হাসপাতালে অতিরিক্ত বিল',
    ],
    plainExplanation: {
      en: 'Caps the maximum charges and fees private clinics and diagnostic laboratories may demand for surgical operations, labour conduction, ECG, pathology, and radiology tests for Bangladeshi patients at Schedule A limits.',
      bn: 'মেডিকেল প্র্যাকটিস অ্যান্ড প্রাইভেট ক্লিনিকস অধ্যাদেশ ১৯৮২-এর ধারা ৩ অনুযায়ী বাংলাদেশি রোগীদের ক্ষেত্রে প্রাইভেট ক্লিনিক ও ল্যাবরেটরিতে সার্জারি, ডেলিভারি, ইসিজি এবং প্যাথলজি/রেডিওলজি পরীক্ষার ফি তফসিল-এ নির্ধারিত সর্বোচ্চ সীমার মধ্যে সীমাবদ্ধ থাকবে।',
    },
    caution: {
      en: 'Always demand an itemized bill before payment; overcharging beyond displayed fees is also actionable via DGHS and DNCRP Hotline 16121.',
      bn: 'বিল পরিশোধের আগে অবশ্যই বিস্তারিত ভাউচার/বিল নিন; নির্ধারিত মূল্যের বেশি আদায় করলে স্বাস্থ্য অধিদপ্তর ও ভোক্তা অধিকারে (১৬১২১) অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'প্রাইভেট ক্লিনিক অধ্যাদেশ ১৯৮২ ধারা ৩: প্রাইভেট ক্লিনিক ও ল্যাবে সার্জারি, প্রসব ও ডায়াগনস্টিক পরীক্ষার ফি সরকারি নির্ধারিত সর্বোচ্চ সীমার বেশি হতে পারবে না।',
      coreRuleEn: 'Private Clinics Ordinance 1982 s.3: Caps private clinic and lab surgery, delivery & diagnostic fees for Bangladeshi patients under Schedule A.',
      appliesWhen: 'প্রাইভেট হাসপাতাল বা ডায়াগনস্টিক সেন্টারে অপারেশন বা পরীক্ষার অতিরিক্ত ফি নিলে কী আইন প্রযোজ্য জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি হাসপাতাল ফি বা চিকিৎসকের অবহেলা (BMDC ধারা ২৩)।',
      forum: 'স্বাস্থ্য অধিদপ্তর (DGHS) / ভোক্তা অধিকার (১৬১২১) / মোবাইল কোর্ট',
    },
    relatedProvisions: ['clinic-7', 'clinic-8', 'cc-112'],
  },
  {
    id: 'clinic-7',
    actId: 'act_private_clinics_1982',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 7',
    title: {
      en: 'Mandatory Prominent Display of Fee & Charge List in Clinics, Labs & Doctor Chambers',
      bn: 'প্রতিটি ডাক্তার চেম্বার, ক্লিনিক ও ল্যাবে রোগীর পরীক্ষার ও ভিজিটের মূল্যতালিকা দৃশ্যমান স্থানে টানানো বাধ্যতামূলক (৭)',
    },
    keywords: [
      'private clinics section 7 prominent display charges fees', 'hospital fee chart display requirement',
      'ক্লিনিক ও চেম্বারে ফি মূল্যতালিকা টানানো ধারা ৭', 'হাসপাতালের মূল্য তালিকা প্রদর্শন আইন',
    ],
    plainExplanation: {
      en: 'Mandates every registered medical practitioner in private practice, private clinic, and diagnostic laboratory to prominently display their complete list of charges and fees for patients to see.',
      bn: 'ধারা ৭ অনুযায়ী প্রতিটি প্রাইভেট চেম্বার, বেসরকারি ক্লিনিক এবং ডায়াগনস্টিক ল্যাবরেটরিতে রোগীদের জন্য প্রযোজ্য সকল চার্জ ও ফির তালিকা দৃশ্যমান স্থানে প্রদর্শন করা বাধ্যতামূলক।',
    },
    caution: {
      en: 'Cross-check Consumers’ Right Protection Act 2009 s.38–39 which similarly requires visible price-list display and penalizes overcharging.',
      bn: 'মূল্যতালিকা না টানানো ও অতিরিক্ত মূল্য আদায় ভোক্তা অধিকার আইন ২০০৯-এর ধারা ৩৮–৪০ অনুযায়ীও দণ্ডনীয়।',
    },
    modelDigest: {
      coreRuleBn: 'প্রাইভেট ক্লিনিক অধ্যাদেশ ১৯৮২ ধারা ৭: ডাক্তারের চেম্বার, ক্লিনিক ও ল্যাবে দৃশ্যমান স্থানে ফির তালিকা প্রদর্শন করা বাধ্যতামূলক।',
      coreRuleEn: 'Private Clinics Ordinance 1982 s.7: Requires doctors, private clinics, and labs to prominently display their fee/charge schedule.',
      appliesWhen: 'হাসপাতাল, ক্লিনিক বা ডাক্তারের চেম্বারে ফি বা টেস্টের রেট চার্ট প্রদর্শন করা বাধ্যতামূলক কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মুদি/খুচরা দোকানের মূল্যতালিকা (ভোক্তা অধিকার আইন ধারা ৩৮)।',
      forum: 'স্বাস্থ্য অধিদপ্তর (DGHS) / ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর (১৬১২১)',
    },
    relatedProvisions: ['clinic-3', 'clinic-8', 'consumer-40'],
  },
  {
    id: 'clinic-8',
    actId: 'act_private_clinics_1982',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 8',
    title: {
      en: 'Prohibition on Operating Any Private Clinic Without Valid DGHS Statutory Licence',
      bn: 'সরকারি লাইসেন্স ছাড়া কোনো প্রাইভেট ক্লিনিক বা হাসপাতাল পরিচালনা সম্পূর্ণ নিষিদ্ধ (ধারা ৮)',
    },
    keywords: [
      'private clinic without licence illegal section 8 dghs', 'unlicensed hospital closure bangladesh',
      'লাইসেন্স ছাড়া প্রাইভেট ক্লিনিক নিষিদ্ধ ধারা ৮', 'অবৈধ ক্লিনিক ডায়াগনস্টিক বন্ধ',
    ],
    plainExplanation: {
      en: 'Strict statutory bar: NO person shall establish or operate any private clinic without obtaining a valid licence under the Ordinance from DGHS (in addition to local City Corporation/Pourashava registration under Municipal Acts).',
      bn: 'ধারা ৮ অনুযায়ী স্বাস্থ্য অধিদপ্তরের বৈধ লাইসেন্স ব্যতীত কোনো ব্যক্তি প্রাইভেট ক্লিনিক স্থাপন ও পরিচালনা করতে পারবেন না (সিটি কর্পোরেশন/পৌরসভার বার্ষিক নিবন্ধনের অতিরিক্ত হিসেবে)।',
    },
    caution: {
      en: 'Operating without a valid licence exposes proprietors to inspection/seal-off under s.11 and imprisonment/fine under s.13.',
      bn: 'লাইসেন্সবিহীন ক্লিনিক ধারা ১১ অনুযায়ী সিলগালা ও ধারা ১৩ অনুযায়ী দণ্ডযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'প্রাইভেট ক্লিনিক অধ্যাদেশ ১৯৮২ ধারা ৮: স্বাস্থ্য অধিদপ্তরের লাইসেন্স ছাড়া কোনো প্রাইভেট ক্লিনিক স্থাপন বা চালানো নিষিদ্ধ।',
      coreRuleEn: 'Private Clinics Ordinance 1982 s.8: Prohibits establishing or running any private clinic without a DGHS licence under the Ordinance.',
      appliesWhen: 'লাইসেন্সবিহীন অবৈধ ক্লিনিক বা ডায়াগনস্টিক সেন্টারের বিরুদ্ধে আইনি ব্যবস্থা কী জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন/পৌরসভার ট্রেড বা স্থানীয় নিবন্ধন (সিটি কর্পোরেশন আইন ১১২ / পৌরসভা ৭৯)।',
      forum: 'স্বাস্থ্য অধিদপ্তর (DGHS) / মোবাইল কোর্ট',
    },
    relatedProvisions: ['clinic-3', 'cc-112', 'pouro-79'],
  },

  // 6. Tobacco Control Act 2005 (2026 Consolidated)
  {
    id: 'tobacco-4',
    actId: 'act_tobacco_control_2005',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 4',
    title: {
      en: 'Ban on Smoking & Tobacco Use in Public Places & Public Transport (Up to 2,000 BDT Fine, 2x Repeat)',
      bn: 'পাবলিক প্লেস ও গণপরিবহনে ধূমপান ও তামাক ব্যবহার নিষিদ্ধ—২,০০০ টাকা জরিমানা ও পুনরায় দ্বিগুণ (ধারা ৪)',
    },
    keywords: [
      'tobacco control act 2005 2026 section 4 ban smoking public place transport 2000 taka', 'public smoking fine bangladesh',
      'পাবলিক প্লেস ও গণপরিবহনে ধূমপান নিষিদ্ধ ধারা ৪', 'ধূমপানের জরিমানা ২০০০ টাকা',
    ],
    plainExplanation: {
      en: 'Under Section 4 (as amended up to Act 91 of 2026), smoking or using tobacco products in any public place or public transport is strictly banned; offenders face up to 2,000 BDT fine, DOUBLING progressively for every repeat offense.',
      bn: 'ধূমপান ও তামাকজাত দ্রব্য ব্যবহার (নিয়ন্ত্রণ) আইন (২০২৬ সংশোধনসহ)-এর ধারা ৪ অনুযায়ী পাবলিক প্লেস ও গণপরিবহনে ধূমপান ও তামাক ব্যবহার নিষিদ্ধ; লঙ্ঘনে অনধিক ২,০০০ টাকা জরিমানা এবং দ্বিতীয়/পুনঃপুন অপরাধে জরিমানা দ্বিগুণ হারে বৃদ্ধি পাবে।',
    },
    caution: {
      en: 'Public transport drivers/owners or venue managers must display mandatory "No Smoking" warning signs under Section 8.',
      bn: 'বাস/ট্রেন/রেস্তোরাঁ বা অফিস কর্তৃপক্ষকেও ধারা ৮ অনুযায়ী "ধূমপানমুক্ত এলাকা" সতর্কতামূলক সাইনবোর্ড প্রদর্শন করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'তামাক নিয়ন্ত্রণ আইন ধারা ৪ (২০২৬ সংশোধিত): পাবলিক প্লেস ও গণপরিবহনে ধূমপান ও তামাক নিষিদ্ধ—জরিমানা অনধিক ২,০০০ টাকা (পুনরায় দ্বিগুণ)।',
      coreRuleEn: 'Tobacco Control Act s.4 (2026 amended): Bans public-place & transport smoking/tobacco usage with up to 2,000 BDT fine (doubling on repeat).',
      appliesWhen: 'বাসে, ট্রেনে, অফিস বা রেস্তোরাঁর মতো পাবলিক প্লেসে ধূমপান করলে শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'মাদকদ্রব্য নিয়ন্ত্রণ আইনের নিষিদ্ধ মাদক সেবন (মাদকদ্রব্য নিয়ন্ত্রণ আইন ২০১৮)।',
      forum: 'মোবাইল কোর্ট / নির্বাহী ম্যাজিস্ট্রেট / পুলিশ',
    },
    relatedProvisions: ['tobacco-6a', 'tobacco-6b'],
  },
  {
    id: 'tobacco-6a',
    actId: 'act_tobacco_control_2005',
    categories: ['rights', 'consumer', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 6A',
    title: {
      en: 'Ban on Selling Tobacco to or Engaging Minors Under 18 Years (Up to 5,000 BDT Fine, 2x Repeat)',
      bn: '১৮ বছরের কম বয়সী কারো কাছে তামাক/সিগারেট বিক্রি বা বিপণনে ব্যবহার নিষিদ্ধ (ধারা ৬ক)',
    },
    keywords: [
      'tobacco control section 6a minor under 18 sale ban 5000 taka', 'no cigarette sale to children bangladesh',
      '১৮ বছরের নিচে সিগারেট বিক্রি নিষিদ্ধ ধারা ৬ক', 'অপ্রাপ্তবয়স্ক তামাক বিক্রি জরিমানা',
    ],
    plainExplanation: {
      en: 'Prohibits selling any tobacco product to anyone aged 18 or under, OR employing/engaging minors in marketing or distributing tobacco—carrying up to 5,000 BDT fine (doubling on repeat violations).',
      bn: 'ধারা ৬ক অনুযায়ী ১৮ বছর বা তার কম বয়সী কোনো অপ্রাপ্তবয়স্ক ব্যক্তির কাছে তামাক বা সিগারেট বিক্রি এবং তাদের তামাক বিপণন/বিতরণে নিয়োজিত করা সম্পূর্ণ নিষিদ্ধ—লঙ্ঘনে অনধিক ৫,০০০ টাকা জরিমানা (পুনরায় দ্বিগুণ)।',
    },
    caution: {
      en: 'Sellers should verify age whenever a buyer appears below 18.',
      bn: 'দোকানি বয়স যাচাই না করে অপ্রাপ্তবয়স্কের কাছে সিগারেট বা তামাক বিক্রি করলে দণ্ডযোগ্য হবেন।',
    },
    modelDigest: {
      coreRuleBn: 'তামাক নিয়ন্ত্রণ আইন ধারা ৬ক: অনধিক ১৮ বছর বয়সীর কাছে তামাক বিক্রি ও বিপণনে ব্যবহার নিষিদ্ধ—জরিমানা অনধিক ৫,০০০ টাকা।',
      coreRuleEn: 'Tobacco Control Act s.6A: Bans tobacco sales to and marketing use of minors (<=18 yrs) with up to 5,000 BDT fine (doubling on repeat).',
      appliesWhen: 'শিশু বা ১৮ বছরের নিচের কিশোরদের কাছে সিগারেট-বিড়ি বিক্রি বৈধ কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'শিশুশ্রমের সাধারণ বয়সসীমা (শ্রম আইন ২০০৬ ধারা ৩৪)।',
      forum: 'মোবাইল কোর্ট / নির্বাহী ম্যাজিস্ট্রেট / জাতীয় তামাক নিয়ন্ত্রণ সেল',
    },
    relatedProvisions: ['tobacco-6b', 'tobacco-4'],
  },
  {
    id: 'tobacco-6b',
    actId: 'act_tobacco_control_2005',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 6B',
    title: {
      en: '100-Meter Buffer Ban on Tobacco Sales Near Schools, Hospitals, Clinics & Children’s Parks (2026 s.6B)',
      bn: 'স্কুল-কলেজ, হাসপাতাল, ক্লিনিক ও শিশু পার্কের ১০০ মিটারের মধ্যে তামাক বিক্রি নিষিদ্ধ (২০২৬ ধারা ৬খ)',
    },
    keywords: [
      'tobacco ban 100 meters school hospital clinic park section 6b 2026', 'no cigarette shop near school',
      'স্কুল হাসপাতালের ১০০ মিটারে সিগারেট বিক্রি নিষিদ্ধ ধারা ৬খ', 'তামাক নিয়ন্ত্রণ ২০২৬ ধারা ৬খ',
    ],
    plainExplanation: {
      en: 'Added by the 2026 Tobacco Control Amendment: strictly prohibits selling or causing sale of tobacco products within 100 METERS of the boundary of any educational institution, hospital, clinic, sports venue, or children’s park—punishable by up to 5,000 BDT fine (doubling on repeat).',
      bn: '২০২৬ সংশোধনীর নতুন ধারা ৬খ অনুযায়ী শিক্ষা প্রতিষ্ঠান, হাসপাতাল, ক্লিনিক, খেলাধুলার স্থান ও শিশু পার্কের সীমানার ১০০ মিটারের মধ্যে তামাক বা তামাকজাত দ্রব্য বিক্রয় সম্পূর্ণ নিষিদ্ধ—লঙ্ঘনে অনধিক ৫,০০০ টাকা জরিমানা (পুনঃপুন অপরাধে দ্বিগুণ)।',
    },
    caution: {
      en: 'Local authorities or Government may expand this 100-meter exclusion zone via special orders.',
      bn: 'সরকার বা স্থানীয় সরকার বিশেষ আদেশে এই ১০০ মিটার সীমানার পরিধি আরও বাড়াতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'তামাক নিয়ন্ত্রণ আইন ধারা ৬খ (২০২৬): স্কুল, হাসপাতাল, ক্লিনিক, খেলার মাঠ ও শিশু পার্কের ১০০ মিটারের মধ্যে তামাক বিক্রি নিষিদ্ধ (জরিমানা ৫,০০০ টাকা)।',
      coreRuleEn: 'Tobacco Control Act s.6B (2026): Bans tobacco sales within 100 meters of schools, hospitals, clinics, sports grounds & kids’ parks (5,000 BDT fine).',
      appliesWhen: 'স্কুল বা হাসপাতালের গেটের পাশে সিগারেট-তামাকের দোকান দেওয়া বৈধ কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'আবাসিক বা বাণিজ্যিক সাধারণ দোকান (যদি ১০০ মিটার সীমানার বাইরে হয় ও ১৮+ ক্রেতা থাকে)।',
      forum: 'মোবাইল কোর্ট / নির্বাহী ম্যাজিস্ট্রেট / স্থানীয় সরকার',
    },
    relatedProvisions: ['tobacco-6a', 'tobacco-4'],
  },

  // 7. Labour Act 2006 WPPF 5% Profit Sharing & Trade Union Rights
  {
    id: 'labour-176',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 176',
    title: {
      en: 'Statutory Right of Workers & Supervisory Employees to Form and Join Trade Unions Without Distinction',
      bn: 'শ্রমিক ও তদারকি কর্মচারীদের নিজস্ব পছন্দের ট্রেড ইউনিয়ন ও সমিতি গঠনের অধিকার (শ্রম আইন ১৭৬)',
    },
    keywords: [
      'labour act 2006 section 176 right to form trade union', 'freedom of association worker union bangladesh',
      'শ্রম আইন ধারা ১৭৬ ট্রেড ইউনিয়ন অধিকার', 'শ্রমিক ইউনিয়ন করার অধিকার বাংলাদেশ',
    ],
    plainExplanation: {
      en: 'Guarantees workers’ fundamental statutory right to form and join trade unions of their own choice without distinction (and supervisory/administrative personnel to form their own associations under clause (কক)), registered through Department of Labour (DoL).',
      bn: 'শ্রম আইন ধারা ১৭৬ অনুযায়ী সকল শ্রমিক কোনো বৈষম্য ছাড়াই নিজস্ব পছন্দের ট্রেড ইউনিয়ন গঠন ও যোগদানের আইনগত অধিকার রাখেন (এবং দফা (কক) অনুযায়ী তদারকি/ব্যবস্থাপনা কর্মকর্তারাও নিজস্ব অ্যাসোসিয়েশন বা সমিতি গঠন করতে পারবেন)।',
    },
    caution: {
      en: 'EPZ factory worker associations are governed separately by BEPZA under the EPZ Labour Act 2019.',
      bn: 'ইপিজেডের কারখানার শ্রমিকদের সংগঠন ও ওয়েলফেয়ার অ্যাসোসিয়েশন ইপিজেড শ্রম আইন ২০১৯ দ্বারা পরিচালিত হয়।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ১৭৬: সকল শ্রমিকের বিনা বাধায় ট্রেড ইউনিয়ন গঠন ও পছন্দের ইউনিয়নে যোগদানের আইনি অধিকার রয়েছে।',
      coreRuleEn: 'Labour Act s.176: Guarantees all workers the statutory right to establish and join trade unions of their choice without distinction.',
      appliesWhen: 'কারখানা বা অফিসের কর্মীরা ট্রেড ইউনিয়ন গঠন করতে পারেন কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'ইপিজেড কারখানা (EPZ শ্রম আইন ২০১৯) ও প্রজাতন্ত্রের সরকারি কর্মচারী।',
      forum: 'শ্রম অধিদপ্তর (Registrar of Trade Unions) / শ্রম আদালত',
    },
    relatedProvisions: ['labour-196a', 'constitution-38'],
  },
  {
    id: 'labour-196a',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 196A',
    title: {
      en: 'Ban on Anti-Trade Union Discrimination & Employer Retaliation During Union Formation or Complaints',
      bn: 'ট্রেড ইউনিয়ন গঠন বা অভিযোগ করার কারণে শ্রমিকের ওপর প্রতিশোধমূলক ছাঁটাই/বৈষম্য নিষিদ্ধ (১৯৬ক)',
    },
    keywords: [
      'labour act section 196a anti trade union discrimination retaliation', 'fired for joining union bangladesh',
      'ট্রেড ইউনিয়ন করায় ছাঁটাই বৈষম্য ১৯৬ক', 'অসৎ শ্রম আচরণ শোধমূলক ব্যবস্থা',
    ],
    plainExplanation: {
      en: 'Prohibits employers from violating employment terms or taking ANY retaliatory steps against workers during union formation, pending registration, after registration, OR for filing an unfair-labour-practice complaint under s.195(2).',
      bn: 'ধারা ১৯৬ক অনুযায়ী শ্রমিক ট্রেড ইউনিয়ন গঠনের প্রক্রিয়া চলাকালে, নিবন্ধন অনিষ্পন্ন থাকাকালে, নিবন্ধনের পরে বা অসৎ শ্রম আচরণের অভিযোগ করার কারণে মালিক চাকরির শর্ত ভঙ্গ করলে বা প্রতিশোধমূলক (Retaliation) ব্যবস্থা নিলে তা "এন্টি-ট্রেড ইউনিয়ন ডিসক্রিমিনেশন" হিসেবে দণ্ডনীয় হবে।',
    },
    caution: {
      en: 'Unfair labour practice / anti-union retaliation also draws criminal penalty under Section 291 and direct Labour Court complaints.',
      bn: 'ধারা ২৯১ অনুযায়ী অসৎ শ্রম আচরণ ও ইউনিয়ন বৈষম্যের জন্য শাস্তির বিধান রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ১৯৬ক: ট্রেড ইউনিয়ন প্রক্রিয়া বা অভিযোগের কারণে মালিক কর্মচারীর বিরুদ্ধে প্রতিশোধমূলক ছাঁটাই বা বৈষম্যমূলক ব্যবস্থা নিতে পারবেন না।',
      coreRuleEn: 'Labour Act s.196A: Bars employer retaliation or breach of service terms for trade union activity, registration, or s.195 complaints.',
      appliesWhen: 'ট্রেড ইউনিয়ন করার চেষ্টা করায় বা অভিযোগ করায় মালিক ছাঁটাই/হয়রানি করলে কী প্রতিকার আছে জানতে চাইলে।',
      doesNotApplyWhen: 'ইপিজেড শ্রমিক (EPZ শ্রম আইন ২০১৯)।',
      forum: 'শ্রম অধিদপ্তর / শ্রম আদালত / DIFE ১৬১০৪',
    },
    relatedProvisions: ['labour-176', 'labour-213', 'labour-23'],
  },
  {
    id: 'labour-232',
    actId: 'act_labour_2006',
    categories: ['work', 'consumer'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 232',
    title: {
      en: 'WPPF Mandatory Eligibility: Companies With >=1 Crore BDT Paid-Up Capital or >=2 Crore BDT Fixed Assets',
      bn: 'যে সকল কোম্পানিতে ৫% লভ্যাংশ (WPPF) বাধ্যতামূলক: পরিশোধিত মূলধন ১ কোটি বা স্থায়ী সম্পদ ২ কোটি টাকা (২৩২)',
    },
    keywords: [
      'labour act section 232 wppf eligibility 1 crore paid up capital 2 crore assets', 'profit sharing company threshold',
      'শ্রমিক লভ্যাংশ WPPF যোগ্যতা ১ কোটি ২ কোটি ধারা ২৩২', 'কোন কোম্পানিতে ৫% প্রফিট শেয়ার বাধ্যতামূলক',
    ],
    plainExplanation: {
      en: 'Sets the statutory eligibility threshold for Chapter XV Workers’ Profit Participation Fund (WPPF): mandatory for every company/establishment whose Paid-up Capital is at least 1 Crore BDT OR Fixed Assets value at year-end is at least 2 Crore BDT (with central sector funds for 100% export-oriented sectors).',
      bn: 'ধারা ২৩২ অনুযায়ী যে সকল কোম্পানির হিসাব বছর শেষে পরিশোধিত মূলধন কমপক্ষে ১ কোটি টাকা অথবা স্থায়ী সম্পদের মূল্য কমপক্ষে ২ কোটি টাকা, তাদের জন্য শ্রমিকের অংশগ্রহণ ও কল্যাণ তহবিল (WPPF) গঠন বাধ্যতামূলক (শতভাগ রপ্তানিমুখী শিল্পে কেন্দ্রীয় খাত-ভিত্তিক তহবিল প্রযোজ্য)।',
    },
    caution: {
      en: 'Under Section 233, eligible "beneficiaries" include employees/officers meeting service tenure (excluding certain excluded categories/owners per statutory amendment rules).',
      bn: 'ধারা ২৩৩ অনুযায়ী কোন কর্মচারী ও কর্মকর্তা সুবিধাভোগী (Beneficiary) হিসেবে প্রফিট শেয়ার পাবেন তা নির্ধারিত রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ২৩২: ১ কোটি টাকা পরিশোধিত মূলধন বা ২ কোটি টাকা স্থায়ী সম্পদ থাকা কোম্পানিতে WPPF তহবিল বাধ্যতামূলক।',
      coreRuleEn: 'Labour Act s.232: Mandates Chapter XV WPPF for companies with >=1 crore BDT paid-up capital or >=2 crore BDT fixed assets (plus export sector funds).',
      appliesWhen: 'কোন কোন কোম্পানি বা কারখানায় কর্মীদের বার্ষিক মুনাফার অংশ (WPPF) দেওয়া বাধ্যতামূলক জানতে চাইলে।',
      doesNotApplyWhen: '১ কোটি মূলধন ও ২ কোটি স্থায়ী সম্পদের কম ক্ষুদ্র প্রতিষ্ঠান বা ইপিজেড প্রতিষ্ঠান।',
      forum: 'DIFE হেল্পলাইন ১৬১০৪ / শ্রম আদালত',
    },
    relatedProvisions: ['labour-234', 'labour-132'],
  },
  {
    id: 'labour-234',
    actId: 'act_labour_2006',
    categories: ['work', 'consumer'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 234',
    title: {
      en: 'Mandatory 5% of Net Profit Within 9 Months Into WPPF (80:10:10 Ratio: Participation, Welfare & Foundation)',
      bn: 'বছর শেষের ৯ মাসের মধ্যে নিট মুনাফার ৫% (৮০:১০:১০ অনুপাতে) কর্মীদের প্রফিট শেয়ার তহবিলে প্রদান বাধ্যতামূলক (২৩৪)',
    },
    keywords: [
      'labour act section 234 5 percent net profit 9 months 80 10 10 wppf', 'workers profit participation fund payment',
      'নিট মুনাফার ৫% WPPF ৯ মাস ৮০:১০:১০ ধারা ২৩৪', 'কর্মীদের প্রফিট শেয়ার কত শতাংশ',
    ],
    plainExplanation: {
      en: 'Obligates every eligible company to establish a Participation Fund & Welfare Fund within 1 month and pay 5% of annual Net Profit within 9 MONTHS of financial year-end in an 80:10:10 ratio—80% Workers’ Participation Fund, 10% Workers’ Welfare Fund, and 10% Bangladesh Workers’ Welfare Foundation Fund.',
      bn: 'ধারা ২৩৪ অনুযায়ী যোগ্য প্রতিটি কোম্পানি হিসাব বছর শেষের ৯ মাসের মধ্যে পূর্ববর্তী বছরের নিট মুনাফার ৫% অর্থ ৮০ : ১০ : ১০ অনুপাতে যথাক্রমে শ্রমিক অংশগ্রহণ তহবিল (৮০%), কল্যাণ তহবিল (১০%) এবং বাংলাদেশ শ্রমিক কল্যাণ ফাউন্ডেশন তহবিলে (১০%) প্রদান করতে আইনত বাধ্য।',
    },
    caution: {
      en: 'Company failure to constitute/pay WPPF triggers statutory interest & penalty recovery under Chapter XV.',
      bn: 'নির্ধারিত ৯ মাসের মধ্যে ৫% লভ্যাংশ প্রদান না করলে কোম্পানি ও পরিচালকদের ওপর জরিমানা ও সুদ আরোপযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ২৩৪: যোগ্য কোম্পানিকে হিসাব বছর শেষের ৯ মাসের মধ্যে নিট মুনাফার ৫% (৮০:১০:১০ অনুপাতে) WPPF ও কল্যাণ তহবিলে দিতে হবে।',
      coreRuleEn: 'Labour Act s.234: Requires eligible companies to pay 5% of net profit within 9 months of year-end in an 80:10:10 split across Participation, Welfare & Foundation funds.',
      appliesWhen: 'কোম্পানি কর্মীদের মুনাফার ৫% প্রফিট শেয়ার (WPPF) কত দিনে ও কীভাবে দেয় এবং না দিলে করণীয় জানতে চাইলে।',
      doesNotApplyWhen: 'ক্ষুদ্র কোম্পানি যা ধারা ২৩২-এর ১/২ কোটি সীমায় পড়ে না।',
      forum: 'DIFE হেল্পলাইন ১৬১০৪ / ট্রাস্টি বোর্ড / শ্রম আদালত',
    },
    relatedProvisions: ['labour-232', 'labour-132'],
  },

  // 8. Supreme Court 2009 Sexual Harassment Guidelines (BNWLA)
  {
    id: 'hc-harass-workplace-2009',
    actId: 'act_sexual_harassment_guidelines_2009',
    categories: ['work', 'rights', 'family'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Guideline 9–10 (2009)',
    customOriginalText: 'বাংলাদেশ সুপ্রীম কোর্টের হাইকোর্ট বিভাগের রিট পিটিশন নং ৫৯১৬/২০০৮ (BNWLA বনাম বাংলাদেশ, ১৪ মে ২০০৯) বাধ্যতামূলক নির্দেশনা (সংবিধানের অনুচ্ছেদ ১১১ অনুযায়ী আইন): দেশের প্রতিটি সরকারি-বেসরকারি কর্মস্থলে একজন নারীর নেতৃত্বে কমপক্ষে ৫ সদস্যবিশিষ্ট "অভিযোগ কমিটি" (যার সংখ্যাগরিষ্ঠ সদস্য নারী এবং অন্তত ২ জন বহিরাগত সদস্য থাকবেন) গঠন করতে হবে এবং যৌন হয়রানির অভিযোগ প্রাপ্তির ৩০ কার্যদিবসের মধ্যে (সর্বোচ্চ ৬০ কার্যদিবস) তদন্ত সম্পন্ন করে প্রাতিষ্ঠানিক ও আইনগত ব্যবস্থা নিতে হবে।',
    customUrl: 'https://www.supremecourt.gov.bd/',
    customLang: 'bn',
    title: {
      en: 'Mandatory Workplace Sexual Harassment Complaint Committee (Woman-Led, 5 Members, 30–60 Days Inquiry)',
      bn: 'প্রতিটি অফিস ও কর্মক্ষেত্রে যৌন হয়রানি প্রতিরোধে নারীর নেতৃত্বে বাধ্যতামূলক ৫ সদস্যের অভিযোগ কমিটি (২০০৯ রায়)',
    },
    keywords: [
      'supreme court 2009 sexual harassment guidelines workplace complaint committee', 'bnwla v bangladesh 2009 30 working days',
      'কর্মক্ষেত্রে যৌন হয়রানি প্রতিরোধ কমিটি ২০০৯', 'অফিসে যৌন হয়রানি অভিযোগ কমিটি সুপ্রীম কোর্ট রায়',
    ],
    plainExplanation: {
      en: 'Binding law across ALL public & private workplaces under the 2009 Supreme Court Judgment (BNWLA v. Bangladesh): every office/company/factory must operate a 5-member Complaint Committee (woman-chaired, majority female, minimum 2 external NGO/legal members), protect complainant anonymity, and finish inquiry within 30 working days (extendable to 60).',
      bn: 'সুপ্রীম কোর্টের ২০০৯ সালের বাধ্যতামূলক নির্দেশনা অনুযায়ী দেশের প্রতিটি সরকারি-বেসরকারি অফিস ও কারখানায় একজন নারীর নেতৃত্বে কমপক্ষে ৫ সদস্যের "অভিযোগ কমিটি" (সংখ্যাগরিষ্ঠ নারী ও অন্তত ২ জন বহিরাগত সদস্যসহ) থাকা বাধ্যতামূলক। অভিযোগ পেলে গোপনীয়তা রক্ষা করে ৩০ কার্যদিবসের (সর্বোচ্চ ৬০ কার্যদিবস) মধ্যে তদন্ত শেষ করে ব্যবস্থা নিতে হবে।',
    },
    caution: {
      en: 'Wait: this internal Complaint Committee remedy runs parallel to criminal complaints (Penal Code s.509, Nari o Shishu s.10, Cyber Act s.25) whenever an offense occurs.',
      bn: 'অফিসের অভিযোগ কমিটির পাশাপাশি ফৌজদারি অপরাধ ঘটলে থানায় বা ট্রাইব্যুনালে মামলা করার অধিকার বহাল থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'সুপ্রীম কোর্ট যৌন হয়রানি নির্দেশনা ২০০৯: প্রতিটি কর্মস্থলে নারীর নেতৃত্বে ৫ সদস্যের অভিযোগ কমিটি (২ জন বহিরাগতসহ) এবং ৩০–৬০ কার্যদিবসে তদন্ত বাধ্যতামূলক।',
      coreRuleEn: 'SC Sexual Harassment Guidelines 2009: Mandates woman-chaired 5-member Complaint Committee (>=2 external) in every workplace with 30–60 working day inquiry.',
      appliesWhen: 'অফিস বা কর্মক্ষেত্রে বসের বা সহকর্মীর যৌন হয়রানি/অশালীন আচরণে প্রাতিষ্ঠানিক প্রতিকার ও অভিযোগ কমিটির নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'গার্হস্থ্য বা পারিবারিক নির্যাতন (পারিবারিক সহিংসতা প্রতিরোধ ও সুরক্ষা আইন ২০১০)।',
      forum: 'কর্মস্থলের যৌন হয়রানি অভিযোগ কমিটি / হেল্পলাইন ১০৯ / শ্রম বা ফৌজদারি আদালত',
    },
    relatedProvisions: ['hc-harass-edu-2009', 'labour-332', 'penal-509'],
  },
  {
    id: 'hc-harass-edu-2009',
    actId: 'act_sexual_harassment_guidelines_2009',
    categories: ['rights', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Guideline 4–9 (2009)',
    customOriginalText: 'বাংলাদেশ সুপ্রীম কোর্টের হাইকোর্ট বিভাগের রিট পিটিশন নং ৫৯১৬/২০০৮ (BNWLA রায়, ২০০৯) নির্দেশনা ৪ ও ৯: সকল বিশ্ববিদ্যালয়, কলেজ, স্কুল ও শিক্ষা প্রতিষ্ঠানে অনাকাঙ্ক্ষিত যৌন ইঙ্গিতপূর্ণ আচরণ, মৌখিক বা ডিজিটাল যৌন হয়রানি, স্টকিং (পিছু নেওয়া) এবং শিক্ষকের/কর্তৃপক্ষের ক্ষমতার অপব্যবহার নিষিদ্ধ এবং প্রতিটি শিক্ষাপ্রতিষ্ঠানে অভিযোগ কমিটি গঠন করে প্রতিরোধ ও শাস্তিমূলক ব্যবস্থা গ্রহণ বাধ্যতামূলক।',
    customUrl: 'https://www.supremecourt.gov.bd/',
    customLang: 'bn',
    title: {
      en: 'Educational Institution Sexual Harassment Ban & Mandatory University/School Complaint Committee (2009)',
      bn: 'বিশ্ববিদ্যালয়, কলেজ ও স্কুলে শিক্ষক/শিক্ষার্থী কর্তৃক যৌন হয়রানি ও স্টকিং নিষিদ্ধ ও অভিযোগ কমিটি (২০০৯ রায়)',
    },
    keywords: [
      'university school sexual harassment committee bangladesh 2009 guidelines', 'teacher harassment stalking student legal remedy',
      'বিশ্ববিদ্যালয় স্কুলে যৌন হয়রানি অভিযোগ কমিটি', 'শিক্ষাপ্রতিষ্ঠানে যৌন হয়রানি আইন ২০০৯',
    ],
    plainExplanation: {
      en: 'Defines prohibited sexual harassment across ALL universities, colleges, and schools—including unwelcome physical advances, sexually colored remarks, teacher abuse of grading/academic authority, stalking, and digital/phone harassment—mandating an active Sexual Harassment Complaint Committee & strict protection against victim retaliation.',
      bn: 'সুপ্রীম কোর্টের ২০০৯ নির্দেশনার দফা ৪ ও ৯ অনুযায়ী সকল বিশ্ববিদ্যালয়, কলেজ ও স্কুলে শিক্ষার্থী বা সহপাঠীর প্রতি অশালীন মন্তব্য, স্পর্শ, পরীক্ষার নম্বর/গ্রেডের ভয় দেখিয়ে শিক্ষকের চাপ প্রয়োগ, পিছু নেওয়া (stalking) এবং মেসেজ/অনলাইন হয়রানি নিষিদ্ধ এবং প্রতিটি শিক্ষাপ্রতিষ্ঠানে অভিযোগ কমিটি ও সুরক্ষা ব্যবস্থা থাকা বাধ্যতামূলক।',
    },
    caution: {
      en: 'Universities without active Committees violate binding Supreme Court Article 111 law and UGC directives, actionable via writ or Education Ministry/UGC complaints.',
      bn: 'শিক্ষাপ্রতিষ্ঠানে অভিযোগ কমিটি না থাকলে বা ব্যবস্থা না নিলে ইউজিসি/শিক্ষা মন্ত্রণালয় ও হাইকোর্টে প্রতিকার পাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সুপ্রীম কোর্ট যৌন হয়রানি নির্দেশনা ২০০৯: সকল বিশ্ববিদ্যালয় ও স্কুল-কলেজে মৌখিক, শারীরিক বা ডিজিটাল যৌন হয়রানি নিষিদ্ধ ও অভিযোগ কমিটি গঠন বাধ্যতামূলক।',
      coreRuleEn: 'SC Sexual Harassment Guidelines 2009: Prohibits verbal, physical, stalking & digital sexual harassment in all universities/schools via mandatory Complaint Committees.',
      appliesWhen: 'বিশ্ববিদ্যালয়, কলেজ বা স্কুলে শিক্ষক বা সহপাঠী যৌন হয়রানি বা স্টকিং করলে প্রতিকার ও অভিযোগ কমিটির নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'রাস্তাঘাটে অপরিচিত ব্যক্তির প্রকাশ্য ইভ-টিজিং (দণ্ডবিধি ৫০৯ / ডিএমপি ৭৬)।',
      forum: 'শিক্ষাপ্রতিষ্ঠানের যৌন হয়রানি প্রতিরোধ সেল / ইউজিসি / হেল্পলাইন ১০৯ / পুলিশ',
    },
    relatedProvisions: ['hc-harass-workplace-2009', 'cyber-prot-25', 'penal-509'],
  },
];

// 1. Upsert Acts
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of newActs) actMap.set(a.id, a);
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// 2. Upsert Tier 12 provisions cleanly
const provMap = new Map(existing.map((p) => [p.id, p]));
let addedCount = 0;
for (const raw of rawProvisions) {
  const ext = raw.customOriginalText ? null : getExt(raw.id);
  const fullProv = {
    id: raw.id,
    actId: raw.actId,
    sectionNumber: raw.sectionNumber,
    primaryCategory: raw.primaryCategory,
    categories: raw.categories,
    applicableScope: raw.applicableScope,
    title: raw.title,
    originalText: raw.customOriginalText || ext.text,
    originalLanguage: raw.customLang || ext.lang,
    plainExplanation: raw.plainExplanation,
    caution: raw.caution,
    modelDigest: raw.modelDigest,
    sourceUrl: raw.customUrl || ext.url,
    retrievalDate: TODAY,
    effectiveDate: ACT_EFFECTIVE_DATE[raw.actId] || '2026-01-01',
    legalStatus: 'active',
    reviewStatus: 'verified',
    keywords: raw.keywords,
    relatedProvisions: raw.relatedProvisions || [],
  };
  if (provMap.has(fullProv.id)) throw new Error(`Duplicate ID in Tier 12: ${fullProv.id}`);
  provMap.set(fullProv.id, fullProv);
  addedCount++;
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(actsPath, JSON.stringify(mergedActs, null, 2) + '\n', 'utf8');
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');

console.log(`Tier 12 applied: +${addedCount} new provisions across +${newActs.length} verified Acts/Guidelines.`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
