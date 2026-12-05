import fs from 'fs';
import path from 'path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier5b_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const TODAY = '2026-12-03';

const newActs = [
  {
    id: 'act_drugs_cosmetics_2023',
    name: { en: 'Drugs and Cosmetics Act, 2023', bn: 'ঔষধ ও কসমেটিকস্ আইন, ২০২৩' },
    actNumber: 'Act XXIX of 2023',
    year: 2023,
    categories: ['consumer', 'threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1447.html',
    legalStatus: 'active',
    notes: {
      en: 'Active comprehensive law replacing the repealed Drugs Act 1940 and Drugs (Control) Ordinance 1982; regulates drug/cosmetic licensing, counterfeit/adulterated/expired/govt medicine sales, antibiotics without prescription, street hawking bans, and mobile court/Drugs Court enforcement.',
      bn: '১৯৪০ সালের ড্রাগস অ্যাক্ট ও ১৯৮২ সালের বাতিল অধ্যাদেশ প্রতিস্থাপনকারী সক্রিয় আইন; লাইসেন্সহীন/অনলাইন ঔষধ বিক্রয়, নকল-ভেজাল ঔষধ ও কসমেটিকস্, মেয়াদোত্তীর্ণ ও সরকারি ঔষধ বিক্রয়, প্রেসক্রিপশন ছাড়া এন্টিবায়োটিক এবং পথে ঔষধ বিক্রি নিষিদ্ধ করে।',
    },
  },
  {
    id: 'act_overseas_employment_2013',
    name: { en: 'Overseas Employment and Migrants Act, 2013', bn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন, ২০১৩' },
    actNumber: 'Act XLVIII of 2013',
    year: 2013,
    categories: ['work', 'threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1131.html',
    legalStatus: 'active',
    notes: {
      en: 'Protects migrant workers (amended 2023 & 2026): sub-agent rules (14A), maximum migration cost cap (21), written contract (22), free legal aid (27), civil compensation suits (28), visa/recruitment fraud penalties up to 5–7 years (31, 33), and recovery/refund of unlawfully collected fees (43).',
      bn: 'বিদেশগামী কর্মীর সুরক্ষা আইন (২০২৩ ও ২০২৬ সংশোধনীসহ): সাব-এজেন্ট/দালাল নিয়ন্ত্রণ (১৪ক), সর্বোচ্চ অভিবাসন ব্যয় (২১), লিখিত চুক্তি (২২), দেওয়ানি ক্ষতিপূরণ (২৮), ভিসা/চাকরি প্রতারণায় ৫–৭ বছর জেল (৩১, ৩৩) ও অবৈধ অর্থ উদ্ধার (৪৩)।',
    },
  },
  {
    id: 'act_artha_rin_2003',
    name: { en: 'Artha Rin Adalat Ain, 2003', bn: 'অর্থ ঋণ আদালত আইন, ২০০৩' },
    actNumber: 'Act VIII of 2003',
    year: 2003,
    categories: ['consumer', 'land'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-901.html',
    legalStatus: 'active',
    notes: {
      en: 'Special law governing bank and financial institution loan recovery suits, collateral auctions (s.12, s.33), mandatory mediation (s.22), civil detention limits (s.34), 50% appeal deposit rules (s.41), and the 200% statutory cap on claimed interest (s.47).',
      bn: 'ব্যাংক ও আর্থিক প্রতিষ্ঠানের ঋণ আদায়ের বিশেষ আদালত আইন: জামানত ও নিলাম বিক্রয় (১২, ৩৩), বাধ্যতামূলক মধ্যস্থতা (২২), দেওয়ানি আটক সীমা (৩৪), আপিলে ৫০% জমা (৪১) ও আসল ঋণের ওপর ২০০% সুদের সর্বোচ্চ সীমা (৪৭)।',
    },
  },
  {
    id: 'act_microcredit_2006',
    name: { en: 'Microcredit Regulatory Authority Act, 2006', bn: 'মাইক্রোক্রেডিট রেগুলেটরী অথরিটি আইন, ২০০৬' },
    actNumber: 'Act XXXII of 2006',
    year: 2006,
    categories: ['consumer', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-947.html',
    legalStatus: 'active',
    notes: {
      en: 'Regulates NGO/MFI microcredit licensing by MRA (s.15), license conditions and borrower protections (s.17, s.24), and criminal penalties up to 1 year imprisonment or 5 lakh BDT fine for unlicensed or abusive microfinance operations (s.35).',
      bn: 'এমআরএ সনদ ছাড়া এনজিও/ক্ষুদ্রঋণ পরিচালনা নিষিদ্ধকরণ (১৫), সনদের শর্ত ও গ্রাহক সুরক্ষা (১৭, ২৪) এবং অবৈধ ক্ষুদ্রঋণ কার্যক্রমের দণ্ড (৩৫)।',
    },
  },
  {
    id: 'act_village_courts_2006',
    name: { en: 'Village Courts Act, 2006', bn: 'গ্রাম আদালত আইন, ২০০৬' },
    actNumber: 'Act XIX of 2006',
    year: 2006,
    categories: ['rights', 'land', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-938.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs Union Parishad Village Courts (including 2024 Amendment): petty civil/criminal claims up to 3 lakh BDT (s.7), 30/60-day filing deadlines (s.6A), ban on appointing lawyers (s.14), 30-day appeal on 3:2 split decisions (s.8), and penalty up to 5,000 BDT for false suits (s.9A).',
      bn: 'ইউনিয়ন পরিষদে গ্রাম আদালত আইন (২০২৪ সংশোধনসহ): সর্বোচ্চ ৩ লক্ষ টাকা পর্যন্ত বিরোধ নিষ্পত্তি (৭), ৩০/৬০ দিনের আবেদন সময়সীমা (৬ক), আইনজীবী নিয়োগ নিষিদ্ধ (১৪), ৩:২ ভোটে ৩০ দিনে আপিল (৮) ও মিথ্যা মামলায় ৫ হাজার টাকা জরিমানা (৯ক)।',
    },
  },
  {
    id: 'act_admin_tribunal_1980',
    name: { en: 'The Administrative Tribunals Act, 1980', bn: 'প্রশাসনিক ট্রাইব্যুনাল আইন, ১৯৮০' },
    actNumber: 'Act VII of 1980',
    year: 1980,
    categories: ['work', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-613.html',
    legalStatus: 'active',
    notes: {
      en: 'Exclusive service-dispute forum for Republic civil servants & statutory public authority employees (dismissal, promotion, pension): requires prior departmental review (deemed disallowed after 2 months), 6-month filing deadline (s.4), 3-month Appellate Tribunal appeal (s.6), and bar on civil courts (s.10).',
      bn: 'সরকারি ও সংবিধিবদ্ধ সংস্থার কর্মচারীদের চাকরি, বরখাস্ত, পদোন্নতি ও পেনশন বিরোধের একচেটিয়া আদালত: বিভাগীয় আপিল (২ মাসে নিষ্পত্তি না হলে প্রত্যাখ্যাত গণ্য), ৬ মাসের সময়সীমা (৪), ৩ মাসে আপিল (৬) ও সাধারণ আদালতে বারণ (১০)।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_drugs_cosmetics_2023: '2023-09-18',
  act_overseas_employment_2013: '2013-10-20',
  act_artha_rin_2003: '2003-03-10',
  act_microcredit_2006: '2006-08-27',
  act_village_courts_2006: '2006-05-09',
  act_admin_tribunal_1980: '1982-02-01',
};

function getExt(key) {
  const item = extMap.get(key);
  if (!item || !item.text || item.text.length < 40) {
    throw new Error(`Missing or short extracted text for ${key}`);
  }
  return item;
}

const rawProvisions = [
  // ======================== 1. Drugs and Cosmetics Act, 2023 ========================
  {
    id: 'drugs-2023-14',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 14',
    title: {
      en: 'Mandatory License for Drug Manufacture, Pharmacy Sale, Online Sale & Ban on Hoarding (Section 14)',
      bn: 'লাইসেন্স ছাড়া ঔষধ উৎপাদন, ফার্মেসি, অনলাইন বিক্রয় ও কৃত্রিম সংকট তৈরিতে মজুদ নিষিদ্ধ (ধারা ১৪)',
    },
    keywords: [
      'drugs act 2023 section 14', 'pharmacy license bangladesh', 'online medicine sale license', 'medicine hoarding',
      'ফার্মেসি লাইসেন্স', 'অনলাইনে ঔষধ বিক্রয়', 'ঔষধের কৃত্রিম সংকট মজুদ', 'ঔষধ ও কসমেটিকস আইন ১৪',
    ],
    plainExplanation: {
      en: 'Prohibits manufacturing, selling, storing, distributing, or displaying drugs—including via internet/online platforms—without a valid DGDA license, and strictly bans hoarding medicines to create artificial shortages for excess profit.',
      bn: 'ধারা ১৪ অনুযায়ী ঔষধ প্রশাসন অধিদপ্তরের লাইসেন্স ছাড়া বা শর্ত ভেঙে ঔষধ উৎপাদন, দোকানে বা অনলাইনে (ওয়েব বেইজড) বিক্রয় ও প্রদর্শন সম্পূর্ণ নিষিদ্ধ। পাশাপাশি অসৎ উদ্দেশ্যে কৃত্রিম সংকট তৈরি করে ঔষধ মজুদ করাও বেআইনি।',
    },
    caution: {
      en: 'Verify a pharmacy or online medicine seller displays a valid DGDA drug license; report unlicensed/hoarding sellers to DGDA or DNCRP 16121.',
      bn: 'লাইসেন্সবিহীন ফার্মেসি বা অনলাইনে অবৈধ ঔষধ বিক্রি ও মজুদ দেখলে ঔষধ প্রশাসন অধিদপ্তর (DGDA) বা ভোক্তা অধিদপ্তর 16121-এ অভিযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ১৪: লাইসেন্স ছাড়া দোকানে বা অনলাইনে ঔষধ বিক্রয় এবং কৃত্রিম সংকটের উদ্দেশ্যে ঔষধ মজুদ করা নিষিদ্ধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.14: Bars manufacturing, selling (including online), or displaying drugs without a valid license, and bans hoarding for artificial shortages.',
      appliesWhen: 'লাইসেন্সহীন ফার্মেসি, অনলাইন ঔষধ বিক্রেতা বা ঔষধ মজুদের বিষয়ে জানতে চাইলে।',
      doesNotApplyWhen: 'বাতিলকৃত ড্রাগস অর্ডিন্যান্স ১৯৮২ নয়; এটিই সক্রিয় আইন। সাধারণ ভোগ্যপণ্য মজুদে অত্যাবশ্যকীয় পণ্য আইন ১৯৫৭ প্রযোজ্য।',
      forum: 'ঔষধ প্রশাসন অধিদপ্তর (DGDA) / মোবাইল কোর্ট / ঔষধ আদালত',
    },
    relatedProvisions: ['drugs-2023-45', 'drugs-2023-70', 'drugs-2023-82'],
  },
  {
    id: 'drugs-2023-37',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 37',
    title: {
      en: 'Prohibition on Misbranded Drugs or Misbranded Cosmetics (Section 37)',
      bn: 'মিসব্র্যান্ডেড ঔষধ বা মিসব্র্যান্ডেড কসমেটিকস্ উৎপাদন ও বিক্রয়ে নিষেধাজ্ঞা (ধারা ৩৭)',
    },
    keywords: [
      'misbranded cosmetics bangladesh', 'misbranded drug 2023', 'fake label cosmetics',
      'মিসব্র্যান্ডেড কসমেটিকস', 'ভুয়া লেবেল প্রসাধনী', 'ক্ষতিকর রং মিশ্রিত ঔষধ', 'ঔষধ ও কসমেটিকস আইন ৩৭',
    ],
    plainExplanation: {
      en: 'Bans producing, selling, storing, or displaying misbranded drugs or cosmetics—such as concealing damage with coloring/coating, improper labeling, deceptive claims of higher quality, or false manufacturer names.',
      bn: 'ধারা ৩৭ অনুযায়ী মিসব্র্যান্ডেড (যেমন ক্ষতি ঢাকতে রং/প্রলেপ দেওয়া, নিয়মবহির্ভূত লেবেল বা মিথ্যা উচ্চমানের দাবি) ঔষধ বা কসমেটিকস্ (প্রসাধনী) উৎপাদন, মজুদ বা বিক্রয় সম্পূর্ণ নিষিদ্ধ।',
    },
    caution: {
      en: 'Check authentic Bangladeshi/BSTI/DGDA registration labels before buying skincare cosmetics or medicines.',
      bn: 'প্রসাধনী বা ঔষধ কেনার সময় বৈধ লেবেল, উৎপাদকের নাম ও মেয়াদ যাচাই করুন; মিসব্র্যান্ডেড পণ্য ধারা ৫৪ অনুযায়ী দণ্ডনীয়।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৩৭: মিথ্যা লেবেল বা ক্ষতি আড়াল করা মিসব্র্যান্ডেড ঔষধ বা প্রসাধনী উৎপাদন, মজুদ ও বিক্রয় নিষিদ্ধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.37: Prohibits manufacturing, selling, storing, or displaying misbranded drugs or cosmetics with deceptive coating/labeling.',
      appliesWhen: 'ভুয়া লেবেলযুক্ত কসমেটিকস্/ক্রিম বা মিসব্র্যান্ডেড ঔষধ বিক্রির অভিযোগে।',
      doesNotApplyWhen: 'সাধারণ খাদ্যপণ্যের লেবেল ত্রুটিতে নিরাপদ খাদ্য আইন ২০১৩ এবং সাধারণ ভোগ্যপণ্যে ভোক্তা অধিকার আইন ২০০৯ প্রযোজ্য।',
      forum: 'ঔষধ প্রশাসন অধিদপ্তর (DGDA) / মোবাইল কোর্ট / ভোক্তা অধিদপ্তর 16121',
    },
    relatedProvisions: ['drugs-2023-38', 'drugs-2023-39', 'drugs-2023-54'],
  },
  {
    id: 'drugs-2023-38',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 38',
    title: {
      en: 'Strict Ban on Counterfeit (Fake) Drugs or Cosmetics (Section 38)',
      bn: 'নকল ঔষধ বা নকল কসমেটিকস্ উৎপাদন, মজুদ ও বিক্রয়ে নিষেধাজ্ঞা (ধারা ৩৮)',
    },
    keywords: [
      'fake medicine bangladesh law', 'counterfeit cosmetics law', 'nokol oshudh',
      'নকল ঔষধ আইন', 'নকল কসমেটিকস শাস্তি', 'ভুয়া ব্র্যান্ড প্রসাধনী', 'ঔষধ ও কসমেটিকস আইন ৩৮',
    ],
    plainExplanation: {
      en: 'Prohibits manufacturing, selling, stocking, or distributing counterfeit/spurious drugs or cosmetics sold under another brand’s name or without real active ingredients.',
      bn: 'ধারা ৩৮ অনুযায়ী অন্য প্রতিষ্ঠানের নামে বা আসল উপাদান ছাড়া তৈরি নকল ঔষধ ও নকল কসমেটিকস্ উৎপাদন, বিক্রি, মজুদ বা প্রদর্শন কঠোরভাবে নিষিদ্ধ ও দণ্ডনীয় অপরাধ।',
    },
    caution: {
      en: 'Preserve the invoice, batch/QR code, and suspected fake drug/cosmetic pack for DGDA lab testing.',
      bn: 'নকল ঔষধ বা কসমেটিকস্ সন্দেহ হলে ক্যাশমেমো ও প্যাকেট সংরক্ষণ করে ঔষধ প্রশাসন অধিদপ্তর বা ভোক্তা অধিদপ্তরে অভিযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৩৮: নকল ঔষধ বা নকল কসমেটিকস্ উৎপাদন, বিক্রয় ও মজুদ সম্পূর্ণ নিষিদ্ধ ও তফসিলভুক্ত গুরুতর অপরাধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.38: Strictly prohibits production, sale, storage, or distribution of counterfeit/spurious drugs or cosmetics.',
      appliesWhen: 'নকল ঔষধ বা নকল ব্র্যান্ডেড কসমেটিকস্ বিক্রি বা তৈরির ঘটনায়।',
      doesNotApplyWhen: 'ঔষধ বা প্রসাধনী ছাড়া সাধারণ ইলেকট্রনিক্স বা পোশাক নকল হলে ভোক্তা অধিকার আইন ২০০৯ ধারা ৫০ প্রযোজ্য।',
      forum: 'ঔষধ আদালত / ঔষধ প্রশাসন অধিদপ্তর / মোবাইল কোর্ট / র‍্যাব-পুলিশ',
    },
    relatedProvisions: ['drugs-2023-39', 'drugs-2023-54', 'consumer-50'],
  },
  {
    id: 'drugs-2023-39',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 39',
    title: {
      en: 'Prohibition on Adulterated Drugs or Cosmetics (Section 39)',
      bn: 'ভেজাল ঔষধ বা ভেজাল কসমেটিকস্ উৎপাদন ও বিক্রয় নিষিদ্ধ (ধারা ৩৯)',
    },
    keywords: [
      'adulterated medicine law bangladesh', 'adulterated cosmetics',
      'ভেজাল ঔষধ আইন ২০২৩', 'ভেজাল কসমেটিকস', 'ঔষধ ও কসমেটিকস আইন ৩৯',
    ],
    plainExplanation: {
      en: 'Strictly prohibits manufacturing, selling, storing, or displaying adulterated drugs or cosmetics containing toxic, decomposed, dirty, or prohibited substances.',
      bn: 'ধারা ৩৯ অনুযায়ী বিষাক্ত, পচা, দূষিত বা নিষিদ্ধ উপাদান মিশ্রিত ভেজাল ঔষধ বা ভেজাল কসমেটিকস্ তৈরি, মজুদ, প্রদর্শন ও বিক্রয় সম্পূর্ণ নিষিদ্ধ।',
    },
    caution: {
      en: 'Drugs Act 1940 & Drugs Ordinance 1982 are repealed; active complaints rely on the Drugs & Cosmetics Act 2023.',
      bn: 'নকল/ভেজাল ওষুধে এখন বাতিলকৃত ১৯৮২ অধ্যাদেশ নয়, ২০২৩ সালের আইন অনুযায়ী ব্যবস্থা নেওয়া হয়।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৩৯: বিষাক্ত বা দূষিত উপাদানযুক্ত ভেজাল ঔষধ বা কসমেটিকস্ উৎপাদন, বিক্রয় ও মজুদ নিষিদ্ধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.39: Prohibits production, sale, storage, or display of adulterated drugs or cosmetics containing toxic/filthy ingredients.',
      appliesWhen: 'ভেজাল ঔষধ বা ক্ষতিকর কেমিক্যালযুক্ত কসমেটিকস্ বিক্রির ঘটনায়।',
      doesNotApplyWhen: 'খাদ্যদ্রব্যে ভেজাল মিশ্রণের ক্ষেত্রে (সেখানে নিরাপদ খাদ্য আইন ২০১৩ ও ভোক্তা আইন ধারা ৪১ প্রযোজ্য)।',
      forum: 'ঔষধ আদালত / ঔষধ প্রশাসন অধিদপ্তর (DGDA) / মোবাইল কোর্ট',
    },
    relatedProvisions: ['drugs-2023-38', 'drugs-2023-54', 'consumer-41'],
  },
  {
    id: 'drugs-2023-40',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 40',
    title: {
      en: 'Ban on Selling Expired Medicines, Govt Drugs, Physician Samples & Prescription-Free Antibiotics (Section 40)',
      bn: 'মেয়াদোত্তীর্ণ ও সরকারি ঔষধ, ফিজিশিয়ান স্যাম্পল এবং প্রেসক্রিপশন ছাড়া এন্টিবায়োটিক বিক্রয় নিষিদ্ধ (ধারা ৪০)',
    },
    keywords: [
      'expired medicine act 2023', 'antibiotic without prescription bangladesh', 'government medicine sale illegal', 'physician sample sale',
      'মেয়াদোত্তীর্ণ ঔষধ আইন ২০২৩', 'প্রেসক্রিপশন ছাড়া এন্টিবায়োটিক', 'সরকারি ঔষধ বিক্রি', 'ফিজিশিয়ান স্যাম্পল বিক্রি', 'ঔষধ ও কসমেটিকস আইন ৪০',
    ],
    plainExplanation: {
      en: 'Strictly prohibits selling, stocking, or displaying: (a) Government medicines, (b) expired or government-banned medicines, (c) physician sample medicines, and (d) antibiotics or non-OTC medicines without a registered doctor’s prescription.',
      bn: 'ধারা ৪০ অনুযায়ী ৪ ধরনের ঔষধ বিক্রি, মজুদ বা প্রদর্শন নিষিদ্ধ: (ক) সরকারি হাসপাতালের বিনামূল্যের ঔষধ, (খ) মেয়াদোত্তীর্ণ ও নিষিদ্ধ ঔষধ, (গ) ফিজিশিয়ান স্যাম্পল, এবং (ঘ) OTC তালিকাভুক্ত ঔষধ ছাড়া রেজিস্টার্ড ডাক্তারের প্রেসক্রিপশন ব্যতীত এন্টিবায়োটিক বা অন্যান্য প্রেসক্রিপশন ঔষধ।',
    },
    caution: {
      en: 'If a pharmacy sells expired medicine or govt stock, preserve receipt & packaging and report to DGDA, Mobile Court, or DNCRP 16121.',
      bn: 'ফার্মেসি মেয়াদোত্তীর্ণ বা সরকারি ঔষধ বিক্রি করলে রসিদ ও মোড়কসহ ঔষধ প্রশাসন (DGDA), মোবাইল কোর্ট বা ভোক্তা অধিদপ্তর 16121-এ জানান।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৪০: সরকারি ঔষধ, মেয়াদোত্তীর্ণ ও নিষিদ্ধ ঔষধ, ফিজিশিয়ান স্যাম্পল এবং প্রেসক্রিপশন ছাড়া এন্টিবায়োটিক বিক্রয় ও মজুদ সম্পূর্ণ নিষিদ্ধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.40: Bans sale/stocking of govt drugs, expired/banned medicines, physician samples, and antibiotics/non-OTC drugs without prescription.',
      appliesWhen: 'ফার্মেসিতে মেয়াদোত্তীর্ণ ঔষধ, সরকারি ঔষধ বিক্রি বা প্রেসক্রিপশন ছাড়া এন্টিবায়োটিক বিক্রি করলে।',
      doesNotApplyWhen: 'সাধারণ খাদ্য/পানীয় মেয়াদোত্তীর্ণ হওয়ার ক্ষেত্রে (সেখানে ভোক্তা অধিকার আইন ধারা ৫১ প্রযোজ্য)।',
      forum: 'ঔষধ প্রশাসন অধিদপ্তর (DGDA) / মোবাইল কোর্ট / ভোক্তা অধিদপ্তর 16121',
    },
    relatedProvisions: ['drugs-2023-54', 'drugs-2023-63', 'consumer-51'],
  },
  {
    id: 'drugs-2023-45',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 45',
    title: {
      en: 'Qualified Pharmacist / Dispenser Supervision Required for Drug Sales (Section 45)',
      bn: 'যোগ্যতাসম্পন্ন ফার্মাসিস্টের তত্ত্বাবধান ছাড়া ঔষধ বিক্রয়ে নিষেধাজ্ঞা (ধারা ৪৫)',
    },
    keywords: [
      'pharmacist supervision bangladesh', 'pharmacy dispenser law', 'drugs act 45',
      'ফার্মাসিস্ট ছাড়া ঔষধ বিক্রি', 'যোগ্যতাসম্পন্ন ব্যক্তি ফার্মেসি', 'ঔষধ ও কসমেটিকস আইন ৪৫',
    ],
    plainExplanation: {
      en: 'Mandates that retail sale, compounding, or dispensing of drugs must occur under the direct supervision of a qualified registered pharmacist or Pharmacy Council-certified dispenser.',
      bn: 'ধারা ৪৫ অনুযায়ী নিবন্ধিত ফার্মাসিস্ট বা ফার্মেসি কাউন্সিল স্বীকৃত যোগ্যতাসম্পন্ন ব্যক্তির সরাসরি তত্ত্বাবধান ছাড়া দোকানে কোনো ঔষধ বিক্রি, কম্পাউন্ডিং বা বিতরণ করা যাবে না।',
    },
    caution: {
      en: 'Pharmacies violating s.45 face administrative action (license suspension/cancellation under s.18/69) and penalties.',
      bn: 'অদক্ষ ব্যক্তি দিয়ে প্রেসক্রিপশনের ঔষধ বিক্রি করলে ফার্মেসির লাইসেন্স স্থগিত বা বাতিল হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৪৫: নিবন্ধিত ফার্মাসিস্ট বা স্বীকৃত যোগ্যতাসম্পন্ন ব্যক্তির তত্ত্বাবধান ছাড়া খুচরা ঔষধ বিক্রয় নিষিদ্ধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.45: Retail drug sale/dispensing requires direct supervision of a registered pharmacist or qualified dispenser.',
      appliesWhen: 'ফার্মেসিতে অনুমোদিত ফার্মাসিস্ট ছাড়া ঔষধ বিক্রি বা ভুল ঔষধ দেওয়ার ঘটনায়।',
      doesNotApplyWhen: 'হাসপাতালের চিকিৎসকদের রোগী পরীক্ষা বা কসমেটিকস্ খুচরা বিক্রয়ে।',
      forum: 'ঔষধ প্রশাসন অধিদপ্তর (DGDA) / ফার্মেসি কাউন্সিল',
    },
    relatedProvisions: ['drugs-2023-14', 'drugs-2023-40'],
  },
  {
    id: 'drugs-2023-54',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 54',
    title: {
      en: 'Penalties Under the Statutory Schedule for Drug & Cosmetic Offences (Section 54)',
      bn: 'নকল, ভেজাল, মেয়াদোত্তীর্ণ ও লাইসেন্সহীন ঔষধ-কসমেটিকস্ অপরাধের দণ্ড (ধারা ৫৪)',
    },
    keywords: [
      'drugs act 2023 penalty', 'drug court punishment 54', 'counterfeit drug punishment',
      'নকল ঔষধের শাস্তি', 'ঔষধ আইনের দণ্ড', 'ঔষধ ও কসমেটিকস আইন ৫৪',
    ],
    plainExplanation: {
      en: 'Makes any act listed in Column 3 of the Schedule (corresponding to the violated section in Column 2) an offence punishable with imprisonment, fine, or both as specified in Column 4, plus confiscation under Section 55 and doubled/enhanced penalties for repeat offences under Section 56.',
      bn: 'ধারা ৫৪ অনুযায়ী এই আইনের তফসিলে বর্ণিত নকল, ভেজাল, মিসব্র্যান্ডেড, মেয়াদোত্তীর্ণ বা লাইসেন্সহীন ঔষধ ও কসমেটিকস্ সংক্রান্ত অপরাধ করলে তফসিলের কলাম ৪ অনুযায়ী কারাদণ্ড, অর্থদণ্ড বা উভয় দণ্ড এবং ধারা ৫৫-এ পণ্য বাজেয়াপ্ত হবে।',
    },
    caution: {
      en: 'Note that under s.59, serious offences in Schedule rows (1, 4, 5, 11, 13, 15, 17, 19, 23) are cognizable & non-bailable.',
      bn: 'গুরুতর নকল ও ভেজাল ঔষধের অপরাধ ধারা ৫৯ অনুযায়ী আমলযোগ্য ও অ-জামিনযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৫৪: তফসিলভুক্ত ঔষধ ও কসমেটিকস্ অপরাধের জন্য নির্ধারিত কারাদণ্ড, অর্থদণ্ড ও পণ্য বাজেয়াপ্তকরণ (ধারা ৫৫) প্রযোজ্য।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.54: Penalizes Schedule-listed drug & cosmetic offences with statutory imprisonment, fine, or both (plus confiscation s.55).',
      appliesWhen: '২০২৩ সালের ঔষধ ও কসমেটিকস্ আইনের দণ্ড ও বিচারিক প্রক্রিয়া জানতে চাইলে।',
      doesNotApplyWhen: 'বাতিল হওয়া ১৯৮২ অর্ডিন্যান্সে (নতুন অপরাধে ১৯৮২ প্রযোজ্য নয়) বা খাদ্য ভেজাল মামলায়।',
      forum: 'ঔষধ আদালত / স্পেশাল ম্যাজিস্ট্রেট / মোবাইল কোর্ট (ধারা ৬৩)',
    },
    relatedProvisions: ['drugs-2023-59', 'drugs-2023-63', 'drugs-2023-82'],
  },
  {
    id: 'drugs-2023-59',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 59',
    title: {
      en: 'Cognizable & Non-Bailable vs Bailable Classification of Drug Offences (Section 59)',
      bn: 'ঔষধ ও কসমেটিকস্ অপরাধের আমলযোগ্যতা ও জামিনযোগ্যতা (ধারা ৫৯)',
    },
    keywords: [
      'drugs act 2023 bail', 'cognizable drug offence', 'drugs section 59',
      'ঔষধ মামলা জামিনযোগ্য', 'নকল ঔষধ অজামিনযোগ্য', 'ঔষধ ও কসমেটিকস আইন ৫৯',
    ],
    plainExplanation: {
      en: 'Classifies offences by Schedule serial numbers: Serials 1, 4, 5, 11, 13, 15, 17, 19, and 23 are COGNIZABLE and NON-BAILABLE, while the remaining listed serials (2, 3, 6–10, 12, 14, 16, 18, 20–22, 24–33) are non-cognizable and bailable.',
      bn: 'ধারা ৫৯ অনুযায়ী তফসিলের ক্রমিক ১, ৪, ৫, ১১, ১৩, ১৫, ১৭, ১৯ ও ২৩-এর অপরাধসমূহ আমলযোগ্য ও অ-জামিনযোগ্য; আর ক্রমিক ২, ৩, ৬–১০, ১২, ১৪, ১৬, ১৮, ২০–২২ ও ২৪–৩৩ অ-আমলযোগ্য ও জামিনযোগ্য।',
    },
    caution: {
      en: 'Always verify the exact Schedule serial number matched to the violated section before seeking police arrest or bail.',
      bn: 'অভিযোগের ধারা কোন তফসিল ক্রমিকের মধ্যে পড়ে তা যাচাই করে জামিন বা গ্রেফতারের অবস্থান নিশ্চিত করুন।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৫৯: তফসিলের ক্রমিক ১,৪,৫,১১,১৩,১৫,১৭,১৯,২৩ আমলযোগ্য ও অ-জামিনযোগ্য; বাকি তালিকাভুক্ত ক্রমিকসমূহ অ-আমলযোগ্য ও জামিনযোগ্য।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.59: Schedule items 1,4,5,11,13,15,17,19,23 are cognizable & non-bailable; other specified items are non-cognizable & bailable.',
      appliesWhen: 'ঔষধ ও কসমেটিকস্ মামলায় পুলিশ সরাসরি গ্রেফতার করতে পারে কি না বা জামিন মিলবে কি না জানতে।',
      doesNotApplyWhen: 'সাধারণ মাদক মামলায় (মাদকদ্রব্য নিয়ন্ত্রণ আইন ২০১৮ আলাদা)।',
      forum: 'ঔষধ আদালত / জুডিসিয়াল ম্যাজিস্ট্রেট / দায়রা জজ',
    },
    relatedProvisions: ['drugs-2023-54', 'drugs-2023-63'],
  },
  {
    id: 'drugs-2023-63',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 63',
    title: {
      en: 'Application of Mobile Courts Act, 2009 to Drug & Cosmetic Offences (Section 63)',
      bn: 'ঔষধ ও কসমেটিকস্ অপরাধে মোবাইল কোর্ট (ভ্রাম্যমাণ আদালত) পরিচালনা (ধারা ৬৩)',
    },
    keywords: [
      'drugs mobile court 2023', 'executive magistrate pharmacy raid', 'drugs section 63',
      'ফার্মেসিতে মোবাইল কোর্ট', 'ভ্রাম্যমাণ আদালত ঔষধ', 'ঔষধ ও কসমেটিকস আইন ৬৩',
    ],
    plainExplanation: {
      en: 'Authorizes Executive Magistrates under the Mobile Court Act, 2009 to take instant summary cognizance and penalize scheduled offences under the Drugs and Cosmetics Act, 2023 on the spot.',
      bn: 'ধারা ৬৩ অনুযায়ী মোবাইল কোর্ট আইন, ২০০৯-এর অধীনে নির্বাহী ম্যাজিস্ট্রেট ঘটনাস্থলেই তাৎক্ষণিকভাবে নকল, ভেজাল, মেয়াদোত্তীর্ণ বা লাইসেন্সহীন ঔষধ ও কসমেটিকস্ বিক্রয়ের বিচার ও দণ্ড দিতে পারেন।',
    },
    caution: {
      en: 'Report urgent pharmacy violations to the local UNO/DC Executive Magistrate or DGDA district officer for rapid mobile-court inspection.',
      bn: 'মেয়াদোত্তীর্ণ বা নকল ঔষধ বিক্রির তাৎক্ষণিক প্রতিকারের জন্য স্থানীয় ইউএনও/ডিসি বা ঔষধ প্রশাসন কর্মকর্তাকে জানান।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৬৩: এই আইনের অধীন অপরাধসমূহে মোবাইল কোর্ট আইন ২০০৯ অনুযায়ী তাৎক্ষণিক ভ্রাম্যমাণ আদালত পরিচালনা করা যায়।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.63: Empowers Executive Magistrates to conduct spot trials under the Mobile Court Act 2009 for drug/cosmetic offences.',
      appliesWhen: 'অবৈধ ফার্মেসি বা নকল ঔষধ বিক্রির বিরুদ্ধে দ্রুত ভ্রাম্যমাণ আদালতের অভিযানের প্রক্রিয়া জানতে।',
      doesNotApplyWhen: 'গুরুতর অ-জামিনযোগ্য মামলার পূর্ণাঙ্গ বিচার (যা ঔষধ আদালতে দায়ের হয়)।',
      forum: 'এক্সিকিউটিভ ম্যাজিস্ট্রেট (মোবাইল কোর্ট) / জেলা প্রশাসন / DGDA',
    },
    relatedProvisions: ['drugs-2023-40', 'drugs-2023-54'],
  },
  {
    id: 'drugs-2023-70',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 70',
    title: {
      en: 'Ban on Hawking or Selling Drugs on Streets, Footpaths, Buses & Parks (Section 70)',
      bn: 'রাস্তা, ফুটপাত, পার্ক বা বাসে ফেরি করে যেকোনো ঔষধ বিক্রয় নিষিদ্ধ (ধারা ৭০)',
    },
    keywords: [
      'street medicine hawking illegal', 'selling herbal medicine bus footpath', 'drugs section 70',
      'বাসে ঔষধ বিক্রি নিষিদ্ধ', 'ফুটপাতে ঔষধ বিক্রি আইন', 'ফেরি করে ঔষধ বিক্রি', 'ঔষধ ও কসমেটিকস আইন ৭০',
    ],
    plainExplanation: {
      en: 'Strictly prohibits hawking, selling, or offering free distribution of allopathic, unani, ayurvedic, homeopathic, biochemic, or herbal medicines on public roads, highways, footpaths, parks, or inside public buses/trains/launches.',
      bn: 'ধারা ৭০ অনুযায়ী জনসাধারণের চলাচলের পথ, মহাসড়ক, ফুটপাত, পার্ক বা বাস-ট্রেন-লঞ্চে অ্যালোপ্যাথিক, ইউনানী, আয়ুর্বেদিক, হোমিওপ্যাথিক বা হারবাল কোনো ঔষধ ফেরি করে বিক্রি বা বিতরণের প্রস্তাব সম্পূর্ণ নিষিদ্ধ।',
    },
    caution: {
      en: 'Never buy unregulated herbal or allopathic tablets/syrups from street or bus hawkers.',
      bn: 'বাসে বা ফুটপাতে ফেরি করা অনুমোদনহীন ঔষধ স্বাস্থ্যঝুঁকিপূর্ণ ও আইনত দণ্ডনীয়।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৭০: রাস্তা, ফুটপাত, মহাসড়ক, পার্ক বা গণপরিবহণে ফেরি করে অ্যালোপ্যাথিক/আয়ুর্বেদিক/হারবাল ঔষধ বিক্রি ও বিতরণ নিষিদ্ধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.70: Strictly bans hawking or offering allopathic, unani, ayurvedic, homeopathic, or herbal medicines on streets, parks, or public transport.',
      appliesWhen: 'ফুটপাতে, রাস্তায় বা বাসে-লঞ্চে ফেরি করে ঔষধ বিক্রির বৈধতা সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'নিবন্ধিত ফার্মেসিতে ধারা ১৪ ও ৪৫ মেনে ঔষধ বিক্রির ক্ষেত্রে।',
      forum: 'মোবাইল কোর্ট / পুলিশ / ঔষধ প্রশাসন অধিদপ্তর',
    },
    relatedProvisions: ['drugs-2023-14', 'drugs-2023-63'],
  },
  {
    id: 'drugs-2023-72',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 72',
    title: {
      en: 'Prohibition on Prescribing Unregistered Medicines (Section 72)',
      bn: 'অনিবন্ধিত ঔষধের প্রেসক্রিপশন (ব্যবস্থাপত্র) দেওয়া নিষিদ্ধ (ধারা ৭২)',
    },
    keywords: [
      'unregistered medicine prescription', 'drugs section 72', 'doctor unregistered drug',
      'অনিবন্ধিত ঔষধ প্রেসক্রিপশন', 'অনুমোদনহীন ঔষধ লেখা নিষিদ্ধ', 'ঔষধ ও কসমেটিকস আইন ৭২',
    ],
    plainExplanation: {
      en: 'Prohibits prescribing unregistered medicines except in special circumstances with proper regulatory/safety grounds, ensuring patients are not exposed to unapproved or unsafe pharmaceuticals.',
      bn: 'ধারা ৭২ অনুযায়ী নিবন্ধনহীন বা ঔষধ প্রশাসনের অনুমোদনবিহীন কোনো ঔষধ প্রেসক্রিপশনে লেখা নিষিদ্ধ।',
    },
    caution: {
      en: 'Verify DGDA registration/DAR number on prescribed imported or unfamiliar medicines.',
      bn: 'প্রেসক্রিপশনে লেখা ঔষধ অনুমোদিত কি না সন্দেহ হলে DAR নম্বর ও প্যাকেজিং যাচাই করুন।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৭২: ঔষধ প্রশাসন অধিদপ্তরের নিবন্ধনবিহীন কোনো ঔষধ প্রেসক্রিপশনে দেওয়া নিষিদ্ধ।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.72: Prohibits prescribing unregistered medicines to protect patients from unapproved pharmaceuticals.',
      appliesWhen: 'অনুমোদনহীন বা অনিবন্ধিত ঔষধ প্রেসক্রাইব করার অভিযোগ বা নিয়ম জানতে।',
      doesNotApplyWhen: 'সরকারিভাবে নিবন্ধিত জেনেরিক বা ব্র্যান্ডের অনুমোদিত ঔষধের ক্ষেত্রে।',
      forum: 'ঔষধ প্রশাসন অধিদপ্তর (DGDA) / BMDC',
    },
    relatedProvisions: ['drugs-2023-40', 'drugs-2023-54'],
  },
  {
    id: 'drugs-2023-82',
    actId: 'act_drugs_cosmetics_2023',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 82',
    title: {
      en: 'Repeal of Drugs Act 1940 & Drugs Ordinance 1982 and Savings Clause (Section 82)',
      bn: 'ড্রাগস অ্যাক্ট ১৯৪০ ও ড্রাগস অর্ডিন্যান্স ১৯৮২ রহিতকরণ এবং হেফাজত বিধান (ধারা ৮২)',
    },
    keywords: [
      'drugs control ordinance 1982 repealed', 'drugs act 2023 section 82', 'active drug law bangladesh',
      'ড্রাগস অর্ডিন্যান্স ১৯৮২ বাতিল', 'নতুন ঔষধ আইন ২০২৩ কার্যকর', 'ঔষধ ও কসমেটিকস আইন ৮২',
    ],
    plainExplanation: {
      en: 'Repeals the Drugs Act, 1940 and the Drugs (Control) Ordinance, 1982 while saving existing licenses, pending Drug Court cases, and compatible rules under the active Drugs and Cosmetics Act, 2023.',
      bn: 'ধারা ৮২ অনুযায়ী ১৯৪০ সালের ড্রাগস অ্যাক্ট এবং ১৯৮২ সালের ড্রাগস (কন্ট্রোল) অর্ডিন্যান্স বাতিল করা হয়েছে; তবে চলমান মামলা ও বৈধ লাইসেন্সগুলো ২০২৩ সালের এই নতুন আইনের অধীনেই বহাল ও নিষ্পত্তিযোগ্য থাকবে।',
    },
    caution: {
      en: 'Always cite the Drugs and Cosmetics Act, 2023 for any new violation; never advise repealed 1940/1982 statutes as current active law.',
      bn: 'নতুন কোনো ঘটনায় ১৯৮২ অধ্যাদেশ নয়, সক্রিয় ঔষধ ও কসমেটিকস্ আইন, ২০২৩ উল্লেখ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'ঔষধ ও কসমেটিকস্ আইন ২০২৩ ধারা ৮২: ১৯৪০ সালের ড্রাগস অ্যাক্ট ও ১৯৮২ সালের ড্রাগস অর্ডিন্যান্স বাতিল করে ২০২৩ সালের আইন কার্যকর করা হয়েছে; পূর্বের চলমান মামলা ও লাইসেন্স হেফাজত থাকবে।',
      coreRuleEn: 'Drugs & Cosmetics Act 2023 s.82: Repeals the Drugs Act 1940 and Drugs (Control) Ordinance 1982 while saving existing licenses and pending Drug Court cases.',
      appliesWhen: '১৯৮২ সালের ঔষধ অধ্যাদেশ এখনো চালু আছে কি না বা বর্তমানে কোন ঔষধ আইন কার্যকর তা জানতে চাইলে।',
      doesNotApplyWhen: 'নতুন ঔষধ বা কসমেটিকস্ অপরাধের দণ্ড নির্ধারণে (সেখানে ধারা ৩৭-৪০ ও ৫৪ প্রযোজ্য)।',
      forum: 'ঔষধ আদালত / ঔষধ প্রশাসন অধিদপ্তর (DGDA)',
    },
    relatedProvisions: ['drugs-2023-54', 'drugs-2023-40'],
  },

  // ======================== 2. Overseas Employment and Migrants Act, 2013 ========================
  {
    id: 'migrants-14a',
    actId: 'act_overseas_employment_2013',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 14A',
    title: {
      en: 'Regulation of Sub-Agents / Brokers (Dalal) Appointed by Recruiting Agents (Section 14A)',
      bn: 'বৈদেশিক কর্মসংস্থানে নিবন্ধিত সাব-এজেন্ট বা দালাল নিয়োগের বাধ্যবাধকতা (ধারা ১৪ক)',
    },
    keywords: [
      'dalal visa fraud law bangladesh', 'recruiting sub agent 14a', 'overseas employment broker',
      'ভিসা দালাল আইন', 'সাব এজেন্ট নিবন্ধন', 'বিদেশ যাওয়ার দালাল', 'অভিবাসী আইন ১৪ক',
    ],
    plainExplanation: {
      en: 'Added by amendment: a recruiting agent may only appoint a REGISTERED sub-agent/representative in prescribed manner—unregistered middlemen (dalals) taking money illegally commit a punishable offence.',
      bn: 'সংশোধিত ধারা ১৪ক অনুযায়ী কেবল রিক্রুটিং এজেন্ট নির্ধারিত পদ্ধতিতে নিবন্ধিত সাব-এজেন্ট বা প্রতিনিধি নিয়োগ করতে পারবে; অনিবন্ধিত দালালের মাধ্যমে লোক পাঠানো বা টাকা নেওয়া বেআইনি।',
    },
    caution: {
      en: 'Never pay cash to an unregistered dalal; verify BMET recruiting license and registered representative status at bmet.gov.bd before paying.',
      bn: 'বিদেশ যাওয়ার আগে বিএমইটি (BMET) ওয়েবসাইটে রিক্রুটিং এজেন্সির লাইসেন্স ও সাব-এজেন্ট নিবন্ধন যাচাই করুন এবং ব্যাংকের মাধ্যমে টাকা দিন।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ১৪ক: রিক্রুটিং এজেন্ট কেবল বিধি অনুযায়ী নিবন্ধিত সাব-এজেন্ট নিয়োগ করতে পারবে; ধারা ৩৫ অনুযায়ী লঙ্ঘন দণ্ডনীয়।',
      coreRuleEn: 'Overseas Employment Act 2013 s.14A: Recruiting agents may only appoint registered sub-agents/representatives under rules; unlicensed brokers violate s.31/35.',
      appliesWhen: 'বিদেশ পাঠানোর দালাল বা সাব-এজেন্টের বৈধতা যাচাই করতে চাইলে।',
      doesNotApplyWhen: 'দেশীয় কারখানা বা ইপিজেড চাকরির নিয়োগে (সেখানে শ্রম আইন ২০০৬ / ইপিজেড শ্রম আইন প্রযোজ্য)।',
      forum: 'BMET (জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো) / প্রবাসী কল্যাণ মন্ত্রণালয়',
    },
    relatedProvisions: ['migrants-31', 'migrants-33', 'migrants-43'],
  },
  {
    id: 'migrants-15',
    actId: 'act_overseas_employment_2013',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 15',
    title: {
      en: 'Statutory Duties & Liabilities of Licensed Recruiting Agents (Section 15)',
      bn: 'রিক্রুটিং এজেন্টের আইনগত দায়িত্ব ও কর্তব্য (ধারা ১৫)',
    },
    keywords: [
      'recruiting agent duties bangladesh', 'bmet recruiting agency responsibility',
      'রিক্রুটিং এজেন্টের দায়িত্ব', 'এজেন্সির প্রতারণা দায়', 'অভিবাসী আইন ১৫',
    ],
    plainExplanation: {
      en: 'Makes the recruiting agent legally responsible for protecting migrant worker interests, ensuring genuine jobs, transparent fees, valid clearance, and honoring contract terms.',
      bn: 'ধারা ১৫ অনুযায়ী অভিবাসী কর্মীর স্বার্থ রক্ষা, বৈধ চাহিদাপত্র ও চুক্তি অনুযায়ী কাজ নিশ্চিত করা রিক্রুটিং এজেন্টের সংবিধিবদ্ধ দায়িত্ব।',
    },
    caution: {
      en: 'Recruiting agents are strictly liable for violations by their sub-agents or partner employers abroad.',
      bn: 'বিদেশে গিয়ে প্রতিশ্রুত কাজ বা বেতন না পেলে সংশ্লিষ্ট রিক্রুটিং এজেন্সির বিরুদ্ধে BMET ও আদালতে অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ১৫: বৈধ ভিসা, সঠিক কর্মসংস্থান ও অভিবাসী কর্মীর স্বার্থ সুরক্ষা নিশ্চিত করা রিক্রুটিং এজেন্টের আইনগত দায়িত্ব।',
      coreRuleEn: 'Overseas Employment Act 2013 s.15: Imposes statutory responsibility on recruiting agents to safeguard migrant workers and honor overseas job terms.',
      appliesWhen: 'রিক্রুটিং এজেন্সির দায়দায়িত্ব বা বিদেশে প্রতিশ্রুত কাজ না পাওয়ার প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ দেশীয় চাকরি বা অভ্যন্তরীণ শ্রম বিরোধের ক্ষেত্রে।',
      forum: 'BMET (০৮০০০-১২৩০৪ / প্রবাসী হেল্পডেস্ক) / প্রবাসী কল্যাণ মন্ত্রণালয়',
    },
    relatedProvisions: ['migrants-22', 'migrants-28', 'migrants-43'],
  },
  {
    id: 'migrants-21',
    actId: 'act_overseas_employment_2013',
    categories: ['work', 'consumer'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 21',
    title: {
      en: 'Government-Fixed Maximum Migration Cost Limit (Section 21)',
      bn: 'সরকার নির্ধারিত সর্বোচ্চ অভিবাসন ব্যয় সীমা (ধারা ২১)',
    },
    keywords: [
      'migration cost limit bangladesh', 'overcharging visa fee', 'abhibashon bay',
      'অভিবাসন ব্যয়ের সর্বোচ্চ সীমা', 'ভিসার অতিরিক্ত টাকা', 'সরকার নির্ধারিত বিদেশ খরচ', 'অভিবাসী আইন ২১',
    ],
    plainExplanation: {
      en: 'Empowers the Government to fix the maximum migration cost cap per country/sector so recruiting agents cannot extort excessive amounts from departing workers.',
      bn: 'ধারা ২১ অনুযায়ী বিদেশে যাওয়ার জন্য সরকার দেশভেদে সর্বোচ্চ অভিবাসন ব্যয় নির্ধারণ করে দেয়; এর বেশি টাকা দাবি বা গ্রহণ করা বেআইনি।',
    },
    caution: {
      en: 'Excess money taken beyond the govt-fixed migration fee can be recovered under Section 43 and penalized under Section 31.',
      bn: 'সরকার নির্ধারিত খরচের চেয়ে বেশি টাকা নিলে ধারা ৪৩ অনুযায়ী সেই বাড়তি টাকা ফেরত পাওয়ার ও ধারা ৩১-এ বিচারের সুযোগ রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ২১: সরকার কর্তৃক নির্ধারিত সর্বোচ্চ অভিবাসন ব্যয়ের বেশি অর্থ কোনো রিক্রুটিং এজেন্ট বা দালাল গ্রহণ করতে পারবে না।',
      coreRuleEn: 'Overseas Employment Act 2013 s.21: Authorizes Government to cap maximum migration costs; overcharging violates the Act (recoverable under s.43).',
      appliesWhen: 'ভিসা ও বিদেশ যাওয়ার জন্য এজেন্ট অতিরিক্ত টাকা দাবি বা আদায় করলে।',
      doesNotApplyWhen: 'দেশীয় চাকরির নিয়োগ বা সাধারণ ব্যক্তিগত ঋণের ক্ষেত্রে।',
      forum: 'BMET / প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয়',
    },
    relatedProvisions: ['migrants-31', 'migrants-43'],
  },
  {
    id: 'migrants-22',
    actId: 'act_overseas_employment_2013',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 22',
    title: {
      en: 'Mandatory Bilingual Written Employment Contract Before Departure (Section 22)',
      bn: 'বিদেশে যাওয়ার পূর্বে বাধ্যতামূলক লিখিত কর্মসংস্থান চুক্তি (ধারা ২২)',
    },
    keywords: [
      'overseas employment contract bangladesh', 'migrant worker written contract',
      'বিদেশ কর্মসংস্থান চুক্তি', 'চাকরির চুক্তিপত্র বিদেশ', 'অভিবাসী আইন ২২',
    ],
    plainExplanation: {
      en: 'Requires a written employment contract (signed by agent/employer and worker in a language understandable to the worker) stating wages, overtime, leave, accommodation, medical care, and repatriation before departure.',
      bn: 'ধারা ২২ অনুযায়ী বিদেশে যাওয়ার আগেই কর্মীর বোধগম্য ভাষায় বেতন, কাজের সময়, ওভারটাইম, থাকা-খাওয়া ও চিকিৎসা সুবিধা উল্লেখ করে লিখিত চুক্তি সম্পাদন বাধ্যতামূলক।',
    },
    caution: {
      en: 'Always obtain a signed copy of the Section 22 employment contract and BMET Smart Card before travelling abroad.',
      bn: 'বিদেশে যাওয়ার পূর্বে অবশ্যই স্বাক্ষরিত চাকরির চুক্তিপত্রের কপি ও বিএমইটি স্মার্ট কার্ড বুঝে নিন।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ২২: বিদেশগামী কর্মীর জন্য বেতন, ওভারটাইম, বাসস্থান ও চিকিৎসা শর্তসহ বোধগম্য ভাষায় লিখিত কর্মসংস্থান চুক্তি বাধ্যতামূলক।',
      coreRuleEn: 'Overseas Employment Act 2013 s.22: Mandates a written employment contract detailing wages, overtime, leave, accommodation, and healthcare before departure.',
      appliesWhen: 'বিদেশ যাওয়ার আগে চাকরির শর্ত বা লিখিত চুক্তিপত্রের অধিকার জানতে চাইলে।',
      doesNotApplyWhen: 'বাংলাদেশের অভ্যন্তরের চাকরিতে (সেখানে শ্রম আইন ২০০৬ ধারা ৫ প্রযোজ্য)।',
      forum: 'BMET / শ্রম কল্যাণ উইং (বিদেশস্থ দূতাবাস)',
    },
    relatedProvisions: ['migrants-15', 'migrants-28'],
  },
  {
    id: 'migrants-27',
    actId: 'act_overseas_employment_2013',
    categories: ['rights', 'work'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 27',
    title: {
      en: 'Right of Migrant Workers to Free Legal Aid (Section 27)',
      bn: 'অভিবাসী কর্মীর সরকারি আইনগত সহায়তা পাওয়ার অধিকার (ধারা ২৭)',
    },
    keywords: [
      'migrant worker legal aid', 'overseas victim free lawyer',
      'প্রবাসী কর্মী বিনামূল্যে আইনজীবী', 'অভিবাসী আইন ২৭',
    ],
    plainExplanation: {
      en: 'Entitles migrant workers who suffer fraud, non-payment, or contract breach to receive free legal aid and assistance.',
      bn: 'ধারা ২৭ অনুযায়ী প্রতারণা বা চুক্তি ভঙ্গের শিকার অভিবাসী কর্মী বা তার পরিবার আইনগত সহায়তা (লিগ্যাল এইড) পাওয়ার অধিকারী।',
    },
    caution: {
      en: 'Combine BMET legal assistance with National Legal Aid Helpline 16699 for court filings in Bangladesh.',
      bn: 'বিএমইটি-র পাশাপাশি জাতীয় আইনগত সহায়তা হেল্পলাইন 16699-এ যোগাযোগ করেও বিনা খরচে মামলা চালাতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ২৭: প্রতারণা বা নির্যাতনের শিকার অভিবাসী কর্মী ও তার পরিবার সরকারি আইনগত সহায়তা পাওয়ার অধিকারী।',
      coreRuleEn: 'Overseas Employment Act 2013 s.27: Guarantees migrant workers statutory right to legal aid for fraud or contract violations.',
      appliesWhen: 'ভিসা প্রতারণার শিকার হয়ে অর্থভাবে মামলা করতে না পারলে।',
      doesNotApplyWhen: 'সাধারণ সচ্ছল ব্যক্তির বাণিজ্যিক মামলায়।',
      forum: 'BMET / জেলা লিগ্যাল এইড অফিস (হেল্পলাইন 16699)',
    },
    relatedProvisions: ['migrants-28', 'legal-aid-16'],
  },
  {
    id: 'migrants-28',
    actId: 'act_overseas_employment_2013',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 28',
    title: {
      en: 'Right to File Civil Suit for Compensation Alongside Criminal Case (Section 28)',
      bn: 'ফৌজদারি মামলার পাশাপাশি ক্ষতিপূরণের দেওয়ানি মামলা দায়েরের অধিকার (ধারা ২৮)',
    },
    keywords: [
      'migrant compensation suit', 'sue recruiting agent civil', 'overseas employment 28',
      'বিদেশ প্রতারণা ক্ষতিপূরণ মামলা', 'অভিবাসী কর্মী দেওয়ানি মামলা', 'অভিবাসী আইন ২৮',
    ],
    plainExplanation: {
      en: 'Without limiting criminal prosecution under this Act, any migrant worker or affected person harmed by breach of the Act or employment contract may file a civil suit for monetary compensation.',
      bn: 'ধারা ২৮ অনুযায়ী ফৌজদারি মামলা চলার পাশাপাশি, আইন বা কর্মসংস্থান চুক্তি ভঙ্গের কারণে ক্ষতিগ্রস্ত অভিবাসী কর্মী বা অন্য যেকোনো ব্যক্তি আর্থিক ক্ষতিপূরণ আদায়ের জন্য দেওয়ানি মামলাও দায়ের করতে পারবেন।',
    },
    caution: {
      en: 'Keep bank receipts, passport stamps, visas, and written contracts as evidence for both BMET recovery (s.43) and civil compensation (s.28).',
      bn: 'ব্যাংক জমার রসিদ, ভিসা কপি, পাসপোর্ট ও চুক্তিপত্র প্রমাণ হিসেবে সংরক্ষণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ২৮: ফৌজদারি মামলার পাশাপাশি প্রতারণা বা চুক্তি লঙ্ঘনে ক্ষতিগ্রস্ত কর্মী আর্থিক ক্ষতিপূরণের জন্য দেওয়ানি মামলা করতে পারবেন।',
      coreRuleEn: 'Overseas Employment Act 2013 s.28: Grants migrant workers/victims the right to sue civilly for compensation without prejudice to criminal proceedings.',
      appliesWhen: 'ভিসা প্রতারণা বা বিদেশে চুক্তি ভঙ্গের কারণে আর্থিক ক্ষতিপূরণ আদায় করতে চাইলে।',
      doesNotApplyWhen: 'বাংলাদেশের অভ্যন্তরীণ কারখানার বকেয়া মজুরি দাবিতে (তা শ্রম আদালত ধারা ১৩২-এ যাবে)।',
      forum: 'দেওয়ানি আদালত (Civil Court) / BMET',
    },
    relatedProvisions: ['migrants-31', 'migrants-43'],
  },
  {
    id: 'migrants-31',
    actId: 'act_overseas_employment_2013',
    categories: ['threats', 'work'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 31',
    title: {
      en: 'Punishment for Visa/Migration Fraud, False Promises & Withholding Passports (Up to 5 Years + Min 1 Lakh) (Section 31)',
      bn: 'ভিসা প্রতারণা, মিথ্যা আশ্বাসে টাকা নেওয়া বা পাসপোর্ট আটকে রাখার দণ্ড (সর্বোচ্চ ৫ বছর + ন্যূনতম ১ লক্ষ টাকা) (ধারা ৩১)',
    },
    keywords: [
      'visa fraud punishment bangladesh', 'passport withheld by agent', 'dalal took money visa',
      'ভিসা প্রতারণার শাস্তি', 'পাসপোর্ট আটকে রাখা', 'বিদেশে পাঠানোর নামে টাকা আত্মসাৎ', 'ভুয়া চাকরির আশ্বাস', 'অভিবাসী আইন ৩১',
    ],
    plainExplanation: {
      en: 'Sending workers abroad unlawfully, taking money/valuables under false promises of overseas jobs, unlawfully holding a migrant’s passport/visa/documents, or luring with false salary assurances carries up to 5 years imprisonment AND minimum 1 lakh BDT fine.',
      bn: 'ধারা ৩১ অনুযায়ী অবৈধভাবে বিদেশে পাঠানো, বিদেশে চাকরির মিথ্যা আশ্বাসে টাকা নেওয়া, বৈধ কারণ ছাড়া পাসপোর্ট বা ভিসা আটকে রাখা বা বেশি বেতনের মিথ্যা লোভ দেখিয়ে চুক্তি করালে অনধিক 5 বছর কারাদণ্ড এবং অন্যূন 1 লক্ষ টাকা অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'Notice Section 31 also specifically criminalizes illegally withholding someone’s passport or immigration papers!',
      bn: 'কোনো এজেন্ট বা দালাল পাসপোর্ট আটকে রাখলে বা মিথ্যা আশ্বাসে টাকা নিলে থানা, BMET এবং আদালতে ধারা ৩১ অনুযায়ী মামলা করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ৩১: বিদেশে চাকরির মিথ্যা আশ্বাসে টাকা নেওয়া, পাসপোর্ট/ভিসা আটকে রাখা বা প্রতারণায় অনধিক 5 বছর কারাদণ্ড ও অন্যূন 1 লক্ষ টাকা অর্থদণ্ড।',
      coreRuleEn: 'Overseas Employment Act 2013 s.31: Punishes overseas job fraud, taking money on false promises, or unlawfully withholding passports/visas with up to 5 yrs jail & >=1 lakh BDT fine.',
      appliesWhen: 'বিদেশ যাওয়ার ভিসা/চাকরি দেওয়ার নামে দালাল টাকা আত্মসাৎ করলে বা পাসপোর্ট আটকে রাখলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ ঋণ প্রতারণায় যেখানে বিদেশগামী কর্মসংস্থানের বিষয় নেই (সেখানে দণ্ডবিধি ৪২০ বা এনআই ১৩৮)।',
      forum: 'জুডিসিয়াল ম্যাজিস্ট্রেট / থানা / BMET / মোবাইল কোর্ট (ধারা ৪০)',
    },
    relatedProvisions: ['migrants-33', 'migrants-43', 'penal-420'],
  },
  {
    id: 'migrants-33',
    actId: 'act_overseas_employment_2013',
    categories: ['threats', 'work'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 33',
    title: {
      en: 'Punishment for Illegal Visa / Work Permit Buying & Selling (2–7 Years + Min 3 Lakh) (Section 33)',
      bn: 'অবৈধভাবে ভিসা বা কার্যানুমতিপত্র সংগ্রহ ও কেনাবেচার দণ্ড (২–৭ বছর সশ্রম কারাদণ্ড + ৩ লক্ষ টাকা) (ধারা ৩৩)',
    },
    keywords: [
      'visa trading punishment', 'buying selling work permit', 'overseas employment 33',
      'ভিসা কেনাবেচা শাস্তি', 'ফ্রি ভিসা কেনাবেচা অপরাধ', 'অভিবাসী আইন ৩৩',
    ],
    plainExplanation: {
      en: 'Obtaining demand letters, visas, or work permits through unlawful means and buying or selling them inside Bangladesh is punishable with 2 to 7 years rigorous imprisonment AND minimum 3 lakh BDT fine.',
      bn: 'ধারা ৩৩ অনুযায়ী বৈদেশিক কর্মসংস্থানের চাহিদাপত্র, ভিসা বা ওয়ার্ক পারমিট অবৈধ উপায়ে সংগ্রহ করে দেশে ক্রয়-বিক্রয় করলে সর্বনিম্ন 2 বছর থেকে 7 বছর সশ্রম কারাদণ্ড এবং অন্যূন 3 লক্ষ টাকা জরিমানা হবে।',
    },
    caution: {
      en: 'Informal "visa trading" between middlemen is strictly illegal under Section 33.',
      bn: 'ভিসা ও ওয়ার্ক পারমিট অবৈধভাবে কেনাবেচা ২–৭ বছর সশ্রম কারাদণ্ডযোগ্য অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ৩৩: অবৈধ উপায়ে চাহিদাপত্র, ভিসা বা ওয়ার্ক পারমিট সংগ্রহ ও ক্রয়-বিক্রয়ে 2 থেকে 7 বছর সশ্রম কারাদণ্ড ও অন্যূন 3 লক্ষ টাকা অর্থদণ্ড।',
      coreRuleEn: 'Overseas Employment Act 2013 s.33: Unlawful acquisition and buying/selling of overseas demand letters, visas, or work permits carries 2–7 yrs RI & >=3 lakh BDT fine.',
      appliesWhen: 'দালাল চক্রের মাধ্যমে ভিসা বা ওয়ার্ক পারমিট অবৈধভাবে কেনাবেচার ঘটনায়।',
      doesNotApplyWhen: 'সরকারি বিধি মেনে বৈধভাবে বিএমইটি ছাড়পত্র নেওয়া প্রক্রিয়ায়।',
      forum: 'ম্যাজিস্ট্রেট আদালত / থানা / BMET',
    },
    relatedProvisions: ['migrants-31', 'migrants-43'],
  },
  {
    id: 'migrants-43',
    actId: 'act_overseas_employment_2013',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 43',
    title: {
      en: 'Government Recovery & Refund of Unlawfully Collected Money to Victims (Section 43)',
      bn: 'দালাল বা এজেন্টের নেওয়া অবৈধ টাকা উদ্ধার ও ক্ষতিগ্রস্তকে ফেরত প্রদান (ধারা ৪৩)',
    },
    keywords: [
      'recover visa fraud money bmet', 'refund overcharged migration fee', 'overseas employment 43',
      'ভিসার টাকা ফেরত', 'দালালের কাছ থেকে টাকা আদায়', 'বিএমইটি টাকা উদ্ধার', 'অভিবাসী আইন ৪৩',
    ],
    plainExplanation: {
      en: 'Empowers the Government (via BMET inquiry & written order) to recover money illegally collected in breach of this Act—including filing recovery/compensation suits—and pay the recovered amount directly back to the victimized migrant worker.',
      bn: 'ধারা ৪৩ অনুযায়ী আইন লঙ্ঘন করে নেওয়া টাকা সরকার তদন্ত করে লিখিত আদেশে সংশ্লিষ্ট ব্যক্তির কাছ থেকে উদ্ধার বা মামলা করে আদায় করতে পারবে এবং সেই অর্থ সরাসরি ক্ষতিগ্রস্ত কর্মীকে ফেরত দেবে।',
    },
    caution: {
      en: 'File a formal complaint online at BMET Grievance Management or in person at the District Employment & Manpower Office (DEMO) with payment proof.',
      bn: 'ব্যাংক রসিদ বা প্রমাণসহ বিএমইটি-র অনলাইন অভিযোগ পোর্টালে বা জেলা কর্মসংস্থান ও জনশক্তি অফিসে (DEMO) অভিযোগ দাখিল করুন।',
    },
    modelDigest: {
      coreRuleBn: 'বৈদেশিক কর্মসংস্থান ও অভিবাসী আইন ধারা ৪৩: আইন ভেঙে নেওয়া অতিরিক্ত বা প্রতারণামূলক অর্থ সরকার তদন্ত করে আদায়পূর্বক ক্ষতিগ্রস্ত কর্মীকে ফেরত দেবে।',
      coreRuleEn: 'Overseas Employment Act 2013 s.43: Empowers Government after inquiry to recover money taken in breach of the Act and refund it to the aggrieved worker.',
      appliesWhen: 'দালাল বা এজেন্সি বিদেশ পাঠানোর নামে নেওয়া টাকা ফেরত পেতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ ঋণ বা ব্যবসায়িক পাওনায় (সেখানে চুক্তি আইন বা এনআই ১৩৮)।',
      forum: 'BMET (জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো) / DEMO / প্রবাসী কল্যাণ মন্ত্রণালয়',
    },
    relatedProvisions: ['migrants-21', 'migrants-28', 'migrants-31'],
  },

  // ======================== 3. Artha Rin Adalat Ain, 2003 ========================
  {
    id: 'artharin-5',
    actId: 'act_artha_rin_2003',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 5',
    title: {
      en: 'Exclusive Jurisdiction of Artha Rin Adalat for Bank Loan Recovery Suits (Section 5)',
      bn: 'ব্যাংক ও আর্থিক প্রতিষ্ঠানের ঋণ আদায়ে অর্থঋণ আদালতের একক এখতিয়ার (ধারা ৫)',
    },
    keywords: [
      'artha rin adalat 2003', 'bank loan default court bangladesh', 'mortgage bank suit',
      'অর্থঋণ আদালত আইন', 'ব্যাংক ঋণ মামলা', 'খেলাপি ঋণ আদালত', 'অর্থঋণ আইন ৫',
    ],
    plainExplanation: {
      en: 'Gives the Artha Rin Adalat exclusive jurisdiction over all loan recovery suits filed by scheduled banks and financial institutions (regardless of amount), barring ordinary civil courts.',
      bn: 'ধারা ৫ অনুযায়ী ব্যাংক বা আর্থিক প্রতিষ্ঠানের ঋণ আদায় সংক্রান্ত সব মামলার একচেটিয়া বিচারের এখতিয়ার কেবল অর্থঋণ আদালতের—সাধারণ দেওয়ানি আদালতে এ মামলা হয় না।',
    },
    caution: {
      en: 'Remember: CPC Section 89A does NOT cover Artha Rin suits; mediation under Artha Rin Ain is governed by its own Section 22.',
      bn: 'ব্যাংক ঋণ মামলায় দেওয়ানি কার্যবিধির ৮৯ক নয়, অর্থঋণ আইনের নিজস্ব ধারা ২২ অনুযায়ী মধ্যস্থতা হয়।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ৫: তফসিলি ব্যাংক ও আর্থিক প্রতিষ্ঠানের ঋণ আদায় সংক্রান্ত সকল মামলার একক এখতিয়ার অর্থঋণ আদালতের।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.5: Grants Artha Rin Adalat exclusive jurisdiction over loan recovery suits filed by banks and financial institutions.',
      appliesWhen: 'ব্যাংক লোন বা বন্ধকী ঋণের মামলা কোন আদালতে চলে তা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত লেনদেন বা এনজিও/এমআরএ লাইসেন্সধারী ক্ষুদ্রঋণ বা সাধারণ দেওয়ানি বিরোধে।',
      forum: 'অর্থঋণ আদালত (Joint District Judge Court designated as Artha Rin Adalat)',
    },
    relatedProvisions: ['artharin-12', 'artharin-22', 'artharin-41'],
  },
  {
    id: 'artharin-12',
    actId: 'act_artha_rin_2003',
    categories: ['consumer', 'land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 12',
    title: {
      en: 'Mandatory Auction Attempt of Collateral Before Filing Bank Loan Suit (Section 12)',
      bn: 'মামলা করার পূর্বে ব্যাংক কর্তৃক বন্ধকী জামানত নিলামে বিক্রয়ের বাধ্যবাধকতা (ধারা ১২)',
    },
    keywords: [
      'bank collateral auction section 12', 'artha rin 12 notice', 'mortgaged land auction bank',
      'ব্যাংক বন্ধকী জমি নিলাম', 'ধারা ১২ নিলাম নোটিশ', 'অর্থঋণ আইন ১২',
    ],
    plainExplanation: {
      en: 'Mandates that before suing in Artha Rin Adalat over collateralized loans (with power of attorney to sell), a financial institution must first attempt to sell the mortgaged/pledged collateral via public auction notice (national/local dailies), failing which the suit can proceed.',
      bn: 'ধারা ১২ অনুযায়ী বন্ধকী জমি বা জামানত বিক্রয়ের আমমোক্তারনামা থাকলে ব্যাংক মামলা দায়েরের পূর্বেই পত্রিকায় নিলাম বিজ্ঞপ্তি দিয়ে জামানত বিক্রির চেষ্টা করতে বাধ্য; বিক্রি না হলে তখন অর্থঋণ আদালতে মামলা করবে।',
    },
    caution: {
      en: 'Verify if the bank issued proper 15-day national daily auction notices and accurate reserve valuation under Section 12.',
      bn: 'ব্যাংক বন্ধকী সম্পত্তি নিলামের নোটিশ দিলে বিধি অনুযায়ী নোটিশ ও বাজারমূল্য যাচাই করুন এবং মধ্যস্থতার সুযোগ নিন।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ১২: আমমোক্তারনামাসহ বন্ধকী সম্পত্তি থাকলে ব্যাংক মামলা করার পূর্বেই প্রকাশ্য নিলামে বিক্রির চেষ্টা করতে বাধ্য।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.12: Requires banks with power-of-attorney over mortgaged collateral to attempt public auction sale before suing.',
      appliesWhen: 'ব্যাংক বন্ধকী জমি বা ফ্ল্যাট নিলামের নোটিশ দিলে ঋণগ্রহীতা ও ব্যাংকের নিয়ম জানতে।',
      doesNotApplyWhen: 'জামানতহীন ব্যক্তিগত ঋণ বা সাধারণ ব্যক্তি-টু-ব্যক্তি জমি বন্ধকে (Transfer of Property Act প্রযোজ্য)।',
      forum: 'অর্থঋণ আদালত / সংশ্লিষ্ট ব্যাংক',
    },
    relatedProvisions: ['artharin-33', 'artharin-22'],
  },
  {
    id: 'artharin-22',
    actId: 'act_artha_rin_2003',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 22',
    title: {
      en: 'Mandatory Mediation (Settlement) in Artha Rin Loan Suits (Section 22)',
      bn: 'অর্থঋণ মামলায় বাধ্যতামূলক মধ্যস্থতা ও কিস্তি/আপোস নিষ্পত্তি (ধারা ২২)',
    },
    keywords: [
      'artha rin mediation 22', 'bank loan settlement court', 'adr bank default',
      'ব্যাংক ঋণ আপোস নিষ্পত্তি', 'অর্থঋণ মধ্যস্থতা', 'অর্থঋণ আইন ২২',
    ],
    plainExplanation: {
      en: 'After written statement is filed, the Artha Rin Court must refer the loan suit to mediation between bank and borrower (appointing mutually agreed lawyer/retired judge/retired banker; no court fee or profit-office holder eligible) to settle repayment terms confidentially.',
      bn: 'ধারা ২২ অনুযায়ী অর্থঋণ মামলায় জবাব দাখিলের পর আদালত ব্যাংক ও ঋণগ্রহীতার মধ্যে কিস্তি বা ছাড়ে আপোস নিষ্পত্তির জন্য বাধ্যতামূলকভাবে গোপনীয় মধ্যস্থতায় পাঠান।',
    },
    caution: {
      en: 'Use Section 22 mediation (or Section 38 during execution / Section 44A at appeal) to propose structured instalments and avoid auction/detention.',
      bn: 'নিলাম বা দেওয়ানি জেল এড়াতে ধারা ২২ (বিচারে), ধারা ৩৮ (জারিতে) বা ধারা ৪৪ক (আপিলে) অনুযায়ী মধ্যস্থতায় কিস্তির প্রস্তাব দিন।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ২২: লিখিত জবাব দাখিলের পর অর্থঋণ আদালতে বাধ্যতামূলক গোপনীয় মধ্যস্থতা (আপস) প্রক্রিয়ায় ব্যাংক ও গ্রহীতা ঋণ নিষ্পত্তি করতে পারেন।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.22: Mandates confidential mediation after written statement in bank loan suits to settle repayment terms.',
      appliesWhen: 'ব্যাংক ঋণের মামলায় আদালতের মাধ্যমে আপোস বা কিস্তিতে পরিশোধ করতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ জমি-জমা বা পারিবারিক দেওয়ানি মামলার মধ্যস্থতায় (সেখানে CPC ধারা ৮৯ক প্রযোজ্য)।',
      forum: 'অর্থঋণ আদালত (মধ্যস্থতাকারী / জারি ধারা ৩৮)',
    },
    relatedProvisions: ['artharin-5', 'artharin-47', 'cpc-89a'],
  },
  {
    id: 'artharin-32',
    actId: 'act_artha_rin_2003',
    categories: ['consumer', 'land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 32',
    title: {
      en: 'Objection Against Loan Execution Decree (Requires 25% Deposit or Guarantee) (Section 32)',
      bn: 'অর্থঋণ জারি মামলার বিরুদ্ধে আপত্তি দায়ের ও ২৫% অর্থ জমা (ধারা ৩২)',
    },
    keywords: [
      'artha rin execution objection 32', '25 percent deposit artha rin', 'third party property bank auction',
      'জারি মামলার বিরুদ্ধে আপত্তি', 'অর্থঋণ ২৫ শতাংশ জমা', 'অর্থঋণ আইন ৩২',
    ],
    plainExplanation: {
      en: 'Any third party or aggrieved person filing an objection against attachment/execution of property in an Artha Rin execution case must deposit 25% of the decreed/claimed value (with specified exceptions) so execution is not stalled by frivolous claims.',
      bn: 'ধারা ৩২ অনুযায়ী অর্থঋণ জারি মামলায় সম্পত্তি ক্রোক বা নিলামের বিরুদ্ধে কোনো পক্ষ বা তৃতীয় ব্যক্তি আপত্তি তুললে নির্ধারিত ক্ষেত্রে ২৫% অর্থ বা জামানত জমা দেওয়ার শর্ত প্রযোজ্য।',
    },
    caution: {
      en: 'Check Section 32 deadlines and deposit exemptions strictly before filing execution objections.',
      bn: 'অন্যের সম্পত্তি ভুলে ক্রোক হলে জরুরি ভিত্তিতে নথি ও মূল দলিলসহ ধারা ৩২ অনুযায়ী আপত্তি তুলুন।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ৩২: জারি মামলায় সম্পত্তি ক্রোকের বিরুদ্ধে আপত্তি দাখিলের নিয়ম এবং নির্ধারিত ২৫% অর্থ/জামানত জমার বিধান।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.32: Regulates objections in loan decree execution cases including mandatory 25% deposit requirements.',
      appliesWhen: 'ব্যাংক ঋণের জারি মামলায় সম্পত্তি ক্রোক বা নিলামের বিরুদ্ধে আপত্তি করতে চাইলে।',
      doesNotApplyWhen: 'মূল ডিক্রির বিরুদ্ধে উচ্চ আদালতে আপিল দায়ের (যা ধারা ৪১-এ ৫০% জমা সাপেক্ষে)।',
      forum: 'অর্থঋণ জারি আদালত',
    },
    relatedProvisions: ['artharin-33', 'artharin-41'],
  },
  {
    id: 'artharin-33',
    actId: 'act_artha_rin_2003',
    categories: ['land', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 33',
    title: {
      en: 'Execution Auction Sale of Decreed Property & Certificate to Bank (Section 33)',
      bn: 'অর্থঋণ জারি মামলায় সম্পত্তি নিলাম বিক্রয় ও ব্যাংকের মালিকানা সনদ (ধারা ৩৩)',
    },
    keywords: [
      'artha rin auction section 33', 'bank certificate sale 33',
      'অর্থঋণ নিলাম বিক্রয়', 'ব্যাংকের নিলাম সনদ ৩৩', 'অর্থঋণ আইন ৩৩',
    ],
    plainExplanation: {
      en: 'Governs public auction of attached property during execution (with 15-day notice, sealed tenders, and fallback transfer/possession certificate to the decree-holder bank if no bidder comes at minimum price).',
      bn: 'ধারা ৩৩ অনুযায়ী অর্থঋণ জারি মামলায় আদালতের তত্ত্বাবধানে বন্ধকী/ক্রোককৃত সম্পত্তি প্রকাশ্য নিলামে বিক্রি হয় এবং ক্রেতা না পেলে আইনগত শর্ত পূরণে ব্যাংককে মালিকানা ও দখল সনদ দেওয়া হয়।',
    },
    caution: {
      en: 'Judgment-debtors can still pay decreed dues or request mediation under Section 38 before final confirmation of auction.',
      bn: 'নিলাম চূড়ান্ত হওয়ার আগেই পাওনা পরিশোধ বা ধারা ৩৮ অনুযায়ী মধ্যস্থতার মাধ্যমে সম্পত্তি রক্ষা করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ৩৩: জারি মামলায় আদালতের নিলামে সম্পত্তি বিক্রয়ের প্রক্রিয়া ও ক্রেতা না পেলে শর্তসাপেক্ষে ব্যাংককে সনদ প্রদানের বিধান।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.33: Governs execution auction sales of attached property and issuance of title/possession certificates if unsold.',
      appliesWhen: 'অর্থঋণ আদালতের ডিক্রির পর নিলাম বিক্রয় বা ব্যাংকের মালিকানা সনদ সংক্রান্ত প্রশ্নে।',
      doesNotApplyWhen: 'মামলা দায়েরের আগের প্রাথমিক নিলাম (যা ধারা ১২-এ হয়)।',
      forum: 'অর্থঋণ জারি আদালত',
    },
    relatedProvisions: ['artharin-12', 'artharin-32'],
  },
  {
    id: 'artharin-34',
    actId: 'act_artha_rin_2003',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 34',
    title: {
      en: 'Civil Detention Up to 6 Months for Loan Default — Exemption for Deceased Borrower’s Heirs (Section 34)',
      bn: 'ব্যাংক ঋণখেলাপির সর্বোচ্চ ৬ মাসের দেওয়ানি আটক ও মৃত ঋণগ্রহীতার ওয়ারিশদের অব্যাহতি (ধারা ৩৪)',
    },
    keywords: [
      'artha rin jail 6 months', 'loan default civil detention', 'heirs exempted bank jail',
      'ঋণ খেলাপির দেওয়ানি জেল', 'মৃত ঋণগ্রহীতার ওয়ারিশ জেল নয়', 'অর্থঋণ আইন ৩৪',
    ],
    plainExplanation: {
      en: 'Allows civil detention for up to 6 months on decree-holder’s application to compel payment (or earlier release upon full payment), BUT Section 34(2) & (4) explicitly EXEMPT legal heirs who inherited liability after the original borrower’s death from civil imprisonment.',
      bn: 'ধারা ৩৪ অনুযায়ী ডিক্রির টাকা আদায়ে বাধ্য করতে অর্থঋণ আদালত মূল ঋণখেলাপি বা দায়ী পরিচালককে সর্বোচ্চ 6 মাস দেওয়ানি কারাগারে আটক রাখতে পারেন; তবে ধারা ৩৪(২) ও (৪) অনুযায়ী মূল ঋণগ্রহীতা মারা গেলে তার উত্তরাধিকারী বা ওয়ারিশদের দেওয়ানি কারাগারে আটক রাখা যাবে না।',
    },
    caution: {
      en: 'Deceased borrower’s estate assets can satisfy bank debt, NOT the body/liberty of innocent legal heirs under s.34(2).',
      bn: 'মূল ঋণগ্রহীতার মৃত্যুর পর ওয়ারিশকে দেওয়ানি জেলে পাঠানো বেআইনি—কেবল ত্যক্ত সম্পত্তি থেকে ঋণ আদায়যোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ৩৪: খেলাপিকে আদায়ে বাধ্য করতে সর্বোচ্চ 6 মাস দেওয়ানি আটক রাখা যায়; তবে মৃত ঋণগ্রহীতার ওয়ারিশদের (ধারা ৩৪(২)) দেওয়ানি জেলে আটকানো নিষিদ্ধ।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.34: Permits up to 6 months civil detention of defaulting borrowers, while strictly exempting legal heirs of deceased borrowers (s.34(2)).',
      appliesWhen: 'ব্যাংক ঋণের মামলায় জেল বা ওয়ারিশদের দায়বদ্ধতা সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'চেক ডিজঅনার ফৌজদারি মামলা (সেখানে এনআই অ্যাক্ট ধারা ১৩৮ আলাদাভাবে চলে)।',
      forum: 'অর্থঋণ জারি আদালত',
    },
    relatedProvisions: ['artharin-32', 'ni-138'],
  },
  {
    id: 'artharin-41',
    actId: 'act_artha_rin_2003',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 41',
    title: {
      en: 'Appeal Against Artha Rin Decree: Forum, 30/60-Day Deadlines & 50% Deposit Rule (Section 41)',
      bn: 'অর্থঋণ মামলার আপিল: ৫০% জমা বাধ্যতামূলক এবং ৩০/৬০ দিনের সময়সীমা (ধারা ৪১)',
    },
    keywords: [
      'artha rin appeal 50 percent', 'bank decree appeal high court district judge',
      'অর্থঋণ আপিল ৫০ শতাংশ', 'ব্যাংক মামলায় আপিল সময়সীমা', 'অর্থঋণ আইন ৪১',
    ],
    plainExplanation: {
      en: 'Appeals lie within 60 days to the High Court Division if the decreed amount exceeds 50 lakh BDT, or within 30 days to the District Judge if 50 lakh BDT or less. The appealing borrower MUST deposit 50% of the decreed amount (crediting any 10% already deposited under s.19(3)); banks appealing pay zero deposit.',
      bn: 'ধারা ৪১ অনুযায়ী ডিক্রিকৃত অর্থ 50 লক্ষ টাকার বেশি হলে 60 দিনের মধ্যে হাইকোর্টে এবং 50 লক্ষ টাকা বা কম হলে 30 দিনের মধ্যে জেলা জজ আদালতে আপিল করা যায়। আপিলকারী ঋণগ্রহীতাকে ডিক্রির 50% টাকা জমা দিতে হয় (ধারা ১৯(৩)-এ 10% জমা থাকলে তা বাদ যাবে); ব্যাংক আপিল করলে জমা লাগে না।',
    },
    caution: {
      en: 'Strictly verify the 30-day (District Judge) vs 60-day (High Court) clock and the 50% deposit proof before filing.',
      bn: '৫০% জমা দেওয়ার প্রমাণপত্র ছাড়া অর্থঋণ আপিল আদালতে গৃহীত হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ৪১: ডিক্রি ৫০ লক্ষ টাকার বেশি হলে ৬০ দিনে হাইকোর্টে এবং ৫০ লক্ষ বা কম হলে ৩০ দিনে জেলা জজ আদালতে আপিল করতে হয়; আপিলকারীকে ৫০% টাকা জমা দিতে হবে।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.41: Appeal in >50 lakh cases goes to High Court in 60 days; <=50 lakh to District Judge in 30 days. Borrower must deposit 50% (less any s.19(3) 10%).',
      appliesWhen: 'অর্থঋণ আদালতের রায় বা ডিক্রির বিরুদ্ধে আপিলের সময়সীমা ও জমার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ দেওয়ানি আপিল বা চেক বাউন্স আপিলে (সেখানে CPC বা এনআই ১৩৮/CrPC)।',
      forum: 'জেলা জজ আদালত (<=৫০ লক্ষ, ৩০ দিন) / হাইকোর্ট বিভাগ (>৫০ লক্ষ, ৬০ দিন)',
    },
    relatedProvisions: ['artharin-5', 'artharin-47'],
  },
  {
    id: 'artharin-47',
    actId: 'act_artha_rin_2003',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 47',
    title: {
      en: 'Statutory 200% Cap on Interest/Profit Claimed Over Principal Loan (Section 47)',
      bn: 'আসল ঋণের ওপর সর্বোচ্চ ২০০% সুদ বা মুনাফা দাবির আইনগত সীমা (ধারা ৪৭)',
    },
    keywords: [
      '200 percent interest cap bangladesh', 'artha rin 47 interest limit', 'bank excessive interest claim',
      '২০০ শতাংশ সুদের সীমা', 'ব্যাংক ঋণে সর্বোচ্চ সুদ', 'অর্থঋণ আইন ৪৭',
    ],
    plainExplanation: {
      en: 'Regardless of contract terms, a bank/financial institution CANNOT file an Artha Rin suit claiming total liability exceeding 200% above the original principal loan (i.e., for 100 principal, max total suit claim = 100 + 200 = 300). Any claim above this 200% limit is legally inadmissible.',
      bn: 'ধারা ৪৭ অনুযায়ী চুক্তিতে যা-ই লেখা থাকুক, কোনো ব্যাংক আসল ঋণের ওপর 200%-এর বেশি সুদ/দায় আরোপ করে মামলা করতে পারবে না (অর্থাৎ আসল 100 টাকা হলে সর্বোচ্চ দাবি 100 + 200 = 300 টাকা); এর বেশি দাবি আদালত গ্রহণ করবে না।',
    },
    caution: {
      en: 'Check bank plaint statements carefully; object immediately if pre-suit interest/penal charges exceed 200% of original principal disbursed.',
      bn: 'ব্যাংকের আর্জিতে আসল ঋণের তিন গুণের (আসল + ২০০% সুদ) বেশি দাবি করলে ধারা ৪৭ অনুযায়ী আদালতে আপত্তি জানান।',
    },
    modelDigest: {
      coreRuleBn: 'অর্থঋণ আদালত আইন ধারা ৪৭: চুক্তি যা-ই বলুক, ব্যাংক আসল ঋণের ওপর ২০০%-এর বেশি সুদ যোগ করে (মোট ৩ গুণের বেশি) মামলা করতে পারবে না।',
      coreRuleEn: 'Artha Rin Adalat Ain 2003 s.47: Bars banks from claiming total liability exceeding 200% above principal loan (max 3x principal total); excess claims are inadmissible.',
      appliesWhen: 'ব্যাংক পুরোনো ঋণে আসল টাকার কয়েক গুণ সুদ দাবি করলে আইনি সীমা জানতে।',
      doesNotApplyWhen: 'ব্যক্তিগত সুদ-চুক্তি বা ক্ষুদ্রঋণের রেগুলেশন (যেখানে এমআরএ সার্কুলার প্রযোজ্য)।',
      forum: 'অর্থঋণ আদালত',
    },
    relatedProvisions: ['artharin-5', 'artharin-22'],
  },

  // ======================== 4. Microcredit Regulatory Authority Act, 2006 ========================
  {
    id: 'mra-15',
    actId: 'act_microcredit_2006',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 15',
    title: {
      en: 'Mandatory MRA License for Any Microcredit NGO/MFI Operations (Section 15)',
      bn: 'এমআরএ (MRA) সনদ ছাড়া ক্ষুদ্রঋণ বা এনজিও কিস্তি ব্যবসা সম্পূর্ণ নিষিদ্ধ (ধারা ১৫)',
    },
    keywords: [
      'mra license ngo bangladesh', 'illegal microcredit ngo', 'samity loan license',
      'অবৈধ ক্ষুদ্রঋণ সমিতি', 'এনজিও ঋণ লাইসেন্স', 'এমআরএ সনদ', 'মাইক্রোক্রেডিট আইন ১৫',
    ],
    plainExplanation: {
      en: 'Prohibits any microcredit institution or NGO from operating microfinance/loan collection activities without a valid license/certificate issued by the Microcredit Regulatory Authority (MRA).',
      bn: 'ধারা ১৫ অনুযায়ী মাইক্রোক্রেডিট রেগুলেটরী অথরিটি (MRA)-এর বৈধ সনদ ছাড়া কোনো প্রতিষ্ঠান বা সমিতি ক্ষুদ্রঋণ বা কিস্তি ভিত্তিক ঋণ কার্যক্রম পরিচালনা করতে পারবে না।',
    },
    caution: {
      en: 'Before taking NGO microcredit or depositing savings with a local samity, verify its MRA license number at mra.gov.bd.',
      bn: 'কোনো সমিতি বা এনজিওতে সঞ্চয় জমা বা ঋণ নেওয়ার আগে এমআরএ সনদ আছে কি না যাচাই করুন; অবৈধ সমিতি ধারা ৩৫-এ দণ্ডনীয়।',
    },
    modelDigest: {
      coreRuleBn: 'এমআরএ আইন ২০০৬ ধারা ১৫: মাইক্রোক্রেডিট রেগুলেটরী অথরিটির বৈধ সনদ ছাড়া কোনো এনজিও বা প্রতিষ্ঠান ক্ষুদ্রঋণ কার্যক্রম পরিচালনা করতে পারবে না।',
      coreRuleEn: 'MRA Act 2006 s.15: Strictly prohibits operating any microcredit/MFI institution without an active Microcredit Regulatory Authority license.',
      appliesWhen: 'অবৈধ এনজিও বা লাইসেন্সবিহীন সমিতি ক্ষুদ্রঋণ ব্যবসা করলে।',
      doesNotApplyWhen: 'তফসিলি ব্যাংকের ঋণ (অর্থঋণ আইন ২০০৩) বা সরকারি সমবায় সমিতির নিজস্ব সাধারণ বিধান।',
      forum: 'মাইক্রোক্রেডিট রেগুলেটরী অথরিটি (MRA) / থানা / ম্যাজিস্ট্রেট',
    },
    relatedProvisions: ['mra-17', 'mra-35'],
  },
  {
    id: 'mra-17',
    actId: 'act_microcredit_2006',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 17',
    title: {
      en: 'Compliance with MRA License Conditions, Capital & Borrower Rules (Section 17)',
      bn: 'ক্ষুদ্রঋণ সনদের শর্ত, সুদ ও গ্রাহক সুরক্ষা বিধি মানার বাধ্যবাধকতা (ধারা ১৭)',
    },
    keywords: [
      'mra license conditions', 'ngo microcredit borrower complaint', 'mra rules',
      'এনজিও কিস্তি হয়রানি', 'ক্ষুদ্রঋণ গ্রাহক সুরক্ষা', 'মাইক্রোক্রেডিট আইন ১৭',
    ],
    plainExplanation: {
      en: 'Makes MRA license terms, financial safeguards, interest/service charge caps, and cancellation/suspension provisions legally binding on all licensed microfinance institutions; licenses are strictly non-transferable.',
      bn: 'ধারা ১৭ অনুযায়ী সনদপ্রাপ্ত প্রতিটি ক্ষুদ্রঋণ প্রতিষ্ঠান এমআরএ নির্ধারিত শর্ত, সুদের হার ও গ্রাহক সুরক্ষা বিধি মেনে চলতে বাধ্য; সনদ হস্তান্তরযোগ্য নয় এবং শর্ত ভাঙলে সনদ বাতিল হতে পারে।',
    },
    caution: {
      en: 'Excessive hidden interest, forced savings seizure, or intimidation by licensed MFIs can be reported directly to MRA.',
      bn: 'নিবন্ধিত এনজিও অতিরিক্ত সুদ নিলে বা সঞ্চয় ফেরতে গড়িমসি করলে লিখিতভাবে MRA-তে অভিযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'এমআরএ আইন ২০০৬ ধারা ১৭: সনদপ্রাপ্ত ক্ষুদ্রঋণ প্রতিষ্ঠান এমআরএ নির্ধারিত শর্ত ও গ্রাহক বিধি মানতে বাধ্য; সনদ হস্তান্তরযোগ্য নয়।',
      coreRuleEn: 'MRA Act 2006 s.17: Binds licensed MFIs to MRA regulatory conditions (interest/deposit safeguards), makes licenses non-transferable, and allows suspension/cancellation.',
      appliesWhen: 'নিবন্ধিত ক্ষুদ্রঋণ প্রতিষ্ঠানের শর্ত লঙ্ঘন বা গ্রাহক অভিযোগ সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'বাণিজ্যিক ব্যাংকের ঋণ বিরোধে (অর্থঋণ আদালত আইন ২০০৩ প্রযোজ্য)।',
      forum: 'মাইক্রোক্রেডিট রেগুলেটরী অথরিটি (MRA)',
    },
    relatedProvisions: ['mra-15', 'mra-24', 'mra-35'],
  },
  {
    id: 'mra-24',
    actId: 'act_microcredit_2006',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 24',
    title: {
      en: 'Authorized Functions & Duties of Licensed Microcredit Institutions (Section 24)',
      bn: 'ক্ষুদ্রঋণ প্রতিষ্ঠানের অনুমোদিত ক্ষমতা ও কার্যক্রম (ধারা ২৪)',
    },
    keywords: [
      'mfi authorized activities', 'microcredit functions 24',
      'ক্ষুদ্রঋণ প্রতিষ্ঠানের কাজ', 'এনজিও আমানত ও ঋণ', 'মাইক্রোক্রেডিট আইন ২৪',
    ],
    plainExplanation: {
      en: 'Defines the lawful scope of licensed microcredit institutions—extending collateral-free or small enterprise loans, collecting member deposits within MRA limits, and maintaining transparent borrower passbooks/records.',
      bn: 'ধারা ২৪ অনুযায়ী সনদপ্রাপ্ত ক্ষুদ্রঋণ প্রতিষ্ঠান এমআরএ-র নীতিমালার আওতায় দরিদ্র ও ক্ষুদ্র উদ্যোক্তাদের ঋণ দান, সদস্য সঞ্চয় গ্রহণ ও স্বচ্ছ হিসাব সংরক্ষণ করতে পারবে।',
    },
    caution: {
      en: 'An MFI cannot collect deposits from non-members outside Section 32/MRA rules or act as an unauthorized commercial bank.',
      bn: 'সদস্য নয় এমন সাধারণ জনগণের কাছ থেকে ব্যাংকের মতো আমানত সংগ্রহ করা ক্ষুদ্রঋণ প্রতিষ্ঠানের জন্য অবৈধ।',
    },
    modelDigest: {
      coreRuleBn: 'এমআরএ আইন ২০০৬ ধারা ২৪: সনদপ্রাপ্ত ক্ষুদ্রঋণ প্রতিষ্ঠান অনুমোদিত সীমার মধ্যে ক্ষুদ্রঋণ বিতরণ ও সদস্য সঞ্চয় সেবা পরিচালনা করতে পারবে।',
      coreRuleEn: 'MRA Act 2006 s.24: Sets the statutory scope and lawful credit/member-service functions of licensed microcredit institutions.',
      appliesWhen: 'একটি ক্ষুদ্রঋণ প্রতিষ্ঠান কী কী আর্থিক কার্যক্রম করতে পারে তা জানতে চাইলে।',
      doesNotApplyWhen: 'তফসিলি বাণিজ্যিক ব্যাংকের ব্যাংকিং কার্যক্রমে।',
      forum: 'মাইক্রোক্রেডিট রেগুলেটরী অথরিটি (MRA)',
    },
    relatedProvisions: ['mra-15', 'mra-17'],
  },
  {
    id: 'mra-35',
    actId: 'act_microcredit_2006',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 35',
    title: {
      en: 'Penalties for Unlicensed Microcredit, False Statements & Violating MRA Orders (Section 35)',
      bn: 'সনদবিহীন ক্ষুদ্রঋণ ও আইন লঙ্ঘনের দণ্ড (সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫ লক্ষ টাকা) (ধারা ৩৫)',
    },
    keywords: [
      'illegal ngo punishment bangladesh', 'mra section 35 penalty',
      'অবৈধ ক্ষুদ্রঋণ শাস্তি', 'সনদহীন সমিতি দণ্ড', 'মাইক্রোক্রেডিট আইন ৩৫',
    ],
    plainExplanation: {
      en: 'Operating microcredit without a valid MRA license, continuing after license cancellation, giving false license info, violating MRA conditions/directives, or abusing office carries up to 1 year imprisonment, up to 5 lakh BDT fine, or both.',
      bn: 'ধারা ৩৫ অনুযায়ী সনদ ছাড়া বা সনদ বাতিলের পরও ক্ষুদ্রঋণ ব্যবসা চালানো, মিথ্যা তথ্য দেওয়া বা এমআরএ-র আদেশ অমান্য করলে অনধিক 1 বছর কারাদণ্ড অথবা অনধিক 5 লক্ষ টাকা জরিমানা বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Note that physical intimidation, seizing household goods illegally, or extortion during loan collection is separately punishable under Penal Code (ss.384/506).',
      bn: 'কিস্তি আদায়ের নামে ঘরে জোরপূর্বক ঢুকে জিনিসপত্র নেওয়া বা হুমকি দিলে আলাদাভাবে থানায় দণ্ডবিধি অনুযায়ী অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'এমআরএ আইন ২০০৬ ধারা ৩৫: সনদ ছাড়া ক্ষুদ্রঋণ ব্যবসা বা এমআরএ বিধি-নির্দেশ অমান্য করলে অনধিক 1 বছর কারাদণ্ড বা 5 লক্ষ টাকা জরিমানা বা উভয় দণ্ড হবে।',
      coreRuleEn: 'MRA Act 2006 s.35: Penalizes unlicensed microcredit operations, false info, or violating MRA orders with up to 1 yr jail, 5 lakh BDT fine, or both.',
      appliesWhen: 'লাইসেন্সবিহীন এনজিও/সমিতির ঋণ প্রতারণা বা এমআরএ আইন ভঙ্গের শাস্তি জানতে।',
      doesNotApplyWhen: 'জোরপূর্বক মারধর বা হুমকি দিলে দণ্ডবিধি (Penal Code) ও থানায় এফআইআর প্রযোজ্য।',
      forum: 'মাইক্রোক্রেডিট রেগুলেটরী অথরিটি (MRA) / জুডিসিয়াল ম্যাজিস্ট্রেট',
    },
    relatedProvisions: ['mra-15', 'mra-17', 'penal-506'],
  },

  // ======================== 5. Village Courts Act, 2006 (with 2024 Amendment) ========================
  {
    id: 'gram-3',
    actId: 'act_village_courts_2006',
    categories: ['rights', 'land', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 3',
    title: {
      en: 'Cases Triable Exclusively by Village Courts (Union Parishad) & Statutory Exceptions (Section 3)',
      bn: 'গ্রাম আদালতে বিচারযোগ্য মামলা এবং যেসব বিরোধ গ্রাম আদালতে চলে না (ধারা ৩)',
    },
    keywords: [
      'gram adalat jurisdiction', 'village court cases bangladesh', 'union parishad court',
      'গ্রাম আদালত মামলা', 'ইউনিয়ন পরিষদ গ্রাম আদালত', 'গ্রাম আদালতে কোন মামলা চলে', 'গ্রাম আদালত আইন ৩',
    ],
    plainExplanation: {
      en: 'Gives Union Parishad Village Courts exclusive jurisdiction over petty Schedule Part I (criminal) and Part II (civil) disputes within the statutory value cap—EXCLUDING repeat convicts, cases involving a child’s interest, contractual arbitration clauses, suits involving Government/public servants, and permanent land title suits.',
      bn: 'ধারা ৩ অনুযায়ী তফসিলের প্রথম অংশের ছোট ফৌজদারি ও দ্বিতীয় অংশের দেওয়ানি বিরোধ ইউনিয়ন পরিষদের গ্রাম আদালতে বিচার্য; তবে পূর্বে দণ্ডিত আসামি, শিশুর স্বার্থ, সরকারি পক্ষ বা জমির স্থায়ী স্বত্ব (মালিকানা) নির্ধারণের মামলা গ্রাম আদালতে চলে না।',
    },
    caution: {
      en: 'Village Court decrees do NOT bar subsequent civil suits strictly for establishing permanent land title or possession under s.3(3).',
      bn: 'জমির স্থায়ী মালিকানা বা জটিল স্বত্বের মামলা গ্রাম আদালতে নয়, সহকারী জজ আদালতে (দেওয়ানি আদালত) করতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ৩: নির্ধারিত ছোট ফৌজদারি ও দেওয়ানি বিরোধ ইউনিয়ন পরিষদের গ্রাম আদালতে বিচার্য; তবে সরকারি পক্ষ, শিশুর স্বার্থ বা জমির স্থায়ী স্বত্ব নির্ধারণের মামলা এখানে চলে না।',
      coreRuleEn: 'Village Courts Act 2006 s.3: Grants UP Village Courts jurisdiction over scheduled petty disputes, excluding cases involving minors, repeat convicts, Govt, arbitration clauses, or permanent land title.',
      appliesWhen: 'গ্রামের ছোট বিরোধ (পাওনা টাকা, ফসলের ক্ষতি, সাধারণ মারামারি) ইউনিয়ন পরিষদে সমাধান করা যাবে কি না জানতে।',
      doesNotApplyWhen: 'শহর এলাকা (পৌরসভা/সিটি কর্পোরেশন), বড় আর্থিক দাবি (>৩ লক্ষ টাকা), বা খুন/ধর্ষণ/জমির স্বত্ব মামলা।',
      forum: 'গ্রাম আদালত (সংশ্লিষ্ট ইউনিয়ন পরিষদ চেয়ারম্যানের নিকট আবেদন)',
    },
    relatedProvisions: ['gram-4', 'gram-7', 'gram-14'],
  },
  {
    id: 'gram-4',
    actId: 'act_village_courts_2006',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 4',
    title: {
      en: 'Application to Union Parishad Chairman to Form a Village Court (Section 4)',
      bn: 'গ্রাম আদালত গঠনের জন্য ইউনিয়ন পরিষদ চেয়ারম্যানের নিকট আবেদন (ধারা ৪)',
    },
    keywords: [
      'how to file village court case', 'union parishad chairman application', 'gram adalat fee',
      'গ্রাম আদালতে আবেদন', 'চেয়ারম্যানের কাছে গ্রাম আদালত', 'গ্রাম আদালত আইন ৪',
    ],
    plainExplanation: {
      en: 'Any party to a dispute triable under Section 3 may apply to the concerned Union Parishad Chairman to constitute a 5-member Village Court (Chairman + 2 nominees each from petitioner and respondent); wrongful rejection by Chairman is revisable by Assistant Judge.',
      bn: 'ধারা ৪ অনুযায়ী গ্রাম আদালতে বিচারযোগ্য বিরোধে যেকোনো পক্ষ সংশ্লিষ্ট ইউনিয়ন পরিষদ চেয়ারম্যানের কাছে গ্রাম আদালত গঠনের লিখিত আবেদন করতে পারেন (ফৌজদারিতে ১০ টাকা, দেওয়ানিতে ২০ টাকা নির্ধারিত ফি)। চেয়ারম্যান আবেদন নাকচ করলে সহকারী জজ আদালতে রিভিশন করা যায়।',
    },
    caution: {
      en: 'Apply within the statutory 30-day (criminal) or 60-day (civil) window under Section 6A.',
      bn: 'আবেদনটি অবশ্যই ধারা ৬ক অনুযায়ী নির্ধারিত সময়সীমার (৩০ দিন / ৬০ দিন) মধ্যে করতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ৪: তফসিলভুক্ত বিরোধে ইউনিয়ন পরিষদ চেয়ারম্যানের কাছে গ্রাম আদালত গঠনের আবেদন করা যায়; আবেদন অযৌক্তিক প্রত্যাখ্যান হলে সহকারী জজ আদালতে প্রতিকার রয়েছে।',
      coreRuleEn: 'Village Courts Act 2006 s.4: Any aggrieved party may apply to the UP Chairman to form a Village Court; arbitrary refusal is revisable by the Assistant Judge.',
      appliesWhen: 'ইউনিয়ন পরিষদে গ্রাম আদালত গঠনের আবেদন করার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন বা পৌরসভার এলাকায় (সেখানে বিরোধ নিষ্পত্তি বোর্ড আইন ভিন্ন)।',
      forum: 'ইউনিয়ন পরিষদ চেয়ারম্যান / সহকারী জজ আদালত (রিভিশন)',
    },
    relatedProvisions: ['gram-3', 'gram-6a', 'gram-7'],
  },
  {
    id: 'gram-6',
    actId: 'act_village_courts_2006',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 6',
    title: {
      en: 'Territorial Jurisdiction of Village Court (Section 6)',
      bn: 'কোন ইউনিয়ন পরিষদের গ্রাম আদালতে মামলা দায়ের করতে হবে (ধারা ৬)',
    },
    keywords: [
      'which union parishad village court', 'gram adalat territorial jurisdiction',
      'কোন ইউনিয়নে গ্রাম আদালত মামলা', 'গ্রাম আদালত এখতিয়ার', 'গ্রাম আদালত আইন ৬',
    ],
    plainExplanation: {
      en: 'A Village Court has jurisdiction if the offence occurred or the cause of action arose within that Union; where parties reside in different Unions, UP Chairman notifies both sides transparently.',
      bn: 'ধারা ৬ অনুযায়ী যে ইউনিয়নের মধ্যে অপরাধ ঘটেছে বা দেওয়ানি মামলার কারণ উদ্ভব হয়েছে, সেই ইউনিয়ন পরিষদের গ্রাম আদালত বিচারের এখতিয়ার রাখে।',
    },
    caution: {
      en: 'Confirm the incident or contract cause of action lies inside the rural Union Parishad before filing.',
      bn: 'ঘটনাস্থল বা বিবাদী যে ইউনিয়নের বাসিন্দা সে অনুযায়ী সঠিক ইউনিয়ন পরিষদ নির্ধারণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ৬: যে ইউনিয়নে অপরাধ সংঘটিত বা বিরোধের কারণ উদ্ভব হয়েছে, সেই ইউনিয়ন পরিষদের গ্রাম আদালত মামলা বিচার করবে।',
      coreRuleEn: 'Village Courts Act 2006 s.6: Territorial jurisdiction vests in the UP Village Court where the offence occurred or civil cause of action arose.',
      appliesWhen: 'দুই পক্ষ ভিন্ন ইউনিয়নের হলে কোন ইউনিয়ন পরিষদে গ্রাম আদালতের মামলা হবে তা জানতে।',
      doesNotApplyWhen: 'ইউনিয়ন পরিষদের বাইরের পৌর বা মহানগর এলাকায়।',
      forum: 'সংশ্লিষ্ট ইউনিয়ন পরিষদ গ্রাম আদালত',
    },
    relatedProvisions: ['gram-3', 'gram-4'],
  },
  {
    id: 'gram-6a',
    actId: 'act_village_courts_2006',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 6A',
    title: {
      en: '30-Day (Criminal) and 60-Day (Civil) Limitation to File in Village Court (Section 6A)',
      bn: 'গ্রাম আদালতে মামলা দায়েরের সময়সীমা: ৩০ দিন (ফৌজদারি) ও ৬০ দিন (দেওয়ানি) (ধারা ৬ক)',
    },
    keywords: [
      'village court time limit 30 60 days', 'gram adalat limitation 6a',
      'গ্রাম আদালতে মামলার সময়সীমা', '৩০ দিন ৬০ দিন গ্রাম আদালত', 'গ্রাম আদালত আইন ৬ক',
    ],
    plainExplanation: {
      en: 'Notwithstanding the Limitation Act 1908, applications to the UP Chairman must be filed within 30 days of occurrence for Part I criminal offences and within 60 days of cause of action for Part II civil disputes (with item 3 exception).',
      bn: 'ধারা ৬ক অনুযায়ী তামাদি আইন যা-ই বলুক, গ্রাম আদালতে তফসিলের প্রথম অংশের ফৌজদারি মামলা অপরাধ ঘটার 30 দিনের মধ্যে এবং দ্বিতীয় অংশের দেওয়ানি মামলা কারণ উদ্ভবের 60 দিনের মধ্যে চেয়ারম্যানের কাছে দাখিল করতে হবে।',
    },
    caution: {
      en: 'If the 30/60-day Village Court deadline expires, approach regular Magistrate/Civil Court within general Limitation Act periods.',
      bn: '৩০ বা ৬০ দিন পার হয়ে গেলে সাধারণ তামাদি আইনের অধীনে ম্যাজিস্ট্রেট বা দেওয়ানি আদালতে যেতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ৬ক: গ্রাম আদালতে ফৌজদারি মামলা ঘটনার 30 দিনের মধ্যে এবং দেওয়ানি মামলা কারণ উদ্ভবের 60 দিনের মধ্যে দায়ের করতে হয়।',
      coreRuleEn: 'Village Courts Act 2006 s.6A: Applications to UP Chairman must be made within 30 days for Part I criminal cases and 60 days for Part II civil claims.',
      appliesWhen: 'গ্রাম আদালতে মামলা করার সর্বোচ্চ সময়সীমা বা তামাদি জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ দেওয়ানি বা ফৌজদারি আদালতে (সেখানে Limitation Act ১৯০৮ প্রযোজ্য)।',
      forum: 'ইউনিয়ন পরিষদ চেয়ারম্যান (গ্রাম আদালত)',
    },
    relatedProvisions: ['gram-4', 'gram-7'],
  },
  {
    id: 'gram-7',
    actId: 'act_village_courts_2006',
    categories: ['rights', 'land', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 7',
    title: {
      en: 'Village Court Compensation & Pecuniary Power Up to 3 Lakh BDT (2024 Amendment) (Section 7)',
      bn: 'গ্রাম আদালতের আর্থিক এখতিয়ার: ৩ লক্ষ টাকা পর্যন্ত ক্ষতিপূরণ ও সম্পত্তি ফেরতের ক্ষমতা (ধারা ৭)',
    },
    keywords: [
      'village court 3 lakh limit', 'gram adalat 2024 amendment', 'gram adalat compensation power',
      'গ্রাম আদালত ৩ লক্ষ টাকা', 'গ্রাম আদালত ২০২৪ সংশোধনী', 'গ্রাম আদালতের ক্ষমতা', 'গ্রাম আদালত আইন ৭',
    ],
    plainExplanation: {
      en: 'As enhanced by the Village Courts (Amendment) Act 2024, a Village Court may order compensation up to 3 lakh BDT in Part I criminal matters (no jail power) and order payment up to 3 lakh BDT or restoration of movable/immovable possession in Part II civil disputes.',
      bn: '২০২৪ সালের সংশোধনসহ ধারা ৭ অনুযায়ী গ্রাম আদালত ফৌজদারি বিষয়ে কাউকে কারাদণ্ড দিতে পারে না, কেবল সর্বোচ্চ 3 লক্ষ টাকা পর্যন্ত ক্ষতিপূরণের আদেশ দিতে পারে এবং দেওয়ানি বিষয়েও তফসিলের সীমা অনুযায়ী (৩ লক্ষ টাকা পর্যন্ত) অর্থ পরিশোধ বা দখল ফেরতের আদেশ দিতে পারে।',
    },
    caution: {
      en: 'Claims exceeding 3 lakh BDT or offences requiring imprisonment go strictly to Assistant Judge / Magistrate Court.',
      bn: 'দাবির পরিমাণ ৩ লক্ষ টাকার বেশি হলে বা কারাদণ্ডযোগ্য গুরুতর অপরাধে সরাসরি দেওয়ানি/ম্যাজিস্ট্রেট আদালতে মামলা করতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ৭ (২০২৪ সংশোধিত): গ্রাম আদালত কারাদণ্ড দিতে পারে না; ফৌজদারি বিষয়ে সর্বোচ্চ 3 লক্ষ টাকা ক্ষতিপূরণ এবং দেওয়ানি বিষয়েও নির্ধারিত (৩ লক্ষ টাকা) মূল্যমান পর্যন্ত অর্থ বা দখল ফেরতের আদেশ দিতে পারে।',
      coreRuleEn: 'Village Courts Act 2006 s.7 (2024 Amendment): Village Courts cannot jail anyone; may order compensation up to 3 lakh BDT in criminal claims and monetary/possession relief up to Schedule cap.',
      appliesWhen: 'গ্রাম আদালতে কত টাকা পর্যন্ত মামলা করা যায় বা গ্রাম আদালত কাউকে জেল দিতে পারে কি না জানতে চাইলে।',
      doesNotApplyWhen: '৩ লক্ষ টাকার বেশি আর্থিক মামলা বা অ-জামিনযোগ্য গুরুতর ফৌজদারি অপরাধে।',
      forum: 'ইউনিয়ন পরিষদ গ্রাম আদালত',
    },
    relatedProvisions: ['gram-3', 'gram-8', 'gram-14'],
  },
  {
    id: 'gram-8',
    actId: 'act_village_courts_2006',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 8',
    title: {
      en: 'Finality of Village Court Decision & 30-Day Appeal Only on 3:2 Split Vote (Section 8)',
      bn: 'গ্রাম আদালতের সিদ্ধান্তের চূড়ান্ততা এবং ৩:২ ভোটে ৩০ দিনের মধ্যে আপিল (ধারা ৮)',
    },
    keywords: [
      'village court appeal 30 days', 'gram adalat final decision 4:1 3:2', 'gram adalat 8',
      'গ্রাম আদালতের রায়ে আপিল', '৩০ দিনে আপিল গ্রাম আদালত', 'গ্রাম আদালত আইন ৮',
    ],
    plainExplanation: {
      en: 'A unanimous, 4:1, or 3:1 decision (including Chairman casting vote on 2:2 tie) is FINAL and binding with NO appeal. Only when decided by a 3:2 majority may an aggrieved party appeal within 30 days to a First Class Magistrate (criminal Part I) or Assistant Judge (civil Part II).',
      bn: 'ধারা ৮ অনুযায়ী গ্রাম আদালতের সর্বসম্মত বা ৪:১ বা ৩:১ সংখ্যাগরিষ্ঠ (বা ২:২ সমতায় চেয়ারম্যানের নির্ণায়ক ভোটে) সিদ্ধান্ত চূড়ান্ত—কোনো আপিল চলে না। কেবল ৩:২ ভোটে সিদ্ধান্ত হলে সংক্ষুব্ধ পক্ষ 30 দিনের মধ্যে প্রথম শ্রেণির ম্যাজিস্ট্রেট (ফৌজদারি) বা সহকারী জজ আদালতে (দেওয়ানি) আপিল করতে পারবেন।',
    },
    caution: {
      en: 'Once a Village Court decides a scheduled dispute, no other court can retry the exact same issue (s.8(4)).',
      bn: 'গ্রাম আদালতে নিষ্পত্তিকৃত একই বিষয়ে অন্য কোনো আদালতে পুনরায় মামলা করা যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ৮: সর্বসম্মত, ৪:১ বা ৩:১ ভোটে গ্রাম আদালতের সিদ্ধান্ত চূড়ান্ত (আপিল চলে না); কেবল ৩:২ ভোটে হলে 30 দিনের মধ্যে ম্যাজিস্ট্রেট বা সহকারী জজ আদালতে আপিল করা যায়।',
      coreRuleEn: 'Village Courts Act 2006 s.8: Unanimous/4:1/3:1 decisions are final (no appeal); only 3:2 split decisions may be appealed within 30 days to 1st Class Magistrate or Assistant Judge.',
      appliesWhen: 'গ্রাম আদালতের রায়ের বিরুদ্ধে আপিল করা যাবে কি না এবং কত দিনের মধ্যে তা জানতে।',
      doesNotApplyWhen: 'সর্বসম্মত বা ৪:১ ভোটে নিষ্পত্তিকৃত সিদ্ধান্ত বা সাধারণ আদালতের আপিল (CPC/CrPC)।',
      forum: 'প্রথম শ্রেণির ম্যাজিস্ট্রেট আদালত / সহকারী জজ আদালত (৩০ দিন)',
    },
    relatedProvisions: ['gram-7', 'gram-9a'],
  },
  {
    id: 'gram-9a',
    actId: 'act_village_courts_2006',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 9A',
    title: {
      en: 'Fine Up to 5,000 BDT Payable to Victim for Filing False Village Court Case (Section 9A)',
      bn: 'গ্রাম আদালতে মিথ্যা মামলা দায়ের করলে ৫ হাজার টাকা জরিমানা (ধারা ৯ক)',
    },
    keywords: [
      'false village court case fine', 'gram adalat 9a',
      'গ্রাম আদালতে মিথ্যা মামলা জরিমানা', 'মিথ্যা মামলা ৫ হাজার টাকা', 'গ্রাম আদালত আইন ৯ক',
    ],
    plainExplanation: {
      en: 'If a person knowingly files a false or baseless Village Court complaint without lawful cause to harass someone, the Court may impose a fine up to 5,000 BDT, which goes directly as compensation to the harassed victim.',
      bn: 'ধারা ৯ক অনুযায়ী ন্যায্য কারণ ছাড়া মিথ্যা বা হয়রানিমূলক মামলা দায়ের করলে গ্রাম আদালত অভিযোগকারীকে অনধিক 5,000 টাকা জরিমানা করতে পারবেন, যা সরাসরি ক্ষতিগ্রস্ত ব্যক্তিকে ক্ষতিপূরণ হিসেবে দেওয়া হবে।',
    },
    caution: {
      en: 'Wait for dismissal/finding of falsity and ask the Village Court to record s.9A compensation.',
      bn: 'হয়রানিমূলক মিথ্যা অভিযোগ প্রমাণিত হলে গ্রাম আদালতের কাছেই ধারা ৯ক-এর ক্ষতিপূরণ দাবি করুন।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ৯ক: হয়রানির উদ্দেশ্যে মিথ্যা বা ভিত্তিহীন মামলা করলে অনধিক 5,000 টাকা জরিমানা হবে এবং ওই টাকা ক্ষতিগ্রস্ত ব্যক্তিকে ক্ষতিপূরণ হিসেবে দেওয়া হবে।',
      coreRuleEn: 'Village Courts Act 2006 s.9A: Filing a false Village Court case knowingly triggers up to 5,000 BDT fine awarded as compensation to the victim.',
      appliesWhen: 'গ্রাম আদালতে কেউ মিথ্যা বা হয়রানিমূলক মামলা করলে কী প্রতিকার আছে জানতে চাইলে।',
      doesNotApplyWhen: 'ম্যাজিস্ট্রেট আদালতের মিথ্যা ফৌজদারি মামলায় (সেখানে CrPC 250 / Penal Code 211 ভিন্ন)।',
      forum: 'ইউনিয়ন পরিষদ গ্রাম আদালত',
    },
    relatedProvisions: ['gram-8', 'gram-3'],
  },
  {
    id: 'gram-14',
    actId: 'act_village_courts_2006',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 14',
    title: {
      en: 'Ban on Engaging Lawyers in Village Court Proceedings (Section 14)',
      bn: 'গ্রাম আদালতে কোনো পক্ষ আইনজীবী নিয়োগ করতে পারবে না (ধারা ১৪)',
    },
    keywords: [
      'no lawyers in village court', 'gram adalat lawyer ban 14',
      'গ্রাম আদালতে উকিল নিয়োগ নিষিদ্ধ', 'গ্রাম আদালতে আইনজীবী', 'গ্রাম আদালত আইন ১৪',
    ],
    plainExplanation: {
      en: 'No party is permitted to engage an advocate/lawyer to conduct a case before a Village Court—citizens represent themselves directly before their elected UP Chairman and nominated community members (with limited representative rules under s.15 for elderly/incapable/public servants).',
      bn: 'ধারা ১৪ অনুযায়ী গ্রাম আদালতে কোনো পক্ষই মামলা পরিচালনার জন্য আইনজীবী (উকিল) নিয়োগ করতে পারবেন না; সাধারণ মানুষ নিজেরাই সরাসরি উপস্থিত হয়ে বক্তব্য তুলে ধরবেন (ধারা ১৫-এ অক্ষম বা সরকারি কর্মচারীর জন্য সীমিত প্রতিনিধি নিয়ম রয়েছে)।',
    },
    caution: {
      en: 'Lawyers ARE allowed only if the 3:2 split verdict is later appealed to the Magistrate or Assistant Judge Court under Section 8.',
      bn: 'কেবল ৩:২ রায়ের বিরুদ্ধে ধারা ৮ অনুযায়ী ম্যাজিস্ট্রেট বা সহকারী জজ আদালতে আপিল করলে আইনজীবী নিয়োগ দেওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'গ্রাম আদালত আইন ধারা ১৪: গ্রাম আদালতে কোনো পক্ষ আইনজীবী নিয়োগ করতে পারবে না; পক্ষগণ নিজেরাই সরাসরি বক্তব্য উপস্থাপন করবেন।',
      coreRuleEn: 'Village Courts Act 2006 s.14: Strictly prohibits either party from engaging a lawyer before a Village Court; parties appear directly.',
      appliesWhen: 'গ্রাম আদালতে উকিল/আইনজীবী নেওয়া যাবে কি না বা খরচ কত লাগে তা জানতে চাইলে।',
      doesNotApplyWhen: 'ধারা ৮ অনুযায়ী প্রথম শ্রেণির ম্যাজিস্ট্রেট বা সহকারী জজ আদালতে আপিল শুনানির ক্ষেত্রে।',
      forum: 'ইউনিয়ন পরিষদ গ্রাম আদালত',
    },
    relatedProvisions: ['gram-4', 'gram-8'],
  },

  // ======================== 6. The Administrative Tribunals Act, 1980 ========================
  {
    id: 'admin-trib-4',
    actId: 'act_admin_tribunal_1980',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 4',
    title: {
      en: 'Exclusive Jurisdiction of Administrative Tribunal for Civil Servants (6-Month Limit & Prior Review) (Section 4)',
      bn: 'সরকারি কর্মচারীর চাকরি, বরখাস্ত ও পেনশন মামলায় প্রশাসনিক ট্রাইব্যুনালের একক এখতিয়ার (৬ মাস তামাদি) (ধারা ৪)',
    },
    keywords: [
      'administrative tribunal bangladesh', 'government employee dismissal court', 'civil servant promotion pension',
      'প্রশাসনিক ট্রাইব্যুনাল', 'সরকারি চাকরিজীবী বরখাস্ত মামলা', 'সরকারি কর্মচারীর পেনশন মামলা', 'প্রশাসনিক ট্রাইব্যুনাল আইন ৪',
    ],
    plainExplanation: {
      en: 'Grants Administrative Tribunals exclusive jurisdiction over service-condition, dismissal, removal, promotion, and pension applications of Republic civil servants & statutory public authority employees (excluding defence/BGB). Requires first pursuing higher administrative appeal (if undecided in 2 months, deemed disallowed) and filing within 6 months of the impugned order/departmental decision.',
      bn: 'ধারা ৪ অনুযায়ী প্রজাতন্ত্রের সরকারি কর্মচারী ও সংবিধিবদ্ধ সংস্থার কর্মীদের (সশস্ত্র বাহিনী ও বিজিবি বাদে) চাকরি, বরখাস্ত, অপসারণ, পদোন্নতি ও পেনশন সংক্রান্ত আবেদনের একচেটিয়া এখতিয়ার প্রশাসনিক ট্রাইব্যুনালের। শর্ত: আগে ঊর্ধ্বতন প্রশাসনিক কর্তৃপক্ষের কাছে বিভাগীয় আপিল করতে হবে (২ মাসে সিদ্ধান্ত না দিলে নামঞ্জুর গণ্য হবে) এবং চূড়ান্ত আদেশের 6 মাসের মধ্যে ট্রাইব্যুনালে আবেদন করতে হবে।',
    },
    caution: {
      en: 'Note the strict 2-stage clock: (1) file departmental appeal/review (wait up to 2 months if pending), then (2) file in Administrative Tribunal within 6 months.',
      bn: 'সরকারি বা স্বায়ত্তশাসিত সংস্থার কর্মী বরখাস্ত বা পেনশন বঞ্চিত হলে শ্রম আদালতে নয়, বিভাগীয় আপিলের পর 6 মাসের মধ্যে প্রশাসনিক ট্রাইব্যুনালে যেতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ৪: সরকারি ও সংবিধিবদ্ধ সংস্থার কর্মচারীদের চাকরি, বরখাস্ত ও পেনশন বিরোধের একচেটিয়া আদালত প্রশাসনিক ট্রাইব্যুনাল; বিভাগীয় আপিলের পর 6 মাসের মধ্যে আবেদন বাধ্যতামূলক (২ মাসে সিদ্ধান্ত না এলে প্রত্যাখ্যাত গণ্য)।',
      coreRuleEn: 'Administrative Tribunals Act 1980 s.4: Exclusive forum for Republic/statutory authority employees (excludes defence/BGB) on service/pension/dismissal. Must exhaust higher admin appeal (deemed disallowed after 2 mos) & file within 6 months.',
      appliesWhen: 'সরকারি কর্মচারী বা স্বায়ত্তশাসিত সংস্থার কর্মকর্তা-কর্মচারীর বরখাস্ত, পদোন্নতি বা পেনশন মামলা কোন আদালতে যাবে জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের শ্রমিক (বাংলাদেশ শ্রম আইন ২০০৬), ইপিজেড শ্রমিক (ইপিজেড শ্রম আইন ২০১৯) বা প্রতিরক্ষা বাহিনী/বিজিবি সদস্য।',
      forum: 'প্রশাসনিক ট্রাইব্যুনাল (Administrative Tribunal)',
    },
    relatedProvisions: ['admin-trib-6', 'admin-trib-10', 'labour-2-65'],
  },
  {
    id: 'admin-trib-5',
    actId: 'act_admin_tribunal_1980',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 5',
    title: {
      en: 'Establishment & Composition of Administrative Appellate Tribunal (Section 5)',
      bn: 'প্রশাসনিক আপিল ট্রাইব্যুনাল গঠন ও কাঠামো (ধারা ৫)',
    },
    keywords: [
      'administrative appellate tribunal bangladesh', 'aat bangladesh section 5',
      'প্রশাসনিক আপিল ট্রাইব্যুনাল', 'প্রশাসনিক ট্রাইব্যুনাল আইন ৫',
    ],
    plainExplanation: {
      en: 'Establishes the Administrative Appellate Tribunal consisting of a Chairman (Supreme Court Judge or qualified person) and two members (Joint Secretary rank officer and District Judge rank judicial officer) to hear appeals from Administrative Tribunals.',
      bn: 'ধারা ৫ অনুযায়ী প্রশাসনিক ট্রাইব্যুনালের রায়ের বিরুদ্ধে আপিল শুনানির জন্য একজন চেয়ারম্যান (সুপ্রিম কোর্টের বিচারপতি বা যোগ্য ব্যক্তি) ও দুজন সদস্যের (যুগ্ম সচিব ও জেলা জজ পদমর্যাদা) সমন্বয়ে প্রশাসনিক আপিল ট্রাইব্যুনাল গঠিত হয়।',
    },
    caution: {
      en: 'Initial petitions must start at the Administrative Tribunal (Section 4), not directly at the Appellate Tribunal.',
      bn: 'সরকারি চাকরির প্রথম আবেদন মূল প্রশাসনিক ট্রাইব্যুনালে (ধারা ৪) করতে হয়; তারপর রায়ের বিরুদ্ধে এখানে আপিল আসে।',
    },
    modelDigest: {
      coreRuleBn: 'প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ৫: প্রশাসনিক ট্রাইব্যুনালের সিদ্ধান্তের বিরুদ্ধে আপিল নিষ্পত্তির জন্য ৩ সদস্যের প্রশাসনিক আপিল ট্রাইব্যুনাল প্রতিষ্ঠিত।',
      coreRuleEn: 'Administrative Tribunals Act 1980 s.5: Establishes the 3-member Administrative Appellate Tribunal to hear appeals against Administrative Tribunal orders.',
      appliesWhen: 'প্রশাসনিক ট্রাইব্যুনালের রায়ের পরের আপিল আদালতের গঠন জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ শ্রম আপিল ট্রাইব্যুনাল বা জেলা জজ আদালতের দেওয়ানি আপিল।',
      forum: 'প্রশাসনিক আপিল ট্রাইব্যুনাল (Administrative Appellate Tribunal)',
    },
    relatedProvisions: ['admin-trib-6', 'admin-trib-6a'],
  },
  {
    id: 'admin-trib-6',
    actId: 'act_admin_tribunal_1980',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 6',
    title: {
      en: '3-Month Appeal Deadline to Administrative Appellate Tribunal (Max 6 Months w/ Cause) (Section 6)',
      bn: 'প্রশাসনিক আপিল ট্রাইব্যুনালে আপিলের সময়সীমা ৩ মাস (কারণ সাপেক্ষে সর্বোচ্চ ৬ মাস) (ধারা ৬)',
    },
    keywords: [
      'administrative tribunal appeal deadline 3 months', 'aat appeal limitation 6',
      'প্রশাসনিক ট্রাইব্যুনালে আপিল সময়সীমা', '৩ মাসে আপিল', 'প্রশাসনিক ট্রাইব্যুনাল আইন ৬',
    ],
    plainExplanation: {
      en: 'An aggrieved party may appeal an Administrative Tribunal decision to the Administrative Appellate Tribunal within 3 months from the order date (extendable up to 6 months max on sufficient cause); the Appellate Tribunal may confirm, set aside, vary, or modify the order.',
      bn: 'ধারা ৬ অনুযায়ী প্রশাসনিক ট্রাইব্যুনালের রায়ে সংক্ষুব্ধ ব্যক্তি আদেশের তারিখ থেকে 3 মাসের মধ্যে প্রশাসনিক আপিল ট্রাইব্যুনালে আপিল করতে পারবেন (যৌক্তিক কারণ দেখালে সর্বোচ্চ 6 মাস পর্যন্ত বিলম্ব মওকুফ হতে পারে)।',
    },
    caution: {
      en: 'Wait: Section 6(2A) caps delay condonation strictly at 6 months from the Administrative Tribunal decision—apply promptly within 3 months.',
      bn: '৬ মাস অতিক্রান্ত হলে ধারা ৬(২ক) অনুযায়ী বিলম্ব মওকুফেরও আর সুযোগ থাকে না—৩ মাসের মধ্যেই আপিল করা নিরাপদ।',
    },
    modelDigest: {
      coreRuleBn: 'প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ৬: প্রশাসনিক ট্রাইব্যুনালের রায়ের বিরুদ্ধে 3 মাসের মধ্যে প্রশাসনিক আপিল ট্রাইব্যুনালে আপিল করতে হয়; পর্যাপ্ত কারণে সর্বোচ্চ 6 মাস পর্যন্ত গ্রহণযোগ্য।',
      coreRuleEn: 'Administrative Tribunals Act 1980 s.6: Appeals to Administrative Appellate Tribunal must be filed within 3 months of order (extendable up to 6 months max for sufficient cause).',
      appliesWhen: 'প্রশাসনিক ট্রাইব্যুনালের রায়ের বিরুদ্ধে আপিলের মেয়াদ জানতে চাইলে।',
      doesNotApplyWhen: 'উচ্চতর বিভাগীয় প্রশাসনিক আপিল (যা মূল মামলা করার আগে ধারা ৪-এ হয়)।',
      forum: 'প্রশাসনিক আপিল ট্রাইব্যুনাল',
    },
    relatedProvisions: ['admin-trib-5', 'admin-trib-6a'],
  },
  {
    id: 'admin-trib-6a',
    actId: 'act_admin_tribunal_1980',
    categories: ['rights', 'work'],
    primaryCategory: 'rights',
    applicableScope: 'against_state_writ',
    sectionNumber: 'Section 6A',
    title: {
      en: 'Appeal to Supreme Court Appellate Division Under Article 103 (Section 6A)',
      bn: 'প্রশাসনিক আপিল ট্রাইব্যুনালের রায়ের বিরুদ্ধে সুপ্রিম কোর্টের আপিল বিভাগে আপিল (ধারা ৬ক)',
    },
    keywords: [
      'administrative tribunal supreme court appeal 6a', 'article 103 aat',
      'আপিল বিভাগে সরকারি চাকরি আপিল', 'প্রশাসনিক ট্রাইব্যুনাল আইন ৬ক',
    ],
    plainExplanation: {
      en: 'Applies Article 103 of the Constitution to decisions of the Administrative Appellate Tribunal as if it were the High Court Division—meaning leave to appeal / appeal lies directly to the Appellate Division of the Supreme Court of Bangladesh.',
      bn: 'ধারা ৬ক অনুযায়ী সংবিধানের ১০৩ অনুচ্ছেদ অনুসারে প্রশাসনিক আপিল ট্রাইব্যুনালের সিদ্ধান্তের বিরুদ্ধে সরাসরি বাংলাদেশ সুপ্রিম কোর্টের আপিল বিভাগে আপিল বা লিভ টু আপিল দায়ের করা যায়।',
    },
    caution: {
      en: 'Because Article 103 applies directly via s.6A, appeals bypass High Court Division writ/review once AAT decides.',
      bn: 'প্রশাসনিক আপিল ট্রাইব্যুনালের রায়ের বিরুদ্ধে হাইকোর্ট বিভাগে নয়, সরাসরি সুপ্রিম কোর্টের আপিল বিভাগে যেতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ৬ক: প্রশাসনিক আপিল ট্রাইব্যুনালের সিদ্ধান্তের ক্ষেত্রে সংবিধানের ১০৩ অনুচ্ছেদ প্রযোজ্য—অর্থাৎ এর বিরুদ্ধে সরাসরি সুপ্রিম কোর্টের আপিল বিভাগে আপিল করা যায়।',
      coreRuleEn: 'Administrative Tribunals Act 1980 s.6A: Applies Constitution Article 103 to the Administrative Appellate Tribunal, enabling direct appeal/leave to the Supreme Court Appellate Division.',
      appliesWhen: 'প্রশাসনিক আপিল ট্রাইব্যুনালে হেরে গেলে সর্বশেষ উচ্চতর ফোরাম কোথায় তা জানতে চাইলে।',
      doesNotApplyWhen: 'মূল প্রশাসনিক ট্রাইব্যুনালের রায়ে সরাসরি আপিল (আগে ধারা ৬-এ আপিল ট্রাইব্যুনালে যেতে হয়)।',
      forum: 'বাংলাদেশ সুপ্রিম কোর্টের আপিল বিভাগ (অনুচ্ছেদ ১০৩)',
    },
    relatedProvisions: ['admin-trib-6', 'constitution-103'],
  },
  {
    id: 'admin-trib-10',
    actId: 'act_admin_tribunal_1980',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 10',
    title: {
      en: 'Bar on Jurisdiction of Ordinary Civil or Labour Courts in Service Matters (Section 10)',
      bn: 'সরকারি চাকরির বিষয়ে সাধারণ দেওয়ানি বা শ্রম আদালতের এখতিয়ার বারিত (ধারা ১০)',
    },
    keywords: [
      'bar jurisdiction civil court service matter', 'civil servant cannot sue civil court', 'admin tribunal 10',
      'সরকারি চাকরির মামলা দেওয়ানি আদালতে বারিত', 'শ্রম আদালতে সরকারি কর্মচারী নয়', 'প্রশাসনিক ট্রাইব্যুনাল আইন ১০',
    ],
    plainExplanation: {
      en: 'Bars any other Court (including ordinary Civil Courts and Labour Courts) from challenging, reviewing, quashing, or questioning any service proceeding or order falling within the Administrative Tribunal’s jurisdiction.',
      bn: 'ধারা ১০ অনুযায়ী প্রশাসনিক ট্রাইব্যুনালের এখতিয়ারভুক্ত সরকারি চাকরির কোনো আদেশ বা কার্যধারা সাধারণ দেওয়ানি আদালত বা শ্রম আদালতে চ্যালেঞ্জ বা প্রশ্নবিদ্ধ করা যায় না।',
    },
    caution: {
      en: 'Filing a government service dismissal suit in a Civil or Labour Court instead of the Administrative Tribunal risks outright rejection and losing the 6-month deadline.',
      bn: 'সরকারি চাকরিজীবীরা ভুল করে শ্রম আদালত বা সহকারী জজ আদালতে মামলা করলে মামলা অচল হবে ও ৬ মাসের তামাদি নষ্ট হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ১০: প্রশাসনিক ট্রাইব্যুনালের এখতিয়ারভুক্ত সরকারি চাকরির কোনো সিদ্ধান্ত বা কার্যধারা অন্য কোনো দেওয়ানি বা শ্রম আদালতে চ্যালেঞ্জ করা যাবে না।',
      coreRuleEn: 'Administrative Tribunals Act 1980 s.10: Bars all other Courts from challenging, reviewing, or questioning Tribunal service proceedings or orders.',
      appliesWhen: 'সরকারি কর্মচারী শ্রম আদালতে বা দেওয়ানি আদালতে মামলা করতে পারেন কি না তা জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের শ্রমিক (বাংলাদেশ শ্রম আইন ২০০৬) বা সংবিধানের ১০২ অনুচ্ছেদে মৌলিক অধিকার লঙ্ঘনের ব্যতিক্রম রিট।',
      forum: 'প্রশাসনিক ট্রাইব্যুনাল (সাধারণ দেওয়ানি ও শ্রম আদালতে নয়)',
    },
    relatedProvisions: ['admin-trib-4', 'labour-2-65'],
  },
];

// Upsert Acts cleanly
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of newActs) {
  actMap.set(a.id, a);
}
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// Upsert Provisions cleanly matching canonical Provision contract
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

console.log(`Tier 5B expansion applied: +${addedCount} new provisions (${rawProvisions.length} upserted).`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
