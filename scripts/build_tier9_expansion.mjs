import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier9_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const TODAY = '2026-12-03';

const newActs = [
  {
    id: 'act_cyber_protection_2026',
    name: {
      en: 'Cyber Protection Act, 2026 (Active Cyber Law)',
      bn: 'সাইবার সুরক্ষা আইন, ২০২৬ (সক্রিয় সাইবার আইন)',
    },
    actNumber: 'Act of 2026 (Act-1710)',
    year: 2026,
    categories: ['digital', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1710.html',
    legalStatus: 'active',
    notes: {
      en: 'Active statute consolidated through 2026 Amendment (Act-1728), replacing both Cyber Security Act 2023 (s.50) and repealed Cyber Protection Ordinance 2025 (s.51). Covers CII/AI hacking (s.17–18), cyber forgery/fraud (s.21–22), unauthorized MFS/bank e-transactions (s.24), blackmail/deepfake sexual harassment (s.25), false cyber cases (s.28), compensation orders (s.30), and bail/compoundability schedule (s.46). Section 20 is omitted [বিলুপ্ত] in the 2026 Act.',
      bn: '২০২৩ সালের সাইবার নিরাপত্তা আইন (ধারা ৫০) ও ২০২৫ সালের রহিত সাইবার সুরক্ষা অধ্যাদেশ (ধারা ৫১) প্রতিস্থাপনকারী সক্রিয় আইন (২০২৬ সংশোধনীসহ)। হ্যাকিং (১৭–১৮), সাইবার জালিয়াতি/প্রতারণা (২১–২২), অননুমোদিত MFS/ব্যাংক ই-ট্রানজেকশন (২৪), ডিপফেক/ব্ল্যাকমেইলিং (২৫), মিথ্যা মামলা (২৮), ক্ষতিপূরণ (৩০) এবং জামিনযোগ্যতা/আপোষযোগ্যতা (৪৬) অন্তর্ভুক্ত; ধারা ২০ বিলুপ্ত।',
    },
  },
  {
    id: 'act_pourashava_2009',
    name: {
      en: 'Local Government (Pourashava) Act, 2009',
      bn: 'স্থানীয় সরকার (পৌরসভা) আইন, ২০০৯',
    },
    actNumber: 'Act LVIII of 2009',
    year: 2009,
    categories: ['rights', 'consumer', 'land'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1024.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs district municipalities (Pourashavas, amended through 2026): Citizen Charter (s.53), mandatory municipal registration of private clinics/diagnostics/coaching (s.79), holding/municipal taxes (s.98), written tax valuation objections to Mayor & Standing Committee (s.104), appeals (s.118), and signed written licenses (s.124).',
      bn: 'জেলা ও মফস্বল শহরের পৌরসভা আইন (২০২৬ সংশোধনসহ): নাগরিক সনদ (৫৩), কোচিং/প্রাইভেট হাসপাতাল/ডায়াগনস্টিক নিবন্ধন (৭৯), পৌর কর/হোল্ডিং ট্যাক্স (৯৮), মেয়রের নিকট কর মূল্যায়ন আপত্তি (১০৪), আপিল (১১৮) ও লিখিত স্বাক্ষরিত লাইসেন্স (১২৪)।',
    },
  },
  {
    id: 'act_public_service_2018',
    name: {
      en: 'Public Service Act, 2018',
      bn: 'সরকারি চাকরি আইন, ২০১৮',
    },
    actNumber: 'Act LVII of 2018',
    year: 2018,
    categories: ['work', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1271.html',
    legalStatus: 'active',
    notes: {
      en: 'Core statute governing Republic civil servants (amended 2023 & 2026): timely citizen service delivery duty (s.25), departmental proceedings (s.31), minor/major penalties (s.32), departmental appeal (s.34), suspension & acquittal reinstatement (s.39), prior authority approval before pre-chargesheet arrest in duty-related criminal cases (s.41), retirement at age 59 / freedom fighter 60 (s.43), and timely pension/retirement benefits (s.50).',
      bn: 'প্রজাতন্ত্রের সরকারি কর্মচারীদের চাকরি আইন (২০২৩ ও ২০২৬ সংশোধনসহ): নির্ধারিত সময়ে নাগরিক সেবা প্রদান (২৫), বিভাগীয় কার্যধারা ও লঘু/গুরুদণ্ড (৩১–৩২), আপিল (৩৪), সাময়িক বরখাস্ত (৩৯), ফৌজদারি মামলায় চার্জশিটের পূর্বে গ্রেপ্তারে পূর্বানুমতি (৪১), ৫৯/৬০ বছর বয়সে অবসর (৪৩) এবং দ্রুত অবসর/পেনশন নিষ্পত্তি (৫০)।',
    },
  },
  {
    id: 'act_partnership_1932',
    name: {
      en: 'The Partnership Act, 1932',
      bn: 'অংশীদারিত্ব আইন, ১৯৩২',
    },
    actNumber: 'Act IX of 1932',
    year: 1932,
    categories: ['consumer', 'land'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-157.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs general business partnerships in Bangladesh: partner & firm definition (s.4), firm property/goodwill (s.14), partner mutual agency (s.18), unlimited joint and several liability (s.25), automatic dissolution on death/insolvency/term (s.42), Court dissolution (s.44), and bar on unregistered firms/partners filing contract suits except for dissolution/accounts (s.69).',
      bn: 'অংশীদারি ব্যবসা আইন: অংশীদার ও ফার্ম সংজ্ঞা (৪), ফার্মের সম্পত্তি ও সুনাম (১৪), পারস্পরিক এজেন্সি (১৮), অংশীদারদের অসীম যৌথ ও পৃথক দায় (২৫), মৃত্যু/দেউলিয়ায় বিলোপ (৪২), আদালত কর্তৃক বিলোপ (৪৪) ও অনিবন্ধিত ফার্মের মামলা দায়েরে নিষেধাজ্ঞা (৬৯)।',
    },
  },
  {
    id: 'act_nhrc_2026',
    name: {
      en: 'National Human Rights Commission Act, 2026',
      bn: 'জাতীয় মানবাধিকার কমিশন আইন, ২০২৬',
    },
    actNumber: 'Act of 2026 (Act-1736)',
    year: 2026,
    categories: ['rights', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1736.html',
    legalStatus: 'active',
    notes: {
      en: '2026 Act replacing the repealed 2009 NHRC Act: empowers free human rights complaint filing within 6 months (condonable, s.14), detention inspection & suo motu inquiries (s.13), 15-day officer assignment & 3-month inquiry (s.15), 30-day review/hearing disposal (s.16), 30-day mediation & compensation (s.17), binding interim protection orders (s.18), and Magistrate warrant / PDR Act recovery of unpaid compensation up to 3m jail (s.24).',
      bn: '২০০৯ সালের রহিত আইন প্রতিস্থাপনকারী ২০২৬ সালের নতুন জাতীয় মানবাধিকার কমিশন আইন: বিনা ফিতে ৬ মাসে অভিযোগ (১৪), হাজত/আটককেন্দ্র পরিদর্শন ও স্বপ্রণোদিত তদন্ত (১৩), ১৫ দিনে তদন্ত কর্মকর্তা নিয়োগ ও ৩ মাসে তদন্ত (১৫), ৩০ দিনে নিষ্পত্তি (১৬), মধ্যস্থতা ও ক্ষতিপূরণ (১৭), অন্তর্বর্তীকালীন সুরক্ষা আদেশ (১৮) এবং অনাদায়ী ক্ষতিপূরণ আদায়ে ম্যাজিস্ট্রেট পরোয়ানা/কারাদণ্ড (২৪)।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_cyber_protection_2026: '2026-01-01',
  act_pourashava_2009: '2009-10-15',
  act_public_service_2018: '2019-10-01',
  act_partnership_1932: '1932-10-01',
  act_nhrc_2026: '2026-09-01',
};

function getExt(key) {
  const item = extMap.get(key);
  if (!item || !item.text) {
    throw new Error(`Missing extracted text for ${key}`);
  }
  return item;
}

const rawProvisions = [
  // ======================== 1. Cyber Protection Act, 2026 (act-1710 sync) ========================
  {
    id: 'cyber-protection-core',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 50',
    title: {
      en: 'Repeal of Cyber Security Act 2023 & Abatement of Speech/Defamation Cases',
      bn: 'সাইবার নিরাপত্তা আইন ২০২৩ রহিত ও মুক্তচিন্তা/মানহানির মামলাসমূহ স্বয়ংক্রিয়ভাবে বাতিল (ধারা ৫০)',
    },
    keywords: [
      'cyber security act 2023 repealed', 'cyber protection act 2026 section 50', 'online defamation abatement',
      'সাইবার নিরাপত্তা আইন ২০২৩ বাতিল', 'ধারা ২১ ২৪ ২৫ ২৮ ২৯ মামলা বাতিল', 'সাইবার সুরক্ষা আইন ২০২৬',
    ],
    plainExplanation: {
      en: 'Repeals Cyber Security Act 2023 and immediately abates pending prosecutions/appeals under speech/defamation/opinion sections (including ss.21, 24, 25, 26, 27, 28, 29, 31, 34 of CSA 2023), while continuing pending cases only for core cyber intrusion/fraud/blackmail (ss.17–20, 22, 23, 30, 32, 35).',
      bn: 'সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ৫০ অনুযায়ী ২০২৩ সালের সাইবার নিরাপত্তা আইন রহিত করা হয়েছে এবং মতামত ও মানহানি-সংক্রান্ত পূর্বের মামলাসমূহ (২১, ২৪, ২৫, ২৬, ২৭, ২৮, ২৯, ৩১, ৩৪ ধারা) স্বয়ংক্রিয়ভাবে বাতিল (abated) হয়ে যাবে; কেবল হ্যাকিং, জালিয়াতি ও সাইবার সন্ত্রাসের মামলা চলমান থাকবে।',
    },
    caution: {
      en: 'If facing an old DSA 2018 or CSA 2023 speech/defamation charge under ss.25/29, apply to the Cyber Tribunal under s.50(4) for formal abatement/discharge.',
      bn: 'পুরোনো সাইবার/ডিজিটাল নিরাপত্তা আইনের ২৫/২৯ ধারার মানহানি মামলা চলমান থাকলে ধারা ৫০(৪) অনুযায়ী ট্রাইব্যুনালে অব্যাহতি/বাতিলের আবেদন করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৫০: ২০২৩ সালের সাইবার নিরাপত্তা আইন রহিত ও ২১, ২৪, ২৫, ২৮, ২৯ ইত্যাদি ধারার মতপ্রকাশ/মানহানি মামলা স্বয়ংক্রিয়ভাবে বাতিল।',
      coreRuleEn: 'Cyber Protection Act 2026 s.50: Repeals CSA 2023 and abates pending cases under speech/defamation sections 21, 24–29, 31, 34 while saving cybercrime trials.',
      appliesWhen: 'পুরোনো ডিজিটাল বা সাইবার নিরাপত্তা আইনের মামলা বা বর্তমান সাইবার আইন সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'হ্যাকিং, আর্থিক প্রতারণা বা রিভেঞ্জ পর্ন (ধারা ১৭–২৫)।',
      forum: 'সাইবার ট্রাইব্যুনাল / বাংলাদেশ পুলিশ সাইবার ইউনিট',
    },
    relatedProvisions: ['cyber-prot-51', 'cyber-25', 'cyber-prot-46'],
  },
  {
    id: 'cyber-prot-17',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 17',
    title: {
      en: 'Hacking & AI-Tool Attack on Critical Information Infrastructure (CII) — Up to 5–7 Yrs',
      bn: 'গুরুত্বপূর্ণ তথ্য পরিকাঠামোতে বেআইনি প্রবেশ বা AI টুলসে হ্যাকিংয়ের দণ্ড (৫–৭ বছর জেল)',
    },
    keywords: [
      'critical information infrastructure hacking', 'ai cyber attack bangladesh', 'cyber protection section 17',
      'গুরুত্বপূর্ণ তথ্য পরিকাঠামো হ্যাকিং', 'সাইবার সুরক্ষা আইন ধারা ১৭',
    ],
    plainExplanation: {
      en: 'Penalizes unauthorized access to Critical Information Infrastructure (including via software/AI tools): up to 5 years jail / 50 lakh BDT fine for illegal entry, and up to 7 years jail / 1 crore BDT fine for data theft/destruction/AI data injection or source-code tampering.',
      bn: 'ধারা ১৭ অনুযায়ী সরকারি/গুরুত্বপূর্ণ তথ্য পরিকাঠামোতে (ব্যাংক, বিদ্যুৎ, জাতীয় ডাটাবেজ) বেআইনি প্রবেশে অনধিক ৫ বছর জেল/৫০ লাখ টাকা জরিমানা এবং ডাটা চুরি, ধ্বংস, AI এজেন্ট দিয়ে ভুয়া ডাটা তৈরি বা সোর্স কোড নষ্টে ৭ বছর পর্যন্ত জেল বা ১ কোটি টাকা জরিমানা।',
    },
    caution: {
      en: 'Under s.46, s.17 offences are cognizable and non-bailable.',
      bn: 'ধারা ৪৬ অনুযায়ী ধারা ১৭-এর অপরাধ আমলযোগ্য ও অ-জামিনযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৭: গুরুত্বপূর্ণ তথ্য পরিকাঠামোতে অবৈধ প্রবেশে ৫ বছর/৫০ লাখ এবং ডাটা ক্ষতি বা AI ব্যবহারে হ্যাকিংয়ে ৭ বছর জেল/১ কোটি টাকা জরিমানা।',
      coreRuleEn: 'Cyber Protection Act 2026 s.17: Hacking Critical Information Infrastructure (incl. via AI tools) carries up to 5 yrs / 50 lakh (entry) or 7 yrs / 1 crore BDT (damage/theft).',
      appliesWhen: 'সরকারি বা ব্যাংক/টেলিকম গুরুত্বপূর্ণ তথ্য পরিকাঠামো হ্যাকিং বা ডাটা নষ্টের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত ফেসবুক আইডি হ্যাক (ধারা ১৮)।',
      forum: 'সাইবার ট্রাইব্যুনাল / সিটিটিসি সাইবার ক্রাইম (৯৯৯)',
    },
    relatedProvisions: ['cyber-prot-18', 'cyber-prot-46'],
  },
  {
    id: 'cyber-prot-18',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 18',
    title: {
      en: 'Illegal Access & Hacking of Personal Devices, Accounts or Servers (Up to 1–5 Years)',
      bn: 'ব্যক্তিগত ফোন, ফেসবুক/ইমেইল অ্যাকাউন্ট বা কম্পিউটার সিস্টেম হ্যাকিংয়ের দণ্ড (১–৫ বছর জেল)',
    },
    keywords: [
      'facebook account hacked law bangladesh', 'illegal access phone computer 18', 'cyber hacking punishment 2026',
      'ফেসবুক আইডি হ্যাক হলে আইন', 'কম্পিউটার বা ফোন হ্যাকিং শাস্তি', 'সাইবার সুরক্ষা ধারা ১৮',
    ],
    plainExplanation: {
      en: 'Penalizes intentional unauthorized access to a computer, mobile phone, digital device, network, or social account: (a) simple unauthorized entry up to 1 yr / 10 lakh BDT (bailable/compoundable); (b) entry to commit crime up to 2 yrs / 20 lakh BDT; (c) hacking with data theft/deletion/modification/AI damage up to 5 yrs / 50 lakh BDT (cognizable & non-bailable under s.46).',
      bn: 'ধারা ১৮ অনুযায়ী কারো ফোন, কম্পিউটার, ওয়েবসাইট বা সোশ্যাল আইডিতে বেআইনি প্রবেশে অনধিক ১ বছর জেল/১০ লাখ টাকা, অপরাধের উদ্দেশ্যে প্রবেশে ২ বছর/২০ লাখ এবং হ্যাকিং করে ডাটা চুরি, মুছে ফেলা বা ক্ষতিতে অনধিক ৫ বছর জেল/৫০ লাখ টাকা জরিমানা।',
    },
    caution: {
      en: 'Preserve login alert emails, URLs, and device screenshots with an Evidence Act s.65B certificate when reporting to Cyber Police / Cyber Tribunal.',
      bn: 'আইডি হ্যাকের লগইন অ্যালার্ট, ইউআরএল ও স্ক্রিনশট ধারা ৬৫খ সাক্ষ্য-প্রত্যয়নসহ সংরক্ষণ করে থানায় জিডি/মামলা করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৮: মোবাইল, কম্পিউটার বা সোশ্যাল অ্যাকাউন্টে অবৈধ প্রবেশে ১–২ বছর এবং হ্যাক করে তথ্য চুরি বা নষ্ট করলে ৫ বছর পর্যন্ত জেল ও ৫০ লাখ টাকা জরিমানা।',
      coreRuleEn: 'Cyber Protection Act 2026 s.18: Unauthorized access carries up to 1–2 yrs jail; hacking with data theft, alteration, or AI damage carries up to 5 yrs jail and/or 50 lakh BDT fine.',
      appliesWhen: 'ফেসবুক/জিমেইল/ফোন হ্যাকিং বা ওয়েবসাইট/সার্ভারে অবৈধ প্রবেশের শাস্তি ও প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যাংক/বিকাশ টাকা হাপিস (ধারা ২৪) বা গুরুতর জাতীয় পরিকাঠামো (ধারা ১৭)।',
      forum: 'থানা জিডি / সাইবার পুলিশ / সাইবার ট্রাইব্যুনাল',
    },
    relatedProvisions: ['cyber-prot-24', 'cyber-prot-46', 'evidence-65b'],
  },
  {
    id: 'cyber-prot-20',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'repealed_reference',
    legalStatus: 'repealed',
    sectionNumber: 'Section 20',
    customOriginalText: '[***] — সাইবার সুরক্ষা আইন, ২০২৬ (Act-1710)-এ পূর্বের ২০২৫ অধ্যাদেশের ধারা ২০ (অনলাইন জুয়া) [বিলুপ্ত] করা হয়েছে; অনলাইন ও অন্যান্য জুয়া বর্তমানে পৃথক "জুয়া প্রতিরোধ আইন, ২০২৬" দ্বারা নিয়ন্ত্রিত।',
    title: {
      en: '[Omitted / Repealed Reference] Online Gambling Section 20 Removed in 2026 Cyber Protection Act',
      bn: '[বিলুপ্ত] সাইবার সুরক্ষা আইন ২০২৬-এ ধারা ২০ বিলুপ্ত — জুয়া প্রতিরোধ আইন ২০২৬ প্রযোজ্য',
    },
    keywords: [
      'cyber protection section 20 omitted', 'online gambling bangladesh repealed ordinance',
      'অনলাইন জুয়া ধারা ২০ বিলুপ্ত', 'জুয়া প্রতিরোধ আইন ২০২৬',
    ],
    plainExplanation: {
      en: 'NOTE: Section 20 (which prohibited online gambling portals/apps in the repealed 2025 Ordinance) was explicitly OMITTED ([বিলুপ্ত]) in Cyber Protection Act, 2026 (Act-1710). However, running gambling portals or using SIMs/MFS for gambling still constitutes cyber forgery under s.21 Explanation and offences under the Prevention of Gambling Act, 2026 (জুয়া প্রতিরোধ আইন, ২০২৬).',
      bn: 'সতর্কতা: ২০২৫ সালের রহিত সাইবার সুরক্ষা অধ্যাদেশের ধারা ২০ (অনলাইন জুয়া) ২০২৬ সালের নতুন সাইবার সুরক্ষা আইনে [বিলুপ্ত] করা হয়েছে। তবে জুয়ার পোর্টাল পরিচালনা বা জালিয়াতি ধারা ২১-এর ব্যাখ্যায় সাইবার জালিয়াতি এবং পৃথক "জুয়া প্রতিরোধ আইন, ২০২৬"-এ দণ্ডনীয়।',
    },
    caution: {
      en: 'Never cite Cyber Protection Ordinance 2025 Section 20 as an active charging provision — refer to Cyber Protection Act 2026 s.21 (Explanation) and Prevention of Gambling Act, 2026.',
      bn: 'কখনোই ২০২৫ অধ্যাদেশের বিলুপ্ত ধারা ২০ সক্রিয় বলে উল্লেখ করবেন না; ২০২৬-এর ধারা ২১ বা জুয়া প্রতিরোধ আইন ২০২৬ দেখুন।',
    },
    modelDigest: {
      coreRuleBn: 'সতর্কতা (বিলুপ্ত): ২০২৬ সালের সাইবার সুরক্ষা আইনে ধারা ২০ [বিলুপ্ত]; অনলাইন জুয়ার পোর্টাল ধারা ২১ (সাইবার জালিয়াতি) ও "জুয়া প্রতিরোধ আইন ২০২৬"-এ বিচার্য।',
      coreRuleEn: 'OMITTED in Cyber Protection Act 2026: Old 2025 Ordinance s.20 is omitted [বিলুপ্ত]; gambling portals remain covered by s.21 Explanation and Prevention of Gambling Act 2026.',
      appliesWhen: 'অনলাইন জুয়া বা বেটিং অ্যাপ সংক্রান্ত পূর্বের ধারা ২০-এর বর্তমান আইনি অবস্থা জানতে চাইলে।',
      doesNotApplyWhen: 'সক্রিয় চার্জিং ধারা হিসেবে ব্যবহারের জন্য নয় (ধারা ২১ ও জুয়া প্রতিরোধ আইন ২০২৬ দেখুন)।',
      forum: 'সাইবার ট্রাইব্যুনাল (ধারা ২১) / ম্যাজিস্ট্রেট (জুয়া প্রতিরোধ আইন ২০২৬)',
    },
    relatedProvisions: ['cyber-prot-21', 'cyber-prot-51'],
  },
  {
    id: 'cyber-prot-21',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 21',
    title: {
      en: 'Cyber Forgery: AI/Digital Document Forgery, Crypto/Hundi & Fraudulent SIM MFS (2 Yrs / 20 Lakh)',
      bn: 'সাইবার জালিয়াতি: ডিজিটাল/AI নথি জাল, অপরের এনআইডি সিমে মোবাইল ব্যাংকিং, হুন্ডি ও জুয়ার পোর্টাল (২ বছর)',
    },
    keywords: [
      'cyber forgery bangladesh 21', 'fake digital document crypto hundi cyber act',
      'সাইবার জালিয়াতি ধারা ২১', 'ভুয়া সিম বিকাশ হুন্ডি অপরাধ',
    ],
    plainExplanation: {
      en: 'Penalizes cyber forgery (by human or AI agent) — altering/creating false digital files/signatures, producing unauthorized digital money/crypto, operating MFS via another person’s NID-registered SIM, hundi, or gambling portals — with up to 2 years jail, or 20 lakh BDT fine, or both (cognizable, bailable & court-compoundable under s.46).',
      bn: 'ধারা ২১ অনুযায়ী মানুষ বা AI এজেন্ট দিয়ে ডিজিটাল ফাইল/স্বাক্ষর জাল, ডিজিটাল মুদ্রা/ক্রিপ্টো তৈরি, অন্যের NID নিবন্ধিত সিমে MFS পরিচালনা, হুন্ডি বা জুয়ার পোর্টাল পরিচালনা করলে অনধিক ২ বছর কারাদণ্ড বা ২০ লাখ টাকা জরিমানা বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Using someone else’s NID-registered SIM to run bKash/Nagad is explicitly listed as cyber forgery under s.21 Explanation.',
      bn: 'অন্যের এনআইডি দিয়ে নিবন্ধিত সিম ব্যবহার করে মোবাইল ব্যাংকিং করা ধারা ২১ অনুযায়ী স্পষ্টভাবে সাইবার জালিয়াতি।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ২১: ডিজিটাল ফাইল/স্বাক্ষর জাল, ক্রিপ্টো, অন্যের NID সিমে বিকাশ/নগদ, হুন্ডি বা জুয়ার পোর্টাল পরিচালনায় ২ বছর জেল বা ২০ লাখ টাকা জরিমানা।',
      coreRuleEn: 'Cyber Protection Act 2026 s.21: Cyber/AI document forgery, unauthorized digital currency/crypto, MFS using another’s NID SIM, hundi, or gambling portals carry up to 2 yrs / 20 lakh BDT.',
      appliesWhen: 'ডিজিটাল দলিল/স্ক্রিনশট জালিয়াতি, অন্যের এনআইডি সিম ব্যবহার করে MFS বা ক্রিপ্টো/হুন্ডি প্রতারণায়।',
      doesNotApplyWhen: 'ই-কমার্স বা সাধারণ অনলাইন প্রতারণা (ধারা ২২) বা সরাসরি ভুয়া ই-ট্রানজেকশন (ধারা ২৪)।',
      forum: 'সাইবার ট্রাইব্যুনাল / সাইবার পুলিশ / থানা',
    },
    relatedProvisions: ['cyber-prot-22', 'cyber-prot-24', 'cyber-prot-46'],
  },
  {
    id: 'cyber-prot-22',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'consumer', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 22',
    title: {
      en: 'Cyber Fraud: Online / E-Commerce / Social Media Deception & Data Manipulation (5 Yrs / 50 Lakh)',
      bn: 'সাইবার প্রতারণা: অনলাইন, ই-কমার্স ও সোশ্যাল মিডিয়ায় প্রতারণা (৫ বছর জেল / ৫০ লক্ষ টাকা জরিমানা)',
    },
    keywords: [
      'online fraud bangladesh section 22', 'ecommerce scam cyber protection 2026', 'facebook shop scam law',
      'অনলাইন প্রতারণা ধারা ২২', 'ই-কমার্স স্ক্যাম শাস্তি', 'ফেসবুক পেজ প্রতারণা',
    ],
    plainExplanation: {
      en: 'Penalizes cyber fraud — intentionally altering/corrupting/deleting data on computer systems, e-commerce platforms, or social media or using deception via cyberspace for financial or unlawful gain — with up to 5 years imprisonment, or 50 lakh BDT fine, or both (cognizable & non-bailable under s.46).',
      bn: 'ধারা ২২ অনুযায়ী ই-কমার্স, সোশ্যাল মিডিয়া বা ডিজিটাল মাধ্যমে কোনো তথ্য বিকৃত/পরিবর্তন বা ছলনার আশ্রয়ে আর্থিক/অন্য সুবিধা নেওয়া বা ক্ষতির চেষ্টা (সাইবার প্রতারণা) করলে অনধিক ৫ বছর কারাদণ্ড বা ৫০ লাখ টাকা জরিমানা বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'For non-delivery or defective goods by genuine e-commerce shops, file consumer complaints with DNCRP 16121 within 30 days alongside criminal/fraud remedies if deliberate scamming occurred.',
      bn: 'সাধারণ ই-কমার্স পণ্য ডেলিভারি সমস্যায় ভোক্তা অধিদপ্তর ১৬১২১ এবং প্রতারক চক্র হলে ধারা ২২ অনুযায়ী সাইবার মামলা করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ২২: ই-কমার্স, ফেসবুক বা সাইবার স্পেসে ছলনা বা তথ্য বিকৃত করে প্রতারণায় ৫ বছর পর্যন্ত কারাদণ্ড বা ৫০ লাখ টাকা জরিমানা (অ-জামিনযোগ্য)।',
      coreRuleEn: 'Cyber Protection Act 2026 s.22: Cyber fraud on e-commerce, social media, or digital networks carries up to 5 yrs jail and/or 50 lakh BDT fine (cognizable, non-bailable).',
      appliesWhen: 'অনলাইন শপ, ফেসবুক পেজ বা ডিজিটাল লিংকের মাধ্যমে প্রতারণার শিকার হলে শাস্তি ও মামলা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত দোকানে সরাসরি বাটখারা/মেয়াদোত্তীর্ণ পণ্য বিক্রয় (ভোক্তা অধিকার আইন ২০০৯)।',
      forum: 'সাইবার ট্রাইব্যুনাল / সাইবার পুলিশ / থানা / DNCRP ১৬১২১ (ভোক্তা দিক)',
    },
    relatedProvisions: ['cyber-prot-24', 'cyber-prot-30', 'cyber-prot-46'],
  },
  {
    id: 'cyber-prot-24',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'consumer', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 24',
    title: {
      en: 'Unauthorized Bank / MFS E-Transactions (bKash/Nagad/OTP Fraud) — 1 Yr & 10 Lakh Fine',
      bn: 'অননুমোদিত ব্যাংক বা MFS (বিকাশ/নগদ) ই-ট্রানজেকশনের অপরাধ ও দণ্ড (১ বছর জেল ও ১০ লক্ষ টাকা)',
    },
    keywords: [
      'bkash nagad unauthorized transfer law', 'otp scam bank e transaction cyber 24',
      'বিকাশ নগদ ওটিপি প্রতারণা', 'অননুমোদিত ই-ট্রানজেকশন ধারা ২৪',
    ],
    plainExplanation: {
      en: 'Penalizes unauthorized digital/electronic fund transfers from any bank, insurer, financial institution, or MFS provider (bKash, Nagad, Rocket) or unlawful e-transactions with up to 1 year imprisonment AND up to 10 lakh BDT fine (bailable & court-compoundable under s.46, with Tribunal compensation under s.30).',
      bn: 'ধারা ২৪ অনুযায়ী কোনো ব্যাংক, বীমা বা মোবাইল আর্থিক সেবা (MFS/বিকাশ/নগদ) থেকে আইনানুগ কর্তৃত্ব ছাড়া বা নিষিদ্ধ ই-ট্রানজেকশনে টাকা স্থানান্তর/উত্তোলন করলে অনধিক ১ বছর কারাদণ্ড এবং অনধিক ১০ লাখ টাকা অর্থদণ্ড হবে (আদালতের সম্মতিতে আপোষযোগ্য ও ধারা ৩০-এ ক্ষতিপূরণ প্রাপ্য)।',
    },
    caution: {
      en: 'Immediately call your MFS/bank fraud helpline + 999 with Transaction ID (TrxID) so funds can be frozen before withdrawal.',
      bn: 'বিকাশ/নগদ বা ব্যাংক অ্যাকাউন্ট থেকে প্রতারণায় টাকা গেলে মুহূর্তেই ট্রানজেকশন আইডিসহ ব্যাংক/MFS ও ৯৯৯-এ কল দিয়ে লেনদেন স্থগিতের অনুরোধ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ২৪: অনুমতি ছাড়া ব্যাংক বা MFS (বিকাশ/নগদ) থেকে ডিজিটাল লেনদেন/টাকা সরানোয় ১ বছর জেল ও ১০ লাখ টাকা অর্থদণ্ড (আপোষযোগ্য ও ক্ষতিপূরণযোগ্য)।',
      coreRuleEn: 'Cyber Protection Act 2026 s.24: Unauthorized bank/MFS digital e-transactions carry up to 1 yr jail AND 10 lakh BDT fine (bailable/compoundable, plus compensation s.30).',
      appliesWhen: 'ওটিপি নিয়ে বা হ্যাক করে বিকাশ, নগদ বা ব্যাংক অ্যাপ থেকে টাকা সরিয়ে নিলে আইনগত ব্যবস্থা জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ ব্যাংক চেক ডিজঅনার (এনআই অ্যাক্ট ধারা ১৩৮)।',
      forum: 'সাইবার ট্রাইব্যুনাল / সাইবার পুলিশ / ৯৯৯ ও ব্যাংক ফ্রড ডেস্ক',
    },
    relatedProvisions: ['cyber-prot-22', 'cyber-prot-30', 'cyber-prot-46'],
  },
  {
    id: 'cyber-prot-25',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats', 'family'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 25',
    title: {
      en: 'Cyber Sexual Harassment, Blackmail, Revenge Porn & AI Deepfake Intimate Media (2–5 Years)',
      bn: 'অনলাইন যৌন হয়রানি, ব্ল্যাকমেইলিং, রিভেঞ্জ পর্ন ও AI ডিপফেক অশ্লীল ছবি/ভিডিও প্রকাশের দণ্ড',
    },
    keywords: [
      'cyber blackmail revenge porn deepfake bangladesh', 'cyber sexual harassment section 25 2026',
      'অনলাইন ব্ল্যাকমেইলিং ডিপফেক', 'গোপন ছবি ভিডিও ছড়ানোর হুমকি', 'সাইবার সুরক্ষা ধারা ২৫',
    ],
    plainExplanation: {
      en: 'Penalizes publishing, sending, or threatening to release harmful/intimate photos, videos, CSAM, revenge porn, sextortion, or AI-edited/deepfake intimate content on any website/digital media: up to 2 yrs jail / 10 lakh fine (general), and heavier penalties when directed against a woman or child under 18 (up to 5 yrs / 20 lakh).',
      bn: 'ধারা ২৫ অনুযায়ী ডিজিটাল মাধ্যমে ব্ল্যাকমেইলিং, যৌন হয়রানি, রিভেঞ্জ পর্ন, শিশু যৌন নিপীড়ন বা AI দিয়ে এডিটকৃত (Deepfake) অশ্লীল ছবি-ভিডিও প্রকাশ বা প্রচারের হুমকি দিলে ২ বছর/১০ লাখ টাকা এবং নারী বা ১৮ বছরের কম শিশুর ক্ষেত্রে আরও কঠোর (৫ বছর পর্যন্ত) শাস্তি।',
    },
    caution: {
      en: 'Read alongside Pornography Control Act 2012 s.8 (non-bailable, 5–10 yrs for intimate blackmail). Report urgently to Police Cyber Support for Women / 999 / 109.',
      bn: 'মহিলা ও শিশু ভুক্তভোগীদের ক্ষেত্রে পর্নোগ্রাফি নিয়ন্ত্রণ আইন ২০১২-এর ধারা ৮-ও প্রযোজ্য (৫–১০ বছর জেল)। জরুরি সহায়তায় ৯৯৯ / ১০৯ / Police Cyber Support for Women-এ যোগাযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ২৫: ব্ল্যাকমেইলিং, রিভেঞ্জ পর্ন, সেক্সটর্শন বা AI ডিপফেক ছবি/ভিডিও প্রকাশ বা হুমকিতে ২–৫ বছর কারাদণ্ড ও ১০–২০ লাখ টাকা জরিমানা (ধারা ৪৬-এ আমলযোগ্য)।',
      coreRuleEn: 'Cyber Protection Act 2026 s.25: Cyber sexual harassment, sextortion, revenge porn, and AI deepfake blackmail/leaks carry 2–5 yrs jail and/or 10–20 lakh BDT fine (cognizable).',
      appliesWhen: 'গোপন ছবি/ভিডিও বা AI ডিপফেক দিয়ে অনলাইনে ব্ল্যাকমেইলিং বা যৌন হয়রানির শিকার হলে।',
      doesNotApplyWhen: '২০২৩ সালের বাতিলকৃত ধারা ২৫ মানহানি/মতপ্রকাশ মামলা (যা ধারা ৫০-এ বাতিল)।',
      forum: 'সাইবার ট্রাইব্যুনাল / Police Cyber Support for Women / ৯৯৯ / ১০৯',
    },
    relatedProvisions: ['cyber-pornography-8', 'cyber-prot-46', 'cyber-prot-30'],
  },
  {
    id: 'cyber-prot-28',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 28',
    title: {
      en: 'False or Malicious Cyber Case / Complaint Carries Equal Punishment to the Alleged Crime',
      bn: 'হয়রানির উদ্দেশ্যে মিথ্যা সাইবার মামলা বা অভিযোগ দায়ের করলে মূল অপরাধের সমান দণ্ড',
    },
    keywords: [
      'false cyber case punishment section 28', 'malicious complaint cyber tribunal bangladesh',
      'মিথ্যা সাইবার মামলার শাস্তি', 'সাইবার সুরক্ষা আইন ধারা ২৮',
    ],
    plainExplanation: {
      en: 'If anyone maliciously files or instigates a false cyber complaint/case without lawful ground to harm another, both the complainant and instigator suffer the SAME punishment prescribed for the alleged main offence (or highest among multiple charges); Tribunal may also take suo motu cognizance.',
      bn: 'ধারা ২৮ অনুযায়ী ক্ষতিসাধনের অভিপ্রায়ে ন্যায্য কারণ ছাড়া কেউ মিথ্যা সাইবার মামলা বা অভিযোগ দায়ের করলে বা করালে মূল অপরাধের জন্য নির্ধারিত দণ্ডেই দণ্ডিত হবেন (একাধিক ধারা হলে সর্বোচ্চ দণ্ড); ট্রাইব্যুনাল স্বপ্রণোদিতভাবেও বিচার করতে পারে।',
    },
    caution: {
      en: 'If acquitted of a fabricated cyber case, the victim may file a written application before the Cyber Tribunal itself for action under s.28.',
      bn: 'মিথ্যা সাইবার মামলা থেকে খালাস পেলে ভুক্তভোগী সরাসরি সাইবার ট্রাইব্যুনালে লিখিত অভিযোগ করে ধারা ২৮-এর বিচার চাইতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ২৮: ক্ষতি করার উদ্দেশ্যে মিথ্যা সাইবার মামলা করলে বা করালে অভিযোগকারী মূল অভিযোগের সমান শাস্তিতে দণ্ডিত হবেন।',
      coreRuleEn: 'Cyber Protection Act 2026 s.28: Filing/instigating a malicious false cyber case without lawful cause attracts the exact punishment of the falsely alleged offence.',
      appliesWhen: 'কেউ মিথ্যা সাইবার মামলা দিয়ে হয়রানি করলে পাল্টা কী আইনি প্রতিকার আছে জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ ফৌজদারি মিথ্যা মামলা (CrPC ধারা ২৫০)।',
      forum: 'সাইবার ট্রাইব্যুনাল',
    },
    relatedProvisions: ['cyber-prot-30', 'crpc-250'],
  },
  {
    id: 'cyber-prot-30',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 30',
    title: {
      en: 'Cyber Tribunal Power to Order Victim Financial Compensation From or Beyond Fine',
      bn: 'সাইবার অপরাধে ভুক্তভোগী ব্যক্তি বা প্রতিষ্ঠানকে ক্ষতিপূরণ প্রদানে ট্রাইব্যুনালের ক্ষমতা',
    },
    keywords: [
      'cyber crime victim compensation tribunal 30', 'recover lost money cyber fraud bangladesh',
      'সাইবার প্রতারণায় ক্ষতিপূরণ ধারা ৩০', 'ট্রাইব্যুনাল ক্ষতিপূরণ আদেশ',
    ],
    plainExplanation: {
      en: 'Empowers the Cyber Tribunal upon conviction under the Act to order payment of financial compensation equivalent to the loss caused (or appropriate amount) to the aggrieved victim or organization out of or in addition to the fine imposed.',
      bn: 'ধারা ৩০ অনুযায়ী সাইবার অপরাধ প্রমাণিত হলে ট্রাইব্যুনাল আরোপিত জরিমানা থেকে বা জরিমানার অতিরিক্ত অর্থ ক্ষতির সমপরিমাণ ক্ষতিপূরণ হিসেবে ক্ষতিগ্রস্ত ব্যক্তি বা প্রতিষ্ঠানকে প্রদানের আদেশ দিতে পারবে।',
    },
    caution: {
      en: 'Document exact bank transfer losses, TrxIDs, and receipts cleanly in the case file so the Tribunal can quantify compensation.',
      bn: 'আর্থিক ক্ষতির পরিমাণ প্রমাণের জন্য ব্যাংক স্টেটমেন্ট, TrxID ও রশিদ মামলার নথিতে অবশ্যই সংযুক্ত রাখুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৩০: অপরাধ প্রমাণিত হলে সাইবার ট্রাইব্যুনাল জরিমানার মধ্য থেকে বা অতিরিক্তভাবে ক্ষতিগ্রস্ত ভুক্তভোগীকে সমপরিমাণ আর্থিক ক্ষতিপূরণ দেওয়ার আদেশ দিতে পারবেন।',
      coreRuleEn: 'Cyber Protection Act 2026 s.30: Cyber Tribunal may award victims financial compensation equivalent to loss out of or in addition to criminal fines.',
      appliesWhen: 'বিকাশ/ব্যাংক বা অনলাইন প্রতারণায় খোয়া যাওয়া টাকা ফৌজদারি মামলার মাধ্যমে ফেরত পাওয়ার বিধান জানতে চাইলে।',
      doesNotApplyWhen: 'দায়মুক্তিপ্রাপ্ত বা খালাসপ্রাপ্ত মামলা।',
      forum: 'সাইবার ট্রাইব্যুনাল',
    },
    relatedProvisions: ['cyber-prot-22', 'cyber-prot-24'],
  },
  {
    id: 'cyber-prot-46',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 46',
    title: {
      en: 'Cognizability, Bail & Compoundability of Offences Under Cyber Protection Act 2026',
      bn: 'সাইবার সুরক্ষা আইন ২০২৬-এর কোন ধারা আমলযোগ্য, জামিনযোগ্য ও আদালতের সম্মতিতে আপোষযোগ্য',
    },
    keywords: [
      'cyber protection act bail cognizable compoundable 46', 'which cyber offences bailable 2026',
      'সাইবার আইন ২০২৬ জামিনযোগ্য ধারা', 'কোন সাইবার অপরাধ আপোষযোগ্য', 'ধারা ৪৬ সাইবার আইন',
    ],
    plainExplanation: {
      en: 'Defines bail and compounding status under the 2026 Act: s.17, s.18(1)(c), s.19, s.21, s.22, s.23 & s.25 are COGNIZABLE; s.17, s.18(1)(c), s.19, s.22 & s.23 are NON-BAILABLE; whereas s.18(1)(a)-(b), s.21, s.24, s.25 & s.26 are BAILABLE; and s.18(1)(a)-(b), s.19, s.21, s.22, s.24 & s.25 are COMPOUNDABLE with Court permission.',
      bn: 'ধারা ৪৬ অনুযায়ী ধারা ১৭, ১৮(১)(গ), ১৯, ২১, ২২, ২৩ ও ২৫ আমলযোগ্য। ধারা ১৭, ১৮(১)(গ), ১৯, ২২ ও ২৩ অ-জামিনযোগ্য; কিন্তু ধারা ১৮(১)(ক)-(খ), ২১, ২৪, ২৫ ও ২৬ জামিনযোগ্য। এছাড়া ধারা ১৮(১)(ক)-(খ), ১৯, ২১, ২২, ২৪ ও ২৫ আদালতের সম্মতিতে আপোষযোগ্য।',
    },
    caution: {
      en: 'Notice that s.25 sexual harassment/blackmail is cognizable & bailable under Cyber Act 2026 (whereas Pornography Act 2012 s.8 remains non-bailable).',
      bn: 'লক্ষ্য করুন: সাইবার আইন ২০২৬-এ ধারা ২৫ জামিনযোগ্য হলেও একই ঘটনায় পর্নোগ্রাফি নিয়ন্ত্রণ আইন ২০১২-এর ধারা ৮ অ-জামিনযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৪৬: ধারা ১৭, ১৮(১)(গ), ১৯, ২২ ও ২৩ অ-জামিনযোগ্য; ১৮(১)(ক)-(খ), ২১, ২৪, ২৫ ও ২৬ জামিনযোগ্য এবং ২১, ২২, ২৪, ২৫সহ কয়েকটি ধারা আদালতের সম্মতিতে আপোষযোগ্য।',
      coreRuleEn: 'Cyber Protection Act 2026 s.46: Lists s.17/18(1)(c)/19/22/23 as non-bailable, s.18(1)(a)-(b)/21/24/25/26 as bailable, and allows compounding of 18(1)(a)-(b), 19, 21, 22, 24, 25 with Court leave.',
      appliesWhen: 'সাইবার মামলার কোন ধারা জামিনযোগ্য, আমলযোগ্য বা আপোষযোগ্য কি না জানতে চাইলে।',
      doesNotApplyWhen: '২০২৩ সালের পুরোনো সাইবার নিরাপত্তা আইনের মামলা বা পর্নোগ্রাফি আইনের ধারা।',
      forum: 'সাইবার ট্রাইব্যুনাল / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['cyber-prot-18', 'cyber-prot-22', 'cyber-prot-25'],
  },
  {
    id: 'cyber-prot-51',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 51',
    title: {
      en: 'Repeal & Savings of 2025 Cyber Protection Ordinances (Seamless Transition to 2026 Act)',
      bn: '২০২৫ সালের সাইবার সুরক্ষা অধ্যাদেশদ্বয় রহিতকরণ ও গৃহীত ব্যবস্থাসমূহের ২০২৬ আইনে ধারাবাহিকতা',
    },
    keywords: [
      'cyber protection ordinance 2025 repealed 2026', 'cyber act section 51',
      'সাইবার সুরক্ষা অধ্যাদেশ ২০২৫ রহিত', 'সাইবার আইন ধারা ৫১',
    ],
    plainExplanation: {
      en: 'Formally repeals the Cyber Protection Ordinance, 2025 (Ord. 25 of 2025) and its Amendment Ordinance (Ord. 54 of 2025), while saving every act, complaint, investigation, or step taken under them as validly done under Cyber Protection Act, 2026.',
      bn: 'ধারা ৫১ অনুযায়ী ২০২৫ সালের সাইবার সুরক্ষা অধ্যাদেশ ও সংশোধন অধ্যাদেশ রহিত করে সেগুলোর অধীনে শুরু হওয়া সকল মামলা, তদন্ত ও ব্যবস্থা ২০২৬ সালের আইনের অধীনে গৃহীত বলে সংরক্ষণ করা হয়েছে।',
    },
    caution: {
      en: 'Always cite "সাইবার সুরক্ষা আইন, ২০২৬" (Act-1710) rather than the repealed 2025 Ordinance when citing active cyber law.',
      bn: 'বর্তমান সক্রিয় আইন হিসেবে ২০২৫ অধ্যাদেশের বদলে "সাইবার সুরক্ষা আইন, ২০২৬" উল্লেখ করতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৫১: ২০২৫ সালের সাইবার সুরক্ষা অধ্যাদেশ দুটি রহিত করে তার সকল বৈধ কার্যধারা ২০২৬ সালের আইনে চলমান ও সংরক্ষিত রাখা হয়েছে।',
      coreRuleEn: 'Cyber Protection Act 2026 s.51: Repeals 2025 Cyber Protection Ordinances (Ord. 25 & 54) while saving all actions/proceedings thereunder as done under the 2026 Act.',
      appliesWhen: '২০২৫ সালের সাইবার সুরক্ষা অধ্যাদেশ রহিত হয়ে ২০২৬ সালের আইনের সাথে সম্পর্ক জানতে চাইলে।',
      doesNotApplyWhen: '২০২৩ সালের সাইবার নিরাপত্তা আইনের ধারা ৫০ অনুযায়ী বাতিল মামলা।',
      forum: 'সাইবার ট্রাইব্যুনাল',
    },
    relatedProvisions: ['cyber-protection-core', 'cyber-prot-46'],
  },

  // ======================== 2. Pourashava Act, 2009 ========================
  {
    id: 'pouro-53',
    actId: 'act_pourashava_2009',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 53',
    title: {
      en: 'Mandatory Pourashava Citizen Charter (Municipal Service Fees, Deadlines & Breaches)',
      bn: 'পৌরসভার নাগরিক সনদ (Citizen Charter) — সেবার মূল্য, সময়সীমা ও অঙ্গীকার ভঙ্গের প্রতিকার',
    },
    keywords: [
      'pourashava citizen charter', 'municipality service delay fee bangladesh', 'pourashava act section 53',
      'পৌরসভা নাগরিক সনদ', 'পৌরসভা সেবা সময়সীমা ও ফি', 'পৌরসভা আইন ধারা ৫৩',
    ],
    plainExplanation: {
      en: 'Requires every Pourashava (Municipality) to publish a transparent "Citizen Charter" listing every service, exact fee/price, eligibility, fixed timeline, guarantees, grievance mechanism, and penalty for breaching service commitments.',
      bn: 'ধারা ৫৩ অনুযায়ী প্রতিটি পৌরসভাকে প্রতিটি সেবার নির্ভুল বিবরণ, নির্ধারিত মূল্য/ফি, আবেদনের প্রক্রিয়া, সেবা প্রদানের নির্দিষ্ট সময়সীমা, অভিযোগ নিষ্পত্তি প্রক্রিয়া এবং সনদের অঙ্গীকার লঙ্ঘনের শাস্তিসহ "নাগরিক সনদ" প্রকাশ করতে হবে।',
    },
    caution: {
      en: 'If a Pourashava delays trade licenses, birth/warishan certificates, or building NOCs beyond Citizen Charter limits, escalate to the Mayor/CEO, DC, or Local Government Division.',
      bn: 'নাগরিক সনদের সময়সীমা মানা না হলে মেয়র/পৌর নির্বাহী কর্মকর্তা, জেলা প্রশাসক বা স্থানীয় সরকার বিভাগে অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'পৌরসভা আইন ২০০৯ ধারা ৫৩: প্রতিটি পৌরসভাকে প্রতিটি সেবার মূল্য, সময়সীমা, অভিযোগ নিষ্পত্তি ও অঙ্গীকার ভঙ্গের শাস্তিসহ বাধ্যতামূলক "নাগরিক সনদ" প্রকাশ করতে হবে।',
      coreRuleEn: 'Pourashava Act 2009 s.53: Mandates every Pourashava to publish a Citizen Charter detailing service fees, fixed delivery deadlines, grievance redress, and breach penalties.',
      appliesWhen: 'জেলা বা উপজেলা পৌরসভার নাগরিক সনদ, ওয়ারিশ/নাগরিক সনদ ও ট্রেড লাইসেন্সের নির্ধারিত সময় ও ফি জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন (ধারা ৪৪) বা ইউনিয়ন পরিষদ (ধারা ৪৯)।',
      forum: 'পৌরসভা / জেলা প্রশাসক / স্থানীয় সরকার বিভাগ',
    },
    relatedProvisions: ['pouro-118', 'cc-44', 'up-49'],
  },
  {
    id: 'pouro-79',
    actId: 'act_pourashava_2009',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 79',
    title: {
      en: 'Mandatory Pourashava Registration & Annual Renewal for Private Clinics, Diagnostics & Coaching',
      bn: 'পৌর এলাকায় প্রাইভেট হাসপাতাল, ক্লিনিক, ডায়াগনস্টিক ও কোচিং সেন্টারের পৌর নিবন্ধন বাধ্যতামূলক',
    },
    keywords: [
      'pourashava private clinic diagnostic coaching registration', 'pourashava act section 79',
      'পৌরসভা ক্লিনিক ডায়াগনস্টিক কোচিং নিবন্ধন', 'পৌরসভা আইন ধারা ৭৯',
    ],
    plainExplanation: {
      en: 'Prohibits operating private tutorial schools, coaching centers, private hospitals/clinics, or paramedical institutes in any Pourashava area without Pourashava registration and annual fee renewal.',
      bn: 'ধারা ৭৯ অনুযায়ী পৌরসভার নিবন্ধন ও প্রতি বছর নির্ধারিত ফিতে নবায়ন ছাড়া পৌর এলাকায় কোনো বেসরকারি টিউটোরিয়াল স্কুল, কোচিং সেন্টার, প্রাইভেট হাসপাতাল, ক্লিনিক বা প্যারামেডিক্যাল ইনস্টিটিউট পরিচালনা করা যাবে না।',
    },
    caution: {
      en: 'Operating without s.79 registration triggers municipal offences under s.80/s.108–109.',
      bn: 'নিবন্ধন ছাড়া চালালে ধারা ৮০ অনুযায়ী শাস্তিযোগ্য অপরাধ হয়।',
    },
    modelDigest: {
      coreRuleBn: 'পৌরসভা আইন ধারা ৭৯: পৌরসভার নিবন্ধন ও বার্ষিক নবায়ন ছাড়া পৌর এলাকায় প্রাইভেট হাসপাতাল/ক্লিনিক, ডায়াগনস্টিক বা কোচিং সেন্টার চালানো নিষিদ্ধ।',
      coreRuleEn: 'Pourashava Act 2009 s.79: Bars operating private hospitals, clinics, coaching centers, or paramedical institutes in a Pourashava without registration and annual renewal.',
      appliesWhen: 'মফস্বল বা জেলা শহরে প্রাইভেট ক্লিনিক, ডায়াগনস্টিক বা কোচিং সেন্টারের পৌর লাইসেন্স লাগবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন এলাকা (ধারা ১১২ সিটি কর্পোরেশন আইন)।',
      forum: 'পৌরসভা / সিভিল সার্জন / মোবাইল কোর্ট',
    },
    relatedProvisions: ['pouro-124', 'cc-112'],
  },
  {
    id: 'pouro-98',
    actId: 'act_pourashava_2009',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 98',
    title: {
      en: 'Pourashava Taxation & Holding Tax Power Subject to Prior Government Approval',
      bn: 'সরকারের পূর্বানুমোদনে পৌরসভার তৃতীয় তফসিলভুক্ত কর, হোল্ডিং ট্যাক্স ও ফি আরোপ',
    },
    keywords: [
      'pourashava holding tax approval', 'municipal tax section 98',
      'পৌর হোল্ডিং ট্যাক্স আরোপ', 'পৌরসভা আইন ধারা ৯৮',
    ],
    plainExplanation: {
      en: 'Empowers Pourashavas to levy Schedule 3 taxes, sub-taxes, rates, tolls, and fees strictly with prior Government approval, and requires fresh Government sanction for any new tax.',
      bn: 'ধারা ৯৮ অনুযায়ী পৌরসভা কেবল সরকারের পূর্বানুমোদনে তৃতীয় তফসিলের কর (হোল্ডিং ট্যাক্স ইত্যাদি), রেইট, টোল ও ফি আরোপ করতে পারবে এবং নতুন যেকোনো করের ক্ষেত্রেও সরকারের অনুমোদন বাধ্যতামূলক।',
    },
    caution: {
      en: 'Unapproved taxes or inflated property assessments can be challenged before the Mayor & Standing Committee under s.104.',
      bn: 'অননুমোদিত কর বা অতিরিক্ত মূল্যায়নের বিরুদ্ধে ধারা ১০৪-এ মেয়র বরাবর আপত্তি জানানো যায়।',
    },
    modelDigest: {
      coreRuleBn: 'পৌরসভা আইন ধারা ৯৮: পৌরসভা সরকারের পূর্বানুমোদনে তৃতীয় তফসিল অনুযায়ী পৌর কর/হোল্ডিং ট্যাক্স ও ফি আরোপ করতে পারে; নতুন করের জন্যও সরকারি অনুমতি আবশ্যক।',
      coreRuleEn: 'Pourashava Act 2009 s.98: Pourashava may levy Schedule 3 taxes, rates, tolls, and fees only with prior Government approval.',
      appliesWhen: 'পৌরসভা হোল্ডিং ট্যাক্স বা নতুন পৌর ফি আরোপ করার আইনি শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন বা ইউনিয়ন পরিষদ।',
      forum: 'পৌরসভা / স্থানীয় সরকার বিভাগ',
    },
    relatedProvisions: ['pouro-104', 'cc-82'],
  },
  {
    id: 'pouro-104',
    actId: 'act_pourashava_2009',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 104',
    title: {
      en: 'Objection to Mayor & Standing Committee Against Pourashava Tax Valuation/Assessment',
      bn: 'পৌরসভার কর নির্ধারণ বা হোল্ডিং মূল্যায়নের বিরুদ্ধে মেয়রের নিকট আপত্তি ও শুনানি',
    },
    keywords: [
      'pourashava holding tax objection mayor', 'municipality tax assessment appeal 104',
      'পৌর কর মূল্যায়ন আপত্তি মেয়র', 'পৌরসভা আইন ধারা ১০৪',
    ],
    plainExplanation: {
      en: 'Allows any aggrieved resident to file an objection to the Mayor within prescribed time challenging any Pourashava tax, fee, or property valuation; the Mayor refers it to the relevant Standing Committee, which decides swiftly after due hearing.',
      bn: 'ধারা ১০৪ অনুযায়ী পৌরসভার ধার্য করা কোনো কর, ফি বা বাড়ি-জমির মূল্যায়ন সম্পর্কে আপত্তি থাকলে নির্ধারিত সময়ের মধ্যে মেয়রের নিকট আবেদন করা যাবে; মেয়র বিষয়টি স্থায়ী কমিটিতে পাঠাবেন এবং কমিটি শুনানি গ্রহণ করে সিদ্ধান্ত দেবেন।',
    },
    caution: {
      en: 'Obtain a dated filing receipt when submitting valuation objections under s.104.',
      bn: 'মেয়রের দপ্তরে আপত্তি জমা দিয়ে অবশ্যই রিসিভ কপি ও তারিখ সংরক্ষণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'পৌরসভা আইন ধারা ১০৪: পৌর কর বা সম্পত্তি মূল্যায়নের বিরুদ্ধে মেয়র বরাবর আপত্তি করলে সংশ্লিষ্ট স্থায়ী কমিটি শুনানি নিয়ে দ্রুত সিদ্ধান্ত দেবেন।',
      coreRuleEn: 'Pourashava Act 2009 s.104: Tax valuation or liability objections go to the Mayor, who refers them to the Standing Committee for hearing and speedy decision.',
      appliesWhen: 'পৌরসভা এলাকায় হোল্ডিং ট্যাক্স বা পৌর কর বেশি ধার্য করলে কোথায় আপত্তি জানাবেন।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন (ধারা ৮৮) বা ইউনিয়ন পরিষদ (ধারা ৬৯)।',
      forum: 'পৌর মেয়র ও সংশ্লিষ্ট স্থায়ী কমিটি / নির্ধারিত আপিল কর্তৃপক্ষ (ধারা ১১৮)',
    },
    relatedProvisions: ['pouro-98', 'pouro-118'],
  },
  {
    id: 'pouro-118',
    actId: 'act_pourashava_2009',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 118',
    title: {
      en: 'Statutory Appeal Against Orders of Pourashava or Mayor',
      bn: 'পৌরসভা বা পৌর মেয়রের আদেশের বিরুদ্ধে নির্ধারিত কর্তৃপক্ষের নিকট আপিল',
    },
    keywords: [
      'appeal against pourashava mayor order', 'pourashava act section 118',
      'পৌরসভা বা মেয়রের আদেশের আপিল', 'পৌরসভা আইন ধারা ১১৮',
    ],
    plainExplanation: {
      en: 'Grants any person aggrieved by an order of a Pourashava or its Mayor under the Act, rules, or by-laws the right to appeal to the prescribed authority (Commissioner / Govt); ordinary civil suits against appellate orders are barred (saving Art.102 Constitutional Writ).',
      bn: 'ধারা ১১৮ অনুযায়ী পৌরসভা বা মেয়রের কোনো আদেশে সংক্ষুব্ধ ব্যক্তি নির্ধারিত আপিল কর্তৃপক্ষের নিকট আপিল করতে পারবেন; আপিল আদেশের বিরুদ্ধে সাধারণ দেওয়ানি আদালতে মামলা চলে না (তবে হাইকোর্টে রিট খোলা থাকে)।',
    },
    caution: {
      en: 'For jurisdictional errors or breach of natural justice, Constitutional Writ under Art.102 remains available.',
      bn: 'এখতিয়ার বহির্ভূত বা ন্যায়বিচার পরিপন্থী আদেশে সংবিধানের ১০২ অনুচ্ছেদে হাইকোর্টে রিট করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'পৌরসভা আইন ধারা ১১৮: পৌরসভা বা মেয়রের আদেশে সংক্ষুব্ধ ব্যক্তি নির্ধারিত কর্তৃপক্ষের নিকট আপিল করতে পারেন; সাধারণ আদালতে প্রশ্ন তোলা যায় না (রিট ব্যতীত)।',
      coreRuleEn: 'Pourashava Act 2009 s.118: Aggrieved persons may appeal orders of Pourashava or Mayor to the prescribed authority; Civil Court challenge barred (saving Writ).',
      appliesWhen: 'পৌরসভা বা মেয়র লাইসেন্স বাতিল বা কোনো বিরূপ আদেশ দিলে কোথায় আপিল করবেন।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন আদেশ (ধারা ১১৬ সিটি কর্পোরেশন আইন)।',
      forum: 'নির্ধারিত আপিল কর্তৃপক্ষ (ডিভিশনাল কমিশনার/সরকার) / হাইকোর্ট (রিট)',
    },
    relatedProvisions: ['pouro-104', 'pouro-124', 'constitution-102'],
  },
  {
    id: 'pouro-124',
    actId: 'act_pourashava_2009',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 124',
    title: {
      en: 'Written Requirement & Authorized Officer Signature on All Pourashava Licenses & Approvals',
      bn: 'পৌরসভার সকল লাইসেন্স ও অনুমোদন লিখিত ও মেয়র কর্তৃক ক্ষমতাপ্রাপ্ত কর্মকর্তার স্বাক্ষরযুক্ত হতে হবে',
    },
    keywords: [
      'pourashava written license signature', 'municipality trade license validity 124',
      'পৌরসভা ট্রেড লাইসেন্স লিখিত', 'পৌরসভা আইন ধারা ১২৪',
    ],
    plainExplanation: {
      en: 'Requires that any permission or approval from a Pourashava must be issued in writing, and all Pourashava licenses/approvals must be signed by an officer authorized by the Mayor.',
      bn: 'ধারা ১২৪ অনুযায়ী পৌরসভার যেকোনো অনুমতি বা অনুমোদন লিখিত হতে হবে এবং সকল লাইসেন্স ও অনুমোদন মেয়র কর্তৃক অনুমোদিত ও ক্ষমতাপ্রাপ্ত কর্মকর্তার স্বাক্ষরে ইস্যু হতে হবে।',
    },
    caution: {
      en: 'Verbal clearances from municipal staff provide zero legal protection during inspections or renewal.',
      bn: 'মৌখিক অনুমতি আইনিভাবে বৈধ নয়; অবশ্যই স্বাক্ষরিত লিখিত সনদ গ্রহণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'পৌরসভা আইন ধারা ১২৪: পৌরসভার সকল অনুমতি লিখিত হতে হবে এবং সকল লাইসেন্স মেয়রের অনুমোদিত কর্মকর্তার স্বাক্ষরযুক্ত হতে হবে।',
      coreRuleEn: 'Pourashava Act 2009 s.124: Pourashava approvals must be in writing, and all licenses must be signed by an officer duly authorized by the Mayor.',
      appliesWhen: 'পৌরসভার ট্রেড লাইসেন্স বা অনুমোদনের আইনি বৈধতা ও স্বাক্ষর-শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'ইউনিয়ন পরিষদ (ধারা ১০৩ ইউপি আইন)।',
      forum: 'পৌরসভা',
    },
    relatedProvisions: ['pouro-79', 'pouro-53'],
  },

  // ======================== 3. Public Service Act, 2018 ========================
  {
    id: 'psa-25',
    actId: 'act_public_service_2018',
    categories: ['rights', 'work'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 25',
    title: {
      en: 'Mandatory Timely Delivery of Public Services & Written Reasons for Rejection (Misconduct If Breached)',
      bn: 'নির্ধারিত সময়ে সরকারি সেবা প্রদান ও সেবা না-মঞ্জুর হলে কারণ জানানোর বাধ্যবাধকতা (অমান্যে অসদাচরণ)',
    },
    keywords: [
      'timely public service delivery government employee', 'public service act section 25',
      'নির্ধারিত সময়ে সরকারি সেবা না দিলে', 'সরকারি অফিস হয়রানি আইন', 'সরকারি চাকরি আইন ধারা ২৫',
    ],
    plainExplanation: {
      en: 'Legally obligates government servants to deliver applied civic services or decide applications within prescribed (or reasonable) time, and to inform the applicant of the reasons if refused or delayed. Intentional/habitual violation constitutes statutory misconduct or inefficiency by the civil servant.',
      bn: 'ধারা ২৫ অনুযায়ী কোনো নাগরিক সরকারি সেবা বা কাজের আবেদন করলে নির্ধারিত সময়ে (বা যৌক্তিক সময়ে) নিষ্পত্তি করতে হবে এবং প্রত্যাখ্যান বা বিলম্ব হলে তার কারণ আবেদনকারীকে জানাতে হবে; কোনো কর্মচারী ইচ্ছাকৃত বা অভ্যাসগতভাবে লঙ্ঘন করলে তা অসদাচরণ/অদক্ষতা বলে গণ্য হবে।',
    },
    caution: {
      en: 'Aggrieved applicants can pursue departmental grievance/remedy under s.26 or appeal to the supervisory controlling officer.',
      bn: 'সেবা বঞ্চিত হলে নাগরিক ধারা ২৬-এ প্রতিকার বা ঊর্ধ্বতন কর্তৃপক্ষের কাছে অভিযোগ ও RTI আইন ব্যবহার করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ২০১৮ ধারা ২৫: সরকারি কর্মচারীকে নির্ধারিত/যৌক্তিক সময়ে নাগরিক সেবা দিতে হবে ও না দিলে কারণ জানাতে হবে; ইচ্ছাকৃত/অভ্যাসগত গাফিলতি চাকরিবিধিতে অসদাচরণ।',
      coreRuleEn: 'Public Service Act 2018 s.25: Requires public servants to deliver requested services within prescribed/reasonable time and inform reasons for refusal; intentional breach is misconduct.',
      appliesWhen: 'সরকারি অফিসে ফাইল আটকে রাখলে বা নির্ধারিত সময়ে নাগরিক সেবা না দিলে কী আইনি প্রতিকার আছে জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের গ্রাহক সেবা।',
      forum: 'সংশ্লিষ্ট অফিস প্রধান / মন্ত্রণালয় / নাগরিক অভিযোগ প্রতিকার ব্যবস্থা (GRS)',
    },
    relatedProvisions: ['psa-31', 'rti-7'],
  },
  {
    id: 'psa-31',
    actId: 'act_public_service_2018',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 31',
    title: {
      en: 'Departmental Disciplinary Proceedings, Appeals & Review for Government Servants',
      bn: 'সরকারি কর্মচারীর বিরুদ্ধে বিভাগীয় কার্যধারা, আপিল ও পুনর্বিবেচনা',
    },
    keywords: [
      'departmental inquiry public servant bangladesh', 'public service act section 31',
      'সরকারি কর্মচারী বিভাগীয় মামলা', 'সরকারি চাকরি আইন ধারা ৩১',
    ],
    plainExplanation: {
      en: 'Authorizes the Government or appointing authority to initiate and conduct departmental proceedings against a public servant in accordance with rules, alongside appeal, review, and revision safeguards.',
      bn: 'ধারা ৩১ অনুযায়ী সরকার বা নিয়োগকারী কর্তৃপক্ষ প্রচলিত বিধিমালা (যেমন শৃঙ্খলা ও আপিল বিধিমালা) অনুসরণ করে কোনো সরকারি কর্মচারীর বিরুদ্ধে বিভাগীয় কার্যধারা শুরু, আপিল, রিভিউ ও রিভিশন পরিচালনা করতে পারবেন।',
    },
    caution: {
      en: 'After final departmental appeal/review, dismissed or aggrieved civil servants must apply to the Administrative Tribunal within 6 months under AT Act 1980 s.4 (not Civil or Labour Court).',
      bn: 'বিভাগীয় আপিল নিষ্পত্তির পর বা ২ মাস অপেক্ষার পর সরকারি কর্মচারীকে সাধারণ আদালতে নয় বরং ৬ মাসের মধ্যে প্রশাসনিক ট্রাইব্যুনালে মামলা করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৩১: নিয়োগকারী কর্তৃপক্ষ প্রচলিত বিধি মেনে সরকারি কর্মচারীর বিরুদ্ধে বিভাগীয় মামলা চালাতে পারবে এবং কর্মচারীর আপিল ও রিভিউয়ের অধিকার সংরক্ষিত।',
      coreRuleEn: 'Public Service Act 2018 s.31: Governs initiation of departmental proceedings against public servants under applicable discipline rules along with appeal and review procedures.',
      appliesWhen: 'সরকারি কর্মচারীর বিরুদ্ধে বিভাগীয় মামলা বা শৃঙ্খলামূলক কার্যধারার ভিত্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি বা এনজিও চাকরির শৃঙ্খলা (বাংলাদেশ শ্রম আইন ২০০৬)।',
      forum: 'বিভাগীয় কর্তৃপক্ষ / আপিল কর্তৃপক্ষ / প্রশাসনিক ট্রাইব্যুনাল',
    },
    relatedProvisions: ['psa-32', 'psa-34', 'admin-trib-4'],
  },
  {
    id: 'psa-32',
    actId: 'act_public_service_2018',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 32',
    title: {
      en: 'Minor vs Major Penalties for Public Servants (Censure to Removal/Dismissal)',
      bn: 'সরকারি কর্মচারীর বিভাগীয় মামলায় লঘু দণ্ড ও গুরুদণ্ডসমূহ (তিরস্কার থেকে বাধ্যতামূলক অবসর ও বরখাস্ত)',
    },
    keywords: [
      'major minor penalties public servant bangladesh', 'compulsory retirement removal dismissal govt job',
      'সরকারি চাকরি লঘুদণ্ড গুরুদণ্ড', 'বাধ্যতামূলক অবসর ও বরখাস্ত পার্থক্য', 'সরকারি চাকরি আইন ধারা ৩২',
    ],
    plainExplanation: {
      en: 'Classifies disciplinary punishments: Minor Penalties — (1) censure, (2) withholding promotion/increment for fixed term, (3) lowering in pay scale, (4) financial recovery for govt loss; Major Penalties — (1) demotion to lower post/scale, (2) compulsory retirement, (3) removal from service (no bar on future employment), and (4) dismissal from service (bars future govt employment under s.38).',
      bn: 'ধারা ৩২ অনুযায়ী লঘু দণ্ডসমূহ: তিরস্কার, নির্দিষ্ট মেয়াদে পদোন্নতি/ইনক্রিমেন্ট স্থগিত, নিম্ন ধাপে অবনমন ও সরকারি ক্ষতির অর্থ আদায়; আর গুরু দণ্ডসমূহ: নিম্ন পদে অবনমন, বাধ্যতামূলক অবসর, অপসারণ (ভবিষ্যৎ সরকারি চাকরিতে বাধা নয়) ও বরখাস্ত (ভবিষ্যৎ চাকরিতে অযোগ্য)।',
    },
    caution: {
      en: 'Imposing any Major Penalty generally mandates full formal show-cause, formal inquiry, and personal hearing under Discipline & Appeal Rules before final order.',
      bn: 'গুরুদণ্ড দেওয়ার আগে আনুষ্ঠানিক তদন্ত, দ্বিতীয় কারণ দর্শানো নোটিশ ও ব্যক্তিগত শুনানি অনুসরণ করা বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৩২: লঘু দণ্ডে তিরস্কার/ইনক্রিমেন্ট স্থগিত/ক্ষতি আদায় এবং গুরু দণ্ডে নিম্নপদে নামানো, বাধ্যতামূলক অবসর, অপসারণ বা বরখাস্ত (যা ধারা ৩৮-এ পুনঃনিয়োগে অযোগ্য) আরোপ করা যায়।',
      coreRuleEn: 'Public Service Act 2018 s.32: Sets Minor (censure, pay/promotion stop, recovery) and Major penalties (demotion, compulsory retirement, removal, dismissal barring future govt re-employment).',
      appliesWhen: 'সরকারি চাকরিতে গুরুদণ্ড বনাম লঘুদণ্ড এবং অপসারণ বনাম বরখাস্তের পার্থক্য জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের অসদাচরণ দণ্ড (শ্রম আইন ধারা ২৩)।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ / বিভাগীয় আপিল (ধারা ৩৪) / প্রশাসনিক ট্রাইব্যুনাল',
    },
    relatedProvisions: ['psa-34', 'psa-39', 'admin-trib-4'],
  },
  {
    id: 'psa-34',
    actId: 'act_public_service_2018',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 34',
    title: {
      en: 'Departmental Appeal Against Disciplinary Penalty Orders (Review Under s.36 If President Order)',
      bn: 'বিভাগীয় দণ্ডাদেশের বিরুদ্ধে আপিল (রাষ্ট্রপতির আদেশ হলে পুনর্বিবেচনা / রিভিউ)',
    },
    keywords: [
      'appeal departmental punishment govt servant', 'public service act section 34',
      'বিভাগীয় শাস্তির বিরুদ্ধে আপিল', 'সরকারি চাকরি আইন ধারা ৩৪',
    ],
    plainExplanation: {
      en: 'Grants any public servant aggrieved by a penalty order under s.32 the statutory right to appeal to the designated appellate authority (which may confirm, cancel, or modify the order); President’s orders are not appealable under s.35 but open to review under s.36.',
      bn: 'ধারা ৩৪ অনুযায়ী ধারা ৩২-এর অধীন প্রদত্ত দণ্ডাদেশে সংক্ষুব্ধ সরকারি কর্মচারী নির্ধারিত আপিল কর্তৃপক্ষের কাছে আপিল করতে পারবেন (ধারা ৩৫ অনুযায়ী রাষ্ট্রপতির আদেশে আপিল না চললেও ধারা ৩৬-এ রিভিউ করা যায়)।',
    },
    caution: {
      en: 'Remember Administrative Tribunals Act s.4(2): prior departmental appeal/review is a strict prerequisite before filing in the Administrative Tribunal.',
      bn: 'প্রশাসনিক ট্রাইব্যুনালে যাওয়ার আগে ধারা ৩৪ অনুযায়ী বিভাগীয় আপিল/রিভিউ করা আইনি বাধ্যবাধকতা (যার ফলাফল না এলে ২ মাস পর ট্রাইব্যুনালে যাওয়া যায়)।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৩৪: ধারা ৩২-এর শাস্তির বিরুদ্ধে ক্ষমতাপ্রাপ্ত কর্তৃপক্ষের নিকট আপিল করা যায়; রাষ্ট্রপতির আদেশ হলে ধারা ৩৬-এ পুনর্বিবেচনা (Review) চাওয়া যায়।',
      coreRuleEn: 'Public Service Act 2018 s.34: Public servants penalized under s.32 may appeal to the empowered appellate authority (or seek s.36 Review against President orders).',
      appliesWhen: 'সরকারি চাকরিতে শাস্তির আদেশের বিরুদ্ধে বিভাগীয় আপিলের অধিকার ও ট্রাইব্যুনালের পূর্ব-শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'সুপ্রিম কোর্টের বিচারক বা সাংবিধানিক পদাধিকারীদের অপসারণ।',
      forum: 'বিভাগীয় আপিল কর্তৃপক্ষ -> প্রশাসনিক ট্রাইব্যুনাল (ধারা ৪ AT Act)',
    },
    relatedProvisions: ['psa-32', 'admin-trib-4', 'admin-trib-6'],
  },
  {
    id: 'psa-39',
    actId: 'act_public_service_2018',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 39',
    title: {
      en: 'Suspension Pending Departmental/Criminal Case & Mandatory Revocation on Acquittal',
      bn: 'সাময়িক বরখাস্ত (Suspension) — খালাস বা অব্যাহতি পেলে বরখাস্ত আদেশ প্রত্যাহার বাধ্যতামূলক',
    },
    keywords: [
      'suspension government employee bangladesh', 'acquitted civil servant revoke suspension 39',
      'সরকারি কর্মচারী সাময়িক বরখাস্ত সাসপেনশন', 'খালাস পেলে সাময়িক বরখাস্ত প্রত্যাহার', 'সরকারি চাকরি আইন ধারা ৩৯',
    ],
    plainExplanation: {
      en: 'Allows the authority to suspend a public servant (or send on admissible leave) pending departmental inquiry, or from the date of jail detention/arrest/chargesheet acceptance in a criminal case. Under s.39(3), upon acquittal or discharge, the authority MUST revoke the suspension order.',
      bn: 'ধারা ৩৯ অনুযায়ী বিভাগীয় তদন্ত বা ফৌজদারি মামলায় আটক/গ্রেপ্তার/চার্জশিট গ্রহণের কারণে সরকারি কর্মচারীকে সাময়িক বরখাস্ত (বা প্রাপ্য ছুটিতে প্রেরণ) করা যায়; তবে অভিযোগ থেকে অব্যাহতি বা খালাস পেলে সাময়িক বরখাস্ত আদেশ অবশ্যই প্রত্যাহার করতে হবে।',
    },
    caution: {
      en: 'During suspension, a civil servant remains entitled to statutory subsistence allowance (খোরপোশ ভাতা) under service rules.',
      bn: 'সাময়িক বরখাস্তকালীন সময়ে সরকারি কর্মচারী বিধি অনুযায়ী খোরপোশ ভাতা ও প্রাপ্য অধিকার বজায় রাখেন।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৩৯: বিভাগীয় তদন্ত বা ফৌজদারি চার্জশিট/আটকে সাময়িক বরখাস্ত করা যায়; তবে অভিযোগ থেকে অব্যাহতি বা খালাস পেলে সাময়িক বরখাস্ত আদেশ প্রত্যাহার বাধ্যতামূলক।',
      coreRuleEn: 'Public Service Act 2018 s.39: Permits suspension during departmental inquiry or upon arrest/detention/chargesheet; s.39(3) mandates revoking suspension upon discharge or acquittal.',
      appliesWhen: 'সরকারি কর্মচারীকে সাময়িক বরখাস্ত (Suspend) করার শর্ত ও মামলা থেকে খালাস পেলে পুনর্বহাল জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি কারখানার ৭-দিনের সাময়িক বরখাস্ত (শ্রম আইন ধারা ২৩)।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ / প্রশাসনিক ট্রাইব্যুনাল',
    },
    relatedProvisions: ['psa-41', 'psa-31', 'admin-trib-4'],
  },
  {
    id: 'psa-41',
    actId: 'act_public_service_2018',
    categories: ['work', 'rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 41',
    title: {
      en: 'Pre-Chargesheet Arrest Prior Approval in Duty-Related Criminal Cases & Parallel Departmental Action',
      bn: 'দায়িত্ব পালন সংক্রান্ত ফৌজদারি মামলায় চার্জশিট গৃহীত হওয়ার পূর্বে সরকারি কর্মচারীকে গ্রেপ্তারে পূর্বানুমতি',
    },
    keywords: [
      'arrest government employee prior permission 41', 'public service act section 41',
      'সরকারি কর্মচারী গ্রেপ্তারে পূর্বানুমতি', 'চার্জশিট আগে গ্রেপ্তার ধারা ৪১',
    ],
    plainExplanation: {
      en: 'Under s.41(1), before a court accepts the chargesheet in a criminal case connected with performance of official duties, arresting a public servant requires prior approval of Government or appointing authority. Pending criminal trials do NOT bar parallel departmental proceedings (s.41(2)).',
      bn: 'ধারা ৪১ অনুযায়ী দায়িত্ব পালনের সাথে সম্পর্কিত ফৌজদারি মামলায় আদালত চার্জশিট গ্রহণের আগে কোনো সরকারি কর্মচারীকে গ্রেপ্তার করতে হলে সরকার বা নিয়োগকারী কর্তৃপক্ষের পূর্বানুমতি নিতে হবে; তবে ফৌজদারি মামলা চলমান থাকলেও বিভাগীয় কার্যধারা চালাতে বাধা নেই।',
    },
    caution: {
      en: 'Note constitutional context: High Court Division earlier delivered rulings scrutinizing pre-arrest sanction under s.41(1) against equality/ACC powers — verify latest Appellate Division/amendment status for specific ACC cases.',
      bn: 'লক্ষ্য করুন: ধারা ৪১(১)-এর পূর্বানুমতি বিধান নিয়ে উচ্চ আদালতের সাংবিধানিক পর্যালোচনা ও দুদক মামলার বিশেষ বিবেচনা রয়েছে; ব্যক্তিগত/অ-দাপ্তরিক অপরাধে চার্জশিট-পূর্ব অনুমতি বা চার্জশিট পরবর্তীতে এই বাধা থাকে না।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৪১: দায়িত্ব পালনের সাথে যুক্ত ফৌজদারি মামলায় আদালত চার্জশিট গ্রহণের পূর্বে সরকারি কর্মচারীকে গ্রেপ্তারে পূর্বানুমতি প্রয়োজন, তবে পাশাপাশি বিভাগীয় মামলা চলতে বাধা নেই।',
      coreRuleEn: 'Public Service Act 2018 s.41: Pre-chargesheet arrest of a public servant in duty-related criminal cases requires appointing-authority approval; pending criminal cases do not bar departmental trials.',
      appliesWhen: 'সরকারি কর্মচারীর বিরুদ্ধে ফৌজদারি মামলা হলে গ্রেপ্তারের বিশেষ নিয়ম ও বিভাগীয় মামলার সম্পর্ক জানতে চাইলে।',
      doesNotApplyWhen: 'দায়িত্ব বহির্ভূত ব্যক্তিগত ফৌজদারি অপরাধ বা চার্জশিট আদালত কর্তৃক গৃহীত হওয়ার পরবর্তী ধাপ।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ / ম্যাজিস্ট্রেট বা দুদক আদালত',
    },
    relatedProvisions: ['psa-39', 'constitution-27', 'acc-17'],
  },
  {
    id: 'psa-43',
    actId: 'act_public_service_2018',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 43',
    title: {
      en: 'Normal Retirement Age of Public Servants (Age 59; Freedom Fighters Age 60)',
      bn: 'সরকারি কর্মচারীর স্বাভাবিক অবসরের বয়স ৫৯ বছর (মুক্তিযোদ্ধা কর্মচারীর ক্ষেত্রে ৬০ বছর)',
    },
    keywords: [
      'government job retirement age bangladesh 59 60', 'public service act section 43',
      'সরকারি চাকরিজীবীর অবসরের বয়স ৫৯', 'মুক্তিযোদ্ধা অবসর ৬০ বছর', 'সরকারি চাকরি আইন ধারা ৪৩',
    ],
    plainExplanation: {
      en: 'Fixes mandatory normal retirement age for public servants at completion of 59 years, and 60 years for Freedom Fighter civil servants (subject to certificate verification unless appointed under freedom fighter quota).',
      bn: 'ধারা ৪৩ অনুযায়ী একজন সরকারি কর্মচারী ৫৯ (ঊনষাট) বছর বয়স পূর্তিতে এবং মুক্তিযোদ্ধা সরকারি কর্মচারী ৬০ (ষাট) বছর বয়স পূর্তিতে অবসর গ্রহণ করবেন।',
    },
    caution: {
      en: 'Separate retirement-age rules apply to Supreme Court Judges (67), University teachers, and statutory/judicial officers.',
      bn: 'সুপ্রিম কোর্টের বিচারপতি, বিশ্ববিদ্যালয় শিক্ষক ও বিশেষ সংবিধিবদ্ধ পদের অবসরের বয়স পৃথক আইন/সংবিধান দ্বারা নির্ধারিত।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৪৩: সরকারি কর্মচারী ৫৯ বছর বয়সে এবং মুক্তিযোদ্ধা সরকারি কর্মচারী ৬০ বছর বয়সে স্বাভাবিক অবসর গ্রহণ করবেন।',
      coreRuleEn: 'Public Service Act 2018 s.43: Public servants retire upon completing 59 years of age (60 years for Freedom Fighter civil servants).',
      appliesWhen: 'সরকারি চাকরিজীবীদের স্বাভাবিক অবসরের বয়সসীমা (PRL শুরুর পূর্ব পর্যন্ত) জানতে চাইলে।',
      doesNotApplyWhen: 'সুপ্রিম কোর্টের বিচারপতি বা বেসরকারি চাকরিজীবী।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ / জনপ্রশাসন মন্ত্রণালয়',
    },
    relatedProvisions: ['psa-50', 'admin-trib-4'],
  },
  {
    id: 'psa-50',
    actId: 'act_public_service_2018',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 50',
    title: {
      en: 'Right to Timely Disposal of Government Pension & Retirement Benefits (Negligence Liability)',
      bn: 'সরকারি কর্মচারীর পেনশন ও অবসর সুবিধা দ্রুততম সময়ে নিষ্পত্তি বাধ্যতামূলক (বিলম্বে দায়িত্বে অবহেলা)',
    },
    keywords: [
      'government pension delay bangladesh section 50', 'public service retirement benefits timely',
      'পেনশন পেতে দেরি করলে আইন', 'সরকারি কর্মচারী অবসর সুবিধা ধারা ৫০',
    ],
    plainExplanation: {
      en: 'Mandates that applications and processing for retirement benefits and pensions MUST be completed as quickly as possible within prescribed time; failure without sufficient reasonable cause is treated as actionable dereliction of duty against responsible officials.',
      bn: 'ধারা ৫০ অনুযায়ী সরকারি কর্মচারীর অবসর সুবিধা ও পেনশন সংক্রান্ত আবেদন নির্ধারিত সময়ের মধ্যে যথাসম্ভব দ্রুত নিষ্পত্তি করতে হবে এবং পর্যাপ্ত কারণ ছাড়া বিলম্ব করলে তা সংশ্লিষ্ট দায়িত্বপ্রাপ্ত কর্মচারীর দায়িত্বে অবহেলা বলে গণ্য হবে।',
    },
    caution: {
      en: 'If pension/gratuity is unlawfully withheld past reasonable time after departmental appeal/notice, civil servants may petition the Administrative Tribunal (AT Act s.4) or High Court writ.',
      bn: 'অযৌক্তিকভাবে পেনশন আটকে রাখলে বিভাগীয় আবেদনের পর প্রশাসনিক ট্রাইব্যুনাল বা হাইকোর্টে প্রতিকার চাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৫০: সরকারি কর্মচারীর পেনশন ও অবসর সুবিধা নির্ধারিত সময়ে দ্রুত নিষ্পত্তি বাধ্যতামূলক; কারণ ছাড়া দেরি করা দায়ী কর্মকর্তার দায়িত্বে অবহেলা।',
      coreRuleEn: 'Public Service Act 2018 s.50: Mandates expeditious disposal of civil service pension/retirement applications; unjustified delay constitutes actionable dereliction of duty.',
      appliesWhen: 'অবসরের পর সরকারি পেনশন বা গ্র্যাচুইটি পেতে অহেতুক হয়রানি বা দেরি হলে আইনগত ভিত্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের প্রভিডেন্ট ফান্ড/গ্র্যাচুইটি (শ্রম আইন ধারা ১৩২)।',
      forum: 'হিসাবরক্ষণ অফিস / নিয়োগকারী কর্তৃপক্ষ / প্রশাসনিক ট্রাইব্যুনাল',
    },
    relatedProvisions: ['psa-43', 'admin-trib-4', 'constitution-21'],
  },

  // ======================== 4. Partnership Act, 1932 ========================
  {
    id: 'partner-4',
    actId: 'act_partnership_1932',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 4',
    title: {
      en: 'Legal Definition of Partnership, Partner & Firm (Business Profit Sharing & Mutual Agency)',
      bn: 'অংশীদারি ব্যবসা (Partnership), অংশীদার ও ফার্মের সংজ্ঞা',
    },
    keywords: [
      'partnership definition bangladesh', 'partnership act 1932 section 4',
      'অংশীদারি ব্যবসা কাকে বলে', 'পার্টনারশিপ আইন ধারা ৪',
    ],
    plainExplanation: {
      en: 'Defines "partnership" as the relation between persons who have agreed to share the profits of a business carried on by all or any of them acting for all; members are individually "partners" and collectively "a firm".',
      bn: 'ধারা ৪ অনুযায়ী সবার পক্ষ থেকে একজন বা সবার দ্বারা পরিচালিত ব্যবসার মুনাফা ভাগাভাগির চুক্তিবদ্ধ সম্পর্কই অংশীদারি ব্যবসা (Partnership), যার সদস্যগণ ব্যক্তিগতভাবে অংশীদার ও যৌথভাবে "ফার্ম"।',
    },
    caution: {
      en: 'Check Companies Act 1994 s.4: general partnerships cannot exceed 20 partners (10 for banking) without incorporating as a company.',
      bn: 'সাধারণ অংশীদারি ব্যবসায় সর্বোচ্চ ২০ জন সদস্য (ব্যাংকিং-এ ১০ জন) থাকতে পারেন; এর বেশি হলে কোম্পানি হিসেবে নিবন্ধন করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'অংশীদারিত্ব আইন ১৯৩২ ধারা ৪: সবার পক্ষ থেকে পরিচালিত ব্যবসার মুনাফা ভাগাভাগির চুক্তিবদ্ধ সম্পর্কই অংশীদারি বা পার্টনারশিপ ব্যবসা।',
      coreRuleEn: 'Partnership Act 1932 s.4: Defines partnership as the contractual relation between persons agreeing to share profits of a business carried on by all or any acting for all.',
      appliesWhen: 'পার্টনারশিপ বা অংশীদারি ব্যবসার আইনি ভিত্তি ও বৈশিষ্ট্য জানতে চাইলে।',
      doesNotApplyWhen: 'সীমিতদায় প্রাইভেট/পাবলিক কোম্পানি (কোম্পানি আইন ১৯৯৪) বা যৌথ মালিকানার শুধু জমি কেনা।',
      forum: 'আরজেএসসি (নিবন্ধন) / দেওয়ানি আদালত',
    },
    relatedProvisions: ['partner-25', 'partner-69', 'comp-5'],
  },
  {
    id: 'partner-14',
    actId: 'act_partnership_1932',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 14',
    title: {
      en: 'Property & Goodwill Belonging to the Partnership Firm',
      bn: 'অংশীদারি ফার্মের সম্পত্তি ও ব্যবসায়িক সুনাম (Goodwill)',
    },
    keywords: [
      'partnership firm property goodwill', 'assets bought with firm money section 14',
      'অংশীদারি ফার্মের সম্পত্তি ও সুনাম', 'পার্টনারশিপ আইন ধারা ১৪',
    ],
    plainExplanation: {
      en: 'Subject to partners’ contract, firm property includes all assets originally brought into stock, acquired by/for the firm in the course of business, and business goodwill — property bought with firm money is presumed to belong to the firm.',
      bn: 'ধারা ১৪ অনুযায়ী চুক্তিতে ভিন্ন কিছু না থাকলে মূলধন হিসেবে আনা সব সম্পদ, ফার্মের ব্যবসায় অর্জিত সম্পত্তি এবং ব্যবসার সুনাম (goodwill) ফার্মের যৌথ সম্পত্তি বলে গণ্য হবে।',
    },
    caution: {
      en: 'No single partner can exclusively appropriate firm assets or goodwill as personal property without settlement of firm accounts upon dissolution.',
      bn: 'কোনো একজন অংশীদার হিসাব-নিকাশ ও বিলুপ্তি ছাড়া ফার্মের সম্পত্তি ব্যক্তিগতভাবে দখল বা বিক্রি করতে পারেন না।',
    },
    modelDigest: {
      coreRuleBn: 'অংশীদারিত্ব আইন ধারা ১৪: মূলধন হিসেবে আনা, ফার্মের অর্থে কেনা সব সম্পদ এবং ব্যবসার সুনাম (goodwill) পুরো অংশীদারি ফার্মের যৌথ সম্পত্তি হিসেবে গণ্য হয়।',
      coreRuleEn: 'Partnership Act 1932 s.14: Firm property includes contributed stock, assets acquired with firm money or in business, and business goodwill (subject to contract).',
      appliesWhen: 'পার্টনারশিপ ব্যবসার টাকায় কেনা জমি, মালামাল বা সুনামের মালিকানা নিয়ে অংশীদারদের বিরোধে।',
      doesNotApplyWhen: 'কোম্পানির নিজস্ব পৃথক কর্পোরেট সম্পত্তি (কোম্পানি আইন ১৯৯৪)।',
      forum: 'দেওয়ানি আদালত / সালিস (চুক্তি থাকলে)',
    },
    relatedProvisions: ['partner-18', 'partner-44'],
  },
  {
    id: 'partner-18',
    actId: 'act_partnership_1932',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 18',
    title: {
      en: 'Every Partner Is an Agent of the Partnership Firm',
      bn: 'ব্যবসায়িক কাজে প্রত্যেক অংশীদার ফার্মের এজেন্ট হিসেবে গণ্য',
    },
    keywords: [
      'partner agent of firm', 'partnership implied authority 18',
      'অংশীদার ফার্মের এজেন্ট', 'পার্টনারশিপ আইন ধারা ১৮',
    ],
    plainExplanation: {
      en: 'Establishes the fundamental rule of mutual agency: subject to the Act, every partner is an agent of the firm for the purposes of the firm’s business, binding co-partners through usual business acts (s.19).',
      bn: 'ধারা ১৮ অনুযায়ী ব্যবসার স্বাভাবিক উদ্দেশ্যে প্রত্যেক অংশীদার পুরো ফার্মের আইনগত এজেন্ট — অর্থাৎ এক অংশীদারের স্বাভাবিক ব্যবসায়িক কাজ অন্য অংশীদারদের ওপরও বাধ্যকর হয়।',
    },
    caution: {
      en: 'Under s.19, implied authority excludes submitting disputes to arbitration, opening bank accounts in own name, or transferring firm land unless expressly authorized.',
      bn: 'তবে ধারা ১৯ অনুযায়ী বিশেষ ক্ষমতা ছাড়া কোনো অংশীদার একা জমি বিক্রি বা সালিস চুক্তি করতে পারেন না।',
    },
    modelDigest: {
      coreRuleBn: 'অংশীদারিত্ব আইন ধারা ১৮: ব্যবসার উদ্দেশ্যে প্রত্যেক অংশীদার পুরো ফার্মের এজেন্ট হিসেবে কাজ করেন এবং স্বাভাবিক ব্যবসায়িক লেনদেনে সব অংশীদারকে দায়বদ্ধ করেন।',
      coreRuleEn: 'Partnership Act 1932 s.18: Each partner is an agent of the firm for the business of the firm, creating mutual agency among partners.',
      appliesWhen: 'একজন পার্টনার অন্য পার্টনারদের অজান্তে বা পক্ষে ব্যবসায়িক চুক্তি করলে তা ফার্মের ওপর বর্তায় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'প্রাইভেট লিমিটেড কোম্পানির সাধারণ শেয়ারহোল্ডার যিনি পরিচালক নন।',
      forum: 'দেওয়ানি আদালত',
    },
    relatedProvisions: ['partner-25', 'contract-182'],
  },
  {
    id: 'partner-25',
    actId: 'act_partnership_1932',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 25',
    title: {
      en: 'Unlimited Joint and Several Liability of Every Partner for Firm Debts & Acts',
      bn: 'ফার্মের ঋণ ও কাজের জন্য প্রত্যেক অংশীদারের যৌথ ও পৃথক অসীম দায়',
    },
    keywords: [
      'unlimited liability of partners bangladesh', 'joint and several liability firm debts 25',
      'অংশীদারি ব্যবসায় অসীম দায়', 'পার্টনারশিপ ঋণ আদায়', 'পার্টনারশিপ আইন ধারা ২৫',
    ],
    plainExplanation: {
      en: 'Declares that every partner is liable jointly with all co-partners AND also severally (personally, without statutory limited-liability shield) for all acts and debts of the firm done while they are a partner.',
      bn: 'ধারা ২৫ অনুযায়ী পার্টনার থাকাকালীন ফার্মের কৃত সকল কাজ ও ঋণের জন্য প্রত্যেক অংশীদার অন্যান্য অংশীদারদের সাথে যৌথভাবে এবং এককভাবে (ব্যক্তিগত সম্পত্তি দিয়েও) সম্পূর্ণভাবে দায়ী থাকবেন।',
    },
    caution: {
      en: 'Unlike a Limited Company shareholder (Companies Act s.5/24), partners in an ordinary partnership carry unlimited personal liability.',
      bn: 'লিমিটেড কোম্পানির মতো অংশীদারদের দায় সীমিত নয়; ফার্মের ঋণ পরিশোধে ব্যক্তিগত সম্পত্তিও দায়ী হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'অংশীদারিত্ব আইন ধারা ২৫: অংশীদার থাকাকালীন ফার্মের সকল কাজ ও দেনার জন্য প্রত্যেক অংশীদার অন্যদের সাথে যৌথভাবে এবং ব্যক্তিগতভাবেও অসীম দায়ী থাকেন।',
      coreRuleEn: 'Partnership Act 1932 s.25: Every partner carries unlimited joint AND several personal liability for all acts and debts of the firm during their tenure.',
      appliesWhen: 'অংশীদারি ব্যবসা লোকসান বা ঋণগ্রস্ত হলে একজন পার্টনারকে কি পুরো ঋণের জন্য দায়ী করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'লিমিটেড লায়াবিলিটি কোম্পানি (কোম্পানি আইন ধারা ৫ ও ২৪)।',
      forum: 'দেওয়ানি আদালত / অর্থ ঋণ আদালত (ব্যাংক ঋণে)',
    },
    relatedProvisions: ['partner-18', 'partner-69', 'comp-24'],
  },
  {
    id: 'partner-42',
    actId: 'act_partnership_1932',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 42',
    title: {
      en: 'Dissolution of Partnership on Expiry of Term, Completion, Partner’s Death or Insolvency',
      bn: 'মেয়াদ শেষ, উদ্দেশ্য পূরণ, অংশীদারের মৃত্যু বা দেউলিয়াত্বে অংশীদারি ফার্মের বিলোপসাধন',
    },
    keywords: [
      'dissolution partnership death insolvency', 'partnership expires fixed term 42',
      'অংশীদার মারা গেলে ফার্ম বিলোপ', 'পার্টনারশিপ আইন ধারা ৪২',
    ],
    plainExplanation: {
      en: 'Subject to contract between partners, a partnership firm automatically dissolves upon expiry of fixed term, completion of the venture, death of a partner, or adjudication of a partner as insolvent.',
      bn: 'ধারা ৪২ অনুযায়ী অংশীদারদের চুক্তিতে ভিন্ন শর্ত না থাকলে নির্ধারিত মেয়াদ শেষে, নির্দিষ্ট কাজ সমাপ্ত হলে, কোনো অংশীদার মৃত্যুবরণ করলে অথবা দেউলিয়া ঘোষিত হলে ফার্ম বিলোপপ্রাপ্ত হবে।',
    },
    caution: {
      en: 'Drafting a written continuation clause in the Partnership Deed avoids abrupt dissolution upon a partner’s death.',
      bn: 'পার্টনারশিপ ডিডে লিখিত শর্ত রাখলে কোনো অংশীদারের মৃত্যুর পরও বাকি অংশীদাররা ব্যবসা চালিয়ে যেতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'অংশীদারিত্ব আইন ধারা ৪২: চুক্তিতে ভিন্ন শর্ত না থাকলে মেয়াদ শেষে, কাজ সমাপ্ত হলে, অংশীদার মারা গেলে বা দেউলিয়া হলে অংশীদারি ফার্মের বিলোপ ঘটে।',
      coreRuleEn: 'Partnership Act 1932 s.42: Subject to contract, a firm dissolves upon expiry of term, completion of undertaking, death of a partner, or partner insolvency.',
      appliesWhen: 'কোনো অংশীদার মারা গেলে বা দেউলিয়া হলে পার্টনারশিপ ব্যবসা চালু থাকে নাকি ভেঙে যায় জানতে চাইলে।',
      doesNotApplyWhen: 'চিরস্থায়ী উত্তরাধিকারবিশিষ্ট নিবন্ধিত কোম্পানি (কোম্পানি আইন ধারা ২৪)।',
      forum: 'দেওয়ানি আদালত / আরজেএসসি (পরিবর্তন বা বিলোপ নথিভুক্তি)',
    },
    relatedProvisions: ['partner-44', 'partner-69'],
  },
  {
    id: 'partner-44',
    actId: 'act_partnership_1932',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 44',
    title: {
      en: 'Dissolution of Partnership Firm by Civil Court (Breach, Misconduct, Loss or Deadlock)',
      bn: 'চুক্তি ভঙ্গ, অসদাচরণ, ক্রমাগত লোকসান বা অচলাবস্থায় আদালতের মাধ্যমে ফার্ম বিলোপ',
    },
    keywords: [
      'court dissolution partnership bangladesh', 'partner misconduct loss deadlock suit 44',
      'আদালতের মাধ্যমে পার্টনারশিপ বাতিল', 'পার্টনার প্রতারণা বিলোপ', 'পার্টনারশিপ আইন ধারা ৪৪',
    ],
    plainExplanation: {
      en: 'Allows any partner to sue for Court-ordered dissolution of the firm on grounds of co-partner’s unsound mind/permanent incapacity, prejudicial misconduct, persistent breach of partnership agreement making business impracticable, business only runnable at a loss, or just and equitable grounds.',
      bn: 'ধারা ৪৪ অনুযায়ী কোনো অংশীদারের অপ্রকৃতিস্থতা বা অক্ষমতা, ব্যবসার ক্ষতিকর অসদাচরণ, ইচ্ছাকৃত চুক্তি ভঙ্গ ও অচলাবস্থা, লোকসান ছাড়া ব্যবসা চালানো অসম্ভব হওয়া কিংবা ন্যায়সংগত কারণে যেকোনো অংশীদার আদালতে ফার্ম বিলোপের মামলা করতে পারেন।',
    },
    caution: {
      en: 'Even if the firm is UNREGISTERED, s.69(3)(a) explicitly preserves every partner’s right to sue for dissolution and accounts under s.44.',
      bn: 'ফার্ম নিবন্ধিত না হলেও ধারা ৬৯(৩)(ক) অনুযায়ী ধারা ৪৪-এর অধীন ফার্ম বিলোপ ও হিসাব নিকাশের মামলা দায়ের করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'অংশীদারিত্ব আইন ধারা ৪৪: অংশীদারের অসদাচরণ, চুক্তি ভঙ্গ, ক্রমাগত লোকসান বা ন্যায়সংগত কারণে যেকোনো অংশীদার দেওয়ানি আদালতে ফার্ম বিলোপের মামলা করতে পারেন।',
      coreRuleEn: 'Partnership Act 1932 s.44: Partner may sue for Court dissolution for co-partner’s incapacity, prejudicial misconduct, persistent breach, continuous loss, or just & equitable grounds.',
      appliesWhen: 'পার্টনার হিসাব না দিলে, বিশ্বাস ভঙ্গ করলে বা অচলাবস্থা হলে আদালতের মাধ্যমে ব্যবসা ভেঙে হিসাব নিতে চাইলে।',
      doesNotApplyWhen: 'কোম্পানি অবলুপ্তি (কোম্পানি আইন ধারা ২৪১ হাইকোর্টে)।',
      forum: 'দেওয়ানি আদালত (অনিবন্ধিত ফার্মও ধারা ৬৯(৩)-এ মামলা করতে পারে)',
    },
    relatedProvisions: ['partner-69', 'partner-42'],
  },
  {
    id: 'partner-69',
    actId: 'act_partnership_1932',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 69',
    title: {
      en: 'Severe Bar on Unregistered Partnership Firms Filing Civil Suits (Save Dissolution & Accounts)',
      bn: 'অনিবন্ধিত পার্টনারশিপ ফার্ম চুক্তিভিত্তিক মামলা করতে পারবে না — কেবল বিলোপ ও হিসাবের মামলা ব্যতীত',
    },
    keywords: [
      'unregistered partnership cannot sue section 69', 'register partnership firm rjsc bangladesh',
      'অনিবন্ধিত পার্টনারশিপ মামলা করতে পারে না', 'পার্টনারশিপ রেজিস্ট্রেশন না করলে', 'পার্টনারশিপ আইন ধারা ৬৯',
    ],
    plainExplanation: {
      en: 'Bars any partner or unregistered partnership firm from filing a civil suit (or set-off >100 BDT) to enforce contractual or Act rights against co-partners or third parties UNLESS the firm is registered with RJSC and the suing partner’s name appears in the Register of Firms. Exception s.69(3)(a): suing for dissolution of a firm or accounts/property of a dissolved firm is NOT barred.',
      bn: 'ধারা ৬৯ অনুযায়ী পার্টনারশিপ ফার্ম RJSC-তে নিবন্ধিত না হলে কোনো অংশীদার অন্য অংশীদারের বিরুদ্ধে বা ফার্ম তৃতীয় পক্ষের বিরুদ্ধে চুক্তিগত পাওনা আদায়ের মামলা (১০০ টাকার বেশি) করতে পারবে না। ব্যতিক্রম: ফার্ম বিলোপ (dissolution) বা বিলুপ্ত ফার্মের হিসাব/সম্পত্তি আদায়ের মামলা নিবন্ধন ছাড়াও করা যাবে।',
    },
    caution: {
      en: 'Mandatory practical tip: simply executing a Stamp-paper Partnership Deed before a Notary is NOT RJSC registration; register the firm at RJSC under s.58 to sue defaulting clients/vendors.',
      bn: 'শুধু স্ট্যাম্পে নোটারি করা পার্টনারশিপ ডিড যথেষ্ট নয়; তৃতীয় পক্ষের বিরুদ্ধে পাওনার মামলা করতে হলে ধারা ৫৮ অনুযায়ী RJSC থেকে নিবন্ধন নিতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'অংশীদারিত্ব আইন ধারা ৬৯: RJSC-তে নিবন্ধিত না হলে অংশীদারি ফার্ম বা অংশীদার চুক্তিগত পাওনা আদায়ের মামলা করতে পারবে না; কেবল ফার্ম বিলোপ ও বিলুপ্ত ফার্মের হিসাবের মামলা করা যাবে।',
      coreRuleEn: 'Partnership Act 1932 s.69: Unregistered firms/partners cannot sue third parties or co-partners on contracts, EXCEPT suits for firm dissolution or accounts of a dissolved firm.',
      appliesWhen: 'নোটারি বা স্ট্যাম্পে করা অনিবন্ধিত পার্টনারশিপ ব্যবসা আদালতে বকেয়া টাকা বা অংশীদারের বিরুদ্ধে মামলা করতে পারবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'চুরি/প্রতারণার ফৌজদারি মামলা বা ফার্ম বিলোপ ও হিসাবের মামলা (উপ-ধারা ৩)।',
      forum: 'আরজেএসসি (নিবন্ধন) / দেওয়ানি আদালত',
    },
    relatedProvisions: ['partner-44', 'partner-4'],
  },

  // ======================== 5. National Human Rights Commission Act, 2026 ========================
  {
    id: 'nhrc-13',
    actId: 'act_nhrc_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 13',
    title: {
      en: 'NHRC Powers: Detention/Custody Inspection, Vulnerable Groups Protection & Suo Motu Inquiries (2026)',
      bn: 'মানবাধিকার কমিশনের ক্ষমতা: হাজত/আটককেন্দ্র পরিদর্শন, স্বপ্রণোদিত তদন্ত, মধ্যস্থতা ও ক্ষতিপূরণ আদায়',
    },
    keywords: [
      'nhrc bangladesh functions inspection custody', 'human rights commission 2026 section 13',
      'মানবাধিকার কমিশনের ক্ষমতা', 'হাজতখানা পরিদর্শন মানবাধিকার কমিশন', 'মানবাধিকার কমিশন আইন ২০২৬',
    ],
    plainExplanation: {
      en: 'Empowers the 2026 National Human Rights Commission to investigate human rights violations by any person or public servant (on complaint or suo motu), question anyone, inspect any office, police lock-up (হাজতখানা) or detention center, monitor rights of women/children/disabled/vulnerable groups, resolve via mediation, and arrange victim medical care, rehabilitation & compensation.',
      bn: 'জাতীয় মানবাধিকার কমিশন আইন ২০২৬-এর ধারা ১৩ অনুযায়ী কমিশন যেকোনো ব্যক্তি বা সরকারি কর্মচারীর বিরুদ্ধে মানবাধিকার লঙ্ঘনের তদন্ত, জিজ্ঞাসাবাদ, অফিস/থানার হাজতখানা ও আটককেন্দ্র পরিদর্শন, নারী/শিশু/প্রতিবন্ধীদের অধিকার সুরক্ষা, মধ্যস্থতা এবং ক্ষতিগ্রস্তের চিকিৎসা, পুনর্বাসন ও ক্ষতিপূরণ আদায়ের ব্যবস্থা করতে পারবে।',
    },
    caution: {
      en: 'Immediate criminal emergencies (torture/unlawful arrest) should simultaneously trigger 999, Magistrate inspection (CrPC s.61/167), Torture Prevention Act 2013, or Art.102 Writ.',
      bn: 'তাৎক্ষণিক হেফাজতে নির্যাতন বা বেআইনি আটকে কমিশনে অভিযোগের পাশাপাশি ৯৯৯, ম্যাজিস্ট্রেট বা হাইকোর্টে রিট (অনুচ্ছেদ ১০২) করা উচিত।',
    },
    modelDigest: {
      coreRuleBn: 'মানবাধিকার কমিশন আইন ২০২৬ ধারা ১৩: কমিশন অভিযোগে বা স্বপ্রণোদিতভাবে তদন্ত, হাজতখানা/আটককেন্দ্র পরিদর্শন, মধ্যস্থতা এবং ভুক্তভোগীর চিকিৎসা, পুনর্বাসন ও ক্ষতিপূরণের ব্যবস্থা করতে পারে।',
      coreRuleEn: 'NHRC Act 2026 s.13: Empowers NHRC to investigate violations (complaint/suo motu), inspect custody/detention centers, protect vulnerable groups, mediate, and arrange victim relief & compensation.',
      appliesWhen: 'জাতীয় মানবাধিকার কমিশনের কাজ কী এবং হাজতখানা বা সরকারি কর্মচারীর বিরুদ্ধে তদন্ত করতে পারে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ ক্রয়-বিক্রয় বা পারিবারিক বণ্টন বিরোধ।',
      forum: 'জাতীয় মানবাধিকার কমিশন (NHRC)',
    },
    relatedProvisions: ['nhrc-14', 'nhrc-18', 'nhrc-24'],
  },
  {
    id: 'nhrc-14',
    actId: 'act_nhrc_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 14',
    title: {
      en: 'Free Complaint Filing Within 6 Months of Human Rights Violation (Condonable for Good Cause)',
      bn: 'মানবাধিকার লঙ্ঘনের ৬ মাসের মধ্যে বিনা ফিতে অভিযোগ দায়ের (বিশেষ কারণে বিলম্ব মওকুফযোগ্য)',
    },
    keywords: [
      'nhrc complaint free 6 months', 'how to complain human rights commission bangladesh',
      'মানবাধিকার কমিশনে অভিযোগ করার নিয়ম', 'বিনা ফিতে ৬ মাস মানবাধিকার অভিযোগ',
    ],
    plainExplanation: {
      en: 'Allows the victim or anyone on their behalf to file a complaint completely FREE of fee (written, oral, or Commission-prescribed channels) within 6 months of the violation — extendable/condonable by the Commission for incapacity, fear/intimidation, special circumstances, or public interest (plus suo motu action from media reports).',
      bn: 'ধারা ১৪ অনুযায়ী মানবাধিকার লঙ্ঘনের তারিখ থেকে ৬ মাসের মধ্যে ভুক্তভোগী বা তার পক্ষে যেকোনো ব্যক্তি সম্পূর্ণ বিনা ফিতে লিখিত, মৌখিক বা নির্ধারিত মাধ্যমে অভিযোগ করতে পারবেন; ভয়ভীতি, অক্ষমতা বা জনস্বার্থে কমিশন ৬ মাসের বিলম্ব মওকুফ করতে পারেন।',
    },
    caution: {
      en: 'Attach dates, names/designations of involved officials/persons, medical injury records, GD copies, or media evidence when filing.',
      bn: 'অভিযোগের সাথে ঘটনার তারিখ, জড়িত ব্যক্তি/কর্মকর্তার তথ্য, চিকিৎসা সনদ ও জিডি কপি যুক্ত করুন।',
    },
    modelDigest: {
      coreRuleBn: 'মানবাধিকার কমিশন আইন ২০২৬ ধারা ১৪: মানবাধিকার লঙ্ঘনের ৬ মাসের মধ্যে ভুক্তভোগী বা অন্য কেউ বিনা ফিতে লিখিত/মৌখিক অভিযোগ করতে পারবেন (ভয়ভীতি বা অক্ষমতায় বিলম্ব মওকুফযোগ্য)।',
      coreRuleEn: 'NHRC Act 2026 s.14: Complaints can be filed FREE within 6 months (written/oral) by victim or another; delay condonable for fear, disability, or public interest.',
      appliesWhen: 'জাতীয় মানবাধিকার কমিশনে কে, কত দিনের মধ্যে এবং কত ফিতে অভিযোগ করতে পারেন জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত চুক্তি ভঙ্গ বা অর্থ আদায় (দেওয়ানি/গ্রাম আদালত)।',
      forum: 'জাতীয় মানবাধিকার কমিশন (NHRC)',
    },
    relatedProvisions: ['nhrc-15', 'nhrc-16', 'nhrc-18'],
  },
  {
    id: 'nhrc-15',
    actId: 'act_nhrc_2026',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 15',
    title: {
      en: '15-Day Inquiry Officer Appointment, 3-Month Investigation & 15-Day Review Against Rejection',
      bn: '১৫ দিনে তদন্ত কর্মকর্তা নিয়োগ, ৩ মাসে তদন্ত সম্পন্ন ও অভিযোগ নথিজাতে ১৫ দিনে পুনর্বিবেচনা',
    },
    keywords: [
      'nhrc investigation timeline 15 days 3 months', 'nhrc act section 15',
      'মানবাধিকার কমিশন তদন্ত সময়সীমা ৩ মাস', 'মানবাধিকার আইন ধারা ১৫',
    ],
    plainExplanation: {
      en: 'Requires the empowered Commissioner within 15 days of receiving a complaint to appoint an Investigation Officer (who must finish inquiry within 3 months and give a copy of the report to the complainant); if dismissed without inquiry, the victim can seek Commission review within 15 days (decided within 30 days).',
      bn: 'ধারা ১৫ অনুযায়ী অভিযোগের ১৫ দিনের মধ্যে তদন্ত কর্মকর্তা নিয়োগ করতে হবে এবং তদন্তকারী কর্মকর্তা ৩ মাসের মধ্যে তদন্ত শেষ করে অভিযোগকারীকেও প্রতিবেদনের ১টি কপি দেবেন; অভিযোগ আমলে না নিলে ভুক্তভোগী ১৫ দিনের মধ্যে কমিশনে রিভিউ আবেদন করতে পারবেন।',
    },
    caution: {
      en: 'Getting your own free copy of the investigation report under s.15(6) enables tracking progress into the s.16 hearing.',
      bn: 'ধারা ১৫(৬) অনুযায়ী তদন্ত প্রতিবেদনের কপি পাওয়ার পর ধারা ১৬ অনুযায়ী শুনানিতে প্রস্তুতি নিতে পারবেন।',
    },
    modelDigest: {
      coreRuleBn: 'মানবাধিকার কমিশন আইন ধারা ১৫: অভিযোগের ১৫ দিনে তদন্ত কর্মকর্তা নিয়োগ ও ৩ মাসে তদন্ত সম্পন্ন করে অভিযোগকারীকে প্রতিবেদনের কপি দিতে হবে; খারিজ হলে ১৫ দিনে রিভিউ করা যায়।',
      coreRuleEn: 'NHRC Act 2026 s.15: Appoints Investigation Officer within 15 days to finish inquiry in 3 months (copy to complainant); non-cognizance reviewable within 15 days.',
      appliesWhen: 'মানবাধিকার কমিশনে অভিযোগ করার পর তদন্ত কত দিনে শুরু ও শেষ হয় এবং খারিজ হলে প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'থানার সাধারণ ফৌজদারি মামলা তদন্ত (CrPC)।',
      forum: 'জাতীয় মানবাধিকার কমিশন (NHRC)',
    },
    relatedProvisions: ['nhrc-14', 'nhrc-16', 'nhrc-18'],
  },
  {
    id: 'nhrc-16',
    actId: 'act_nhrc_2026',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 16',
    title: {
      en: '30-Day Review & Disposal of Investigation Report and Hearing Safeguards',
      bn: 'তদন্ত প্রতিবেদনের ৩০ দিনে পর্যালোচনা, পক্ষগণকে শুনানি ও অভিযোগ নিষ্পত্তি (ধারা ১৬)',
    },
    keywords: [
      'nhrc complaint disposal 30 days', 'nhrc hearing procedure 16',
      'মানবাধিকার কমিশন অভিযোগ নিষ্পত্তি ৩০ দিন', 'মানবাধিকার আইন ধারা ১৬',
    ],
    plainExplanation: {
      en: 'Directs the Commission to set a date within 30 days of receiving the inquiry report to either order further investigation (2 months), file if unsubstantiated (reviewable in 15 days), or issue CPC-style notice and hold hearing within 30 days to pass final orders/compensation.',
      bn: 'ধারা ১৬ অনুযায়ী তদন্ত প্রতিবেদন পাওয়ার ৩০ দিনের মধ্যে কমিশন পর্যালোচনা করবে এবং সত্যতা পেলে উভয় পক্ষকে নোটিশ দিয়ে পরবর্তী ৩০ দিনের মধ্যে শুনানি গ্রহণপূর্বক সিদ্ধান্ত ও আদেশ প্রদান করবে (অথবা ২ মাসে অধিকতর তদন্তের আদেশ দেবে)।',
    },
    caution: {
      en: 'Either complainant or accused aggrieved by filing/cognizance orders can seek review within 15 days.',
      bn: 'অভিযোগ নথিজাত বা আমলে নেওয়ার আদেশে অসন্তুষ্ট হলে ১৫ দিনের মধ্যে কমিশনে পুনর্বিবেচনার আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'মানবাধিকার কমিশন আইন ধারা ১৬: তদন্ত প্রতিবেদন পাওয়ার ৩০ দিনে পর্যালোচনা ও সত্যতা পেলে নোটিশ দিয়ে ৩০ দিনের মধ্যে শুনানি গ্রহণ করে অভিযোগ নিষ্পত্তি করতে হবে।',
      coreRuleEn: 'NHRC Act 2026 s.16: Commission reviews inquiry report within 30 days and schedules hearing within 30 days with notice to dispose of substantiated complaints.',
      appliesWhen: 'মানবাধিকার কমিশনের তদন্ত রিপোর্টের পর শুনানি ও নিষ্পত্তি প্রক্রিয়া জানতে চাইলে।',
      doesNotApplyWhen: 'দুদকের দুর্নীতি মামলা বিচার (বিশেষ জজ আদালত)।',
      forum: 'জাতীয় মানবাধিকার কমিশন (NHRC)',
    },
    relatedProvisions: ['nhrc-15', 'nhrc-17', 'nhrc-24'],
  },
  {
    id: 'nhrc-17',
    actId: 'act_nhrc_2026',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 17',
    title: {
      en: '30-Day Voluntary Mediation & Victim Compensation Orders by NHRC',
      bn: 'মানবাধিকার কমিশনের ৩০ দিনের মধ্যস্থতা ও সমঝোতার মাধ্যমে ক্ষতিপূরণ আদেশ',
    },
    keywords: [
      'nhrc mediation 30 days compensation', 'human rights settlement bangladesh 17',
      'মানবাধিকার কমিশন মধ্যস্থতা ৩০ দিন', 'মানবাধিকার আইন ধারা ১৭',
    ],
    plainExplanation: {
      en: 'Permits parties before final disposal to seek Commission-facilitated mediation within 30 days (resuming inquiry from where paused if mediation fails), and authorizes the Commission to fix actual damages and order appropriate compensation to the victim.',
      bn: 'ধারা ১৭ অনুযায়ী নিষ্পত্তির আগে উভয় পক্ষ সম্মত হলে কমিশন অনধিক ৩০ দিনের মধ্যে মধ্যস্থতার উদ্যোগ নিতে পারবে (ব্যর্থ হলে তদন্ত সেখান থেকেই পুনরায় শুরু হবে) এবং সমঝোতা কার্যকর করতে দায়ী ব্যক্তি/প্রতিষ্ঠানের বিরুদ্ধে ক্ষতিগ্রস্তকে ক্ষতিপূরণের নির্দেশ দিতে পারবে।',
    },
    caution: {
      en: 'Mediation is strictly optional and depends on mutual willingness; serious abuses do not require settling under pressure.',
      bn: 'মধ্যস্থতা কেবল উভয় পক্ষের স্বেচ্ছা সম্মতিতে প্রযোজ্য; কোনো চাপে সমঝোতা বাধ্যতামূলক নয়।',
    },
    modelDigest: {
      coreRuleBn: 'মানবাধিকার কমিশন আইন ধারা ১৭: চূড়ান্ত নিষ্পত্তির আগে উভয় পক্ষ চাইলে কমিশন ৩০ দিনের মধ্যে মধ্যস্থতা করতে পারে ও ক্ষতিপূরণের নির্দেশ দিতে পারে; ব্যর্থ হলে কার্যক্রম পুনরায় চলবে।',
      coreRuleEn: 'NHRC Act 2026 s.17: Allows optional 30-day mediation with compensation orders before final disposal, resuming paused proceedings automatically if settlement fails.',
      appliesWhen: 'মানবাধিকার কমিশনে সমঝোতা বা মধ্যস্থতার মাধ্যমে ক্ষতিপূরণ নেওয়ার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'চুক্তিগত ব্যবসায়িক সালিস (সালিস আইন ২০০১)।',
      forum: 'জাতীয় মানবাধিকার কমিশন (NHRC)',
    },
    relatedProvisions: ['nhrc-16', 'nhrc-24'],
  },
  {
    id: 'nhrc-18',
    actId: 'act_nhrc_2026',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 18',
    title: {
      en: 'Binding Interim Protection Orders During Investigation to Prevent Grave Harm',
      bn: 'গুরুতর ক্ষতি রোধে তদন্ত চলাকালীন মানবাধিকার কমিশনের জরুরি অন্তর্বর্তীকালীন সুরক্ষা আদেশ',
    },
    keywords: [
      'nhrc interim protection order', 'urgent human rights protection public servant 18',
      'মানবাধিকার কমিশন অন্তর্বর্তীকালীন আদেশ', 'জরুরি সুরক্ষা মানবাধিকার ধারা ১৮',
    ],
    plainExplanation: {
      en: 'Empowers the Commission/Commissioner during an inquiry — where the victim faces grave harm without immediate protection — to issue binding written interim protection/assistance orders to authorities AND recommend/direct interim legal steps against accused public servants within a fixed deadline.',
      bn: 'ধারা ১৮ অনুযায়ী তদন্ত চলাকালীন ভুক্তভোগী গুরুতর ক্ষতির মুখে থাকলে কমিশন সংশ্লিষ্ট কর্তৃপক্ষকে নির্ধারিত সময়ের মধ্যে বাস্তবায়নযোগ্য জরুরি অন্তর্বর্তীকালীন সহায়তা/সুরক্ষা আদেশ এবং অভিযুক্ত সরকারি কর্মচারীর বিরুদ্ধে অন্তর্বর্তীকালীন ব্যবস্থা নেওয়ার নির্দেশ দিতে পারবে।',
    },
    caution: {
      en: 'Unlike the weaker advisory powers of the repealed 2009 Act, the 2026 Act mandates compliance within the Commission-fixed timeframe.',
      bn: '২০০৯ সালের পুরোনো আইনের তুলনায় ২০২৬ আইনে কমিশনের নির্ধারিত সময়সীমার মধ্যে এই অন্তর্বর্তীকালীন আদেশ বাস্তবায়ন করা বাধ্যতামূলক করা হয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'মানবাধিকার কমিশন আইন ধারা ১৮: তদন্ত চলাকালীন ভুক্তভোগীর গুরুতর ক্ষতি ঠেকাতে কমিশন জরুরি অন্তর্বর্তীকালীন সুরক্ষা আদেশ এবং অভিযুক্ত সরকারি কর্মচারীর বিরুদ্ধে ব্যবস্থার নির্দেশ দিতে পারবে।',
      coreRuleEn: 'NHRC Act 2026 s.18: Empowers NHRC during inquiry to issue mandatory deadline-bound interim protection orders and direct interim action against accused public servants.',
      appliesWhen: 'অভিযোগের তদন্ত চলাকালে ভুক্তভোগী হুমকির মুখে থাকলে বা জরুরি সুরক্ষা চাইলে।',
      doesNotApplyWhen: 'দেওয়ানি সম্পত্তি দখল নিষেধাজ্ঞা (দেওয়ানি কার্যবিধি ধারা ৯৪)।',
      forum: 'জাতীয় মানবাধিকার কমিশন (NHRC)',
    },
    relatedProvisions: ['nhrc-13', 'nhrc-24', 'psa-39'],
  },
  {
    id: 'nhrc-24',
    actId: 'act_nhrc_2026',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 24',
    title: {
      en: 'Forced Recovery of NHRC Compensation via 1st Class Magistrate Warrant / PDR Act (Up to 3m Jail)',
      bn: 'মানবাধিকার কমিশনের ধার্য করা ক্ষতিপূরণ না দিলে প্রথম শ্রেণির ম্যাজিস্ট্রেটের পরোয়ানায় আদায় ও ৩ মাস কারাদণ্ড',
    },
    keywords: [
      'nhrc compensation recovery magistrate warrant 3 months', 'human rights act 2026 section 24',
      'মানবাধিকার কমিশন ক্ষতিপূরণ আদায়', 'ক্ষতিপূরণ না দিলে ৩ মাস জেল', 'মানবাধিকার আইন ধারা ২৪',
    ],
    plainExplanation: {
      en: 'Makes NHRC-awarded compensation legally recoverable from the liable person/institution’s property via a First Class Magistrate (using CrPC s.386–387 fine-recovery warrants + up to 3 months imprisonment for unpaid default) OR via Collector under the Public Demands Recovery Act 1913.',
      bn: 'ধারা ২৪ অনুযায়ী কমিশনের আরোপিত ক্ষতিপূরণ দায়ী ব্যক্তি বা প্রতিষ্ঠানের সম্পত্তি থেকে আদায়যোগ্য এবং না দিলে প্রথম শ্রেণির ম্যাজিস্ট্রেট ফৌজদারি কার্যবিধির ধারা ৩৮৬–৩৮৭ অনুযায়ী পরোয়ানায় অর্থ আদায় বা অনাদায়ের জন্য অনধিক ৩ মাস পর্যন্ত কারাদণ্ডের আদেশ দিতে পারবেন (পাশাপাশি PDR Act 1913ও প্রযোজ্য)।',
    },
    caution: {
      en: 'This strong enforcement tooth in the 2026 Act ensures NHRC compensation orders are not merely advisory.',
      bn: '২০২৬ সালের এই বিধানের ফলে মানবাধিকার কমিশনের ক্ষতিপূরণের আদেশ এখন আদালতের মতোই বলবৎযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'মানবাধিকার কমিশন আইন ২০২৬ ধারা ২৪: ধার্যকৃত ক্ষতিপূরণ না দিলে প্রথম শ্রেণির ম্যাজিস্ট্রেটের পরোয়ানা (CrPC ৩৮৬–৩৮৭) বা PDR অ্যাক্টে সম্পত্তি থেকে আদায় ও অনধিক ৩ মাস কারাদণ্ড দেওয়া যাবে।',
      coreRuleEn: 'NHRC Act 2026 s.24: Recoverable from offender property via 1st Class Magistrate warrant (CrPC ss.386–387, up to 3m jail in default) or Collector under PDR Act 1913.',
      appliesWhen: 'মানবাধিকার কমিশনের দেওয়া ক্ষতিপূরণ আদেশ অভিযুক্ত ব্যক্তি বা প্রতিষ্ঠান না মানলে কীভাবে আদায় হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ দেওয়ানি ডিক্রি জারি (CPC)।',
      forum: 'প্রথম শ্রেণির ম্যাজিস্ট্রেট / জেলা কালেক্টর / জাতীয় মানবাধিকার কমিশন',
    },
    relatedProvisions: ['nhrc-17', 'nhrc-18'],
  },
];

// Upsert Acts cleanly
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of newActs) {
  actMap.set(a.id, a);
}
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// Clean up empty omitted marker `children-2013-94` ([***]) + upsert Tier 9 / Cyber 2026
const provMap = new Map(existing.filter((p) => p.id !== 'children-2013-94').map((p) => [p.id, p]));
let addedCount = 0;
let updatedCount = 0;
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
    originalText: raw.customOriginalText || ext.text,
    originalLanguage: ext.lang,
    plainExplanation: raw.plainExplanation,
    caution: raw.caution,
    modelDigest: raw.modelDigest,
    sourceUrl: ext.url,
    retrievalDate: TODAY,
    effectiveDate: ACT_EFFECTIVE_DATE[raw.actId] || '2026-01-01',
    legalStatus: raw.legalStatus || 'active',
    reviewStatus: 'verified',
    keywords: raw.keywords,
    relatedProvisions: raw.relatedProvisions || [],
  };
  if (provMap.has(fullProv.id)) updatedCount++;
  else addedCount++;
  provMap.set(fullProv.id, fullProv);
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(actsPath, JSON.stringify(mergedActs, null, 2) + '\n', 'utf8');
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');

console.log(`Tier 9 hardening applied: +${addedCount} new provisions, ~${updatedCount} Cyber 2026 refreshed, -1 empty omitted (children-2013-94) removed.`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
