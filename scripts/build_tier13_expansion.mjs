import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier13_extracted.json');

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

const updatedActs = [
  {
    id: 'act_telecom_2001',
    name: {
      en: 'Bangladesh Telecommunication Regulation Act, 2001 (Consolidated with 2026 Amendment)',
      bn: 'বাংলাদেশ টেলিযোগাযোগ নিয়ন্ত্রণ আইন, ২০০১ (২০২৬ সংশোধনীসহ সমন্বিত)',
    },
    actNumber: 'Act XVIII of 2001 (Amended by Act 60/2026, act-1680)',
    year: 2001,
    categories: ['digital', 'threats', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-857.html',
    legalStatus: 'active',
    notes: {
      en: 'Consolidated through Bangladesh Telecommunication (Amendment) Act, 2026 (act-1680, effective 5 Feb 2026): adds Online Complaint Management System (s.59A: 10d ack / 45d disposal), Critical Telecom Infrastructure & child parental controls (s.52A), upgraded penalties (s.66: 5 yrs/49 cr; s.66A: 5 yrs/99 cr; s.67: 3 yrs/3 cr; s.69: 2–5 yrs/1.5 cr; s.70(3) AI voice/biometric cloning; s.71(2) SIM/device surveillance ban; s.72A: 5 yrs/49 cr), cognizability/bail rules (s.77: all cognizable, all bailable/compoundable except s.66A(1)(a)), arbitration (s.82B), and lawful interception safeguards & Review Council (ss.97A–97B).',
      bn: 'বাংলাদেশ টেলিযোগাযোগ (সংশোধন) আইন, ২০২৬ (act-1680, কার্যকর ৫ ফেব্রুয়ারি ২০২৬) দ্বারা সমন্বিত: অনলাইন অভিযোগ নিষ্পত্তি ব্যবস্থা (ধারা ৫৯ক: ১০ কার্যদিবসে গ্রহণ ও ৪৫ কার্যদিবসে নিষ্পত্তি), প্যারেন্টাল কন্ট্রোল (ধারা ৫২ক), বর্ধিত দণ্ড (ধারা ৬৬: ৫ বছর/৪৯ কোটি; ৬৬ক: ৫ বছর/৯৯ কোটি; ৬৭: ৩ বছর/৩ কোটি; ৬৯: ২–৫ বছর/১.৫ কোটি; ৭০(৩) AI কণ্ঠস্বর/ছবি নকল; ৭১(২) সিম/ডিভাইস নজরদারি; ৭২ক: ৫ বছর/৪৯ কোটি), আমলযোগ্য ও জামিনযোগ্যতা (ধারা ৭৭), সালিস (৮২খ) এবং আইনানুগ ইন্টারসেপশন সুরক্ষা (ধারা ৯৭ক–৯৭খ)।',
    },
  },
  {
    id: 'act_ict_2006',
    name: {
      en: 'Information and Communication Technology Act, 2006',
      bn: 'তথ্য ও যোগাযোগ প্রযুক্তি আইন, ২০০৬',
    },
    actNumber: 'Act XXXIX of 2006',
    year: 2006,
    categories: ['digital', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-950.html',
    legalStatus: 'amended',
    notes: {
      en: 'Governs legal recognition of electronic records & e-contracts (ss.6, 8–9, 13–15), electronic/digital signatures & security (ss.5, 7, 16–17), certificate fraud offences (ss.64–65), Cyber Tribunal establishment (s.68), and network service provider safe harbor (s.79). Former criminal ss.54, 55, 56, 57 & 66 are repealed/omitted [বিলুপ্ত] and replaced by Cyber Protection Act, 2026.',
      bn: 'ইলেকট্রনিক রেকর্ড ও ই-চুক্তির আইনানুগ স্বীকৃতি (ধারা ৬, ৮–৯, ১৩–১৫), ইলেকট্রনিক/ডিজিটাল স্বাক্ষর (ধারা ৫, ৭, ১৬–১৭), স্বাক্ষর সার্টিফিকেট জালিয়াতি দণ্ড (ধারা ৬৪–৬৫), সাইবার ট্রাইব্যুনাল গঠন (ধারা ৬৮) ও ইন্টারমিডিয়ারি দায়মুক্তি (ধারা ৭৯)। পূর্বের ধারা ৫৪, ৫৫, ৫৬, ৫৭ ও ৬৬ [বিলুপ্ত] হয়ে সাইবার সুরক্ষা আইন, ২০২৬ দ্বারা প্রতিস্থাপিত।',
    },
  },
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
      en: 'Active statute consolidated through 2026 Amendment (Act-1728), replacing Cyber Security Act 2023 (s.50) and repealed Cyber Protection Ordinance 2025 (s.51). Covers content blocking with 3-day Tribunal approval (s.8), CII/device hacking & malware/cyber-terror (ss.17–19, 23), cyber forgery/fraud & MFS fraud (ss.21–22, 24), deepfake sexual harassment/hate speech (ss.25–26), false cyber cases (s.28), compensation (s.30), 24-hr Magistrate screening for ss.21/25/26 & investigation/search/preservation/trial rules (ss.31–45), and bail/compoundability (s.46). Section 20 is omitted [বিলুপ্ত].',
      bn: '২০২৩ সালের সাইবার নিরাপত্তা আইন (ধারা ৫০) ও ২০২৫ সালের রহিত অধ্যাদেশ (ধারা ৫১) প্রতিস্থাপনকারী সক্রিয় আইন (২০২৬ সংশোধনীসহ)। কন্টেন্ট ব্লক ও ৩ দিনে ট্রাইব্যুনাল অনুমোদন (ধারা ৮), হ্যাকিং/ম্যালওয়্যার/সাইবার সন্ত্রাস (১৭–১৯, ২৩), জালিয়াতি/প্রতারণা/MFS (২১–২২, ২৪), ডিপফেক যৌন হয়রানি/ঘৃণা (২৫–২৬), মিথ্যা মামলা (২৮), ক্ষতিপূরণ (৩০), ২৪ ঘণ্টায় ম্যাজিস্ট্রেট যাচাইসহ তদন্ত-তল্লাশি-সংরক্ষণ-বিচার (ধারা ৩১–৪৫) এবং জামিন/আপোষযোগ্যতা (৪৬); ধারা ২০ বিলুপ্ত।',
    },
  },
  {
    id: 'act_btrc_directives',
    name: {
      en: 'BTRC Telecom, SIM, NEIR & Consumer Regulatory Directives',
      bn: 'বিটিআরসি সিম নিবন্ধন, এনইআইআর (NEIR) ও টেলিযোগাযোগ নিয়ন্ত্রণ নির্দেশিকা',
    },
    actNumber: 'BTRC Regulatory Directives & Consumer Guidelines',
    year: 2026,
    categories: ['digital', 'threats', 'consumer'],
    officialUrl: 'https://btrc.gov.bd/',
    legalStatus: 'active',
    notes: {
      en: 'Active BTRC regulatory directives: maximum 10 SIM cards per NID (enforced from Nov 1, 2025, down from 15) with biometric registration, citizen SIM check via *16001#, NEIR handset IMEI verification via *16161# or SMS "KYD <IMEI>" to 16002, toll-free complaint helpline 100 & online portal, and free Do Not Disturb (DND) spam opt-out.',
      bn: 'বিটিআরসির সক্রিয় নির্দেশিকা: একটি এনআইডিতে সর্বোচ্চ ১০টি সিম সীমা (১ নভেম্বর ২০২৫ থেকে কার্যকর, পূর্বের ১৫টির স্থলে) ও বায়োমেট্রিক নিবন্ধন, *১৬০০১# দিয়ে সিম যাচাই, *১৬১৬১# বা ১৬০০২-তে KYD মেসেজে NEIR হ্যান্ডসেট যাচাই, ১০০ হেল্পলাইনে অভিযোগ ও বিনামূল্যে ডিএনডি (DND) স্প্যাম বন্ধ।',
    },
  },
];

const rawProvisions = [
  // =========================================================================
  // 1. CONSOLIDATED 2026 TELECOM AMENDMENT (act-1680 -> act-857 / act_telecom_2001)
  // =========================================================================
  {
    id: 'telecom-52a',
    actId: 'act_telecom_2001',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 52A',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Telecom Network Cybersecurity, Critical Telecom Infrastructure & Child Parental Controls (2026 s.52A)',
      bn: 'টেলিযোগাযোগ নেটওয়ার্ক নিরাপত্তা, গুরুত্বপূর্ণ পরিকাঠামো ও শিশুদের প্যারেন্টাল কন্ট্রোল (ধারা ৫২ক)',
    },
    keywords: [
      'telecom act 2026 section 52a parental control minor internet safety',
      'critical telecom infrastructure cybersecurity btrc',
      'টেলিযোগাযোগ আইন ধারা ৫২ক প্যারেন্টাল কন্ট্রোল', 'শিশুদের নিরাপদ ইন্টারনেট বিটিআরসি',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 Telecom Amendment (act-1680): empowers BTRC to enforce safe internet guidelines, collect/analyze network traffic metadata for cybersecurity, designate Critical Telecom Infrastructure, and mandate technical parental controls and age-verification mechanisms under s.52A(6) to protect minors from online harm and harassment.',
      bn: '২০২৬ সালের টেলিযোগাযোগ সংশোধনী দ্বারা সন্নিবেশিত ধারা ৫২ক: নিরাপদ ইন্টারনেট নিশ্চিত করতে বিটিআরসি নেটওয়ার্ক সাইবার নিরাপত্তা বিধি জারি ও গুরুত্বপূর্ণ টেলিযোগাযোগ পরিকাঠামো ঘোষণা করতে পারবে এবং উপ-ধারা (৬) অনুযায়ী শিশু-কিশোরদের অনলাইন হয়রানি রোধে অভিভাবকদের জন্য প্যারেন্টাল কন্ট্রোল ও বয়স-ভিত্তিক যাচাই ব্যবস্থা নিশ্চিত করবে।',
    },
    caution: {
      en: 'Traffic/internet data analytics under s.52A(2) covers routing/IP/packet metadata for network cybersecurity, distinct from lawful content interception under s.97A.',
      bn: 'ধারা ৫২ক(২)-এর ট্রাফিক ডাটা কেবল নেটওয়ার্ক সাইবার নিরাপত্তার রাউটিং/আইপি পর্যালোচনার জন্য; ব্যক্তিগত কল/বার্তা আড়িপাতা ধারা ৯৭ক ও ৭১ দ্বারা নিয়ন্ত্রিত।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৫২ক (২০২৬): নিরাপদ ইন্টারনেট, গুরুত্বপূর্ণ টেলিকম পরিকাঠামো সুরক্ষা এবং শিশুদের জন্য প্যারেন্টাল কন্ট্রোল ও বয়স যাচাই ব্যবস্থা নিশ্চিত করবে বিটিআরসি।',
      coreRuleEn: 'Telecom Act s.52A (2026): Mandates telecom cybersecurity directives, Critical Telecom Infrastructure protection, and parental controls/age verification for minors (s.52A(6)).',
      appliesWhen: 'টেলিযোগাযোগ নেটওয়ার্ক নিরাপত্তা বা শিশুদের নিরাপদ ইন্টারনেট ও প্যারেন্টাল কন্ট্রোল সংক্রান্ত বিধান জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত ফোনে হ্যাকিং বা ডিপফেক যৌন হয়রানির ফৌজদারি বিচার (সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৮ ও ২৫)।',
      forum: 'বিটিআরসি হেল্পলাইন ১০০ / অনলাইন অভিযোগ পোর্টাল (ধারা ৫৯ক)',
    },
    relatedProvisions: ['telecom-59a', 'telecom-97a', 'cyber-prot-17'],
  },
  {
    id: 'telecom-59',
    actId: 'act_telecom_2001',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 59',
    effectiveDate: '2001-04-16',
    title: {
      en: 'Telecom Consumer Complaint Centers & 7-Day BTRC Direction Rule (Section 59)',
      bn: 'টেলিযোগাযোগ গ্রাহক অভিযোগ কেন্দ্র ও ৭ দিনের মধ্যে বিটিআরসির নির্দেশনা (ধারা ৫৯)',
    },
    keywords: [
      'telecom consumer complaint center btrc 7 days', 'mobile operator billing dispute btrc 59',
      'টেলিযোগাযোগ আইন ধারা ৫৯', 'গ্রাহক অভিযোগ বিটিআরসি ৭ দিন',
    ],
    plainExplanation: {
      en: 'Requires every telecom operator to maintain accessible complaint centers (published on website and 2 national dailies), log complaints in a register, and resolve them promptly under BTRC’s code of practice. If unresolved, the consumer may apply in writing to BTRC, which can investigate and direct the operator within 7 days (backed by s.63 enforcement orders).',
      bn: 'ধারা ৫৯ অনুযায়ী প্রতিটি মোবাইল/টেলিকম অপারেটর ওয়েবসাইট ও পত্রিকায় বিজ্ঞপ্তি দিয়ে অভিযোগ কেন্দ্র রাখতে ও অভিযোগ রেজিস্টারে লিখে দ্রুত নিষ্পত্তি করতে বাধ্য। অপারেটর সমাধান না করলে গ্রাহক বিটিআরসিতে লিখিত আবেদন করতে পারেন এবং বিটিআরসি অনধিক ৭ দিনের মধ্যে তদন্ত করে প্রতিকারের নির্দেশ দেবে (অমান্যে ধারা ৬৩-তে শাস্তিমূলক আদেশ)।',
    },
    caution: {
      en: 'Always complain to your operator first and save the complaint ticket number before escalating to BTRC online (s.59A) or via hotline 100.',
      bn: 'প্রথমে অপারেটরের কাস্টমার কেয়ারে অভিযোগ করে টিকিট নম্বর সংরক্ষণ করুন, তারপর সমাধান না হলে বিটিআরসিতে (হেল্পলাইন ১০০ বা অনলাইন পোর্টাল) অভিযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৫৯: অপারেটরকে অভিযোগ কেন্দ্র রাখতে হবে; অপারেটর সমাধান না করলে বিটিআরসিতে আবেদন করলে ৭ দিনের মধ্যে নির্দেশনা দেবে ও অমান্যে ধারা ৬৩-তে ব্যবস্থা নেবে।',
      coreRuleEn: 'Telecom Act s.59: Operators must maintain complaint centers; upon escalation, BTRC investigates and issues directions within 7 days (enforceable under s.63).',
      appliesWhen: 'মোবাইল অপারেটর অতিরিক্ত টাকা কাটলে, নেটওয়ার্ক সমস্যা বা বিলিং বিরোধে সমাধান না করলে প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'বিকাশ/নগদ প্রতারণা বা সাইবার হ্যাকিং (সাইবার সুরক্ষা আইন ২০২৬)।',
      forum: 'অপারেটর অভিযোগ কেন্দ্র -> বিটিআরসি ১০০ / অনলাইন পোর্টাল (ধারা ৫৯ক)',
      deadline: '7 days',
    },
    relatedProvisions: ['telecom-59a', 'telecom-63', 'btrc-harassment-helpline-100'],
  },
  {
    id: 'telecom-59a',
    actId: 'act_telecom_2001',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 59A',
    effectiveDate: '2026-02-05',
    title: {
      en: 'BTRC Online Complaint Management System: 10-Day Initial Action & 45-Day Disposal (2026 s.59A)',
      bn: 'বিটিআরসির ডিজিটাল অভিযোগ ব্যবস্থা: ১০ কার্যদিবসে গ্রহণ ও ৪৫ কার্যদিবসে চূড়ান্ত নিষ্পত্তি (ধারা ৫৯ক)',
    },
    keywords: [
      'btrc online complaint management system 59a 2026', 'telecom complaint 10 working days 45 days btrc',
      'ডিজিটাল অভিযোগ ব্যবস্থা ধারা ৫৯ক', 'বিটিআরসি অনলাইন অভিযোগ ৪৫ কার্যদিবস',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 Telecom Amendment (act-1680): mandates BTRC to operate an Online Complaint Management System under s.59 where consumers file complaints online; complaints must receive acknowledgement and initial action within 10 working days and final disposal within 45 working days, with financial penalties against operators causing persistent consumer loss.',
      bn: '২০২৬ সংশোধনীতে যুক্ত ধারা ৫৯ক অনুযায়ী বিটিআরসি একটি ডিজিটাল অনলাইন অভিযোগ ব্যবস্থাপনা সিস্টেম চালু রাখবে। গ্রাহক অনলাইনে অভিযোগ করার ১০ কার্যদিবসের মধ্যে প্রাথমিক ব্যবস্থা (Acknowledgement & Initial Action) এবং ৪৫ কার্যদিবসের মধ্যে চূড়ান্ত নিষ্পত্তি করতে হবে; সমাধান না হয়ে গ্রাহক ক্রমাগত ক্ষতিগ্রস্ত হলে অপারেটরকে আর্থিক জরিমানা করা যাবে।',
    },
    caution: {
      en: 'Keep screenshots of billing errors, recharge receipts, and operator ticket numbers to upload on the BTRC online portal.',
      bn: 'অনলাইন পোর্টালে অভিযোগের সাথে বিল বা ব্যালেন্স কাটার স্ক্রিনশট ও অপারেটরের অভিযোগ টিকিট নম্বর সংযুক্ত করুন।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৫৯ক (২০২৬): বিটিআরসির অনলাইন অভিযোগ সিস্টেমে অভিযোগ দাখিলের ১০ কার্যদিবসে প্রাথমিক পদক্ষেপ ও ৪৫ কার্যদিবসে চূড়ান্ত নিষ্পত্তি বাধ্যতামূলক।',
      coreRuleEn: 'Telecom Act s.59A (2026): Mandates BTRC Online Complaint Management System with initial action in 10 working days, final disposal in 45 working days, and fines for unresolved harm.',
      appliesWhen: 'টেলিযোগাযোগ বা ইন্টারনেট সেবাদাতার বিরুদ্ধে অনলাইনে বিটিআরসিতে অভিযোগ করার সময়সীমা ও প্রক্রিয়া জানতে চাইলে।',
      doesNotApplyWhen: 'ই-কমার্স পণ্য ডেলিভারি সমস্যা (ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ ও DNCRP ১৬১২১)।',
      forum: 'বিটিআরসি অনলাইন অভিযোগ পোর্টাল (complaint.btrc.gov.bd) / হেল্পলাইন ১০০',
      deadline: '45 working days',
    },
    relatedProvisions: ['telecom-59', 'telecom-65', 'btrc-harassment-helpline-100'],
  },
  {
    id: 'telecom-63',
    actId: 'act_telecom_2001',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 63',
    effectiveDate: '2026-02-05',
    title: {
      en: 'BTRC Enforcement Orders & Up to 99 Crore BDT Administrative Fine for License/Law Breach (s.63)',
      bn: 'বিটিআরসির বাধ্যতামূলক বাস্তবায়ন আদেশ ও ৯৯ কোটি টাকা পর্যন্ত প্রশাসনিক জরিমানা (ধারা ৬৩)',
    },
    keywords: [
      'btrc enforcement order 99 crore fine section 63 2026', 'telecom license violation 30 day show cause',
      'বাধ্যতামূলক বাস্তবায়ন আদেশ ধারা ৬৩', 'বিটিআরসি ৯৯ কোটি টাকা জরিমানা',
    ],
    plainExplanation: {
      en: 'Empowers BTRC to issue a 30-day show-cause notice to any licensee or certificate holder breaching the Act, regulations, or license terms (or obtaining a license via false info), and—if unrectified—issue a mandatory enforcement order imposing up to 99 crore BDT administrative fine plus up to 10 lakh BDT per continuing day, or license suspension/cancellation.',
      bn: 'ধারা ৬৩ অনুযায়ী কোনো টেলিকম লাইসেন্সধারী আইন বা লাইসেন্সের শর্ত ভাঙলে বা ভুল তথ্যে লাইসেন্স নিলে বিটিআরসি ৩০ দিনের কারণ দর্শানোর নোটিশ দেবে। সন্তোষজনক জবাব বা প্রতিকার না করলে ২০২৬ সংশোধিত বিধান মতে অনধিক ৯৯ কোটি টাকা (এবং চলমান লঙ্ঘনে প্রতিদিন অনধিক ১০ লক্ষ টাকা) প্রশাসনিক জরিমানা বা লাইসেন্স স্থগিত/বাতিল করতে পারবে।',
    },
    caution: {
      en: 'Orders imposing administrative fines can be challenged via statutory revision/appeal under ss.65 & 82A.',
      bn: 'প্রশাসনিক জরিমানার আদেশের বিরুদ্ধে ধারা ৬৫ ও ৮২ক অনুযায়ী পুনরীক্ষণ ও আপিলের সুযোগ রয়েছে।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৬৩ (২০২৬): ৩০ দিনের নোটিশে প্রতিকার না হলে বিটিআরসি অনধিক ৯৯ কোটি টাকা (+ প্রতিদিন ১০ লক্ষ) জরিমানা বা লাইসেন্স বাতিলের আদেশ দিতে পারে।',
      coreRuleEn: 'Telecom Act s.63 (2026): After 30-day show-cause, BTRC may issue enforcement orders imposing up to 99 crore BDT fine (+10 lakh/day) or suspending/canceling licenses.',
      appliesWhen: 'লাইসেন্সধারী টেলিকম কোম্পানি আইন বা গ্রাহক সুরক্ষা নির্দেশ অমান্য করলে বিটিআরসির শাস্তিমূলক ক্ষমতা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত ফৌজদারি অপরাধ (ধারা ৬৬–৭২ক)।',
      forum: 'বিটিআরসি / টেলিযোগাযোগ আপীল কর্তৃপক্ষ (ধারা ৮২ক)',
      deadline: '30 days',
    },
    relatedProvisions: ['telecom-59', 'telecom-65', 'telecom-82b'],
  },
  {
    id: 'telecom-65',
    actId: 'act_telecom_2001',
    categories: ['digital'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 65',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Telecom Administrative Fines Up to 49 Crore BDT, Mitigation & 15-Day Revision Procedure (2026 s.65)',
      bn: 'টেলিযোগাযোগ প্রশাসনিক জরিমানা (৪৯ কোটি টাকা), দোষ স্বীকার ও ১৫ দিনে রিভিশন পদ্ধতি (ধারা ৬৫)',
    },
    keywords: [
      'telecom administrative fine 49 crore section 65 2026', 'btrc fine revision 15 days 30 days',
      'টেলিযোগাযোগ প্রশাসনিক জরিমানা ধারা ৬৫', 'বিটিআরসি জরিমানা পুনরীক্ষণ ১৫ দিন',
    ],
    plainExplanation: {
      en: 'Substituted by the 2026 Amendment: authorizes BTRC to impose additional administrative fines up to 49 crore BDT (calibrated to company investment and turnover, excluding ss.35(1), 55(1), 57(2)), while still allowing victim compensation recovery. Provides notice-based voluntary payment/mitigation/exemption procedures, written decisions within 3 days, and 15-day Commission revision (disposed within 30 days). Paying or securing exemption bars criminal prosecution.',
      bn: '২০২৬ সংশোধনীতে প্রতিস্থাপিত ধারা ৬৫: কোম্পানির বিনিয়োগ ও টার্নওভারের সাথে সামঞ্জস্য রেখে বিটিআরসি অনধিক ৪৯ কোটি টাকা প্রশাসনিক জরিমানা করতে পারবে এবং পাশাপাশি ক্ষতিপূরণ আদায়ও করা যাবে। নোটিশের জবাবে জরিমানা কমানো বা অব্যাহতির আবেদনের সিদ্ধান্ত ৩ দিনে কপি দেওয়া হবে এবং ১৫ দিনের মধ্যে বিটিআরসিতে রিভিশন (৩০ দিনে নিষ্পত্তি) করা যাবে; জরিমানা পরিশোধ করলে তা ফৌজদারি অপরাধ হিসেবে গণ্য হবে না।',
    },
    caution: {
      en: 'Failing to pay an imposed administrative fine or appear after notice converts the breach into a punishable criminal offence under s.65(7).',
      bn: 'আরোপিত প্রশাসনিক জরিমানা না দিলে বা নোটিশে হাজির না হলে ধারা ৬৫(৭) অনুযায়ী বিষয়টি ফৌজদারি অপরাধে পরিণত হবে।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৬৫ (২০২৬): টার্নওভার-সামঞ্জস্যপূর্ণ অনধিক ৪৯ কোটি টাকা প্রশাসনিক জরিমানা, ৩ দিনে লিখিত সিদ্ধান্ত এবং ১৫ দিনে কমিশনে রিভিশনের (৩০ দিনে নিষ্পত্তি) বিধান।',
      coreRuleEn: 'Telecom Act s.65 (2026): Allows up to 49 crore BDT turnover-calibrated administrative fines (+ compensation), with 15-day revision (30-day disposal); compliance avoids criminal guilt.',
      appliesWhen: 'টেলিযোগাযোগ বিধিলঙ্ঘনে বিটিআরসির প্রশাসনিক জরিমানা, রিভিশন ও দায়মুক্তির নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'অবৈধ লাইসেন্সবিহীন অপারেশন (ধারা ৩৫(১)/৭২ক) বা রাষ্ট্রীয় নিরাপত্তা অপরাধ (ধারা ৬৬ক)।',
      forum: 'বিটিআরসি / আপীল কর্তৃপক্ষ (ধারা ৮২ক)',
      deadline: '15 days',
    },
    relatedProvisions: ['telecom-63', 'telecom-82b', 'telecom-59a'],
  },
  {
    id: 'telecom-66',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 66',
    effectiveDate: '2026-02-05',
    title: {
      en: 'False or Fraudulent Telecom / Digital Signals & Messages — Up to 5 Yrs / 49 Crore BDT (2026 s.66)',
      bn: 'টেলিযোগাযোগ বা ডিজিটাল মাধ্যমে মিথ্যা বা প্রতারণামূলক বার্তা প্রেরণের দণ্ড — ৫ বছর/৪৯ কোটি টাকা (ধারা ৬৬)',
    },
    keywords: [
      'nuisance call', 'harassing sms', 'telecom harassment', 'obscene call',
      'বিরক্তিকর কল', 'অশ্লীল মেসেজ', 'nuisance calls', 'obscene calls',
      'offensive message', 'btrc complaint', 'টেলিযোগাযোগ আইন ধারা ৬৬', 'অশ্লীল বার্তা',
      'মোবাইল ফোনে হুমকি', 'টেলিফোন হয়রানি',
      'Amar name fake profile khule kharap post kortese ar vulgar massage pathayসে',
      'An unknown number keeps calling me late at night with obscene and sexually harassing comments',
    ],
    plainExplanation: {
      en: 'Substituted by the 2026 Telecom Amendment (act-1680): penalizes intentionally transmitting any false or fraudulent distress signal, message, call, or digital/electronic content via telecom, radio, or digital/electronic means (or possessing/operating equipment for that purpose) with up to 5 years imprisonment, or up to 49 crore BDT fine, or both (cognizable, bailable & compoundable under s.77(1)).',
      bn: '২০২৬ সালের সংশোধনীতে প্রতিস্থাপিত ধারা ৬৬ অনুযায়ী কোনো ব্যক্তি টেলিযোগাযোগ, বেতার বা ডিজিটাল/ইলেকট্রনিক মাধ্যমে ইচ্ছাকৃতভাবে মিথ্যা বা প্রতারণামূলক বিপদ সংকেত, বার্তা, কল বা কনটেন্ট প্রেরণ করলে (বা এরূপ যন্ত্রপাতি ব্যবহার/দখলে রাখলে) অনধিক ৫ বছর কারাদণ্ড বা অনধিক ৪৯ কোটি টাকা অর্থদণ্ড বা উভয় দণ্ডে দণ্ডিত হবেন (ধারা ৭৭ অনুযায়ী আমলযোগ্য, জামিনযোগ্য ও আপোষযোগ্য)।',
    },
    caution: {
      en: 'Preserve call logs, SMS screenshots, and CDR evidence; report to BTRC (100 / online portal) and file a police GD/FIR. For obscene/extortion messages also check ss.69–70 & Cyber Protection Act 2026.',
      bn: 'অপরিচিত নম্বর থেকে প্রতারণা, মিথ্যা সংকেত বা অশ্লীল কল/বার্তা এলে নম্বর, সময় ও স্ক্রিনশট সংরক্ষণ করে থানায় জিডি/মামলা এবং বিটিআরসি হেল্পলাইন ১০০-তে অভিযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৬৬ (২০২৬ সংশোধিত): টেলিযোগাযোগ বা ডিজিটাল মাধ্যমে মিথ্যা বা প্রতারণামূলক বার্তা/সংকেত প্রেরণে অনধিক ৫ বছর কারাদণ্ড বা ৪৯ কোটি টাকা জরিমানা।',
      coreRuleEn: 'Telecom Act s.66 (2026 Amended): Transmitting false or fraudulent signals, calls, messages, or content via telecom or digital media carries up to 5 yrs jail and/or 49 crore BDT fine.',
      appliesWhen: 'টেলিযোগাযোগ বা ডিজিটাল মাধ্যমে মিথ্যা বার্তা, ভুয়া সংকেত বা প্রতারণামূলক কল/মেসেজের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বিকাশ/নগদ অ্যাকাউন্ট থেকে অননুমোদিত লেনদেন বা অনলাইন ডিপফেক (সাইবার সুরক্ষা আইন ২০২৬ ধারা ২৪ ও ২৫)।',
      forum: 'বিটিআরসি ১০০ / থানা জিডি-এজাহার (৯৯৯) / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['telecom-66a', 'telecom-69', 'telecom-70', 'telecom-77'],
  },
  {
    id: 'telecom-66a',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 66A',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Telecom/Radio Sovereignty Attacks, Inciting Hate, Fiber Hacking, Bulk AI Fraud & GPS Spoofing (2026 s.66A)',
      bn: 'টেলিযোগাযোগে রাষ্ট্রীয় নিরাপত্তা, ঘৃণামূলক সহিংসতা, ফাইবার হ্যাকিং ও বাল্ক AI প্রতারণার দণ্ড (ধারা ৬৬ক)',
    },
    keywords: [
      'telecom act 2026 section 66a bulk ai call fraud sms spoofing',
      'fiber network hacking gps spoofing bangladesh telecom',
      'টেলিযোগাযোগ আইন ধারা ৬৬ক', 'বাল্ক এসএমএস AI কল প্রতারণা', 'ফাইবার নেটওয়ার্ক হ্যাকিং',
    ],
    plainExplanation: {
      en: 'Substituted by the 2026 Telecom Amendment: penalizes using telecom/radio equipment or platforms for (a) acts undermining national security/sovereignty/public order/economy, (b) hate speech directing violence/crime, (c) hacking/disrupting strategic fiber networks, data centers, or licensed telecom servers, (d) economic sabotage, (e–f) jamming satellite/aviation/maritime/emergency/GPS or fake geo-location signals, (g) bulk SMS fraud, bulk AI call fraud, or coordinated identity data fraud, or (h) targeted EM wave pollution — carrying up to 5 years imprisonment or up to 99 crore BDT fine, or both.',
      bn: '২০২৬ সংশোধিত ধারা ৬৬ক অনুযায়ী টেলিযোগাযোগ/বেতার যন্ত্র ও প্ল্যাটফর্মে (ক) রাষ্ট্রীয় নিরাপত্তা বা জনশৃঙ্খলা ক্ষুণ্ণ, (খ) সহিংসতার নির্দেশদায়ী ঘৃণামূলক বক্তব্য, (গ) ফাইবার নেটওয়ার্ক, ডেটা সেন্টার বা টেলিকম সার্ভার হ্যাকিং, (ঘ) আর্থিক স্বার্থে ডিজিটাল হস্তক্ষেপ, (ঙ–চ) বিমান/নৌ/জরুরি/GPS সিগনাল ব্যাহত বা ভুয়া জিও-লোকেশন, (ছ) বাল্ক এসএমএস বা বাল্ক কৃত্রিম বুদ্ধিমত্তা (AI) কল প্রতারণা বা (জ) লক্ষ্যভিত্তিক তড়িৎ-চুম্বকীয় তরঙ্গ দূষণ ঘটালে অনধিক ৫ বছর কারাদণ্ড বা ৯৯ কোটি টাকা জরিমানা।',
    },
    caution: {
      en: 'Under s.77(1), clause 66A(1)(a) (national security/sovereignty) is the ONLY non-bailable offence in the entire Telecom Act; clauses (b)–(h) are cognizable, bailable, and compoundable.',
      bn: 'ধারা ৭৭(১) অনুযায়ী সমগ্র টেলিযোগাযোগ আইনে একমাত্র ধারা ৬৬ক(১)(ক)-এর অপরাধ অ-জামিনযোগ্য; বাকি সকল দফা আমলযোগ্য, জামিনযোগ্য ও আপোষযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৬৬ক (২০২৬): টেলিকম হ্যাকিং, বাল্ক SMS/AI কল প্রতারণা, GPS স্পুফিং, সহিংস ঘৃণা বা রাষ্ট্রীয় নিরাপত্তায় ক্ষতির দণ্ড অনধিক ৫ বছর জেল বা ৯৯ কোটি টাকা; ৬৬ক(১)(ক) অ-জামিনযোগ্য।',
      coreRuleEn: 'Telecom Act s.66A (2026): Penalizes telecom/fiber hacking, bulk SMS/AI call fraud, GPS/radio jamming, violent hate speech & security sabotage up to 5 yrs / 99 cr BDT; s.66A(1)(a) non-bailable.',
      appliesWhen: 'বাল্ক AI কল প্রতারণা, ফাইবার/ডেটা সেন্টার হ্যাকিং, জিপিএস স্পুফিং বা রাষ্ট্রীয় টেলিকম নাশকতার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত ফেসবুক আইডি হ্যাকিং (সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৮)।',
      forum: 'বিটিআরসি পরিদর্শক / পুলিশ (৯৯৯) / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['telecom-66', 'telecom-72a', 'telecom-77', 'cyber-prot-17'],
  },
  {
    id: 'telecom-67',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 67',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Interference in Telecommunications, Unauthorized Call Rerouting & Illegal SIM Misuse (2026 s.67)',
      bn: 'টেলিযোগাযোগ নেটওয়ার্কে প্রতিবন্ধকতা, অবৈধ কল রিরাউটিং ও ভুয়া সিম ব্যবহারের দণ্ড (ধারা ৬৭)',
    },
    keywords: [
      'fake sim', 'biometric sim check', 'unregistered sim', 'ভুয়া সিম', 'সিম জালিয়াতি',
      'illegal sim card', 'biometric sim fraud', 'sim registration violation',
      'telecom 67', 'টেলিযোগাযোগ আইন ধারা ৬৭', 'অবৈধ সিম', 'ভুয়া সিম কার্ড',
      'আমার জাতীয় পরিচয়পত্র জালিয়াতি করে অপরিচিত ব্যক্তি ৩টি ভুয়া সিম তুলে ব্যবহার করছে',
    ],
    plainExplanation: {
      en: 'Substituted by the 2026 Telecom Amendment (act-1680): penalizes obstructing/interfering with radio or telecom communication without lawful excuse, or blocking/diverting/using intercepted communication without the sender’s or recipient’s consent, with up to 3 years imprisonment, or up to 3 crore BDT fine, or both. Fraudulent SIM activation using another person’s NID is also actionable under ss.35 & 67 alongside Penal Code s.465 and Cyber Protection Act s.21.',
      bn: '২০২৬ সংশোধিত ধারা ৬৭ অনুযায়ী আইনানুগ কারণ ছাড়া বেতার বা টেলিযোগাযোগে বাধা সৃষ্টি করলে বা প্রেরক/প্রাপকের সম্মতি ছাড়া যোগাযোগের পথ রুদ্ধ করে ভিন্ন পথে প্রবাহিত বা ব্যবহার করলে অনধিক ৩ বছর কারাদণ্ড বা অনধিক ৩ কোটি টাকা অর্থদণ্ড বা উভয় দণ্ড হবে। অন্যের এনআইডি (NID) জালিয়াতি করে ভুয়া সিম ব্যবহারেও ধারা ৩৫ ও ৬৭, দণ্ডবিধি ৪৬৫ এবং সাইবার সুরক্ষা আইন ধারা ২১ প্রযোজ্য।',
    },
    caution: {
      en: 'Check SIMs under your NID immediately via *16001#; de-register unauthorized SIMs at operator customer care and lodge a GD.',
      bn: '*১৬০০১# ডায়াল করে আপনার এনআইডিতে ভুয়া সিম আছে কি না যাচাই করুন এবং অজানা সিম থাকলে অবিলম্বে বাতিল করে থানায় জিডি করুন।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৬৭ (২০২৬): অবৈধভাবে টেলিযোগাযোগ বা বেতারে বাধা সৃষ্টি, যোগাযোগ পথ রুদ্ধ বা ভিন্নপথে প্রবাহিত করলে অনধিক ৩ বছর জেল বা ৩ কোটি টাকা জরিমানা।',
      coreRuleEn: 'Telecom Act s.67 (2026): Penalizes unlawful telecom/radio interference or unauthorized blocking/rerouting of communications with up to 3 yrs jail and/or 3 crore BDT fine.',
      appliesWhen: 'টেলিযোগাযোগে প্রতিবন্ধকতা, অবৈধ ভিওআইপি/রিরাউটিং বা অন্যের এনআইডি দিয়ে ভুয়া সিম ব্যবহারের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'কনটেন্ট-ভিত্তিক সাইবার প্রতারণা বা ই-কমার্স জালিয়াতি (সাইবার সুরক্ষা আইন ২০২৬ ধারা ২২)।',
      forum: 'বিটিআরসি ১০০ / থানা জিডি-এজাহার / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['btrc-sim-verification-16001', 'telecom-72a', 'cyber-prot-21'],
  },
  {
    id: 'telecom-69',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 69',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Obscene, Menacing or Extortionate Messages/Images via Telecom (Up to 2–5 Yrs / 1.5 Crore BDT, s.69)',
      bn: 'অশ্লীল, অপমানকর বা চাঁদা আদায়ে হুমকিমূলক বার্তা/ছবি প্রেরণের দণ্ড — ২–৫ বছর / ১.৫ কোটি টাকা (ধারা ৬৯)',
    },
    keywords: [
      'obscene messages telecom 69', 'indecent sms penalty 1.5 crore',
      'টেলিযোগাযোগ আইন ধারা ৬৯', 'অশ্লীল মেসেজ পাঠানো শাস্তি', 'কুৎসাপূর্ণ বার্তা চাঁদা',
    ],
    plainExplanation: {
      en: 'Amended in 2026 (act-1680): (a)–(b) proposing to or knowingly transmitting any obscene, menacing, or grossly offensive message via telecom/radio carries up to 2 years imprisonment, or up to 1.5 crore BDT fine, or both; (c) sending obscene, threatening, or offensive messages, conversations, photos, or videos for extortion carries up to 5 years imprisonment, or up to 5 lakh BDT fine (3 months default jail), AND relevant Cyber Protection Act 2026 sections also apply.',
      bn: '২০২৬ সংশোধিত ধারা ৬৯ অনুযায়ী (ক)–(খ) টেলিযোগাযোগে অশ্লীল, ভীতিপ্রদ বা গুরুতর অপমানকর বার্তা প্রেরণের প্রস্তাব বা প্রেরণে অনধিক ২ বছর কারাদণ্ড বা অনধিক ১.৫ কোটি টাকা অর্থদণ্ড (বা উভয়); এবং (গ) চাঁদা আদায়ের উদ্দেশ্যে অশ্লীল/হুমকিমূলক বার্তা, কথোপকথন, ছবি বা ভিডিও পাঠালে অনধিক ৫ বছর কারাদণ্ড বা ৫ লক্ষ টাকা অর্থদণ্ড (অনাদায়ে ৩ মাস কারাদণ্ড) ও প্রযোজ্য ক্ষেত্রে সাইবার সুরক্ষা আইনও প্রযোজ্য হবে।',
    },
    caution: {
      en: 'Keep full SMS/WhatsApp/Messenger screenshots and call logs; extortionate photo/video threats also trigger Cyber Protection Act s.25 and Pornography Control Act s.8.',
      bn: 'হুমকি বা অশ্লীল বার্তার স্ক্রিনশট ও নম্বর সংরক্ষণ করুন; চাঁদাবাজি বা অন্তরঙ্গ ছবি/ভিডিওর হুমকিতে সাইবার সুরক্ষা আইন ধারা ২৫ ও পর্নোগ্রাফি আইন ধারা ৮-ও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৬৯ (২০২৬): অশ্লীল/ভীতিপ্রদ বার্তা প্রেরণে ২ বছর বা ১.৫ কোটি টাকা এবং চাঁদা আদায়ের জন্য হুমকি বা ছবি/ভিডিও পাঠালে ৫ বছর জেল বা ৫ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'Telecom Act s.69 (2026): Obscene/menacing telecom messages draw up to 2 yrs or 1.5 crore BDT fine; extortionate threats/images draw up to 5 yrs or 5 lakh BDT (+Cyber Protection Act).',
      appliesWhen: 'টেলিযোগাযোগ বা মেসেজিংয়ে অশ্লীল, অপমানকর বা চাঁদা দাবির হুমকিমূলক বার্তা/ছবি পেলে শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মানহানিকর মতপ্রকাশ (যা সাইবার সুরক্ষা আইন ২০২৬-এ অ-অপরাধ)।',
      forum: 'থানা জিডি-এজাহার (৯৯৯) / বিটিআরসি ১০০ / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['telecom-66', 'telecom-70', 'cyber-prot-25'],
  },
  {
    id: 'telecom-70',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 70',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Persistent Nuisance Calls & AI Voice/Image/Biometric Cloning Harm (Up to 1 Lakh / 6 Months, 2026 s.70)',
      bn: 'বারবার বিরক্তিকর কল এবং AI দিয়ে কণ্ঠস্বর, ছবি বা বায়োমেট্রিক তথ্য নকল করে ক্ষতির দণ্ড (ধারা ৭০)',
    },
    keywords: [
      'nuisance calls penalty 70', 'phone harassment section 70', 'barbar call kore birokto',
      'ai voice cloning deepfake telecom act 70 2026',
      'টেলিযোগাযোগ আইন ধারা ৭০', 'বিরক্তিকর কল দণ্ড', 'AI কণ্ঠস্বর নকল শাস্তি',
    ],
    plainExplanation: {
      en: 'Amended in 2026 (act-1680): under s.70(1), repeatedly making or attempting telecom calls without reasonable excuse causing annoyance or harm carries up to 1 lakh BDT fine (up to 6 months imprisonment in default), and operators may trace, block, monitor, or record the source on victim complaint (s.70(2)). New s.70(3) explicitly penalizes harming anyone by copying or using their voice, image, or personal/sensitive/biometric data through Artificial Intelligence (AI) with the same punishment.',
      bn: '২০২৬ সংশোধিত ধারা ৭০: (১) যুক্তিসংগত কারণ ছাড়া বারবার সফল বা বিফল কল করে বিরক্ত বা ক্ষতি করলে অনধিক ১ লক্ষ টাকা অর্থদণ্ড (অনাদায়ে অনধিক ৬ মাস কারাদণ্ড) হবে এবং (২) ভুক্তভোগীর অভিযোগে অপারেটর কলের উৎস চিহ্নিত, পথরোধ বা রেকর্ড করতে পারবে। নতুন উপ-ধারা (৩) অনুযায়ী যুক্তিসংগত কারণ ছাড়া কারো কণ্ঠস্বর, ছবি বা বায়োমেট্রিক/সংবেদনশীল তথ্য নকল বা ব্যবহার করে কৃত্রিম বুদ্ধিমত্তা (AI) দিয়ে ক্ষতি করলে একই শাস্তি প্রযোজ্য।',
    },
    caution: {
      en: 'If AI voice/image cloning involves sexual blackmail or financial fraud, combine s.70 with Cyber Protection Act 2026 s.25 (2–5 yrs) or s.22 (5 yrs).',
      bn: 'AI কণ্ঠস্বর বা ছবি নকল করে অর্থ প্রতারণা বা যৌন ব্ল্যাকমেইল করলে ধারা ৭০-এর পাশাপাশি সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ২২ ও ২৫-এও কঠোর শাস্তি প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৭০ (২০২৬): যুক্তিহীন বারবার বিরক্তিকর কল বা AI দিয়ে কারো কণ্ঠস্বর, ছবি বা বায়োমেট্রিক তথ্য নকল করে ক্ষতি করলে ১ লক্ষ টাকা জরিমানা (অনাদায়ে ৬ মাস জেল)।',
      coreRuleEn: 'Telecom Act s.70 (2026): Persistent nuisance calls/attempts or harming someone via AI cloning of voice, image, or biometric data carries up to 1 lakh BDT fine (6 months default jail).',
      appliesWhen: 'বারবার ফোন করে বিরক্ত করলে বা AI দিয়ে কণ্ঠস্বর/ছবি ক্লোন করে ক্ষতি করলে আইনি ব্যবস্থা জানতে চাইলে।',
      doesNotApplyWhen: 'টেলিমার্কেটিং বিজ্ঞাপনী SMS (বিটিআরসি DND নির্দেশিকা দেখুন)।',
      forum: 'বিটিআরসি ১০০ / থানা জিডি (৯৯৯) / অপারেটর কল-ব্লক অভিযোগ / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['telecom-69', 'cyber-prot-25', 'btrc-dnd-spam'],
  },
  {
    id: 'telecom-71',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 71',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Illegal Wiretapping & SIM/Device Registration Surveillance Ban (2 Yrs / 1.5 Crore BDT, 2026 s.71)',
      bn: 'অবৈধ আড়িপাতা এবং সিম ও ডিভাইস রেজিস্ট্রেশন তথ্যে নাগরিকের ওপর নজরদারির দণ্ড (ধারা ৭১)',
    },
    keywords: [
      'phone tapping penalty 71', 'call recording without consent', 'eavesdropping interception',
      'sim device registration surveillance bangladesh 2026',
      'টেলিযোগাযোগ আইন ধারা ৭১', 'আড়িপাতার দণ্ড ১.৫ কোটি', 'সিম নজরদারি অপরাধ',
    ],
    plainExplanation: {
      en: 'Substituted by the 2026 Telecom Amendment (act-1680): s.71(1) penalizes intentionally wiretapping/eavesdropping on private conversations of two or more persons using telecom equipment in violation of the Act with up to 2 years imprisonment, or up to 1.5 crore BDT fine, or both. New s.71(2) makes surveillance or harassment of any citizen using SIM and device registration data an explicit criminal offence carrying the same punishment.',
      bn: '২০২৬ সংশোধিত ধারা ৭১: (১) আইনের বিধান লঙ্ঘন করে দুই বা ততোধিক ব্যক্তির আলাপে ইচ্ছাকৃতভাবে টেলিযোগাযোগ যন্ত্রপাতি দিয়ে আড়ি পাতলে অনধিক ২ বছর কারাদণ্ড বা অনধিক ১.৫ কোটি টাকা অর্থদণ্ড (বা উভয়) হবে। (২) সিম ও ডিভাইস রেজিস্ট্রেশনের তথ্যের মাধ্যমে কোনো নাগরিকের ওপর নজরদারি বা হয়রানিও দণ্ডনীয় অপরাধ এবং একই শাস্তি প্রযোজ্য।',
    },
    caution: {
      en: 'Only strictly authorized lawful interception meeting necessity, proportionality, and court/authority approval under s.97A is lawful; unauthorized recording/leaks also trigger civil damages (s.83) and privacy protections (Constitution Art.43).',
      bn: 'কেবল ধারা ৯৭ক অনুযায়ী আদালতের/অনুমোদিত কর্তৃপক্ষের পূর্বানুমোদিত ইন্টারসেপশন বৈধ; অবৈধ আড়িপাতা বা কল রেকর্ড ফাঁসে ফৌজদারি দণ্ড ও ধারা ৮৩-তে দেওয়ানি ক্ষতিপূরণ প্রাপ্য।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৭১ (২০২৬): অবৈধ আড়িপাতা এবং সিম বা ডিভাইস নিবন্ধন তথ্যের মাধ্যমে নাগরিকের ওপর নজরদারি/হয়রানিতে অনধিক ২ বছর জেল বা ১.৫ কোটি টাকা জরিমানা।',
      coreRuleEn: 'Telecom Act s.71 (2026): Illegal wiretapping and citizen surveillance/harassment via SIM or device registration data carry up to 2 yrs jail and/or 1.5 crore BDT fine.',
      appliesWhen: 'কারো কল গোপনে আড়িপাতা বা সিম/ডিভাইস তথ্য দিয়ে বেআইনি নজরদারি বা হয়রানির শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'ধারা ৯৭ক ও ৯৭খ অনুযায়ী অনুমোদিত আইনানুগ ইন্টারসেপশন।',
      forum: 'বিটিআরসি ১০০ / থানা / ম্যাজিস্ট্রেট আদালত / হাইকোর্ট (রিট)',
    },
    relatedProvisions: ['telecom-97a', 'telecom-83', 'constitution-43'],
  },
  {
    id: 'telecom-72a',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 72A',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Unlicensed Telecom Operation, Network Cyber Disruption & Unauthorized CDR/Traffic Data Extraction (2026 s.72A)',
      bn: 'অবৈধ টেলিকম সেবা/নেটওয়ার্ক ব্যাঘাত ও অনুমোদন ছাড়া CDR/উপাত্ত সংগ্রহের দণ্ড (ধারা ৭২ক)',
    },
    keywords: [
      'telecom act 2026 section 72a unauthorized cdr interception',
      'telecom network cyber attack disruption 49 crore',
      'টেলিযোগাযোগ আইন ধারা ৭২ক', 'অনুমোদন ছাড়া CDR কল ডিটেইলস সংগ্রহ',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 Telecom Amendment: penalizes operating telecom services/networks without BTRC license, damaging telecom infrastructure, attempting/abetting cyber attacks on telecom networks, OR—outside authorized security agencies or licensed operator staff—directly, indirectly, or by impersonation accessing/interfering with telecom networks or extracting/transferring CDR, IP logs, traffic data, or subscriber data — punishable by up to 5 years imprisonment or up to 49 crore BDT fine, or both.',
      bn: '২০২৬ সংশোধনীতে যুক্ত ধারা ৭২ক: কমিশনের অনুমোদন ছাড়া টেলিকম সেবা/নেটওয়ার্ক চালানো, অবকাঠামোর ক্ষতি, সাইবার হামলা বা অনুমোদিত নিরাপত্তা সংস্থা/লাইসেন্সপ্রাপ্ত অপারেটরের অনুমোদিত কর্মী ব্যতীত অন্য কেউ প্রত্যক্ষ-পরোক্ষভাবে বা ছদ্মবেশে টেলিকম নেটওয়ার্কে অনুপ্রবেশ করে CDR (কল বিবরণী), IP/ট্রাফিক ডাটা বা গ্রাহক তথ্য সংগ্রহ বা হস্তান্তর করলে অনধিক ৫ বছর কারাদণ্ড বা অনধিক ৪৯ কোটি টাকা অর্থদণ্ড।',
    },
    caution: {
      en: 'Unauthorized obtaining, buying, or leaking of anyone’s Call Detail Records (CDR) or live location/IP logs is a serious 5-year felony under s.72A(3).',
      bn: 'অনুমোদন ছাড়া বা ছদ্মবেশে কারো কল লিস্ট (CDR) বা ট্রাফিক/আইপি ডাটা সংগ্রহ বা পাচার করা ধারা ৭২ক(৩) অনুযায়ী ৫ বছর পর্যন্ত জেলযোগ্য অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৭২ক (২০২৬): অবৈধ টেলিকম নেটওয়ার্ক, সাইবার বিঘ্ন বা অনুমোদন ছাড়া CDR, IP বা গ্রাহক উপাত্ত সংগ্রহে অনধিক ৫ বছর জেল বা ৪৯ কোটি টাকা জরিমানা।',
      coreRuleEn: 'Telecom Act s.72A (2026): Penalizes unlicensed telecom ops, network cyber disruption, and unauthorized/impersonated CDR, IP, or traffic data extraction up to 5 yrs / 49 crore BDT.',
      appliesWhen: 'অনুমোদন ছাড়া কারো কল রেকর্ড (CDR), গ্রাহক তথ্য বা টেলিকম নেটওয়ার্কে অনুপ্রবেশের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত ফোন বা সোশ্যাল মিডিয়া আইডি হ্যাকিং (সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৮)।',
      forum: 'বিটিআরসি পরিদর্শক / পুলিশ / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['telecom-71', 'telecom-66a', 'telecom-97a'],
  },
  {
    id: 'telecom-77',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 77',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Cognizability, Bail/Compounding, Magistrate Trial & 180-Day Disposal in Telecom Offences (2026 s.77)',
      bn: 'টেলিযোগাযোগ অপরাধের আমলযোগ্যতা, জামিন/আপোষযোগ্যতা, ম্যাজিস্ট্রেট বিচার ও ১৮০ দিনে নিষ্পত্তি (ধারা ৭৭)',
    },
    keywords: [
      'telecom court trial 77 magistrate 180 days', 'telecom offences cognizable bailable compoundable 2026',
      'টেলিযোগাযোগ আইন ধারা ৭৭', 'টেলিযোগাযোগ অপরাধ জামিনযোগ্য আপোষযোগ্য ১৮০ দিন',
    ],
    plainExplanation: {
      en: 'Consolidated through the 2026 Amendment (act-1680): s.77(1) declares ALL offences under the Act/rules cognizable, and ALL EXCEPT s.66A(1)(a) BAILABLE and COMPOUNDABLE upon payment of applicable compensation and administrative fine. Offences are tried by Metropolitan / 1st Class Judicial Magistrates (s.77(3)), who may also take cognizance if BTRC/inspectors fail to act within 60 days of written complaint (s.77(2) proviso). Trials must finish within 180 days of charge framing (+90 days extension, s.77(7)-(8)).',
      bn: '২০২৬ সংশোধিত ধারা ৭৭: (১) এই আইনের সকল অপরাধ আমলযোগ্য (Cognizable), এবং ধারা ৬৬ক(১)(ক) ব্যতীত অন্যান্য সকল অপরাধ জামিনযোগ্য ও ক্ষতিপূরণ/জরিমানা পরিশোধ সাপেক্ষে আপোষযোগ্য। (৩) মেট্রোপলিটন বা প্রথম শ্রেণির জুডিশিয়াল ম্যাজিস্ট্রেট বিচার করবেন; লিখিত অনুরোধের ৬০ দিনেও পরিদর্শক ব্যবস্থা না নিলে আদালত সরাসরি আমলে নিতে বা ৬০ দিনে তদন্তের নির্দেশ দিতে পারেন (ধারা ৭৭(২))। চার্জ গঠনের ১৮০ দিনে (+৯০ দিন বর্ধিত) বিচার শেষ করতে হবে।',
    },
    caution: {
      en: 'If a BTRC inspector or police officer ignores a written telecom offence complaint for 60 days, apply directly to the Magistrate Court under the s.77(2) proviso.',
      bn: 'লিখিত অভিযোগের ৬০ দিনের মধ্যে পরিদর্শক বা কর্মকর্তা ব্যবস্থা না নিলে ধারা ৭৭(২)-এর শর্তাংশ অনুযায়ী সরাসরি ম্যাজিস্ট্রেট আদালতে আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৭৭ (২০২৬): সকল অপরাধ আমলযোগ্য, ৬৬ক(১)(ক) ছাড়া বাকি সব জামিনযোগ্য ও আপোষযোগ্য; বিচার করবে প্রথম শ্রেণি/মেট্রোপলিটন ম্যাজিস্ট্রেট (১৮০+৯০ দিনে)।',
      coreRuleEn: 'Telecom Act s.77 (2026): All offences cognizable; all except s.66A(1)(a) bailable & compoundable; tried by Metropolitan/1st Class Magistrate within 180+90 days (60d inaction bypass).',
      appliesWhen: 'টেলিযোগাযোগ আইনের অপরাধ জামিনযোগ্য বা আপোষযোগ্য কি না, কোন আদালতে বিচার হয় ও কত দিনে নিষ্পত্তি হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সাইবার সুরক্ষা আইন ২০২৬-এর মামলা (যা ধারা ৪১/৪৬ অনুযায়ী সাইবার ট্রাইব্যুনালে বিচার্য)।',
      forum: 'মেট্রোপলিটন / ১ম শ্রেণির জুডিশিয়াল ম্যাজিস্ট্রেট আদালত',
      deadline: '180 days',
    },
    relatedProvisions: ['telecom-78', 'telecom-79', 'telecom-66a'],
  },
  {
    id: 'telecom-78',
    actId: 'act_telecom_2001',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 78',
    effectiveDate: '2010-01-01',
    title: {
      en: 'Inquiry, FIR Filing, Seizure/Arrest & Investigation Report Under Telecom Act (Section 78)',
      bn: 'টেলিযোগাযোগ অপরাধের অনুসন্ধান, এজাহার দায়ের, জব্দ/গ্রেপ্তার ও তদন্ত প্রতিবেদন পদ্ধতি (ধারা ৭৮)',
    },
    keywords: [
      'telecom investigation procedure 78', 'btrc inspector police inspector telecom fir',
      'টেলিযোগাযোগ আইন ধারা ৭৮', 'টেলিযোগাযোগ অপরাধ তদন্ত পদ্ধতি',
    ],
    plainExplanation: {
      en: 'Authorizes BTRC inspectors—or in public order cases, police officers not below Inspector rank—to inquire, file FIR at the local Police Station (s.78(4)), exercise O/C investigation powers under CrPC (s.78(6)), seize equipment/documents at risk of destruction and arrest suspects at flight risk (s.78(7)), and file a BTRC-approved investigation report before the Magistrate Court deemed a CrPC s.173 police report (s.78(9)).',
      bn: 'ধারা ৭৮ অনুযায়ী বিটিআরসি পরিদর্শক (বা সরকার ক্ষমতাপ্রাপ্ত পুলিশ পরিদর্শক/তদূর্ধ্ব কর্মকর্তা) অনুসন্ধানে অপরাধ পেলে থানায় এজাহার দায়ের করবেন, CrPC অনুযায়ী ওসি-র ক্ষমতায় তদন্ত করবেন, প্রমাণ নষ্টের বা পলায়নের আশঙ্কায় যন্ত্রপাতি জব্দ ও গ্রেপ্তার করতে পারবেন এবং কমিশনের অনুমোদনসহ ম্যাজিস্ট্রেট আদালতে CrPC ধারা ১৭৩-এর পুলিশ রিপোর্টতুল্য প্রতিবেদন দাখিল করবেন।',
    },
    caution: {
      en: 'Non-BTRC investigating officers must promptly send a legible copy of the FIR to BTRC under s.78(5).',
      bn: 'বিটিআরসি-বহির্ভূত পুলিশ কর্মকর্তা এজাহার দায়ের করলে অবিলম্বে তার কপি বিটিআরসিতে পাঠাতে বাধ্য (ধারা ৭৮(৫))।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৭৮: বিটিআরসি পরিদর্শক বা ক্ষমতাপ্রাপ্ত পুলিশ পরিদর্শক এজাহার, জব্দ/গ্রেপ্তার ও তদন্ত করে কমিশনের অনুমোদনে ম্যাজিস্ট্রেট আদালতে রিপোর্ট দেবেন।',
      coreRuleEn: 'Telecom Act s.78: BTRC inspectors or authorized Police Inspectors file FIRs, seize evidence/arrest at flight risk, and submit BTRC-approved CrPC s.173 reports to Magistrate.',
      appliesWhen: 'টেলিযোগাযোগ অপরাধের মামলা ও তদন্ত কে কীভাবে পরিচালনা করে জানতে চাইলে।',
      doesNotApplyWhen: 'সাইবার সুরক্ষা আইনের অপরাধ তদন্ত (ধারা ৩১–৩৭ সাইবার সুরক্ষা আইন ২০২৬)।',
      forum: 'বিটিআরসি পরিদর্শক / থানা / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['telecom-77', 'telecom-79', 'telecom-72a'],
  },
  {
    id: 'telecom-79',
    actId: 'act_telecom_2001',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 79',
    effectiveDate: '2010-01-01',
    title: {
      en: 'Application of CrPC 1898, Police Report Equivalence & Mobile Court Jurisdiction (Section 79)',
      bn: 'ফৌজদারি কার্যবিধির প্রয়োগ ও মোবাইল কোর্টের এখতিয়ার (ধারা ৭৯)',
    },
    keywords: [
      'crpc in telecom act 79', 'mobile court telecom offences bangladesh',
      'টেলিযোগাযোগ আইন ধারা ৭৯', 'ফৌজদারী কার্যবিধি ও মোবাইল কোর্ট টেলিযোগাযোগ',
    ],
    plainExplanation: {
      en: 'Provides under s.79(1) that CrPC 1898 applies to investigation, trial, appeal, and incidental matters unless inconsistent with this Act; s.79(2) deems cases started on a BTRC inspector’s report equivalent to police-report cases; and s.79(3) empowers Mobile Courts under Mobile Court Act 2009 to punish scheduled telecom offences on the spot.',
      bn: 'ধারা ৭৯ অনুযায়ী (১) এই আইনের তদন্ত, বিচার ও আপিলে ফৌজদারি কার্যবিধি ১৮৯৮ (CrPC) প্রযোজ্য হবে; (২) পরিদর্শকের রিপোর্টে সূচিত মামলা পুলিশ রিপোর্টে সূচিত মামলা বলে গণ্য হবে; এবং (৩) মোবাইল কোর্ট আইন ২০০৯-এর তফসিলভুক্ত হওয়া সাপেক্ষে মোবাইল কোর্টও এই আইনের অপরাধে তাৎক্ষণিক দণ্ড আরোপ করতে পারবে।',
    },
    caution: {
      en: 'Cognizability, bailability, and compoundability of telecom offences are specifically governed by amended Section 77(1).',
      bn: 'কোন অপরাধ জামিনযোগ্য ও আপোষযোগ্য তা সংশোধিত ধারা ৭৭(১) দ্বারা নির্ধারিত।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৭৯: তদন্ত, বিচার ও আপিলে CrPC প্রযোজ্য, পরিদর্শকের রিপোর্ট পুলিশ রিপোর্টতুল্য এবং তফসিলভুক্ত অপরাধে মোবাইল কোর্ট দণ্ড দিতে পারে।',
      coreRuleEn: 'Telecom Act s.79: Applies CrPC 1898 to investigations/trials/appeals, treats inspector reports as police reports, and enables Mobile Court penalties when scheduled.',
      appliesWhen: 'টেলিযোগাযোগ মামলায় CrPC বা মোবাইল কোর্ট প্রয়োগ হয় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'জামিন ও আপোষযোগ্যতার তালিকা (ধারা ৭৭(১) দেখুন)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / মোবাইল কোর্ট',
    },
    relatedProvisions: ['telecom-77', 'telecom-78'],
  },
  {
    id: 'telecom-82b',
    actId: 'act_telecom_2001',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 82B',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Arbitration of Non-Criminal Telecom Disputes Under Arbitration Act 2001 (2026 s.82B)',
      bn: 'টেলিযোগাযোগ সংক্রান্ত অ-ফৌজদারি বিরোধে সালিস আইন ২০০১ অনুযায়ী নিষ্পত্তি (ধারা ৮২খ)',
    },
    keywords: [
      'telecom act 2026 section 82b arbitration act 2001', 'telecom operator dispute resolution arbitration',
      'টেলিযোগাযোগ আইন ধারা ৮২খ সালিস', 'টেলিকম বিরোধ নিষ্পত্তি সালিস',
    ],
    plainExplanation: {
      en: 'Inserted by the 2026 Telecom Amendment (act-1680): provides that arbitrable disputes under the Act—other than defined criminal offences—are resolvable through arbitration under the Arbitration Act, 2001.',
      bn: '২০২৬ সংশোধনীতে যুক্ত ধারা ৮২খ অনুযায়ী এই আইনে সংজ্ঞায়িত ফৌজদারি অপরাধ ব্যতীত অন্যান্য সালিসযোগ্য টেলিযোগাযোগ বিরোধ সালিস আইন, ২০০১ অনুযায়ী নিষ্পত্তি করা যাবে।',
    },
    caution: {
      en: 'Criminal offences (ss.66–73) cannot be shifted out of criminal jurisdiction via private arbitration, though minor offences are compoundable under s.77(1).',
      bn: 'ফৌজদারি অপরাধ সালিসে নিষ্পত্তিযোগ্য নয়; তবে ধারা ৭৭(১) অনুযায়ী ক্ষতিপূরণ ও জরিমানা দিয়ে আপোষযোগ্য অপরাধ নিষ্পত্তি হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৮২খ (২০২৬): ফৌজদারি অপরাধ ব্যতীত সালিসযোগ্য টেলিযোগাযোগ বিরোধ সালিস আইন, ২০০১ অনুযায়ী নিষ্পত্তিযোগ্য।',
      coreRuleEn: 'Telecom Act s.82B (2026): Arbitrable non-criminal telecom disputes are resolvable under the Arbitration Act, 2001.',
      appliesWhen: 'টেলিকম ইন্টারকানেকশন, চুক্তি বা অ-ফৌজদারি বাণিজ্যিক বিরোধ সালিসে নিষ্পত্তি করা যাবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'ধারা ৬৬–৭৩ এর অধীন ফৌজদারি অপরাধ।',
      forum: 'সালিস ট্রাইব্যুনাল (সালিস আইন ২০০১) / বিটিআরসি',
    },
    relatedProvisions: ['telecom-65', 'telecom-77'],
  },
  {
    id: 'telecom-83',
    actId: 'act_telecom_2001',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 83',
    effectiveDate: '2001-04-16',
    title: {
      en: 'Civil Suit for Injunction & Damages Over Unlawful Message Disclosure — 3-Year Limit (Section 83)',
      bn: 'বার্তার অবৈধ প্রকাশ বা ব্যবহারে দেওয়ানি নিষেধাজ্ঞা ও ক্ষতিপূরণ মামলা — ৩ বছর মেয়াদ (ধারা ৮৩)',
    },
    keywords: [
      'civil damages telecom leak 83', 'compensation private message disclosure 3 years',
      'টেলিযোগাযোগ আইন ধারা ৮৩', 'দেওয়ানি ক্ষতিপূরণ বার্তা ফাঁস ৩ বছর',
    ],
    plainExplanation: {
      en: 'Under s.83, any person reasonably believing their sent/received message was or will be unlawfully disclosed or misused in breach of s.67(1) or s.68(1) may sue in competent Civil Court within 3 YEARS for an injunction, monetary damages, or other relief. A prior criminal conviction under s.67(1)/68(1) and its certified evidence record are sufficient proof in the civil suit.',
      bn: 'ধারা ৮৩ অনুযায়ী ধারা ৬৭(১) বা ৬৮(১) লঙ্ঘন করে কারো প্রেরিত বা গৃহীত বার্তা অবৈধভাবে প্রকাশ বা ব্যবহার হলে বা হওয়ার আশঙ্কা থাকলে কারণ উদ্ভবের ৩ বছরের মধ্যে উপযুক্ত দেওয়ানি আদালতে নিষেধাজ্ঞা ও ক্ষতিপূরণের মামলা করা যায়। পূর্ববর্তী ফৌজদারি মামলায় দোষী সাব্যস্ত হওয়ার রায় দেওয়ানি মামলায় পর্যাপ্ত প্রমাণ হিসেবে গণ্য হবে।',
    },
    caution: {
      en: 'Must be filed within the strict 3-year statutory limitation under s.83(3); does not bar parallel criminal or other statutory remedies.',
      bn: 'ঘটনার ৩ বছরের মধ্যে দেওয়ানি আদালতে মামলা দায়ের করতে হবে (ধারা ৮৩(৩))।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৮৩: বার্তার অবৈধ প্রকাশ বা ব্যবহারের ৩ বছরের মধ্যে দেওয়ানি আদালতে নিষেধাজ্ঞা ও ক্ষতিপূরণের মামলা করা যায়; ফৌজদারি দণ্ডের রায় পর্যাপ্ত প্রমাণ হিসেবে গণ্য হবে।',
      coreRuleEn: 'Telecom Act s.83: Grants a 3-year civil suit right for injunction/damages over unlawful disclosure/use under s.67(1)/68(1); prior criminal conviction serves as sufficient proof.',
      appliesWhen: 'টেলিযোগাযোগ বার্তা বা কল গোপনে ফাঁস বা অপব্যবহারের বিরুদ্ধে দেওয়ানি ক্ষতিপূরণ ও নিষেধাজ্ঞার মেয়াদ জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি শাস্তি ও জরিমানা (ধারা ৬৭, ৭১, ৭২ক)।',
      forum: 'উপযুক্ত দেওয়ানি আদালত',
      deadline: '3 years',
    },
    relatedProvisions: ['telecom-67', 'telecom-71', 'telecom-72a'],
  },
  {
    id: 'telecom-97a',
    actId: 'act_telecom_2001',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'against_state_writ',
    sectionNumber: 'Section 97A',
    effectiveDate: '2026-02-05',
    title: {
      en: '2026 Lawful Interception Safeguards: Necessity, Proportionality, Prior Approval & Review Council (s.97A)',
      bn: 'আইনানুগ ইন্টারসেপশন সুরক্ষা (২০২৬): আদালতের পূর্বানুমোদন, অডিট লগ ও স্বাধীন রিভিউ কাউন্সিল (ধারা ৯৭ক)',
    },
    keywords: [
      'lawful interception safeguards bangladesh telecom 2026 97a',
      'phone tapping legality necessity proportionality review council',
      'টেলিযোগাযোগ আইন ধারা ৯৭ক', 'আইনানুগ ইন্টারসেপশন আদালতের পূর্বানুমোদন',
    ],
    plainExplanation: {
      en: 'Completely replaced by the 2026 Telecom Amendment (act-1680): limits state telecom/internet interception strictly to national security, public order, or preventing serious crime, subject to necessity, proportionality, and legality. Requires PRIOR approval of a Court or constituted authority (temporary emergency approval only in exigent situations), exhaustion of less intrusive means, strict time/scope limits, full audit logs, destruction of non-trial data upon expiry, and oversight by an independent Review Council.',
      bn: '২০২৬ সংশোধনীতে সম্পূর্ণ প্রতিস্থাপিত ধারা ৯৭ক অনুযায়ী কেবল রাষ্ট্রের নিরাপত্তা, জনশৃঙ্খলা বা গুরুতর অপরাধ প্রতিরোধে—প্রয়োজনীয়তা, আনুপাতিকতা ও আইনি বৈধতা মেনে—আদালত বা গঠিত কর্তৃপক্ষের পূর্বানুমোদন সাপেক্ষে (জরুরি অবস্থা ছাড়া) ইন্টারসেপশন করা যাবে। অন্য কোনো কম অনুপ্রবেশমূলক উপায়ে সম্ভব না হলেই তা অনুমোদিত হবে; পূর্ণাঙ্গ লগ-অডিট ট্রেইল সংরক্ষণ, মেয়াদ শেষে ডাটা ধ্বংস এবং স্বাধীন রিভিউ কাউন্সিল কর্তৃক পর্যালোচনা বাধ্যতামূলক।',
    },
    caution: {
      en: 'Unauthorized surveillance outside s.97A violates Article 43 of the Constitution and is a 2-year / 1.5 crore BDT criminal offence under s.71.',
      bn: 'ধারা ৯৭ক-এর শর্ত ও পূর্বানুমোদন ছাড়া যেকোনো আড়িপাতা বা নজরদারি সংবিধানের অনুচ্ছেদ ৪৩ পরিপন্থী এবং ধারা ৭১ অনুযায়ী দণ্ডনীয় অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৯৭ক (২০২৬): রাষ্ট্রীয় নিরাপত্তা ও গুরুতর অপরাধে প্রয়োজনীয়তা-আনুপাতিকতা মেনে আদালত/কর্তৃপক্ষের পূর্বানুমোদন, অডিট লগ ও স্বাধীন রিভিউ কাউন্সিলের অধীনে কেবল ইন্টারসেপশন বৈধ।',
      coreRuleEn: 'Telecom Act s.97A (2026): Restricts lawful interception to security/serious crime with necessity, proportionality, prior court/authority approval, audit trails, data destruction & Review Council.',
      appliesWhen: 'সরকার বা সংস্থা কখন ও কোন শর্তে বৈধভাবে ফোন/ইন্টারনেট ইন্টারসেপ্ট বা কল রেকর্ড করতে পারে জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত বা বেআইনি কল ট্যাপিং (ধারা ৭১ ও ধারা ৭২ক অনুযায়ী দণ্ডনীয়)।',
      forum: 'হাইকোর্ট বিভাগ (রিট অনুচ্ছেদ ১০২/৪৩) / স্বাধীন রিভিউ কাউন্সিল / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['telecom-97b', 'telecom-71', 'constitution-43'],
  },
  {
    id: 'telecom-97b',
    actId: 'act_telecom_2001',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 97B',
    effectiveDate: '2026-02-05',
    title: {
      en: 'Court Admissibility of Intercepted Data: Chain of Custody & Ban on Standalone Intelligence Data (2026 s.97B)',
      bn: 'ইন্টারসেপশন তথ্যের সাক্ষ্যগত গ্রহণযোগ্যতা: চেইন অব কাস্টডি ও গোয়েন্দা তথ্যের সীমাবদ্ধতা (ধারা ৯৭খ)',
    },
    keywords: [
      'telecom act 2026 section 97b interception evidence chain of custody',
      'call recording admissibility court bangladesh',
      'টেলিযোগাযোগ আইন ধারা ৯৭খ', 'ইন্টারসেপশন তথ্যের সাক্ষ্যগত মূল্য',
    ],
    plainExplanation: {
      en: 'Replaced by the 2026 Telecom Amendment (act-1680): intercepted data is admissible in court ONLY if (a) lawfully authorized under s.97A, (b) an unbroken chain of custody was maintained, and (c) authenticity and integrity are proved. Crucially, s.97B(2) bars data gathered solely for intelligence purposes from being admitted as standalone court evidence unless independently proved via lawful procedure; courts may inspect audit logs.',
      bn: '২০২৬ সংশোধিত ধারা ৯৭খ অনুযায়ী ইন্টারসেপশনে পাওয়া তথ্য কেবল তখনই আদালতে সাক্ষ্য হিসেবে গ্রহণযোগ্য হবে যদি (ক) ধারা ৯৭ক অনুযায়ী আইনানুগ অনুমোদন থাকে, (খ) নিরবচ্ছিন্ন chain of custody বজায় থাকে এবং (গ) তথ্যের সত্যতা ও অখণ্ডতা প্রমাণিত হয়। কেবল গোয়েন্দা কার্যক্রমে সংগৃহীত তথ্য আইনানুগ প্রক্রিয়ায় পুনরায় প্রমাণিত না হলে আদালতে স্বতন্ত্র সাক্ষ্য হিসেবে গ্রহণযোগ্য হবে না।',
    },
    caution: {
      en: 'Private call recordings or digital audio/screenshots must also satisfy Evidence Act 1872 s.65B certification requirements.',
      bn: 'ব্যক্তিগত কল রেকর্ড বা ডিজিটাল প্রমাণ আদালতে দাখিলের ক্ষেত্রে সাক্ষ্য আইন ১৮৭২-এর ধারা ৬৫খ অনুযায়ী সার্টিফিকেটও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'টেলিযোগাযোগ আইন ধারা ৯৭খ (২০২৬): আইনানুগ অনুমোদন, নিরবচ্ছিন্ন chain of custody ও অখণ্ডতা প্রমাণিত হলেই ইন্টারসেপশন তথ্য সাক্ষ্য হিসেবে গ্রাহ্য; কেবল গোয়েন্দা তথ্য স্বতন্ত্র সাক্ষ্য নয়।',
      coreRuleEn: 'Telecom Act s.97B (2026): Intercepted data is court-admissible only with s.97A lawful approval, unbroken chain of custody & proved integrity; intelligence-only data is inadmissible standalone.',
      appliesWhen: 'ফোনে আড়িপেতে বা ইন্টারসেপ্ট করে পাওয়া কল রেকর্ড আদালতে সাক্ষ্য হিসেবে গ্রহণযোগ্য কি না জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত চ্যাট বা ফোনের স্ক্রিনশট/রেকর্ডিং (সাক্ষ্য আইন ধারা ৬৫খ দেখুন)।',
      forum: 'বিচারিক আদালত / সাইবার ট্রাইব্যুনাল / রিভিউ কাউন্সিল',
    },
    relatedProvisions: ['telecom-97a', 'evidence-65b', 'cyber-prot-43'],
  },

  // =========================================================================
  // 2. ICT ACT, 2006 (act-950) — E-Contracts, Digital Signatures, Tribunal & Repealed Fixes
  // =========================================================================
  {
    id: 'ict-5',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 5',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Authentication of Electronic Records by Electronic / Digital Signature (ICT Act s.5)',
      bn: 'ইলেকট্রনিক স্বাক্ষরের মাধ্যমে ইলেকট্রনিক রেকর্ড ও ডিজিটাল দলিল সত্যায়ন (আইসিটি আইন ধারা ৫)',
    },
    keywords: [
      'ict act 2006 section 5 electronic signature authentication',
      'digital signature legal bangladesh',
      'আইসিটি আইন ধারা ৫', 'ইলেকট্রনিক স্বাক্ষর সত্যায়ন',
    ],
    plainExplanation: {
      en: 'Authorizes any subscriber to authenticate an electronic record by affixing their electronic signature using a technology-neutral method or recognized signature-creation device/technique.',
      bn: 'তথ্য ও যোগাযোগ প্রযুক্তি আইন ২০০৬-এর ধারা ৫ অনুযায়ী যেকোনো গ্রাহক প্রযুক্তি-নিরপেক্ষ পদ্ধতি বা স্বীকৃত স্বাক্ষর-সৃষ্টিকারী কৌশল ব্যবহার করে ইলেকট্রনিক স্বাক্ষর সংযুক্ত করে কোনো ইলেকট্রনিক রেকর্ড সত্যায়ন করতে পারেন।',
    },
    caution: {
      en: 'For the heightened presumption of a "secure electronic signature", the signature must meet s.17 control and tamper-detection criteria.',
      bn: 'নিরাপদ ইলেকট্রনিক স্বাক্ষর হিসেবে পূর্ণ আইনগত সুরক্ষা পেতে ধারা ১৭-এর একক নিয়ন্ত্রণ ও অপরিবর্তিত রেকর্ডের শর্ত পূরণ হতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৫: স্বীকৃত প্রযুক্তি-নিরপেক্ষ পদ্ধতিতে ইলেকট্রনিক স্বাক্ষর সংযুক্ত করে যেকোনো ইলেকট্রনিক রেকর্ড সত্যায়ন করা যায়।',
      coreRuleEn: 'ICT Act 2006 s.5: Subscribers may authenticate electronic records by affixing an electronic signature via technology-neutral or recognized signing methods.',
      appliesWhen: 'ইলেকট্রনিক বা ডিজিটাল স্বাক্ষরের মাধ্যমে ডিজিটাল দলিল সত্যায়ন করার বৈধতা জানতে চাইলে।',
      doesNotApplyWhen: 'জাল সার্টিফিকেট তৈরি (ধারা ৬৪–৬৫) বা স্থাবর সম্পত্তি হস্তান্তরের নিবন্ধন বাধ্যবাধকতা।',
      forum: 'সার্টিফাইং অথরিটি নিয়ন্ত্রক (CCA) / দেওয়ানি বা সাইবার আদালত',
    },
    relatedProvisions: ['ict-6', 'ict-7', 'ict-17'],
  },
  {
    id: 'ict-6',
    actId: 'act_ict_2006',
    categories: ['digital', 'consumer', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 6',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Legal Recognition of Electronic Records & E-Contracts (ICT Act s.6)',
      bn: 'ইলেকট্রনিক রেকর্ড ও ই-চুক্তির আইনানুগ স্বীকৃতি — কাগজের লিখিত শর্ত পূরণ (ধারা ৬)',
    },
    keywords: [
      'ict act 2006 section 6 legal recognition electronic record e-contract',
      'are digital contracts emails legally valid in bangladesh',
      'আইসিটি আইন ধারা ৬', 'ইলেকট্রনিক রেকর্ড ও ই-চুক্তির বৈধতা',
    ],
    plainExplanation: {
      en: 'Establishes functional equivalence for digital documents and e-contracts in Bangladesh: whenever any existing law requires information or a matter to be in writing, typewritten, or printed, that legal requirement is satisfied if it is rendered or recorded in an electronic format that remains accessible for subsequent reference.',
      bn: 'ধারা ৬ অনুযায়ী প্রচলিত অন্য কোনো আইনে কোনো তথ্য বা চুক্তি হাতে লেখা, টাইপ করা বা মুদ্রিত আকারে থাকার শর্ত থাকলেও, তথ্যটি যদি ইলেকট্রনিক ফরম্যাটে লিপিবদ্ধ থাকে এবং পরবর্তীতে রেফারেন্স বা ব্যবহারের জন্য প্রবেশযোগ্য (accessible) থাকে, তবে তা লিখিতের আইনি শর্ত পূরণ করবে।',
    },
    caution: {
      en: 'Verify statutory exceptions under s.1(4) / Registration Act (e.g., wills, negotiable instruments, trusts, and immovable property conveyance deeds still require physical execution/registration).',
      bn: 'উইল, পাওয়ার অব অ্যাটর্নি বা স্থাবর জমি বিক্রয় দলিলের মতো রেজিস্ট্রেশন বাধ্যতামূলক দলিলের ক্ষেত্রে প্রচলিত রেজিস্ট্রেশন আইন ও স্ট্যাম্প আইন মেনে চলতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৬: কোনো আইনে লিখিত বা মুদ্রিত নথির শর্ত থাকলেও পরবর্তীতে ব্যবহারের সুযোগসহ (accessible) ইলেকট্রনিক ফরম্যাটে সংরক্ষিত রেকর্ড বা ই-চুক্তি আইনত বৈধ।',
      coreRuleEn: 'ICT Act 2006 s.6: Satisfies statutory writing/printing requirements when information or e-contracts are recorded electronically and remain accessible for future reference.',
      appliesWhen: 'ইমেইল, পিডিএফ বা অনলাইন ই-চুক্তি কাগজের লিখিত চুক্তির মতো আইনত বৈধ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'স্থাবর সম্পত্তির রেজিস্ট্রিকৃত বিক্রয় দলিল বা উইল।',
      forum: 'দেওয়ানি আদালত / আরবিট্রেশন / সাইবার ট্রাইব্যুনাল',
    },
    relatedProvisions: ['ict-7', 'ict-13', 'ict-15', 'evidence-65a'],
  },
  {
    id: 'ict-7',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 7',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Legal Recognition of Electronic Signatures Equal to Handwritten Signatures (ICT Act s.7)',
      bn: 'হাতে লেখা স্বাক্ষরের সমতুল্য হিসেবে ইলেকট্রনিক স্বাক্ষরের আইনানুগ স্বীকৃতি (ধারা ৭)',
    },
    keywords: [
      'ict act 2006 section 7 electronic signature validity bangladesh',
      'is digital signature legally binding in bangladesh',
      'আইসিটি আইন ধারা ৭', 'ডিজিটাল স্বাক্ষর আইনগত বৈধতা',
    ],
    plainExplanation: {
      en: 'Declares that wherever any existing Bangladesh law requires a document or information to be authenticated by affixing a signature or signed by a person, that legal requirement is validly fulfilled by affixing an electronic signature in the prescribed manner.',
      bn: 'ধারা ৭ অনুযায়ী প্রচলিত অন্য কোনো আইনে কোনো তথ্য বা দলিল স্বাক্ষরের মাধ্যমে সত্যায়ন করার শর্ত থাকলেও, নির্ধারিত পদ্ধতিতে ইলেকট্রনিক স্বাক্ষর সংযুক্ত করে তা বৈধভাবে সত্যায়ন করা যাবে।',
    },
    caution: {
      en: 'An electronic signature becomes invalid under s.17(2) if the underlying electronic document is modified after signing.',
      bn: 'স্বাক্ষরের পর মূল ইলেকট্রনিক নথিতে কোনো পরিবর্তন করা হলে ধারা ১৭(২) অনুযায়ী স্বাক্ষর অকার্যকর হয়ে যায়।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৭: কোনো আইনে স্বাক্ষর বাধ্যতামূলক হলেও নির্ধারিত পদ্ধতিতে ইলেকট্রনিক/ডিজিটাল স্বাক্ষর দিলে তা আইনত পূর্ণ স্বীকৃত হবে।',
      coreRuleEn: 'ICT Act 2006 s.7: Any statutory requirement for a handwritten signature is legally satisfied by affixing an electronic signature in the prescribed manner.',
      appliesWhen: 'চুক্তি বা অফিশিয়াল দলিলে হাতে লেখা স্বাক্ষরের বদলে ডিজিটাল/ইলেকট্রনিক স্বাক্ষর বৈধ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'ভুয়া বা বাতিলকৃত ডিজিটাল স্বাক্ষর সার্টিফিকেট ব্যবহার (ধারা ৬৪ ও ৬৫-এ দণ্ডনীয়)।',
      forum: 'সার্টিফাইং অথরিটি নিয়ন্ত্রক (CCA) / দেওয়ানি আদালত',
    },
    relatedProvisions: ['ict-5', 'ict-6', 'ict-17', 'ict-65'],
  },
  {
    id: 'ict-8',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 8',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Use of Electronic Filing, Licenses, Permits & E-Payments in Government Offices (ICT Act s.8)',
      bn: 'সরকারি অফিস ও সংবিধিবদ্ধ সংস্থায় ইলেকট্রনিক আবেদন, লাইসেন্স ও ই-পেমেন্টের বৈধতা (ধারা ৮)',
    },
    keywords: [
      'ict act 2006 section 8 e-governance electronic filing license payment',
      'government office digital application license bangladesh',
      'আইসিটি আইন ধারা ৮', 'সরকারি অফিসে ইলেকট্রনিক আবেদন ও লাইসেন্স',
    ],
    plainExplanation: {
      en: 'Authorizes electronic filing of forms/applications/documents, electronic issuance of licenses/permits/approvals/orders, and electronic fee/money payments with any Government office, statutory body, or state-controlled authority notwithstanding paper-form wording in older statutes (though s.11 clarifies no one is compelled to accept electronic mode without prescribed rules).',
      bn: 'ধারা ৮ অনুযায়ী সরকারি অফিস, সংবিধিবদ্ধ সংস্থা বা রাষ্ট্রীয় কর্তৃপক্ষের নিকট ফরম/আবেদন দাখিল, লাইসেন্স/পারমিট/অনুমোদন ইস্যু এবং অর্থ বা ফি লেনদেন নির্ধারিত ইলেকট্রনিক পদ্ধতিতে সম্পাদন করা যাবে।',
    },
    caution: {
      en: 'Under s.11, government agencies are not automatically obliged to accept electronic documents unless electronic service rules/portals are notified for that procedure.',
      bn: 'ধারা ১১ অনুযায়ী নির্ধারিত বিধি বা অনলাইন পোর্টাল চালু না থাকলে কোনো দপ্তরকে একতরফাভাবে ইলেকট্রনিক পদ্ধতিতে নথি গ্রহণে বাধ্য করা যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৮: সরকারি অফিস ও সংবিধিবদ্ধ সংস্থায় আবেদন দাখিল, লাইসেন্স/অনুমোদন ইস্যু এবং ফি/অর্থ লেনদেন নির্ধারিত ইলেকট্রনিক পদ্ধতিতে বৈধ।',
      coreRuleEn: 'ICT Act 2006 s.8: Permits electronic filing of forms, electronic issuance of licenses/permits/orders, and e-payments in Government and statutory offices.',
      appliesWhen: 'সরকারি অফিসে অনলাইন আবেদন, ই-লাইসেন্স বা ই-পেমেন্টের আইনগত ভিত্তি জানতে চাইলে।',
      doesNotApplyWhen: 'যেখানে ধারা ১১ অনুযায়ী এখনও নির্দিষ্ট অনলাইন প্রক্রিয়া প্রবর্তিত হয়নি।',
      forum: 'সংশ্লিষ্ট সরকারি কর্তৃপক্ষ / তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ',
    },
    relatedProvisions: ['ict-6', 'ict-9'],
  },
  {
    id: 'ict-9',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 9',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Electronic Retention of Statutory Documents & Records (ICT Act s.9)',
      bn: 'নির্দিষ্ট মেয়াদের দলিল ও রেকর্ড ইলেকট্রনিক পদ্ধতিতে সংরক্ষণের শর্ত (ধারা ৯)',
    },
    keywords: [
      'ict act 2006 section 9 retention of electronic records',
      'digital archiving legal compliance bangladesh',
      'আইসিটি আইন ধারা ৯', 'ইলেকট্রনিক রেকর্ড সংরক্ষণ নিয়ম',
    ],
    plainExplanation: {
      en: 'Permits fulfilling any statutory document-retention period electronically provided: (a) stored information remains accessible for future reference, (b) it is retained in the format originally generated/sent/received (or accurately demonstrating it), and (c) origin, destination, and date/time metadata of dispatch/receipt are retained (unless another statute expressly specifies an exclusive retention method).',
      bn: 'ধারা ৯ অনুযায়ী কোনো আইনে নির্দিষ্ট সময় পর্যন্ত নথি বা রেকর্ড সংরক্ষণের শর্ত থাকলে তা ইলেকট্রনিক পদ্ধতিতেও সংরক্ষণ করা যাবে, যদি—(ক) পরবর্তীতে রেফারেন্স হিসেবে ব্যবহারের জন্য প্রবেশযোগ্য থাকে, (খ) মূল সৃজিত/প্রেরিত/গৃহীত নির্ভুল ফরম্যাটে থাকে এবং (গ) প্রেরণ ও গ্রহণের উৎস, গন্তব্য, তারিখ ও সময় সংরক্ষিত থাকে।',
    },
    caution: {
      en: 'Keep original metadata and timestamp logs intact; altered formats that lose origin/time provenance may fail s.9(1)(b)–(c) and Evidence Act s.65B.',
      bn: 'ইলেকট্রনিক নথির মূল ফরম্যাট, তারিখ ও সময়-লগ অক্ষুণ্ণ রাখুন, নচেৎ আদালতে সাক্ষ্যগত গ্রহণযোগ্যতা হারাতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৯: প্রবেশযোগ্যতা, মূল নির্ভুল ফরম্যাট এবং উৎস-গন্তব্য-সময়ের তথ্য বজায় রেখে আইনি দলিল ও রেকর্ড ইলেকট্রনিক পদ্ধতিতে সংরক্ষণ করা যাবে।',
      coreRuleEn: 'ICT Act 2006 s.9: Allows electronic document retention if accessible for reference, kept in original/accurate format, and preserving origin, destination & timestamp metadata.',
      appliesWhen: 'ব্যবসায়িক হিসাব, চুক্তি বা আইনি নথি কাগজের বদলে ডিজিটাল/ইলেকট্রনিক ফরম্যাটে সংরক্ষণ বৈধ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'যেখানে কোনো বিশেষ আইন সুস্পষ্টভাবে ভিন্ন সংরক্ষণ পদ্ধতি নির্ধারণ করে দিয়েছে (ধারা ৯(৩))।',
      forum: 'দেওয়ানি/বাণিজ্যিক আদালত / নিয়ন্ত্রক কর্তৃপক্ষ',
    },
    relatedProvisions: ['ict-6', 'ict-16', 'evidence-65b'],
  },
  {
    id: 'ict-13',
    actId: 'act_ict_2006',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 13',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Attribution of Electronic Records & Automated E-Contract Messages (ICT Act s.13)',
      bn: 'ই-চুক্তি ও ইলেকট্রনিক রেকর্ড প্রেরকের দায়বদ্ধতা ও স্বয়ংক্রিয় সিস্টেমে প্রেরণ (ধারা ১৩)',
    },
    keywords: [
      'ict act 2006 section 13 attribution electronic record e-contract',
      'automated bot email contract binding bangladesh',
      'আইসিটি আইন ধারা ১৩', 'ই-চুক্তি প্রেরক কে গণ্য হবে',
    ],
    plainExplanation: {
      en: 'Defines when an electronic message/e-contract offer binds the originator: (1) sent personally, (2)(a) sent by an authorized agent, or (2)(b) sent automatically by an information system programmed by or on behalf of the originator. The addressee may rely on the record if verified by an agreed security procedure or originating from an insider using the originator’s access method—unless prior notice of non-origin was received, the addressee knew/ought to have known, or reliance was unreasonable (or transmission error occurred under s.13(6)).',
      bn: 'ধারা ১৩ অনুযায়ী কোনো ইলেকট্রনিক রেকর্ড বা ই-চুক্তির বার্তা প্রেরকের বলে গণ্য হবে যদি তিনি নিজে পাঠান, তাঁর ক্ষমতাপ্রাপ্ত প্রতিনিধি পাঠান, অথবা তাঁর বা তাঁর পক্ষে প্রোগ্রামকৃত স্বয়ংক্রিয় কম্পিউটার/বট সিস্টেম পাঠায়। প্রাপক পূর্বনির্ধারিত যাচাই পদ্ধতি মেনে এর ওপর নির্ভর করতে পারেন (তবে প্রেরক আগেই নাকচ নোটিশ দিলে বা ত্রুটি স্পষ্ট থাকলে নয়)।',
    },
    caution: {
      en: 'Businesses using automated email responders, APIs, or checkout bots are legally bound by automated confirmations sent by their programmed systems under s.13(2)(b).',
      bn: 'অনলাইন শপ বা প্রতিষ্ঠান স্বয়ংক্রিয় প্রোগ্রামে কোনো অর্ডার বা চুক্তি কনফার্মেশন পাঠালেও ধারা ১৩(২)(খ) অনুযায়ী প্রতিষ্ঠানটি আইনত দায়বদ্ধ থাকবে।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ১৩: প্রেরক নিজে, তাঁর অনুমোদিত প্রতিনিধি বা তাঁর পক্ষে প্রোগ্রামকৃত স্বয়ংক্রিয় সিস্টেম থেকে পাঠানো ইলেকট্রনিক রেকর্ড ও ই-চুক্তি প্রেরকের ওপর বাধ্যতামূলক।',
      coreRuleEn: 'ICT Act 2006 s.13: An electronic record binds the originator if sent personally, by an authorized person, or by an automated system programmed by/for the originator.',
      appliesWhen: 'ইমেইল, ওয়েবসাইট বা স্বয়ংক্রিয় সিস্টেম থেকে আসা ই-চুক্তি বা অর্ডার বার্তার জন্য প্রেরক দায়বদ্ধ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'হ্যাকড অ্যাকাউন্ট থেকে প্রেরিত প্রতারণামূলক বার্তা যেখানে প্রাপকের আগে থেকেই অবহিত থাকার কথা বা নোটিশ দেওয়া হয়েছে।',
      forum: 'দেওয়ানি আদালত / সালিস / ভোক্তা অধিদপ্তর (ই-কমার্স হলে)',
    },
    relatedProvisions: ['ict-14', 'ict-15', 'ict-6', 'contract-2'],
  },
  {
    id: 'ict-14',
    actId: 'act_ict_2006',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 14',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Acknowledgment of Receipt for Electronic Records & Conditional E-Contracts (ICT Act s.14)',
      bn: 'ইলেকট্রনিক রেকর্ড ও ই-চুক্তির প্রাপ্তি স্বীকারের নিয়ম ও শর্ত (ধারা ১৪)',
    },
    keywords: [
      'ict act 2006 section 14 acknowledgment receipt e-contract',
      'electronic offer acceptance acknowledgment bangladesh',
      'আইসিটি আইন ধারা ১৪', 'ইলেকট্রনিক রেকর্ড প্রাপ্তি স্বীকার',
    ],
    plainExplanation: {
      en: 'Governs acknowledgments of e-contracts/records: absent an agreed form, any automated communication or conduct showing receipt counts as acknowledgment (s.14(2)). Crucially, if the originator conditioned the record on receiving an acknowledgment, the record is deemed NEVER SENT until acknowledgment is received (s.14(3)); if no condition was set and no acknowledgment arrives, the originator may give notice setting a reasonable deadline and thereafter treat it as never sent (s.14(4)).',
      bn: 'ধারা ১৪ অনুযায়ী প্রেরক যদি ইলেকট্রনিক রেকর্ড বা ই-চুক্তি পাঠানোর শর্ত হিসেবে প্রাপকের প্রাপ্তি স্বীকার (Acknowledgment) চান, তবে প্রাপক প্রাপ্তি স্বীকার না করা পর্যন্ত রেকর্ডটি প্রেরিত হয়েছে বলে গণ্যই হবে না। আর পূর্বশর্ত না থাকলে স্বয়ংক্রিয় বা যেকোনো আচরণে প্রাপ্তি প্রমাণ করা যায় এবং প্রাপ্তি স্বীকার না এলে নোটিশ দিয়ে যুক্তিসংগত সময় শেষে তা অপ্রেরিত গণ্য করা যায়।',
    },
    caution: {
      en: 'An acknowledgment under s.14(5) raises a presumption that the electronic record was received, NOT that its received contents are identical to what was sent.',
      bn: 'প্রাপ্তি স্বীকার কেবল রেকর্ড পৌঁছানোর অনুমান তৈরি করে; প্রেরিত ও প্রাপ্ত তথ্যের বিষয়বস্তু হুবহু এক ছিল কি না তা আলাদাভাবে প্রমাণসাপেক্ষ (ধারা ১৪(৫))।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ১৪: প্রেরক প্রাপ্তি স্বীকারের শর্ত আরোপ করলে প্রাপ্তি স্বীকার না পাওয়া পর্যন্ত ই-চুক্তি/রেকর্ড প্রেরিত গণ্য হবে না; শর্ত ছাড়া স্বয়ংক্রিয় উত্তরও প্রাপ্তি স্বীকার বলে গণ্য।',
      coreRuleEn: 'ICT Act 2006 s.14: If made conditional on acknowledgment, an electronic record is deemed unsent until acknowledged; otherwise automated replies or conduct suffice.',
      appliesWhen: 'ইমেইল বা অনলাইন চুক্তিতে প্রাপ্তি স্বীকার (Confirmation/Acknowledgment) ছাড়া চুক্তি কার্যকর হয় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'কাগজের ডাকযোগে চুক্তি (চুক্তি আইন ১৮৭২ ধারা ৪)।',
      forum: 'দেওয়ানি আদালত / বাণিজ্যিক আদালত / সালিস',
    },
    relatedProvisions: ['ict-13', 'ict-15', 'ict-6'],
  },
  {
    id: 'ict-15',
    actId: 'act_ict_2006',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 15',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Time & Place of Dispatch and Receipt of E-Contracts & Emails (ICT Act s.15)',
      bn: 'ই-চুক্তি ও ইলেকট্রনিক রেকর্ড প্রেরণ এবং গ্রহণের সময় ও স্থান নির্ধারণ (ধারা ১৫)',
    },
    keywords: [
      'ict act 2006 section 15 time place dispatch receipt e-contract',
      'when is email contract concluded bangladesh jurisdiction',
      'আইসিটি আইন ধারা ১৫', 'ই-চুক্তি প্রেরণ ও গ্রহণের সময় ও স্থান',
    ],
    plainExplanation: {
      en: 'Fixes the exact moment and jurisdiction of e-contracts unless otherwise agreed: (a) DISPATCH occurs when the record enters a computer resource outside the originator’s control; (b) RECEIPT occurs when it enters the addressee’s designated computer resource (or when retrieved if sent to an undesignated address, or on entry if none designated); (c) PLACE of dispatch/receipt is the party’s principal place of business (registered office for companies, or habitual residence), regardless of where the server physically sits.',
      bn: 'ধারা ১৫ অনুযায়ী ভিন্ন চুক্তি না থাকলে: (ক) প্রেরকের নিয়ন্ত্রণের বাইরের সার্ভারে প্রবেশের মুহূর্তে রেকর্ড প্রেরিত হয়; (খ) প্রাপকের নির্ধারিত ইমেইল/সিস্টেমে প্রবেশের মুহূর্তে (অথবা অনির্ধারিত ঠিকানায় পাঠালে প্রাপক খোলার মুহূর্তে) গৃহীত হয়; এবং (গ) সার্ভার যেখানেই থাকুক না কেন, প্রেরক ও প্রাপকের প্রধান ব্যবসায়িক বা নিবন্ধিত ঠিকানাই (বা বাসস্থান) প্রেরণ ও গ্রহণের আইনগত স্থান বলে গণ্য হয়।',
    },
    caution: {
      en: 'Determines territorial court jurisdiction and exact acceptance timing in online commercial contracts.',
      bn: 'অনলাইন চুক্তি কোন সময়ে সম্পন্ন হলো এবং কোন জেলার আদালতে মামলা হবে তা নির্ধারণে ধারা ১৫(১)(গ) অত্যন্ত গুরুত্বপূর্ণ।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ১৫: প্রেরকের নিয়ন্ত্রণ-বহির্ভূত সার্ভারে ঢুকলে প্রেরণ, প্রাপকের নির্ধারিত সিস্টেমে ঢুকলে গ্রহণ এবং সার্ভার যেখানেই থাকুক ব্যবসায়িক/নিবন্ধিত ঠিকানাই চুক্তির স্থান।',
      coreRuleEn: 'ICT Act 2006 s.15: Dispatch occurs upon leaving originator control; receipt upon entering designated system (or retrieval if undesignated); legal place is principal business/residence regardless of server location.',
      appliesWhen: 'ইমেইল বা অনলাইন ই-চুক্তি কখন ও কোন স্থানে সম্পন্ন হয়েছে বলে গণ্য হবে তা জানতে চাইলে।',
      doesNotApplyWhen: 'চুক্তিপত্রে পক্ষগণ সুনির্দিষ্টভাবে ভিন্ন সময় বা স্থান নির্ধারণ করে দিলে।',
      forum: 'এখতিয়ারাধীন দেওয়ানি আদালত / সালিস',
    },
    relatedProvisions: ['ict-13', 'ict-14', 'ict-6', 'cpc-20'],
  },
  {
    id: 'ict-16',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 16',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Secure Electronic Record Status via Security Procedure (ICT Act s.16)',
      bn: 'নিরাপত্তা পদ্ধতি প্রয়োগের মাধ্যমে নিরাপদ ইলেকট্রনিক রেকর্ডের মর্যাদা (ধারা ১৬)',
    },
    keywords: [
      'ict act 2006 section 16 secure electronic record',
      'tamper proof digital document bangladesh',
      'আইসিটি আইন ধারা ১৬', 'নিরাপদ ইলেকট্রনিক রেকর্ড',
    ],
    plainExplanation: {
      en: 'Where any security procedure has been applied to an electronic record at a specific point in time, such record is legally deemed a "secure electronic record" from that point up to the time of verification.',
      bn: 'ধারা ১৬ অনুযায়ী কোনো নির্দিষ্ট সময়ে কোনো ইলেকট্রনিক রেকর্ডের ক্ষেত্রে স্বীকৃত নিরাপত্তা পদ্ধতি গ্রহণ করা হলে, উক্ত সময় থেকে যাচাই করার সময় পর্যন্ত রেকর্ডটি আইনত "নিরাপদ ইলেকট্রনিক রেকর্ড" হিসেবে গণ্য হবে।',
    },
    caution: {
      en: 'Works together with s.17 and Evidence Act s.85A (presumption as to electronic agreements) in court disputes.',
      bn: 'আদালতে ই-চুক্তির নির্ভরযোগ্যতা প্রমাণে ধারা ১৬, ১৭ ও সাক্ষ্য আইনের ধারা ৮৫ক একত্রে প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ১৬: স্বীকৃত নিরাপত্তা পদ্ধতি প্রয়োগকৃত ইলেকট্রনিক রেকর্ড যাচাইয়ের সময় পর্যন্ত আইনত "নিরাপদ ইলেকট্রনিক রেকর্ড" বলে গণ্য হয়।',
      coreRuleEn: 'ICT Act 2006 s.16: An electronic record protected by a security procedure is legally deemed a secure electronic record from application until verification.',
      appliesWhen: 'সুরক্ষিত বা হ্যাশ-যাচাইকৃত ডিজিটাল নথির আইনগত মর্যাদা জানতে চাইলে।',
      doesNotApplyWhen: 'নিরাপত্তা পদ্ধতিহীন সাধারণ সম্পাদনাযোগ্য ফাইল।',
      forum: 'দেওয়ানি বা সাইবার আদালত',
    },
    relatedProvisions: ['ict-17', 'ict-9', 'evidence-85a'],
  },
  {
    id: 'ict-17',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 17',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Secure Electronic Signature Criteria & Invalidity Upon Record Alteration (ICT Act s.17)',
      bn: 'নিরাপদ ইলেকট্রনিক স্বাক্ষরের ৩টি শর্ত ও নথি পরিবর্তন করলে স্বাক্ষর বাতিল (ধারা ১৭)',
    },
    keywords: [
      'ict act 2006 section 17 secure electronic signature invalid if altered',
      'digital signature tamper detection bangladesh',
      'আইসিটি আইন ধারা ১৭', 'নিরাপদ ইলেকট্রনিক স্বাক্ষর শর্ত',
    ],
    plainExplanation: {
      en: 'Under s.17(1), an electronic signature counts as a "secure electronic signature" if by agreed security procedure it was (a) unique to the subscriber, (b) capable of identifying the subscriber, and (c) created under the subscriber’s sole control. Crucially, s.17(2) renders the signature INVALID if the linked electronic record is altered in any way.',
      bn: 'ধারা ১৭ অনুযায়ী নিরাপত্তা ব্যবস্থায় যাচাই হলে যে স্বাক্ষর (ক) সংযুক্তকারীর একান্ত নিজস্ব, (খ) তাঁকে শনাক্তযোগ্য এবং (গ) তাঁর একক নিয়ন্ত্রণে সৃষ্ট—তা নিরাপদ ইলেকট্রনিক স্বাক্ষর। তবে উপ-ধারা (২) অনুযায়ী স্বাক্ষরের পর সংশ্লিষ্ট ইলেকট্রনিক রেকর্ডের কোনো পরিবর্তন করা হলে স্বাক্ষরটি অকার্যকর গণ্য হবে।',
    },
    caution: {
      en: 'Never edit a digitally signed PDF/e-contract after signing; even minor whitespace/metadata edits break cryptographic verification and invalidate it under s.17(2).',
      bn: 'ডিজিটাল স্বাক্ষরযুক্ত নথিতে পরে সামান্য পরিবর্তন করলেও ধারা ১৭(২) অনুযায়ী স্বাক্ষর অকার্যকর হয়ে যায়।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ১৭: স্বাক্ষর একান্ত নিজস্ব, শনাক্তযোগ্য ও একক নিয়ন্ত্রিত হলে তা নিরাপদ ইলেকট্রনিক স্বাক্ষর; তবে স্বাক্ষরিত নথি পরিবর্তন করলে স্বাক্ষর অকার্যকর হবে।',
      coreRuleEn: 'ICT Act 2006 s.17: A signature unique to, identifying, and under sole control of the signer is a secure electronic signature—but becomes invalid if the linked record is altered.',
      appliesWhen: 'ডিজিটাল স্বাক্ষরের নির্ভরযোগ্যতা বা স্বাক্ষরিত ডিজিটাল দলিল পরিবর্তনের ফলাফল জানতে চাইলে।',
      doesNotApplyWhen: 'জাল সার্টিফিকেট প্রতারণা (ধারা ৬৪–৬৫)।',
      forum: 'সার্টিফাইং অথরিটি নিয়ন্ত্রক (CCA) / দেওয়ানি বা সাইবার আদালত',
    },
    relatedProvisions: ['ict-5', 'ict-7', 'ict-16', 'ict-65'],
  },
  {
    id: 'ict-54',
    actId: 'act_ict_2006',
    categories: ['digital'],
    primaryCategory: 'digital',
    applicableScope: 'repealed_reference',
    sectionNumber: 'Section 54',
    effectiveDate: '2018-10-08',
    legalStatus: 'repealed',
    customOriginalText: '[***] — তথ্য ও যোগাযোগ প্রযুক্তি আইন, ২০০৬ (Act-950)-এর ধারা ৫৪ ডিজিটাল নিরাপত্তা আইন, ২০১৮ দ্বারা [বিলুপ্ত] করা হইয়াছে; বর্তমানে কম্পিউটার/সিস্টেম ক্ষতিসাধন ও ম্যালওয়্যার অপরাধে "সাইবার সুরক্ষা আইন, ২০২৬"-এর ধারা ১৯ প্রযোজ্য।',
    title: {
      en: '[REPEALED / OMITTED] ICT Act Section 54 Replaced by Cyber Protection Act 2026 (s.19)',
      bn: '[বিলুপ্ত] আইসিটি আইন ধারা ৫৪ রহিত — বর্তমানে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ১৯ প্রযোজ্য',
    },
    keywords: [
      'ict act section 54 repealed omitted bangladesh', 'computer virus damage repealed ict 54',
      'আইসিটি ধারা ৫৪ বিলুপ্ত', 'কম্পিউটার ভাইরাস ধারা ৫৪ বাতিল',
    ],
    plainExplanation: {
      en: 'Historical Statutory Note: Section 54 of the ICT Act 2006 (computer damage/viruses) was formally omitted ([বিলুপ্ত]) on bdlaws.minlaw.gov.bd (repealed by DSA 2018, later replaced by CSA 2023 and now Cyber Protection Act, 2026). Active cases for malware, ransomware, phishing, or system damage are governed by Cyber Protection Act, 2026 Section 19.',
      bn: 'ঐতিহাসিক তথ্য: তথ্য ও যোগাযোগ প্রযুক্তি আইন ২০০৬-এর ধারা ৫৪ (কম্পিউটার ক্ষতিসাধন/ভাইরাস) আইনগতভাবে [বিলুপ্ত] করা হয়েছে। বর্তমানে ম্যালওয়্যার, র‍্যানসামওয়্যার, ফিশিং বা কম্পিউটার সিস্টেমের ক্ষতিসাধনের ক্ষেত্রে সক্রিয় আইন হলো "সাইবার সুরক্ষা আইন, ২০২৬"-এর ধারা ১৯।',
    },
    caution: {
      en: 'Do NOT advise ICT Act s.54 as active law; cite Cyber Protection Act, 2026 Section 19 (up to 5 yrs / 50 lakh BDT).',
      bn: 'সক্রিয় আইন হিসেবে আইসিটি আইনের বিলুপ্ত ধারা ৫৪ উল্লেখ না করে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ১৯ উল্লেখ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'বিলুপ্ত ধারা: আইসিটি আইন ২০০৬-এর ধারা ৫৪ [বিলুপ্ত]; কম্পিউটার সিস্টেম ক্ষতিসাধন ও ম্যালওয়্যার অপরাধে বর্তমানে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ১৯ প্রযোজ্য।',
      coreRuleEn: 'REPEALED: ICT Act 2006 s.54 is omitted [বিলুপ্ত]; active malware and system-damage offences are governed by Cyber Protection Act 2026 s.19.',
      appliesWhen: 'আইসিটি আইনের পুরোনো ৫৪ ধারার বর্তমান অবস্থা জানতে চাইলে।',
      doesNotApplyWhen: 'সক্রিয় চার্জিং ধারা হিসেবে ব্যবহারের জন্য নয় (ধারা ১৯ সাইবার সুরক্ষা আইন ২০২৬ দেখুন)।',
      forum: 'Repealed statute (historical/savings reference only — use Cyber Protection Act 2026 s.19)',
    },
    relatedProvisions: ['cyber-prot-19', 'ict-56', 'ict-57'],
  },
  {
    id: 'ict-56',
    actId: 'act_ict_2006',
    categories: ['digital'],
    primaryCategory: 'digital',
    applicableScope: 'repealed_reference',
    sectionNumber: 'Section 56',
    effectiveDate: '2018-10-08',
    legalStatus: 'repealed',
    customOriginalText: '[***] — তথ্য ও যোগাযোগ প্রযুক্তি আইন, ২০০৬ (Act-950)-এর ধারা ৫৬ ডিজিটাল নিরাপত্তা আইন, ২০১৮ দ্বারা [বিলুপ্ত] করা হইয়াছে; বর্তমানে হ্যাকিং ও বেআইনি প্রবেশের অপরাধে "সাইবার সুরক্ষা আইন, ২০২৬"-এর ধারা ১৭ ও ১৮ প্রযোজ্য।',
    title: {
      en: '[REPEALED / OMITTED] ICT Act Section 56 (Hacking) Replaced by Cyber Protection Act 2026 (ss.17–18)',
      bn: '[বিলুপ্ত] আইসিটি আইন ধারা ৫৬ (হ্যাকিং) রহিত — বর্তমানে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ১৭–১৮ প্রযোজ্য',
    },
    keywords: [
      'ict act section 56 repealed omitted hacking', 'ict 56 replaced cyber protection 18',
      'আইসিটি ধারা ৫৬ বিলুপ্ত', 'হ্যাকিং ধারা ৫৬ বাতিল',
    ],
    plainExplanation: {
      en: 'Historical Statutory Note: Section 56 of the ICT Act 2006 (hacking) was formally omitted ([বিলুপ্ত]) on bdlaws.minlaw.gov.bd (repealed by DSA 2018, replaced by CSA 2023 and now Cyber Protection Act, 2026). Active hacking offences are prosecuted under Cyber Protection Act, 2026 Section 17 (CII) and Section 18 (devices/accounts/servers).',
      bn: 'ঐতিহাসিক তথ্য: তথ্য ও যোগাযোগ প্রযুক্তি আইন ২০০৬-এর ধারা ৫৬ (হ্যাকিং) আইনগতভাবে [বিলুপ্ত] হয়েছে। বর্তমানে যেকোনো ফোন, সোশ্যাল আইডি, সার্ভার বা গুরুত্বপূর্ণ তথ্য পরিকাঠামো হ্যাকিংয়ের বিচার হয় "সাইবার সুরক্ষা আইন, ২০২৬"-এর ধারা ১৭ ও ১৮ অনুযায়ী।',
    },
    caution: {
      en: 'Do NOT cite repealed ICT Act s.56 as active law; cite Cyber Protection Act, 2026 ss.17–18.',
      bn: 'নতুন হ্যাকিং মামলায় বিলুপ্ত ধারা ৫৬ নয়, সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ১৭ ও ১৮ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'বিলুপ্ত ধারা: আইসিটি আইন ২০০৬-এর ধারা ৫৬ [বিলুপ্ত]; হ্যাকিং ও তথ্য বিকৃতির অপরাধে বর্তমানে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ১৭ ও ১৮ প্রযোজ্য।',
      coreRuleEn: 'REPEALED: ICT Act 2006 s.56 is omitted [বিলুপ্ত]; active hacking offences are governed by Cyber Protection Act 2026 ss.17–18.',
      appliesWhen: 'আইসিটি আইনের পুরোনো ৫৬ ধারার বর্তমান আইনি অবস্থা জানতে চাইলে।',
      doesNotApplyWhen: 'সক্রিয় চার্জিং ধারা হিসেবে ব্যবহারের জন্য নয় (ধারা ১৭–১৮ সাইবার সুরক্ষা আইন ২০২৬ দেখুন)।',
      forum: 'Repealed statute (historical/savings reference only — use Cyber Protection Act 2026 ss.17–18)',
    },
    relatedProvisions: ['cyber-prot-17', 'cyber-prot-18', 'ict-54'],
  },
  {
    id: 'ict-57',
    actId: 'act_ict_2006',
    categories: ['digital'],
    primaryCategory: 'digital',
    applicableScope: 'repealed_reference',
    sectionNumber: 'Section 57',
    effectiveDate: '2018-10-08',
    legalStatus: 'repealed',
    customOriginalText: '[***] — তথ্য ও যোগাযোগ প্রযুক্তি আইন, ২০০৬ (Act-950)-এর ধারা ৫৭ ডিজিটাল নিরাপত্তা আইন, ২০১৮ দ্বারা সম্পূর্ণভাবে [বিলুপ্ত] ও রহিত করা হইয়াছে এবং সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ৫০ অনুযায়ী পূর্বেকার মতপ্রকাশ/মানহানির মামলাও বাতিলযোগ্য।',
    title: {
      en: '[REPEALED / OMITTED] ICT Act Section 57 Repealed and Replaced',
      bn: '[আইনত বিলুপ্ত ধারা] আইসিটি আইনের বহুল আলোচিত ৫৭ ধারা সম্পূর্ণ বাতিল ও রহিত',
    },
    keywords: [
      'repealed ict 57', 'batil dhara 57', 'বাতিল ধারা ৫৭', 'আইসিটি ৫৭ ধারা বাতিল',
    ],
    plainExplanation: {
      en: 'Historical Statutory Note: Section 57 of the ICT Act 2006 was formally omitted ([বিলুপ্ত]) and repealed in 2018. Initiating new arrests or prosecutions under Section 57 is strictly unlawful; furthermore, Cyber Protection Act, 2026 Section 50 abated legacy speech/defamation prosecutions.',
      bn: 'ঐতিহাসিক তথ্য: আইসিটি আইন ২০০৬-এর ৫৭ ধারা ২০১৮ সালেই আইনগতভাবে সম্পূর্ণ [বিলুপ্ত] ও বাতিল করা হয়েছে। বর্তমানে ৫৭ ধারায় নতুন কোনো মামলা বা গ্রেপ্তার সম্পূর্ণ অবৈধ এবং ২০২৬ সালের সাইবার সুরক্ষা আইনের ধারা ৫০ অনুযায়ী পূর্বের মানহানি/মতপ্রকাশ মামলাও বাতিলযোগ্য।',
    },
    caution: {
      en: 'If any old Section 57 speech/defamation proceeding lingers, invoke Cyber Protection Act 2026 s.50 and Supreme Court constitutional remedies.',
      bn: 'পুরোনো ৫৭ ধারার কোনো মামলা চলমান থাকলে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ৫০ ও হাইকোর্টের প্রতিকার গ্রহণ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'বিলুপ্ত ধারা: আইসিটি আইন ২০০৬-এর ধারা ৫৭ সম্পূর্ণ [বিলুপ্ত] ও রহিত; বর্তমানে এ ধারায় কোনো নতুন মামলা বা গ্রেপ্তার আইনত অবৈধ।',
      coreRuleEn: 'REPEALED: ICT Act 2006 s.57 is formally omitted/repealed; initiating any new prosecution or arrest under s.57 is unlawful.',
      appliesWhen: 'আইসিটি আইনের বাতিলকৃত ৫৭ ধারা সম্পর্কে কেউ জানতে চাইলে।',
      doesNotApplyWhen: 'REPEALED statute: Do NOT advise as active law; explain repeal/transitional status only.',
      forum: 'Repealed statute (historical/savings reference only)',
    },
    relatedProvisions: ['cyber-protection-core', 'ict-54', 'ict-56'],
  },
  {
    id: 'ict-64',
    actId: 'act_ict_2006',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 64',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Penalty for Publishing False, Unissued or Revoked Electronic Signature Certificate (ICT Act s.64)',
      bn: 'ভুয়া, অননুমোদিত বা বাতিলকৃত ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট প্রকাশের দণ্ড — ২ বছর/২ লক্ষ টাকা (ধারা ৬৪)',
    },
    keywords: [
      'ict act 2006 section 64 false electronic signature certificate',
      'revoked digital signature certificate penalty bangladesh',
      'আইসিটি আইন ধারা ৬৪', 'ভুয়া ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট প্রকাশ দণ্ড',
    ],
    plainExplanation: {
      en: 'Penalizes knowingly publishing or making available an electronic signature certificate that (a) was not issued by a listed Certifying Authority, (b) was not accepted by the listed subscriber, or (c) has been revoked or suspended (except for prior-verification checks) — carrying up to 2 years imprisonment, or up to 2 lakh BDT fine, or both.',
      bn: 'ধারা ৬৪ অনুযায়ী তালিকাভুক্ত সার্টিফিকেট প্রদানকারী কর্তৃপক্ষ কর্তৃক ইস্যু না হওয়া, গ্রাহক কর্তৃক গৃহীত না হওয়া বা বাতিল/স্থগিত হওয়া কোনো ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট ইচ্ছাকৃতভাবে প্রকাশ বা প্রাপ্তিসাধ্য করলে অনধিক ২ বছর কারাদণ্ড বা অনধিক ২ লক্ষ টাকা অর্থদণ্ড বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Report fraudulent digital signature certificates to the Controller of Certifying Authorities (CCA) and Cyber Tribunal.',
      bn: 'ভুয়া বা বাতিল ডিজিটাল স্বাক্ষর সার্টিফিকেট ব্যবহার হলে সার্টিফাইং অথরিটি নিয়ন্ত্রক (CCA) ও সাইবার ট্রাইব্যুনালে অভিযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৬৪: ইস্যু না হওয়া বা বাতিল/স্থগিত ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট প্রকাশ বা সরবরাহ করলে অনধিক ২ বছর কারাদণ্ড বা ২ লক্ষ টাকা অর্থদণ্ড।',
      coreRuleEn: 'ICT Act 2006 s.64: Publishing an unissued, unaccepted, or revoked/suspended electronic signature certificate carries up to 2 yrs jail and/or 2 lakh BDT fine.',
      appliesWhen: 'বাতিল বা ভুয়া ডিজিটাল স্বাক্ষর সার্টিফিকেট প্রকাশ করার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'স্বাক্ষরের আগে বাতিল যাচাইয়ের উদ্দেশ্যে প্রদর্শিত সার্টিফিকেট।',
      forum: 'সাইবার ট্রাইব্যুনাল / সার্টিফাইং অথরিটি নিয়ন্ত্রক (CCA)',
    },
    relatedProvisions: ['ict-65', 'ict-68', 'ict-7'],
  },
  {
    id: 'ict-65',
    actId: 'act_ict_2006',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 65',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Creating or Publishing Electronic Signature Certificate for Fraudulent Purpose (ICT Act s.65)',
      bn: 'প্রতারণার উদ্দেশ্যে ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট তৈরি বা প্রকাশের দণ্ড — ২ বছর/২ লক্ষ টাকা (ধারা ৬৫)',
    },
    keywords: [
      'ict act 2006 section 65 fraudulent electronic signature certificate',
      'digital signature fraud penalty bangladesh',
      'আইসিটি আইন ধারা ৬৫', 'প্রতারণায় ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট দণ্ড',
    ],
    plainExplanation: {
      en: 'Penalizes knowingly creating, publishing, or otherwise making available an electronic signature certificate for any fraudulent or unlawful purpose — punishable with up to 2 years imprisonment, or up to 2 lakh BDT fine, or both. (Note: Cyber Tribunal establishment is under Section 68, NOT Section 65.)',
      bn: 'ধারা ৬৫ অনুযায়ী প্রতারণা বা অন্য কোনো বেআইনি উদ্দেশ্যে ইচ্ছাকৃতভাবে ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট তৈরি, প্রকাশ বা অন্যের কাছে প্রাপ্তিসাধ্য করলে অনধিক ২ বছর কারাদণ্ড বা অনধিক ২ লক্ষ টাকা অর্থদণ্ড বা উভয় দণ্ড হবে। (বিঃদ্রঃ সাইবার ট্রাইব্যুনাল গঠিত হয় ধারা ৬৮-তে, ধারা ৬৫-তে নয়।)',
    },
    caution: {
      en: 'If digital document forgery involves general cyber fraud or MFS/banking, Cyber Protection Act 2026 s.21 (2 yrs / 20 lakh) & s.22 (5 yrs / 50 lakh) also apply.',
      bn: 'ডিজিটাল দলিল বা স্বাক্ষর জালিয়াতির সাথে সাইবার প্রতারণা জড়িত থাকলে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ২১ ও ২২-ও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৬৫: প্রতারণা বা বেআইনি উদ্দেশ্যে ইলেকট্রনিক স্বাক্ষর সার্টিফিকেট তৈরি বা প্রকাশ করলে অনধিক ২ বছর কারাদণ্ড বা ২ লক্ষ টাকা অর্থদণ্ড।',
      coreRuleEn: 'ICT Act 2006 s.65: Knowingly creating, publishing, or making available an electronic signature certificate for fraud/unlawful purpose carries up to 2 yrs jail / 2 lakh BDT fine.',
      appliesWhen: 'প্রতারণার উদ্দেশ্যে ডিজিটাল স্বাক্ষর সার্টিফিকেট তৈরি বা ব্যবহার করার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সাইবার ট্রাইব্যুনাল গঠন ও এখতিয়ার (যা ধারা ৬৮-তে বর্ণিত)।',
      forum: 'সাইবার ট্রাইব্যুনাল / থানা',
    },
    relatedProvisions: ['ict-64', 'ict-68', 'cyber-prot-21'],
  },
  {
    id: 'ict-68',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 68',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Establishment & Jurisdiction of Cyber Tribunals (Sessions Judge / Additional Sessions Judge, ICT Act s.68)',
      bn: 'সাইবার ট্রাইব্যুনাল গঠন ও বিচারিক এখতিয়ার (দায়রা জজ / অতিরিক্ত দায়রা জজ, ধারা ৬৮)',
    },
    keywords: [
      'cyber tribunal ict act section 68', 'sessions judge cyber court bangladesh',
      'সাইবার ট্রাইব্যুনাল গঠন ধারা ৬৮', 'সাইবার আদালত এখতিয়ার',
    ],
    plainExplanation: {
      en: 'Statutory basis creating Bangladesh’s specialized Cyber Tribunals: the Government (in consultation with the Supreme Court) establishes one or more Cyber Tribunals presided over by a Sessions Judge or Additional Sessions Judge ("Judge, Cyber Tribunal") with nationwide or divisional jurisdiction for speedy cybercrime trials (and Cyber Protection Act 2026 ss.41–42 operates through these Tribunals).',
      bn: 'তথ্য ও যোগাযোগ প্রযুক্তি আইন ২০০৬-এর ধারা ৬৮ অনুযায়ী সুপ্রীম কোর্টের পরামর্শক্রমে সরকার এক বা একাধিক সাইবার ট্রাইব্যুনাল গঠন করে, যার বিচারক একজন দায়রা জজ বা অতিরিক্ত দায়রা জজ। সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ৪১ ও ৪২ অনুযায়ীও সাইবার অপরাধসমূহের বিচার এই ট্রাইব্যুনালে অনুষ্ঠিত হয়।',
    },
    caution: {
      en: 'Appeals from Cyber Tribunal judgments go to the Cyber Appeal Tribunal (ICT Act s.82 / Cyber Protection Act 2026 s.41(2)) or High Court Division where no Appeal Tribunal is constituted (s.84).',
      bn: 'সাইবার ট্রাইব্যুনালের রায়ের বিরুদ্ধে সাইবার আপীল ট্রাইব্যুনালে (অথবা গঠিত না থাকলে ধারা ৮৪ অনুযায়ী হাইকোর্ট বিভাগে) আপিল করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৬৮: দায়রা জজ বা অতিরিক্ত দায়রা জজ সমন্বয়ে সাইবার ট্রাইব্যুনাল গঠিত হয়, যা সাইবার অপরাধসমূহের দ্রুত ও বিশেষায়িত বিচার পরিচালনা করে।',
      coreRuleEn: 'ICT Act 2006 s.68: Establishes Cyber Tribunals presided over by a Sessions or Additional Sessions Judge for speedy cybercrime trials across designated divisions or nationwide.',
      appliesWhen: 'বাংলাদেশে সাইবার ট্রাইব্যুনাল কোন আইনের কোন ধারায় গঠিত হয় ও কারা এর বিচারক জানতে চাইলে।',
      doesNotApplyWhen: 'টেলিযোগাযোগ আইনের সাধারণ অপরাধ (যা ধারা ৭৭ অনুযায়ী ম্যাজিস্ট্রেট আদালতে বিচার্য)।',
      forum: 'সাইবার ট্রাইব্যুনাল / সাইবার আপীল ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['cyber-prot-40', 'cyber-prot-41', 'cyber-prot-45'],
  },
  {
    id: 'ict-79',
    actId: 'act_ict_2006',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 79',
    effectiveDate: '2006-10-08',
    title: {
      en: 'Network Service Provider / Intermediary Safe Harbor for Third-Party Data (ICT Act s.79)',
      bn: 'তৃতীয় পক্ষের তথ্যের জন্য নেটওয়ার্ক সেবা প্রদানকারীর দায়মুক্তি বা সেফ হারবার (ধারা ৭৯)',
    },
    keywords: [
      'ict act 2006 section 79 network service provider safe harbor',
      'isp intermediary liability third party content bangladesh',
      'আইসিটি আইন ধারা ৭৯', 'ইন্টারনেট সেবা প্রদানকারী দায়মুক্তি সেফ হারবার',
    ],
    plainExplanation: {
      en: 'Protects network service providers (ISPs, platforms, communication conduits) from liability under the Act/rules for making available any third-party data or information if they prove (1) the offence or contravention happened without their knowledge, OR (2) they exercised all due diligence to prevent the offence.',
      bn: 'ধারা ৭৯ অনুযায়ী কোনো নেটওয়ার্ক সেবা প্রদানকারী (যেমন ISP বা যোগাযোগ মাধ্যম) তৃতীয় পক্ষের কোনো তথ্য বা উপাত্ত প্রাপ্তিসাধ্য করার জন্য দায়ী হবেন না, যদি প্রমাণ করা যায় যে সংশ্লিষ্ট অপরাধ বা লঙ্ঘন তাঁর অজ্ঞাতসারে ঘটেছে অথবা তা যেন না ঘটে সেজন্য তিনি সাধ্যমতো চেষ্টা (due diligence) করেছেন।',
    },
    caution: {
      en: 'Safe harbor does NOT shield an intermediary that knowingly hosts illegal content after lawful notice/takedown requests under Cyber Protection Act s.8 or knowingly facilitates offences.',
      bn: 'ধারা ৮ অনুযায়ী অপসারণ/ব্লক নির্দেশ পাওয়ার পরও ইচ্ছাকৃতভাবে অবৈধ তথ্য রাখলে বা অজ্ঞাতসারে না থাকলে এই দায়মুক্তি পাওয়া যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'আইসিটি আইন ২০০৬ ধারা ৭৯: অপরাধ অজ্ঞাতসারে ঘটলে এবং প্রতিরোধে সাধ্যমতো চেষ্টা করলে তৃতীয় পক্ষের তথ্যের জন্য নেটওয়ার্ক সেবা প্রদানকারী দায়ী হবেন না।',
      coreRuleEn: 'ICT Act 2006 s.79: Shields network service providers from liability for third-party data if proved the breach occurred without their knowledge or despite due diligence.',
      appliesWhen: 'ISP বা ডিজিটাল মাধ্যম ব্যবহারকারীদের পোস্ট করা তথ্যের জন্য নেটওয়ার্ক সেবাদাতা দায়ী কি না জানতে চাইলে।',
      doesNotApplyWhen: 'বিজ্ঞাপনী প্রতারণায় জড়িত থাকা বা আইনানুগ ব্লক/অপসারণের নির্দেশ অমান্য করা (সাইবার আইন ধারা ৮)।',
      forum: 'সাইবার ট্রাইব্যুনাল / বিটিআরসি / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['cyber-prot-8', 'ict-68'],
  },

  // =========================================================================
  // 3. CYBER PROTECTION ACT, 2026 (act-1710) — Procedure, Blocking, Search, Preservation & Bail
  // =========================================================================
  {
    id: 'cyber-prot-8',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 8',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Content Blocking/Removal Power & Mandatory 3-Day Cyber Tribunal Approval (Cyber Act 2026 s.8)',
      bn: 'কন্টেন্ট ব্লক বা অপসারণের পর ৩ দিনের মধ্যে ট্রাইব্যুনালের অনুমোদন বাধ্যতামূলক, নচেৎ আনব্লক (ধারা ৮)',
    },
    keywords: [
      'cyber protection act 2026 section 8 content blocking 3 days tribunal',
      'website social media link block unblock bangladesh btrc',
      'সাইবার সুরক্ষা আইন ধারা ৮', 'কন্টেন্ট ব্লক ৩ দিন ট্রাইব্যুনাল অনুমোদন',
    ],
    plainExplanation: {
      en: 'Regulates takedown/blocking of online content: DG (National Cyber Protection Agency) or LEAs (for national integrity/security/public order or violent religious/ethnic hate incitement) may request BTRC/ICT Division to ask tech companies to remove/block content, and the Government must publicly disclose blocked content info for transparency (s.8(3)). Crucially, s.8(4) requires obtaining Cyber Tribunal permission within 3 DAYS of blocking/removal—failing which (or if refused) the blocked content MUST be mandatorily unblocked!',
      bn: 'ধারা ৮ অনুযায়ী সাইবার নিরাপত্তার হুমকি বা সহিংসতা সৃষ্টিকারী ঘৃণামূলক কন্টেন্ট অপসারণ/ব্লকের জন্য মহাপরিচালক বা আইনশৃঙ্খলা বাহিনী বিটিআরসির মাধ্যমে প্রযুক্তি কোম্পানিকে অনুরোধ করতে পারবে এবং স্বচ্ছতার জন্য সরকার ব্লককৃত কন্টেন্টের তালিকা জনসম্মুখে প্রকাশ করবে। তবে উপ-ধারা (৪) অনুযায়ী ব্লক/অপসারণের ৩ দিনের মধ্যে সংশ্লিষ্ট সাইবার ট্রাইব্যুনালের অনুমতি নিতে হবে; তা না নিলে বা অনুমতি না দিলে কন্টেন্টটি বাধ্যতামূলকভাবে পুনরায় অবমুক্ত করতে হবে।',
    },
    caution: {
      en: 'If a webpage or account was blocked without Tribunal approval within 3 days, affected citizens can demand mandatory unblocking under s.8(4).',
      bn: '৩ দিনের মধ্যে ট্রাইব্যুনালের অনুমোদন ছাড়া কোনো কন্টেন্ট ব্লক থাকলে ধারা ৮(৪) অনুযায়ী বাধ্যতামূলক অবমুক্তির দাবি করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৮: কন্টেন্ট ব্লক/অপসারণের তথ্য জনসম্মুখে প্রকাশ এবং ৩ দিনের মধ্যে সাইবার ট্রাইব্যুনালের অনুমতি বাধ্যতামূলক; নচেৎ কন্টেন্টটি পুনরায় অবমুক্ত করতে হবে।',
      coreRuleEn: 'Cyber Protection Act 2026 s.8: Requires public disclosure of blocked content AND Cyber Tribunal approval within 3 days of blocking/removal, else mandatory unblocking.',
      appliesWhen: 'অনলাইনে কোনো ওয়েবসাইট, লিংক বা পোস্ট সরকারিভাবে ব্লক/অপসারণের নিয়ম ও সময়সীমা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত পর্যায়ে কোনো প্ল্যাটফর্মের নিজস্ব কমিউনিটি গাইডলাইন ভঙ্গজনিত অ্যাকাউন্ট সাসপেনশন।',
      forum: 'জাতীয় সাইবার সুরক্ষা এজেন্সি / বিটিআরসি / সাইবার ট্রাইব্যুনাল',
      deadline: '3 days',
    },
    relatedProvisions: ['cyber-prot-26', 'ict-79', 'constitution-39'],
  },
  {
    id: 'cyber-prot-19',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 19',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Malware, Ransomware, Phishing, Data Extraction & Cyber Infrastructure Damage (5 Yrs / 50 Lakh, s.19)',
      bn: 'ম্যালওয়্যার, র‍্যানসামওয়্যার, ফিশিং, ডাটা চুরি ও সাইবার অবকাঠামো ক্ষতিসাধনের দণ্ড — ৫ বছর (ধারা ১৯)',
    },
    keywords: [
      'cyber protection act 2026 section 19 malware ransomware phishing',
      'computer virus server damage punishment bangladesh 2026',
      'সাইবার সুরক্ষা আইন ধারা ১৯', 'ম্যালওয়্যার ফিশিং র‍্যানসামওয়্যার শাস্তি',
    ],
    plainExplanation: {
      en: 'Active replacement for repealed ICT Act s.54 / CSA s.19: penalizes (a) unauthorized data/database extraction/copying, (b) intentionally introducing viruses, malware, or harmful software, (c) damaging computers, networks, programs, or cyber infrastructure, (d) blocking authorized user access, (e) sending unsolicited phishing or ransomware emails without consent to cause harm, or (f) manipulating systems to steal services or charge others’ accounts — carrying up to 5 years imprisonment, or up to 50 lakh BDT fine, or both.',
      bn: 'বিলুপ্ত আইসিটি ৫৪/CSA ১৯ ধারার সক্রিয় প্রতিস্থাপন ধারা ১৯: অননুমোদিত ডাটা সংগ্রহ, উদ্দেশ্যমূলক ভাইরাস/ম্যালওয়্যার প্রবেশ, কম্পিউটার/সার্ভার/ভৌত অবকাঠামোর ক্ষতি, বৈধ প্রবেশে বাধা, অনুমতি ছাড়া ক্ষতির উদ্দেশ্যে ফিশিং বা র‍্যানসামওয়্যার (সাইবার মুক্তিপণ) মেইল প্রেরণ বা সিস্টেমে হস্তক্ষেপে অন্যের হিসেবে চার্জ চাপানোতে অনধিক ৫ বছর কারাদণ্ড বা অনধিক ৫০ লক্ষ টাকা অর্থদণ্ড বা উভয় দণ্ড।',
    },
    caution: {
      en: 'Under s.46, Section 19 is COGNIZABLE and NON-BAILABLE, yet COMPOUNDABLE with Court permission.',
      bn: 'ধারা ৪৬ অনুযায়ী ধারা ১৯ আমলযোগ্য ও অ-জামিনযোগ্য, তবে আদালতের সম্মতিতে আপোষযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৯: ম্যালওয়্যার, র‍্যানসামওয়্যার/ফিশিং মেইল, ডাটা চুরি বা সিস্টেমের ক্ষতিসাধনে অনধিক ৫ বছর জেল বা ৫০ লক্ষ টাকা জরিমানা (অ-জামিনযোগ্য, তবে আদালতের সম্মতিতে আপোষযোগ্য)।',
      coreRuleEn: 'Cyber Protection Act 2026 s.19: Malware, ransomware/phishing emails, unauthorized data extraction & system damage carry up to 5 yrs / 50 lakh BDT (cognizable, non-bailable, court-compoundable).',
      appliesWhen: 'অফিস বা ব্যক্তিগত সার্ভারে ভাইরাস/ম্যালওয়্যার হামলা, ফিশিং বা র‍্যানসামওয়্যার মেইলের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'গুরুত্বপূর্ণ জাতীয় তথ্য পরিকাঠামো (CII) হ্যাকিং (ধারা ১৭, ৭ বছর পর্যন্ত)।',
      forum: 'সাইবার ট্রাইব্যুনাল / থানা (৯৯৯) / জাতীয় সাইবার সুরক্ষা এজেন্সি',
    },
    relatedProvisions: ['cyber-prot-18', 'cyber-prot-46', 'ict-54'],
  },
  {
    id: 'cyber-prot-23',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 23',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Cyber Terrorism (Up to 10 Yrs / 1 Crore BDT) & Public-Interest Whistleblower Exemption (s.23)',
      bn: 'সাইবার সন্ত্রাস (সর্বোচ্চ ১০ বছর/১ কোটি টাকা) এবং জনস্বার্থে হুইসেলব্লোয়ারদের সুরক্ষা ছাড় (ধারা ২৩)',
    },
    keywords: [
      'cyber terrorism bangladesh section 23 2026 whistleblower protection',
      'essential service cyber attack punishment 10 years',
      'সাইবার সুরক্ষা আইন ধারা ২৩', 'সাইবার সন্ত্রাস শাস্তি ও হুইসেলব্লোয়ার ছাড়',
    ],
    plainExplanation: {
      en: 'Penalizes cyber terrorism up to 10 years imprisonment and/or 1 crore BDT fine (cognizable, non-bailable, non-compoundable under s.46) for endangering national sovereignty/public terror, malware causing death/grievous injury, attacking essential service supplies/CII, or accessing state-sensitive data for foreign advantage. Crucially, the statutory proviso under s.23(1)(d) explicitly EXEMPTS any whistleblower acting in the greater public interest ("বৃহত্তর জনস্বার্থে কোনো হুইসেলব্লোয়ার অনুরূপ কাজ করিলে তাহা এই আইনের আওতাভুক্ত হইবে না").',
      bn: 'ধারা ২৩ অনুযায়ী রাষ্ট্রীয় সার্বভৌমত্ব বিপন্ন ও জনমনে আতঙ্ক সৃষ্টি, প্রাণঘাতী ম্যালওয়্যার, নিত্যপ্রয়োজনীয় সেবায় সাইবার হামলা বা বিদেশের সুবিধার্থে সংরক্ষিত রাষ্ট্রীয় ডাটায় প্রবেশকে সাইবার সন্ত্রাস গণ্য করে অনধিক ১০ বছর কারাদণ্ড বা ১ কোটি টাকা জরিমানার বিধান রয়েছে। তবে ধারা ২৩(১)(ঘ)-এর স্পষ্ট শর্তাংশে বৃহত্তর জনস্বার্থে কাজ করা কোনো হুইসেলব্লোয়ারকে (whistleblower) এই অপরাধের আওতাভুক্ত করা হয়নি।',
    },
    caution: {
      en: 'Section 23 is the most severe offence in the Act (non-bailable and non-compoundable under s.46).',
      bn: 'ধারা ৪৬ অনুযায়ী ধারা ২৩ অ-জামিনযোগ্য এবং আপোষ-অযোগ্য অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ২৩: নিত্যপ্রয়োজনীয় সেবা/রাষ্ট্রীয় নিরাপত্তায় সাইবার সন্ত্রাসে ১০ বছর জেল বা ১ কোটি টাকা জরিমানা (অ-জামিনযোগ্য); তবে বৃহত্তর জনস্বার্থে হুইসেলব্লোয়াররা আওতামুক্ত।',
      coreRuleEn: 'Cyber Protection Act 2026 s.23: Cyber terrorism against sovereignty, life, or essential services carries up to 10 yrs / 1 crore BDT (non-bailable), while exempting public-interest whistleblowers.',
      appliesWhen: 'সাইবার সন্ত্রাসবাদের সংজ্ঞা, শাস্তি বা জনস্বার্থে তথ্য প্রকাশকারী হুইসেলব্লোয়ারের আইনি সুরক্ষা জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ অফিস বা ব্যক্তিগত ডিভাইস হ্যাকিং (ধারা ১৮)।',
      forum: 'সাইবার ট্রাইব্যুনাল / কাউন্টার টেরোরিজম অ্যান্ড সাইবার ক্রাইম (৯৯৯)',
    },
    relatedProvisions: ['cyber-prot-17', 'cyber-prot-46', 'cyber-prot-35'],
  },
  {
    id: 'cyber-prot-26',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 26',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Online Religious or Ethnic Hate Speech Inciting Violence (2 Yrs / 10 Lakh, Non-Cognizable & Bailable, s.26)',
      bn: 'সাইবার স্পেসে সহিংসতা সৃষ্টিকারী ধর্মীয় বা জাতিগত ঘৃণা-বিদ্বেষ প্রচারের দণ্ড ও ২৪ ঘণ্টার যাচাই (ধারা ২৬)',
    },
    keywords: [
      'cyber protection act 2026 section 26 hate speech inciting violence',
      'non cognizable bailable cyber hate speech bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ২৬', 'ধর্মীয় জাতিগত বিদ্বেষ ও সহিংসতা উস্কানি',
    ],
    plainExplanation: {
      en: 'Penalizes publishing/propagating religious, communal, or ethnic hate speech online (including via own/other/pseudonymous accounts) ONLY where it incites violence or directs disorder/criminal acts — carrying up to 2 years imprisonment, or up to 10 lakh BDT fine, or both. Under s.46, s.26 is NON-COGNIZABLE and BAILABLE, and under s.31(3)-(4), any case/detainee must be placed before a Magistrate within 24 hours for screening & dismissal if baseless.',
      bn: 'ধারা ২৬ অনুযায়ী ছদ্মপরিচয়ে বা নিজের/অন্যের আইডিতে ধর্মীয়, সাম্প্রদায়িক বা জাতিগত ঘৃণামূলক বক্তব্য প্রচার করলে—যদি তা সহিংসতা তৈরি বা বিশৃঙ্খলা/অপরাধের নির্দেশনা দেয়—অনধিক ২ বছর কারাদণ্ড বা অনধিক ১০ লক্ষ টাকা অর্থদণ্ড হবে। ধারা ৪৬ অনুযায়ী এটি অ-আমলযোগ্য ও জামিনযোগ্য, এবং ধারা ৩১(৩)-(৪) অনুযায়ী ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেট অভিযোগের ভিত্তি যাচাই করে ভিত্তিহীন হলে খারিজ করবেন।',
    },
    caution: {
      en: 'Because s.26 is NON-COGNIZABLE under s.46(1), police cannot arrest without a Magistrate warrant or cognizance order.',
      bn: 'ধারা ৪৬(১) অনুযায়ী ধারা ২৬ অ-আমলযোগ্য হওয়ায় আদালতের পরোয়ানা বা অনুমোদন ছাড়া পুলিশ সরাসরি গ্রেপ্তার করতে পারে না।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ২৬: সহিংসতা বা অপরাধের নির্দেশদায়ী ধর্মীয়/জাতিগত ঘৃণামূলক পোস্টে ২ বছর জেল বা ১০ লক্ষ টাকা জরিমানা; এটি অ-আমলযোগ্য, জামিনযোগ্য ও ২৪ ঘণ্টায় ম্যাজিস্ট্রেট যাচাইসাপেক্ষ।',
      coreRuleEn: 'Cyber Protection Act 2026 s.26: Online religious/ethnic hate speech inciting violence/crime draws up to 2 yrs / 10 lakh BDT; non-cognizable, bailable & subject to 24-hr Magistrate screening.',
      appliesWhen: 'অনলাইনে ধর্মীয় বা জাতিগত ঘৃণা-বিদ্বেষ ও সহিংসতার উস্কানির শাস্তি ও গ্রেপ্তারের নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ রাজনৈতিক সমালোচনা বা শান্তিপূর্ণ মতপ্রকাশ (যা ২০২৬ আইনে অপরাধ নয়)।',
      forum: 'আমলী ম্যাজিস্ট্রেট আদালত (ধারা ৩১ যাচাই) / সাইবার ট্রাইব্যুনাল',
      deadline: '24 hours',
    },
    relatedProvisions: ['cyber-prot-31', 'cyber-prot-46', 'cyber-prot-8'],
  },
  {
    id: 'cyber-prot-31',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 31',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Cyber Investigation & Mandatory 24-Hour Magistrate Screening for ss.21, 25 & 26 Cases (s.31)',
      bn: 'সাইবার মামলা তদন্ত ও ধারা ২১, ২৫, ২৬-এর মামলায় ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটের যাচাই ও মুক্তি (ধারা ৩১)',
    },
    keywords: [
      'cyber protection act 2026 section 31 24 hour magistrate screening',
      'dismiss baseless cyber case magistrate 24 hours bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৩১', '২৪ ঘণ্টায় ম্যাজিস্ট্রেট যাচাই ভিত্তিহীন সাইবার মামলা খারিজ',
    ],
    plainExplanation: {
      en: 'Landmark due-process safeguard in the 2026 Cyber Protection Act: while police or joint investigation teams (police + LEAs + Agency, formed by the Tribunal under s.31(2)) investigate cyber offences, s.31(3)-(4) mandates that for ANY case filed under s.21 (cyber forgery), s.25 (sexual harassment/blackmail), or s.26 (hate speech), the case record and any arrested person MUST be produced before the Cognizance Magistrate within 24 HOURS. Within 24 hours of receiving the file, the Magistrate hears the aggrieved/accused’s counsel, examines whether prima facie merit exists, and—if baseless—records reasons, SUMMARILY DISMISSES the complaint, and orders IMMEDIATE RELEASE!',
      bn: '২০২৬ সালের সাইবার সুরক্ষা আইনের গুরুত্বপূর্ণ সুরক্ষা (ধারা ৩১): পুলিশ অফিসার (বা ট্রাইব্যুনাল গঠিত যৌথ তদন্ত দল) তদন্ত করবে; তবে ধারা ২১ (জালিয়াতি), ২৫ (যৌন হয়রানি/ব্ল্যাকমেইল) ও ২৬ (ঘৃণা-বিদ্বেষ)-এ মামলা দায়ের হলে ২৪ ঘণ্টার মধ্যে নথি ও আটক ব্যক্তিকে আমলী ম্যাজিস্ট্রেটের সামনে হাজির করা বাধ্যতামূলক। ম্যাজিস্ট্রেট পরবর্তী ২৪ ঘণ্টার মধ্যে নথি ও আইনজীবীর বক্তব্য শুনে অভিযোগের ভিত্তি না পেলে মামলা তাৎক্ষণিক খারিজ করে আটক ব্যক্তিকে মুক্তির আদেশ দেবেন।',
    },
    caution: {
      en: 'If arrested or named in an FIR under ss.21, 25, or 26, your lawyer can invoke s.31(4) at first production before the Cognizance Magistrate to seek immediate dismissal and release.',
      bn: 'ধারা ২১, ২৫ বা ২৬-এ মামলা বা গ্রেপ্তার হলে প্রথম হাজিরাতেই আইনজীবীর মাধ্যমে ধারা ৩১(৪) অনুযায়ী অভিযোগ খারিজ ও তাৎক্ষণিক মুক্তির আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৩১: ধারা ২১, ২৫ ও ২৬-এ মামলা হলে ২৪ ঘণ্টায় আমলী ম্যাজিস্ট্রেটের সামনে পেশ করতে হবে এবং ভিত্তিহীন হলে ম্যাজিস্ট্রেট ২৪ ঘণ্টায় মামলা খারিজ ও মুক্তির আদেশ দেবেন।',
      coreRuleEn: 'Cyber Protection Act 2026 s.31: Cases/detainees under ss.21, 25 & 26 must reach a Cognizance Magistrate within 24 hrs, who summarily dismisses baseless complaints and orders release within 24 hrs.',
      appliesWhen: 'ধারা ২১, ২৫ বা ২৬-এর সাইবার মামলায় প্রাথমিক যাচাই, যৌথ তদন্ত দল বা মিথ্যা/ভিত্তিহীন মামলা তাৎক্ষণিক খারিজের নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'ধারা ১৭, ১৮, ২২ বা ২৩-এর মামলা।',
      forum: 'আমলী ম্যাজিস্ট্রেট আদালত / সাইবার ট্রাইব্যুনাল',
      deadline: '24 hours',
    },
    relatedProvisions: ['cyber-prot-32', 'cyber-prot-40', 'cyber-prot-28'],
  },
  {
    id: 'cyber-prot-32',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 32',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Cyber Crime Investigation Deadlines: 90 + 15 + 30 Days (Cyber Act 2026 s.32)',
      bn: 'সাইবার অপরাধ তদন্তের সময়সীমা: ৯০ দিন + ১৫ দিন + ট্রাইব্যুনালের অনুমোদনে ৩০ দিন (ধারা ৩২)',
    },
    keywords: [
      'cyber protection act 2026 section 32 investigation deadline 90 days',
      'how long cyber police investigation takes bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৩২', 'সাইবার মামলার তদন্ত ৯০ দিন সময়সীমা',
    ],
    plainExplanation: {
      en: 'Sets statutory investigation timelines: the Investigating Officer must finish investigation within 90 days of receiving charge (s.32(1)(a)); if unable, may extend by 15 days with supervising officer approval (s.32(1)(b)); and if still incomplete, must record reasons and seek Cyber Tribunal permission for another 30 days (s.32(1)(c)). Only for genuine technical constraints may the Tribunal grant further reasonable time (s.32(2)).',
      bn: 'ধারা ৩২ অনুযায়ী তদন্তকারী কর্মকর্তা দায়িত্ব পাওয়ার ৯০ দিনের মধ্যে সাইবার মামলার তদন্ত শেষ করবেন; ব্যর্থ হলে নিয়ন্ত্রণকারী অফিসারের অনুমোদনে আরও ১৫ দিন বাড়াতে পারবেন; এবং তবুও শেষ না হলে কারণ লিখে ট্রাইব্যুনালের অনুমতিতে পরবর্তী ৩০ দিনের মধ্যে তদন্ত শেষ করবেন (কেবল প্রযুক্তিগত সীমাবদ্ধতায় ট্রাইব্যুনাল যুক্তিসংগত সময় বাড়াতে পারবে)।',
    },
    caution: {
      en: 'Delays beyond 90+15 days without Tribunal permission can be challenged before the Cyber Tribunal.',
      bn: 'ট্রাইব্যুনালের অনুমতি ছাড়া ১০৫ দিনের বেশি তদন্ত ঝুলে থাকলে ট্রাইব্যুনালে আবেদন করে জবাবদিহি চাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৩২: তদন্তকারী কর্মকর্তা ৯০ দিনে তদন্ত শেষ করবেন; নিয়ন্ত্রণকারী কর্মকর্তার অনুমোদনে +১৫ দিন এবং ট্রাইব্যুনালের অনুমোদনে +৩০ দিন সময় পাওয়া যায়।',
      coreRuleEn: 'Cyber Protection Act 2026 s.32: Cyber investigations must conclude in 90 days, extendable by 15 days (supervisor) and 30 days (Cyber Tribunal), plus technical extension if justified.',
      appliesWhen: 'সাইবার অপরাধের পুলিশ তদন্ত কত দিনের মধ্যে শেষ করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'আদালতের বিচার নিষ্পত্তির সময়সীমা (যা ধারা ৪৫ অনুযায়ী ১৮০+৯০ কার্যদিবস)।',
      forum: 'সাইবার ট্রাইব্যুনাল / তদন্তকারী পুলিশ ইউনিট',
      deadline: '90 days',
    },
    relatedProvisions: ['cyber-prot-31', 'cyber-prot-45', 'cyber-prot-40'],
  },
  {
    id: 'cyber-prot-34',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 34',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Search, Seizure & Traffic Interception WITH Warrant Under Cyber Act 2026 (s.34)',
      bn: 'পরোয়ানার মাধ্যমে সাইবার তল্লাশি, জব্দ ও তথ্য-প্রবাহ সংগ্রহের নিয়ম (ধারা ৩৪)',
    },
    keywords: [
      'cyber protection act 2026 section 34 search warrant seizure',
      'cyber police search warrant cjm cmm tribunal bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৩৪', 'তল্লাশি পরোয়ানা সাইবার জব্দ',
    ],
    plainExplanation: {
      en: 'Sets the standard warrant rule for digital searches: if a police officer has reason to believe an offence under the Act has been/may be committed or relevant computers, networks, data, or evidence are kept in any place or with any person, the officer must record reasons in writing and apply to the Cyber Tribunal, CJM, or CMM for a search warrant to obtain traffic data from service providers or intercept wired/electronic communications.',
      bn: 'ধারা ৩৪ অনুযায়ী কোনো স্থানে বা ব্যক্তির কাছে সাইবার অপরাধের আলামত বা কম্পিউটার/উপাত্ত আছে বলে বিশ্বাস করলে পুলিশ অফিসার কারণ লিপিবদ্ধ করে সাইবার ট্রাইব্যুনাল বা চিফ জুডিশিয়াল/চিফ মেট্রোপলিটন ম্যাজিস্ট্রেটের নিকট আবেদন করে তল্লাশি পরোয়ানা নেবেন এবং সেবা প্রদানকারীর নিকট থাকা তথ্য-প্রবাহ সংগ্রহ বা ইলেকট্রনিক যোগাযোগ প্রতিবন্ধকতা করতে পারবেন।',
    },
    caution: {
      en: 'Unlike legacy DSA/CSA broad warrantless searches, warrantless search/arrest under s.35 is strictly limited to CII attacks and hacking/illegal-access emergencies where evidence may be destroyed.',
      bn: 'সাধারণ সাইবার অভিযোগে পরোয়ানা ছাড়া তল্লাশি চলে না; কেবল CII হামলা বা হ্যাকিংয়ে প্রমাণ নষ্টের জরুরি ঝুঁকি থাকলে ধারা ৩৫ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৩৪: পুলিশ কারণ লিপিবদ্ধ করে ট্রাইব্যুনাল বা CJM/CMM থেকে তল্লাশি পরোয়ানা নিয়ে সেবা প্রদানকারীর তথ্য-প্রবাহ জব্দ বা যোগাযোগে হস্তক্ষেপ করতে পারবে।',
      coreRuleEn: 'Cyber Protection Act 2026 s.34: Requires police to record reasons and obtain a search warrant from Cyber Tribunal or CJM/CMM before seizing ISP traffic data or intercepting communications.',
      appliesWhen: 'সাইবার মামলায় পুলিশ পরোয়ানা নিয়ে কীভাবে কম্পিউটার বা ইন্টারনেট তথ্য তল্লাশি ও জব্দ করে জানতে চাইলে।',
      doesNotApplyWhen: 'গুরুত্বপূর্ণ পরিকাঠামো বা হ্যাকিংয়ে আলামত নষ্টের জরুরি ঝুঁকি (ধারা ৩৫ দেখুন)।',
      forum: 'সাইবার ট্রাইব্যুনাল / সিজেএম বা সিএমএম আদালত',
    },
    relatedProvisions: ['cyber-prot-35', 'cyber-prot-36', 'cyber-prot-37'],
  },
  {
    id: 'cyber-prot-35',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 35',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Warrantless Search & Arrest Restricted to Hacking/CII Emergencies + 24-Hr Production (s.35)',
      bn: 'পরোয়ানা ছাড়া তল্লাশি ও গ্রেপ্তার কেবল হ্যাকিং/CII জরুরি অবস্থায় + ২৪ ঘণ্টায় আদালতে হাজিরা (ধারা ৩৫)',
    },
    keywords: [
      'cyber protection act 2026 section 35 warrantless search arrest',
      'when can cyber police search without warrant bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৩৫', 'পরোয়ানা ছাড়া সাইবার তল্লাশি ও গ্রেপ্তার সীমাবদ্ধতা',
    ],
    plainExplanation: {
      en: 'Major 2026 civil-liberties reform: narrows warrantless police search, seizure, body search, and arrest STRICTLY to cases of cyber attacks on Critical Information Infrastructure OR illegal access/intrusion/hacking where digital evidence risks being deleted, altered, or lost. Even then, the officer must record reasons in writing, immediately submit a search report to the Cyber Tribunal (s.35(2)), and produce any arrested person before a Magistrate or Tribunal within 24 HOURS under Constitution Article 33 (s.35(3)).',
      bn: '২০২৬ সালের আইনে পরোয়ানা ছাড়া তল্লাশি ও গ্রেপ্তারের ক্ষমতা কঠোরভাবে সীমিত করা হয়েছে (ধারা ৩৫): কেবল গুরুত্বপূর্ণ তথ্য পরিকাঠামোতে (CII) হামলা বা বেআইনি প্রবেশ/হ্যাকিংয়ের ক্ষেত্রে সাক্ষ্য-প্রমাণ মুছে বা নষ্ট হয়ে যাওয়ার ঝুঁকি থাকলে পুলিশ কারণ লিপিবদ্ধ করে পরোয়ানা ছাড়া তল্লাশি, সরঞ্জাম জব্দ, দেহ তল্লাশি ও সন্দেহভাজনকে গ্রেপ্তার করতে পারবে। তবে তল্লাশির প্রতিবেদন অবিলম্বে ট্রাইব্যুনালে দিতে হবে এবং সংবিধানের ৩৩ অনুচ্ছেদ অনুযায়ী ২৪ ঘণ্টার মধ্যে গ্রেপ্তার ব্যক্তিকে আদালতে হাজির করা বাধ্যতামূলক।',
    },
    caution: {
      en: 'Warrantless search/arrest under s.35 does NOT apply to ordinary s.21, s.25, or s.26 cases absent CII/hacking evidence-destruction urgency; s.37 also bars seizing working computers unnecessarily.',
      bn: 'হ্যাকিং বা CII হামলায় আলামত নষ্টের ঝুঁকি ছাড়া ধারা ৩৫ ব্যবহার করা অবৈধ; আর ধারা ৩৭ অনুযায়ী অকারণে সচল কম্পিউটার জব্দ করা যাবে না।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৩৫: কেবল CII হামলা বা হ্যাকিংয়ে প্রমাণ নষ্টের জরুরি ঝুঁকিতে কারণ লিখে পরোয়ানা ছাড়া তল্লাশি/গ্রেপ্তার করা যাবে; ট্রাইব্যুনালে প্রতিবেদন ও ২৪ ঘণ্টায় আদালতে হাজিরা বাধ্যতামূলক।',
      coreRuleEn: 'Cyber Protection Act 2026 s.35: Limits warrantless search/arrest strictly to CII attacks or hacking with evidence-loss risk, requiring recorded reasons, Tribunal report & 24-hr production.',
      appliesWhen: 'সাইবার পুলিশ পরোয়ানা ছাড়া কখন তল্লাশি বা গ্রেপ্তার করতে পারে এবং কী সুরক্ষা শর্ত মানতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'অ-আমলযোগ্য ধারা ২৬-এর মামলা বা সাধারণ অনলাইন বক্তব্য।',
      forum: 'সাইবার ট্রাইব্যুনাল / ম্যাজিস্ট্রেট আদালত / হাইকোর্ট (আর্টিকেল ৩৩)',
      deadline: '24 hours',
    },
    relatedProvisions: ['cyber-prot-34', 'cyber-prot-37', 'constitution-33'],
  },
  {
    id: 'cyber-prot-36',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 36',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Digital Data Preservation Orders: 90 Days by DG, Max 180 Days by Tribunal (s.36)',
      bn: 'ডিজিটাল তথ্য-উপাত্ত সংরক্ষণের নির্দেশ: মহাপরিচালক ৯০ দিন ও ট্রাইব্যুনাল সর্বোচ্চ ১৮০ দিন (ধারা ৩৬)',
    },
    keywords: [
      'cyber protection act 2026 section 36 data preservation 90 180 days',
      'preserve server logs digital evidence bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৩৬', 'ডিজিটাল তথ্য সংরক্ষণ ৯০ দিন ১৮০ দিন',
    ],
    plainExplanation: {
      en: 'Empowers the Agency Director General (upon data analysis or IO application) to order any custodian of a computer/system to preserve volatile digital data for up to 90 DAYS if it risks being destroyed, altered, or made unavailable; the Cyber Tribunal may extend preservation up to a total maximum of 180 DAYS.',
      bn: 'ধারা ৩৬ অনুযায়ী তদন্তের স্বার্থে নষ্ট বা পরিবর্তিত হওয়ার ঝুঁকিতে থাকা কম্পিউটার ডাটা/লগ সংরক্ষণের জন্য মহাপরিচালক সংশ্লিষ্ট ব্যক্তি বা প্রতিষ্ঠানকে ৯০ দিন পর্যন্ত সংরক্ষণের নির্দেশ দিতে পারবেন এবং আবেদনের পরিপ্রেক্ষিতে সাইবার ট্রাইব্যুনাল তা সর্বমোট সর্বোচ্চ ১৮০ দিন পর্যন্ত বাড়াতে পারবে।',
    },
    caution: {
      en: 'Victims of hacking, MFS fraud, or online blackmail should request investigators immediately to seek a s.36 preservation order before server/ISP logs expire.',
      bn: 'হ্যাকিং বা আর্থিক জালিয়াতির শিকার হলে সার্ভার/ISP লগ মুছে যাওয়ার আগেই তদন্ত কর্মকর্তাকে ধারা ৩৬ অনুযায়ী ডাটা সংরক্ষণের ব্যবস্থা নিতে অনুরোধ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৩৬: নষ্ট হওয়ার ঝুঁকি থাকলে মহাপরিচালক ৯০ দিন এবং সাইবার ট্রাইব্যুনাল সর্বমোট ১৮০ দিন পর্যন্ত কম্পিউটার তথ্য-উপাত্ত সংরক্ষণের নির্দেশ দিতে পারেন।',
      coreRuleEn: 'Cyber Protection Act 2026 s.36: DG may order preservation of at-risk digital data for 90 days; Cyber Tribunal may extend up to 180 days total.',
      appliesWhen: 'তদন্তের স্বার্থে ISP বা সার্ভারের ডাটা-লগ কত দিন সংরক্ষণ রাখার আদেশ দেওয়া যায় জানতে চাইলে।',
      doesNotApplyWhen: 'তল্লাশি বা হার্ডওয়্যার জব্দ (ধারা ৩৪, ৩৫ ও ৩৭)।',
      forum: 'জাতীয় সাইবার সুরক্ষা এজেন্সি / সাইবার ট্রাইব্যুনাল',
      deadline: '180 days',
    },
    relatedProvisions: ['cyber-prot-34', 'cyber-prot-37', 'cyber-prot-43'],
  },
  {
    id: 'cyber-prot-37',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 37',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Duty Not to Disrupt Normal Computer/Business Use & Strict Hardware Seizure Limits (s.37)',
      bn: 'তদন্তে কম্পিউটারের স্বাভাবিক ব্যবহার ব্যাহত না করা ও যন্ত্র জব্দের কঠোর শর্ত (ধারা ৩৭)',
    },
    keywords: [
      'cyber protection act 2026 section 37 non interference computer seizure',
      'police seizing laptop server business disruption bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৩৭', 'কম্পিউটারের স্বাভাবিক ব্যবহার ব্যাহত না করা',
    ],
    plainExplanation: {
      en: 'Protects businesses and citizens from arbitrary device confiscation: s.37(1) obligates investigators to conduct investigations WITHOUT disrupting lawful use of computers, systems, or networks. Physical seizure of hardware/systems under s.37(2) is allowed ONLY if (a) access to the system is impossible without seizing it, or (b) seizure is strictly necessary to prevent an ongoing crime or prevent data destruction/alteration.',
      bn: 'ধারা ৩৭ অনুযায়ী তদন্তকারী কর্মকর্তা এমনভাবে তদন্ত করবেন যেন কম্পিউটার, সিস্টেম বা নেটওয়ার্কের বৈধ ব্যবহার ব্যাহত না হয়। কেবল দুই ক্ষেত্রে যন্ত্র বা সিস্টেম জব্দ করা যাবে: (ক) সংশ্লিষ্ট সিস্টেমে প্রবেশ করা সম্ভব না হলে, অথবা (খ) চলমান অপরাধ রোধ বা তথ্য-উপাত্ত ধ্বংস-পরিবর্তন ঠেকাতে জব্দ করা অপরিহার্য হলে।',
    },
    caution: {
      en: 'If police seize an entire office server or personal laptop when forensic imaging/data copying would suffice, challenge the seizure before the Cyber Tribunal citing s.37.',
      bn: 'ফরেনসিক কপি নেওয়ার সুযোগ থাকা সত্ত্বেও সচল অফিস সার্ভার বা ল্যাপটপ জব্দ করলে ধারা ৩৭ দেখিয়ে সাইবার ট্রাইব্যুনালে ফেরত চাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৩৭: তদন্তে কম্পিউটার ও নেটওয়ার্কের বৈধ ব্যবহার ব্যাহত করা যাবে না; কেবল প্রবেশ অসম্ভব হলে বা চলমান অপরাধ/তথ্য ধ্বংস রোধেই যন্ত্র জব্দ করা যাবে।',
      coreRuleEn: 'Cyber Protection Act 2026 s.37: Investigations must not disrupt lawful computer use; hardware seizure is allowed only if access is impossible or to halt ongoing crime/data destruction.',
      appliesWhen: 'সাইবার তদন্তে পুলিশ নাগরিক বা প্রতিষ্ঠানের কম্পিউটার/ল্যাপটপ/সার্ভার কখন জব্দ করতে পারবে জানতে চাইলে।',
      doesNotApplyWhen: 'তথ্য সংরক্ষণ আদেশ (ধারা ৩৬) বা পরোয়ানামূলক তল্লাশি (ধারা ৩৪)।',
      forum: 'সাইবার ট্রাইব্যুনাল',
    },
    relatedProvisions: ['cyber-prot-34', 'cyber-prot-35', 'cyber-prot-36'],
  },
  {
    id: 'cyber-prot-40',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 40',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Who Can File Cyber Cases, Tribunal Complaint on Police Refusal & Cognizance Rules (s.40)',
      bn: 'সাইবার মামলা দায়েরের অধিকার, থানা না নিলে ট্রাইব্যুনালে নালিশ ও বিচারার্থ গ্রহণ (ধারা ৪০)',
    },
    keywords: [
      'cyber protection act 2026 section 40 filing case complaint tribunal',
      'police refused cyber fir file directly cyber tribunal affidavit',
      'সাইবার সুরক্ষা আইন ধারা ৪০', 'থানা মামলা না নিলে সাইবার ট্রাইব্যুনালে নালিশ',
    ],
    plainExplanation: {
      en: 'Restricts standing to prevent third-party harassment: s.40(1) bars anyone EXCEPT the aggrieved person, their written authorized representative, or law enforcement from filing a case. If the police station refuses to record a complaint, s.40(2) lets the aggrieved person file a written complaint WITH AFFIDAVIT directly before the Cyber Tribunal (which examines the complainant and either directs police investigation or dismisses it). Under s.40(4), the Tribunal cannot take cognizance without a written police/joint investigation team report.',
      bn: 'ধারা ৪০ অনুযায়ী (১) সংক্ষুব্ধ ব্যক্তি, তাঁর লিখিত ক্ষমতাপ্রাপ্ত প্রতিনিধি বা আইনশৃঙ্খলা বাহিনী ছাড়া তৃতীয় কেউ সাইবার মামলা করতে পারবে না। (২) থানা অভিযোগ নিতে ব্যর্থ হলে বা অস্বীকার করলে সংক্ষুব্ধ ব্যক্তি হলফনামাসহ সরাসরি সাইবার ট্রাইব্যুনালে লিখিত নালিশ দাখিল করতে পারবেন এবং ট্রাইব্যুনাল সন্তুষ্ট হলে পুলিশকে তদন্তের নির্দেশ দেবে। (৪) পুলিশ বা যৌথ তদন্ত দলের লিখিত প্রতিবেদন ছাড়া ট্রাইব্যুনাল অপরাধ আমলে নেবে না।',
    },
    caution: {
      en: 'Always file a written complaint/GD at the Police Station first and keep proof of submission/refusal before filing an affidavit complaint in Cyber Tribunal under s.40(2).',
      bn: 'থানায় অভিযোগ দিয়ে ব্যর্থ হলে তবেই সেই প্রমাণের হলফনামাসহ ধারা ৪০(২) অনুযায়ী সাইবার ট্রাইব্যুনালে নালিশ মামলা করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৪০: কেবল সংক্ষুব্ধ ব্যক্তি, তাঁর ক্ষমতাপ্রাপ্ত ব্যক্তি বা পুলিশ মামলা করতে পারবে; থানা মামলা না নিলে হলফনামাসহ সরাসরি সাইবার ট্রাইব্যুনালে নালিশ করা যায়।',
      coreRuleEn: 'Cyber Protection Act 2026 s.40: Restricts filing to aggrieved persons/authorized reps/LEAs; allows direct affidavit complaints to Cyber Tribunal if police refuse, requiring police/JIT report for cognizance.',
      appliesWhen: 'কে সাইবার মামলা দায়ের করতে পারে এবং থানা মামলা না নিলে করণীয় কী জানতে চাইলে।',
      doesNotApplyWhen: 'ধারা ২৮-এর অধীন মিথ্যা মামলায় ট্রাইব্যুনালের স্বপ্রণোদিত বিচার।',
      forum: 'থানা / সাইবার ট্রাইব্যুনাল',
    },
    relatedProvisions: ['cyber-prot-31', 'cyber-prot-41', 'cyber-prot-28'],
  },
  {
    id: 'cyber-prot-41',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 41',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Exclusive Cyber Tribunal Trial Jurisdiction & Appeal to Cyber Appeal Tribunal (s.41)',
      bn: 'কেবল সাইবার ট্রাইব্যুনালে বিচার এবং রায়ের বিরুদ্ধে সাইবার আপীল ট্রাইব্যুনালে আপিল (ধারা ৪১)',
    },
    keywords: [
      'cyber protection act 2026 section 41 cyber tribunal trial appeal',
      'where to appeal cyber tribunal verdict bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৪১', 'সাইবার ট্রাইব্যুনাল বিচার ও আপিল',
    ],
    plainExplanation: {
      en: 'Grants exclusive trial jurisdiction over all offences under the Cyber Protection Act, 2026 to the Cyber Tribunal (s.41(1)), overriding other laws, and provides that any person aggrieved by a Tribunal judgment may appeal to the Cyber Appeal Tribunal (s.41(2)). Under s.42, CrPC 1898, Evidence Act 1872, and ICT Act 2006 apply alongside this Act.',
      bn: 'ধারা ৪১ অনুযায়ী এই আইনের অধীন সকল অপরাধের বিচার কেবল সাইবার ট্রাইব্যুনালে অনুষ্ঠিত হবে এবং ট্রাইব্যুনালের রায়ে সংক্ষুব্ধ ব্যক্তি সাইবার আপীল ট্রাইব্যুনালে (গঠিত না থাকলে আইসিটি আইন ধারা ৮৪ অনুযায়ী হাইকোর্টে) আপিল করতে পারবেন। ধারা ৪২ অনুযায়ী CrPC, সাক্ষ্য আইন ও আইসিটি আইনও প্রযোজ্য।',
    },
    caution: {
      en: 'Remember that under ICT Act s.84 (applied via s.42), if no Cyber Appeal Tribunal is functioning, appeals lie to the High Court Division.',
      bn: 'ধারা ৪২-এ আইসিটি আইন ২০০৬ প্রযোজ্য হওয়ায় সাইবার আপীল ট্রাইব্যুনাল না থাকলে আপিল হাইকোর্ট বিভাগে দায়েরযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৪১: এই আইনের সকল অপরাধ কেবল সাইবার ট্রাইব্যুনালে বিচার্য এবং রায়ের বিরুদ্ধে সাইবার আপীল ট্রাইব্যুনালে আপিল করা যায়।',
      coreRuleEn: 'Cyber Protection Act 2026 s.41: Grants Cyber Tribunals exclusive trial jurisdiction over all 2026 Act offences, with appeals lying to the Cyber Appeal Tribunal.',
      appliesWhen: 'সাইবার সুরক্ষা আইনের মামলা কোন আদালতে বিচার হয় এবং রায়ের বিরুদ্ধে কোথায় আপিল করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'টেলিযোগাযোগ আইনের অপরাধ (ম্যাজিস্ট্রেট আদালত, ধারা ৭৭)।',
      forum: 'সাইবার ট্রাইব্যুনাল -> সাইবার আপীল ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['ict-68', 'cyber-prot-40', 'cyber-prot-45'],
  },
  {
    id: 'cyber-prot-43',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 43',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Evidentiary Value of Digital Forensic Evidence & Mandatory Lab Preservation (s.43)',
      bn: 'ডিজিটাল ফরেনসিক প্রমাণের সাক্ষ্যগত মূল্য ও ল্যাবে সংরক্ষণ বাধ্যবাধকতা (ধারা ৪৩)',
    },
    keywords: [
      'cyber protection act 2026 section 43 forensic evidence admissibility',
      'digital forensic lab evidence bangladesh court',
      'সাইবার সুরক্ষা আইন ধারা ৪৩', 'ডিজিটাল ফরেনসিক প্রমাণ সাক্ষ্যগত মূল্য',
    ],
    plainExplanation: {
      en: 'Overrides conflicting restrictions in the Evidence Act 1872 or other laws to declare any forensic evidence obtained or collected under the Cyber Protection Act, 2026 admissible in trial proceedings, and mandates preservation of digital forensic evidence prepared in the Digital Forensic Lab.',
      bn: 'ধারা ৪৩ অনুযায়ী সাক্ষ্য আইন ১৮৭২ বা অন্য আইনে ভিন্ন যা-ই থাকুক না কেন, সাইবার সুরক্ষা আইনের অধীনে প্রাপ্ত বা সংগৃহীত ফরেনসিক প্রমাণ বিচারে সাক্ষ্য হিসেবে গণ্য হবে এবং ডিজিটাল ফরেনসিক ল্যাবে প্রস্তুতকৃত এভিডেন্স সংরক্ষণ বাধ্যতামূলক।',
    },
    caution: {
      en: 'For user-submitted screenshots/videos/audio alongside official lab reports, attach a signed Evidence Act s.65B(4) certificate.',
      bn: 'নাগরিকের নিজের সংগৃহীত স্ক্রিনশট, চ্যাট বা ভিডিও আদালতে দাখিলে সাক্ষ্য আইনের ধারা ৬৫খ(৪) সার্টিফিকেটও সংযুক্ত রাখুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৪৩: এই আইনের অধীনে সংগৃহীত ফরেনসিক প্রমাণ বিচারে সাক্ষ্য হিসেবে গ্রাহ্য এবং ডিজিটাল ফরেনসিক ল্যাবে তৈরি এভিডেন্স সংরক্ষণ বাধ্যতামূলক।',
      coreRuleEn: 'Cyber Protection Act 2026 s.43: Declares forensic evidence collected under the Act admissible at trial and mandates preservation of Digital Forensic Lab evidence.',
      appliesWhen: 'সাইবার মামলায় ডিজিটাল ফরেনসিক পরীক্ষার রিপোর্ট আদালতে সাক্ষ্য হিসেবে গ্রাহ্য কি না জানতে চাইলে।',
      doesNotApplyWhen: 'অনুমোদনহীন টেলিযোগাযোগ ইন্টারসেপশন (ধারা ৯৭খ টেলিযোগাযোগ আইন দেখুন)।',
      forum: 'সাইবার ট্রাইব্যুনাল / ডিজিটাল ফরেনসিক ল্যাব',
    },
    relatedProvisions: ['evidence-65b', 'evidence-45a', 'cyber-prot-36'],
  },
  {
    id: 'cyber-prot-45',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 45',
    effectiveDate: '2026-01-01',
    title: {
      en: '180 Working Day Cyber Trial Disposal Deadline (+90 Days Extension, s.45)',
      bn: 'অভিযোগ গঠনের ১৮০ কার্যদিবসের মধ্যে সাইবার মামলা নিষ্পত্তি (+৯০ কার্যদিবস, ধারা ৪৫)',
    },
    keywords: [
      'cyber protection act 2026 section 45 180 working days trial disposal',
      'how long cyber tribunal trial takes bangladesh',
      'সাইবার সুরক্ষা আইন ধারা ৪৫', 'সাইবার মামলা ১৮০ কার্যদিবস বিচার সময়সীমা',
    ],
    plainExplanation: {
      en: 'Mandates speedy cyber trials: the Cyber Tribunal Judge must dispose of a case within 180 WORKING DAYS from the date of charge framing (s.45(1)); if unable, may record reasons and extend by up to 90 WORKING DAYS (s.45(2)); and if still unfinished, must record reasons, report to the High Court Division, and continue trial proceedings (s.45(3)).',
      bn: 'ধারা ৪৫ অনুযায়ী সাইবার ট্রাইব্যুনালের বিচারক অভিযোগ গঠনের তারিখ থেকে ১৮০ কার্যদিবসের মধ্যে মামলা নিষ্পত্তি করবেন; ব্যর্থ হলে কারণ লিপিবদ্ধ করে সর্বোচ্চ ৯০ কার্যদিবস বাড়াতে পারবেন এবং তাতেও শেষ না হলে কারণ লিখে হাইকোর্ট বিভাগকে প্রতিবেদন দিয়ে বিচার অব্যাহত রাখবেন।',
    },
    caution: {
      en: 'Trial time starts from charge framing (not FIR date); investigation time is governed separately by s.32 (90+15+30 days).',
      bn: '১৮০ কার্যদিবস গণনা শুরু হয় অভিযোগ গঠনের (Charge Framing) তারিখ থেকে; আর পুলিশ তদন্তের সময়সীমা ধারা ৩২ অনুযায়ী ৯০+১৫+৩০ দিন।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৪৫: অভিযোগ গঠনের ১৮০ কার্যদিবসের মধ্যে (+কারণ লিখে সর্বোচ্চ ৯০ কার্যদিবস) সাইবার ট্রাইব্যুনালকে মামলা নিষ্পত্তি করতে হবে, নচেৎ হাইকোর্টে প্রতিবেদন দিতে হবে।',
      coreRuleEn: 'Cyber Protection Act 2026 s.45: Cyber Tribunal must conclude trials within 180 working days from charge framing (+90 working days max with recorded reasons, else report to High Court).',
      appliesWhen: 'সাইবার ট্রাইব্যুনালে মামলার বিচার কত দিনের মধ্যে নিষ্পত্তি হওয়ার কথা জানতে চাইলে।',
      doesNotApplyWhen: 'তদন্ত পর্যায়ের সময়সীমা (ধারা ৩২)।',
      forum: 'সাইবার ট্রাইব্যুনাল / হাইকোর্ট বিভাগ',
      deadline: '180 working days',
    },
    relatedProvisions: ['cyber-prot-32', 'cyber-prot-41', 'ict-68'],
  },
  {
    id: 'cyber-prot-46',
    actId: 'act_cyber_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 46',
    effectiveDate: '2026-01-01',
    title: {
      en: 'Cognizability, Bail & Compoundability of Offences Under Cyber Protection Act 2026 (s.46)',
      bn: 'সাইবার সুরক্ষা আইন ২০২৬-এর কোন ধারা আমলযোগ্য, জামিনযোগ্য ও আদালতের সম্মতিতে আপোষযোগ্য (ধারা ৪৬)',
    },
    keywords: [
      'cyber protection act bail cognizable compoundable 46',
      'which cyber offences bailable 2026',
      'সাইবার আইন ২০২৬ জামিনযোগ্য ধারা', 'কোন সাইবার অপরাধ আপোষযোগ্য', 'ধারা ৪৬ সাইবার আইন',
    ],
    plainExplanation: {
      en: 'Defines bail and compounding status under the 2026 Act: s.17, s.18(1)(c), s.19, s.21, s.22, s.23 & s.25 are COGNIZABLE (all others non-cognizable, including s.18(1)(a)-(b), s.24, s.26 & s.28); s.17, s.18(1)(c), s.19, s.22 & s.23 are NON-BAILABLE; whereas s.18(1)(a)-(b), s.21, s.24, s.25 & s.26 are BAILABLE; and s.18(1)(a)-(b), s.19, s.21, s.22, s.24 & s.25 are COMPOUNDABLE with Court permission. (Note: s.20 listed in the printed cross-reference was omitted by Amendment Act-1728.)',
      bn: 'ধারা ৪৬ অনুযায়ী ধারা ১৭, ১৮(১)(গ), ১৯, ২১, ২২, ২৩ ও ২৫ আমলযোগ্য এবং ধারা ১৮(১)(ক)-(খ), ২৪, ২৬ ও ২৮ অ-আমলযোগ্য। ধারা ১৭, ১৮(১)(গ), ১৯, ২২ ও ২৩ অ-জামিনযোগ্য; কিন্তু ধারা ১৮(১)(ক)-(খ), ২১, ২৪, ২৫ ও ২৬ জামিনযোগ্য। এছাড়া ধারা ১৮(১)(ক)-(খ), ১৯, ২১, ২২, ২৪ ও ২৫ আদালতের সম্মতিতে আপোষযোগ্য (সংশোধনী Act-1728 দ্বারা ধারা ২০ বিলুপ্ত হয়েছে)।',
    },
    caution: {
      en: 'Notice that s.25 sexual harassment/blackmail is cognizable & bailable under Cyber Act 2026 (whereas Pornography Act 2012 s.8 remains non-bailable); s.20 was omitted by Act-1728.',
      bn: 'লক্ষ্য করুন: সাইবার আইন ২০২৬-এ ধারা ২৫ জামিনযোগ্য হলেও একই ঘটনায় পর্নোগ্রাফি নিয়ন্ত্রণ আইন ২০১২-এর ধারা ৮ অ-জামিনযোগ্য; আর ধারা ২০ পরবর্তী সংশোধনীতে বিলুপ্ত।',
    },
    modelDigest: {
      coreRuleBn: 'সাইবার সুরক্ষা আইন ২০২৬ ধারা ৪৬: ধারা ১৭, ১৮(১)(গ), ১৯, ২২ ও ২৩ অ-জামিনযোগ্য; ১৮(১)(ক)-(খ), ২১, ২৪, ২৫ ও ২৬ জামিনযোগ্য এবং ১৮(১)(ক)-(খ), ১৯, ২১, ২২, ২৪ ও ২৫ আদালতের সম্মতিতে আপোষযোগ্য।',
      coreRuleEn: 'Cyber Protection Act 2026 s.46: Lists s.17/18(1)(c)/19/22/23 as non-bailable, s.18(1)(a)-(b)/21/24/25/26 as bailable, and allows compounding of 18(1)(a)-(b), 19, 21, 22, 24, 25 with Court leave.',
      appliesWhen: 'সাইবার মামলার কোন ধারা জামিনযোগ্য, আমলযোগ্য বা আপোষযোগ্য কি না জানতে চাইলে।',
      doesNotApplyWhen: '২০২৩ সালের পুরোনো সাইবার নিরাপত্তা আইনের মামলা বা পর্নোগ্রাফি আইনের ধারা।',
      forum: 'সাইবার ট্রাইব্যুনাল / ম্যাজিস্ট্রেট আদালত',
    },
    relatedProvisions: ['cyber-prot-18', 'cyber-prot-22', 'cyber-prot-25', 'cyber-prot-31'],
  },

  // =========================================================================
  // 4. BTRC DIRECTIVES (act_btrc_directives) — Verified 10-SIM Limit, *16001#, NEIR, 100, DND
  // =========================================================================
  {
    id: 'btrc-sim-limit',
    actId: 'act_btrc_directives',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Directive 1',
    effectiveDate: '2025-11-01',
    customUrl: 'https://btrc.gov.bd/',
    customLang: 'bn',
    customOriginalText: 'বিটিআরসির হালনাগাদ সরকারি নির্দেশনা (১ নভেম্বর ২০২৫ থেকে কার্যকর, পূর্বের ১৫টির সীমা কমিয়ে): একজন নাগরিক তাঁর একটি জাতীয় পরিচয়পত্র (NID) ব্যবহার করে সকল মোবাইল অপারেটর মিলিয়ে সর্বোচ্চ ১০ (দশ) টি সিম নিবন্ধন ও সক্রিয় রাখতে পারবেন। অতিরিক্ত সিমসমূহ স্বয়ংক্রিয়ভাবে নিষ্ক্রিয় করা হয় এবং প্রতিটি সিম নিবন্ধনে বায়োমেট্রিক আঙুলের ছাপ যাচাই বাধ্যতামূলক।',
    title: {
      en: 'Maximum 10 SIM Cards per NID (Updated from 15) & Mandatory Biometric Registration',
      bn: 'একটি জাতীয় পরিচয়পত্রে (NID) সর্বোচ্চ ১০টি সিম নিবন্ধন সীমা (পূর্বের ১৫টি কমিয়ে) ও বায়োমেট্রিক বাধ্যবাধকতা',
    },
    keywords: [
      'maximum 10 sim limit nid bangladesh btrc', '15 sim reduced to 10 sim nid btrc',
      'nid sim registration limit', 'biometric sim directive',
      'একটি এনআইডিতে কয়টি সিম ১০টি', '১০টি সিমের বেশি বন্ধ বিটিআরসি', 'বিটিআরসি সিম সীমা',
    ],
    plainExplanation: {
      en: 'Under BTRC’s updated regulatory directive (enforced from November 1, 2025, lowering the earlier 15-SIM cap), a citizen may hold a maximum of 10 SIM cards across all mobile operators combined under a single National ID (NID). Excess SIMs above 10 are subject to deactivation, and every SIM requires biometric fingerprint verification.',
      bn: 'বাংলাদেশ টেলিযোগাযোগ নিয়ন্ত্রণ কমিশন (বিটিআরসি)-এর হালনাগাদ নির্দেশনানুসারে (১ নভেম্বর ২০২৫ থেকে কার্যকর; পূর্বের ১৫টির সীমা কমিয়ে) কোনো নাগরিক একটি জাতীয় পরিচয়পত্রের (NID) বিপরীতে সকল অপারেটর মিলিয়ে সর্বোচ্চ ১০টি সিম সক্রিয় রাখতে পারবেন। ১০টির বেশি সিম থাকলে কাস্টমার কেয়ারে গিয়ে অতিরিক্ত সিম ডি-রেজিস্টার করতে হয়, নচেৎ অতিরিক্ত সিম বন্ধ করে দেওয়া হয়।',
    },
    caution: {
      en: 'Never register a SIM for someone else using your NID; criminal/MFS fraud committed via that SIM holds the NID holder accountable (Cyber Protection Act s.21 / Telecom Act s.67).',
      bn: 'অন্য কারো জন্য নিজের এনআইডি দিয়ে সিম তুলবেন না; ওই সিম দিয়ে অপরাধ বা MFS প্রতারণা হলে মূল দায় এনআইডি ধারীর ওপর বর্তাবে।',
    },
    modelDigest: {
      coreRuleBn: 'বিটিআরসি নির্দেশিকা: ১ নভেম্বর ২০২৫ থেকে কার্যকর নিয়মে একটি এনআইডিতে সকল অপারেটর মিলিয়ে সর্বোচ্চ ১০টি সিম (আগে ১৫টি ছিল) বায়োমেট্রিক নিবন্ধনসহ রাখা যাবে।',
      coreRuleEn: 'BTRC Directive: Enforced from Nov 1, 2025 (reduced from 15), a single NID may hold a maximum of 10 biometrically registered SIM cards across all operators combined.',
      appliesWhen: 'একটি এনআইডি (NID) দিয়ে সর্বোচ্চ কয়টি সিম কার্ড নিবন্ধন ও চালু রাখা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'অন্যের এনআইডিতে ভুয়া সিম তোলার ফৌজদারি অপরাধ (টেলিযোগাযোগ আইন ধারা ৬৭ ও সাইবার সুরক্ষা আইন ২০২৬ ধারা ২১)।',
      forum: 'বিটিআরসি হেল্পলাইন ১০০ / মোবাইল অপারেটর কাস্টমার কেয়ার',
    },
    relatedProvisions: ['btrc-sim-verification-16001', 'telecom-67', 'cyber-prot-21'],
  },
  {
    id: 'btrc-sim-verification-16001',
    actId: 'act_btrc_directives',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Directive 2',
    effectiveDate: '2021-01-01',
    customUrl: 'https://btrc.gov.bd/',
    customLang: 'bn',
    customOriginalText: 'গ্রাহকগণ যেকোনো সক্রিয় মোবাইল নম্বর থেকে *১৬০০১# ডায়াল করে তাঁর এনআইডির শেষ ৪টি সংখ্যা ইনপুট দিলে ফিরতি ফ্রি এসএমএসে তাঁর নামে কোন কোন অপারেটরের কয়টি সিম সক্রিয় রয়েছে তা জানতে পারবেন। অপরিচিত কোনো নম্বর পাওয়া গেলে অবিলম্বে সংশ্লিষ্ট অপারেটরের কাস্টমার কেয়ারে গিয়ে সিম বাতিল করতে হবে।',
    title: {
      en: 'Citizen SIM Verification via *16001# and De-registration of Unauthorized SIMs',
      bn: '*১৬০০১# ডায়াল করে নিজের এনআইডিতে নিবন্ধিত সকল সিম যাচাই ও ভুয়া সিম বাতিল',
    },
    keywords: [
      '16001 sim verification', 'check registered sim nid', 'star 16001 hash',
      '*১৬০০১# সিম চেক', 'আমার এনআইডিতে কয়টি সিম', 'ভুয়া সিম বাতিল',
    ],
    plainExplanation: {
      en: 'Dial *16001# for free from any active mobile phone, enter the last 4 digits of your NID, and receive an instant SMS listing every active SIM registered under your NID across all operators. If any unknown number appears, visit that operator’s customer care center immediately to deregister it and file a police GD.',
      bn: 'যেকোনো সক্রিয় মোবাইল থেকে বিনামূল্যে *16001# ডায়াল করে এনআইডির শেষ ৪টি ডিজিট দিলে ফিরতি এসএমএসে আপনার এনআইডিতে কোন কোন অপারেটরের কয়টি সিম চালু আছে তা চলে আসবে। অজানা কোনো নম্বর দেখলে দ্রুত অপারেটরের কাস্টমার কেয়ারে গিয়ে ডি-রেজিস্টার (বাতিল) করুন ও থানায় জিডি করুন।',
    },
    caution: {
      en: 'Regularly dial *16001# to make sure your NID is within the 10-SIM limit and no unauthorized SIMs are active under your identity.',
      bn: 'নিয়মিত *16001# ডায়াল করে আপনার এনআইডির অধীনে থাকা সিমগুলো যাচাই করে নিন।',
    },
    modelDigest: {
      coreRuleBn: 'বিটিআরসি নির্দেশিকা: যেকোনো মোবাইল থেকে *16001# ডায়াল করে এনআইডির শেষ ৪ সংখ্যা দিলে নিবন্ধিত সব সিমের তালিকা পাওয়া যায়; অজানা সিম থাকলে কাস্টমার কেয়ারে গিয়ে বাতিল করতে হয়।',
      coreRuleEn: 'BTRC Directive: Dial *16001# with last 4 NID digits for a free SMS list of all SIMs under your NID; deregister unknown numbers immediately at operator customer care.',
      appliesWhen: 'নিজের এনআইডিতে কয়টি বা কোন কোন সিম নিবন্ধিত আছে তা কীভাবে চেক ও বাতিল করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'হ্যান্ডসেটের IMEI বৈধতা যাচাই (যেখানে *16161# বা 16002 NEIR প্রযোজ্য)।',
      forum: 'বিটিআরসি *১৬০০১# / অপারেটর কাস্টমার কেয়ার / হেল্পলাইন ১০০',
    },
    relatedProvisions: ['btrc-sim-limit', 'btrc-neir-imei-16161', 'telecom-67'],
  },
  {
    id: 'btrc-harassment-helpline-100',
    actId: 'act_btrc_directives',
    categories: ['digital', 'threats', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Directive 3',
    effectiveDate: '2026-02-05',
    customUrl: 'https://btrc.gov.bd/',
    customLang: 'bn',
    customOriginalText: 'টেলিযোগাযোগ সেবার মান, অবৈধ ভিওআইপি, সিম জালিয়াতি, অথবা মোবাইল ফোনে অপব্যবহার ও হয়রানির বিষয়ে প্রতিকার পেতে বিটিআরসি টোল-ফ্রি হেল্পলাইন ১০০ অথবা বিটিআরসির ডিজিটাল অভিযোগ ব্যবস্থাপনা পোর্টালে (টেলিযোগাযোগ আইন ধারা ৫৯ক অনুযায়ী ১০ কার্যদিবসে প্রাথমিক পদক্ষেপ ও ৪৫ কার্যদিবসে নিষ্পত্তি) সরাসরি অভিযোগ দাখিল করা যায়।',
    title: {
      en: 'BTRC Toll-Free Complaint Helpline 100 & Online Redressal Portal (s.59A)',
      bn: 'টেলিযোগাযোগ সেবা ও হয়রানি অভিযোগে বিটিআরসি টোল-ফ্রি হেল্পলাইন ১০০ ও অনলাইন পোর্টাল',
    },
    keywords: [
      'btrc 100 helpline', 'btrc complaint toll free', 'btrc harassment reporting',
      'বিটিআরসি ১০০ হেল্পলাইন', 'টেলিযোগাযোগ অভিযোগ ১০০', 'বিটিআরসি অভিযোগ পোর্টাল',
    ],
    plainExplanation: {
      en: 'BTRC operates toll-free helpline 100 and an online complaint portal (backed by Telecom Act 2026 s.59A: initial action within 10 working days and final resolution within 45 working days) for telecom service quality issues, unauthorized balance deductions, call spoofing, SIM fraud, or mobile harassment.',
      bn: 'যেকোনো ফোন থেকে বিনামূল্যে বিটিআরসি টোল-ফ্রি হেল্পলাইন ১০০-তে কল করে অথবা অনলাইন অভিযোগ পোর্টালে (টেলিযোগাযোগ আইন ২০২৬ ধারা ৫৯ক অনুযায়ী ১০ কার্যদিবসে প্রাথমিক ব্যবস্থা ও ৪৫ কার্যদিবসে নিষ্পত্তি) সেবার মান, ব্যালেন্স কর্তন, সিম জালিয়াতি বা ফোন হয়রানির অভিযোগ দায়ের করা যায়।',
    },
    caution: {
      en: 'For criminal threats, extortion, MFS theft, or cyber blackmail, file a police GD/FIR (999) or Cyber Tribunal complaint under Cyber Protection Act 2026 alongside BTRC 100.',
      bn: 'প্রাণনাশের হুমকি, বিকাশ/নগদ চুরি বা অনলাইন ব্ল্যাকমেইলিং হলে বিটিআরসি ১০০-তে জানানোর পাশাপাশি ৯৯৯ / থানায় জিডি বা সাইবার সুরক্ষা আইন ২০২৬ অনুযায়ী মামলা করুন।',
    },
    modelDigest: {
      coreRuleBn: 'বিটিআরসি নির্দেশিকা: টোল-ফ্রি ১০০ হেল্পলাইন বা অনলাইন পোর্টালে টেলিকম অভিযোগ করলে ধারা ৫৯ক অনুযায়ী ১০ কার্যদিবসে প্রাথমিক পদক্ষেপ ও ৪৫ কার্যদিবসে নিষ্পত্তি হবে।',
      coreRuleEn: 'BTRC Directive: Toll-free helpline 100 and BTRC Online Portal resolve telecom/SIM/billing complaints (initial action in 10 working days, final disposal in 45 working days under s.59A).',
      appliesWhen: 'টেলিকম অপারেটর, অবৈধ কল বা সিম সমস্যার বিরুদ্ধে বিটিআরসিতে কীভাবে ও কোথায় অভিযোগ করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি সাইবার হ্যাকিং বা বিকাশ প্রতারণা (সাইবার সুরক্ষা আইন ২০২৬ ও ৯৯৯/থানা)।',
      forum: 'বিটিআরসি হেল্পলাইন ১০০ / অনলাইন পোর্টাল (ধারা ৫৯ক)',
      deadline: '45 working days',
    },
    relatedProvisions: ['telecom-59', 'telecom-59a', 'btrc-dnd-spam'],
  },
  {
    id: 'btrc-dnd-spam',
    actId: 'act_btrc_directives',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Directive 4',
    effectiveDate: '2021-01-01',
    customUrl: 'https://btrc.gov.bd/',
    customLang: 'bn',
    customOriginalText: 'বিটিআরসির নির্দেশনা মোতাবেক মোবাইল গ্রাহকদের অনাকাঙ্ক্ষিত বাণিজ্যিক বা প্রচারণামূলক এসএমএস ও ভয়েস কল বন্ধে অপারেটরগণ ডু নট ডিস্টার্ব (DND) সেবা প্রদান করতে বাধ্য। গ্রাহক বিনামূল্যে সংশ্লিষ্ট ইউএসএসডি কোড ডায়াল করে এই সুবিধা সক্রিয় করতে পারেন।',
    title: {
      en: 'Do Not Disturb (DND) Directive to Stop Promotional Spam SMS & Marketing Calls',
      bn: 'অবাঞ্ছিত বিজ্ঞাপনী এসএমএস ও বাণিজ্যিক স্প্যাম কল বন্ধে ডু নট ডিস্টার্ব (DND) সেবা',
    },
    keywords: [
      'dnd spam stop', 'do not disturb btrc', 'stop promotional sms',
      'বিজ্ঞাপনী এসএমএস বন্ধ', 'ডিএনডি সেবা', 'স্প্যাম কল বন্ধ',
    ],
    plainExplanation: {
      en: 'Pursuant to BTRC directives, mobile operators must provide a free Do Not Disturb (DND) opt-out service via USSD codes (e.g., GP *121*1101#, Banglalink *121*8*6#, Robi/Airtel *7#) so subscribers can block promotional SMS and telemarketing spam without disrupting OTP or banking alerts.',
      bn: 'বিটিআরসির নির্দেশনা অনুযায়ী বিজ্ঞাপনী এসএমএস ও স্প্যাম কল বন্ধ করতে গ্রাহকগণ বিনামূল্যে ডিএনডি (DND) সেবা চালু করতে পারেন (গ্রামীণফোনে *121*1101#, বাংলালিংকে *121*8*6#, রবি/এয়ারটেলে *7#)। ডিএনডি চালুর পরও স্প্যাম আসলে বিটিআরসি হেল্পলাইন ১০০-তে অভিযোগ করা যায়।',
    },
    caution: {
      en: 'Enabling DND stops marketing promos without blocking essential bank OTPs, emergency alerts, or transactional messages.',
      bn: 'ডিএনডি সেবা চালু করলে বিজ্ঞাপনী মেসেজ বন্ধ হলেও জরুরি ব্যাংকিং ওটিপি (OTP) ও নিরাপত্তা এসএমএস চালু থাকবে।',
    },
    modelDigest: {
      coreRuleBn: 'বিটিআরসি নির্দেশিকা: অপারেটরের বিনামূল্যে ডিএনডি (DND) USSD কোডে (GP *121*1101#, BL *121*8*6#, Robi *7#) বিজ্ঞাপনী স্প্যাম SMS বন্ধ করা যায়; না মানলে ১০০-তে অভিযোগ করুন।',
      coreRuleEn: 'BTRC Directive: Operators must offer free USSD Do Not Disturb (DND) opt-out for promotional spam SMS/calls without blocking bank OTPs; violations are actionable at BTRC 100.',
      appliesWhen: 'মোবাইল অপারেটরের বিরক্তিকর বিজ্ঞাপনী এসএমএস ও স্প্যাম কল কীভাবে বন্ধ করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত নম্বর থেকে হুমকি বা স্টকিং (টেলিযোগাযোগ আইন ধারা ৬৯ ও ৭০)।',
      forum: 'অপারেটর DND USSD / বিটিআরসি হেল্পলাইন ১০০',
    },
    relatedProvisions: ['btrc-harassment-helpline-100', 'telecom-59'],
  },
  {
    id: 'btrc-neir-imei-16161',
    actId: 'act_btrc_directives',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Directive 5 (NEIR)',
    effectiveDate: '2024-07-01',
    customUrl: 'https://btrc.gov.bd/',
    customLang: 'bn',
    customOriginalText: 'বিটিআরসির ন্যাশনাল ইকুইপমেন্ট আইডেন্টিটি রেজিস্টার (NEIR) নির্দেশনা অনুযায়ী অবৈধ, ক্লোনড বা চোরাই মোবাইল হ্যান্ডসেট নিয়ন্ত্রণে গ্রাহক কেনার পূর্বে SMS-এ "KYD <১৫ ডিজিটের IMEI নম্বর>" লিখে ১৬০০২ নম্বরে পাঠিয়ে অথবা *১৬১৬১# ডায়াল করে হ্যান্ডসেটের বৈধতা যাচাই করতে পারেন।',
    title: {
      en: 'NEIR Handset IMEI Verification (*16161# / SMS "KYD <IMEI>" to 16002) Against Cloned/Illegal Phones',
      bn: 'মোবাইল কেনার আগে NEIR-এ IMEI বৈধতা যাচাই (*১৬১৬১# বা ১৬০০২-তে KYD মেসেজ)',
    },
    keywords: [
      'btrc neir imei check 16002 16161 bangladesh', 'verify mobile phone imei legal btrc',
      'বিটিআরসি NEIR IMEI যাচাই *১৬১৬১#', 'মোবাইল ফোনের বৈধতা যাচাই ১৬০০২',
    ],
    plainExplanation: {
      en: 'Under BTRC’s National Equipment Identity Register (NEIR) guidelines, buyers can verify whether a mobile handset is legally imported/manufactured and not cloned before purchasing by dialing *#06# to find the 15-digit IMEI and sending SMS "KYD <15-digit IMEI>" to 16002 (or dialing *16161#).',
      bn: 'বিটিআরসির ন্যাশনাল ইকুইপমেন্ট আইডেন্টিটি রেজিস্টার (NEIR) নির্দেশনা অনুযায়ী মোবাইল কেনার আগে ফোনে *#06# ডায়াল করে ১৫ ডিজিটের IMEI নম্বর দেখে নিয়ে ১৬০০২ নম্বরে "KYD <১৫ ডিজিটের IMEI>" SMS পাঠিয়ে (অথবা *১৬১৬১# ডায়াল করে) হ্যান্ডসেটটি বৈধ না অবৈধ/ক্লোনড তা যাচাই করা যায়।',
    },
    caution: {
      en: 'Keep purchase receipts and the 15-digit IMEI safe; if a phone is stolen, report the IMEI in your Police GD (Penal Code s.379) — never confuse IMEI checks with stolen motorbikes/vehicles.',
      bn: 'ফোন কেনার রশিদ ও IMEI নম্বর সংরক্ষণ করুন; ফোন চুরি হলে থানায় জিডিতে IMEI উল্লেখ করুন (তবে এটি কেবল মোবাইল ফোনের জন্য, মোটরসাইকেল/গাড়ির জন্য নয়)।',
    },
    modelDigest: {
      coreRuleBn: 'বিটিআরসি NEIR নির্দেশিকা: মোবাইল কেনার আগে ১৬০০২-তে "KYD <15-digit IMEI>" মেসেজ দিয়ে বা *16161# ডায়াল করে হ্যান্ডসেটটির বৈধতা যাচাই করা যায়।',
      coreRuleEn: 'BTRC NEIR Directive: Verify mobile handset legality before purchase by texting "KYD <15-digit IMEI>" to 16002 or dialing *16161#.',
      appliesWhen: 'মোবাইল ফোন অফিসিয়াল/বৈধ কি না বা ক্লোন/অবৈধ কি না কীভাবে যাচাই করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'মোটরসাইকেল, গাড়ি বা নন-ফোন পণ্য চুরি, অথবা সিম সংখ্যা যাচাই (*16001#)।',
      forum: 'বিটিআরসি NEIR (১৬০০২ / *১৬১৬১#) / হেল্পলাইন ১০০',
    },
    relatedProvisions: ['btrc-sim-verification-16001', 'btrc-harassment-helpline-100'],
  },
];

// 1. Upsert Acts
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of updatedActs) actMap.set(a.id, a);
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// 2. Upsert Tier 13 provisions cleanly (updating stale/broken entries + adding new ones)
const provMap = new Map(existing.map((p) => [p.id, p]));
let addedCount = 0;
let updatedCount = 0;

for (const raw of rawProvisions) {
  const ext = raw.customUrl ? null : getExt(raw.id);
  const isUpdate = provMap.has(raw.id);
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
    effectiveDate: raw.effectiveDate || '2026-01-01',
    legalStatus: raw.legalStatus || 'active',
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

console.log(`Tier 13 applied: +${addedCount} new provisions, ${updatedCount} existing digital provisions verified/upgraded.`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
