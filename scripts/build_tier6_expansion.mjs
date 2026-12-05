import fs from 'fs';
import path from 'path';

const workspaceDir = process.cwd();
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extractedPath = path.join(workspaceDir, 'scripts/tier6_extracted.json');

const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extractedPath, 'utf8'));
const extMap = new Map(extracted.map((x) => [x.key, x]));

const TODAY = '2026-12-03';

const ACT_EFFECTIVE_DATE = {
  act_penal_code_1860: '1862-01-01',
  act_crpc_1898: '1898-07-01',
  act_cpc_1908: '1909-01-01',
  act_evidence_1872: '1872-09-01',
  act_contract_1872: '1872-09-01',
  act_nari_o_shishu_2000: '2000-02-14',
};

function getExt(key) {
  const item = extMap.get(key);
  if (!item || !item.text || item.text.length < 30) {
    throw new Error(`Missing or short extracted text for ${key}`);
  }
  return item;
}

const rawProvisions = [
  // ======================== 1. Penal Code, 1860 (14) ========================
  {
    id: 'penal-279',
    actId: 'act_penal_code_1860',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 279',
    title: {
      en: 'Rash or Negligent Driving on Public Way (Section 279)',
      bn: 'জনপথে বেপরোয়া বা অসতর্ক গাড়ি চালানোর দণ্ড (ধারা ২৭৯)',
    },
    keywords: ['penal code 279', 'rash driving bangladesh', 'বেপরোয়া গাড়ি চালনা', 'দণ্ডবিধি ২৭৯'],
    plainExplanation: {
      en: 'Driving any vehicle or riding recklessly on a public road so as to endanger human life or likely cause injury carries up to 3 years imprisonment, fine from 1,000 to 5,000 BDT, or both (speeding above statutory limits counts as rash).',
      bn: 'ধারা ২৭৯ অনুযায়ী জনপথে মানুষের জীবন বিপন্ন করে বা আঘাতের ঝুঁকি তৈরি করে বেপরোয়া গতিতে গাড়ি চালালে অনধিক 3 বছর কারাদণ্ড অথবা 1,000 থেকে 5,000 টাকা অর্থদণ্ড বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'For road traffic offences & crash death/injury, Road Transport Act 2018 (ss.98/105) is the special statute alongside Penal Code ss.279/304A/304B.',
      bn: 'সড়ক দুর্ঘটনার মামলায় দণ্ডবিধি ২৭৯/৩০৪খ-এর পাশাপাশি সড়ক পরিবহণ আইন, ২০১৮ (ধারা ৯৮ ও ১০৫) বিশেষ আইন হিসেবে প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ২৭৯: জনপথে বেপরোয়া বা অতিরিক্ত গতিতে গাড়ি চালিয়ে জীবন বিপন্ন করলে অনধিক 3 বছর কারাদণ্ড বা 1,000–5,000 টাকা জরিমানা বা উভয় দণ্ড।',
      coreRuleEn: 'Penal Code s.279: Rash/negligent driving endangering life carries up to 3 yrs jail or 1,000–5,000 BDT fine or both (excess speed counts as rash).',
      appliesWhen: 'বেপরোয়া গাড়ি চালিয়ে দুর্ঘটনা বা জীবন বিপন্ন করার ঘটনায়।',
      doesNotApplyWhen: 'মৃত্যু ঘটলে ধারা ৩০৪ক/৩০৪খ এবং সড়ক আইনের বিশেষ বিধি সড়ক পরিবহণ আইন ২০১৮-তে প্রযোজ্য।',
      forum: 'থানা (এফআইআর ৯৯৯) / জুডিসিয়াল ম্যাজিস্ট্রেট আদালত',
    },
  },
  {
    id: 'penal-302',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 302',
    title: {
      en: 'Punishment for Murder (Section 302)',
      bn: 'খুন বা হত্যার সর্বোচ্চ শাস্তি: মৃত্যুদণ্ড বা যাবজ্জীবন কারাদণ্ড (ধারা ৩০২)',
    },
    keywords: ['penal code 302', 'murder punishment bangladesh', 'খুনের শাস্তি', 'হত্যাকাণ্ড', 'দণ্ডবিধি ৩০২'],
    plainExplanation: {
      en: 'Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.',
      bn: 'ধারা ৩০২ অনুযায়ী কেউ খুন (হত্যাকাণ্ড) করলে মৃত্যুদণ্ড বা যাবজ্জীবন কারাদণ্ড এবং তদুপরি অর্থদণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Murder under Section 302 is cognizable and strictly non-bailable, triable by the Court of Sessions.',
      bn: 'খুনের মামলায় দ্রুত ৯৯৯/থানায় এফআইআর ও ধারা ১৭৪ অনুযায়ী সুরতহাল এবং ময়নাতদন্ত নিশ্চিত করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩০২: খুনের অপরাধে মৃত্যুদণ্ড অথবা যাবজ্জীবন কারাদণ্ড এবং অর্থদণ্ডের বিধান রয়েছে।',
      coreRuleEn: 'Penal Code s.302: Punishes murder with death sentence or imprisonment for life, plus fine (cognizable, non-bailable).',
      appliesWhen: 'পরিকল্পিত বা ইচ্ছাকৃত হত্যাকাণ্ডের বিচার ও শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'যৌতুকের কারণে নারী হত্যার বিশেষ অপরাধে (নারী ও শিশু নির্যাতন দমন আইন ধারা ১১(ক)) বা বেপরোয়া দুর্ঘটনায় মৃত্যু।',
      forum: 'দায়রা জজ আদালত (Court of Sessions) / থানা (এফআইআর)',
    },
  },
  {
    id: 'penal-304',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 304',
    title: {
      en: 'Culpable Homicide Not Amounting to Murder (Section 304)',
      bn: 'হত্যার পর্যায়ে পড়ে না এমন নিন্দনীয় নরহত্যার দণ্ড (ধারা ৩০৪)',
    },
    keywords: ['penal code 304', 'culpable homicide', 'নরহত্যার শাস্তি', 'দণ্ডবিধি ৩০৪'],
    plainExplanation: {
      en: 'Punishes culpable homicide not amounting to murder with life imprisonment or up to 10 years jail + fine if done with intent to cause death/fatal injury, or up to 10 years / fine / both if done with knowledge of likely death without intent.',
      bn: 'ধারা ৩০৪ অনুযায়ী আকস্মিক উত্তেজনা বা খুনের পর্যায়ে না পড়া নরহত্যায়: মৃত্যুর অভিপ্রায় থাকলে যাবজ্জীবন বা অনধিক 10 বছর কারাদণ্ড ও অর্থদণ্ড, এবং কেবল মৃত্যুর সম্ভাবনার জ্ঞান থাকলে অনধিক 10 বছর কারাদণ্ড বা অর্থদণ্ড বা উভয় দণ্ড।',
    },
    caution: {
      en: 'Distinguished from s.302 murder by absence of premeditated malice or statutory exceptions under s.300 (grave provocation, sudden fight).',
      bn: 'অবহেলাজনিত মৃত্যুতে ধারা ৩০৪ক প্রযোজ্য, ধারা ৩০৪ নয়।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩০৪: খুন নয় এমন নরহত্যায় অভিপ্রায় অনুযায়ী যাবজ্জীবন বা অনধিক 10 বছর কারাদণ্ড ও অর্থদণ্ড (শুধু জ্ঞানের ক্ষেত্রে অনধিক 10 বছর বা অর্থদণ্ড)।',
      coreRuleEn: 'Penal Code s.304: Culpable homicide not amounting to murder carries life or up to 10 yrs + fine (Part I), or up to 10 yrs/fine (Part II).',
      appliesWhen: 'আকস্মিক মারামারি বা তাৎক্ষণিক উত্তেজনায় মৃত্যুর ঘটনায় দণ্ড জানতে।',
      doesNotApplyWhen: 'পূর্বপরিকল্পিত খুন (ধারা ৩০২) বা নিছক অবহেলাজনিত মৃত্যু (ধারা ৩০৪ক)।',
      forum: 'দায়রা জজ আদালত / থানা',
    },
  },
  {
    id: 'penal-304a',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 304A',
    title: {
      en: 'Causing Death by Rash or Negligent Act (Up to 5 Years) (Section 304A)',
      bn: 'অবহেলা বা বেপরোয়া কাজের ফলে মৃত্যু ঘটানোর শাস্তি (সর্বোচ্চ ৫ বছর) (ধারা ৩০৪ক)',
    },
    keywords: ['penal code 304a', 'death by negligence bangladesh', 'অবহেলাজনিত মৃত্যু', 'দণ্ডবিধি ৩০৪ক'],
    plainExplanation: {
      en: 'In Bangladesh (as amended), causing any person’s death by a rash or negligent act not amounting to culpable homicide is punishable with up to 5 years imprisonment, fine, or both.',
      bn: 'ধারা ৩০৪ক (বাংলাদেশে সংশোধিত) অনুযায়ী বেপরোয়া বা চরম অবহেলাজনিত কাজের মাধ্যমে কোনো ব্যক্তির মৃত্যু ঘটালে অনধিক 5 বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Note that road crash deaths caused by rash driving fall under Road Transport Act 2018 s.105 (max 5 yrs) or Penal Code s.304B.',
      bn: 'সড়ক দুর্ঘটনায় মৃত্যু হলে সড়ক পরিবহণ আইন, ২০১৮-এর ধারা ১০৫ বিশেষ আইন হিসেবে প্রযোজ্য হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩০৪ক: অবহেলা বা অসতর্ক কর্মের কারণে কারও মৃত্যু ঘটালে বাংলাদেশে অনধিক 5 বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড বা উভয় দণ্ড প্রযোজ্য।',
      coreRuleEn: 'Penal Code s.304A: Causing death by rash or negligent act carries up to 5 years imprisonment (as amended in Bangladesh), fine, or both.',
      appliesWhen: 'চিকিৎসা বা কর্মক্ষেত্রের অবহেলায় বা অসাবধানতায় মৃত্যু ঘটলে।',
      doesNotApplyWhen: 'ইচ্ছাকৃত হত্যা (ধারা ৩০২) বা গাড়ি দুর্ঘটনায় সড়ক পরিবহণ আইন ২০১৮ ধারা ১০৫-এর মামলায়।',
      forum: 'ম্যাজিস্ট্রেট আদালত / থানা',
    },
  },
  {
    id: 'penal-307',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 307',
    title: {
      en: 'Attempt to Murder (10 Years to Life Imprisonment) (Section 307)',
      bn: 'হত্যাচেষ্টা বা খুনের চেষ্টার শাস্তি (১০ বছর থেকে যাবজ্জীবন) (ধারা ৩০৭)',
    },
    keywords: ['penal code 307', 'attempt to murder bangladesh', 'হত্যাচেষ্টা মামলা', 'দণ্ডবিধি ৩০৭'],
    plainExplanation: {
      en: 'Doing any act with intent or knowledge that if it caused death the accused would be guilty of murder carries up to 10 years imprisonment + fine, enhanced up to life imprisonment if actual hurt is caused (death penalty if committed by a life-convict causing hurt).',
      bn: 'ধারা ৩০৭ অনুযায়ী হত্যার উদ্দেশ্যে বা প্রাণনাশের জ্ঞানে আক্রমণ করলে অনধিক 10 বছর কারাদণ্ড ও অর্থদণ্ড; এবং এতে ভুক্তভোগী আহত (hurt) হলে শাস্তি যাবজ্জীবন কারাদণ্ড পর্যন্ত হতে পারে।',
    },
    caution: {
      en: 'Secure emergency hospital injury certificates (MC / Medical Report) immediately for proving intent and injury.',
      bn: 'হত্যাচেষ্টার ঘটনায় সরকারি হাসপাতালের জরুরি বিভাগের মেডিকেল সার্টিফিকেট ও আলামত সংগ্রহ অপরিহার্য।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩০৭: হত্যাচেষ্টায় অনধিক 10 বছর কারাদণ্ড ও অর্থদণ্ড; এতে ভুক্তভোগী জখম হলে যাবজ্জীবন কারাদণ্ড পর্যন্ত শাস্তি হতে পারে।',
      coreRuleEn: 'Penal Code s.307: Punishes attempt to murder with up to 10 yrs + fine, escalating to life imprisonment if hurt is caused.',
      appliesWhen: 'প্রাণনাশের উদ্দেশ্যে অস্ত্র বা মারাত্মক আক্রমণ করলে।',
      doesNotApplyWhen: 'যৌতুকের জন্য হত্যাচেষ্টায় নারী ও শিশু নির্যাতন দমন আইন ধারা ১১(কক) বা অ্যাসিড হামলায় ধারা ৪ বিশেষভাবে প্রযোজ্য।',
      forum: 'দায়রা আদালত / থানা (এফআইআর — ৯৯৯)',
    },
  },
  {
    id: 'penal-351',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 351',
    title: {
      en: 'Definition of Criminal Assault (Threatening Gesture Causing Apprehension of Force) (Section 351)',
      bn: 'হামলা বা অপরাধমূলক ভীতিজনক অঙ্গভঙ্গির (Assault) সংজ্ঞা (ধারা ৩৫১)',
    },
    keywords: ['penal code 351', 'assault definition', 'হামলার সংজ্ঞা', 'দণ্ডবিধি ৩৫১'],
    plainExplanation: {
      en: 'Defines assault: making any gesture or preparation intending or knowing it likely to cause another person present to apprehend imminent use of criminal force (mere words do not amount to assault unless accompanying gestures create fear of immediate force).',
      bn: 'ধারা ৩৫১ অনুযায়ী কারও উপস্থিতিতে এমন কোনো ভঙ্গি বা প্রস্তুতি গ্রহণ করা যাতে মনে হয় যে এখনি বলপ্রয়োগ করা হবে, তা হামলা (Assault) বলে গণ্য—শুধু মুখের কথা নয়, তবে অঙ্গভঙ্গি যুক্ত হলে তা হামলা হয়।',
    },
    caution: {
      en: 'Punishment for simple assault falls under s.352 (up to 3 months / 500 BDT), whereas assault to outrage a woman’s modesty falls under s.354 (2 years).',
      bn: 'নারীর শ্লীলতাহানির উদ্দেশ্যে হামলা বা বলপ্রয়োগ হলে ধারা ৩৫৪ ও যৌন নিপীড়নে নারী ও শিশু আইন ধারা ১০ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩৫১: উপস্থিত ব্যক্তির ওপর তাৎক্ষণিক বলপ্রয়োগের আশঙ্কা সৃষ্টিকারী অঙ্গভঙ্গি বা প্রস্তুতিই আইনত হামলা (Assault)।',
      coreRuleEn: 'Penal Code s.351: Defines assault as any gesture/preparation causing apprehension that criminal force is about to be used.',
      appliesWhen: 'শারীরিক আঘাত করার আগে হুমকিজনক অঙ্গভঙ্গি বা তেড়ে আসার অপরাধ বুঝতে চাইলে।',
      doesNotApplyWhen: 'গালিগালাজ বা দূর থেকে ফোনে হুমকি (তা ধারা ৫০৩/৫০৬ অপরাধমূলক ভীতি প্রদর্শন)।',
      forum: 'থানা (জিডি / অভিযোগ) / ম্যাজিস্ট্রেট আদালত',
    },
  },
  {
    id: 'penal-363',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 363',
    title: {
      en: 'Punishment for Kidnapping (Up to 7 Years & Fine) (Section 363)',
      bn: 'অপহরণ (Kidnapping)-এর শাস্তি: সর্বোচ্চ ৭ বছর কারাদণ্ড ও অর্থদণ্ড (ধারা ৩৬৩)',
    },
    keywords: ['penal code 363', 'kidnapping punishment bangladesh', 'অপহরণের শাস্তি', 'দণ্ডবিধি ৩৬৩'],
    plainExplanation: {
      en: 'Whoever kidnaps any person from Bangladesh or from lawful guardianship (of minors) shall be punished with imprisonment up to 7 years and fine.',
      bn: 'ধারা ৩৬৩ অনুযায়ী আইনসম্মত অভিভাবকের জিম্মা বা বাংলাদেশ থেকে কোনো ব্যক্তিকে অপহরণ করলে অনধিক 7 বছর পর্যন্ত কারাদণ্ড এবং অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'If the kidnapped victim is a woman or child, Nari o Shishu Nirjatan Daman Ain Section 7 prescribes far stricter penalties (14 years to life imprisonment).',
      bn: 'নারী বা শিশু অপহরণের ঘটনায় বিশেষ আইন হিসেবে নারী ও শিশু নির্যাতন দমন আইন ধারা ৭ (১৪ বছর থেকে যাবজ্জীবন) প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩৬৩: কোনো ব্যক্তিকে বাংলাদেশ বা বৈধ অভিভাবকত্ব থেকে অপহরণ করলে অনধিক 7 বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.363: Punishes kidnapping any person from Bangladesh or lawful guardianship with up to 7 yrs imprisonment and fine.',
      appliesWhen: 'প্রাপ্তবয়স্ক পুরুষ অপহরণ বা সাধারণ অপহরণের দণ্ড জানতে।',
      doesNotApplyWhen: 'নারী ও শিশু অপহরণে (নারী ও শিশু নির্যাতন দমন আইন ২০০০ ধারা ৭ ও ৮ বিশেষ আইন হিসেবে প্রযোজ্য)।',
      forum: 'থানা (এফআইআর ৯৯৯) / ম্যাজিস্ট্রেট / দায়রা আদালত',
    },
  },
  {
    id: 'penal-365',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 365',
    title: {
      en: 'Kidnapping or Abducting with Intent to Secretly and Wrongfully Confine (Section 365)',
      bn: 'গোপনে ও বেআইনিভাবে আটকে রাখার উদ্দেশ্যে অপহরণ (সর্বোচ্চ ৭ বছর) (ধারা ৩৬৫)',
    },
    keywords: ['penal code 365', 'abduction secret confinement', 'গুম বা গোপনে আটকে রাখা', 'দণ্ডবিধি ৩৬৫'],
    plainExplanation: {
      en: 'Whoever kidnaps or abducts any person with intent to cause that person to be secretly and wrongfully confined shall be punished with up to 7 years imprisonment and fine.',
      bn: 'ধারা ৩৬৫ অনুযায়ী কোনো ব্যক্তিকে গোপনে ও বেআইনিভাবে আটকে রাখার উদ্দেশ্যে অপহরণ করলে অনধিক 7 বছর পর্যন্ত কারাদণ্ড এবং অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'Notice CrPC Sections 98/100 (search warrant) and Section 491 (habeas corpus) provide urgent judicial recovery remedies for confined victims.',
      bn: 'অপহৃত ব্যক্তিকে দ্রুত উদ্ধারের জন্য CrPC ধারা ১০০ (সার্চ ওয়ারেন্ট) ও হাইকোর্টে ধারা ৪৯১ (হ্যাবিয়াস কর্পাস) আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩৬৫: কোনো ব্যক্তিকে গোপনে ও অবৈধভাবে আটক রাখার উদ্দেশ্যে অপহরণ করলে অনধিক 7 বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.365: Punishes kidnapping/abduction with intent to secretly and wrongfully confine a person with up to 7 yrs jail & fine.',
      appliesWhen: 'ব্যক্তিকে তুলে নিয়ে গোপন স্থানে আটকে রাখলে বা গুম করার উদ্দেশ্যে অপহরণ করলে।',
      doesNotApplyWhen: 'মুক্তিপণ আদায়ে নারী বা শিশু অপহরণ (নারী ও শিশু আইন ধারা ৭–৮)।',
      forum: 'থানা (এফআইআর ৯৯৯) / CrPC ধারা ১০০ / হাইকোর্ট ধারা ৪৯১',
    },
  },
  {
    id: 'penal-390',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 390',
    title: {
      en: 'Robbery: Theft or Extortion Accompanied by Violence/Instant Fear (Section 390)',
      bn: 'দস্যুতা বা ছিনতাই (Robbery)-এর সংজ্ঞা (ধারা ৩৯০)',
    },
    keywords: ['penal code 390', 'robbery definition bangladesh', 'ছিনতাই দস্যুতা সংজ্ঞা', 'দণ্ডবিধি ৩৯০'],
    plainExplanation: {
      en: 'Under Section 390, all robbery involves either theft or extortion coupled with instant death/hurt/wrongful restraint or immediate fear thereof (distinguishing street snatching/robbery from stealth theft under s.378).',
      bn: 'ধারা ৩৯০ অনুযায়ী প্রত্যেক দস্যুতায় চুরি বা জোরপূর্বক আদায়ের সাথে তাৎক্ষণিক মৃত্যু, আঘাত বা অবৈধ আটকের ভয় জড়িত থাকে—অর্থাৎ ভয় দেখিয়ে বা মারধর করে ছিনতাই করলে তা সাধারণ চুরি নয়, দস্যুতা।',
    },
    caution: {
      en: 'Punishment for robbery lies under Section 392 (up to 10 years, or 14 years on highway at night); 5+ offenders make it dacoity (Section 395).',
      bn: 'ভয় বা আঘাত ছাড়া গোপনে নিলে তা চুরি (৩৭৯); আঘাত/হুমকিসহ ছিনিয়ে নিলে দস্যুতা (৩৯০/৩৯২); ৫+ জন হলে ডাকাতি (৩৯৫)।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩৯০: চুরি বা জোরপূর্বক আদায়ের সময় মৃত্যু, আঘাত বা আটকের তাৎক্ষণিক ভয় দেখালে তা দস্যুতা বা ছিনতাই (Robbery) হিসেবে গণ্য হয়।',
      coreRuleEn: 'Penal Code s.390: Establishes that all robbery comprises theft or extortion involving instant violence or fear of death/hurt/restraint.',
      appliesWhen: 'চুরি (৩৭৯) বনাম ভয় দেখিয়ে বা অস্ত্রের মুখে ছিনতাই/দস্যুতা (৩৯০) পার্থক্য বুঝতে।',
      doesNotApplyWhen: 'মালিকের অনুপস্থিতিতে গোপনে জিনিস চুরি (ধারা ৩৭৮–৩৭৯)।',
      forum: 'থানা (এফআইআর ৯৯৯) / ম্যাজিস্ট্রেট আদালত',
    },
  },
  {
    id: 'penal-392',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 392',
    title: {
      en: 'Punishment for Robbery (10 Years, Up to 14 Years on Highway at Night) (Section 392)',
      bn: 'দস্যুতা বা ছিনতাইয়ের শাস্তি: ১০ বছর, রাতে মহাসড়কে ১৪ বছর সশ্রম কারাদণ্ড (ধারা ৩৯২)',
    },
    keywords: ['penal code 392', 'robbery snatching punishment', 'highway robbery 14 years', 'ছিনতাইয়ের শাস্তি', 'দস্যুতার দণ্ড', 'দণ্ডবিধি ৩৯২'],
    plainExplanation: {
      en: 'Whoever commits robbery shall be punished with rigorous imprisonment up to 10 years and fine; if committed on a highway between sunset and sunrise, rigorous imprisonment may extend to 14 years.',
      bn: 'ধারা ৩৯২ অনুযায়ী দস্যুতা বা সশস্ত্র ছিনতাই করলে অনধিক 10 বছর সশ্রম কারাদণ্ড এবং অর্থদণ্ড; এবং সূর্যাস্ত থেকে সূর্যোদয়ের মধ্যে মহাসড়কে দস্যুতা করলে শাস্তি অনধিক 14 বছর পর্যন্ত হতে পারে।',
    },
    caution: {
      en: 'Section 392 is cognizable & non-bailable. Preserve CCTV footage/medical injury report and report immediately to 999 / police station.',
      bn: 'ছিনতাই/দস্যুতা আমলযোগ্য ও অ-জামিনযোগ্য অপরাধ—তাৎক্ষণিক ৯৯৯-এ জানান এবং সিসিটিভি/চিকিৎসা নথি সংগ্রহ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩৯২: দস্যুতা বা ছিনতাইয়ের শাস্তি অনধিক 10 বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড; রাতে মহাসড়কে সংঘটিত হলে অনধিক 14 বছর সশ্রম কারাদণ্ড।',
      coreRuleEn: 'Penal Code s.392: Punishes robbery with up to 10 yrs rigorous imprisonment & fine (up to 14 yrs if committed on highway between sunset and sunrise).',
      appliesWhen: 'অস্ত্র বা আঘাতের ভয় দেখিয়ে মোবাইল, টাকা, বাইক বা ব্যাগ ছিনতাইয়ের ঘটনায়।',
      doesNotApplyWhen: 'গোপনে পকেটমার বা চুরি (ধারা ৩৭৯) কিংবা ৫ বা তার বেশি জনের সংঘবদ্ধ ডাকাতি (ধারা ৩৯৫)।',
      forum: 'থানা (এফআইআর ৯৯৯) / জুডিসিয়াল ম্যাজিস্ট্রেট',
    },
  },
  {
    id: 'penal-395',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 395',
    title: {
      en: 'Punishment for Dacoity (5+ Persons: Life or Up to 10 Years) (Section 395)',
      bn: 'ডাকাতির শাস্তি (৫ বা ততোধিক ব্যক্তি): যাবজ্জীবন বা ১০ বছর সশ্রম কারাদণ্ড (ধারা ৩৯৫)',
    },
    keywords: ['penal code 395', 'dacoity punishment bangladesh', 'ডাকাতির শাস্তি', 'দণ্ডবিধি ৩৯৫'],
    plainExplanation: {
      en: 'Whoever commits dacoity (robbery jointly committed or attempted by 5 or more persons under s.391) shall be punished with imprisonment for life or rigorous imprisonment up to 10 years and fine.',
      bn: 'ধারা ৩৯৫ অনুযায়ী ডাকাতি (৫ বা ততোধিক ব্যক্তি মিলে দস্যুতা) করলে যাবজ্জীবন কারাদণ্ড অথবা অনধিক 10 বছর সশ্রম কারাদণ্ড এবং অর্থদণ্ডে দণ্ডিত হবেন।',
    },
    caution: {
      en: 'Dacoity is exclusively triable by the Court of Sessions / Speedy Trial Tribunal in qualifying cases.',
      bn: 'ডাকাতির মামলা অত্যন্ত গুরুতর অ-জামিনযোগ্য অপরাধ, যা দায়রা আদালতে বিচার্য।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৩৯৫: ডাকাতির (৫+ জনের যৌথ দস্যুতা) শাস্তি যাবজ্জীবন কারাদণ্ড অথবা অনধিক 10 বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.395: Punishes dacoity (robbery by 5+ persons) with life imprisonment or up to 10 yrs rigorous imprisonment plus fine.',
      appliesWhen: '৫ বা ততোধিক ব্যক্তি দলবদ্ধ হয়ে বাড়ি, দোকান বা রাস্তায় ডাকাতি করলে।',
      doesNotApplyWhen: '৫ জনের কম ব্যক্তি কর্তৃক ছিনতাই/দস্যুতা (ধারা ৩৯২)।',
      forum: 'দায়রা আদালত / থানা (এফআইআর ৯৯৯)',
    },
  },
  {
    id: 'penal-409',
    actId: 'act_penal_code_1860',
    categories: ['threats', 'consumer'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 409',
    title: {
      en: 'Criminal Breach of Trust by Public Servant, Banker, Merchant or Agent (Section 409)',
      bn: 'সরকারি কর্মচারী, ব্যাংকার, ব্যবসায়ী বা এজেন্ট কর্তৃক বিশ্বাসভঙ্গ ও অর্থ আত্মসাতের দণ্ড (ধারা ৪০৯)',
    },
    keywords: ['penal code 409', 'banker embezzlement', 'agent criminal breach of trust', 'ব্যাংকার অর্থ আত্মসাৎ', 'দণ্ডবিধি ৪০৯'],
    plainExplanation: {
      en: 'Entrusted property misappropriated by a public servant or in the way of business by a banker, merchant, factor, broker, attorney, or agent carries life imprisonment or up to 10 years imprisonment and fine.',
      bn: 'ধারা ৪০৯ অনুযায়ী সরকারি কর্মচারী, ব্যাংকার, ব্রোকার, আইনজীবী, ব্যবসায়ী বা এজেন্ট তার কাছে গচ্ছিত টাকা বা সম্পত্তি আত্মসাৎ করলে যাবজ্জীবন কারাদণ্ড অথবা অনধিক 10 বছর কারাদণ্ড এবং অর্থদণ্ড হবে।',
    },
    caution: {
      en: 'If committed by a public official involving scheduled corruption, ACC Act 2004 (Hotline 106) also applies concurrently.',
      bn: 'সরকারি কর্মচারীর অর্থ আত্মসাতের ক্ষেত্রে দুদকেও (হটলাইন 106) অভিযোগ করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৪০৯: সরকারি কর্মচারী, ব্যাংকার, ব্যবসায়ী বা এজেন্ট কর্তৃক গচ্ছিত সম্পত্তি বা অর্থ আত্মসাতের শাস্তি যাবজ্জীবন বা অনধিক 10 বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.409: Criminal breach of trust by public servant, banker, merchant, broker, attorney, or agent carries life or up to 10 yrs jail & fine.',
      appliesWhen: 'ব্যাংক কর্মকর্তা, ব্রোকার, ব্যবসায়ী বা এজেন্ট গচ্ছিত টাকা আত্মসাৎ করলে।',
      doesNotApplyWhen: 'ব্যক্তিগত সাধারণ আমানত ভঙ্গ যেখানে পেশাগত/ব্যাংকিং দায়িত্ব নেই (সেখানে ধারা ৪০৬)।',
      forum: 'থানা / ম্যাজিস্ট্রেট / স্পেশাল জজ (সরকারি কর্মচারী হলে দুদক)',
    },
  },
  {
    id: 'penal-457',
    actId: 'act_penal_code_1860',
    categories: ['threats'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 457',
    title: {
      en: 'Lurking House-Trespass or House-Breaking by Night (5 to 14 Years) (Section 457)',
      bn: 'রাতের বেলা গোপনে বা সিঁধ কেটে ঘরে চুরি ও অনুপ্রবেশের শাস্তি (৫ থেকে ১৪ বছর) (ধারা ৪৫৭)',
    },
    keywords: ['penal code 457', 'night burglary bangladesh', 'রাতের চুরি ঘরে প্রবেশ', 'সিঁধেল চুরি', 'দণ্ডবিধি ৪৫৭'],
    plainExplanation: {
      en: 'Committing lurking house-trespass or house-breaking by night (breaking locks, doors, windows after sunset) to commit any imprisonable offence carries up to 5 years imprisonment + fine, increasing up to 14 years if theft was intended.',
      bn: 'ধারা ৪৫৭ অনুযায়ী রাতের বেলা তালা ভেঙে, সিঁধ কেটে বা লুকিয়ে ঘরে ঢুকে কোনো অপরাধ করতে চাইলে অনধিক 5 বছর কারাদণ্ড ও অর্থদণ্ড—আর চুরির উদ্দেশ্যে হলে শাস্তি অনধিক 14 বছর পর্যন্ত হতে পারে।',
    },
    caution: {
      en: 'Do not disturb broken locks or footprints before police inspection; file an immediate FIR at the police station.',
      bn: 'ঘরের তালা ভাঙা ও চুরির আলামত নষ্ট না করে দ্রুত ৯৯৯ বা থানায় পুলিশ ডেকে এফআইআর করুন।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৪৫৭: রাতের বেলা লুকিয়ে বা তালা/দরজা ভেঙে ঘরে প্রবেশ করলে অনধিক 5 বছর (এবং চুরির উদ্দেশ্য হলে 14 বছর পর্যন্ত) কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.457: Lurking house-trespass or house-breaking by night carries up to 5 yrs & fine (up to 14 yrs if intended offence is theft).',
      appliesWhen: 'রাতে ঘরের বা দোকানের তালা/গ্রিল ভেঙে অনুপ্রবেশ বা চুরি হলে।',
      doesNotApplyWhen: 'দিনের বেলা সাধারণ খোলা জমিতে প্রবেশ (ধারা ৪৪১/৪৪৭)।',
      forum: 'থানা (এফআইআর ৯৯৯) / জুডিসিয়াল ম্যাজিস্ট্রেট',
    },
  },
  {
    id: 'penal-498',
    actId: 'act_penal_code_1860',
    categories: ['threats', 'family'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 498',
    title: {
      en: 'Enticing or Taking Away or Detaining a Married Woman with Criminal Intent (Section 498)',
      bn: 'বিবাহিত নারীকে অসৎ উদ্দেশ্যে প্রলুব্ধ করে নিয়ে যাওয়া বা আটকে রাখার দণ্ড (ধারা ৪৯৮)',
    },
    keywords: ['penal code 498', 'enticing married woman', 'বিবাহিত নারীকে ফুসলিয়ে নিয়ে যাওয়া', 'দণ্ডবিধি ৪৯৮'],
    plainExplanation: {
      en: 'Whoever takes, entices away, or conceals/detains a woman whom he knows or has reason to believe is another man’s wife with intent to have illicit intercourse faces up to 2 years imprisonment, fine, or both.',
      bn: 'ধারা ৪৯৮ অনুযায়ী অন্যের স্ত্রী জেনে বা জানার কারণ থাকা সত্ত্বেও অসৎ উদ্দেশ্যে প্রলুব্ধ করে নিয়ে গেলে বা লুকিয়ে আটকে রাখলে অনধিক 2 বছর কারাদণ্ড বা অর্থদণ্ড বা উভয় দণ্ড হবে।',
    },
    caution: {
      en: 'Under CrPC s.199, only the husband (or person having care on his behalf) can institute a complaint under Section 498.',
      bn: 'এই ধারায় মামলা সাধারণত স্বামী (বা তার পক্ষে দায়িত্বপ্রাপ্ত ব্যক্তি) ম্যাজিস্ট্রেট আদালতে সিআর মামলা হিসেবে দায়ের করেন; অপহরণ হলে ধারা ৩৬৫/নারী ও শিশু আইন ভিন্ন।',
    },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ধারা ৪৯৮: অন্যের বিবাহিত স্ত্রীকে অসৎ উদ্দেশ্যে প্রলুব্ধ করে নিয়ে যাওয়া বা লুকিয়ে রাখার শাস্তি অনধিক 2 বছর কারাদণ্ড বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Penal Code s.498: Enticing or detaining a married woman with criminal intent carries up to 2 yrs imprisonment, fine, or both.',
      appliesWhen: 'বিবাহিত স্ত্রীকে প্রতারণা বা প্ররোচনায় নিয়ে যাওয়া বা গোপন করার ঘটনায়।',
      doesNotApplyWhen: 'স্ত্রী স্বেচ্ছায় তালাক নিয়ে চলে গেলে বা নির্যাতনের কারণে পিতৃগৃহে আশ্রয় নিলে।',
      forum: 'ম্যাজিস্ট্রেট আদালত (CrPC ধারা ১৯৯ অনুযায়ী সিআর মামলা)',
    },
  },

  // ======================== 2. Code of Criminal Procedure, 1898 (11) ========================
  {
    id: 'crpc-98',
    actId: 'act_crpc_1898',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 98',
    title: {
      en: 'Search Warrant for House Suspected of Stolen Property or Forged Documents (Section 98)',
      bn: 'চোরাই মাল বা জাল দলিল লুকানো বাড়িতে তল্লাশি পরোয়ানা (ধারা ৯৮)',
    },
    keywords: ['crpc 98 search warrant', 'stolen goods house search', 'চোরাই মাল উদ্ধারে তল্লাশি পরোয়ানা', 'ফৌজদারি কার্যবিধি ৯৮'],
    plainExplanation: {
      en: 'Empowers a District/Metropolitan/First Class Magistrate on credible information to issue a police search warrant to enter and seize stolen property, forged documents, counterfeit stamps/currency, or obscene objects.',
      bn: 'ধারা ৯৮ অনুযায়ী চোরাই সম্পত্তি, জাল দলিল, জাল নোট বা আপত্তিকর বস্তু কোনো বাড়িতে লুকানো থাকলে প্রথম শ্রেণির/মেট্রোপলিটন ম্যাজিস্ট্রেট তল্লাশি ও জব্দের পরোয়ানা জারি করতে পারেন।',
    },
    caution: {
      en: 'Section 98 targets stolen goods/forged instruments; for rescuing a wrongfully confined HUMAN being, use Section 100!',
      bn: 'চোরাই মালামাল বা জাল দলিল উদ্ধারে ধারা ৯৮, আর বেআইনিভাবে আটক মানুষকে উদ্ধারে ধারা ১০০ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ৯৮: চোরাই সম্পত্তি, জাল দলিল বা জাল মুদ্রা কোনো স্থানে লুকানো থাকলে ম্যাজিস্ট্রেট তল্লাশি ও জব্দের পরোয়ানা জারি করতে পারেন।',
      coreRuleEn: 'CrPC s.98: Authorizes Magistrate search warrants to enter premises suspected of containing stolen goods, forged documents, or counterfeit instruments.',
      appliesWhen: 'কোনো বাড়ি বা গুদামে চোরাই মাল বা জাল দলিল উদ্ধারে আদালতের তল্লাশি পরোয়ানা চাইলে।',
      doesNotApplyWhen: 'কোনো মানুষকে অবৈধভাবে আটকে রাখা থেকে উদ্ধারের ক্ষেত্রে (সেখানে CrPC ধারা ১০০)।',
      forum: 'মেট্রোপলিটন / প্রথম শ্রেণির জুডিসিয়াল ম্যাজিস্ট্রেট',
    },
  },
  {
    id: 'crpc-100',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 100',
    title: {
      en: 'Search Warrant to Rescue Wrongfully Confined Person (Section 100)',
      bn: 'বেআইনিভাবে আটকে রাখা ব্যক্তিকে (স্ত্রী/সন্তান/স্বজন) উদ্ধারে তল্লাশি পরোয়ানা (ধারা ১০০)',
    },
    keywords: ['crpc 100 search warrant', 'rescue confined person bangladesh', 'আটকে রাখা স্ত্রী সন্তান উদ্ধার', 'ফৌজদারি কার্যবিধি ১০০'],
    plainExplanation: {
      en: 'If a Metropolitan/District/First Class Magistrate has reason to believe any person is confined under circumstances amounting to an offence, the Magistrate may issue a search warrant directing police to rescue and produce that person before the Court.',
      bn: 'ধারা ১০০ অনুযায়ী কোনো ব্যক্তি (যেমন স্ত্রী, সন্তান বা স্বজন)-কে বেআইনিভাবে আটকে রাখা হয়েছে মর্মে ম্যাজিস্ট্রেট বিশ্বাস করলে তল্লাশি পরোয়ানা (Search Warrant) জারি করে পুলিশকে দিয়ে উদ্ধারপূর্বক আদালতে হাজির করার আদেশ দিতে পারেন।',
    },
    caution: {
      en: 'Section 100 is the fastest Magistrate-level rescue tool; for police/state illegal custody or complex High Court custody, Section 491 CrPC or Constitution Art 102 Habeas Corpus applies.',
      bn: 'দ্রুত উদ্ধারের জন্য জুডিসিয়াল ম্যাজিস্ট্রেট আদালতে ধারা ১০০-তে আবেদন করা যায়; পুলিশ/সরকারি হেফাজতে বেআইনি আটকে হাইকোর্টে ধারা ৪৯১ বা রিট প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ১০০: কোনো ব্যক্তিকে অপরাধমূলকভাবে আটকে রাখা হলে ম্যাজিস্ট্রেট তল্লাশি পরোয়ানা জারি করে ভিকটিমকে উদ্ধার ও আদালতে হাজিরের আদেশ দিতে পারেন।',
      coreRuleEn: 'CrPC s.100: Empowers Magistrate to issue search warrant to rescue and produce any person wrongfully confined under offensive circumstances.',
      appliesWhen: 'শ্বশুরবাড়ি, দালাল বা প্রতিপক্ষ কোনো মানুষকে ঘরে আটকে রাখলে দ্রুত উদ্ধার করতে চাইলে।',
      doesNotApplyWhen: 'চোরাই মালামাল উদ্ধার (ধারা ৯৮) বা হাইকোর্ট কর্তৃক হ্যাবিয়াস কর্পাস নির্দেশ (ধারা ৪৯১ / অনুচ্ছেদ ১০২)।',
      forum: 'চিফ জুডিসিয়াল / মেট্রোপলিটন ম্যাজিস্ট্রেট আদালত',
    },
  },
  {
    id: 'crpc-133',
    actId: 'act_crpc_1898',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    sectionNumber: 'Section 133',
    title: {
      en: 'Conditional Order for Removal of Public Nuisance / Road Obstruction (Section 133)',
      bn: 'রাস্তাঘাট দখল, পচা-দূষণ বা জনদুর্ভোগ (Public Nuisance) অপসারণের ম্যাজিস্ট্রেট আদেশ (ধারা ১৩৩)',
    },
    keywords: ['crpc 133 public nuisance', 'illegal road blockade order', 'রাস্তা অবরোধ দখল উচ্ছেদ', 'জনদুর্ভোগ অপসারণ', 'ফৌজদারি কার্যবিধি ১৩৩'],
    plainExplanation: {
      en: 'Empowers a District/Executive Magistrate to order quick removal of unlawful obstructions from public roads, rivers, or channels, stop hazardous/injurious trades, repair collapsing dangerous buildings/trees, or fence dangerous wells/excavations.',
      bn: 'ধারা ১৩৩ অনুযায়ী সরকারি রাস্তা, খাল বা জনসাধারণের চলাচলের পথ দখল/অবরোধ করা, ঝুঁকিপূর্ণ ভাঙা ভবন/গাছ রাখা, বা এলাকায় মারাত্মক স্বাস্থ্যহানিকর ব্যবসা চালালে নির্বাহী ম্যাজিস্ট্রেট উহা অপসারণ বা বন্ধের শর্তসাপেক্ষ আদেশ দিতে পারেন।',
    },
    caution: {
      en: 'Applies strictly to PUBLIC nuisances affecting the community/public way; private individual easement disputes belong in Civil Court.',
      bn: 'কেবল জনসাধারণের চলাচলের রাস্তা বা জনস্বার্থ-সংশ্লিষ্ট দুর্ভোগে ধারা ১৩৩ চলে; সম্পূর্ণ ব্যক্তিগত রাস্তার বিরোধে দেওয়ানি আদালত প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ১৩৩: সরকারি রাস্তা/খাল দখল, ঝুঁকিপূর্ণ ভবন-গাছ বা ক্ষতিকর কারখানা অপসারণে নির্বাহী ম্যাজিস্ট্রেট জনদুর্ভোগ নিরসনের আদেশ দিতে পারেন।',
      coreRuleEn: 'CrPC s.133: Authorizes Executive Magistrate to issue conditional orders removing public road/river obstructions, dangerous structures, or injurious nuisances.',
      appliesWhen: 'কেউ সরকারি রাস্তা বা ড্রেন বন্ধ করলে বা ঝুঁকিপূর্ণ দেয়াল/গাছের কারণে জনজীবন বিপন্ন হলে।',
      doesNotApplyWhen: 'ব্যক্তিগত মালিকানাধীন জমির দখল/সীমানা বিরোধে (সেখানে ধারা ১৪৫ বা দেওয়ানি আদালত)।',
      forum: 'এক্সিকিউটিভ ম্যাজিস্ট্রেট আদালত (জেলা ম্যাজিস্ট্রেট / এডিএম)',
    },
  },
  {
    id: 'crpc-164',
    actId: 'act_crpc_1898',
    categories: ['criminal', 'rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 164',
    title: {
      en: 'Recording of Confessions & Witness Statements by Magistrate (Voluntariness Safeguards) (Section 164)',
      bn: 'ম্যাজিস্ট্রেটের সামনে ১৬৪ ধারার জবানবন্দি ও স্বেচ্ছা স্বীকারোক্তির বাধ্যতামূলক সুরক্ষা (ধারা ১৬৪)',
    },
    keywords: ['crpc 164 confession', 'section 164 statement magistrate', '১৬৪ ধারার জবানবন্দি', 'ফৌজদারি কার্যবিধি ১৬৪'],
    plainExplanation: {
      en: 'Only a First Class/Metropolitan Magistrate (never a police officer) may record an accused’s confession or a witness statement during investigation. BEFORE recording a confession, the Magistrate MUST warn the accused that they are NOT bound to confess and it may be used as evidence against them, and must ensure it is completely voluntary.',
      bn: 'ধারা ১৬৪ অনুযায়ী কেবল প্রথম শ্রেণির বা মেট্রোপলিটন ম্যাজিস্ট্রেট (পুলিশ নয়) তদন্তকালে সাক্ষীর জবানবন্দি বা আসামির স্বীকারোক্তি রেকর্ড করতে পারেন। স্বীকারোক্তি নেওয়ার আগেই ম্যাজিস্ট্রেটকে জানাতে হবে যে তিনি স্বীকারোক্তি দিতে বাধ্য নন এবং তা তার বিরুদ্ধে প্রমাণ হিসেবে ব্যবহৃত হতে পারে—জোরপূর্বক স্বীকারোক্তি রেকর্ড সম্পূর্ণ অবৈধ।',
    },
    caution: {
      en: 'Police cannot force an accused to make a Section 164 confession; tell the Magistrate openly inside chambers if police coerced/tortured you.',
      bn: 'পুলিশের ভয়ে বা মারধরের কারণে ১৬৪ ধারায় জবানবন্দি দিতে চাইলে ম্যাজিস্ট্রেটকে নির্ভয়ে খুলে বলুন—আদালত আপনাকে রিমান্ড বা পুলিশের জিম্মায় ফিরিয়ে না দিয়ে কারাগারে পাঠানোর ব্যবস্থা করবেন।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ১৬৪: কেবল ম্যাজিস্ট্রেট স্বেচ্ছা স্বীকারোক্তি রেকর্ড করতে পারেন; আসামিকে আগে জানাতে হবে যে তিনি স্বীকারোক্তি দিতে বাধ্য নন এবং জোরপূর্বক জবানবন্দি অবৈধ।',
      coreRuleEn: 'CrPC s.164: Only Magistrates may record confessions/statements; Magistrate must first warn the accused they are not bound to confess and verify voluntariness.',
      appliesWhen: 'আসামি বা সাক্ষীকে ম্যাজিস্ট্রেটের কাছে ১৬৪ ধারায় জবানবন্দি দিতে নিয়ে গেলে নিয়ম জানতে।',
      doesNotApplyWhen: 'থানায় পুলিশের কাছে দেওয়া কথিত স্বীকারোক্তি (যা সাক্ষ্য আইন ধারা ২৫-২৬-এ সম্পূর্ণ অগ্রহণযোগ্য)।',
      forum: 'মেট্রোপলিটন / প্রথম শ্রেণির জুডিসিয়াল ম্যাজিস্ট্রেট',
    },
  },
  {
    id: 'crpc-174',
    actId: 'act_crpc_1898',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 174',
    title: {
      en: 'Police Inquest Report (Surathal) & Post-Mortem on Suicide or Unnatural Death (Section 174)',
      bn: 'আত্মহত্যা বা অস্বাভাবিক মৃত্যুতে অপমৃত্যু মামলা (UD Case), সুরতহাল ও ময়নাতদন্ত (ধারা ১৭৪)',
    },
    keywords: ['crpc 174 inquest', 'ud case unnatural death bangladesh', 'surathal post mortem', 'সুরতহাল রিপোর্ট', 'অপমৃত্যু মামলা', 'ফৌজদারি কার্যবিধি ১৭৪'],
    plainExplanation: {
      en: 'Upon information of suicide, murder, accidental death, or suspicious death, police must immediately inform the nearest Executive Magistrate, inspect the body with two or more respectable local inhabitants, prepare an inquest report (Surathal) describing wounds/cause, and forward the body for medical post-mortem where doubt exists.',
      bn: 'ধারা ১৭৪ অনুযায়ী আত্মহত্যা, দুর্ঘটনা বা সন্দেহজনক অস্বাভাবিক মৃত্যুর খবর পেলে পুলিশ তাৎক্ষণিক ম্যাজিস্ট্রেটকে জানিয়ে এলাকার দুই বা ততোধিক গণ্যমান্য সাক্ষীর উপস্থিতিতে লাশের সুরতহাল (Inquest) প্রতিবেদন তৈরি করবে এবং সন্দেহ থাকলে ময়নাতদন্তের জন্য সিভিল সার্জন/মেডিকেল অফিসারের কাছে পাঠাবে।',
    },
    caution: {
      en: 'Families discovering foul play in a suspicious death initially registered as UD (Unnatural Death) can submit a petition/FIR for murder/dowry-death investigation.',
      bn: 'অপমৃত্যু মামলার ময়নাতদন্তে হত্যার আলামত পাওয়া গেলে বা পরিবার সন্দেহ করলে নিয়মিত খুন/যৌতুক হত্যার এফআইআর বা নারাজি দাখিল করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ১৭৪: আত্মহত্যা বা অস্বাভাবিক মৃত্যুতে পুলিশ ম্যাজিস্ট্রেটকে জানিয়ে স্থানীয় সাক্ষীদের সামনে সুরতহাল প্রতিবেদন করবে এবং সন্দেহ থাকলে ময়নাতদন্তের জন্য পাঠাবে।',
      coreRuleEn: 'CrPC s.174: Requires police upon suicide or suspicious/unnatural death to inform Magistrate, draw inquest report before 2+ local witnesses, and send body for post-mortem.',
      appliesWhen: 'সন্দেহজনক বা অস্বাভাবিক মৃত্যুর সুরতহাল ও ময়নাতদন্ত প্রক্রিয়া জানতে চাইলে।',
      doesNotApplyWhen: 'পুলিশ হেফাজতে মৃত্যু (যেখানে নির্যাতন ও হেফাজতে মৃত্যু নিবারণ আইন ২০১৩ প্রযোজ্য)।',
      forum: 'থানা (UD Case) / এক্সিকিউটিভ ও জুডিসিয়াল ম্যাজিস্ট্রেট',
    },
  },
  {
    id: 'crpc-190',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 190',
    title: {
      en: 'Three Ways a Magistrate Takes Cognizance of an Offence (Section 190)',
      bn: 'ম্যাজিস্ট্রেট কোন ৩টি উপায়ে ফৌজদারি অপরাধ আমলে (Cognizance) নেন (ধারা ১৯০)',
    },
    keywords: ['crpc 190 cognizance', 'magistrate complaint cognizance', 'মামলা আমলে নেওয়া ১৯০', 'ফৌজদারি কার্যবিধি ১৯০'],
    plainExplanation: {
      en: 'A Chief Metropolitan/District Magistrate or empowered Judicial Magistrate takes cognizance of an offence: (a) upon receiving a direct citizen complaint (CR Case under s.200), (b) upon a police report (charge sheet/GR Case), or (c) upon information from any person/own knowledge.',
      bn: 'ধারা ১৯০ অনুযায়ী প্রথম শ্রেণির বা ক্ষমতাপ্রাপ্ত জুডিসিয়াল ম্যাজিস্ট্রেট ৩ভাবে অপরাধ আমলে নিতে পারেন: (ক) ভুক্তভোগীর সরাসরি লিখিত নালিশের (সিআর মামলা) মাধ্যমে, (খ) পুলিশের লিখিত তদন্ত প্রতিবেদনের (জিআর/চার্জশিট) মাধ্যমে, বা (গ) নিজস্ব জ্ঞান/তথ্যের ভিত্তিতে।',
    },
    caution: {
      en: 'If police refuse an FIR under s.154 or submit a biased final report (FRT), citizens can file a Naraji petition under s.190/200.',
      bn: 'থানা মামলা না নিলে বা চূড়ান্ত প্রতিবেদনে অসন্তুষ্ট হলে ম্যাজিস্ট্রেট আদালতে ধারা ১৯০/২০০ অনুযায়ী নারাজি বা সরাসরি নালিশি মামলা করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ১৯০: ম্যাজিস্ট্রেট (ক) নাগরিকের নালিশ (CR), (খ) পুলিশের প্রতিবেদন (GR), বা (গ) নিজস্ব তথ্যের ভিত্তিতে অপরাধ আমলে নিতে পারেন।',
      coreRuleEn: 'CrPC s.190: Magistrates take cognizance of offences upon (a) private complaint, (b) police report, or (c) third-party information/own knowledge.',
      appliesWhen: 'আদালত কীভাবে সরাসরি নালিশ বা পুলিশের রিপোর্ট আমলে নেন তা বুঝতে চাইলে।',
      doesNotApplyWhen: 'দেওয়ানি মোকদ্দমা বা প্রশাসনিক ট্রাইব্যুনালের আবেদন।',
      forum: 'চিফ জুডিসিয়াল / মেট্রোপলিটন ম্যাজিস্ট্রেট আদালত',
    },
  },
  {
    id: 'crpc-241a',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 241A',
    title: {
      en: 'Discharge of Accused Before Magistrate Trial If Charge is Groundless (Section 241A)',
      bn: 'ম্যাজিস্ট্রেট আদালতে ভিত্তিহীন অভিযোগ প্রমাণিত হলে বিচারের আগেই অব্যাহতি (Discharge) (ধারা ২৪১ক)',
    },
    keywords: ['crpc 241a discharge', 'false criminal case discharge magistrate', 'মামলা থেকে অব্যাহতি ২৪১ক', 'ভিত্তিহীন মামলা খারিজ', 'ফৌজদারি কার্যবিধি ২৪১ক'],
    plainExplanation: {
      en: 'When an accused appears before a Magistrate, after examining the police report/record and hearing both sides, if the Magistrate considers the charge to be groundless, the Magistrate MUST discharge the accused and record reasons.',
      bn: 'ধারা ২৪১ক অনুযায়ী ম্যাজিস্ট্রেট আদালতে মামলার নথি ও উভয় পক্ষের বক্তব্য শুনে যদি দেখা যায় আসামির বিরুদ্ধে আনা অভিযোগ ভিত্তিহীন, তবে আদালত চার্জ গঠন না করে কারণ লিপিবদ্ধ করে আসামিকে অব্যাহতি (Discharge) দেবেন।',
    },
    caution: {
      en: 'In Sessions Court trials, the parallel discharge provision before framing charge is Section 265C.',
      bn: 'দায়রা আদালতে চার্জ গঠনের আগে অব্যাহতির আবেদন করতে হয় ধারা ২৬৫গ অনুযায়ী।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ২৪১ক: ম্যাজিস্ট্রেট আদালতে নথি ও শুনানি শেষে অভিযোগ ভিত্তিহীন মনে হলে চার্জ গঠন না করেই আসামিকে অব্যাহতি (Discharge) দেওয়ার বিধান।',
      coreRuleEn: 'CrPC s.241A: Empowers Magistrate upon considering record and hearing parties to discharge the accused if the charge appears groundless.',
      appliesWhen: 'মিথ্যা বা ভিত্তিহীন ফৌজদারি মামলায় বিচার শুরুর আগেই অব্যাহতির (Discharge) আবেদন করতে চাইলে।',
      doesNotApplyWhen: 'দায়রা আদালতের মামলায় (সেখানে ধারা ২৬৫গ প্রযোজ্য)।',
      forum: 'জুডিসিয়াল / মেট্রোপলিটন ম্যাজিস্ট্রেট আদালত',
    },
  },
  {
    id: 'crpc-250',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 250',
    title: {
      en: 'Compensation Up to 50,000 BDT (+ 6 Months / 1 Lakh Fine) for False Criminal Case (Section 250)',
      bn: 'মিথ্যা ও হয়রানিমূলক ফৌজদারি মামলায় ৫০,০০০ টাকা ক্ষতিপূরণ ও ৬ মাস কারাদণ্ড/১ লক্ষ জরিমানা (ধারা ২৫০)',
    },
    keywords: ['crpc 250 false case compensation', 'vexatious complaint compensation', 'মিথ্যা মামলার ক্ষতিপূরণ', 'হয়রানিমূলক মামলা শাস্তি', 'ফৌজদারি কার্যবিধি ২৫০'],
    plainExplanation: {
      en: 'When a Magistrate discharges or acquits an accused and finds the complaint/information was false and frivolous or vexatious, the Magistrate shall require the complainant to show cause and award up to 50,000 BDT compensation (25,000 for 3rd Class Magistrate), AND under s.250(5) may additionally impose up to 6 months jail or 1 lakh BDT fine.',
      bn: 'ধারা ২৫০ অনুযায়ী ম্যাজিস্ট্রেট মামলায় আসামিকে অব্যাহতি বা খালাস দেওয়ার সময় যদি দেখেন অভিযোগটি মিথ্যা ও হয়রানিমূলক, তবে কারণ দর্শানো শেষে অভিযোগকারীকে আসামির অনুকূলে অনধিক 50,000 টাকা ক্ষতিপূরণের নির্দেশ দেবেন; পাশাপাশি ধারা ২৫০(৫)-এ অতিরিক্ত অনধিক 6 মাস কারাদণ্ড বা 1 লক্ষ টাকা জরিমানাও করতে পারেন।',
    },
    caution: {
      en: 'Section 250 compensation is ordered at the time of discharge/acquittal—explicitly pray for s.250 action in your final arguments; false dowry/rape complaints under Nari o Shishu have separate Section 17.',
      bn: 'খালাস বা অব্যাহতির শুনানির সময়ই আদালতের কাছে ধারা ২৫০ অনুযায়ী ক্ষতিপূরণের আবেদন জানাতে হয়; নারী ও শিশু মামলার মিথ্যা অভিযোগে ধারা ১৭ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ২৫০: মিথ্যা ও হয়রানিমূলক মামলা প্রমাণিত হলে ম্যাজিস্ট্রেট অনধিক 50,000 টাকা ক্ষতিপূরণ এবং ধারা ২৫০(৫)-এ অতিরিক্ত 6 মাস জেল বা 1 লক্ষ টাকা জরিমানা করতে পারেন।',
      coreRuleEn: 'CrPC s.250: On discharge/acquittal in false/vexatious cases, Magistrate awards up to 50,000 BDT compensation plus up to 6 months jail or 1 lakh BDT fine under s.250(5).',
      appliesWhen: 'মিথ্যা ও হয়রানিমূলক ফৌজদারি মামলা থেকে খালাস পেয়ে ক্ষতিপূরণ ও বিচার চাইলে।',
      doesNotApplyWhen: 'দেওয়ানি মিথ্যা মামলায় (সেখানে CPC ধারা ৩৫ক প্রযোজ্য) বা নারী ও শিশু আইনে (সেখানে ধারা ১৭)।',
      forum: 'ম্যাজিস্ট্রেট আদালত',
    },
  },
  {
    id: 'crpc-265c',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 265C',
    title: {
      en: 'Discharge Before Sessions Court Trial When Evidence Fails Sufficient Ground (Section 265C)',
      bn: 'দায়রা আদালতে চার্জ গঠনের আগেই পর্যাপ্ত ভিত্তি না থাকলে অব্যাহতি (ধারা ২৬৫গ)',
    },
    keywords: ['crpc 265c discharge', 'sessions court discharge', 'দায়রা আদালতে অব্যাহতি ২৬৫গ', 'ফৌজদারি কার্যবিধি ২৬৫গ'],
    plainExplanation: {
      en: 'In a Sessions Court trial, after considering the case record, documents, and hearing both prosecution and accused, if the Judge finds there is no sufficient ground for proceeding against the accused, the Judge MUST discharge the accused and record reasons.',
      bn: 'ধারা ২৬৫গ অনুযায়ী দায়রা আদালতে বিচার শুরুর আগে মামলার নথিপত্র পর্যালোচনা ও উভয় পক্ষের শুনানি শেষে বিচারকের নিকট আসামির বিরুদ্ধে বিচার অগ্রসর হওয়ার পর্যাপ্ত কারণ না থাকলে বিচারক কারণ উল্লেখ করে আসামিকে অব্যাহতি দেবেন।',
    },
    caution: {
      en: 'If a s.265C discharge petition is wrongly rejected despite abuse of process, the accused can seek quashing/revision under s.439 or s.561A.',
      bn: 'অব্যাহতির আবেদন নামঞ্জুর হলে ন্যায়বিচারের স্বার্থে উচ্চ আদালতে রিভিশন বা ধারা ৫৬১ক-তে কোয়াশিংয়ের আবেদন করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ২৬৫গ: দায়রা আদালতে নথি ও উভয় পক্ষের শুনানি শেষে পর্যাপ্ত ভিত্তি না পাওয়া গেলে বিচারক আসামিকে চার্জ গঠনের আগেই অব্যাহতি দেবেন।',
      coreRuleEn: 'CrPC s.265C: Sessions Judge must discharge accused with recorded reasons if case record and hearing show no sufficient ground to proceed.',
      appliesWhen: 'দায়রা জজ বা বিশেষ ট্রাইব্যুনালে মিথ্যা মামলার চার্জ গঠনের আগে অব্যাহতি চাইতে।',
      doesNotApplyWhen: 'ম্যাজিস্ট্রেট আদালতে বিচার্য মামলায় (সেখানে ধারা ২৪১ক প্রযোজ্য)।',
      forum: 'দায়রা জজ আদালত (Court of Sessions)',
    },
  },
  {
    id: 'crpc-403',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 403',
    title: {
      en: 'Double Jeopardy Protection: Person Once Convicted or Acquitted Cannot Be Retried (Section 403)',
      bn: 'একই অপরাধে দুইবার বিচার নিষিদ্ধ (Double Jeopardy / দোবারা দোষ বারিত) (ধারা ৪০৩)',
    },
    keywords: ['crpc 403 double jeopardy', 'same offence second trial', 'একই অপরাধে দুইবার মামলা নয়', 'দোবারা দোষ ৪০৩', 'ফৌজদারি কার্যবিধি ৪০৩'],
    plainExplanation: {
      en: 'A person tried by a competent Court for an offence and convicted or acquitted shall NOT be liable to be tried again for the same offence or on the same facts while such conviction or acquittal remains in force (complementing Constitution Article 35(2)).',
      bn: 'ধারা ৪০৩ অনুযায়ী উপযুক্ত আদালতে কোনো ব্যক্তি একটি অপরাধে দোষী সাব্যস্ত বা খালাসপ্রাপ্ত হলে সেই রায় বহাল থাকা অবস্থায় একই অপরাধ বা একই ঘটনার ভিত্তিতে তাকে দ্বিতীয়বার বিচার করা যাবে না (সংবিধানের অনুচ্ছেদ ৩৫(২)-এর সাথে সামঞ্জস্যপূর্ণ)।',
    },
    caution: {
      en: 'Note explanation: mere discharge under s.241A or dismissal of a complaint without full trial acquittal does not equate to an "acquittal" under s.403.',
      bn: 'আগের মামলায় গুণাগুণ বিচারে চূড়ান্ত খালাস বা সাজা হয়ে থাকলে কেবল তখনই ধারা ৪০৩-এর বারণ প্রযোজ্য—কেবল অব্যাহতিতে নয়।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ৪০৩: উপযুক্ত আদালতে একই অপরাধে একবার সাজা বা খালাস হলে সেই সিদ্ধান্ত বহাল থাকা পর্যন্ত একই ঘটনায় আর বিচার করা যায় না।',
      coreRuleEn: 'CrPC s.403: Bars retrial for the same offence or on the same facts once convicted or acquitted by a competent court while order remains in force.',
      appliesWhen: 'একবার খালাস বা শাস্তি পাওয়ার পরও একই ঘটনায় নতুন করে ফৌজদারি মামলা দিলে।',
      doesNotApplyWhen: 'দেওয়ানি মামলার পুনর্বিচার বারণে (সেখানে CPC ধারা ১১ রেস জুডিকাটা) বা বিচার-পূর্ব অব্যাহতিতে।',
      forum: 'সংশ্লিষ্ট ফৌজদারি আদালত / হাইকোর্ট বিভাগ',
    },
  },
  {
    id: 'crpc-491',
    actId: 'act_crpc_1898',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'against_state_writ',
    sectionNumber: 'Section 491',
    title: {
      en: 'Habeas Corpus Power of High Court Division Against Illegal Detention (Section 491)',
      bn: 'বেআইনি আটক থেকে মুক্তির জন্য হাইকোর্টের হ্যাবিয়াস কর্পাস নির্দেশ (ধারা ৪৯১)',
    },
    keywords: ['crpc 491 habeas corpus', 'illegal police detention high court', 'অবৈধ আটক মুক্তি ৪৯১', 'হ্যাবিয়াস কর্পাস', 'ফৌজদারি কার্যবিধি ৪৯১'],
    plainExplanation: {
      en: 'Empowers the High Court Division to direct that any person within its appellate criminal jurisdiction be brought before the Court or set at liberty immediately if illegally or improperly detained in public or private custody.',
      bn: 'ধারা ৪৯১ অনুযায়ী সরকারি বা ব্যক্তিগত জিম্মায় কাউকে বেআইনি বা অনুপযুক্তভাবে আটকে রাখা হলে হাইকোর্ট বিভাগ আটক ব্যক্তিকে আদালতে হাজির করার ও অবিলম্বে মুক্তি দেওয়ার নির্দেশ দিতে পারেন।',
    },
    caution: {
      en: 'Citizens commonly file either under Section 491 CrPC (Criminal Miscellaneous) or Article 102(2)(b)(i) Constitution writ for habeas corpus.',
      bn: 'অবৈধ পুলিশি আটক বা গুমের ঘটনায় হাইকোর্টে CrPC ধারা ৪৯১ অথবা সংবিধানের ১০২ অনুচ্ছেদে হ্যাবিয়াস কর্পাস রিট করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'ফৌজদারি কার্যবিধি ধারা ৪৯১: সরকারি বা ব্যক্তিগত হেফাজতে বেআইনিভাবে আটকে রাখা ব্যক্তিকে আদালতে হাজির ও তাৎক্ষণিক মুক্তির আদেশ দেওয়ার ক্ষমতা হাইকোর্ট বিভাগের রয়েছে।',
      coreRuleEn: 'CrPC s.491: Empowers High Court Division to order production and release of anyone illegally or improperly detained in public or private custody.',
      appliesWhen: 'থানা বা কোনো ব্যক্তি বা সংস্থা বেআইনিভাবে কাউকে আটকে রাখলে হাইকোর্টে জরুরি মুক্তি চাইতে।',
      doesNotApplyWhen: 'আদালতের বৈধ রিমান্ড বা দণ্ডাদেশের অধীনে কারাবাসে।',
      forum: 'বাংলাদেশ সুপ্রিম কোর্টের হাইকোর্ট বিভাগ',
    },
  },

  // ======================== 3. Code of Civil Procedure, 1908 (12 active sections) ========================
  {
    id: 'cpc-10',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 10',
    title: {
      en: 'Stay of Subsequent Suit on Same Issue Between Same Parties (Res Sub Judice) (Section 10)',
      bn: 'একই বিষয়ে পূর্বের মামলা বিচারাধীন থাকলে পরবর্তী দেওয়ানি মামলা স্থগিতকরণ (ধারা ১০)',
    },
    keywords: ['cpc section 10', 'res sub judice', 'stay second civil suit', 'একই বিষয়ে চলমান মামলা স্থগিত', 'দেওয়ানি কার্যবিধি ১০'],
    plainExplanation: {
      en: 'No Court shall proceed with the trial of any subsequent suit in which the matter in issue is directly and substantially in issue in a previously instituted pending suit between the same parties under the same title.',
      bn: 'ধারা ১০ অনুযায়ী একই পক্ষদের মধ্যে একই মূল বিষয়ে পূর্ববর্তী একটি দেওয়ানি মামলা ইতিমধ্যে বিচারাধীন থাকলে, একই বিষয়ে দায়ের করা পরবর্তী দ্বিতীয় মামলার বিচার কার্যক্রম স্থগিত (Stay) থাকবে।',
    },
    caution: {
      en: 'Section 10 stays an ongoing parallel suit; Section 11 (Res Judicata) permanently bars suing again after final judgment.',
      bn: 'পূর্বের মামলা চলমান থাকলে ধারা ১০-এ দ্বিতীয়টি স্থগিত হয়; আর রায় হয়ে চূড়ান্ত নিষ্পত্তি হলে ধারা ১১-তে দ্বিতীয়টি বারিত হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১০: একই পক্ষ ও একই মূল বিষয়ে পূর্বের একটি দেওয়ানি মামলা বিচারাধীন থাকলে পরবর্তী মামলার বিচার স্থগিত রাখতে হবে।',
      coreRuleEn: 'CPC s.10 (Res Sub Judice): Stays trial of any subsequent civil suit where the same matter is already pending in a prior suit between the same parties.',
      appliesWhen: 'আগের একটি দেওয়ানি মামলা চলমান থাকতেই প্রতিপক্ষ একই বিষয়ে আরেকটি নতুন দেওয়ানি মামলা করলে।',
      doesNotApplyWhen: 'আগের মামলাটি চূড়ান্তভাবে নিষ্পত্তি হয়ে গেলে (সেখানে ধারা ১১ রেস জুডিকাটা প্রযোজ্য)।',
      forum: 'পরবর্তী মামলা পরিচালনাকারী দেওয়ানি আদালত',
    },
  },
  {
    id: 'cpc-20',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 20',
    title: {
      en: 'Where Civil Suits (Money/Contract/Damages) Are Filed: Residence or Cause of Action (Section 20)',
      bn: 'টাকা বা চুক্তির দেওয়ানি মামলা কোন জেলার আদালতে করতে হবে (ধারা ২০)',
    },
    keywords: ['cpc section 20', 'territorial jurisdiction civil suit', 'কোথায় দেওয়ানি মামলা করতে হবে', 'দেওয়ানি কার্যবিধি ২০'],
    plainExplanation: {
      en: 'Civil suits (other than immovable property covered by ss.16–19) must be instituted in a court within whose local jurisdiction either the defendant resides/carries on business OR the cause of action wholly or partly arose.',
      bn: 'ধারা ২০ অনুযায়ী জমি-সংক্রান্ত বিশেষ ক্ষেত্র ছাড়া টাকা আদায়, চুক্তি বা ক্ষতিপূরণের দেওয়ানি মামলা এমন আদালতে করতে হবে যেখানে বিবাদী বসবাস/ব্যবসা করেন অথবা মামলার কারণ (সম্পূর্ণ বা আংশিক) উদ্ভব হয়েছে।',
    },
    caution: {
      en: 'Remember suits strictly regarding immovable land title/partition go where the land is situated (Section 16 CPC), and wives’ family suits benefit from Family Courts Act 2023 s.6.',
      bn: 'জমির মালিকানা ও দখলের মামলা জমি যেখানে অবস্থিত সেখানকার আদালতে (ধারা ১৬) এবং স্ত্রীর পারিবারিক মামলা পারিবারিক আদালত আইন ধারা ৬ অনুযায়ী দায়ের হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ২০: স্থাবর সম্পত্তির বিশেষ বিধান ছাড়া অন্যান্য দেওয়ানি মামলা বিবাদীর বাসস্থান/ব্যবসার এলাকায় বা মামলার কারণ উদ্ভব হওয়া স্থানের আদালতে দায়ের করতে হয়।',
      coreRuleEn: 'CPC s.20: Suits outside s.16–19 immovable rules are filed where defendant resides/works OR where cause of action arose wholly or partly.',
      appliesWhen: 'টাকা, চুক্তি বা ক্ষতিপূরণের দেওয়ানি মামলা কোন জেলার আদালতে করতে হবে তা জানতে চাইলে।',
      doesNotApplyWhen: 'স্থাবর জমির মালিকানা/বণ্টন মামলা (ধারা ১৬ অনুযায়ী জমি যে এলাকায়) বা পারিবারিক আদালত আইন ২০২৩।',
      forum: 'উপযুক্ত এখতিয়ারসম্পন্ন দেওয়ানি আদালত',
    },
  },
  {
    id: 'cpc-35a',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 35A',
    title: {
      en: 'Compensatory Costs Up to 50,000 BDT for False or Vexatious Civil Claims (Section 35A)',
      bn: 'মিথ্যা ও হয়রানিমূলক দেওয়ানি মামলা বা জবাব দিলে ৫০,০০০ টাকা পর্যন্ত ক্ষতিপূরণ (ধারা ৩৫ক)',
    },
    keywords: ['cpc 35a compensatory costs', 'false civil suit compensation bangladesh', 'মিথ্যা দেওয়ানি মামলায় জরিমানা', 'দেওয়ানি কার্যবিধি ৩৫ক'],
    plainExplanation: {
      en: 'If a party objects at the earliest stage that a civil claim or defence is false or vexatious and it is disallowed, the Court must record reasons and award compensatory costs up to 50,000 BDT (subject to its pecuniary jurisdiction limit).',
      bn: 'ধারা ৩৫ক অনুযায়ী দেওয়ানি মামলায় কোনো পক্ষের দাবি বা জবাব মিথ্যা ও হয়রানিমূলক প্রমাণিত হয়ে নামঞ্জুর হলে, আপত্তিকারীর পক্ষে আদালত কারণ উল্লেখ করে সর্বোচ্চ 50,000 টাকা পর্যন্ত ক্ষতিপূরণমূলক খরচের আদেশ দিতে পারেন।',
    },
    caution: {
      en: 'Raise the s.35A false-claim objection explicitly in your written statement / petition early in the proceeding.',
      bn: 'জবাবে শুরুতেই মামলাটি মিথ্যা ও হয়রানিমূলক উল্লেখ করে ধারা ৩৫ক অনুযায়ী ক্ষতিপূরণ খরচ দাবি করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৩৫ক: দেওয়ানি মামলায় মিথ্যা ও হয়রানিমূলক দাবি বা জবাব প্রমাণিত হলে আদালত অনধিক 50,000 টাকা পর্যন্ত ক্ষতিপূরণমূলক খরচ (Compensatory Costs) মঞ্জুর করতে পারেন।',
      coreRuleEn: 'CPC s.35A: Authorizes Civil Courts to award up to 50,000 BDT compensatory costs against disallowed false or vexatious claims/defences.',
      appliesWhen: 'কেউ মিথ্যা ও হয়রানিমূলক দেওয়ানি মামলা করলে বা মিথ্যা জবাব দিলে ক্ষতিপূরণ চাইতে।',
      doesNotApplyWhen: 'ফৌজদারি মিথ্যা মামলায় (সেখানে CrPC ধারা ২৫০ প্রযোজ্য) বা আপিল পর্যায়ে।',
      forum: 'বিচারিক দেওয়ানি আদালত (আদেশ আপিলযোগ্য ধারা ১০৪(১)(ff)-তে)',
    },
  },
  {
    id: 'cpc-60',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 60',
    title: {
      en: 'Property Liable to Decree Attachment & Protected Exempt Items (Tools, Dwelling, Basic Wages) (Section 60)',
      bn: 'ডিক্রি জারিতে যেসব সম্পত্তি ক্রোকযোগ্য ও যেসব জিনিস (যন্ত্রপাতি, কৃষক ঘর, মজুরি) ক্রোক করা নিষিদ্ধ (ধারা ৬০)',
    },
    keywords: ['cpc 60 attachment exempt property', 'execution attachment salary tools', 'ডিক্রি জারিতে কী ক্রোক করা যায় না', 'দেওয়ানি কার্যবিধি ৬০'],
    plainExplanation: {
      en: 'Lists saleable property liable to attachment in civil decree execution (lands, houses, goods, money, cheques, shares) while strictly EXEMPTING necessary wearing apparel, cooking vessels, bedding, artisan tools, an agriculturist’s cattle/seed/dwelling house, basic labourer wages, pensions, and stipends.',
      bn: 'ধারা ৬০ অনুযায়ী দেওয়ানি ডিক্রি আদায়ে ঋণীর জমি, বাড়ি, চেক, শেয়ার ও অস্থাবর সম্পত্তি ক্রোক করা যায়; তবে পরনের কাপড়, রান্নার বাসন, বিছানা, কারিগরের যন্ত্রপাতি, কৃষকের হালের গরু-বীজ-বসতঘর, শ্রমিকের মজুরি ও পেনশন ক্রোক করা সম্পূর্ণ নিষিদ্ধ।',
    },
    caution: {
      en: 'If an execution officer unlawfully attaches exempt artisan tools, farmer dwelling/cattle, or protected wages/pension, object immediately under s.60.',
      bn: 'জারি মামলায় আইনগতভাবে অব্যাহতিপ্রাপ্ত নিত্যপ্রয়োজনীয় সামগ্রী বা পেনশন ক্রোকের চেষ্টা হলে ধারা ৬০ দেখিয়ে আদালতে আপত্তি করুন।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৬০: জারি মামলায় জমি-বাড়ি-অর্থ ক্রোকযোগ্য হলেও পরিধেয় বস্ত্র, রান্নার জিনিস, কারিগরের যন্ত্রপাতি, কৃষকের বসতবাড়ি ও পেনশন/মজুরি ক্রোক করা নিষিদ্ধ।',
      coreRuleEn: 'CPC s.60: Permits attachment of debtor’s saleable assets while exempting clothes, cooking utensils, artisan tools, agriculturist houses/cattle, basic wages & pensions.',
      appliesWhen: 'দেওয়ানি ডিক্রি জারিতে কোন কোন সম্পত্তি ক্রোক করা যাবে এবং কোনগুলো রক্ষা পাবে তা জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি অর্থদণ্ড আদায় বা অর্থঋণ আদালতের বিশেষ বন্ধকী সম্পত্তি নিলামে।',
      forum: 'দেওয়ানি জারি আদালত',
    },
  },
  {
    id: 'cpc-94',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 94',
    title: {
      en: 'Temporary Injunction (Stay Order), Attachment Before Judgment & Receiver Powers (Section 94)',
      bn: 'দেওয়ানি মামলায় অস্থায়ী নিষেধাজ্ঞা (Temporary Injunction / Stay), ক্রোক ও রিসিভার নিয়োগ (ধারা ৯৪)',
    },
    keywords: ['cpc 94 temporary injunction', 'stay order land bangladesh', 'অস্থায়ী নিষেধাজ্ঞা', 'জমিতে স্টে অর্ডার', 'দেওয়ানি কার্যবিধি ৯৪'],
    plainExplanation: {
      en: 'To prevent ends of justice from being defeated during a civil suit, Section 94 empowers the Court (alongside First Schedule Order XXXIX rules) to grant temporary injunctions (stopping illegal construction/sale/eviction), order arrest/attachment before judgment, appoint a receiver, and punish disobedience with civil prison or property attachment.',
      bn: 'ধারা ৯৪ অনুযায়ী দেওয়ানি মামলা চলমান থাকাকালে ন্যায়বিচার ব্যাহত হওয়া ঠেকাতে (তফসিল ১ আদেশ ৩৯-এর সাথে পড়ে) আদালত প্রতিপক্ষের বিরুদ্ধে অস্থায়ী নিষেধাজ্ঞা (Temporary Injunction / স্থিতাবস্থা), মামলার আগে সম্পত্তি ক্রোক বা রিসিভার নিয়োগ দিতে পারেন; আর নিষেধাজ্ঞা অমান্য করলে দেওয়ানি জেল ও সম্পত্তি ক্রোকের আদেশ দিতে পারেন।',
    },
    caution: {
      en: 'Abusing an injunction on insufficient grounds triggers up to 10,000 BDT compensation against the applicant under Section 95.',
      bn: 'ভিত্তিহীন কারণে প্রতিপক্ষকে হয়রানি করতে নিষেধাজ্ঞা নিলে ধারা ৯৫ অনুযায়ী আবেদনকারীর ওপর ১০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৯৪: মামলা চলাকালে জমি বিক্রি, নির্মাণ বা দখলচ্যুতি ঠেকাতে আদালত অস্থায়ী নিষেধাজ্ঞা (Injunction/Stay), ক্রোক ও রিসিভার নিয়োগের আদেশ দিতে পারেন এবং অমান্যকারীর বিরুদ্ধে ব্যবস্থা নিতে পারেন।',
      coreRuleEn: 'CPC s.94: Empowers Civil Courts (with Order XXXIX) to grant temporary injunctions, arrest/attachment before judgment, appoint receivers, and punish disobedience.',
      appliesWhen: 'দেওয়ানি মামলা চলার সময় প্রতিপক্ষ জমি বিক্রি বা দখল পরিবর্তন করতে চাইলে স্টে/নিষেধাজ্ঞা চাইতে।',
      doesNotApplyWhen: 'ফৌজদারি ১৪৪/১৪৫ ধারার শান্তিভঙ্গের জরুরি আদেশে (তা নির্বাহী ম্যাজিস্ট্রেটের এখতিয়ার)।',
      forum: 'বিচারিক দেওয়ানি আদালত (আদেশ আপিলযোগ্য আদেশ ৪৩ বিধি ১-এ)',
    },
  },
  {
    id: 'cpc-95',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 95',
    title: {
      en: 'Compensation Up to 10,000 BDT for Obtaining Injunction or Attachment on Insufficient Grounds (Section 95)',
      bn: 'অপর্যাপ্ত বা মিথ্যা কারণে নিষেধাজ্ঞা (Injunction) বা ক্রোক নেওয়ার ক্ষতিপূরণ ১০,০০০ টাকা (ধারা ৯৫)',
    },
    keywords: ['cpc 95 wrongful injunction compensation', 'ভুয়া নিষেধাজ্ঞায় ক্ষতিপূরণ', 'দেওয়ানি কার্যবিধি ৯৫'],
    plainExplanation: {
      en: 'If an arrest, attachment, or temporary injunction was obtained on insufficient grounds, or the plaintiff’s suit fails without reasonable ground, the defendant may apply to the Court for up to 10,000 BDT reasonable compensation.',
      bn: 'ধারা ৯৫ অনুযায়ী অপর্যাপ্ত বা ভিত্তিহীন কারণে কেউ অস্থায়ী নিষেধাজ্ঞা বা ক্রোকের আদেশ নিয়ে প্রতিপক্ষের ক্ষতি করলে বা যুক্তিসংগত কারণ ছাড়া করা মামলায় হারলে বিবাদী আদালতে অনধিক 10,000 টাকা পর্যন্ত ক্ষতিপূরণ পেতে পারেন।',
    },
    caution: {
      en: 'An order determining a Section 95 application bars filing a separate subsequent civil suit for the same injury.',
      bn: 'ধারা ৯৫-এ নিষ্পত্তির পর একই বিষয়ে আলাদা নতুন ক্ষতিপূরণের মামলা চলে না।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৯৫: ভিত্তিহীন বা অপর্যাপ্ত কারণে কারও বিরুদ্ধে অস্থায়ী নিষেধাজ্ঞা বা ক্রোক নিলে বিবাদীর আবেদনে আদালত অনধিক 10,000 টাকা ক্ষতিপূরণ দিতে পারেন।',
      coreRuleEn: 'CPC s.95: Allows defendant to recover up to 10,000 BDT compensation if an arrest, attachment, or temporary injunction was obtained on insufficient grounds.',
      appliesWhen: 'প্রতিপক্ষ হয়রানির উদ্দেশ্যে মিথ্যা তথ্যে নিষেধাজ্ঞা (Stay) নিয়ে ক্ষতি করলে।',
      doesNotApplyWhen: 'সম্পূর্ণ মিথ্যা মূল মামলার খরচ আদায়ে (ধারা ৩৫ক-তে ৫০,০০০ টাকা পর্যন্ত প্রযোজ্য)।',
      forum: 'বিচারিক দেওয়ানি আদালত (আদেশ আপিলযোগ্য ধারা ১০৪-এ)',
    },
  },
  {
    id: 'cpc-96',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 96',
    title: {
      en: 'Right to First Appeal Against Original Civil Decree (Excludes Consent Decrees) (Section 96)',
      bn: 'দেওয়ানি আদালতের মূল ডিক্রির বিরুদ্ধে প্রথম আপিল (আপোস ডিক্রিতে নয়) (ধারা ৯৬)',
    },
    keywords: ['cpc 96 civil appeal', 'first appeal original decree', 'দেওয়ানি মামলার রায়ের আপিল', 'দেওয়ানি কার্যবিধি ৯৬'],
    plainExplanation: {
      en: 'Provides a statutory right of appeal from every decree passed in original civil jurisdiction (including ex parte decrees), EXCEPT no appeal lies from a decree passed by the Court with the consent of parties (such as Section 89A mediation or compromise).',
      bn: 'ধারা ৯৬ অনুযায়ী দেওয়ানি আদালতের মূল ডিক্রির (এবং একতরফা ডিক্রির) বিরুদ্ধে উচ্চতর আদালতে আপিল করা যায়; তবে উভয় পক্ষের সম্মতি বা আপোস (যেমন ধারা ৮৯ক মধ্যস্থতা)-এর মাধ্যমে প্রদত্ত ডিক্রির বিরুদ্ধে কোনো আপিল চলে না।',
    },
    caution: {
      en: 'Note that Bangladesh omitted Section 100 (Second Appeal) CPC—against appellate decrees or non-appealable orders, check Section 115 Civil Revision.',
      bn: 'মনে রাখবেন, বাংলাদেশে সিপিসি ধারা ১০০ (দ্বিতীয় আপিল) বিলুপ্ত করা হয়েছে—আপিলের ডিক্রির বিরুদ্ধে প্রতিকার ধারা ১১৫ অনুযায়ী রিভিশন।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ৯৬: মূল দেওয়ানি আদালতের রায় ও ডিক্রির (একতরফা ডিক্রিসহ) বিরুদ্ধে আপিল করা যায়; তবে পক্ষগণের সম্মতি বা আপোস ডিক্রির বিরুদ্ধে আপিল চলে না।',
      coreRuleEn: 'CPC s.96: Grants appeal against every original decree (including ex parte), EXCEPT no appeal lies from a consent/compromise decree.',
      appliesWhen: 'দেওয়ানি মামলায় হেরে গেলে রায় ও ডিক্রির বিরুদ্ধে আপিল করার নিয়ম জানতে।',
      doesNotApplyWhen: 'ধারা ৮৯ক বা আপোসমূলে প্রদত্ত ডিক্রিতে, অথবা যেখানে কেবল রিভিশন চলে (ধারা ১১৫)।',
      forum: 'জেলা জজ আদালত / হাইকোর্ট বিভাগ (মূল্যমান অনুযায়ী)',
    },
  },
  {
    id: 'cpc-104',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 104',
    title: {
      en: 'Appealable Civil Orders (s.35A Costs, s.95 Compensation, Fines & Injunctions) (Section 104)',
      bn: 'কোন কোন দেওয়ানি আদেশের বিরুদ্ধে সরাসরি আপিল চলে (ধারা ১০৪)',
    },
    keywords: ['cpc 104 appealable orders', 'appeal miscellaneous order cpc', 'কোন আদেশে আপিল চলে', 'দেওয়ানি কার্যবিধি ১০৪'],
    plainExplanation: {
      en: 'Specifies which interim/miscellaneous orders are appealable (orders under s.35A, s.95, civil fines/arrest outside execution, and orders explicitly listed in rules like Order XLIII Rule 1 injunctions), with no further appeal from an appellate order under this section.',
      bn: 'ধারা ১০৪ অনুযায়ী কেবল তালিকাভুক্ত আদেশগুলোর বিরুদ্ধে আপিল চলে (যেমন ধারা ৩৫ক, ৯৫, জরিমানা/দেওয়ানি আটক এবং আদেশ ৪৩ বিধি ১ অনুযায়ী নিষেধাজ্ঞা সংক্রান্ত আদেশ); অন্যান্য আপিল-অযোগ্য আদেশে ধারা ১১৫ অনুযায়ী রিভিশন করতে হয়।',
    },
    caution: {
      en: 'Under s.104(2), no second appeal lies from an appellate miscellaneous order; only Civil Revision under s.115(1)/(4) may apply if error of law exists.',
      bn: 'মিস আপিলে প্রদত্ত আদেশের বিরুদ্ধে আর দ্বিতীয় আপিল চলে না; আইনগত ত্রুটি থাকলে ধারা ১১৫ অনুযায়ী রিভিশন করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১০৪: কেবল ধারা ৩৫ক, ৯৫ ও বিধি দ্বারা অনুমোদিত আদেশের (যেমন নিষেধাজ্ঞা) বিরুদ্ধে সরাসরি মিস আপিল চলে; মিস আপিলের আদেশের ওপর আর আপিল চলে না।',
      coreRuleEn: 'CPC s.104: Lists orders open to appeal (s.35A, s.95, fines/civil arrest, Rule-specified orders like injunctions); bars second appeal from appellate order.',
      appliesWhen: 'কোনো অন্তর্বর্তীকালীন দেওয়ানি আদেশের বিরুদ্ধে আপিল হবে নাকি রিভিশন হবে তা নির্ধারণে।',
      doesNotApplyWhen: 'মূল ডিক্রির আপিলে (যা ধারা ৯৬-এ হয়) বা আপিল-অযোগ্য আদেশে (ধারা ১১৫ রিভিশন)।',
      forum: 'জেলা জজ আদালত / হাইকোর্ট বিভাগ',
    },
  },
  {
    id: 'cpc-114',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 114',
    title: {
      en: 'Review of Judgment or Order by the Same Civil Court (Section 114)',
      bn: 'রায় বা আদেশ প্রদানকারী একই দেওয়ানি আদালতে রিভিউ (পুনর্বিবেচনা) আবেদন (ধারা ১১৪)',
    },
    keywords: ['cpc 114 review judgment', 'civil court review application', 'দেওয়ানি রায়ের রিভিউ', 'দেওয়ানি কার্যবিধি ১১৪'],
    plainExplanation: {
      en: 'Allows an aggrieved party to apply for review to the SAME court that passed a decree or order (where no appeal lies, or where appeal is allowed but not yet filed) on grounds such as discovery of decisive new evidence or an error apparent on the face of the record (under Order XLVII).',
      bn: 'ধারা ১১৪ অনুযায়ী কোনো দেওয়ানি আদেশ বা ডিক্রিতে নতুন গুরুত্বপূর্ণ প্রমাণ আবিষ্কার হলে বা রেকর্ডে স্পষ্ট ভুল থাকলে (যে ক্ষেত্রে আপিল চলে না, বা আপিল চললেও আপিল করা হয়নি) রায়দানকারী একই আদালতে রিভিউ (Review) আবেদন করা যায়।',
    },
    caution: {
      en: 'If you have already preferred an appeal, a subsequent review petition before the lower court under s.114 is NOT maintainable.',
      bn: 'একবার উচ্চ আদালতে আপিল দায়ের করে ফেললে নিচের আদালতে ধারা ১১৪ অনুযায়ী আর রিভিউ করা যায় না।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১১৪: আপিল করা না হয়ে থাকলে নতুন গুরুত্বপূর্ণ প্রমাণ বা রেকর্ডে স্পষ্ট ভুলের কারণে রায়দানকারী একই দেওয়ানি আদালতে রিভিউ (Review) চাওয়া যায়।',
      coreRuleEn: 'CPC s.114: Permits applying for review before the same court that passed a decree/order (if unappealable or unappealed) on apparent error or new evidence.',
      appliesWhen: 'আপিল না করেই রায়দানকারী আদালতে নতুন দলিল বা স্পষ্ট ভুল সংশোধনে রিভিউ চাইতে।',
      doesNotApplyWhen: 'ক্লারিক্যাল/সংখ্যার ভুল সংশোধনে (ধারা ১৫২ দ্রুততর) বা আপিল দায়ের হয়ে গেলে।',
      forum: 'রায়/আদেশ প্রদানকারী একই দেওয়ানি আদালত',
    },
  },
  {
    id: 'cpc-121',
    actId: 'act_cpc_1908',
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 121',
    title: {
      en: 'Legal Force of First Schedule Orders & Rules (Plaint, Ex-Parte Set Aside, Injunctions) (Section 121)',
      bn: 'দেওয়ানি কার্যবিধির প্রথম তফসিলের আদেশ ও বিধিমালার (আর্জি, একতরফা ডিক্রি রদ, নিষেধাজ্ঞা) আইনি কার্যকারিতা (ধারা ১২১)',
    },
    keywords: ['cpc 121 first schedule rules', 'order 39 order 9 order 7 effect', 'প্রথম তফসিলের বিধি কার্যকরতা', 'দেওয়ানি কার্যবিধি ১২১'],
    plainExplanation: {
      en: 'Declares that the Rules in the First Schedule (covering Order VII Rule 11 plaint rejection, Order IX Rule 13 setting aside ex parte decrees, Order XXXIX temporary injunctions, Order XXI execution) have full statutory effect as if enacted in the body of the Code.',
      bn: 'ধারা ১২১ অনুযায়ী দেওয়ানি কার্যবিধির প্রথম তফসিলে থাকা সব আদেশ ও বিধি (যেমন আদেশ ৭ বিধি ১১ আর্জি প্রত্যাখ্যান, আদেশ ৯ বিধি ১৩ একতরফা ডিক্রি রদ, আদেশ ৩৯ অস্থায়ী নিষেধাজ্ঞা) মূল আইনের অংশ হিসেবে সমান আইনি ক্ষমতাসম্পন্ন।',
    },
    caution: {
      en: 'Procedural Orders in the First Schedule can be updated by the Supreme Court via its Rule Committee under Sections 122–127.',
      bn: 'দেওয়ানি মামলায় মূল ধারার পাশাপাশি প্রথম তফসিলের আদেশ ও বিধি অনুসরণ বাধ্যতামূলক।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১২১: প্রথম তফসিলের সব আদেশ ও বিধি (আর্জি খারিজ, একতরফা ডিক্রি রদ, নিষেধাজ্ঞা ও জারি পদ্ধতি) মূল আইনের অংশের মতোই পূর্ণ আইনি ক্ষমতাসম্পন্ন।',
      coreRuleEn: 'CPC s.121: Declares First Schedule Rules (Order VII, Order IX, Order XXI, Order XXXIX) have full force as if enacted in the body of the CPC.',
      appliesWhen: 'সিপিসি-র তফসিলের আদেশ ও বিধিমালা মূল আইনের মতো বাধ্যতামূলক কি না তা জানতে চাইলে।',
      doesNotApplyWhen: 'ফৌজদারি কার্যবিধি (CrPC) বা অর্থঋণ আদালতের বিশেষ বিধানে।',
      forum: 'সকল দেওয়ানি আদালত',
    },
  },
  {
    id: 'cpc-144',
    actId: 'act_cpc_1908',
    categories: ['land', 'rights'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 144',
    title: {
      en: 'Restitution When a Decree Is Reversed or Modified on Appeal (Section 144)',
      bn: 'আপিলে আগের রায় বা ডিক্রি উল্টে গেলে জমি বা টাকা ফেরত পাওয়ার বিধান (Restitution) (ধারা ১৪৪)',
    },
    keywords: ['cpc 144 restitution', 'reverse decree get land back', 'আপিলে ডিক্রি বাতিল হলে সম্পত্তি ফেরত', 'দেওয়ানি কার্যবিধি ১৪৪'],
    plainExplanation: {
      en: 'Where a decree is varied or reversed (in appeal/revision), the court of first instance SHALL upon application restore the parties to the exact position they would have held before the overturned decree—ordering refund of money, interest, mesne profits, or return of possession without a separate new suit.',
      bn: 'ধারা ১৪৪ অনুযায়ী নিম্ন আদালতের ডিক্রির বলে এক পক্ষ টাকা বা জমির দখল নেওয়ার পর আপিলে বা রিভিশনে ওই ডিক্রি বাতিল বা পরিবর্তিত হলে—নতুন কোনো মামলা ছাড়াই মূল আদালত ক্ষতিগ্রস্ত পক্ষকে জমি, টাকা, সুদ ও ক্ষতিপূরণ ফেরত (Restitution) দেওয়ার আদেশ দেবেন।',
    },
    caution: {
      en: 'Because s.144 bars filing a separate suit for restitution, always apply directly inside the original trial court of first instance.',
      bn: 'নতুন আলাদা মামলা না করে মূল বিচারিক আদালতেই ধারা ১৪৪-এ প্রত্যাবর্তন (Restitution) চাইতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১৪৪: আপিল বা রিভিশনে আগের ডিক্রি বাতিল/পরিবর্তিত হলে নতুন মামলা ছাড়াই মূল আদালত সেই ডিক্রিতে আদায়কৃত জমি, দখল ও টাকা সুদসহ ফেরত দেওয়ার আদেশ দেবেন।',
      coreRuleEn: 'CPC s.144: When a decree is varied/reversed, the trial court must upon application restore money/property/mesne profits without a separate suit.',
      appliesWhen: 'আপিলে ডিক্রি বাতিল হওয়ার পর আগে হারানো টাকা বা জমির দখল ফেরত পেতে চাইলে।',
      doesNotApplyWhen: 'আগের ডিক্রি বহাল থাকা অবস্থায় বা আপোস ডিক্রিতে।',
      forum: 'মূল প্রথম বিচারিক দেওয়ানি আদালত',
    },
  },
  {
    id: 'cpc-152',
    actId: 'act_cpc_1908',
    categories: ['rights', 'land'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 152',
    title: {
      en: 'Correction of Clerical or Arithmetical Mistakes in Judgments & Decrees (Section 152)',
      bn: 'আদালতের রায় বা ডিক্রিতে করণিক বা সংখ্যার ভুল (দাগ/খতিয়ান/হিসাব) সংশোধন (ধারা ১৫২)',
    },
    keywords: ['cpc 152 clerical error decree', 'correct typo judgment decree', 'ডিক্রির ভুল সংশোধন ১৫২', 'দাগ নম্বর ভুল সংশোধন', 'দেওয়ানি কার্যবিধি ১৫২'],
    plainExplanation: {
      en: 'Allows the Court at any time (on its own motion or on any party’s application) to correct clerical or arithmetical mistakes or accidental slips/omissions (such as wrong plot/khatian numbers or summation typos) in judgments, decrees, or orders.',
      bn: 'ধারা ১৫২ অনুযায়ী আদালতের রায়, ডিক্রি বা আদেশে অনিচ্ছাকৃত করণিক বা সংখ্যার ভুল (যেমন দাগ নম্বর, খতিয়ান বা টাকার যোগফল টাইপো) থাকলে আদালত যেকোনো সময় নিজ উদ্যোগে বা পক্ষের আবেদনে তা সংশোধন করতে পারেন।',
    },
    caution: {
      en: 'Section 152 fixes accidental clerical/arithmetical slips ONLY—to challenge the substantive legal reasoning, you need Review (s.114), Appeal (s.96), or Revision (s.115).',
      bn: 'কেবল টাইপিং বা হিসাবের ভুল সংশোধনে ধারা ১৫২ প্রযোজ্য; রায়ের মূল সিদ্ধান্ত বদলাতে হলে রিভিউ (১১৪) বা আপিল (৯৬) করতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'দেওয়ানি কার্যবিধি ধারা ১৫২: রায়, ডিক্রি বা আদেশে অনিচ্ছাকৃত করণিক, টাইপিং বা হিসাবের ভুল থাকলে আদালত যেকোনো সময় তা সংশোধন করতে পারেন।',
      coreRuleEn: 'CPC s.152: Empowers Civil Courts at any time to correct clerical/arithmetical mistakes or accidental slips in judgments, decrees, or orders.',
      appliesWhen: 'আদালতের ডিক্রিতে জমির দাগ/খতিয়ান বা টাকার অঙ্কে করণিক বা টাইপিং ভুল থাকলে।',
      doesNotApplyWhen: 'বিচারকের মূল আইনি সিদ্ধান্ত পরিবর্তন করতে চাইলে (তা আপিল ধারা ৯৬ বা রিভিউ ধারা ১১৪)।',
      forum: 'রায়/ডিক্রি প্রদানকারী দেওয়ানি আদালত',
    },
  },

  // ======================== 4. Evidence Act, 1872 (7) ========================
  {
    id: 'evidence-27',
    actId: 'act_evidence_1872',
    categories: ['threats', 'rights'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 27',
    title: {
      en: 'Information Leading to Discovery of Fact/Weapon in Police Custody (Section 27)',
      bn: 'পুলিশ হেফাজতে আসামির তথ্যের ভিত্তিতে আলামত বা অস্ত্র উদ্ধার প্রমাণযোগ্য (ধারা ২৭)',
    },
    keywords: ['evidence act 27 recovery', 'discovery of weapon confession', 'আলামত উদ্ধার ২৭', 'সাক্ষ্য আইন ২৭'],
    plainExplanation: {
      en: 'While confessions to police are inadmissible under ss.25–26, Section 27 creates a narrow exception: ONLY that exact portion of information given by an accused in police custody which distinctly leads to discovery of a physical fact/weapon/looted object may be proved.',
      bn: 'ধারা ২৭ অনুযায়ী পুলিশের কাছে দেওয়া স্বীকারোক্তি ধারা ২৫-২৬-এ অগ্রহণযোগ্য হলেও, পুলিশ হেফাজতে থাকা আসামির দেওয়া তথ্যের ঠিক যে অংশের ভিত্তিতে বাস্তবে কোনো অস্ত্র, লাশ বা চোরাই আলামত উদ্ধার হয়—শুধু সেইটুকু তথ্য আদালতে প্রমাণ করা যায়।',
    },
    caution: {
      en: 'Only the discovery statement directly connected to the recovered object is admissible—NOT an admission of guilt like "the knife I used to kill".',
      bn: 'শুধু বস্তু উদ্ধারের অংশটুকুই গ্রহণযোগ্য, "আমি খুন করেছি"—এ ধরনের দোষ স্বীকার অংশ আদালতে গ্রহণযোগ্য হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ২৭: পুলিশ হেফাজতে থাকা আসামির যে তথ্যের ভিত্তিতে বাস্তবে কোনো অস্ত্র বা আলামত উদ্ধার হয়, কেবল সেই উদ্ধার-সংক্রান্ত অংশটুকু আদালতে প্রমাণযোগ্য।',
      coreRuleEn: 'Evidence Act s.27: Narrow exception to ss.25–26 allowing proof ONLY of the exact portion of custody information that distinctly leads to physical discovery.',
      appliesWhen: 'পুলিশ হেফাজতে থাকা আসামির দেখানো জায়গা থেকে অস্ত্র বা চোরাই মাল উদ্ধার হলে।',
      doesNotApplyWhen: 'কোনো বস্তু বা নতুন তথ্য উদ্ধার ছাড়া পুলিশি স্বীকারোক্তি (তা ধারা ২৫-২৬-এ সম্পূর্ণ বাতিল)।',
      forum: 'ফৌজদারি বিচারিক আদালত',
    },
  },
  {
    id: 'evidence-32',
    actId: 'act_evidence_1872',
    categories: ['threats', 'rights'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 32',
    title: {
      en: 'Dying Declaration & Statements of Deceased/Unavailable Persons (Section 32)',
      bn: 'মৃত্যুকালীন ঘোষণা (Dying Declaration) ও মৃত ব্যক্তির বক্তব্য সাক্ষ্য হিসেবে গ্রহণযোগ্য (ধারা ৩২)',
    },
    keywords: ['evidence act 32 dying declaration', 'মৃত্যুকালীন জবানবন্দি', 'মৃত ব্যক্তির বক্তব্য প্রমাণ', 'সাক্ষ্য আইন ৩২'],
    plainExplanation: {
      en: 'Written or verbal statements by a person who is dead or cannot be found/produced are relevant in specific cases—most critically s.32(1) Dying Declaration (statements regarding the cause of death or circumstances of the transaction leading to death), business records, pedigree, or declarations against self-interest.',
      bn: 'ধারা ৩২ অনুযায়ী মৃত বা নিখোঁজ ব্যক্তির লিখিত বা মৌখিক বক্তব্য কিছু বিশেষ ক্ষেত্রে সাক্ষ্য হিসেবে গ্রহণযোগ্য—বিশেষত ধারা ৩২(১) অনুযায়ী মৃত্যুর কারণ বা মৃত্যুর ঘটনা সম্পর্কে মৃত ব্যক্তির মৃত্যুকালীন ঘোষণা (Dying Declaration)।',
    },
    caution: {
      en: 'A dying declaration recorded reliably (preferably before a doctor, Magistrate, or independent witnesses) can carry high evidentiary weight if proven truthful.',
      bn: 'হাসপাতালে মুমূর্ষু রোগীর মৃত্যুকালীন জবানবন্দি চিকিৎসক, ম্যাজিস্ট্রেট বা নিরপেক্ষ সাক্ষীর সামনে রেকর্ড করা হলে আদালতে অত্যন্ত গুরুত্ব পায়।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ৩২: মৃত ব্যক্তির মৃত্যুকালীন ঘোষণা (মৃত্যুর কারণ সংক্রান্ত বক্তব্য) এবং নির্ধারিত ক্ষেত্রে মৃত/নিখোঁজ ব্যক্তির প্রাসঙ্গিক বিবৃতি আদালতে প্রমাণযোগ্য।',
      coreRuleEn: 'Evidence Act s.32: Makes statements by deceased/unavailable persons admissible in listed cases, notably s.32(1) dying declarations on cause of death.',
      appliesWhen: 'হামলা, অ্যাসিড বা যৌতুক নির্যাতনে মৃত্যুর আগে ভুক্তভোগী কারও নাম বলে গেলে।',
      doesNotApplyWhen: 'ভুক্তভোগী বেঁচে থাকলে সাধারণ মৌখিক শোনা-কথা (Hearsay) প্রমাণ হিসেবে চলে না।',
      forum: 'ফৌজদারি ও দেওয়ানি বিচারিক আদালত',
    },
  },
  {
    id: 'evidence-91',
    actId: 'act_evidence_1872',
    categories: ['land', 'rights', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 91',
    title: {
      en: 'Terms of Written Contract/Deed Must Be Proved by the Document Itself (Section 91)',
      bn: 'লিখিত চুক্তি বা জমির দলিলের শর্তাবলি মৌখিক সাক্ষ্যে নয়, মূল দলিল দিয়েই প্রমাণ করতে হবে (ধারা ৯১)',
    },
    keywords: ['evidence act 91 documentary evidence', 'prove deed terms by document', 'লিখিত দলিলের প্রমাণ ৯১', 'সাক্ষ্য আইন ৯১'],
    plainExplanation: {
      en: 'When contract terms, grants, or property dispositions have been reduced to a document (or are required by law to be in writing), NO evidence other than the document itself (or lawful secondary evidence where allowed) may prove those terms.',
      bn: 'ধারা ৯১ অনুযায়ী কোনো চুক্তি, দান বা সম্পত্তি হস্তান্তরের শর্ত লিখিত দলিলের আকারে লিপিবদ্ধ হলে বা আইনত লিখিত হওয়া বাধ্যতামূলক হলে, সেই শর্তাবলি প্রমাণে মৌখিক সাক্ষ্য চলবে না—মূল দলিলই (বা বৈধ মাধ্যমিক সাক্ষ্য) দাখিল করতে হবে।',
    },
    caution: {
      en: 'Always preserve signed original deeds/contracts and registered certified copies; digital records follow s.65B alongside s.91.',
      bn: 'জমি বা ব্যবসার চুক্তি লিখিত হলে কেবল মুখের কথায় শর্ত দাবি করা যায় না—মূল বা জাবেদা নকল দলিল থাকতে হবে।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ৯১: চুক্তি বা সম্পত্তির দলিল লিখিত হলে তার শর্তাবলি কেবল ওই দলিল (বা অনুমোদিত মাধ্যমিক সাক্ষ্য) দিয়েই প্রমাণ করতে হবে, মুখের কথায় নয়।',
      coreRuleEn: 'Evidence Act s.91: When contracts or property grants are reduced to writing, terms can only be proved by the document itself (or admissible secondary evidence).',
      appliesWhen: 'লিখিত চুক্তি বা দলিল থাকা সত্ত্বেও কোনো পক্ষ কেবল মুখে শর্ত দাবি করলে।',
      doesNotApplyWhen: 'মৌখিক লেনদেন যা লিখিত হয়নি এবং আইনত লেখা বাধ্যতামূলকও নয়।',
      forum: 'সকল দেওয়ানি ও ফৌজদারি আদালত',
    },
  },
  {
    id: 'evidence-92',
    actId: 'act_evidence_1872',
    categories: ['land', 'consumer'],
    primaryCategory: 'land',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 92',
    title: {
      en: 'Exclusion of Oral Evidence to Contradict or Vary a Written Deed/Contract (Section 92)',
      bn: 'লিখিত দলিল বা চুক্তির বিপরীতে মৌখিক কথা দিয়ে শর্ত বদলানো নিষিদ্ধ (ধারা ৯২)',
    },
    keywords: ['evidence act 92 oral vs written', 'contradict written deed oral', 'দলিলের বিপরীতে মৌখিক সাক্ষ্য নয়', 'সাক্ষ্য আইন ৯২'],
    plainExplanation: {
      en: 'Once a written contract or property deed is proved under s.91, parties generally CANNOT offer oral agreements to contradict, vary, add to, or subtract from its written terms—EXCEPT provisos allowing proof of fraud, intimidation, illegality, want of consideration, or separate uninconsistent oral terms.',
      bn: 'ধারা ৯২ অনুযায়ী লিখিত দলিল বা চুক্তি প্রমাণিত হওয়ার পর পক্ষগণ সাধারণত মৌখিক সাক্ষ্য দিয়ে ওই দলিলের শর্ত পরিবর্তন, সংযোজন বা খণ্ডন করতে পারবেন না; তবে প্রতারণা, ভয়ভীতি বা অবৈধতা প্রমাণে ব্যতিক্রম (Proviso 1) প্রযোজ্য।',
    },
    caution: {
      en: 'Under Proviso 1 of s.92, oral & external evidence IS admissible to prove fraud, coercion, mistake, or forgery that invalidates a deed!',
      bn: 'সাবধান: প্রতারণা বা জোরপূর্বক স্বাক্ষর নেওয়া প্রমাণ করতে হলে ধারা ৯২-এর ১ নং শর্তাংশ অনুযায়ী সাক্ষ্য দেওয়া যায়।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ৯২: লিখিত দলিল বা চুক্তি প্রমাণিত হলে মৌখিক সাক্ষ্য দিয়ে তার শর্ত বদলানো বা অস্বীকার করা নিষিদ্ধ (ব্যতিক্রম: প্রতারণা, ভয়ভীতি বা জালিয়াতি প্রমাণে)।',
      coreRuleEn: 'Evidence Act s.92: Excludes oral evidence to contradict, vary, or alter proved written deeds/contracts, except to prove fraud, intimidation, mistake, or illegality.',
      appliesWhen: 'স্বাক্ষরিত লিখিত দলিল বা চুক্তির বাইরে গিয়ে প্রতিপক্ষ মুখে ভিন্ন শর্ত দাবি করলে।',
      doesNotApplyWhen: 'দলিলটি প্রতারণা বা জোর করে করানো হয়েছে তা প্রমাণ করতে হলে (Proviso 1)।',
      forum: 'দেওয়ানি আদালত (Civil Court)',
    },
  },
  {
    id: 'evidence-115',
    actId: 'act_evidence_1872',
    categories: ['land', 'rights', 'consumer'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 115',
    title: {
      en: 'Rule of Estoppel: Cannot Deny Truth of Prior Representation Relied Upon (Section 115)',
      bn: 'এস্টপেল (প্রতিবন্ধক নীতি): নিজের আগের আশ্বাসে অন্যকে পদক্ষেপে বাধ্য করে পরে তা অস্বীকার নিষিদ্ধ (ধারা ১১৫)',
    },
    keywords: ['evidence act 115 estoppel', 'estoppel principle bangladesh', 'এস্টপেল নীতি', 'প্রতিবন্ধক নীতি', 'সাক্ষ্য আইন ১১৫'],
    plainExplanation: {
      en: 'When one person intentionally causes another to believe something to be true and act upon that belief (e.g., selling land while claiming ownership), neither that person nor their representative can later deny its truth against the relying party.',
      bn: 'ধারা ১১৫ অনুযায়ী কোনো ব্যক্তি ইচ্ছাকৃতভাবে কথা, কাজ বা নীরবতার মাধ্যমে অন্য কাউকে কোনো বিষয়ে বিশ্বাস করিয়ে সেই অনুযায়ী পদক্ষেপ নিতে (যেমন টাকা/জমি লেনদেন) প্ররোচিত করলে, পরবর্তীতে তিনি বা তার প্রতিনিধি আদালতে সেই কথা অস্বীকার করতে পারবেন না।',
    },
    caution: {
      en: 'There is generally no estoppel against a mandatory statutory prohibition ("no estoppel against statute").',
      bn: 'স্পষ্ট আইনি নিষেধাজ্ঞার বিপরীতে এস্টপেল নীতি কার্যকর হয় না।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ১১৫ (এস্টপেল): একজন ব্যক্তি অন্যকে বিশ্বাস করিয়ে সেই অনুযায়ী কাজ করানোর পর আদালতে নিজ ও উত্তরসূরির পূর্বের অবস্থান অস্বীকার করতে পারবেন না।',
      coreRuleEn: 'Evidence Act s.115 (Estoppel): Bars a person/representative from denying the truth of a fact they intentionally caused another to believe and act upon.',
      appliesWhen: 'আগে লিখিত/আচরণগত সম্মতি বা মালিকানা দেখিয়ে লেনদেন করার পর প্রতিপক্ষ এখন অস্বীকার করলে।',
      doesNotApplyWhen: 'কোনো সংবিধিবদ্ধ আইনের স্পষ্ট লঙ্ঘনের ক্ষেত্রে (No estoppel against statute)।',
      forum: 'সকল দেওয়ানি ও বিচারিক আদালত',
    },
  },
  {
    id: 'evidence-132',
    actId: 'act_evidence_1872',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 132',
    title: {
      en: 'Witness Compelled to Answer Protected Against Self-Incriminating Criminal Use (Section 132)',
      bn: 'আদালতে সাক্ষ্য দিতে বাধ্য হলে উত্তরটি সাক্ষীর বিরুদ্ধে ফৌজদারি মামলায় ব্যবহার নিষিদ্ধ (ধারা ১৩২)',
    },
    keywords: ['evidence act 132 witness self incrimination', 'compelled witness protection', 'সাক্ষীর আত্ম-অভিযোগ সুরক্ষা', 'সাক্ষ্য আইন ১৩২'],
    plainExplanation: {
      en: 'A witness cannot refuse to answer a relevant question merely because it may criminate them—HOWEVER, the Proviso strictly protects the witness: no compelled answer can subject the witness to arrest or prosecution or be proved against them in any criminal proceeding (except prosecution for giving false evidence).',
      bn: 'ধারা ১৩২ অনুযায়ী আদালতে কোনো সাক্ষী নিজের বিপদ হতে পারে এই অজুহাতে প্রাসঙ্গিক প্রশ্নের উত্তর দিতে অস্বীকার করতে পারবেন না; তবে আইনি সুরক্ষা হলো—আদালত কর্তৃক বাধ্য হয়ে দেওয়া ওই উত্তর সাক্ষীর বিরুদ্ধে কোনো ফৌজদারি মামলা বা গ্রেফতারে প্রমাণ হিসেবে ব্যবহার করা যাবে না (মিথ্যা সাক্ষ্য ছাড়া)।',
    },
    caution: {
      en: 'Object visibly if forced to answer beyond what is relevant, or seek explicit judicial record that the answer was compelled under s.132.',
      bn: 'একজন অভিযুক্তকে জোর করে নিজের বিরুদ্ধে সাক্ষী বানানো যাবে না (সংবিধান অনুচ্ছেদ ৩৫(৪)); কেবল সাধারণ সাক্ষীর ক্ষেত্রেই ধারা ১৩২ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ১৩২: সাক্ষী বিপদের অজুহাতে প্রাসঙ্গিক প্রশ্ন এড়াতে পারেন না; তবে বাধ্য হয়ে দেওয়া ওই উত্তর তার বিরুদ্ধে ফৌজদারি মামলা বা গ্রেফতারে প্রমাণ হিসেবে ব্যবহার নিষিদ্ধ।',
      coreRuleEn: 'Evidence Act s.132: Witness cannot refuse relevant questions on self-incrimination grounds, but no compelled answer may be used to arrest/prosecute them (except perjury).',
      appliesWhen: 'আদালতে সাক্ষী নিজের দায় বা ঝুঁকিপূর্ণ বিষয়ে প্রশ্ন করলে তার সুরক্ষা জানতে।',
      doesNotApplyWhen: 'ফৌজদারি মামলার আসামিকে নিজের বিরুদ্ধে সাক্ষ্য দিতে বাধ্য করার ক্ষেত্রে (সংবিধান ৩৫(৪))।',
      forum: 'সকল দেওয়ানি ও ফৌজদারি আদালত',
    },
  },
  {
    id: 'evidence-145',
    actId: 'act_evidence_1872',
    categories: ['rights', 'threats'],
    primaryCategory: 'rights',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 145',
    title: {
      en: 'Cross-Examination as to Witness’s Previous Written Statements (GD/FIR/161) (Section 145)',
      bn: 'সাক্ষীর পূর্ববর্তী লিখিত বিবৃতি (এজাহার/১৬১ জবানবন্দি) নিয়ে জেরা ও স্ববিরোধ প্রমাণ (ধারা ১৪৫)',
    },
    keywords: ['evidence act 145 cross examination', 'contradict witness 161 statement', 'সাক্ষীর জেরা স্ববিরোধ', '১৬১ ধারায় কন্ট্রাডিকশন', 'সাক্ষ্য আইন ১৪৫'],
    plainExplanation: {
      en: 'A witness may be cross-examined as to previous written statements (e.g., FIR, GD, CrPC s.161 police statement, previous affidavit) without showing the writing first—but if intending to contradict the witness with it, their attention MUST first be drawn to the specific contradictory passages.',
      bn: 'ধারা ১৪৫ অনুযায়ী সাক্ষীকে তার আগের লিখিত বক্তব্য (যেমন এফআইআর, জিডি, ১৬১ ধারায় পুলিশকে দেওয়া বক্তব্য বা পূর্বের হলফনামা) নিয়ে জেরা করা যায়; তবে পূর্বের বক্তব্য দিয়ে সাক্ষীকে মিথ্যা/স্ববিরোধী প্রমাণ করতে চাইলে জেরার সময় ওই নির্দিষ্ট অংশ সাক্ষীর নজরে আনা বাধ্যতামূলক।',
    },
    caution: {
      en: 'Properly confronting a witness with s.161 contradictions via s.145 during trial is essential to weaken fabricated prosecution claims.',
      bn: 'ট্রায়ালে সাক্ষী এজাহার বা ১৬১ জবানবন্দি থেকে ভিন্ন কথা বললে ধারা ১৪৫ মেনে জেরায় তা রেকর্ড করাতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'সাক্ষ্য আইন ধারা ১৪৫: সাক্ষীর আগের লিখিত বিবৃতি (জিডি/এফআইআর/১৬১) দিয়ে জেরা করা যায়; তবে স্ববিরোধ প্রমাণ করতে ওই নির্দিষ্ট অংশ সাক্ষীকে দেখিয়ে মনোযোগ আকর্ষণ বাধ্যতামূলক।',
      coreRuleEn: 'Evidence Act s.145: Permits cross-examining witness on prior written statements (FIR/161); before contradicting them, specific parts must be brought to their attention.',
      appliesWhen: 'আদালতে সাক্ষী আগের দেওয়া বক্তব্য বা ১৬১ জবানবন্দির উল্টো কথা বললে কীভাবে জেরায় প্রমাণ করবেন।',
      doesNotApplyWhen: 'সাক্ষীর কেবল মৌখিক পূর্ববক্তব্যের ক্ষেত্রে (লিখিত বিবৃতির জন্যই ধারা ১৪৫)।',
      forum: 'বিচারিক দেওয়ানি ও ফৌজদারি আদালত',
    },
  },

  // ======================== 5. Contract Act, 1872 (7) ========================
  {
    id: 'contract-56',
    actId: 'act_contract_1872',
    categories: ['consumer', 'land'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 56',
    title: {
      en: 'Agreement to Do Impossible Act / Supervening Frustration Is Void (Section 56)',
      bn: 'অসম্ভব কাজ করার চুক্তি বা চুক্তির পর কাজটি আইনত/বাস্তবে অসম্ভব হলে তা বাতিল (ধারা ৫৬)',
    },
    keywords: ['contract act 56', 'impossible act contract void', 'frustration of contract', 'অসম্ভব চুক্তি বাতিল', 'চুক্তি আইন ৫৬'],
    plainExplanation: {
      en: 'Declares an agreement to do an act impossible in itself to be void (complemented by Section 65 requiring refund of any advance/benefit received under a void or frustrated contract).',
      bn: 'ধারা ৫৬ অনুযায়ী শুরু থেকেই অসম্ভব কোনো কাজের সম্মতি আইনত বাতিল (Void); আর চুক্তির পর আইনগত বা প্রাকৃতিক কারণে কাজটি অসম্ভব হলে চুক্তি বাতিল হয়ে ধারা ৬৫ অনুযায়ী নেওয়া অগ্রিম টাকা ফেরত দিতে হয়।',
    },
    caution: {
      en: 'Read Section 56 together with Section 65 when demanding refund of advance money after a contract becomes impossible to perform.',
      bn: 'চুক্তি কার্যকর করা অসম্ভব হয়ে পড়লে অগ্রিম টাকা ফেরত চাইতে ধারা ৫৬-এর সাথে ধারা ৬৫ ব্যবহার করতে হয়।',
    },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ধারা ৫৬: নিজস্বভাবেই অসম্ভব কোনো কাজ করার সম্মতি বাতিল (Void); পরবর্তীতে অসম্ভব হয়ে পড়লে ধারা ৬৫-তে অগ্রিম ফেরত প্রযোজ্য।',
      coreRuleEn: 'Contract Act s.56: An agreement to do an act impossible in itself is void (advance paid is refundable under s.65).',
      appliesWhen: 'অসম্ভব শর্তে করা চুক্তি বা পরিস্থিতির কারণে চুক্তি অকার্যকর হয়ে গেলে।',
      doesNotApplyWhen: 'কেবল জিনিসের দাম বাড়ায় বা লাভ কমে যাওয়ায় চুক্তি পালনে অনীহা (বাণিজ্যিক অসুবিধা অসম্ভবতা নয়)।',
      forum: 'দেওয়ানি আদালত (Civil Court)',
    },
  },
  {
    id: 'contract-124',
    actId: 'act_contract_1872',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 124',
    title: {
      en: 'Contract of Indemnity (Promise to Compensate Loss) (Section 124)',
      bn: 'ক্ষতিপূরণের চুক্তি বা ইন্ডেমনিটি (Contract of Indemnity)-এর সংজ্ঞা (ধারা ১২৪)',
    },
    keywords: ['contract act 124', 'contract of indemnity', 'ক্ষতিপূরণের চুক্তি ১২৪', 'ইন্ডেমনিটি চুক্তি', 'চুক্তি আইন ১২৪'],
    plainExplanation: {
      en: 'Defines a contract of indemnity as one where a party promises to save the other from loss caused by the promisor’s own conduct or by the conduct of any other person.',
      bn: 'ধারা ১২৪ অনুযায়ী যে চুক্তির মাধ্যমে এক পক্ষ অপর পক্ষকে প্রতিশ্রুতিদাতার নিজের কাজ বা অন্য কোনো ব্যক্তির কাজের ফলে হওয়া ক্ষতি থেকে রক্ষা ও ক্ষতিপূরণের অঙ্গীকার করে, তা ক্ষতিপূরণের চুক্তি (Indemnity)।',
    },
    caution: {
      en: 'Distinct from Guarantee (Section 126) which requires three parties (creditor, principal debtor, surety) rather than two.',
      bn: 'ইন্ডেমনিটিতে ২ পক্ষ থাকে; ঋণের জামিনদারি বা গ্যারান্টিতে ৩ পক্ষ (ধারা ১২৬) থাকে।',
    },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ধারা ১২৪: প্রতিশ্রুতিদাতার বা তৃতীয় ব্যক্তির কাজে হওয়া ক্ষতি পুষিয়ে দেওয়ার দ্বিপক্ষীয় অঙ্গীকারই ক্ষতিপূরণের চুক্তি (Indemnity)।',
      coreRuleEn: 'Contract Act s.124: Defines indemnity as a two-party contract promising to save another from loss caused by promisor or any third person.',
      appliesWhen: 'বাণিজ্যিক চুক্তি বা বীমা-সদৃশ ক্ষতিপূরণের অঙ্গীকারনামার বৈধতা জানতে।',
      doesNotApplyWhen: 'ঋণের জামিনদার বা ৩ পক্ষের গ্যারান্টি চুক্তিতে (সেখানে ধারা ১২৬ প্রযোজ্য)।',
      forum: 'দেওয়ানি আদালত (Civil Court)',
    },
  },
  {
    id: 'contract-126',
    actId: 'act_contract_1872',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 126',
    title: {
      en: 'Contract of Guarantee, Guarantor (Surety), Principal Debtor & Creditor (Section 126)',
      bn: 'ঋণের জামিনদারি বা গ্যারান্টি চুক্তি (Surety / Guarantor)-এর বিধান (ধারা ১২৬)',
    },
    keywords: ['contract act 126', 'guarantor surety contract', 'ঋণের জামিনদার গ্যারান্টর', 'গ্যারান্টি চুক্তি ১২৬', 'চুক্তি আইন ১২৬'],
    plainExplanation: {
      en: 'Defines a contract of guarantee (oral or written) as a promise to perform the promise or discharge the liability of a third person in case of their default—identifying the Surety (guarantor), Principal Debtor, and Creditor.',
      bn: 'ধারা ১২৬ অনুযায়ী মূল ঋণগ্রহীতা পরিশোধে ব্যর্থ হলে তৃতীয় কোনো ব্যক্তি (জামিনদার বা গ্যারান্টর/Surety) সেই দায় বা প্রতিশ্রুতি পূরণ করবেন মর্মে যে চুক্তি (লিখিত বা মৌখিক) করা হয়, তাকে গ্যারান্টি চুক্তি বলে।',
    },
    caution: {
      en: 'Think carefully before signing as a personal guarantor (Surety)—under s.128 your liability matches the borrower’s full liability!',
      bn: 'কারও ঋণ বা চাকরিতে গ্যারান্টর/জামিনদার স্বাক্ষর করার আগে সতর্ক থাকুন—মূল ব্যক্তি খেলাপি হলে ধারা ১২৮ অনুযায়ী আপনিও পুরো দায় বহন করবেন।',
    },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ধারা ১২৬: মূল ঋণগ্রহীতা খেলাপি হলে তার দায় তৃতীয় ব্যক্তি (জামিনদার/গ্যারান্টর) পরিশোধ করবেন মর্মে সম্মতিই গ্যারান্টি চুক্তি।',
      coreRuleEn: 'Contract Act s.126: Guarantee is a promise to discharge a third person’s liability upon default (involves Surety, Principal Debtor, and Creditor).',
      appliesWhen: 'ব্যাংক বা ব্যবসায়িক লেনদেনে গ্যারান্টর বা জামিনদার হওয়ার আইনি অর্থ জানতে।',
      doesNotApplyWhen: 'ফৌজদারি মামলার বেল-বন্ড জামিন (তা CrPC অনুযায়ী)।',
      forum: 'দেওয়ানি আদালত / ব্যাংক হলে অর্থঋণ আদালত',
    },
  },
  {
    id: 'contract-128',
    actId: 'act_contract_1872',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 128',
    title: {
      en: 'Guarantor’s (Surety’s) Liability Is Co-Extensive with Principal Debtor (Section 128)',
      bn: 'মূল ঋণগ্রহীতা না দিলে জামিনদারের (গ্যারান্টর) সমান দায়বদ্ধতা (ধারা ১২৮)',
    },
    keywords: ['contract act 128', 'guarantor liability loan', 'গ্যারান্টরের দায় ১২৮', 'ঋণের জামিনদার দায়বদ্ধতা', 'চুক্তি আইন ১২৮'],
    plainExplanation: {
      en: 'The liability of a guarantor (surety) is co-extensive with that of the principal debtor (covering principal plus accrued interest/charges) unless expressly limited in the contract.',
      bn: 'ধারা ১২৮ অনুযায়ী চুক্তিতে ভিন্ন কিছু লেখা না থাকলে মূল ঋণগ্রহীতা যতটুকু দায়ী (আসল, সুদ ও খরচসহ), তার গ্যারান্টর বা জামিনদারও ঠিক একই পরিমাণ অর্থ পরিশোধের জন্য সমানভাবে দায়ী।',
    },
    caution: {
      en: 'A creditor can pursue the guarantor simultaneously or upon default unless the guarantee contract stipulates otherwise.',
      bn: 'মূল ব্যক্তি টাকা না দিলে ঋণদাতা সরাসরি গ্যারান্টরের বিরুদ্ধে মামলা করতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ধারা ১২৮: চুক্তিতে ব্যতিক্রম না থাকলে মূল ঋণগ্রহীতার সম্পূর্ণ দায়ের (আসল ও সুদ) জন্য জামিনদার বা গ্যারান্টরও সমানভাবে দায়ী।',
      coreRuleEn: 'Contract Act s.128: Surety’s liability is co-extensive with the principal debtor’s liability (principal + interest/charges) unless contract states otherwise.',
      appliesWhen: 'ঋণগ্রহীতা পালিয়ে গেলে বা খেলাপি হলে গ্যারান্টরকে টাকা দিতে হবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'গ্যারান্টি চুক্তি প্রতারণায় নেওয়া হলে বা গ্যারান্টিতে স্পষ্ট সর্বোচ্চ অঙ্ক সীমিত থাকলে।',
      forum: 'দেওয়ানি আদালত / অর্থঋণ আদালত',
    },
  },
  {
    id: 'contract-148',
    actId: 'act_contract_1872',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 148',
    title: {
      en: 'Bailment: Delivery of Goods for Repair, Courier, Storage or Laundry (Section 148)',
      bn: 'কুরিয়ার, মেরামত, লন্ড্রি বা সংরক্ষণের জন্য পণ্য জিম্মায় দেওয়ার নিয়ম (Bailment) (ধারা ১৪৮)',
    },
    keywords: ['contract act 148 bailment', 'courier repair shop lost goods', 'কুরিয়ার বা দোকানে পণ্য হারালে আইন', 'বেইলমেন্ট ১৪৮', 'চুক্তি আইন ১৪৮'],
    plainExplanation: {
      en: 'Defines bailment as delivering goods by one person to another for a specific purpose (such as courier delivery, mobile/car repair, dry-cleaning, or storage) on contract that they shall be returned or disposed of per directions once accomplished.',
      bn: 'ধারা ১৪৮ অনুযায়ী মেরামত (গ্যারেজ/সার্ভিস সেন্টার), কুরিয়ার পরিবহণ, লন্ড্রি বা সংরক্ষণের উদ্দেশ্যে নির্দিষ্ট শর্তে কোনো পণ্য অন্যের কাছে জিম্মায় দেওয়া হলে (কাজ শেষে ফেরত দেওয়ার শর্তে) তা আইনত বেইলমেন্ট (Bailment) চুক্তি।',
    },
    caution: {
      en: 'Combine Contract Act ss.148 & 151 with Consumer Rights Act s.45 when a courier or repair shop loses or damages your item.',
      bn: 'সার্ভিস সেন্টার বা কুরিয়ারের জিম্মায় পণ্য নষ্ট বা হারিয়ে গেলে চুক্তি আইন ১৪৮/১৫১ ও ভোক্তা আইন ৪৫ অনুযায়ী ক্ষতিপূরণ দাবি করা যায়।',
    },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ধারা ১৪৮: মেরামত, কুরিয়ার, লন্ড্রি বা সংরক্ষণের জন্য ফেরত পাওয়ার শর্তে অন্যের কাছে পণ্য জিম্মায় দেওয়া হলে তা বেইলমেন্ট (Bailment) চুক্তি।',
      coreRuleEn: 'Contract Act s.148: Delivery of goods to another for a specific purpose (courier, repair, storage) upon contract to return/dispose per directions is bailment.',
      appliesWhen: 'কুরিয়ার, গ্যারেজ, লন্ড্রি বা সার্ভিস সেন্টারে দেওয়া পণ্য হারালে বা নষ্ট হলে।',
      doesNotApplyWhen: 'পণ্য স্থায়ীভাবে বিক্রি বা দান করলে।',
      forum: 'দেওয়ানি আদালত / ভোক্তা অধিকার অধিদপ্তর 16121 (সেবা ত্রুটি হলে)',
    },
  },
  {
    id: 'contract-151',
    actId: 'act_contract_1872',
    categories: ['consumer'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 151',
    title: {
      en: 'Bailee’s Mandatory Duty of Ordinary Care for Goods Left in Custody (Section 151)',
      bn: 'জিম্মায় রাখা পণ্যের যথাযথ যত্ন নেওয়ার আইনি বাধ্যবাধকতা (ধারা ১৫১)',
    },
    keywords: ['contract act 151 bailee care', 'service center damaged my item', 'সার্ভিস সেন্টার কুরিয়ার ক্ষতিপূরণ', 'বেইলি যত্ন ১৫১', 'চুক্তি আইন ১৫১'],
    plainExplanation: {
      en: 'In all cases of bailment, the bailee (courier, repairer, warehouse) is legally bound to take as much care of the bailed goods as a person of ordinary prudence would take of their own goods of the same bulk, quality, and value.',
      bn: 'ধারা ১৫১ অনুযায়ী কুরিয়ার, সার্ভিস সেন্টার বা সংরক্ষণকারী প্রতিষ্ঠানকে তাদের জিম্মায় থাকা গ্রাহকের পণ্যের ঠিক ততটাই যত্ন নিতে হবে যতটা একজন বিচক্ষণ ব্যক্তি নিজের সমমানের জিনিসের ক্ষেত্রে নিতেন—অবহেলায় হারালে বা নষ্ট হলে তারা দায়ী।',
    },
    caution: {
      en: 'Preserve job cards, courier booking receipts, and declared item values to hold the bailee liable for negligence.',
      bn: 'জব কার্ড, কুরিয়ার রসিদ ও পণ্যের মূল্যমানের প্রমাণ সংরক্ষণ করুন।',
    },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ধারা ১৫১: কুরিয়ার, ওয়ার্কশপ বা জিম্মাদারকে নিজের পণ্যের সমান সাধারণ বিচক্ষণতার সাথে জিম্মায় রাখা পণ্য রক্ষা করতে হবে; অবহেলায় ক্ষতি হলে তারা দায়ী।',
      coreRuleEn: 'Contract Act s.151: Bailee (courier, repairer, warehouse) must take ordinary prudent care of bailed goods as of their own goods of similar value.',
      appliesWhen: 'সার্ভিস সেন্টার বা কুরিয়ারের অবহেলায় গ্রাহকের পণ্য নষ্ট বা চুরি হলে।',
      doesNotApplyWhen: 'অপ্রতিরোধ্য দৈব দুর্ঘটনা যেখানে বেইলি পূর্ণ সতর্কতা প্রমাণ করতে পারে (ধারা ১৫২)।',
      forum: 'দেওয়ানি আদালত / ভোক্তা অধিদপ্তর 16121',
    },
  },
  {
    id: 'contract-182',
    actId: 'act_contract_1872',
    categories: ['consumer', 'work'],
    primaryCategory: 'consumer',
    applicableScope: 'private_dispute',
    sectionNumber: 'Section 182',
    title: {
      en: 'Definition of Agent & Principal (Authority to Act on Another’s Behalf) (Section 182)',
      bn: 'এজেন্ট ও প্রিন্সিপালের (প্রতিনিধিত্ব চুক্তি) সংজ্ঞা (ধারা ১৮২)',
    },
    keywords: ['contract act 182 agent principal', 'agency law bangladesh', 'এজেন্ট প্রিন্সিপাল চুক্তি', 'চুক্তি আইন ১৮২'],
    plainExplanation: {
      en: 'Defines an "agent" as a person employed to do any act for another or represent another ("principal") in dealings with third persons—forming the basis for commercial agency liability.',
      bn: 'ধারা ১৮২ অনুযায়ী যিনি অপর কোনো ব্যক্তির (প্রিন্সিপাল) পক্ষে কাজ করতে বা তৃতীয় পক্ষের সাথে লেনদেনে প্রতিনিধিত্ব করতে নিযুক্ত হন, তিনি এজেন্ট; এজেন্টের অনুমোদিত কাজের দায় প্রিন্সিপালের ওপর বর্তায়।',
    },
    caution: {
      en: 'Note that formal Power of Attorney for land/property deeds also requires compliance with the Power of Attorney Act 2012 & Registration Act.',
      bn: 'জমি-জমা হস্তান্তরে প্রতিনিধিত্বের জন্য পাওয়ার অব অ্যাটর্নি আইন, ২০১২ অনুযায়ী নিবন্ধিত দলিল প্রয়োজন হয়।',
    },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ধারা ১৮২: অপর কোনো ব্যক্তির (প্রিন্সিপাল) পক্ষে কাজ করতে বা তৃতীয় পক্ষের সাথে লেনদেনে প্রতিনিধিত্বকারী ব্যক্তি আইনত এজেন্ট।',
      coreRuleEn: 'Contract Act s.182: Defines an agent as a person employed to act for or represent another (principal) in dealings with third parties.',
      appliesWhen: 'ব্যবসায়িক এজেন্ট, প্রতিনিধি বা ব্রোকারের অনুমোদিত কাজের দায় নির্ধারণে।',
      doesNotApplyWhen: 'জমির নিবন্ধিত আমমোক্তারনামা (পাওয়ার অব অ্যাটর্নি আইন ২০১২) বা বিদেশগামী রিক্রুটিং সাব-এজেন্ট (ধারা ১৪ক অভিবাসী আইন)।',
      forum: 'দেওয়ানি আদালত (Civil Court)',
    },
  },

  // ======================== 6. Nari o Shishu Nirjatan Daman Ain, 2000 (3) ========================
  {
    id: 'nari-shishu-11',
    actId: 'act_nari_o_shishu_2000',
    categories: ['threats', 'family'],
    primaryCategory: 'threats',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 11',
    title: {
      en: 'Punishment for Dowry Death, Attempt to Kill, Grievous & Simple Hurt (Section 11)',
      bn: 'যৌতুকের জন্য মৃত্যু ঘটানো, হত্যাচেষ্টা, মারাত্মক ও সাধারণ জখমের কঠোর দণ্ড (ধারা ১১)',
    },
    keywords: ['nari o shishu 11 dowry death', 'dowry torture section 11', 'যৌতুকের জন্য হত্যা জখম', 'নারী ও শিশু ১১'],
    plainExplanation: {
      en: 'Punishes husband or his parents/relatives causing harm for dowry: (a) death -> death or life imprisonment + fine; (aa) attempt to cause death -> life or up to 12 yrs RI + fine; (b) grievous hurt -> life or 5–12 yrs RI + fine; (c) simple hurt -> 2–5 yrs RI + fine.',
      bn: 'ধারা ১১ অনুযায়ী স্বামী, শ্বশুর-শাশুড়ি বা স্বামীর পক্ষ যৌতুকের জন্য নির্যাতন করলে: (ক) মৃত্যু ঘটালে মৃত্যুদণ্ড বা যাবজ্জীবন + অর্থদণ্ড; (কক) মৃত্যু ঘটানোর চেষ্টায় যাবজ্জীবন বা ১২ বছর + অর্থদণ্ড; (খ) মারাত্মক জখমে যাবজ্জীবন বা ৫–১২ বছর; (গ) সাধারণ জখমে 2–5 বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।',
    },
    caution: {
      en: 'Mere dowry demand without physical hurt/attempt falls under Dowry Prohibition Act 2018 (up to 5 yrs); physical hurt/death for dowry falls under this Section 11.',
      bn: 'শারীরিক নির্যাতন ছাড়া শুধু যৌতুক দাবিতে যৌতুক নিরোধ আইন ২০১৮ (ধারা ৩), আর যৌতুকের জন্য মারধর/জখম/হত্যায় নারী ও শিশু আইন ধারা ১১ প্রযোজ্য।',
    },
    modelDigest: {
      coreRuleBn: 'নারী ও শিশু আইন ধারা ১১: যৌতুকের জন্য মৃত্যুতে মৃত্যুদণ্ড/যাবজ্জীবন; হত্যাচেষ্টায় যাবজ্জীবন/১২ বছর; মারাত্মক জখমে ৫–১২ বছর/যাবজ্জীবন এবং সাধারণ জখমে 2–5 বছর সশ্রম কারাদণ্ড।',
      coreRuleEn: 'Nari o Shishu Act 2000 s.11: Dowry death -> death/life; attempt -> life/up to 12y RI; grievous hurt -> life/5–12y RI; simple hurt -> 2–5y RI (+fine).',
      appliesWhen: 'যৌতুকের জন্য স্ত্রীকে মারধর, জখম, হত্যাচেষ্টা বা হত্যার ঘটনায়।',
      doesNotApplyWhen: 'কোনো শারীরিক জখম বা হত্যাচেষ্টা ছাড়া মৌখিক যৌতুক দাবি (সেখানে যৌতুক নিরোধ আইন ২০১৮ ধারা ৩)।',
      forum: 'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল / থানা / হটলাইন 109',
    },
  },
  {
    id: 'nari-shishu-18',
    actId: 'act_nari_o_shishu_2000',
    categories: ['rights', 'threats', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 18',
    title: {
      en: '30-Working-Day Investigation Deadline (Max +15 Working Days Extension) (Section 18)',
      bn: 'নারী ও শিশু নির্যাতন মামলার তদন্ত ৩০ কার্যদিবসে শেষ করার বাধ্যবাধকতা (ধারা ১৮)',
    },
    keywords: ['nari o shishu 18 investigation 30 days', 'নারী ও শিশু তদন্ত সময়সীমা', '৩০ কার্যদিবসে তদন্ত', 'নারী ও শিশু ১৮'],
    plainExplanation: {
      en: 'Investigation must be completed within 30 working days from initial offence information or Tribunal/authority order (extendable by up to 15 additional working days upon reasoned report to Tribunal/Magistrate before expiry).',
      bn: 'ধারা ১৮ অনুযায়ী প্রাথমিক তথ্য বা আদালতের আদেশ প্রাপ্তির 30 কার্যদিবসের মধ্যে তদন্ত শেষ করতে হবে; যুক্তিসংগত কারণে সময় চাইলে মেয়াদ শেষের আগেই প্রতিবেদন দিয়ে সর্বোচ্চ আরও 15 কার্যদিবস বাড়ানো যায়।',
    },
    caution: {
      en: 'If the investigating officer delays beyond statutory limits, the Tribunal/Magistrate can transfer investigation or initiate departmental action.',
      bn: 'তদন্ত কর্মকর্তা অযথা তদন্ত বিলম্ব করলে ট্রাইব্যুনালে আবেদন করে দ্রুত তদন্ত সম্পন্ন বা কর্মকর্তা পরিবর্তনের আর্জি জানানো যায়।',
    },
    modelDigest: {
      coreRuleBn: 'নারী ও শিশু আইন ধারা ১৮: নারী ও শিশু নির্যাতন মামলার তদন্ত 30 কার্যদিবসের মধ্যে শেষ করা বাধ্যতামূলক (আদালতের অনুমতিতে সর্বোচ্চ আরও 15 কার্যদিবস)।',
      coreRuleEn: 'Nari o Shishu Act 2000 s.18: Mandates investigation completion within 30 working days (extendable by 15 working days max by Tribunal/Magistrate).',
      appliesWhen: 'নারী বা শিশু নির্যাতন মামলার পুলিশ তদন্ত কত দিনের মধ্যে শেষ হতে হয় জানতে চাইলে।',
      doesNotApplyWhen: 'সাধারণ দণ্ডবিধির মামলা (যেখানে CrPC ধারা ১৬৭(৫) প্রযোজ্য)।',
      forum: 'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল / থানা',
    },
  },
  {
    id: 'nari-shishu-20',
    actId: 'act_nari_o_shishu_2000',
    categories: ['rights', 'threats', 'family'],
    primaryCategory: 'rights',
    applicableScope: 'criminal_offense',
    sectionNumber: 'Section 20',
    title: {
      en: '180-Day Trial Deadline (90 Working Days for Rape) & Continuous Hearing (Section 20)',
      bn: 'ট্রাইব্যুনালে ১৮০ কার্যদিবসে (ধর্ষণ মামলা ৯০ কার্যদিবসে) ও একটানা বিচার সমাপ্তির বিধান (ধারা ২০)',
    },
    keywords: ['nari o shishu 20 trial 180 days 90 days rape', 'ধর্ষণ বিচার ৯০ দিন', '১৮০ কার্যদিবসে বিচার', 'নারী ও শিশু ২০'],
    plainExplanation: {
      en: 'Mandates continuous daily trial once commenced; the Tribunal must finish trial within 180 working days of receiving the case—and under s.20(3A) rape cases (s.9) must be concluded within 90 working days from charge framing.',
      bn: 'ধারা ২০ অনুযায়ী ট্রাইব্যুনালে শুনানি শুরু হলে শেষ না হওয়া পর্যন্ত প্রতি কর্মদিবসে একটানা চলবে এবং মামলা প্রাপ্তির 180 কার্যদিবসের মধ্যে বিচার শেষ করতে হবে; বিশেষত ধারা ৯-এর ধর্ষণ মামলার বিচার অভিযোগ গঠনের 90 কার্যদিবসের মধ্যে সমাপ্তির বিধান রয়েছে।',
    },
    caution: {
      en: 'Section 20(4) treats officials responsible for missing trial deadlines as committing inefficiency/misconduct recorded in their ACR.',
      bn: 'শুনানি বিলম্বে কোনো সরকারি কর্মকর্তা দায়ী থাকলে ট্রাইব্যুনাল অসদাচরণ হিসেবে ACR-এ লিপিবদ্ধ করার নির্দেশ দিতে পারেন।',
    },
    modelDigest: {
      coreRuleBn: 'নারী ও শিশু আইন ধারা ২০: ট্রাইব্যুনালে প্রতি কর্মদিবসে একটানা বিচার চলে—মামলা 180 কার্যদিবসে এবং ধর্ষণ মামলা (ধারা ৯) অভিযোগ গঠনের 90 কার্যদিবসে সমাপ্তির বিধান রয়েছে।',
      coreRuleEn: 'Nari o Shishu Act 2000 s.20: Requires continuous daily trial concluded within 180 working days (and s.9 rape cases within 90 working days from charge framing).',
      appliesWhen: 'নারী ও শিশু ট্রাইব্যুনালে বিচারিক সময়সীমা ও ধর্ষণ মামলার দ্রুত বিচার বিধি জানতে চাইলে।',
      doesNotApplyWhen: 'পারিবারিক আদালতের তালাক/মোহরানা মামলা (পারিবারিক আদালত আইন ২০২৩)।',
      forum: 'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনাল',
    },
  },
];

// Insert cleanly without duplicating IDs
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
    effectiveDate: ACT_EFFECTIVE_DATE[raw.actId] || '1900-01-01',
    legalStatus: 'active',
    reviewStatus: 'verified',
    keywords: raw.keywords,
    relatedProvisions: raw.relatedProvisions || [],
  };
  if (!provMap.has(fullProv.id)) addedCount++;
  provMap.set(fullProv.id, fullProv);
}

const mergedProvs = [...provMap.values()];
fs.writeFileSync(provisionsPath, JSON.stringify(mergedProvs, null, 2) + '\n', 'utf8');
console.log(`Tier 6 expansion applied: +${addedCount} new provisions (${rawProvisions.length} upserted). Total Provisions: ${mergedProvs.length}`);
