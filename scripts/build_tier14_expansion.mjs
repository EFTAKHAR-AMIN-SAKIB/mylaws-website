import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier14_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const getExt = (key) => {
  const hit = extMap.get(key);
  if (!hit) throw new Error(`Missing extracted entry: ${key}`);
  return hit;
};

const TODAY = '2026-12-04';

const upsertActs = [
  {
    id: 'act_crpc_1898',
    name: {
      bn: 'ফৌজদারি কার্যবিধি, ১৮৯৮ (২০২৬ সংশোধনীসহ সমন্বিত)',
      en: 'The Code of Criminal Procedure, 1898 (Consolidated with 2026 Amendment)',
    },
    actNumber: 'Act V of 1898 (Amended by Act 11/2026, act-1640)',
    year: 1898,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-75.html',
    legalStatus: 'active',
    notes: {
      en: 'Consolidated through Code of Criminal Procedure (Amendment) Act, 2026 (act-1640): adds mandatory arrest procedures, nameplate/ID, arrest memo, 24-hr family notice & 12-hr lawyer access (s.46A), GD/station display of arrests (ss.46B–46C), medical exam & video production (s.46E), strict necessity-based warrantless arrest & preventive-detention ban (ss.54, 54A), 15-day remand & torture medical exam (s.167(2A)), "shown arrest" hearing & s.220 action (s.167A), interim discharge report (s.173A), and 60-working-day investigation deadline (s.173B).',
      bn: 'ফৌজদারি কার্যবিধি (সংশোধন) আইন, ২০২৬ (act-1640) দ্বারা সমন্বিত: গ্রেপ্তারে নেমপ্লেট/আইডি, মেমো, ২৪ ঘণ্টায় পরিবারকে জানানো ও ১২ ঘণ্টায় আইনজীবী সাক্ষাৎ (ধারা ৪৬A), থানায় ডিজিটাল গ্রেপ্তার তালিকা (৪৬B–৪৬C), মেডিকেল পরীক্ষা (৪৬E), ≤৭ বছরের মামলায় লিখিত কারণে গ্রেপ্তার ও নিবর্তনমূলক আটকে ধারা ৫৪ নিষিদ্ধ (৫৪, ৫৪A), রিমান্ডে মেডিকেল পরীক্ষা (১৬৭(২A)), শোন অ্যারেস্ট শুনানি (১৬৭A), অন্তর্বর্তী চার্জমুক্তি রিপোর্ট (১৭৩A) ও ৬০ কার্যদিবসে তদন্ত (১৭৩B)।',
    },
  },
  {
    id: 'act_acid_crime_2002',
    name: {
      en: 'Acid Crime Prevention Act, 2002',
      bn: 'এসিড অপরাধ দমন আইন, ২০০২',
    },
    actNumber: 'Act II of 2002',
    year: 2002,
    categories: ['threats', 'rights', 'family'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-883.html',
    legalStatus: 'active',
    notes: {
      en: 'Dedicated strict statute for acid attacks: death or life RI + 1 lakh BDT fine for causing death (s.4) or blinding/deafness/facial/breast/genital disfigurement (s.5(a)), 7–14 yrs RI for other body injury (s.5(b)), 3–7 yrs RI even for throwing/attempting without injury (s.6), up to 7 yrs RI for false acid cases (s.8), fine paid directly as victim compensation (s.9), cognizable/non-bailable/non-compoundable (s.14), and Acid Crime Prevention Tribunals (s.23).',
      bn: 'এসিড নিক্ষেপ ও দগ্ধ করার বিশেষ কঠোর আইন: এসিডে মৃত্যু বা চোখ/কান/মুখ/স্তন/যৌনাঙ্গ বিকৃতিতে মৃত্যুদণ্ড বা যাবজ্জীবন ও ১ লক্ষ টাকা জরিমানা (ধারা ৪–৫), আঘাত না লাগলেও নিক্ষেপ/চেষ্টায় ৩–৭ বছর সশ্রম কারাদণ্ড (ধারা ৬), মিথ্যা মামলায় ৭ বছর (ধারা ৮), জরিমানা ভিকটিমকে ক্ষতিপূরণ প্রদান (ধারা ৯), অ-জামিনযোগ্য ও অ-আপোষযোগ্য (ধারা ১৪) এবং এসিড অপরাধ দমন ট্রাইব্যুনাল (ধারা ২৩)।',
    },
  },
  {
    id: 'act_speedy_trial_law_order_2002',
    name: {
      en: 'Law and Order Disruption Offences (Speedy Trial) Act, 2002',
      bn: 'আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ (দ্রুত বিচার) আইন, ২০০২',
    },
    actNumber: 'Act XI of 2002 (Amended 2024)',
    year: 2002,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-888.html',
    legalStatus: 'active',
    notes: {
      en: 'Fast-track statute for street/public threats: extortion, road/rail/waterway/airway blockade, vehicle damage, property vandalism, snatching, terrorizing markets/homes/offices, tender obstruction, and threatening public/private staff (s.2). Carries 2–7 yrs RI + fine + victim compensation (s.4), 2–5 yrs RI for false cases (s.6), 7-day report + 30/60-working-day summary trial (s.10), strict bail (s.13), and CCTV/video/audio admissibility (s.14).',
      bn: 'চাঁদাবাজি, রাস্তা/যানবাহন অবরোধ, ভাংচুর, ছিনতাই, শক্তি প্রদর্শনে ভীতি/ত্রাস সৃষ্টি, টেন্ডারে বাধা ও কর্মকর্তা-কর্মচারীকে হুমকির দ্রুত বিচার আইন (ধারা ২): ২–৭ বছর সশ্রম কারাদণ্ড, অর্থদণ্ড ও ক্ষতিপূরণ (ধারা ৪), মিথ্যা মামলায় ২–৫ বছর (ধারা ৬), ৭ কর্মদিবসে প্রতিবেদন ও ৩০/৬০ কর্মদিবসে সংক্ষিপ্ত বিচার (ধারা ১০), কঠোর জামিন (ধারা ১৩) এবং ক্যামেরা/ভিডিও/অডিও সাক্ষ্যমূল্য (ধারা ১৪)।',
    },
  },
  {
    id: 'act_speedy_trial_tribunal_2002',
    name: {
      en: 'Speedy Trial Tribunal Act, 2002',
      bn: 'দ্রুত বিচার ট্রাইব্যুনাল আইন, ২০০২',
    },
    actNumber: 'Act XXVIII of 2002',
    year: 2002,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-896.html',
    legalStatus: 'active',
    notes: {
      en: 'Fast-track Sessions-rank Tribunals for sensational transferred cases of murder, rape, firearms, explosives, and narcotics (ss.5–6): mandatory disposal in 90 + 30 + 15 working days (s.10), 30-day High Court appeal (s.14), and corroborative camera/audio/video admissibility (s.16).',
      bn: 'হত্যা, ধর্ষণ, আগ্নেয়াস্ত্র, বিস্ফোরক ও মাদকদ্রব্য সংক্রান্ত চাঞ্চল্যকর স্থানান্তরিত মামলার বিশেষ ট্রাইব্যুনাল (ধারা ৫–৬): ৯০ + ৩০ + ১৫ কার্যদিবসে নিষ্পত্তি (ধারা ১০), ৩০ দিনে হাইকোর্টে আপিল (ধারা ১৪) এবং ক্যামেরা/ভিডিও/অডিও সহায়ক সাক্ষ্যমূল্য (ধারা ১৬)।',
    },
  },
  {
    id: 'act_anti_terrorism_2009',
    name: {
      en: 'Anti-Terrorism Act, 2009 (Consolidated with 2026 Amendment)',
      bn: 'সন্ত্রাস বিরোধী আইন, ২০০৯ (২০২৬ সংশোধনীসহ সমন্বিত)',
    },
    actNumber: 'Act XVI of 2009 (Amended 2026, act-1657)',
    year: 2009,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1009.html',
    legalStatus: 'active',
    notes: {
      en: 'Consolidated through Anti-Terrorism (Amendment) Act, 2026 (act-1657): defines terrorist acts (s.6: death/life/4–20 yrs) and terrorist financing (s.7: 4–20 yrs + 2x fine), empowers proscription/banning of terrorist entities and banning all activities/publicity/social-media promotion (ss.18, 20), asset freezing/attachment with DM & 60-day Govt review (s.23A), Special Tribunals (s.28), and cognizable non-bailable strict bail rules (ss.32, 39).',
      bn: 'সন্ত্রাস বিরোধী (সংশোধন) আইন, ২০২৬ (act-1657) দ্বারা সমন্বিত: সন্ত্রাসী কার্য (ধারা ৬: মৃত্যুদণ্ড/যাবজ্জীবন/৪–২০ বছর), অর্থায়ন (ধারা ৭: ৪–২০ বছর ও দ্বিগুণ জরিমানা), ব্যক্তি/সত্তা নিষিদ্ধ ও যাবতীয় কার্যক্রম/সামাজিক মাধ্যম প্রচার নিষিদ্ধকরণ (ধারা ১৮, ২০), তদন্তকালীন সম্পত্তি জব্দ/ক্রোক (ধারা ২৩ক), বিশেষ ট্রাইব্যুনাল (ধারা ২৮) এবং আমলযোগ্য ও কঠোর অ-জামিনযোগ্য বিধান (ধারা ৩২, ৩৯)।',
    },
  },
  {
    id: 'act_mobile_court_2009',
    name: {
      en: 'Mobile Court Act, 2009',
      bn: 'মোবাইল কোর্ট আইন, ২০০৯',
    },
    actNumber: 'Act LIX of 2009',
    year: 2009,
    categories: ['threats', 'consumer', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1025.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs on-the-spot summary enforcement by Executive Magistrates for scheduled Magistrate-triable offences (s.6): mandatory written charge explanation, confession signed by accused + 2 witnesses, referral to regular court if denied (s.7), strict 2-year maximum jail cap (s.8), double-jeopardy bar (s.10), and 30-day appeal to District Magistrate / Sessions Judge (s.13).',
      bn: 'তফসিলভুক্ত অপরাধে এক্সিকিউটিভ ম্যাজিস্ট্রেটের তাৎক্ষণিক বিচার আইন: ঘটনাস্থলে স্বীকারোক্তির ভিত্তিতে দণ্ড বা অস্বীকারে নিয়মিত আদালতে প্রেরণ (ধারা ৬–৭), ২ বছরের বেশি কারাদণ্ড নিষিদ্ধ (ধারা ৮), দোবারা শাস্তি নিষেধ (ধারা ১০) এবং ডিস্ট্রিক্ট ম্যাজিস্ট্রেট ও দায়রা জজের কাছে আপিল (ধারা ১৩)।',
    },
  },
  {
    id: 'act_special_powers_1974',
    name: {
      en: 'The Special Powers Act, 1974',
      bn: 'বিশেষ ক্ষমতা আইন, ১৯৭৪',
    },
    actNumber: 'Act XIV of 1974',
    year: 1974,
    categories: ['threats', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-462.html',
    legalStatus: 'active',
    notes: {
      en: 'Major penal statute for state & economic threats: sabotage of critical infrastructure/roads/rail/telecom/factories (s.15), hoarding & black-market dealing (s.25), counterfeiting currency notes & govt stamps (s.25A), smuggling (s.25B), exclusive Special Tribunal trials (s.26), and cognizable/non-bailable strict bail rules (s.32).',
      bn: 'রাষ্ট্রীয় ও অর্থনৈতিক নাশকতা দমনের আইন: রাস্তা/রেল/টেলিকম/কারখানা নাশকতা (ধারা ১৫), মজুতদারি ও কালোবাজারি (ধারা ২৫), জাল টাকা ও সরকারি স্ট্যাম্প (ধারা ২৫A), চোরাচালান (ধারা ২৫B), বিশেষ ট্রাইব্যুনাল বিচার (ধারা ২৬) এবং আমলযোগ্য ও কঠোর জামিন বিধান (ধারা ৩২)।',
    },
  },
  {
    id: 'act_explosive_substances_1908',
    name: {
      en: 'The Explosive Substances Act, 1908',
      bn: 'বিস্ফোরক দ্রব্য আইন, ১৯০৮',
    },
    actNumber: 'Act VI of 1908',
    year: 1908,
    categories: ['threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-87.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs bomb, cocktail, IED, and explosive substance attacks: causing life/property-endangering explosions (s.3: death/life/5–10 yrs), attempts/making/possessing with intent (s.4: 3–20 yrs), suspicious possession/explosion without lawful excuse (s.5: 2–14 yrs), and strict 15/60-working-day investigation limits (s.6A).',
      bn: 'বোমা, ককটেল বা বিস্ফোরক দ্রব্যের অপরাধ দমন আইন: জীবন বা সম্পত্তির ঝুঁকিপূর্ণ বিস্ফোরণে মৃত্যুদণ্ড/যাবজ্জীবন/৫–১০ বছর (ধারা ৩), বিস্ফোরক তৈরি/রাখা/চেষ্টায় ৩–২০ বছর (ধারা ৪), সন্দেহজনক দখলে ২–১৪ বছর (ধারা ৫) এবং ১৫/৬০ কার্যদিবসে তদন্ত সম্পন্ন করার বাধ্যবাধকতা (ধারা ৬A)।',
    },
  },
  {
    id: 'act_fire_prevention_2003',
    name: {
      en: 'Fire Prevention and Extinction Act, 2003',
      bn: 'অগ্নি প্রতিরোধ ও নির্বাপণ আইন, ২০০৩',
    },
    actNumber: 'Act VII of 2003',
    year: 2003,
    categories: ['threats', 'work', 'land'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-900.html',
    legalStatus: 'active',
    notes: {
      en: 'Public safety & workplace fire-safety law: requires Fire Service DG licenses for warehouses & factories (s.4; min 3 yrs + confiscation under s.17), mandatory Fire Service clearance before multi-storey/commercial building plan approval (s.7), penalties for breaching license terms (s.18: min 6m), obstructing firefighters/damaging fire trucks (s.19: 1–7 yrs), and illegal flammable storage (s.21: min 2 yrs + confiscation).',
      bn: 'অগ্নিনিরাপত্তা ও কারখানা/ভবন সুরক্ষা আইন: গুদাম ও কারখানায় ফায়ার সার্ভিস লাইসেন্স বাধ্যতামূলক (ধারা ৪; অমান্যে ন্যূনতম ৩ বছর ও মালামাল বাজেয়াপ্ত ধারা ১৭), বহুতল/বাণিজ্যিক ভবনের নকশায় ফায়ার ছাড়পত্র (ধারা ৭), শর্ত ভঙ্গে ন্যূনতম ৬ মাস (ধারা ১৮), অগ্নিনির্বাপণ কাজে বাধা/গাড়ি ভাঙচুরে ১–৭ বছর (ধারা ১৯) এবং অবৈধ দাহ্যবস্তু মজুতের সাজা ন্যূনতম ২ বছর (ধারা ২১)।',
    },
  },
  {
    id: 'act_food_hoarding_2023',
    name: {
      en: 'Food Production, Storage, Transport, Supply, Distribution and Marketing (Prevention of Prejudicial Activities) Act, 2023',
      bn: 'খাদ্যদ্রব্য উৎপাদন, মজুত, স্থানান্তর, পরিবহণ, সরবরাহ, বিতরণ ও বিপণন (ক্ষতিকর কার্যক্রম প্রতিরোধ) আইন, ২০২৩',
    },
    actNumber: 'Act XXXVIII of 2023',
    year: 2023,
    categories: ['threats', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1438.html',
    legalStatus: 'active',
    notes: {
      en: 'Modern 2023 statute targeting food-supply syndicates & artificial crises: harmful mixing/false grain naming/unlicensed grain trade (s.3: 2 yrs/10 lakh), hoarding beyond govt limits (s.4: up to life/14 yrs RI, non-bailable), spreading false food-supply rumors (s.7: 5 yrs/15 lakh), cognizability/bail rules (s.14), and Mobile Court applicability (s.17).',
      bn: 'খাদ্য সিন্ডিকেট ও কৃত্রিম সংকট প্রতিরোধে ২০২৩ সালের আইন: কৃত্রিম উপাদান মেশানো/ভুয়া নামে বিপণন/লাইসেন্সবিহীন খাদ্যশস্য ব্যবসায় ২ বছর বা ১০ লক্ষ টাকা (ধারা ৩), নির্ধারিত সীমার বেশি মজুতদারিতে যাবজ্জীবন/১৪ বছর ও অ-জামিনযোগ্য (ধারা ৪, ১৪), বিভ্রান্তিকর গুজবে ৫ বছর বা ১৫ লক্ষ টাকা (ধারা ৭) এবং মোবাইল কোর্ট প্রয়োগ (ধারা ১৭)।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_crpc_1898: '2026-07-01',
  act_nari_o_shishu_2000: '2026-07-01',
  act_narcotics_2018: '2026-07-01',
  act_acid_crime_2002: '2002-03-17',
  act_speedy_trial_law_order_2002: '2024-04-29',
  act_speedy_trial_tribunal_2002: '2002-10-20',
  act_anti_terrorism_2009: '2026-07-01',
  act_mobile_court_2009: '2009-10-04',
  act_special_powers_1974: '1974-02-09',
  act_explosive_substances_1908: '1908-06-08',
  act_fire_prevention_2003: '2003-04-10',
  act_food_hoarding_2023: '2023-09-18',
};

const rawProvisions = [
  // =========================================================================
  // 1. CrPC 1898 (2026 Amendment Act-1640 consolidated into act-75)
  // =========================================================================
  {
    id: 'crpc-46a',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 46A',
    title: {
      en: '2026 Mandatory Arrest Rules: Nameplate, ID Card, Arrest Memo, 24-Hr Family Notice & 12-Hr Lawyer Access (s.46A)',
      bn: 'গ্রেপ্তারে পুলিশের বাধ্যতামূলক নিয়ম (২০২৬): নেমপ্লেট, মেমো, ২৪ ঘণ্টায় পরিবারকে জানানো ও ১২ ঘণ্টায় আইনজীবী সাক্ষাৎ (ধারা ৪৬A)',
    },
    keywords: [
      'crpc 46a arrest memo family notification 24 hours lawyer 12 hours 2026',
      'police arrest procedure id card nameplate witness bangladesh 2026',
      'ফৌজদারি কার্যবিধি ধারা ৪৬ক গ্রেপ্তারের নিয়ম', 'গ্রেপ্তার মেমো পরিবারকে জানানো আইনজীবী সাক্ষাৎ',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 CrPC Amendment (act-1640), enacting strict constitutional arrest safeguards into statutory law: the arresting officer MUST (a) wear a clear visible nameplate, (b) disclose identity & show ID card on demand, (c) prepare an Arrest Memorandum attested by a family/local witness and countersigned by the arrestee, (d) notify a nominated family member/relative/friend within 24 HOURS of arrest time, place & custody location, (e) ensure medical exam/first-aid for any injury under s.46E, and (f) allow lawyer consultation & relative meeting preferably within 12 HOURS.',
      bn: '২০২৬ সালের ফৌজদারি কার্যবিধি সংশোধনীতে যুক্ত ধারা ৪৬A অনুযায়ী গ্রেপ্তারকারী পুলিশ কর্মকর্তাকে অবশ্যই—(ক) স্পষ্ট দৃশ্যমান নেমপ্লেট পরতে হবে, (খ) চাহিবা মাত্র পরিচয়পত্র দেখাতে হবে, (গ) পরিবার বা স্থানীয় গণ্যমান্য সাক্ষীর উপস্থিতিতে গ্রেপ্তার মেমো তৈরি করে গ্রেপ্তারকৃতের স্বাক্ষর/টিপসই নিতে হবে, (ঘ) বাসার বাইরে গ্রেপ্তার হলে ২৪ ঘণ্টার মধ্যে পরিবার/আত্মীয়/বন্ধুকে গ্রেপ্তারের সময়-স্থান-হাজত জানাতে হবে, (ঙ) শরীরে আঘাত থাকলে ধারা ৪৬E মতে চিকিৎসা ও সনদ নিতে হবে এবং (চ) ১২ ঘণ্টার মধ্যে পছন্দসই আইনজীবী ও নিকটাত্মীয়ের সাথে সাক্ষাতের সুযোগ দিতে হবে।',
    },
    caution: {
      en: 'If police arrest someone without preparing an Arrest Memo, showing ID, or notifying family within 24 hours, raise non-compliance immediately before the Magistrate under s.67A / Constitution Art.33.',
      bn: 'নেমপ্লেট-আইডি বা গ্রেপ্তার মেমো ছাড়া গ্রেপ্তার করলে বা ২৪ ঘণ্টায় পরিবারকে না জানালে ম্যাজিস্ট্রেটের সামনে ধারা ৬৭A ও অনুচ্ছেদ ৩৩ অনুযায়ী আপত্তি তুলুন।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ৪৬A (২০২৬): গ্রেপ্তারে পুলিশের দৃশ্যমান নেমপ্লেট, আইডি কার্ড প্রদর্শন, সাক্ষীসহ মেমো, ২৪ ঘণ্টায় পরিবারকে জানানো, আঘাতে চিকিৎসা এবং ১২ ঘণ্টার মধ্যে আইনজীবী সাক্ষাৎ বাধ্যতামূলক।',
      coreRuleEn: 'CrPC s.46A (2026): Mandates officer nameplate, ID card on demand, witnessed arrest memo, 24-hr family notice, medical exam for injury, and lawyer/family access within 12 hrs.',
      appliesWhen: 'পুলিশ কাউকে গ্রেপ্তার করার সময় কী কী নিয়ম মানতে বাধ্য, মেমো বা পরিবার/আইনজীবীকে জানানোর সময়সীমা কী জানতে চাইলে।',
      doesNotApplyWhen: 'গ্রেপ্তারের পর রিমান্ড ও ২৪ ঘণ্টায় আদালতে হাজিরার নিয়ম (ধারা ৬১, ১৬৭ ও ১৬৭A)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / থানা / হাইকোর্ট বিভাগ (রিট)',
      deadline: '24 hours',
    },
    relatedProvisions: ['crpc-46b', 'crpc-46e', 'crpc-54', 'crpc-54a'],
  },
  {
    id: 'crpc-46b',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 46B–46C',
    title: {
      en: 'Mandatory Arrest GD Entry, Right of Relatives to Arrest Info & Public Display Board (2026 ss.46B–46C)',
      bn: 'গ্রেপ্তার জিডি রেজিস্টারে লিপিবদ্ধ, আত্মীয়কে তথ্য প্রদানের বাধ্যবাধকতা ও থানায় গ্রেপ্তার তালিকা প্রদর্শন (৪৬B–৪৬C)',
    },
    keywords: [
      'crpc 46b 46c arrest register general diary display police station 2026',
      'police must tell relative about arrest bangladesh',
      'ফৌজদারি কার্যবিধি ধারা ৪৬খ ৪৬গ', 'থানায় গ্রেপ্তারকৃতদের তালিকা প্রদর্শন ও তথ্য প্রদান',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 CrPC Amendment (act-1640): s.46B requires recording every arrest forthwith in the official register and Police Station General Diary (stating grounds, informant, notified relative, and custody officer) and OBLIGATES the officer on demand to furnish arrest info to any relative, friend, or neighbour. Section 46C mandates designating an officer (>=ASI) at every police station and District/Metro HQ to prominently display (preferably digitally) names, addresses, and offences of all arrested persons.',
      bn: '২০২৬ সংশোধিত ধারা ৪৬B–৪৬C অনুযায়ী প্রতিটি গ্রেপ্তার অবিলম্বে সরকারি রেজিস্টার ও থানার জিডিতে (কারণ, অভিযোগকারী, অবহিত আত্মীয় ও হেফাজতের অফিসারের বিবরণসহ) লিপিবদ্ধ করতে হবে এবং গ্রেপ্তারকৃতের কোনো আত্মীয়, বন্ধু বা প্রতিবেশী জানতে চাইলে তথ্য দিতে পুলিশ বাধ্য। ধারা ৪৬C অনুযায়ী প্রতিটি থানা ও জেলা/মেট্রো সদর দপ্তরে কমপক্ষে ASI পদমর্যাদার একজন কর্মকর্তা গ্রেপ্তারকৃতদের নাম, ঠিকানা ও অপরাধের তালিকা (ডিজিটাল বা দৃশ্যমানভাবে) প্রদর্শন করবেন।',
    },
    caution: {
      en: 'If a police station denies holding a missing detainee, demand inspection of the s.46B GD/register & s.46C display board or seek a High Court Habeas Corpus writ (Art.102 / CrPC s.491) and Enforced Disappearance Act 2026 remedies.',
      bn: 'থানা আটকের তথ্য গোপন করলে ধারা ৪৬B–৪৬C অনুযায়ী জিডি ও তালিকা প্রদর্শনের দাবি করুন এবং প্রয়োজনে হাইকোর্টে হ্যাবিয়াস কর্পাস রিট বা গুম প্রতিরোধ আইনে ব্যবস্থা নিন।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ৪৬B–৪৬C (২০২৬): প্রতিটি গ্রেপ্তার সাথে সাথে জিডিতে এন্ট্রি, আত্মীয়-প্রতিবেশীর চাহিদা অনুযায়ী তথ্য প্রদান এবং থানা ও জেলা সদরে গ্রেপ্তারকৃতদের তালিকা দৃশ্যমানভাবে প্রদর্শন বাধ্যতামূলক।',
      coreRuleEn: 'CrPC ss.46B–46C (2026): Mandates immediate GD/register entry of arrests, furnishing info on demand to relatives/friends/neighbours, and public/digital station display boards.',
      appliesWhen: 'থানা বা ডিবি কাউকে ধরে নিয়ে গিয়ে তথ্য না দিলে বা গ্রেপ্তার তালিকা প্রকাশের নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'গোপন আটককেন্দ্র বা গুম (গুম প্রতিরোধ ও প্রতিকার আইন ২০২৬ ধারা ৮ ও ১৬)।',
      forum: 'থানা / পুলিশ সুপার / মেট্রোপলিটন পুলিশ কমিশনার / ম্যাজিস্ট্রেট / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['crpc-46a', 'crpc-46e', 'disapp-16'],
  },
  {
    id: 'crpc-46e',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 46E',
    title: {
      en: 'Mandatory Medical Exam for Sick/Injured Arrestees, Female Doctor Rule & Video Production (2026 s.46E)',
      bn: 'অসুস্থ বা আহত গ্রেপ্তারকৃতের মেডিকেল পরীক্ষা, নারী পরীক্ষক বাধ্যবাধকতা ও ভিডিও হাজিরা (ধারা ৪৬E)',
    },
    keywords: [
      'crpc 46e medical examination arrested person female doctor video linkage 2026',
      'injured arrestee hospital medical certificate bangladesh',
      'ফৌজদারি কার্যবিধি ধারা ৪৬ঙ মেডিকেল পরীক্ষা', 'আহত আসামি হাসপাতাল ভিডিও হাজিরা',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 CrPC Amendment (act-1640): under s.46E(1)-(2), whenever an arrestee appears sick or bears any injury mark, police must promptly arrange examination & first-aid by a Government hospital medical officer (or registered practitioner) and furnish a copy of the medical certificate/report to BOTH police AND the arrestee or their nominee. Female arrestees must be examined by/under a female doctor or in presence of a female nurse/attendant. Under s.46E(3), severely hospitalized arrestees may be produced before the Magistrate via electronic video linkage.',
      bn: '২০২৬ সংশোধিত ধারা ৪৬E অনুযায়ী কোনো গ্রেপ্তারকৃত ব্যক্তি অসুস্থ বা আহত হলে অবিলম্বে সরকারি হাসপাতালের মেডিকেল অফিসার (না পাওয়া গেলে রেজিস্টার্ড চিকিৎসক) দিয়ে পরীক্ষা ও প্রাথমিক চিকিৎসা করিয়ে পুলিশ ও গ্রেপ্তারকৃত বা তাঁর মনোনীত ব্যক্তিকে মেডিকেল রিপোর্টের কপি দিতে হবে (নারীর দেহ পরীক্ষা নারী চিকিৎসক বা নারী নার্স/অ্যাটেনডেন্টের উপস্থিতিতে করতে হবে)। গুরুতর অসুস্থ/হাসপাতালে ভর্তি থাকলে ম্যাজিস্ট্রেটের সন্তুষ্টিতে ইলেকট্রনিক ভিডিও লিংকে হাজিরা দেওয়া যাবে।',
    },
    caution: {
      en: 'Always obtain the arrestee’s copy of the s.46E(2) medical report to establish whether injuries occurred before or during police custody under Torture Prevention Act 2013.',
      bn: 'ধারা ৪৬E(২) অনুযায়ী গ্রেপ্তারকৃতের জন্য মেডিকেল রিপোর্টের কপি অবশ্যই সংগ্রহ করুন—তাতে পুলিশ হেফাজতে নির্যাতন ঘটেছে কি না প্রমাণ সহজ হয়।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ৪৬E (২০২৬): অসুস্থ বা আহত গ্রেপ্তারকৃতের সরকারি মেডিকেল পরীক্ষা ও রিপোর্টের কপি আসামি/মনোনীত ব্যক্তিকে দেওয়া বাধ্যতামূলক; নারী হলে নারী চিকিৎসক/নার্সের উপস্থিতি এবং গুরুতর অসুস্থে ভিডিও হাজিরার সুযোগ।',
      coreRuleEn: 'CrPC s.46E (2026): Mandates Govt medical exam & report copy to sick/injured arrestees (female medical supervision for women) and allows electronic video production if hospitalized.',
      appliesWhen: 'গ্রেপ্তারের সময় কেউ আহত বা অসুস্থ থাকলে চিকিৎসা, মেডিকেল রিপোর্ট বা নারীর দেহ পরীক্ষার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'রিমান্ড পরবর্তী নির্যাতনের অভিযোগে মেডিকেল পরীক্ষা (ধারা ১৬৭(২A))।',
      forum: 'সরকারি হাসপাতাল / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['crpc-46a', 'crpc-167', 'torture-prevention-15'],
  },
  {
    id: 'crpc-54',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 54',
    title: {
      en: 'When Police May Arrest Without Warrant: 2026 Necessity Rules, Written Reasons & Preventive-Detention Ban (s.54)',
      bn: 'বিনা পরোয়ানায় গ্রেপ্তার (২০২৬ সংশোধিত): ৭ বছর পর্যন্ত অপরাধে প্রয়োজনীয়তার শর্ত, লিখিত কারণ ও নিবর্তনমূলক আটক নিষেধ (ধারা ৫৪)',
    },
    keywords: [
      'arrest without warrant', 'section 54 crpc', 'suspicion arrest bangladesh',
      'বিনা পরোয়ানায় গ্রেপ্তার', '৫৪ ধারায় গ্রেপ্তার', 'সন্দেহজনক গ্রেপ্তার',
      'crpc 54 2026 amendment written reasons preventive detention ban',
    ],
    plainExplanation: {
      en: 'Substituted by the 2026 CrPC Amendment (act-1640): narrows warrantless arrest for cognizable offences punishable with UP TO 7 YEARS imprisonment—police may arrest ONLY if they have reason to believe the person committed the offence AND arrest is strictly necessary to (a) prevent further offence, (b) ensure proper investigation, (c) stop evidence tampering, (d) stop witness intimidation/inducement, or (e) ensure Court attendance, recording WRITTEN REASONS both when arresting AND when NOT arresting. Crucially, s.54(2) strictly BARS arresting anyone under s.54 for preventive detention.',
      bn: '২০২৬ সালে প্রতিস্থাপিত ধারা ৫৪ অনুযায়ী ৭ বছর পর্যন্ত সাজাযোগ্য আমলযোগ্য অপরাধে পুলিশ কেবল অভিযোগ/সন্দেহের পাশাপাশি ৫টি সুনির্দিষ্ট প্রয়োজনীয়তার (আরও অপরাধ রোধ, সুষ্ঠু তদন্ত, প্রমাণ নষ্ট ঠেকানো, সাক্ষীকে ভয়/প্রলোভন ঠেকানো বা আদালতে হাজিরা নিশ্চিত করা) যেকোনো একটি থাকলে এবং লিখিত কারণ লিপিবদ্ধ করেই কেবল বিনা পরোয়ানায় গ্রেপ্তার করতে পারবে (গ্রেপ্তার না করলেও লিখিত কারণ রাখতে হবে)। উপ-ধারা (২) অনুযায়ী নিবর্তনমূলক আটক আইনে আটক করার জন্য ধারা ৫৪-এ গ্রেপ্তার সম্পূর্ণ নিষিদ্ধ।',
    },
    caution: {
      en: 'Read alongside s.54A (must tell arrestee the reason at arrest), s.46A (arrest memo, 24-hr family notice), and s.61 / Constitution Art.33 (24-hr Magistrate production).',
      bn: 'গ্রেপ্তারের সময় ধারা ৫৪A অনুযায়ী কারণ জানানো, ধারা ৪৬A অনুযায়ী মেমো ও ২৪ ঘণ্টায় পরিবারকে জানানো এবং ধারা ৬১ অনুযায়ী ২৪ ঘণ্টায় আদালতে হাজিরা বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ৫৪ (২০২৬): ৭ বছর পর্যন্ত সাজার অপরাধে সুনির্দিষ্ট ৫ প্রয়োজনীয়তার কারণ লিখেই কেবল বিনা পরোয়ানায় গ্রেপ্তার করা যাবে; নিবর্তনমূলক আটকের জন্য ধারা ৫৪-এ গ্রেপ্তার সম্পূর্ণ নিষিদ্ধ।',
      coreRuleEn: 'CrPC s.54 (2026): Restricts warrantless arrest for <=7-yr cognizable offences to 5 strict necessity grounds with written reasons; s.54(2) bars s.54 arrests for preventive detention.',
      appliesWhen: 'পুলিশ বিনা পরোয়ানায় ৫৪ ধারায় কখন কাকে গ্রেপ্তার করতে পারে ও কী কী শর্ত মানতে বাধ্য জানতে চাইলে।',
      doesNotApplyWhen: 'গ্রেপ্তারের পর ২৪ ঘণ্টায় ম্যাজিস্ট্রেটের কাছে হাজিরা (ধারা ৬১) বা পুলিশ হেফাজতে রিমান্ড (ধারা ১৬৭)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / হাইকোর্ট বিভাগ (রিট অনুচ্ছেদ ১০২/৩৩)',
    },
    relatedProvisions: ['crpc-54a', 'crpc-46a', 'crpc-61', 'constitution-33'],
  },
  {
    id: 'crpc-54a',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 54A',
    title: {
      en: 'Police Must Communicate Reasons of Arrest at the Moment of Warrantless Arrest (2026 s.54A)',
      bn: 'বিনা পরোয়ানায় গ্রেপ্তারের মুহূর্তেই গ্রেপ্তারকৃতকে গ্রেপ্তারের কারণ জানানো বাধ্যতামূলক (ধারা ৫৪A)',
    },
    keywords: [
      'crpc 54a person arrested informed reason of arrest 2026',
      'police must tell reason at time of arrest bangladesh',
      'ফৌজদারি কার্যবিধি ধারা ৫৪ক', 'গ্রেপ্তারের সময় কারণ জানানো বাধ্যতামূলক',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 CrPC Amendment (act-1640): explicitly obligates every police officer arresting any person without warrant to communicate the reasons for arrest AT THE TIME of making the arrest (reinforcing Article 33(1) of the Constitution).',
      bn: '২০২৬ সালের ফৌজদারি কার্যবিধি সংশোধনীতে যুক্ত ধারা ৫৪A অনুযায়ী বিনা পরোয়ানায় কোনো ব্যক্তিকে গ্রেপ্তার করার সাথে সাথে (গ্রেপ্তারের মুহূর্তেই) পুলিশ কর্মকর্তা তাঁকে কী কারণে গ্রেপ্তার করা হচ্ছে তা জানাতে আইনত বাধ্য।',
    },
    caution: {
      en: 'Non-compliance with arrest rules triggers judicial scrutiny under s.67A and constitutional protection under Article 33.',
      bn: 'কারণ না জানিয়ে গ্রেপ্তার করলে ধারা ৬৭A ও সংবিধানের ৩৩ অনুচ্ছেদ অনুযায়ী আদালতে প্রতিকার চাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ৫৪A (২০২৬): বিনা পরোয়ানায় গ্রেপ্তার করার মুহূর্তেই পুলিশ কর্মকর্তা গ্রেপ্তারকৃত ব্যক্তিকে গ্রেপ্তারের সুনির্দিষ্ট কারণ জানাতে বাধ্য।',
      coreRuleEn: 'CrPC s.54A (2026): Every officer arresting without warrant must communicate the exact reasons for arrest at the moment of arrest.',
      appliesWhen: 'কোনো কারণ না জানিয়েই পুলিশ কাউকে তুলে নিলে আইনি সুরক্ষা কী জানতে চাইলে।',
      doesNotApplyWhen: 'আদালতের পরোয়ানাভিত্তিক গ্রেপ্তার (ধারা ৭৫–৮০)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['crpc-54', 'crpc-46a', 'constitution-33'],
  },
  {
    id: 'crpc-167',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 167',
    title: {
      en: '15-Day Remand Cap, Pre/Post-Remand Medical Exam for Torture & 120-Day Bail (2026 s.167)',
      bn: 'পুলিশ রিমান্ড সর্বোচ্চ ১৫ দিন, রিমান্ডে নির্যাতনের অভিযোগে মেডিকেল পরীক্ষা ও ১২০ দিনে জামিন (ধারা ১৬৭)',
    },
    keywords: [
      'remand period', 'section 167 crpc', '15 days remand', '120 days bail',
      'পুলিশ রিমান্ড ১৫ দিন', 'রিমান্ডের নিয়ম', '১২০ দিনে জামিন',
      'crpc 167 2a 2026 amendment medical exam remand torture',
    ],
    plainExplanation: {
      en: 'Amended by the 2026 CrPC Amendment (act-1640): Magistrate may authorize police custody ("remand") for a STRICT maximum of 15 DAYS in total, recording written reasons (ss.167(2),(3)). New s.167(2A) empowers the Magistrate to order a Government hospital medical exam BEFORE handing over to police custody, mandates prompt production on remand expiry, and REQUIRES ordering a Govt medical exam if any injury appears or the accused alleges custodial torture—taking legal action if torture is revealed. Under s.167(5), if investigation exceeds 120 days, the Court may grant statutory bail.',
      bn: '২০২৬ সংশোধিত ধারা ১৬৭ অনুযায়ী ম্যাজিস্ট্রেট লিখিত কারণ উল্লেখ করে আসামিকে সর্বমোট সর্বোচ্চ ১৫ দিনের বেশি পুলিশ রিমান্ডে দিতে পারবেন না। নতুন উপ-ধারা (২A) অনুযায়ী রিমান্ডে দেওয়ার পূর্বে ও পরে নিকটস্থ সরকারি হাসপাতালে মেডিকেল পরীক্ষার নির্দেশ দেওয়া যাবে এবং রিমান্ড শেষে হাজিরায় শরীরে আঘাত দেখা গেলে বা আসামি নির্যাতনের অভিযোগ করলে ম্যাজিস্ট্রেট বাধ্যতামূলকভাবে মেডিকেল পরীক্ষা করিয়ে নির্যাতন প্রমাণিত হলে আইনগত ব্যবস্থা নেবেন। তদন্ত ১২০ দিনে শেষ না হলে উপ-ধারা (৫) অনুযায়ী জামিন বিবেচনাযোগ্য।',
    },
    caution: {
      en: 'If police seek to "show arrest" a person already in custody in another case, new s.167A bars granting it without producing the prisoner with the case diary and hearing them.',
      bn: 'অন্য মামলায় আটক ব্যক্তিকে নতুন মামলায় "শোন অ্যারেস্ট" দেখাতে হলে ধারা ১৬৭A অনুযায়ী আদালতে হাজির করে শুনানি দেওয়া বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ১৬৭ (২০২৬): পুলিশ রিমান্ড সর্বমোট সর্বোচ্চ ১৫ দিন; রিমান্ডের আগে-পরে সরকারি হাসপাতালে মেডিকেল পরীক্ষা (আঘাত/নির্যাতনের অভিযোগে বাধ্যতামূলক) এবং ১২০ দিনে তদন্ত শেষ না হলে জামিনের বিধান।',
      coreRuleEn: 'CrPC s.167 (2026): Caps police remand at 15 days total, mandates Govt medical exam on custody injury/torture allegations (s.167(2A)), and provides 120-day investigation bail (s.167(5)).',
      appliesWhen: 'পুলিশ রিমান্ড সর্বোচ্চ কত দিন হতে পারে, রিমান্ডে মারধর করলে করণীয় বা ১২০ দিনে তদন্ত না হলে জামিন সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'গ্রেপ্তারের প্রথম ২৪ ঘণ্টার বাধ্যতামূলক হাজিরা (ধারা ৬১) বা "শোন অ্যারেস্ট" (ধারা ১৬৭A)।',
      forum: 'জুডিশিয়াল/মেট্রোপলিটন ম্যাজিস্ট্রেট আদালত / দায়রা জজ আদালত',
      deadline: '15 days',
    },
    relatedProvisions: ['crpc-167a', 'crpc-46e', 'torture-prevention-15', 'blast-guidelines-remand-167'],
  },
  {
    id: 'crpc-167a',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 167A',
    title: {
      en: 'Strict Safeguards Against Arbitrary "Shown Arrest" & Preventive Detention Misuse (2026 s.167A)',
      bn: '"শোন অ্যারেস্ট" (Shown Arrest) প্রদানের আগে আসামির উপস্থিতি-শুনানি বাধ্যতামূলক ও নিবর্তনমূলক আটকে নিষেধাজ্ঞা (ধারা ১৬৭A)',
    },
    keywords: [
      'crpc 167a shown arrest magistrate hearing preventive detention 2026',
      'stop arbitrary shown arrest bangladesh jail',
      'ফৌজদারি কার্যবিধি ধারা ১৬৭ক শোন অ্যারেস্ট', 'কারাগারে নতুন মামলায় গ্রেপ্তার দেখানো নিয়ম',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 CrPC Amendment (act-1640) to end abusive "shown arrest" chains: (1) a Magistrate MUST NOT allow a police prayer to show a prisoner arrested in another case unless the prisoner is physically produced with the case diary, given an opportunity of being heard, and the application appears well-founded; (2) a Magistrate MUST NOT authorize judicial custody if the forwarding report reveals arrest was for preventive detention; and (3) Magistrates must prosecute officers acting unlawfully under Penal Code s.220.',
      bn: '২০২৬ সংশোধনীতে যুক্ত ধারা ১৬৭A অনুযায়ী: (১) অন্য মামলায় কারাগারে থাকা কোনো ব্যক্তিকে নতুন কোনো মামলায় "শোন অ্যারেস্ট" (Shown Arrest) দেখানোর আবেদন ম্যাজিস্ট্রেট মঞ্জুর করতে পারবেন না, যদি না ওই ব্যক্তিকে কেস ডায়েরির কপিসহ আদালতে হাজির করে শুনানির সুযোগ দেওয়া হয় এবং আবেদনটি সুপ্রতিষ্ঠিত মনে হয়; (২) নিবর্তনমূলক আটকের উদ্দেশ্যে গ্রেপ্তার দেখানো হলে বিচারিক হেফাজত দেওয়া নিষিদ্ধ; এবং (৩) বেআইনিভাবে আটক করলে সংশ্লিষ্ট কর্মকর্তার বিরুদ্ধে দণ্ডবিধি ২২০ ধারায় ব্যবস্থা নিতে হবে।',
    },
    caution: {
      en: 'Defence counsel can challenge any mechanical shown-arrest order passed in the detainee’s absence or without case-diary scrutiny under s.167A(1).',
      bn: 'আসামিকে আদালতে হাজির ও কেস ডায়েরি যাচাই ছাড়া কোনো শোন অ্যারেস্ট আদেশ দিলে তা ধারা ১৬৭A(১) লঙ্ঘন হিসেবে চ্যালেঞ্জযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ১৬৭A (২০২৬): কারাগারে থাকা ব্যক্তিকে অন্য মামলায় শোন অ্যারেস্ট দেখাতে হলে কেস ডায়েরিসহ আদালতে হাজির করে শুনানি বাধ্যতামূলক; নিবর্তনমূলক আটকে জেলহাজত নিষিদ্ধ।',
      coreRuleEn: 'CrPC s.167A (2026): Bars "shown arrest" of prisoners without physical production, case-diary scrutiny & hearing; bars detention for preventive detention and orders Penal Code s.220 action.',
      appliesWhen: 'আগে থেকে আটক থাকা আসামিকে একের পর এক নতুন মামলায় "শোন অ্যারেস্ট" দেখানোর আইনি সীমাবদ্ধতা জানতে চাইলে।',
      doesNotApplyWhen: 'নতুন মামলার প্রাথমিক রিমান্ডের সময়সীমা (ধারা ১৬৭)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / দায়রা জজ / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['crpc-167', 'crpc-54', 'constitution-33'],
  },
  {
    id: 'crpc-173a',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 173A',
    title: {
      en: 'Interim Investigation Report for Early Discharge of Falsely/Insufficiently Accused Persons (2026 s.173A)',
      bn: 'অন্তর্বর্তীকালীন তদন্ত প্রতিবেদন: নির্দোষ বা প্রমাণহীন আসামিকে তদন্ত শেষের আগেই মামলা থেকে অব্যাহতি (ধারা ১৭৩A)',
    },
    keywords: [
      'crpc 173a interim investigation report early discharge innocent accused 2026',
      'remove innocent name from fir before chargesheet bangladesh',
      'ফৌজদারি কার্যবিধি ধারা ১৭৩ক অন্তর্বর্তী প্রতিবেদন', 'মামলা থেকে নির্দোষ ব্যক্তির দ্রুত অব্যাহতি',
    ],
    plainExplanation: {
      en: 'Major 2026 CrPC reform (act-1640) protecting innocent persons named in mass/false FIRs: before full investigation finishes, the Police Commissioner or District SP may call for an Interim Investigation Report; if it discloses insufficient evidence against any accused, the IO submits it to the Magistrate/Tribunal, which may IMMEDIATELY DISCHARGE that person while investigation continues against the remaining accused (with power to re-include only if substantive evidence emerges at final s.173 report).',
      bn: 'গণমামলা বা হয়রানিমূলক এজাহারে নির্দোষ ব্যক্তিদের দ্রুত মুক্তি দিতে ২০২৬ সালে যুক্ত ধারা ১৭৩A: পূর্ণাঙ্গ তদন্ত শেষ হওয়ার আগেই পুলিশ কমিশনার বা জেলা পুলিশ সুপার অন্তর্বর্তী তদন্ত প্রতিবেদন তলব করতে পারবেন এবং কোনো আসামির বিরুদ্ধে পর্যাপ্ত সাক্ষ্য-প্রমাণ না পাওয়া গেলে তা ম্যাজিস্ট্রেট/ট্রাইব্যুনালে দাখিল করলে আদালত সন্তুষ্ট হয়ে তদন্তের মাঝপথেই উক্ত ব্যক্তিকে অব্যাহতি (Discharge) দিতে পারবেন (অন্যদের বিরুদ্ধে তদন্ত অব্যাহত থাকবে)।',
    },
    caution: {
      en: 'If wrongly named in an FIR without evidence, petition the District SP / Police Commissioner requesting an Interim Report review under s.173A.',
      bn: 'হয়রানিমূলক মামলায় প্রমাণ ছাড়া নাম জড়ালে জেলা পুলিশ সুপার বা পুলিশ কমিশনারের কাছে ধারা ১৭৩A অনুযায়ী অন্তর্বর্তী তদন্ত প্রতিবেদন দাখিলের আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ১৭৩A (২০২৬): পুলিশ সুপার বা কমিশনারের নির্দেশে অন্তর্বর্তী তদন্ত প্রতিবেদনে প্রমাণ না মিললে পূর্ণ তদন্ত শেষের আগেই ম্যাজিস্ট্রেট বা ট্রাইব্যুনাল নির্দোষ আসামিকে অব্যাহতি দিতে পারবেন।',
      coreRuleEn: 'CrPC s.173A (2026): Allows SP/Commissioner-directed interim investigation reports so Magistrates/Tribunals can early-discharge accused lacking evidence before full investigation concludes.',
      appliesWhen: 'হয়রানিমূলক এজাহারে নাম আসায় চার্জশিট বা ফাইনাল রিপোর্টের আগে দ্রুত অব্যাহতি পাওয়ার উপায় জানতে চাইলে।',
      doesNotApplyWhen: 'বিচার পর্যায়ে অভিযোগ গঠনের সময় অব্যাহতি (ধারা ২৪১A ও ২৬৫C)।',
      forum: 'পুলিশ সুপার / পুলিশ কমিশনার / ম্যাজিস্ট্রেট আদালত বা ট্রাইব্যুনাল',
    },
    relatedProvisions: ['crpc-173', 'crpc-173b', 'crpc-241a', 'crpc-265c'],
  },
  {
    id: 'crpc-173b',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 173B',
    title: {
      en: '60 Working Days Mandatory Criminal Investigation Limit & IO Misconduct Accountability (2026 s.173B)',
      bn: '৬০ কার্যদিবসে ফৌজদারি তদন্ত সম্পন্ন করা বাধ্যতামূলক ও তদন্ত কর্মকর্তার গাফিলতির জবাবদিহি (ধারা ১৭৩B)',
    },
    keywords: [
      'crpc 173b 60 working days investigation deadline io misconduct 2026',
      'police investigation time limit bangladesh crpc 2026',
      'ফৌজদারি কার্যবিধি ধারা ১৭৩খ ৬০ কার্যদিবস তদন্ত', 'তদন্ত কর্মকর্তার বিরুদ্ধে ব্যবস্থা',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 CrPC Amendment (act-1640): mandates completing EVERY police investigation within 60 WORKING DAYS of receiving offence information (extendable by Magistrate upon reasoned written application copied to supervising officer). If missed, the Magistrate may transfer investigation to another officer and record incompetence/misconduct in the IO’s Annual Confidential Report (ACR). Under s.173B(6)-(7), Courts can convert a framed accused into a witness AND order disciplinary action against an IO who negligently/intentionally suppressed evidence or framed/shielded someone.',
      bn: '২০২৬ সংশোধিত ধারা ১৭৩B অনুযায়ী তথ্য প্রাপ্তির ৬০ কার্যদিবসের মধ্যে পুলিশ তদন্ত শেষ করতে বাধ্য (যুক্তিসংগত কারণে ম্যাজিস্ট্রেট সময় বাড়াতে পারেন)। বর্ধিত সময়েও শেষ না করলে ম্যাজিস্ট্রেট তদন্ত অন্য কর্মকর্তাকে হস্তান্তর ও সংশ্লিষ্ট অফিসারের বার্ষিক গোপনীয় প্রতিবেদনে (ACR) অদক্ষতা/অসদাচরণ লিপিবদ্ধ করে বিভাগীয় ব্যবস্থার নির্দেশ দিতে পারেন। এছাড়া ইচ্ছাকৃত/অবহেলায় প্রমাণ গোপন বা আসামি-সাক্ষী হেরফের করলে আদালত আইও-র বিরুদ্ধে আইনানুগ ব্যবস্থার নির্দেশ দিতে পারবেন।',
    },
    caution: {
      en: 'Complements s.167(5) 120-day statutory bail; special laws like Cyber Protection Act 2026 (90+15+30d) or Explosive Substances Act (15/60 wd) retain their specific timelines.',
      bn: 'সাধারণ ফৌজদারি মামলায় ৬০ কার্যদিবস প্রযোজ্য; বিশেষ আইনের ক্ষেত্রে ওই আইনের নির্দিষ্ট সময়সীমাও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ১৭৩B (২০২৬): সাধারণ ফৌজদারি তদন্ত ৬০ কার্যদিবসে শেষ করতে হবে; ব্যর্থ হলে তদন্ত বদলি ও IO-র ACR-এ অসদাচরণ লিপিবদ্ধসহ বিভাগীয় ব্যবস্থা নেওয়া যাবে।',
      coreRuleEn: 'CrPC s.173B (2026): Mandates 60 working days for criminal investigations; delays or negligent/corrupt evidence suppression trigger IO replacement, ACR adverse entry & disciplinary action.',
      appliesWhen: 'পুলিশ মামলার তদন্ত কত দিনের মধ্যে শেষ করতে বাধ্য এবং তদন্ত কর্মকর্তা গাফিলতি বা পক্ষপাত করলে প্রতিকার কী জানতে চাইলে।',
      doesNotApplyWhen: 'অন্তর্বর্তী চার্জমুক্তি প্রতিবেদন (ধারা ১৭৩A)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / বিচারিক আদালত / পুলিশ সুপার',
      deadline: '60 working days',
    },
    relatedProvisions: ['crpc-173', 'crpc-173a', 'crpc-167'],
  },
  {
    id: 'crpc-498',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 498',
    title: {
      en: 'Bail Power of High Court / Sessions Court, Bond Reduction & Fair Bail Conditions (2026 s.498)',
      bn: 'উচ্চ আদালতে আগাম/নিয়মিত জামিন, জামানত হ্রাস ও ২০২৬ সংশোধিত যুক্তিসংগত জামিন শর্ত (ধারা ৪৯৮)',
    },
    keywords: [
      'anticipatory bail', 'high court bail', 'section 498 crpc', 'reduce bail bond',
      'আগাম জামিন', 'হাইকোর্টে জামিন', 'জামিন ধারা ৪৯৮',
      'crpc 498 2 2026 bail conditions abscondence',
    ],
    plainExplanation: {
      en: 'Consolidated through the 2026 CrPC Amendment (act-1640): under s.498(1), bail bonds must not be excessive, and the High Court Division or Court of Session may grant bail (including anticipatory bail in genuine harassment/apprehension of arrest) or reduce excessive bail fixed by police/Magistrates. New s.498(2) explicitly authorizes Courts granting bail to impose reasonable and fair conditions to prevent abscondence or ensure good behaviour.',
      bn: '২০২৬ সংশোধনীসহ ধারা ৪৯৮ অনুযায়ী: (১) জামিননামার অঙ্ক কখনোই অযৌক্তিক বেশি হবে না এবং হাইকোর্ট বিভাগ বা দায়রা আদালত যেকোনো মামলায় জামিন (হয়রানিমূলক মামলায় আগাম জামিনসহ) মঞ্জুর বা পুলিশ/ম্যাজিস্ট্রেটের ধার্যকৃত জামানত কমাতে পারেন। নতুন উপ-ধারা (২) অনুযায়ী জামিন দেওয়ার সময় আদালত আসামির পলায়ন রোধ বা সদাচরণ নিশ্চিতে যুক্তিসংগত ও ন্যায্য শর্ত আরোপ করতে পারবেন।',
    },
    caution: {
      en: 'Anticipatory bail applications before the High Court Division require a certified copy of the FIR/complaint and concrete evidence of harassment or imminent arrest.',
      bn: 'হাইকোর্টে আগাম জামিনের আবেদনের জন্য এফআইআর/নালিশের সত্যায়িত কপি ও হয়রানির সুনির্দিষ্ট কারণ থাকা প্রয়োজন।',
    },
    modelDigest: {
      coreRuleBn: 'CrPC ধারা ৪৯৮ (২০২৬): হাইকোর্ট বিভাগ বা দায়রা আদালত আগাম/নিয়মিত জামিন দিতে ও জামানত কমাতে পারেন; জামিনকালে পলায়ন রোধে ন্যায্য শর্ত আরোপের ক্ষমতা উপ-ধারা (২)-এ যুক্ত হয়েছে।',
      coreRuleEn: 'CrPC s.498 (2026): High Court/Sessions Court may grant bail (incl. anticipatory) or reduce bail bonds; s.498(2) authorizes reasonable, fair conditions against abscondence.',
      appliesWhen: 'মিথ্যা বা হয়রানিমূলক মামলায় হাইকোর্ট বা দায়রা আদালতে আগাম জামিন বা জামিনের শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'জামিনযোগ্য অপরাধে থানায়/ম্যাজিস্ট্রেটের কাছে অধিকারবলে জামিন (ধারা ৪৯৬)।',
      forum: 'দায়রা জজ আদালত / সুপ্রিম কোর্টের হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['crpc-496', 'crpc-497', 'crpc-167'],
  },

  // =========================================================================
  // 2. Nari o Shishu 2000 (2026 Act-1714) & Narcotics 2018 (2026 Act-1730)
  // =========================================================================
  {
    id: 'nari-shishu-24a',
    actId: 'act_nari_o_shishu_2000',
    categories: ['threats', 'family', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 24A',
    title: {
      en: 'Statutory Presumption of Lack of Consent Where Victim Cannot Consent/Dissent (Nari o Shishu 2026 s.24A)',
      bn: 'অপরাধের শিকার ব্যক্তির সম্মতি বা অসম্মতি দানের সক্ষমতা না থাকলে সম্মতি ছিল না মর্মে অনুমান (ধারা ২৪ক)',
    },
    keywords: [
      'nari o shishu section 24a presumption lack of consent 2026',
      'victim incapacitated unconscious consent presumption bangladesh',
      'নারী ও শিশু নির্যাতন দমন আইন ধারা ২৪ক সম্মতি অনুমান',
    ],
    plainExplanation: {
      en: 'Inserted in Nari o Shishu Nirjatan Daman Act, 2000 (consolidated 2026): where the victim of an offence lacked capacity to give consent or dissent (e.g., due to unconsciousness, intoxication, disability, or minority), the Tribunal may presume there was NO consent.',
      bn: 'সংশোধিত ধারা ২৪ক অনুযায়ী কোনো কার্য সম্পাদনের সময় ভুক্তভোগীর সম্মতি বা অসম্মতি দেওয়ার সক্ষমতা না থাকলে (যেমন অচেতন, নেশাগ্রস্ত, প্রতিবন্ধী বা অপ্রাপ্তবয়স্ক অবস্থায়) ট্রাইব্যুনাল অনুমান করতে পারবে যে উক্ত কার্যে তাঁর কোনো সম্মতি ছিল না।',
    },
    caution: {
      en: 'Shifts evidentiary burden onto the defence if sexual assault occurs while a victim was drugged, unconscious, or incapacitated.',
      bn: 'নেশাদ্রব্য খাইয়ে, অজ্ঞান অবস্থায় বা অসমর্থ ভুক্তভোগীর ওপর নির্যাতন হলে সম্মতি ছিল না বলে আইনি অনুমান কাজ করে।',
    },
    modelDigest: {
      coreRuleBn: 'নারী ও শিশু আইন ধারা ২৪ক: অপরাধের সময় ভুক্তভোগীর সম্মতি/অসম্মতি জানানোর সক্ষমতা না থাকলে ট্রাইব্যুনাল সম্মতি ছিল না বলে অনুমান করতে পারবে।',
      coreRuleEn: 'Nari o Shishu Act s.24A: Where a victim lacked capacity to consent or dissent, the Tribunal may presume absence of consent.',
      appliesWhen: 'অচেতন, নেশাগ্রস্ত বা অক্ষম অবস্থায় যৌন নির্যাতনের মামলায় সম্মতির আইনি অনুমান জানতে চাইলে।',
      doesNotApplyWhen: 'প্রাপ্তবয়স্কের আস্থাভাজন সম্পর্কে বিয়ের প্রলোভন (ধারা ৯খ)।',
      forum: 'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল / শিশু সহিংসতা দমন ট্রাইব্যুনাল',
    },
    relatedProvisions: ['nari-shishu-9', 'nari-shishu-9b', 'nari-shishu-26a'],
  },
  {
    id: 'nari-shishu-26a',
    actId: 'act_nari_o_shishu_2000',
    categories: ['threats', 'family', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 26A',
    title: {
      en: 'Dedicated Child Violence Suppression Tribunals for Child Rape & Related Offences (2026 s.26A)',
      bn: 'শিশু ধর্ষণ ও সংশ্লিষ্ট অপরাধ বিচারের জন্য বিশেষ "শিশু সহিংসতা দমন ট্রাইব্যুনাল" (ধারা ২৬ক)',
    },
    keywords: [
      'nari o shishu section 26a child violence suppression tribunal 2026',
      'dedicated child rape court bangladesh',
      'শিশু সহিংসতা দমন ট্রাইব্যুনাল ধারা ২৬ক', 'শিশু ধর্ষণ বিশেষ ট্রাইব্যুনাল',
    ],
    plainExplanation: {
      en: 'Inserted in Nari o Shishu Act (consolidated 2026): empowers the Government to establish dedicated Child Violence Suppression Tribunals (presided over by District/Additional District & Sessions Judges) in every district and metropolitan area specifically to try child rape and connected offences (with existing Nari o Shishu Tribunals exercising jurisdiction until constituted).',
      bn: 'সংশোধিত ধারা ২৬ক অনুযায়ী শিশু ধর্ষণ সংক্রান্ত অপরাধ ও এর সাথে জড়িত অন্যান্য অপরাধ দ্রুত বিচারের জন্য প্রতিটি জেলা ও মহানগর এলাকায় জেলা/অতিরিক্ত জেলা ও দায়রা জজের সমন্বয়ে পৃথক "শিশু সহিংসতা দমন ট্রাইব্যুনাল" গঠন করা হবে (গঠিত না হওয়া পর্যন্ত ধারা ২৬-এর ট্রাইব্যুনাল বিচার করবে)।',
    },
    caution: {
      en: 'Note also Children Act 2013 child-friendly court protections whenever a child victim or witness testifies.',
      bn: 'শিশু ভুক্তভোগী বা সাক্ষীর সাক্ষ্য গ্রহণের সময় শিশু আইন ২০১৩-এর শিশু-বান্ধব সুরক্ষা ব্যবস্থাও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'নারী ও শিশু আইন ধারা ২৬ক: শিশু ধর্ষণ ও সংশ্লিষ্ট অপরাধের বিচারে প্রতিটি জেলা ও মহানগরে পৃথক "শিশু সহিংসতা দমন ট্রাইব্যুনাল" গঠনের বিধান।',
      coreRuleEn: 'Nari o Shishu Act s.26A: Establishes dedicated Child Violence Suppression Tribunals (Sessions-rank) in districts/metros for child rape and connected offences.',
      appliesWhen: 'শিশু ধর্ষণ বা শিশুর প্রতি যৌন সহিংসতার মামলা কোন বিশেষ ট্রাইব্যুনালে বিচার হয় জানতে চাইলে।',
      doesNotApplyWhen: 'শিশু অপরাধীর (juvenile offender) বিচার (শিশু আদালত, শিশু আইন ২০১৩)।',
      forum: 'শিশু সহিংসতা দমন ট্রাইব্যুনাল / নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল / ৯৯৯ / ১০৯',
    },
    relatedProvisions: ['nari-shishu-20', 'nari-shishu-32b', 'nari-shishu-9'],
  },
  {
    id: 'nari-shishu-32b',
    actId: 'act_nari_o_shishu_2000',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 32B',
    title: {
      en: 'Victim & Witness Protection Orders + Travel/Time Allowance Fund (Nari o Shishu 2026 s.32B)',
      bn: 'নারী ও শিশু মামলায় ভিকটিম ও সাক্ষীর নিরাপত্তা সুরক্ষা আদেশ এবং যাতায়াত-সময় ভাতা (ধারা ৩২খ)',
    },
    keywords: [
      'nari o shishu section 32b witness protection order allowance 2026',
      'victim witness safety intimidation protection bangladesh',
      'নারী ও শিশু আইন ধারা ৩২খ সাক্ষী সুরক্ষা ও ভাতা',
    ],
    plainExplanation: {
      en: 'Inserted in Nari o Shishu Act (consolidated 2026): empowers the Tribunal or Magistrate—on application or suo motu—to issue protective orders and security measures for complainants, victims, or witnesses during investigation or trial (s.32B(1)), AND authorizes ordering reasonable financial allowance covering travel and time loss for witnesses from dedicated Government Tribunal funds (s.32B(2)).',
      bn: 'ধারা ৩২খ অনুযায়ী তদন্ত বা বিচার চলাকালীন সংক্ষুব্ধের আবেদনে বা স্বপ্রণোদিতভাবে ট্রাইব্যুনাল বা ম্যাজিস্ট্রেট অভিযোগকারী, ভুক্তভোগী বা সাক্ষীর নিরাপত্তার জন্য সুরক্ষা আদেশ ও ব্যবস্থা নিতে পারবেন এবং ট্রাইব্যুনালে আগত সাক্ষীদের যাতায়াত ও সময়ের ক্ষতিপূরণ বাবদ সরকারি বরাদ্দ থেকে ভাতা প্রদানের আদেশ দিতে পারবেন।',
    },
    caution: {
      en: 'If the accused or associates threaten a rape/dowry victim or witnesses to drop the case, apply immediately to the Tribunal under s.32B(1) and seek bail cancellation.',
      bn: 'আসামিপক্ষ ভিকটিম বা সাক্ষীকে হুমকি দিলে দ্রুত ধারা ৩২খ(১) অনুযায়ী ট্রাইব্যুনালে নিরাপত্তা সুরক্ষা ও আসামির জামিন বাতিলের আবেদন করুন।',
    },
    modelDigest: {
      coreRuleBn: 'নারী ও শিশু আইন ধারা ৩২খ: তদন্ত বা বিচারকালে ভিকটিম, অভিযোগকারী ও সাক্ষীর নিরাপত্তায় ট্রাইব্যুনাল/ম্যাজিস্ট্রেট সুরক্ষা আদেশ এবং সাক্ষীদের যাতায়াত ও সময় ভাতা দিতে পারবেন।',
      coreRuleEn: 'Nari o Shishu Act s.32B: Authorizes Tribunal/Magistrate protection orders for complainants, victims & witnesses plus Govt-funded witness travel/time allowances.',
      appliesWhen: 'নারী বা শিশু নির্যাতন মামলায় সাক্ষী বা ভিকটিম হুমকির মুখে থাকলে নিরাপত্তা ও ভাতার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'গার্হস্থ্য সহিংসতা সুরক্ষা আদেশ (পারিবারিক সহিংসতা আইন ২০১০ ধারা ১৪)।',
      forum: 'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল / ম্যাজিস্ট্রেট / হেল্পলাইন ১০৯',
    },
    relatedProvisions: ['nari-shishu-26a', 'nari-shishu-25a', 'nari-shishu-20'],
  },
  {
    id: 'narcotics-2018-36a',
    actId: 'act_narcotics_2018',
    categories: ['threats', 'digital'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 36A',
    title: {
      en: 'Online / Social-Media / Crypto Drug Trafficking & Promotion Offence — Even Without Physical Seizure (2026 s.36A)',
      bn: 'অনলাইন, সোশ্যাল মিডিয়া বা ক্রিপ্টোতে মাদক ক্রয়-বিক্রয় ও প্রচারের দণ্ড — মাদক উদ্ধার ছাড়াও দণ্ডনীয় (২০২৬ ধারা ৩৬ক)',
    },
    keywords: [
      'narcotics control act 2026 section 36a online drug sale crypto',
      'selling drugs on facebook telegram whatsapp bangladesh penalty',
      'মাদকদ্রব্য নিয়ন্ত্রণ আইন ধারা ৩৬ক অনলাইনে মাদক বিক্রি', 'সোশ্যাল মিডিয়ায় মাদক প্রচার শাস্তি',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 Narcotics Control Amendment (act-1730): criminalizes directly or indirectly buying, selling, supplying, offering, advertising, brokering, or transacting narcotics/psychoactive substances via cyberspace, websites, social media, mobile apps, or digital/crypto payments—explicitly stating physical drug recovery is NOT mandatory to convict! Carries imprisonment up to DEATH PENALTY + up to 20 lakh BDT fine (up to 50 lakh for international/organized syndicates) plus blocking/confiscation of digital accounts & crypto wallets.',
      bn: '২০২৬ সংশোধনীতে যুক্ত ধারা ৩৬ক অনুযায়ী সাইবার স্পেস, ওয়েবসাইট, সামাজিক যোগাযোগমাধ্যম, অ্যাপ বা ই-ওয়ালেট/ক্রিপ্টোকারেন্সির মাধ্যমে মাদকদ্রব্য বা সাইকোঅ্যাকটিভ উপাদান ক্রয়-বিক্রয়, সরবরাহ, বিজ্ঞাপন, মধ্যস্থতা বা লেনদেন (বা চেষ্টা) অপরাধ—এবং অপরাধীর কাছ থেকে সরাসরি মাদক উদ্ধার হওয়া বাধ্যতামূলক নয়! শাস্তি যেকোনো মেয়াদের কারাদণ্ড থেকে মৃত্যুদণ্ড এবং অনূর্ধ্ব ২০ লক্ষ (সংঘবদ্ধ/আন্তর্জাতিক চক্রে ৫০ লক্ষ) টাকা জরিমানাসহ ডিজিটাল অ্যাকাউন্ট/ক্রিপ্টো ওয়ালেট জব্দ ও বাজেয়াপ্ত।',
    },
    caution: {
      en: 'Even sharing online drug promotion links or brokering via encrypted apps triggers s.36A without physical possession.',
      bn: 'সরাসরি হাতে মাদক না থাকলেও অনলাইনে মাদকের বিজ্ঞাপন, পেজ পরিচালনা বা মধ্যস্থতা করলে ধারা ৩৬ক-তে মামলা হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'মাদকদ্রব্য নিয়ন্ত্রণ আইন ধারা ৩৬ক (২০২৬): সোশ্যাল মিডিয়া, অ্যাপ বা ক্রিপ্টোতে মাদক ক্রয়-বিক্রয়, প্রচার বা লেনদেনে মাদক উদ্ধার ছাড়াও মৃত্যুদণ্ড পর্যন্ত সাজা ও ২০–৫০ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'Narcotics Act s.36A (2026): Online/social-media/app/crypto drug trafficking or promotion is punishable up to death + 20–50 lakh BDT fine even without physical seizure, plus account/wallet forfeiture.',
      appliesWhen: 'অনলাইন, ফেসবুক/টেলিগ্রাম বা ডিজিটাল পেমেন্টে মাদক বিক্রি বা প্রচারের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বেআইনি বা হয়রানিমূলক মাদক তল্লাশির বিরুদ্ধে নাগরিক প্রতিকার (ধারা ৩৯)।',
      forum: 'মাদকদ্রব্য অপরাধ দমন ট্রাইব্যুনাল / পুলিশ / মাদকদ্রব্য নিয়ন্ত্রণ অধিদপ্তর',
    },
    relatedProvisions: ['narcotics-2018-36', 'narcotics-2018-39', 'narcotics-2018-44a'],
  },
  {
    id: 'narcotics-2018-39',
    actId: 'act_narcotics_2018',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 39',
    title: {
      en: 'Penalty for Unlawful or Harassing Narcotics Search, Seizure or Arrest by Officer (1 Yr / Fine, s.39)',
      bn: 'মাদকের নামে যুক্তিসংগত কারণ ছাড়া বেআইনি বা হয়রানিমূলক তল্লাশি ও গ্রেপ্তারের শাস্তি — ১ বছর জেল (ধারা ৩৯)',
    },
    keywords: [
      'narcotics control act section 39 unlawful harassing search officer penalty',
      'police planting drugs false search harassment bangladesh',
      'মাদকদ্রব্য নিয়ন্ত্রণ আইন ধারা ৩৯', 'হয়রানিমূলক মাদক তল্লাশির শাস্তি',
    ],
    plainExplanation: {
      en: 'Vital citizen safeguard in Narcotics Control Act, 2018: any empowered officer who (a) enters and searches any place in the name of narcotics search WITHOUT reasonable grounds for suspicion, (b) harassing-wise detains property under the guise of seizure, or (c) subjects any person to harassing search or arrest, faces up to 1 YEAR imprisonment, or fine, or both.',
      bn: 'মাদকদ্রব্য নিয়ন্ত্রণ আইন ২০১৮-এর ধারা ৩৯ অনুযায়ী তল্লাশি বা গ্রেপ্তারের ক্ষমতাপ্রাপ্ত কোনো অফিসার যদি (ক) সন্দেহের যুক্তিসংগত কারণ ছাড়া কোথাও প্রবেশ ও তল্লাশি করেন, (খ) হয়রানিমূলকভাবে কারো সম্পদ আটক করেন, বা (গ) কোনো ব্যক্তিকে হয়রানিমূলক তল্লাশি বা গ্রেপ্তার করেন, তবে উক্ত অফিসার অনূর্ধ্ব ১ বছর কারাদণ্ড বা অর্থদণ্ড বা উভয় দণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Record witness names and CCTV/bodycam details if subjected to an arbitrary/abusive search; combine with CrPC ss.46A/54 and Torture Prevention Act 2013 if planted evidence or extortion occurred.',
      bn: 'অকারণে বা হয়রানিমূলক তল্লাশির শিকার হলে সাক্ষী ও সিসিটিভি প্রমাণ সংরক্ষণ করে ম্যাজিস্ট্রেট ও ঊর্ধ্বতন কর্তৃপক্ষের কাছে ধারা ৩৯-এ প্রতিকার চান।',
    },
    modelDigest: {
      coreRuleBn: 'মাদকদ্রব্য নিয়ন্ত্রণ আইন ধারা ৩৯: যুক্তিসংগত কারণ ছাড়া মাদকের নামে বেআইনি প্রবেশ, হয়রানিমূলক তল্লাশি, সম্পদ আটক বা গ্রেপ্তার করলে সংশ্লিষ্ট কর্মকর্তার ১ বছর পর্যন্ত কারাদণ্ড বা জরিমানা।',
      coreRuleEn: 'Narcotics Act s.39: Officers conducting narcotics entry, search, property detention, or arrest without reasonable grounds or for harassment face up to 1 yr jail and/or fine.',
      appliesWhen: 'যুক্তিসংগত কারণ ছাড়া মাদকের নামে পুলিশ বা কর্মকর্তার হয়রানিমূলক তল্লাশি বা গ্রেপ্তারের বিরুদ্ধে আইন কী জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ সন্দেহে মাদক উদ্ধার ও শাস্তি (ধারা ৩৬)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / মাদকদ্রব্য অপরাধ দমন ট্রাইব্যুনাল / এনএইচআরসি',
    },
    relatedProvisions: ['narcotics-2018-36', 'crpc-54', 'torture-prevention-15'],
  },

  // =========================================================================
  // 3. Acid Crime Prevention Act, 2002 (act-883)
  // =========================================================================
  {
    id: 'acid-4',
    actId: 'act_acid_crime_2002',
    categories: ['threats', 'family'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4',
    title: {
      en: 'Causing Death by Acid Attack — Death Penalty or Life RI + Up to 1 Lakh BDT Fine (s.4)',
      bn: 'এসিড দ্বারা মৃত্যু ঘটানোর শাস্তি — মৃত্যুদণ্ড বা যাবজ্জীবন সশ্রম কারাদণ্ড ও ১ লক্ষ টাকা জরিমানা (ধারা ৪)',
    },
    keywords: [
      'acid crime prevention act 2002 section 4 death penalty', 'acid attack murder law bangladesh',
      'এসিড অপরাধ দমন আইন ধারা ৪', 'এসিডে মৃত্যু ঘটানোর শাস্তি',
    ],
    plainExplanation: {
      en: 'Under Section 4 of the Acid Crime Prevention Act, 2002, whoever causes the death of another person by acid faces the Death Penalty or Imprisonment for Life (rigorous), plus an additional fine up to 1 lakh BDT (recoverable for the victim’s heirs under s.9).',
      bn: 'এসিড অপরাধ দমন আইন ২০০২-এর ধারা ৪ অনুযায়ী এসিড দ্বারা কোনো ব্যক্তির মৃত্যু ঘটালে অপরাধী মৃত্যুদণ্ড বা যাবজ্জীবন সশ্রম কারাদণ্ড এবং অতিরিক্ত অনূর্ধ্ব ১ লক্ষ টাকা অর্থদণ্ডে দণ্ডিত হবেন (যা ধারা ৯ মতে উত্তরাধিকারী পাবেন)।',
    },
    caution: {
      en: 'Cognizable, non-bailable, and non-compoundable under s.14.',
      bn: 'ধারা ১৪ অনুযায়ী এই অপরাধ আমলযোগ্য, অ-জামিনযোগ্য এবং অ-আপোষযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'এসিড অপরাধ দমন আইন ২০০২ ধারা ৪: এসিড দ্বারা মৃত্যু ঘটালে মৃত্যুদণ্ড বা যাবজ্জীবন সশ্রম কারাদণ্ড ও অতিরিক্ত অনূর্ধ্ব ১ লক্ষ টাকা অর্থদণ্ড।',
      coreRuleEn: 'Acid Crime Prevention Act 2002 s.4: Causing death by acid carries death penalty or life RI plus up to 1 lakh BDT fine.',
      appliesWhen: 'এসিড নিক্ষেপের ফলে কারো মৃত্যু ঘটলে কী শাস্তি হয় জানতে চাইলে।',
      doesNotApplyWhen: 'এসিডে অঙ্গহানি বা বিকৃতি (ধারা ৫) বা নিক্ষেপের চেষ্টা (ধারা ৬)।',
      forum: 'এসিড অপরাধ দমন ট্রাইব্যুনাল / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['acid-5', 'acid-9', 'acid-14', 'acid-23'],
  },
  {
    id: 'acid-5',
    actId: 'act_acid_crime_2002',
    categories: ['threats', 'family'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 5',
    title: {
      en: 'Causing Blindness, Deafness, Facial/Organ Disfigurement or Bodily Injury by Acid (Life/Death or 7–14 Yrs, s.5)',
      bn: 'এসিডে চোখ-মুখ-স্তন-যৌনাঙ্গ বিকৃতিতে মৃত্যুদণ্ড/যাবজ্জীবন এবং অন্য অঙ্গে ৭–১৪ বছর সশ্রম কারাদণ্ড (ধারা ৫)',
    },
    keywords: [
      'acid crime prevention act 2002 section 5 acid burn face eye injury',
      'এসিড অপরাধ দমন আইন ধারা ৫', 'এসিড নিক্ষেপে মুখ বা চোখ নষ্ট করার শাস্তি',
    ],
    plainExplanation: {
      en: 'Under Section 5: (a) if acid destroys or impairs eyesight or hearing OR disfigures/destroys face, breasts, or sexual organs, penalty is Death Penalty or Life RI + up to 1 lakh BDT fine; (b) if any other organ, gland, or body part is disfigured/injured, penalty is 7 to 14 years RI + up to 50,000 BDT fine.',
      bn: 'ধারা ৫ অনুযায়ী এসিড দ্বারা আহত করার ফলে (ক) দৃষ্টি/শ্রবণশক্তি সম্পূর্ণ বা আংশিক নষ্ট হলে অথবা মুখমণ্ডল, স্তন বা যৌনাঙ্গ বিকৃত/নষ্ট হলে মৃত্যুদণ্ড বা যাবজ্জীবন সশ্রম কারাদণ্ড ও অনূর্ধ্ব ১ লক্ষ টাকা জরিমানা; এবং (খ) শরীরের অন্য কোনো অঙ্গ বা অংশ বিকৃত বা আহত হলে ৭ থেকে ১৪ বছর সশ্রম কারাদণ্ড ও অনূর্ধ্ব ৫০ হাজার টাকা জরিমানা।',
    },
    caution: {
      en: 'Under the Acid Control Act 2002, victims are also entitled to emergency medical care and legal aid.',
      bn: 'এসিড নিয়ন্ত্রণ আইনের আওতায় ভিকটিম সরকারি চিকিৎসা ও আইনগত সহায়তা পাওয়ার অধিকারী।',
    },
    modelDigest: {
      coreRuleBn: 'এসিড অপরাধ দমন আইন ২০০২ ধারা ৫: এসিডে দৃষ্টি/শ্রবণশক্তি নষ্ট বা মুখ-স্তন-যৌনাঙ্গ বিকৃতিতে মৃত্যুদণ্ড/যাবজ্জীবন (+১ লক্ষ) এবং অন্য অঙ্গের আঘাতে ৭–১৪ বছর সশ্রম কারাদণ্ড (+৫০ হাজার)।',
      coreRuleEn: 'Acid Crime Prevention Act 2002 s.5: Eye/ear/face/breast/genital acid injury carries death/life RI (+1 lakh); other bodily injury carries 7–14 yrs RI (+50,000 BDT).',
      appliesWhen: 'এসিড নিক্ষেপে কেউ দগ্ধ, অন্ধ বা বিকৃত হলে অপরাধীর শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'এসিড গায়ে না লাগা বা নিক্ষেপের চেষ্টা (ধারা ৬)।',
      forum: 'এসিড অপরাধ দমন ট্রাইব্যুনাল / পুলিশ (৯৯৯ / ১০৯)',
    },
    relatedProvisions: ['acid-4', 'acid-6', 'acid-9', 'acid-14'],
  },
  {
    id: 'acid-6',
    actId: 'act_acid_crime_2002',
    categories: ['threats', 'family'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6',
    title: {
      en: 'Throwing or Attempting to Throw Acid Even Without Injury — 3 to 7 Yrs RI + 50k Fine (s.6)',
      bn: 'ক্ষতি না হলেও এসিড নিক্ষেপ বা নিক্ষেপের চেষ্টা করলে ৩ থেকে ৭ বছর সশ্রম কারাদণ্ড (ধারা ৬)',
    },
    keywords: [
      'acid throwing attempt without injury section 6 2002',
      'এসিড নিক্ষেপের চেষ্টা ধারা ৬', 'এসিড অপরাধ দমন আইন ধারা ৬',
    ],
    plainExplanation: {
      en: 'Even if throwing or attempting to throw acid causes NO physical, mental, or other injury to the target, the perpetrator is punishable with 3 to 7 years rigorous imprisonment plus up to 50,000 BDT fine.',
      bn: 'ধারা ৬ অনুযায়ী কোনো ব্যক্তির ওপর এসিড নিক্ষেপ করলে বা নিক্ষেপের চেষ্টা করলে, সংশ্লিষ্ট ব্যক্তির কোনো শারীরিক বা মানসিক ক্ষতি না হলেও, অপরাধী ন্যূনতম ৩ বছর থেকে সর্বোচ্চ ৭ বছর সশ্রম কারাদণ্ড ও অতিরিক্ত অনূর্ধ্ব ৫০ হাজার টাকা অর্থদণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Preserve the bottle, stained clothes, or CCTV immediately and dial 999.',
      bn: 'এসিডের বোতল, কাপড় বা সিসিটিভি ফুটেজ আলামত হিসেবে সংরক্ষণ করে দ্রুত ৯৯৯ বা থানায় জানান।',
    },
    modelDigest: {
      coreRuleBn: 'এসিড অপরাধ দমন আইন ২০০২ ধারা ৬: ক্ষতি না হলেও এসিড নিক্ষেপ বা নিক্ষেপের চেষ্টা করলে ৩ থেকে ৭ বছর সশ্রম কারাদণ্ড এবং অনূর্ধ্ব ৫০ হাজার টাকা জরিমানা।',
      coreRuleEn: 'Acid Crime Prevention Act 2002 s.6: Throwing or attempting to throw acid carries 3–7 yrs RI + up to 50,000 BDT fine even if no injury results.',
      appliesWhen: 'এসিড ছুড়ে মারার চেষ্টা করলে বা গায়ে না লাগলে শাস্তি হয় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'এসিডে প্রকৃত জখম বা মৃত্যু (ধারা ৪ ও ৫)।',
      forum: 'এসিড অপরাধ দমন ট্রাইব্যুনাল / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['acid-5', 'acid-14', 'acid-23'],
  },
  {
    id: 'acid-8',
    actId: 'act_acid_crime_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 8',
    title: {
      en: 'False or Malicious Acid Crime Case/Complaint — Up to 7 Yrs RI + Fine (s.8)',
      bn: 'ক্ষতির অভিপ্রায়ে মিথ্যা এসিড মামলা বা অভিযোগ করলে সর্বোচ্চ ৭ বছর সশ্রম কারাদণ্ড (ধারা ৮)',
    },
    keywords: [
      'false acid case punishment section 8 2002',
      'মিথ্যা এসিড মামলার শাস্তি ধারা ৮', 'এসিড অপরাধ দমন আইন ধারা ৮',
    ],
    plainExplanation: {
      en: 'If anyone maliciously files or instigates a complaint/case under this Act knowing there is no lawful or just ground, both the complainant and instigator face up to 7 years RI plus fine, triable by the Acid Crime Tribunal on written complaint.',
      bn: 'ধারা ৮ অনুযায়ী ন্যায্য বা আইনানুগ কারণ নেই জেনেও অন্যের ক্ষতির উদ্দেশ্যে এই আইনে মিথ্যা মামলা বা অভিযোগ দায়ের করলে বা করালে অভিযোগকারী ও করানো ব্যক্তি অনূর্ধ্ব ৭ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Triable by the Acid Crime Prevention Tribunal upon a written complaint by an aggrieved party.',
      bn: 'সংক্ষুব্ধ ব্যক্তির লিখিত অভিযোগের ভিত্তিতে এসিড অপরাধ দমন ট্রাইব্যুনাল এ অপরাধ বিচার করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'এসিড অপরাধ দমন আইন ২০০২ ধারা ৮: আইনানুগ কারণ ছাড়া ক্ষতি করার উদ্দেশ্যে মিথ্যা এসিড মামলা করলে বা করালে অনূর্ধ্ব ৭ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Acid Crime Prevention Act 2002 s.8: Filing or instigating a false acid crime case without lawful cause carries up to 7 yrs RI + fine.',
      appliesWhen: 'কেউ মিথ্যা এসিড মামলা দিয়ে হয়রানি করলে পাল্টা আইনি শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ ফৌজদারি মিথ্যা মামলা (CrPC ধারা ২৫০)।',
      forum: 'এসিড অপরাধ দমন ট্রাইব্যুনাল',
    },
    relatedProvisions: ['acid-23', 'crpc-250'],
  },
  {
    id: 'acid-9',
    actId: 'act_acid_crime_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 9',
    title: {
      en: 'Mandatory Payment of Recovered Acid Fines as Compensation to Victim or Heirs (s.9)',
      bn: 'এসিড অপরাধের অর্থদণ্ডের টাকা আদায় করে ভুক্তভোগী বা উত্তরাধিকারীকে ক্ষতিপূরণ প্রদান (ধারা ৯)',
    },
    keywords: [
      'acid attack victim compensation fine section 9 2002',
      'এসিড আক্রান্ত ভিকটিম ক্ষতিপূরণ ধারা ৯',
    ],
    plainExplanation: {
      en: 'Mandates that fines imposed under the Act be recovered from the convict or their existing/deceased estate and paid directly to the injured victim (or to their heirs in case of death).',
      bn: 'ধারা ৯ অনুযায়ী এই আইনে আরোপিত অর্থদণ্ড দণ্ডিত ব্যক্তির কাছ থেকে বা তাঁর বর্তমান/মৃত্যুকালে রেখে যাওয়া সম্পত্তি থেকে আদায় করে সরাসরি শারীরিক/মানসিকভাবে ক্ষতিগ্রস্ত ভুক্তভোগীকে (অথবা মৃত্যু হলে উত্তরাধিকারীকে) প্রদান করতে হবে।',
    },
    caution: {
      en: 'Under s.10, unpaid fines are recoverable by the Tribunal as arrears of land revenue or via attachment/sale of the convict’s property.',
      bn: 'জরিমানা পরিশোধ না করলে ধারা ১০ অনুযায়ী দণ্ডিতের স্থাবর-অস্থাবর সম্পত্তি ক্রোক ও নিলামে বিক্রি করে আদায় করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'এসিড অপরাধ দমন আইন ২০০২ ধারা ৯: দণ্ডিতের কাছ থেকে বা সম্পত্তি থেকে অর্থদণ্ড আদায় করে সরাসরি এসিড-আক্রান্ত ভুক্তভোগী বা তাঁর উত্তরাধিকারীকে ক্ষতিপূরণ হিসেবে দিতে হবে।',
      coreRuleEn: 'Acid Crime Prevention Act 2002 s.9: Fines recovered from the convict or their estate must be paid directly to the injured acid victim or deceased victim’s heirs.',
      appliesWhen: 'এসিড আক্রান্ত ভিকটিম মামলার জরিমানা থেকে কীভাবে ক্ষতিপূরণ পান জানতে চাইলে।',
      doesNotApplyWhen: 'অন্যান্য সাধারণ অপরাধে জরিমানা সরকারি কোষাগারে জমা।',
      forum: 'এসিড অপরাধ দমন ট্রাইব্যুনাল',
    },
    relatedProvisions: ['acid-4', 'acid-5', 'acid-23'],
  },
  {
    id: 'acid-14',
    actId: 'act_acid_crime_2002',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 14',
    title: {
      en: 'All Acid Crime Offences Are Cognizable, Non-Compoundable & Non-Bailable (s.14)',
      bn: 'এসিড অপরাধ আইনের সকল অপরাধ আমলযোগ্য, অ-আপোষযোগ্য ও অ-জামিনযোগ্য (ধারা ১৪)',
    },
    keywords: [
      'acid crime non bailable cognizable non compoundable section 14',
      'এসিড অপরাধ অ-জামিনযোগ্য ধারা ১৪',
    ],
    plainExplanation: {
      en: 'Declares all offences under the Acid Crime Prevention Act, 2002 strictly cognizable (immediate FIR/arrest), non-compoundable (cannot be privately compromised), and non-bailable (strict s.15 bail rules requiring prosecution hearing and judicial satisfaction).',
      bn: 'ধারা ১৪ অনুযায়ী এসিড অপরাধ দমন আইন, ২০০২-এর অধীন সকল অপরাধ আমলযোগ্য (Cognizable), অ-আপোষযোগ্য (Non-Compoundable) এবং অ-জামিনযোগ্য (Non-Bailable)।',
    },
    caution: {
      en: 'Because s.14 offences are non-compoundable, coerced out-of-court compromises are legally invalid.',
      bn: 'অ-আপোষযোগ্য হওয়ায় চাপ দিয়ে গ্রাম্য সালিস বা আপোস করে এসিড মামলা মীমাংসা করা আইনত অবৈধ।',
    },
    modelDigest: {
      coreRuleBn: 'এসিড অপরাধ দমন আইন ২০০২ ধারা ১৪: এ আইনের সকল অপরাধ আমলযোগ্য, অ-আপোষযোগ্য ও অ-জামিনযোগ্য।',
      coreRuleEn: 'Acid Crime Prevention Act 2002 s.14: All offences under the Act are strictly cognizable, non-compoundable, and non-bailable.',
      appliesWhen: 'এসিড নিক্ষেপের মামলা জামিনযোগ্য বা আপোষযোগ্য কি না জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মারপিট (দণ্ডবিধি ধারা ৩২৩)।',
      forum: 'এসিড অপরাধ দমন ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['acid-5', 'acid-23'],
  },
  {
    id: 'acid-23',
    actId: 'act_acid_crime_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 23',
    title: {
      en: 'Acid Crime Prevention Tribunal (District/Sessions Judge Rank) & Appeal (ss.23, 26)',
      bn: 'এসিড অপরাধ দমন ট্রাইব্যুনাল গঠন ও বিচার এখতিয়ার (ধারা ২৩)',
    },
    keywords: [
      'acid crime tribunal sessions judge section 23 2002',
      'এসিড অপরাধ দমন ট্রাইব্যুনাল ধারা ২৩',
    ],
    plainExplanation: {
      en: 'Establishes specialized Acid Crime Prevention Tribunals presided over by District/Sessions Judges (or Additional District/Sessions Judges) to conduct speedy trials of all acid attack offences (with 60-day appeal to the High Court Division under s.26).',
      bn: 'ধারা ২৩ অনুযায়ী এসিড অপরাধের দ্রুত বিচারের জন্য জেলা জজ বা দায়রা জজ (বা অতিরিক্ত জেলা/দায়রা জজ) সমন্বয়ে "এসিড অপরাধ দমন ট্রাইব্যুনাল" গঠিত হয় (রায়ের বিরুদ্ধে ধারা ২৬-এ হাইকোর্টে আপিল করা যায়)।',
    },
    caution: {
      en: 'Death sentences passed by the Tribunal require High Court Division confirmation under s.27.',
      bn: 'ট্রাইব্যুনাল কর্তৃক প্রদত্ত মৃত্যুদণ্ড ধারা ২৭ অনুযায়ী হাইকোর্ট বিভাগের অনুমোদন সাপেক্ষ।',
    },
    modelDigest: {
      coreRuleBn: 'এসিড অপরাধ দমন আইন ২০০২ ধারা ২৩: জেলা জজ বা দায়রা জজ সমন্বয়ে গঠিত "এসিড অপরাধ দমন ট্রাইব্যুনাল"-এ এসিড অপরাধের বিচার হয় (হাইকোর্টে আপিল ধারা ২৬)।',
      coreRuleEn: 'Acid Crime Prevention Act 2002 s.23: Establishes Acid Crime Prevention Tribunals presided over by District/Sessions Judges (High Court appeal under s.26).',
      appliesWhen: 'এসিড অপরাধের মামলা কোন আদালতে বিচার হয় জানতে চাইলে।',
      doesNotApplyWhen: 'এসিড বিক্রির লাইসেন্স সংক্রান্ত নিয়ম (এসিড নিয়ন্ত্রণ আইন ২০০২)।',
      forum: 'এসিড অপরাধ দমন ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['acid-4', 'acid-5', 'acid-14'],
  },

  // =========================================================================
  // 4. Law & Order Disruption Offences (Speedy Trial) Act, 2002 (act-888)
  // =========================================================================
  {
    id: 'speedy-lo-2',
    actId: 'act_speedy_trial_law_order_2002',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 2',
    title: {
      en: 'What Counts as Law & Order Disruption: Extortion, Road Blockade, Vandalism, Snatching & Terrorizing (s.2)',
      bn: 'আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ কী: চাঁদাবাজি, রাস্তা/যানবাহন অবরোধ, ভাংচুর, ছিনতাই ও সন্ত্রাসী মহড়া (ধারা ২)',
    },
    keywords: [
      'law and order disruption speedy trial act 2002 section 2 extortion blockade vandalism snatching',
      'road blockade extortion terrorizing market law bangladesh',
      'আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ দ্রুত বিচার আইন ধারা ২', 'চাঁদাবাজি রাস্তা অবরোধ ভাংচুর ছিনতাই',
    ],
    plainExplanation: {
      en: 'Defines "law and order disruption offences" under s.2(b): using threats or unlawful force to (1) demand/extort money, "donations", or goods from any person/entity, (2) block road, rail, water, or air transport or divert vehicles, (3) deliberately damage vehicles, (4) vandalize public or private property, (5) snatch/attempt to snatch money, jewelry, or vehicles, (6) stage sudden/planned show of force to terrorize homes, shops, markets, roads, or offices, (7) obstruct public tenders, or (8) intimidate public/private staff or relatives in duty.',
      bn: 'আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ (দ্রুত বিচার) আইন ২০০২-এর ধারা ২(খ) অনুযায়ী ভয়ভীতি বা বেআইনি বলপ্রয়োগে—(১) চাঁদা/সাহায্য নামে অর্থ-মালামাল দাবি বা আদায়, (২) স্থল/রেল/জল/আকাশপথে যান চলাচলে বাধা বা গতি পরিবর্তন, (৩) যানবাহন ক্ষতিসাধন, (৪) সরকারি-বেসরকারি সম্পত্তি ভাংচুর, (৫) অর্থ-অলংকার-গাড়ি ছিনতাই বা চেষ্টা, (৬) বাড়ি-দোকান-বাজার-রাস্তা বা অফিসে শক্তির মহড়া দিয়ে ত্রাস/অরাজকতা সৃষ্টি, (৭) টেন্ডারে জোরপূর্বক বাধা এবং (৮) কর্মকর্তা-কর্মচারী বা নিকটাত্মীয়কে ভয় দেখিয়ে কাজে বাধা দেওয়া আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ।',
    },
    caution: {
      en: 'Runs alongside Penal Code ss.384 (extortion), 392 (robbery), and 147/427 (rioting/mischief) with fast-track 30/60-working-day trials.',
      bn: 'এটি দণ্ডবিধির চাঁদাবাজি ও ছিনতাইয়ের পাশাপাশি দ্রুত বিচার আদালতে ৩০/৬০ কর্মদিবসে বিচারের বিশেষ পথ তৈরি করে।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার আইন ২০০২ (act-888) ধারা ২: চাঁদাবাজি, সড়ক/রেল অবরোধ, গাড়ি/সম্পত্তি ভাংচুর, ছিনতাই, বাজার-অফিসে শক্তির মহড়া ও ত্রাস সৃষ্টি বা টেন্ডার বাধা আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ।',
      coreRuleEn: 'Law & Order Disruption (Speedy Trial) Act 2002 s.2: Covers extortion, transport blockades, vandalism, snatching, terrorizing homes/markets/offices & tender obstruction.',
      appliesWhen: 'চাঁদাবাজি, রাস্তা অবরোধ, ভাংচুর, ছিনতাই বা প্রকাশ্য মহড়ায় ত্রাস সৃষ্টির বিরুদ্ধে দ্রুত বিচার আইন কী জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ মারামারি (দণ্ডবিধি ধারা ৩২৩)।',
      forum: 'দ্রুত বিচার আদালত (১ম শ্রেণি/মেট্রোপলিটন ম্যাজিস্ট্রেট) / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['speedy-lo-4', 'speedy-lo-10', 'speedy-lo-14', 'penal-384'],
  },
  {
    id: 'speedy-lo-4',
    actId: 'act_speedy_trial_law_order_2002',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4',
    title: {
      en: 'Penalty for Extortion, Blockade, Vandalism & Snatching Under Speedy Trial Act: 2–7 Yrs RI + Compensation (s.4)',
      bn: 'আইন-শৃঙ্খলা বিঘ্নকারী অপরাধের শাস্তি: ২ থেকে ৭ বছর সশ্রম কারাদণ্ড, অর্থদণ্ড ও ক্ষতিপূরণ (ধারা ৪)',
    },
    keywords: [
      'speedy trial law order section 4 punishment 2 to 7 years compensation',
      'extortion vandalism punishment speedy trial bangladesh',
      'আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ ধারা ৪ শাস্তি ২ থেকে ৭ বছর',
    ],
    plainExplanation: {
      en: 'Under Section 4 (as enhanced), committing any law-and-order disruption offence carries 2 to 7 YEARS rigorous imprisonment plus fine (s.4(1)), AND the Court may order the convict to pay financial compensation for damaged public/private property, recoverable as a public demand under PDR Act 1913 (s.4(2)).',
      bn: 'ধারা ৪ অনুযায়ী কোনো ব্যক্তি আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ করলে ন্যূনতম ২ বছর থেকে অনধিক ৭ বছর পর্যন্ত সশ্রম কারাদণ্ড ও অর্থদণ্ডে দণ্ডিত হবেন; এবং অপরাধকালে সরকারি বা ব্যক্তিগত সম্পত্তির আর্থিক ক্ষতি করলে আদালত ক্ষতিগ্রস্তকে উপযুক্ত ক্ষতিপূরণ দেওয়ার আদেশ দিতে পারবেন (যা সরকারি দাবি হিসেবে আদায়যোগ্য)।',
    },
    caution: {
      en: 'Document repair bills, vandalized property photos, and CCTV footage under s.14 to claim s.4(2) compensation.',
      bn: 'ভাংচুর বা ক্ষতির ছবি, ভিডিও (ধারা ১৪) ও মেরামত বিল সংরক্ষণ করলে ধারা ৪(২) মতে ক্ষতিপূরণের আদেশ পাওয়া সহজ হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার আইন ২০০২ (act-888) ধারা ৪: চাঁদাবাজি, ভাংচুর, ছিনতাই বা অবরোধে ২ থেকে ৭ বছর সশ্রম কারাদণ্ড, অর্থদণ্ড এবং ক্ষতিগ্রস্তকে আর্থিক ক্ষতিপূরণ প্রদানের আদেশ।',
      coreRuleEn: 'Law & Order Disruption (Speedy Trial) Act 2002 s.4: Punishes extortion, vandalism, snatching & blockades with 2–7 yrs RI, fine, plus recoverable victim compensation.',
      appliesWhen: 'দ্রুত বিচার আইনে চাঁদাবাজি, ছিনতাই বা ভাংচুরের সাজা ও ক্ষতিপূরণের বিধান কী জানতে চাইলে।',
      doesNotApplyWhen: 'হত্যা বা ধর্ষণের মতো দায়রা মামলা (দ্রুত বিচার ট্রাইব্যুনাল আইন ধারা ৬)।',
      forum: 'দ্রুত বিচার আদালত / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['speedy-lo-2', 'speedy-lo-10', 'speedy-lo-14'],
  },
  {
    id: 'speedy-lo-6',
    actId: 'act_speedy_trial_law_order_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6',
    title: {
      en: 'Penalty for False Law & Order Disruption Case: 2 to 5 Yrs RI + Fine (s.6)',
      bn: 'মিথ্যা দ্রুত বিচার (আইন-শৃঙ্খলা বিঘ্নকারী) মামলা বা অভিযোগ দায়ের করলে ২–৫ বছর সশ্রম কারাদণ্ড (ধারা ৬)',
    },
    keywords: [
      'false speedy trial case punishment section 6 2002',
      'মিথ্যা দ্রুত বিচার মামলার শাস্তি ধারা ৬',
    ],
    plainExplanation: {
      en: 'If anyone maliciously files or instigates a case/complaint under the Law & Order Disruption (Speedy Trial) Act knowing there is no just or lawful ground, they face 2 to 5 years rigorous imprisonment plus fine.',
      bn: 'ধারা ৬ অনুযায়ী আইনানুগ কারণ নেই জেনেও অন্যের ক্ষতি করার অভিপ্রায়ে দ্রুত বিচার আইনে মিথ্যা মামলা বা অভিযোগ দায়ের করলে বা করালে ২ থেকে ৫ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ডের বিধান রয়েছে।',
    },
    caution: {
      en: 'Obtain certified acquittal/discharge orders before initiating false-prosecution action.',
      bn: 'মিথ্যা মামলা প্রমাণ ও অব্যাহতি/খালাসের সত্যায়িত আদেশ নিয়ে পাল্টা আইনগত পদক্ষেপ নিন।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার আইন ২০০২ ধারা ৬: ন্যায্য কারণ ছাড়া ক্ষতি করার উদ্দেশ্যে মিথ্যা আইন-শৃঙ্খলা বিঘ্নকারী মামলা করলে বা করালে ২ থেকে ৫ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Law & Order Disruption (Speedy Trial) Act 2002 s.6: Filing or instigating a false complaint under the Act carries 2–5 yrs RI + fine.',
      appliesWhen: 'কেউ হয়রানি করতে মিথ্যা দ্রুত বিচার মামলা দিলে তার বিরুদ্ধে শাস্তির বিধান কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাইবার সুরক্ষা আইনের মিথ্যা মামলা (সাইবার সুরক্ষা আইন ধারা ২৮)।',
      forum: 'দ্রুত বিচার আদালত / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['speedy-lo-4', 'crpc-250'],
  },
  {
    id: 'speedy-lo-10',
    actId: 'act_speedy_trial_law_order_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 10',
    title: {
      en: 'Ultra-Fast Trial Deadlines: 7-Day Report & 30 or 60 Working Days Disposal (s.10)',
      bn: 'হাতেনাতে ধরা পড়লে ৩০ কার্যদিবসে এবং অন্য ক্ষেত্রে ৬০ কার্যদিবসে দ্রুত বিচার নিষ্পত্তি (ধারা ১০)',
    },
    keywords: [
      'speedy trial magistrate 30 working days 60 working days 7 days report section 10',
      'দ্রুত বিচার আদালত ৩০ কার্যদিবস ৬০ কার্যদিবস ধারা ১০',
    ],
    plainExplanation: {
      en: 'Enforces summary trial deadlines under CrPC Ch. XXII: if caught red-handed, police must produce the accused within 24 hours, file the report within 7 WORKING DAYS, and the Speedy Trial Court must complete trial within 30 WORKING DAYS of receiving the report (s.10(2)). If not caught red-handed, report is due in 7 working days and trial within 60 WORKING DAYS (or 30 working days upon subsequent arrest/surrender).',
      bn: 'ধারা ১০ অনুযায়ী (ক) হাতেনাতে ধরা পড়লে ২৪ ঘণ্টায় হাজির, ৭ কর্মদিবসের মধ্যে প্রতিবেদন দাখিল এবং প্রতিবেদন পাওয়ার ৩০ কর্মদিবসের মধ্যে বিচার শেষ করতে হবে; (খ) হাতেনাতে না ধরা পড়লে ৭ কর্মদিবসে প্রতিবেদন ও ৬০ কর্মদিবসের মধ্যে (আর পরে গ্রেপ্তার বা আত্মসমর্পণ করলে ৩০ কর্মদিবসের মধ্যে) সংক্ষিপ্ত বিচার সম্পন্ন করতে হবে।',
    },
    caution: {
      en: 'Note that under s.11, trial may proceed even in the accused’s absence after gazette/newspaper notice if absconding.',
      bn: 'আসামি পলাতক থাকলে ধারা ১১ অনুযায়ী বিজ্ঞপ্তি প্রকাশ সাপেক্ষে অনুপস্থিতিতেও বিচার সম্পন্ন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার আইন ২০০২ ধারা ১০: ৭ কর্মদিবসে তদন্ত প্রতিবেদন এবং হাতেনাতে ধৃত হলে ৩০ কর্মদিবসে (নচেৎ ৬০ কর্মদিবসে) সংক্ষিপ্ত বিচার সম্পন্ন করতে হবে।',
      coreRuleEn: 'Law & Order Disruption (Speedy Trial) Act 2002 s.10: Requires 7-working-day report and summary trial completion within 30 working days (red-handed/surrendered) or 60 working days.',
      appliesWhen: 'চাঁদাবাজি, ভাংচুর বা ছিনতাইয়ের দ্রুত বিচার মামলা কত দিনের মধ্যে শেষ করার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'হাই-প্রোফাইল হত্যা/ধর্ষণ মামলার দ্রুত বিচার ট্রাইব্যুনাল (দ্রুত বিচার ট্রাইব্যুনাল আইন ধারা ১০: ৯০+৩০+১৫ দিন)।',
      forum: 'দ্রুত বিচার আদালত (মেট্রোপলিটন / ১ম শ্রেণির জুডিশিয়াল ম্যাজিস্ট্রেট)',
      deadline: '30 working days',
    },
    relatedProvisions: ['speedy-lo-2', 'speedy-lo-13', 'speedy-lo-14'],
  },
  {
    id: 'speedy-lo-13',
    actId: 'act_speedy_trial_law_order_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 13',
    title: {
      en: 'Strict Bail Rule Under Law & Order Disruption Speedy Trial Act (s.13)',
      bn: 'আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ (দ্রুত বিচার) মামলায় রাষ্ট্রপক্ষের শুনানিসহ কঠোর জামিন বিধান (ধারা ১৩)',
    },
    keywords: [
      'speedy trial act section 13 bail rule bangladesh',
      'দ্রুত বিচার আইনে জামিনের নিয়ম ধারা ১৩',
    ],
    plainExplanation: {
      en: 'Overrides CrPC bail rules: neither the Speedy Trial Court nor an Appellate Court may grant bail to an accused or convict under this Act unless the prosecution is given a reasonable opportunity of hearing AND the Court reviews the record, is satisfied bail is just, and records written reasons.',
      bn: 'ধারা ১৩ অনুযায়ী CrPC-তে যা-ই থাকুক না কেন, রাষ্ট্রপক্ষকে শুনানির যুক্তিসংগত সুযোগ দিয়ে এবং নথি পর্যালোচনা করে জামিন দেওয়া ন্যায়সংগত মর্মে সন্তুষ্ট হয়ে লিখিত কারণ লিপিবদ্ধ না করা পর্যন্ত দ্রুত বিচার আদালত বা আপিল আদালত জামিন দেবেন না।',
    },
    caution: {
      en: 'High Court Division retains constitutional/statutory bail powers in fit cases.',
      bn: 'যৌক্তিক ক্ষেত্রে নথি ও যুক্তি উপস্থাপন করে উচ্চ আদালতে জামিন চাওয়ার সুযোগ থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার আইন ২০০২ ধারা ১৩: রাষ্ট্রপক্ষকে শুনানির সুযোগ দিয়ে নথি পর্যালোচনায় জামিন ন্যায়সংগত মনে করে লিখিত কারণ লিপিবদ্ধ করা ছাড়া আদালত জামিন দেবেন না।',
      coreRuleEn: 'Law & Order Disruption (Speedy Trial) Act 2002 s.13: Bars bail unless prosecution gets hearing, record is reviewed, and Court records written satisfaction that bail is just.',
      appliesWhen: 'দ্রুত বিচার (চাঁদাবাজি/ভাংচুর/ছিনতাই) মামলায় আসামির জামিন দেওয়ার শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ CrPC জামিনযোগ্য মামলা (ধারা ৪৯৬)।',
      forum: 'দ্রুত বিচার আদালত / আপীল আদালত',
    },
    relatedProvisions: ['speedy-lo-10', 'speedy-lo-4'],
  },
  {
    id: 'speedy-lo-14',
    actId: 'act_speedy_trial_law_order_2002',
    categories: ['threats', 'digital'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 14',
    title: {
      en: 'Admissibility of CCTV Video, Photos & Audio Recordings in Speedy Trial Cases (s.14)',
      bn: 'চাঁদাবাজি, ভাংচুর ও ছিনতাইয়ে ক্যামেরায় ধারণকৃত ছবি, ভিডিও ও অডিও রেকর্ডের সাক্ষ্যমূল্য (ধারা ১৪)',
    },
    keywords: [
      'cctv video photo recording evidence speedy trial section 14 2002',
      'ভিডিও ছবি অডিও সাক্ষ্যমূল্য দ্রুত বিচার ধারা ১৪',
    ],
    plainExplanation: {
      en: 'Declares any video film, still photo, or audio/disc recording captured by police, law enforcement, OR ANY OTHER PERSON (such as a shopkeeper’s CCTV or citizen’s smartphone video) showing the commission, preparation, or abetment of a law-and-order disruption offence admissible as evidence at trial.',
      bn: 'ধারা ১৪ অনুযায়ী পুলিশ বা আইনশৃঙ্খলা বাহিনী অথবা অন্য যেকোনো ব্যক্তি (যেমন ভুক্তভোগীর মোবাইল বা দোকানের সিসিটিভি) দ্বারা ধারণকৃত অপরাধ সংঘটন, প্রস্তুতি বা সহায়তার চলচ্চিত্র (ভিডিও), স্থিরচিত্র বা অডিও/ডিস্ক রেকর্ড দ্রুত বিচার আদালতে সাক্ষ্য হিসেবে গ্রহণযোগ্য হবে।',
    },
    caution: {
      en: 'Preserve original video/audio files with metadata and attach an Evidence Act s.65B(4) certificate when submitting digital recordings.',
      bn: 'মূল ভিডিও/অডিও ফাইল অপরিবর্তিত অবস্থায় সংরক্ষণ করুন এবং সাক্ষ্য আইনের ধারা ৬৫খ(৪) প্রত্যয়নপত্রসহ দাখিল করুন।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার আইন ২০০২ ধারা ১৪: পুলিশ বা সাধারণ নাগরিক/সিসিটিভির ধারণকৃত অপরাধের ভিডিও, ছবি বা অডিও রেকর্ড দ্রুত বিচার আদালতে সাক্ষ্য হিসেবে গ্রহণযোগ্য।',
      coreRuleEn: 'Law & Order Disruption (Speedy Trial) Act 2002 s.14: Video, photos, or audio captured by police or any citizen (incl. CCTV/phone video) of the crime/preparation are admissible at trial.',
      appliesWhen: 'চাঁদাবাজি, ভাংচুর বা ছিনতাইয়ের মোবাইলে তোলা ভিডিও বা সিসিটিভি ফুটেজ আদালতে প্রমাণ হিসেবে চলে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'দ্রুত বিচার ট্রাইব্যুনাল আইন ধারা ১৬ (যেখানে কেবল ভিডিওর ওপর ভিত্তি করে সাজা না দিয়ে সহায়ক সাক্ষ্য লাগে)।',
      forum: 'দ্রুত বিচার আদালত',
    },
    relatedProvisions: ['speedy-lo-2', 'speedy-trib-16', 'evidence-65b'],
  },

  // =========================================================================
  // 5. Speedy Trial Tribunal Act, 2002 (act-896)
  // =========================================================================
  {
    id: 'speedy-trib-6',
    actId: 'act_speedy_trial_tribunal_2002',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 5–6',
    title: {
      en: 'Transfer of Sensational Murder, Rape, Firearms, Explosives & Narcotics Cases to Speedy Trial Tribunal (ss.5–6)',
      bn: 'হত্যা, ধর্ষণ, আগ্নেয়াস্ত্র, বিস্ফোরক ও মাদকের চাঞ্চল্যকর মামলা দ্রুত বিচার ট্রাইব্যুনালে স্থানান্তর (ধারা ৫–৬)',
    },
    keywords: [
      'speedy trial tribunal act 2002 section 6 transfer murder rape arms explosives narcotics',
      'চাঞ্চল্যকর হত্যা ধর্ষণ মামলা দ্রুত বিচার ট্রাইব্যুনালে স্থানান্তর ধারা ৬',
    ],
    plainExplanation: {
      en: 'Under ss.5–6 of the Speedy Trial Tribunal Act, 2002, the Government may by official Gazette notification transfer in the public interest any pending case of murder, rape, firearms, explosive substances, or narcotics from a Sessions, Special, or Magistrate Court at any stage to a Speedy Trial Tribunal (Sessions Judge rank) for accelerated disposal.',
      bn: 'দ্রুত বিচার ট্রাইব্যুনাল আইন ২০০২-এর ধারা ৫ ও ৬ অনুযায়ী জনস্বার্থে সরকার গেজেট প্রজ্ঞাপন দ্বারা দায়রা, বিশেষ বা ম্যাজিস্ট্রেট আদালতে বিচারাধীন হত্যা, ধর্ষণ, আগ্নেয়াস্ত্র, বিস্ফোরক দ্রব্য ও মাদকদ্রব্য সংক্রান্ত মামলা যেকোনো পর্যায়ে বিচারের জন্য দ্রুত বিচার ট্রাইব্যুনালে স্থানান্তর করতে পারবে।',
    },
    caution: {
      en: 'Distinct from Act XI of 2002 (Act-888 Magistrate Speedy Trial Courts for street extortion/blockade); Act XXVIII of 2002 handles transferred heinous Sessions/Special cases.',
      bn: 'ম্যাজিস্ট্রেটের দ্রুত বিচার আদালত (চাঁদাবাজি/অবরোধ, act-888) থেকে এটি ভিন্ন; দ্রুত বিচার ট্রাইব্যুনাল (act-896) হত্যা-ধর্ষণ-অস্ত্রের মতো গুরুতর স্থানান্তরিত মামলার বিচার করে।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার ট্রাইব্যুনাল আইন ২০০২ ধারা ৫–৬: সরকার গেজেট প্রজ্ঞাপনে জনস্বার্থে হত্যা, ধর্ষণ, আগ্নেয়াস্ত্র, বিস্ফোরক ও মাদক মামলা যেকোনো পর্যায়ে দ্রুত বিচার ট্রাইব্যুনালে পাঠাতে পারে।',
      coreRuleEn: 'Speedy Trial Tribunal Act 2002 ss.5–6: Authorizes Gazette transfer of pending murder, rape, firearms, explosives & narcotics cases to Sessions-rank Speedy Trial Tribunals.',
      appliesWhen: 'চাঞ্চল্যকর হত্যা, ধর্ষণ, অস্ত্র বা বিস্ফোরকের মামলা কীভাবে দ্রুত বিচার ট্রাইব্যুনালে স্থানান্তর হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ চাঁদাবাজি/রাস্তা অবরোধের সংক্ষিপ্ত বিচার (act-888 দ্রুত বিচার আদালত)।',
      forum: 'দ্রুত বিচার ট্রাইব্যুনাল / স্বরাষ্ট্র ও আইন মন্ত্রণালয় (স্থানান্তর)',
    },
    relatedProvisions: ['speedy-trib-10', 'speedy-trib-14', 'speedy-trib-16'],
  },
  {
    id: 'speedy-trib-10',
    actId: 'act_speedy_trial_tribunal_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 10',
    title: {
      en: '90 + 30 + 15 Working Day Disposal Timeline & Automatic Return With Priority (s.10)',
      bn: '৯০ + ৩০ + ১৫ কার্যদিবসে দ্রুত বিচার ট্রাইব্যুনালে মামলা নিষ্পত্তি ও না হলে অগ্রাধিকারসহ ফেরত (ধারা ১০)',
    },
    keywords: [
      'speedy trial tribunal 90 30 15 working days 135 days section 10 2002',
      'দ্রুত বিচার ট্রাইব্যুনাল ৯০ কার্যদিবস ১৩৫ দিন ধারা ১০',
    ],
    plainExplanation: {
      en: 'Sets a strict 90-working-day disposal limit from date of transfer (s.10(1)), extendable once by 30 working days and a final 15 working days with written reasons notified to the Supreme Court and Government (ss.10(2)–(3) — max 135 working days). If still unfinished, the case returns to the originating court where it takes TOP PRIORITY over all pending cases and proceeds day-to-day without adjournment (ss.10(4)–(5)).',
      bn: 'ধারা ১০ অনুযায়ী মামলা স্থানান্তরের ৯০ কার্যদিবসের মধ্যে ট্রাইব্যুনাল বিচার শেষ করবে; অনিবার্য কারণে কারণ লিখে সুপ্রীম কোর্ট ও সরকারকে জানিয়ে আরও ৩০ কার্যদিবস এবং সর্বশেষ আরও ১৫ কার্যদিবস (মোট সর্বোচ্চ ১৩৫ কার্যদিবস) সময় নেওয়া যাবে। তাতেও শেষ না হলে মামলাটি মূল আদালতে ফেরত যাবে এবং সেখানে সব মামলার ওপর অগ্রাধিকার পেয়ে একটানা শুনানি চলবে।',
    },
    caution: {
      en: 'Note that under s.14, appeal against final Speedy Trial Tribunal judgment lies to the High Court Division within 30 days (excluding certified-copy time).',
      bn: 'ট্রাইব্যুনালের রায়ের বিরুদ্ধে ধারা ১৪ অনুযায়ী ৩০ দিনের মধ্যে হাইকোর্ট বিভাগে আপিল করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার ট্রাইব্যুনাল আইন ২০০২ ধারা ১০: স্থানান্তরের ৯০ (+৩০+১৫ = ১৩৫) কার্যদিবসে বিচার শেষ করতে হবে; না হলে মূল আদালতে ফেরত গিয়ে সর্বোচ্চ অগ্রাধিকারে একটানা শুনানি হবে।',
      coreRuleEn: 'Speedy Trial Tribunal Act 2002 s.10: Mandates disposal within 90 (+30+15 = 135) working days; uncompleted cases return to original court with top priority & continuous hearing.',
      appliesWhen: 'দ্রুত বিচার ট্রাইব্যুনালে মামলা সর্বোচ্চ কত দিনে শেষ করার নিয়ম ও না হলে কী হয় জানতে চাইলে।',
      doesNotApplyWhen: 'ম্যাজিস্ট্রেট দ্রুত বিচার আদালতের ৩০/৬০ কর্মদিবস (act-888 ধারা ১০)।',
      forum: 'দ্রুত বিচার ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
      deadline: '90 working days',
    },
    relatedProvisions: ['speedy-trib-6', 'speedy-trib-14', 'speedy-trib-16'],
  },
  {
    id: 'speedy-trib-14',
    actId: 'act_speedy_trial_tribunal_2002',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 14–16',
    title: {
      en: '30-Day High Court Appeal & Corroboration Rule for Video/Audio Evidence in Speedy Trial Tribunal (ss.14, 16)',
      bn: 'দ্রুত বিচার ট্রাইব্যুনালের রায়ে ৩০ দিনে হাইকোর্টে আপিল এবং ভিডিও-ছবির সহায়ক সাক্ষ্যমূল্য (ধারা ১৪ ও ১৬)',
    },
    keywords: [
      'speedy trial tribunal appeal 30 days high court camera video corroboration 14 16',
      'দ্রুত বিচার ট্রাইব্যুনাল আপিল ৩০ দিন ও ভিডিও সাক্ষ্য ধারা ১৪ ১৬',
    ],
    plainExplanation: {
      en: 'Combines two key Speedy Trial Tribunal safeguards: s.14 grants 30 DAYS from judgment (excluding certified-copy time) to appeal to the High Court Division; s.16 admits video, still photos, and audio recordings as proof, PROVIDED the Tribunal MUST NOT convict an accused SOLELY on such recording without corroborating evidence.',
      bn: 'ধারা ১৪ অনুযায়ী ট্রাইব্যুনালের চূড়ান্ত রায়ের বিরুদ্ধে ৩০ দিনের মধ্যে (জাবেদা নকল পাওয়ার সময় বাদ দিয়ে) হাইকোর্ট বিভাগে আপিল করা যাবে। ধারা ১৬ অনুযায়ী ক্যামেরায় তোলা ছবি, ভিডিও বা অডিও সাক্ষ্য হিসেবে গ্রাহ্য হবে—তবে শর্ত হলো শুধু ওই ছবির/ভিডিওর ওপর ভিত্তি করেই আসামিকে শাস্তি দেওয়া যাবে না (সহায়ক প্রমাণ লাগবে)।',
    },
    caution: {
      en: 'Apply promptly for the certified copy of judgment so the 30-day limitation clock is protected.',
      bn: 'রায়ের পরপরই জাবেদা নকলের আবেদন করুন যাতে ৩০ দিনের আপিল মেয়াদ সুরক্ষিত থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'দ্রুত বিচার ট্রাইব্যুনাল আইন ধারা ১৪ ও ১৬: রায়ের ৩০ দিনে (নকল সময় বাদে) হাইকোর্টে আপিল করা যায়; ভিডিও/ছবি/অডিও সাক্ষ্য হিসেবে গ্রাহ্য হলেও শুধু তার ওপর নির্ভর করে সাজা দেওয়া যাবে না।',
      coreRuleEn: 'Speedy Trial Tribunal Act ss.14 & 16: Allows 30-day High Court appeal (excl. copy time) and admits camera/audio evidence, barring conviction solely on such recording.',
      appliesWhen: 'দ্রুত বিচার ট্রাইব্যুনালের রায়ের বিরুদ্ধে আপিলের সময়সীমা বা ভিডিও প্রমাণে সাজার শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'ম্যাজিস্ট্রেট দ্রুত বিচার আদালত (act-888)।',
      forum: 'সুপ্রিম কোর্টের হাইকোর্ট বিভাগ / দ্রুত বিচার ট্রাইব্যুনাল',
      deadline: '30 days',
    },
    relatedProvisions: ['speedy-trib-6', 'speedy-trib-10', 'speedy-lo-14'],
  },

  // =========================================================================
  // 6. Anti-Terrorism Act, 2009 (act-1009, consolidated with 2026 Act-1657)
  // =========================================================================
  {
    id: 'ata-6',
    actId: 'act_anti_terrorism_2009',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6',
    title: {
      en: 'Terrorist Acts (Killing, Abduction, Sabotage, Explosives/Firearms) — Death / Life / 4–20 Yrs RI (s.6)',
      bn: 'সন্ত্রাসী কার্য (হত্যা, অপহরণ, সম্পত্তি ধ্বংস, বিস্ফোরক/অস্ত্র): মৃত্যুদণ্ড, যাবজ্জীবন বা ৪–২০ বছর সশ্রম কারাদণ্ড (ধারা ৬)',
    },
    keywords: [
      'anti terrorism act 2009 section 6 terrorist act penalty bangladesh',
      'সন্ত্রাস বিরোধী আইন ২০০৯ ধারা ৬ সন্ত্রাসী কার্য শাস্তি',
    ],
    plainExplanation: {
      en: 'Defines "terrorist act" under s.6: killing, grievously hurting, detaining, or abducting anyone, damaging public/private property, or using/possessing explosives, inflammables, or firearms with intent to endanger Bangladesh’s unity, solidarity, public safety, or sovereignty by creating public terror to coerce the Government, any entity, or any person (or aiding/conspiring/knowingly holding terrorist property). Punishable by Death Penalty or Life RI (for murder), 4–14/20 yrs RI + hefty entity/head fines.',
      bn: 'সন্ত্রাস বিরোধী আইন ২০০৯-এর ধারা ৬ অনুযায়ী জননিরাপত্তা বা সার্বভৌমত্ব বিপন্ন করে জনমনে আতঙ্ক সৃষ্টির মাধ্যমে সরকার বা কাউকে বাধ্য করার উদ্দেশ্যে হত্যা, গুরুতর আঘাত, অপহরণ, সম্পত্তি ধ্বংস বা বিস্ফোরক/দাহ্য পদার্থ/আগ্নেয়াস্ত্র ব্যবহার বা দখলে রাখা (বা ষড়যন্ত্র/সহায়তা/সন্ত্রাসী সম্পত্তি রাখা) সন্ত্রাসী কার্য। শাস্তি মৃত্যুদণ্ড বা যাবজ্জীবন (হত্যার ক্ষেত্রে) অথবা ৪–১৪/২০ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
    },
    caution: {
      en: 'Under s.39 & s.32, ALL Anti-Terrorism Act offences are cognizable and non-bailable, and under s.40 prosecution requires prior sanction.',
      bn: 'ধারা ৩৯ ও ৩২ অনুযায়ী সকল অপরাধ আমলযোগ্য ও অ-জামিনযোগ্য এবং ধারা ৪০ অনুযায়ী বিচারার্থ গ্রহণে সরকারের পূর্বানুমোদন প্রয়োজন।',
    },
    modelDigest: {
      coreRuleBn: 'সন্ত্রাস বিরোধী আইন ২০০৯ ধারা ৬: আতঙ্ক সৃষ্টি করে রাষ্ট্রীয় নিরাপত্তা বা জননিরাপত্তা বিপন্ন করে হত্যা, অপহরণ, সম্পত্তি ধ্বংস বা অস্ত্র/বিস্ফোরক ব্যবহারে মৃত্যুদণ্ড, যাবজ্জীবন বা ৪–২০ বছর সশ্রম কারাদণ্ড।',
      coreRuleEn: 'Anti-Terrorism Act 2009 s.6: Terrorist killing, abduction, sabotage, or use of explosives/arms carries death penalty, life RI, or 4–20 yrs RI + heavy fines.',
      appliesWhen: 'সন্ত্রাসী কর্মকাণ্ডের আইনি সংজ্ঞা ও সর্বোচ্চ শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ সাইবার সন্ত্রাস (সাইবার সুরক্ষা আইন ২০২৬ ধারা ২৩)।',
      forum: 'সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল / দায়রা আদালত / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['ata-7', 'ata-18', 'ata-28', 'ata-39'],
  },
  {
    id: 'ata-7',
    actId: 'act_anti_terrorism_2009',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 7',
    title: {
      en: 'Terrorist Financing Offence (Even Without Actual Attack) — 4 to 20 Yrs RI + Double Property Fine (s.7)',
      bn: 'সন্ত্রাসী কার্যে অর্থায়নের দণ্ড — ৪ থেকে ২০ বছর সশ্রম কারাদণ্ড ও দ্বিগুণ বা ১০ লক্ষ+ টাকা জরিমানা (ধারা ৭)',
    },
    keywords: [
      'terrorist financing section 7 anti terrorism act 2009 bangladesh',
      'সন্ত্রাসী কার্যে অর্থায়ন ধারা ৭', 'সন্ত্রাস বিরোধী আইন ধারা ৭',
    ],
    plainExplanation: {
      en: 'Criminalizes willfully providing, receiving, or collecting funds, services, or property (from legal or illegal sources) knowing or intending it to be used for terrorist acts or by a terrorist person/entity—explicitly stating under s.7(2) that guilt does NOT depend on whether funds were actually used in an attack. Carries 4 to 20 years RI + fine of double the value or 10 lakh BDT (whichever is higher).',
      bn: 'ধারা ৭ অনুযায়ী বৈধ বা অবৈধ উৎস থেকে প্রত্যক্ষ বা পরোক্ষভাবে জেনেশুনে সন্ত্রাসী কার্য বা সন্ত্রাসী ব্যক্তি/সত্তার জন্য অর্থ, সেবা বা সম্পত্তি সরবরাহ বা সংগ্রহ করলে—তা প্রকৃতপক্ষে সন্ত্রাসী হামলায় ব্যবহৃত না হলেও—৪ থেকে ২০ বছর সশ্রম কারাদণ্ড এবং সংশ্লিষ্ট সম্পদের মূল্যের দ্বিগুণ বা ১০ লক্ষ টাকার মধ্যে যা অধিক সেই অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'Bangladesh Bank / BFIU also freezes suspicious accounts under s.15 and Money Laundering Prevention Act 2012.',
      bn: 'সন্দেহজনক অর্থায়নে ধারা ১৫ ও মানিলন্ডারিং আইন অনুযায়ী বাংলাদেশ ব্যাংক/BFIU হিসাব জব্দ করতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'সন্ত্রাস বিরোধী আইন ২০০৯ ধারা ৭: সন্ত্রাসী কার্যে বা নিষিদ্ধ সত্তায় অর্থ/সেবা জোগান দিলে হামলা না ঘটলেও ৪–২০ বছর সশ্রম কারাদণ্ড ও সম্পদের দ্বিগুণ বা ন্যূনতম ১০ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'Anti-Terrorism Act 2009 s.7: Terrorist financing (even if unused in an attack) carries 4–20 yrs RI + fine of 2x asset value or 10 lakh BDT (higher).',
      appliesWhen: 'সন্ত্রাসী কর্মকাণ্ড বা নিষিদ্ধ সংগঠনে টাকা/চাঁদা বা সম্পদ জোগান দেওয়ার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মানিলন্ডারিং বা হুন্ডি (মানিলন্ডারিং প্রতিরোধ আইন ২০১২ ধারা ৪)।',
      forum: 'সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল / বিএফআইইউ / পুলিশ',
    },
    relatedProvisions: ['ata-6', 'ata-18', 'ata-23a', 'aml-4'],
  },
  {
    id: 'ata-18',
    actId: 'act_anti_terrorism_2009',
    categories: ['threats', 'digital'],
    primaryCategory: 'threats',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 18 & 20',
    title: {
      en: 'Proscription of Entities & 2026 Ban on All Activities, Press Statements & Social Media Publicity (ss.18, 20)',
      bn: 'সত্তা নিষিদ্ধ ও যাবতীয় কার্যক্রম, প্রেস বিবৃতি এবং অনলাইন-সামাজিক মাধ্যমে প্রচারণা নিষিদ্ধ (২০২৬ সংশোধিত ধারা ১৮ ও ২০)',
    },
    keywords: [
      'anti terrorism act 2026 section 18 20 ban entity activities social media press',
      'proscribed organization ban bangladesh anti terrorism',
      'সন্ত্রাস বিরোধী আইন ধারা ১৮ ২০ সত্তা নিষিদ্ধ ও প্রচারণা বন্ধ',
    ],
    plainExplanation: {
      en: 'Consolidated through the 2026 Amendment (act-1657): under s.18(1), the Government may by Gazette proscribe/list any terrorist entity OR ban ALL activities of that entity ("সত্তার যাবতীয় কার্যক্রম নিষিদ্ধ ঘোষণা"). Under amended s.20(1), authorities close offices, freeze bank accounts/assets, bar members from foreign travel, confiscate literature/digital materials, AND under 20(1)(e) ban any press statements, media/online/social-media publicity, processions, rallies, press conferences, or public speeches by or in support of the banned entity.',
      bn: '২০২৬ সংশোধিত ধারা ১৮ ও ২০ অনুযায়ী সরকার গেজেট প্রজ্ঞাপনে কোনো সত্তাকে নিষিদ্ধ/তালিকাভুক্ত বা তার যাবতীয় কার্যক্রম নিষিদ্ধ করতে পারবে। কার্যক্রম বা সত্তা নিষিদ্ধ হলে ধারা ২০(১) মতে তার অফিস বন্ধ, ব্যাংক হিসাব/সম্পদ অবরুদ্ধ, সদস্যদের বিদেশযাত্রায় বাধা এবং নতুন যুক্ত দফা (ঙ) অনুযায়ী উক্ত সত্তা বা তার পক্ষে যেকোনো প্রেস বিবৃতি, গণমাধ্যম/অনলাইন/সোশ্যাল মিডিয়ায় প্রচারণা, মিছিল, সভা-সমাবেশ বা বক্তৃতা সম্পূর্ণ নিষিদ্ধ হবে।',
    },
    caution: {
      en: 'Affected persons/entities may apply to the Government for review under s.19; supporting or holding membership in a proscribed entity is punishable under ss.8–9.',
      bn: 'সংক্ষুব্ধ সত্তা ধারা ১৯ অনুযায়ী রিভিউ আবেদন করতে পারে; নিষিদ্ধ সত্তার সদস্যপদ বা সমর্থন ধারা ৮ ও ৯ অনুযায়ী অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'সন্ত্রাস বিরোধী আইন ধারা ১৮ ও ২০ (২০২৬): সরকার কোনো সত্তা বা তার যাবতীয় কার্যক্রম নিষিদ্ধ করলে অফিস বন্ধ, হিসাব ফ্রিজ ও অনলাইন-সোশ্যাল মিডিয়ায় যেকোনো প্রচারণা ও মিছিল-সমাবেশ নিষিদ্ধ হয়।',
      coreRuleEn: 'Anti-Terrorism Act ss.18 & 20 (2026): Allows banning an entity or all its activities, closing offices, freezing accounts & banning all press/online/social-media publicity and rallies.',
      appliesWhen: 'সরকার কোনো সংগঠন নিষিদ্ধ বা তার কার্যক্রম বন্ধ ঘোষণা করলে আইনগত কী কী নিষেধাজ্ঞা কার্যকর হয় জানতে চাইলে।',
      doesNotApplyWhen: 'তদন্তকালীন সন্দেহভাজন সম্পদ ক্রোক (ধারা ২৩ক)।',
      forum: 'সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল / স্বরাষ্ট্র মন্ত্রণালয় / পুলিশ',
    },
    relatedProvisions: ['ata-6', 'ata-23a', 'ata-28'],
  },
  {
    id: 'ata-23a',
    actId: 'act_anti_terrorism_2009',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 23A',
    title: {
      en: 'Seizure/Attachment of Suspected Terrorist Assets During Investigation & 60-Day Govt Review (s.23A)',
      bn: 'তদন্তকালীন সন্ত্রাসী সম্পত্তি জব্দ বা ক্রোক ও ৬০ কর্মদিবসে সরকারের অনুমোদন-শুনানি (ধারা ২৩ক)',
    },
    keywords: [
      'anti terrorism section 23a freeze attach terrorist assets 60 working days',
      'সন্ত্রাস বিরোধী আইন ধারা ২৩ক সম্পত্তি ক্রোক',
    ],
    plainExplanation: {
      en: 'Authorizes an Investigating Officer (with prior written approval of the District Magistrate) to seize or attach suspected proceeds of terrorism (including mingled funds) during investigation, provided the IO notifies the Government within 48 HOURS and the Government approves or cancels the order within 60 WORKING DAYS after giving the affected owner an opportunity to be heard.',
      bn: 'ধারা ২৩ক অনুযায়ী তদন্তকারী কর্মকর্তা জেলা ম্যাজিস্ট্রেটের পূর্বানুমতিতে সন্ত্রাসী কর্মকাণ্ড-লব্ধ (বা মিশ্রিত) সম্পত্তি জব্দ বা ক্রোক করতে পারবেন; ৪৮ ঘণ্টার মধ্যে সরকারকে অবহিত করবেন এবং সরকার মালিককে বক্তব্য দেওয়ার সুযোগ দিয়ে ৬০ কর্মদিবসের মধ্যে আদেশ অনুমোদন বা বাতিল করবেন।',
    },
    caution: {
      en: 'Attachment under s.23A lasts only until the investigation report is filed in Court (s.23A(4)).',
      bn: 'আদালতে তদন্ত প্রতিবেদন দাখিলের পূর্ব পর্যন্তই ধারা ২৩ক-এর ক্রোক আদেশ বহাল থাকে (ধারা ২৩ক(৪))।',
    },
    modelDigest: {
      coreRuleBn: 'সন্ত্রাস বিরোধী আইন ধারা ২৩ক: জেলা ম্যাজিস্ট্রেটের অনুমতিতে তদন্তকালীন সন্ত্রাসী সম্পদ ক্রোক করা যায়; ৪৮ ঘণ্টায় সরকারকে জানানো ও মালিকের শুনানিসহ ৬০ কর্মদিবসে অনুমোদন/বাতিল বাধ্যতামূলক।',
      coreRuleEn: 'Anti-Terrorism Act s.23A: Allows DM-approved asset seizure/attachment during investigation, requiring 48-hr Govt notice & 60-working-day approval/cancellation after owner hearing.',
      appliesWhen: 'সন্ত্রাস বিরোধী মামলায় তদন্ত চলাকালে ব্যাংক/জমি বা সম্পত্তি ক্রোকের নিয়ম ও সময়সীমা জানতে চাইলে।',
      doesNotApplyWhen: 'মানিলন্ডারিং মামলায় বিএফআইইউ-এর ৩০ দিনের হিসাব স্থগিত (মানিলন্ডারিং আইন ধারা ২৩)।',
      forum: 'জেলা ম্যাজিস্ট্রেট / স্বরাষ্ট্র মন্ত্রণালয় / সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল',
      deadline: '60 working days',
    },
    relatedProvisions: ['ata-7', 'ata-18', 'aml-23'],
  },
  {
    id: 'ata-28',
    actId: 'act_anti_terrorism_2009',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 28, 32 & 39',
    title: {
      en: 'Anti-Terrorism Special Tribunal, Non-Bailable Status & Strict Judicial Bail Conditions (ss.28, 32, 39)',
      bn: 'সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল, অ-জামিনযোগ্যতা ও কঠোর জামিন শর্ত (ধারা ২৮, ৩২ ও ৩৯)',
    },
    keywords: [
      'anti terrorism special tribunal bail section 28 32 39 bangladesh',
      'সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল ও জামিন ধারা ২৮ ৩২ ৩৯',
    ],
    plainExplanation: {
      en: 'Establishes Anti-Terrorism Special Tribunals (Sessions/Additional Sessions Judge rank) under s.28 (or Sessions Judges under s.27 where none exists). Under s.39, ALL offences under the Act are cognizable and non-bailable; and under s.32, bail CANNOT be granted unless the State is given a hearing AND the Judge/Magistrate records written reasons showing reasonable grounds to believe the accused may not be convicted.',
      bn: 'ধারা ২৮ অনুযায়ী দায়রা বা অতিরিক্ত দায়রা জজের সমন্বয়ে সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল গঠিত হয়। ধারা ৩৯ অনুযায়ী এ আইনের সকল অপরাধ আমলযোগ্য ও অ-জামিনযোগ্য এবং ধারা ৩২ অনুযায়ী রাষ্ট্রপক্ষের শুনানি ছাড়া এবং আসামি দোষী সাব্যস্ত নাও হতে পারেন মর্মে যুক্তিসংগত কারণ লিখিতভাবে লিপিবদ্ধ না করে কোনো আদালত জামিন দেবেন না।',
    },
    caution: {
      en: 'Under s.31, appeal lies to the High Court Division within 30 days, and under s.33 trials should conclude within 6 months (+3 months).',
      bn: 'ধারা ৩১ অনুযায়ী ৩০ দিনে হাইকোর্টে আপিল এবং ধারা ৩৩ অনুযায়ী ৬ মাসে (+৩ মাস) বিচার নিষ্পত্তির সময়সীমা রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'সন্ত্রাস বিরোধী আইন ধারা ২৮, ৩২ ও ৩৯: বিশেষ ট্রাইব্যুনালে বিচার, সকল অপরাধ আমলযোগ্য ও অ-জামিনযোগ্য এবং রাষ্ট্রপক্ষের শুনানি ও লিখিত নির্দোষ-সম্ভাবনা কারণ ছাড়া জামিন নিষিদ্ধ।',
      coreRuleEn: 'Anti-Terrorism Act ss.28, 32, 39: Trials before Special Tribunals; all offences cognizable & non-bailable; bail barred without State hearing and written grounds of likely non-conviction.',
      appliesWhen: 'সন্ত্রাস বিরোধী আইনের মামলা কোন আদালতে বিচার হয় এবং জামিন পাওয়ার নিয়ম কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ দ্রুত বিচার মামলা (act-888)।',
      forum: 'সন্ত্রাস বিরোধী বিশেষ ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['ata-6', 'ata-7', 'ata-18'],
  },

  // =========================================================================
  // 7. Mobile Court Act, 2009 (act-1025)
  // =========================================================================
  {
    id: 'mobile-court-6',
    actId: 'act_mobile_court_2009',
    categories: ['threats', 'consumer', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 6–7',
    title: {
      en: 'Mobile Court On-the-Spot Powers, Mandatory Charge Reading & Referral to Regular Court If Denied (ss.6–7)',
      bn: 'মোবাইল কোর্টের তাৎক্ষণিক বিচার, অভিযোগ পাঠ বাধ্যবাধকতা ও অস্বীকার করলে নিয়মিত আদালতে প্রেরণ (ধারা ৬–৭)',
    },
    keywords: [
      'mobile court act 2009 section 6 7 confession deny regular court',
      'executive magistrate mobile court procedure bangladesh',
      'মোবাইল কোর্ট আইন ধারা ৬ ও ৭', 'ভ্রাম্যমাণ আদালত স্বীকারোক্তি অস্বীকার নিয়মিত আদালত',
    ],
    plainExplanation: {
      en: 'Sets strict legal limits on Executive Magistrates conducting Mobile Courts: under s.6, they may try ONLY scheduled offences triable by Judicial/Metropolitan Magistrates committed/detected in their presence, based strictly on VOLUNTARY CONFESSION (grave/Sessions cases must be referred as FIR to Police under s.6(5)). Under s.7, the Magistrate MUST read & explain the written charge; if confessed, the accused + 2 witnesses must sign; if DENIED and the explanation is unsatisfactory, the Magistrate CANNOT convict on the spot and MUST forward the case to the competent regular Court (s.7(4)).',
      bn: 'মোবাইল কোর্ট আইন ২০০৯-এর ধারা ৬ ও ৭ অনুযায়ী: এক্সিকিউটিভ ম্যাজিস্ট্রেট কেবল তাঁর সামনে সংঘটিত তফসিলভুক্ত (ম্যাজিস্ট্রেট বিচার্য) অপরাধে অভিযোগ পড়ে ও বুঝিয়ে শুনিয়ে কেবল স্বেচ্ছা স্বীকারোক্তির ভিত্তিতেই দণ্ড দিতে পারেন (দায়রা/বিশেষ আদালতের অপরাধ হলে থানায় এজাহার করতে নির্দেশ দেবেন)। অভিযুক্ত ব্যক্তি অভিযোগ অস্বীকার করলে এবং ব্যাখ্যা সন্তোষজনক না হলে মোবাইল কোর্ট নিজে সাজা দিতে পারবেন না—উপযুক্ত নিয়মিত আদালতে অভিযোগ পাঠাবেন (ধারা ৭(৪))।',
    },
    caution: {
      en: 'A Mobile Court CANNOT summarily convict and jail someone who denies the charge on the spot—doing so violates s.7(4) and is appealable under s.13.',
      bn: 'অভিযোগ অস্বীকার করার পরও ভ্রাম্যমাণ আদালত তাৎক্ষণিক সাজা দিলে তা ধারা ৭(৪)-এর পরিপন্থী এবং ধারা ১৩ অনুযায়ী আপিলে বাতিলযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'মোবাইল কোর্ট আইন ২০০৯ ধারা ৬–৭: কেবল তফসিলভুক্ত অপরাধে অভিযোগ পড়ে শুনিয়ে ২ সাক্ষীসহ স্বীকারোক্তির ভিত্তিতেই দণ্ড দেওয়া যায়; অভিযোগ অস্বীকার করলে নিয়মিত আদালতে পাঠাতে হবে।',
      coreRuleEn: 'Mobile Court Act 2009 ss.6–7: Executive Magistrates may convict on the spot ONLY for scheduled Magistrate-triable offences upon signed confession (+2 witnesses); denials go to regular court.',
      appliesWhen: 'ভ্রাম্যমাণ আদালত (মোবাইল কোর্ট) কোন কোন অপরাধে ও কী পদ্ধতিতে সাজা দিতে পারে এবং অভিযোগ অস্বীকার করলে কী হয় জানতে চাইলে।',
      doesNotApplyWhen: 'গুরুতর দায়রা/ট্রাইব্যুনাল অপরাধ (ধারা ৬(৫)) বা ২ বছরের বেশি কারাদণ্ড (ধারা ৮)।',
      forum: 'এক্সিকিউটিভ ম্যাজিস্ট্রেট (মোবাইল কোর্ট) -> ডিস্ট্রিক্ট ম্যাজিস্ট্রেট (আপিল)',
    },
    relatedProvisions: ['mobile-court-8', 'mobile-court-10', 'mobile-court-13'],
  },
  {
    id: 'mobile-court-8',
    actId: 'act_mobile_court_2009',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 8 & 10',
    title: {
      en: 'Mobile Court Maximum 2-Year Jail Limit & Double-Jeopardy Protection (ss.8, 10)',
      bn: 'মোবাইল কোর্টে সর্বোচ্চ ২ বছরের বেশি কারাদণ্ড নিষিদ্ধ ও একই অপরাধে পুনর্বিচার নিষেধ (ধারা ৮ ও ১০)',
    },
    keywords: [
      'mobile court 2 years maximum jail limit double jeopardy section 8 10 2009',
      'মোবাইল কোর্ট সর্বোচ্চ ২ বছর জেল ও দোবারা শাস্তি নিষেধ ধারা ৮ ১০',
    ],
    plainExplanation: {
      en: 'Under s.8(1), regardless of higher penalties in the underlying statute, a Mobile Court CANNOT impose more than 2 YEARS imprisonment (though statutory fines within limits apply under s.8(2)). Under s.10, anyone convicted by a Mobile Court CANNOT be retried or re-punished for the same offence under CrPC s.403.',
      bn: 'ধারা ৮(১) অনুযায়ী মূল আইনে যত বেশি সাজাই থাকুক না কেন, মোবাইল কোর্ট কখনোই ২ বছরের অধিক কারাদণ্ড দিতে পারবে না (তবে আইনে নির্ধারিত সীমায় অর্থদণ্ড দিতে পারবে)। ধারা ১০ অনুযায়ী মোবাইল কোর্টে দণ্ডিত ব্যক্তিকে একই অপরাধে CrPC ধারা ৪০৩ অনুযায়ী পুনরায় বিচার বা সাজা দেওয়া যাবে না।',
    },
    caution: {
      en: 'If a scheduled offence warrants more than 2 years jail, the Magistrate must refer it for regular prosecution under s.6(4).',
      bn: '২ বছরের বেশি সাজা প্রয়োজন মনে হলে ম্যাজিস্ট্রেট ধারা ৬(৪) অনুযায়ী নিয়মিত মামলা দায়েরের ব্যবস্থা করবেন।',
    },
    modelDigest: {
      coreRuleBn: 'মোবাইল কোর্ট আইন ২০০৯ ধারা ৮ ও ১০: মোবাইল কোর্ট কখনোই ২ বছরের বেশি কারাদণ্ড দিতে পারবে না এবং একবার দণ্ডিত হলে একই অপরাধে পুনরায় বিচার (Double Jeopardy) নিষিদ্ধ।',
      coreRuleEn: 'Mobile Court Act 2009 ss.8 & 10: Caps Mobile Court imprisonment strictly at 2 years maximum and bars double-jeopardy retrial under CrPC s.403 after conviction.',
      appliesWhen: 'ভ্রাম্যমাণ আদালত সর্বোচ্চ কত বছরের জেল দিতে পারে এবং মোবাইল কোর্টে সাজা হলে একই বিষয়ে আবার মামলা হয় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'ধারা ৭(৩) অনুযায়ী অব্যাহতি পেলে (যা ধারা ১০ শর্তাংশ মতে খালাস গণ্য হয় না)।',
      forum: 'মোবাইল কোর্ট / ডিস্ট্রিক্ট ম্যাজিস্ট্রেট / দায়রা জজ',
    },
    relatedProvisions: ['mobile-court-6', 'mobile-court-13', 'crpc-403'],
  },
  {
    id: 'mobile-court-13',
    actId: 'act_mobile_court_2009',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 13',
    title: {
      en: 'Appeal Against Mobile Court Sentence to District Magistrate & Further Appeal to Sessions Judge (s.13)',
      bn: 'মোবাইল কোর্টের সাজার বিরুদ্ধে ডিস্ট্রিক্ট ম্যাজিস্ট্রেট ও দায়রা জজের নিকট আপিলের নিয়ম (ধারা ১৩)',
    },
    keywords: [
      'appeal against mobile court order district magistrate sessions judge section 13 2009',
      'মোবাইল কোর্টের রায়ের বিরুদ্ধে আপিল ধারা ১৩', 'ভ্রাম্যমাণ আদালতের সাজার আপিল',
    ],
    plainExplanation: {
      en: 'Grants statutory appeal rights against Mobile Court penalties: an aggrieved person may appeal to the jurisdictional District Magistrate (DC) (who may hear it or transfer to an Additional District Magistrate), AND against any sentence passed by the DM/ADM, an appeal lies to the Court of Session (Sessions Judge / Additional Sessions Judge), subject to CrPC Ch. XXXI and s.412 scope (legality/extent of sentence where guilt was pleaded).',
      bn: 'ধারা ১৩ অনুযায়ী মোবাইল কোর্টের দেওয়া দণ্ডে সংক্ষুব্ধ ব্যক্তি সংশ্লিষ্ট ডিস্ট্রিক্ট ম্যাজিস্ট্রেটের (জেলা প্রশাসক) নিকট আপিল করতে পারেন (যিনি নিজে বা অতিরিক্ত জেলা ম্যাজিস্ট্রেটের মাধ্যমে শুনানি করবেন)। আর ডিস্ট্রিক্ট ম্যাজিস্ট্রেটের দণ্ডাদেশের বিরুদ্ধে সংশ্লিষ্ট দায়রা জজের নিকট আপিল করা যায় (স্বীকারোক্তির ক্ষেত্রে দণ্ডের বৈধতা ও পরিমাণ বিষয়ে CrPC ধারা ৪১২ প্রযোজ্য)।',
    },
    caution: {
      en: 'If procedural violations occurred (e.g., no voluntary signed confession under s.7), challenge both legality and sentence promptly.',
      bn: 'ধারা ৭ অনুযায়ী স্বেচ্ছা স্বীকারোক্তি না নিয়ে বা প্রক্রিয়া ভঙ্গ করে সাজা দিলে আপিলে ও প্রয়োজনে হাইকোর্টে চ্যালেঞ্জ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'মোবাইল কোর্ট আইন ২০০৯ ধারা ১৩: মোবাইল কোর্টের সাজার বিরুদ্ধে ডিস্ট্রিক্ট ম্যাজিস্ট্রেটের কাছে এবং তাঁর আদেশের বিরুদ্ধে দায়রা জজ আদালতে আপিল করা যায় (স্বীকারোক্তি-ভিত্তিক সাজার পরিমাণ/বৈধতায়)।',
      coreRuleEn: 'Mobile Court Act 2009 s.13: Aggrieved persons may appeal Mobile Court sentences to the District Magistrate (and from DM/ADM to the Sessions Judge) within CrPC s.412 scope.',
      appliesWhen: 'মোবাইল কোর্টের জেল বা জরিমানার আদেশের বিরুদ্ধে কোথায় ও কীভাবে আপিল করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'নিয়মিত জুডিশিয়াল ম্যাজিস্ট্রেট আদালতের রায় (CrPC অধ্যায় ৩১)।',
      forum: 'ডিস্ট্রিক্ট ম্যাজিস্ট্রেট -> দায়রা জজ আদালত',
    },
    relatedProvisions: ['mobile-court-6', 'mobile-court-8'],
  },

  // =========================================================================
  // 8. Special Powers Act, 1974 (act-462)
  // =========================================================================
  {
    id: 'spa-15',
    actId: 'act_special_powers_1974',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 15',
    title: {
      en: 'Sabotage of Government/Essential Infrastructure, Railways, Bridges, Telecom & Factories (s.15)',
      bn: 'রাষ্ট্রীয় বা জরুরি স্থাপনা, রেল, সেতু, বন্দর, টেলিযোগাযোগ ও কারখানায় নাশকতার শাস্তি (বিশেষ ক্ষমতা আইন ১৫)',
    },
    keywords: [
      'special powers act 1974 section 15 sabotage penalty bangladesh',
      'নাশকতা বিশেষ ক্ষমতা আইন ধারা ১৫',
    ],
    plainExplanation: {
      en: 'Criminalizes sabotaging (or impairing efficiency of) public buildings/vehicles/machinery, railways, roads, bridges, ports, airports, telegraph/telecom lines, essential-commodity facilities, factories, or jute godowns/mills — punishable by Death Penalty, Life Imprisonment, or up to 14 years RI + fine.',
      bn: 'বিশেষ ক্ষমতা আইন ১৯৭৪-এর ধারা ১৫ অনুযায়ী সরকারি বা জাতীয় গুরুত্বপূর্ণ ভবন, যানবাহন, রেল, সড়ক, সেতু, বন্দর, বিমানবন্দর, টেলিযোগাযোগ লাইন, নিত্যপ্রয়োজনীয় পণ্যের কারখানা বা পাটকল/গুদামের কার্যকারিতা ব্যাহত বা ক্ষতিসাধন (নাশকতা) করলে মৃত্যুদণ্ড, যাবজ্জীবন বা অনধিক ১৪ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
    },
    caution: {
      en: 'All offences under the Special Powers Act 1974 are cognizable, non-bailable (strict s.32 bail test), and triable exclusively by Special Tribunals (s.26).',
      bn: 'ধারা ৩২ অনুযায়ী সকল অপরাধ আমলযোগ্য ও অ-জামিনযোগ্য এবং ধারা ২৬ অনুযায়ী বিশেষ ট্রাইব্যুনালে বিচার্য।',
    },
    modelDigest: {
      coreRuleBn: 'বিশেষ ক্ষমতা আইন ১৯৭৪ ধারা ১৫: সড়ক, রেল, সেতু, বন্দর, টেলিকম বা কারখানা-গুদামে নাশকতার সাজা মৃত্যুদণ্ড, যাবজ্জীবন বা অনধিক ১৪ বছর সশ্রম কারাদণ্ড ও জরিমানা।',
      coreRuleEn: 'Special Powers Act 1974 s.15: Sabotage of roads, railways, bridges, ports, telecom lines, or essential factories carries death, life imprisonment, or up to 14 yrs RI + fine.',
      appliesWhen: 'রাষ্ট্রীয় অবকাঠামো, রেল, সেতু বা কারখানায় নাশকতার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সাইবার পরিকাঠামো হ্যাকিং (সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৭)।',
      forum: 'বিশেষ ট্রাইব্যুনাল (দায়রা জজ) / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['spa-26', 'spa-32', 'explosive-3'],
  },
  {
    id: 'spa-25',
    actId: 'act_special_powers_1974',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 25',
    title: {
      en: 'Hoarding & Black-Market Dealing: Death / Life / Up to 14 Yrs RI + Forfeiture (s.25)',
      bn: 'মজুতদারি ও কালোবাজারির শাস্তি: মৃত্যুদণ্ড, যাবজ্জীবন বা ১৪ বছর পর্যন্ত সশ্রম কারাদণ্ড ও বাজেয়াপ্তি (ধারা ২৫)',
    },
    keywords: [
      'special powers act 1974 section 25 hoarding black market penalty bangladesh',
      'মজুতদারি ও কালোবাজারি শাস্তি বিশেষ ক্ষমতা আইন ধারা ২৫',
    ],
    plainExplanation: {
      en: 'Penalizes hoarding or dealing in the black-market with Death Penalty, Life Imprisonment, or up to 14 years RI + fine, and mandatory forfeiture of the hoarded/black-market goods (s.25(2)) — with a narrow proviso reducing hoarding without any gain motive to max 3 months + fine. (Note: food-grain hoarding is also specifically covered by Act XXXVIII of 2023 s.4.)',
      bn: 'বিশেষ ক্ষমতা আইন ধারা ২৫ অনুযায়ী মজুতদারি বা কালোবাজারিতে দোষী সাব্যস্ত হলে মৃত্যুদণ্ড, যাবজ্জীবন বা অনধিক ১৪ বছর সশ্রম কারাদণ্ড, অর্থদণ্ড ও সংশ্লিষ্ট মালামাল সরকারের অনুকূলে বাজেয়াপ্ত হবে (তবে লাভের উদ্দেশ্যহীন মজুত প্রমাণ করলে সর্বোচ্চ ৩ মাস)। খাদ্যশস্য মজুতের ক্ষেত্রে ২০২৩ সালের পৃথক আইনও প্রযোজ্য।',
    },
    caution: {
      en: 'Non-bailable under s.32; triable exclusively by Special Tribunal under s.26.',
      bn: 'ধারা ৩২ অনুযায়ী অ-জামিনযোগ্য এবং ধারা ২৬ অনুযায়ী বিশেষ ট্রাইব্যুনালে বিচার্য।',
    },
    modelDigest: {
      coreRuleBn: 'বিশেষ ক্ষমতা আইন ১৯৭৪ ধারা ২৫: মজুতদারি বা কালোবাজারিতে মৃত্যুদণ্ড, যাবজ্জীবন বা ১৪ বছর পর্যন্ত সশ্রম কারাদণ্ড, অর্থদণ্ড ও পণ্য বাজেয়াপ্তি (লাভের উদ্দেশ্য ছাড়া হলে ৩ মাস)।',
      coreRuleEn: 'Special Powers Act 1974 s.25: Hoarding or black-marketeering carries death, life, or up to 14 yrs RI + fine + forfeiture (max 3 months if proved without gain motive).',
      appliesWhen: 'পণ্য মজুতদারি বা কালোবাজারির কঠোর শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'খাদ্যশস্য মজুতের বিশেষ ২০২৩ বিধান (খাদ্যদ্রব্য ক্ষতিকর কার্যক্রম প্রতিরোধ আইন ২০২৩ ধারা ৪)।',
      forum: 'বিশেষ ট্রাইব্যুনাল / পুলিশ',
    },
    relatedProvisions: ['food-hoard-4', 'spa-25b', 'spa-26'],
  },
  {
    id: 'spa-25a',
    actId: 'act_special_powers_1974',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 25A',
    title: {
      en: 'Counterfeiting Currency Notes or Government Stamps / Trafficking Fake Notes — Death / Life / 14 Yrs RI (s.25A)',
      bn: 'জাল টাকা বা সরকারি স্ট্যাম্প তৈরি, কেনাবেচা ও ব্যবহারের দণ্ড — মৃত্যুদণ্ড, যাবজ্জীবন বা ১৪ বছর জেল (ধারা ২৫A)',
    },
    keywords: [
      'fake currency notes counterfeit bangladesh special powers act 25a',
      'জাল টাকা তৈরি বা ব্যবহার শাস্তি বিশেষ ক্ষমতা আইন ধারা ২৫ক',
    ],
    plainExplanation: {
      en: 'Severe felony covering fake money and revenue stamps: anyone who (a) counterfeits currency notes or Government revenue stamps, (b) knowingly buys, sells, traffics in, or uses counterfeit notes/stamps as genuine, or (c) possesses/makes machinery or materials for counterfeiting them faces Death Penalty, Life Imprisonment, or up to 14 years RI + fine.',
      bn: 'বিশেষ ক্ষমতা আইন ধারা ২৫A অনুযায়ী—(ক) কোনো কারেন্সি নোট বা সরকারি রেভিনিউ স্ট্যাম্প জাল করলে, (খ) জাল জেনেও তা বিক্রি, ক্রয়, লেনদেন বা আসল হিসেবে ব্যবহার করলে, অথবা (গ) জাল করার যন্ত্রপাতি বা উপকরণ দখলে রাখলে মৃত্যুদণ্ড, যাবজ্জীবন বা অনধিক ১৪ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
    },
    caution: {
      en: 'If you unknowingly receive a fake currency note, do NOT try to pass it onward—report/hand it to a bank or police immediately so s.25A(b) knowledge liability does not attach.',
      bn: 'অজান্তে জাল নোট পেয়ে গেলে তা দিয়ে কেনাকাটা করার চেষ্টা না করে ব্যাংকে বা থানায় অবহিত করুন, নচেৎ জেনে ব্যবহারের দায়ে ধারা ২৫A(খ) প্রযোজ্য হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'বিশেষ ক্ষমতা আইন ১৯৭৪ ধারা ২৫A: জাল টাকা বা সরকারি স্ট্যাম্প তৈরি, জেনেশুনে লেনদেন/ব্যবহার বা তৈরির যন্ত্রপাতি রাখলে মৃত্যুদণ্ড, যাবজ্জীবন বা ১৪ বছর পর্যন্ত সশ্রম কারাদণ্ড ও জরিমানা।',
      coreRuleEn: 'Special Powers Act 1974 s.25A: Counterfeiting, knowingly trafficking/using, or possessing machinery for fake currency notes or Govt stamps carries death, life, or up to 14 yrs RI.',
      appliesWhen: 'জাল টাকা বা জাল সরকারি স্ট্যাম্প তৈরি, বিক্রি বা ব্যবহারের শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত দলিল বা চেক জালিয়াতি (দণ্ডবিধি ধারা ৪৬৫ ও ৪৬৮)।',
      forum: 'বিশেষ ট্রাইব্যুনাল (দায়রা জজ) / পুলিশ / সিআইডি',
    },
    relatedProvisions: ['spa-26', 'spa-32', 'penal-468'],
  },
  {
    id: 'spa-25b',
    actId: 'act_special_powers_1974',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 25B',
    title: {
      en: 'Smuggling & Selling Contraband / Prohibited Imported Goods (2–14 Yrs / Life / Death, s.25B)',
      bn: 'চোরাচালান ও নিষিদ্ধ চোরাচালানি পণ্য বিক্রি বা দখলে রাখার শাস্তি (২–১৪ বছর / যাবজ্জীবন / মৃত্যুদণ্ড, ধারা ২৫B)',
    },
    keywords: [
      'smuggling penalty bangladesh special powers act 25b', 'selling smuggled goods contraband',
      'চোরাচালান শাস্তি বিশেষ ক্ষমতা আইন ধারা ২৫খ',
    ],
    plainExplanation: {
      en: 'Under s.25B(1), taking out gold/silver bullion, currency, food, drugs, jute, or goods or bringing goods into Bangladesh in breach of prohibition or evading customs duties/taxes carries Death Penalty, Life Imprisonment, or 2 to 14 years RI + fine. Under s.25B(2), selling, displaying, or keeping prohibited imported goods in non-residential premises carries 1 to 7 years imprisonment + fine (with reverse burden of proof on the shop/warehouse occupier).',
      bn: 'ধারা ২৫B অনুযায়ী শুল্ক-কর ফাঁকি দিয়ে বা নিষেধাজ্ঞা লঙ্ঘন করে সোনা-রুপা, মুদ্রা, খাদ্য, ওষুধ, পাট বা অন্য পণ্য চোরাচালান করলে মৃত্যুদণ্ড, যাবজ্জীবন বা ২ থেকে ১৪ বছর সশ্রম কারাদণ্ড ও জরিমানা; এবং নিষিদ্ধ আমদানি পণ্য বিক্রির জন্য দোকান বা অ-আবাসিক স্থানে রাখলে ১ থেকে ৭ বছর কারাদণ্ড ও জরিমানা (দোকান/গুদাম মালিকের ওপর বৈধতার প্রমাণের দায় বর্তাবে)।',
    },
    caution: {
      en: 'Customs baggage declaration & administrative confiscation appeals are separately governed by Customs Act 2023 ss.156, 203, 220.',
      bn: 'বিমানবন্দর ব্যাগেজ ঘোষণা ও কাস্টমস আপিলের ক্ষেত্রে কাস্টমস আইন ২০২৩-এর ধারা ১৫৬, ২০৩ ও ২২০-ও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'বিশেষ ক্ষমতা আইন ১৯৭৪ ধারা ২৫B: শুল্ক ফাঁকি দিয়ে সোনা, মুদ্রা বা পণ্য চোরাচালানে মৃত্যুদণ্ড/যাবজ্জীবন বা ২–১৪ বছর সশ্রম কারাদণ্ড; এবং নিষিদ্ধ চোরাচালানি পণ্য বিক্রয়ে রাখলে ১–৭ বছর জেল।',
      coreRuleEn: 'Special Powers Act 1974 s.25B: Smuggling carries death, life, or 2–14 yrs RI + fine; selling/storing prohibited imported goods carries 1–7 yrs jail with occupier burden of proof.',
      appliesWhen: 'চোরাচালান বা চোরাই/নিষিদ্ধ বিদেশি পণ্য দোকান-গুদামে রাখার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ ব্যাগেজ ডিক্লারেশন ও কাস্টমস শুল্ক আপিল (কাস্টমস আইন ২০২৩)।',
      forum: 'বিশেষ ট্রাইব্যুনাল / বিজিবি / কাস্টমস / পুলিশ',
    },
    relatedProvisions: ['spa-26', 'spa-32', 'customs-220'],
  },
  {
    id: 'spa-26',
    actId: 'act_special_powers_1974',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 26 & 32',
    title: {
      en: 'Special Powers Act Special Tribunal Trial, Non-Bailable Status & Bail Conditions (ss.26, 32)',
      bn: 'বিশেষ ক্ষমতা আইনে বিশেষ ট্রাইব্যুনালে বিচার ও জামিনের কঠোর শর্ত (ধারা ২৬ ও ৩২)',
    },
    keywords: [
      'special powers act special tribunal bail section 26 32 bangladesh',
      'বিশেষ ক্ষমতা আইন বিশেষ ট্রাইব্যুনাল ও জামিন ধারা ২৬ ৩২',
    ],
    plainExplanation: {
      en: 'Section 26 vests exclusive trial jurisdiction over scheduled Special Powers Act offences in Special Tribunals (Sessions, Additional Sessions, or Assistant Sessions Judges; or 1st Class/Metro Magistrates for specific Schedule paras 3–4). Section 32 makes all offences cognizable and non-bailable, prohibiting bail if opposed by the prosecution unless the Court finds reasonable grounds to believe the accused is NOT guilty.',
      bn: 'ধারা ২৬ অনুযায়ী দায়রা, অতিরিক্ত দায়রা বা সহকারী দায়রা জজগণ বিশেষ ট্রাইব্যুনাল হিসেবে এ আইনের অপরাধ বিচার করেন। ধারা ৩২ অনুযায়ী সকল অপরাধ আমলযোগ্য ও অ-জামিনযোগ্য এবং রাষ্ট্রপক্ষের শুনানি ছাড়া ও আপত্তির ক্ষেত্রে আসামি নির্দোষ মর্মে বিশ্বাসের যুক্তিসংগত কারণ না থাকলে জামিন দেওয়া যাবে না।',
    },
    caution: {
      en: 'Appeals from Special Tribunal judgments go to the High Court Division within 30 days under s.30.',
      bn: 'বিশেষ ট্রাইব্যুনালের রায়ের বিরুদ্ধে ধারা ৩০ অনুযায়ী ৩০ দিনের মধ্যে হাইকোর্ট বিভাগে আপিল করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'বিশেষ ক্ষমতা আইন ১৯৭৪ ধারা ২৬ ও ৩২: দায়রা জজ পর্যায়ের বিশেষ ট্রাইব্যুনালে বিচার; সকল অপরাধ আমলযোগ্য ও অ-জামিনযোগ্য এবং রাষ্ট্রপক্ষ বিরোধিতা করলে নির্দোষিতার যুক্তি ছাড়া জামিন নিষিদ্ধ।',
      coreRuleEn: 'Special Powers Act 1974 ss.26 & 32: Tried by Sessions-rank Special Tribunals; all offences cognizable & non-bailable, barring bail if opposed absent reasonable grounds of innocence.',
      appliesWhen: 'বিশেষ ক্ষমতা আইনের মামলার বিচার কোন আদালতে হয় এবং জামিনের শর্ত কী জানতে চাইলে।',
      doesNotApplyWhen: 'নিয়মিত CrPC মামলা।',
      forum: 'বিশেষ ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['spa-15', 'spa-25', 'spa-25a'],
  },

  // =========================================================================
  // 9. Explosive Substances Act, 1908 (act-87)
  // =========================================================================
  {
    id: 'explosive-3',
    actId: 'act_explosive_substances_1908',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 3',
    title: {
      en: 'Causing Explosion Endangering Life or Property (Cocktails/Bombs) — Death / Life / 5–10 Yrs (s.3)',
      bn: 'ককটেল বা বোমা বিস্ফোরণ ঘটিয়ে জীবন ও সম্পত্তির ঝুঁকি তৈরি: মৃত্যুদণ্ড, যাবজ্জীবন বা ৫–১০ বছর জেল (ধারা ৩)',
    },
    keywords: [
      'explosive substances act 1908 section 3 bomb cocktail blast punishment bangladesh',
      'বিস্ফোরক দ্রব্য আইন ১৯০৮ ধারা ৩ বোমা ককটেল শাস্তি',
    ],
    plainExplanation: {
      en: 'Under Section 3 of the Explosive Substances Act, 1908, unlawfully and maliciously causing any explosion likely to endanger life or cause serious injury to person or property—EVEN IF NO INJURY ACTUALLY OCCURS—is punishable with Death Penalty, Life Imprisonment, or 5 to 10 years imprisonment (plus fine).',
      bn: 'বিস্ফোরক দ্রব্য আইন ১৯০৮-এর ধারা ৩ অনুযায়ী অবৈধভাবে ও বিদ্বেষপূর্ণভাবে কোনো বিস্ফোরক (বোমা/ককটেল) দিয়ে এমন বিস্ফোরণ ঘটালে যাতে জীবনহানি বা সম্পত্তির গুরুতর ক্ষতির আশঙ্কা থাকে—বাস্তবে কোনো ক্ষতি না হলেও—মৃত্যুদণ্ড, যাবজ্জীবন বা ৫ থেকে ১০ বছর কারাদণ্ড ও জরিমানা।',
    },
    caution: {
      en: 'Under s.6A, investigation must finish in 15 working days if caught red-handed or 60 working days otherwise.',
      bn: 'ধারা ৬A অনুযায়ী হাতেনাতে ধরা পড়লে ১৫ কার্যদিবস ও অন্য ক্ষেত্রে ৬০ কার্যদিবসের মধ্যে তদন্ত শেষ করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'বিস্ফোরক দ্রব্য আইন ১৯০৮ ধারা ৩: জীবন বা সম্পত্তির ঝুঁকিপূর্ণ বিস্ফোরণ (বোমা/ককটেল) ঘটালে—প্রকৃত ক্ষতি না হলেও—মৃত্যুদণ্ড, যাবজ্জীবন বা ৫–১০ বছর কারাদণ্ড ও জরিমানা।',
      coreRuleEn: 'Explosive Substances Act 1908 s.3: Unlawfully causing an explosion likely to endanger life or property carries death, life, or 5–10 yrs jail (+fine) even if no actual injury occurs.',
      appliesWhen: 'বোমা বা ককটেল বিস্ফোরণ ঘটানোর শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'বিস্ফোরণ না ঘটিয়ে কেবল বোমা তৈরি বা রাখা (ধারা ৪ ও ৫)।',
      forum: 'বিশেষ ট্রাইব্যুনাল / দ্রুত বিচার ট্রাইব্যুনাল (স্থানান্তরিত হলে) / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['explosive-4', 'explosive-5', 'explosive-6a', 'speedy-trib-6'],
  },
  {
    id: 'explosive-4',
    actId: 'act_explosive_substances_1908',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4–5',
    title: {
      en: 'Making, Keeping or Possessing Explosives With Intent (3–20 Yrs) or Suspicious Circumstances (2–14 Yrs) (ss.4–5)',
      bn: 'বিস্ফোরক তৈরি বা দখলে রাখার শাস্তি: ক্ষতির উদ্দেশ্যে ৩–২০ বছর ও সন্দেহজনক দখলে ২–১৪ বছর কারাদণ্ড (ধারা ৪–৫)',
    },
    keywords: [
      'explosive substances act section 4 5 possessing bomb materials suspicious circumstances',
      'বিস্ফোরক দ্রব্য আইন ধারা ৪ ও ৫ বিস্ফোরক রাখা বা তৈরি',
    ],
    plainExplanation: {
      en: 'Under s.4, attempting/conspiring to cause an explosion or making/possessing explosives with intent to endanger life or serious property injury—whether any explosion occurs or not—carries 3 to 20 years imprisonment (+ fine). Under s.5, making or knowingly possessing explosives under suspicious circumstances carries 2 to 14 years imprisonment (+ fine) unless the accused proves a lawful object.',
      bn: 'ধারা ৪ অনুযায়ী জীবন বা সম্পত্তির ক্ষতির উদ্দেশ্যে বিস্ফোরণের চেষ্টা/ষড়যন্ত্র করলে অথবা বিস্ফোরক তৈরি বা দখলে রাখলে—বিস্ফোরণ না ঘটলেও—৩ থেকে ২০ বছর কারাদণ্ড ও জরিমানা। আর ধারা ৫ অনুযায়ী সন্দেহজনক পরিস্থিতিতে জেনেশুনে বিস্ফোরক রাখলে বা ফাটালে বৈধ উদ্দেশ্য প্রমাণ না করতে পারলে ২ থেকে ১৪ বছর কারাদণ্ড ও জরিমানা।',
    },
    caution: {
      en: 'Section 5 shifts the burden onto the possessor to prove a lawful object if explosives are found in suspicious circumstances.',
      bn: 'সন্দেহজনক অবস্থায় বিস্ফোরক পাওয়া গেলে বৈধ উদ্দেশ্যে রাখার প্রমাণ আসামিকেই দিতে হবে (ধারা ৫)।',
    },
    modelDigest: {
      coreRuleBn: 'বিস্ফোরক দ্রব্য আইন ১৯০৮ ধারা ৪–৫: ক্ষতির উদ্দেশ্যে বিস্ফোরক তৈরি/রাখা বা চেষ্টায় ৩–২০ বছর এবং সন্দেহজনক অবস্থায় রাখায় বৈধতা প্রমাণ না হলে ২–১৪ বছর কারাদণ্ড।',
      coreRuleEn: 'Explosive Substances Act 1908 ss.4–5: Making/possessing/attempting explosives with harmful intent carries 3–20 yrs; suspicious possession without proved lawful object carries 2–14 yrs.',
      appliesWhen: 'বিস্ফোরণ না ঘটালেও বোমা/বিস্ফোরক সামগ্রী তৈরি, রাখা বা পাওয়ার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'অবৈধ আগ্নেয়াস্ত্র বা গুলি রাখা (আর্মস অ্যাক্ট ১৮৭৮ ধারা ১৯/১৯A)।',
      forum: 'বিশেষ ট্রাইব্যুনাল / দ্রুত বিচার ট্রাইব্যুনাল / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['explosive-3', 'explosive-6a', 'arms-1878-19a'],
  },
  {
    id: 'explosive-6a',
    actId: 'act_explosive_substances_1908',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6A',
    title: {
      en: 'Strict Investigation Deadlines in Explosive Cases: 15 or 60 Working Days + IO Accountability (s.6A)',
      bn: 'বিস্ফোরক মামলার তদন্ত সময়সীমা: হাতেনাতে ১৫ কার্যদিবস বা অন্য ক্ষেত্রে ৬০ কার্যদিবস (ধারা ৬A)',
    },
    keywords: [
      'explosive substances act 6a 15 working days 60 working days investigation',
      'বিস্ফোরক দ্রব্য আইন ধারা ৬ক তদন্ত সময়সীমা',
    ],
    plainExplanation: {
      en: 'Overrides general timelines: explosive-substance investigations must finish within 15 WORKING DAYS if the accused is arrested red-handed at commission, or within 60 WORKING DAYS otherwise (+7 working days reasoned extension). Further failure requires 24-hour reporting to controlling officer/Magistrate, allows transfer (7/30 working days), and records inefficiency in the IO’s ACR.',
      bn: 'ধারা ৬A অনুযায়ী বিস্ফোরক মামলার তদন্ত—অভিযুক্ত হাতেনাতে ধরা পড়লে ১৫ কার্যদিবসের মধ্যে এবং অন্য ক্ষেত্রে ৬০ কার্যদিবসের মধ্যে শেষ করতে হবে (কারণ লিখে সর্বোচ্চ ৭ কর্মদিবস বাড়ানো যায়)। ব্যর্থ হলে ২৪ ঘণ্টার মধ্যে প্রতিবেদন দিতে হবে, তদন্ত বদলি করা যাবে এবং দায়ী কর্মকর্তার ACR-এ অদক্ষতা লিপিবদ্ধ হবে।',
    },
    caution: {
      en: 'Explosives cases are also eligible for transfer to Speedy Trial Tribunals under Act XXVIII of 2002 s.6.',
      bn: 'জনস্বার্থে বিস্ফোরক মামলা দ্রুত বিচার ট্রাইব্যুনালে স্থানান্তর করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'বিস্ফোরক দ্রব্য আইন ধারা ৬A: হাতেনাতে ধৃত হলে ১৫ কার্যদিবস এবং অন্য ক্ষেত্রে ৬০ কার্যদিবসে তদন্ত শেষ করতে হবে; ব্যর্থ হলে তদন্ত বদলি ও IO-র ACR-এ অদক্ষতা নথিভুক্ত হবে।',
      coreRuleEn: 'Explosive Substances Act s.6A: Mandates investigation completion in 15 working days (red-handed) or 60 working days (+7d extension), else transfer & IO ACR adverse entry.',
      appliesWhen: 'বিস্ফোরক দ্রব্য আইনের মামলার তদন্ত কত দিনে শেষ করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ ফৌজদারি তদন্ত (CrPC ধারা ১৭৩B: ৬০ কার্যদিবস)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / বিশেষ ট্রাইব্যুনাল',
      deadline: '60 working days',
    },
    relatedProvisions: ['explosive-3', 'explosive-4', 'crpc-173b'],
  },

  // =========================================================================
  // 10. Fire Prevention and Extinction Act, 2003 (act-900)
  // =========================================================================
  {
    id: 'fire-4',
    actId: 'act_fire_prevention_2003',
    categories: ['threats', 'work', 'land'],
    primaryCategory: 'threats',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 4 & 17',
    title: {
      en: 'Mandatory Fire Service License for Warehouses & Factories — Min 3 Yrs Jail + Confiscation If Unlicensed (ss.4, 17)',
      bn: 'মালগুদাম ও কারখানায় ফায়ার সার্ভিস লাইসেন্স বাধ্যতামূলক — না থাকলে ন্যূনতম ৩ বছর জেল ও মালামাল বাজেয়াপ্ত (ধারা ৪, ১৭)',
    },
    keywords: [
      'fire prevention act 2003 section 4 17 warehouse factory fire license bangladesh',
      'কারখানা মালগুদাম ফায়ার লাইসেন্স না থাকলে শাস্তি ধারা ৪ ১৭',
    ],
    plainExplanation: {
      en: 'Under s.4, anyone using a building or place as a warehouse (মালগুদাম) or factory/workshop MUST obtain a license from the Fire Service & Civil Defence DG (decided within 90–120 days; annual renewal; 30-day review/Govt appeal). Under s.17, operating a warehouse/factory WITHOUT a Fire License carries MINIMUM 3 YEARS imprisonment + fine AND confiscation of all stored goods.',
      bn: 'অগ্নি প্রতিরোধ ও নির্বাপণ আইন ২০০৩-এর ধারা ৪ অনুযায়ী কোনো ভবন বা স্থানকে মালগুদাম বা কারখানা হিসেবে ব্যবহার করতে ফায়ার সার্ভিস ও সিভিল ডিফেন্স মহাপরিচালকের লাইসেন্স নেওয়া বাধ্যতামূলক। ধারা ১৭ অনুযায়ী লাইসেন্স ছাড়া গুদাম বা কারখানা চালালে ন্যূনতম ৩ বছর কারাদণ্ড, অর্থদণ্ড এবং ভেতরের সমস্ত মালামাল বাজেয়াপ্তযোগ্য।',
    },
    caution: {
      en: 'Breaching conditions of an existing fire license carries minimum 6 months jail + fine under s.18.',
      bn: 'লাইসেন্স থাকার পরও শর্ত ভঙ্গ করলে ধারা ১৮ অনুযায়ী ন্যূনতম ৬ মাস কারাদণ্ড ও অর্থদণ্ড।',
    },
    modelDigest: {
      coreRuleBn: 'অগ্নি প্রতিরোধ আইন ২০০৩ ধারা ৪ ও ১৭: কারখানা বা মালগুদাম চালাতে ফায়ার সার্ভিস লাইসেন্স বাধ্যতামূলক; লাইসেন্স ছাড়া চালালে ন্যূনতম ৩ বছর জেল, জরিমানা ও সব মালামাল বাজেয়াপ্ত।',
      coreRuleEn: 'Fire Prevention Act 2003 ss.4 & 17: Mandates Fire Service licenses for warehouses/factories; unlicensed operation carries min 3 yrs jail + fine + confiscation of all goods.',
      appliesWhen: 'গুদাম বা কারখানায় ফায়ার সার্ভিসের লাইসেন্স বাধ্যতামূলক কি না ও না থাকলে শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'বহুতল/বাণিজ্যিক ভবনের নকশা ছাড়পত্র (ধারা ৭) বা দাহ্যবস্তু মজুত (ধারা ২১)।',
      forum: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স (হটলাইন ১০২ / ১৬১৬৩) / ম্যাজিস্ট্রেট আদালত',
      deadline: '90 days',
    },
    relatedProvisions: ['fire-7', 'fire-19', 'fire-21'],
  },
  {
    id: 'fire-7',
    actId: 'act_fire_prevention_2003',
    categories: ['threats', 'land'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 7',
    title: {
      en: 'Mandatory Fire Service Clearance Before Multi-Storey or Commercial Building Plan Approval (s.7)',
      bn: 'বহুতল বা বাণিজ্যিক ভবনের নকশা অনুমোদনের আগে ফায়ার সার্ভিসের ছাড়পত্র বাধ্যতামূলক (ধারা ৭)',
    },
    keywords: [
      'fire service clearance multi storey commercial building plan section 7 2003',
      'বহুতল বাণিজ্যিক ভবন ফায়ার ছাড়পত্র ধারা ৭',
    ],
    plainExplanation: {
      en: 'Overrides other laws to prohibit approving OR modifying the construction design plan of ANY multi-storey or commercial building without prior fire-prevention and extinction clearance (NOC) from the Fire Service & Civil Defence Director General.',
      bn: 'ধারা ৭ অনুযায়ী প্রচলিত অন্য আইনে যা-ই থাকুক না কেন, অগ্নি প্রতিরোধ ও নির্বাপণ বিষয়ে ফায়ার সার্ভিস মহাপরিচালকের ছাড়পত্র ছাড়া কোনো বহুতল বা বাণিজ্যিক ভবনের নির্মাণ নকশা অনুমোদন বা অনুমোদিত নকশা সংশোধন করা যাবে না।',
    },
    caution: {
      en: 'Applies alongside Building Construction Act 1952 (RAJUK/CDA/KDA/RDA/Pourashava) sanction rules and BNBC fire-exit standards.',
      bn: 'ইমারত নির্মাণ আইন ১৯৫২ ও বিএনবিসি অগ্নি-নিরাপত্তা কোডের সাথে ফায়ার সার্ভিসের ছাড়পত্রও বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'অগ্নি প্রতিরোধ আইন ২০০৩ ধারা ৭: ফায়ার সার্ভিস মহাপরিচালকের ছাড়পত্র ব্যতীত কোনো বহুতল বা বাণিজ্যিক ভবনের নকশা অনুমোদন বা সংশোধন করা যাবে না।',
      coreRuleEn: 'Fire Prevention Act 2003 s.7: Prohibits approving or amending construction plans for any multi-storey or commercial building without Fire Service DG clearance.',
      appliesWhen: 'বহুতল বা বাণিজ্যিক ভবন নির্মাণে ফায়ার সার্ভিসের ছাড়পত্র নেওয়া বাধ্যতামূলক কি না জানতে চাইলে।',
      doesNotApplyWhen: 'গুদাম/কারখানার অপারেশনাল লাইসেন্স (ধারা ৪)।',
      forum: 'ফায়ার সার্ভিস ও সিভিল ডিফেন্স / রাজউক বা উন্নয়ন কর্তৃপক্ষ',
    },
    relatedProvisions: ['fire-4', 'bldg-3', 'bldg-18a'],
  },
  {
    id: 'fire-19',
    actId: 'act_fire_prevention_2003',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 19 & 21',
    title: {
      en: 'Obstructing Firefighters (1–7 Yrs) & Illegal Flammable Chemical Storage in Buildings (Min 2 Yrs + Seizure, ss.19, 21)',
      bn: 'অগ্নিনির্বাপণ কাজে বাধা বা গাড়ি ভাংচুরে ১–৭ বছর ও ভবনে অবৈধ দাহ্যবস্তু মজুতের সাজা ন্যূনতম ২ বছর (ধারা ১৯ ও ২১)',
    },
    keywords: [
      'obstructing firefighters ambulance 1 to 7 years illegal chemical flammable storage section 19 21 2003',
      'আবাসিক ভবনে কেমিক্যাল দাহ্যবস্তু মজুত শাস্তি ধারা ২১', 'ফায়ার সার্ভিস কাজে বাধা ১ থেকে ৭ বছর ধারা ১৯',
    ],
    plainExplanation: {
      en: 'Two critical urban fire-safety offences: under s.19, intentionally obstructing Fire Service personnel or assisting agencies or vandalizing fire trucks/ambulances/equipment carries 1 to 7 YEARS imprisonment + fine. Under s.21, illegally storing, processing, sorting, or compressing flammable substances in any building/place carries MINIMUM 2 YEARS imprisonment + fine AND forfeiture of the flammable materials.',
      bn: 'ধারা ১৯ অনুযায়ী ফায়ার সার্ভিস বা সহায়তাকারী সংস্থার কাজে ইচ্ছাপূর্বক বাধা দিলে বা গাড়ি-অ্যাম্বুলেন্স-সরঞ্জাম ভাঙচুর করলে ১ থেকে ৭ বছর কারাদণ্ড ও অর্থদণ্ড। আর ধারা ২১ অনুযায়ী আইন লঙ্ঘন করে কোনো ভবন বা স্থানে দাহ্যবস্তু/কেমিক্যাল সংরক্ষণ, প্রক্রিয়াকরণ বা বাছাই করলে ন্যূনতম ২ বছর কারাদণ্ড, অর্থদণ্ড এবং দাহ্যবস্তু বাজেয়াপ্ত হবে।',
    },
    caution: {
      en: 'Report illegal residential chemical/flammable godowns immediately to Fire Service (102 / 16163), City Corporation, and 999.',
      bn: 'আবাসিক বা বাণিজ্যিক ভবনে অবৈধ কেমিক্যাল/দাহ্যবস্তু মজুত দেখলে দ্রুত ফায়ার সার্ভিস (১০২ / ১৬১৬৩) ও ৯৯৯-এ জানান।',
    },
    modelDigest: {
      coreRuleBn: 'অগ্নি প্রতিরোধ আইন ধারা ১৯ ও ২১: ফায়ার সার্ভিসের কাজে বাধা/গাড়ি ভাঙচুরে ১–৭ বছর জেল এবং ভবনে অবৈধ দাহ্যবস্তু/কেমিক্যাল মজুত করলে ন্যূনতম ২ বছর জেল ও মালামাল বাজেয়াপ্ত।',
      coreRuleEn: 'Fire Prevention Act ss.19 & 21: Obstructing firefighters/damaging fire trucks carries 1–7 yrs jail; illegal storage/processing of flammables in buildings carries min 2 yrs + forfeiture.',
      appliesWhen: 'ভবনে অবৈধ কেমিক্যাল/দাহ্যবস্তু মজুত বা ফায়ার সার্ভিসের কাজে বাধা ও গাড়ি ভাঙচুরের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'কারখানার লাইসেন্স না থাকা (ধারা ১৭)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / ফায়ার সার্ভিস (১০২ / ১৬১৬৩) / পুলিশ (৯৯৯)',
    },
    relatedProvisions: ['fire-4', 'fire-7', 'penal-427'],
  },

  // =========================================================================
  // 11. Food Hoarding & Prejudicial Activities Prevention Act, 2023 (act-1438)
  // =========================================================================
  {
    id: 'food-hoard-3',
    actId: 'act_food_hoarding_2023',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 3 & 7',
    title: {
      en: 'False Grain Naming, Removing Nutrients, Harmful Mixing & Spreading False Food-Supply Rumors (2023 ss.3, 7)',
      bn: 'খাদ্যে ক্ষতিকর উপাদান মেশানো বা কাল্পনিক নামে বিক্রয়ে ২ বছর এবং খাদ্য সংকটের গুজব ছড়ালে ৫ বছর জেল (২০২৩ ধারা ৩, ৭)',
    },
    keywords: [
      'food prejudicial activities act 2023 section 3 7 false rice name mixing rumors',
      'খাদ্যদ্রব্য ক্ষতিকর কার্যক্রম প্রতিরোধ আইন ২০২৩ ধারা ৩ ও ৭',
    ],
    plainExplanation: {
      en: 'Under s.3 of the 2023 Act, (a) marketing food under a false/fictitious grain variety name (e.g., polished rice sold under fake names), (b) stripping/altering natural components, (c) mixing harmful artificial substances, or (d) operating a food-grain business without/beyond a Food Directorate license carries up to 2 years jail or 10 lakh BDT fine (or both). Under s.7, printing/publishing/spreading false information or rumors regarding food production, stock, transport, or supply carries up to 5 years jail or 15 lakh BDT fine.',
      bn: 'খাদ্যদ্রব্য ক্ষতিকর কার্যক্রম প্রতিরোধ আইন ২০২৩-এর ধারা ৩ অনুযায়ী অনুমোদিত জাত গোপন করে কাল্পনিক নামে খাদ্যশস্য বিপণন, স্বাভাবিক উপাদান সরানো, ক্ষতিকর কৃত্রিম উপাদান মেশানো বা খাদ্য অধিদপ্তরের লাইসেন্স ছাড়া/সীমাতিরিক্ত খাদ্যশস্য ব্যবসায় অনূর্ধ্ব ২ বছর জেল বা ১০ লক্ষ টাকা জরিমানা। আর ধারা ৭ অনুযায়ী খাদ্য মজুত বা সরবরাহ নিয়ে মিথ্যা তথ্য/গুজব প্রচার করলে অনূর্ধ্ব ৫ বছর জেল বা ১৫ লক্ষ টাকা জরিমানা।',
    },
    caution: {
      en: 'Section 3 offences are triable by Mobile Court under s.17 when scheduled.',
      bn: 'ধারা ১৭ অনুযায়ী তফসিলভুক্ত হলে ধারা ৩-এর অপরাধ মোবাইল কোর্টও বিচার করতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'খাদ্যদ্রব্য ক্ষতিকর কার্যক্রম আইন ২০২৩ ধারা ৩ ও ৭: কাল্পনিক নামে বা লাইসেন্সহীন খাদ্যশস্য ব্যবসায় ২ বছর/১০ লক্ষ এবং খাদ্য সরবরাহ-মজুত নিয়ে বিভ্রান্তিকর গুজবে ৫ বছর/১৫ লক্ষ টাকা দণ্ড।',
      coreRuleEn: 'Food Prejudicial Activities Act 2023 ss.3 & 7: False grain naming, harmful mixing, or unlicensed grain trade carries up to 2 yrs/10 lakh; spreading false food-supply info carries 5 yrs/15 lakh.',
      appliesWhen: 'চালের বস্তায় ভুয়া জাতের নাম লেখা, খাদ্যে কৃত্রিম উপাদান মেশানো বা খাদ্য সংকটের গুজব ছড়ানোর শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সীমাতিরিক্ত অবৈধ খাদ্য মজুতদারি (ধারা ৪)।',
      forum: 'খাদ্যদ্রব্য বিশেষ আদালত / মোবাইল কোর্ট (ধারা ১৭) / খাদ্য অধিদপ্তর',
    },
    relatedProvisions: ['food-hoard-4', 'food-hoard-14', 'food-safety-23'],
  },
  {
    id: 'food-hoard-4',
    actId: 'act_food_hoarding_2023',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4 & 14',
    title: {
      en: 'Illegal Food Hoarding Beyond Govt Limit — Up to Life / 14 Yrs RI (Non-Bailable, 2023 ss.4, 14)',
      bn: 'নির্ধারিত সীমার বেশি খাদ্যদ্রব্য মজুতদারি করলে যাবজ্জীবন বা ১৪ বছর সশ্রম কারাদণ্ড ও অ-জামিনযোগ্য (ধারা ৪, ১৪)',
    },
    keywords: [
      'food hoarding act 2023 section 4 14 life imprisonment non bailable bangladesh',
      'illegal rice grain hoarding penalty bangladesh 2023',
      'খাদ্যদ্রব্য মজুতদারি শাস্তি ধারা ৪ ১৪', 'অবৈধ খাদ্য মজুত যাবজ্জীবন',
    ],
    plainExplanation: {
      en: 'Under s.4 of the 2023 Act, storing/hoarding food items beyond Government-notified quantity limits or disobeying storage orders carries Imprisonment for Life OR up to 14 years RI + fine (reduced to max 3 months + fine only if the accused proves non-profit/non-gain storage). Under s.14, all offences under the Act are cognizable, and s.4 hoarding is strictly NON-BAILABLE (while ss.3, 5, 6, 7, 8 are bailable).',
      bn: 'ধারা ৪ অনুযায়ী সরকার নির্ধারিত পরিমাণের বেশি খাদ্যদ্রব্য মজুত করলে বা মজুত সংক্রান্ত সরকারি নির্দেশ অমান্য করলে যাবজ্জীবন কারাদণ্ড বা অনূর্ধ্ব ১৪ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড (কেবল লাভের উদ্দেশ্য ছাড়া মজুত প্রমাণিত হলে অনূর্ধ্ব ৩ মাস)। ধারা ১৪ অনুযায়ী এ আইনের সব অপরাধ আমলযোগ্য এবং ধারা ৪-এর মজুতদারি অপরাধ অ-জামিনযোগ্য।',
    },
    caution: {
      en: 'Sits alongside Special Powers Act 1974 s.25 for general commodity hoarding and Mobile Court enforcement under s.17 for ss.3/5/6/8.',
      bn: 'সাধারণ পণ্যে বিশেষ ক্ষমতা আইন ধারা ২৫ ও খাদ্যশস্য মজুতদারিতে ২০২৩ আইনের ধারা ৪ প্রযোজ্য; ধারা ৩/৫/৬/৮ মোবাইল কোর্টেও বিচার্য।',
    },
    modelDigest: {
      coreRuleBn: 'খাদ্যদ্রব্য ক্ষতিকর কার্যক্রম আইন ২০২৩ ধারা ৪ ও ১৪: নির্ধারিত সীমার বেশি খাদ্য মজুতদারিতে যাবজ্জীবন বা ১৪ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড এবং এটি আমলযোগ্য ও অ-জামিনযোগ্য।',
      coreRuleEn: 'Food Prejudicial Activities Act 2023 ss.4 & 14: Illegal food hoarding beyond govt limits carries life or up to 14 yrs RI + fine (cognizable and non-bailable; max 3m if non-gain).',
      appliesWhen: 'চাল-ডাল-আটার মতো খাদ্যদ্রব্য অবৈধভাবে মজুত করে কৃত্রিম সংকট সৃষ্টির শাস্তি ও জামিনযোগ্যতা জানতে চাইলে।',
      doesNotApplyWhen: 'খাদ্যশস্য ব্যতীত অন্যান্য পণ্যের কালোবাজারি (বিশেষ ক্ষমতা আইন ধারা ২৫)।',
      forum: 'খাদ্যদ্রব্য বিশেষ আদালত / পুলিশ / খাদ্য অধিদপ্তর',
    },
    relatedProvisions: ['food-hoard-3', 'spa-25', 'mobile-court-6'],
  },
];

// 1. Upsert Acts
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of upsertActs) actMap.set(a.id, a);
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// 2. Upsert Tier 14 provisions cleanly (updating 2026-amended CrPC + adding new Tier 14)
const provMap = new Map(existing.map((p) => [p.id, p]));
let addedCount = 0;
let updatedCount = 0;

for (const raw of rawProvisions) {
  const ext = getExt(raw.id);
  const isUpdate = provMap.has(raw.id);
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
    effectiveDate: ACT_EFFECTIVE_DATE[raw.actId] || '2026-01-01',
    legalStatus: 'active',
    reviewStatus: 'verified',
    keywords: raw.keywords,
    relatedProvisions: raw.relatedProvisions || [],
  };
  provMap.set(fullProv.id, fullProv);
  if (isUpdate) updatedCount++;
  else addedCount++;
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(actsPath, JSON.stringify(mergedActs, null, 2) + '\n', 'utf8');
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');

console.log(`Tier 14 applied: +${addedCount} new provisions, ${updatedCount} existing provisions upgraded.`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
