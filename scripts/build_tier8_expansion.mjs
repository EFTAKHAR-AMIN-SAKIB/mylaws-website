import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier8_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const TODAY = '2026-12-03';

const newActs = [
  {
    id: 'act_union_parishad_2009',
    name: {
      en: 'Local Government (Union Parishad) Act, 2009',
      bn: 'স্থানীয় সরকার (ইউনিয়ন পরিষদ) আইন, ২০০৯',
    },
    actNumber: 'Act LXI of 2009',
    year: 2009,
    categories: ['rights', 'land', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1027.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs rural Union Parishad administration (amended through 2026): development functions & reserved women-member 1/3 project chairs (s.47), mandatory Citizen Charter (s.49), local taxes/trade licenses (s.65), tax valuation objections (s.69), penalties up to 15,000 BDT + 200/day (s.89), and signed written licenses/permissions (s.103).',
      bn: 'ইউনিয়ন পরিষদের কার্যক্রম (২০২৬ সংশোধনসহ): উন্নয়ন ও নারী সদস্যদের ১/৩ প্রকল্প চেয়ারম্যান পদ (৪৭), নাগরিক সনদ প্রকাশ (৪৯), স্থানীয় কর ও ট্রেড লাইসেন্স (৬৫), কর মূল্যায়ন আপত্তি (৬৯), সর্বোচ্চ ১৫,০০০ টাকা ও দৈনিক ২০০ টাকা জরিমানা (৮৯) এবং লিখিত লাইসেন্স (১০৩)।',
    },
  },
  {
    id: 'act_city_corporation_2009',
    name: {
      en: 'Local Government (City Corporation) Act, 2009',
      bn: 'স্থানীয় সরকার (সিটি কর্পোরেশন) আইন, ২০০৯',
    },
    actNumber: 'Act LX of 2009',
    year: 2009,
    categories: ['rights', 'consumer', 'land'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1026.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs metropolitan City Corporations (amended through 2026): municipal duties (s.41), yearly-updated Citizen Charter (s.44), holding/local taxes & fees (s.82), holding-tax assessment objections (s.88), general offence penalties up to 5,000 BDT + 500/day (s.93), mandatory City Corp registration of private hospitals/clinics/diagnostics (s.112), and Government appeal (s.116).',
      bn: 'সিটি কর্পোরেশনের সেবা ও নিয়ন্ত্রণ আইন (২০২৬ সংশোধনসহ): পৌর কার্যাবলি (৪১), বার্ষিক হালনাগাদকৃত নাগরিক সনদ (৪৪), হোল্ডিং ট্যাক্স/কর আরোপ (৮২), কর মূল্যায়ন আপত্তি (৮৮), দণ্ড (৯৩), প্রাইভেট হাসপাতাল/ক্লিনিক/ডায়াগনস্টিক নিবন্ধন (১১২) ও সরকারের কাছে আপিল (১১৬)।',
    },
  },
  {
    id: 'act_vat_2012',
    name: {
      en: 'Value Added Tax and Supplementary Duty Act, 2012',
      bn: 'মূল্য সংযোজন কর ও সম্পূরক শুল্ক আইন, ২০১২',
    },
    actNumber: 'Act XLVII of 2012',
    year: 2012,
    categories: ['consumer', 'work', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1106.html',
    legalStatus: 'active',
    notes: {
      en: 'Active indirect tax law replacing the repealed 1991 VAT Act: mandatory BIN registration & services requiring BIN (MFS merchant account, import/export, tender) (s.4), visible display of VAT certificate (s.13), VAT liability (s.16), mandatory VAT tax invoice/Mushak-6.3 (s.51), refunds/carry-forward (s.68, s.72), penalties (s.85), fake VAT invoice offences (s.111), and 90-day Tribunal appeals (s.122).',
      bn: '১৯৯১ সালের রহিত ভ্যাট আইন প্রতিস্থাপনকারী সক্রিয় আইন: মূসক নিবন্ধন ও BIN বাধ্যতামূলক সেবা (৪), ব্যবসা স্থানে সনদ প্রদর্শন (১৩), কর দায়বদ্ধতা (১৬), কর চালানপত্র/মূসক-৬.৩ প্রদান (৫১), রিফান্ড ও সমন্বয় (৬৮, ৭২), জরিমানা (৮৫), ভুয়া চালান অপরাধে ১ বছর জেল (১১১) ও ৯০ দিনে আপিল (১২২)।',
    },
  },
  {
    id: 'act_bank_company_1991',
    name: {
      en: 'Bank Company Act, 1991',
      bn: 'ব্যাংক-কোম্পানী আইন, ১৯৯১',
    },
    actNumber: 'Act XIV of 1991',
    year: 1991,
    categories: ['consumer', 'rights', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-751.html',
    legalStatus: 'active',
    notes: {
      en: 'Regulates commercial banks in Bangladesh (with 2023 amendments): restrictions on insider/director loans (s.27), defaulter CIB bars (s.27AA), Willful Defaulter identification, 30-day Bangladesh Bank appeal & foreign travel/trade-license restrictions (s.27B), 10-year unclaimed deposits claimable from Bangladesh Bank (s.35), depositor liquidation priority (s.74), and binding bank account/locker nominee rights (s.103, s.107).',
      bn: 'বাণিজ্যিক ব্যাংক নিয়ন্ত্রণ ও আমানতকারী সুরক্ষা আইন (২০২৩ সংশোধনীসহ): পরিচালক ঋণ সীমাবদ্ধতা (২৭), খেলাপি ঋণ নিষেধাজ্ঞা (২৭কক), ইচ্ছাকৃত খেলাপি তালিকা ও ৩০ দিনে বাংলাদেশ ব্যাংকে আপিল/বিদেশ ভ্রমণ নিষেধাজ্ঞা (২৭খ), ১০ বছরের অদাবিকৃত আমানত ফেরত (৩৫), অবসায়নে অগ্রাধিকার (৭৪) ও ব্যাংক হিসাব/লকারের নমিনি অধিকার (১০৩, ১০৭)।',
    },
  },
  {
    id: 'act_deposit_protection_2026',
    name: {
      en: 'Deposit Protection Act, 2026',
      bn: 'আমানত সুরক্ষা আইন, ২০২৬',
    },
    actNumber: 'Act of 2026 (Act-1703)',
    year: 2026,
    categories: ['consumer', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1703.html',
    legalStatus: 'active',
    notes: {
      en: '2026 statute replacing the repealed Bank Deposit Insurance Act 2000 & 2025 Ordinance: empowers Bangladesh Bank Deposit Protection Department (s.4), guarantees protected deposits up to 2 lakh BDT per depositor per member institution (reviewable every 3 years, s.21), requires payout within 7 working days of liquidator list (s.23), 30-day review objections (s.24), and 10-year claim window for unclaimed payouts (s.25).',
      bn: 'রহিত ব্যাংক আমানত বীমা আইন ২০০০ ও ২০২৫ অধ্যাদেশ প্রতিস্থাপনকারী ২০২৬ সালের নতুন আইন: বাংলাদেশ ব্যাংকের আমানত সুরক্ষা বিভাগ (৪), প্রতি আমানতকারীর সর্বোচ্চ ২ লক্ষ টাকা পর্যন্ত সুরক্ষিত আমানত (প্রতি ৩ বছরে পুনর্নির্ধারণযোগ্য, ২১), ৭ কার্যদিবসে অর্থ পরিশোধ (২৩), ৩০ দিনে আপত্তি (২৪) ও ১০ বছর পর্যন্ত অদাবিকৃত অর্থ দাবি (২৫)।',
    },
  },
  {
    id: 'act_insurance_2010',
    name: {
      en: 'Insurance Act, 2010',
      bn: 'বীমা আইন, ২০১০',
    },
    actNumber: 'Act XIII of 2010',
    year: 2010,
    categories: ['consumer', 'rights', 'family'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1037.html',
    legalStatus: 'active',
    notes: {
      en: 'Regulates life & non-life insurance policyholders via IDRA: nominee designation & payment receipt (s.57), 2-year incontestability rule preventing insurer from voiding life policies except for proved material fraud (s.68), IDRA small-claim binding adjudication (s.71), mandatory Bank Rate + 5% monthly interest when claims remain unpaid >90 days (s.72), Dispute Resolution Committee (s.73), lapse warning notices within 3 months (s.85), and policyholder surrender rights after 2 years (s.89).',
      bn: 'আইডিআরএ (IDRA) অধীন বীমা ও গ্রাহক সুরক্ষা আইন: নমিনি মনোনয়ন (৫৭), ২ বছর পর প্রতারণা ছাড়া পলিসি প্রশ্নবিদ্ধ না করা (৬৮), স্বল্প অঙ্কের দাবি নিষ্পত্তি (৭১), ৯০ দিনের মধ্যে বীমা দাবি না দিলে ব্যাংক রেটের অতিরিক্ত ৫% হারে মাসিক সুদ (৭২), বিরোধ নিষ্পত্তি কমিটি (৭৩), পলিসি তামাদির ৩ মাসের নোটিশ (৮৫) ও ২ বছর পর সারেন্ডার ভ্যালু (৮৯)।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_union_parishad_2009: '2009-10-15',
  act_city_corporation_2009: '2009-10-15',
  act_vat_2012: '2019-07-01',
  act_bank_company_1991: '1991-04-28',
  act_deposit_protection_2026: '2026-01-01',
  act_insurance_2010: '2010-03-18',
  act_labour_2006: '2006-10-11',
};

function getExt(key) {
  const item = extMap.get(key);
  if (!item || !item.text || item.text.length < 40) {
    throw new Error(`Missing or short extracted text for ${key}`);
  }
  return item;
}

const rawProvisions = [
  // ======================== 1. Union Parishad Act, 2009 ========================
  {
    id: 'up-47',
    actId: 'act_union_parishad_2009',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 47',
    title: {
      en: 'Core Duties & Second Schedule Functions of Union Parishad (Civic Certificates, Order, Development)',
      bn: 'ইউনিয়ন পরিষদের মূল দায়িত্ব ও কার্যাবলি (নাগরিক/ওয়ারিশ সেবা, জনশৃঙ্খলা ও উন্নয়ন প্রকল্প)',
    },
    keywords: [
      'union parishad duties bangladesh', 'union parishad act section 47', 'reserved women seat 1/3 project',
      'ইউনিয়ন পরিষদের কার্যাবলি', 'ওয়ারিশ সনদ ইউনিয়ন পরিষদ', 'ইউপি আইন ধারা ৪৭',
    ],
    plainExplanation: {
      en: 'Sets out the 4 core duties of every Union Parishad (administration, public order, public welfare services including civic/warishan/character records under Schedule 2, and local economic/social development) and reserves 1/3 of ward development project (TR/KABIKHA) committee chairs for reserved women members.',
      bn: 'ধারা ৪৭ অনুযায়ী ইউনিয়ন পরিষদের ৪টি প্রধান কাজ হলো: প্রশাসন, জনশৃঙ্খলা, জনকল্যাণমূলক নাগরিক সেবা (দ্বিতীয় তফসিলের আওতায় নাগরিক/ওয়ারিশ/জন্ম-মৃত্যু সহায়তা) এবং স্থানীয় উন্নয়ন; উন্নয়ন প্রকল্পের এক-তৃতীয়াংশ প্রকল্প কমিটির চেয়ারম্যান পদ সংরক্ষিত নারী সদস্যদের জন্য নির্ধারিত।',
    },
    caution: {
      en: 'For mandatory service timelines and complaint mechanisms at a Union Parishad, read s.47 alongside the Citizen Charter requirement in s.49.',
      bn: 'ইউনিয়ন পরিষদের সনদ বা সেবা দিতে দেরি বা হয়রানি হলে ধারা ৪৯-এর নাগরিক সনদ ও অভিযোগ পদ্ধতি অনুসরণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'ইউনিয়ন পরিষদ আইন ধারা ৪৭: প্রশাসন, জনশৃঙ্খলা, জনকল্যাণ সেবা ও স্থানীয় উন্নয়ন ইউপির মূল কাজ; ওয়ার্ডের এক-তৃতীয়াংশ উন্নয়ন প্রকল্প কমিটির চেয়ারম্যান থাকবেন সংরক্ষিত নারী সদস্য।',
      coreRuleEn: 'Union Parishad Act 2009 s.47: Establishes UP administration, public order, welfare services, and local development duties; reserves 1/3 project committee chairs for women members.',
      appliesWhen: 'ইউনিয়ন পরিষদের দায়িত্ব, ওয়ারিশ/নাগরিক সেবা বা উন্নয়ন প্রকল্প কমিটি সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন (২০০৯ সিটি কর্পোরেশন আইন) বা গ্রাম আদালতের বিচার (গ্রাম আদালত আইন ২০০৬)।',
      forum: 'ইউনিয়ন পরিষদ / উপজেলা নির্বাহী কর্মকর্তা (UNO) / জেলা প্রশাসক',
    },
    relatedProvisions: ['up-49', 'up-103', 'village-court-7'],
  },
  {
    id: 'up-49',
    actId: 'act_union_parishad_2009',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 49',
    title: {
      en: 'Mandatory Union Parishad Citizen Charter (Service Fees, Deadlines & Complaint Redress)',
      bn: 'ইউনিয়ন পরিষদের নাগরিক সনদ (Citizen Charter) — সেবার ফি, নির্দিষ্ট সময়সীমা ও অভিযোগ নিষ্পত্তি',
    },
    keywords: [
      'union parishad citizen charter', 'warishan certificate time fee', 'union parishad act section 49',
      'ইউনিয়ন পরিষদ নাগরিক সনদ', 'নাগরিক সনদ ধারা ৪৯', 'ইউপি সেবা বিলম্ব অভিযোগ',
    ],
    plainExplanation: {
      en: 'Mandates every Union Parishad to publish and update a "Citizen Charter" clearly specifying every civic service description, exact fee/price, eligibility, fixed delivery timeline, service guarantee, and complaint grievance mechanism when commitments are breached.',
      bn: 'ধারা ৪৯ অনুযায়ী প্রতিটি ইউনিয়ন পরিষদকে প্রতিটি নাগরিক সেবার স্বচ্ছ বিবরণ, নির্ধারিত ফি, আবেদনের পদ্ধতি, সেবা প্রদানের নির্দিষ্ট সময়সীমা ও অঙ্গীকার ভঙ্গে অভিযোগ নিষ্পত্তির প্রক্রিয়াসহ "নাগরিক সনদ (Citizen Charter)" প্রকাশ করতে হবে।',
    },
    caution: {
      en: 'If a UP secretary or chairman demands excess informal fees or exceeds Citizen Charter deadlines, you can complain to the UNO / Deputy Commissioner or request official fee records under RTI Act 2009.',
      bn: 'নাগরিক সনদে উল্লিখিত ফি-র বেশি টাকা চাইলে বা সময়সীমা অমান্য করলে ইউএনও বা জেলা প্রশাসকের নিকট অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ইউনিয়ন পরিষদ আইন ধারা ৪৯: প্রতিটি ইউপিকে প্রতিটি সেবার বিবরণ, সরকারি মূল্য/ফি, নির্দিষ্ট সময়সীমা ও অভিযোগ নিষ্পত্তি প্রক্রিয়াসহ বাধ্যতামূলক নাগরিক সনদ প্রকাশ করতে হবে।',
      coreRuleEn: 'Union Parishad Act 2009 s.49: Mandates every Union Parishad to publish an updated Citizen Charter detailing service fees, fixed timelines, guarantees, and grievance redress.',
      appliesWhen: 'ওয়ারিশ সনদ, চারিত্রিক সনদ বা নাগরিক সনদ নিতে অতিরিক্ত ফি দাবি বা দেরি করলে নাগরিক অধিকার জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশন এলাকার সেবা (যা সিটি কর্পোরেশন আইন ধারা ৪৪-এর আওতায়)।',
      forum: 'ইউনিয়ন পরিষদ / উপজেলা নির্বাহী কর্মকর্তা (UNO) / জেলা প্রশাসক',
    },
    relatedProvisions: ['up-47', 'cc-44', 'rti-7'],
  },
  {
    id: 'up-65',
    actId: 'act_union_parishad_2009',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 65',
    title: {
      en: 'Union Parishad Taxation Power, Trade Fees & Prior Publication Rule',
      bn: 'ইউনিয়ন পরিষদের কর, রেইট, টোল ও ট্রেড লাইসেন্স ফি আরোপ এবং পূর্বে প্রকাশের নিয়ম',
    },
    keywords: [
      'union parishad tax trade license fee', 'holding tax union parishad', 'up act section 65',
      'ইউনিয়ন পরিষদ কর ও ফি', 'গ্রাম্য ট্রেড লাইসেন্স', 'ইউপি আইন ধারা ৬৫',
    ],
    plainExplanation: {
      en: 'Authorizes Union Parishads to levy Schedule 4 taxes, rates, tolls, and fees (such as village chowkidari/holding assessment and local trade/profession fees) strictly in prescribed manner, requiring prior public notification before enforcement.',
      bn: 'ধারা ৬৫ অনুযায়ী ইউনিয়ন পরিষদ চতুর্থ তফসিলে উল্লিখিত কর, রেইট, টোল ও লাইসেন্স ফি নির্ধারিত পদ্ধতিতে আরোপ করতে পারবে এবং কার্যকর করার আগে তা প্রকাশ করতে হবে।',
    },
    caution: {
      en: 'Arbitrary or un-notified local levies outside Schedule 4 cannot be collected; taxpayers may file written objections under s.69.',
      bn: 'চতুর্থ তফসিল বা অনুমোদিত প্রজ্ঞাপনের বাইরে অতিরিক্ত কর আদায় করা যায় না; আপত্তি থাকলে ধারা ৬৯-এ আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ইউনিয়ন পরিষদ আইন ধারা ৬৫: ইউপি চতুর্থ তফসিল অনুযায়ী কর, টোল ও ফি আরোপ করতে পারে, তবে কার্যকর করার আগে নির্ধারিত পদ্ধতিতে তা জনসমক্ষে প্রকাশ করতে হবে।',
      coreRuleEn: 'Union Parishad Act 2009 s.65: UP may levy Schedule 4 taxes, rates, tolls, and fees in prescribed manner after prior publication.',
      appliesWhen: 'ইউনিয়ন পরিষদের ট্যাক্স, টোল বা ট্রেড লাইসেন্স ফি আদায়ের বৈধতা জানতে চাইলে।',
      doesNotApplyWhen: 'জাতীয় আয়কর বা ভ্যাট (এনবিআর) কিংবা সিটি কর্পোরেশন হোল্ডিং কর।',
      forum: 'ইউনিয়ন পরিষদ / ইউএনও',
    },
    relatedProvisions: ['up-69', 'up-103'],
  },
  {
    id: 'up-69',
    actId: 'act_union_parishad_2009',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 69',
    title: {
      en: 'Written Objection Against Union Parishad Tax Assessment or Property Valuation',
      bn: 'ইউনিয়ন পরিষদের কর নির্ধারণ বা সম্পত্তির মূল্যায়নের বিরুদ্ধে লিখিত আপত্তি',
    },
    keywords: [
      'objection union parishad holding tax', 'up tax valuation appeal', 'up act section 69',
      'ইউপি কর মূল্যায়ন আপত্তি', 'চৌকিদারি ট্যাক্স বেশি ধরলে', 'ইউপি আইন ধারা ৬৯',
    ],
    plainExplanation: {
      en: 'Allows any citizen to file a written objection challenging the assessment, property valuation, or liability to pay any Union Parishad tax, rate, toll, or fee before the prescribed authority within prescribed time.',
      bn: 'ধারা ৬৯ অনুযায়ী ইউনিয়ন পরিষদের ধার্য করা কোনো কর, ফি বা সম্পত্তির মূল্যায়ন নিয়ে কোনো ব্যক্তির আপত্তি থাকলে নির্ধারিত কর্তৃপক্ষের নিকট লিখিত দরখাস্তের মাধ্যমে আপত্তি দাখিল করতে পারবেন।',
    },
    caution: {
      en: 'Always file tax valuation objections in writing with a dated acknowledgement receipt within the prescribed assessment-notice window.',
      bn: 'হোল্ডিং বা কর নির্ধারণ নোটিশ পাওয়ার পর নির্ধারিত সময়ের মধ্যে লিখিত আপত্তি জমা দিয়ে প্রাপ্তি স্বীকারপত্র রাখুন।',
    },
    modelDigest: {
      coreRuleBn: 'ইউনিয়ন পরিষদ আইন ধারা ৬৯: ইউনিয়ন পরিষদের ধার্য করা কর, ফি বা সম্পত্তি মূল্যায়নের বিরুদ্ধে নির্ধারিত সময় ও পদ্ধতিতে লিখিত আপত্তি দাখিল করা যায়।',
      coreRuleEn: 'Union Parishad Act 2009 s.69: Taxpayers may file written objections against Union Parishad tax assessment, valuation, or liability before the prescribed authority.',
      appliesWhen: 'ইউনিয়ন পরিষদ বাড়ির বা দোকানের ওপর অতিরিক্ত বা ভুল কর ধরলে কীভাবে আপত্তি করবেন জানতে চাইলে।',
      doesNotApplyWhen: 'সিটি কর্পোরেশনের কর মূল্যায়ন (যা সিটি কর্পোরেশন আইন ধারা ৮৮-এ নিয়ন্ত্রিত)।',
      forum: 'নির্ধারিত আপিল কর্তৃপক্ষ / ইউএনও',
    },
    relatedProvisions: ['up-65', 'cc-88'],
  },
  {
    id: 'up-89',
    actId: 'act_union_parishad_2009',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 89',
    title: {
      en: 'Penalties for Union Parishad Schedule-5 Offences (Up to 15,000 BDT + 200 BDT/Day)',
      bn: 'ইউনিয়ন পরিষদ আইনের অপরাধ ও দণ্ড (সর্বোচ্চ ১৫,০০০ টাকা ও পুনরাবৃত্তিতে দৈনিক ২০০ টাকা)',
    },
    keywords: [
      'union parishad offence penalty 15000', 'up act section 89',
      'ইউপি অপরাধ ও দণ্ড ১৫ হাজার', 'ইউপি আইন ধারা ৮৯',
    ],
    plainExplanation: {
      en: 'Declares Schedule-5 acts as offences under the Union Parishad Act, punishable with a fine up to 15,000 BDT, and for continuing/repeat offences an additional daily fine up to 200 BDT per day.',
      bn: 'ধারা ৮৯ অনুযায়ী পঞ্চম তফসিলে বর্ণিত অপরাধের জন্য সর্বোচ্চ ১৫,০০০ টাকা জরিমানা এবং প্রথমবার অপরাধের পর তা অব্যাহত রাখলে প্রতিদিনের জন্য সর্বোচ্চ ২০০ টাকা অতিরিক্ত জরিমানা হতে পারে।',
    },
    caution: {
      en: 'Penalties apply only after proper cognizance/trial by competent magistrate/court under s.91, not arbitrary spot confiscation by non-authorized staff.',
      bn: 'ধারা ৯১ অনুযায়ী উপযুক্ত আদালতের বিচার প্রক্রিয়ায় দণ্ড আরোপযোগ্য; ক্ষমতাপ্রাপ্ত প্রক্রিয়া ছাড়া খেয়ালখুশি মতো জরিমানা বৈধ নয়।',
    },
    modelDigest: {
      coreRuleBn: 'ইউনিয়ন পরিষদ আইন ধারা ৮৯: পঞ্চম তফসিলভুক্ত অপরাধের জন্য সর্বোচ্চ ১৫,০০০ টাকা এবং অব্যাহত/পুনরাবৃত্তিতে দৈনিক সর্বোচ্চ ২০০ টাকা জরিমানা হতে পারে।',
      coreRuleEn: 'Union Parishad Act 2009 s.89: Schedule-5 offences carry fines up to 15,000 BDT plus up to 200 BDT/day for continuing/repeat breaches.',
      appliesWhen: 'ইউনিয়ন পরিষদ আইনে অপরাধ ও জরিমানার সর্বোচ্চ সীমা জানতে চাইলে।',
      doesNotApplyWhen: 'গ্রাম আদালতের দেওয়ানি-ফৌজদারি এখতিয়ার (৩ লাখ টাকা পর্যন্ত, গ্রাম আদালত আইন ২০০৬)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / ইউনিয়ন পরিষদ (ধারা ৯১ অনুযায়ী)',
    },
    relatedProvisions: ['up-103', 'cc-93'],
  },
  {
    id: 'up-103',
    actId: 'act_union_parishad_2009',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 103',
    title: {
      en: 'Written Requirement & Chairman/Authorized Officer Signature on All UP Licenses & Permits',
      bn: 'ইউনিয়ন পরিষদের সকল লাইসেন্স ও অনুমোদন লিখিত ও চেয়ারম্যান/ক্ষমতাপ্রাপ্ত কর্মকর্তার স্বাক্ষরযুক্ত হতে হবে',
    },
    keywords: [
      'union parishad trade license signature', 'written permission up chairman', 'up act section 103',
      'ইউপি ট্রেড লাইসেন্স স্বাক্ষর', 'লিখিত অনুমোদন ইউপি', 'ইউপি আইন ধারা ১০৩',
    ],
    plainExplanation: {
      en: 'Requires that whenever Union Parishad permission/sanction is needed, it must be issued in writing, and every license, approval, or permission granted by the Parishad must be signed by the Chairman or an authorized officer.',
      bn: 'ধারা ১০৩ অনুযায়ী ইউনিয়ন পরিষদের অনুমতির প্রয়োজনীয় প্রতিটি কাজ লিখিত আকারে হতে হবে এবং সকল লাইসেন্স বা অনুমতি চেয়ারম্যান বা ক্ষমতাপ্রাপ্ত কর্মকর্তার স্বাক্ষরযুক্ত হতে হবে।',
    },
    caution: {
      en: 'Verbal assurances from local staff without a signed written license/permit carry no legal validity.',
      bn: 'কাগজে স্বাক্ষরিত লাইসেন্স বা অনুমতি ছাড়া মৌখিক সম্মতি আইনিভাবে গ্রহণযোগ্য নয়।',
    },
    modelDigest: {
      coreRuleBn: 'ইউনিয়ন পরিষদ আইন ধারা ১০৩: ইউপির সকল লাইসেন্স ও অনুমোদন অবশ্যই লিখিত এবং চেয়ারম্যান বা ক্ষমতাপ্রাপ্ত কর্মকর্তার স্বাক্ষরযুক্ত হতে হবে।',
      coreRuleEn: 'Union Parishad Act 2009 s.103: Every UP license/permission must be in writing and signed by the Chairman or duly authorized officer.',
      appliesWhen: 'ইউনিয়ন পরিষদের ট্রেড লাইসেন্স বা অনুমোদনের আইনি বৈধতা ও স্বাক্ষর-শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'চুক্তি বা ব্যক্তিগত জমি বিক্রয় দলিল (যা রেজিস্ট্রেশন আইন ১৯০৮-এ)।',
      forum: 'ইউনিয়ন পরিষদ',
    },
    relatedProvisions: ['up-65', 'up-49'],
  },

  // ======================== 2. City Corporation Act, 2009 ========================
  {
    id: 'cc-41',
    actId: 'act_city_corporation_2009',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 41',
    title: {
      en: 'Statutory Duties & Public Accountability of City Corporation (Mayor & Councillors)',
      bn: 'সিটি কর্পোরেশনের দায়িত্ব, কার্যাবলি ও জনস্বার্থে যৌথ জবাবদিহিতা',
    },
    keywords: [
      'city corporation duties responsibilities', 'mayor councillor public interest', 'cc act section 41',
      'সিটি কর্পোরেশনের দায়িত্ব ও কার্যাবলি', 'সিটি কর্পোরেশন আইন ধারা ৪১',
    ],
    plainExplanation: {
      en: 'Mandates the City Corporation to carry out all Schedule 3 civic functions (sanitation, waste, roads, birth/death registration, markets, street lights, etc.) within fund capacity, and makes the Mayor and Councillors jointly accountable to the Corporation in the public interest.',
      bn: 'ধারা ৪১ অনুযায়ী সিটি কর্পোরেশন তহবিলের সংগতি অনুযায়ী তৃতীয় তফসিলের সকল নাগরিক সেবা ও দায়িত্ব পালন করবে এবং মেয়র, স্থায়ী কমিটি ও কাউন্সিলরগণ জনস্বার্থে যৌথভাবে কর্পোরেশনের নিকট দায়ী থাকবেন।',
    },
    caution: {
      en: 'Unlawful failure to perform statutory municipal duties can be escalated to the Local Government Division or High Court writ (Art.102).',
      bn: 'পৌর সেবা পালনে ব্যর্থতার বিরুদ্ধে স্থানীয় সরকার বিভাগ বা সংবিধানের ১০২ অনুচ্ছেদে হাইকোর্টে রিট করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সিটি কর্পোরেশন আইন ধারা ৪১: কর্পোরেশন তৃতীয় তফসিলের নাগরিক সেবা ও কার্যাবলি পালন করবে এবং মেয়র ও কাউন্সিলরগণ জনস্বার্থে কর্পোরেশনের কাছে যৌথভাবে দায়ী থাকবেন।',
      coreRuleEn: 'City Corporation Act 2009 s.41: Mandates Schedule 3 municipal duties; Mayor and Councillors are jointly accountable to the Corporation in the public interest.',
      appliesWhen: 'সিটি কর্পোরেশনের নির্ধারিত নাগরিক দায়িত্ব ও জবাবদিহিতা সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'ইউনিয়ন পরিষদ বা গ্রামীণ স্থানীয় সরকার সেবা।',
      forum: 'সিটি কর্পোরেশন / স্থানীয় সরকার মন্ত্রণালয় / হাইকোর্ট (রিট)',
    },
    relatedProvisions: ['cc-44', 'cc-116'],
  },
  {
    id: 'cc-44',
    actId: 'act_city_corporation_2009',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 44',
    title: {
      en: 'Mandatory Annual City Corporation Citizen Charter (Service Price, Timelines & Remedies)',
      bn: 'সিটি কর্পোরেশনের বার্ষিক নাগরিক সনদ — সেবার মূল্য, সময়সীমা ও অভিযোগ নিষ্পত্তি',
    },
    keywords: [
      'city corporation citizen charter', 'trade license renewal timeline dhaka', 'cc act section 44',
      'সিটি কর্পোরেশন নাগরিক সনদ', 'ট্রেড লাইসেন্স বা নাগরিক সনদ সময়সীমা', 'সিটি কর্পোরেশন আইন ধারা ৪৪',
    ],
    plainExplanation: {
      en: 'Requires every City Corporation to publish and update at least once a year a Citizen Charter detailing service procedures, exact official fees, delivery deadlines, guarantees, and grievance redress mechanisms.',
      bn: 'ধারা ৪৪ অনুযায়ী সিটি কর্পোরেশনকে প্রতি বছর অন্তত একবার হালনাগাদ করে প্রতিটি সেবার নির্ভুল বিবরণ, সরকারি ফি, নির্দিষ্ট সময়সীমা এবং অঙ্গীকার ভঙ্গের প্রতিকার উল্লেখপূর্বক "নাগরিক সনদ" প্রকাশ করতে হবে।',
    },
    caution: {
      en: 'Citizens facing undue delay or extra charges for trade licenses or certificates can cite s.44 before the Chief Executive Officer or Ministry.',
      bn: 'ট্রেড লাইসেন্স বা সনদ পেতে অযৌক্তিক বিলম্ব বা অতিরিক্ত অর্থ দাবি করলে প্রধান নির্বাহী কর্মকর্তার নিকট ধারা ৪৪ অনুযায়ী অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সিটি কর্পোরেশন আইন ধারা ৪৪: সিটি কর্পোরেশনকে প্রতি বছর অন্তত একবার হালনাগাদ করে সেবার মূল্য, সময়সীমা ও অভিযোগ নিষ্পত্তিসহ বাধ্যতামূলক নাগরিক সনদ প্রকাশ করতে হবে।',
      coreRuleEn: 'City Corporation Act 2009 s.44: City Corporations must publish a Citizen Charter updated at least annually stating service fees, timelines, guarantees, and grievance mechanisms.',
      appliesWhen: 'সিটি কর্পোরেশনের ট্রেড লাইসেন্স বা নাগরিক সেবায় নির্ধারিত সময়সীমা ও ফি জানার অধিকার সম্পর্কে।',
      doesNotApplyWhen: 'ইউনিয়ন পরিষদের নাগরিক সনদ (যা ইউপি আইন ধারা ৪৯-এর অধীন)।',
      forum: 'সিটি কর্পোরেশনের প্রধান নির্বাহী কর্মকর্তা / স্থানীয় সরকার বিভাগ',
    },
    relatedProvisions: ['cc-41', 'cc-116', 'up-49'],
  },
  {
    id: 'cc-82',
    actId: 'act_city_corporation_2009',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 82',
    title: {
      en: 'City Corporation Holding Tax & Municipal Fees With Prior Government Approval',
      bn: 'সরকারের পূর্বানুমোদনে সিটি কর্পোরেশনের হোল্ডিং ট্যাক্স, কর ও ফি আরোপ',
    },
    keywords: [
      'city corporation holding tax bangladesh', 'municipal tax government approval', 'cc act section 82',
      'সিটি কর্পোরেশন হোল্ডিং ট্যাক্স', 'সিটি কর্পোরেশন কর আরোপ', 'সিটি কর্পোরেশন আইন ধারা ৮২',
    ],
    plainExplanation: {
      en: 'Provides that a City Corporation may levy Schedule 4 taxes, sub-taxes, rates, tolls, and fees (including holding tax and trade license fees) strictly by regulations made with prior Government approval.',
      bn: 'ধারা ৮২ অনুযায়ী সিটি কর্পোরেশন চতুর্থ তফসিলে বর্ণিত কর, উপ-কর (যেমন হোল্ডিং ট্যাক্স), রেইট, টোল ও ফি কেবল সরকারের পূর্বানুমোদনক্রমে প্রবিধান দ্বারা আরোপ করতে পারবে।',
    },
    caution: {
      en: 'Tax assessment/valuation disputes can be formally objected to under s.88.',
      bn: 'হোল্ডিং ট্যাক্স বা সম্পত্তি মূল্যায়ন বেশি মনে হলে ধারা ৮৮ অনুযায়ী আপত্তি দায়ের করার সুযোগ আছে।',
    },
    modelDigest: {
      coreRuleBn: 'সিটি কর্পোরেশন আইন ধারা ৮২: সিটি কর্পোরেশন কেবল সরকারের পূর্বানুমোদিত প্রবিধানের মাধ্যমে চতুর্থ তফসিলের কর (হোল্ডিং ট্যাক্স ইত্যাদি) ও ফি আরোপ করতে পারে।',
      coreRuleEn: 'City Corporation Act 2009 s.82: City Corporation may levy Schedule 4 taxes, rates, tolls, and fees only via regulations with prior Government approval.',
      appliesWhen: 'সিটি কর্পোরেশনের হোল্ডিং ট্যাক্স বা ট্রেড লাইসেন্স ফি আরোপের আইনি শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'জাতীয় আয়কর বা ভ্যাট।',
      forum: 'সিটি কর্পোরেশন / স্থানীয় সরকার বিভাগ',
    },
    relatedProvisions: ['cc-88', 'up-65'],
  },
  {
    id: 'cc-88',
    actId: 'act_city_corporation_2009',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 88',
    title: {
      en: 'Right to Object Against City Corporation Holding Tax or Property Valuation',
      bn: 'সিটি কর্পোরেশনের হোল্ডিং ট্যাক্স বা কর নির্ধারণের বিরুদ্ধে আপত্তি/রিভিউ',
    },
    keywords: [
      'city corporation holding tax objection review', 'excess municipal assessment appeal', 'cc act section 88',
      'হোল্ডিং ট্যাক্স বেশি ধরলে আপত্তি', 'সিটি কর্পোরেশন কর মূল্যায়ন আপত্তি', 'সিটি কর্পোরেশন আইন ধারা ৮৮',
    ],
    plainExplanation: {
      en: 'Grants property owners and taxpayers the statutory right to raise an objection before the prescribed authority against any City Corporation tax assessment, holding valuation, rate, toll, or liability.',
      bn: 'ধারা ৮৮ অনুযায়ী সিটি কর্পোরেশন কর্তৃক ধার্য কোনো কর, উপ-কর, ফি বা হোল্ডিং/সম্পত্তি মূল্যায়নের বিষয়ে নির্ধারিত কর্তৃপক্ষের নিকট নির্ধারিত পদ্ধতিতে আপত্তি (Review/Objection) উত্থাপন করা যাবে।',
    },
    caution: {
      en: 'An order after tax-assessment review may also be appealed to the Government under s.116.',
      bn: 'আপত্তি নিষ্পত্তির পরও সংক্ষুব্ধ থাকলে ধারা ১১৬ অনুযায়ী সরকারের কাছে আপিল করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সিটি কর্পোরেশন আইন ধারা ৮৮: কর্পোরেশনের হোল্ডিং ট্যাক্স, ফি বা সম্পত্তির মূল্যায়নের বিরুদ্ধে নির্ধারিত কর্তৃপক্ষের কাছে আনুষ্ঠানিক আপত্তি উত্থাপন করা যায়।',
      coreRuleEn: 'City Corporation Act 2009 s.88: Taxpayers may formally object to any City Corporation tax assessment, property valuation, or fee before the prescribed authority.',
      appliesWhen: 'সিটি কর্পোরেশন ফ্ল্যাট বা বাড়ির হোল্ডিং ট্যাক্স অস্বাভাবিক বেশি নির্ধারণ করলে কীভাবে আপত্তি জানাবেন।',
      doesNotApplyWhen: 'ইউনিয়ন পরিষদের কর মূল্যায়ন (যা ইউপি আইন ধারা ৬৯-এর অধীন)।',
      forum: 'সিটি কর্পোরেশন মূল্যায়ন রিভিউ বোর্ড / সরকার (ধারা ১১৬)',
    },
    relatedProvisions: ['cc-82', 'cc-116'],
  },
  {
    id: 'cc-93',
    actId: 'act_city_corporation_2009',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 93',
    title: {
      en: 'General Penalty for City Corporation Offences (Up to 5,000 BDT + 500 BDT/Day Continuing)',
      bn: 'সিটি কর্পোরেশন আইনের অপরাধের দণ্ড (৫,০০০ টাকা ও অব্যাহত রাখলে দৈনিক ৫০০ টাকা)',
    },
    keywords: [
      'city corporation offence fine 5000', 'continuing offence city corporation', 'cc act section 93',
      'সিটি কর্পোরেশন অপরাধের জরিমানা', 'সিটি কর্পোরেশন আইন ধারা ৯৩',
    ],
    plainExplanation: {
      en: 'Prescribes a general fine up to 5,000 BDT for City Corporation offences where no specific penalty is mentioned, plus up to 500 BDT for every continuing day after the first day.',
      bn: 'ধারা ৯৩ অনুযায়ী সিটি কর্পোরেশন আইনের যেসব অপরাধের নির্দিষ্ট দণ্ড উল্লেখ নেই, তাতে অনধিক ৫,০০০ টাকা জরিমানা এবং অপরাধ অব্যাহত থাকলে প্রথম দিনের পর প্রতিদিনের জন্য অতিরিক্ত অনধিক ৫০০ টাকা জরিমানা হবে।',
    },
    caution: {
      en: 'Cognizance of offences follows s.95 before competent Magistrate/Mobile Court.',
      bn: 'ধারা ৯৫ অনুযায়ী উপযুক্ত ম্যাজিস্ট্রেট বা মোবাইল কোর্ট বিচারার্থে গ্রহণ করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'সিটি কর্পোরেশন আইন ধারা ৯৩: অনির্দিষ্ট দণ্ডের পৌর অপরাধে অনধিক ৫,০০০ টাকা এবং অব্যাহত থাকলে প্রথম দিনের পর প্রতিদিন অনধিক ৫০০ টাকা অতিরিক্ত অর্থদণ্ড প্রযোজ্য।',
      coreRuleEn: 'City Corporation Act 2009 s.93: Residual City Corporation offences carry fines up to 5,000 BDT plus up to 500 BDT per continuing day.',
      appliesWhen: 'সিটি কর্পোরেশন এলাকায় বর্জ্য ফেলা, অনুমোদনহীন ব্যবসা বা পৌর অপরাধের সাধারণ দণ্ড জানতে চাইলে।',
      doesNotApplyWhen: 'ইমারত নির্মাণ আইন ১৯৫২ বা পরিবেশ সংরক্ষণ আইন ১৯৯৫-এর ভারী দণ্ডনীয় অপরাধ।',
      forum: 'ম্যাজিস্ট্রেট / মোবাইল কোর্ট (ধারা ৯৫)',
    },
    relatedProvisions: ['cc-112', 'up-89'],
  },
  {
    id: 'cc-112',
    actId: 'act_city_corporation_2009',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 112',
    title: {
      en: 'Mandatory City Corporation Registration for Private Hospitals, Clinics & Diagnostics',
      bn: 'সিটি কর্পোরেশন এলাকায় প্রাইভেট হাসপাতাল, ক্লিনিক ও ডায়াগনস্টিক সেন্টারের নিবন্ধন বাধ্যতামূলক',
    },
    keywords: [
      'private clinic registration city corporation', 'diagnostic center license dhaka', 'cc act section 112',
      'প্রাইভেট ক্লিনিক ডায়াগনস্টিক নিবন্ধন', 'সিটি কর্পোরেশন হাসপাতাল লাইসেন্স', 'সিটি কর্পোরেশন আইন ধারা ১১২',
    ],
    plainExplanation: {
      en: 'Prohibits operating any private hospital, clinic, diagnostic center, or paramedical institute within a City Corporation area without registration under the City Corporation alongside DGHS licensing.',
      bn: 'ধারা ১১২ অনুযায়ী সিটি কর্পোরেশনের নিবন্ধন ছাড়া কর্পোরেশন এলাকায় কোনো প্রাইভেট হাসপাতাল, ক্লিনিক, ডায়াগনস্টিক সেন্টার বা প্যারামেডিক্যাল ইনস্টিটিউট পরিচালনা করা যাবে না।',
    },
    caution: {
      en: 'This municipal registration is in addition to health-ministry DGHS registration under Medical Practice & Private Clinics Ordinance 1982.',
      bn: 'এটি স্বাস্থ্য অধিদপ্তরের লাইসেন্সের পাশাপাশি সিটি কর্পোরেশনের বাধ্যতামূলক নিবন্ধন শর্ত।',
    },
    modelDigest: {
      coreRuleBn: 'সিটি কর্পোরেশন আইন ধারা ১১২: সিটি কর্পোরেশনের নিবন্ধন ছাড়া নগর এলাকায় কোনো প্রাইভেট হাসপাতাল, ক্লিনিক বা ডায়াগনস্টিক সেন্টার চালানো নিষিদ্ধ।',
      coreRuleEn: 'City Corporation Act 2009 s.112: Bars operating private hospitals, clinics, diagnostic centers, or paramedical institutes in a City Corporation without its registration.',
      appliesWhen: 'শহরে প্রাইভেট ক্লিনিক বা ডায়াগনস্টিক সেন্টারের সিটি কর্পোরেশন নিবন্ধন বাধ্যতামূলক কি না জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি হাসপাতাল বা ইউনিয়ন পর্যায়ের প্রতিষ্ঠান।',
      forum: 'সিটি কর্পোরেশন / স্বাস্থ্য অধিদপ্তর',
    },
    relatedProvisions: ['cc-93', 'cc-116'],
  },
  {
    id: 'cc-116',
    actId: 'act_city_corporation_2009',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 116',
    title: {
      en: 'Right to Appeal to the Government Against Orders of City Corporation, Mayor or CEO',
      bn: 'সিটি কর্পোরেশন, মেয়র বা প্রধান নির্বাহী কর্মকর্তার আদেশের বিরুদ্ধে সরকারের নিকট আপিল',
    },
    keywords: [
      'appeal against city corporation order', 'appeal mayor ceo order bangladesh', 'cc act section 116',
      'সিটি কর্পোরেশনের আদেশের বিরুদ্ধে আপিল', 'মেয়রের আদেশের আপিল', 'সিটি কর্পোরেশন আইন ধারা ১১৬',
    ],
    plainExplanation: {
      en: 'Grants any person aggrieved by an order of the City Corporation, its Mayor, or Chief Executive Officer under the Act/rules/regulations a right to appeal to the Government in the prescribed manner (whose decision is final subject to Constitutional writ jurisdiction).',
      bn: 'ধারা ১১৬ অনুযায়ী সিটি কর্পোরেশন, মেয়র বা প্রধান নির্বাহী কর্মকর্তার কোনো আদেশে সংক্ষুব্ধ ব্যক্তি নির্ধারিত পদ্ধতিতে সরকারের (স্থানীয় সরকার বিভাগ) নিকট আপিল করতে পারবেন; এবং সরকারের সিদ্ধান্ত চূড়ান্ত হবে।',
    },
    caution: {
      en: 'Although ordinary civil challenge is barred by s.116, arbitrary or ultra-vires orders may be challenged via High Court Writ (Art.102).',
      bn: 'আইনবহির্ভূত বা স্বেচ্ছাচারী আদেশের ক্ষেত্রে সংবিধানের ১০২ অনুচ্ছেদে হাইকোর্টে রিট করার পথ খোলা থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'সিটি কর্পোরেশন আইন ধারা ১১৬: কর্পোরেশন, মেয়র বা প্রধান নির্বাহী কর্মকর্তার আদেশে সংক্ষুব্ধ হলে নির্ধারিত পদ্ধতিতে সরকারের নিকট আপিল করা যায়; সরকারের সিদ্ধান্ত চূড়ান্ত।',
      coreRuleEn: 'City Corporation Act 2009 s.116: Person aggrieved by order of City Corporation, Mayor, or CEO may appeal to the Government; Government decision is final (subject to Art.102 writ).',
      appliesWhen: 'সিটি কর্পোরেশন, মেয়র বা প্রধান নির্বাহী কর্মকর্তার কোনো সিদ্ধান্তে সংক্ষুব্ধ হলে কোথায় আপিল করবেন।',
      doesNotApplyWhen: 'ইউনিয়ন পরিষদের সিদ্ধান্ত বা ফৌজদারি আদালতের দণ্ড।',
      forum: 'স্থানীয় সরকার বিভাগ (সরকার) / হাইকোর্ট বিভাগ (রিট)',
    },
    relatedProvisions: ['cc-88', 'constitution-102'],
  },

  // ======================== 3. VAT & Supplementary Duty Act, 2012 ========================
  {
    id: 'vat-4',
    actId: 'act_vat_2012',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 4',
    title: {
      en: 'Mandatory VAT (BIN) Registration, Turnover Threshold & Activities Requiring BIN Regardless of Turnover',
      bn: 'বাধ্যতামূলক ভ্যাট (BIN) নিবন্ধন ও টার্নওভার নির্বিশেষে BIN আবশ্যক ব্যবসায়িক কার্যক্রম',
    },
    keywords: [
      'vat registration bangladesh bin', 'mfs merchant account bin vat', 'vat act section 4',
      'ভ্যাট নিবন্ধন বাধ্যতামূলক', 'বিন নম্বর মূসক', 'মার্চেন্ট একাউন্টে ভ্যাট নিবন্ধন',
    ],
    plainExplanation: {
      en: 'Defines when businesses must register for VAT (exceeding statutory 12-month registration threshold) AND lists activities requiring mandatory VAT/BIN registration regardless of turnover: supplementary-duty goods, tender/work-order supply, import-export, foreign branch/liaison offices. Under s.4(3), presenting a BIN is mandatory for opening MFS merchant accounts, trade associations, utility gas/electricity connections for businesses, BRTA commercial registration, etc.',
      bn: 'ধারা ৪ অনুযায়ী ১২ মাসে নিবন্ধনসীমা ছাড়ালে এবং সম্পূরক শুল্ক পণ্য, টেন্ডার বা কার্যাদেশে সরবরাহ, আমদানি-রপ্তানি বা বিদেশি ব্রাঞ্চ অফিসে টার্নওভার নির্বিশেষে ভ্যাট নিবন্ধন বাধ্যতামূলক। এছাড়া এমএফএস (বিকাশ/নগদ) মার্চেন্ট অ্যাকাউন্ট খোলা, ব্যবসার নামে গ্যাস-বিদ্যুৎ বা যানবাহন নিবন্ধনসহ নির্ধারিত কাজে BIN দাখিল বাধ্যতামূলক।',
    },
    caution: {
      en: 'Registration turnover thresholds are amended via annual Finance Acts — verify the current BDT ceiling in force for the fiscal year, though tender/import-export always require BIN regardless of turnover.',
      bn: 'প্রতি অর্থবছরের অর্থ আইনের মাধ্যমে টার্নওভার সীমা পরিবর্তিত হতে পারে, তবে টেন্ডার ও আমদানি-রপ্তানিতে টার্নওভার যাই হোক না কেন BIN বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ২০১২ ধারা ৪: নির্ধারিত বার্ষিক টার্নওভার সীমা অতিক্রম করলে এবং টেন্ডার, আমদানি-রপ্তানি ও সম্পূরক শুল্ক পণ্যে টার্নওভার নির্বিশেষে ভ্যাট নিবন্ধন (BIN) বাধ্যতামূলক; মার্চেন্ট MFS হিসাবের ক্ষেত্রেও BIN লাগে।',
      coreRuleEn: 'VAT & SD Act 2012 s.4: Mandates VAT registration above threshold and regardless of turnover for tenders, import/export, SD goods, and foreign branch offices; requires BIN for MFS merchant accounts.',
      appliesWhen: 'কোন ব্যবসায় ভ্যাট রেজিস্ট্রেশন বা বিন (BIN) বাধ্যতামূলক এবং মার্চেন্ট একাউন্টে BIN লাগে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত আয়কর টিআইএন (আয়কর আইন ২০২৩ ধারা ২৬১)।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR VAT Online) / সংশ্লিষ্ট মূসক কমিশনারেট',
    },
    relatedProvisions: ['vat-13', 'vat-51', 'tax-261'],
  },
  {
    id: 'vat-13',
    actId: 'act_vat_2012',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 13',
    title: {
      en: 'Mandatory Visible Display of VAT Registration (BIN) or Turnover Tax Certificate at Shop/Office',
      bn: 'দোকান বা ব্যবসা প্রতিষ্ঠানে দৃশ্যমান স্থানে ভ্যাট/টার্নওভার কর সনদপত্র প্রদর্শন বাধ্যতামূলক',
    },
    keywords: [
      'display vat certificate shop visible', 'vat bin check shop bangladesh', 'vat act section 13',
      'দোকানে ভ্যাট সনদ ঝুলানো বাধ্যতামূলক', 'ভুয়া ভ্যাট যাচাই', 'মূসক আইন ধারা ১৩',
    ],
    plainExplanation: {
      en: 'Requires every VAT-registered or turnover-tax-enlisted business to display its official registration/enlistment certificate (or attested copy) in a conspicuous, easily visible spot at its place of business so consumers can verify BIN authenticity.',
      bn: 'ধারা ১৩ অনুযায়ী প্রত্যেক নিবন্ধিত ব্যবসায়ীকে তার দোকানে বা অর্থনৈতিক কার্যক্রমের স্থানে সহজে দৃষ্টিগোচর হয় এমন জায়গায় মূসক বা টার্নওভার কর নিবন্ধন সনদ (বা সত্যায়িত কপি) ঝুলিয়ে/প্রদর্শন করে রাখতে হবে।',
    },
    caution: {
      en: 'Failure to display the BIN/VAT certificate attracts a 10,000 BDT penalty under s.85(1)(b), helping consumers spot businesses charging VAT illegally without valid BIN.',
      bn: 'যথাস্থানে ভ্যাট সনদ না টানালে ধারা ৮৫ অনুযায়ী ১০,০০০ টাকা জরিমানা হয়; ক্রেতা ভ্যাট দেওয়ার আগে BIN দেখে নিতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ১৩: প্রত্যেক নিবন্ধিত ব্যবসায়ীকে দোকানের বা অফিসের সহজে দৃশ্যমান স্থানে ভ্যাট/টার্নওভার কর নিবন্ধন সনদ প্রদর্শন করে রাখতে হবে (না করলে ১০ হাজার টাকা জরিমানা)।',
      coreRuleEn: 'VAT & SD Act 2012 s.13: Registered businesses must display their VAT or Turnover Tax certificate in a conspicuous place at the business premises (10,000 BDT fine under s.85).',
      appliesWhen: 'দোকানদার ভ্যাট কাটলেও ভ্যাট নিবন্ধন সনদ দেখায় না বা দৃশ্যমান স্থানে BIN না রাখলে করণীয় জানতে চাইলে।',
      doesNotApplyWhen: 'মূসক নিবন্ধনের আওতাবহির্ভূত ক্ষুদ্র বিক্রেতা যারা ভ্যাট সংগ্রহ করছেন না।',
      forum: 'মূসক কমিশনারেট / জাতীয় রাজস্ব বোর্ড (NBR ভ্যাট গোয়েন্দা) / ভোক্তা অধিদপ্তর ১৬১২১',
    },
    relatedProvisions: ['vat-51', 'vat-85', 'vat-111'],
  },
  {
    id: 'vat-16',
    actId: 'act_vat_2012',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 16',
    title: {
      en: 'Persons Liable to Pay VAT (Importer, Supplier, Recipient of Imported Service)',
      bn: 'মূল্য সংযোজন কর (ভ্যাট) পরিশোধে আইনগতভাবে দায়ী ব্যক্তি',
    },
    keywords: [
      'who pays vat supplier importer', 'vat reverse charge imported service', 'vat act section 16',
      'ভ্যাট পরিশোধে দায়ী ব্যক্তি', 'আমদানিকৃত সেবায় ভ্যাট', 'মূসক আইন ধারা ১৬',
    ],
    plainExplanation: {
      en: 'Allocates legal liability for VAT payment: (a) Importer on taxable imports, (b) Supplier on taxable supplies in Bangladesh, and (c) Recipient on taxable supplies of imported services (reverse charge).',
      bn: 'ধারা ১৬ অনুযায়ী আমদানিতে আমদানিকারক, অভ্যন্তরীণ পণ্য/সেবা সরবরাহে সরবরাহকারী এবং বিদেশি/আমদানিকৃত সেবার ক্ষেত্রে সেবা গ্রহণকারী মূসক পরিশোধে আইনত দায়ী থাকবেন।',
    },
    caution: {
      en: 'Only registered VAT suppliers/enlisted persons can lawfully charge/collect VAT and must issue an official Tax Invoice (s.51) so the collected VAT reaches the Treasury.',
      bn: 'কেবল নিবন্ধিত ব্যবসায়ীই ক্রেতার কাছ থেকে ভ্যাট আদায় করে চালানের মাধ্যমে সরকারি কোষাগারে জমা দিতে পারবেন।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ১৬: আমদানিতে আমদানিকারক, দেশীয় সরবরাহে সরবরাহকারী এবং আমদানিকৃত বিদেশি সেবায় সেবাগ্রহীতা মূসক পরিশোধে আইনত দায়ী।',
      coreRuleEn: 'VAT & SD Act 2012 s.16: Places VAT payment liability on importer (imports), supplier (domestic taxable supplies), and recipient (imported services).',
      appliesWhen: 'কে সরকারি কোষাগারে ভ্যাট দিতে বাধ্য বা বিদেশি সফটওয়্যার/সেবায় কে ভ্যাট দেবেন জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত আয়কর (আয়কর আইন ২০২৩)।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR) / মূসক কমিশনারেট',
    },
    relatedProvisions: ['vat-4', 'vat-51'],
  },
  {
    id: 'vat-51',
    actId: 'act_vat_2012',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 51',
    title: {
      en: 'Mandatory Issuance of Prescribed Tax Invoice (Mushak-6.3) by VAT-Registered Sellers',
      bn: 'ভ্যাট নিবন্ধিত বিক্রেতা কর্তৃক বাধ্যতামূলক কর চালানপত্র (মূসক-৬.৩) প্রদান',
    },
    keywords: [
      'mushak 6.3 tax invoice', 'seller refuses vat chalan invoice', 'vat act section 51',
      'ভ্যাট চালান মূসক ৬.৩', 'ভ্যাট কাটলে চালান না দিলে', 'মূসক আইন ধারা ৫১',
    ],
    plainExplanation: {
      en: 'Mandates every VAT-registered or enlisted supplier to issue a prescribed Tax Invoice (Mushak-6.3 / EFD receipt) on or before the date VAT becomes payable on a taxable supply.',
      bn: 'ধারা ৫১ অনুযায়ী প্রত্যেক নিবন্ধিত বা তালিকাভুক্ত ব্যবসায়ী করযোগ্য পণ্য বা সেবা বিক্রয়ে নির্ধারিত পদ্ধতিতে কর চালানপত্র (মূসক-৬.৩ / EFD চালান) জারি করতে বাধ্য।',
    },
    caution: {
      en: 'Paying VAT without getting an official BIN-bearing tax invoice/EFD receipt risks seller tax evasion; buyers should demand Mushak-6.3 / EFD chalan and can report violations.',
      bn: 'রেস্টুরেন্ট বা দোকানে ভ্যাট নিলে অবশ্যই BIN নম্বরযুক্ত সরকারি EFD বা মূসক-৬.৩ চালান বুঝে নেবেন; চালান ছাড়া ভ্যাট নিলে এনবিআর বা ভোক্তা অধিদপ্তরে অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ৫১: প্রত্যেক নিবন্ধিত বা তালিকাভুক্ত বিক্রেতাকে করযোগ্য পণ্য বা সেবা সরবরাহে নির্ধারিত কর চালানপত্র (মূসক-৬.৩ / EFD চালান) প্রদান করতে হবে।',
      coreRuleEn: 'VAT & SD Act 2012 s.51: Every VAT-registered or enlisted person must issue a prescribed Tax Invoice (Mushak-6.3) on or before VAT becomes payable.',
      appliesWhen: 'দোকান, রেস্টুরেন্ট বা কোম্পানি ভ্যাট নেওয়ার পর সরকারি ভ্যাট চালান/রশিদ (Mushak-6.3) না দিলে জানতে চাইলে।',
      doesNotApplyWhen: 'ভ্যাট অব্যাহতিপ্রাপ্ত বা অনিবন্ধিত ক্ষুদ্র দোকান যারা কোনো ভ্যাট চার্জ করছে না।',
      forum: 'এনবিআর মূসক গোয়েন্দা / সংশ্লিষ্ট মূসক কমিশনারেট / ভোক্তা অধিদপ্তর ১৬১২১',
    },
    relatedProvisions: ['vat-13', 'vat-85', 'vat-111'],
  },
  {
    id: 'vat-54',
    actId: 'act_vat_2012',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 54',
    title: {
      en: 'Rules for Issuing, Preserving & Submitting VAT Tax Documents and Invoices',
      bn: 'ভ্যাট চালান ও কর দলিলাদি সংরক্ষণ, ইস্যু ও দাখিল সংক্রান্ত বিধান',
    },
    keywords: [
      'vat record retention rules', 'vat invoice preservation section 54',
      'ভ্যাট চালান সংরক্ষণ', 'মূসক দলিলাদি ধারা ৫৪',
    ],
    plainExplanation: {
      en: 'Empowers NBR to prescribe statutory rules governing conditions, procedures, and retention deadlines for issuing, preserving, and submitting tax invoices, credit/debit notes, and VAT records.',
      bn: 'ধারা ৫৪ অনুযায়ী কর চালানপত্র ও অন্যান্য ভ্যাট দলিলের অনুলিপি ইস্যু, নির্দিষ্ট মেয়াদ পর্যন্ত সংরক্ষণ ও দাখিলের শর্ত ও সময়সীমা বিধি দ্বারা নির্ধারিত হয় (মূসক বিধিমালায় সাধারণত ৫ বছর সংরক্ষণ)।',
    },
    caution: {
      en: 'Failing to preserve statutory VAT records can invalidate input tax credit and trigger administrative penalties under s.85.',
      bn: 'নির্ধারিত সময় পর্যন্ত ভ্যাট দলিল ও চালান সংরক্ষণ না করলে ইনপুট ট্যাক্স রেয়াত বাতিল ও জরিমানা হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ৫৪: কর চালানপত্র ও অন্যান্য মূসক দলিলের অনুলিপি ইস্যু, সংরক্ষণ ও দাখিলের শর্ত ও সময়সীমা বিধিমালা দ্বারা পরিচালিত হয়।',
      coreRuleEn: 'VAT & SD Act 2012 s.54: Issuance, preservation, and submission timelines and conditions for VAT tax invoices and documents are governed by prescribed rules.',
      appliesWhen: 'ব্যবসায়িক ভ্যাট চালান বা দলিল সংরক্ষণ ও দাখিলের আইনি বাধ্যবাধকতা জানতে চাইলে।',
      doesNotApplyWhen: 'আয়কর হিসাবপত্র (আয়কর আইন ধারা ৭২ ও ২৬৭)।',
      forum: 'জাতীয় রাজস্ব বোর্ড (NBR) / মূসক কমিশনারেট',
    },
    relatedProvisions: ['vat-51', 'vat-85'],
  },
  {
    id: 'vat-68',
    actId: 'act_vat_2012',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 68',
    title: {
      en: 'Carry-Forward of Negative Net VAT (6 Tax Periods) & Cash Refund Within 3 Months',
      bn: 'ঋণাত্মক ভ্যাট জের টানা (৬ কর মেয়াদ) ও ৫০,০০০+ টাকা ৩ মাসের মধ্যে রিফান্ড প্রদান',
    },
    keywords: [
      'vat refund bangladesh 3 months', 'negative net vat carry forward 6 tax periods', 'vat act section 68',
      'ভ্যাট রিফান্ড ফেরত ৩ মাস', 'নেগেটিভ ভ্যাট জের টানা', 'মূসক আইন ধারা ৬৮',
    ],
    plainExplanation: {
      en: 'Where input tax credit + decreasing adjustments exceed output VAT, the negative balance carries forward for up to 6 consecutive tax periods. If excess remains after 6 periods: amounts <=50,000 BDT keep carrying forward until zero, whereas amounts >50,000 BDT must be refunded within 3 months of application.',
      bn: 'ধারা ৬৮ অনুযায়ী উপকরণ কর রেয়াত উৎপাদ করের বেশি হলে অবশিষ্ট অর্থ পরবর্তী ৬টি কর মেয়াদ পর্যন্ত জের টানা যাবে; এরপরও অতিরিক্ত অর্থ থাকলে ৫০,০০০ টাকা পর্যন্ত সমন্বয় চলবে এবং এর বেশি হলে আবেদনের ৩ মাসের মধ্যে নগদ রিফান্ড প্রদান করতে হবে।',
    },
    caution: {
      en: 'Eligible input tax credit must strictly comply with s.46 conditions and valid Mushak-6.3/Bill of Entry documentation.',
      bn: 'ভ্যাট রিফান্ডের জন্য ধারা ৪৬ অনুযায়ী বৈধ চালান ও ইনপুট ট্যাক্স ক্রেডিটের শর্ত পূরণ থাকতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ৬৮: ঋণাত্মক নিট ভ্যাট পরবর্তী ৬ কর মেয়াদে সমন্বয় করতে হবে; ৬ মেয়াদ শেষে অবশিষ্ট অর্থ ৫০,০০০ টাকার বেশি হলে আবেদনের ৩ মাসের মধ্যে ফেরত (রিফান্ড) দিতে হবে।',
      coreRuleEn: 'VAT & SD Act 2012 s.68: Negative net VAT carries forward across 6 tax periods; remaining balance >50,000 BDT must be refunded within 3 months of application.',
      appliesWhen: 'ব্যবসায়িক ভ্যাট রেয়াত বেশি হলে কীভাবে জের টানা বা নগদ রিফান্ড পাওয়া যায় জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত আয়কর রিফান্ড (আয়কর আইন ধারা ১৭০ক/২১৫)।',
      forum: 'সংশ্লিষ্ট মূসক কমিশনারেট / এনবিআর',
    },
    relatedProvisions: ['vat-72', 'vat-122'],
  },
  {
    id: 'vat-72',
    actId: 'act_vat_2012',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 72',
    title: {
      en: 'Refund or Adjustment of Overpaid VAT (Including Erroneous Payments by Non-Registered Persons)',
      bn: 'অতিরিক্ত বা ভুলবশত পরিশোধিত ভ্যাট ফেরত বা ৬ কর মেয়াদে সমন্বয়',
    },
    keywords: [
      'overpaid vat refund bangladesh', 'wrongly paid vat non registered refund', 'vat act section 72',
      'অতিরিক্ত ভ্যাট ফেরত', 'ভুলবশত জমা দেওয়া ভ্যাট ফেরত', 'মূসক আইন ধারা ৭২',
    ],
    plainExplanation: {
      en: 'Allows taxpayers who paid more VAT than shown on a return to claim refund or take decreasing adjustment within the next 6 tax periods; and under s.72(2), even non-registered persons who erroneously deposited VAT can recover a refund from the relevant Commissionerate.',
      bn: 'ধারা ৭২ অনুযায়ী কোনো ব্যক্তি দাখিলপত্রের প্রদেয় করের চেয়ে বেশি ভ্যাট পরিশোধ করলে পরবর্তী ৬ কর মেয়াদের মধ্যে সমন্বয় বা ফেরত চাইতে পারবেন; এমনকি অনিবন্ধিত ব্যক্তিও ভুলবশত সরকারি কোডে ভ্যাট জমা দিলে সংশ্লিষ্ট কমিশনারেট তা ফেরত দেবে।',
    },
    caution: {
      en: 'Always retain treasury challan / electronic payment receipt as evidence when applying to the Commissionerate.',
      bn: 'ভুলবশত জমা দেওয়া ভ্যাট ফেরত পেতে ট্রেজারি চালান বা ই-পেমেন্টের মূল প্রমাণ সংরক্ষণ করতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ৭২: অতিরিক্ত ভ্যাট পরিশোধ করলে পরবর্তী ৬ মেয়াদে সমন্বয় বা রিফান্ড পাওয়া যায়; এমনকি অনিবন্ধিত ব্যক্তি ভুলবশত ভ্যাট জমা দিলেও কমিশনারেট ফেরত দিতে পারবে।',
      coreRuleEn: 'VAT & SD Act 2012 s.72: Overpaid VAT can be refunded or adjusted within 6 tax periods; even non-registered persons erroneously paying VAT may get a refund.',
      appliesWhen: 'ভুলবশত বা অতিরিক্ত ভ্যাট ট্রেজারিতে জমা হলে কীভাবে ফেরত বা সমন্বয় পাবেন জানতে চাইলে।',
      doesNotApplyWhen: 'দোকানদারের সাথে পণ্যের দাম নিয়ে ভোক্তা বিরোধ।',
      forum: 'সংশ্লিষ্ট মূসক কমিশনারেট',
    },
    relatedProvisions: ['vat-68', 'vat-122'],
  },
  {
    id: 'vat-85',
    actId: 'act_vat_2012',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 85',
    title: {
      en: 'Administrative Penalties for VAT Non-Registration, Missing Display, Late Return or Tax Evasion',
      bn: 'ভ্যাট নিবন্ধন/সনদ প্রদর্শন না করা, বিলম্ব দাখিলপত্র বা কর ফাঁকির প্রশাসনিক জরিমানা',
    },
    keywords: [
      'vat penalty bangladesh 85', 'late vat return penalty 2000', 'no vat bin display fine',
      'ভ্যাট জরিমানা', 'ভ্যাট রিটার্ন দেরি জরিমানা', 'ভ্যাট ফাঁকি জরিমানা ধারা ৮৫',
    ],
    plainExplanation: {
      en: 'Sets structured administrative penalties: 10,000 BDT for failing to register, display BIN certificate, notify changes, or apply for cancellation; 2,000 BDT for late VAT/turnover return (exempt if closed temporarily); and 50%–100% of evaded/omitted VAT for tax evasion or excess input credit claims.',
      bn: 'ধারা ৮৫-তে বিভিন্ন অনিয়মে নির্দিষ্ট জরিমানা নির্ধারণ করা হয়েছে: নিবন্ধন না নেওয়া বা সনদ প্রদর্শন না করায় ১০,০০০ টাকা; সময়মতো ভ্যাট রিটার্ন না দিলে ২,০০০ টাকা; এবং উৎপাদ কর গোপন বা অতিরিক্ত রেয়াত দাবির মতো কর ফাঁকিতে ফাঁকিকৃত করের ৫০% থেকে ১০০% পর্যন্ত জরিমানা।',
    },
    caution: {
      en: 'Penalties under s.85 are payable in addition to the unpaid VAT/SD and applicable interest.',
      bn: 'এই জরিমানা মূল বকেয়া ভ্যাট ও সুদের অতিরিক্ত হিসেবে পরিশোধযোগ্য এবং ধারা ১২১/১২২-এ আপিলযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ৮৫: ভ্যাট নিবন্ধন বা সনদ প্রদর্শন ব্যর্থতায় ১০,০০০ টাকা, রিটার্ন বিলম্বে ২,০০০ টাকা এবং কর ফাঁকি বা ভুয়া রেয়াতে ফাঁকিকৃত ভ্যাটের ৫০%–১০০% জরিমানা (মূল ভ্যাটের অতিরিক্ত)।',
      coreRuleEn: 'VAT & SD Act 2012 s.85: 10,000 BDT fine for missing VAT registration/display; 2,000 BDT for late return; 50%–100% penalty of evaded VAT/excess credit.',
      appliesWhen: 'ভ্যাট রিটার্ন দিতে দেরি, সনদ না টানানো বা ভ্যাট ফাঁকির জরিমানার হার জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি কারাদণ্ডের জাল চালান অপরাধ (ধারা ১১১)।',
      forum: 'মূসক কর্মকর্তা (ধারা ৮৬) / কাস্টমস, এক্সাইজ ও ভ্যাট আপিল ট্রাইব্যুনাল',
    },
    relatedProvisions: ['vat-111', 'vat-122', 'vat-13'],
  },
  {
    id: 'vat-111',
    actId: 'act_vat_2012',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 111',
    title: {
      en: 'Criminal Offence for Fake BIN, Forged VAT Invoice (Chalan), Bandrol Fraud or Tax Evasion (1 Yr)',
      bn: 'ভুয়া BIN বা জাল ভ্যাট চালান তৈরি/ব্যবহার ও কর ফাঁকির ফৌজদারি দণ্ড (১ বছর জেল বা সমপরিমাণ জরিমানা)',
    },
    keywords: [
      'fake vat chalan punishment', 'forged bin invoice bangladesh', 'vat act section 111',
      'ভুয়া ভ্যাট চালান শাস্তি', 'জাল বিন ব্যবহার', 'মূসক আইন ধারা ১১১',
    ],
    plainExplanation: {
      en: 'Criminalizes making or using a fake/forged BIN, tax invoice, credit/debit note, or reused bandrol/stamp, evading tax dishonestly, or claiming false tax refunds — punishable with up to 1 year imprisonment, or fine equal to the evaded/claimed tax, or both.',
      bn: 'ধারা ১১১ অনুযায়ী অসৎ উদ্দেশ্যে ভুয়া BIN সনদ বা জাল কর চালানপত্র, ক্রেডিট/ডেবিট নোট বা ব্যান্ডরোল তৈরি বা ব্যবহার করলে, কর ফাঁকি দিলে বা অপ্রাপ্য রিফান্ড দাবি করলে অনূর্ধ্ব ১ বছর কারাদণ্ড বা প্রদেয় করের সমপরিমাণ অর্থদণ্ড বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'If a seller collects VAT from customers using a fake BIN or non-existent VAT registration, customers should preserve the cash memo and report it to NBR VAT Intelligence / DNCRP 16121.',
      bn: 'কোনো দোকানদার ভুয়া বিন (BIN) ব্যবহার করে ক্রেতার কাছ থেকে ভ্যাট কাটলে রশিদসহ এনবিআর ভ্যাট গোয়েন্দা বা ভোক্তা অধিদপ্তরে অভিযোগ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ১১১: জাল BIN সনদ, ভুয়া ভ্যাট চালান বা ব্যান্ডরোল তৈরি/ব্যবহার, অসৎ কর ফাঁকি বা ভুয়া রিফান্ড দাবিতে ১ বছর পর্যন্ত কারাদণ্ড বা প্রদেয় করের সমান জরিমানা বা উভয় দণ্ড।',
      coreRuleEn: 'VAT & SD Act 2012 s.111: Making/using fake BIN or VAT invoices, bandrol fraud, or fraudulent tax evasion/refund claims carries up to 1 year jail and/or fine equal to tax.',
      appliesWhen: 'কেউ ভুয়া ভ্যাট চালান দিলে বা নকল BIN ব্যবহার করে ভ্যাট আদায় করলে শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ গাণিতিক অনিয়ম বা বিলম্বে রিটার্ন দাখিল (ধারা ৮৫)।',
      forum: 'বিশেষ জজ / ম্যাজিস্ট্রেট আদালত (ধারা ১১৪) / এনবিআর মূসক গোয়েন্দা',
    },
    relatedProvisions: ['vat-85', 'vat-51'],
  },
  {
    id: 'vat-122',
    actId: 'act_vat_2012',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 122',
    title: {
      en: 'Appeal to Customs, Excise & VAT Appellate Tribunal Within 90 Days (1% Tax Pre-Deposit)',
      bn: 'ভ্যাট আপিল ট্রাইব্যুনালে ৯০ দিনের মধ্যে আপিল (দাবীকৃত করের ১% জমা শর্ত)',
    },
    keywords: [
      'vat appellate tribunal bangladesh 90 days', '1 percent vat appeal deposit', 'vat act section 122',
      'ভ্যাট আপিল ট্রাইব্যুনাল ৯০ দিন', 'ভ্যাট আদেশের বিরুদ্ধে আপিল', 'মূসক আইন ধারা ১২২',
    ],
    plainExplanation: {
      en: 'Allows any person aggrieved by an order of Commissioner, Commissioner (Appeals), or DG to appeal to the Customs, Excise & VAT Appellate Tribunal within 90 days (extendable by 60 days for reasonable cause by Tribunal President), requiring payment of 1% of the disputed demanded tax (excluding penalty) upon filing.',
      bn: 'ধারা ১২২ অনুযায়ী কমিশনার বা কমিশনার (আপিল)-এর আদেশে সংক্ষুব্ধ ব্যক্তি আদেশ জারির ৯০ দিনের মধ্যে (যৌক্তিক কারণে প্রেসিডেন্ট কর্তৃক অতিরিক্ত ৬০ দিন পর্যন্ত মওকুফযোগ্য) ভ্যাট আপিল ট্রাইব্যুনালে আপিল করতে পারবেন; এজন্য জরিমানা বাদে দাবিকৃত করের ১% জমা দিতে হবে।',
    },
    caution: {
      en: 'Further appeal from the Appellate Tribunal on substantial legal questions lies to the High Court Division under s.124.',
      bn: 'ট্রাইব্যুনালের আদেশের বিরুদ্ধে আইনি প্রশ্নে ধারা ১২৪ অনুযায়ী হাইকোর্ট বিভাগে আপিল করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'মূসক আইন ধারা ১২২: কমিশনার/আপিল কমিশনারের আদেশের ৯০ দিনের মধ্যে (যুক্তিসঙ্গত কারণে +৬০ দিন) ১% কর জমা দিয়ে ভ্যাট আপিল ট্রাইব্যুনালে আপিল করা যায়।',
      coreRuleEn: 'VAT & SD Act 2012 s.122: Appeal lies to VAT Appellate Tribunal within 90 days (+60 days condonable) upon depositing 1% of disputed tax (excluding penalty).',
      appliesWhen: 'ভ্যাট কমিশনার বা আপিল কমিশনারের আদেশের বিরুদ্ধে আপিল ট্রাইব্যুনালে যাওয়ার সময় ও নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'প্রাথমিক উপকর কমিশনারের আদেশের বিরুদ্ধে আয়কর আপিল (আয়কর আইন ধারা ২৮৬)।',
      forum: 'কাস্টমস, এক্সাইজ ও ভ্যাট আপিল ট্রাইব্যুনাল',
    },
    relatedProvisions: ['vat-85', 'vat-68'],
  },

  // ======================== 4. Bank Company Act, 1991 ========================
  {
    id: 'bank-27',
    actId: 'act_bank_company_1991',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 27',
    title: {
      en: 'Restrictions on Bank Loans/Advances Against Bank’s Own Shares or Unsecured Loans to Directors/Insiders',
      bn: 'ব্যাংকের নিজস্ব শেয়ারের বিপরীতে ও পরিচালক/স্বার্থসংশ্লিষ্টদের জামানতবিহীন ঋণ নিষেধাজ্ঞা',
    },
    keywords: [
      'bank director loan restriction bangladesh', 'insider lending bank company act 27',
      'ব্যাংক পরিচালকের ঋণ নিষেধাজ্ঞা', 'জামানতবিহীন পরিচালক ঋণ', 'ব্যাংক কোম্পানী আইন ধারা ২৭',
    ],
    plainExplanation: {
      en: 'Bars any bank company from granting loans/guarantees against its own shares or granting unsecured loans/advances to its directors, their family members, or companies/entities controlled or influenced by them, and empowers Bangladesh Bank to halt risky connected lending.',
      bn: 'ধারা ২৭ অনুযায়ী কোনো ব্যাংক নিজের শেয়ার জামানত রেখে ঋণ দিতে পারবে না এবং জামানত ছাড়া নিজের পরিচালক, তাদের পরিবারের সদস্য বা পরিচালকদের নিয়ন্ত্রিত কোনো প্রতিষ্ঠানকে কোনো ঋণ বা গ্যারান্টি দিতে পারবে না।',
    },
    caution: {
      en: 'Even secured loans to bank-related persons remain capped under s.26C.',
      bn: 'জামানতসহ পরিচালক-সংশ্লিষ্ট ঋণের ওপরও ধারা ২৬গ অনুযায়ী কঠোর সীমা প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যাংক কোম্পানী আইন ধারা ২৭: ব্যাংকের নিজস্ব শেয়ার জামানতে ঋণ ও পরিচালক, তার পরিবার বা নিয়ন্ত্রিত প্রতিষ্ঠানকে জামানতবিহীন ঋণ/গ্যারান্টি প্রদান নিষিদ্ধ।',
      coreRuleEn: 'Bank Company Act 1991 s.27: Bars loans against bank’s own shares and unsecured loans/guarantees to bank directors, their families, or director-controlled entities.',
      appliesWhen: 'ব্যাংকের পরিচালকরা নিজের বা আত্মীয়দের প্রতিষ্ঠানে জামানত ছাড়া ঋণ নিতে পারেন কি না জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ গ্রাহকের জামানতযুক্ত বা নিয়মতান্ত্রিক ব্যক্তিগত/ব্যবসায়িক ঋণ।',
      forum: 'বাংলাদেশ ব্যাংক (Banking Regulation & Policy / Off-site Supervision)',
    },
    relatedProvisions: ['bank-27aa', 'bank-27b'],
  },
  {
    id: 'bank-27aa',
    actId: 'act_bank_company_1991',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 27AA',
    title: {
      en: 'Loan Defaulter List (CIB) & Ban on Granting New Credit to Defaulted Borrowers',
      bn: 'খেলাপি ঋণগ্রহীতার তালিকা (CIB) ও কোনো খেলাপিকে নতুন ঋণ প্রদান নিষিদ্ধ',
    },
    keywords: [
      'cib loan defaulter list bangladesh', 'ban new loan to defaulter 27aa',
      'খেলাপি ঋণগ্রহীতা নতুন ঋণ নিষেধাজ্ঞা', 'সিআইবি তালিকা', 'ব্যাংক কোম্পানী আইন ধারা ২৭কক',
    ],
    plainExplanation: {
      en: 'Requires every bank/FI to report loan defaulters to Bangladesh Bank under BB Order Art.43–44 for nationwide CIB circulation, strictly prohibiting any bank/FI from granting new loans to any defaulted borrower (saving non-willful sister entities with reasonable cause subject to prior Bangladesh Bank approval).',
      bn: 'ধারা ২৭কক অনুযায়ী সকল ব্যাংক ও আর্থিক প্রতিষ্ঠানকে খেলাপি ঋণগ্রহীতাদের তালিকা বাংলাদেশ ব্যাংকে (CIB) পাঠাতে হবে এবং কোনো খেলাপি ঋণগ্রহীতাকে দেশের কোনো ব্যাংক নতুন ঋণ সুবিধা দিতে পারবে না (যুক্তিসঙ্গত কারণ থাকলে অ-ইচ্ছাকৃত গ্রুপ প্রতিষ্ঠানের ক্ষেত্রে বাংলাদেশ ব্যাংকের পূর্বানুমোদন ব্যতিক্রম হতে পারে)।',
    },
    caution: {
      en: 'Always clear disputed or settled loans on CIB records via your lender bank and confirm clean CIB before applying for a loan elsewhere.',
      bn: 'ঋণ পরিশোধ বা পুনঃতফসিল করলে ব্যাংক থেকে CIB হালনাগাদ নিশ্চিত করে নেবেন।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যাংক কোম্পানী আইন ধারা ২৭কক: ব্যাংকসমূহ খেলাপিদের তালিকা বাংলাদেশ ব্যাংকে পাঠাবে এবং কোনো খেলাপি ঋণগ্রহীতাকে কোনো ব্যাংক/আর্থিক প্রতিষ্ঠান নতুন ঋণ দিতে পারবে না।',
      coreRuleEn: 'Bank Company Act 1991 s.27AA: Mandates CIB reporting of loan defaulters to Bangladesh Bank and prohibits any bank/FI from extending new credit to a defaulter.',
      appliesWhen: 'ঋণ খেলাপি (CIB default) হলে নতুন ব্যাংক ঋণ পাওয়া যায় কি না বা সিআইবি তালিকা সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'ইচ্ছাকৃত খেলাপির অতিরিক্ত শাস্তিমূলক বিধিনিষেধ (ধারা ২৭খ)।',
      forum: 'বাংলাদেশ ব্যাংক (CIB) / সংশ্লিষ্ট ব্যাংক ও অর্থ ঋণ আদালত',
    },
    relatedProvisions: ['bank-27b', 'artha-rin-12'],
  },
  {
    id: 'bank-27b',
    actId: 'act_bank_company_1991',
    categories: ['consumer', 'threats', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 27B',
    title: {
      en: 'Willful Defaulter Rules (2023 Amendment): Hearing, 30-Day BB Appeal, Travel/Trade/RJSC Bans & Criminal Suit',
      bn: 'ইচ্ছাকৃত খেলাপি ঋণগ্রহীতা (২০২৩ সংশোধনী): ৩০ দিনে আপিল, বিদেশ ভ্রমণ/ট্রেড লাইসেন্স নিষেধাজ্ঞা ও ফৌজদারি মামলা',
    },
    keywords: [
      'willful defaulter bangladesh bank 27b', 'travel ban willful defaulter trade license',
      'ইচ্ছাকৃত খেলাপি ঋণগ্রহীতা', 'বিদেশ ভ্রমণ নিষেধাজ্ঞা খেলাপি', 'ব্যাংক কোম্পানী আইন ধারা ২৭খ',
    ],
    plainExplanation: {
      en: 'Inserted in 2023: before finalizing anyone as a "Willful Defaulter", the bank must hear them and notify final listing within 7 working days; aggrieved borrowers may appeal to Bangladesh Bank within 30 days (final). Final willful defaulters face Bangladesh Bank requests for foreign travel ban, trade license ban, BSEC/RJSC company registration ban, 2-month repayment demand followed by mandatory criminal prosecution alongside Artha Rin suit.',
      bn: '২০২৩ সংশোধিত ধারা ২৭খ অনুযায়ী ইচ্ছাকৃত খেলাপি ঘোষণার আগে আত্মপক্ষ সমর্থনের সুযোগ দিতে হবে ও ৭ কার্যদিবসে জানাতে হবে; সংক্ষুব্ধ ব্যক্তি ৩০ দিনের মধ্যে বাংলাদেশ ব্যাংকে আপিল করতে পারবেন। তালিকাভুক্ত ইচ্ছাকৃত খেলাপিদের বিদেশ ভ্রমণ, ট্রেড লাইসেন্স ও RJSC/BSEC কোম্পানি নিবন্ধনে নিষেধাজ্ঞার পাশাপাশি ২ মাসের নোটিশ শেষে অর্থ ঋণ মামলার সাথে ফৌজদারি মামলা দায়ের করা হবে।',
    },
    caution: {
      en: 'Even after exiting the willful defaulter list, a person remains barred from bank directorship for a Bangladesh Bank period up to 5 years (s.27B(7)). Banks violating s.27B face 50 lakh–1 crore BDT penalties.',
      bn: 'তালিকা থেকে বাদ পড়ার পরও বাংলাদেশ ব্যাংক নির্ধারিত সর্বোচ্চ ৫ বছর পর্যন্ত সংশ্লিষ্ট ব্যক্তি ব্যাংকের পরিচালক হতে পারবেন না।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যাংক কোম্পানী আইন ধারা ২৭খ (২০২৩): ইচ্ছাকৃত খেলাপি ঘোষণার ৭ কার্যদিবসে নোটিশ ও ৩০ দিনে বাংলাদেশ ব্যাংকে আপিল; চূড়ান্ত হলে বিদেশ ভ্রমণ, ট্রেড লাইসেন্স, RJSC নিবন্ধন নিষেধ ও ২ মাসের নোটিশে ফৌজদারি মামলা।',
      coreRuleEn: 'Bank Company Act 1991 s.27B (2023): Willful defaulter gets hearing, 7-wd notice, 30-day BB appeal; confirmed defaulters face travel/trade-license/RJSC bans and criminal prosecution after 2-month notice.',
      appliesWhen: 'ইচ্ছাকৃত খেলাপি ঋণগ্রহীতা ঘোষণা, প্রতিকার/আপিল ও এর ফলে বিদেশ ভ্রমণ বা ব্যবসায়িক নিষেধাজ্ঞা জানতে চাইলে।',
      doesNotApplyWhen: 'যৌক্তিক ব্যবসায়িক কারণে সাধারণ ঋণ খেলাপি যারা ইচ্ছাকৃত খেলাপি নন (ধারা ২৭কক)।',
      forum: 'বাংলাদেশ ব্যাংক (৩০ দিনে আপিল) / অর্থ ঋণ ও ফৌজদারি আদালত',
    },
    relatedProvisions: ['bank-27aa', 'artha-rin-5', 'artha-rin-47'],
  },
  {
    id: 'bank-35',
    actId: 'act_bank_company_1991',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 35',
    title: {
      en: 'Unclaimed Bank Deposits & Locker Valuables After 10 Years — Owner/Heir Recovery From Bangladesh Bank',
      bn: '১০ বছর অদাবিকৃত ব্যাংক আমানত ও মূল্যবান সামগ্রী — বাংলাদেশ ব্যাংক থেকে মূল মালিক বা ওয়ারিশের ফেরত দাবি',
    },
    keywords: [
      'unclaimed bank deposit 10 years bangladesh bank', 'dormant account money claim', 'bank company act 35',
      'অদাবিকৃত ব্যাংক আমানত ১০ বছর', 'নিষ্ক্রিয় ব্যাংক একাউন্টের টাকা ফেরত', 'ধারা ৩৫ ব্যাংক আইন',
    ],
    plainExplanation: {
      en: 'When any deposit (after maturity or last customer transaction/acknowledgement), dividend, draft, or bank-held security/valuable remains unclaimed for 10 years, the bank transfers it to Bangladesh Bank after statutory notice. Crucially, the rightful owner, nominee, or legal heir does NOT lose ownership — they can file a claim before Bangladesh Bank (without court fees!) to recover the money/valuables with applicable interest.',
      bn: 'ধারা ৩৫ অনুযায়ী কোনো ব্যাংক আমানত (মেয়াদোত্তীর্ণ বা শেষ লেনদেনের পর), লভ্যাংশ বা জিম্মার সামগ্রী ১০ বছর পর্যন্ত দাবি না করা হলে নোটিশ শেষে তা বাংলাদেশ ব্যাংকে জমা হয়; তবে প্রকৃত আমানতকারী বা তার ওয়ারিশ/নমিনি কোর্ট-ফি ছাড়াই বাংলাদেশ ব্যাংকে দাবি পেশ করে অর্থ ও সামগ্রী ফেরত পেতে পারেন।',
    },
    caution: {
      en: 'Distinguish ordinary ongoing banks (s.35 of 1991 Act) from liquidated/resolved banks where the Deposit Protection Act 2026 (s.25) gives a 10-year window after liquidation.',
      bn: 'সচল ব্যাংকের ১০ বছরের অদাবিকৃত টাকা বাংলাদেশ ব্যাংকে ধারা ৩৫ অনুযায়ী দাবি করতে হয়, আর অবসায়িত ব্যাংকের জন্য আমানত সুরক্ষা আইন ২০২৬ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যাংক কোম্পানী আইন ধারা ৩৫: ১০ বছর কোনো ব্যাংক হিসাব বা আমানতে যোগাযোগ/লেনদেন না থাকলে টাকা বাংলাদেশ ব্যাংকে জমা হয়; তবে মালিক বা ওয়ারিশ কোর্ট-ফি ছাড়াই প্রমাণসহ তা ফেরত দাবি করতে পারেন।',
      coreRuleEn: 'Bank Company Act 1991 s.35: Deposits/valuables unclaimed for 10 years transfer to Bangladesh Bank after notice, but owners/heirs retain right to claim them back (no court fee).',
      appliesWhen: 'অনেক বছর বা ১০+ বছর পুরোনো নিষ্ক্রিয়/মৃত অভিভাবকের ব্যাংক অ্যাকাউন্টের অদাবিকৃত টাকা ফেরত পাওয়ার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যাংক দেউলিয়া/অবসায়ন হলে (আমানত সুরক্ষা আইন ২০২৬)।',
      forum: 'সংশ্লিষ্ট ব্যাংক শাখা / বাংলাদেশ ব্যাংক (অদাবিকৃত আমানত দাবি শাখা)',
    },
    relatedProvisions: ['bank-103', 'dep-protect-25', 'succession-1925-372'],
  },
  {
    id: 'bank-74',
    actId: 'act_bank_company_1991',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 74',
    title: {
      en: 'Priority Payment to Bank Depositors During Bank Winding Up / Liquidation',
      bn: 'ব্যাংক অবসায়ন বা বন্ধের ক্ষেত্রে আমানতকারীদের অগ্রাধিকারভিত্তিক পাওনা পরিশোধ',
    },
    keywords: [
      'depositor priority bank liquidation', 'failed bank deposit payout priority', 'bank company act 74',
      'ব্যাংক অবসায়ন আমানত ফেরত অগ্রাধিকার', 'ব্যাংক কোম্পানী আইন ধারা ৭৪',
    ],
    plainExplanation: {
      en: 'Requires the Official Liquidator within 3 months of winding-up order to submit verified depositor lists so insured depositors receive priority deposit-protection payouts first ahead of other creditors (setting off any valid bank counter-claims).',
      bn: 'ধারা ৭৪ অনুযায়ী কোনো ব্যাংক অবসায়নের আদেশ হলে সরকারি অবসায়ক ৩ মাসের মধ্যে আমানতকারীদের তালিকা দাখিল করবেন এবং অন্যান্য পাওনাদারের আগে আমানতকারীদের সুরক্ষিত পাওনা অগ্রাধিকার ভিত্তিতে পরিশোধ করা হবে।',
    },
    caution: {
      en: 'Note that the Deposit Protection Act 2026 (s.21 & s.23) now supersedes the old 2000 Deposit Insurance Act, shortening liquidator list filing to 10 working days and BB payout to 7 working days up to 2 lakh BDT.',
      bn: 'বর্তমানে পুরনো ২০০০ সালের আইনের স্থলে আমানত সুরক্ষা আইন ২০২৬ কার্যকর হওয়ায় ২ লক্ষ টাকা পর্যন্ত ৭ কার্যদিবসে পরিশোধের নতুন বিধান প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যাংক কোম্পানী আইন ধারা ৭৪: ব্যাংক অবসায়নের ক্ষেত্রে অন্যান্য পাওনাদারের আগে আমানতকারীদের পাওনা অগ্রাধিকার ভিত্তিতে পরিশোধ করতে হবে (বর্তমানে আমানত সুরক্ষা আইন ২০২৬-সহ পঠিতব্য)।',
      coreRuleEn: 'Bank Company Act 1991 s.74: Grants depositors priority payment ahead of general creditors in bank liquidation (now read with Deposit Protection Act 2026).',
      appliesWhen: 'ব্যাংক বন্ধ বা অবসায়ন হলে সাধারণ আমানতকারীদের টাকা পাওয়ার অগ্রাধিকার কী জানতে চাইলে।',
      doesNotApplyWhen: 'সচল ও স্বাভাবিকভাবে পরিচালিত ব্যাংকে সাধারণ উত্তোলন।',
      forum: 'বাংলাদেশ ব্যাংক (আমানত সুরক্ষা বিভাগ) / হাইকোর্ট কোম্পানি বেঞ্চ / সরকারি অবসায়ক',
    },
    relatedProvisions: ['dep-protect-21', 'dep-protect-23'],
  },
  {
    id: 'bank-103',
    actId: 'act_bank_company_1991',
    categories: ['family', 'consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 103',
    title: {
      en: 'Nominee for Bank Deposits: Exclusive Payment by Bank & Preservation of Legal Heirs’ Claim',
      bn: 'ব্যাংক আমানতে নমিনির অধিকার ও অন্যান্য ওয়ারিশের আইনি দাবির অবস্থান',
    },
    keywords: [
      'bank nominee vs legal heirs bangladesh', 'nominee right bank account', 'bank company act 103',
      'ব্যাংক একাউন্ট নমিনি বনাম ওয়ারিশ', 'ব্যাংক আমানত নমিনি ধারা ১০৩',
    ],
    plainExplanation: {
      en: 'Empowers sole or joint depositors to nominate one or more persons (and guardian for minor nominees) to receive the deposit upon death. On death, the bank legally discharges its debt exclusively by paying the nominee regardless of any will or other claim — HOWEVER, the statutory proviso to s.103(4) preserves any third party/legal heir’s underlying right/claim AGAINST that nominee under inheritance law.',
      bn: 'ধারা ১০৩ অনুযায়ী আমানতকারীর মৃত্যুর পর ব্যাংক নমিনিকে (বা নাবালক হলে নির্ধারিত ব্যক্তিকে) টাকা পরিশোধ করে দায়মুক্ত হয় এবং কোনো উইল বা অন্যের আপত্তি ব্যাংকে গ্রহণযোগ্য নয়। তবে ধারা ১০৩(৪)-এর শর্ত অনুযায়ী টাকা পাওয়ার পর প্রকৃত ওয়ারিশদের নমিনির বিরুদ্ধে প্রাপ্য উত্তরাধিকার দাবির অধিকার অক্ষুণ্ন থাকে।',
    },
    caution: {
      en: 'Clarify to users: the nominee has full authority to withdraw the money from the bank (avoiding succession certificate delay at bank), but under High Court precedent and s.103(4) proviso, the nominee acts as custodian/recipient subject to heirs’ Faraiz/inheritance claims.',
      bn: 'ব্যাংক থেকে নমিনি সহজে টাকা তুলতে পারলেও ধারা ১০৩(৪)-এর শর্তাংশ অনুযায়ী ওয়ারিশগণ প্রয়োজনে নমিনির নিকট থেকে উত্তরাধিকারের অংশ দাবি করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যাংক কোম্পানী আইন ধারা ১০৩: আমানতকারীর মৃত্যুর পর ব্যাংক কেবল নমিনিকে টাকা পরিশোধ করে দায়মুক্ত হয়; তবে টাকা উত্তোলনের পর নমিনির বিরুদ্ধে ওয়ারিশদের প্রাপ্য হিস্যার আইনি দাবি অক্ষুণ্ন থাকে।',
      coreRuleEn: 'Bank Company Act 1991 s.103: Bank validly discharges liability solely by paying the registered nominee on death, while s.103(4) proviso preserves legal heirs’ claims against the nominee.',
      appliesWhen: 'ব্যাংকের টাকা মৃত্যুর পর নমিনি একা পাবেন নাকি ওয়ারিশরা অংশ পাবেন জানতে চাইলে।',
      doesNotApplyWhen: 'নমিনিবিহীন ব্যাংক হিসাব (সেখানে উত্তরাধিকার সনদ / Succession Act ধারা ৩৭২ প্রযোজ্য)।',
      forum: 'সংশ্লিষ্ট ব্যাংক (উত্তোলন) / দেওয়ানি বণ্টন আদালত (ওয়ারিশদের হিস্যা)',
    },
    relatedProvisions: ['bank-107', 'ins-57', 'succession-1925-372'],
  },
  {
    id: 'bank-107',
    actId: 'act_bank_company_1991',
    categories: ['family', 'consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 107',
    title: {
      en: 'Nomination & Opening of Safe Deposit Bank Lockers After Holder’s Death (With Inventory)',
      bn: 'মৃত্যুর পর ব্যাংক লকার খোলা, নমিনি কর্তৃক সামগ্রী উত্তোলন ও বাধ্যতামূলক তালিকা প্রস্তুতি',
    },
    keywords: [
      'bank locker nominee death bangladesh', 'opening deceased bank locker', 'bank company act 107',
      'মৃত ব্যক্তির ব্যাংক লকার খোলা', 'ব্যাংক লকার নমিনি ধারা ১০৭',
    ],
    plainExplanation: {
      en: 'Allows sole or joint bank locker hirers to nominate a person to open the locker and retrieve contents after death. Before permitting withdrawal, the bank MUST prepare a descriptive inventory of all locker contents in Bangladesh Bank’s prescribed manner and furnish a copy to the nominee/surviving joint hirer.',
      bn: 'ধারা ১০৭ অনুযায়ী ব্যাংক লকার ভাড়াকারী মারা গেলে পূর্ব-মনোনীত ব্যক্তি (নমিনি) বা যৌথ লকারে জীবিত ভাড়াকারীর সাথে নমিনি লকার খুলে সামগ্রী ফেরত নিতে পারবেন; তবে তার আগে ব্যাংক বাধ্যতামূলকভাবে বাংলাদেশ ব্যাংকের নির্দেশিত নিয়মে লকারের সব সামগ্রীর একটি তালিকা তৈরি করে কপি প্রদান করবে।',
    },
    caution: {
      en: 'Like s.103, if there is no locker nominee, heirs generally need a Succession Certificate or Letters of Administration from the District Judge.',
      bn: 'লকারে কোনো নমিনি না থাকলে ওয়ারিশদের সাধারণত দেওয়ানি আদালত থেকে উত্তরাধিকার সনদ নিতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যাংক কোম্পানী আইন ধারা ১০৭: লকার গ্রাহকের মৃত্যুর পর মনোনীত ব্যক্তি/নমিনি লকার খুলে সামগ্রী নিতে পারবেন, তবে তার আগে ব্যাংক বাধ্যতামূলকভাবে লকারের সব জিনিসের তালিকা তৈরি করে কপি দেবে।',
      coreRuleEn: 'Bank Company Act 1991 s.107: Registered locker nominee (with surviving joint hirer) may open and retrieve locker contents after death once bank prepares a prescribed inventory.',
      appliesWhen: 'ব্যাংক লকারের মালিক মারা গেলে নমিনি বা পরিবার কীভাবে লকার খুলবেন ও সামগ্রী নেবেন জানতে চাইলে।',
      doesNotApplyWhen: 'নগদ ব্যাংক আমানত হিসাব (ধারা ১০৩)।',
      forum: 'সংশ্লিষ্ট ব্যাংক / জেলা জজ (নমিনি না থাকলে)',
    },
    relatedProvisions: ['bank-103', 'bank-35'],
  },

  // ======================== 5. Deposit Protection Act, 2026 ========================
  {
    id: 'dep-protect-4',
    actId: 'act_deposit_protection_2026',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 4',
    title: {
      en: 'Bangladesh Bank’s Independent Mandate & Authority for Deposit Protection',
      bn: 'আমানত সুরক্ষায় বাংলাদেশ ব্যাংকের স্বতন্ত্র দায়িত্ব ও কর্তৃত্ব (২০২৬ আইন)',
    },
    keywords: [
      'deposit protection act 2026 bangladesh bank', 'deposit protection department',
      'আমানত সুরক্ষা আইন ২০২৬', 'বাংলাদেশ ব্যাংক আমানত সুরক্ষা',
    ],
    plainExplanation: {
      en: 'Vests Bangladesh Bank (via an independent Deposit Protection Department separate from supervision) with statutory authority and responsibility to safeguard insured depositors in member banks/institutions.',
      bn: 'আমানত সুরক্ষা আইন ২০২৬-এর ধারা ৪ অনুযায়ী সদস্য ব্যাংক/আর্থিক প্রতিষ্ঠানের আমানত সুরক্ষার সকল ক্ষমতা ও দায়িত্ব বাংলাদেশ ব্যাংকের স্বতন্ত্র আমানত সুরক্ষা বিভাগের ওপর ন্যস্ত।',
    },
    caution: {
      en: 'Verify that your bank or NBFI is a licensed member institution covered under the Deposit Protection Scheme.',
      bn: 'অবৈধ বা অনিবন্ধিত সমিতিতে রাখা টাকা আমানত সুরক্ষা আইনের আওতাভুক্ত নয়।',
    },
    modelDigest: {
      coreRuleBn: 'আমানত সুরক্ষা আইন ২০২৬ ধারা ৪: তফসিলি/সদস্য প্রতিষ্ঠানের আমানত সুরক্ষার সকল ক্ষমতা ও দায়িত্ব বাংলাদেশ ব্যাংকের স্বতন্ত্র আমানত সুরক্ষা বিভাগের হাতে ন্যস্ত।',
      coreRuleEn: 'Deposit Protection Act 2026 s.4: Grants Bangladesh Bank (via an independent Deposit Protection Department) statutory mandate and authority for deposit protection.',
      appliesWhen: 'কোন কর্তৃপক্ষ ব্যাংকের আমানত সুরক্ষা ও বীমা দাবি পরিচালনা করে জানতে চাইলে।',
      doesNotApplyWhen: 'অনুমোদনহীন সমবায় সমিতি বা বেসরকারি এমএফএস ওয়ালেট নয় এমন অবৈধ স্কিম।',
      forum: 'বাংলাদেশ ব্যাংক (আমানত সুরক্ষা বিভাগ)',
    },
    relatedProvisions: ['dep-protect-21', 'dep-protect-23'],
  },
  {
    id: 'dep-protect-21',
    actId: 'act_deposit_protection_2026',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 21',
    title: {
      en: 'Statutory Protected Deposit Limit: Maximum 2 Lakh BDT per Depositor per Institution (Reviewable Every 3 Yrs)',
      bn: 'ব্যাংক বন্ধ বা অবসায়ন হলে প্রতি আমানতকারীর ২ লক্ষ টাকা পর্যন্ত সুরক্ষিত আমানত গ্যারান্টি',
    },
    keywords: [
      'deposit insurance limit 2 lakh bdt', 'bank collapse how much money safe bangladesh',
      'ব্যাংক দেউলিয়া হলে কত টাকা ফেরত', '২ লক্ষ টাকা আমানত সুরক্ষা', 'আমানত সুরক্ষা ধারা ২১',
    ],
    plainExplanation: {
      en: 'Guarantees that if a member bank/financial institution fails or enters liquidation, each depositor’s deposits in that institution are protected up to a maximum of 2 lakh BDT (200,000 BDT), with the Government empowered on Trustee Board recommendation to revise the cap at least once every 3 years via Gazette.',
      bn: 'ধারা ২১ অনুযায়ী কোনো সদস্য ব্যাংক বা আর্থিক প্রতিষ্ঠান অবসায়িত হলে প্রত্যেক আমানতকারীর জন্য সুরক্ষিত আমানতের সর্বোচ্চ সীমা ২ (দুই) লক্ষ টাকা; সরকার প্রতি ৩ বছরে অন্তত একবার ট্রাস্টি বোর্ডের সুপারিশে এই সীমা পুনর্নির্ধারণ করবে।',
    },
    caution: {
      en: 'The 2 lakh BDT guarantee covers insured payout from the Deposit Protection Fund within 7 working days; amounts above 2 lakh BDT are paid proportionally out of bank asset liquidation.',
      bn: 'আমানত সুরক্ষা তহবিল থেকে তাৎক্ষণিক ২ লক্ষ টাকা পর্যন্ত সুরক্ষিত; ২ লক্ষ টাকার অতিরিক্ত অর্থ ব্যাংকের সম্পদ বিক্রি করে পর্যায়ক্রমে পরিশোধ করা হয়।',
    },
    modelDigest: {
      coreRuleBn: 'আমানত সুরক্ষা আইন ২০২৬ ধারা ২১: ব্যাংক অবসায়নে প্রত্যেক আমানতকারীর সর্বোচ্চ ২ লক্ষ টাকা পর্যন্ত আমানত রাষ্ট্রীয় সুরক্ষা তহবিলে গ্যারান্টিযুক্ত (প্রতি ৩ বছরে সীমা পুনর্নির্ধারণযোগ্য)।',
      coreRuleEn: 'Deposit Protection Act 2026 s.21: Protects deposits up to 2 lakh BDT per depositor per member institution upon failure, reviewable at least once every 3 years.',
      appliesWhen: 'কোনো ব্যাংক বন্ধ বা দেউলিয়া হয়ে গেলে আমানতকারী সর্বোচ্চ কত টাকা নিশ্চিত ফেরত পান জানতে চাইলে।',
      doesNotApplyWhen: 'একই ব্যাংকে ২ লক্ষ টাকার অতিরিক্ত অংশের তাৎক্ষণিক তহবিল গ্যারান্টি (যা অবসায়ন সম্পদ থেকে পরিশোধ হয়)।',
      forum: 'বাংলাদেশ ব্যাংক (আমানত সুরক্ষা বিভাগ)',
    },
    relatedProvisions: ['dep-protect-23', 'dep-protect-24', 'bank-74'],
  },
  {
    id: 'dep-protect-23',
    actId: 'act_deposit_protection_2026',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 23',
    title: {
      en: 'Fast Payout Timeline: 10 Working Days Liquidator List & 7 Working Days BB Deposit Transfer',
      bn: 'সুরক্ষিত আমানত দ্রুত পরিশোধ: ১০ কার্যদিবসে তালিকা ও ৭ কার্যদিবসে বাংলাদেশ ব্যাংক কর্তৃক পরিশোধ',
    },
    keywords: [
      'deposit payout 7 working days bangladesh bank', 'liquidator depositor list 10 days',
      'আমানত ফেরত কত দিনে', '৭ কার্যদিবস আমানত সুরক্ষা', 'ধারা ২৩ আমানত সুরক্ষা',
    ],
    plainExplanation: {
      en: 'Requires the liquidator within 10 working days of appointment to send the verified depositor list to Bangladesh Bank, and obligates Bangladesh Bank within 7 working days of receiving that information to pay out protected deposits via transfer to another bank account or prescribed mode.',
      bn: 'ধারা ২৩ অনুযায়ী অবসায়ক নিয়োগের ১০ কার্যদিবসের মধ্যে আমানতকারীর তালিকা বাংলাদেশ ব্যাংকে পাঠাবেন এবং বাংলাদেশ ব্যাংক তথ্য প্রাপ্তির ৭ কার্যদিবসের মধ্যে আমানত সুরক্ষা তহবিল থেকে গ্রাহকের অন্য ব্যাংক হিসাবে বা নির্ধারিত উপায়ে সুরক্ষিত টাকা পরিশোধ করবে।',
    },
    caution: {
      en: 'Ensure your NID, mobile number, and alternate bank account information are updated so payouts are not delayed.',
      bn: 'এনআইডি ও বিকল্প ব্যাংক হিসাবের তথ্য ঠিক থাকলে ৭ কার্যদিবসের মধ্যেই তহবিল স্থানান্তর সম্ভব হয়।',
    },
    modelDigest: {
      coreRuleBn: 'আমানত সুরক্ষা আইন ২০২৬ ধারা ২৩: অবসায়ক ১০ কার্যদিবসে তালিকা পাঠাবেন এবং বাংলাদেশ ব্যাংক তথ্য পাওয়ার ৭ কার্যদিবসের মধ্যে সুরক্ষিত আমানত পরিশোধ করবে।',
      coreRuleEn: 'Deposit Protection Act 2026 s.23: Liquidator submits depositor list within 10 working days; Bangladesh Bank pays protected deposits within 7 working days of receiving data.',
      appliesWhen: 'অবসায়িত ব্যাংকের সুরক্ষিত আমানতের টাকা কত কার্যদিবসের মধ্যে ফেরত দেওয়া হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সচল ব্যাংকের সাময়িক এটিএম/অ্যাপ সমস্যা।',
      forum: 'বাংলাদেশ ব্যাংক (আমানত সুরক্ষা বিভাগ)',
    },
    relatedProvisions: ['dep-protect-21', 'dep-protect-24'],
  },
  {
    id: 'dep-protect-24',
    actId: 'act_deposit_protection_2026',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 24',
    title: {
      en: '30-Day Depositor Objection Against Payout Amount & 15-Working-Day Review Decision',
      bn: 'পরিশোধিত আমানতের পরিমাণে ভুল হলে ৩০ দিনে আপত্তি ও ১৫ কার্যদিবসে সিদ্ধান্ত',
    },
    keywords: [
      'deposit protection objection 30 days', 'wrong protected deposit calculation',
      'আমানত পরিমাণে আপত্তি ৩০ দিন', 'আমানত সুরক্ষা ধারা ২৪',
    ],
    plainExplanation: {
      en: 'Allows any depositor disputing the calculated/paid protected deposit amount to apply with documentary proof to the Deposit Protection Department within 30 days; the Department must notify its decision within 15 working days and settle any balance within 7 working days thereafter.',
      bn: 'ধারা ২৪ অনুযায়ী সুরক্ষিত আমানতের হিসাব বা পরিমাণে আপত্তি থাকলে আমানতকারী প্রমাণকসহ ৩০ দিনের মধ্যে আমানত সুরক্ষা বিভাগে পুনর্বিবেচনার আবেদন করতে পারবেন; বিভাগ ১৫ কার্যদিবসে সিদ্ধান্ত জানিয়ে ৭ কার্যদিবসে পাওনা পরিশোধ করবে।',
    },
    caution: {
      en: 'Retain original FDR receipts, passbooks, bank statements, and deposit slips to support your 30-day review application.',
      bn: 'এফডিআর রশিদ, পাসবই বা ব্যাংক স্টেটমেন্ট প্রমাণ হিসেবে অবশ্যই সংরক্ষণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'আমানত সুরক্ষা আইন ধারা ২৪: সুরক্ষিত আমানতের পরিমাণে আপত্তি থাকলে প্রমাণকসহ ৩০ দিনের মধ্যে আবেদন করা যায়; বিভাগ ১৫ কার্যদিবসে সিদ্ধান্ত ও ৭ কার্যদিবসে প্রাপ্য পরিশোধ করবে।',
      coreRuleEn: 'Deposit Protection Act 2026 s.24: Depositors have 30 days to challenge protected payout amounts with proof; Department decides within 15 working days and pays within 7 working days.',
      appliesWhen: 'অবসায়িত ব্যাংকে কম টাকা হিসাব করলে বা আমানত বাদ পড়লে আপত্তির প্রক্রিয়া জানতে চাইলে।',
      doesNotApplyWhen: '১০ বছর পর তামাদি হওয়া দাবি (ধারা ২৫)।',
      forum: 'বাংলাদেশ ব্যাংক (আমানত সুরক্ষা বিভাগ)',
    },
    relatedProvisions: ['dep-protect-23', 'dep-protect-25'],
  },
  {
    id: 'dep-protect-25',
    actId: 'act_deposit_protection_2026',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 25',
    title: {
      en: '10-Year Limitation Window to Claim Unclaimed Protected Deposits After Liquidation',
      bn: 'অবসায়নের তারিখ থেকে ১০ বছর পর্যন্ত অদাবিকৃত সুরক্ষিত আমানত দাবি করা যাবে',
    },
    keywords: [
      'unclaimed protected deposit 10 years', 'deposit protection 10 year limit',
      'অদাবিকৃত সুরক্ষিত আমানত ১০ বছর', 'ধারা ২৫ আমানত সুরক্ষা',
    ],
    plainExplanation: {
      en: 'Requires the Deposit Protection Department to issue public notices/contact depositors for unclaimed protected payouts, keeping deposits protected for up to 10 years from liquidation — after 10 years liability ceases.',
      bn: 'ধারা ২৫ অনুযায়ী আমানত সুরক্ষা বিভাগ অদাবিকৃত সুরক্ষিত অর্থের জন্য গণবিজ্ঞপ্তি বা যোগাযোগের মাধ্যমে অবহিত করবে এবং অবসায়নের তারিখ থেকে সর্বোচ্চ ১০ বছর পর্যন্ত ওই অর্থ সুরক্ষিত থাকবে (১০ বছর পর দায় শেষ হবে)।',
    },
    caution: {
      en: 'Notice the sharp contrast: in an active bank under Bank Company Act s.35, 10-year unclaimed funds remain claimable without extinguishment, whereas under s.25 Deposit Protection Act 2026, unclaimed insured payouts expire 10 years after liquidation.',
      bn: 'সচল ব্যাংকে ১০ বছর পরও ধারা ৩৫-এ দাবি অটুট থাকে, কিন্তু অবসায়িত ব্যাংকের সুরক্ষা তহবিল থেকে ১০ বছরের মধ্যেই দাবি করতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'আমানত সুরক্ষা আইন ধারা ২৫: ব্যাংক অবসায়নের তারিখ থেকে সর্বোচ্চ ১০ বছর পর্যন্ত অদাবিকৃত সুরক্ষিত আমানত উত্তোলন করা যাবে; ১০ বছর অতিক্রান্ত হলে আর দাবি করা যাবে না।',
      coreRuleEn: 'Deposit Protection Act 2026 s.25: Unclaimed protected deposits remain claimable for up to 10 years from liquidation after public notice; liability ceases after 10 years.',
      appliesWhen: 'অবসায়নকৃত ব্যাংকের সুরক্ষিত টাকা কত বছরের মধ্যে দাবি না করলে বাতিল হয়ে যায় জানতে চাইলে।',
      doesNotApplyWhen: 'সচল ব্যাংকের ১০ বছরের সাধারণ নিষ্ক্রিয় হিসাব (ব্যাংক কোম্পানী আইন ধারা ৩৫)।',
      forum: 'বাংলাদেশ ব্যাংক (আমানত সুরক্ষা বিভাগ)',
    },
    relatedProvisions: ['dep-protect-24', 'bank-35'],
  },

  // ======================== 6. Insurance Act, 2010 ========================
  {
    id: 'ins-57',
    actId: 'act_insurance_2010',
    categories: ['family', 'consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 57',
    title: {
      en: 'Nomination in Life Insurance Policies, Endorsement & Payment Rights',
      bn: 'জীবন বীমা পলিসিতে নমিনি মনোনয়ন, পরিবর্তন ও অর্থপ্রাপ্তির নিয়ম',
    },
    keywords: [
      'insurance nominee bangladesh section 57', 'life insurance nominee claim',
      'বীমা পলিসি নমিনি', 'জীবন বীমা নমিনি পরিবর্তন', 'বীমা আইন ধারা ৫৭',
    ],
    plainExplanation: {
      en: 'Lets a life policyholder nominate one or more persons (and appoint a recipient if nominee is minor) at inception or before maturity via policy endorsement registered with the insurer, and cancel/change the nominee prior to maturity. Insurers must issue a written acknowledgement receipt of nomination registration.',
      bn: 'ধারা ৫৭ অনুযায়ী জীবন বীমা গ্রাহক পলিসি নেওয়ার সময় বা মেয়াদ পূর্তির আগে এক বা একাধিক নমিনি নিয়োগ বা পরিবর্তন করতে পারবেন (লিখিত পৃষ্ঠাঙ্কন ও বীমা কোম্পানিকে অবহিত করে প্রাপ্তিস্বীকারপত্রসহ)। নমিনি নাবালক হলে টাকা গ্রহণের জন্য উপযুক্ত ব্যক্তি নির্ধারণ করা যায়।',
    },
    caution: {
      en: 'Unless written notice of nominee change/cancellation is registered with the insurer, the insurer is legally discharged by paying the nominee on record in good faith.',
      bn: 'নমিনি পরিবর্তনের নোটিশ বীমা কোম্পানিতে নিবন্ধন না করলে আগের নথিভুক্ত নমিনিকে টাকা দিলে কোম্পানি দায়মুক্ত হয়।',
    },
    modelDigest: {
      coreRuleBn: 'বীমা আইন ধারা ৫৭: জীবন বীমা গ্রাহক পলিসি পরিপক্ব হওয়ার আগে যেকোনো সময় নমিনি মনোনয়ন বা পৃষ্ঠাঙ্কনে পরিবর্তন করতে পারবেন এবং কোম্পানি লিখিত প্রাপ্তিস্বীকারপত্র দিতে বাধ্য।',
      coreRuleEn: 'Insurance Act 2010 s.57: Life policyholders may nominate or change nominees via registered endorsement before maturity, with mandatory written receipt from the insurer.',
      appliesWhen: 'জীবন বীমা পলিসিতে নমিনি যোগ, বদল বা নমিনি মারা গেলে/নাবালক হলে নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যাংক হিসাব বা লকারের নমিনি (ব্যাংক কোম্পানী আইন ধারা ১০৩ ও ১০৭)।',
      forum: 'সংশ্লিষ্ট বীমা কোম্পানি / বীমা উন্নয়ন ও নিয়ন্ত্রণ কর্তৃপক্ষ (IDRA)',
    },
    relatedProvisions: ['ins-68', 'ins-72', 'bank-103'],
  },
  {
    id: 'ins-68',
    actId: 'act_insurance_2010',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 68',
    title: {
      en: 'Two-Year Incontestability Rule: Life Policy Cannot Be Questioned for Misstatement After 2 Years (Absent Fraud)',
      bn: '২ বছর অতিবাহিত জীবন বীমা পলিসি অসত্য তথ্যের অজুহাতে বাতিল নিষিদ্ধ (ইচ্ছাকৃত প্রতারণা ছাড়া)',
    },
    keywords: [
      'life insurance rejected misstatement after 2 years', 'insurance act section 68 incontestability',
      '২ বছর পর বীমা দাবি বাতিল নিষেধ', 'জীবন বীমা অসত্য তথ্য দাবি প্রত্যাখ্যান', 'বীমা আইন ধারা ৬৮',
    ],
    plainExplanation: {
      en: 'Prohibits an insurer from challenging a life policy after 2 years from its commencement on grounds that proposal/medical statements were inaccurate or untrue — UNLESS the insurer strictly proves that the statement was on a material fact suppressed fraudulently with actual knowledge of falsity (age proof can still be verified/adjusted without voiding).',
      bn: 'ধারা ৬৮ অনুযায়ী জীবন বীমা পলিসি চালুর ২ বছর পার হয়ে গেলে প্রস্তাব ফরম বা ডাক্তারি রিপোর্টের কোনো তথ্য ভুল ছিল এই অজুহাতে বীমা কোম্পানি পলিসি প্রশ্নবিদ্ধ বা দাবি বাতিল করতে পারবে না — যদি না কোম্পানি প্রমাণ করে যে অতীব গুরুত্বপূর্ণ তথ্য ইচ্ছাকৃতভাবে প্রতারণামূলক গোপন করা হয়েছিল।',
    },
    caution: {
      en: 'If an insurer wrongly repudiates a >2-year-old policy without proving deliberate fraud, challenge the refusal before IDRA under s.71/s.73 or Civil Court.',
      bn: '২ বছর পুরোনো পলিসি প্রতারণা প্রমাণ ছাড়া বাতিল করলে আইডিআরএ বা আদালতে চ্যালেঞ্জ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'বীমা আইন ধারা ৬৮: জীবন বীমা পলিসি ২ বছর চালু থাকার পর ইচ্ছাকৃত প্রতারণামূলক গুরুত্বপূর্ণ তথ্য গোপন প্রমাণ করা ছাড়া অসত্য তথ্যের অজুহাতে পলিসি বাতিল বা প্রশ্নবিদ্ধ করা যাবে না।',
      coreRuleEn: 'Insurance Act 2010 s.68: After 2 years from issue, a life policy cannot be questioned for inaccurate proposal/medical statements unless insurer proves deliberate material fraud.',
      appliesWhen: 'পুরোনো জীবন বীমা পলিসির মৃত্যু দাবি কোম্পানি "তথ্য ভুল ছিল" বলে প্রত্যাখ্যান করলে সুরক্ষা জানতে চাইলে।',
      doesNotApplyWhen: 'নন-লাইফ/গাড়ির বীমা বা ২ বছরের কম বয়সী পলিসিতে প্রতারণা।',
      forum: 'IDRA বিরোধ নিষ্পত্তি কমিটি / দেওয়ানি আদালত',
    },
    relatedProvisions: ['ins-72', 'ins-73'],
  },
  {
    id: 'ins-71',
    actId: 'act_insurance_2010',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 71',
    title: {
      en: 'Binding Adjudication by IDRA on Small Life Insurance & Non-Life Claim Disputes',
      bn: 'স্বল্প অঙ্কের লাইফ ও নন-লাইফ বীমা দাবি বিরোধে আইডিআরএ (IDRA)-র চূড়ান্ত ও বাধ্যকর সিদ্ধান্ত',
    },
    keywords: [
      'idra small insurance claim dispute', 'insurance act section 71',
      'আইডিআরএ বীমা দাবি নিষ্পত্তি', 'বীমা দাবি বিরোধ ধারা ৭১',
    ],
    plainExplanation: {
      en: 'Empowers claimants in disputes over small-amount life insurance or Bangladesh non-life insurance policy claims to refer the dispute directly to IDRA; IDRA’s decision after hearing both sides is final, non-appealable in any court, and enforceable like a court decree.',
      bn: 'ধারা ৭১ অনুযায়ী স্বল্প অঙ্কের জীবন বীমা বা নন-লাইফ বীমা দাবির পরিমাণ নিয়ে বিরোধ হলে গ্রাহক আইডিআরএ (IDRA)-এর কাছে প্রেরণ করতে পারবেন; শুনানি শেষে আইডিআরএ-র সিদ্ধান্ত চূড়ান্ত ও আদালতের রায়ের ন্যায় কার্যকর হবে।',
    },
    caution: {
      en: 'Check prescribed small-claim monetary limits under IDRA Rules; larger/other policy disputes go to the Dispute Resolution Committee under s.73.',
      bn: 'বিধিমালায় নির্ধারিত সীমার বেশি অঙ্কের বিরোধ ধারা ৭৩-এর বিরোধ নিষ্পত্তি কমিটিতে দাখিল করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'বীমা আইন ধারা ৭১: নির্ধারিত স্বল্প অঙ্কের লাইফ ও নন-লাইফ বীমা দাবি বিরোধ গ্রাহকের আবেদনে আইডিআরএ চূড়ান্তভাবে নিষ্পত্তি করতে পারে এবং তা আদালতের রায়ের মতো কার্যকর।',
      coreRuleEn: 'Insurance Act 2010 s.71: Claimants may refer small life or non-life claim disputes to IDRA, whose decision is final and enforceable like a court decree.',
      appliesWhen: 'ছোট অঙ্কের বীমা বা গাড়ি/স্বাস্থ্য/জীবন বীমার দাবি কোম্পানি না দিলে দ্রুত কোথায় অভিযোগ করবেন জানতে চাইলে।',
      doesNotApplyWhen: 'বড় বা জটিল গোষ্ঠী বহির্ভূত বিরোধ যা ধারা ৭৩ বিরোধ নিষ্পত্তি কমিটির আওতাভুক্ত।',
      forum: 'বীমা উন্নয়ন ও নিয়ন্ত্রণ কর্তৃপক্ষ (IDRA)',
    },
    relatedProvisions: ['ins-72', 'ins-73'],
  },
  {
    id: 'ins-72',
    actId: 'act_insurance_2010',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 72',
    title: {
      en: '90-Day Insurance Claim Payout Deadline & Mandatory Bank Rate + 5% Monthly Penalty Interest',
      bn: '৯০ দিনের মধ্যে বীমা দাবি পরিশোধে ব্যর্থ হলে ব্যাংক রেটের অতিরিক্ত ৫% হারে মাসিক সুদ বাধ্যতামূলক',
    },
    keywords: [
      'insurance claim delay 90 days', 'bank rate plus 5 percent insurance interest', 'insurance act section 72',
      'বীমা দাবি ৯০ দিনে পরিশোধ', 'বীমা টাকা দেরিতে দিলে সুদ ৫ শতাংশ', 'বীমা আইন ধারা ৭২',
    ],
    plainExplanation: {
      en: 'Mandates insurers to pay valid claims within 90 days of the claim becoming due or completion of all claimant formalities (whichever is later). If the insurer fails (unless beyond its control), it MUST pay monthly interest for the delay period at 5% above the prevailing Bank Rate.',
      bn: 'ধারা ৭২ অনুযায়ী দাবি পরিশোধের প্রাপ্য হওয়া বা গ্রাহকের সমস্ত কাগজপত্র ও আনুষ্ঠানিকতা পূরণের ৯০ দিনের মধ্যে বীমা কোম্পানি টাকা পরিশোধ না করলে, বিলম্বকালীন সময়ের জন্য প্রচলিত ব্যাংক রেটের অতিরিক্ত ৫% হারে মাসিক ভিত্তিতে সুদসহ দাবি পরিশোধ করতে বাধ্য।',
    },
    caution: {
      en: 'Submit claim papers via registered post or obtain a dated written acknowledgement from the insurer to prove the exact start of the 90-day clock.',
      bn: 'কাগজপত্র জমার তারিখ প্রমাণ করতে লিখিত রিসিভ কপি বা রেজিস্টার্ড ডাক রশিদ অবশ্যই সংরক্ষণ করবেন।',
    },
    modelDigest: {
      coreRuleBn: 'বীমা আইন ধারা ৭২: সব কাগজপত্র জমার ৯০ দিনের মধ্যে বীমা দাবি না দিলে বীমা কোম্পানি প্রচলিত ব্যাংক রেটের অতিরিক্ত ৫% হারে মাসিক সুদসহ দাবি পরিশোধ করতে বাধ্য।',
      coreRuleEn: 'Insurance Act 2010 s.72: Insurer failing to settle valid claim within 90 days of full documentation must pay monthly interest at 5% above prevailing Bank Rate.',
      appliesWhen: 'মৃত্যু দাবি, মেয়াদ পূর্তি বা দুর্ঘটনা বীমার কাগজ জমা দেওয়ার পরও কোম্পানি ঘুরালে এবং কত দিনের মধ্যে টাকা দিতে বাধ্য জানতে চাইলে।',
      doesNotApplyWhen: 'যখন গ্রাহক নিজে প্রয়োজনীয় আনুষ্ঠানিকতা বা কাগজপত্র জমা দেননি।',
      forum: 'বীমা উন্নয়ন ও নিয়ন্ত্রণ কর্তৃপক্ষ (IDRA) / বিরোধ নিষ্পত্তি কমিটি (ধারা ৭৩)',
    },
    relatedProvisions: ['ins-71', 'ins-73', 'ins-68'],
  },
  {
    id: 'ins-73',
    actId: 'act_insurance_2010',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 73',
    title: {
      en: 'IDRA Insurance Dispute Resolution Committee & 30-Day Right to Approach Court',
      bn: 'আইডিআরএ বীমা দাবি বিরোধ নিষ্পত্তি কমিটি ও সিদ্ধান্তের ৩০ দিনের মধ্যে আদালতে যাওয়ার অধিকার',
    },
    keywords: [
      'idra dispute resolution committee', 'insurance dispute 30 days court', 'insurance act section 73',
      'বীমা বিরোধ নিষ্পত্তি কমিটি', 'আইডিআরএ অভিযোগ ৩০ দিন', 'বীমা আইন ধারা ৭৩',
    ],
    plainExplanation: {
      en: 'Directs IDRA to form Dispute Resolution Committees (exempt from Arbitration Act 2001) to adjudicate life and non-life individual policyholder claim disputes (outside s.71). Any party aggrieved by the Committee’s decision may approach the competent court within 30 days.',
      bn: 'ধারা ৭৩ অনুযায়ী বীমা কোম্পানি ও গ্রাহকের মধ্যে দাবি সংক্রান্ত বিরোধ নিষ্পত্তির জন্য আইডিআরএ বিরোধ নিষ্পত্তি কমিটি গঠন করবে (গোষ্ঠী বীমা বাদে ব্যক্তিগত লাইফ/নন-লাইফ পলিসি); কমিটির সিদ্ধান্তে সংক্ষুব্ধ হলে ৩০ দিনের মধ্যে আদালতে মামলা করা যাবে।',
    },
    caution: {
      en: 'Group insurance disputes are excluded from this committee under s.73(4) and go directly to Civil Court/contract remedies.',
      bn: 'গোষ্ঠী বীমা (Group Insurance) বিরোধ এই কমিটির আওতাভুক্ত নয় (উপ-ধারা ৪)।',
    },
    modelDigest: {
      coreRuleBn: 'বীমা আইন ধারা ৭৩: ব্যক্তিগত লাইফ ও নন-লাইফ বীমা দাবি বিরোধ নিষ্পত্তিতে আইডিআরএ বিরোধ নিষ্পত্তি কমিটি কাজ করে; এর সিদ্ধান্তে অসন্তুষ্ট হলে ৩০ দিনের মধ্যে আদালতে যাওয়া যায়।',
      coreRuleEn: 'Insurance Act 2010 s.73: IDRA Dispute Resolution Committees adjudicate individual life/non-life claim disputes; parties aggrieved may file in court within 30 days.',
      appliesWhen: 'বীমা কোম্পানি দাবি না দিলে আইডিআরএ-র বিরোধ নিষ্পত্তি কমিটিতে অভিযোগ ও পরবর্তী কোর্টে যাওয়ার সময় জানতে চাইলে।',
      doesNotApplyWhen: 'গোষ্ঠী বীমা পলিসি (উপ-ধারা ৪) বা স্বল্প অঙ্কের চূড়ান্ত নিষ্পত্তি (ধারা ৭১)।',
      forum: 'IDRA বিরোধ নিষ্পত্তি কমিটি / দেওয়ানি আদালত (৩০ দিনের মধ্যে)',
    },
    relatedProvisions: ['ins-71', 'ins-72'],
  },
  {
    id: 'ins-85',
    actId: 'act_insurance_2010',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 85',
    title: {
      en: 'Mandatory 3-Month Insurer Notice of Policyholder Options When Life Premium Unpaid (Lapse Safeguard)',
      bn: 'বীমা কিস্তি বকেয়া পড়ে পলিসি তামাদি হলে ৩ মাসের মধ্যে গ্রাহককে প্রাপ্য সুবিধার নোটিশ বাধ্যতামূলক',
    },
    keywords: [
      'lapsed insurance policy notice 3 months', 'unpaid life premium options', 'insurance act section 85',
      'বীমা পলিসি তামাদি হলে করণীয়', 'কিস্তি বকেয়া ৩ মাস নোটিশ', 'বীমা আইন ধারা ৮৫',
    ],
    plainExplanation: {
      en: 'Requires the insurer within 3 months from an unpaid life insurance premium due date to send notice informing the policyholder of available options (revival, paid-up, surrender), unless those options are already printed in the policy.',
      bn: 'ধারা ৮৫ অনুযায়ী জীবন বীমা পলিসির কিস্তি (প্রিমিয়াম) পরিশোধ না করায় পলিসি তামাদি (Lapse) হওয়ার অবস্থায় পড়লে কিস্তির তারিখের ৩ মাসের মধ্যে বীমা কোম্পানি গ্রাহককে তার প্রাপ্য বিকল্প সুবিধাসমূহ জানিয়ে নোটিশ দিতে বাধ্য (যদি তা পলিসিতে ইতিমধ্যেই উল্লেখ না থাকে)।',
    },
    caution: {
      en: 'If premiums were paid for at least 2 years, you can typically request a Surrender Value or Paid-up option under s.89 instead of losing all money.',
      bn: 'অন্তত ২ বছর প্রিমিয়াম দেওয়া থাকলে পলিসি বন্ধ করতে চাইলে ধারা ৮৯ অনুযায়ী সারেন্ডার ভ্যালু পাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'বীমা আইন ধারা ৮৫: প্রিমিয়াম বকেয়া পড়ার তারিখ থেকে ৩ মাসের মধ্যে বীমা কোম্পানি গ্রাহককে পলিসির বিকল্প সুবিধাদি (চালু/পেইড-আপ/প্রত্যর্পণ) জানিয়ে নোটিশ দিতে বাধ্য।',
      coreRuleEn: 'Insurance Act 2010 s.85: Insurer must notify life policyholders of available options within 3 months of an unpaid premium due date (unless already stated in policy).',
      appliesWhen: 'জীবন বীমার কিস্তি দিতে না পারায় পলিসি ল্যাপ্স বা তামাদি হয়ে গেলে গ্রাহকের অধিকার জানতে চাইলে।',
      doesNotApplyWhen: 'মেয়াদোত্তীর্ণ দাবি নিষ্পত্তি (ধারা ৭২)।',
      forum: 'সংশ্লিষ্ট বীমা কোম্পানি / IDRA',
    },
    relatedProvisions: ['ins-89', 'ins-73'],
  },
  {
    id: 'ins-89',
    actId: 'act_insurance_2010',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 89',
    title: {
      en: 'Policyholder’s Right to Surrender Life Policy for Surrender Value After 2 Years',
      bn: 'কমপক্ষে ২ বছর পর গ্রাহকের ইচ্ছায় জীবন বীমা পলিসি প্রত্যর্পণ (Surrender Value) পাওয়ার অধিকার',
    },
    keywords: [
      'insurance surrender value after 2 years', 'cancel life insurance get money back bangladesh',
      'পলিসি সারেন্ডার ভ্যালু ২ বছর', 'বীমা পলিসি বাতিল করে টাকা ফেরত', 'বীমা আইন ধারা ৮৯',
    ],
    plainExplanation: {
      en: 'Grants a life policyholder who has kept the policy in force for at least 2 years the statutory right to surrender the policy in writing and receive its cash surrender value (at least 30% of paid premiums in traditional policies, or IDRA-determined valuation per rules/actuarial formula).',
      bn: 'ধারা ৮৯ অনুযায়ী কোনো জীবন বীমা পলিসি কমপক্ষে ২ বছর চালু থাকার পর গ্রাহক লিখিত আবেদনে পলিসিটি প্রত্যর্পণ (Surrender) করে প্রযোজ্য সারেন্ডার ভ্যালু ফেরত পাওয়ার অধিকারী।',
    },
    caution: {
      en: 'Surrendering a policy before 2 full years of premium payments generally yields no surrender value; check policy terms and s.89 formulas carefully before cancelling.',
      bn: '২ বছরের কম সময় প্রিমিয়াম দিয়ে পলিসি বন্ধ করলে সাধারণত সারেন্ডার ভ্যালু পাওয়া যায় না; ২ বছর পর লিখিত আবেদন করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'বীমা আইন ধারা ৮৯: কমপক্ষে ২ বছর পলিসি বলবৎ থাকার পর গ্রাহক লিখিত আবেদনে জীবন বীমা পলিসি প্রত্যর্পণ (Surrender) করে প্রাপ্য অর্থ ফেরত নিতে পারবেন।',
      coreRuleEn: 'Insurance Act 2010 s.89: After a life policy has been in force for at least 2 years, the policyholder may surrender it in writing for its statutory surrender value.',
      appliesWhen: 'জীবন বীমা পলিসি আর চালাতে না চাইলে বা মাঝপথে বন্ধ করে টাকা ফেরত (Surrender value) নিতে চাইলে।',
      doesNotApplyWhen: '২ বছরের কম চালু থাকা পলিসি বা নন-লাইফ বার্ষিক পলিসি।',
      forum: 'সংশ্লিষ্ট বীমা কোম্পানি / IDRA',
    },
    relatedProvisions: ['ins-85', 'ins-72'],
  },

  // ======================== 7. Bangladesh Labour Act, 2006 (2026 Amended + Verbatim Refresh) ========================
  {
    id: 'labour-151a',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 151A',
    title: {
      en: 'Employment Injury Scheme Fund for Workplace Accidents (2026 Amendment)',
      bn: 'কর্মস্থলে দুর্ঘটনাজনিত ক্ষতিপূরণ তহবিল / এমপ্লয়মেন্ট ইনজুরি স্কিম ফান্ড (২০২৬ সংশোধনী)',
    },
    keywords: [
      'employment injury scheme fund bangladesh', 'labour act 2026 151a', 'workplace accident fund',
      'দুর্ঘটনাজনিত ক্ষতিপূরণ তহবিল', 'শ্রম আইন ২০২৬ ধারা ১৫১ক',
    ],
    plainExplanation: {
      en: 'Inserted by Bangladesh Labour (Amendment) Act, 2026: mandates Government establishment of a dedicated "Employment Injury Scheme Fund" with board governance, benefit tiers, and financing rules. For sectors notified under s.151A, workplace injury compensation flows through this Scheme instead of individual employer liability under s.150.',
      bn: 'বাংলাদেশ শ্রম (সংশোধন) আইন, ২০২৬ দ্বারা যুক্ত ধারা ১৫১ক অনুযায়ী সরকার কর্মস্থলে দুর্ঘটনাজনিত ক্ষতিপূরণের জন্য "Employment Injury Scheme Fund" প্রতিষ্ঠা করবে; যেসব খাত বা শিল্পে প্রজ্ঞাপনে এই তহবিল প্রযোজ্য হবে, সেখানে ধারা ১৫০-এর একক মালিক দায়ের বদলে এই তহবিল থেকে ক্ষতিপূরণ প্রদান করা হবে।',
    },
    caution: {
      en: 'Sectors not yet notified into the Employment Injury Scheme Fund continue to be governed by direct employer compensation liability under s.150 & Fifth Schedule.',
      bn: 'যেসব খাত গেজেটে এই তহবিলের আওতায় এখনও অন্তর্ভুক্ত হয়নি, সেখানে ধারা ১৫০ ও পঞ্চম তফসিল অনুযায়ী সরাসরি মালিকের ক্ষতিপূরণ দায় বহাল থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ১৫১ক (২০২৬ সংশোধনী): কর্মস্থলে দুর্ঘটনায় ক্ষতিপূরণ দিতে সরকার Employment Injury Scheme Fund গঠন করবে; প্রজ্ঞাপিত খাতে ধারা ১৫০-এর বদলে এই তহবিল থেকে ক্ষতিপূরণ প্রদেয় হবে।',
      coreRuleEn: 'Labour Act 2006 s.151A (2026 Amendment): Establishes the Employment Injury Scheme Fund; for Gazette-notified sectors, injury benefits come from the Fund instead of s.150 employer liability.',
      appliesWhen: 'কর্মস্থলে দুর্ঘটনায় ২০২৬ শ্রম সংশোধনীর বিশেষ ক্ষতিপূরণ তহবিল (EIS) সম্পর্কে জানতে চাইলে।',
      doesNotApplyWhen: 'অ-প্রজ্ঞাপিত খাত (যেখানে ধারা ১৫০ ও ১৫১ প্রযোজ্য) অথবা ইপিজেড কারখানা (EPZ Labour Act 2019)।',
      forum: 'কর্মস্থলে দুর্ঘটনাজনিত ক্ষতিপূরণ তহবিল বোর্ড / শ্রম আদালত / ডাইফি ১৬১০৪',
    },
    relatedProvisions: ['labour-150', 'labour-151', 'labour-90a'],
  },
  {
    id: 'labour-23',
    actId: 'act_labour_2006',
    categories: ['work', 'threats'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 23',
    title: {
      en: 'Dismissal for Misconduct/Conviction, Alternative Punishments & 15-Day Compensation Exception (2026 Verbatim)',
      bn: 'অসদাচরণে বরখাস্ত বা বিকল্প শাস্তি ও ১৫ দিনের মজুরি ক্ষতিপূরণের বিধান (২০২৬ হালনাগাদ)',
    },
    keywords: [
      'misconduct dismissal labour act 23', '15 days compensation removal misconduct',
      'অসদাচরণ বরখাস্ত শাস্তি', 'শ্রম আইন ধারা ২৩',
    ],
    plainExplanation: {
      en: 'Allows dismissal without notice/pay upon criminal conviction or proven s.24 misconduct (after s.24 inquiry), or lesser penalties (removal, demotion, promotion/increment stop up to 1 yr, fine, <=7-day suspension, warning). Workers removed/dismissed with >=1 yr service get 15 days wages per completed year — EXCEPT no compensation if dismissed for theft/fraud/embezzlement/bribery (s.23(4)(b)) or habitual misconduct/sabotage (s.23(4)(g)), though earned statutory dues still remain payable.',
      bn: 'ধারা ২৩ অনুযায়ী ফৌজদারি দণ্ড বা ধারা ২৪-এর তদন্তে অসদাচরণ প্রমাণিত হলে বিনা নোটিশে বরখাস্ত বা বিকল্প শাস্তি (অপসারণ, পদাবনতি, ১ বছর পদোন্নতি/ইনক্রিমেন্ট বন্ধ, ৭ দিন সাময়িক বরখাস্ত ইত্যাদি) দেওয়া যায়। ১+ বছর চাকরিতে অপসারিত/বরখাস্তকৃত শ্রমিক প্রতি বছরের জন্য ১৫ দিনের মজুরি পাবেন (চুরি-প্রতারণা/উপ-ধারা ৪(খ) ও (ছ)-এর গুরুতর অসদাচরণ বাদে; তবে অন্যান্য আইনানুগ পাওনা সবার প্রাপ্য)।',
    },
    caution: {
      en: 'Employer MUST follow fair written charge-sheet, opportunity of hearing, and inquiry procedure under s.24 before any s.23 dismissal is legally valid.',
      bn: 'ধারা ২৪ অনুযায়ী লিখিত অভিযোগনামা, আত্মপক্ষ সমর্থনের সুযোগ ও তদন্ত কমিটি ছাড়া ধারা ২৩-এ বরখাস্ত করলে তা বেআইনি বলে গণ্য হয়।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ২৩: প্রমাণিত অসদাচরণে বরখাস্ত বা বিকল্প শাস্তি দেওয়া যায়; ১+ বছর চাকরিতে গুরুতর চুরি/নাশকতা (৪(খ)/(ছ)) ছাড়া বরখাস্ত বা অপসারণে প্রতি বছরের জন্য ১৫ দিনের মজুরি ক্ষতিপূরণ ও সকল বৈধ পাওনা প্রদেয়।',
      coreRuleEn: 'Labour Act 2006 s.23: Governs dismissal/lesser penalties for proven misconduct; grants 15 days wages/yr for >=1 yr service except s.23(4)(b)&(g) dishonesty/sabotage, while earned dues always survive.',
      appliesWhen: 'অসদাচরণের অভিযোগে চাকরি গেলে ক্ষতিপূরণ বা কী কী শাস্তি হতে পারে জানতে চাইলে।',
      doesNotApplyWhen: 'ইপিজেড কারখানার শ্রমিক (ইপিজেড শ্রম আইন ২০১৯) অথবা সরকারি কর্মকর্তা (প্রশাসনিক ট্রাইব্যুনাল)।',
      forum: 'শ্রম আদালত (ধারা ৩৩) / DIFE হটলাইন ১৬১০৪',
    },
    relatedProvisions: ['labour-24', 'labour-26', 'labour-33'],
  },
  {
    id: 'labour-27',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 27',
    title: {
      en: 'Worker Resignation: 60-Day Notice, 10+7 Day Unauthorized Absence Rule & 14/30-Day Service Benefit',
      bn: 'শ্রমিকের ইস্তফা (৬০ দিন নোটিশ), ১০+৭ দিন অনুপস্থিতি ও ৫/১০ বছর চাকরিতে ১৪/৩০ দিনের মজুরি সুবিধা',
    },
    keywords: [
      'worker resignation 60 days notice bangladesh', 'resignation gratuity 5 years 10 years', '10 days absent notice 7 days',
      'শ্রমিক ইস্তফা ৬০ দিন নোটিশ', 'চাকরি ছাড়লে সুবিধা ১৪ দিন ৩০ দিন', 'শ্রম আইন ধারা ২৭',
    ],
    plainExplanation: {
      en: 'Permanent workers resign with 60 days written notice (or pay wages in lieu; temporary workers 30/14 days). Under s.27(3A), if a worker is absent without notice/permission >10 days, employer must send a 10-day show-cause notice plus a further 7-day defense window before treating it as resignation. Permanent workers resigning receive 14 days wages/yr (5–<10 yrs service) or 30 days wages/yr (>=10 yrs) or gratuity whichever higher.',
      bn: 'ধারা ২৭ অনুযায়ী স্থায়ী শ্রমিক ৬০ দিনের লিখিত নোটিশে (বা নোটিশ মেয়াদের মজুরি দিয়ে) ইস্তফা দিতে পারেন। বিনা অনুমতিতে ১০+ দিন অনুপস্থিত থাকলে মালিককে প্রথমে ১০ দিন ও পরে ৭ দিনের আত্মপক্ষ সমর্থনের নোটিশ দিতে হবে। ইস্তফায় স্থায়ী শ্রমিক ৫ থেকে ১০ বছরের কম চাকরিতে বছরে ১৪ দিন এবং ১০+ বছর চাকরিতে বছরে ৩০ দিনের মজুরি (বা গ্র্যাচুইটি) পাবেন।',
    },
    caution: {
      en: 'Employers cannot treat unexcused absence as automatic resignation without issuing the two mandatory statutory notices (10 days + 7 days) under s.27(3A).',
      bn: '১০+৭ দিনের দুটি লিখিত নোটিশ না দিয়ে অনুপস্থিত শ্রমিককে ইস্তফা দিয়েছেন বলে ঘোষণা করা বেআইনি।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ২৭: স্থায়ী শ্রমিকের ইস্তফায় ৬০ দিন নোটিশ; ১০+ দিন অনুপস্থিতিতে ১০+৭ দিনের নোটিশ বাধ্যতামূলক; ৫+ বছরে ১৪ দিন এবং ১০+ বছরে ৩০ দিনের মজুরি/গ্র্যাচুইটি প্রাপ্য।',
      coreRuleEn: 'Labour Act 2006 s.27: 60-day notice for permanent resignation; >10d absence requires 10d+7d show-cause notices; yields 14d/yr (5–<10 yrs) or 30d/yr (>=10 yrs) wages or gratuity.',
      appliesWhen: 'শ্রমিক নিজে চাকরি ছাড়লে (ইস্তফা) নোটিশ সময়, অনুপস্থিতির নোটিশ বা সার্ভিস বেনিফিট জানতে চাইলে।',
      doesNotApplyWhen: 'মালিক কর্তৃক চাকরিচ্যুতি বা টার্মিনেশন (ধারা ২৬) বা ইপিজেড শ্রমিক।',
      forum: 'DIFE ১৬১০৪ / শ্রম আদালত (ধারা ১৩২ / ৩৩)',
    },
    relatedProvisions: ['labour-26', 'labour-132', 'labour-28'],
  },
  {
    id: 'labour-32',
    actId: 'act_labour_2006',
    categories: ['work', 'land', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 32',
    title: {
      en: '6-Month Grace Period to Vacate Employer Housing & Bar on Eviction Until All Dues Paid (2026 Amended)',
      bn: 'চাকরি শেষে বাসস্থান ছাড়তে ৬ মাস সময় ও সকল পাওনা পরিশোধ না করে উচ্ছেদ নিষিদ্ধ (২০২৬ হালনাগাদ)',
    },
    keywords: [
      'vacate company quarters 6 months bangladesh', 'no eviction unpaid dues labour act 32',
      'কোম্পানির বাসস্থান খালি ৬ মাস', 'পাওনা না দিয়ে উচ্ছেদ নিষিদ্ধ', 'শ্রম আইন ধারা ৩২',
    ],
    plainExplanation: {
      en: 'As updated in the Labour Act (replacing earlier 2 months): on termination of employment, a worker has 6 MONTHS to vacate employer-allotted housing — AND under the proviso to s.32(2), NO worker may be evicted from housing until ALL statutory dues are paid! Court-ordered police eviction thereafter still requires >=6 hours prior warning and safe exit for children.',
      bn: 'ধারা ৩২ (সংশোধিত) অনুযায়ী চাকরি অবসানের পর শ্রমিক মালিকের দেওয়া বাসস্থান ছাড়তে ৬ (ছয়) মাস সময় পাবেন এবং ধারা ৩২(২)-এর শর্ত অনুযায়ী শ্রমিকের সকল পাওনা পরিশোধ না করে কোনো শ্রমিককে বাসস্থান থেকে উচ্ছেদ করা যাবে না।',
    },
    caution: {
      en: 'Check your exact dues settlement receipt before vacating; forcible lockout without Labour Court order and full dues settlement violates s.32.',
      bn: 'সব পাওনা না মিটিয়ে ও শ্রম আদালতের আদেশ ছাড়া জোরপূর্বক কোয়ার্টার থেকে বের করে দেওয়া বেআইনি।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ৩২ (হালনাগাদ): চাকরি শেষে কোম্পানির বাসা ছাড়তে শ্রমিক ৬ মাস সময় পাবেন এবং শ্রমিকের সকল পাওনা পরিশোধ না করা পর্যন্ত বাসস্থান থেকে উচ্ছেদ করা যাবে না।',
      coreRuleEn: 'Labour Act 2006 s.32 (Amended): Workers get 6 months after termination to vacate employer housing, and CANNOT be evicted until all statutory dues are fully paid.',
      appliesWhen: 'চাকরি চলে যাওয়ার পর মালিকের দেওয়া স্টাফ কোয়ার্টার বা বাসা কত দিনে ছাড়তে হবে ও পাওনা আটকে উচ্ছেদ করলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ বাড়িভাড়া বিরোধ (বাড়িভাড়া নিয়ন্ত্রণ আইন ১৯৯১)।',
      forum: 'শ্রম আদালত / DIFE ১৬১০৪',
    },
    relatedProvisions: ['labour-26', 'labour-123', 'labour-132'],
  },
  {
    id: 'labour-45',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 45',
    title: {
      en: '60-Day Post-Childbirth Work Ban & Prohibition on Strenuous/Standing Work for Pregnant Workers (2026 Amended)',
      bn: 'সন্তান প্রসবের পর ৬০ দিন কাজ করানো ও গর্ভাবস্থায় ঝুঁকিপূর্ণ/দাঁড়ানো কাজ করানো নিষিদ্ধ (২০২৬ হালনাগাদ)',
    },
    keywords: [
      'post childbirth work ban 60 days', 'pregnant worker strenuous work prohibition labour act 45',
      'প্রসবের পর ৬০ দিন কাজ নিষেধ', 'অন্তঃসত্ত্বা নারী হালকা কাজ', 'শ্রম আইন ধারা ৪৫',
    ],
    plainExplanation: {
      en: 'As updated in s.45: prohibits employers from knowingly employing any woman — and prohibits any woman from working — within 60 days immediately following childbirth, and bars assigning arduous/long-standing/harmful work within 10 weeks before or after childbirth.',
      bn: 'সংশোধিত ধারা ৪৫ অনুযায়ী সন্তান প্রসবের অব্যবহিত পরবর্তী ৬০ (ষাট) দিনের মধ্যে কোনো মালিক নারী শ্রমিককে কাজ করাতে পারবেন না এবং সম্ভাব্য প্রসবের ১০ সপ্তাহ আগে থেকে ঝুঁকিপূর্ণ বা দীর্ঘক্ষণ দাঁড়িয়ে থাকার কাজও দেওয়া যাবে না।',
    },
    caution: {
      en: 'Read alongside s.46 & s.47 which grant 120 days total paid maternity leave (60 days pre-delivery + 60 days post-delivery).',
      bn: 'ধারা ৪৬ ও ৪৭ অনুযায়ী মোট ১২০ দিনের (প্রসবের আগে ৬০ দিন + পরে ৬০ দিন) মজুরিসহ প্রসূতি কল্যাণ সুবিধা প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ৪৫ (সংশোধিত): সন্তান প্রসবের পরবর্তী ৬০ দিন নারী শ্রমিককে দিয়ে কোনো কাজ করানো নিষিদ্ধ এবং গর্ভাবস্থায় কষ্টসাধ্য বা দীর্ঘক্ষণ দাঁড়ানো কাজ দেওয়া যাবে না।',
      coreRuleEn: 'Labour Act 2006 s.45 (Amended): Bars employing a woman within 60 days after childbirth and bars assigning arduous or long-standing work during late pregnancy.',
      appliesWhen: 'গর্ভবতী বা সদ্য প্রসূতি নারী শ্রমিককে ভারী/দাঁড়ানো কাজ দিলে বা প্রসবের পর ৬০ দিনের মধ্যে কাজে ডাকলে।',
      doesNotApplyWhen: 'সরকারি কর্মচারী (সরকারি চাকরি প্রসূতি ছুটি ৬ মাস) বা ইপিজেড কারখানা (ইপিজেড শ্রম আইন ২০১৯)।',
      forum: 'DIFE হটলাইন ১৬১০৪ / শ্রম আদালত',
    },
    relatedProvisions: ['labour-46', 'labour-47', 'labour-50'],
  },
  {
    id: 'labour-46',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 46',
    title: {
      en: '120-Day Paid Maternity Benefit Entitlement (60 Days Before + 60 Days After — 2026 Amended)',
      bn: 'মোট ১২০ দিনের মজুরিসহ প্রসূতি কল্যাণ ছুটি (প্রসবের পূর্বে ৬০ দিন ও পরে ৬০ দিন — ২০২৬ হালনাগাদ)',
    },
    keywords: [
      'maternity leave 120 days 60 days labour act 46', 'maternity benefit 6 months service bangladesh',
      'প্রসূতি ছুটি ১২০ দিন ৬০ দিন', 'মাতৃত্বকালীন ছুটি ২০২৬', 'শ্রম আইন ধারা ৪৬',
    ],
    plainExplanation: {
      en: 'As updated in Bangladesh Labour (Amendment) Act, 2026: every female worker is entitled to paid maternity benefit from her employer for 60 days immediately BEFORE expected delivery and 60 days immediately AFTER delivery (total 120 days), provided she has worked at least 6 months immediately preceding delivery and does not have 2 or more surviving children.',
      bn: 'বাংলাদেশ শ্রম (সংশোধন) আইন, ২০২৬ দ্বারা হালনাগাদকৃত ধারা ৪৬ অনুযায়ী প্রত্যেক নারী শ্রমিক সন্তান প্রসবের সম্ভাব্য তারিখের পূর্বে ৬০ (ষাট) দিন এবং প্রসবের পর ৬০ (ষাট) দিন অর্থাৎ মোট ১২০ দিনের প্রসূতি কল্যাণ সুবিধা ও পূর্ণ মজুরি পাবেন (শর্ত: মালিকের অধীনে অন্তত ৬ মাস চাকরি ও দুই বা ততোধিক জীবিত সন্তান না থাকা)।',
    },
    caution: {
      en: 'Where a woman already has 2+ surviving children, s.46 excludes cash maternity benefit but preserves any regular leave balance.',
      bn: 'দুই বা ততোধিক জীবিত সন্তান থাকলে নগদ প্রসূতি কল্যাণ ভাতা প্রযোজ্য না হলেও সাধারণ অর্জিত/নৈমিত্তিক ছুটি পাওয়া যাবে।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ৪৬ (২০২৬ সংশোধিত): ৬+ মাস চাকরিরত নারী শ্রমিক সন্তান প্রসবের আগে ৬০ দিন ও পরে ৬০ দিন—মোট ১২০ দিনের পূর্ণ মজুরিসহ প্রসূতি কল্যাণ ছুটি পাবেন (সর্বাধিক ২টি জীবিত সন্তানের ক্ষেত্রে)।',
      coreRuleEn: 'Labour Act 2006 s.46 (2026 Amended): Female workers with >=6 months service are entitled to 120 days paid maternity benefit (60 days pre-delivery + 60 days post-delivery), unless 2+ surviving children.',
      appliesWhen: 'বেসরকারি প্রতিষ্ঠানে বা কারখানায় মাতৃত্বকালীন/প্রসূতি ছুটির মেয়াদ (১২০ দিন) ও যোগ্যতা জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি মহিলা কর্মচারী (৬ মাস ছুটি) বা ইপিজেড কারখানা (ইপিজেড শ্রম আইন ২০১৯)।',
      forum: 'DIFE হটলাইন ১৬১০৪ / শ্রম আদালত (ধারা ৩৩)',
    },
    relatedProvisions: ['labour-45', 'labour-47', 'labour-50'],
  },
  {
    id: 'labour-47',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 47',
    title: {
      en: 'Procedure & 120-Day Leave Grant Upon Maternity Benefit Notice (2026 Verbatim)',
      bn: 'প্রসূতি ছুটির নোটিশ, ১২০ দিনের অনুমোদন ও অর্থ পরিশোধের পদ্ধতি (২০২৬ হালনাগাদ)',
    },
    keywords: [
      'maternity notice 60 days 120 days permission labour 47', 'maternity payment bank eft',
      'প্রসূতি ছুটির নোটিশ ১২০ দিন', 'শ্রম আইন ধারা ৪৭',
    ],
    plainExplanation: {
      en: 'As updated in 2026: pregnant worker gives written/oral notice that delivery is expected within 60 days (or within 7 days after birth if missed), upon which the employer MUST permit absence for up to 120 days with maternity benefit, paid per worker’s choice via registered doctor certificate / Birth Act 2004 certificate.',
      bn: '২০২৬ সংশোধিত ধারা ৪৭ অনুযায়ী প্রসবের ৬০ দিন আগে লিখিত/মৌখিক নোটিশ দিলে (বা না দিলে প্রসবের ৭ দিনের মধ্যে জানালে) মালিক সংশ্লিষ্ট নারীকে প্রাপ্য প্রসূতি কল্যাণ সুবিধাসহ ১২০ (একশত বিশ) দিন পর্যন্ত কর্মস্থলে অনুপস্থিত থাকার অনুমতি দিতে বাধ্য এবং জন্ম নিবন্ধন সনদ/ডাক্তারি প্রত্যয়নপত্রে অর্থ পরিশোধ করবেন।',
    },
    caution: {
      en: 'Also check s.50 which strictly voids any termination/dismissal notice issued 6 months before or 60 days after delivery to deny maternity benefit.',
      bn: 'ধারা ৫০ অনুযায়ী প্রসূতি সুবিধা থেকে বঞ্চিত করতে প্রসবের ৬ মাস আগে বা প্রসবের ৬০ দিনের মধ্যে ছাঁটাই/বরখাস্তের নোটিশ দেওয়া বেআইনি ও অকার্যকর।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ৪৭ (২০২৬): ৬০ দিন আগে (অথবা প্রসবের ৭ দিনের মধ্যে) নোটিশ দিলে মালিক নারী শ্রমিককে প্রসূতি সুবিধাসহ ১২০ দিন অনুপস্থিত থাকার অনুমতি ও অর্থ প্রদান করতে বাধ্য।',
      coreRuleEn: 'Labour Act 2006 s.47 (2026): On 60-day pre-delivery (or 7-day post-delivery) notice, employer must grant up to 120 days paid maternity absence and pay per elected schedule.',
      appliesWhen: 'প্রসূতি ছুটির নোটিশ কখন দিতে হবে এবং মালিক ছুটির টাকা কীভাবে দেবেন জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি কর্মচারী বা ইপিজেড শ্রমিক (ইপিজেড শ্রম আইন ২০১৯)।',
      forum: 'DIFE হটলাইন ১৬১০৪ / শ্রম আদালত',
    },
    relatedProvisions: ['labour-46', 'labour-48', 'labour-50'],
  },
  {
    id: 'labour-117',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 117',
    title: {
      en: 'Annual Leave With Wages (1 Day per 18 Days Worked in Shops/Factories/Transport; 120d Maternity Protected)',
      bn: 'মজুরিসহ বাৎসরিক অর্জিত ছুটি (প্রতি ১৮ দিন কাজে ১ দিন — ১২০ দিনের প্রসূতি ছুটিও নিরাপদ)',
    },
    keywords: [
      'annual earned leave 18 days labour act 117', 'adult adolescent annual leave bangladesh',
      'বার্ষিক অর্জিত ছুটি ১৮ দিন', 'শ্রম আইন ধারা ১১৭',
    ],
    plainExplanation: {
      en: 'Verbatim consolidated s.117: after 1 year continuous service, adult workers earn paid annual leave in the next 12 months at: 1 day per 18 days worked (shops, commercial/industrial establishments, factories, road transport), 1 per 22 days (tea plantations), 1 per 11 days (newspapers). Adolescents earn 1 per 14 days (factories/shops). Under s.117(4)(gh), up to 120 days of maternity leave counts as non-interrupting for eligibility.',
      bn: 'ধারা ১১৭ অনুযায়ী ১ বছর অবিচ্ছিন্ন চাকরির পর প্রাপ্তবয়স্ক শ্রমিক দোকান/বাণিজ্য/শিল্প প্রতিষ্ঠান/কারখানা ও সড়ক পরিবহনে প্রতি ১৮ দিন কাজের জন্য ১ দিন, চা বাগানে প্রতি ২২ দিনে ১ দিন এবং সংবাদপত্রে প্রতি ১১ দিনে ১ দিন মজুরিসহ বার্ষিক অর্জিত ছুটি পাবেন (অপ্রাপ্তবয়স্করা কারখানা/দোকানে প্রতি ১৪ দিনে ১ দিন); ১২০ দিনের প্রসূতি ছুটি গণনায় কোনো বাধা সৃষ্টি করবে না।',
    },
    caution: {
      en: 'Unused earned leave may be carried forward and accumulated up to statutory caps (40 days factories / 60 days shops) and encashed on termination.',
      bn: 'অব্যবহৃত অর্জিত ছুটি নির্ধারিত সীমা পর্যন্ত জমা থাকে এবং চাকরি ছাড়ার সময় নগদায়ন (leave encashment) পাওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ১১৭: ১ বছর পূর্ণ হলে কারখানা/দোকান/শিল্প প্রতিষ্ঠানে প্রতি ১৮ দিন কাজের জন্য ১ দিন মজুরিসহ বার্ষিক অর্জিত ছুটি পাওয়া যায়; ১২০ দিনের প্রসূতি ছুটিতে ধারাবাহিকতা নষ্ট হয় না।',
      coreRuleEn: 'Labour Act 2006 s.117: After 1 yr service, adult workers earn 1 day paid annual leave per 18 days worked (shops/factories/transport), 1/22 (tea), 1/11 (news); 120-day maternity does not break service.',
      appliesWhen: 'চাকরিতে বাৎসরিক অর্জিত ছুটি (Earned Leave) কীভাবে হিসাব করা হয় জানতে চাইলে।',
      doesNotApplyWhen: 'নৈমিত্তিক ও অসুস্থতার ছুটি (ধারা ১১৫ ও ১১৬) বা উৎসব ছুটি (ধারা ১১৮)।',
      forum: 'DIFE ১৬১০৪ / শ্রম আদালত',
    },
    relatedProvisions: ['labour-118', 'labour-115', 'labour-116'],
  },
  {
    id: 'labour-118',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 118',
    title: {
      en: '13 Days Paid Festival Holidays per Year & Double Wage + Compensatory Day If Worked (2026 Amended)',
      bn: 'বছরে ১৩ দিনের মজুরিসহ উৎসব ছুটি — উৎসব ছুটিতে কাজ করলে ১ দিন ছুটি ও ২ দিনের ক্ষতিপূরণ মজুরি (২০২৬)',
    },
    keywords: [
      'festival holidays 13 days bangladesh labour act 118', 'working on eid puja holiday double wage',
      'উৎসব ছুটি ১৩ দিন', 'ঈদ বা সরকারি ছুটিতে কাজ করলে মজুরি', 'শ্রম আইন ধারা ১১৮',
    ],
    plainExplanation: {
      en: 'As amended in Bangladesh Labour (Amendment) Act, 2026: every worker is entitled to 13 days of paid festival holidays every calendar year (raised from earlier 11 days). If a worker is required to work on a festival holiday, the employer MUST grant 1 compensatory holiday PLUS 2 days compensatory wages!',
      bn: 'বাংলাদেশ শ্রম (সংশোধন) আইন, ২০২৬ দ্বারা হালনাগাদকৃত ধারা ১১৮ অনুযায়ী প্রত্যেক শ্রমিক প্রতি পঞ্জিকা বর্ষে ১৩ (তের) দিনের মজুরিসহ উৎসব ছুটি পাবেন (পূর্বের ১১ দিনের পরিবর্তে)। কোনো শ্রমিককে উৎসব ছুটির দিনে কাজ করালে তাকে ১ দিনের বিকল্প ছুটি এবং ২ দিনের ক্ষতিপূরণমূলক মজুরি দিতে হবে।',
    },
    caution: {
      en: 'Always cite the updated 13-day festival holiday entitlement (never the pre-2026 11-day figure) and note the mandatory 1 compensatory holiday + 2 days compensatory wages rule.',
      bn: 'পুরনো ১১ দিনের বদলে এখন আইনি প্রাপ্য ১৩ দিন উৎসব ছুটি এবং উৎসবে কাজ করলে ১ দিন ছুটি + ২ দিন বাড়তি মজুরি।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ১১৮ (২০২৬ সংশোধিত): প্রত্যেক শ্রমিক প্রতি বছর ১৩ দিনের মজুরিসহ উৎসব ছুটি পাবেন; উৎসব ছুটিতে কাজ করালে ১ দিনের বিকল্প ছুটি ও ২ দিনের ক্ষতিপূরণ মজুরি দিতে হবে।',
      coreRuleEn: 'Labour Act 2006 s.118 (2026 Amended): Workers get 13 paid festival holidays per calendar year; working on a festival holiday entitles the worker to 1 compensatory holiday + 2 days compensatory wages.',
      appliesWhen: 'ঈদ/পূজা/উৎসব ছুটি বছরে কয় দিন এবং উৎসব ছুটিতে ডিউটি করলে কী প্রাপ্য জানতে চাইলে।',
      doesNotApplyWhen: 'সাপ্তাহিক ছুটি (ধারা ১০৩) বা ইপিজেড কারখানা (ইপিজেড শ্রম আইন ২০১৯)।',
      forum: 'DIFE হটলাইন ১৬১০৪ / শ্রম আদালত',
    },
    relatedProvisions: ['labour-117', 'labour-103', 'labour-104'],
  },
  {
    id: 'labour-132',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 132',
    title: {
      en: 'Labour Court Claim Within 12 Months for Unpaid/Delayed Wages, Gratuity or PF + 25% Compensation',
      bn: 'বকেয়া মজুরি, গ্র্যাচুইটি বা পিএফ পরিশোধে বিলম্ব/কর্তনে ১২ মাসের মধ্যে শ্রম আদালতে মামলা ও ২৫% ক্ষতিপূরণ',
    },
    keywords: [
      'unpaid wages gratuity pf labour court 12 months', '25 percent compensation delayed wage labour 132',
      'বকেয়া বেতন গ্র্যাচুইটি পিএফ ১২ মাস', 'মজুরি কর্তন ক্ষতিপূরণ ২৫ শতাংশ', 'শ্রম আইন ধারা ১৩২',
    ],
    plainExplanation: {
      en: 'Verbatim consolidated s.132: where unlawful wage deductions, unpaid wages, or delayed gratuity or provident fund (PF) dues occur, the worker, heirs/legal representative, or an Inspector may apply to the Labour Court within 12 MONTHS (condonable on sufficient cause), and the Court may order full payment PLUS up to 25% compensation (barring bona fide disputes/emergencies/worker default).',
      bn: 'ধারা ১৩২ অনুযায়ী বেআইনি মজুরি কর্তন, বকেয়া মজুরি অথবা গ্র্যাচুইটি ও ভবিষ্য তহবিল (PF) প্রদানে বিলম্ব হলে শ্রমিক, তার ওয়ারিশ বা পরিদর্শক ১২ (বার) মাসের মধ্যে শ্রম আদালতে আবেদন করতে পারবেন এবং আদালত মূল পাওনার পাশাপাশি ২৫% পর্যন্ত ক্ষতিপূরণের আদেশ দিতে পারবেন।',
    },
    caution: {
      en: 'Corrects the stale 6-month note: s.132(2) explicitly provides TWELVE (12) months from deduction/due date to file (and up to 25% compensation — malicious/frivolous applications face up to 200 BDT fine).',
      bn: 'মজুরি/গ্র্যাচুইটি/পিএফ দাবির সময়সীমা ৬ মাস নয় বরং ১২ মাস (যৌক্তিক কারণে বিলম্ব মওকুফযোগ্য)।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ১৩২: বকেয়া মজুরি, বেআইনি কর্তন, গ্র্যাচুইটি বা পিএফ আটকে রাখলে শ্রমিক/ওয়ারিশ/পরিদর্শক ১২ মাসের মধ্যে শ্রম আদালতে আবেদন করতে পারেন এবং পাওনার অতিরিক্ত ২৫% পর্যন্ত ক্ষতিপূরণ পেতে পারেন।',
      coreRuleEn: 'Labour Act 2006 s.132: For deducted/unpaid wages or delayed gratuity/PF, worker/heirs/inspector may apply to Labour Court within 12 months and recover dues plus up to 25% compensation.',
      appliesWhen: 'বেতন বকেয়া, গ্র্যাচুইটি বা প্রভিডেন্ট ফান্ড না দিলে কত দিনের মধ্যে শ্রম আদালতে মামলা করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'চাকরিচ্যুতি পুনর্বহালের সাধারণ ৩০-দিনের অভিযোগ (ধারা ৩৩) বা ইপিজেড কারখানা।',
      forum: 'শ্রম আদালত / DIFE ১৬১০৪',
    },
    relatedProvisions: ['labour-123', 'labour-124', 'labour-33'],
  },
  {
    id: 'labour-213',
    actId: 'act_labour_2006',
    categories: ['work', 'rights'],
    primaryCategory: 'work',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 213',
    title: {
      en: 'Application to Labour Court by CBA, Trade Union, Employer or Worker to Enforce Rights (2026 Amended)',
      bn: 'সিবিএ, ট্রেড ইউনিয়ন, মালিক বা শ্রমিক কর্তৃক আইন/চুক্তি/প্রথাগত অধিকার আদায়ে শ্রম আদালতে আবেদন',
    },
    keywords: [
      'trade union cba apply labour court section 213', 'enforce settlement award labour court',
      'ট্রেড ইউনিয়ন শ্রম আদালতে মামলা', 'চুক্তিগত অধিকার শ্রম আদালত', 'শ্রম আইন ধারা ২১৩',
    ],
    plainExplanation: {
      en: 'As updated in 2026: authorizes any Collective Bargaining Agent (CBA), Trade Union, employer, or worker to apply directly to the Labour Court to enforce any right guaranteed or secured by this Act, any award, settlement, agreement, established custom, circular, or notification.',
      bn: '২০২৬ সংশোধিত ধারা ২১৩ অনুযায়ী কোনো যৌথ দরকষাকষি প্রতিনিধি (CBA), ট্রেড ইউনিয়ন, মালিক বা শ্রমিক এই আইন, রোয়েদাদ, নিষ্পত্তি, চুক্তি, প্রচলিত প্রথা বা সরকারি প্রজ্ঞাপন দ্বারা স্বীকৃত যেকোনো অধিকার কার্যকর করতে সরাসরি শ্রম আদালতে আবেদন করতে পারবেন।',
    },
    caution: {
      en: 'Distinguish individual dismissal grievances (which follow s.33 30-day employer complaint first) from direct statutory/settlement enforcement under s.213.',
      bn: 'চাকরিচ্যুতির অভিযোগের ক্ষেত্রে ধারা ৩৩ অনুযায়ী আগে মালিকের কাছে ৩০ দিনে লিখিত আপত্তি দিতে হয়; আর চুক্তি/আইনের স্বীকৃত অধিকার বাস্তবায়নে সরাসরি ধারা ২১৩ ব্যবহারযোগ্য।',
    },
    modelDigest: {
      coreRuleBn: 'শ্রম আইন ধারা ২১৩ (২০২৬): সিবিএ, ট্রেড ইউনিয়ন, মালিক বা শ্রমিক আইন, রোয়েদাদ, চুক্তি, প্রথা বা সরকারি প্রজ্ঞাপনভিত্তিক অধিকার আদায়ে সরাসরি শ্রম আদালতে আবেদন করতে পারেন।',
      coreRuleEn: 'Labour Act 2006 s.213 (2026): Allows CBA, Trade Union, employer, or worker to apply to Labour Court to enforce rights under the Act, awards, settlements, contracts, custom, or circulars.',
      appliesWhen: 'ট্রেড ইউনিয়ন, সিবিএ বা শ্রমিক/মালিক চুক্তিগত বা আইনি অধিকার বাস্তবায়নে সরাসরি শ্রম আদালতে আবেদন করতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত চাকরিচ্যুতি/বরখাস্ত অভিযোগ যেখানে ধারা ৩৩-এর পূর্ব-শর্ত প্রযোজ্য।',
      forum: 'শ্রম আদালত',
    },
    relatedProvisions: ['labour-33', 'labour-132', 'labour-214'],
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
  if (provMap.has(fullProv.id)) updatedCount++;
  else addedCount++;
  provMap.set(fullProv.id, fullProv);
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(actsPath, JSON.stringify(mergedActs, null, 2) + '\n', 'utf8');
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');

console.log(`Tier 8 expansion applied: +${addedCount} new provisions, ~${updatedCount} 2026-refreshed Labour provisions (${rawProvisions.length} total upserted).`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
