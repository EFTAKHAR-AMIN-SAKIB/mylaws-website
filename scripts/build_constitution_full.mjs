import fs from 'fs';
import path from 'path';

const workspaceDir = process.cwd();
const provisionsPath = path.join(workspaceDir, 'src/data/corpus/provisions.json');
const extPath = path.join(workspaceDir, 'scripts/constitution_full_extracted.json');
const bnIdxPath = path.join(workspaceDir, 'scripts/const_957_bn_index.json');

const existing = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
const extracted = JSON.parse(fs.readFileSync(extPath, 'utf8'));
const bnIdx = JSON.parse(fs.readFileSync(bnIdxPath, 'utf8'));

const TODAY = '2026-12-03';

// Map Bengali article titles by normalized English Article number (1, 2A, 141C...)
const bnDigitMap = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9', 'ক': 'A', 'খ': 'B', 'গ': 'C' };
const bnTitleMap = new Map();
for (const item of bnIdx) {
  const m = item.label.match(/^([০-৯]+[কখগ]?)[।৷.\s]+(.+)$/);
  if (m) {
    const art = m[1].replace(/[০-৯কখগ]/g, (c) => bnDigitMap[c] || c);
    bnTitleMap.set(art, { bnNum: m[1], bnTitle: m[2].trim() });
  }
}

function toBnDigits(str) {
  const map = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯', A: 'ক', B: 'খ', C: 'গ' };
  return String(str).replace(/[0-9ABC]/g, (c) => map[c] || c);
}

function getPartInfo(artNum) {
  const base = parseInt(artNum, 10);
  if (base <= 7) {
    return {
      partBn: 'প্রথম ভাগ (প্রজাতন্ত্র)',
      partEn: 'Part I (The Republic)',
      forum: 'হাইকোর্ট বিভাগ (সাংবিধানিক রিট — অনুচ্ছেদ ১০২)',
      cautionBn: 'সতর্কতা: এটি প্রজাতন্ত্রের মৌলিক সাংবিধানিক কাঠামো নির্ধারণ করে; নাগরিক অধিকার লঙ্ঘিত হলে অনুচ্ছেদ ১০২ অনুযায়ী হাইকোর্টে রিট করা যায়।',
      cautionEn: 'Defines foundational Republic structure; constitutional violations may be challenged via Article 102 writ.',
      doesNotApplyWhen: 'ব্যক্তিগত লেনদেন, চাকরি বা পারিবারিক বিরোধের সরাসরি সমাধানের জন্য নয় (সেখানে সাধারণ আইন দেখুন)।',
    };
  }
  if (base <= 25) {
    return {
      partBn: 'দ্বিতীয় ভাগ (রাষ্ট্র পরিচালনার মূলনীতি)',
      partEn: 'Part II (Fundamental Principles of State Policy)',
      forum: 'রাষ্ট্রীয় নীতি-নির্দেশনা (সরাসরি আদালতে বলবৎযোগ্য নয় — অনুচ্ছেদ ৮(২))',
      cautionBn: 'সতর্কতা: সংবিধানের অনুচ্ছেদ ৮(২) অনুযায়ী দ্বিতীয় ভাগের রাষ্ট্র পরিচালনার মূলনীতিগুলো সরাসরি আদালতের মাধ্যমে বলবৎযোগ্য (enforceable) নয়; এগুলো আইন প্রণয়ন ও রাষ্ট্র পরিচালনার দিকনির্দেশনা।',
      cautionEn: 'Under Article 8(2), Part II Fundamental Principles guide governance and lawmaking and are NOT directly judicially enforceable unlike Part III Fundamental Rights.',
      doesNotApplyWhen: 'সরাসরি আদালতে মামলা করে ব্যক্তিগত সুবিধা আদায়ের জন্য নয় (অনুচ্ছেদ ৮(২) অনুযায়ী আদালতের মাধ্যমে বলবৎযোগ্য নয়)।',
    };
  }
  if (base <= 47) {
    return {
      partBn: 'তৃতীয় ভাগ (মৌলিক অধিকারের সীমাবদ্ধতা ও ব্যতিক্রম)',
      partEn: 'Part III (Fundamental Rights — Exceptions & Savings)',
      forum: 'হাইকোর্ট বিভাগ / সংবিধানিক পর্যালোচনা',
      cautionBn: 'সতর্কতা: এই অনুচ্ছেদগুলো নির্দিষ্ট ক্ষেত্রে (যেমন শৃঙ্খলাবাহিনী বা সংবিধান সংরক্ষিত আইন) মৌলিক অধিকারের ব্যতিক্রম বা সংরক্ষণ নির্দেশ করে।',
      cautionEn: 'Specifies narrow constitutional exceptions/savings for disciplinary forces or protected statutes.',
      doesNotApplyWhen: 'সাধারণ নাগরিকের স্বাভাবিক মৌলিক অধিকারের ক্ষেত্রে নয় (সাধারণত ২৬–৪৪ অনুচ্ছেদ প্রযোজ্য)।',
    };
  }
  if (base <= 64) {
    return {
      partBn: 'চতুর্থ ভাগ (নির্বাহী বিভাগ)',
      partEn: 'Part IV (The Executive)',
      forum: 'হাইকোর্ট বিভাগ (সাংবিধানিক রিট) / প্রশাসনিক কর্তৃপক্ষ',
      cautionBn: 'সতর্কতা: এটি রাষ্ট্রের নির্বাহী বিভাগ, রাষ্ট্রপতি, প্রধানমন্ত্রী, মন্ত্রিসভা ও স্থানীয় সরকারের সাংবিধানিক ক্ষমতা নির্ধারণ করে।',
      cautionEn: 'Governs executive authority, President, Cabinet, and local government.',
      doesNotApplyWhen: 'সাধারণ ফৌজদারি বা ব্যক্তিগত দেওয়ানি মামলার পরিবর্তে ব্যবহৃত হয় না।',
    };
  }
  if (base <= 93) {
    return {
      partBn: 'পঞ্চম ভাগ (আইনসভা ও জাতীয় সংসদ)',
      partEn: 'Part V (The Legislature / Parliament)',
      forum: 'জাতীয় সংসদ / হাইকোর্ট বিভাগ (সাংবিধানিক প্রশ্ন)',
      cautionBn: 'সতর্কতা: এটি জাতীয় সংসদের গঠন, আইন প্রণয়ন ও অর্থ-বিল সংক্রান্ত সাংবিধানিক বিধান।',
      cautionEn: 'Governs Parliament structure, legislative procedure, and public finance.',
      doesNotApplyWhen: 'সাধারণ নাগরিকদের ব্যক্তিগত বিরোধে প্রযোজ্য নয়।',
    };
  }
  if (base <= 117) {
    return {
      partBn: 'ষষ্ঠ ভাগ (বিচার বিভাগ)',
      partEn: 'Part VI (The Judiciary)',
      forum: 'বাংলাদেশ সুপ্রিম কোর্ট (হাইকোর্ট ও আপিল বিভাগ) / প্রশাসনিক ট্রাইব্যুনাল',
      cautionBn: 'সতর্কতা: এটি সুপ্রিম কোর্ট ও অধস্তন আদালতের এখতিয়ার, স্বাধীন বিচার ব্যবস্থা ও প্রশাসনিক ট্রাইব্যুনালের সাংবিধানিক ভিত্তি।',
      cautionEn: 'Governs Supreme Court, subordinate court independence, and Administrative Tribunals.',
      doesNotApplyWhen: 'প্রাথমিক অভিযোগের জন্য আগে সংশ্লিষ্ট নিম্ন আদালত বা প্রশাসনিক প্রক্রিয়া অনুসরণ করতে হয়।',
    };
  }
  if (base <= 126) {
    return {
      partBn: 'সপ্তম ভাগ (নির্বাচন)',
      partEn: 'Part VII (Elections)',
      forum: 'বাংলাদেশ নির্বাচন কমিশন / নির্বাচনী ট্রাইব্যুনাল / হাইকোর্ট',
      cautionBn: 'সতর্কতা: ভোটার তালিকা, সংসদ নির্বাচন ও নির্বাচন কমিশনের ক্ষমতা সংক্রান্ত সাংবিধানিক বিধান।',
      cautionEn: 'Governs Election Commission powers, electoral rolls, and election timing.',
      doesNotApplyWhen: 'ব্যক্তিগত অপরাধ বা সাধারণ এনআইডি সংশোধনের ক্ষেত্রে (NID/ভোটার তালিকা আইনের প্রক্রিয়া অনুসরণীয়)।',
    };
  }
  if (base <= 132) {
    return {
      partBn: 'অষ্টম ভাগ (মহাহিসাব-নিরীক্ষক ও নিয়ন্ত্রক)',
      partEn: 'Part VIII (Comptroller and Auditor-General)',
      forum: 'মহাহিসাব-নিরীক্ষক ও নিয়ন্ত্রক (CAG) / জাতীয় সংসদ',
      cautionBn: 'সতর্কতা: সরকারি হিসাব নিরীক্ষা সংক্রান্ত সাংবিধানিক বিধান।',
      cautionEn: 'Governs public audit and CAG constitutional independence.',
      doesNotApplyWhen: 'ব্যক্তিগত ব্যবসা বা বেসরকারি অডিটের ক্ষেত্রে।',
    };
  }
  if (base <= 141 && !artNum.startsWith('141')) {
    return {
      partBn: 'নবম ভাগ (বাংলাদেশের কর্মবিভাগ)',
      partEn: 'Part IX (The Services of Bangladesh)',
      forum: 'প্রশাসনিক ট্রাইব্যুনাল (ধারা ১১৭) / সরকারি কর্ম কমিশন (PSC)',
      cautionBn: 'সতর্কতা: সরকারি কর্মচারীদের নিয়োগ, শর্ত ও বরখাস্তের সুরক্ষা (ধারা ১৩৫); সরকারি চাকরির বিরোধ শ্রম আদালতে নয়, প্রশাসনিক ট্রাইব্যুনালে যায়।',
      cautionEn: 'Governs public civil service tenure and PSC; civil servant disputes go to Administrative Tribunals (Art 117), NOT Labour Courts.',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের চাকরির ক্ষেত্রে (সেখানে বাংলাদেশ শ্রম আইন ২০০৬ প্রযোজ্য)।',
    };
  }
  if (artNum.startsWith('141')) {
    return {
      partBn: 'নবম-ক ভাগ (জরুরি বিধানাবলী)',
      partEn: 'Part IXA (Emergency Provisions)',
      forum: 'হাইকোর্ট বিভাগ (সাংবিধানিক রিট পর্যালোচনা)',
      cautionBn: 'সতর্কতা: কেবল রাষ্ট্রপতি কর্তৃক আনুষ্ঠানিক জরুরি অবস্থা ঘোষণা করা হলেই এই বিধানগুলো কার্যকর হয়।',
      cautionEn: 'Applies strictly when a formal Proclamation of Emergency is in operation.',
      doesNotApplyWhen: 'স্বাভাবিক সময়ে নাগরিকের মৌলিক অধিকার খর্ব করার জন্য প্রযোজ্য নয়।',
    };
  }
  if (base === 142) {
    return {
      partBn: 'দশম ভাগ (সংবিধান সংশোধন)',
      partEn: 'Part X (Amendment of the Constitution)',
      forum: 'জাতীয় সংসদ / সুপ্রিম কোর্ট (মৌলিক কাঠামো যাচাই)',
      cautionBn: 'সতর্কতা: অনুচ্ছেদ ৭খ অনুযায়ী সংবিধানের মৌলিক কাঠামো ও প্রস্তাবনা সংশোধনযোগ্য নয়।',
      cautionEn: 'Subject to Article 7B basic-structure protection, amendments require two-thirds parliamentary majority.',
      doesNotApplyWhen: 'সাধারণ আইন সংশোধনের ক্ষেত্রে (যেখানে সাধারণ সংখ্যাগরিষ্ঠতা লাগে)।',
    };
  }
  return {
    partBn: 'একাদশ ভাগ (বিবিধ)',
    partEn: 'Part XI (Miscellaneous)',
    forum: 'দেওয়ানি আদালত / হাইকোর্ট বিভাগ',
    cautionBn: 'সতর্কতা: সরকারি সম্পত্তি, চুক্তি, বাংলাদেশের নামে মামলা (ধারা ১৪৬), শপথ ও ব্যাখ্যা সংক্রান্ত বিধান।',
    cautionEn: 'Covers state property, contracts, suits by/against Bangladesh, oaths, and definitions.',
    doesNotApplyWhen: 'ব্যক্তিগত সাধারণ নাগরিক বিরোধের সরাসরি ধারা নয়।',
  };
}

// Curated citizen-friendly explanations for high-impact Constitutional Articles
const curated = {
  '1': {
    bn: 'বাংলাদেশ একটি একক, স্বাধীন ও সার্বভৌম প্রজাতন্ত্র, যা ‘গণপ্রজাতন্ত্রী বাংলাদেশ’ নামে পরিচিত হবে।',
    en: 'Bangladesh is a unitary, independent, sovereign Republic known as the People’s Republic of Bangladesh.',
    kw: ['constitution republic', 'গণপ্রজাতন্ত্রী বাংলাদেশ', 'একক প্রজাতন্ত্র'],
  },
  '2A': {
    bn: 'প্রজাতন্ত্রের রাষ্ট্রধর্ম ইসলাম, তবে হিন্দু, বৌদ্ধ, খ্রিস্টানসহ অন্যান্য সকল ধর্ম পালনে রাষ্ট্র সমান মর্যাদা ও সমান অধিকার নিশ্চিত করবে।',
    en: 'While Islam is the state religion, the State must ensure equal status and equal rights in practicing Hindu, Buddhist, Christian, and all other religions.',
    kw: ['state religion equal rights', 'রাষ্ট্রধর্ম সমান অধিকার', 'ধর্ম পালনের সমান মর্যাদা'],
  },
  '3': {
    bn: 'প্রজাতন্ত্রের রাষ্ট্রভাষা বাংলা। সরকারি কাজকর্ম ও আদালতের ভাষায় বাংলার মর্যাদা সাংবিধানিকভাবে স্বীকৃত।',
    en: 'The state language of the Republic is Bangla.',
    kw: ['state language bangla', 'রাষ্ট্রভাষা বাংলা'],
  },
  '6': {
    bn: 'বাংলাদেশের নাগরিকত্ব আইন দ্বারা নির্ধারিত ও নিয়ন্ত্রিত হবে; জাতি হিসেবে জনগণ ‘বাঙালি’ এবং নাগরিক হিসেবে ‘বাংলাদেশি’ নামে পরিচিত হবেন।',
    en: 'Bangladesh citizenship is regulated by law; people are Bangalees as a nation and Bangladeshis as citizens.',
    kw: ['citizenship constitution', 'নাগরিকত্ব সংবিধান', 'বাংলাদেশি নাগরিকত্ব'],
  },
  '7': {
    bn: 'সংবিধানের ৭ অনুচ্ছেদ অনুযায়ী প্রজাতন্ত্রের সকল ক্ষমতার মালিক জনগণ। এই সংবিধান প্রজাতন্ত্রের সর্বোচ্চ আইন এবং এর সাথে অসমঞ্জস যেকোনো আইন যতখানি অসমঞ্জস, ততখানি বাতিল বলে গণ্য হবে।',
    en: 'All powers belong to the people. The Constitution is the supreme law of the Republic; any other law inconsistent with it is void to the extent of inconsistency.',
    kw: ['supremacy of constitution', 'all powers belong to people', 'সকল ক্ষমতার মালিক জনগণ', 'সংবিধান সর্বোচ্চ আইন'],
  },
  '7A': {
    bn: 'শক্তি প্রয়োগ বা অসাংবিধানিক উপায়ে সংবিধান বাতিল, স্থগিত বা রহিত করা বা এর ষড়যন্ত্র করা রাষ্ট্রদ্রোহিতার সমতুল্য সর্বোচ্চ দণ্ডনীয় অপরাধ।',
    en: 'Abrogating, suspending, or subverting the Constitution by force or unconstitutional means is a grave offence equivalent to high treason.',
    kw: ['abrogation constitution offence', 'সংবিধান স্থগিত অপরাধ', 'রাষ্ট্রদ্রোহিতা সংবিধান'],
  },
  '7B': {
    bn: 'সংবিধানের প্রস্তাবনা, প্রথম ভাগ, দ্বিতীয় ভাগ, তৃতীয় ভাগের মৌলিক অধিকারসমূহ ও সংশ্লিষ্ট মৌলিক কাঠামোর বিধানাবলি অনুচ্ছেদ ১৪২ বলেও সংশোধন বা বাতিল করা যাবে না।',
    en: 'The Preamble, Parts I, II, III (subject to emergency), and basic constitutional structure articles are unamendable even under Article 142.',
    kw: ['basic structure constitution', 'unamendable articles', 'সংবিধানের মৌলিক কাঠামো'],
  },
  '8': {
    bn: 'জাতীয়তাবাদ, সমাজতন্ত্র, গণতন্ত্র ও ধর্মনিরপেক্ষতা—এই ৪টি রাষ্ট্র পরিচালনার মূলনীতি। তবে অনুচ্ছেদ ৮(২) অনুযায়ী এগুলো সরাসরি আদালতের মাধ্যমে বলবৎযোগ্য নয়, বরং আইন প্রণয়নের নির্দেশনা।',
    en: 'Nationalism, socialism, democracy, and secularism are the fundamental principles of state policy; under Article 8(2) they guide governance and lawmaking and are not judicially enforceable directly.',
    kw: ['fundamental principles state policy', 'article 8(2) not enforceable', 'রাষ্ট্র পরিচালনার মূলনীতি'],
  },
  '12': {
    bn: 'সর্বপ্রকার সাম্প্রদায়িকতা, রাষ্ট্র কর্তৃক কোনো ধর্মকে রাজনৈতিক মর্যাদা দান এবং রাজনৈতিক উদ্দেশ্যে ধর্মের অপব্যবহার বিলোপের মাধ্যমে ধর্মনিরপেক্ষতা বাস্তবায়িত হবে।',
    en: 'Secularism is realized by eliminating communalism, political status for any religion, abuse of religion for politics, and religious discrimination.',
    kw: ['secularism constitution', 'ধর্মনিরপেক্ষতা সংবিধান'],
  },
  '14': {
    bn: 'কৃষক, শ্রমিক ও অনগ্রসর জনগণকে সকল প্রকার শোষণ থেকে মুক্ত করা রাষ্ট্রের একটি মৌলিক দায়িত্ব।',
    en: 'Emancipating peasants, workers, and backward sections from all forms of exploitation is a fundamental responsibility of the State.',
    kw: ['peasants workers emancipation', 'কৃষক শ্রমিকের মুক্তি'],
  },
  '15': {
    bn: 'অন্ন, বস্ত্র, আশ্রয়, শিক্ষা ও চিকিৎসাসহ জীবনধারণের মৌলিক উপকরণ, কর্মের অধিকার, যুক্তিসংগত বিশ্রাম ও সামাজিক নিরাপত্তার ব্যবস্থা করা রাষ্ট্রের মৌলিক দায়িত্ব (তবে Part II হওয়ায় সরাসরি আদালতে মামলা করা যায় না)।',
    en: 'Provision of basic necessities (food, clothing, shelter, education, medical care), right to work, rest, and social security is a fundamental state responsibility (non-justiciable Part II principle).',
    kw: ['basic necessities food shelter health', 'মৌলিক চাহিদা খাদ্য বস্ত্র বাসস্থান চিকিৎসা'],
  },
  '17': {
    bn: 'সমাজের প্রয়োজন অনুযায়ী একই পদ্ধতির গণমুখী ও সার্বজনীন শিক্ষা ব্যবস্থা প্রতিষ্ঠা এবং আইনের দ্বারা নির্ধারিত স্তর পর্যন্ত সকল শিশুকে অবৈতনিক ও বাধ্যতামূলক শিক্ষা দেওয়া রাষ্ট্রের নীতি।',
    en: 'The State shall adopt effective measures for uniform, mass-oriented, free and compulsory education up to a legally determined stage and removing illiteracy.',
    kw: ['free compulsory education', 'অবৈতনিক বাধ্যতামূলক শিক্ষা'],
  },
  '18': {
    bn: 'জনগণের পুষ্টির স্তর উন্নয়ন ও জনস্বাস্থ্যের উন্নতি সাধন এবং মদ/মাদক ও জুয়া-পতিতাবৃত্তি নিষিদ্ধে কার্যকর ব্যবস্থা নেওয়া রাষ্ট্রের অন্যতম প্রাথমিক কর্তব্য।',
    en: 'Raising nutrition levels, improving public health, and preventing harmful intoxicants, prostitution, and gambling are primary duties of the State.',
    kw: ['public health nutrition constitution', 'জনস্বাস্থ্য ও নৈতিকতা'],
  },
  '18A': {
    bn: 'বর্তমান ও ভবিষ্যৎ প্রজন্মের জন্য রাষ্ট্র পরিবেশ সংরক্ষণ ও উন্নয়ন করবে এবং প্রাকৃতিক সম্পদ, জীববৈচিত্র্য, জলাভূমি, বন ও বন্যপ্রাণী রক্ষা করবে।',
    en: 'The State shall endeavour to protect and improve the environment and preserve natural resources, biodiversity, wetlands, forests, and wildlife.',
    kw: ['environment biodiversity constitution', 'পরিবেশ ও জীববৈচিত্র্য সংরক্ষণ'],
  },
  '21': {
    bn: 'সংবিধান ও আইন মানা, শৃঙ্খলা রক্ষা, নাগরিক দায়িত্ব পালন ও জাতীয় সম্পত্তি রক্ষা প্রত্যেক নাগরিকের কর্তব্য; এবং সকল সরকারি কর্মচারী সর্বদা জনগণের সেবা করতে সচেষ্ট থাকবেন।',
    en: 'Every citizen has the duty to observe the Constitution and laws, maintain discipline, and protect public property; public servants must strive at all times to serve the people.',
    kw: ['duties of citizens', 'public servants serve people', 'নাগরিকের কর্তব্য', 'প্রজাতন্ত্রের কর্মচারী'],
  },
  '22': {
    bn: 'রাষ্ট্রের নির্বাহী অঙ্গসমূহ থেকে বিচার বিভাগের পৃথকীকরণ (Separation of Judiciary) রাষ্ট্র নিশ্চিত করবে।',
    en: 'The State shall ensure the separation of the judiciary from the executive organs of the State.',
    kw: ['separation of judiciary', 'বিচার বিভাগ পৃথকীকরণ'],
  },
  '23A': {
    bn: 'রাষ্ট্র বিভিন্ন উপজাতি, ক্ষুদ্র জাতিসত্তা, নৃ-গোষ্ঠী ও সম্প্রদায়ের অনন্য বৈশিষ্ট্যপূর্ণ আঞ্চলিক সংস্কৃতি এবং ঐতিহ্য সংরক্ষণ, উন্নয়ন ও বিকাশের ব্যবস্থা গ্রহণ করবে।',
    en: 'The State shall take steps to protect and develop the unique local culture and tradition of tribes, minor races, ethnic sects, and communities.',
    kw: ['ethnic minority culture constitution', 'ক্ষুদ্র নৃগোষ্ঠীর সংস্কৃতি'],
  },
  '45': {
    bn: 'সেনা, নৌ, বিমান বা শৃঙ্খলাবাহিনীর সদস্যদের শৃঙ্খলা রক্ষার্থে প্রণীত আইনের ক্ষেত্রে তৃতীয় ভাগের মৌলিক অধিকার কিছুটা সীমিত হতে পারে।',
    en: 'Parliament may modify Part III fundamental rights in their application to members of a disciplined force to ensure proper discharge of duties and discipline.',
    kw: ['disciplined force fundamental rights', 'শৃঙ্খলাবাহিনী মৌলিক অধিকার'],
  },
  '48': {
    bn: 'বাংলাদেশের একজন রাষ্ট্রপতি থাকবেন যিনি সংসদ সদস্যদের ভোটে নির্বাচিত হবেন; সংসদ সদস্যদের বাইরে প্রধানমন্ত্রী ও প্রধান বিচারপতি নিয়োগ ছাড়া রাষ্ট্রপতি প্রধানমন্ত্রীর পরামর্শ অনুযায়ী কাজ করবেন।',
    en: 'There shall be a President elected by Members of Parliament, who acts on the advice of the Prime Minister except when appointing the Prime Minister and the Chief Justice.',
    kw: ['president of bangladesh powers', 'রাষ্ট্রপতির ক্ষমতা'],
  },
  '49': {
    bn: 'যেকোনো আদালত বা ট্রাইব্যুনালের দেওয়া দণ্ডের ক্ষেত্রে রাষ্ট্রপতির ক্ষমা প্রদর্শন, বিলম্ব, বিরতি বা সাজা মওকুফের অধিকার রয়েছে।',
    en: 'The President has the constitutional prerogative to grant pardons, reprieves, respites, or remit/commute any sentence passed by any court or tribunal.',
    kw: ['presidential pardon', 'রাষ্ট্রপতির ক্ষমা প্রদর্শন'],
  },
  '55': {
    bn: 'প্রধানমন্ত্রীর নেতৃত্বে একটি মন্ত্রিসভা থাকবে; প্রজাতন্ত্রের নির্বাহী ক্ষমতা প্রধানমন্ত্রীর কর্তৃত্বে প্রযুক্ত হবে এবং মন্ত্রিসভা যৌথভাবে সংসদের কাছে দায়ী থাকবে।',
    en: 'There shall be a Cabinet headed by the Prime Minister; executive power is exercised by or under the Prime Minister’s authority, and the Cabinet is collectively responsible to Parliament.',
    kw: ['cabinet collective responsibility', 'prime minister executive power', 'মন্ত্রিসভা যৌথভাবে দায়ী'],
  },
  '59': {
    bn: 'প্রতিটি প্রশাসনিক একাংশে আইন অনুযায়ী জনগণের নির্বাচিত প্রতিনিধিদের সমন্বয়ে গঠিত স্থানীয় শাসন (যেমন ইউনিয়ন পরিষদ, উপজেলা, পৌরসভা, সিটি কর্পোরেশন) পরিচালিত হবে।',
    en: 'Local government in every administrative unit shall be entrusted to bodies composed of persons elected in accordance with law.',
    kw: ['local government elected bodies', 'স্থানীয় শাসন'],
  },
  '64': {
    bn: 'সুপ্রিম কোর্টের বিচারক হওয়ার যোগ্য কোনো ব্যক্তিকে রাষ্ট্রপতি বাংলাদেশের অ্যাটর্নি-জেনারেল হিসেবে নিয়োগ দেবেন এবং তিনি রাষ্ট্রপতির সন্তোষ অনুযায়ী পদে থাকবেন।',
    en: 'The President appoints a person qualified to be a Supreme Court Judge as Attorney-General for Bangladesh, who holds office during the President’s pleasure.',
    kw: ['attorney general bangladesh', 'অ্যাটর্নি জেনারেল'],
  },
  '65': {
    bn: 'প্রজাতন্ত্রের আইন প্রণয়ন ক্ষমতা ‘জাতীয় সংসদ’-এর ওপর ন্যস্ত। সংসদে ৩০০ জন সরাসরি নির্বাচিত সদস্য এবং সংরক্ষিত নারী আসনের সদস্য থাকবেন।',
    en: 'Legislative power of the Republic vests in Parliament (Jatiya Sangsad), comprising 300 directly elected general-seat members plus reserved seats for women.',
    kw: ['parliament jatiya sangsad 300 seats', 'জাতীয় সংসদ গঠন'],
  },
  '66': {
    bn: 'বাংলাদেশের নাগরিক ও অন্তত ২৫ বছর বয়সী ব্যক্তি সংসদ সদস্য নির্বাচনের যোগ্য; তবে অপ্রকৃতিস্থ, দেউলিয়া, বিদেশি নাগরিকত্ব গ্রহণ বা নৈতিক স্খলনে ২+ বছর কারাদণ্ডে দণ্ডিত হলে (মুক্তির ৫ বছর পর্যন্ত) অযোগ্য হবেন।',
    en: 'Any citizen aged 25+ is qualified for Parliament unless disqualified (unsound mind, undischarged insolvent, foreign citizenship, or convicted for 2+ years for moral turpitude within 5 years of release).',
    kw: ['mp qualification 25 years', 'সংসদ সদস্য যোগ্যতা অযোগ্যতা'],
  },
  '70': {
    bn: 'কোনো রাজনৈতিক দলের মনোনয়নে নির্বাচিত সংসদ সদস্য দল থেকে পদত্যাগ করলে বা সংসদে দলের বিপক্ষে ভোট দিলে তাঁর আসন শূন্য হবে।',
    en: 'A Member of Parliament vacates their seat if they resign from or vote in Parliament against the political party that nominated them.',
    kw: ['article 70 floor crossing', 'দলের বিপক্ষে ভোট আসন শূন্য'],
  },
  '77': {
    bn: 'মন্ত্রণালয়, সরকারি কর্মকর্তা বা সংবিধিবদ্ধ সরকারি কর্তৃপক্ষের বিরুদ্ধে নাগরিক অভিযোগ তদন্ত করার জন্য সংসদ আইন দ্বারা ‘ন্যায়পাল’ (Ombudsman) পদ প্রতিষ্ঠা করতে পারবে।',
    en: 'Parliament may by law establish the office of an Ombudsman empowered to investigate complaints against any Ministry, public officer, or statutory public authority.',
    kw: ['ombudsman bangladesh', 'ন্যায়পাল সংবিধান'],
  },
  '83': {
    bn: 'জাতীয় সংসদের প্রণীত আইন ব্যতীত বা আইনের কর্তৃত্ব ছাড়া কোনো প্রকার কর (Tax) আরোপ বা আদায় করা যাবে না।',
    en: 'No tax shall be levied or collected except by or under the authority of an Act of Parliament.',
    kw: ['no taxation without parliament act', 'আইন ছাড়া কর আরোপ নয়'],
  },
  '93': {
    bn: 'সংসদ অধিবেশনে না থাকলে বা ভেঙে যাওয়া অবস্থায় জরুরি পরিস্থিতিতে রাষ্ট্রপতি অধ্যাদেশ (Ordinance) জারি করতে পারেন, যা পরবর্তী সংসদ অধিবেশনে পেশ না করলে বা অনুমোদিত না হলে ৩০ দিনের মধ্যে অকার্যকর হয়।',
    en: 'When Parliament stands dissolved or not in session, the President may promulgate Ordinances for urgent action, which cease to operate unless laid before and approved by Parliament within 30 days of reassembly.',
    kw: ['presidential ordinance power', 'অধ্যাদেশ প্রণয়ন ক্ষমতা'],
  },
  '94': {
    bn: 'বাংলাদেশ সুপ্রিম কোর্ট নামে একটি সর্বোচ্চ আদালত থাকবে, যা আপিল বিভাগ (Appellate Division) এবং হাইকোর্ট বিভাগ (High Court Division) নিয়ে গঠিত হবে; প্রধান বিচারপতি ও বিচারকরা স্বাধীনভাবে বিচার করবেন।',
    en: 'Establishes the Supreme Court of Bangladesh comprising the Appellate Division and the High Court Division, with full judicial independence for the Chief Justice and Judges.',
    kw: ['supreme court appellate high court', 'সুপ্রিম কোর্ট প্রতিষ্ঠা'],
  },
  '95': {
    bn: 'রাষ্ট্রপতি প্রধান বিচারপতিকে নিয়োগ দেবেন এবং প্রধান বিচারপতির সাথে পরামর্শ করে অন্যান্য বিচারককে নিয়োগ দেবেন; সুপ্রিম কোর্টের অ্যাডভোকেট বা বিচারিক পদে কমপক্ষে ১০ বছরের অভিজ্ঞতা থাকতে হবে।',
    en: 'The Chief Justice is appointed by the President and other Judges after consultation with the Chief Justice, from citizens with 10+ years as Supreme Court Advocate or judicial officer.',
    kw: ['supreme court judge appointment', 'বিচারক নিয়োগ সুপ্রিম কোর্ট'],
  },
  '97': {
    bn: 'প্রধান বিচারপতির পদ শূন্য থাকলে বা অনুপস্থিতি/অসুস্থতায় দায়িত্ব পালনে অসমর্থ হলে আপিল বিভাগের কর্মে প্রবীণতম বিচারক অস্থায়ী প্রধান বিচারপতি হিসেবে দায়িত্ব পালন করবেন।',
    en: 'If the Chief Justice’s office is vacant or the Chief Justice is unable to perform duties, the next senior-most Judge of the Appellate Division acts as Chief Justice.',
    kw: ['acting chief justice', 'অস্থায়ী প্রধান বিচারপতি'],
  },
  '101': {
    bn: 'সংবিধান বা প্রচলিত আইন দ্বারা প্রদত্ত সকল আদি (original), আপিল ও অন্যান্য এখতিয়ার হাইকোর্ট বিভাগের থাকবে।',
    en: 'The High Court Division has such original, appellate, and other jurisdictions and powers as are conferred on it by this Constitution or any other law.',
    kw: ['high court jurisdiction', 'হাইকোর্ট বিভাগের এখতিয়ার'],
  },
  '103': {
    bn: 'হাইকোর্ট বিভাগের রায়, ডিক্রি বা দণ্ডাদেশের বিরুদ্ধে (যেমন মৃত্যুদণ্ড/যাবজ্জীবন, সাংবিধানিক ব্যাখ্যা বা আপিলযোগ্য সার্টিফিকেটসহ) আপিল বিভাগে আপিলের এখতিয়ার রয়েছে।',
    en: 'The Appellate Division hears appeals from judgments/decrees/sentences of the High Court Division as of right in constitutional/death/life-sentence cases or with leave to appeal.',
    kw: ['appellate division appeal', 'আপিল বিভাগের এখতিয়ার'],
  },
  '105': {
    bn: 'আপিল বিভাগ নিজের ঘোষিত যেকোনো রায় বা আদেশ পুনর্বিবেচনা (Review) করার ক্ষমতা রাখেন।',
    en: 'The Appellate Division has the power to review any judgment pronounced or order made by it.',
    kw: ['supreme court review petition', 'আপিল বিভাগ রায় রিভিউ'],
  },
  '109': {
    bn: 'হাইকোর্ট বিভাগের অধীনস্থ সকল আদালত ও ট্রাইব্যুনালের ওপর হাইকোর্ট বিভাগের তত্ত্বাবধান ও নিয়ন্ত্রণ ক্ষমতা থাকবে।',
    en: 'The High Court Division exercises superintendence and control over all courts and tribunals subordinate to it.',
    kw: ['high court superintendence subordinate courts', 'অধস্তন আদালতের ওপর তত্ত্বাবধান'],
  },
  '111': {
    bn: 'আপিল বিভাগ কর্তৃক ঘোষিত আইন হাইকোর্ট বিভাগের জন্য এবং সুপ্রিম কোর্টের উভয় বিভাগ কর্তৃক ঘোষিত আইন সকল অধস্তন আদালতের জন্য অবশ্যপালনীয় (Binding Precedent)।',
    en: 'Law declared by the Appellate Division is binding on the High Court Division, and law declared by either division is binding on all subordinate courts.',
    kw: ['binding precedent supreme court', 'সুপ্রিম কোর্টের রায় বাধ্যতামূলক'],
  },
  '112': {
    bn: 'প্রজাতন্ত্রের সকল নির্বাহী ও বিচার বিভাগীয় কর্তৃপক্ষ সুপ্রিম কোর্টের সহায়তায় কাজ করতে বাধ্য থাকবে।',
    en: 'All authorities, executive and judicial, in the Republic shall act in aid of the Supreme Court.',
    kw: ['authorities act in aid supreme court', 'সুপ্রিম কোর্টের সহায়তায় কাজ'],
  },
  '116A': {
    bn: 'বিচারকার্য পরিচালনার ক্ষেত্রে অধস্তন আদালতের বিচারকগণ ও ম্যাজিস্ট্রেটগণ সম্পূর্ণ স্বাধীন থাকবেন।',
    en: 'All persons employed in the judicial service and all magistrates are independent in the exercise of their judicial functions.',
    kw: ['judicial officers independence', 'অধস্তন বিচারকদের স্বাধীনতা'],
  },
  '117': {
    bn: 'প্রজাতন্ত্রের কর্মচারীদের চাকরির শর্ত, পদোন্নতি ও শাস্তি সংক্রান্ত বিরোধ নিষ্পত্তির জন্য প্রশাসনিক ট্রাইব্যুনাল গঠিত হয়—এসব বিষয়ে সাধারণ দেওয়ানি বা শ্রম আদালত হস্তক্ষেপ করতে পারবে না।',
    en: 'Administrative Tribunals exercise exclusive jurisdiction over terms/conditions and disciplinary disputes of persons in the service of the Republic.',
    kw: ['administrative tribunal civil servant', 'প্রশাসনিক ট্রাইব্যুনাল সরকারি চাকরি'],
  },
  '118': {
    bn: 'প্রধান নির্বাচন কমিশনার ও অনধিক ৪ জন নির্বাচন কমিশনারের সমন্বয়ে একটি স্বাধীন ‘বাংলাদেশ নির্বাচন কমিশন’ থাকবে, যাঁদের মেয়াদ ৫ বছর।',
    en: 'Establishes an independent Election Commission consisting of the Chief Election Commissioner and not more than 4 Election Commissioners for a 5-year term.',
    kw: ['election commission bangladesh', 'নির্বাচন কমিশন গঠন'],
  },
  '122': {
    bn: 'বাংলাদেশের নাগরিক, অন্তত ১৮ বছর বয়স, সুস্থ মস্তিষ্ক ও সংশ্লিষ্ট এলাকার বাসিন্দা হলে এবং ১৯৭২ সালের দালাল আদেশে দণ্ডিত না হলে ভোটার তালিকায় নাম অন্তর্ভুক্তির অধিকারী হবেন।',
    en: 'Any citizen aged 18+, of sound mind, resident of the constituency, and not disqualified under the 1972 Collaborators Order is entitled to register as a voter.',
    kw: ['voter eligibility 18 years', 'ভোটার হওয়ার যোগ্যতা ১৮ বছর'],
  },
  '135': {
    bn: 'কোনো সরকারি কর্মচারীকে তাঁর নিয়োগকারী কর্তৃপক্ষের চেয়ে অধস্তন কোনো কর্মকর্তা বরখাস্ত বা পদাবনতি করতে পারবেন না এবং কারণ দর্শানোর যুক্তিসংগত সুযোগ না দিয়ে বরখাস্ত করা যাবে না।',
    en: 'No civil servant may be dismissed or reduced in rank by a subordinate authority, nor without a reasonable opportunity of showing cause (subject to narrow exceptions).',
    kw: ['civil servant dismissal safeguard', 'সরকারি কর্মচারী বরখাস্ত সুরক্ষা'],
  },
  '141A': {
    bn: 'যুদ্ধ, বহিরাক্রমণ বা অভ্যন্তরীণ গোলযোগে দেশের নিরাপত্তা বা অর্থনৈতিক জীবন বিপন্ন হলে রাষ্ট্রপতি প্রধানমন্ত্রীর প্রতিস্বাক্ষরে জরুরি অবস্থা ঘোষণা করতে পারেন (সংসদের অনুমোদন ছাড়া ১২০ দিনের বেশি নয়)।',
    en: 'The President may proclaim an emergency on war, external aggression, or internal disturbance with the Prime Minister’s countersignature (requires parliamentary approval within 120 days).',
    kw: ['proclamation of emergency', 'জরুরি অবস্থা ঘোষণা'],
  },
  '141B': {
    bn: 'জরুরি অবস্থা চলাকালে অনুচ্ছেদ ৩৬, ৩৭, ৩৮, ৩৯, ৪০ ও ৪২ (চলাফেরা, সমাবেশ, সংগঠন, বাকস্বাধীনতা, পেশা ও সম্পত্তি) সাময়িকভাবে স্থগিত থাকতে পারে।',
    en: 'During an active Proclamation of Emergency, Articles 36, 37, 38, 39, 40, and 42 do not restrict State emergency laws or actions.',
    kw: ['emergency suspension articles 36-42', 'জরুরি অবস্থায় মৌলিক অধিকার স্থগিত'],
  },
  '141C': {
    bn: 'জরুরি অবস্থা চলাকালে রাষ্ট্রপতি প্রজ্ঞাপনের মাধ্যমে নির্দিষ্ট মৌলিক অধিকার বলবৎ করার জন্য আদালতে যাওয়ার অধিকার সাময়িক স্থগিত করতে পারেন।',
    en: 'During a Proclamation of Emergency, the President may by order suspend court enforcement of specified Part III rights.',
    kw: ['suspension enforcement emergency', 'জরুরি অবস্থায় আদালতে যাওয়া স্থগিত'],
  },
  '142': {
    bn: 'অনুচ্ছেদ ৭খ-এর মৌলিক কাঠামোর সীমাবদ্ধতা সাপেক্ষে, সংসদের মোট সদস্যের কমপক্ষে দুই-তৃতীয়াংশের (২/৩) ভোটে সংবিধানের বিধান সংশোধন করা যায়।',
    en: 'Subject to Article 7B, constitutional provisions may be amended by an Act of Parliament passed by at least two-thirds of the total Members of Parliament.',
    kw: ['constitutional amendment two thirds', 'সংবিধান সংশোধন দুই-তৃতীয়াংশ'],
  },
  '146': {
    bn: 'বাংলাদেশ সরকার ‘বাংলাদেশ’ নামে মামলা করতে পারবেন এবং বাংলাদেশের বিরুদ্ধেও ‘বাংলাদেশ’ নামে মামলা করা যাবে।',
    en: 'The Government of Bangladesh may sue or be sued by the name of Bangladesh.',
    kw: ['sue government of bangladesh', 'সরকারের বিরুদ্ধে মামলা'],
  },
  '153': {
    bn: 'এই সংবিধান ১৯৭২ সালের ১৬ই ডিসেম্বর থেকে কার্যকর হয়েছে এবং বাংলা ও ইংরেজি পাঠের মধ্যে বিরোধ দেখা দিলে বাংলা পাঠ প্রাধান্য পাবে।',
    en: 'The Constitution took effect on 16 December 1972; in case of conflict between the Bangla and English texts, the Bangla text prevails.',
    kw: ['constitution bangla text prevails', 'বাংলা পাঠ প্রাধান্য', '১৬ ডিসেম্বর ১৯৭২ সংবিধান'],
  },
};

function summarizeFromText(rawText, maxLen = 260) {
  const clean = rawText
    .replace(/^\d+\s*\[\s*/, '')
    .replace(/\s*\]\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const stop = Math.max(sliced.lastIndexOf('.'), sliced.lastIndexOf(';'));
  return (stop > maxLen * 0.45 ? sliced.slice(0, stop + 1) : sliced + '…').trim();
}

// Fix constitution-102-1 & constitution-102-2 sourceUrl (was 24654, should be 24659)
for (const p of existing) {
  if (p.id === 'constitution-102-1' || p.id === 'constitution-102-2') {
    p.sourceUrl = 'https://bdlaws.minlaw.gov.bd/act-367/section-24659.html';
    p.applicableScope = 'against_state_writ';
  }
}

const provMap = new Map(existing.map((p) => [p.id, p]));
let added = 0;

for (const e of extracted) {
  if (e.secId === '24659') continue; // Article 102 already covered by constitution-102-1 & 102-2

  const id = `constitution-${e.artNum.toLowerCase()}`;
  const bnInfo = bnTitleMap.get(e.artNum) || { bnNum: toBnDigits(e.artNum), bnTitle: e.head };
  const enTitle = e.label.replace(/^\d+[A-Z]?\.\s*/i, '').trim();
  const part = getPartInfo(e.artNum);
  const cur = curated[e.artNum];

  const plainBn = cur
    ? cur.bn
    : `সংবিধানের ${bnInfo.bnNum} অনুচ্ছেদ (${part.partBn}) অনুযায়ী ‘${bnInfo.bnTitle}’ সংক্রান্ত সাংবিধানিক বিধান নির্ধারিত হয়েছে: ${summarizeFromText(e.text, 210)}`;
  const plainEn = cur
    ? cur.en
    : `Under Article ${e.artNum} (${part.partEn} — ${enTitle}): ${summarizeFromText(e.text, 230)}`;

  const coreRuleBn = plainBn.length <= 320 ? plainBn : summarizeFromText(plainBn, 300);
  const coreRuleEn = plainEn.length <= 320 ? plainEn : summarizeFromText(plainEn, 300);

  const kw = [
    `constitution article ${e.artNum.toLowerCase()}`,
    `constitution ${e.artNum.toLowerCase()}`,
    `সংবিধান অনুচ্ছেদ ${bnInfo.bnNum}`,
    `সংবিধান ${bnInfo.bnNum}`,
    bnInfo.bnTitle,
    enTitle.toLowerCase(),
    ...(cur?.kw || []),
  ];

  const record = {
    id,
    actId: 'act_constitution_1972',
    sectionNumber: `Article ${e.artNum}`,
    primaryCategory: 'rights',
    categories: ['rights'],
    applicableScope: 'against_state_writ',
    title: {
      bn: `${bnInfo.bnTitle} (অনুচ্ছেদ ${bnInfo.bnNum})`,
      en: `${enTitle} (Article ${e.artNum})`,
    },
    originalText: e.text,
    originalLanguage: 'en',
    plainExplanation: {
      bn: plainBn,
      en: plainEn,
    },
    caution: {
      bn: part.cautionBn,
      en: part.cautionEn,
    },
    modelDigest: {
      coreRuleBn,
      coreRuleEn,
      appliesWhen: `বাংলাদেশের সংবিধানের ${bnInfo.bnNum} অনুচ্ছেদ (${bnInfo.bnTitle}) বা সাংবিধানিক কাঠামো সম্পর্কে জানতে চাইলে।`,
      doesNotApplyWhen: part.doesNotApplyWhen,
      forum: part.forum,
    },
    sourceUrl: e.url,
    retrievalDate: TODAY,
    effectiveDate: '1972-12-16',
    legalStatus: 'active',
    reviewStatus: cur ? 'verified' : 'auto_checked',
    keywords: [...new Set(kw)],
    relatedProvisions: ['constitution-7', 'constitution-44', 'constitution-102-1'],
  };

  if (!provMap.has(id)) added++;
  provMap.set(id, record);
}

const finalList = [...provMap.values()];
fs.writeFileSync(provisionsPath, JSON.stringify(finalList, null, 2), 'utf8');
console.log(`Added ${added} missing Constitution Articles. Total Constitution entries: ${finalList.filter((p) => p.actId === 'act_constitution_1972').length}. Total Corpus: ${finalList.length}`);
