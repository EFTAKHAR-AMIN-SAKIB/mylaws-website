import fs from 'node:fs';
import path from 'node:path';

const workspaceDir = process.cwd();
const actsPath = path.join(workspaceDir, 'src/data/corpus/acts.json');
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier11_extracted.json');

const acts = JSON.parse(fs.readFileSync(actsPath, 'utf8'));
const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const getExt = (key) => {
  const hit = extMap.get(key);
  if (!hit) throw new Error(`Missing extracted entry: ${key}`);
  return { ...hit, text: hit.text.replace(/ÔÇö/g, '—') };
};

const TODAY = '2026-12-03';

const newActs = [
  {
    id: 'act_gambling_prevention_2026',
    name: {
      en: 'Prevention of Gambling Act, 2026',
      bn: 'জুয়া প্রতিরোধ আইন, ২০২৬',
    },
    actNumber: 'Act 98 of 2026',
    year: 2026,
    categories: ['digital', 'threats', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1727.html',
    legalStatus: 'active',
    notes: {
      en: 'Dedicated active 2026 statute replacing the repealed Public Gambling Act 1867 and omitted s.20 of Cyber Protection Act 2026. Criminalizes online/remote gambling (s.5/16: up to 5 yrs or 1 crore BDT), online betting (s.6/17: up to 7 yrs or 5 crore BDT), gambling ads/influencer promos (s.11), and authorizes blocking gambling sites/apps (s.38) & freezing bank/MFS/crypto wallets (s.39).',
      bn: 'বাতিল ১৮৬৭ সালের জুয়া আইন ও সাইবার সুরক্ষা আইন ২০২৬-এর বিলুপ্ত ধারা ২০-এর পরিবর্তে প্রবর্তিত সক্রিয় আইন। অনলাইন জুয়া (ধারা ৫/১৬: অনধিক ৫ বছর কারাদণ্ড বা ১ কোটি টাকা জরিমানা), অনলাইন বেটিং (ধারা ৬/১৭: অনধিক ৭ বছর বা ৫ কোটি টাকা), জুয়ার বিজ্ঞাপন/প্রমোশন (ধারা ১১) দণ্ডনীয় এবং ওয়েবসাইট/অ্যাপ ব্লক (ধারা ৩৮) ও ব্যাংক/MFS/ক্রিপ্টো ওয়ালেট বন্ধের ক্ষমতা দেয় (ধারা ৩৯)।',
    },
  },
  {
    id: 'act_personal_data_protection_2026',
    name: {
      en: 'Personal Data Protection Act, 2026',
      bn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন, ২০২৬',
    },
    actNumber: 'Act 63 of 2026',
    year: 2026,
    categories: ['digital', 'rights', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1692.html',
    legalStatus: 'active',
    notes: {
      en: 'Landmark 2026 data privacy statute (replacing repealed 2025/2026 Ordinances): requires free, specific, withdrawable consent or legitimate interest (s.5), sensitive data safeguards (s.7), access & data portability (s.11), right to withdraw consent & demand erasure (s.13), breach reporting (s.20), complaints (s.31), administrative fines up to 25–50 lakh BDT (s.32), and victim compensation (s.35).',
      bn: 'ব্যক্তিগত তথ্যের গোপনীয়তা ও সুরক্ষায় ২০২৬ সালের মূল আইন: সুনির্দিষ্ট ও প্রত্যাহারযোগ্য সম্মতি (ধারা ৫), সংবেদনশীল উপাত্ত সুরক্ষা (ধারা ৭), নিজ তথ্যে প্রবেশাধিকার ও স্থানান্তর (ধারা ১১), সম্মতি প্রত্যাহার ও ডেটা মুছে ফেলার অধিকার (ধারা ১৩), ডেটা ব্রিচ রিপোর্টিং (ধারা ২০), অভিযোগ দায়ের (ধারা ৩১), ২৫–৫০ লক্ষ টাকা জরিমানা (ধারা ৩২) ও ক্ষতিপূরণ (ধারা ৩৫)।',
    },
  },
  {
    id: 'act_customs_2023',
    name: {
      en: 'Customs Act, 2023',
      bn: 'কাস্টমস আইন, ২০২৩',
    },
    actNumber: 'Act LVII of 2023',
    year: 2023,
    categories: ['consumer', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1476.html',
    legalStatus: 'active',
    notes: {
      en: 'Active customs statute replacing the repealed Customs Act 1969: passenger baggage declarations (s.154), duty-free bona fide personal/gift baggage exemptions (s.156), temporary airport detention pending departure re-export (s.157), mandatory written show-cause notice & hearing prior to confiscation/penalty (s.203), 3-month appeal to Commissioner (Appeal) (s.220), and Appellate Tribunal appeals (s.226).',
      bn: '১৯৬৯ সালের পুরোনো আইন প্রতিস্থাপনকারী সক্রিয় কাস্টমস আইন: যাত্রী ব্যাগেজ ঘোষণা (১৫৪), প্রকৃত ব্যক্তিগত/উপহার ব্যাগেজ শুল্কমুক্ত খালাস (১৫৬), দেশে ফেরার সময় ফেরত নেওয়ার শর্তে সাময়িক আটক (১৫৭), বাজেয়াপ্ত/জরিমানার আগে লিখিত কারণ দর্শানো ও শুনানি (২০৩), ৩ মাসে কমিশনার (আপিল)-এর নিকট আপিল (২২০) এবং আপিল ট্রাইব্যুনালে আপিল (২২৬)।',
    },
  },
  {
    id: 'act_money_laundering_2012',
    name: {
      en: 'Money Laundering Prevention Act, 2012',
      bn: 'মানিলন্ডারিং প্রতিরোধ আইন, ২০১২',
    },
    actNumber: 'Act V of 2012',
    year: 2012,
    categories: ['consumer', 'threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1088.html',
    legalStatus: 'active',
    notes: {
      en: 'Anti-money laundering & BFIU statute: 4–12 yrs jail + double property value or min 10 lakh BDT fine + confiscation (s.4), cognizable/non-bailable status (s.11), judicial freezing/attachment of tainted or equivalent assets (s.14), 30-day High Court appeal against freeze orders (s.16), and BFIU powers including administrative suspension of suspicious bank accounts (s.23).',
      bn: 'মানিলন্ডারিং ও BFIU সংক্রান্ত আইন: ৪–১২ বছর কারাদণ্ড ও দ্বিগুণ বা ন্যূনতম ১০ লক্ষ টাকা জরিমানা (ধারা ৪), অ-জামিনযোগ্য ও অ-আপোষযোগ্য (ধারা ১১), ব্যাংক হিসাব/সম্পত্তি অবরুদ্ধ ও ক্রোক (ধারা ১৪), অবরুদ্ধ আদেশের বিরুদ্ধে ৩০ দিনে হাইকোর্টে আপিল (ধারা ১৬) এবং সন্দেহজনক লেনদেনে BFIU-এর তলব/হিসাব স্থগিতের ক্ষমতা (ধারা ২৩)।',
    },
  },
  {
    id: 'act_fera_1947',
    name: {
      en: 'The Foreign Exchange Regulation Act, 1947',
      bn: 'বৈদেশিক মুদ্রা নিয়ন্ত্রণ আইন, ১৯৪৭ (FERA)',
    },
    actNumber: 'Act VII of 1947',
    year: 1947,
    categories: ['consumer', 'threats'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-218.html',
    legalStatus: 'active',
    notes: {
      en: 'Regulates foreign currency, remittance & cross-border payments: bans foreign exchange trading outside Bangladesh Bank Authorised Dealers (s.4), bans unauthorized informal cross-border payments/hundi (s.5), regulates cross-border currency & gold/bullion import-export (s.8), and imposes up to 7 yrs jail + confiscation via Tribunal (s.23).',
      bn: 'বৈদেশিক মুদ্রা, রেমিট্যান্স ও হুন্ডি নিয়ন্ত্রণ আইন: বাংলাদেশ ব্যাংকের অনুমোদিত ডিলার ছাড়া ডলার/বিদেশি মুদ্রা কেনাবেচা নিষিদ্ধ (ধারা ৪), হুন্ডি বা অননুমোদিত বিদেশি পেমেন্ট নিষিদ্ধ (ধারা ৫), স্বর্ণ/মুদ্রা আনা-নেওয়া নিয়ন্ত্রণ (ধারা ৮) এবং অনধিক ৭ বছর কারাদণ্ড ও বাজেয়াপ্তি (ধারা ২৩)।',
    },
  },
  {
    id: 'act_cooperative_2001',
    name: {
      en: 'Cooperative Societies Act, 2001',
      bn: 'সমবায় সমিতি আইন, ২০০১',
    },
    actNumber: 'Act XLVII of 2001',
    year: 2001,
    categories: ['consumer', 'rights', 'land'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-876.html',
    legalStatus: 'active',
    notes: {
      en: 'Governs savings, housing, and agricultural cooperative societies: registration within 60 days (s.10), strict ban on branch offices & using the word "Bank" (s.23A), ban on unauthorized banking business punishable by up to 7 yrs / min 10 lakh BDT (s.23B), Registrar inquiry on 10% member petition (s.49), statutory dispute resolution with 30-day District Judge legal appeal (s.52), and Registrar complaint requirement (s.86).',
      bn: 'সঞ্চয়, গৃহায়ণ ও বহুমুখী সমবায় সমিতি আইন: ৬০ দিনে নিবন্ধন (ধারা ১০), শাখা অফিস ও নামে "ব্যাংক" শব্দ ব্যবহার নিষিদ্ধ (ধারা ২৩ক), বাংলাদেশ ব্যাংকের অনুমতি ছাড়া ব্যাংকিং ব্যবসায় অনধিক ৭ বছর কারাদণ্ড বা ন্যূনতম ১০ লক্ষ টাকা জরিমানা (ধারা ২৩খ), ১০% সদস্যের আবেদনে নিবন্ধকের তদন্ত (ধারা ৪৯) ও বিরোধ নিষ্পত্তি (ধারা ৫২)।',
    },
  },
  {
    id: 'act_dmp_1976',
    name: {
      en: 'The Dhaka Metropolitan Police Ordinance, 1976',
      bn: 'ঢাকা মেট্রোপলিটন পুলিশ অধ্যাদেশ, ১৯৭৬ (DMP)',
    },
    actNumber: 'Ordinance III of 1976',
    year: 1976,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-511.html',
    legalStatus: 'active',
    notes: {
      en: 'Metropolitan policing & urban public-order law in Dhaka: police duties to injured/arrested persons & courteous searches (s.16), penalty for unnecessary delay forwarding arrestees to Magistrate (s.54), street vehicle obstruction fine (s.68), eve-teasing / harassing women in public (s.76: up to 1 yr / 2,000 BDT), sunset-to-sunrise suspicious loitering (s.86), and arrest powers (s.100).',
      bn: 'ঢাকা মহানগরী এলাকার পুলিশ ও জনশৃঙ্খলা আইন: গ্রেপ্তার বা আহত ব্যক্তির প্রতি পুলিশের মানবিক আচরণের কর্তব্য (ধারা ১৬), আসামিকে ম্যাজিস্ট্রেটে পাঠাতে অযথা বিলম্বে পুলিশের শাস্তি (ধারা ৫৪), রাস্তা দখল (ধারা ৬৮), প্রকাশ্যে নারী উত্ত্যক্ত/ইভটিজিং-এ ১ বছর জেল (ধারা ৭৬), রাতে সন্দেহজনক ঘোরাফেরা (ধারা ৮৬) ও পরোয়ানাবিহীন গ্রেপ্তার (ধারা ১০০)।',
    },
  },
];

const ACT_EFFECTIVE_DATE = {
  act_gambling_prevention_2026: '2026-07-01',
  act_personal_data_protection_2026: '2026-07-01',
  act_customs_2023: '2023-11-12',
  act_money_laundering_2012: '2012-02-20',
  act_fera_1947: '1947-03-25',
  act_cooperative_2001: '2001-07-15',
  act_dmp_1976: '1976-02-01',
};

const rawProvisions = [
  // 1. Prevention of Gambling Act, 2026
  {
    id: 'gambling-4',
    actId: 'act_gambling_prevention_2026',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4',
    title: {
      en: 'Direct or Indirect Participation in Gambling Declared a Criminal Offense (2026 Act)',
      bn: 'প্রত্যক্ষ বা পরোক্ষভাবে যেকোনো জুয়ার সাথে সম্পৃক্ততা দণ্ডনীয় অপরাধ (জুয়া প্রতিরোধ আইন ২০২৬)',
    },
    keywords: [
      'gambling prevention act 2026 section 4', 'public gambling act 1867 repealed bangladesh',
      'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ৪', 'জুয়া খেলা অপরাধ ২০২৬',
    ],
    plainExplanation: {
      en: 'Under Section 4 of the Prevention of Gambling Act 2026 (which replaced the repealed 1867 Act), being directly or indirectly involved in gambling is a criminal offense.',
      bn: 'জুয়া প্রতিরোধ আইন, ২০২৬ (যা বাতিল ১৮৬৭ সালের আইন প্রতিস্থাপন করেছে)-এর ধারা ৪ অনুযায়ী যেকোনো ব্যক্তি প্রত্যক্ষ বা পরোক্ষভাবে জুয়ার সাথে জড়িত থাকলে তা দণ্ডনীয় অপরাধ।',
    },
    caution: {
      en: 'The old Public Gambling Act 1867 is repealed; always cite Prevention of Gambling Act 2026.',
      bn: '১৮৬৭ সালের পাবলিক গ্যাম্বলিং অ্যাক্ট এবং সাইবার ২০২৬-এর ধারা ২০ বর্তমানে কার্যকর নয়—সক্রিয় আইন হলো জুয়া প্রতিরোধ আইন, ২০২৬।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ৪: প্রত্যক্ষ বা পরোক্ষভাবে জুয়ায় সম্পৃক্ত থাকা দণ্ডনীয় অপরাধ (১৮৬৭ আইন রহিত)।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.4: Direct or indirect involvement in gambling is a criminal offense.',
      appliesWhen: 'সাধারণ বা অফলাইন জুয়া খেলার অপরাধ ও বর্তমান আইনের নাম জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ সরকারি অনুমতিপ্রাপ্ত লটারি বা প্রমোশনাল স্কিম ছাড়া অন্য বেআইনি জুয়া।',
      forum: 'পুলিশ (৯৯৯ / থানা) / মোবাইল কোর্ট (ধারা ৩৩)',
    },
    relatedProvisions: ['gambling-5', 'gambling-16'],
  },
  {
    id: 'gambling-5',
    actId: 'act_gambling_prevention_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 5',
    title: {
      en: 'Online Gambling & Remote Digital Gambling Offense (Replacing Cyber s.20)',
      bn: 'অনলাইন জুয়া বা দূরবর্তী ডিজিটাল জুয়ায় সম্পৃক্ত হওয়া দণ্ডনীয় অপরাধ (ধারা ৫)',
    },
    keywords: [
      'online gambling offense bangladesh 2026 section 5', 'casino app ludo betting legal status',
      'অনলাইন জুয়া অপরাধ ২০২৬ ধারা ৫', 'জুয়া অ্যাপ বা অনলাইন ক্যাসিনো আইন',
    ],
    plainExplanation: {
      en: 'Criminalizes participating in, organizing, or connecting with any online or remote gambling platform via apps, websites, or digital devices—expressly carrying the mandate omitted from Cyber Protection Act 2026 Section 20.',
      bn: 'ধারা ৫ অনুযায়ী মোবাইল অ্যাপ, ওয়েবসাইট বা দূরবর্তী ডিজিটাল মাধ্যমে অনলাইন জুয়ায় অংশগ্রহণ বা সম্পৃক্ত হওয়া একটি স্বতন্ত্র অপরাধ (সাইবার সুরক্ষা আইন ২০২৬-এ ধারা ২০ বিলুপ্ত করে এটি এখানে যুক্ত করা হয়েছে)।',
    },
    caution: {
      en: 'Penalties for Section 5 (up to 5 years jail or up to 1 crore BDT) are prescribed in Section 16.',
      bn: 'ধারা ৫-এর অপরাধের শাস্তি (৫ বছর কারাদণ্ড বা ১ কোটি টাকা জরিমানা) ধারা ১৬-তে নির্ধারিত।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ৫: মোবাইল অ্যাপ বা ওয়েবসাইটে অনলাইন/দূরবর্তী জুয়া খেলা বা পরিচালনা করা দণ্ডনীয় অপরাধ।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.5: Participation or involvement in online or remote gambling is an offense.',
      appliesWhen: 'অনলাইন ক্যাসিনো বা জুয়ার অ্যাপে খেলা অবৈধ কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'স্পোর্টস/অনলাইন বেটিং (ধারা ৬ ও ১৭) বা সাধারণ জুয়ার বিজ্ঞাপন (ধারা ১১)।',
      forum: 'পুলিশ / সাইবার ইউনিট / ম্যাজিস্ট্রেট বা মোবাইল কোর্ট',
    },
    relatedProvisions: ['gambling-16', 'gambling-6', 'cyber-prot-20'],
  },
  {
    id: 'gambling-6',
    actId: 'act_gambling_prevention_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 6',
    title: {
      en: 'Online Sports Betting & Wager Platforms Declared Criminal Offense (Section 6)',
      bn: 'অনলাইন বেটিং (1xBet/ক্রিকেট-ফুটবল জুয়া) সংক্রান্ত অপরাধ (জুয়া প্রতিরোধ আইন ৬)',
    },
    keywords: [
      'online betting offense bangladesh 1xbet melbet', 'gambling prevention act 2026 section 6',
      'অনলাইন বেটিং অপরাধ ২০২৬', 'ক্রিকেট বেটিং আইন ধারা ৬',
    ],
    plainExplanation: {
      en: 'Specifically outlaws online betting (sports wagering, 1xBet/Bet365/exchange betting apps, odds betting) in Bangladesh; Section 17 sets severe punishment of up to 7 years imprisonment or 5 crore BDT fine.',
      bn: 'ধারা ৬ অনুযায়ী অনলাইন বেটিং (যেমন খেলাধুলা বা যেকোনো ইভেন্টের ওপর অনলাইন বাজি/বেটিং অ্যাপ বা ওয়েবসাইট ব্যবহার ও পরিচালনা) সম্পূর্ণ নিষিদ্ধ ও দণ্ডনীয় অপরাধ (দণ্ড ধারা ১৭-তে অনধিক ৭ বছর ও ৫ কোটি টাকা)।',
    },
    caution: {
      en: 'Betting through MFS agents, crypto, or mirror domains also triggers separate offenses under Sections 12–14 and 38–39.',
      bn: 'বিকাশ/নগদ এজেন্ট বা ভিপিএন/মিরর সাইটের মাধ্যমে বেটিং করলে ধারা ১২–১৪ অনুযায়ী অতিরিক্ত শাস্তি প্রযোজ্য হয়।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ৬: যেকোনো অনলাইন বেটিং বা ডিজিটাল বাজি ধরা আইনত অপরাধ।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.6: Involvement in online betting is a separate criminal offense.',
      appliesWhen: 'ক্রিকেট/ফুটবল বেটিং অ্যাপ বা অনলাইন বাজির ওয়েবসাইট চালানো বা খেলা নিয়ে জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ সাইবার প্রতারণা যেখানে জুয়া নেই (সাইবার সুরক্ষা আইন ধারা ২২ ও দণ্ডবিধি ৪২০)।',
      forum: 'পুলিশ / বিটিআরসি / সাইবার তদন্ত সংস্থা',
    },
    relatedProvisions: ['gambling-17', 'gambling-38', 'gambling-39'],
  },
  {
    id: 'gambling-11',
    actId: 'act_gambling_prevention_2026',
    categories: ['digital', 'consumer', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 11',
    title: {
      en: 'Influencers, Celebrities, Media & Affiliate Marketers Promoting Gambling Commit Crime',
      bn: 'ইনফ্লুয়েন্সার, সেলিব্রিটি, মিডিয়া বা অ্যাফিলিয়েট মার্কেটিংয়ে জুয়ার বিজ্ঞাপন/স্পন্সরশিপ অপরাধ (ধারা ১১)',
    },
    keywords: [
      'gambling advertisement influencer celebrity crime section 11', 'affiliate referral online betting bangladesh',
      'জুয়ার বিজ্ঞাপন ইনফ্লুয়েন্সার অপরাধ', 'বেটিং অ্যাফিলিয়েট রেফারেল শাস্তি ধারা ১১',
    ],
    plainExplanation: {
      en: 'Explicitly criminalizes any individual, influencer, celebrity, athlete, media outlet, or digital platform promoting gambling/betting via misleading ads, false profit promises, sponsorships, affiliate marketing, or referral campaigns.',
      bn: 'ধারা ১১ অনুযায়ী কোনো ব্যক্তি, প্রতিষ্ঠান, গণমাধ্যম, ডিজিটাল প্ল্যাটফর্ম, সোশ্যাল মিডিয়া ইনফ্লুয়েন্সার, শিল্পী, খেলোয়াড় বা সেলিব্রিটি জুয়ার পক্ষে বিভ্রান্তিকর প্রচারণা, লাভের প্রলোভন, বিজ্ঞাপন, স্পন্সরশিপ, অ্যাফিলিয়েট মার্কেটিং বা রেফারেল ক্যাম্পেইন চালালে তা দণ্ডনীয় অপরাধ।',
    },
    caution: {
      en: 'Even sharing YouTube/Facebook affiliate promo codes or surrogate news-portal banners violates Section 11.',
      bn: 'ফেসবুক/ইউটিউব ভিডিওতে বেটিং অ্যাপের প্রোমো কোড বা রেফারেল লিংক শেয়ার করাও ধারা ১১-এর অধীন অপরাধ।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ১১: জুয়ার বিজ্ঞাপন, স্পন্সরশিপ, ইনফ্লুয়েন্সার প্রমোশন, অ্যাফিলিয়েট বা রেফারেল প্রচারণা করা দণ্ডনীয় অপরাধ।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.11: Prohibits gambling ads, misleading promos, sponsorships, affiliate marketing, and referrals by influencers/media.',
      appliesWhen: 'ফেসবুক পেজ, ইউটিউবার বা সেলিব্রিটি কর্তৃক জুয়া বা বেটিং অ্যাপের বিজ্ঞাপন দেওয়া বৈধ কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ ই-কমার্স বা এফএমসিজি পণ্যের বিভ্রান্তিকর বিজ্ঞাপন (ভোক্তা অধিকার আইন ধারা ৪৪)।',
      forum: 'পুলিশ / বিটিআরসি / মোবাইল কোর্ট',
    },
    relatedProvisions: ['gambling-38', 'gambling-17'],
  },
  {
    id: 'gambling-16',
    actId: 'act_gambling_prevention_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 16',
    title: {
      en: 'Penalty for Online/Remote Gambling: Up to 5 Years Jail OR Up to 1 Crore BDT Fine (or Both)',
      bn: 'অনলাইন বা দূরবর্তী জুয়ার শাস্তি: অনধিক ৫ বছর কারাদণ্ড বা ১ কোটি টাকা জরিমানা বা উভয় দণ্ড (ধারা ১৬)',
    },
    keywords: [
      'gambling prevention act 2026 section 16 penalty 5 years 1 crore', 'online gambling punishment bangladesh',
      'অনলাইন জুয়ার শাস্তি ৫ বছর ১ কোটি টাকা', 'জুয়া প্রতিরোধ আইন ধারা ১৬',
    ],
    plainExplanation: {
      en: 'Prescribes punishment for Section 5 online/remote gambling: imprisonment up to 5 years, OR fine up to 1 crore (10 million) BDT, OR both.',
      bn: 'ধারা ১৬ অনুযায়ী ধারা ৫-এর অধীন অনলাইন বা দূরবর্তী জুয়ার অপরাধে দোষী সাব্যস্ত হলে অনধিক ৫ বছর কারাদণ্ড অথবা অনূর্ধ্ব ১ কোটি টাকা অর্থদণ্ড অথবা উভয় দণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Repeat offenders face enhanced penalties under Section 28 alongside confiscation of gambling funds/digital assets under Section 29.',
      bn: 'পুনরায় একই অপরাধ করলে ধারা ২৮ অনুযায়ী বর্ধিত সাজা এবং ধারা ২৯ অনুযায়ী জুয়ার অর্থ ও ডিজিটাল সম্পদ বাজেয়াপ্ত হয়।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ১৬: অনলাইন জুয়ার শাস্তি অনধিক ৫ বছর কারাদণ্ড বা অনূর্ধ্ব ১ কোটি টাকা জরিমানা বা উভয় দণ্ড।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.16: Online/remote gambling carries up to 5 yrs jail or up to 1 crore BDT fine or both.',
      appliesWhen: 'অনলাইন জুয়া খেললে বা চালালে কী শাস্তি হয় জানতে চাইলে।',
      doesNotApplyWhen: 'অনলাইন বেটিং (ধারা ১৭: ৭ বছর ও ৫ কোটি টাকা পর্যন্ত)।',
      forum: 'ম্যাজিস্ট্রেট / মোবাইল কোর্ট / বিচারিক আদালত',
    },
    relatedProvisions: ['gambling-5', 'gambling-17'],
  },
  {
    id: 'gambling-17',
    actId: 'act_gambling_prevention_2026',
    categories: ['digital', 'threats'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 17',
    title: {
      en: 'Penalty for Online Betting: Up to 7 Years Jail OR Up to 5 Crore BDT Fine (or Both)',
      bn: 'অনলাইন বেটিং-এর শাস্তি: অনধিক ৭ বছর কারাদণ্ড বা ৫ কোটি টাকা জরিমানা বা উভয় দণ্ড (ধারা ১৭)',
    },
    keywords: [
      'online betting punishment 7 years 5 crore section 17', 'gambling prevention act 2026 section 17',
      'অনলাইন বেটিং শাস্তি ৭ বছর ৫ কোটি টাকা', 'জুয়া প্রতিরোধ আইন ধারা ১৭',
    ],
    plainExplanation: {
      en: 'Prescribes stricter penalties for Section 6 online betting offenses: up to 7 years imprisonment, OR fine up to 5 crore (50 million) BDT, OR both.',
      bn: 'ধারা ১৭ অনুযায়ী ধারা ৬-এর অধীন অনলাইন বেটিং-এর অপরাধ করলে অনধিক ৭ বছর কারাদণ্ড অথবা অনূর্ধ্ব ৫ কোটি টাকা অর্থদণ্ড অথবা উভয় দণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Also exposes linked MFS/bank accounts and crypto wallets to court closure under Section 39.',
      bn: 'পাশাপাশি বেটিংয়ে ব্যবহৃত ব্যাংক, এমএফএস বা ক্রিপ্টো ওয়ালেট ধারা ৩৯ অনুযায়ী বন্ধ হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ১৭: অনলাইন বেটিং-এর শাস্তি অনধিক ৭ বছর কারাদণ্ড বা অনূর্ধ্ব ৫ কোটি টাকা জরিমানা বা উভয় দণ্ড।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.17: Online betting carries up to 7 yrs jail or up to 5 crore BDT fine or both.',
      appliesWhen: 'অনলাইন বেটিং অ্যাপ বা সাইটে বাজির শাস্তি কত জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ ফৌজদারি প্রতারণা (দণ্ডবিধি ৪২০) বা অবৈধ MFS লেনদেন (সাইবার আইন ২৪)।',
      forum: 'বিচারিক আদালত / পুলিশ',
    },
    relatedProvisions: ['gambling-6', 'gambling-39', 'aml-4'],
  },
  {
    id: 'gambling-38',
    actId: 'act_gambling_prevention_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 38',
    title: {
      en: 'Power to Block Gambling Websites, Apps, Mirror/Clone Domains & Social Channels',
      bn: 'জুয়া বা বেটিং ওয়েবসাইট, অ্যাপ, মিরর/ক্লোন ডোমেইন ও সোশ্যাল চ্যানেল ব্লক করার ক্ষমতা (ধারা ৩৮)',
    },
    keywords: [
      'block gambling site app mirror domain section 38', 'btrc block betting app social channel',
      'জুয়ার ওয়েবসাইট অ্যাপ ব্লক ধারা ৩৮', 'বেটিং সাইট বন্ধ করার আইন',
    ],
    plainExplanation: {
      en: 'Empowers the Government or designated authority (such as BTRC/National Cyber Security Agency) to block, remove, or ban gambling/betting websites, mobile apps, servers, domains, IPs, social media pages/groups/channels, AND any mirror/clone or alternate domains.',
      bn: 'ধারা ৩৮ অনুযায়ী সরকার বা নির্ধারিত কর্তৃপক্ষ (যেমন বিটিআরসি) যেকোনো জুয়া বা বেটিং ওয়েবসাইট, মোবাইল অ্যাপ, সার্ভার, ডোমেইন, আইপি, সোশ্যাল মিডিয়া পেজ/গ্রুপ/চ্যানেল এবং সেগুলোর মিরর বা ক্লোন ডোমেইনও তাৎক্ষণিক ব্লক, অপসারণ বা নিষিদ্ধ করতে পারবে।',
    },
    caution: {
      en: 'Citizens can report active gambling links/pages to police cyber units or BTRC for Section 38 blocking.',
      bn: 'নাগরিকেরা জুয়ার অ্যাপ বা পেজের লিংক আইনশৃঙ্খলা বাহিনী বা বিটিআরসিকে রিপোর্ট করে ব্লক করানোর উদ্যোগ নিতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ৩৮: সরকার বা নির্ধারিত কর্তৃপক্ষ জুয়া/বেটিং ওয়েবসাইট, অ্যাপ, সোশ্যাল চ্যানেল ও ক্লোন/মিরর সাইট ব্লক ও অপসারণ করতে পারবে।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.38: Empowers authorities to block/remove gambling sites, apps, social media channels & clone/mirror domains.',
      appliesWhen: 'অনলাইন জুয়ার অ্যাপ, ওয়েবসাইট বা ফেসবুক/টেলিগ্রাম চ্যানেল কীভাবে বন্ধ বা ব্লক করা হয় জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত অপমান বা মানহানিকর কনটেন্ট অপসারণ (সাইবার সুরক্ষা আইন ও BTRC)।',
      forum: 'বিটিআরসি / সাইবার পুলিশ / জাতীয় সাইবার সুরক্ষা সংস্থা',
    },
    relatedProvisions: ['gambling-39', 'gambling-11'],
  },
  {
    id: 'gambling-39',
    actId: 'act_gambling_prevention_2026',
    categories: ['digital', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 39',
    title: {
      en: 'Court Power to Freeze/Close Bank, MFS, Payment Gateways & Digital/Crypto Wallets Used in Gambling',
      bn: 'জুয়ায় ব্যবহৃত ব্যাংক অ্যাকাউন্ট, বিকাশ/নগদ (MFS), পেমেন্ট গেটওয়ে ও ক্রিপ্টো ওয়ালেট বন্ধের আদেশ (ধারা ৩৯)',
    },
    keywords: [
      'freeze bank mfs crypto wallet gambling section 39', 'payment gateway block betting',
      'জুয়ায় ব্যবহৃত ব্যাংক এমএফএস বন্ধ ধারা ৩৯', 'ক্রিপ্টো ওয়ালেট ফ্রিজ জুয়া',
    ],
    plainExplanation: {
      en: 'Authorizes the Court to order freezing and closing of any bank account, MFS account, payment gateway, digital wallet, or crypto wallet used for gambling/betting transactions.',
      bn: 'ধারা ৩৯ অনুযায়ী কোনো ব্যাংক অ্যাকাউন্ট, এমএফএস (যেমন বিকাশ/নগদ/রকেট), পেমেন্ট গেটওয়ে, ডিজিটাল ওয়ালেট বা ক্রিপ্টো ওয়ালেট জুয়ার কাজে ব্যবহৃত হলে আদালত তা বন্ধ বা স্থগিত করার নির্দেশ দিতে পারবেন।',
    },
    caution: {
      en: 'Using personal MFS/bank accounts as betting agent channels risks account closure under s.39 AND criminal laundering prosecution.',
      bn: 'জুয়ার লেনদেনে নিজের ব্যাংক বা এমএফএস হিসাব ভাড়া দিলে বা ব্যবহার করলে অ্যাকাউন্ট স্থগিতের পাশাপাশি ফৌজদারি মামলা হবে।',
    },
    modelDigest: {
      coreRuleBn: 'জুয়া প্রতিরোধ আইন ২০২৬ ধারা ৩৯: জুয়ায় ব্যবহৃত ব্যাংক হিসাব, MFS, পেমেন্ট গেটওয়ে ও ডিজিটাল/ক্রিপ্টো ওয়ালেট আদালত বন্ধের আদেশ দিতে পারবেন।',
      coreRuleEn: 'Gambling Prevention Act 2026 s.39: Courts may order closing/blocking bank accounts, MFS, payment gateways & digital/crypto wallets used in gambling.',
      appliesWhen: 'অনলাইন জুয়ার টাকা লেনদেনকারী বিকাশ/নগদ বা ব্যাংক হিসাব ও ক্রিপ্টো ওয়ালেট কীভাবে বন্ধ করা হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ মানিলন্ডারিংয়ে BFIU-এর হিসাব ফ্রিজ (মানিলন্ডারিং আইন ধারা ১৪ ও ২৩)।',
      forum: 'বিচারিক আদালত / BFIU / পুলিশ',
    },
    relatedProvisions: ['gambling-38', 'aml-14', 'aml-23'],
  },

  // 2. Personal Data Protection Act, 2026
  {
    id: 'dpdp-5',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 5',
    title: {
      en: 'Lawful Basis & Free, Specific, Withdrawable Consent for Personal Data Processing',
      bn: 'ব্যক্তিগত তথ্য সংগ্রহ ও ব্যবহারে ব্যক্তির সুস্পষ্ট, স্বেচ্ছাধীন ও প্রত্যাহারযোগ্য সম্মতি বাধ্যতামূলক (DPDP ৫)',
    },
    keywords: [
      'personal data protection act 2026 section 5 consent', 'bangladesh privacy law lawful processing',
      'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ৫', 'ব্যক্তিগত ডেটা ব্যবহারে সম্মতি আইন',
    ],
    plainExplanation: {
      en: 'Requires apps, companies, and data fiduciaries to obtain voluntary, specific, informed, clear, and withdrawable consent (or rely on strictly defined legitimate interests with proportionality safeguards) after disclosing purpose, retention period, third-party transfer, and withdrawal method.',
      bn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬-এর ধারা ৫ অনুযায়ী কোনো কোম্পানি বা অ্যাপ নাগরিকের ব্যক্তিগত তথ্য ব্যবহার করতে চাইলে ব্যবহারের উদ্দেশ্য, সংরক্ষণ মেয়াদ, হস্তান্তর ও প্রত্যাহারের উপায় জানিয়ে স্বেচ্ছাধীন, সুনির্দিষ্ট ও স্পষ্ট সম্মতি নিতে হবে (অথবা আইনসম্মত নির্ধারিত স্বার্থের শর্ত মানতে হবে)।',
    },
    caution: {
      en: 'Pre-ticked hidden checkboxes or bundled non-transparent terms violate informed consent standards.',
      bn: 'অস্পষ্ট বা জোরপূর্বক বাধ্যতামূলক শর্তে সম্মতি নেওয়া বৈধ সম্মতি হিসেবে গণ্য নয়।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ৫: উদ্দেশ্য ও সংরক্ষণ মেয়াদ জানিয়ে ব্যক্তির স্পষ্ট ও প্রত্যাহারযোগ্য সম্মতি ছাড়া ব্যক্তিগত তথ্য প্রক্রিয়াকরণ করা যাবে না।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.5: Requires voluntary, specific, informed, withdrawable consent (or strict legitimate interest) disclosing purpose & retention.',
      appliesWhen: 'কোনো অ্যাপ বা প্রতিষ্ঠান গ্রাহকের অনুমতি ছাড়া ব্যক্তিগত তথ্য সংগ্রহ বা বিক্রি করলে কী অধিকার আছে জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত ছবি/ভিডিও দিয়ে সাইবার ব্ল্যাকমেইল (সাইবার সুরক্ষা আইন ধারা ২৫ ও পর্নোগ্রাফি আইন ধারা ৮)।',
      forum: 'ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ (কম্পিউটার কাউন্সিল / নির্ধারিত কর্তৃপক্ষ)',
    },
    relatedProvisions: ['dpdp-13', 'dpdp-31', 'dpdp-32'],
  },
  {
    id: 'dpdp-7',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 7',
    title: {
      en: 'Heightened Protection for Sensitive Personal Data (Biometrics, Health, Financial, Religion)',
      bn: 'সংবেদনশীল ব্যক্তিগত উপাত্ত (বায়োমেট্রিক, স্বাস্থ্য, আর্থিক তথ্য) প্রক্রিয়াকরণের কঠোর শর্ত (DPDP ৭)',
    },
    keywords: [
      'sensitive personal data protection 2026 section 7', 'biometric health financial privacy bangladesh',
      'সংবেদনশীল ব্যক্তিগত উপাত্ত সুরক্ষা ধারা ৭', 'বায়োমেট্রিক স্বাস্থ্য তথ্য গোপনীয়তা',
    ],
    plainExplanation: {
      en: 'Imposes heightened requirements before processing sensitive personal data (such as health, biometric, financial, or identity records)—requiring explicit consent, contract necessity, statutory/employment obligations, or emergency medical necessity.',
      bn: 'ধারা ৭ অনুযায়ী সংবেদনশীল ব্যক্তিগত তথ্য (যেমন স্বাস্থ্যগত তথ্য, বায়োমেট্রিক, আর্থিক তথ্য) কেবল উপাত্তধারীর সুনির্দিষ্ট সম্মতি, চুক্তি সম্পাদন, কর্মসংস্থান/সামাজিক সুরক্ষা আইন বা জরুরি জীবনরক্ষাকারী চিকিৎসার প্রয়োজনেই প্রক্রিয়া করা যাবে।',
    },
    caution: {
      en: 'Health providers and employers still remain bound by confidentiality and breach safeguards under Sections 16–20.',
      bn: 'চিকিৎসা বা চাকরির ক্ষেত্রে তথ্য নেওয়া হলেও তা গোপন রাখা ও নিরাপত্তা নিশ্চিত করা বাধ্যতামূলক (ধারা ১৬–২০)।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ৭: সংবেদনশীল ব্যক্তিগত তথ্য (স্বাস্থ্য/বায়োমেট্রিক/আর্থিক) কেবল সুনির্দিষ্ট সম্মতি বা সুনির্দিষ্ট আইনি/চিকিৎসা প্রয়োজনেই প্রক্রিয়াকরণযোগ্য।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.7: Sensitive personal data requires explicit consent, contract necessity, statutory duty, or medical emergency.',
      appliesWhen: 'বায়োমেট্রিক, মেডিকেল রিপোর্ট বা ব্যাংক-সংক্রান্ত সংবেদনশীল ব্যক্তিগত তথ্য ব্যবহারের শর্ত জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি অপরাধ তদন্ত বা আদালতের পরোয়ানাভুক্ত ফৌজদারি সাক্ষ্য।',
      forum: 'ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ',
    },
    relatedProvisions: ['dpdp-5', 'dpdp-20', 'dpdp-32'],
  },
  {
    id: 'dpdp-11',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 11',
    title: {
      en: 'Data Subject’s Right of Access, Plain Summary & Data Portability (DPDP s.11)',
      bn: 'কোম্পানির কাছে সংরক্ষিত নিজের ব্যক্তিগত তথ্য দেখা, কপি পাওয়া ও পোর্টেবিলিটির অধিকার (DPDP ১১)',
    },
    keywords: [
      'right of access data portability bangladesh 2026 section 11', 'copy of personal data company',
      'নিজের ডেটা দেখার ও পোর্টেবিলিটির অধিকার ধারা ১১', 'ব্যক্তিগত উপাত্ত অধিকার ১১',
    ],
    plainExplanation: {
      en: 'Gives citizens the statutory right to ask any company/data fiduciary for confirmation, a clear intelligible copy/summary of all personal data held, its processing purpose, and even direct transfer ("portability") to another provider via interoperable ecosystems.',
      bn: 'ধারা ১১ অনুযায়ী প্রত্যেক নাগরিক কোনো অ্যাপ, টেলিকম বা প্রতিষ্ঠানের কাছে তাঁর সম্পর্কে কী কী ব্যক্তিগত তথ্য সংরক্ষিত আছে তা জানতে, সহজবোধ্য বিন্যাসে তার কপি ও সারসংক্ষেপ পেতে এবং প্রয়োজনে অন্য সেবা প্রদানকারীর কাছে সরাসরি স্থানান্তর (Portability) করতে পারবেন।',
    },
    caution: {
      en: 'Requests must follow prescribed format/verification so organizations confirm requester identity safely.',
      bn: 'অন্য কারো হাতে তথ্য যাওয়া ঠেকাতে পরিচয় যাচাই সাপেক্ষে নির্ধারিত পদ্ধতিতে এই অনুরোধ করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ১১: নাগরিক প্রতিষ্ঠানের কাছে থাকা নিজের সব তথ্যের কপি, ব্যবহারের বিবরণ ও পোর্টেবিলিটির অধিকার রাখেন।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.11: Individuals have the right to access intelligible copies of stored personal data and data portability.',
      appliesWhen: 'কোনো অ্যাপ বা কোম্পানি আমার কী কী ডেটা রেখেছে তা জানতে ও কপি চাইতে পারি কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি অফিশিয়াল রেকর্ড/তথ্য প্রাপ্তি (তথ্য অধিকার আইন ২০০৯ ধারা ৪/৮)।',
      forum: 'সংশ্লিষ্ট উপাত্ত-জিম্মাদার (কোম্পানি) / উপাত্ত সুরক্ষা কর্তৃপক্ষ',
    },
    relatedProvisions: ['dpdp-13', 'dpdp-31'],
  },
  {
    id: 'dpdp-13',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'rights', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 13',
    title: {
      en: 'Right to Withdraw Consent, Object to Processing & Demand Erasure / Deletion (Right to Be Forgotten)',
      bn: 'সম্মতি প্রত্যাহার ও অ্যাপ/প্রতিষ্ঠান থেকে নিজের সকল ব্যক্তিগত তথ্য মুছে ফেলার (Erasure) অধিকার (DPDP ১৩)',
    },
    keywords: [
      'right to erasure withdraw consent dpdp 2026 section 13', 'delete personal data bangladesh app',
      'ব্যক্তিগত তথ্য মুছে ফেলার অধিকার ধারা ১৩', 'সম্মতি প্রত্যাহার ডেটা ডিলিট',
    ],
    plainExplanation: {
      en: 'Guarantees the right to withdraw consent completely or partially at any time (stopping storage, processing, or automated decisions) AND obligates the company/app to DELETE/ERASE all stored personal data upon request once purpose expires, consent is withdrawn, or unlawful processing occurs.',
      bn: 'ধারা ১৩ অনুযায়ী নাগরিক যেকোনো সময় সম্মতি প্রত্যাহার করে ব্যক্তিগত তথ্য সংরক্ষণ, প্রক্রিয়াকরণ বা স্বয়ংক্রিয় সিদ্ধান্ত বন্ধ করতে পারেন এবং অনুরোধ করলে প্রয়োজন শেষ হওয়া বা সম্মতি প্রত্যাহারের কারণে প্রতিষ্ঠানটি তাঁর সকল ব্যক্তিগত তথ্য মুছে ফেলতে (Erase) বাধ্য।',
    },
    caution: {
      en: 'Mandatory statutory retention obligations (e.g., tax, banking KYC, court preservation) may limit immediate deletion.',
      bn: 'আয়কর বা ব্যাংকিং AML/KYC আইনে সংরক্ষণ বাধ্যতামূলক থাকলে সেটুকু তথ্য আইন অনুযায়ী নির্ধারিত সময় পর্যন্ত রাখা হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ১৩: নাগরিক যেকোনো সময় সম্মতি প্রত্যাহার করতে ও প্রতিষ্ঠান থেকে নিজের সব ব্যক্তিগত তথ্য মুছে ফেলার দাবি করতে পারবেন।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.13: Guarantees easy consent withdrawal, objection to automated processing, and right to data erasure.',
      appliesWhen: 'কোনো অ্যাপ বা ওয়েবসাইট থেকে অ্যাকাউন্ট ও সব ব্যক্তিগত ডেটা স্থায়ীভাবে ডিলিট করানোর আইনি অধিকার জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত অন্তরঙ্গ ছবি/ভিডিও ফাঁসের হুমকি (সাইবার সুরক্ষা আইন ধারা ২৫ ও পর্নোগ্রাফি আইন ধারা ৮)।',
      forum: 'উপাত্ত-জিম্মাদার (কোম্পানি) / ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ',
    },
    relatedProvisions: ['dpdp-5', 'dpdp-31', 'dpdp-32'],
  },
  {
    id: 'dpdp-20',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 20',
    title: {
      en: 'Mandatory Personal Data Breach Notification to Authority When Significant Harm Likely',
      bn: 'ব্যক্তিগত তথ্য চুরি বা ডেটা ব্রিচ (Breach) হলে কর্তৃপক্ষকে জানানোর বাধ্যবাধকতা (DPDP ২০)',
    },
    keywords: [
      'personal data breach notification bangladesh 2026 section 20', 'company data leak reporting duty',
      'ডেটা ব্রিচ নোটিফিকেশন ধারা ২০', 'তথ্য ফাঁস হলে কোম্পানির দায়িত্ব',
    ],
    plainExplanation: {
      en: 'Requires data fiduciaries to notify the Authority (in prescribed form & timeframe) whenever a personal data breach is likely to cause significant harm to affected citizens, detailing nature, estimated affected users, contact info, and mitigation steps.',
      bn: 'ধারা ২০ অনুযায়ী কোনো প্রতিষ্ঠানের সার্ভার বা সিস্টেম থেকে ব্যক্তিগত তথ্য চুরি/ফাঁস (Data Breach) হলে এবং তাতে নাগরিকদের উল্লেখযোগ্য ক্ষতির আশঙ্কা থাকলে প্রতিষ্ঠানটি নির্ধারিত সময় ও পদ্ধতিতে কর্তৃপক্ষকে ক্ষতির মাত্রা ও গৃহীত ব্যবস্থা সম্পর্কে অবহিত করতে বাধ্য।',
    },
    caution: {
      en: 'Separate from criminal hacking complaints against the external attacker under Cyber Protection Act 2026 s.18.',
      bn: 'হ্যাকারদের বিরুদ্ধে সাইবার সুরক্ষা আইন ২০২৬-এর ধারা ১৮ অনুযায়ী ফৌজদারি মামলা করার সুযোগ আলাদাভাবে বহাল থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ২০: ক্ষতিকর ডেটা ব্রিচ বা তথ্য ফাঁস হলে উপাত্ত-জিম্মাদার নির্ধারিত সময়ে কর্তৃপক্ষকে জানাতে বাধ্য।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.20: Requires notifying the Authority of personal data breaches likely to cause significant harm.',
      appliesWhen: 'কোনো কোম্পানি বা ব্যাংকের ডেটাবেজ থেকে নাগরিকের তথ্য লিক হলে প্রতিষ্ঠানের আইনি দায়িত্ব কী জানতে চাইলে।',
      doesNotApplyWhen: 'হ্যাকারের হ্যাকিং অপরাধের বিচার (সাইবার সুরক্ষা আইন ২০২৬ ধারা ১৮)।',
      forum: 'ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ',
    },
    relatedProvisions: ['dpdp-32', 'dpdp-35', 'cyber-prot-18'],
  },
  {
    id: 'dpdp-31',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 31',
    title: {
      en: 'Right of Any Affected Individual to File Data Privacy Violation Complaint to Authority',
      bn: 'ব্যক্তিগত তথ্যের অধিকার লঙ্ঘিত হলে কর্তৃপক্ষের নিকট অভিযোগ দায়েরের অধিকার (DPDP ৩১)',
    },
    keywords: [
      'data privacy complaint authority bangladesh section 31', 'dpdp complaint redress',
      'ব্যক্তিগত তথ্য লঙ্ঘন অভিযোগ ধারা ৩১', 'ডেটা প্রাইভেসি অভিযোগ কোথায় করবো',
    ],
    plainExplanation: {
      en: 'Authorizes any data subject or individual who has reason to believe a data fiduciary/processor violated privacy rights or statutory duties under the 2026 Act to file an administrative complaint before the Authority.',
      bn: 'ধারা ৩১ অনুযায়ী কোনো কোম্পানি বা প্রতিষ্ঠান এই আইনে প্রদত্ত নাগরিকের ব্যক্তিগত তথ্যের অধিকার বা শর্ত লঙ্ঘন করেছে বলে বিশ্বাস করলে ক্ষতিগ্রস্ত ব্যক্তি বা যেকোনো ব্যক্তি নির্ধারিত পদ্ধতিতে কর্তৃপক্ষের কাছে আনুষ্ঠানিক অভিযোগ দায়ের করতে পারবেন।',
    },
    caution: {
      en: 'Retain screenshots, privacy notices, deletion requests, and timestamps as proof before filing.',
      bn: 'অভিযোগের আগে ডেটা মুছে ফেলার অনুরোধ, ইমেইল/স্ক্রিনশট ও তারিখ সংরক্ষণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ৩১: তথ্যের অধিকার লঙ্ঘিত হলে যেকোনো ব্যক্তি কর্তৃপক্ষের নিকট অভিযোগ দায়ের করতে পারবেন।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.31: Allows affected individuals/citizens to lodge privacy violation complaints before the Authority.',
      appliesWhen: 'ব্যক্তিগত ডেটা অপব্যবহার বা অনুমতি ছাড়া ব্যবহারের বিরুদ্ধে কোথায় অভিযোগ করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'অনলাইন আর্থিক জালিয়াতি বা ব্লাকমেইলিং (থানা / সাইবার ট্রাইব্যুনাল)।',
      forum: 'ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ',
    },
    relatedProvisions: ['dpdp-32', 'dpdp-35'],
  },
  {
    id: 'dpdp-32',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'consumer', 'rights'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 32',
    title: {
      en: 'Administrative Fines Up to 25–50 Lakh BDT on Companies Violating Data Subject Rights',
      bn: 'নাগরিকের ডেটা অধিকার লঙ্ঘনে প্রতিষ্ঠানের ২৫ থেকে ৫০ লক্ষ টাকা প্রশাসনিক জরিমানা (DPDP ৩২)',
    },
    keywords: [
      'dpdp 2026 administrative fine 25 lakh 50 lakh section 32', 'data protection penalty bangladesh',
      'উপাত্ত সুরক্ষা জরিমানা ২৫ লক্ষ ৫০ লক্ষ', 'ব্যক্তিগত উপাত্ত আইন ধারা ৩২',
    ],
    plainExplanation: {
      en: 'Subjects non-compliant data fiduciaries/processors to administrative fines up to 25 lakh BDT—and significant data fiduciaries up to 50 lakh BDT (with additional escalated fines for repeat violations)—when they fail to uphold citizen data rights.',
      bn: 'ধারা ৩২ অনুযায়ী নাগরিকের ডেটা অধিকার প্রতিপালনে ব্যর্থ হলে সাধারণ উপাত্ত-জিম্মাদারের ওপর অনধিক ২৫ লক্ষ টাকা এবং গুরুত্বপূর্ণ উপাত্ত-জিম্মাদারের ওপর অনধিক ৫০ লক্ষ টাকা পর্যন্ত প্রশাসনিক জরিমানা আরোপ করা যাবে (পুনঃপুন লঙ্ঘনে অতিরিক্ত জরিমানা)।',
    },
    caution: {
      en: 'Victim compensation under Section 35 is awarded IN ADDITION to the administrative fine under Section 32.',
      bn: 'ধারা ৩২-এর জরিমানা সরকারি কোষাগারে যায়—ভুক্তভোগীর ক্ষতিপূরণ ধারা ৩৫ অনুযায়ী অতিরিক্ত হিসেবে আদায় করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ৩২: ডেটা অধিকার লঙ্ঘনে ২৫ লক্ষ থেকে ৫০ লক্ষ টাকা পর্যন্ত প্রশাসনিক জরিমানার বিধান রয়েছে।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.32: Authorizes administrative fines up to 25 lakh BDT (or 50 lakh BDT for significant fiduciaries) for rights violations.',
      appliesWhen: 'ডেটা প্রাইভেসি বা গ্রাহকের তথ্য সুরক্ষা ভঙ্গ করলে কোম্পানির কত টাকা জরিমানা হতে পারে জানতে চাইলে।',
      doesNotApplyWhen: 'ভোক্তা অধিকার আইনে নকল/মেয়াদোত্তীর্ণ পণ্য বিক্রির জরিমানা (ভোক্তা অধিকার আইন ২০০৯)।',
      forum: 'ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ (আপিল ধারা ৩৭)',
    },
    relatedProvisions: ['dpdp-35', 'dpdp-31'],
  },
  {
    id: 'dpdp-35',
    actId: 'act_personal_data_protection_2026',
    categories: ['digital', 'rights', 'consumer'],
    primaryCategory: 'digital',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 35',
    title: {
      en: 'Victim Compensation Order in Addition to Administrative Fines for Data Privacy Harm',
      bn: 'ব্যক্তিগত তথ্য লঙ্ঘনের ফলে ক্ষতিগ্রস্ত নাগরিককে জরিমানার অতিরিক্ত ক্ষতিপূরণ প্রদান (DPDP ৩৫)',
    },
    keywords: [
      'dpdp 2026 compensation data breach privacy harm section 35', 'personal data compensation',
      'তথ্য ফাঁস ক্ষতিপূরণ আদায় ধারা ৩৫', 'ব্যক্তিগত উপাত্ত আইন ধারা ৩৫',
    ],
    plainExplanation: {
      en: 'Empowers the Authority while deciding complaints under Sections 32–33 to award direct monetary compensation to the affected individual—expressly IN ADDITION to administrative fines—and enforce payment to the victim.',
      bn: 'ধারা ৩৫ অনুযায়ী অভিযোগ নিষ্পত্তিকালে কর্তৃপক্ষ স্বতঃপ্রণোদিতভাবে বা ভুক্তভোগীর আবেদনের প্রেক্ষিতে প্রশাসনিক জরিমানার অতিরিক্ত হিসেবে ভুক্তভোগীকে ক্ষতিপূরণ প্রদানের আদেশ দিতে পারবে এবং প্রাপ্য ক্ষতিপূরণ আদায় নিশ্চিত করবে।',
    },
    caution: {
      en: 'Document concrete financial, reputational, or service-disruption loss caused by the data violation.',
      bn: 'ক্ষতিপূরণ দাবি করতে তথ্যের অপব্যবহারে সৃষ্ট আর্থিক বা বাস্তব ক্ষতির প্রমাণ দাখিল করা জরুরি।',
    },
    modelDigest: {
      coreRuleBn: 'ব্যক্তিগত উপাত্ত সুরক্ষা আইন ২০২৬ ধারা ৩৫: কর্তৃপক্ষ জরিমানার পাশাপাশি ক্ষতিগ্রস্ত নাগরিককে সরাসরি ক্ষতিপূরণ দেওয়ার আদেশ দিতে ও আদায় নিশ্চিত করতে পারবে।',
      coreRuleEn: 'Personal Data Protection Act 2026 s.35: Authority may order victim compensation in addition to administrative fines.',
      appliesWhen: 'ব্যক্তিগত তথ্য ফাঁস বা অপব্যবহারের শিকার নাগরিক সরাসরি আর্থিক ক্ষতিপূরণ পেতে পারেন কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যাংকিং জালিয়াতিতে চুরি যাওয়া টাকা ফেরত বা বীমা দাবি (সাইবার আইন ৩০ / বীমা আইন)।',
      forum: 'ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ',
    },
    relatedProvisions: ['dpdp-32', 'dpdp-31'],
  },

  // 3. Customs Act, 2023
  {
    id: 'customs-154',
    actId: 'act_customs_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 154',
    title: {
      en: 'Mandatory Passenger Baggage Declaration & Customs Inspection Duty Upon Arrival',
      bn: 'বিদেশ থেকে আগত যাত্রীর বিমানবন্দর/বন্দরে ব্যাগেজ ঘোষণা ও পরীক্ষায় উপস্থাপনের বিধান (কাস্টমস ১৫৪)',
    },
    keywords: [
      'customs act 2023 section 154 baggage declaration', 'dhaka airport customs passenger declaration',
      'কাস্টমস আইন ২০২৩ ধারা ১৫৪', 'বিমানবন্দর ব্যাগেজ ঘোষণা নিয়ম',
    ],
    plainExplanation: {
      en: 'Requires arriving passengers and crew to make an oral or written declaration of carried/accompanied baggage items, answer customs officers’ questions truthfully, and present baggage for customs inspection under applicable Baggage Rules.',
      bn: 'কাস্টমস আইন ২০২৩-এর ধারা ১৫৪ অনুযায়ী বাংলাদেশে আগমনকারী প্রতিটি যাত্রী বা ক্রুকে ব্যাগেজ খালাসের জন্য কাস্টমস কর্মকর্তার নিকট মৌখিক বা লিখিত ঘোষণা দিতে হবে এবং পরীক্ষার জন্য পণ্য উপস্থাপন করতে হবে।',
    },
    caution: {
      en: 'Choosing the Green Channel while carrying dutiable gold/electronics beyond allowance risks seizure and penalty under s.171.',
      bn: 'শুল্কযোগ্য স্বর্ণ বা পণ্য নিয়ে ঘোষণা ছাড়া গ্রিন চ্যানেল অতিক্রম করলে পণ্য জব্দ ও জরিমানা হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'কাস্টমস আইন ২০২৩ ধারা ১৫৪: আগমনকারী যাত্রীকে ব্যাগেজের পণ্যের সঠিক মৌখিক/লিখিত ঘোষণা দিতে এবং পরীক্ষায় উপস্থাপন করতে হবে।',
      coreRuleEn: 'Customs Act 2023 s.154: Arriving passengers must make oral or written baggage declarations and present baggage for inspection.',
      appliesWhen: 'বিদেশ থেকে ফেরার সময় বিমানবন্দরে ব্যাগেজ ঘোষণা দেওয়ার নিয়ম কী জানতে চাইলে।',
      doesNotApplyWhen: 'শুল্কমুক্ত ব্যক্তিগত ব্যাগেজ সীমা (ধারা ১৫৬) বা পাসপোর্ট-ভিসা ইমিগ্রেশন।',
      forum: 'বিমানবন্দর / বন্দর কাস্টমস কর্তৃপক্ষ',
    },
    relatedProvisions: ['customs-156', 'customs-157', 'customs-203'],
  },
  {
    id: 'customs-156',
    actId: 'act_customs_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 156',
    title: {
      en: 'Duty-Free Exemption for Bona Fide Personal Use & Gift Baggage Items Within Rules',
      bn: 'প্রকৃত ব্যক্তিগত ব্যবহার ও উপহারের ব্যাগেজ পণ্যে শুল্কমুক্ত ছাড়ের অধিকার (কাস্টমস ১৫৬)',
    },
    keywords: [
      'customs act 2023 section 156 duty free baggage exemption', 'personal gift items airport allowance bangladesh',
      'শুল্কমুক্ত ব্যাগেজ খালাস ধারা ১৫৬', 'বিদেশ থেকে আনা ব্যক্তিগত পণ্য শুল্ক ছাড়',
    ],
    plainExplanation: {
      en: 'Empowers customs officers, when satisfied that a passenger’s baggage is brought for bona fide personal use or gifting (not commercial import), to release such goods duty-free up to limits prescribed in the active Baggage Rules.',
      bn: 'ধারা ১৫৬ অনুযায়ী কাস্টমস কর্মকর্তা যদি সন্তুষ্ট হন যে যাত্রীর আনা পণ্য বাণিজ্যিক নয় বরং প্রকৃত ব্যক্তিগত ব্যবহার বা উপহারের জন্য আনা হয়েছে, তবে তিনি নির্ধারিত ব্যাগেজ বিধিমালার সীমা ও শর্ত সাপেক্ষে পণ্যটি শুল্কমুক্তভাবে খালাস করবেন।',
    },
    caution: {
      en: 'Specific quantity/weight ceilings (e.g., gold grams, mobile phones, laptops) are governed by the latest NBR Baggage Rules issued under the 2023 Act.',
      bn: 'কোন পণ্যে কত পিস বা কত গ্রাম শুল্কমুক্ত তা সর্বশেষ NBR ব্যাগেজ বিধিমালা (Baggage Rules) দ্বারা নির্ধারিত।',
    },
    modelDigest: {
      coreRuleBn: 'কাস্টমস আইন ২০২৩ ধারা ১৫৬: প্রকৃত ব্যক্তিগত ব্যবহার ও উপহারের পণ্য ব্যাগেজ বিধিমালার সীমা সাপেক্ষে শুল্কমুক্ত খালাসযোগ্য।',
      coreRuleEn: 'Customs Act 2023 s.156: Authorizes duty-free clearance of bona fide personal-use or gift baggage within prescribed Baggage Rules limits.',
      appliesWhen: 'বিদেশ থেকে ব্যক্তিগত ব্যবহার বা উপহারের জিনিস আনলে শুল্ক মওকুফ পাওয়া যায় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যবসায়িক বা নিষিদ্ধ পণ্য আমদানি (যেখানে শুল্ক বা জব্দ প্রযোজ্য)।',
      forum: 'বিমানবন্দর / বন্দর কাস্টমস (NBR)',
    },
    relatedProvisions: ['customs-154', 'customs-157'],
  },
  {
    id: 'customs-157',
    actId: 'act_customs_2023',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 157',
    title: {
      en: 'Temporary Detention Receipt (DM) of Declared Baggage Goods for Re-Export Upon Departure',
      bn: 'সঠিক ঘোষণা দিলে শুল্কযোগ্য/নিয়ন্ত্রিত পণ্য বিদেশে ফেরার সময় ফেরত পাওয়ার শর্তে সাময়িক আটক (কাস্টমস ১৫৭)',
    },
    keywords: [
      'customs act 2023 section 157 temporary baggage detention re-export', 'dm receipt airport detention bangladesh',
      'বিমানবন্দরে সাময়িক আটক পণ্য ফেরত ধারা ১৫৭', 'ডিএম রশিদ কাস্টমস',
    ],
    plainExplanation: {
      en: 'Crucial passenger safeguard: if a passenger truthfully DECLARES dutiable or restricted items under s.154 and does not wish/qualify to clear them locally, on the passenger’s application Customs may temporarily detain the items (issuing Detention Memo/receipt) to return them to the passenger upon leaving Bangladesh.',
      bn: 'ধারা ১৫৭ অনুযায়ী যাত্রী ধারা ১৫৪-এর অধীনে সঠিকভাবে ঘোষণা দিলে এবং শুল্কযোগ্য বা নিয়ন্ত্রিত কোনো পণ্য তৎক্ষণাৎ খালাস করতে না চাইলে যাত্রীর আবেদনের প্রেক্ষিতে কাস্টমস কর্তৃপক্ষ সেই পণ্য সাময়িক আটক (Detention Memo) করে রাখবে এবং যাত্রী বাংলাদেশ ত্যাগের সময় তা ফেরত দেবে।',
    },
    caution: {
      en: 'Applies ONLY when full truthful declaration was made under Section 154—NOT to undeclared concealed items caught during smuggling checks.',
      bn: 'ঘোষণা না দিয়ে লুকিয়ে আনার সময় ধরা পড়লে ধারা ১৫৭-এর সাময়িক আটক সুবিধা পাওয়া যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'কাস্টমস আইন ২০২৩ ধারা ১৫৭: সঠিক ঘোষণা দিলে যাত্রীর আবেদনে পণ্য সাময়িক আটক রেখে বাংলাদেশ ত্যাগের সময় ফেরত নেওয়া যায়।',
      coreRuleEn: 'Customs Act 2023 s.157: Properly declared dutiable/restricted baggage items may be temporarily detained on passenger request for return at departure.',
      appliesWhen: 'বিমানবন্দরে সঠিক ঘোষণা দেওয়ার পরও শুল্ক দিতে না পারলে বা পণ্যটি দেশে ঢোকানো অনুমোদিত না হলে বিদেশে ফেরার সময় সেটি ফেরত নেওয়া যাবে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'ঘোষণা না দিয়ে চোরাই পথে আনা বা বাজেয়াপ্তযোগ্য নিষিদ্ধ মাদক/অস্ত্র।',
      forum: 'বিমানবন্দর কাস্টমস (Detention / Re-export Counter)',
    },
    relatedProvisions: ['customs-154', 'customs-203'],
  },
  {
    id: 'customs-203',
    actId: 'act_customs_2023',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 203',
    title: {
      en: 'Mandatory Written Show-Cause Notice & Hearing Before Confiscation or Customs Penalty',
      bn: 'কারণ দর্শানো নোটিশ ও আত্মপক্ষ সমর্থনের সুযোগ ছাড়া কাস্টমস পণ্য বাজেয়াপ্ত বা জরিমানা করতে পারবে না (২০৩)',
    },
    keywords: [
      'customs act 2023 section 203 show cause notice confiscation hearing', 'natural justice customs seizure bangladesh',
      'কাস্টমস কারণ দর্শানো নোটিশ ধারা ২০৩', 'শুল্ক বাজেয়াপ্তি শুনানির অধিকার',
    ],
    plainExplanation: {
      en: 'Mandates natural justice before any customs confiscation or penalty order: Customs CANNOT confiscate goods or impose a fine unless the owner/person gets written grounds (show-cause notice), a reasonable opportunity to explain in writing (or orally if requested), and an opportunity of personal/representative hearing.',
      bn: 'ধারা ২০৩ অনুযায়ী পণ্যের মালিক বা সংশ্লিষ্ট ব্যক্তিকে (ক) লিখিতভাবে কারণ জানিয়ে নোটিশ দেওয়া, (খ) যুক্তিসংগত সময়ের মধ্যে লিখিত (বা সম্মতিতে মৌখিক) ব্যাখ্যা দেওয়ার সুযোগ এবং (গ) ব্যক্তিগত বা আইনজীবীর/প্রতিনিধির মাধ্যমে শুনানির সুযোগ দেওয়া ছাড়া কোনো পণ্য বাজেয়াপ্ত বা জরিমানা আরোপ করা যাবে না।',
    },
    caution: {
      en: 'Under Section 205, even when confiscation is adjudged, authorities may allow redemption against payment of redemption fine in eligible cases.',
      bn: 'ধারা ২০৫ অনুযায়ী অনেক ক্ষেত্রে বাজেয়াপ্তকৃত পণ্যের পরিবর্তে নির্ধারিত অর্থদণ্ড (Redemption Fine) দিয়ে পণ্য ছাড়িয়ে নেওয়ার সুযোগ থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'কাস্টমস আইন ২০২৩ ধারা ২০৩: লিখিত কারণ দর্শানো নোটিশ ও শুনানির সুযোগ ছাড়া কোনো পণ্য বাজেয়াপ্ত বা জরিমানা করা বেআইনি।',
      coreRuleEn: 'Customs Act 2023 s.203: No confiscation or customs penalty may be ordered without written show-cause grounds, written explanation chance, and hearing.',
      appliesWhen: 'কাস্টমস শুনানি বা কারণ দর্শানো নোটিশ ছাড়াই পণ্য বাজেয়াপ্ত বা জরিমানা করলে নাগরিকের অধিকার কী জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি আদালতের চূড়ান্ত দণ্ডাদেশ।',
      forum: 'কাস্টমস ন্যায়নির্ণয়ন কর্তৃপক্ষ / কমিশনার (আপিল)',
    },
    relatedProvisions: ['customs-220', 'customs-226'],
  },
  {
    id: 'customs-220',
    actId: 'act_customs_2023',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 220',
    title: {
      en: 'Appeal Against Subordinate Customs Order to Commissioner of Customs (Appeal) Within 3 Months',
      bn: 'কাস্টমসের জরিমানা বা বাজেয়াপ্ত আদেশের বিরুদ্ধে ৩ মাসের মধ্যে কমিশনার (আপিল)-এর নিকট আপিল (ধারা ২২০)',
    },
    keywords: [
      'customs act 2023 section 220 appeal commissioner 3 months', 'customs penalty appeal deadline',
      'কাস্টমস আপিল ৩ মাস ধারা ২২০', 'শুল্ক জরিমানার বিরুদ্ধে আপিল',
    ],
    plainExplanation: {
      en: 'Grants any person aggrieved by an order/decision of a Customs officer below Commissioner rank the right to appeal to the Commissioner of Customs (Appeal) within 3 MONTHS from communication of the order (extendable by up to 2 additional months upon sufficient cause).',
      bn: 'ধারা ২২০ অনুযায়ী কমিশনার পদমর্যাদার নিচের কোনো কাস্টমস কর্মকর্তার আদেশে সংক্ষুব্ধ হলে আদেশ জানার তারিখ থেকে ৩ মাসের মধ্যে কমিশনার অব কাস্টমস (আপিল)-এর নিকট আপিল করা যাবে (যৌক্তিক কারণে আরও ২ মাস সময় বাড়ানো যায়)।',
    },
    caution: {
      en: 'Pending appeal may require statutory deposit of disputed duty/penalty percentage under Section 223.',
      bn: 'আপিল চলাকালীন ধারা ২২৩ অনুযায়ী নির্ধারিত হারে শুল্ক বা জরিমানা জমা দেওয়ার শর্ত প্রযোজ্য হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'কাস্টমস আইন ২০২৩ ধারা ২২০: কাস্টমস কর্মকর্তার আদেশের বিরুদ্ধে ৩ মাসের (বর্ধিত +২ মাস) মধ্যে কমিশনার অব কাস্টমস (আপিল)-এর কাছে আপিল করা যায়।',
      coreRuleEn: 'Customs Act 2023 s.220: Aggrieved persons may appeal to Commissioner of Customs (Appeal) within 3 months (+2 months condonable).',
      appliesWhen: 'বিমানবন্দর বা বন্দর কাস্টমসের জরিমানা বা পণ্য আটক আদেশের বিরুদ্ধে কত দিনের মধ্যে ও কোথায় আপিল করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'কমিশনার বা সমপদমর্যাদার কর্মকর্তার সরাসরি আদেশ (যা ধারা ২২৬ অনুযায়ী আপিল ট্রাইব্যুনালে যায়)।',
      forum: 'কমিশনার অব কাস্টমস (আপিল)',
    },
    relatedProvisions: ['customs-226', 'customs-203'],
  },
  {
    id: 'customs-226',
    actId: 'act_customs_2023',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 226',
    title: {
      en: 'Appeal to Customs, Excise & VAT Appellate Tribunal Against Commissioner / Appeal Orders',
      bn: 'কমিশনার বা কমিশনার (আপিল)-এর আদেশের বিরুদ্ধে কাস্টমস, এক্সাইজ ও ভ্যাট আপিল ট্রাইব্যুনালে আপিল (২২৬)',
    },
    keywords: [
      'customs appellate tribunal appeal section 226', 'customs 2023 tribunal high court',
      'কাস্টমস আপিল ট্রাইব্যুনাল ধারা ২২৬', 'কমিশনারের আদেশের বিরুদ্ধে আপিল',
    ],
    plainExplanation: {
      en: 'Provides second/direct statutory appeal to the Customs, Excise & VAT Appellate Tribunal against adjudication orders passed by a Commissioner of Customs or appellate orders of the Commissioner (Appeal) under s.220, with further High Court Division appeal on questions of law under s.229.',
      bn: 'ধারা ২২৬ অনুযায়ী কমিশনার অব কাস্টমসের ন্যায়নির্ণয়ন আদেশ অথবা ধারা ২২০-এর অধীন কমিশনার (আপিল)-এর আদেশের বিরুদ্ধে সংক্ষুব্ধ ব্যক্তি কাস্টমস, এক্সাইজ ও ভ্যাট আপিল ট্রাইব্যুনালে আপিল করতে পারবেন (এবং আইনগত প্রশ্নে ধারা ২২৯ অনুযায়ী হাইকোর্টে আপিল করা যায়)।',
    },
    caution: {
      en: 'Keep strict notice of statutory deposit & 90-day / 3-month timelines prescribed in Chapter appeal rules.',
      bn: 'ট্রাইব্যুনালে আপিলের সময়সীমা ও প্রাক-জমা (Pre-deposit) শর্ত যাচাই করে সময়মতো আবেদন করুন।',
    },
    modelDigest: {
      coreRuleBn: 'কাস্টমস আইন ২০২৩ ধারা ২২৬: কমিশনার বা কমিশনার (আপিল)-এর আদেশের বিরুদ্ধে আপিল ট্রাইব্যুনালে আপিল করা যায় (পরবর্তীতে হাইকোর্ট ধারা ২২৯)।',
      coreRuleEn: 'Customs Act 2023 s.226: Enables appeals to the Appellate Tribunal against Commissioner adjudication orders and s.220 appellate orders.',
      appliesWhen: 'কাস্টমস কমিশনার বা আপিল কমিশনারের সিদ্ধান্তের বিরুদ্ধে ট্রাইব্যুনালে আপিল করার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'ভ্যাট আপিল ট্রাইব্যুনালের ভ্যাট-সংক্রান্ত মামলা (ভ্যাট ও সম্পূরক শুল্ক আইন ধারা ১২২)।',
      forum: 'কাস্টমস, এক্সাইজ ও ভ্যাট আপিল ট্রাইব্যুনাল -> হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['customs-220', 'vat-122'],
  },

  // 4. Money Laundering Prevention Act, 2012
  {
    id: 'aml-4',
    actId: 'act_money_laundering_2012',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4',
    title: {
      en: 'Money Laundering Crime: 4 to 12 Years Jail + Double Value or Min 10 Lakh BDT Fine & Confiscation',
      bn: 'মানিলন্ডারিং অপরাধ ও শাস্তি: ৪ থেকে ১২ বছর কারাদণ্ড + দ্বিগুণ বা ন্যূনতম ১০ লক্ষ টাকা জরিমানা (ধারা ৪)',
    },
    keywords: [
      'money laundering prevention act 2012 section 4 penalty 4 to 12 years', 'double property value confiscation bangladesh',
      'মানিলন্ডারিং আইন ধারা ৪ শাস্তি', '৪ থেকে ১২ বছর জেল অর্থপাচার',
    ],
    plainExplanation: {
      en: 'Punishes committing, attempting, abetting, or conspiring in money laundering (transferring/concealing/disguising proceeds of predicate crimes or smuggling funds abroad) with 4 TO 12 YEARS imprisonment PLUS a mandatory fine equal to twice the value of the property involved or at least 10 lakh BDT (whichever is higher), PLUS State confiscation.',
      bn: 'মানিলন্ডারিং প্রতিরোধ আইন ২০১২-এর ধারা ৪ অনুযায়ী অর্থপাচার বা অপরাধলব্ধ অর্থ গোপন/রূপান্তর/হস্তান্তর করলে বা প্ররোচনা/ষড়যন্ত্র করলে অন্যূন ৪ বছর থেকে অনধিক ১২ বছর কারাদণ্ড, অপরাধসংশ্লিষ্ট সম্পত্তির দ্বিগুণ মূল্যের সমপরিমাণ অথবা ১০ লক্ষ টাকা (যাহা অধিক) অর্থদণ্ড এবং সম্পত্তি রাষ্ট্রের অনুকূলে বাজেয়াপ্ত হবে।',
    },
    caution: {
      en: 'All offenses under this Act are cognizable, non-compoundable, and non-bailable under Section 11, triable by a Special Judge Court.',
      bn: 'ধারা ১১ অনুযায়ী এই অপরাধ আমলযোগ্য, অ-আপোষযোগ্য এবং অ-জামিনযোগ্য এবং এর বিচার স্পেশাল জজ আদালতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'মানিলন্ডারিং আইন ২০১২ ধারা ৪: অর্থপাচার ও অপরাধলব্ধ আয় গোপনের শাস্তি ৪–১২ বছর কারাদণ্ড, সম্পত্তির দ্বিগুণ বা ন্যূনতম ১০ লক্ষ টাকা জরিমানা এবং বাজেয়াপ্তি।',
      coreRuleEn: 'Money Laundering Act 2012 s.4: Carries 4–12 yrs jail + fine of 2× involved value or min 10 lakh BDT (higher) + asset confiscation.',
      appliesWhen: 'অবৈধ অর্থপাচার বা মানিলন্ডারিংয়ের শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ বৈদেশিক মুদ্রা/হুন্ডি লঙ্ঘন যেখানে FERA ধারা ২৩ প্রযোজ্য বা দুদক জ্ঞাত-আয়বহির্ভূত মামলা (দুদক ধারা ২৭)।',
      forum: 'বিশেষ জজ আদালত (তদন্ত: ACC / CID / সংশ্লিষ্ট সংস্থা ও BFIU)',
    },
    relatedProvisions: ['aml-11', 'aml-14', 'aml-23'],
  },
  {
    id: 'aml-11',
    actId: 'act_money_laundering_2012',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 11',
    title: {
      en: 'Money Laundering Offenses Are Cognizable, Non-Compoundable & Non-Bailable',
      bn: 'মানিলন্ডারিং মামলার অপরাধ আমলযোগ্য, অ-আপোষযোগ্য এবং অ-জামিনযোগ্য (ধারা ১১)',
    },
    keywords: [
      'money laundering section 11 cognizable non-bailable non-compoundable', 'aml bail rule bangladesh',
      'মানিলন্ডারিং জামিন ধারা ১১', 'অর্থপাচার মামলা অ-জামিনযোগ্য',
    ],
    plainExplanation: {
      en: 'Declares all offenses under the Money Laundering Prevention Act 2012 to be Cognizable (arrest without Magistrate warrant on FIR/grounds), Non-Compoundable (cannot be privately compromised out of court), and Non-Bailable (bail governed strictly by Section 13 & Special Judge satisfaction).',
      bn: 'ধারা ১১ অনুযায়ী মানিলন্ডারিং আইনের সকল অপরাধ আমলযোগ্য (Cognizable), অ-আপোষযোগ্য (Non-compoundable) এবং অ-জামিনযোগ্য (Non-bailable)।',
    },
    caution: {
      en: 'Section 13 restricts bail unless the Special Judge grants prosecution hearing and finds reasonable grounds to believe the accused is not guilty or satisfies statutory conditions.',
      bn: 'ধারা ১৩ অনুযায়ী প্রসিকিউশনের শুনানির সুযোগ ছাড়া সাধারণত জামিন মঞ্জুর হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'মানিলন্ডারিং আইন ২০১২ ধারা ১১: মানিলন্ডারিং অপরাধ আমলযোগ্য, অ-আপোষযোগ্য ও অ-জামিনযোগ্য।',
      coreRuleEn: 'Money Laundering Act 2012 s.11: All offenses under the Act are cognizable, non-compoundable, and non-bailable.',
      appliesWhen: 'মানিলন্ডারিং মামলা জামিনযোগ্য কিনা বা আপস করা যায় কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ চেক ডিজঅনার মামলা (NI Act ১৩৮ — আপোষযোগ্য ও জামিনযোগ্য)।',
      forum: 'বিশেষ জজ আদালত / হাইকোর্ট বিভাগ',
    },
    relatedProvisions: ['aml-4', 'aml-14'],
  },
  {
    id: 'aml-14',
    actId: 'act_money_laundering_2012',
    categories: ['threats', 'rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 14',
    title: {
      en: 'Court Freezing or Attachment Order on Bank Accounts, Domestic/Foreign or Equivalent Assets',
      bn: 'আদালতের আদেশে ব্যাংক হিসাব ও দেশে-বিদেশে অবস্থিত সম্পত্তি অবরুদ্ধ (Freeze) বা ক্রোক (ধারা ১৪)',
    },
    keywords: [
      'money laundering section 14 freezing attachment bank account equivalent asset', 'court freeze order aml bangladesh',
      'মানিলন্ডারিং ব্যাংক হিসাব ফ্রিজ ধারা ১৪', 'সম্পত্তি অবরুদ্ধকরণ ও ক্রোক আদেশ',
    ],
    plainExplanation: {
      en: 'Empowers the Court on written investigator application to freeze or attach property inside or outside Bangladesh linked to money laundering—and crucially allows freezing EQUAL-VALUE clean assets if the tainted proceeds cannot be traced.',
      bn: 'ধারা ১৪ অনুযায়ী তদন্ত সংস্থার লিখিত আবেদনের ভিত্তিতে আদালত দেশে বা বিদেশে অবস্থিত মানিলন্ডারিং-সংশ্লিষ্ট ব্যাংক হিসাব ও সম্পত্তি অবরুদ্ধ বা ক্রোক করতে পারেন; এবং মূল অপরাধলব্ধ অর্থ চিহ্নিত করা না গেলে অভিযুক্তের অন্য বৈধ সম্পত্তি থেকে সমমূল্যের অর্থ বা সম্পত্তি অবরুদ্ধ করা যায়।',
    },
    caution: {
      en: 'Affected persons/entities may appeal a Section 14 freeze/attachment order to the High Court Division within 30 days under Section 16.',
      bn: 'আদালতের এই অবরুদ্ধ আদেশের বিরুদ্ধে ধারা ১৬ অনুযায়ী ৩০ দিনের মধ্যে হাইকোর্টে আপিল করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'মানিলন্ডারিং আইন ২০১২ ধারা ১৪: তদন্ত সংস্থার আবেদনে আদালত দেশে/বিদেশে সম্পত্তি বা সমমূল্যের বিকল্প সম্পদ অবরুদ্ধ/ক্রোক করতে পারেন।',
      coreRuleEn: 'Money Laundering Act 2012 s.14: Court may freeze/attach domestic or foreign tainted assets, or equivalent-value property if untraceable.',
      appliesWhen: 'মানিলন্ডারিং মামলায় আদালত কীভাবে ব্যাংক অ্যাকাউন্ট বা সম্পত্তি ফ্রিজ করে জানতে চাইলে।',
      doesNotApplyWhen: 'জুয়া আইনের অধীন অ্যাকাউন্ট বন্ধ (জুয়া প্রতিরোধ আইন ২০২৬ ধারা ৩৯)।',
      forum: 'বিশেষ জজ আদালত (আপিল: হাইকোর্ট বিভাগ ধারা ১৬)',
    },
    relatedProvisions: ['aml-16', 'aml-23'],
  },
  {
    id: 'aml-16',
    actId: 'act_money_laundering_2012',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 16',
    title: {
      en: '30-Day Appeal to High Court Division Against Asset Freezing or Attachment Order',
      bn: 'ব্যাংক হিসাব বা সম্পত্তি অবরুদ্ধ/ক্রোক আদেশের বিরুদ্ধে ৩০ দিনের মধ্যে হাইকোর্টে আপিল (ধারা ১৬)',
    },
    keywords: [
      'aml section 16 appeal high court 30 days freeze order', 'unfreeze bank account high court appeal',
      'হিসাব ফ্রিজ হলে ৩০ দিনে হাইকোর্টে আপিল', 'মানিলন্ডারিং আইন ধারা ১৬',
    ],
    plainExplanation: {
      en: 'Grants any aggrieved person or entity 30 DAYS to appeal to the High Court Division against a Court asset-freezing or attachment order under s.14 (however, the freeze stays active during appeal unless the High Court orders otherwise).',
      bn: 'ধারা ১৬ অনুযায়ী ধারা ১৪-এর অধীন সম্পত্তি বা ব্যাংক হিসাব অবরুদ্ধ/ক্রোকের আদেশ হলে সংক্ষুব্ধ ব্যক্তি বা প্রতিষ্ঠান ৩০ দিনের মধ্যে হাইকোর্ট বিভাগে আপিল করতে পারবেন (হাইকোর্ট ভিন্ন আদেশ না দেওয়া পর্যন্ত অবরুদ্ধ আদেশ বহাল থাকবে)।',
    },
    caution: {
      en: 'Bona fide third parties claiming legitimate ownership must prove lawful source and absence of notice under s.15/18.',
      bn: 'নিরপরাধ তৃতীয় পক্ষকে বৈধ মালিকানা ও বৈধ আয়ের উৎস প্রমাণ করে সম্পত্তি ফেরতের আবেদন করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'মানিলন্ডারিং আইন ২০১২ ধারা ১৬: সম্পত্তি বা ব্যাংক হিসাব অবরুদ্ধ/ক্রোক আদেশের বিরুদ্ধে ৩০ দিনের মধ্যে হাইকোর্ট বিভাগে আপিল করা যায়।',
      coreRuleEn: 'Money Laundering Act 2012 s.16: Aggrieved persons/entities may appeal Section 14 freeze/attachment orders to the High Court within 30 days.',
      appliesWhen: 'মানিলন্ডারিংয়ে ব্যাংক অ্যাকাউন্ট বা সম্পত্তি ফ্রিজ হলে কীভাবে ও কত দিনে হাইকোর্টে আপিল করা যায় জানতে চাইলে।',
      doesNotApplyWhen: 'দুদক আইনের সম্পদ বিবরণী বা ভ্যাট/কাস্টমস আপিল।',
      forum: 'বাংলাদেশ সুপ্রীম কোর্ট (হাইকোর্ট বিভাগ)',
    },
    relatedProvisions: ['aml-14', 'aml-23'],
  },
  {
    id: 'aml-23',
    actId: 'act_money_laundering_2012',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 23',
    title: {
      en: 'BFIU Powers: Suspicious Transaction Review & Administrative Bank Account Suspension (30d+)',
      bn: 'বিএফআইইউ (BFIU)-এর ক্ষমতা: সন্দেহজনক লেনদেন তদন্ত ও প্রাথমিকভাবে ৩০ দিনের জন্য ব্যাংক হিসাব স্থগিত (২৩)',
    },
    keywords: [
      'bfiu power suspend bank account 30 days aml 23', 'suspicious transaction report str bangladesh bank',
      'বিএফআইইউ ব্যাংক হিসাব স্থগিত ধারা ২৩', 'সন্দেহজনক লেনদেন বিএফআইইউ',
    ],
    plainExplanation: {
      en: 'Defines Bangladesh Financial Intelligence Unit (BFIU) powers to collect and analyze Cash/Suspicious Transaction Reports (CTR/STR) from banks/MFS/reporting agencies, pass intelligence to investigators, AND issue temporary administrative suspension orders freezing suspicious accounts (initially 30 days, extendable by statutory blocks up to max statutory limits).',
      bn: 'ধারা ২৩ অনুযায়ী বাংলাদেশ ফাইন্যান্সিয়াল ইন্টেলিজেন্স ইউনিট (BFIU) ব্যাংক ও আর্থিক প্রতিষ্ঠান থেকে নগদ ও সন্দেহজনক লেনদেনের তথ্য সংগ্রহ-বিশ্লেষণ, তদন্ত সংস্থাকে তথ্য সরবরাহ এবং সন্দেহজনক ব্যাংক বা আর্থিক হিসাব সাময়িকভাবে স্থগিত (প্রাথমিকভাবে ৩০ দিন ও নির্ধারিত মেয়াদে বর্ধনযোগ্য) করার নির্দেশ দিতে পারে।',
    },
    caution: {
      en: 'If BFIU freezes an account administratively under s.23, clarify whether an extension or Court s.14 order followed and engage your bank/BFIU compliance channel.',
      bn: 'BFIU সাময়িকভাবে হিসাব স্থগিত করলে কী কারণে ও কত দিনের জন্য করা হয়েছে তা ব্যাংকের মাধ্যমে যাচাই করুন।',
    },
    modelDigest: {
      coreRuleBn: 'মানিলন্ডারিং আইন ২০১২ ধারা ২৩: বিএফআইইউ (BFIU) সন্দেহজনক লেনদেন পর্যালোচনা করে সাময়িকভাবে ব্যাংক হিসাব স্থগিতের আদেশ ও তদন্ত সংস্থাকে তথ্য দিতে পারে।',
      coreRuleEn: 'Money Laundering Act 2012 s.23: Empowers BFIU to review CTR/STRs, share intelligence, and temporarily suspend suspicious bank accounts.',
      appliesWhen: 'BFIU-এর নির্দেশে ব্যাংক অ্যাকাউন্ট সাময়িকভাবে স্থগিত বা হোল্ড হলে তার আইনি ভিত্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'আদালতের চূড়ান্ত ক্রোক/বাজেয়াপ্ত আদেশ (ধারা ১৪ ও ১৭)।',
      forum: 'বাংলাদেশ ফাইন্যান্সিয়াল ইন্টেলিজেন্স ইউনিট (BFIU / বাংলাদেশ ব্যাংক)',
    },
    relatedProvisions: ['aml-14', 'aml-16'],
  },

  // 5. FERA 1947
  {
    id: 'fera-4',
    actId: 'act_fera_1947',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 4',
    title: {
      en: 'Ban on Buying/Selling Foreign Currency Outside Authorised Dealers & Official Exchange Rates',
      bn: 'বাংলাদেশ ব্যাংকের অনুমোদিত ডিলার ছাড়া ডলার/বৈদেশিক মুদ্রা কেনাবেচা নিষিদ্ধ (FERA ৪)',
    },
    keywords: [
      'fera 1947 section 4 foreign currency dealing authorised dealer', 'illegal dollar buy sell bangladesh bank',
      'অনুমোদিত ডিলার ছাড়া ডলার কেনাবেচা নিষিদ্ধ', 'বৈদেশিক মুদ্রা আইন ধারা ৪',
    ],
    plainExplanation: {
      en: 'Prohibits any person in Bangladesh (other than Bangladesh Bank-licensed Authorised Dealers / Money Changers within authorization) from buying, selling, borrowing, or exchanging foreign currency, or converting BDT at unauthorized black-market rates.',
      bn: 'বৈদেশিক মুদ্রা নিয়ন্ত্রণ আইন ১৯৪৭-এর ধারা ৪ অনুযায়ী বাংলাদেশ ব্যাংকের পূর্বানুমতি ও অনুমোদিত ডিলার/মানি চেঞ্জার ব্যতীত কোনো ব্যক্তির খোলাবাজারে বা বেআইনিভাবে বৈদেশিক মুদ্রা (ডলার, ইউরো, রিয়াল ইত্যাদি) ক্রয়-বিক্রয় বা বিনিময় করা নিষিদ্ধ।',
    },
    caution: {
      en: 'Travelers should always exchange currency through scheduled bank Authorised Dealers or licensed Money Changers with valid encashment/passport endorsement receipts.',
      bn: 'বিদেশ ভ্রমণ বা টাকা ভাঙাতে সর্বদা অনুমোদিত ব্যাংক বা লাইসেন্সপ্রাপ্ত মানি চেঞ্জার থেকে রশিদসহ লেনদেন করুন।',
    },
    modelDigest: {
      coreRuleBn: 'FERA আইন ১৯৪৭ ধারা ৪: অনুমোদিত ডিলার বা বাংলাদেশ ব্যাংকের অনুমতি ছাড়া বৈদেশিক মুদ্রা কেনাবেচা ও অবৈধ রেটে বিনিময় নিষিদ্ধ।',
      coreRuleEn: 'FERA 1947 s.4: Prohibits buying/selling/exchanging foreign currency or unofficial-rate conversion outside Authorised Dealers without Bangladesh Bank permission.',
      appliesWhen: 'অনলাইনে বা খোলাবাজারে ডলার/বিদেশি মুদ্রা কেনাবেচা বৈধ কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যাংকের মাধ্যমে বৈধ রেমিট্যান্স বা অনুমোদিত কার্ড/এলসি লেনদেন।',
      forum: 'বাংলাদেশ ব্যাংক / স্পেশাল ট্রাইব্যুনাল (ধারা ২৩ক)',
    },
    relatedProvisions: ['fera-5', 'fera-23'],
  },
  {
    id: 'fera-5',
    actId: 'act_fera_1947',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 5',
    title: {
      en: 'Prohibition on Hundi & Unauthorized Payments to or for Persons Outside Bangladesh',
      bn: 'হুন্ডি ও অনুমোদনহীন বিদেশি পেমেন্ট/অর্থ স্থানান্তর নিষিদ্ধ (FERA ৫)',
    },
    keywords: [
      'fera 1947 section 5 hundi illegal remittance payments outside bangladesh', 'ban hundi bangladesh law',
      'হুন্ডি নিষিদ্ধ আইন ধারা ৫', 'অবৈধভাবে বিদেশে টাকা পাঠানো FERA ৫',
    ],
    plainExplanation: {
      en: 'Strictly prohibits making any payment to, or to the credit of, or by order of any person resident outside Bangladesh—effectively outlaws informal HUNDI / HAWALA money-transfer networks bypassing official banking channels.',
      bn: 'ধারা ৫ অনুযায়ী বাংলাদেশ ব্যাংকের অনুমতি বা বৈধ ব্যাংকিং চ্যানেল ছাড়া বাংলাদেশের বাইরে অবস্থানকারী কারো নামে বা নির্দেশে কোনো পেমেন্ট করা, ঋণ সৃষ্টি বা স্থানান্তর করা—অর্থাৎ হুন্ডি/হাওয়ালা পদ্ধতিতে টাকা পাঠানো বা আনা সম্পূর্ণ নিষিদ্ধ।',
    },
    caution: {
      en: 'Using hundi exposes both sender and local intermediary to up to 7 years imprisonment under FERA s.23 and Money Laundering charges under AML s.4.',
      bn: 'হুন্ডির মাধ্যমে টাকা লেনদেন করলে FERA ধারা ২৩ অনুযায়ী ৭ বছর পর্যন্ত জেলের পাশাপাশি মানিলন্ডারিং মামলাও হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'FERA আইন ১৯৪৭ ধারা ৫: বাংলাদেশ ব্যাংকের অনুমতি বা বৈধ ব্যাংকিং চ্যানেল ছাড়া বিদেশে বা বিদেশস্থ ব্যক্তির পক্ষে পেমেন্ট (হুন্ডি) নিষিদ্ধ।',
      coreRuleEn: 'FERA 1947 s.5: Prohibits making payments/credits to or on behalf of persons outside Bangladesh without Bangladesh Bank exemption (outlaws hundi).',
      appliesWhen: 'হুন্ডির মাধ্যমে দেশে টাকা পাঠানো বা বিদেশে অর্থ পাঠানোর আইনি ঝুঁকি জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ ব্যাংকিং চ্যানেল বা অনুমোদিত মোবাইল ফিন্যান্সিয়াল সার্ভিসে রেমিট্যান্স গ্রহণ।',
      forum: 'বাংলাদেশ ব্যাংক / BFIU / স্পেশাল ট্রাইব্যুনাল',
    },
    relatedProvisions: ['fera-4', 'fera-23', 'aml-4'],
  },
  {
    id: 'fera-8',
    actId: 'act_fera_1947',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 8',
    title: {
      en: 'Cross-Border Restrictions on Bringing or Sending Gold, Silver & Currency Notes',
      bn: 'স্বর্ণ, রুপা ও দেশি/বিদেশি মুদ্রা বাংলাদেশে আনা-নেওয়ার ওপর বিধিনিষেধ (FERA ৮)',
    },
    keywords: [
      'fera 1947 section 8 gold silver currency import export airport bangladesh', 'cash carry limit airport',
      'বিমানবন্দরে স্বর্ণ ও বৈদেশিক মুদ্রা সীমা FERA ৮', 'বৈদেশিক মুদ্রা আইন ধারা ৮',
    ],
    plainExplanation: {
      en: 'Empowers the Government/Bangladesh Bank via Gazette notifications to prohibit or limit bringing/taking currency notes, coins, gold, or silver bullion into or out of Bangladesh without Bangladesh Bank permission and Customs declaration.',
      bn: 'ধারা ৮ অনুযায়ী বাংলাদেশ ব্যাংকের সাধারণ বা বিশেষ অনুমতি ও সরকারি প্রজ্ঞাপনের সীমা মেনে না চললে নির্ধারিত সীমার অতিরিক্ত স্বর্ণ, রৌপ্য বা দেশি/বিদেশি নগদ মুদ্রা বাংলাদেশে আনা বা বিদেশে নিয়ে যাওয়া নিষিদ্ধ।',
    },
    caution: {
      en: 'Always declare foreign currency cash/gold above Bangladesh Bank’s prevailing FMJ declaration threshold at airport Customs.',
      bn: 'বিমানবন্দরে নির্ধারিত সীমার বেশি বৈদেশিক মুদ্রা বা স্বর্ণ থাকলে অবশ্যই কাস্টমস (FMJ ফরম) ঘোষণা দিন।',
    },
    modelDigest: {
      coreRuleBn: 'FERA আইন ১৯৪৭ ধারা ৮: বাংলাদেশ ব্যাংকের অনুমতি ও প্রজ্ঞাপিত সীমা ছাড়া অতিরিক্ত স্বর্ণ, রুপা বা নগদ মুদ্রা সীমান্ত পারাপার নিষিদ্ধ।',
      coreRuleEn: 'FERA 1947 s.8: Regulates and restricts bringing/sending currency notes, coins, gold, and silver into or out of Bangladesh.',
      appliesWhen: 'বিমানবন্দর দিয়ে কত ডলার বা স্বর্ণ বৈধভাবে বহন করা যায় ও ঘোষণা দেওয়ার নিয়ম জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ পোশাক/ব্যবহার্য ব্যাগেজ (কাস্টমস আইন ধারা ১৫৪ ও ১৫৬)।',
      forum: 'বাংলাদেশ ব্যাংক / বিমানবন্দর কাস্টমস',
    },
    relatedProvisions: ['customs-154', 'fera-23'],
  },
  {
    id: 'fera-23',
    actId: 'act_fera_1947',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 23',
    title: {
      en: 'Penalties Under FERA: Tribunal Trial, Up to 7 Years Jail, Fine & Currency/Gold Confiscation',
      bn: 'বৈদেশিক মুদ্রা আইন লঙ্ঘনে ৭ বছর পর্যন্ত কারাদণ্ড, অর্থদণ্ড ও মুদ্রা/স্বর্ণ বাজেয়াপ্তি (FERA ২৩)',
    },
    keywords: [
      'fera 1947 section 23 penalty 7 years jail confiscation tribunal', 'foreign exchange violation punishment bangladesh',
      'বৈদেশিক মুদ্রা আইনের শাস্তি ৭ বছর FERA ২৩', 'হুন্ডি ও ডলার পাচারের শাস্তি',
    ],
    plainExplanation: {
      en: 'Prescribes that anyone violating or abetting FERA provisions/Bangladesh Bank directions shall be tried by a Tribunal under s.23A and punished with up to 7 YEARS imprisonment, OR fine, OR both, plus confiscation of all involved currency, gold, silver, or securities.',
      bn: 'ধারা ২৩ অনুযায়ী বৈদেশিক মুদ্রা নিয়ন্ত্রণ আইন বা বাংলাদেশ ব্যাংকের নির্দেশনা ভঙ্গ বা সহায়তা করলে ধারা ২৩ক অনুযায়ী গঠিত ট্রাইব্যুনালে বিচার হবে এবং অনধিক ৭ বছর কারাদণ্ড অথবা অর্থদণ্ড অথবা উভয় দণ্ডের পাশাপাশি সংশ্লিষ্ট মুদ্রা, স্বর্ণ বা সম্পদ বাজেয়াপ্ত হতে পারে।',
    },
    caution: {
      en: 'Confiscation under s.23 is in addition to criminal imprisonment/fine.',
      bn: 'কারাদণ্ড ও জরিমানার অতিরিক্ত হিসেবেই জব্দকৃত ডলার বা স্বর্ণ বাজেয়াপ্ত হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'FERA আইন ১৯৪৭ ধারা ২৩: হুন্ডি বা বৈদেশিক মুদ্রা আইন লঙ্ঘনের বিচার ট্রাইব্যুনালে হবে এবং শাস্তি অনধিক ৭ বছর কারাদণ্ড, জরিমানা ও মুদ্রা/স্বর্ণ বাজেয়াপ্তি।',
      coreRuleEn: 'FERA 1947 s.23: Violating or abetting FERA violations is tried by Tribunal carrying up to 7 yrs jail, fine, and confiscation.',
      appliesWhen: 'অবৈধ ডলার ব্যবসা বা হুন্ডির অপরাধের শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ ব্যাংক বা অনলাইন প্রতারণা (দণ্ডবিধি ৪২০ ও সাইবার আইন ২২)।',
      forum: 'স্পেশাল ট্রাইব্যুনাল (ধারা ২৩ক) / বাংলাদেশ ব্যাংক',
    },
    relatedProvisions: ['fera-4', 'fera-5', 'aml-4'],
  },

  // 6. Cooperative Societies Act, 2001
  {
    id: 'coop-10',
    actId: 'act_cooperative_2001',
    categories: ['consumer', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 10',
    title: {
      en: 'Cooperative Society Registration Within 60 Days (or Written Rejection Within 30 Days)',
      bn: 'সমবায় সমিতির নিবন্ধন আবেদন ৬০ দিনে নিষ্পত্তি বা ৩০ দিনে লিখিত কারণ জানানোর বাধ্যবাধকতা (ধারা ১০)',
    },
    keywords: [
      'cooperative society registration bangladesh 60 days section 10', 'samabay samity registration',
      'সমবায় সমিতি নিবন্ধন আইন ধারা ১০', 'সমিতি রেজিস্ট্রেশন ৬০ দিন',
    ],
    plainExplanation: {
      en: 'Sets statutory procedure & deadlines for registering a Cooperative Society (housing, savings, multipurpose): Registrar must ask for any missing info within 30 days, and either grant registration within 60 days or issue written reasons for refusal within 30 days.',
      bn: 'সমবায় সমিতি আইন ২০০১-এর ধারা ১০ অনুযায়ী নির্ধারিত ফি ও প্রস্তাবিত উপ-আইনের ৩ কপিসহ আবেদন করলে নিবন্ধক ৩০ দিনের মধ্যে অতিরিক্ত তথ্য চাইতে পারেন এবং ৬০ দিনের মধ্যে নিবন্ধন সনদ ইস্যু করবেন (অথবা নামঞ্জুর হলে ৩০ দিনের মধ্যে লিখিত কারণ জানাতে বাধ্য)।',
    },
    caution: {
      en: 'Using the word "সমবায় / Cooperative" without registration under this Act violates Section 9.',
      bn: 'নিবন্ধন না নিয়ে কোনো সংগঠন নিজেদের নামের সাথে "সমবায়" শব্দ ব্যবহার করলে তা ধারা ৯ অনুযায়ী নিষিদ্ধ।',
    },
    modelDigest: {
      coreRuleBn: 'সমবায় সমিতি আইন ২০০১ ধারা ১০: আবেদন পাওয়ার ৬০ দিনের মধ্যে নিবন্ধন সনদ প্রদান অথবা ৩০ দিনের মধ্যে নামঞ্জুরের লিখিত কারণ জানাতে হবে।',
      coreRuleEn: 'Cooperative Societies Act 2001 s.10: Registrar must decide cooperative registration within 60 days or give written refusal grounds within 30 days.',
      appliesWhen: 'সমবায় সমিতি রেজিস্ট্রেশন করতে কত দিন লাগে ও কী লাগে জানতে চাইলে।',
      doesNotApplyWhen: 'কোম্পানি বা এনজিও/ট্রাস্ট নিবন্ধন (কোম্পানি আইন বা সোসাইটিজ রেজিস্ট্রেশন অ্যাক্ট)।',
      forum: 'জেলা/উপজেলা সমবায় কর্মকর্তা (সমবায় অধিদপ্তর)',
    },
    relatedProvisions: ['coop-23a', 'coop-23b', 'coop-49'],
  },
  {
    id: 'coop-23a',
    actId: 'act_cooperative_2001',
    categories: ['consumer', 'rights'],
    primaryCategory: 'consumer',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 23A',
    title: {
      en: 'Strict Ban on Cooperative Society Branch Offices & Using Word "Bank" in Name',
      bn: 'সমবায় সমিতির শাখা অফিস খোলা এবং নামের সাথে "ব্যাংক" শব্দ ব্যবহার সম্পূর্ণ নিষিদ্ধ (ধারা ২৩ক)',
    },
    keywords: [
      'cooperative ban branch office word bank section 23a', 'fake cooperative bank bangladesh',
      'সমবায় সমিতির শাখা অফিস নিষিদ্ধ', 'সমিতির নামে ব্যাংক ব্যবহার নিষিদ্ধ ২৩ক',
    ],
    plainExplanation: {
      en: 'Prohibits any registered cooperative society from opening branch offices AND prohibits primary/central/national cooperatives (except statutory Co-op Land/Central Co-op Banks) from using the word "Bank" in their name.',
      bn: 'ধারা ২৩ক অনুযায়ী কোনো সমবায় সমিতি কোনো শাখা অফিস খুলতে পারবে না এবং সংবিধিবদ্ধ সমবায় ব্যাংক ব্যতীত কোনো প্রাথমিক, কেন্দ্রীয় বা জাতীয় সমবায় সমিতি তাদের নামের সাথে "ব্যাংক" শব্দ ব্যবহার করতে পারবে না।',
    },
    caution: {
      en: 'Always verify whether a multi-branch "Cooperative Bank" taking public deposits is actually licensed by Bangladesh Bank.',
      bn: 'পাড়া-মহল্লায় একাধিক শাখা খুলে "ব্যাংক" নামে আমানত সংগ্রহকারী সমবায় সমিতিগুলো প্রায়শই অবৈধ—ডিপোজিট দেওয়ার আগে অবশ্যই যাচাই করুন।',
    },
    modelDigest: {
      coreRuleBn: 'সমবায় সমিতি আইন ২০০১ ধারা ২৩ক: সমবায় সমিতি শাখা অফিস খুলতে ও নামের সাথে "ব্যাংক" শব্দ ব্যবহার করতে পারবে না।',
      coreRuleEn: 'Cooperative Societies Act 2001 s.23A: Prohibits cooperatives from opening branches or using "Bank" in their name (barring statutory coop banks).',
      appliesWhen: 'কোনো সমবায় সমিতি শাখা খুলে বা "ব্যাংক" নাম দিয়ে টাকা তুলতে পারে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'বাংলাদেশ ব্যাংকের লাইসেন্সপ্রাপ্ত তফসিলি বাণিজ্যিক ব্যাংক (ব্যাংক কোম্পানি আইন ১৯৯১)।',
      forum: 'সমবায় অধিদপ্তর / বাংলাদেশ ব্যাংক',
    },
    relatedProvisions: ['coop-23b', 'coop-49'],
  },
  {
    id: 'coop-23b',
    actId: 'act_cooperative_2001',
    categories: ['consumer', 'threats'],
    primaryCategory: 'consumer',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 23B',
    title: {
      en: 'Illegal Banking by Cooperative Without Bangladesh Bank Approval (Up to 7 Yrs / Min 10 Lakh BDT)',
      bn: 'বাংলাদেশ ব্যাংকের অনুমতি ছাড়া সমবায় সমিতির ব্যাংকিং ব্যবসায় ৭ বছর জেল বা ন্যূনতম ১০ লক্ষ টাকা জরিমানা (২৩খ)',
    },
    keywords: [
      'cooperative illegal banking bangladesh bank approval 23b', '7 years jail 10 lakh fine samity fraud',
      'সমিতি ব্যাংকিং ব্যবসা শাস্তি ২৩খ', 'সমবায় প্রতারণা ৭ বছর জেল ১০ লক্ষ টাকা',
    ],
    plainExplanation: {
      en: 'Strictly forbids any cooperative society from carrying on banking business without prior approval of Bangladesh Bank; violation carries imprisonment up to 7 YEARS, OR fine not less than 10 lakh BDT, OR both.',
      bn: 'ধারা ২৩খ অনুযায়ী কোনো সমবায় সমিতি বাংলাদেশ ব্যাংকের পূর্বানুমোদন ছাড়া ব্যাংকিং ব্যবসা পরিচালনা করলে অনধিক ৭ বছর কারাদণ্ড অথবা অন্যূন ১০ লক্ষ টাকা অর্থদণ্ড অথবা উভয় দণ্ডে দণ্ডনীয় হবে।',
    },
    caution: {
      en: 'If a local savings cooperative embezzles/disappears with member deposits, also check Penal Code s.406/420 alongside Registrar inquiry under s.49.',
      bn: 'সমিতি টাকা নিয়ে উধাও হলে নিবন্ধকের তদন্তের (ধারা ৪৯) পাশাপাশি প্রতারণা ও বিশ্বাসভঙ্গের (দণ্ডবিধি ৪০৬/৪২০) ফৌজদারি মামলাও করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সমবায় সমিতি আইন ২০০১ ধারা ২৩খ: বাংলাদেশ ব্যাংকের অনুমতি ছাড়া ব্যাংকিং ব্যবসা করলে অনধিক ৭ বছর কারাদণ্ড বা ন্যূনতম ১০ লক্ষ টাকা অর্থদণ্ড হবে।',
      coreRuleEn: 'Cooperative Societies Act 2001 s.23B: Cooperative banking without Bangladesh Bank approval draws up to 7 yrs jail or min 10 lakh BDT fine.',
      appliesWhen: 'কোনো সঞ্চয় বা সমবায় সমিতি অবৈধ ব্যাংকিং করে মানুষের টাকা আত্মসাৎ করলে কী শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'MRA-লাইসেন্সপ্রাপ্ত ক্ষুদ্রঋণ সংস্থা (মাইক্রোক্রেডিট রেগুলেটরি অথরিটি আইন ২০০৬)।',
      forum: 'বাংলাদেশ ব্যাংক / সমবায় অধিদপ্তর / ফৌজদারি আদালত',
    },
    relatedProvisions: ['coop-23a', 'coop-49', 'penal-406'],
  },
  {
    id: 'coop-49',
    actId: 'act_cooperative_2001',
    categories: ['rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 49',
    title: {
      en: 'Member-Triggered Registrar Inquiry Into Cooperative Mismanagement (10% Members or 1/3 Committee)',
      bn: 'সমিতির ১০% সদস্য বা ১/৩ পরিচালকের আবেদনে সমবায় নিবন্ধকের তদন্তের বিধান (ধারা ৪৯)',
    },
    keywords: [
      'cooperative inquiry 10 percent members registrar section 49', 'housing society corruption complaint',
      'সমিতির দুর্নীতি তদন্ত ১০% সদস্য ধারা ৪৯', 'ফ্ল্যাট মালিক সমবায় সমিতি তদন্ত',
    ],
    plainExplanation: {
      en: 'Gives cooperative members a direct administrative weapon against corrupt committees: the Registrar can hold a formal inquiry upon application by just 10% of total members, OR 1/3rd of the management committee, OR a lending institution/audit report.',
      bn: 'ধারা ৪৯ অনুযায়ী কোনো সমবায় সমিতির ব্যবস্থাপনা কমিটির বিরুদ্ধে অনিয়ম/দুর্নীতির অভিযোগ থাকলে মোট সদস্যের মাত্র ১০% বা ব্যবস্থাপনা কমিটির ১/৩ অংশ সদস্য লিখিত আবেদন করলে (বা ঋণদাতা/অডিট রিপোর্টের ভিত্তিতে) নিবন্ধক তদন্ত কমিটি গঠন করে তদন্ত করতে পারেন।',
    },
    caution: {
      en: 'Under Section 22, proved irregularities empower the Registrar to dissolve the managing committee and expel guilty members.',
      bn: 'তদন্তে অনিয়ম প্রমাণিত হলে নিবন্ধক ধারা ২২ অনুযায়ী ব্যবস্থাপনা কমিটি ভেঙে দিতে ও দোষী সদস্যকে বহিষ্কার করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'সমবায় সমিতি আইন ২০০১ ধারা ৪৯: মোট সদস্যের ১০% বা কমিটির ১/৩ অংশ আবেদন করলে সমবায় নিবন্ধক সমিতির দুর্নীতির তদন্ত করতে পারবেন।',
      coreRuleEn: 'Cooperative Societies Act 2001 s.49: Registrar may investigate a cooperative society upon petition by 10% members or 1/3 committee.',
      appliesWhen: 'হাউজিং বা সঞ্চয় সমবায় সমিতির কমিটি টাকা আত্মসাৎ বা অনিয়ম করলে সদস্যরা কীভাবে তদন্ত চাইবে জানতে চাইলে।',
      doesNotApplyWhen: 'কোম্পানি আইন ১৯৯৪-এর অধীন শেয়ারহোল্ডার বিরোধ (হাইকোর্ট ধারা ২৩৩)।',
      forum: 'জেলা সমবায় কর্মকর্তা / সমবায় অধিদপ্তর নিবন্ধক',
    },
    relatedProvisions: ['coop-52', 'coop-23b'],
  },
  {
    id: 'coop-52',
    actId: 'act_cooperative_2001',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 52',
    title: {
      en: 'Statutory Arbitration Bar on Civil Suits & 30-Day District Judge Legal Review',
      bn: 'সমবায় বিরোধ নিষ্পত্তিতে সাধারণ দেওয়ানি আদালতে বাধা ও ৩০ দিনে জেলা জজের নিকট আবেদন (ধারা ৫২)',
    },
    keywords: [
      'cooperative dispute section 52 bar civil suit 30 days district judge', 'samabay dispute resolution',
      'সমবায় বিরোধ দেওয়ানি মামলা বাধা ধারা ৫২', 'সমিতির বিরোধ জেলা জজ ৩০ দিন',
    ],
    plainExplanation: {
      en: 'Explains forum finality in internal cooperative/housing society disputes: disputes go first to statutory Registrar arbitration & appeal (s.50); thereafter, ONLY if a manifest error of law causes failure of justice can a party apply to the District Judge within 30 days—ordinary civil suits on cooperative internal disputes are barred.',
      bn: 'ধারা ৫২ অনুযায়ী সমবায় সমিতির অভ্যন্তরীণ বা সদস্যদের বিরোধ প্রথমে ধারা ৫০ অনুযায়ী নিবন্ধকের সালিস ও আপিলে নিষ্পত্তি হয়; সেই সিদ্ধান্তে সুস্পষ্ট আইনগত ভুল থেকে থাকলে সংক্ষুব্ধ পক্ষ ৩০ দিনের মধ্যে জেলা জজের কাছে আবেদন করতে পারবেন—অন্যথায় সাধারণ দেওয়ানি আদালত এ বিরোধ গ্রহণ করবে না।',
    },
    caution: {
      en: 'Do not file an ordinary civil suit over internal cooperative membership/election/allotment disputes before exhausting Section 50/52.',
      bn: 'সমবায়ের অভ্যন্তরীণ বিরোধ সরাসরি সহকারী জজ আদালতে না করে ধারা ৫০ অনুযায়ী সমবায় নিবন্ধকের নিকট দায়ের করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'সমবায় সমিতি আইন ২০০১ ধারা ৫২: সমবায় বিরোধ ধারা ৫০-এ নিষ্পত্তি হয় এবং আইনগত ভুলে ৩০ দিনে জেলা জজে যাওয়া যায়—সরাসরি দেওয়ানি মামলায় বাধা আছে।',
      coreRuleEn: 'Cooperative Societies Act 2001 s.52: Bars ordinary civil suits on internal coop disputes, allowing only 30-day District Judge review on manifest error of law.',
      appliesWhen: 'সমবায় বা হাউজিং সমিতির সদস্যপদ বা অর্থ/প্লট বিরোধ কোন আদালতে ও কীভাবে করতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ ফ্ল্যাট-ডেভেলপার বিরোধ (রিয়েল এস্টেট আইন ২০১০ ও সালিস আইন)।',
      forum: 'সমবায় নিবন্ধকের সালিস (ধারা ৫০) -> জেলা জজ (ধারা ৫২)',
    },
    relatedProvisions: ['coop-49', 'coop-86'],
  },
  {
    id: 'coop-86',
    actId: 'act_cooperative_2001',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 86',
    title: {
      en: 'Cooperative Act Offenses Require Written Complaint of Registrar (Non-Cognizable)',
      bn: 'সমবায় আইনের অপরাধসমূহ অ-আমলযোগ্য এবং নিবন্ধকের লিখিত অভিযোগ ছাড়া বিচার শুরু হয় না (ধারা ৮৬)',
    },
    keywords: [
      'cooperative act section 86 registrar complaint non-cognizable', 'samabay criminal prosecution',
      'সমবায় অপরাধ বিচার নিবন্ধকের অভিযোগ ধারা ৮৬', 'সমবায় আইন ৮৬',
    ],
    plainExplanation: {
      en: 'Clarifies criminal procedure under the Cooperative Societies Act: statutory offenses under the Act are non-cognizable, and courts take cognizance ONLY on a written complaint by the Registrar or authorized officer (whereas ordinary Penal Code cheating/embezzlement can still be pursued via police/CR case).',
      bn: 'ধারা ৮৬ অনুযায়ী সমবায় আইনের অধীন দণ্ডনীয় অপরাধসমূহ অ-আমলযোগ্য (Non-Cognizable) এবং নিবন্ধক বা তাঁর ক্ষমতাপ্রাপ্ত কর্মকর্তার লিখিত অভিযোগ ছাড়া আদালত এই আইনের অপরাধ বিচারের জন্য গ্রহণ করবে না।',
    },
    caution: {
      en: 'For ordinary criminal breach of trust/cheating (Penal Code s.406/420), victims can file directly with Police/Magistrate without waiting for the Registrar.',
      bn: 'যদি সমবায় সমিতির কর্মকর্তা টাকা আত্মসাৎ করে প্রতারণা করেন, তবে দণ্ডবিধি ৪০৬/৪২০ ধারায় সরাসরি থানা বা ম্যাজিস্ট্রেট কোর্টে মামলা করার পথ খোলা থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'সমবায় সমিতি আইন ২০০১ ধারা ৮৬: এই আইনের অপরাধ অ-আমলযোগ্য এবং নিবন্ধকের লিখিত অভিযোগেই কেবল আদালত বিচারে নেয়।',
      coreRuleEn: 'Cooperative Societies Act 2001 s.86: Offenses under this Act are non-cognizable and require Registrar’s written complaint.',
      appliesWhen: 'সমবায় আইনে শাস্তিমূলক মামলা করতে সমবায় নিবন্ধকের অভিযোগ লাগে কিনা জানতে চাইলে।',
      doesNotApplyWhen: 'দণ্ডবিধির ধারা ৪০৬/৪২০ অনুযায়ী বিশ্বাসভঙ্গ বা প্রতারণার মামলা।',
      forum: 'ম্যাজিস্ট্রেট আদালত (নিবন্ধকের অভিযোগে)',
    },
    relatedProvisions: ['coop-23b', 'penal-406'],
  },

  // 7. Dhaka Metropolitan Police Ordinance, 1976
  {
    id: 'dmp-16',
    actId: 'act_dmp_1976',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 16',
    title: {
      en: 'Statutory Duty of Dhaka Police: Protect Helpless, Provide Medical Help, Food & Courteous Search',
      bn: 'গ্রেপ্তার ও আহত ব্যক্তির চিকিৎসা, খাদ্য-আশ্রয় ও ভদ্র আচরণ পুলিশের আইনি দায়িত্ব (DMP ১৬)',
    },
    keywords: [
      'dmp ordinance section 16 police duty custody medical food search courtesy', 'dhaka police behaviour',
      'ডিএমপি ধারা ১৬ পুলিশের দায়িত্ব', 'আটক ব্যক্তির প্রতি পুলিশের আচরণ',
    ],
    plainExplanation: {
      en: 'Legally binds every Dhaka Metropolitan Police officer to assist helpless/disabled citizens, procure prompt medical help for wounded/sick arrestees, provide proper sustenance & shelter in custody, and refrain from needless rudeness during searches.',
      bn: 'ডিএমপি অধ্যাদেশ ১৯৭৬-এর ধারা ১৬ অনুযায়ী পুলিশের প্রতিটি সদস্য অসহায়/প্রতিবন্ধী নাগরিককে সহায়তা, আটক বা আহত/অসুস্থ ব্যক্তিকে দ্রুত চিকিৎসার ব্যবস্থা, হেফাজতে যথাযথ খাদ্য ও আশ্রয়ের ব্যবস্থা এবং তল্লাশির সময় অকারণ রূঢ় আচরণ ও হয়রানি থেকে বিরত থাকতে আইনত বাধ্য।',
    },
    caution: {
      en: 'Custodial mistreatment or extortion violates BOTH DMP s.16 and the Torture & Custodial Death Prevention Act 2013.',
      bn: 'হেফাজতে নির্যাতন করলে নির্যাতন ও হেফাজতে মৃত্যু নিবারণ আইন ২০১৩ অনুযায়ী গুরুতর দণ্ড প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ডিএমপি অধ্যাদেশ ১৯৭৬ ধারা ১৬: আটক ব্যক্তির চিকিৎসা ও খাদ্য-আশ্রয় নিশ্চিত করা এবং তল্লাশিতে হয়রানি না করা ঢাকা পুলিশের বাধ্যতামূলক কর্তব্য।',
      coreRuleEn: 'DMP Ordinance 1976 s.16: Police must provide medical aid/food/shelter to arrestees and avoid needless rudeness or harassment during searches.',
      appliesWhen: 'ঢাকা মহানগরীতে তল্লাশি বা আটকের সময় পুলিশের আইনগত আচরণবিধি কী জানতে চাইলে।',
      doesNotApplyWhen: 'মেট্রোপলিটন এলাকার বাইরে জেলা পুলিশের সাধারণ কার্যক্রম (পুলিশ আইন ১৮৬১ ও CrPC)।',
      forum: 'ডিএমপি কমিশনার / সিনিয়র পুলিশ কর্মকর্তা / জাতীয় মানবাধিকার কমিশন',
    },
    relatedProvisions: ['dmp-54', 'torture-15', 'blast-guidelines-arrest-54'],
  },
  {
    id: 'dmp-54',
    actId: 'act_dmp_1976',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 54',
    title: {
      en: '6 Months Jail Penalty on Police Officer Unnecessarily Delaying Forwarding Arrestee to Magistrate',
      bn: 'গ্রেপ্তারকৃত ব্যক্তিকে ম্যাজিস্ট্রেটের কাছে পাঠাতে অযথা বিলম্ব করলে পুলিশের ৬ মাস কারাদণ্ড (DMP ৫৪)',
    },
    keywords: [
      'dmp section 54 police delay magistrate 6 months', 'dhaka police detention delay penalty',
      'ডিএমপি ধারা ৫৪ আসামি পাঠাতে বিলম্ব শাস্তি', 'আটক রেখে দেরি করলে পুলিশের সাজা',
    ],
    plainExplanation: {
      en: 'Reinforces the 24-hour constitutional & CrPC rule: any Dhaka police officer who unnecessarily delays forwarding an arrested person to a Magistrate faces up to 6 months imprisonment, or 1,000 BDT fine, or both.',
      bn: 'ধারা ৫৪ অনুযায়ী কোনো পুলিশ কর্মকর্তা গ্রেপ্তারকৃত ব্যক্তিকে ম্যাজিস্ট্রেটের নিকট পাঠাতে অযথা বিলম্ব করলে ওই পুলিশ কর্মকর্তা নিজেই অনধিক ৬ মাস কারাদণ্ড অথবা ১,০০০ টাকা জরিমানা অথবা উভয় দণ্ডে দণ্ডনীয় হবেন।',
    },
    caution: {
      en: 'Always cross-reference Constitutional Art 33(2) & CrPC s.61 which strictly fix 24 hours (excluding travel time) as the absolute outer limit.',
      bn: 'সংবিধানের অনুচ্ছেদ ৩৩(২) ও CrPC ধারা ৬১ অনুযায়ী যাতায়াতের সময় বাদে ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটের সামনে হাজির করা সাংবিধানিক বাধ্যবাধকতা।',
    },
    modelDigest: {
      coreRuleBn: 'ডিএমপি অধ্যাদেশ ১৯৭৬ ধারা ৫৪: গ্রেপ্তার ব্যক্তিকে ম্যাজিস্ট্রেটে পাঠাতে অযথা দেরি করলে পুলিশেরই অনধিক ৬ মাস জেল বা ১,০০০ টাকা জরিমানা হতে পারে।',
      coreRuleEn: 'DMP Ordinance 1976 s.54: Police officer unnecessarily delaying Magistrate production of an arrestee faces up to 6 months jail or 1,000 BDT fine.',
      appliesWhen: 'ঢাকায় পুলিশ কাউকে আটক করে ২৪ ঘণ্টার বেশি বা অযথা থানায় আটকে রাখলে পুলিশের শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'গ্রেপ্তারের সাধারণ নিয়ম ও ম্যাজিস্ট্রেট রিম্যান্ড পদ্ধতি (CrPC ধারা ৫৪, ৬১ ও ১৬৭)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / ডিএমপি / হাইকোর্ট (হ্যাবিয়াস কর্পাস)',
    },
    relatedProvisions: ['crpc-61', 'constitution-33', 'dmp-16'],
  },
  {
    id: 'dmp-68',
    actId: 'act_dmp_1976',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 68',
    title: {
      en: 'Penalty for Blocking Dhaka Streets or Public Places With Parked Vehicles / Cargo',
      bn: 'ঢাকার রাস্তা বা পাবলিক স্থানে গাড়ি দাঁড় করিয়ে বা মালামাল রেখে প্রতিবন্ধকতা সৃষ্টির শাস্তি (DMP ৬৮)',
    },
    keywords: [
      'dmp section 68 street obstruction parked vehicle', 'dhaka road blockage complaint',
      'ডিএমপি ধারা ৬৮ রাস্তা দখল গাড়ি পার্কিং', 'ঢাকা শহরে রাস্তা বন্ধ প্রতিবন্ধকতা',
    ],
    plainExplanation: {
      en: 'Prohibits blocking streets or public places in Dhaka by leaving vehicles parked or keeping loading/unloading longer than necessary (while Section 72A separately penalizes dumping construction materials on streets).',
      bn: 'ধারা ৬৮ অনুযায়ী ঢাকার সড়ক বা জনসাধারণের স্থানে প্রয়োজনের অতিরিক্ত সময় গাড়ি লোড-আনলোড করে বা গাড়ি দাঁড় করিয়ে প্রতিবন্ধকতা সৃষ্টি করলে জরিমানা প্রযোজ্য (এছাড়া ধারা ৭২ক অনুযায়ী রাস্তায় ইট-বালু রাখা দণ্ডনীয়)।',
    },
    caution: {
      en: 'Major highway/road accidents or illegal parking on highways also fall under the Road Transport Act 2018.',
      bn: 'বড় ট্রাফিক আইন ভঙ্গ ও চালান জরিমানার ক্ষেত্রে সড়ক পরিবহণ আইন ২০১৮-ও প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ডিএমপি অধ্যাদেশ ১৯৭৬ ধারা ৬৮: ঢাকার সড়ক বা জনস্থানে গাড়ি বা মালামাল রেখে চলাচলে প্রতিবন্ধকতা সৃষ্টি করা দণ্ডনীয়।',
      coreRuleEn: 'DMP Ordinance 1976 s.68: Penalizes leaving vehicles or loading longer than necessary to cause obstruction in Dhaka streets.',
      appliesWhen: 'ঢাকার রাস্তায় গাড়ি পার্কিং বা পথ আটকানোর বিষয়ে পুলিশের পদক্ষেপ জানতে চাইলে।',
      doesNotApplyWhen: 'প্রতিবেশীর ব্যক্তিগত সীমানার চলাচলের পথ বন্ধ (ইজমেন্ট আইন ধারা ৩৫)।',
      forum: 'ডিএমপি ট্রাফিক / মেট্রোপলিটন ম্যাজিস্ট্রেট',
    },
    relatedProvisions: ['crpc-133', 'dmp-100'],
  },
  {
    id: 'dmp-76',
    actId: 'act_dmp_1976',
    categories: ['threats', 'family', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 76',
    title: {
      en: 'Eve-Teasing & Street Harassment of Women in Dhaka: Up to 1 Year Jail or 2,000 BDT Fine',
      bn: 'ঢাকায় রাস্তা বা জনস্থানে নারী উত্ত্যক্ত করা (ইভ-টিজিং)-এর শাস্তি: অনধিক ১ বছর কারাদণ্ড (DMP ৭৬)',
    },
    keywords: [
      'dmp section 76 eve teasing women street harassment 1 year', 'dhaka street teasing law',
      'ইভটিজিং শাস্তি ডিএমপি ধারা ৭৬', 'রাস্তায় মেয়েদের উত্ত্যক্ত করার আইন ঢাকা',
    ],
    plainExplanation: {
      en: 'Makes street sexual harassment ("eve-teasing")—insulting, pressing, obstructing, or annoying any woman using indecent words, gestures, sounds, or exposure in any street or public place—punishable by up to 1 year imprisonment, or 2,000 BDT fine, or both.',
      bn: 'ধারা ৭৬ অনুযায়ী ঢাকা মহানগরীর রাস্তা বা জনস্থানে কোনো নারীকে অশালীন কথা, অঙ্গভঙ্গি, শব্দ বা ইশারার মাধ্যমে উত্ত্যক্ত করলে, পথ রোধ করলে বা শ্লীলতাহানি করলে অনধিক ১ বছর কারাদণ্ড অথবা ২,০০০ টাকা জরিমানা অথবা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Physical sexual assault or abduction triggers much harsher penalties under Nari o Shishu Act s.10 (3–10 yrs RI) and Penal Code s.354/509.',
      bn: 'দৈহিক স্পর্শ বা যৌন পীড়ন হলে নারী ও শিশু নির্যাতন দমন আইন ধারা ১০ (৩–১০ বছর সশ্রম কারাদণ্ড) ও দণ্ডবিধি ৩৫৪/৫০৯ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ডিএমপি অধ্যাদেশ ১৯৭৬ ধারা ৭৬: রাস্তা বা জনস্থানে অশালীন কথা বা অঙ্গভঙ্গিতে নারীকে উত্ত্যক্ত করলে অনধিক ১ বছর কারাদণ্ড বা ২,০০০ টাকা জরিমানা।',
      coreRuleEn: 'DMP Ordinance 1976 s.76: Public street harassment/eve-teasing of women carries up to 1 yr jail or 2,000 BDT fine.',
      appliesWhen: 'ঢাকার রাস্তায় বা গণপরিবহণে নারী উত্ত্যক্ত (ইভটিজিং) হলে ডিএমপি আইনে তাৎক্ষণিক শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'গুরুতর যৌন পীড়ন/অঙ্গস্পর্শ (নারী ও শিশু নির্যাতন আইন ধারা ১০) বা অনলাইন হয়রানি (সাইবার আইন ধারা ২৫)।',
      forum: 'ডিএমপি পুলিশ (৯৯৯ / ১০৯) / মেট্রোপলিটন ম্যাজিস্ট্রেট / মোবাইল কোর্ট',
    },
    relatedProvisions: ['penal-509', 'nari-shishu-10', 'dmp-100'],
  },
  {
    id: 'dmp-86',
    actId: 'act_dmp_1976',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 86',
    title: {
      en: 'Sunset-to-Sunrise Suspicious Circumstances Rule & Constitutional Safeguards Against Abuse',
      bn: 'সন্ধ্যা থেকে ভোরের মধ্যে সন্দেহজনক অবস্থায় বা অস্ত্রে/মুখোশে ঘোরাফেরার শাস্তি ও সীমা (DMP ৮৬)',
    },
    keywords: [
      'dmp section 86 sunset to sunrise suspicious arrest', 'night patrolling police power dhaka',
      'ডিএমপি ধারা ৮৬ রাতে সন্দেহজনক আটক', 'সন্ধ্যা থেকে ভোর সন্দেহজনক অবস্থা',
    ],
    plainExplanation: {
      en: 'Penalizes anyone found between sunset and sunrise armed with dangerous instruments, disguised without satisfactory excuse, trespassing inside premises/boats/vehicles, or possessing house-breaking implements with up to 1 year imprisonment—note Supreme Court BLAST guidelines bar arbitrary misuse of vagrancy/suspicion arrests.',
      bn: 'ধারা ৮৬ অনুযায়ী সূর্যাস্ত থেকে সূর্যোদয়ের মধ্যে কোনো ব্যক্তি সন্তোষজনক কারণ ছাড়া বিপজ্জনক অস্ত্রসহ, মুখ ঢেকে, অনুমতি ছাড়া অন্যের বাড়ি/যানে প্রবেশ করে বা সিঁধেল চুরির যন্ত্রপাতি নিয়ে থাকলে অনধিক ১ বছর কারাদণ্ড হতে পারে। তবে সাধারণ নির্দোষ নাগরিককে অযথা হয়রানি করতে এই ধারা অপব্যবহারের বিরুদ্ধে সুপ্রীম কোর্টের ব্লাস্ট (BLAST) নির্দেশনা রয়েছে।',
    },
    caution: {
      en: 'Even if detained under s.86, police MUST disclose grounds immediately and produce the arrestee before a Magistrate within 24 hours (Art 33 / DMP s.54).',
      bn: 'ধারা ৮৬-এ আটক হলেও পুলিশ গ্রেপ্তারের কারণ জানাতে ও ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটের সামনে হাজির করতে বাধ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ডিএমপি অধ্যাদেশ ১৯৭৬ ধারা ৮৬: রাতে বিপজ্জনক অস্ত্র/মুখোশ বা সন্দেহজনক অবস্থায় ধরা পড়লে অনধিক ১ বছর সাজা; তবে নির্দোষ নাগরিকের বিরুদ্ধে অপব্যবহারে ব্লাস্ট গাইডলাইন বাধা দেয়।',
      coreRuleEn: 'DMP Ordinance 1976 s.86: Up to 1 yr jail for armed/disguised/house-breaking-tool possession between sunset & sunrise without excuse, bounded by BLAST safeguards.',
      appliesWhen: 'রাতে পুলিশ ডিএমপি ৮৬ ধারায় সন্দেহজনক আটক দেখালে আইনের প্রকৃত শর্ত কী তা জানতে চাইলে।',
      doesNotApplyWhen: 'মেট্রোপলিটন এলাকার বাইরে (যেখানে CrPC ধারা ৫৪ ও ব্লাস্ট নির্দেশনা সরাসরি প্রযোজ্য)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / ডিএমপি',
    },
    relatedProvisions: ['dmp-54', 'dmp-100', 'blast-guidelines-arrest-54'],
  },
  {
    id: 'dmp-100',
    actId: 'act_dmp_1976',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 100',
    title: {
      en: 'DMP Power to Arrest Without Warrant Only for Offenses Committed in Police Presence/View',
      bn: 'ঢাকা পুলিশের চোখের সামনে সংঘটিত অপরাধে পরোয়ানা ছাড়া গ্রেপ্তারের ক্ষমতা ও আইনি সীমা (DMP ১০০)',
    },
    keywords: [
      'dmp section 100 arrest without warrant presence view', 'dhaka police warrantless arrest rule',
      'ডিএমপি ধারা ১০০ পরোয়ানা ছাড়া গ্রেপ্তার', 'পুলিশ কখন ওয়ারেন্ট ছাড়া ধরতে পারে ঢাকা',
    ],
    plainExplanation: {
      en: 'Empowers a DMP police officer to arrest without warrant any person committing an offense IN HIS PRESENCE OR WITHIN HIS VIEW under this Ordinance or other active law (distinct from suspicion-based CrPC s.54 powers which carry strict BLAST guidelines).',
      bn: 'ধারা ১০০ অনুযায়ী ডিএমপির কোনো পুলিশ কর্মকর্তা তাঁর উপস্থিতিতে বা দৃষ্টিসীমার মধ্যে কোনো অপরাধ সংঘটিত হতে দেখলে কেবল তখনই পরোয়ানা ছাড়া অপরাধীকে গ্রেপ্তার করতে পারবেন (এবং ধারা ৫৪ ও সংবিধান ৩৩ অনুযায়ী ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটে হাজির করতে বাধ্য)।',
    },
    caution: {
      en: 'For past offenses NOT committed in the officer’s presence, ordinary CrPC s.54 / warrant rules govern.',
      bn: 'অপরাধ যদি পুলিশের সামনে সংঘটিত না হয়ে থাকে, তবে সাধারণ CrPC ধারা ৫৪ বা আদালতের ওয়ারেন্টের নিয়ম প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ডিএমপি অধ্যাদেশ ১৯৭৬ ধারা ১০০: পুলিশের সামনে বা দৃষ্টির মধ্যে অপরাধ সংঘটিত হলে কেবল পরোয়ানা ছাড়া গ্রেপ্তারের ক্ষমতা প্রযোজ্য।',
      coreRuleEn: 'DMP Ordinance 1976 s.100: Permits warrantless arrest by DMP police specifically for offenses committed in their presence or view.',
      appliesWhen: 'ঢাকায় পুলিশ পরোয়ানা ছাড়া কখন গ্রেপ্তার করতে পারে (ডিএমপি ধারা ১০০) জানতে চাইলে।',
      doesNotApplyWhen: 'পূর্ববর্তী নন-কগনিজেবল অপরাধ বা ম্যাজিস্ট্রেট আদালতের সিআর মামলা।',
      forum: 'ডিএমপি থানা / মেট্রোপলিটন ম্যাজিস্ট্রেট',
    },
    relatedProvisions: ['dmp-54', 'crpc-54', 'blast-guidelines-arrest-54'],
  },
];

// 1. Upsert Acts
const actMap = new Map(acts.map((a) => [a.id, a]));
for (const a of newActs) actMap.set(a.id, a);
const mergedActs = [...actMap.values()].sort((a, b) => a.id.localeCompare(b.id));

// 2. Upsert Tier 11 provisions cleanly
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
    effectiveDate: ACT_EFFECTIVE_DATE[raw.actId] || '2026-01-01',
    legalStatus: 'active',
    reviewStatus: 'verified',
    keywords: raw.keywords,
    relatedProvisions: raw.relatedProvisions || [],
  };
  if (provMap.has(fullProv.id)) throw new Error(`Duplicate ID in Tier 11: ${fullProv.id}`);
  provMap.set(fullProv.id, fullProv);
  addedCount++;
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(actsPath, JSON.stringify(mergedActs, null, 2) + '\n', 'utf8');
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');

console.log(`Tier 11 applied: +${addedCount} new provisions across +${newActs.length} verified Acts.`);
console.log(`Total Acts: ${mergedActs.length} | Total Provisions: ${mergedProvs.length}`);
