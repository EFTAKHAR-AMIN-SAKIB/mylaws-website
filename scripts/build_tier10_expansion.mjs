import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier10_extracted.json');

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
    id: 'act_stamp_1899',
    name: {
      en: 'The Stamp Act, 1899',
      bn: 'স্ট্যাম্প আইন, ১৮৯৯',
    },
    actNumber: 'Act II of 1899',
    year: 1899,
    categories: ['land', 'consumer', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-77.html',
    legalStatus: 'active',
    notes: {
      en: 'Core fiscal statute on stamp duty for deeds, agreements, powers of attorney & affidavits: instruments chargeable with Schedule I duty (s.3), mandatory stamping before/at execution (s.17), impounding insufficiently stamped instruments (s.33), inadmissibility in evidence until duty + penalty paid (s.35), and fine up to 500 BDT for executing unstamped instruments (s.62).',
      bn: 'দলিল, বায়নাপত্র, চুক্তিপত্র ও হলফনামার স্ট্যাম্প শুল্ক সংক্রান্ত মূল আইন: শুল্কযোগ্য দলিল (ধারা ৩), সম্পাদনের পূর্বে বা সময়ে স্ট্যাম্পযুক্ত করা (ধারা ১৭), ঘাটতি স্ট্যাম্প আটক/জব্দ (ধারা ৩৩), যথাযথ স্ট্যাম্প ছাড়া সাক্ষ্যে অগ্রহণযোগ্যতা তবে জরিমানাসহ আদায়ে গ্রহণযোগ্য (ধারা ৩৫) এবং স্ট্যাম্প ছাড়া সম্পাদনের দণ্ড (ধারা ৬২)।',
    },
  },
  {
    id: 'act_court_fees_1870',
    name: {
      en: 'The Court-fees Act, 1870',
      bn: 'কোর্ট-ফি আইন, ১৮৭০',
    },
    actNumber: 'Act VII of 1870',
    year: 1870,
    categories: ['rights', 'land', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-21.html',
    legalStatus: 'active',
    notes: {
      en: 'Determines civil and administrative court filing fees: mandatory fee before filing/exhibiting documents (s.6), valuation for declaratory/injunction suits (s.7(iv)) and land/building possession suits (s.7(v)), finality of trial court valuation subject to appellate revenue review (s.12), full appeal fee refund on remand/wrong plaint rejection (s.13), and fee exemptions (s.19).',
      bn: 'দেওয়ানি ও অন্যান্য আদালতে মামলা ও আপিলের কোর্ট-ফি নির্ধারণ আইন: ফি ছাড়া নথি গ্রহণ নিষিদ্ধ (ধারা ৬), ঘোষণা ও নিষেধাজ্ঞা মোকদ্দমা (৭(iv)) ও জমি-বাড়ি দখল মোকদ্দমার ফি হিসাব (৭(v)), মূল্যমানের সিদ্ধান্ত (ধারা ১২), মামলা রিমান্ড হলে আপিল ফি ফেরত (ধারা ১৩) এবং অব্যাহতিপ্রাপ্ত নথি (ধারা ১৯)।',
    },
  },
  {
    id: 'act_easements_1882',
    name: {
      en: 'The Easements Act, 1882',
      bn: 'ইজমেন্ট (সুখাধিকার) আইন, ১৮৮২',
    },
    actNumber: 'Act V of 1882',
    year: 1882,
    categories: ['land', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-49.html',
    legalStatus: 'active',
    notes: {
      en: 'Protects property access and neighbour rights: definition of easement (s.4), easements of necessity for landlocked plots after transfer/partition (s.13), 20-year prescriptive rights to light, air, support, right of way & drainage (s.15), compensation suits for substantial disturbance (s.33), civil injunctions (s.35), and extinction by 20 years non-enjoyment (s.47).',
      bn: 'প্রতিবেশীর জমির উপর দিয়ে চলাচলের পথ, আলো-বাতাস ও পানি নিষ্কাশনের সুখাধিকার আইন: সুখাধিকারের সংজ্ঞা (ধারা ৪), জমি বিক্রয়/বাটোয়ারায় আবদ্ধ জমির অপরিহার্য চলাচলের পথ (ধারা ১৩), ২০ বছরের নিরবচ্ছিন্ন ভোগে পথ ও আলো-বাতাসের অধিকার অর্জন (ধারা ১৫), বাধা দিলে ক্ষতিপূরণ (ধারা ৩৩) ও নিষেধাজ্ঞা (ধারা ৩৫) এবং ২০ বছর অব্যবহারে বিলুপ্তি (ধারা ৪৭)।',
    },
  },
];

// Update act_legal_aid_2000 URL & 2026 notes (act-834, replacing inaccurate old act-833/837/840 links)
const ACT_UPDATES = {
  act_legal_aid_2000: {
    actNumber: 'Act VI of 2000 (Amended 2026)',
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-834.html',
    notes: {
      en: 'Active Legal Aid Services Act, 2000 consolidated with 2026 Amendment (Act 45 of 2026): establishes Legal Aid Directorate (s.3), District Committee (s.9), online & direct legal aid applications + 60-day DG appeal (s.16), mandatory pre-case mediation for scheduled disputes (s.21B), and enforceable decree status of mediated agreements (s.21C).',
      bn: 'আইনগত সহায়তা প্রদান আইন, ২০০০ (২০২৬ সংশোধনীসহ): বাংলাদেশ আইনগত সহায়তা অধিদপ্তর (ধারা ৩), জেলা কমিটি (ধারা ৯), অনলাইন ও সরাসরি আবেদন এবং ৬০ দিনে মহাপরিচালকের কাছে আপিল (ধারা ১৬), বাধ্যতামূলক মামলাপূর্ব মধ্যস্থতা (ধারা ২১খ) এবং ডিক্রি হিসেবে বলবৎযোগ্য মধ্যস্থতা চুক্তি (ধারা ২১গ)।',
    },
  },
};

const ACT_EFFECTIVE_DATE = {
  act_legal_aid_2000: '2026-07-01',
  act_ni_1881: '2026-07-01',
  act_nari_o_shishu_2000: '2026-07-01',
  act_crpc_1898: '1898-07-01',
  act_cpc_1908: '1909-01-01',
  act_penal_code_1860: '1862-01-01',
  act_sat_1950: '1951-05-16',
  act_stamp_1899: '1899-07-01',
  act_court_fees_1870: '1870-04-01',
  act_easements_1882: '1882-07-01',
};

// Map extracted keys that refresh existing IDs cleanly while preserving tuned keywords
const EXISTING_REFRESH = [
  { key: 'legalaid-9', id: 'legalaid-9', effectiveDate: '2026-07-01' },
  { key: 'legalaid-11', id: 'legalaid-11', effectiveDate: '2026-07-01' },
  {
    key: 'legalaid-16',
    id: 'legalaid-16',
    effectiveDate: '2026-07-01',
    plainExplanation: {
      en: 'Under Section 16 (2026 consolidated), anyone seeking free legal aid can apply directly OR online to the Supreme Court Legal Aid Office or regional/district/upazila office. If an application is rejected, the aggrieved person may appeal within 60 days to the Director General of the Directorate of Legal Aid Services.',
      bn: 'ধারা ১৬ (২০২৬ সংশোধনসহ) অনুযায়ী সরকারি বিনামূল্যে আইনগত সহায়তার আবেদন সুপ্রীম কোর্ট বা আঞ্চলিক/জেলা/উপজেলা লিগ্যাল এইড কার্যালয়ে সরাসরি বা অনলাইনে করা যায়। কোনো আবেদন অগ্রাহ্য হলে ৬০ দিনের মধ্যে অধিদপ্তরের মহাপরিচালকের নিকট আপিল করা যায় (হেল্পলাইন: 16430 / 16699)।',
    },
  },
  { key: 'legalaid-20', id: 'legalaid-20', effectiveDate: '2026-07-01' },
  { key: 'legalaid-24', id: 'legalaid-24', effectiveDate: '2026-07-01' },
  {
    key: 'ni-141',
    id: 'ni-141',
    effectiveDate: '2026-07-01',
    plainExplanation: {
      en: 'Under NI Act Section 141 (as amended in 2026), cheque dishonour cases require a written complaint by the payee or holder in due course within 1 month of expiry of the 30-day demand notice period, and are triable by a Court not inferior to a Joint Sessions Judge / Metropolitan Joint Sessions Judge.',
      bn: 'ধারা ১৪১ (২০২৬ সংশোধনসহ) অনুযায়ী চেক ডিজঅনার নোটিশের ৩০ দিন সময়সীমা শেষ হওয়ার পর পরবর্তী ১ মাসের মধ্যে লিখিত নালিশি মামলা করতে হয়, এবং যুগ্ম দায়রা জজ বা মহানগর যুগ্ম দায়রা জজ পর্যায়ের নিচে কোনো আদালত এই অপরাধের বিচার করতে পারবেন না।',
    },
  },
  { key: 'nari-18', id: 'nari-shishu-18', effectiveDate: '2026-07-01' },
  { key: 'nari-20', id: 'nari-shishu-20', effectiveDate: '2026-07-01' },
  { key: 'crpc-144', id: 'crpc-144', effectiveDate: '1898-07-01' },
  { key: 'crpc-145', id: 'crpc-145', effectiveDate: '1898-07-01' },
  { key: 'crpc-154', id: 'crpc-154', effectiveDate: '1898-07-01' },
  { key: 'crpc-156', id: 'crpc-156', effectiveDate: '1898-07-01' },
  { key: 'crpc-173', id: 'crpc-173', effectiveDate: '1898-07-01' },
  { key: 'cpc-9', id: 'cpc-9', effectiveDate: '1909-01-01' },
  { key: 'cpc-20', id: 'cpc-20', effectiveDate: '1909-01-01' },
  { key: 'cpc-96', id: 'cpc-96', effectiveDate: '1909-01-01' },
  { key: 'penal-323', id: 'penal-323', effectiveDate: '1862-01-01' },
  { key: 'penal-324', id: 'penal-324', effectiveDate: '1862-01-01' },
  { key: 'penal-325', id: 'penal-325', effectiveDate: '1862-01-01' },
  { key: 'penal-326', id: 'penal-326', effectiveDate: '1862-01-01' },
  { key: 'penal-406', id: 'penal-406', effectiveDate: '1862-01-01' },
  { key: 'penal-498', id: 'penal-498', effectiveDate: '1862-01-01' },
  { key: 'penal-509', id: 'penal-509', effectiveDate: '1862-01-01' },
  { key: 'sat-143', id: 'sat-143', effectiveDate: '1951-05-16' },
];

const newProvisions = [
  // 1. Legal Aid 2026 Pre-Case Mediation
  {
    id: 'legalaid-21b',
    extKey: 'legalaid-21b',
    actId: 'act_legal_aid_2000',
    categories: ['rights', 'family', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 21B',
    title: {
      en: 'Mandatory Pre-Case Mediation at Legal Aid Office Before Filing Scheduled Suits',
      bn: 'তফসিলভুক্ত বিরোধে মামলার আগে লিগ্যাল এইড অফিসে বাধ্যতামূলক মামলাপূর্ব মধ্যস্থতা (Pre-case Mediation)',
    },
    keywords: [
      'mandatory pre-case mediation legal aid 21b', 'legal aid mediation before court suit',
      'বাধ্যতামূলক মামলাপূর্ব মধ্যস্থতা লিগ্যাল এইড', 'লিগ্যাল এইড ধারা ২১খ',
    ],
    plainExplanation: {
      en: 'Introduced by the 2026 Legal Aid reforms: for disputes listed in the Schedule (family, maintenance, dower, house rent, small civil/bargadar disputes), the aggrieved party MUST first apply for Pre-case Mediation at the Legal Aid Office; only if mediation fails can a suit be filed in court along with the mandatory mediation failure report.',
      bn: '২০২৬ সংশোধনীর ধারা ২১খ অনুযায়ী তফসিলভুক্ত বিরোধের (যেমন নির্দিষ্ট পারিবারিক, দেনমোহর/ভরণপোষণ বা বাড়িভাড়া বিরোধ) ক্ষেত্রে সরাসরি আদালতে না গিয়ে প্রথমে বাধ্যতামূলকভাবে লিগ্যাল এইড অফিসে মামলাপূর্ব মধ্যস্থতার আবেদন করতে হবে। মধ্যস্থতা ব্যর্থ হলে সেই প্রতিবেদনসহ আদালতে মামলা দায়ের করা যাবে।',
    },
    caution: {
      en: 'Filing a covered scheduled suit without the mandatory pre-case mediation report can lead to return/rejection of the plaint.',
      bn: 'তফসিলভুক্ত মামলায় মামলাপূর্ব মধ্যস্থতার প্রতিবেদন ছাড়া মামলা দায়ের করলে আদালত তা গ্রহণে আপত্তি করতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'আইনগত সহায়তা আইন ধারা ২১খ: তফসিলভুক্ত বিরোধে আদালতে মামলার আগে লিগ্যাল এইড অফিসে মামলাপূর্ব মধ্যস্থতা বাধ্যতামূলক; ব্যর্থ হলে প্রতিবেদনসহ মামলা করতে হবে।',
      coreRuleEn: 'Legal Aid Act s.21B: Scheduled disputes require mandatory pre-case mediation at the Legal Aid Office before filing in court.',
      appliesWhen: 'পারিবারিক বা তফসিলভুক্ত বিরোধে আদালতে মামলার আগে লিগ্যাল এইড অফিসে বাধ্যতামূলক আপস/মধ্যস্থতা করতে হয় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'গুরুতর আমলযোগ্য ফৌজদারি মামলা যেমন হত্যা/ধর্ষণ/ডাকাতি (ফৌজদারি কার্যবিধি ও নারী ও শিশু নির্যাতন দমন আইন)।',
      forum: 'জেলা লিগ্যাল এইড অফিস (চীফ লিগ্যাল এইড অফিসার)',
    },
    relatedProvisions: ['legalaid-21c', 'legalaid-16', 'cpc-89a'],
  },
  {
    id: 'legalaid-21c',
    extKey: 'legalaid-21c',
    actId: 'act_legal_aid_2000',
    categories: ['rights', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 21C',
    title: {
      en: 'Legal Aid Mediation Agreement Is Final, Binding & Enforceable as a Court Decree',
      bn: 'লিগ্যাল এইড মধ্যস্থতা চুক্তি চূড়ান্ত ও আদালতের ডিক্রি হিসেবে কার্যকরযোগ্য (ধারা ২১গ)',
    },
    keywords: [
      'legal aid mediation agreement decree 21c', 'binding settlement legal aid officer',
      'লিগ্যাল এইড মধ্যস্থতা চুক্তি ডিক্রি', 'লিগ্যাল এইড আইন ধারা ২১গ',
    ],
    plainExplanation: {
      en: 'Under Section 21C, every mediation agreement signed by the parties and mediator and certified by the Chief Legal Aid Officer is final and legally binding on both sides, and is deemed a Court decree/final order enforceable through the competent Court if violated.',
      bn: 'ধারা ২১গ অনুযায়ী পক্ষগণ ও মধ্যস্থতাকারীর স্বাক্ষরিত এবং চীফ লিগ্যাল এইড অফিসার কর্তৃক প্রত্যয়িত প্রতিটি মধ্যস্থতা চুক্তি চূড়ান্ত ও বাধ্যকর। কেউ এই আপস শর্ত ভঙ্গ করলে এটিকে সরাসরি আদালতের ডিক্রি হিসেবে এখতিয়ারসম্পন্ন আদালতের মাধ্যমে জারি (execution) করা যায়।',
    },
    caution: {
      en: 'Oral compromises without written certification by the Chief Legal Aid Officer do not carry decree enforceability.',
      bn: 'চীফ লিগ্যাল এইড অফিসারের প্রত্যয়ন ছাড়া মৌখিক বা ঘরোয়া আপস আদালতের ডিক্রি হিসেবে গণ্য হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'আইনগত সহায়তা আইন ধারা ২১গ: প্রত্যায়িত মধ্যস্থতা চুক্তি চূড়ান্ত এবং ভঙ্গ করলে আদালতের ডিক্রি হিসেবে জারিযোগ্য।',
      coreRuleEn: 'Legal Aid Act s.21C: Certified Legal Aid mediation agreements are final, binding, and executable like court decrees.',
      appliesWhen: 'লিগ্যাল এইড অফিসে করা আপস/মধ্যস্থতা চুক্তি না মানলে কী প্রতিকার জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সালিস রোয়েদাদ (সালিস আইন ২০০১ ধারা ৪৪)।',
      forum: 'এখতিয়ারসম্পন্ন দেওয়ানি/পারিবারিক আদালত ও লিগ্যাল এইড অফিস',
    },
    relatedProvisions: ['legalaid-21b', 'cpc-89a'],
  },

  // 2. Nari o Shishu 2025/2026 New Section 9B
  {
    id: 'nari-shishu-9b',
    extKey: 'nari-9b',
    actId: 'act_nari_o_shishu_2000',
    categories: ['family', 'threats', 'rights'],
    primaryCategory: 'family',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 9B',
    title: {
      en: 'Sexual Intercourse Induced by False Promise of Marriage in Trust Relationship (Up to 7 Yrs RI)',
      bn: 'আস্থাভাজন সম্পর্কে বিয়ের প্রলোভন দেখিয়ে যৌনকর্মের দণ্ড (অনধিক ৭ বছর সশ্রম কারাদণ্ড)',
    },
    keywords: [
      'false promise of marriage section 9b nari o shishu', 'breach of promise of marriage bangladesh 7 years',
      'বিয়ের প্রলোভনে শারীরিক সম্পর্ক ধারা ৯খ', 'নারী ও শিশু নির্যাতন ধারা ৯খ শাস্তি',
    ],
    plainExplanation: {
      en: 'Added under the 2025/2026 Nari o Shishu amendments: if a person, without physical force, induces a woman over age 16 into sexual intercourse through a false promise of marriage while a relationship of trust exists between them, it is a distinct offense punishable by up to 7 years rigorous imprisonment plus fine.',
      bn: 'নারী ও শিশু নির্যাতন দমন আইনের সংশোধিত ধারা ৯খ অনুযায়ী কেউ দৈহিক বলপ্রয়োগ ছাড়া বিয়ের প্রলোভন দেখিয়ে ১৬ বছরের বেশি বয়সী নারীর সাথে আস্থাভাজন সম্পর্কের সুযোগে যৌনকর্ম করলে অনধিক ৭ বছর সশ্রম কারাদণ্ড এবং অর্থদণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Distinguished from forcible rape under Section 9; requires proving false promise of marriage within an existing relationship of trust.',
      bn: 'বলপ্রয়োগ বা সম্মতি ছাড়া ধর্ষণ (ধারা ৯) থেকে এটি আলাদা—এখানে আস্থাভাজন সম্পর্ক ও বিয়ের প্রলোভন প্রমাণ করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'নারী ও শিশু নির্যাতন দমন আইন ধারা ৯খ: ১৬+ বয়সী নারীর সাথে আস্থাভাজন সম্পর্কে বিয়ের প্রলোভন দেখিয়ে যৌনকর্মের শাস্তি অনধিক ৭ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Nari o Shishu Act s.9B: Sexual intercourse with a woman over 16 induced by promise of marriage in a trust relationship carries up to 7 yrs RI + fine.',
      appliesWhen: 'বিয়ের প্রলোভনে শারীরিক সম্পর্ক ও প্রতারণার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বলপ্রয়োগে বা ১৬ বছরের নিচে ধর্ষণ (ধারা ৯, যেখানে যাবজ্জীবন বা মৃত্যুদণ্ড প্রযোজ্য)।',
      forum: 'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল / থানা',
    },
    relatedProvisions: ['nari-shishu-9', 'nari-shishu-18', 'nari-shishu-20'],
  },

  // 3. CrPC Criminal Revision (435 & 439A)
  {
    id: 'crpc-435',
    extKey: 'crpc-435',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 435',
    title: {
      en: 'High Court / Sessions Judge Power to Call Inferior Criminal Court Records & Stay Sentence',
      bn: 'নিম্ন ফৌজদারি আদালতের নথি তলব ও সাজা স্থগিত/জামিন দেওয়ার রিভিশন ক্ষমতা (CrPC ৪৩৫)',
    },
    keywords: [
      'crpc 435 criminal revision record call', 'stay sentence revision bangladesh sessions judge',
      'ফৌজদারি রিভিশন ধারা ৪৩৫', 'নিম্ন আদালতের আদেশের বিরুদ্ধে রিভিশন',
    ],
    plainExplanation: {
      en: 'Allows the High Court Division or a Sessions Judge to call for and examine records of any Magistrate/inferior criminal court to check legality, correctness, or propriety of orders/findings, and simultaneously suspend sentence execution or grant bail pending revision.',
      bn: 'ধারা ৪৩৫ অনুযায়ী ম্যাজিস্ট্রেট বা নিম্ন ফৌজদারি আদালতের কোনো আদেশ বা রায়ের বৈধতা ও যথার্থতা যাচাই করতে হাইকোর্ট বিভাগ বা দায়রা জজ নথি তলব করতে পারেন এবং রিভিশন নিষ্পত্তি না হওয়া পর্যন্ত সাজা স্থগিত ও আসামিকে জামিন দিতে পারেন।',
    },
    caution: {
      en: 'Under Section 439A(2), once a revision application is decided by a Sessions Judge, a second revision before the High Court by the same party is barred (though s.561A inherent power may apply in rare abuse cases).',
      bn: 'একবার দায়রা জজে রিভিশন দায়ের হয়ে সিদ্ধান্ত হলে একই পক্ষ পুনরায় হাইকোর্টে দ্বিতীয় রিভিশন করতে পারেন না (ধারা ৪৩৯ক)।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ৪৩৫: নিম্ন আদালতের বেআইনি বা ভুল আদেশের বিরুদ্ধে হাইকোর্ট বা দায়রা জজ নথি তলব করে সাজা স্থগিত ও জামিন দিতে পারেন।',
      coreRuleEn: 'CrPC s.435: HC Division or Sessions Judge may call inferior criminal court records to verify legality/propriety and suspend sentence/grant bail.',
      appliesWhen: 'ম্যাজিস্ট্রেট আদালতের কোনো চার্জগঠন, নারাজি নামঞ্জুর, ১৪৫ ধারা বা অন্তর্বর্তী আদেশের বিরুদ্ধে রিভিশন চাইলে।',
      doesNotApplyWhen: 'দেওয়ানি মামলার রিভিশন (CPC ধারা ১১৫)।',
      forum: 'দায়রা জজ আদালত বা হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['crpc-439a', 'cpc-115'],
  },
  {
    id: 'crpc-439a',
    extKey: 'crpc-439a',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 439A',
    title: {
      en: 'Sessions Judge Criminal Revision Powers & Finality Rule Against Second Revision',
      bn: 'দায়রা জজের ফৌজদারি রিভিশন ক্ষমতা ও দ্বিতীয় রিভিশনে বাধা (CrPC ৪৩৯ক)',
    },
    keywords: [
      'crpc 439a sessions judge revision', 'criminal revision sessions court final bar second revision',
      'দায়রা জজ রিভিশন ক্ষমতা ৪৩৯ক', 'ফৌজদারি কার্যবিধি ধারা ৪৩৯ক',
    ],
    plainExplanation: {
      en: 'Confers full High Court-equivalent criminal revision powers under s.439 upon Sessions Judges (and Additional Sessions Judges for transferred cases) within their jurisdiction, while making the Sessions Judge’s revision decision final for that applicant.',
      bn: 'ধারা ৪৩৯ক অনুযায়ী দায়রা জজ ও অতিরিক্ত দায়রা জজ নিজ এখতিয়ারাধীন নিম্ন ফৌজদারি আদালতের আদেশের বিরুদ্ধে হাইকোর্টের ধারা ৪৩৯-এর অনুরূপ রিভিশন ক্ষমতা প্রয়োগ করতে পারেন, এবং দায়রা জজের এই রিভিশন আদেশ আবেদনকারীর ক্ষেত্রে চূড়ান্ত হয়।',
    },
    caution: {
      en: 'Choose carefully between Sessions Court (s.439A) and High Court (s.439) because losing at the Sessions Court bars a second revision.',
      bn: 'দায়রা জজে রিভিশন হারলে পুনরায় রিভিশন করা যায় না—তাই ফোরাম নির্বাচনে আইনজীবীর পরামর্শ নেওয়া জরুরি।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ৪৩৯ক: দায়রা জজ নিম্ন আদালতের আদেশের ওপর পূর্ণ রিভিশন ক্ষমতা রাখেন এবং তাঁর সিদ্ধান্ত আবেদনকারীর জন্য চূড়ান্ত।',
      coreRuleEn: 'CrPC s.439A: Sessions Judges hold full criminal revision powers and their revision order is final against the applicant.',
      appliesWhen: 'ম্যাজিস্ট্রেট আদালতের আদেশের বিরুদ্ধে জেলা পর্যায়ে দায়রা জজে রিভিশন দায়েরের সুযোগ ও সীমাবদ্ধতা জানতে চাইলে।',
      doesNotApplyWhen: 'দেওয়ানি মামলার রিভিশন বা সাধারণ ফৌজদারি আপিল।',
      forum: 'দায়রা জজ / অতিরিক্ত দায়রা জজ আদালত',
    },
    relatedProvisions: ['crpc-435'],
  },

  // 4. CPC Transfer (24), Execution (51) & Court-Fee Deficit (149)
  {
    id: 'cpc-24',
    extKey: 'cpc-24',
    actId: 'act_cpc_1908',
    categories: ['rights', 'land', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 24',
    title: {
      en: 'Transfer or Withdrawal of Civil Suit by District Judge or High Court Division',
      bn: 'জেলা জজ বা হাইকোর্ট কর্তৃক দেওয়ানি মামলা বা আপিল অন্য আদালতে বদলি (CPC ২৪)',
    },
    keywords: [
      'cpc 24 transfer of civil suit', 'withdraw transfer case district judge high court',
      'দেওয়ানি মামলা বদলি ধারা ২৪', 'এক আদালত থেকে অন্য আদালতে মামলা স্থানান্তর',
    ],
    plainExplanation: {
      en: 'Empowers the District Judge or High Court Division, on a party’s application (with notice/hearing) or on its own motion at any stage, to transfer any pending civil suit, appeal, or proceeding to another competent subordinate court or withdraw and try it directly.',
      bn: 'ধারা ২৪ অনুযায়ী মামলার যেকোনো পর্যায়ে কোনো পক্ষের আবেদনে (নোটিশ ও শুনানি শেষে) বা স্বতঃপ্রণোদিতভাবে জেলা জজ বা হাইকোর্ট বিভাগ কোনো দেওয়ানি মামলা বা আপিল এক আদালত থেকে অন্য উপযুক্ত অধস্তন আদালতে বদলি বা নিজের কাছে প্রত্যাহার করে বিচার করতে পারেন।',
    },
    caution: {
      en: 'Applies to civil suits, appeals, and misc cases; transfer of criminal cases falls under CrPC Sections 526/528.',
      bn: 'এটি কেবল দেওয়ানি ও পারিবারিক প্রকৃতির মামলার বদলির জন্য প্রযোজ্য; ফৌজদারি মামলা বদলির জন্য CrPC প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ২৪: জেলা জজ বা হাইকোর্ট বিভাগ যুক্তিসংগত কারণে যেকোনো পর্যায়ে দেওয়ানি মামলা অন্য উপযুক্ত আদালতে বদলি করতে পারেন।',
      coreRuleEn: 'CPC s.24: High Court Division or District Court may transfer or withdraw pending civil suits/appeals at any stage.',
      appliesWhen: 'পক্ষপাত, নিরাপত্তা বা সুবিধার কারণে দেওয়ানি মামলা এক আদালত থেকে অন্য আদালতে বদলি চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি মামলা বদলি (CrPC ধারা ৫২৬/৫২৮)।',
      forum: 'জেলা জজ আদালত বা হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['cpc-20', 'cpc-9'],
  },
  {
    id: 'cpc-51',
    extKey: 'cpc-51',
    actId: 'act_cpc_1908',
    categories: ['land', 'consumer', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 51',
    title: {
      en: 'Execution of Civil Decrees: Delivery of Possession, Attachment & Sale, Receiver or Arrest',
      bn: 'দেওয়ানি ডিক্রি জারি (Execution): জমি দখল হস্তান্তর, সম্পত্তি ক্রোক ও নিলাম বা দেওয়ানি আটক',
    },
    keywords: [
      'cpc 51 execution of decree', 'decree delivery possession attachment sale receiver',
      'ডিক্রি জারি দেওয়ানি ধারা ৫১', 'রায়ের পর জমি দখল বুঝে না দিলে',
    ],
    plainExplanation: {
      en: 'When the judgment-debtor refuses to obey a civil decree (land possession, money recovery, specific performance), Section 51 empowers the executing court on decree-holder’s application to enforce it via physical delivery of property, attachment and auction sale of property, appointing a receiver, or conditional civil detention.',
      bn: 'ধারা ৫১ অনুযায়ী দেওয়ানি মামলায় ডিক্রি পাওয়ার পর বিবাদী না মানলে ডিক্রিদারের আবেদনে আদালত আদালতের নাজির/পুলিশের মাধ্যমে সম্পত্তির দখল হস্তান্তর, বিবাদীর সম্পত্তি ক্রোক ও নিলাম বিক্রি, রিসিভার নিয়োগ বা শর্তসাপেক্ষ দেওয়ানি আটকের মাধ্যমে ডিক্রি জারি করতে পারেন।',
    },
    caution: {
      en: 'Under the proviso to Section 51, civil prison detention for a money decree requires a show-cause opportunity and finding of bad-faith asset concealment or willful non-payment despite means.',
      bn: 'টাকার ডিক্রিতে দেওয়ানি কারাবাস দিতে হলে বিবাদীকে কারণ দর্শানোর সুযোগ এবং সামর্থ্য থাকা সত্ত্বেও ইচ্ছাকৃতভাবে টাকা না দেওয়ার প্রমাণ থাকতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৫১: ডিক্রি জারি মোকদ্দমায় আদালত দখল বুঝিয়ে দেওয়া, সম্পত্তি ক্রোক-নিলাম, রিসিভার নিয়োগ বা দেওয়ানি আটকের মাধ্যমে রায় কার্যকর করবেন।',
      coreRuleEn: 'CPC s.51: Court enforces civil decrees via property delivery, attachment/sale, receiver appointment, or conditional civil arrest.',
      appliesWhen: 'দেওয়ানি মামলায় জেতার পর বিবাদী জমি না ছাড়লে বা ডিক্রির টাকা না দিলে কীভাবে রায় কার্যকর (ডিক্রি জারি) হবে জানতে চাইলে।',
      doesNotApplyWhen: 'অর্থঋণ আদালতের ডিক্রি জারি (অর্থঋণ আদালত আইন ২০০৩ ধারা ২৭–৩৭)।',
      forum: 'ডিক্রি জারিকারী দেওয়ানি আদালত',
    },
    relatedProvisions: ['cpc-96', 'sra-9'],
  },
  {
    id: 'cpc-149',
    extKey: 'cpc-149',
    actId: 'act_cpc_1908',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 149',
    title: {
      en: 'Court Discretion to Allow Payment of Deficit Court-Fees at Any Stage Without Limitation Bar',
      bn: 'মামলার যেকোনো পর্যায়ে ঘাটতি কোর্ট-ফি জমা দেওয়ার আদালতের ক্ষমতা (CPC ১৪৯)',
    },
    keywords: [
      'cpc 149 deficit court fee payment', 'make up deficiency court fees retrospective effect',
      'ঘাটতি কোর্ট-ফি জমা ধারা ১৪৯', 'দেওয়ানি কার্যবিধি ১৪৯ কোর্ট ফি',
    ],
    plainExplanation: {
      en: 'Allows a civil court, in its discretion at any stage of a suit or appeal, to permit a litigant who inadvertently underpaid court-fees to pay the deficit amount; once paid, the plaint or appeal takes legal effect as if full fee had been paid from the initial filing date (protecting against limitation expiry).',
      bn: 'ধারা ১৪৯ অনুযায়ী আরজি বা আপিলে কোর্ট-ফি কম জমা পড়ে থাকলে আদালত মামলার যেকোনো পর্যায়ে বাদীকে ঘাটতি কোর্ট-ফি পরিশোধের সুযোগ দিতে পারেন। ঘাটতি ফি জমা দিলে নথিটি প্রথম দাখিলের দিন থেকেই বৈধ বলে গণ্য হয় (তামাদি নষ্ট হয় না)।',
    },
    caution: {
      en: 'Wait too long or deliberately underpay after a court order and the plaint risks rejection under Order VII Rule 11.',
      bn: 'আদালতের দেওয়া সময়সীমার মধ্যে ঘাটতি কোর্ট-ফি জমা না দিলে আরজি প্রত্যাখ্যান (Reject) হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১৪৯: যেকোনো পর্যায়ে আদালতের অনুমতিতে ঘাটতি কোর্ট-ফি দিলে মামলাটি প্রথম দিনের দাখিল হিসেবেই গণ্য হয়।',
      coreRuleEn: 'CPC s.149: Court may allow paying deficit court-fees at any stage, relating back to the original filing date.',
      appliesWhen: 'আরজি বা আপিলে কোর্ট-ফি কম জমা দেওয়ার কারণে মামলা খারিজ হবে কিনা বা ঘাটতি ফি দেওয়া যাবে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'জরিমানাসহ স্ট্যাম্প শুল্ক আদায় (স্ট্যাম্প আইন ১৮৯৯ ধারা ৩৫)।',
      forum: 'সংশ্লিষ্ট দেওয়ানি বা আপিল আদালত',
    },
    relatedProvisions: ['courtfees-6', 'courtfees-12'],
  },

  // 5. SAT Act 1950 Diluvion, Alluvion & 7-Yr Mortgage (86, 87, 95)
  {
    id: 'sat-86',
    extKey: 'sat-86',
    actId: 'act_sat_1950',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 86',
    title: {
      en: 'River Diluvion Rent Abatement & Recovery Right Within 30 Years of In-Situ Reappearance',
      bn: 'নদীভাঙনে খাজনা মওকুফ ও ৩০ বছরের মধ্যে জেগে ওঠা (পয়স্তি) জমিতে মালিকানার অধিকার (SAT ৮৬)',
    },
    keywords: [
      'sat 86 river diluvion land reappearance 30 years', 'payasti shikasti land bangladesh 60 bigha',
      'নদীভাঙন জমি জেগে ওঠা ৩০ বছর', 'শিকস্তি পয়স্তি জমি ধারা ৮৬',
    ],
    plainExplanation: {
      en: 'When holding land is lost to river erosion (diluvion), Section 86 grants rent/land-development-tax abatement upon application and requires recording the loss; if the same land re-appears in situ within 30 years, the previous tenant/heirs recover rights subject to the legal land ceiling (now 60 bighas under Land Reforms Act 2023).',
      bn: 'রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইনের ধারা ৮৬ অনুযায়ী নদীভাঙনে (শিকস্তি) জমি বিলীন হলে আবেদনের ভিত্তিতে খাজনা মওকুফ হয় ও তা রেকর্ডভুক্ত করা হয়। জমি বিলীন হওয়ার ৩০ বছরের মধ্যে একই স্থানে চর/জমি পুনরায় জেগে উঠলে (পয়স্তি) পূর্বের মালিক/উত্তরাধিকারীরা আইনি ঊর্ধ্বসীমা সাপেক্ষে সে জমির স্বত্ব ফিরে পান।',
    },
    caution: {
      en: 'Land reappearing AFTER 30 years or gained as entirely new alluvial accretion to adjacent land vests in the Government under Section 87.',
      bn: '৩০ বছর অতিক্রান্ত হওয়ার পর জেগে ওঠা জমি বা সম্পূর্ণ নতুনভাবে নদীগর্ভ থেকে সৃষ্ট জমি ধারা ৮৭ অনুযায়ী খাসজমি হিসেবে সরকারের ওপর ন্যস্ত হয়।',
    },
    modelDigest: {
      coreRuleBn: 'SAT আইন ধারা ৮৬: নদীভাঙনের ৩০ বছরের মধ্যে পূর্বের স্থানে জমি জেগে উঠলে (পয়স্তি) রেকর্ডীয় মালিক/উত্তরাধিকারীরা খাজনা মওকুফের রেকর্ড সাপেক্ষে জমি ফিরে পান।',
      coreRuleEn: 'SAT Act s.86: Rent is abated on diluvion; if land reappears in situ within 30 years, original tenant/heirs reclaim rights subject to ceiling.',
      appliesWhen: 'নদীভাঙনে হারিয়ে যাওয়া জমি ৩০ বছরের মধ্যে জেগে উঠলে মালিক কে হবে জানতে চাইলে।',
      doesNotApplyWhen: 'সম্পূর্ণ নতুন পলি/চর জমি যা কারো ভাঙা জমির পুনঃউত্থান নয় (ধারা ৮৭)।',
      forum: 'সহকারী কমিশনার (ভূমি) / জেলা কালেক্টর / দেওয়ানি আদালত',
    },
    relatedProvisions: ['sat-87', 'sat-143'],
  },
  {
    id: 'sat-87',
    extKey: 'sat-87',
    actId: 'act_sat_1950',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 87',
    title: {
      en: 'New Alluvial Char Land Vests in Government (Priority Khas Settlement Rules Apply)',
      bn: 'নদী বা সমুদ্র সরে গিয়ে জেগে ওঠা নতুন চর জমি সরকারি খাসজমি হিসেবে ন্যস্ত হয় (SAT ৮৭)',
    },
    keywords: [
      'sat 87 new alluvial char land vests government', 'khas land char accretion bangladesh',
      'নতুন চর জমি সরকারি খাসজমি', 'নদী সরে যাওয়া জমি মালিকানা ধারা ৮৭',
    ],
    plainExplanation: {
      en: 'Provides that land newly gained by accretion from the recess of a river or sea (alluvion) does NOT automatically become private increment to adjacent holdings—it vests absolutely in the Government as khas land at the Government’s disposal (for lawful settlement under Khas Land / Land Reforms policies).',
      bn: 'ধারা ৮৭ অনুযায়ী নদী বা সমুদ্র সরে গিয়ে সম্পূর্ণ নতুন কোনো চর বা জমি জেগে উঠলে তা পার্শ্ববর্তী জমির মালিকের ব্যক্তিগত সম্পত্তি হিসেবে যোগ হয় না; বরং তা সরকারি খাসজমি হিসেবে সরাসরি সরকারের ওপর ন্যস্ত হয়।',
    },
    caution: {
      en: 'Distinct from in-situ reappearance of one’s own previously eroded holding within 30 years, which is governed by Section 86.',
      bn: 'নিজের ভেঙে যাওয়া জমি ৩০ বছরের মধ্যে জেগে উঠলে ধারা ৮৬ প্রযোজ্য, সম্পূর্ণ নতুন চর হলে ধারা ৮৭ অনুযায়ী তা সরকারি খাসজমি।',
    },
    modelDigest: {
      coreRuleBn: 'SAT আইন ধারা ৮৭: নদী বা সাগর থেকে নতুন জেগে ওঠা চর পার্শ্ববর্তী মালিকের নয়, সরাসরি সরকারি খাসজমি হিসেবে সরকারের ওপর ন্যস্ত হয়।',
      coreRuleEn: 'SAT Act s.87: Newly accreted alluvial char land vests absolutely in the Government rather than adjoining private owners.',
      appliesWhen: 'নদী সরে গিয়ে নতুন চর জেগে উঠলে পাশের জমির মালিক তার মালিক হতে পারবেন কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'নিজের রেকর্ডীয় ভাঙা জমি ৩০ বছরের মধ্যে একই জায়গায় পুনরায় জেগে উঠা (ধারা ৮৬)।',
      forum: 'জেলা কালেক্টর / সহকারী কমিশনার (ভূমি)',
    },
    relatedProvisions: ['sat-86', 'sat-143'],
  },
  {
    id: 'sat-95',
    extKey: 'sat-95',
    actId: 'act_sat_1950',
    categories: ['land', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 95',
    title: {
      en: '7-Year Statutory Cap & Automatic Debt Extinguishment on Khaikhalashi (Usufructuary Land Mortgage)',
      bn: 'জমি খাইখালাসি বন্ধক (Khaikhalashi) সর্বোচ্চ ৭ বছর মেয়াদী—মেয়াদ শেষে জমি বিনা টাকায় ফেরত (SAT ৯৫)',
    },
    keywords: [
      'sat 95 khaikhalashi usufructuary mortgage 7 years', 'land mortgage bangladesh automatic redemption',
      'খাইখালাসি জমি বন্ধক ৭ বছর', 'জমি বন্ধক রাখলে কত বছর পর ফেরত', 'SAT ধারা ৯৫',
    ],
    plainExplanation: {
      en: 'Strictly restricts agricultural/raiyat land usufructuary mortgages to a "complete usufructuary mortgage" for at most 7 YEARS. Even if the contract writes a longer term, the debt is automatically extinguished upon expiry of the agreed period (max 7 years), and the owner can recover possession via Revenue Officer/SDO/Court.',
      bn: 'ধারা ৯৫ অনুযায়ী প্রজার জমি বন্ধক দিলে তা কেবল "পূর্ণ খাইখালাসি বন্ধক" হতে পারবে এবং এর মেয়াদ কোনোভাবেই ৭ বছরের বেশি হতে পারবে না। ৭ বছর (বা চুক্তির কম সময়) পূর্ণ হলেই জমির ভোগদখল থেকে ঋণ পরিশোধ হয়েছে বলে গণ্য হয়ে ঋণ সম্পূর্ণ বিলুপ্ত হয় এবং মালিক কোনো অতিরিক্ত টাকা ছাড়াই জমি ফেরত পাওয়ার অধিকারী হন।',
    },
    caution: {
      en: 'Unregistered or disguised out-and-out sale deeds (kat-kabala / saaf-kabala) have separate Transfer of Property Act / Registration rules.',
      bn: 'সাফ-কবলা দলিল বা অলিখিত চুক্তির ক্ষেত্রে রেজিস্ট্রেশন ও সম্পত্তি হস্তান্তর আইনের ভিন্ন বিধান প্রযোজ্য হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'SAT আইন ধারা ৯৫: জমির খাইখালাসি বন্ধকের মেয়াদ সর্বোচ্চ ৭ বছর; মেয়াদ শেষে ঋণ আপনাআপনি শোধ বলে গণ্য হয়ে মালিক বিনা টাকায় জমি ফেরত পাবেন।',
      coreRuleEn: 'SAT Act s.95: Usufructuary mortgages on raiyat land are capped at 7 years, after which the debt extinguishes automatically.',
      appliesWhen: 'গ্রাম বা শহরে জমি বন্ধক (খাইখালাসি) দিয়ে টাকা নেওয়ার কত বছর পর জমি ফেরত পাওয়া যায় বা মহাজন জমি না ছাড়লে কী করণীয় জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যাংকের কাছে নিবন্ধিত বন্ধকী ঋণ (অর্থঋণ আদালত আইন ২০০৩)।',
      forum: 'সহকারী কমিশনার (ভূমি) / উপজেলা নির্বাহী কর্মকর্তা / দেওয়ানি আদালত',
    },
    relatedProvisions: ['tpa-58', 'sat-143'],
  },

  // 6. Stamp Act 1899 (5 provisions)
  {
    id: 'stamp-3',
    extKey: 'stamp-3',
    actId: 'act_stamp_1899',
    categories: ['land', 'consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 3',
    title: {
      en: 'Instruments Chargeable with Stamp Duty Under Schedule I (Deeds, Agreements, Affidavits, POA)',
      bn: 'বাংলাদেশে সম্পাদিত কোন কোন দলিল ও চুক্তিতে স্ট্যাম্প শুল্ক বাধ্যতামূলক (স্ট্যাম্প আইন ৩)',
    },
    keywords: [
      'stamp act section 3 instruments chargeable duty', 'agreement contract stamp duty schedule i bangladesh',
      'স্ট্যাম্প আইন ধারা ৩', 'কোন চুক্তিতে কত টাকার স্ট্যাম্প লাগে',
    ],
    plainExplanation: {
      en: 'Makes every instrument listed in Schedule I (conveyance, sale agreement/baynanama, lease, mortgage, partnership, affidavit, power of attorney, indemnity bond, promissory note) legally chargeable with the prescribed Stamp Duty in Bangladesh.',
      bn: 'ধারা ৩ অনুযায়ী তফসিল-১ এ উল্লিখিত প্রতিটি দলিল—যেমন সাফ-কবলা, বায়নাপত্র, ভাড়া/লিজ চুক্তি, পাওয়ার অব অ্যাটর্নি, পার্টনারশিপ চুক্তি, হলফনামা ও অঙ্গীকারনামা বাংলাদেশে সম্পাদিত হলে নির্ধারিত হারে স্ট্যাম্প শুল্ক পরিশোধ করা বাধ্যতামূলক।',
    },
    caution: {
      en: 'Exact stamp duty amounts in Schedule I are periodically revised by Finance Acts (e.g., Finance Act 2025/2026).',
      bn: 'নির্দিষ্ট স্ট্যাম্প ফি-এর পরিমাণ প্রতি বছর অর্থ আইনের (Finance Act) মাধ্যমে হালনাগাদ হয়।',
    },
    modelDigest: {
      coreRuleBn: 'স্ট্যাম্প আইন ধারা ৩: তফসিলভুক্ত প্রতিটি দলিল ও চুক্তিপত্র নির্ধারিত সরকারি স্ট্যাম্প শুল্কের আওতাধীন।',
      coreRuleEn: 'Stamp Act s.3: Schedule I instruments executed or accepted in Bangladesh are legally chargeable with statutory stamp duty.',
      appliesWhen: 'চুক্তিপত্র, হলফনামা বা দলিলে সরকারি স্ট্যাম্প শুল্ক দেওয়া বাধ্যতামূলক কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'আদালতের মামলা দাখিলের কোর্ট-ফি (কোর্ট-ফি আইন ১৮৭০)।',
      forum: 'সাব-রেজিস্ট্রি অফিস / জেলা কালেক্টর / দেওয়ানি আদালত',
    },
    relatedProvisions: ['stamp-17', 'stamp-35'],
  },
  {
    id: 'stamp-17',
    extKey: 'stamp-17',
    actId: 'act_stamp_1899',
    categories: ['land', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 17',
    title: {
      en: 'Mandatory Rule: Instruments Executed in Bangladesh Must Be Stamped Before or At Signing',
      bn: 'দলিলে স্বাক্ষর বা সম্পাদনের পূর্বেই স্ট্যাম্প লাগানো বাধ্যতামূলক (স্ট্যাম্প আইন ১৭)',
    },
    keywords: [
      'stamp act section 17 stamped before or at execution', 'post dated stamp paper deed validity',
      'স্বাক্ষরের আগে স্ট্যাম্প', 'স্ট্যাম্প আইন ধারা ১৭',
    ],
    plainExplanation: {
      en: 'Requires all chargeable instruments executed inside Bangladesh to be stamped BEFORE or AT the exact time of signing/execution—buying stamp paper after signing or attaching later adhesive stamps renders it improperly stamped.',
      bn: 'ধারা ১৭ অনুযায়ী বাংলাদেশে সম্পাদিত শুল্কযোগ্য প্রতিটি দলিল বা চুক্তি স্বাক্ষর ও সম্পাদনের পূর্বে অথবা সম্পাদনের মুহূর্তেই স্ট্যাম্পযুক্ত হতে হবে। স্বাক্ষরের পরের তারিখে কেনা স্ট্যাম্পে চুক্তি বৈধভাবে স্ট্যাম্পযুক্ত হয় না।',
    },
    caution: {
      en: 'Instruments executed abroad can be stamped within 3 months after first arrival in Bangladesh under Section 18.',
      bn: 'বিদেশে সম্পাদিত দলিল বাংলাদেশে আসার ৩ মাসের মধ্যে ধারা ১৮ অনুযায়ী স্ট্যাম্পযুক্ত করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'স্ট্যাম্প আইন ধারা ১৭: বাংলাদেশের ভেতরে সম্পাদিত দলিলে স্বাক্ষরের আগেই বা সময়ে স্ট্যাম্প থাকতে হবে।',
      coreRuleEn: 'Stamp Act s.17: Chargeable instruments executed in Bangladesh must be stamped before or at the time of execution.',
      appliesWhen: 'চুক্তিপত্র স্বাক্ষরের আগে স্ট্যাম্প কিনতে হয় নাকি পরে লাগানো যায় তা জানতে চাইলে।',
      doesNotApplyWhen: 'বিদেশে সম্পাদিত পাওয়ার অব অ্যাটর্নি (ধারা ১৮ ও POA আইন ধারা ৬)।',
      forum: 'জেলা কালেক্টর / দেওয়ানি আদালত',
    },
    relatedProvisions: ['stamp-35', 'poa-6'],
  },
  {
    id: 'stamp-33',
    extKey: 'stamp-33',
    actId: 'act_stamp_1899',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 33',
    title: {
      en: 'Power of Courts & Public Officers to Examine & Impound Unstamped/Under-Stamped Documents',
      bn: 'কম স্ট্যাম্পের বা স্ট্যাম্পহীন দলিল আদালতে বা সরকারি অফিসে দাখিল করলে জব্দ করার ক্ষমতা (স্ট্যাম্প ৩৩)',
    },
    keywords: [
      'stamp act section 33 impound unstamped document', 'insufficient stamp court impound public officer',
      'স্ট্যাম্প ছাড়া দলিল জব্দ ধারা ৩৩', 'ঘাটতি স্ট্যাম্প আটক আদালত',
    ],
    plainExplanation: {
      en: 'Mandates that every judge, arbitrator, or public officer (except police) before whom a chargeable document is produced MUST examine it and legally IMPOUND it if it appears not duly stamped.',
      bn: 'ধারা ৩৩ অনুযায়ী আদালত, সালিসকারী বা (পুলিশ ব্যতীত) কোনো সরকারি কর্মকর্তার সামনে কোনো শুল্কযোগ্য চুক্তি বা দলিল উপস্থাপিত হলে তিনি স্ট্যাম্প যাচাই করবেন এবং ঘাটতি থাকলে তা আইনত জব্দ (impound) করে কালেক্টরের নিকট পাঠাবেন।',
    },
    caution: {
      en: 'Police officers are explicitly exempted from Section 33 impounding duty during routine investigations.',
      bn: 'পুলিশ কর্মকর্তা এই ধারার অধীন স্ট্যাম্প ঘাটতির কারণে দলিল জব্দের আওতার বাইরে।',
    },
    modelDigest: {
      coreRuleBn: 'স্ট্যাম্প আইন ধারা ৩৩: আদালত বা সরকারি অফিস (পুলিশ ছাড়া) স্ট্যাম্পহীন বা কম স্ট্যাম্পের দলিল দেখলে তা জব্দ করতে বাধ্য।',
      coreRuleEn: 'Stamp Act s.33: Courts, arbitrators, and public officers (excluding police) must examine and impound under-stamped instruments.',
      appliesWhen: 'কম স্ট্যাম্পের বা সাদা কাগজের চুক্তিপত্র আদালতে জমা দিলে কী হয় জানতে চাইলে।',
      doesNotApplyWhen: 'মামলার কোর্ট-ফি কম হওয়া (CPC ধারা ১৪৯ ও কোর্ট-ফি আইন)।',
      forum: 'সংশ্লিষ্ট দেওয়ানি আদালত / জেলা কালেক্টর',
    },
    relatedProvisions: ['stamp-35', 'stamp-40'],
  },
  {
    id: 'stamp-35',
    extKey: 'stamp-35',
    actId: 'act_stamp_1899',
    categories: ['consumer', 'land', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 35',
    title: {
      en: 'Unstamped Agreements Inadmissible in Evidence — Curable on Paying Deficit Duty + 10x Penalty',
      bn: 'স্ট্যাম্প ছাড়া চুক্তিপত্র সাক্ষ্যে অগ্রহণযোগ্য—তবে ঘাটতি শুল্ক ও জরিমানা দিয়ে বৈধ করা যায় (ধারা ৩৫)',
    },
    keywords: [
      'stamp act section 35 inadmissible evidence penalty 10 times', 'unstamped contract valid court bangladesh',
      'স্ট্যাম্প ছাড়া চুক্তির বৈধতা ধারা ৩৫', 'সাদা কাগজে চুক্তিপত্র আদালতে চলবে কিনা',
    ],
    plainExplanation: {
      en: 'Bars any unstamped or under-stamped agreement/deed from being admitted in evidence or acted upon by any court or public officer. HOWEVER, under Proviso (a), ordinary agreements/deeds (except promissory notes/bills of exchange/5–10 poisha items) CAN still be admitted into evidence upon paying the deficit stamp duty plus a penalty of 5 BDT or up to 10× the deficit duty!',
      bn: 'ধারা ৩৫ অনুযায়ী যথাযথ স্ট্যাম্প ছাড়া কোনো চুক্তি বা দলিল আদালত বা সরকারি অফিসে সাক্ষ্য হিসেবে গ্রহণযোগ্য নয়। তবে শর্তাংশ (ক) অনুযায়ী সাধারণ চুক্তি/দলিল (প্রমিসরি নোট ও বিল অব এক্সচেঞ্জ ব্যতীত) ঘাটতি স্ট্যাম্প শুল্ক এবং ৫ টাকা বা ঘাটতির ১০ গুণ পর্যন্ত জরিমানা জমা দিলে আদালতে সাক্ষ্য হিসেবে গৃহীত হতে পারে।',
    },
    caution: {
      en: 'For immovable property transfers >100 BDT, Registration Act s.17/49 SEPARATELY bars unregistered deeds—paying Stamp penalty under s.35 cannot cure lack of mandatory Sub-Registry registration!',
      bn: 'জমি বিক্রি বা স্থাবর সম্পত্তির ক্ষেত্রে শুধু স্ট্যাম্প জরিমানা দিলেই দলিল বৈধ হয় না—রেজিস্ট্রেশন আইনের ধারা ১৭/৪৯ অনুযায়ী সাব-রেজিস্ট্রি নিবন্ধনও বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'স্ট্যাম্প আইন ধারা ৩৫: স্ট্যাম্প ছাড়া সাধারণ চুক্তি সাক্ষ্যে অগ্রহণযোগ্য; তবে প্রমিসরি নোট ছাড়া অন্য চুক্তিতে ঘাটতি শুল্ক + সর্বোচ্চ ১০ গুণ জরিমানা দিয়ে সাক্ষ্যে গ্রহণ করানো যায়।',
      coreRuleEn: 'Stamp Act s.35: Unstamped documents are inadmissible unless deficit duty + penalty (up to 10×) is paid (excluding promissory notes/bills).',
      appliesWhen: 'সাদা কাগজে বা কম স্ট্যাম্পে লেখা চুক্তিপত্র/হ্যান্ডনোট/ভাড়া চুক্তি আদালতে প্রমাণ হিসেবে চলবে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'জমির অনিবন্ধিত দলিল (রেজিস্ট্রেশন আইন ধারা ৪৯); প্রমিসরি নোট ও বিল অব এক্সচেঞ্জ যা জরিমানা দিয়েও সংশোধনযোগ্য নয়।',
      forum: 'সংশ্লিষ্ট দেওয়ানি আদালত / জেলা কালেক্টর',
    },
    relatedProvisions: ['stamp-33', 'stamp-62', 'reg-49'],
  },
  {
    id: 'stamp-62',
    extKey: 'stamp-62',
    actId: 'act_stamp_1899',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 62',
    title: {
      en: 'Statutory Fine (Up to 500 Taka) for Signing or Executing Unstamped Instruments',
      bn: 'স্ট্যাম্প ছাড়া চুক্তি, বিল বা দলিলে স্বাক্ষর বা সম্পাদন করার শাস্তি ও জরিমানা (ধারা ৬২)',
    },
    keywords: [
      'stamp act section 62 penalty unstamped signing 500 taka', 'promissory note unstamped fine',
      'স্ট্যাম্প ছাড়া স্বাক্ষরের জরিমানা ধারা ৬২', 'স্ট্যাম্প আইন ৬২',
    ],
    plainExplanation: {
      en: 'Penalizes any person (other than a mere witness) who draws, executes, signs, transfers, or negotiates any chargeable bill, promissory note, or contract without due stamp duty with a fine extending to 500 Taka (higher penalties apply if intent to defraud revenue under s.64).',
      bn: 'ধারা ৬২ অনুযায়ী সাক্ষী ছাড়া অন্য কোনো ব্যক্তি যথাযথ স্ট্যাম্প ছাড়া শুল্কযোগ্য চুক্তি, প্রমিসরি নোট, বা দলিলে স্বাক্ষর, সম্পাদন বা লেনদেন করলে অনধিক ৫০০ টাকা অর্থদণ্ডে দণ্ডনীয় হতে পারেন।',
    },
    caution: {
      en: 'Merely attesting a document as a witness does not attract criminal liability under Section 62.',
      bn: 'দলিলের সাক্ষী হিসেবে স্বাক্ষরকারী ব্যক্তির ওপর ধারা ৬২-এর এই শাস্তি প্রযোজ্য নয়।',
    },
    modelDigest: {
      coreRuleBn: 'স্ট্যাম্প আইন ধারা ৬২: সাক্ষী ছাড়া কেউ স্ট্যাম্পবিহীন শুল্কযোগ্য চুক্তি বা দলিল স্বাক্ষর করলে অনধিক ৫০০ টাকা অর্থদণ্ড হতে পারে।',
      coreRuleEn: 'Stamp Act s.62: Signing/executing chargeable unstamped instruments (except as witness) draws a fine up to 500 BDT.',
      appliesWhen: 'স্ট্যাম্প ছাড়া দলিল বা প্রমিসরি নোট করলে কোনো জরিমানা বা দণ্ড আছে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'দলিল জাল বা প্রতারণামূলকভাবে সম্পাদন করা হলে (দণ্ডবিধি ধারা ৪৬৫/৪৬৮ প্রযোজ্য)।',
      forum: 'ম্যাজিস্ট্রেট আদালত (কালেক্টরের অনুমোদন সাপেক্ষে)',
    },
    relatedProvisions: ['stamp-35', 'stamp-33'],
  },

  // 7. Court-Fees Act 1870 (6 provisions)
  {
    id: 'courtfees-6',
    extKey: 'courtfees-6',
    actId: 'act_court_fees_1870',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 6',
    title: {
      en: 'Mandatory Court-Fee Precondition for Filing Plaints, Appeals & Documents in Courts',
      bn: 'নির্ধারিত কোর্ট-ফি না দিলে মামলা, আপিল বা কোনো দরখাস্ত আদালত গ্রহণ করবে না (ধারা ৬)',
    },
    keywords: [
      'court fees act section 6 mandatory fee filing suit', 'mufassil court document fee',
      'কোর্ট-ফি ছাড়া মামলা গ্রহণ ধারা ৬', 'মামলার কোর্ট ফি আইন',
    ],
    plainExplanation: {
      en: 'Bars any civil or revenue court or public office from receiving, filing, or recording any plaint, memorandum of appeal, or chargeable application unless the prescribed fee under Schedules I–II is paid (subject to court-granted time under s.6(2)/CPC s.149).',
      bn: 'ধারা ৬ অনুযায়ী তফসিল ১ ও ২ অনুযায়ী নির্ধারিত কোর্ট-ফি পরিশোধ না করা পর্যন্ত দেওয়ানি আদালত বা সরকারি অফিস কোনো আরজি, আপিল মেমো বা আবেদনপত্র নথিভুক্ত করবে না (তবে আদালত সময় দিয়ে ঘাটতি ফি দেওয়ার সুযোগ দিতে পারেন)।',
    },
    caution: {
      en: 'Certain criminal petitions and military/statutory documents are exempt under Section 19.',
      bn: 'ধারা ১৯-এর আওতায় বেশ কিছু আবেদন ও ফৌজদারি নথি কোর্ট-ফি থেকে অব্যাহতিপ্রাপ্ত।',
    },
    modelDigest: {
      coreRuleBn: 'কোর্ট-ফি আইন ধারা ৬: নির্ধারিত কোর্ট-ফি পরিশোধ ছাড়া দেওয়ানি মামলা, আপিল বা আবেদন আদালতে গৃহীত হয় না।',
      coreRuleEn: 'Court-fees Act s.6: Documents/plaints/appeals cannot be filed or recorded in court without paying prescribed Schedule fees.',
      appliesWhen: 'আদালতে দেওয়ানি মামলা বা আপিল করতে কোর্ট-ফি আগে দেওয়া বাধ্যতামূলক কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি লিগ্যাল এইডের বিনামূল্যে সেবা বা গ্রাম আদালত (অতি স্বল্প ফিক্সড ফি)।',
      forum: 'সকল দেওয়ানি ও জেলা আদালত',
    },
    relatedProvisions: ['cpc-149', 'courtfees-13', 'courtfees-19'],
  },
  {
    id: 'courtfees-7-iv',
    extKey: 'courtfees-7-iv',
    actId: 'act_court_fees_1870',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 7(iv)',
    title: {
      en: 'Ad Valorem Court-Fee on Declaratory Suits with Consequential Relief & Injunctions',
      bn: 'ঘোষণামূলক মামলা ও নিষেধাজ্ঞার মোকদ্দমায় কোর্ট-ফি হিসাব (কোর্ট-ফি ৭(iv))',
    },
    keywords: [
      'court fees 7 iv declaratory suit consequential relief', 'ad valorem court fee injunction declaration bangladesh',
      'ঘোষণামূলক মামলার কোর্ট ফি', 'কোর্ট ফি আইন ৭(৪)',
    ],
    plainExplanation: {
      en: 'Governs computation of court-fees in suits for movable property without market value, accounts, and crucially suits for a declaratory decree with consequential relief (e.g., declaring a forged deed void + recovery/injunction)—payable ad valorem according to the plaintiff’s stated valuation of relief sought.',
      bn: 'ধারা ৭(iv) অনুযায়ী দলিল বাতিল বা স্বত্ব ঘোষণাসহ আনুষঙ্গিক প্রতিকার (যেমন নিষেধাজ্ঞা বা দখল পুনরুদ্ধার) এবং হিসাব-নিকাশ সংক্রান্ত দেওয়ানি মামলায় বাদী তাঁর আরজিতে প্রতিকারের যে মূল্য নির্ধারণ করবেন সেই মূল্যমান অনুসারে এড-ভ্যালোরেম (আনুপাতিক) কোর্ট-ফি দিতে হবে।',
    },
    caution: {
      en: 'Pure declaratory suits with NO consequential relief under Specific Relief Act s.42 carry only a fixed court-fee under Schedule II Article 17.',
      bn: 'কোনো আনুষঙ্গিক প্রতিকার না চেয়ে শুধু নির্ভেজাল ঘোষণার মামলা হলে আনুপাতিক নয়, নির্ধারিত ফিক্সড কোর্ট-ফি লাগে।',
    },
    modelDigest: {
      coreRuleBn: 'কোর্ট-ফি আইন ধারা ৭(iv): আনুষঙ্গিক প্রতিকারসহ ঘোষণামূলক বা নিষেধাজ্ঞা মামলায় আরজিতে বর্ণিত প্রতিকারের মূল্য অনুযায়ী কোর্ট-ফি নির্ধারিত হয়।',
      coreRuleEn: 'Court-fees Act s.7(iv): Suits for declaration with consequential relief or accounts pay ad valorem fees based on relief valuation.',
      appliesWhen: 'দলিল বাতিল বা স্বত্ব ঘোষণা ও নিষেধাজ্ঞা মামলার কোর্ট-ফি কীভাবে হিসাব হয় জানতে চাইলে।',
      doesNotApplyWhen: 'দখলহীন ব্যক্তির জমি উদ্ধারের মূল স্বত্ব/দখল মামলা (ধারা ৭(v))।',
      forum: 'সহকারী জজ / যুগ্ম জেলা জজ আদালত',
    },
    relatedProvisions: ['courtfees-7-v', 'sra-39', 'sra-42'],
  },
  {
    id: 'courtfees-7-v',
    extKey: 'courtfees-7-v',
    actId: 'act_court_fees_1870',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 7(v)',
    title: {
      en: 'Court-Fee Valuation for Recovery of Possession of Land, Houses & Gardens (Market Value)',
      bn: 'জমি, বাড়ি বা বাগান দখল পুনরুদ্ধারের মামলার কোর্ট-ফি বাজারমূল্যের ভিত্তিতে নির্ধারণ (ধারা ৭(v))',
    },
    keywords: [
      'court fees 7 v suit for possession land house market value', 'land eviction title suit court fee bangladesh',
      'জমি উদ্ধারের মামলার কোর্ট ফি', 'কোর্ট ফি আইন ৭(৫)',
    ],
    plainExplanation: {
      en: 'Requires plaintiffs suing for recovery of possession of land, buildings, or gardens (such as title + khas possession suits) to pay ad valorem court-fees calculated according to the MARKET VALUE of the land, building, or garden (unlike pure s.9 SRA summary possession suits which pay half ad valorem).',
      bn: 'ধারা ৭(v) অনুযায়ী জমি, বাড়ি বা বাগানের দখল পুনরুদ্ধারের মূল দেওয়ানি মামলায় সম্পত্তির বর্তমান বাজারমূল্যের (Market Value) ওপর ভিত্তি করে নির্ধারিত হারে কোর্ট-ফি পরিশোধ করতে হয়।',
    },
    caution: {
      en: 'In Bangladesh, ad valorem court-fee percentages and maximum caps are governed by the Schedule I rates as amended by Finance Acts.',
      bn: 'বর্তমান সর্বোচ্চ কোর্ট-ফি সিলিং ও শতকরা হার কোর্ট-ফি আইনের তফসিল-১ অনুযায়ী প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'কোর্ট-ফি আইন ধারা ৭(v): জমি বা বাড়ি দখল পুনরুদ্ধারের দেওয়ানি মামলায় সম্পত্তির বাজারমূল্য অনুযায়ী কোর্ট-ফি দিতে হয়।',
      coreRuleEn: 'Court-fees Act s.7(v): Court-fees in suits for possession of land, houses, or gardens are computed on the property’s market value.',
      appliesWhen: 'জমি দখল বা উচ্ছেদের দেওয়ানি মামলায় কোর্ট-ফি জমির বাজারদরে নাকি খাজনা হিসেবে হয় জানতে চাইলে।',
      doesNotApplyWhen: '১৪৫ ধারার ফৌজদারি দখল বিরোধ (ম্যাজিস্ট্রেট কোর্ট)।',
      forum: 'দেওয়ানি আদালত',
    },
    relatedProvisions: ['courtfees-7-iv', 'courtfees-12', 'sra-8'],
  },
  {
    id: 'courtfees-12',
    extKey: 'courtfees-12',
    actId: 'act_court_fees_1870',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 12',
    title: {
      en: 'Trial Court Decision on Fee Valuation Is Final Between Parties, Reviewable on Appeal for Revenue',
      bn: 'মামলার মূল্যমান ও কোর্ট-ফি নির্ধারণে বিচারিক আদালতের সিদ্ধান্ত চূড়ান্ত, তবে আপিলে ঘাটতি আদায়যোগ্য (ধারা ১২)',
    },
    keywords: [
      'court fees section 12 valuation decision finality appeal', 'deficit fee appellate court order',
      'মামলার মূল্যমান নির্ধারণ ধারা ১২', 'কোর্ট ফি কম দিলে আপিলে কী হয়',
    ],
    plainExplanation: {
      en: 'Makes the trial court’s decision on valuation for fee computation final as between the plaintiff and defendant. However, if an appellate/revisional court detects under-valuation to the detriment of Government revenue, it orders the party to pay the deficit before proceeding (failing which the suit/appeal may be dismissed).',
      bn: 'ধারা ১২ অনুযায়ী মামলার কোর্ট-ফি নির্ধারণের প্রশ্নে প্রথম আদালতের সিদ্ধান্ত বাদী-বিবাদীর মধ্যে চূড়ান্ত। তবে আপিল বা রিভিশন আদালত যদি দেখেন যে সরকারি রাজস্বের ক্ষতি করে কম মূল্যমান দেখানো হয়েছে, তবে অতিরিক্ত ফি পরিশোধের আদেশ দেবেন (না দিলে মামলা/আপিল খারিজ হতে পারে)।',
    },
    caution: {
      en: 'Valuation determines not only court-fee but also which civil court tier (Assistant Judge vs Joint District Judge) holds pecuniary jurisdiction.',
      bn: 'মামলার মূল্যমান কেবল কোর্ট-ফি নয়, কোন জজ আদালতে মামলা চলবে (আর্থিক এখতিয়ার) সেটিও নির্ধারণ করে।',
    },
    modelDigest: {
      coreRuleBn: 'কোর্ট-ফি আইন ধারা ১২: মূল্যমান নির্ধারণে বিচারিক আদালতের আদেশ চূড়ান্ত; তবে আপিল পর্যায়ে রাজস্ব ঘাটতি ধরা পড়লে বকেয়া কোর্ট-ফি আদায়ের আদেশ দেওয়া হয়।',
      coreRuleEn: 'Court-fees Act s.12: Trial court valuation is final inter partes, subject to appellate/revisional correction for revenue deficit.',
      appliesWhen: 'বিবাদী মামলার মূল্যমান বা কোর্ট-ফি কম হওয়ার আপত্তি তুললে কী হয় জানতে চাইলে।',
      doesNotApplyWhen: 'CPC ধারা ৮৯ক অনুযায়ী মধ্যস্থতায় কোর্ট-ফি ফেরত।',
      forum: 'দেওয়ানি আদালত ও আপিল/রিভিশন আদালত',
    },
    relatedProvisions: ['courtfees-6', 'cpc-149'],
  },
  {
    id: 'courtfees-13',
    extKey: 'courtfees-13',
    actId: 'act_court_fees_1870',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 13',
    title: {
      en: 'Full Refund Certificate of Appeal Court-Fee Upon Remand or Wrongful Plaint Rejection',
      bn: 'আপিলের পর মামলা পুনর্বিচারে (Remand) পাঠালে বা ভুল আরজি প্রত্যাখ্যানে পূর্ণ কোর্ট-ফি ফেরত (ধারা ১৩)',
    },
    keywords: [
      'court fees section 13 refund remand appeal collector certificate', 'court fee refund bangladesh remand',
      'মামলা রিমান্ড হলে কোর্ট-ফি ফেরত ধারা ১৩', 'আপিলের কোর্ট ফি ফেরত',
    ],
    plainExplanation: {
      en: 'Entitles an appellant to a full Court-Fee Refund Certificate from the Collector if the Appellate Court orders reception of a wrongly rejected plaint/appeal OR remands the suit under Order XLI Rule 23 CPC for a second decision on the whole suit.',
      bn: 'ধারা ১৩ অনুযায়ী নিম্ন আদালত অন্যায়ভাবে কোনো আরজি/আপিল প্রত্যাখ্যান করার পর আপিল আদালত তা গ্রহণের নির্দেশ দিলে অথবা পুরো মামলাটি পুনর্বিচারের (Order XLI Rule 23 Remand) জন্য ফেরত পাঠালে আপিল আদালত আপিলকারীকে জেলা কালেক্টর থেকে পূর্ণ কোর্ট-ফি ফেরত পাওয়ার সনদ দেবেন।',
    },
    caution: {
      en: 'In addition to Section 13 remand refunds, CPC Section 89A(8) provides a court-fee refund certificate when parties settle through court-annexed mediation.',
      bn: 'রিমান্ড ছাড়াও CPC ধারা ৮৯ক অনুযায়ী আদালতের মধ্যস্থতায় আপস হলে কোর্ট-ফি ফেরত পাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'কোর্ট-ফি আইন ধারা ১৩: মামলা রিমান্ডে পাঠালে বা অন্যায়ভাবে বাতিল আরজি আপিলে মঞ্জুর হলে আপিলকারী কালেক্টর থেকে পূর্ণ আপিল কোর্ট-ফি ফেরত পাবেন।',
      coreRuleEn: 'Court-fees Act s.13: Appellant gets a Collector certificate for full refund of appeal court-fee upon full remand or wrongful rejection reversal.',
      appliesWhen: 'আপিল জেতার পর বা মামলা রিমান্ডে গেলে জমা দেওয়া কোর্ট-ফি ফেরত পাওয়া যায় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'আপিলের পর মামলার ওপর চূড়ান্ত হার-জিত হলে স্বাভাবিক ক্ষেত্রে কোর্ট-ফি ফেরত (তখন মামলার খরচ/Cost ডিক্রি হয়)।',
      forum: 'আপিল আদালত ও জেলা কালেক্টর',
    },
    relatedProvisions: ['cpc-89a', 'courtfees-6'],
  },
  {
    id: 'courtfees-19',
    extKey: 'courtfees-19',
    actId: 'act_court_fees_1870',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 19',
    title: {
      en: 'Exemptions from Court-Fees (Post-1st Hearing Written Statements, Prisoner Petitions, Certain Public Cases)',
      bn: 'যে সকল নথি ও আবেদনে কোনো কোর্ট-ফি লাগে না (কোর্ট-ফি আইন ১৯)',
    },
    keywords: [
      'court fees section 19 exemptions', 'written statement prisoner petition no court fee',
      'কোর্ট-ফি মওকুফ ধারা ১৯', 'কোন আবেদনে কোর্ট ফি লাগে না',
    ],
    plainExplanation: {
      en: 'Lists documents completely exempt from any court-fee—including written statements called for by the Court after the first hearing, applications by prisoners/persons in custody (except vakalatnama), bail bonds/recognizances in criminal cases, and police/public servant complaints regarding cognizable/official offenses.',
      bn: 'ধারা ১৯ অনুযায়ী প্রথম শুনানির পর আদালত তলব করলে লিখিত জবাব, হাজতে/কারাগারে থাকা ব্যক্তির আবেদন (ওকালতনামা ব্যতীত), ফৌজদারি মামলার জামিননামা বা বন্ড এবং সরকারি কর্মচারী কর্তৃক দায়েরকৃত নির্দিষ্ট অভিযোগে কোনো কোর্ট-ফি লাগে না।',
    },
    caution: {
      en: 'Indigent ("pauper") civil litigants unable to pay court-fees may separately sue without upfront fees under CPC Order XXXIII.',
      bn: 'আর্থিকভাবে অসচ্ছল ব্যক্তিরা নিঃস্ব (Pauper) হিসেবে বিনা কোর্ট-ফিতে মামলা করার জন্য CPC Order XXXIII ও লিগ্যাল এইডে আবেদন করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'কোর্ট-ফি আইন ধারা ১৯: হাজতি আসামির আবেদন, ফৌজদারি জামিননামা এবং আদালত তলবকৃত পরবর্তী জবাবে কোনো কোর্ট-ফি লাগে না।',
      coreRuleEn: 'Court-fees Act s.19: Exempts prisoner petitions, criminal bail bonds, and court-ordered later written statements from court-fees.',
      appliesWhen: 'হাজতি বা সাধারণ আবেদনে কোর্ট-ফি মওকুফ হয় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ অর্থ বা জমি মামলার মূল আরজি (ধারা ৭ অনুযায়ী ফি প্রযোজ্য)।',
      forum: 'ফৌজদারি ও দেওয়ানি আদালত',
    },
    relatedProvisions: ['courtfees-6', 'legalaid-16'],
  },

  // 8. Easements Act 1882 (6 provisions)
  {
    id: 'easement-4',
    extKey: 'easement-4',
    actId: 'act_easements_1882',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 4',
    title: {
      en: 'Legal Meaning of Easement: Right of Way, Light, Air & Drainage Over Neighbour’s Land',
      bn: 'সুখাধিকার (Easement): প্রতিবেশীর জমির ওপর দিয়ে চলাচল, আলো-বাতাস ও পানি নিষ্কাশনের অধিকার (ধারা ৪)',
    },
    keywords: [
      'easements act section 4 definition bangladesh', 'neighbour passage light air drainage right',
      'ইজমেন্ট আইন ধারা ৪', 'প্রতিবেশীর জমি দিয়ে রাস্তা ও পানি নিষ্কাশনের অধিকার',
    ],
    plainExplanation: {
      en: 'Defines an easement as the legal right an owner or occupier of a plot ("dominant heritage") holds over another person’s land ("servient heritage")—such as walking across a pathway, receiving natural sunlight/air, or draining rainwater—for beneficial enjoyment of their own land.',
      bn: 'ধারা ৪ অনুযায়ী নিজের জমি বা বাড়ির স্বাভাবিক ব্যবহার ও উপভোগের জন্য প্রতিবেশী বা অন্যের জমির ওপর দিয়ে রাস্তা/চলাচল, আলো-বাতাস গ্রহণ বা পানি নিষ্কাশনের যে আইনগত অধিকার জন্মায়, তাকেই সুখাধিকার (Easement) বলে।',
    },
    caution: {
      en: 'An easement gives a right to USE (e.g., passage or drainage), NOT ownership title to the neighbour’s soil.',
      bn: 'সুখাধিকার মানে প্রতিবেশীর জমির মালিকানা পাওয়া নয়—বরং কেবল রাস্তা বা পানি নিষ্কাশন ব্যবহারের আইনি অধিকার।',
    },
    modelDigest: {
      coreRuleBn: 'ইজমেন্ট আইন ধারা ৪: নিজের বাড়ি/জমি ব্যবহারের জন্য অন্যের জমির ওপর দিয়ে পথচলা, আলো-বাতাস বা পানি প্রবাহের আইনি অধিকারকে সুখাধিকার বলে।',
      coreRuleEn: 'Easements Act s.4: Right held by a land owner/occupier over adjacent land of another (way, light, air, drainage) for beneficial enjoyment.',
      appliesWhen: 'প্রতিবেশীর জমির ওপর দিয়ে চলাচলের পথ বা পানি নিষ্কাশনের অধিকার (Easement) কী জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি বা জনসাধারণের সাধারণ রাস্তা দখল/বন্ধ করা (CrPC ধারা ১৩৩)।',
      forum: 'সহকারী জজ (দেওয়ানি) আদালত',
    },
    relatedProvisions: ['easement-13', 'easement-15', 'easement-35'],
  },
  {
    id: 'easement-13',
    extKey: 'easement-13',
    actId: 'act_easements_1882',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 13',
    title: {
      en: 'Easement of Necessity: Mandatory Right of Way for Landlocked Plots After Sale or Partition',
      bn: 'জমি কিনলে বা বাটোয়ারা করলে যাতায়াতের একমাত্র পথ হিসেবে অপরিহার্য সুখাধিকার (ধারা ১৩)',
    },
    keywords: [
      'easement of necessity section 13 landlocked plot', 'blocked pathway after partition sale land bangladesh',
      'জমি কেনার পর রাস্তা না থাকলে ধারা ১৩', 'আবদ্ধ জমির চলাচলের পথ ইজমেন্ট',
    ],
    plainExplanation: {
      en: 'Creates an "easement of necessity" whenever property is transferred, bequeathed, or partitioned so that the buyer/heir’s plot becomes landlocked without external access: the buyer or co-sharer is legally entitled to a necessary right of way/drainage over the transferor’s or partitioned adjacent share, regardless of whether 20 years have passed.',
      bn: 'ধারা ১৩ অনুযায়ী জমি ক্রয়, হেবা বা ওয়ারিশদের মধ্যে বাটোয়ারা/ভাগ-বণ্টনের কারণে কোনো অংশের যাতায়াত বা পানি নিষ্কাশনের আর কোনো বিকল্প পথ না থাকলে ক্রেতা বা অংশীদার বিক্রেতা বা শরিকের পাশের জমির ওপর দিয়ে অপরিহার্য চলাচলের পথ (Easement of Necessity) পাওয়ার আইনগত অধিকারী—এর জন্য ২০ বছর অপেক্ষা করতে হয় না।',
    },
    caution: {
      en: 'Applies strictly to "absolute necessity" (when NO other access exists) arising from common ownership severance (sale/gift/partition)—mere convenience is insufficient.',
      bn: 'অন্য বিকল্প রাস্তা থাকলে শুধু সুবিধার জন্য "অপরিহার্য সুখাধিকার" দাবি করা যায় না—চলাচলের কোনো বিকল্প পথ না থাকলেই কেবল এটি প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ইজমেন্ট আইন ধারা ১৩: জমি ক্রয় বা বাটোয়ারার ফলে কোনো জমি পথরুদ্ধ হলে বিক্রেতা বা শরিকের জমির ওপর দিয়ে যাতায়াতের অপরিহার্য পথের অধিকার (অপেক্ষা ছাড়াই) জন্মে।',
      coreRuleEn: 'Easements Act s.13: Grants immediate easement of necessity (right of way) for landlocked plots created via transfer or partition.',
      appliesWhen: 'পেছনের জমি কিনে বা শরিকদের বাটোয়ারায় রাস্তাহীন হয়ে পড়লে যাতায়াতের পথ পাওয়া যাবে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'সম্পূর্ণ ভিন্ন দুই মালিকের জমি যাদের আগে কখনো একক মালিকানা ছিল না (সেক্ষেত্রে ২০ বছরের ধারা ১৫ বা পারস্পরিক চুক্তি প্রযোজ্য)।',
      forum: 'দেওয়ানি আদালত',
    },
    relatedProvisions: ['easement-4', 'easement-15', 'easement-35'],
  },
  {
    id: 'easement-15',
    extKey: 'easement-15',
    actId: 'act_easements_1882',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 15',
    title: {
      en: 'Acquiring Permanent Easement (Right of Way, Light, Air, Support) by 20-Year Peaceable Use',
      bn: 'টানা ২০ বছর বিনা বাধায় ব্যবহারে রাস্তা, আলো-বাতাস ও পয়ঃনিষ্কাশনের স্থায়ী অধিকার অর্জন (ধারা ১৫)',
    },
    keywords: [
      'easements act section 15 20 years prescription', '20 years pathway light air right bangladesh',
      '২০ বছর ব্যবহারে রাস্তার অধিকার ধারা ১৫', 'প্রতিবেশী আলো বাতাস বন্ধ করলে',
    ],
    plainExplanation: {
      en: 'Establishes an absolute right of easement where light, air, support, right of way, or drainage has been peaceably, openly, and as of right enjoyed without interruption for 20 YEARS (ending within 2 years prior to filing suit); against Government land, the required period is 60 years.',
      bn: 'ধারা ১৫ অনুযায়ী কেউ যদি প্রকাশ্যে ও বিনা বাধায় অধিকার হিসেবে টানা ২০ বছর অন্যের জমির ওপর দিয়ে পথচলা, জানালা দিয়ে আলো-বাতাস গ্রহণ বা দেয়ালের সাপোর্ট ব্যবহার করে থাকেন (এবং মামলা করার পূর্বের ২ বছরের মধ্যে তা সচল থাকে), তবে তিনি স্থায়ী সুখাধিকার অর্জন করেন (সরকারি জমির ক্ষেত্রে ৬০ বছর)।',
    },
    caution: {
      en: 'Use by mere temporary permission/license from the neighbour ("দয়ার ওপর") does not ripen into a 20-year prescriptive easement.',
      bn: 'প্রতিবেশীর লিখিত বা শর্তাধীন অস্থায়ী অনুমতি নিয়ে ব্যবহার করলে ২০ বছর পরেও স্থায়ী সুখাধিকার জন্মায় না।',
    },
    modelDigest: {
      coreRuleBn: 'ইজমেন্ট আইন ধারা ১৫: বিনা বাধায় ও প্রকাশ্যে টানা ২০ বছর (সরকারি জমিতে ৬০ বছর) পথ বা আলো-বাতাস ভোগ করলে স্থায়ী সুখাধিকার প্রতিষ্ঠিত হয়।',
      coreRuleEn: 'Easements Act s.15: 20 years peaceable, open enjoyment as of right (60 yrs vs Govt) creates a permanent prescriptive easement.',
      appliesWhen: 'দীর্ঘ ২০ বছর ধরে ব্যবহার করা রাস্তা বা জানালার আলো-বাতাস প্রতিবেশী হঠাৎ দেয়াল তুলে বন্ধ করে দিলে কী অধিকার আছে জানতে চাইলে।',
      doesNotApplyWhen: '১২ বছর জমি দখলে রেখে মালিকানা দাবি (তামাদি আইন ধারা ২৮ — ওটা Adverse Possession, ইজমেন্ট নয়)।',
      forum: 'সহকারী জজ (দেওয়ানি) আদালত',
    },
    relatedProvisions: ['easement-13', 'easement-35', 'easement-47', 'limitation-28'],
  },
  {
    id: 'easement-33',
    extKey: 'easement-33',
    actId: 'act_easements_1882',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 33',
    title: {
      en: 'Civil Suit for Compensation Against Substantial Disturbance of Passage, Light or Drainage',
      bn: 'চলাচলের পথ, আলো-বাতাস বা ড্রেন বন্ধ করে ক্ষতি করলে ক্ষতিপূরণের মামলা (ইজমেন্ট ৩৩)',
    },
    keywords: [
      'easements act section 33 suit disturbance compensation', 'blocking light air substantial damage',
      'রাস্তা বা আলো বাতাস বন্ধের ক্ষতিপূরণ ধারা ৩৩', 'ইজমেন্ট আইন ধারা ৩৩',
    ],
    plainExplanation: {
      en: 'Authorizes the owner or occupier of a dominant property to sue for monetary compensation whenever anyone disturbs their easement—provided the obstruction causes "substantial damage" (materially diminishing property value, habitability, or business usability).',
      bn: 'ধারা ৩৩ অনুযায়ী প্রতিবেশী বা কোনো ব্যক্তি যদি বেআইনিভাবে চলাচলের পথ, প্রাকৃতিক আলো-বাতাস বা পানি নিষ্কাশন বাধাগ্রস্ত করে এবং এর ফলে বাড়ি বা জমির মূল্য কমে যাওয়া বা বসবাসের গুরুতর ক্ষতি হয়, তবে মালিক বা দখলদার দেওয়ানি আদালতে ক্ষতিপূরণের মামলা করতে পারবেন।',
    },
    caution: {
      en: 'Minor inconvenience without actual substantial damage may not succeed under Section 33.',
      bn: 'সামান্য অসুবিধা হলেই নয়—সম্পত্তির মূল্য বা বসবাসযোগ্যতার উল্লেখযোগ্য ক্ষতির প্রমাণ থাকতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'ইজমেন্ট আইন ধারা ৩৩: রাস্তা, আলো-বাতাস বা ড্রেন বন্ধ করে বাড়ির মূল্য বা ব্যবহারের বড় ক্ষতি করলে ক্ষতিপূরণের দেওয়ানি মামলা করা যায়।',
      coreRuleEn: 'Easements Act s.33: Owner/occupier may sue for compensation when easement disturbance causes substantial damage.',
      appliesWhen: 'প্রতিবেশী দেয়াল বা বেড়া দিয়ে চলাচলের পথ বা আলো-বাতাস আটকে ক্ষতি করলে ক্ষতিপূরণ মামলা করা যায় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি সড়ক বা জনসাধারণের রাস্তা অবরোধ (CrPC ধারা ১৩৩ ও পৌরসভা/সিটি কর্পোরেশন আইন)।',
      forum: 'দেওয়ানি আদালত',
    },
    relatedProvisions: ['easement-35', 'easement-15'],
  },
  {
    id: 'easement-35',
    extKey: 'easement-35',
    actId: 'act_easements_1882',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 35',
    title: {
      en: 'Court Injunction to Stop Ongoing or Threatened Obstruction of Easement (Wall/Fence Removal)',
      bn: 'চলাচলের পথ বা আলো-বাতাস বন্ধে দেয়াল/বেড়া নির্মাণ ঠেকাতে নিষেধাজ্ঞার মামলা (ইজমেন্ট ৩৫)',
    },
    keywords: [
      'easements act section 35 injunction restrain obstruction', 'stop neighbour wall blocking passage',
      'রাস্তা বন্ধের দেয়াল ভাঙার নিষেধাজ্ঞা ধারা ৩৫', 'ইজমেন্ট নিষেধাজ্ঞা মামলা',
    ],
    plainExplanation: {
      en: 'Empowers Civil Courts (together with Specific Relief Act ss.52–57) to issue temporary and permanent injunctions—including mandatory injunctions demolishing newly erected walls/barriers—both where an easement is already obstructed AND where obstruction is imminently threatened.',
      bn: 'ধারা ৩৫ (সুনির্দিষ্ট প্রতিকার আইন ধারা ৫২–৫৭ সহ) অনুযায়ী প্রতিবেশী চলাচলের পথ, আলো-বাতাস বা ড্রেন বন্ধ করে দেয়াল তুললে বা তোলার হুমকি দিলে তা বন্ধ করতে বা তোলা দেয়াল অপসারণ (Mandatory Injunction) করতে দেওয়ানি আদালতে নিষেধাজ্ঞার মামলা করা যায়।',
    },
    caution: {
      en: 'Urgent temporary stay (ad-interim injunction) should be sought immediately before the neighbour finishes construction.',
      bn: 'নির্মাণকাজ সম্পন্ন হওয়ার আগেই দ্রুত আদালতে অস্থায়ী নিষেধাজ্ঞার (Temporary Injunction) আবেদন করা কার্যকর।',
    },
    modelDigest: {
      coreRuleBn: 'ইজমেন্ট আইন ধারা ৩৫: পথ বা আলো-বাতাস আটকে দেয়াল নির্মাণ বন্ধ বা ভাঙতে দেওয়ানি আদালতে নিষেধাজ্ঞার (Injunction) মামলা করা যায়।',
      coreRuleEn: 'Easements Act s.35: Grants prohibitory or mandatory injunctions under SRA ss.52–57 against actual or threatened easement disturbance.',
      appliesWhen: 'প্রতিবেশী রাস্তা বন্ধ করে দেয়াল তুলছে বা তোলার চেষ্টা করছে—কীভাবে স্থগিতাদেশ/নিষেধাজ্ঞা পাওয়া যাবে জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি রাস্তায় স্থাপনা (CrPC ধারা ১৩৩ অনুযায়ী ম্যাজিস্ট্রেট আদালতের প্রতিকার)।',
      forum: 'সহকারী জজ (দেওয়ানি) আদালত',
    },
    relatedProvisions: ['easement-33', 'easement-13', 'sra-54'],
  },
  {
    id: 'easement-47',
    extKey: 'easement-47',
    actId: 'act_easements_1882',
    categories: ['land'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 47',
    title: {
      en: 'Extinction of Easement After Continuous 20 Years of Non-Use / Non-Enjoyment',
      bn: 'টানা ২০ বছর ব্যবহার না করলে রাস্তা বা সুখাধিকার আইনত বিলুপ্ত হয় (ইজমেন্ট ৪৭)',
    },
    keywords: [
      'easements act section 47 extinction 20 years non enjoyment', 'lost right of way non use',
      '২০ বছর ব্যবহার না করলে সুখাধিকার নষ্ট ধারা ৪৭', 'ইজমেন্ট আইন ধারা ৪৭',
    ],
    plainExplanation: {
      en: 'States that a continuous easement (or a discontinuous easement such as a right of way) is legally EXTINGUISHED when it ceases to be enjoyed for an unbroken period of 20 years.',
      bn: 'ধারা ৪৭ অনুযায়ী অর্জিত কোনো সুখাধিকার (যেমন চলাচলের পথ, আলো-বাতাস বা ড্রেন) যদি টানা ২০ বছর যাবৎ আদৌ ব্যবহার বা ভোগ না করা হয়, তবে সেই সুখাধিকার আইনত বিলুপ্ত হয়ে যায়।',
    },
    caution: {
      en: 'Temporary non-use for a few months/years—especially under forced obstruction—does not extinguish the right until 20 unbroken years elapse.',
      bn: 'কিছুদিন বা কয়েক বছর ব্যবহার বন্ধ থাকলেই অধিকার নষ্ট হয় না—টানা ২০ বছর পূর্ণ না হওয়া পর্যন্ত তা বিলুপ্ত হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'ইজমেন্ট আইন ধারা ৪৭: কোনো সুখাধিকার টানা ২০ বছর অব্যবহৃত থাকলে তা আইনগতভাবে বিলুপ্ত হয়ে যায়।',
      coreRuleEn: 'Easements Act s.47: An easement is extinguished when not enjoyed for an unbroken period of 20 years.',
      appliesWhen: 'বহু বছর ধরে ব্যবহার না করা পুরোনো পথ বা ড্রেনের অধিকার এখনো বহাল আছে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'জমির নিজের মালিকানা স্বত্ব (যা ১২ বছরের প্রতিকূল দখল বা বৈধ হস্তান্তর ছাড়া বিলুপ্ত হয় না)।',
      forum: 'দেওয়ানি আদালত',
    },
    relatedProvisions: ['easement-15', 'easement-4'],
  },
];

// 1. Upsert Acts
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of newActs) actMap.set(a.id, a);
for (const [id, patch] of Object.entries(ACT_UPDATES)) {
  const prev = actMap.get(id);
  if (prev) actMap.set(id, { ...prev, ...patch });
}
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// 2. Refresh Existing Provisions cleanly + Add New Provisions
const provMap = new Map(existing.map((p) => [p.id, p]));
let refreshedCount = 0;
let addedCount = 0;

for (const ref of EXISTING_REFRESH) {
  const ext = getExt(ref.key);
  const prev = provMap.get(ref.id);
  if (!prev) throw new Error(`Expected existing provision missing: ${ref.id}`);
  const next = {
    ...prev,
    originalText: ext.text,
    originalLanguage: ext.lang,
    sourceUrl: ext.url,
    retrievalDate: TODAY,
    effectiveDate: ref.effectiveDate || prev.effectiveDate,
    reviewStatus: 'verified',
  };
  if (ref.plainExplanation) next.plainExplanation = ref.plainExplanation;
  provMap.set(ref.id, next);
  refreshedCount++;
}

for (const raw of newProvisions) {
  const ext = getExt(raw.extKey);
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
  if (provMap.has(fullProv.id)) throw new Error(`Unexpected collision on new ID: ${fullProv.id}`);
  provMap.set(fullProv.id, fullProv);
  addedCount++;
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(actsPath, JSON.stringify(mergedActs, null, 2) + '\n', 'utf8');
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');

console.log(`Tier 10 applied: +${addedCount} new provisions, ~${refreshedCount} existing provisions refreshed verbatim from bdlaws.`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
