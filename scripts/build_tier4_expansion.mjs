import fs from 'fs';
import path from 'path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier4_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const TODAY = '2026-12-03';

const newActs = [
  {
    id: 'act_evidence_1872',
    name: { en: 'The Evidence Act, 1872', bn: 'সাক্ষ্য আইন, ১৮৭২' },
    actNumber: 'Act I of 1872',
    year: 1872,
    categories: ['threats', 'rights', 'digital'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-24.html',
    legalStatus: 'active',
    notes: {
      en: 'Admissibility of evidence including the 2022 Digital Evidence amendments (Sections 45A, 65A, 65B, 85A), ban on proving police confessions (Sections 24–26), and burden of proof (Section 101).',
      bn: 'ফৌজদারি ও দেওয়ানি মামলায় সাক্ষ্যের গ্রহণযোগ্যতা: পুলিশের কাছে দেওয়া স্বীকারোক্তি অগ্রহণযোগ্য (ধারা ২৫-২৬) ও ২০২২ সালের ডিজিটাল সাক্ষ্য সংশোধনী (ধারা ৪৫ক, ৬৫ক, ৬৫খ, ৮৫ক)।',
    },
  },
  {
    id: 'act_cpc_1908',
    name: { en: 'The Code of Civil Procedure, 1908', bn: 'দেওয়ানি কার্যবিধি, ১৯০৮' },
    actNumber: 'Act V of 1908',
    year: 1908,
    categories: ['land', 'rights', 'family'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-86.html',
    legalStatus: 'active',
    notes: {
      en: 'Procedural backbone for civil courts in Bangladesh: jurisdiction (s.9), res judicata (s.11), 2-month notice against government/public officers (s.80), mandatory mediation with court-fee refund (s.89A), civil revision (s.115), and inherent powers (s.151).',
      bn: 'বাংলাদেশের দেওয়ানি আদালতের মূল কার্যবিধি: দেওয়ানি এখতিয়ার (ধারা ৯), রেস জুডিকাটা (ধারা ১১), সরকারের বিরুদ্ধে মামলায় ২ মাসের নোটিশ (ধারা ৮০), বাধ্যতামূলক মধ্যস্থতা ও কোর্ট ফি ফেরত (ধারা ৮৯ক), রিভিশন (ধারা ১১৫) ও অন্তর্নিহিত ক্ষমতা (ধারা ১৫১)।',
    },
  },
  {
    id: 'act_environment_1995',
    name: { en: 'Bangladesh Environment Conservation Act, 1995', bn: 'বাংলাদেশ পরিবেশ সংরক্ষণ আইন, ১৯৯৫' },
    actNumber: 'Act I of 1995',
    year: 1995,
    categories: ['rights', 'land', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-791.html',
    legalStatus: 'active',
    notes: {
      en: 'Regulates polythene shopping bags (s.6A), ban on cutting hills (s.6B) and filling wetlands/jaladhar (s.6E), environmental clearance for industries (s.12), DoE complaints (s.8), Environment Court compensation suits (s.17), and graded penalties (s.15).',
      bn: 'পলিথিন শপিং ব্যাগ নিষিদ্ধকরণ (ধারা ৬ক), পাহাড় কাটা (ধারা ৬খ) ও জলাধার ভরাট নিষিদ্ধকরণ (ধারা ৬ঙ), পরিবেশগত ছাড়পত্র (ধারা ১২), পরিবেশ আদালতে ক্ষতিপূরণ মামলা (ধারা ১৭) এবং দণ্ড (ধারা ১৫)।',
    },
  },
  {
    id: 'act_acc_2004',
    name: { en: 'Anti-Corruption Commission Act, 2004', bn: 'দুর্নীতি দমন কমিশন আইন, ২০০৪' },
    actNumber: 'Act V of 2004',
    year: 2004,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-914.html',
    legalStatus: 'active',
    notes: {
      en: 'Establishes Anti-Corruption Commission inquiry and prosecution powers (s.17), possession of disproportionate wealth beyond known income (s.27: 3–10 years imprisonment), CrPC Schedule II cognizance/bail rules (s.28A), whistleblower confidentiality (s.28B), and penalty for false complaints (s.28C).',
      bn: 'দুর্নীতি দমন কমিশনের অনুসন্ধান ও মামলা দায়ের ক্ষমতা (ধারা ১৭), জ্ঞাত আয় বহির্ভূত সম্পদ অর্জনের দণ্ড (ধারা ২৭), অভিযোগকারীর পরিচয় গোপন রাখা (ধারা ২৮খ) ও মিথ্যা অভিযোগের দণ্ড (ধারা ২৮গ)।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_evidence_1872: '1872-09-01',
  act_cpc_1908: '1909-01-01',
  act_environment_1995: '1995-06-01',
  act_acc_2004: '2004-05-09',
};

function getExt(key) {
  const item = extMap.get(key);
  if (!item || !item.text || item.text.length < 40) {
    throw new Error(`Missing or short extracted text for ${key}`);
  }
  return item;
}

const rawProvisions = [
  // ======================== 1. Evidence Act, 1872 ========================
  {
    id: 'evidence-24',
    actId: 'act_evidence_1872',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 24',
    title: {
      en: 'Confession Caused by Inducement, Threat or Promise is Irrelevant (Section 24)',
      bn: 'প্রলোভন, ভয়ভীতি বা প্রতিশ্রুতির মাধ্যমে আদায়কৃত স্বীকারোক্তি অগ্রহণযোগ্য (ধারা ২৪)',
    },
    keywords: [
      'evidence act section 24', 'forced confession', 'threat confession', 'inducement confession',
      'জোরপূর্বক স্বীকারোক্তি', 'ভয় দেখিয়ে স্বীকারোক্তি', 'জবানবন্দি অগ্রহণযোগ্য', 'সাক্ষ্য আইন ২৪',
    ],
    plainExplanation: {
      en: 'In criminal trials, any confession obtained through inducement, threat, or promise from a person in authority (police, magistrate, investigating officer) is irrelevant and cannot be used to convict the accused.',
      bn: 'ফৌজদারি মামলায় পুলিশ বা ক্ষমতাসীন ব্যক্তির ভয়ভীতি, হুমকি, নির্যাতন বা কোনো প্রলোভনের মাধ্যমে আসামির কাছ থেকে আদায় করা স্বীকারোক্তি আদালতে প্রমাণ হিসেবে গ্রহণযোগ্য নয়।',
    },
    caution: {
      en: 'Inform the Magistrate immediately during Section 164 CrPC appearance if threatened or tortured.',
      bn: 'ম্যাজিস্ট্রেটের সামনে (১৬৪ ধারায়) হাজির করা হলে পুলিশ ভয় বা নির্যাতন করেছে কি না তা স্পষ্ট জানান।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ২৪: প্রলোভন, ভয়ভীতি বা প্রতিশ্রুতির মাধ্যমে আদায় করা স্বীকারোক্তি ফৌজদারি মামলায় অগ্রহণযোগ্য।',
      coreRuleEn: 'Evidence Act s.24: Confession caused by inducement, threat, or promise by a person in authority is irrelevant in criminal trials.',
      appliesWhen: 'আসামির কাছ থেকে ভয় দেখিয়ে, নির্যাতন করে বা মিথ্যা আশ্বাস দিয়ে স্বীকারোক্তি নেওয়া হলে।',
      doesNotApplyWhen: 'ম্যাজিস্ট্রেটের সামনে স্বেচ্ছায় ও স্বাধীনভাবে ১৬৪ ধারায় প্রদত্ত জবানবন্দির ক্ষেত্রে।',
      forum: 'ম্যাজিস্ট্রেট / দায়রা আদালত (Magistrate / Sessions Court)',
    },
    relatedProvisions: ['evidence-25', 'evidence-26', 'crpc-167'],
  },
  {
    id: 'evidence-25',
    actId: 'act_evidence_1872',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 25',
    title: {
      en: 'Confession to Police Officer Not to Be Proved (Section 25)',
      bn: 'পুলিশের নিকট প্রদত্ত স্বীকারোক্তি আদালতে প্রমাণ করা যাবে না (ধারা ২৫)',
    },
    keywords: [
      'evidence act section 25', 'confession to police', 'police custody statement', 'thana confession',
      'পুলিশের কাছে স্বীকারোক্তি', 'থানায় জবানবন্দি', 'পুলিশি জবানবন্দি প্রমাণ', 'সাক্ষ্য আইন ২৫',
    ],
    plainExplanation: {
      en: 'No confession made directly to a police officer can be proved against an accused person in court, even if written at the police station or in a case diary.',
      bn: 'থানায় বা তদন্তের সময় পুলিশ অফিসারের কাছে আসামি কোনো অপরাধ স্বীকার করে থাকলেও, আদালতে তা আসামির বিরুদ্ধে প্রমাণ হিসেবে ব্যবহার করা যায় না। কেবল ম্যাজিস্ট্রেটের সামনে ১৬৪ ধারার স্বেচ্ছা জবানবন্দিই গ্রহণযোগ্য হতে পারে।',
    },
    caution: {
      en: 'Only a voluntary judicial confession before a Magistrate under Section 164 CrPC is admissible.',
      bn: 'পুলিশের কাছে কোনো কথা বললেও তা আদালতে দোষ প্রমাণের সাক্ষ্য নয়; ম্যাজিস্ট্রেটের সামনে স্বেচ্ছায় না বললে ১৬৪ জবানবন্দি দিতে কেউ বাধ্য নয়।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ২৫: পুলিশ অফিসারের নিকট প্রদত্ত কোনো স্বীকারোক্তি আসামির বিরুদ্ধে আদালতে প্রমাণ করা যাবে না।',
      coreRuleEn: 'Evidence Act s.25: No confession made to a police officer shall be proved against an accused person.',
      appliesWhen: 'থানায় বা তদন্তে পুলিশকে আসামি কোনো দোষ স্বীকার করলে বা পুলিশি স্বীকারোক্তি দেখিয়ে মামলা প্রমাণ করতে চাইলে।',
      doesNotApplyWhen: 'ম্যাজিস্ট্রেটের সরাসরি উপস্থিতিতে স্বেচ্ছায় প্রদত্ত ১৬৪ ধারার জবানবন্দি বা ধারা ২৭ অনুযায়ী উদ্ধারকৃত আলামত।',
      forum: 'ফৌজদারি আদালত (Criminal Courts)',
    },
    relatedProvisions: ['evidence-24', 'evidence-26', 'crpc-54'],
  },
  {
    id: 'evidence-26',
    actId: 'act_evidence_1872',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 26',
    title: {
      en: 'Confession in Police Custody Inadmissible Unless Before Magistrate (Section 26)',
      bn: 'পুলিশ হেফাজতে প্রদত্ত স্বীকারোক্তি ম্যাজিস্ট্রেটের উপস্থিতি ছাড়া অগ্রহণযোগ্য (ধারা ২৬)',
    },
    keywords: [
      'evidence act section 26', 'police custody confession', 'remand confession', 'magistrate presence',
      'পুলিশ হেফাজতে স্বীকারোক্তি', 'রিমান্ডে স্বীকারোক্তি', 'ম্যাজিস্ট্রেট উপস্থিতি', 'সাক্ষ্য আইন ২৬',
    ],
    plainExplanation: {
      en: 'While in police custody or remand, a confession made to anyone cannot be proved against the accused unless made in the immediate presence of a Magistrate.',
      bn: 'পুলিশ হেফাজতে বা রিমান্ডে থাকা অবস্থায় আসামি অন্য কোনো ব্যক্তির কাছেও দোষ স্বীকার করলে তা আদালতে প্রমাণ হিসেবে গ্রহণযোগ্য হবে না—যদি না তা সরাসরি কোনো ম্যাজিস্ট্রেটের তাৎক্ষণিক উপস্থিতিতে ঘটে।',
    },
    caution: {
      en: 'Note that village heads (unless exercising CrPC Magistrate powers) do not qualify as Magistrates under Section 26.',
      bn: 'রিমান্ডে বা পুলিশ পাহারায় থাকাকালে কোনো ব্যক্তি বা মিডিয়ার সামনে আদায়কৃত স্বীকারোক্তি ধারা ২৬ অনুযায়ী অকার্যকর।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ২৬: পুলিশ হেফাজতে থাকা অবস্থায় ম্যাজিস্ট্রেটের তাৎক্ষণিক উপস্থিতি ছাড়া কোনো স্বীকারোক্তি প্রমাণযোগ্য নয়।',
      coreRuleEn: 'Evidence Act s.26: Confession in police custody cannot be proved unless made in immediate presence of a Magistrate.',
      appliesWhen: 'আসামি পুলিশ হেফাজত বা রিমান্ডে থাকাকালে কোনো স্বীকারোক্তি দিলে।',
      doesNotApplyWhen: 'ম্যাজিস্ট্রেটের তাৎক্ষণিক উপস্থিতিতে স্বেচ্ছা জবানবন্দি হলে।',
      forum: 'ফৌজদারি আদালত (Criminal Courts)',
    },
    relatedProvisions: ['evidence-25', 'crpc-167'],
  },
  {
    id: 'evidence-45a',
    actId: 'act_evidence_1872',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 45A',
    title: {
      en: 'Expert Opinion on Physical or Forensic Evidence (Section 45A)',
      bn: 'ভৌত বা ফরেনসিক সাক্ষ্যের ওপর বিশেষজ্ঞ মতামত (ধারা ৪৫ক)',
    },
    keywords: [
      'evidence act 45a', 'forensic expert report', 'digital forensic opinion', 'dna voice forensic',
      'ফরেনসিক রিপোর্ট', 'ডিজিটাল ফরেনসিক', 'ভয়েস ম্যাচিং', 'সাক্ষ্য আইন ৪৫ক',
    ],
    plainExplanation: {
      en: 'Inserted in 2022: physical or digital forensic expert reports (CID forensic, DNA, audio/video authentication) must be addressed to the Court and copies supplied to all parties before the expert testifies.',
      bn: '২০২২ সালের সংশোধনী অনুযায়ী, ডিজিটাল বা ভৌত ফরেনসিক বিশেষজ্ঞের রিপোর্ট আদালতের উদ্দেশ্যে প্রদত্ত হতে হবে এবং সাক্ষ্য দেওয়ার আগে সব পক্ষকে রিপোর্টের কপি সরবরাহ করতে হবে।',
    },
    caution: {
      en: 'Request Court-ordered forensic verification (CID Forensic Lab) if audio/video or screenshots are suspected of deepfake/tampering.',
      bn: 'ভুয়া অডিও, ভিডিও বা ডকুমেন্ট সন্দেহ হলে সিআইডি ফরেনসিক ল্যাবে পরীক্ষার জন্য আদালতে আবেদন করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ৪৫ক (২০২২): ফরেনসিক বা ডিজিটাল বিশেষজ্ঞ রিপোর্ট আদালতের বরাবরে দিতে হবে এবং সব পক্ষকে কপি সরবরাহ বাধ্যতামূলক।',
      coreRuleEn: 'Evidence Act s.45A (2022): Physical/forensic expert reports must be addressed to the Court with copies given to all parties.',
      appliesWhen: 'মামলায় ডিজিটাল ফরেনসিক, ভয়েস, ভিডিও বা ডিএনএ বিশেষজ্ঞের রিপোর্ট দাখিল হলে।',
      doesNotApplyWhen: 'সাধারণ মৌখিক সাক্ষ্য বা বিশেষজ্ঞবিহীন প্রত্যক্ষদর্শী সাক্ষ্যে।',
      forum: 'বিচারিক আদালত / সিআইডি ফরেনসিক ল্যাব (Trial Court)',
    },
    relatedProvisions: ['evidence-65b', 'evidence-85a'],
  },
  {
    id: 'evidence-65a',
    actId: 'act_evidence_1872',
    categories: ['digital', 'threats', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 65A',
    title: {
      en: 'Special Provisions Relating to Digital Records (Section 65A)',
      bn: 'ডিজিটাল রেকর্ড সংক্রান্ত সাক্ষ্যের বিশেষ বিধান (ধারা ৬৫ক)',
    },
    keywords: [
      'evidence act 65a', 'digital record evidence', 'electronic evidence bangladesh',
      'ডিজিটাল প্রমাণ', 'ইলেকট্রনিক সাক্ষ্য', 'সাক্ষ্য আইন ৬৫ক',
    ],
    plainExplanation: {
      en: 'Under Section 65A (inserted by Evidence Amendment Act 2022), contents of digital records—such as WhatsApp chats, call recordings, emails, CCTV footage, or MFS logs—may be proved in court by following Section 65B.',
      bn: '২০২২ সালের সংশোধনীতে যুক্ত ধারা ৬৫ক অনুযায়ী, হোয়াটসঅ্যাপ চ্যাট, কল রেকর্ড, ইমেইল, সিসিটিভি ফুটেজ বা এমএফএস লেনদেনের মতো ডিজিটাল রেকর্ড ধারা ৬৫খ-এর শর্ত মেনে আদালতে প্রমাণ করা যায়।',
    },
    caution: {
      en: 'Preserve the original phone/computer/CCTV DVR and follow Section 65B certification.',
      bn: 'স্ক্রিনশট বা কল রেকর্ড সংরক্ষণ করে মূল ডিভাইস অক্ষত রাখুন এবং ধারা ৬৫খ মেনে দাখিল করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ৬৫ক (২০২২): ডিজিটাল রেকর্ডের বিষয়বস্তু ধারা ৬৫খ-এর শর্ত সাপেক্ষে আদালতে সাক্ষ্য হিসেবে প্রমাণ করা যাবে।',
      coreRuleEn: 'Evidence Act s.65A (2022): Contents of digital records may be proved in accordance with Section 65B.',
      appliesWhen: 'আদালতে মোবাইল স্ক্রিনশট, চ্যাট, কল রেকর্ড, সিসিটিভি বা কম্পিউটার আউটপুট প্রমাণ হিসেবে দিতে চাইলে।',
      doesNotApplyWhen: 'কাগজের মূল স্বাক্ষরিত দলিলের ক্ষেত্রে।',
      forum: 'দেওয়ানি, ফৌজদারি ও সাইবার ট্রাইব্যুনাল (All Trial Courts)',
    },
    relatedProvisions: ['evidence-65b', 'evidence-45a'],
  },
  {
    id: 'evidence-65b',
    actId: 'act_evidence_1872',
    categories: ['digital', 'threats', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 65B',
    title: {
      en: 'Admissibility of Digital Records: Screenshots, Call Recordings & CCTV (Section 65B)',
      bn: 'ডিজিটাল রেকর্ড (স্ক্রিনশট, কল রেকর্ড, সিসিটিভি) আদালতে গ্রহণযোগ্যতা (ধারা ৬৫খ)',
    },
    keywords: [
      'evidence act 65b', 'whatsapp screenshot court', 'call recording admissible', 'cctv evidence', 'digital record certificate',
      'হোয়াটসঅ্যাপ স্ক্রিনশট প্রমাণ', 'কল রেকর্ড আদালতে গ্রহণযোগ্য', 'সিসিটিভি ফুটেজ প্রমাণ', 'ডিজিটাল সাক্ষ্য ৬৫খ', 'সার্টিফিকেট ৬৫খ',
    ],
    plainExplanation: {
      en: 'Section 65B makes printed or copied digital outputs (WhatsApp/Messenger screenshots, call recordings, emails, CCTV footage, bank/bKash statements on paper/CD/USB) admissible without producing the original server/computer, provided the 4 reliability conditions in s.65B(2) and a signed certificate under s.65B(4) identifying the device and proper working order are submitted.',
      bn: 'ধারা ৬৫খ অনুযায়ী হোয়াটসঅ্যাপ/মেসেঞ্জার স্ক্রিনশট, কল রেকর্ড, ইমেইল, সিসিটিভি ভিডিও বা বিকাশ স্টেটমেন্টের প্রিন্ট বা সিডি/পেনড্রাইভ কপি মূল সার্ভার ছাড়াই আদালতে দালিলিক সাক্ষ্য হিসেবে গৃহীত হবে—যদি ৬৫খ(২)-এর ৪টি শর্ত পূরণ করে ডিভাইস পরিচালনাকারী দায়িত্বশীল ব্যক্তির স্বাক্ষরিত ৬৫খ(৪) সার্টিফিকেট দাখিল করা হয়।',
    },
    caution: {
      en: 'Never alter, crop, or tamper with screenshots/recordings; keep original device intact and submit a signed Section 65B(4) certificate.',
      bn: 'মূল ফোন, চ্যাট বা সিসিটিভি ডিস্ক মুছে ফেলবেন না বা এডিট করবেন না; প্রিন্ট/পেনড্রাইভের সাথে অবশ্যই স্বাক্ষরিত ধারা ৬৫খ(৪) সার্টিফিকেট দেবেন।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ৬৫খ: ৬৫খ(২)-এর ৪ শর্ত পূরণ ও ৬৫খ(৪) অনুযায়ী ডিভাইস পরিচালনাকারীর স্বাক্ষরিত সার্টিফিকেট দিলে স্ক্রিনশট, কল রেকর্ড, সিসিটিভি ও কম্পিউটার আউটপুট দালিলিক সাক্ষ্য হিসেবে আদালতে গৃহীত হয়।',
      coreRuleEn: 'Evidence Act s.65B: Printed/copied digital records (chats, recordings, CCTV, logs) are admissible without original server if s.65B(2) conditions and signed s.65B(4) certificate are met.',
      appliesWhen: 'হোয়াটসঅ্যাপ স্ক্রিনশট, কল রেকর্ড, ইমেইল বা সিসিটিভি ফুটেজ মামলায় প্রমাণ হিসেবে জমা দিতে চাইলে।',
      doesNotApplyWhen: 'এডিট বা টেম্পারিং করে বানানো ভুয়া ডিজিটাল ফাইলের ক্ষেত্রে।',
      forum: 'দেওয়ানি / ফৌজদারি আদালত / সাইবার ট্রাইব্যুনাল (Trial Court)',
    },
    relatedProvisions: ['evidence-65a', 'evidence-45a', 'evidence-85a'],
  },
  {
    id: 'evidence-85a',
    actId: 'act_evidence_1872',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 85A',
    title: {
      en: 'Presumption as to Agreements in Digital Forms (Section 85A)',
      bn: 'ডিজিটাল স্বাক্ষরযুক্ত চুক্তির বৈধতা অনুমান (ধারা ৮৫ক)',
    },
    keywords: [
      'evidence act 85a', 'digital signature agreement', 'e-contract validity',
      'ডিজিটাল চুক্তি', 'ই-চুক্তি', 'ডিজিটাল স্বাক্ষর প্রমাণ', 'সাক্ষ্য আইন ৮৫ক',
    ],
    plainExplanation: {
      en: 'Under Section 85A (2022 amendment), the Court presumes that any digital record purporting to be an agreement containing the digital signatures of the parties was concluded by affixing those digital signatures.',
      bn: 'ধারা ৮৫ক (২০২২ সংশোধনী) অনুযায়ী, উভয় পক্ষের ডিজিটাল স্বাক্ষরযুক্ত কোনো ডিজিটাল চুক্তিপত্র আদালতে উপস্থাপিত হলে আদালত ধরে নেবে যে পক্ষদ্বয়ের ডিজিটাল স্বাক্ষরের মাধ্যমেই ওই চুক্তি সম্পাদিত হয়েছে।',
    },
    caution: {
      en: 'Use verified digital signatures and preserve execution audit logs alongside s.65B certification.',
      bn: 'অনলাইন চুক্তিতে যাচাইকৃত ডিজিটাল স্বাক্ষর ও অডিট লগ সংরক্ষণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ৮৫ক: পক্ষদ্বয়ের ডিজিটাল স্বাক্ষরযুক্ত ডিজিটাল চুক্তি যথাযথভাবে সম্পাদিত হয়েছে বলে আদালত অনুমান করবে।',
      coreRuleEn: 'Evidence Act s.85A: The Court shall presume a digital agreement bearing parties’ digital signatures was concluded by affixing them.',
      appliesWhen: 'অনলাইন বা ডিজিটাল স্বাক্ষরযুক্ত চুক্তির বৈধতা প্রমাণ করতে হলে।',
      doesNotApplyWhen: 'সাধারণ আনসাইনড বা জালিয়াতি প্রমাণিত ফাইলের ক্ষেত্রে।',
      forum: 'দেওয়ানি / বাণিজ্যিক আদালত (Civil Court)',
    },
    relatedProvisions: ['evidence-65b', 'contract-10'],
  },
  {
    id: 'evidence-101',
    actId: 'act_evidence_1872',
    categories: ['threats', 'rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 101',
    title: {
      en: 'Burden of Proof: Who Asserts Must Prove (Section 101)',
      bn: 'প্রমাণের দায়ভার: যে দাবি করবে তাকেই প্রমাণ করতে হবে (ধারা ১০১)',
    },
    keywords: [
      'evidence act 101', 'burden of proof', 'onus of proof', 'prosecution burden',
      'প্রমাণের দায়ভার', 'অভিযোগ প্রমাণের দায়িত্ব', 'সাক্ষ্য আইন ১০১',
    ],
    plainExplanation: {
      en: 'Whoever asks a Court to give judgment on any legal right or liability depending on facts they assert (e.g., prosecution accusing someone of a crime or plaintiff claiming land title) bears the burden of proving those facts exist.',
      bn: 'যে ব্যক্তি কোনো আইনি অধিকার বা দায় প্রতিষ্ঠার জন্য আদালতে কোনো ঘটনা দাবি করেন (যেমন: বাদী জমির মালিকানা দাবি করলে বা রাষ্ট্রপক্ষ অপরাধের অভিযোগ আনলে), সেই ঘটনা প্রমাণের প্রাথমিক দায়িত্ব ওই দাবি উত্থাপনকারীর ওপরই বর্তায়।',
    },
    caution: {
      en: 'Collect documents, witness statements, and certified digital records before initiating a suit or criminal complaint.',
      bn: 'মামলা দায়েরের আগে দলিল, সাক্ষী ও ডিজিটাল প্রমাণ গুছিয়ে রাখুন, কারণ দাবি প্রমাণের প্রাথমিক দায় বাদীর।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ১০১: যে ব্যক্তি আদালতে কোনো ঘটনা বা অধিকারের ভিত্তি দাবি করে, সেই ঘটনা প্রমাণের দায়ভার তার ওপর বর্তায়।',
      coreRuleEn: 'Evidence Act s.101: Whoever desires judgment dependent on facts they assert must prove that those facts exist.',
      appliesWhen: 'দেওয়ানি বা ফৌজদারি মামলায় কোন পক্ষকে কী প্রমাণ করতে হবে তা নির্ধারণে।',
      doesNotApplyWhen: 'আইন দ্বারা উল্টো অনুমান নির্ধারিত বিশেষ অপরাধে (যেমন দুদক আইন ধারা ২৭)।',
      forum: 'সকল দেওয়ানি ও ফৌজদারি আদালত (All Courts)',
    },
    relatedProvisions: ['evidence-65b', 'acc-27'],
  },

  // ======================== 2. Code of Civil Procedure, 1908 ========================
  {
    id: 'cpc-9',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 9',
    title: {
      en: 'Civil Courts Have Jurisdiction to Try All Civil Suits Unless Barred (Section 9)',
      bn: 'নিষিদ্ধ না হলে সকল দেওয়ানি মামলার বিচারের এখতিয়ার দেওয়ানি আদালতের (ধারা ৯)',
    },
    keywords: [
      'cpc section 9', 'civil court jurisdiction', 'title suit civil court',
      'দেওয়ানি আদালতের এখতিয়ার', 'দেওয়ানি মামলা কোথায়', 'স্বত্ব ও সম্পত্তি মামলা', 'দেওয়ানি কার্যবিধি ৯',
    ],
    plainExplanation: {
      en: 'Civil courts have jurisdiction to try all suits of a civil nature (property title, contracts, inheritance shares, injunctions, office rights) unless cognizance is expressly or impliedly barred by another special law.',
      bn: 'অন্য কোনো বিশেষ আইনে স্পষ্টভাবে বা পরোক্ষভাবে নিষিদ্ধ না থাকলে, জমি-জমা, চুক্তি, অংশীদারিত্ব বা নাগরিক অধিকার সংক্রান্ত যেকোনো দেওয়ানি প্রকৃতির মামলা বিচারের পূর্ণ এখতিয়ার দেওয়ানি আদালতের রয়েছে।',
    },
    caution: {
      en: 'Ensure the claim does not fall under an exclusive special forum (e.g., Family Court, Artha Rin Adalat, Administrative Tribunal).',
      bn: 'বিষয়বস্তুর মূল্যমান ও স্থানীয় এখতিয়ার অনুযায়ী সহকারী জজ বা যুগ্ম জেলা জজ আদালতে দেওয়ানি মামলা দায়ের করুন।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৯: বিশেষ আইনে বারিত না হলে সম্পত্তি বা অধিকার সংক্রান্ত সকল দেওয়ানি মামলার বিচার করার এখতিয়ার দেওয়ানি আদালতের আছে।',
      coreRuleEn: 'CPC s.9: Civil Courts have jurisdiction to try all suits of a civil nature unless expressly or impliedly barred by law.',
      appliesWhen: 'কোন বিরোধ দেওয়ানি আদালতে দায়ের করা যাবে কি না তা নির্ধারণে।',
      doesNotApplyWhen: 'পারিবারিক আদালত বা প্রশাসনিক ট্রাইব্যুনালের মতো বিশেষ একচেটিয়া আইনে বারিত বিষয়ে।',
      forum: 'সহকারী জজ / যুগ্ম জেলা জজ আদালত (Civil Courts)',
    },
    relatedProvisions: ['cpc-11', 'cpc-89a', 'sra-8'],
  },
  {
    id: 'cpc-11',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 11',
    title: {
      en: 'Res Judicata: No Re-Litigation of Finally Decided Civil Suits (Section 11)',
      bn: 'রেস জুডিকাটা: চূড়ান্ত নিষ্পত্তিকৃত বিষয়ে পুনরায় দেওয়ানি মামলা বারিত (ধারা ১১)',
    },
    keywords: [
      'cpc section 11', 'res judicata', 'same matter second suit', 'double civil suit',
      'একই বিষয়ে দুইবার মামলা', 'দোবারা দোষ দেওয়ানি', 'রেস জুডিকাটা', 'দেওয়ানি কার্যবিধি ১১',
    ],
    plainExplanation: {
      en: 'Once a competent civil court has heard and finally decided an issue directly between the same parties (or their predecessors) under the same title, neither party can file another civil suit over that same issue.',
      bn: 'উপযুক্ত দেওয়ানি আদালত একই পক্ষদ্বয় (বা তাদের পূর্বসূরি) ও একই স্বত্বের মধ্যে কোনো মূল বিষয় শুনানি শেষে চূড়ান্তভাবে নিষ্পত্তি করে দিলে, ওই একই বিষয়ে আবার নতুন দেওয়ানি মামলা দায়ের করা আইনত বারিত (রেস জুডিকাটা)।',
    },
    caution: {
      en: 'Submit certified copies of the earlier plaint, written statement, and final decree to invoke Res Judicata.',
      bn: 'আগে নিষ্পত্তি হওয়া একই বিষয়ে প্রতিপক্ষ আবার মামলা করলে পূর্বের রায় ও ডিক্রির জাবেদা নকলসহ ধারা ১১ অনুযায়ী খারিজের আবেদন করুন।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১১ (রেস জুডিকাটা): একই পক্ষদের মধ্যে উপযুক্ত আদালতে চূড়ান্ত নিষ্পত্তিকৃত বিষয়ে নতুন করে আরেকটি দেওয়ানি মামলা করা যায় না।',
      coreRuleEn: 'CPC s.11 (Res Judicata): No court shall try a civil suit/issue already heard and finally decided between the same parties by a competent court.',
      appliesWhen: 'চূড়ান্ত ডিক্রি হওয়ার পরও একই জমি বা বিষয়ে আবার নতুন দেওয়ানি মামলা দায়ের হলে।',
      doesNotApplyWhen: 'পূর্বে গুণাগুণ বিচার না হয়ে মামলা কেবল টেকনিক্যাল কারণে খারিজ হলে বা আপিল বিচারাধীন থাকলে।',
      forum: 'দেওয়ানি আদালত (Civil Courts)',
    },
    relatedProvisions: ['cpc-9', 'cpc-151'],
  },
  {
    id: 'cpc-80',
    actId: 'act_cpc_1908',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 80',
    title: {
      en: 'Two Months Written Notice Before Suing Government or Public Officer (Section 80)',
      bn: 'সরকার বা সরকারি কর্মকর্তার বিরুদ্ধে দেওয়ানি মামলায় ২ মাসের নোটিশ (ধারা ৮০)',
    },
    keywords: [
      'cpc section 80', 'notice to government', 'sue dc ac land', '2 months notice government',
      'সরকারের বিরুদ্ধে মামলা নোটিশ', '২ মাসের নোটিশ', 'সরকারি কর্মকর্তার বিরুদ্ধে দেওয়ানি মামলা', 'দেওয়ানি কার্যবিধি ৮০',
    ],
    plainExplanation: {
      en: 'Before filing a civil suit against the Government or a public officer for an official act, the plaintiff should deliver a 2-month written notice (to the Secretary or District Collector / Railway GM / officer) stating cause of action, address, and relief. Filing without notice forfeits suit costs if Government settles within 2 months and gives the Government at least 3 months to file its written statement.',
      bn: 'সরকার বা কোনো সরকারি কর্মকর্তার দাপ্তরিক কাজের বিরুদ্ধে দেওয়ানি মামলা দায়েরের ২ মাস পূর্বে লিখিত নোটিশ (সচিব বা জেলা কালেক্টর / রেলওয়ের জিএম বরাবর) দিতে হয়। ২ মাসের নোটিশ ছাড়া মামলা করলে এবং সরকার ২ মাসের মধ্যে দাবি মেনে নিলে বাদী মামলার খরচ পাবেন না, এবং সরকার জবাব দাখিলে অন্তত ৩ মাস সময় পাবে।',
    },
    caution: {
      en: 'Note that under Section 80(2) a suit can be filed urgently without notice, but costs are forfeited if settled within 2 months and >=3 months written-statement time applies.',
      bn: 'ডিসি, এসি ল্যান্ড বা কোনো সরকারি দপ্তরের বিরুদ্ধে দেওয়ানি মামলা করার অন্তত ২ মাস আগে ধারা ৮০-এর লিখিত নোটিশ দিন ও আর্জিতে তা উল্লেখ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৮০: সরকার বা সরকারি কর্মকর্তার বিরুদ্ধে দেওয়ানি মামলায় ২ মাসের লিখিত নোটিশ দিতে হয়; নোটিশ ছাড়া মামলায় খরচের সুবিধা থাকে না ও সরকার জবাবে অন্তত ৩ মাস পায়।',
      coreRuleEn: 'CPC s.80: 2-month written notice before suing Government/public officer; without notice, plaintiff forfeits costs if settled in 2 months and Government gets >=3 months for written statement.',
      appliesWhen: 'সরকার, ডিসি বা সরকারি কর্মকর্তার দাপ্তরিক সিদ্ধান্তের বিরুদ্ধে দেওয়ানি মামলা করতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত পক্ষের মধ্যকার দেওয়ানি মামলা বা হাইকোর্টে রিট আবেদন (অনুচ্ছেদ ১০২)।',
      forum: 'দেওয়ানি আদালত (সচিব / জেলা কালেক্টর বরাবর নোটিশসহ)',
    },
    relatedProvisions: ['cpc-9', 'constitution-102-2'],
  },
  {
    id: 'cpc-89a',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights', 'family'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 89A',
    title: {
      en: 'Mandatory Mediation in Civil Suits & 60-Day Court-Fee Refund (Section 89A)',
      bn: 'দেওয়ানি মামলায় বাধ্যতামূলক মধ্যস্থতা (আপস) ও ৬০ দিনে কোর্ট ফি ফেরত (ধারা ৮৯ক)',
    },
    keywords: [
      'cpc 89a', 'civil mediation', 'adr bangladesh court', 'court fee refund mediation',
      'দেওয়ানি মামলায় মধ্যস্থতা', 'আদালতের বাইরে আপস', 'কোর্ট ফি ফেরত', 'লিগ্যাল এইড অফিসার মধ্যস্থতা', 'দেওয়ানি কার্যবিধি ৮৯ক',
    ],
    plainExplanation: {
      en: 'Except in Artha Rin Adalat suits, after written statements are filed, the Civil Court MUST adjourn hearing and refer the dispute for confidential mediation (free via Legal Aid Officer, court, or panel mediator). Parties appoint a mediator within 10 days (else Court appoints within 7 days); mediation concludes within 60 days (+max 30 days extension). If compromised, the Court passes a decree within 7 days, NO appeal or revision lies, and parties get a court-fee refund within 60 days.',
      bn: 'অর্থঋণ মামলা ছাড়া সব দেওয়ানি মামলায় জবাব দাখিলের পর আদালত অবশ্যই মামলাটি গোপনীয় মধ্যস্থতায় (বিনা খরচে লিগ্যাল এইড অফিসারের মাধ্যমে, আদালতের বা প্যানেল মধ্যস্থতাকারীর মাধ্যমে) পাঠাবেন। ১০ দিনের মধ্যে মধ্যস্থতাকারী নিয়োগ ও ৬০ দিনে (+সর্বোচ্চ ৩০ দিন) মধ্যস্থতা শেষ করতে হয়। আপস হলে ৭ দিনের মধ্যে ডিক্রি হয়, আপিল/রিভিশন চলে না এবং ৬০ দিনের মধ্যে কোর্ট ফি ফেরত পাওয়া যায়।',
    },
    caution: {
      en: 'All statements made in Section 89A mediation are strictly confidential and privileged and cannot be used as evidence if trial resumes.',
      bn: 'ধারা ৮৯ক অনুযায়ী মধ্যস্থতা ব্যর্থ হলে সেখানে বলা কোনো কথা পরবর্তী বিচারে সাক্ষ্য হিসেবে ব্যবহার করা যায় না; আপস হলে কোর্ট ফি ফেরত পাবেন।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৮৯ক: অর্থঋণ ছাড়া দেওয়ানি মামলায় জবাবের পর মধ্যস্থতা বাধ্যতামূলক (লিগ্যাল এইড অফিসারে বিনা ফিতে)। ১০ দিনে নিয়োগ ও ৬০ দিনে (+৩০ দিন) নিষ্পত্তি; আপসে ৭ দিনে ডিক্রি, আপিল নেই ও ৬০ দিনে কোর্ট ফি ফেরত।',
      coreRuleEn: 'CPC s.89A: Mandatory confidential mediation after written statement (free via Legal Aid Officer). 10d appoint, 60d (+30d) settle; decree in 7d, no appeal, court-fee refund in 60d.',
      appliesWhen: 'দেওয়ানি বা জমিজমার মামলায় দ্রুত আপস ও কোর্ট ফি ফেরত চাইলে।',
      doesNotApplyWhen: 'অর্থঋণ আদালত আইন, ২০০৩-এর আওতাধীন ব্যাংক ঋণ মামলায়।',
      forum: 'দেওয়ানি আদালত / জেলা লিগ্যাল এইড অফিসার',
    },
    relatedProvisions: ['cpc-9', 'legal-aid-16'],
  },
  {
    id: 'cpc-115',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 115',
    title: {
      en: 'Civil Revision Against Unappealable Decree or Order for Error of Law (Section 115)',
      bn: 'আইনগত ত্রুটিযুক্ত আদেশ বা ডিক্রির বিরুদ্ধে দেওয়ানি রিভিশন (ধারা ১১৫)',
    },
    keywords: [
      'cpc section 115', 'civil revision', 'high court civil revision', 'district judge revision',
      'দেওয়ানি রিভিশন', 'মামলায় ভুল আদেশ', 'উচ্চ আদালতে রিভিশন', 'দেওয়ানি কার্যবিধি ১১৫',
    ],
    plainExplanation: {
      en: 'Where no appeal lies against a decree or order and the lower civil court committed an error of law causing failure of justice, the High Court Division (against District/Additional District Judge decrees/orders or subordinate judge decrees) or the District Judge (against unappealable orders of Joint/Senior/Assistant Judges) may revise the decision. Against a District Judge revision order under s.115(2), High Court revision lies only with leave on an important question of law under s.115(4).',
      bn: 'কোনো দেওয়ানি আদেশ বা ডিক্রির বিরুদ্ধে আপিলের সুযোগ না থাকলে এবং নিম্ন আদালত আইনগত ভুল করে ন্যায়বিচার ব্যাহত করলে: জেলা বা অতিরিক্ত জেলা জজের ডিক্রি/আদেশ বা অধস্তন আদালতের ডিক্রির বিরুদ্ধে হাইকোর্টে এবং অধস্তন জজের আপিল-অযোগ্য আদেশের বিরুদ্ধে জেলা জজ আদালতে ধারা ১১৫ অনুযায়ী রিভিশন করা যায়।',
    },
    caution: {
      en: 'Check carefully whether an order is appealable under s.104 / Order XLIII before filing revision under Section 115.',
      bn: 'রিভিশন করার আগে নিশ্চিত হোন যে উক্ত আদেশ বা ডিক্রির বিরুদ্ধে সাধারণ আপিল চলে কি না; আপিল চললে রিভিশন রক্ষণীয় নয়।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১১৫: আপিল-অযোগ্য দেওয়ানি আদেশ বা ডিক্রিতে আইনগত ত্রুটি হয়ে ন্যায়বিচার ব্যর্থ হলে জেলা জজ (অধস্তন জজের আদেশে) বা হাইকোর্ট বিভাগে রিভিশন করা যায়।',
      coreRuleEn: 'CPC s.115: Unappealable civil decrees/orders suffering an error of law causing failure of justice may be revised by High Court Division (s.115(1)/leave s.115(4)) or District Judge (s.115(2)).',
      appliesWhen: 'অন্তর্বর্তীকালীন বা আপিল-অযোগ্য দেওয়ানি আদেশে আদালত আইনি ভুল করলে।',
      doesNotApplyWhen: 'যে আদেশ বা ডিক্রির বিরুদ্ধে সরাসরি আপিলের বিধান রয়েছে বা ৮৯ক আপস ডিক্রিতে।',
      forum: 'জেলা জজ আদালত / হাইকোর্ট বিভাগ (District Judge / High Court Division)',
    },
    relatedProvisions: ['cpc-9', 'cpc-151'],
  },
  {
    id: 'cpc-151',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 151',
    title: {
      en: 'Saving of Inherent Powers of Civil Court (Section 151)',
      bn: 'ন্যায়বিচার ও প্রক্রিয়ার অপব্যবহার রোধে দেওয়ানি আদালতের অন্তর্নিহিত ক্ষমতা (ধারা ১৫১)',
    },
    keywords: [
      'cpc section 151', 'inherent power civil court', 'prevent abuse of process',
      'আদালতের অন্তর্নিহিত ক্ষমতা', 'হয়রানি মামলা প্রতিরোধ', 'দেওয়ানি কার্যবিধি ১৫১',
    ],
    plainExplanation: {
      en: 'Nothing in the Code limits the inherent power of the Court to make orders necessary for the ends of justice or to prevent abuse of the process of the Court when no express provision exists.',
      bn: 'দেওয়ানি কার্যবিধিতে নির্দিষ্ট ধারা না থাকলেও ন্যায়বিচার প্রতিষ্ঠা এবং আদালতের প্রক্রিয়ার অপব্যবহার রোধের জন্য দেওয়ানি আদালত ধারা ১৫১-এর অন্তর্নিহিত ক্ষমতায় প্রয়োজনীয় যেকোনো আদেশ দিতে পারেন।',
    },
    caution: {
      en: 'Inherent power under Section 151 cannot override an express statutory bar or specific CPC rule.',
      bn: 'আইনে সুনির্দিষ্ট বিকল্প ধারা বা বারণ থাকলে ধারা ১৫১ প্রয়োগ করা যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১৫১: ন্যায়বিচার নিশ্চিত করতে ও আদালতের প্রক্রিয়ার অপব্যবহার রোধ করতে প্রয়োজনীয় আদেশ দেওয়ার অন্তর্নিহিত ক্ষমতা দেওয়ানি আদালতের রয়েছে।',
      coreRuleEn: 'CPC s.151: Courts retain inherent power to make orders necessary for ends of justice or to prevent abuse of process.',
      appliesWhen: 'সুনির্দিষ্ট ধারা না থাকা অবস্থায় ন্যায়বিচার রক্ষা বা অপব্যবহার থামাতে হলে।',
      doesNotApplyWhen: 'আইনে ইতিমধ্যেই সুনির্দিষ্ট বিকল্প ধারা বা বারণ বিদ্যমান থাকলে।',
      forum: 'দেওয়ানি আদালত (Civil Courts)',
    },
    relatedProvisions: ['cpc-9', 'cpc-11'],
  },

  // ======================== 3. Environment Conservation Act, 1995 ========================
  {
    id: 'env-6a',
    actId: 'act_environment_1995',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 6A',
    title: {
      en: 'Restriction on Polythene Shopping Bags & Harmful Articles (Section 6A)',
      bn: 'পলিথিন শপিং ব্যাগ ও ক্ষতিকর সামগ্রী উৎপাদন ও বিক্রয়ে নিষেধাজ্ঞা (ধারা ৬ক)',
    },
    keywords: [
      'polythene ban bangladesh', 'polythene shopping bag law', 'environment act 6a',
      'পলিথিন ব্যাগ নিষিদ্ধ', 'পলিথিন উৎপাদন বিক্রয় আইন', 'পলিথিন ব্যবহার দণ্ড', 'পরিবেশ আইন ৬ক',
    ],
    plainExplanation: {
      en: 'Authorizes the Government by gazette notification to ban or restrict production, import, marketing, sale, display, storage, distribution, and commercial transport/use of polythene shopping bags (polyethylene/polypropylene) or environmentally harmful items, except exempted exports.',
      bn: 'ধারা ৬ক অনুযায়ী সরকারি প্রজ্ঞাপনের মাধ্যমে সমগ্র দেশে পলিথিন শপিং ব্যাগ বা পলিপ্রপাইলিনের তৈরি ক্ষতিকর সামগ্রীর উৎপাদন, আমদানি, বাজারজাতকরণ, বিক্রয়, প্রদর্শন, মজুদ, বিতরণ ও বাণিজ্যিক পরিবহন বা ব্যবহার নিষিদ্ধ বা নিয়ন্ত্রিত করা হয় (নির্ধারিত রপ্তানি ছাড়া)।',
    },
    caution: {
      en: 'Penalties under Section 15: manufacture/import/marketing (1st offence up to 2 years / 2 lakh BDT; repeat 2–10 years / 2–10 lakh BDT); retail sale/commercial use/storage (up to 1 year / 50,000 BDT).',
      bn: 'বিক্রয় বা বাণিজ্যিক ব্যবহারে ধারা ১৫-এ ১ বছর কারাদণ্ড বা ৫০ হাজার টাকা জরিমানা; উৎপাদনে প্রথমবার ২ বছর/২ লক্ষ টাকা ও পুনরাবৃত্তিতে ২–১০ বছর কারাদণ্ড।',
    },
    modelDigest: {
      coreRuleBn: 'পরিবেশ সংরক্ষণ আইন ধারা ৬ক: পলিথিন শপিং ব্যাগ উৎপাদন, মজুদ, বিক্রয় ও বাণিজ্যিক ব্যবহার সরকারি প্রজ্ঞাপনে নিষিদ্ধ (ধারা ১৫-এ বিক্রয়ে ১ বছর/৫০ হাজার টাকা; উৎপাদনে ২ বছর/২ লক্ষ ও পুনরাবৃত্তিতে ২–১০ বছর)।',
      coreRuleEn: 'Environment Conservation Act 1995 s.6A: Bans production, import, sale, storage, and commercial use of polythene shopping bags (s.15 penalties up to 1 yr/50k sale; 2–10 yrs manufacture).',
      appliesWhen: 'পলিথিন শপিং ব্যাগ উৎপাদন, মজুদ, বিক্রি বা বাণিজ্যিক ব্যবহার সংক্রান্ত ঘটনায়।',
      doesNotApplyWhen: 'রপ্তানির কাজে ব্যবহৃত বা প্রজ্ঞাপনে অব্যাহতিপ্রাপ্ত প্যাকেজিংয়ের ক্ষেত্রে।',
      forum: 'পরিবেশ অধিদপ্তর (ধারা ৮) / ভ্রাম্যমাণ আদালত / পরিবেশ আদালত',
    },
    relatedProvisions: ['env-15', 'env-8'],
  },
  {
    id: 'env-6b',
    actId: 'act_environment_1995',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6B',
    title: {
      en: 'Prohibition on Cutting or Razing Hills & Hillocks (Section 6B)',
      bn: 'পাহাড় ও টিলা কাটা বা মোচনে নিষেধাজ্ঞা (ধারা ৬খ)',
    },
    keywords: [
      'hill cutting bangladesh law', 'environment act 6b', 'razing hills illegal',
      'পাহাড় কাটা আইন', 'টিলা কাটা নিষিদ্ধ', 'পাহাড় কাটার শাস্তি', 'পরিবেশ আইন ৬খ',
    ],
    plainExplanation: {
      en: 'No person or institution may cut or raze any government, semi-government, autonomous, or privately owned hill or hillock, except with Department of Environment clearance for indispensable national interest.',
      bn: 'সরকারি, আধা-সরকারি বা ব্যক্তিমালিকানাধীন কোনো পাহাড় বা টিলা কাটা বা মোচন করা সম্পূর্ণ নিষিদ্ধ। কেবল অপরিহার্য জাতীয় স্বার্থে পরিবেশ অধিদপ্তরের আগাম ছাড়পত্র ছাড়া পাহাড় কাটা আইনত দণ্ডনীয় অপরাধ।',
    },
    caution: {
      en: 'Even private land ownership does NOT permit cutting hills/tilas without DoE national-interest clearance; Section 15 imposes up to 2 yrs/2 lakh (first) and 2–10 yrs/2–10 lakh (repeat).',
      bn: 'ব্যক্তিমালিকানাধীন জমির পাহাড় বা টিলাও অধিদপ্তরের ছাড়পত্র ছাড়া কাটা দণ্ডনীয় (প্রথমবার ২ বছর/২ লক্ষ টাকা, পুনরাবৃত্তিতে ২–১০ বছর কারাদণ্ড)।',
    },
    modelDigest: {
      coreRuleBn: 'পরিবেশ সংরক্ষণ আইন ধারা ৬খ: সরকারি বা ব্যক্তিমালিকানাধীন পাহাড় বা টিলা কাটা নিষিদ্ধ (অপরিহার্য জাতীয় স্বার্থে অধিদপ্তরের ছাড়পত্র ছাড়া); লঙ্ঘনে ধারা ১৫-এ প্রথমবার ২ বছর/২ লক্ষ ও পুনরাবৃত্তিতে ২–১০ বছর কারাদণ্ড।',
      coreRuleEn: 'Environment Conservation Act 1995 s.6B: Cutting/razing public or private hills prohibited without DoE national-interest clearance (s.15: <=2yr/2 lakh first; 2–10yr/2–10 lakh repeat).',
      appliesWhen: 'সরকারি বা ব্যক্তিগত জমির পাহাড় বা টিলা কাটার ঘটনায়।',
      doesNotApplyWhen: 'সমতল কৃষি জমির টপসয়েল কাটার ক্ষেত্রে (সেখানে ভূমি অপরাধ আইন ধারা ১৩ প্রযোজ্য)।',
      forum: 'পরিবেশ অধিদপ্তর / পরিবেশ আদালত / জেলা প্রশাসন',
    },
    relatedProvisions: ['env-15', 'env-8', 'land-crime-13'],
  },
  {
    id: 'env-6e',
    actId: 'act_environment_1995',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6E',
    title: {
      en: 'Ban on Filling or Changing Classification of Wetlands / Jaladhar (Section 6E)',
      bn: 'জলাধার ভরাট বা শ্রেণি পরিবর্তনে নিষেধাজ্ঞা (ধারা ৬ঙ)',
    },
    keywords: [
      'wetland filling law', 'jaladhar bangladesh', 'pond filling illegal', 'environment act 6e',
      'জলাধার ভরাট আইন', 'পুকুর ভরাট নিষিদ্ধ', 'খাল বিল ভরাট শাস্তি', 'জলাশয়ের শ্রেণি পরিবর্তন', 'পরিবেশ আইন ৬ঙ',
    ],
    plainExplanation: {
      en: 'Notwithstanding any other law, no designated wetland or waterbody (jaladhar) may be filled up or have its land classification changed, unless relaxed with DoE clearance strictly for indispensable national interest.',
      bn: 'অন্য কোনো আইনে যা-ই থাকুক না কেন, জলাধার (পুকুর, খাল, বিল বা চিহ্নিত জলাশয়) হিসেবে চিহ্নিত জায়গা ভরাট করা বা তার শ্রেণি পরিবর্তন করা যাবে না। অপরিহার্য জাতীয় স্বার্থে পরিবেশ অধিদপ্তরের ছাড়পত্র ছাড়া জলাধার ভরাট করলে ধারা ১৫ অনুযায়ী কারাদণ্ড ও অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'Penalty under Section 15: up to 2 years jail or 2 lakh BDT (first offence); 2–10 years jail or 2–10 lakh BDT (repeat).',
      bn: 'ধারা ১৫ অনুযায়ী প্রথম অপরাধে অনধিক ২ বছর জেল বা ২ লক্ষ টাকা জরিমানা ও পুনরাবৃত্তিতে ২–১০ বছর জেল বা ২–১০ লক্ষ টাকা জরিমানা।',
    },
    modelDigest: {
      coreRuleBn: 'পরিবেশ সংরক্ষণ আইন ধারা ৬ঙ: জলাধার হিসেবে চিহ্নিত জায়গা ভরাট বা শ্রেণি পরিবর্তন নিষিদ্ধ; ধারা ১৫-এ প্রথম অপরাধে ২ বছর/২ লক্ষ ও পুনরাবৃত্তিতে ২–১০ বছর কারাদণ্ড/২–১০ লক্ষ টাকা জরিমানা।',
      coreRuleEn: 'Environment Conservation Act 1995 s.6E: Filling or reclassifying designated wetlands (jaladhar) is prohibited without DoE clearance (s.15: <=2yr/2 lakh first; 2–10yr repeat).',
      appliesWhen: 'পুকুর, বিল, খাল বা চিহ্নিত জলাধার মাটি-বালু দিয়ে ভরাট করলে।',
      doesNotApplyWhen: 'ব্যক্তিগত বসতভিটার ক্ষুদ্র গর্ত/অচিহ্নিত ডোবা যা জলাধার হিসেবে চিহ্নিত নয়।',
      forum: 'পরিবেশ অধিদপ্তর / পরিবেশ আদালত / ডিসি ও এসি ল্যান্ড',
    },
    relatedProvisions: ['env-15', 'env-8', 'land-crime-13'],
  },
  {
    id: 'env-8',
    actId: 'act_environment_1995',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 8',
    title: {
      en: 'Citizen Complaint to DG Against Environmental Pollution (Section 8)',
      bn: 'পরিবেশ দূষণ বা ক্ষতি হলে মহাপরিচালকের নিকট নাগরিকের অভিযোগ দায়ের (ধারা ৮)',
    },
    keywords: [
      'environment complaint bangladesh', 'doe dg complaint', 'factory pollution complaint', 'noise pollution complaint',
      'পরিবেশ দূষণ অভিযোগ', 'কারখানার বর্জ্য দূষণ', 'শব্দ দূষণ অভিযোগ', 'পরিবেশ অধিদপ্তরে আবেদন', 'পরিবেশ আইন ৮',
    ],
    plainExplanation: {
      en: 'Any person affected or likely to be affected by environmental pollution or degradation may apply in writing to the DoE Director General for remedy; the DG may hold a public hearing and take action.',
      bn: 'পরিবেশ দূষণ বা অবক্ষয়ের কারণে ক্ষতিগ্রস্ত বা ক্ষতির আশঙ্কাগ্রস্ত যেকোনো ব্যক্তি প্রতিকার চেয়ে পরিবেশ অধিদপ্তরের মহাপরিচালকের কাছে আবেদন করতে পারেন। মহাপরিচালক গণশুনানিসহ যেকোনো প্রতিকারমূলক ব্যবস্থা নিতে পারবেন।',
    },
    caution: {
      en: 'Include exact site location, nature of pollution (effluent, smoke, hill cutting, pond filling), and photographic/video evidence.',
      bn: 'আবেদনে সুনির্দিষ্ট স্থান, দূষণের ধরন (বর্জ্য, ধোঁয়া, শব্দ, পুকুর ভরাট) ও ছবি/ভিডিও প্রমাণ সংযুক্ত করুন।',
    },
    modelDigest: {
      coreRuleBn: 'পরিবেশ সংরক্ষণ আইন ধারা ৮: পরিবেশ দূষণ বা অবক্ষয়ে ক্ষতিগ্রস্ত বা আশঙ্কাগ্রস্ত যেকোনো ব্যক্তি প্রতিকারের জন্য পরিবেশ অধিদপ্তরের মহাপরিচালকের কাছে আবেদন করতে পারেন; ডিজি গণশুনানিসহ ব্যবস্থা নেবেন।',
      coreRuleEn: 'Environment Conservation Act 1995 s.8: Any affected or threatened person may apply to the DoE DG against pollution; DG may hold public hearings and take action.',
      appliesWhen: 'শিল্প কারখানার দূষণ, বিষাক্ত বর্জ্য, ধোঁয়া বা পরিবেশ ধ্বংসের বিরুদ্ধে প্রশাসনিক প্রতিকার চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত বসতবাড়ির সাধারণ প্রতিবেশী কলহ যেখানে পরিবেশগত দূষণ নেই।',
      forum: 'পরিবেশ অধিদপ্তরের মহাপরিচালক (Director General, DoE)',
    },
    relatedProvisions: ['env-12', 'env-17'],
  },
  {
    id: 'env-12',
    actId: 'act_environment_1995',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 12',
    title: {
      en: 'Mandatory Environmental Clearance Certificate (Section 12)',
      bn: 'শিল্প প্রতিষ্ঠান স্থাপন বা সম্প্রসারণের পূর্বে বাধ্যতামূলক পরিবেশগত ছাড়পত্র (ধারা ১২)',
    },
    keywords: [
      'environmental clearance certificate bangladesh', 'doe clearance', 'factory setup licence',
      'পরিবেশগত ছাড়পত্র', 'কারখানা স্থাপন ছাড়পত্র', 'পরিবেশ ছাড়পত্র ছাড়া কারখানা', 'পরিবেশ আইন ১২',
    ],
    plainExplanation: {
      en: 'No industrial unit or project may be established or expanded in any area without obtaining an Environmental Clearance Certificate (ECC) from the DoE Director General following EIA, EMP, and public consultation rules.',
      bn: 'পরিবেশ অধিদপ্তরের মহাপরিচালকের কাছ থেকে বিধি অনুযায়ী পরিবেশগত ছাড়পত্র (ECC) না নিয়ে কোনো এলাকায় কোনো শিল্প প্রতিষ্ঠান বা প্রকল্প স্থাপন বা সম্প্রসারণ করা যাবে না। ছাড়পত্র ছাড়া স্থাপন করলে ধারা ১৫-এ ২–৫ বছর কারাদণ্ড বা ১–৫ লক্ষ টাকা জরিমানা হতে পারে।',
    },
    caution: {
      en: 'Operating or expanding a factory without a valid ECC carries 2 to 5 years imprisonment or 1 to 5 lakh BDT fine or both under Section 15.',
      bn: 'ছাড়পত্র ছাড়া কারখানা স্থাপন বা সম্প্রসারণ করলে ধারা ১৫ অনুযায়ী ২ থেকে ৫ বছর কারাদণ্ড বা ১ থেকে ৫ লক্ষ টাকা অর্থদণ্ড হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'পরিবেশ সংরক্ষণ আইন ধারা ১২: পরিবেশ অধিদপ্তরের মহাপরিচালকের পরিবেশগত ছাড়পত্র (ECC) ছাড়া কোনো শিল্প প্রতিষ্ঠান বা প্রকল্প স্থাপন বা সম্প্রসারণ করা যাবে না (দণ্ড ২–৫ বছর জেল বা ১–৫ লক্ষ টাকা)।',
      coreRuleEn: 'Environment Conservation Act 1995 s.12: No industrial unit/project may be established or expanded without DoE Environmental Clearance Certificate (s.15: 2–5 yrs jail or 1–5 lakh BDT).',
      appliesWhen: 'কারখানা বা বড় প্রকল্পের পরিবেশগত ছাড়পত্র বা ছাড়পত্রহীন কারখানার বিরুদ্ধে অভিযোগ করতে চাইলে।',
      doesNotApplyWhen: 'পরিবেশ বিধিমালায় ছাড়পত্র অব্যাহতিপ্রাপ্ত ক্ষুদ্র কুটির কার্যক্রম।',
      forum: 'পরিবেশ অধিদপ্তর (Department of Environment)',
    },
    relatedProvisions: ['env-8', 'env-15'],
  },
  {
    id: 'env-15',
    actId: 'act_environment_1995',
    categories: ['rights', 'threats', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 15',
    title: {
      en: 'Penalties for Polythene, Hill Cutting, Wetland Filling & No Clearance (Section 15)',
      bn: 'পলিথিন, পাহাড় কাটা, জলাধার ভরাট ও ছাড়পত্রহীন কারখানার দণ্ডের তালিকা (ধারা ১৫)',
    },
    keywords: [
      'environment act 15 penalty', 'punishment polythene hill cutting', 'environment violation fine',
      'পরিবেশ আইনের শাস্তি', 'পাহাড় কাটার জেল জরিমানা', 'জলাধার ভরাটের দণ্ড', 'পলিথিন জরিমানা', 'পরিবেশ আইন ১৫',
    ],
    plainExplanation: {
      en: 'Prescribes graded statutory penalties: polythene manufacture/import (1st <=2 yrs / <=2 lakh BDT, repeat 2–10 yrs / 2–10 lakh), sale/commercial use (<=1 yr / <=50,000 BDT); hill cutting (s.6B) or wetland filling (s.6E) (1st <=2 yrs / <=2 lakh, repeat 2–10 yrs / 2–10 lakh); establishing industry without DoE clearance (s.12) (2–5 yrs jail or 1–5 lakh BDT).',
      bn: 'ধারা ১৫ টেবিলে নির্ধারিত দণ্ড: পলিথিন বিক্রয়/ব্যবহারে ১ বছর জেল বা ৫০ হাজার টাকা জরিমানা ও উৎপাদনে প্রথমবার ২ বছর/২ লক্ষ ও পরে ২–১০ বছর জেল; পাহাড় কাটা (ধারা ৬খ) ও জলাধার ভরাটে (ধারা ৬ঙ) প্রথমবার ২ বছর/২ লক্ষ টাকা ও পরে ২–১০ বছর জেল বা ২–১০ লক্ষ টাকা জরিমানা; এবং ছাড়পত্র ছাড়া শিল্প স্থাপনে (ধারা ১২) ২–৫ বছর জেল বা ১–৫ লক্ষ টাকা জরিমানা।',
    },
    caution: {
      en: 'Rules under s.15(2) may specify additional offences capped at 2 years jail or 2 lakh BDT fine.',
      bn: 'অভিযোগে সুনির্দিষ্ট লঙ্ঘিত ধারা (যেমন ৬ক, ৬খ, ৬ঙ বা ১২) উল্লেখ করে ধারা ১৫ অনুযায়ী দণ্ড দাবি করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'পরিবেশ সংরক্ষণ আইন ধারা ১৫: পলিথিন বিক্রি/ব্যবহারে ১ বছর/৫০ হাজার টাকা; পাহাড় কাটা (৬খ) ও জলাধার ভরাটে (৬ঙ) প্রথমবার ২ বছর/২ লক্ষ ও পরে ২–১০ বছর/২–১০ লক্ষ টাকা; ছাড়পত্রহীন কারখানায় (১২) ২–৫ বছর/১–৫ লক্ষ টাকা।',
      coreRuleEn: 'Environment Act s.15: Polythene sale <=1yr/50k; hill cutting (6B) & wetland filling (6E) 1st <=2yr/2 lakh, repeat 2–10yr/2–10 lakh; no clearance (12) 2–5yr jail or 1–5 lakh BDT.',
      appliesWhen: 'পরিবেশ অপরাধের কারাদণ্ড ও অর্থদণ্ডের পরিমাণ জানতে চাইলে।',
      doesNotApplyWhen: 'দণ্ডবিধি বা ভোক্তা আইনের সাধারণ অপরাধের ক্ষেত্রে।',
      forum: 'পরিবেশ আদালত / স্পেশাল ম্যাজিস্ট্রেট / ভ্রাম্যমাণ আদালত',
    },
    relatedProvisions: ['env-6a', 'env-6b', 'env-6e', 'env-12'],
  },
  {
    id: 'env-17',
    actId: 'act_environment_1995',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 17',
    title: {
      en: 'Filing Suit for Compensation in Environment Court (Section 17)',
      bn: 'পরিবেশ আদালতে ক্ষতিপূরণের মামলা দায়েরের অধিকার (ধারা ১৭)',
    },
    keywords: [
      'environment court suit', 'pollution compensation bangladesh', 'environment act 17',
      'পরিবেশ আদালতে মামলা', 'পরিবেশ দূষণ ক্ষতিপূরণ মামলা', 'পরিবেশ আইন ১৭',
    ],
    plainExplanation: {
      en: 'If any person, community, or the general public suffers harm due to violation of this Act or its rules, the affected person, community, public, or the DoE Director General on their behalf may sue for compensation in the Environment Court.',
      bn: 'এই আইন বা বিধি লঙ্ঘনের ফলে কোনো ব্যক্তি, গোষ্ঠী বা জনগণ ক্ষতিগ্রস্ত হলে ওই ক্ষতিগ্রস্ত ব্যক্তি, গোষ্ঠী, জনগণ অথবা তাদের পক্ষে পরিবেশ অধিদপ্তরের মহাপরিচালক সরাসরি পরিবেশ আদালতে ক্ষতিপূরণের মামলা দায়ের করতে পারবেন।',
    },
    caution: {
      en: 'Preserve crop/fishery/medical loss records and DoE inspection findings as proof of damages.',
      bn: 'দূষণে ফসল, মৎস্য বা স্বাস্থ্যের ক্ষতির প্রমাণ ও পরিবেশ অধিদপ্তরের পরিদর্শন প্রতিবেদন সংরক্ষণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'পরিবেশ সংরক্ষণ আইন ধারা ১৭: পরিবেশ আইন লঙ্ঘনে ব্যক্তি, গোষ্ঠী বা জনগণ ক্ষতিগ্রস্ত হলে সরাসরি বা মহাপরিচালকের মাধ্যমে পরিবেশ আদালতে ক্ষতিপূরণের মামলা করা যায়।',
      coreRuleEn: 'Environment Conservation Act 1995 s.17: Affected individuals, groups, the public, or DoE DG on their behalf may file compensation suits in Environment Court.',
      appliesWhen: 'শিল্প দূষণ বা পরিবেশ ধ্বংসের ফলে আর্থিক বা স্বাস্থ্যগত ক্ষতি হলে ক্ষতিপূরণ দাবি করতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত জমির সীমানা বা মালিকানা বিরোধের ক্ষেত্রে (সেটি দেওয়ানি আদালতে যাবে)।',
      forum: 'পরিবেশ আদালত (Environment Court)',
    },
    relatedProvisions: ['env-8', 'env-15'],
  },

  // ======================== 4. Anti-Corruption Commission Act, 2004 ========================
  {
    id: 'acc-17',
    actId: 'act_acc_2004',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 17',
    title: {
      en: 'Functions & Inquiry/Prosecution Powers of Anti-Corruption Commission (Section 17)',
      bn: 'দুর্নীতি দমন কমিশনের (দুদক) অনুসন্ধান, তদন্ত ও মামলা দায়েরের ক্ষমতা (ধারা ১৭)',
    },
    keywords: [
      'anti corruption commission bangladesh', 'acc hotline 106', 'bribe complaint dudok', 'acc act 17',
      'দুদক অভিযোগ', 'ঘুষ দাবি করলে করণীয়', 'দুদক হটলাইন ১০৬', 'দুর্নীতি দমন কমিশন আইন ১৭',
    ],
    plainExplanation: {
      en: 'Empowers the Anti-Corruption Commission (ACC / দুদক) to conduct inquiries and investigations into scheduled corruption/bribery offences (on its own motion or on an aggrieved person’s application), file and prosecute cases, and carry out preventive anti-corruption measures.',
      bn: 'ধারা ১৭ অনুযায়ী দুর্নীতি দমন কমিশন (দুদক) তফসিলভুক্ত ঘুষ ও দুর্নীতির অপরাধ স্বউদ্যোগে বা ক্ষতিগ্রস্ত নাগরিকের আবেদনের ভিত্তিতে অনুসন্ধান ও তদন্ত করতে এবং মামলা দায়ের ও পরিচালনা করতে পারে। সরকারি অফিসে ঘুষ চাইলে নাগরিকরা দুদক হটলাইন 106-এ বা লিখিতভাবে অভিযোগ করতে পারেন।',
    },
    caution: {
      en: 'Report bribery demands by public officials to ACC Hotline 106 or nearest ACC integrated district office without paying the bribe.',
      bn: 'সরকারি দপ্তরে ঘুষ দাবি করলে তাৎক্ষণিক দুদক হটলাইন 106-এ কল করুন বা নিকটস্থ দুদক কার্যালয়ে লিখিত অভিযোগ দিন।',
    },
    modelDigest: {
      coreRuleBn: 'দুদক আইন ২০০৪ ধারা ১৭: তফসিলভুক্ত ঘুষ ও দুর্নীতির অভিযোগ স্বউদ্যোগে বা ক্ষতিগ্রস্ত ব্যক্তির আবেদনে অনুসন্ধান, তদন্ত ও মামলা দায়ের করতে পারে দুদক (হটলাইন 106)।',
      coreRuleEn: 'ACC Act 2004 s.17: Authorizes ACC to inquire, investigate, and prosecute scheduled corruption/bribery offences suo motu or on citizen application (Hotline 106).',
      appliesWhen: 'সরকারি অফিসে ঘুষ চাওয়া, অর্থ আত্মসাৎ বা দুর্নীতির বিরুদ্ধে অভিযোগ করতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত লেনদেনের প্রতারণা যেখানে কোনো সরকারি কর্মচারী বা তফসিলভুক্ত দুর্নীতি নেই (সেটি দণ্ডবিধি ৪২০ বা সিআর মামলা)।',
      forum: 'দুর্নীতি দমন কমিশন (হটলাইন 106) / স্পেশাল জজ আদালত',
    },
    relatedProvisions: ['acc-27', 'acc-28b', 'acc-28c'],
  },
  {
    id: 'acc-27',
    actId: 'act_acc_2004',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 27',
    title: {
      en: 'Possession of Property Disproportionate to Known Sources of Income (Section 27)',
      bn: 'জ্ঞাত আয়ের উৎস বহির্ভূত সম্পদ অর্জনের দণ্ড ও বাজেয়াপ্তকরণ (ধারা ২৭)',
    },
    keywords: [
      'acc act 27', 'disproportionate assets', 'illegal wealth dudok', 'known income corruption',
      'জ্ঞাত আয় বহির্ভূত সম্পদ', 'অবৈধ সম্পদ বাজেয়াপ্ত', 'দুদক আইন ২৭',
    ],
    plainExplanation: {
      en: 'Acquiring or holding movable or immovable property (in one’s own name or benami) obtained dishonestly and disproportionate to known income sources carries 3 to 10 years imprisonment plus fine and confiscation of those assets if not satisfactorily explained in Court. Under s.27(2), once disproportionality is proved, the Court shall presume guilt unless rebutted.',
      bn: 'জ্ঞাত আয়ের উৎসের সাথে অসংগতিপূর্ণ ও অসাধু উপায়ে নিজ বা অন্যের নামে স্থাবর-অস্থাবর সম্পত্তি অর্জন করলে এবং আদালতে সন্তোষজনক ব্যাখ্যা দিতে ব্যর্থ হলে সর্বনিম্ন 3 বছর থেকে সর্বোচ্চ 10 বছর কারাদণ্ড, অর্থদণ্ড এবং ওই সম্পত্তি বাজেয়াপ্ত হবে।',
    },
    caution: {
      en: 'Unlike ordinary trials under Evidence Act s.101, s.27(2) shifts the burden onto the accused to rebut once disproportionate property is shown.',
      bn: 'অসঙ্গতিপূর্ণ সম্পদের মালিকানা প্রমাণিত হলে ধারা ২৭(২) অনুযায়ী আসামিকেই আদালতে তার বৈধ আয়ের উৎস প্রমাণ করে নির্দোষিতা খণ্ডন করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দুদক আইন ধারা ২৭: জ্ঞাত আয় বহির্ভূত অসাধু সম্পদের সন্তোষজনক ব্যাখ্যা দিতে ব্যর্থ হলে 3 থেকে 10 বছর কারাদণ্ড, অর্থদণ্ড ও সম্পত্তি বাজেয়াপ্ত হবে; খণ্ডনযোগ্য অনুমান প্রযোজ্য।',
      coreRuleEn: 'ACC Act 2004 s.27: Failure to explain assets disproportionate to known income triggers 3–10 years jail, fine, and confiscation (rebuttable presumption applies).',
      appliesWhen: 'জ্ঞাত আয়ের উৎসের বাইরে অবৈধ সম্পদ অর্জন বা বেনামি সম্পদের অভিযোগে।',
      doesNotApplyWhen: 'বৈধ ও আয়কর প্রদত্ত পৈতৃক বা উপার্জিত সম্পত্তিতে।',
      forum: 'স্পেশাল জজ আদালত / দুদক (Special Judge Court)',
    },
    relatedProvisions: ['acc-17', 'acc-28a'],
  },
  {
    id: 'acc-28a',
    actId: 'act_acc_2004',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 28A',
    title: {
      en: 'Cognizability & Bailability of ACC Offences Under CrPC Schedule II (Section 28A)',
      bn: 'দুদক আইনের অপরাধের আমলযোগ্যতা ও জামিনযোগ্যতা (ধারা ২৮ক)',
    },
    keywords: [
      'acc 28a', 'acc cognizable bail', 'corruption case bail',
      'দুদক মামলা জামিনযোগ্য', 'দুর্নীতি মামলা আমলযোগ্যতা', 'দুদক আইন ২৮ক',
    ],
    plainExplanation: {
      en: 'Under Section 28A, whether an offence under the Anti-Corruption Commission Act is cognizable and bailable or non-bailable is governed by Schedule II of the Code of Criminal Procedure, 1898.',
      bn: 'দুদক আইনের ধারা ২৮ক অনুযায়ী, এই আইনের অধীন অপরাধগুলো আমলযোগ্য (cognizable) কি না এবং জামিনযোগ্য (bailable) কি না—তা ফৌজদারি কার্যবিধি, ১৮৯৮-এর তফসিল ২ অনুযায়ী নির্ধারিত হয়।',
    },
    caution: {
      en: 'Since ACC offences like s.27 carry up to 10 years imprisonment, they are cognizable and non-bailable under CrPC Schedule II (bail by Special Judge / High Court).',
      bn: 'ধারা ২৭-এর মতো ৩ বছরের বেশি কারাদণ্ডযোগ্য অপরাধ ফৌজদারি কার্যবিধির তফসিল ২ অনুযায়ী অ-জামিনযোগ্য; স্পেশাল জজ আদালত বা হাইকোর্টে জামিনের আবেদন করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দুদক আইন ধারা ২৮ক: দুদক আইনের অপরাধসমূহের আমলযোগ্যতা ও জামিনযোগ্যতা ফৌজদারি কার্যবিধি, ১৮৯৮-এর তফসিল ২ অনুযায়ী নির্ধারিত হবে।',
      coreRuleEn: 'ACC Act 2004 s.28A: Cognizability and bailability of ACC offences follow Schedule II of the CrPC 1898.',
      appliesWhen: 'দুদক মামলায় গ্রেফতার বা জামিনযোগ্যতা যাচাই করতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ পারিবারিক বা দেওয়ানি বিরোধে।',
      forum: 'স্পেশাল জজ আদালত / হাইকোর্ট বিভাগ (Special Judge / High Court)',
    },
    relatedProvisions: ['acc-27', 'crpc-498'],
  },
  {
    id: 'acc-28b',
    actId: 'act_acc_2004',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 28B',
    title: {
      en: 'Confidentiality & Protection of Whistleblower Identity (Section 28B)',
      bn: 'দুর্নীতির তথ্য প্রদানকারীর পরিচয় গোপন রাখার আইনি সুরক্ষা (ধারা ২৮খ)',
    },
    keywords: [
      'whistleblower protection bangladesh', 'acc 28b', 'anonymous corruption complaint',
      'তথ্য প্রদানকারীর পরিচয় গোপন', 'দুদকে গোপন অভিযোগ', 'অভিযোগকারীর নিরাপত্তা', 'দুদক আইন ২৮খ',
    ],
    plainExplanation: {
      en: 'Protects corruption whistleblowers: information given about an ACC offence cannot be admitted as evidence in civil/criminal court, no witness can be forced to disclose the informer’s name/address, and inspection of records revealing identity is prohibited—unless the Court finds after full inquiry that the complaint was intentionally false or disclosure is essential for justice.',
      bn: 'দুর্নীতির তথ্য প্রদানকারীর নিরাপত্তা নিশ্চিত করতে ধারা ২৮খ অনুযায়ী অভিযোগকারীর নাম, ঠিকানা বা পরিচয় প্রকাশ হয় এমন কোনো তথ্য বা দলিল আদালত বা সাক্ষ্যের মাধ্যমে প্রকাশ করা যাবে না। তবে তদন্তে ইচ্ছাকৃত মিথ্যা অভিযোগ প্রমাণিত হলে বা ন্যায়বিচারের স্বার্থে অপরিহার্য হলে আদালত পরিচয় প্রকাশ করতে পারেন।',
    },
    caution: {
      en: 'Confidentiality protection is lifted if full inquiry proves an intentionally false and baseless accusation (see s.28C penalties).',
      bn: 'সৎ বিশ্বাসে ও সত্য তথ্য দিলে পরিচয় গোপন থাকে; তবে উদ্দেশ্যপ্রণোদিত মিথ্যা অভিযোগ করলে সুরক্ষা বাতিল হয়ে ধারা ২৮গ-এ শাস্তি হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'দুদক আইন ধারা ২৮খ: দুর্নীতির তথ্য প্রদানকারীর নাম ও পরিচয় আদালতে বা দলিলে প্রকাশ করা নিষিদ্ধ। ব্যতিক্রম: ইচ্ছাকৃত মিথ্যা তথ্য প্রমাণিত হলে বা ন্যায়বিচারের স্বার্থে আদালত প্রকাশ করতে পারেন।',
      coreRuleEn: 'ACC Act 2004 s.28B: Bars disclosing corruption whistleblower identity in civil/criminal courts or records, except if intentionally false or required for justice.',
      appliesWhen: 'দুদকে অভিযোগ করলে নিজের পরিচয় গোপন থাকবে কি না তা জানতে চাইলে।',
      doesNotApplyWhen: 'ইচ্ছাকৃতভাবে ভিত্তিহীন ও মিথ্যা অভিযোগ দায়ের করলে (ধারা ২৮গ প্রযোজ্য)।',
      forum: 'দুদক / দেওয়ানি ও ফৌজদারি আদালত (ACC / Courts)',
    },
    relatedProvisions: ['acc-17', 'acc-28c'],
  },
  {
    id: 'acc-28c',
    actId: 'act_acc_2004',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 28C',
    title: {
      en: 'Punishment for False Corruption Complaint: 2–5 Years (Section 28C)',
      bn: 'দুদকে ইচ্ছাকৃত মিথ্যা ও ভিত্তিহীন অভিযোগ প্রদানের দণ্ড (ধারা ২৮গ)',
    },
    keywords: [
      'false corruption complaint punishment', 'acc 28c', 'fake dudok complaint',
      'দুদকে মিথ্যা অভিযোগের শাস্তি', 'ভিত্তিহীন দুর্নীতির অভিযোগ', 'দুদক আইন ২৮গ',
    ],
    plainExplanation: {
      en: 'Any person (including an ACC or public official) who knowingly gives false or unverified baseless information likely to lead to an ACC inquiry or trial commits an offence punishable with 2 to 5 years rigorous imprisonment, fine, or both.',
      bn: 'কোনো ব্যক্তি (সরকারি কর্মচারীসহ) মিথ্যা জেনে বা সত্যতা নিশ্চিত না হয়ে ভিত্তিহীন তথ্য দিলে, যার ভিত্তিতে দুদক আইনে তদন্ত বা বিচারের সম্ভাবনা থাকে—তাতে অন্যূন 2 বছর থেকে সর্বোচ্চ 5 বছর সশ্রম কারাদণ্ড বা অর্থদণ্ড বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Also applies to ACC or public officials who submit knowingly false baseless reports under s.28C(3).',
      bn: 'কমিশনের বা সরকারি কোনো কর্মকর্তা-কর্মচারীও মিথ্যা ও ভিত্তিহীন তথ্য দিলে একই ২–৫ বছরের দণ্ড প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'দুদক আইন ধারা ২৮গ: মিথ্যা জেনে বা সত্যতা নিশ্চিত না হয়ে দুদকে ভিত্তিহীন অভিযোগ দিলে 2 থেকে 5 বছর সশ্রম কারাদণ্ড বা অর্থদণ্ড বা উভয় দণ্ড হবে।',
      coreRuleEn: 'ACC Act 2004 s.28C: Giving knowingly false or unverified baseless corruption information carries 2–5 years rigorous imprisonment, fine, or both.',
      appliesWhen: 'দুদকে মিথ্যা বা উদ্দেশ্যমূলক অভিযোগ দায়েরের আইনি পরিণতি সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'সৎ বিশ্বাসে ও প্রাথমিক তথ্যপ্রমাণসহ করা প্রকৃত অভিযোগে।',
      forum: 'স্পেশাল জজ আদালত (Special Judge Court)',
    },
    relatedProvisions: ['acc-28b', 'acc-17'],
  },
];

// Upsert Acts cleanly
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of newActs) {
  actMap.set(a.id, a);
}
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// Upsert Provisions cleanly matching exact Provision contract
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

console.log(`Tier 4 expansion applied: +${addedCount} new provisions (${rawProvisions.length} upserted).`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
