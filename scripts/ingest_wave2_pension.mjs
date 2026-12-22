/**
 * Wave 2.4 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): pension, provident fund and nominee claims.
 *
 * The roadmap named the Public Servants (Retirement) Act 1974; bdlaws lists it as [Repealed] (act-460). Retirement
 * and retirement benefits are now in the Public Service Act 2018 (act-1271), already in the corpus for ss.25, 43,
 * 50. This script adds, with the official text read from bdlaws section pages (scripts/bdlaws_section.mjs, cached
 * in .cache/bdlaws/) and checked against key phrases:
 *   - acts.json        act_pensions_1871 (Act XXIII of 1871), act_provident_funds_1925 (Act XIX of 1925)
 *   - provisions.json  psa-23, psa-26, psa-44, psa-47, psa-51; pensions-1871-4, -5, -6, -11, -12;
 *                      provident-funds-1925-2, -3, -4, -5 (all auto_checked)
 *   - procedures.json  proc_government_pension_claim (auto_checked). Its documents are empty and blocked: the
 *                      Finance Division's Pension Simplification Order 2020 is an image-only scan, and the CAFO
 *                      (Pension and Fund Management) site did not connect on 2026-12-22.
 *   - lifeEvents.json  the old_age_death_inheritance / pension_nominee_claims topic
 * Bank deposit nominees are already in the corpus (bank-103, Bank Company Act 1991 s.103).
 *
 * Not added: the Post Office National Savings Certificates Ordinance 1944 s.4 (it covers only Post Office savings
 * certificates and works through the Government Savings Banks Act 1873, so it would mislead on today's
 * sanchayapatra).
 *
 * Idempotent. Run: node scripts/ingest_wave2_pension.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { getSection } from './bdlaws_section.mjs';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v) => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + '\n', 'utf8');
const RETRIEVED = '2026-12-22';
const sec = (act, id) => `https://bdlaws.minlaw.gov.bd/act-${act}/section-${id}.html`;

// ------------------------------------------------------------------------------------------- acts
const acts = [
  {
    id: 'act_pensions_1871',
    name: { en: 'The Pensions Act, 1871', bn: 'পেনশন আইন, ১৮৭১' },
    actNumber: 'Act XXIII of 1871',
    year: 1871,
    categories: ['work', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-23.html',
    legalStatus: 'active',
    notes: {
      en: 'Pensions and grants by Government: no civil suit about such a pension except as the Act provides (s.4); claims go to the Deputy Commissioner or another authorized officer (s.5), and a civil court takes a claim only on that officer\'s certificate (s.6); a Government pension cannot be attached for a creditor (s.11), and assigning it in advance is void (s.12).',
      bn: 'সরকারি পেনশন ও অনুদান: আইনে বলা ক্ষেত্র ছাড়া পেনশন নিয়ে দেওয়ানি মামলা চলে না (ধারা ৪); দাবি যায় ডেপুটি কমিশনার বা ক্ষমতাপ্রাপ্ত কর্মকর্তার কাছে (ধারা ৫), তাঁর সনদ পেলে তবেই দেওয়ানি আদালত দাবি শোনে (ধারা ৬); সরকারি পেনশন পাওনাদারের জন্য ক্রোক করা যায় না (ধারা ১১) এবং আগাম হস্তান্তর বাতিল (ধারা ১২)।',
    },
  },
  {
    id: 'act_provident_funds_1925',
    name: { en: 'The Provident Funds Act, 1925', bn: 'ভবিষ্য তহবিল আইন, ১৯২৫' },
    actNumber: 'Act XIX of 1925',
    year: 1925,
    categories: ['work', 'family', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-136.html',
    legalStatus: 'active',
    notes: {
      en: 'Government and Railway Provident Funds: who is a dependant (s.2(c)); compulsory deposits cannot be attached, and on death the sum payable to a dependant vests in the dependant free of debts (s.3); to whom the officer pays after a death, incl. a nominee without a succession certificate up to 5,000 taka (s.4); a nominee takes to the exclusion of all others (s.5).',
      bn: 'সরকারি ও রেলওয়ে ভবিষ্য তহবিল: পোষ্য কারা (ধারা ২(গ)); বাধ্যতামূলক জমা ক্রোক করা যায় না, আর মৃত্যুর পর পোষ্যের প্রাপ্য টাকা ঋণমুক্তভাবে পোষ্যের হয় (ধারা ৩); মৃত্যুর পর কর্মকর্তা কাকে টাকা দেবেন, ৫,০০০ টাকা পর্যন্ত সাকসেশন সার্টিফিকেট ছাড়া নমিনিকে (ধারা ৪); নমিনি অন্য সবাইকে বাদ দিয়ে টাকা পান (ধারা ৫)।',
    },
  },
];

// ------------------------------------------------------------------------------------------- provisions
// [id, actId, url, sectionNumber, phrases the official text must contain, the rest of the record]
const PSA = 'act_public_service_2018';
const PEN = 'act_pensions_1871';
const PF = 'act_provident_funds_1925';
const specs = [
  {
    id: 'psa-23',
    actId: PSA,
    url: sec(1271, 48151),
    sectionNumber: 'Section 23',
    phrases: ['২৩।', 'ভবিষ্য তহবিল', 'আপাতত বলবৎ আইন দ্বারা নির্ধারিত হইবে'],
    effectiveDate: '2019-10-01',
    primaryCategory: 'work',
    categories: ['work', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সরকারি কর্মচারীর ভবিষ্য তহবিল, কল্যাণ তহবিল ও বিমা চলে প্রচলিত আইনে (সরকারি চাকরি আইন ধারা ২৩)',
      en: "Public servants' provident fund, welfare fund and insurance are governed by the laws in force (Public Service Act s.23)",
    },
    plainExplanation: {
      bn: 'সরকারি কর্মচারীদের ভবিষ্য তহবিল (প্রভিডেন্ট ফান্ড), কল্যাণ তহবিল, বিমা বা এ ধরনের বিষয় সরকারি চাকরি আইন নিজে ঠিক করে না; এগুলো চলে আপাতত বলবৎ অন্য আইন অনুযায়ী, যেমন ভবিষ্য তহবিল আইন, ১৯২৫।',
      en: "The Public Service Act does not itself set the rules for public servants' provident fund, welfare fund, insurance and the like; they are governed by the other laws in force, such as the Provident Funds Act 1925.",
    },
    caution: {
      bn: 'তহবিলের হার, অগ্রিম ও উত্তোলনের নিয়ম আলাদা বিধি ও সরকারি আদেশে থাকে; এই ধারায় নেই।',
      en: 'Rates, advances and withdrawals are set in separate rules and Government orders, not in this section.',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ২৩: সরকারি কর্মচারীর ভবিষ্য তহবিল, কল্যাণ তহবিল ও বিমা প্রচলিত অন্য আইনে নির্ধারিত হয়।',
      coreRuleEn: "Public Service Act s.23: public servants' provident fund, welfare fund and insurance are governed by the other laws in force.",
      appliesWhen: 'সরকারি কর্মচারীর প্রভিডেন্ট ফান্ড বা কল্যাণ তহবিল কোন আইনে চলে জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের শ্রমিকের ভবিষ্য তহবিল (শ্রম আইন)।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ / হিসাবরক্ষণ অফিস',
    },
    keywords: ['government provident fund law', 'public servant welfare fund', 'সরকারি কর্মচারীর ভবিষ্য তহবিল', 'জিপিএফ কোন আইনে'],
    relatedProvisions: ['provident-funds-1925-3', 'provident-funds-1925-5', 'psa-50'],
  },
  {
    id: 'psa-26',
    actId: PSA,
    url: sec(1271, 48154),
    sectionNumber: 'Section 26',
    phrases: ['২৬।', 'প্রতিকারকারী কর্তৃপক্ষের নিকট', 'অব্যবহিত ঊর্ধ্বতন কর্তৃপক্ষ'],
    effectiveDate: '2019-10-01',
    primaryCategory: 'rights',
    categories: ['rights', 'work'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সরকারি সেবার আবেদন নামঞ্জুর বা সময়মতো নিষ্পত্তি না হলে প্রতিকার ও আপিল (সরকারি চাকরি আইন ধারা ২৬)',
      en: 'Remedy and appeal when an application for a public service is refused or not disposed of in time (Public Service Act s.26)',
    },
    plainExplanation: {
      bn: 'সরকারি কোনো সেবার আবেদন (যেমন অবসর সুবিধা বা পেনশনের আবেদন) নামঞ্জুর হলে বা নির্ধারিত বা যুক্তিসঙ্গত সময়ে নিষ্পত্তি না হলে, প্রতিকারকারী কর্তৃপক্ষের কাছে প্রতিকারের আবেদন করা যায়; সেই আদেশে সংক্ষুব্ধ হলে আপিল কর্তৃপক্ষের কাছে আপিল। কোন কর্তৃপক্ষ তা নির্ধারিত না থাকলে, যে কর্মচারী সেবা দেন তাঁর অব্যবহিত ঊর্ধ্বতন কর্তৃপক্ষ প্রতিকারকারী, আর তার ঊর্ধ্বতন কর্তৃপক্ষ আপিল কর্তৃপক্ষ। সরকার গেজেট প্রজ্ঞাপনে যেসব সেবা নির্দিষ্ট করে, সেগুলোতে বিনা কারণে ব্যর্থতার জন্য দায়ী কর্মচারীর কাছ থেকে ক্ষতিপূরণ আদায় করে আবেদনকারীকে দেওয়ার আদেশ হতে পারে।',
      en: 'When an application for a public service (such as retirement benefits or a pension) is refused, or not disposed of within the prescribed or a reasonable time, the applicant can apply to the remedy authority; against its order, appeal to the appellate authority. Where no authority has been fixed, the immediate superior of the employee who provides the service is the remedy authority, and the next superior is the appellate authority. For services the Government names by gazette notification, compensation can be recovered from the employee at fault and paid to the applicant.',
    },
    caution: {
      bn: 'ক্ষতিপূরণের আদেশ শুধু গেজেট প্রজ্ঞাপনে নির্দিষ্ট সেবার ক্ষেত্রে; পদ্ধতি ও সময়সীমা বিধিতে নির্ধারিত হওয়ার কথা। আবেদন লিখিতভাবে দিন ও প্রাপ্তিস্বীকার রাখুন।',
      en: 'The compensation order applies only to services named by gazette notification; the procedure and time limits are to be set by rules. Apply in writing and keep the receipt.',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ২৬: সেবার আবেদন নামঞ্জুর বা দেরিতে প্রতিকারকারী কর্তৃপক্ষের কাছে আবেদন, তারপর আপিল; কর্তৃপক্ষ নির্ধারিত না থাকলে অব্যবহিত ঊর্ধ্বতন কর্তৃপক্ষ।',
      coreRuleEn: 'Public Service Act s.26: a refused or delayed service application goes to the remedy authority, then on appeal; failing a named authority, the immediate superior.',
      appliesWhen: 'পেনশন, অবসর সুবিধা বা অন্য সরকারি সেবার আবেদন আটকে থাকলে বা নামঞ্জুর হলে কোথায় অভিযোগ করবেন জানতে চাইলে।',
      doesNotApplyWhen: 'বিভাগীয় শাস্তির বিরুদ্ধে আপিল (ধারা ৩৪); আদালতের মামলা।',
      forum: 'প্রতিকারকারী কর্তৃপক্ষ / আপিল কর্তৃপক্ষ (নির্ধারিত না থাকলে অব্যবহিত ঊর্ধ্বতন কর্তৃপক্ষ)',
    },
    keywords: [
      'pension file stuck complaint',
      'public service delay remedy appeal',
      'পেনশন ফাইল আটকে থাকলে অভিযোগ',
      'সরকারি সেবা না পেলে প্রতিকার',
      'pension atke thakle kothay obhijog',
    ],
    relatedProvisions: ['psa-25', 'psa-50', 'admin-trib-4'],
  },
  {
    id: 'psa-44',
    actId: PSA,
    url: sec(1271, 48172),
    sectionNumber: 'Section 44',
    phrases: ['৪৪।', '২৫ (পঁচিশ) বৎসর', '৩০ (ত্রিশ) দিন', 'প্রত্যাহার করা যাইবে না'],
    effectiveDate: '2019-10-01',
    primaryCategory: 'work',
    categories: ['work', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'চাকরির ২৫ বছর পর ৩০ দিনের লিখিত নোটিশে ঐচ্ছিক অবসর; নোটিশ প্রত্যাহার করা যায় না (সরকারি চাকরি আইন ধারা ৪৪)',
      en: "Voluntary retirement after 25 years' service on 30 days' written notice, which cannot be withdrawn (Public Service Act s.44)",
    },
    plainExplanation: {
      bn: 'চাকরির ২৫ বছর পূর্ণ হওয়ার পর একজন সরকারি কর্মচারী যেকোনো সময় স্বেচ্ছায় অবসরে যেতে পারেন। অবসরের ইচ্ছার তারিখের অন্তত ৩০ দিন আগে নিয়োগকারী কর্তৃপক্ষকে লিখিতভাবে জানাতে হয়। একবার জানালে তা চূড়ান্ত; সংশোধন বা প্রত্যাহার করা যায় না।',
      en: "After 25 years' service a public servant can retire voluntarily at any time by telling the appointing authority in writing at least 30 days before the intended date. Once given, the notice is final and cannot be amended or withdrawn.",
    },
    caution: {
      bn: 'নোটিশ ফেরত নেওয়া যায় না, তাই অবসর সুবিধার হিসাব আগে জেনে নিন।',
      en: 'The notice cannot be taken back, so find out what your retirement benefits will be first.',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৪৪: ২৫ বছর চাকরির পর ৩০ দিনের লিখিত নোটিশে ঐচ্ছিক অবসর; নোটিশ চূড়ান্ত, প্রত্যাহারযোগ্য নয়।',
      coreRuleEn: "Public Service Act s.44: voluntary retirement after 25 years' service on 30 days' written notice; the notice is final.",
      appliesWhen: 'সরকারি কর্মচারী স্বেচ্ছায় আগে অবসরে যেতে চাইলে।',
      doesNotApplyWhen: 'বয়সপূর্তিতে স্বাভাবিক অবসর (ধারা ৪৩); সরকার কর্তৃক অবসর (ধারা ৪৫)।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ',
    },
    keywords: ['voluntary retirement 25 years', 'স্বেচ্ছায় অবসর ২৫ বছর', 'ঐচ্ছিক অবসর নোটিশ'],
    relatedProvisions: ['psa-43', 'psa-47', 'psa-50'],
  },
  {
    id: 'psa-47',
    actId: PSA,
    url: sec(1271, 48175),
    sectionNumber: 'Section 47',
    phrases: ['৪৭।', 'অবসর-উত্তর ছুটি', '১ (এক) বৎসর'],
    effectiveDate: '2019-10-01',
    primaryCategory: 'work',
    categories: ['work', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'অবসরের পর সর্বোচ্চ ১ বছর অবসর-উত্তর ছুটি (পিআরএল) (সরকারি চাকরি আইন ধারা ৪৭)',
      en: 'Post-retirement leave (PRL) of up to one year (Public Service Act s.47)',
    },
    plainExplanation: {
      bn: 'সরকারি কর্মচারী অবসরে গেলে বা চাকরির অবসান হলে, সংশ্লিষ্ট বিধান ও শর্ত সাপেক্ষে সর্বোচ্চ ১ বছর অবসর-উত্তর ছুটি (পিআরএল) পান।',
      en: 'When a public servant retires or the service ends, they get post-retirement leave (PRL) of up to one year, subject to the rules and conditions on it.',
    },
    caution: {
      bn: 'ছুটির শর্ত ও এর সময়ের বেতন-ভাতা ছুটির বিধি ও সরকারি আদেশে থাকে।',
      en: 'The conditions, and pay during the leave, are in the leave rules and Government orders.',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৪৭: অবসরে গেলে বা চাকরি অবসানে বিধি সাপেক্ষে সর্বোচ্চ ১ বছর অবসর-উত্তর ছুটি।',
      coreRuleEn: 'Public Service Act s.47: up to one year of post-retirement leave on retirement or end of service, subject to the rules.',
      appliesWhen: 'পিআরএল বা অবসর-উত্তর ছুটি কত দিন জানতে চাইলে।',
      doesNotApplyWhen: 'চাকরিরত অবস্থার সাধারণ ছুটি (ধারা ১৬)।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ',
    },
    keywords: ['prl post retirement leave', 'অবসর উত্তর ছুটি', 'পিআরএল কত দিন'],
    relatedProvisions: ['psa-43', 'psa-50'],
  },
  {
    id: 'psa-51',
    actId: PSA,
    url: sec(1271, 48179),
    sectionNumber: 'Section 51',
    phrases: ['৫১।', 'ভবিষ্য তহবিলে প্রদত্ত তাহার চাঁদা এবং উহার সুদ ব্যতীত', 'কারণ দর্শাইবার যুক্তিসঙ্গত সুযোগ'],
    effectiveDate: '2019-10-01',
    primaryCategory: 'work',
    categories: ['work', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সরকারি অর্থ জড়িত মামলা চলাকালে বা বরখাস্ত হলে অবসর সুবিধা আটকে থাকে, শুধু ভবিষ্য তহবিলের চাঁদা ও সুদ মেলে (সরকারি চাকরি আইন ধারা ৫১)',
      en: 'Retirement benefits are held while a case involving public money is pending, or lost on dismissal, except own provident fund contributions and interest (Public Service Act s.51)',
    },
    plainExplanation: {
      bn: 'কোনো সরকারি কর্মচারীর বিরুদ্ধে সরকারি অর্থ জড়িত বিচারিক বা বিভাগীয় কার্যধারা চলতে থাকলে, তা নিষ্পত্তি না হওয়া পর্যন্ত তিনি ভবিষ্য তহবিলে নিজের দেওয়া চাঁদা ও তার সুদ ছাড়া অন্য অবসর সুবিধা পান না; পরে ওই কার্যধারার আদেশ অনুযায়ী সুবিধা দেওয়া হয়। অপসারণ বা বরখাস্ত হলে ভবিষ্য তহবিলের চাঁদা ও সুদ ছাড়া অন্য সুবিধা পাওয়া যায় না, তবে সরকার বিশেষ বিবেচনায় বিধি অনুযায়ী অনুকম্পা অর্থ দিতে পারে। অবসর সুবিধাভোগী গুরুতর অপরাধে দণ্ডিত বা গুরুতর অসদাচরণে দোষী হলে, কারণ দর্শানোর সুযোগ দিয়ে সুবিধা পুরো বা আংশিক বাতিল, স্থগিত বা প্রত্যাহার করা যায়।',
      en: 'While a judicial or departmental proceeding involving public money is pending against a public servant, they get no retirement benefit except their own provident fund contributions and interest until it is decided; the benefits are then paid subject to the order made. A servant removed or dismissed gets nothing beyond their provident fund contributions and interest, though the Government may pay a compassionate amount under the rules. If a person drawing retirement benefits is convicted of a serious offence or found guilty of serious misconduct, the benefits can be cancelled, suspended or withdrawn in whole or part after a reasonable chance to show cause.',
    },
    caution: {
      bn: 'অর্থ জড়িত নয় এমন কারণে সুবিধা আটকে রাখা এই ধারায় সমর্থিত নয়; সেই ক্ষেত্রে ধারা ৫০(২) ও ২৬ দেখুন।',
      en: 'This section does not cover holding benefits for reasons that do not involve public money; for that see ss.50(2) and 26.',
    },
    modelDigest: {
      coreRuleBn: 'সরকারি চাকরি আইন ধারা ৫১: সরকারি অর্থ জড়িত মামলা অনিষ্পন্ন থাকলে বা বরখাস্ত হলে শুধু ভবিষ্য তহবিলের চাঁদা ও সুদ মেলে; গুরুতর অপরাধে দণ্ডিত হলে কারণ দর্শানোর সুযোগ দিয়ে অবসর সুবিধা বাতিল বা স্থগিত করা যায়।',
      coreRuleEn: 'Public Service Act s.51: with a pending case involving public money, or on dismissal, only own provident fund contributions and interest are paid; benefits can be cancelled after show cause on conviction for a serious offence.',
      appliesWhen: 'মামলা বা বিভাগীয় কার্যধারার কারণে পেনশন বা অবসর সুবিধা আটকে আছে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'কোনো মামলা ছাড়াই অফিসের দেরি (ধারা ৫০(২), ২৬)।',
      forum: 'নিয়োগকারী কর্তৃপক্ষ / প্রশাসনিক ট্রাইব্যুনাল',
    },
    keywords: ['pension withheld pending case', 'retirement benefits stopped dismissal', 'মামলার কারণে পেনশন আটকে', 'বরখাস্ত হলে পেনশন পাবে কি'],
    relatedProvisions: ['psa-50', 'psa-39', 'admin-trib-4'],
  },
  {
    id: 'pensions-1871-4',
    actId: PEN,
    url: sec(23, 4271),
    sectionNumber: 'Section 4',
    phrases: ['4. Except as hereinafter provided, no Civil Court shall entertain any suit relating to any pension'],
    primaryCategory: 'work',
    categories: ['work', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সরকারি পেনশন নিয়ে সাধারণ দেওয়ানি মামলা চলে না (পেনশন আইন ধারা ৪)',
      en: 'No ordinary civil suit about a Government pension (Pensions Act s.4)',
    },
    plainExplanation: {
      bn: 'আইনের পরের ধারাগুলোতে যা বলা আছে তা ছাড়া, সরকারের দেওয়া কোনো পেনশন বা টাকা বা ভূমি-রাজস্বের অনুদান নিয়ে কোনো দেওয়ানি আদালত মামলা গ্রহণ করে না। দাবি যায় ডেপুটি কমিশনার বা ক্ষমতাপ্রাপ্ত কর্মকর্তার কাছে (ধারা ৫)।',
      en: 'Except as the later sections provide, no civil court entertains a suit about any pension or grant of money or land-revenue made by the Government. Claims go to the Deputy Commissioner or an authorized officer (s.5).',
    },
    caution: {
      bn: 'সরকারি কর্মচারী বা অবসরপ্রাপ্ত কর্মচারীর পেনশনের অধিকার নিয়ে আবেদন শোনার একচেটিয়া এখতিয়ার প্রশাসনিক ট্রাইব্যুনালের (প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ৪)।',
      en: 'For the pension rights of a serving or retired public servant, the Administrative Tribunal has exclusive jurisdiction (Administrative Tribunals Act s.4).',
    },
    modelDigest: {
      coreRuleBn: 'পেনশন আইন ধারা ৪: আইনে বলা ক্ষেত্র ছাড়া সরকারি পেনশন বা অনুদান নিয়ে দেওয়ানি আদালতে মামলা চলে না।',
      coreRuleEn: 'Pensions Act s.4: except as the Act provides, no civil suit lies about a Government pension or grant.',
      appliesWhen: 'পেনশন না পেলে দেওয়ানি আদালতে মামলা করা যায় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের পেনশন বা গ্র্যাচুইটি; ব্যাংকের টাকা।',
      forum: 'ডেপুটি কমিশনার / ক্ষমতাপ্রাপ্ত কর্মকর্তা; সরকারি কর্মচারীর ক্ষেত্রে প্রশাসনিক ট্রাইব্যুনাল',
    },
    keywords: ['pension civil suit bar', 'পেনশন নিয়ে দেওয়ানি মামলা', 'pension case civil court'],
    relatedProvisions: ['pensions-1871-5', 'pensions-1871-6', 'admin-trib-4'],
  },
  {
    id: 'pensions-1871-5',
    actId: PEN,
    url: sec(23, 4272),
    sectionNumber: 'Section 5',
    phrases: ['5. Any person having a claim relating to any such pension or grant may prefer such claim to the Collector of the District or Deputy Commissioner'],
    primaryCategory: 'work',
    categories: ['work', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সরকারি পেনশন বা অনুদানের দাবি ডেপুটি কমিশনার বা ক্ষমতাপ্রাপ্ত কর্মকর্তার কাছে (পেনশন আইন ধারা ৫)',
      en: 'A claim about a Government pension or grant goes to the Deputy Commissioner or an authorized officer (Pensions Act s.5)',
    },
    plainExplanation: {
      bn: 'এমন পেনশন বা অনুদান নিয়ে যাঁর দাবি আছে, তিনি জেলার কালেক্টর বা ডেপুটি কমিশনার বা সরকার-ক্ষমতাপ্রাপ্ত অন্য কর্মকর্তার কাছে দাবি করতে পারেন; তিনি প্রধান রাজস্ব কর্তৃপক্ষের বিধি অনুযায়ী দাবি নিষ্পত্তি করেন।',
      en: 'A person with a claim about such a pension or grant may make it to the Collector or Deputy Commissioner of the district or another officer authorized by the Government, who decides it under the rules of the Chief Revenue-authority.',
    },
    caution: {
      bn: 'সরকারি কর্মচারীর নিয়মিত অবসর পেনশন সাধারণত নিজ অফিস ও হিসাবরক্ষণ অফিসের মাধ্যমে নিষ্পত্তি হয় (সরকারি চাকরি আইন ধারা ৫০); বিরোধে প্রশাসনিক ট্রাইব্যুনাল।',
      en: "A public servant's regular retirement pension is normally settled through their own office and the accounts office (Public Service Act s.50); a dispute goes to the Administrative Tribunal.",
    },
    modelDigest: {
      coreRuleBn: 'পেনশন আইন ধারা ৫: সরকারি পেনশন বা অনুদানের দাবি ডেপুটি কমিশনার বা ক্ষমতাপ্রাপ্ত কর্মকর্তার কাছে করা যায়।',
      coreRuleEn: 'Pensions Act s.5: a claim about a Government pension or grant may be made to the Deputy Commissioner or an authorized officer.',
      appliesWhen: 'সরকারি পেনশন বা অনুদানের দাবি কার কাছে করবেন জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি চাকরির পাওনা (শ্রম আইন)।',
      forum: 'জেলা প্রশাসক (ডেপুটি কমিশনার) / ক্ষমতাপ্রাপ্ত কর্মকর্তা',
    },
    keywords: ['pension claim deputy commissioner', 'পেনশনের দাবি জেলা প্রশাসক'],
    relatedProvisions: ['pensions-1871-4', 'pensions-1871-6'],
  },
  {
    id: 'pensions-1871-6',
    actId: PEN,
    url: sec(23, 4273),
    sectionNumber: 'Section 6',
    phrases: ['6. A Civil Court, otherwise competent to try the same, shall take cognizance of any such claim upon receiving a certificate'],
    primaryCategory: 'work',
    categories: ['work', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'ডেপুটি কমিশনারের সনদ পেলে দেওয়ানি আদালত পেনশনের দাবি শোনে, তবে সরকারের দায় বদলাতে পারে না (পেনশন আইন ধারা ৬)',
      en: "A civil court hears a pension claim only on the Deputy Commissioner's certificate, and cannot alter the Government's liability (Pensions Act s.6)",
    },
    plainExplanation: {
      bn: 'ডেপুটি কমিশনার বা ক্ষমতাপ্রাপ্ত কর্মকর্তা মামলাটি আদালতে চলতে পারে বলে সনদ দিলে তবেই উপযুক্ত দেওয়ানি আদালত দাবিটি গ্রহণ করে; কিন্তু সরকারের পেনশন বা অনুদান দেওয়ার দায় সরাসরি বা পরোক্ষভাবে বদলায় এমন কোনো আদেশ বা ডিক্রি দিতে পারে না।',
      en: "A competent civil court takes up the claim only on a certificate from the Deputy Commissioner or authorized officer that it may be so tried, and even then cannot make any order or decree that affects, directly or indirectly, the Government's liability to pay the pension or grant.",
    },
    caution: {
      bn: 'সরকারি কর্মচারীর পেনশনের অধিকার নিয়ে প্রতিকারের পথ প্রশাসনিক ট্রাইব্যুনাল (প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ৪)।',
      en: "For a public servant's pension rights, the route is the Administrative Tribunal (Administrative Tribunals Act s.4).",
    },
    modelDigest: {
      coreRuleBn: 'পেনশন আইন ধারা ৬: ডেপুটি কমিশনারের সনদে দেওয়ানি আদালত দাবি শোনে, কিন্তু সরকারের পেনশন দেওয়ার দায় বদলাতে পারে না।',
      coreRuleEn: "Pensions Act s.6: a civil court hears the claim on the Deputy Commissioner's certificate but cannot alter the Government's liability to pay.",
      appliesWhen: 'পেনশনের দাবি আদালতে নেওয়া যায় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি পেনশন বা গ্র্যাচুইটি।',
      forum: 'ডেপুটি কমিশনারের সনদসহ দেওয়ানি আদালত',
    },
    keywords: ['pension claim civil court certificate', 'পেনশন দাবি আদালতে'],
    relatedProvisions: ['pensions-1871-4', 'pensions-1871-5'],
  },
  {
    id: 'pensions-1871-11',
    actId: PEN,
    url: sec(23, 4284),
    sectionNumber: 'Section 11',
    phrases: ['11. No pension granted or continued by Government', 'shall be liable to seizure, attachment or sequestration'],
    primaryCategory: 'work',
    categories: ['work', 'rights', 'consumer'],
    applicableScope: 'private_dispute',
    title: {
      bn: 'সরকারি পেনশন পাওনাদারের দাবিতে বা আদালতের ডিক্রিতে ক্রোক করা যায় না (পেনশন আইন ধারা ১১)',
      en: "A Government pension cannot be seized or attached for a creditor or under a court decree (Pensions Act s.11)",
    },
    plainExplanation: {
      bn: 'অতীত চাকরির জন্য, বর্তমান অক্ষমতার জন্য বা অনুকম্পা ভাতা হিসেবে সরকারের দেওয়া পেনশন, এবং সেই পেনশনের পাওনা বা ভবিষ্যৎ পাওনা টাকা, পেনশনভোগীর বিরুদ্ধে কোনো পাওনাদারের দাবিতে বা আদালতের ডিক্রি বা আদেশ পূরণে জব্দ, ক্রোক বা আটক করা যায় না।',
      en: "A pension granted by the Government for past services or present infirmity or as a compassionate allowance, and the money due or becoming due on it, cannot be seized, attached or sequestrated by any court at a creditor's instance for a debt of the pensioner, or to satisfy a decree or order.",
    },
    caution: {
      bn: 'এই সুরক্ষা সরকারের দেওয়া পেনশনের জন্য; পেনশনের টাকা ব্যাংক হিসাবে জমা হওয়ার পর তার অবস্থান নিয়ে আইনজীবীর পরামর্শ নিন।',
      en: "This protects a pension granted by the Government; once the money is in a bank account, take a lawyer's advice on its position.",
    },
    modelDigest: {
      coreRuleBn: 'পেনশন আইন ধারা ১১: সরকারি পেনশন বা তার পাওনা টাকা পাওনাদারের দাবিতে বা আদালতের ডিক্রিতে ক্রোক করা যায় না।',
      coreRuleEn: "Pensions Act s.11: a Government pension and money due on it cannot be attached for a creditor or under a decree.",
      appliesWhen: 'ঋণের জন্য পেনশন আটকে দেওয়া বা ক্রোক করা যায় কি না জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি পেনশন; পেনশন ছাড়া অন্য সম্পদ।',
      forum: 'যে আদালত ক্রোকের আদেশ দেয়',
    },
    keywords: ['pension attachment creditor', 'pension cannot be seized', 'পেনশন ক্রোক করা যায় না', 'ঋণের জন্য পেনশন আটকানো'],
    relatedProvisions: ['pensions-1871-12', 'provident-funds-1925-3'],
  },
  {
    id: 'pensions-1871-12',
    actId: PEN,
    url: sec(23, 4285),
    sectionNumber: 'Section 12',
    phrases: ['12. All assignments, agreements, orders, sales and securities of every kind', 'are null and void'],
    primaryCategory: 'work',
    categories: ['work', 'rights', 'consumer'],
    applicableScope: 'private_dispute',
    title: {
      bn: 'ভবিষ্যৎ পেনশন আগাম বিক্রি, বন্ধক বা হস্তান্তরের চুক্তি বাতিল (পেনশন আইন ধারা ১২)',
      en: 'Selling, pledging or assigning a future pension in advance is void (Pensions Act s.12)',
    },
    plainExplanation: {
      bn: 'ধারা ১১-এ বলা পেনশন, বেতন বা ভাতা যিনি পান, তিনি এখনো প্রাপ্য হয়নি এমন টাকা বা ভবিষ্যৎ স্বার্থ নিয়ে যে কোনো হস্তান্তর, চুক্তি, আদেশ, বিক্রি বা জামানত করলে তা বাতিল ও অকার্যকর।',
      en: 'Any assignment, agreement, order, sale or security by the person entitled to a pension, pay or allowance under section 11, over money not yet payable or any future interest in it, is null and void.',
    },
    caution: {
      bn: 'এটি ভবিষ্যৎ কিস্তির জন্য; ইতিমধ্যে হাতে পাওয়া টাকার ক্ষেত্রে প্রযোজ্য নয়।',
      en: 'This concerns future instalments, not money already received.',
    },
    modelDigest: {
      coreRuleBn: 'পেনশন আইন ধারা ১২: ভবিষ্যৎ পেনশনের টাকা আগাম হস্তান্তর, বিক্রি বা জামানতের চুক্তি বাতিল।',
      coreRuleEn: 'Pensions Act s.12: assigning, selling or pledging future pension money in advance is void.',
      appliesWhen: 'পেনশন বন্ধক রেখে বা পেনশনের বিনিময়ে আগাম টাকা নেওয়ার চুক্তি বৈধ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'ইতিমধ্যে পাওয়া টাকা।',
      forum: 'দেওয়ানি আদালত',
    },
    keywords: ['pension assignment void', 'পেনশন বন্ধক', 'পেনশন বিক্রি চুক্তি'],
    relatedProvisions: ['pensions-1871-11'],
  },
  {
    id: 'provident-funds-1925-2',
    actId: PF,
    url: sec(136, 8697),
    sectionNumber: 'Section 2',
    phrases: ['"dependant" means any of the following relatives of a deceased subscriber', 'a wife, husband, parent, child, minor brother, unmarried sister'],
    primaryCategory: 'family',
    categories: ['family', 'work'],
    applicableScope: 'private_dispute',
    title: {
      bn: 'ভবিষ্য তহবিলে "পোষ্য" কারা: স্ত্রী/স্বামী, বাবা-মা, সন্তান, নাবালক ভাই, অবিবাহিত বোন, মৃত ছেলের বিধবা ও সন্তান (ভবিষ্য তহবিল আইন ধারা ২)',
      en: 'Who is a "dependant" for a provident fund: spouse, parent, child, minor brother, unmarried sister, a deceased son\'s widow and child (Provident Funds Act s.2)',
    },
    plainExplanation: {
      bn: 'ভবিষ্য তহবিল আইনে মৃত চাঁদাদাতার "পোষ্য" হলেন: স্ত্রী, স্বামী, বাবা-মা, সন্তান, নাবালক ভাই, অবিবাহিত বোন, এবং মৃত ছেলের বিধবা স্ত্রী ও সন্তান; বাবা-মা কেউ জীবিত না থাকলে দাদা-দাদি। "সরকারি ভবিষ্য তহবিল" হলো প্রজাতন্ত্রের চাকরিতে বা শিক্ষাপ্রতিষ্ঠানে নিযুক্তদের জন্য সরকারের গঠিত তহবিল।',
      en: 'Under the Provident Funds Act the "dependants" of a deceased subscriber are: wife, husband, parent, child, minor brother, unmarried sister, and a deceased son\'s widow and child; where no parent is alive, a paternal grandparent. A "Government Provident Fund" is one the Government constitutes for people in the service of the Republic or employed in educational institutions.',
    },
    caution: {
      bn: 'কে কত পাবেন তা তহবিলের বিধিতে নির্ধারিত হয়; এই সংজ্ঞা শুধু কারা পোষ্য তা বলে।',
      en: "Who gets how much is set by the fund's rules; this definition only says who counts as a dependant.",
    },
    modelDigest: {
      coreRuleBn: 'ভবিষ্য তহবিল আইন ধারা ২(গ): পোষ্য = স্ত্রী/স্বামী, বাবা-মা, সন্তান, নাবালক ভাই, অবিবাহিত বোন, মৃত ছেলের বিধবা ও সন্তান; বাবা-মা না থাকলে দাদা-দাদি।',
      coreRuleEn: "Provident Funds Act s.2(c): dependants are spouse, parent, child, minor brother, unmarried sister, a deceased son's widow and child, and, with no parent alive, a paternal grandparent.",
      appliesWhen: 'মৃত সরকারি কর্মচারীর প্রভিডেন্ট ফান্ডের টাকা কোন আত্মীয় পেতে পারেন জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি প্রতিষ্ঠানের ভবিষ্য তহবিল (শ্রম আইন); ব্যাংক হিসাব।',
      forum: 'তহবিলের অর্থ পরিশোধকারী কর্মকর্তা / হিসাবরক্ষণ অফিস',
    },
    keywords: ['provident fund dependant definition', 'ভবিষ্য তহবিলের পোষ্য কারা', 'gpf dependant'],
    relatedProvisions: ['provident-funds-1925-3', 'provident-funds-1925-4', 'provident-funds-1925-5'],
  },
  {
    id: 'provident-funds-1925-3',
    actId: PF,
    url: sec(136, 8698),
    sectionNumber: 'Section 3',
    phrases: ['shall not be liable to attachment under any decree or order', 'vest in the dependant'],
    primaryCategory: 'family',
    categories: ['family', 'work', 'consumer'],
    applicableScope: 'private_dispute',
    title: {
      bn: 'সরকারি ভবিষ্য তহবিলের বাধ্যতামূলক জমা ক্রোক করা যায় না; মৃত্যুর পর পোষ্যের প্রাপ্য টাকা ঋণমুক্তভাবে পোষ্যের (ভবিষ্য তহবিল আইন ধারা ৩)',
      en: "A compulsory deposit in a Government provident fund cannot be attached; after death the sum payable to a dependant vests in the dependant free of debts (Provident Funds Act s.3)",
    },
    plainExplanation: {
      bn: 'সরকারি বা রেলওয়ে ভবিষ্য তহবিলের বাধ্যতামূলক জমা হস্তান্তর বা দায়বদ্ধ করা যায় না এবং চাঁদাদাতার কোনো ঋণের জন্য দেওয়ানি, রাজস্ব বা ফৌজদারি আদালতের ডিক্রি বা আদেশে ক্রোক করা যায় না। চাঁদাদাতার মৃত্যুর সময় তহবিলের বিধি অনুযায়ী পোষ্যকে দেয় টাকা পোষ্যের হয়ে যায় (vest), এবং মৃত ব্যক্তির বা পোষ্যের আগের ঋণ থেকে মুক্ত থাকে (আইনে অনুমোদিত কর্তন সাপেক্ষে)।',
      en: "A compulsory deposit in a Government or Railway provident fund cannot be assigned or charged, and cannot be attached under a decree or order of a civil, revenue or criminal court for the subscriber's debt. On the subscriber's death, the sum payable under the fund's rules to a dependant vests in the dependant and is free from the deceased's debts and the dependant's debts incurred before the death (subject to deductions the Act allows).",
    },
    caution: {
      bn: 'এটি সরকারি ও রেলওয়ে ভবিষ্য তহবিলের জন্য; বেসরকারি প্রতিষ্ঠানের তহবিলে শ্রম আইন দেখুন।',
      en: 'This applies to Government and Railway provident funds; for a private employer\'s fund see the Labour Act.',
    },
    modelDigest: {
      coreRuleBn: 'ভবিষ্য তহবিল আইন ধারা ৩: সরকারি ভবিষ্য তহবিলের জমা ক্রোক করা যায় না; মৃত্যুর পর পোষ্যের প্রাপ্য টাকা পোষ্যের, ঋণমুক্ত।',
      coreRuleEn: "Provident Funds Act s.3: Government provident fund deposits cannot be attached; on death a dependant's share vests in the dependant free of debts.",
      appliesWhen: 'মৃত সরকারি কর্মচারীর জিপিএফের টাকা ঋণের জন্য আটকানো যায় কি না বা পরিবার পাবে কি না জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি তহবিল; ব্যাংকের সাধারণ আমানত।',
      forum: 'তহবিলের অর্থ পরিশোধকারী কর্মকর্তা',
    },
    keywords: ['provident fund attachment', 'gpf after death family', 'জিপিএফের টাকা ক্রোক', 'মৃত্যুর পর প্রভিডেন্ট ফান্ড পরিবার'],
    relatedProvisions: ['provident-funds-1925-2', 'provident-funds-1925-4', 'pensions-1871-11'],
  },
  {
    id: 'provident-funds-1925-4',
    actId: PF,
    url: sec(136, 8699),
    sectionNumber: 'Section 4',
    phrases: ['does not exceed five thousand [Taka]', 'a certificate granted under the [Succession Act, 1925,]'],
    primaryCategory: 'family',
    categories: ['family', 'work'],
    applicableScope: 'private_dispute',
    title: {
      bn: 'মৃত্যুর পর ভবিষ্য তহবিলের টাকা কাকে দেওয়া হয়: পোষ্য, ৫,০০০ টাকা পর্যন্ত নমিনি, বেশি হলে সাকসেশন সার্টিফিকেট বা প্রোবেট (ভবিষ্য তহবিল আইন ধারা ৪)',
      en: 'Who is paid a provident fund balance after death: the dependant; up to 5,000 taka the nominee; above that on a succession certificate or probate (Provident Funds Act s.4)',
    },
    plainExplanation: {
      bn: 'চাঁদাদাতা মারা গেলে টাকা পরিশোধের দায়িত্বপ্রাপ্ত কর্মকর্তা: (ক) যে অংশ ধারা ৩ অনুযায়ী পোষ্যের, তা পোষ্যকে দেন; (খ) পুরো টাকা ৫,০০০ টাকার বেশি না হলে বাকিটা তহবিলের বিধিমতো মনোনীত ব্যক্তিকে (নমিনি), নমিনি না থাকলে যিনি প্রাপক বলে মনে হয় তাঁকে দেন; (গ) এর বাইরের টাকা দেন নমিনিকে, বা নমিনি না থাকলে যে ব্যক্তি প্রোবেট, লেটার অব অ্যাডমিনিস্ট্রেশন বা উত্তরাধিকার আইন, ১৯২৫-এর অধীনে সাকসেশন সার্টিফিকেট দেখান তাঁকে (নমিনিও এই কাগজ দেখিয়ে নেন)। এভাবে পরিশোধ করলে সরকার দায়মুক্ত হয়।',
      en: 'When the subscriber dies, the officer who pays out: (a) pays to the dependant the part that vests in them under section 3; (b) if the whole balance is not more than 5,000 taka, pays the rest to the person nominated under the fund\'s rules or, with no nominee, to the person who appears entitled; (c) pays any other part to the nominee, or with no nominee to whoever produces probate, letters of administration or a succession certificate under the Succession Act 1925 (the nominee also produces one of these). Payment made this way fully discharges the Government.',
    },
    caution: {
      bn: '৫,০০০ টাকার সীমা আইনে লেখা পুরোনো অঙ্ক; বড় অঙ্কের ক্ষেত্রে সাকসেশন সার্টিফিকেট লাগতে পারে। তহবিলের বিধি ও সরকারি আদেশ পরিশোধের পদ্ধতি ঠিক করে, তাই হিসাবরক্ষণ অফিসে জেনে নিন।',
      en: "The 5,000 taka limit is the old figure in the Act; a larger balance may need a succession certificate. The fund's rules and Government orders set the payment procedure, so check with the accounts office.",
    },
    modelDigest: {
      coreRuleBn: 'ভবিষ্য তহবিল আইন ধারা ৪: মৃত্যুর পর পোষ্যের অংশ পোষ্যকে; মোট ৫,০০০ টাকা পর্যন্ত নমিনিকে; বেশি হলে নমিনি বা অন্য দাবিদারকে সাকসেশন সার্টিফিকেট, প্রোবেট বা লেটার অব অ্যাডমিনিস্ট্রেশন দেখাতে হয়।',
      coreRuleEn: "Provident Funds Act s.4: after death the dependant's part goes to the dependant; a total up to 5,000 taka to the nominee; above that against a succession certificate, probate or letters of administration.",
      appliesWhen: 'মৃত সরকারি কর্মচারীর ভবিষ্য তহবিলের টাকা কে, কোন কাগজ দেখিয়ে পাবেন জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি তহবিল; ব্যাংক হিসাবের নমিনি (ব্যাংক-কোম্পানী আইন ধারা ১০৩)।',
      forum: 'তহবিলের অর্থ পরিশোধকারী কর্মকর্তা / হিসাবরক্ষণ অফিস',
    },
    keywords: ['provident fund payment after death', 'gpf nominee succession certificate', 'মৃত্যুর পর জিপিএফ কে পাবে', 'প্রভিডেন্ট ফান্ড সাকসেশন সার্টিফিকেট'],
    relatedProvisions: ['provident-funds-1925-3', 'provident-funds-1925-5', 'succession-1925-370'],
  },
  {
    id: 'provident-funds-1925-5',
    actId: PF,
    url: sec(136, 8700),
    sectionNumber: 'Section 5',
    phrases: ['become entitled, to the exclusion of all other persons', 'may be granted a certificate under that Act'],
    primaryCategory: 'family',
    categories: ['family', 'work'],
    applicableScope: 'private_dispute',
    title: {
      bn: 'সরকারি ভবিষ্য তহবিলে নমিনি অন্য সবাইকে বাদ দিয়ে টাকা পাওয়ার অধিকারী (ভবিষ্য তহবিল আইন ধারা ৫)',
      en: 'A nominee of a Government provident fund is entitled to the money to the exclusion of all other persons (Provident Funds Act s.5)',
    },
    plainExplanation: {
      bn: 'সরকারি বা রেলওয়ে ভবিষ্য তহবিলে বিধিমতো করা মনোনয়ন (নমিনেশন) থাকলে, চাঁদাদাতার মৃত্যুর পর নমিনি অন্য সব ব্যক্তিকে বাদ দিয়ে ওই টাকা পাওয়ার অধিকারী হন; প্রচলিত অন্য আইন বা উইলে যা-ই থাকুক। তবে নতুন মনোনয়নে বদলালে, নোটিশে বাতিল করলে বা মনোনয়নে লেখা কোনো শর্তে অকার্যকর হলে তা আর থাকে না। নমিনি চাঁদাদাতার আগে মারা গেলে তাঁর অংশের মনোনয়ন বাতিল হয়, যদি না মনোনয়নে বিকল্প ব্যক্তির নাম থাকে। নমিনি উত্তরাধিকার আইন, ১৯২৫-এর অধীনে সাকসেশন সার্টিফিকেট পেতে পারেন, এবং অন্য কেউ প্রোবেট পেলেও সেই সার্টিফিকেট বাতিল হয় না।',
      en: "Where a nomination has been duly made under the rules of a Government or Railway provident fund, on the subscriber's death the nominee becomes entitled to the money to the exclusion of all other persons, whatever any other law or a will says, unless the nomination was replaced by a new one, cancelled by notice, or became invalid on a contingency it names. If the nominee dies before the subscriber, the nomination lapses for that share unless it names a substitute. The nominee may be granted a succession certificate under the Succession Act 1925, which is not invalidated by a grant of probate to anyone else.",
    },
    caution: {
      bn: 'এই ধারা সরকারি ও রেলওয়ে ভবিষ্য তহবিলের নমিনির জন্য। ব্যাংক আমানতের নমিনির নিয়ম আলাদা (ব্যাংক-কোম্পানী আইন ধারা ১০৩), যেখানে নমিনির বিরুদ্ধে অন্যদের দাবি সংরক্ষিত।',
      en: "This section covers nominees of Government and Railway provident funds. Bank deposit nominees follow a different rule (Bank Company Act s.103), which keeps other people's claims against the nominee alive.",
    },
    modelDigest: {
      coreRuleBn: 'ভবিষ্য তহবিল আইন ধারা ৫: সরকারি ভবিষ্য তহবিলে বিধিমতো মনোনীত নমিনি চাঁদাদাতার মৃত্যুর পর অন্য সবাইকে বাদ দিয়ে টাকা পান; অন্য আইন বা উইল এটা বদলায় না।',
      coreRuleEn: "Provident Funds Act s.5: a duly nominated nominee of a Government provident fund takes the money on the subscriber's death to the exclusion of all others, whatever other laws or a will say.",
      appliesWhen: 'সরকারি কর্মচারীর জিপিএফ বা ভবিষ্য তহবিলের নমিনি টাকা একাই পাবেন নাকি ওয়ারিশদের মধ্যে ভাগ হবে জানতে চাইলে।',
      doesNotApplyWhen: 'ব্যাংক হিসাব বা সঞ্চয়পত্রের নমিনি (ব্যাংক-কোম্পানী আইন ধারা ১০৩ দেখুন); বেসরকারি তহবিল।',
      forum: 'তহবিলের অর্থ পরিশোধকারী কর্মকর্তা; সাকসেশন সার্টিফিকেটের জন্য জেলা জজ আদালত',
    },
    keywords: ['provident fund nominee rights', 'gpf nominee exclusive', 'ভবিষ্য তহবিলের নমিনি', 'প্রভিডেন্ট ফান্ডের নমিনি কি একাই পাবে', 'nominee provident fund heirs'],
    relatedProvisions: ['provident-funds-1925-4', 'bank-103', 'succession-1925-372'],
  },
];

const provisionsNew = [];
for (const s of specs) {
  const page = await getSection(s.url);
  for (const ph of s.phrases) {
    if (!page.text.normalize('NFC').includes(ph.normalize('NFC'))) throw new Error(`${s.id}: phrase not on the official page: ${ph}`);
  }
  const { url, phrases, ...rest } = s;
  provisionsNew.push({
    id: rest.id,
    actId: rest.actId,
    sectionNumber: rest.sectionNumber,
    primaryCategory: rest.primaryCategory,
    categories: rest.categories,
    applicableScope: rest.applicableScope,
    title: rest.title,
    originalText: page.text,
    originalLanguage: /[\u0980-\u09FF]/.test(page.text) ? 'bn' : 'en',
    plainExplanation: rest.plainExplanation,
    caution: rest.caution,
    modelDigest: rest.modelDigest,
    sourceUrl: url,
    retrievalDate: RETRIEVED,
    ...(rest.effectiveDate ? { effectiveDate: rest.effectiveDate } : {}),
    legalStatus: 'active',
    reviewStatus: 'auto_checked',
    keywords: rest.keywords,
    relatedProvisions: rest.relatedProvisions,
  });
}

// ------------------------------------------------------------------------------------------- procedure
const numbered = (steps) => steps.map((st, i) => ({ order: i + 1, ...st }));
const ORDER_2020_URL =
  'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-mof/2024/12/eb2e4f83cb4e44e88156d735439f6d2a.pdf';
const procedure = {
  id: 'proc_government_pension_claim',
  lifeStage: 'old_age_death_inheritance',
  topic: 'pension_nominee_claims',
  title: {
    bn: 'সরকারি কর্মচারীর পেনশন, অবসর সুবিধা ও ভবিষ্য তহবিল: দাবি দেরি হলে বা আটকে গেলে আইনি পথ',
    en: "A public servant's pension, retirement benefits and provident fund: the legal route when a claim is delayed or held up",
  },
  legalBasis: [
    'psa-43',
    'psa-44',
    'psa-47',
    'psa-50',
    'psa-51',
    'psa-25',
    'psa-26',
    'admin-trib-4',
    'admin-trib-6',
    'pensions-1871-11',
    'pensions-1871-12',
    'provident-funds-1925-3',
    'provident-funds-1925-4',
    'provident-funds-1925-5',
  ],
  office: 'office_type_employer_and_accounts_office',
  online: null,
  documents: [],
  fees: [],
  timeLimit: {
    bn: 'প্রশাসনিক ট্রাইব্যুনালে আবেদন: ঊর্ধ্বতন কর্তৃপক্ষের সিদ্ধান্ত (বা আদেশ) থেকে ৬ মাসের মধ্যে; ঊর্ধ্বতন কর্তৃপক্ষ আপিল বা পুনর্বিবেচনার আবেদন ২ মাসে নিষ্পত্তি না করলে নামঞ্জুর ধরা হয় (ধারা ৪(২))।',
    en: "Application to the Administrative Tribunal: within six months of the higher authority's decision (or of the order); if the higher authority does not decide an appeal or review within two months, it is taken as refused (s.4(2)).",
    sourceId: 'admin-trib-4',
  },
  steps: numbered([
    {
      bn: 'কখন অবসর: সাধারণত ৫৯ বছর বয়সপূর্তিতে, মুক্তিযোদ্ধা সরকারি কর্মচারী ৬০ বছরে।',
      en: 'When retirement comes: normally on completing 59 years of age; for a freedom-fighter public servant, 60.',
      sourceId: 'psa-43',
    },
    {
      bn: 'স্বেচ্ছায় আগে অবসর: চাকরির ২৫ বছর পূর্ণ হলে, অবসরের তারিখের অন্তত ৩০ দিন আগে নিয়োগকারী কর্তৃপক্ষকে লিখিতভাবে জানিয়ে; নোটিশ প্রত্যাহার করা যায় না।',
      en: "Retiring early by choice: after 25 years' service, by telling the appointing authority in writing at least 30 days before the date; the notice cannot be withdrawn.",
      sourceId: 'psa-44',
    },
    {
      bn: 'অবসরের পর সর্বোচ্চ ১ বছর অবসর-উত্তর ছুটি (পিআরএল) প্রাপ্য, বিধি সাপেক্ষে।',
      en: 'After retirement, post-retirement leave (PRL) of up to one year is due, subject to the rules.',
      sourceId: 'psa-47',
    },
    {
      bn: 'অবসর সুবিধা (পেনশন, আনুতোষিক ইত্যাদি) কে কী পাবেন ও কোন শর্তে, তা সরকার আদেশ দিয়ে ঠিক করে। আবেদন নিজের অফিসের মাধ্যমে সেই আদেশ অনুযায়ী করতে হয়। অফিসকে আবেদন নির্ধারিত সময়ে যত দ্রুত সম্ভব নিষ্পত্তি করতে হবে; যুক্তিসঙ্গত কারণ ছাড়া না করলে তা দায়ী কর্মচারীর দায়িত্বে অবহেলা।',
      en: "Who gets which retirement benefits (pension, gratuity and so on), and on what terms, is set by Government orders; you apply through your own office under those orders. The office must dispose of the application as quickly as possible within the prescribed time; failing that without good reason is negligence of duty by the employee responsible.",
      sourceId: 'psa-50',
    },
    {
      bn: 'সরকারি অর্থ জড়িত কোনো বিচারিক বা বিভাগীয় কার্যধারা চলতে থাকলে, তা শেষ না হওয়া পর্যন্ত শুধু ভবিষ্য তহবিলে নিজের চাঁদা ও সুদ পাওয়া যায়; বাকি সুবিধা পরে আদেশ অনুযায়ী। অপসারণ বা বরখাস্ত হলে ভবিষ্য তহবিলের চাঁদা ও সুদের বাইরে কিছু প্রাপ্য নয়।',
      en: 'While a judicial or departmental proceeding involving public money is pending, only your own provident fund contributions and interest are paid; the rest follows the order made in it. On removal or dismissal nothing beyond the provident fund contributions and interest is due.',
      sourceId: 'psa-51',
    },
    {
      bn: 'আবেদন নামঞ্জুর হলে বা নির্ধারিত বা যুক্তিসঙ্গত সময়ে নিষ্পত্তি না হলে, লিখিতভাবে প্রতিকারকারী কর্তৃপক্ষের কাছে আবেদন করুন; কর্তৃপক্ষ নির্ধারিত না থাকলে যে কর্মচারী ফাইল দেখছেন তাঁর অব্যবহিত ঊর্ধ্বতন কর্তৃপক্ষ। সেই আদেশে সংক্ষুব্ধ হলে আপিল কর্তৃপক্ষের কাছে আপিল করুন।',
      en: 'If the application is refused or not disposed of within the prescribed or a reasonable time, apply in writing to the remedy authority (failing a named one, the immediate superior of the employee handling the file). If aggrieved by its order, appeal to the appellate authority.',
      sourceId: 'psa-26',
    },
    {
      bn: 'এরপরও প্রতিকার না পেলে প্রশাসনিক ট্রাইব্যুনালে আবেদন করুন: চাকরির শর্ত ও পেনশনের অধিকার নিয়ে এর একচেটিয়া এখতিয়ার, এবং অবসরপ্রাপ্ত ব্যক্তিও আবেদন করতে পারেন। ঊর্ধ্বতন কর্তৃপক্ষ সিদ্ধান্ত দেওয়ার আগে আবেদন চলে না, তবে আপিল বা পুনর্বিবেচনার আবেদন ২ মাসে নিষ্পত্তি না হলে নামঞ্জুর ধরা হয়।',
      en: 'If that still does not settle it, apply to the Administrative Tribunal, which has exclusive jurisdiction over terms of service including pension rights; a retired person can apply too. The application lies only after the higher authority has decided, but an appeal or review not decided within two months counts as refused.',
      sourceId: 'admin-trib-4',
    },
    {
      bn: 'ট্রাইব্যুনালের আদেশের বিরুদ্ধে ৩ মাসের মধ্যে প্রশাসনিক আপিল ট্রাইব্যুনালে আপিল (যথেষ্ট কারণে ৬ মাস পর্যন্ত)।',
      en: "Against the Tribunal's order, appeal to the Administrative Appellate Tribunal within three months (up to six months for sufficient cause).",
      sourceId: 'admin-trib-6',
    },
    {
      bn: 'সরকারি পেনশন পাওনাদারের দাবিতে বা আদালতের ডিক্রিতে ক্রোক করা যায় না, এবং ভবিষ্যৎ পেনশন আগাম বিক্রি বা বন্ধকের চুক্তি বাতিল।',
      en: 'A Government pension cannot be attached for a creditor or under a decree, and a deal selling or pledging future pension in advance is void.',
      sourceId: 'pensions-1871-11',
    },
    {
      bn: 'কর্মচারী মারা গেলে সরকারি ভবিষ্য তহবিলের যে টাকা তহবিলের বিধি অনুযায়ী পোষ্যকে (স্ত্রী/স্বামী, সন্তান, বাবা-মা ইত্যাদি) দেয়, তা পোষ্যের হয়ে যায় এবং মৃত ব্যক্তির ঋণ থেকে মুক্ত থাকে।',
      en: "If the employee dies, the Government provident fund money payable to a dependant (spouse, child, parent and so on) under the fund's rules vests in the dependant and is free from the deceased's debts.",
      sourceId: 'provident-funds-1925-3',
    },
    {
      bn: 'তহবিলের বিধিমতো নমিনি (মনোনীত ব্যক্তি) থাকলে, তিনি অন্য সবাইকে বাদ দিয়ে টাকা পাওয়ার অধিকারী; অন্য আইন বা উইল এটা বদলায় না।',
      en: "Where a nominee was duly named under the fund's rules, the nominee is entitled to the money to the exclusion of everyone else, whatever another law or a will says.",
      sourceId: 'provident-funds-1925-5',
    },
    {
      bn: 'মোট টাকা ৫,০০০ টাকার বেশি হলে নমিনি বা অন্য দাবিদারকে সাধারণত প্রোবেট, লেটার অব অ্যাডমিনিস্ট্রেশন বা সাকসেশন সার্টিফিকেট দেখাতে হয় (সাকসেশন সার্টিফিকেটের প্রক্রিয়া দেখুন)।',
      en: 'If the total is over 5,000 taka, the nominee or other claimant generally has to produce probate, letters of administration or a succession certificate (see the succession certificate procedure).',
      sourceId: 'provident-funds-1925-4',
    },
    {
      bn: 'পেনশন ও পারিবারিক পেনশনের ফরম ও সঙ্গে দেওয়ার কাগজ আইনে নেই; সেগুলো অর্থ বিভাগের আদেশে নির্ধারিত। কী লাগবে তা নিজের অফিসের প্রশাসন বা হিসাব শাখা অথবা হিসাবরক্ষণ অফিসে জেনে নিন, আর জমা দেওয়ার প্রাপ্তিস্বীকার রাখুন।',
      en: "The forms and supporting papers for a pension or a family pension are not in the Acts; Finance Division orders set them. Ask your office's administration or accounts section, or the accounts office, what is needed, and keep a receipt for what you submit.",
      sourceId: null,
    },
  ]),
  ifRefused: {
    bn: 'নামঞ্জুর বা দেরিতে প্রতিকারকারী কর্তৃপক্ষ ও আপিল কর্তৃপক্ষের কাছে যান (সরকারি চাকরি আইন ধারা ২৬); তারপর ৬ মাসের মধ্যে প্রশাসনিক ট্রাইব্যুনালে (প্রশাসনিক ট্রাইব্যুনাল আইন ধারা ৪)। সরকারি আইনি সহায়তা: ১৬৬৯৯।',
    en: 'On refusal or delay go to the remedy authority and then the appellate authority (Public Service Act s.26); after that, to the Administrative Tribunal within six months (Administrative Tribunals Act s.4). Free government legal aid: 16699.',
    sourceId: 'admin-trib-4',
  },
  draftType: null,
  sourceUrls: [
    'https://bdlaws.minlaw.gov.bd/act-1271.html',
    'https://bdlaws.minlaw.gov.bd/act-613.html',
    'https://bdlaws.minlaw.gov.bd/act-23.html',
    'https://bdlaws.minlaw.gov.bd/act-136.html',
  ],
  retrievalDate: RETRIEVED,
  reviewStatus: 'auto_checked',
  blockedSources: [
    {
      item: 'Finance Division, সরকারি কর্মচারীগণের পেনশন সহজীকরণ আদেশ, ২০২০ (pension and family pension forms, papers and time limits)',
      url: ORDER_2020_URL,
      status: 'BLOCKED — image-only scan (19 MB, no text layer; sha256 132bcf5c…); needs a text copy or manual transcription with a check against the page',
    },
    {
      item: 'Office of the Chief Accounts Officer (Pension and Fund Management): family pension forms page',
      url: 'https://cafopfm.gov.bd/bn/employee-death-before-pension.php',
      status: 'BLOCKED — the site did not connect on 2026-12-22',
    },
  ],
};

// ------------------------------------------------------------------------------------------- apply
const upsert = (list, items) => {
  for (const it of items) {
    const i = list.findIndex((x) => x.id === it.id);
    if (i >= 0) list[i] = { ...it, ...(list[i].contentHash ? { contentHash: list[i].contentHash } : {}) };
    else list.push(it);
  }
};

const actList = read('acts.json');
upsert(actList, acts);
write('acts.json', actList);

const provisions = read('provisions.json');
upsert(provisions, provisionsNew);
const ids = new Set(provisions.map((p) => p.id));
for (const p of provisionsNew) for (const r of p.relatedProvisions) if (!ids.has(r)) throw new Error(`${p.id}: related ${r} not in corpus`);
for (const id of procedure.legalBasis) if (!ids.has(id)) throw new Error(`${id} not in corpus`);
write('provisions.json', provisions);

const procedures = read('procedures.json');
upsert(procedures, [procedure]);
write('procedures.json', procedures);

const le = read('lifeEvents.json');
for (const st of le.stages) {
  for (const t of st.topics) {
    if (t.id !== 'pension_nominee_claims') continue;
    t.actIds = [...new Set([...t.actIds, 'act_public_service_2018', 'act_admin_tribunal_1980', 'act_pensions_1871', 'act_provident_funds_1925', 'act_bank_company_1991'])];
    t.provisionIds = [
      ...new Set([
        ...(t.provisionIds || []),
        'psa-50',
        'psa-51',
        'psa-26',
        'admin-trib-4',
        'pensions-1871-11',
        'provident-funds-1925-4',
        'provident-funds-1925-5',
        'bank-103',
      ]),
    ];
    t.procedureIds = [...new Set([...t.procedureIds, 'proc_government_pension_claim'])];
    t.need =
      'Partly done (2026-12-22): Public Service Act 2018 ss.23, 26, 43, 44, 47, 50, 51 (the Retirement Act 1974 is repealed), Administrative Tribunals Act s.4, Pensions Act 1871, Provident Funds Act 1925, bank nominee (Bank Company Act s.103); proc_government_pension_claim. BLOCKED: pension and family-pension forms and papers (Pension Simplification Order 2020 is an image-only scan; CAFO site unreachable). Still open: draft, offline topic.';
  }
}
write('lifeEvents.json', le);

console.log(`[wave2.4] ${acts.length} acts, ${provisionsNew.length} provisions, proc_government_pension_claim; lifeEvents pension_nominee_claims patched`);
