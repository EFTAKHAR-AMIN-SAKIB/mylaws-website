/**
 * Wave 3.1 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): compulsory primary education, public-examination offences,
 * private universities.
 *
 * Adds, with the official text read from bdlaws section pages (scripts/bdlaws_section.mjs, cached in .cache/bdlaws/)
 * and checked against key phrases:
 *   - acts.json        act_primary_education_1990 (Act 27 of 1990, act-738), act_public_exams_1980 (Act XLII of 1980,
 *                      act-610, as amended by Act XLI of 1992 and Act 100 of 2026), act_private_university_2010
 *                      (Act 35 of 2010, act-1057)
 *   - provisions.json  primary-edu-1990-2 … -7; public-exams-1980-2 … -14 (incl. 3a, 5a, 9a, 10a, 12a, 13a, 13b);
 *                      private-univ-2010-3, -4, -9, -13, -35, -40, -42, -46, -48, -49 (all auto_checked)
 *   - procedures.json  proc_private_university_complaint (UGC inquiry, s.48; auto_checked)
 *   - lifeEvents.json  education / compulsory_primary_education, exam_malpractice, private_universities
 *
 * The roadmap calls the 1980 Act the "Public Examinations (Crimes) Act"; its title on bdlaws is the Public
 * Examinations (Offences) Act, 1980. bdlaws shows it as amended by the Public Examinations (Offences) (Amendment)
 * Act, 2026 (Act No. 100 of 2026, 16 July 2026, in force at once), which added ss.2(aa), 3A, 5A, 9A, 10A, 12A, 13A,
 * 13B, 14A, replaced s.14, and lowered the maximum in ss.4, 6 and 8 to five years. The amendment Act is not added as
 * its own act: every change is already in the 1980 Act's text.
 *
 * Idempotent. Run: node scripts/ingest_wave3_education.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { getSection } from './bdlaws_section.mjs';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v) => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + '\n', 'utf8');
const RETRIEVED = '2026-12-22';
const AMENDED_2026 = '2026-07-16';
const sec = (act, id) => `https://bdlaws.minlaw.gov.bd/act-${act}/section-${id}.html`;

const PE = 'act_primary_education_1990';
const PX = 'act_public_exams_1980';
const PU = 'act_private_university_2010';

// ------------------------------------------------------------------------------------------- acts
const acts = [
  {
    id: PE,
    name: { en: 'The Primary Education (Compulsory) Act, 1990', bn: 'প্রাথমিক শিক্ষা (বাধ্যতামূলক করণ) আইন, ১৯৯০' },
    actNumber: 'Act No. 27 of 1990',
    year: 1990,
    categories: ['rights', 'family'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-738.html',
    legalStatus: 'active',
    notes: {
      en: 'A "child" here is aged 6 to 10 (s.2). The Government makes primary education compulsory area by area by gazette notification (s.3(1)); there the guardian must enrol the child in a nearby primary school unless a listed reasonable cause applies (s.3(2)-(3)). A ward committee lists the children and secures enrolment and attendance (ss.4-5); fines of up to 200 taka for a committee that fails, or a guardian who ignores its written direction three times (s.6), only on the committee chairman\'s written complaint (s.7).',
      bn: 'এই আইনে "শিশু" মানে ৬ থেকে ১০ বছর বয়সী (ধারা ২)। সরকার গেজেট প্রজ্ঞাপন দিয়ে এলাকাভিত্তিক প্রাথমিক শিক্ষা বাধ্যতামূলক করে (ধারা ৩(১)); সেখানে যুক্তিসংগত কারণ ছাড়া অভিভাবককে শিশুকে কাছের প্রাথমিক বিদ্যালয়ে ভর্তি করাতে হয় (ধারা ৩(২)-(৩))। ওয়ার্ডভিত্তিক কমিটি শিশুদের তালিকা করে ভর্তি ও উপস্থিতি নিশ্চিত করে (ধারা ৪-৫); ব্যর্থ কমিটির সদস্য বা কমিটির লিখিত নির্দেশ পরপর তিনবার না মানা অভিভাবকের অনধিক ২০০ টাকা অর্থদণ্ড (ধারা ৬), কেবল কমিটির চেয়ারম্যানের লিখিত অভিযোগে (ধারা ৭)।',
    },
  },
  {
    id: PX,
    name: { en: 'The Public Examinations (Offences) Act, 1980', bn: 'পাবলিক পরীক্ষা (অপরাধ) আইন, ১৯৮০' },
    actNumber: 'Act No. XLII of 1980',
    year: 1980,
    categories: ['threats', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-610.html',
    legalStatus: 'active',
    notes: {
      en: 'Offences in any examination held by a University or Board: personation (s.3), prohibited devices (s.3A), possessing or leaking question papers (s.4), tampering with marks (s.5), digital manipulation (s.5A), false certificates (s.6), answer-script substitution (s.8), helping examinees (s.9), exam contracts (s.9A), unauthorised examiners and undue marking (ss.10, 10A), obstruction (s.11), offences by Board or University staff (s.12), institutions (s.12A), children (s.13A), whistleblowers (s.13B); cognizable, tried summarily by a Metropolitan or Senior Judicial Magistrate (s.14). Amended by Act XLI of 1992 and Act 100 of 2026 (16 July 2026), which lowered the maximum in ss.4, 6 and 8 to five years.',
      bn: 'বিশ্ববিদ্যালয় বা বোর্ডের যেকোনো পরীক্ষায় অপরাধ: অন্যের হয়ে পরীক্ষা (ধারা ৩), নিষিদ্ধ ইলেকট্রনিক যন্ত্র (ধারা ৩ক), প্রশ্নপত্র রাখা বা ফাঁস (ধারা ৪), নম্বর বদলানো (ধারা ৫), ডিজিটাল কারসাজি (ধারা ৫ক), জাল সনদ (ধারা ৬), উত্তরপত্র বদল (ধারা ৮), পরীক্ষার্থীকে সাহায্য (ধারা ৯), চুক্তি করে অসদুপায় (ধারা ৯ক), অননুমোদিত পরীক্ষক ও অযথার্থ মূল্যায়ন (ধারা ১০, ১০ক), বাধা (ধারা ১১), বোর্ড বা বিশ্ববিদ্যালয়ের কর্মচারীর অপরাধ (ধারা ১২), প্রতিষ্ঠানের দায় (ধারা ১২ক), শিশু (ধারা ১৩ক), তথ্যদাতার সুরক্ষা (ধারা ১৩খ); আমলযোগ্য, মেট্রোপলিটন বা সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট সংক্ষিপ্ত পদ্ধতিতে বিচার করেন (ধারা ১৪)। ১৯৯২ সালের ৪১ নং আইন ও ২০২৬ সালের ১০০ নং আইনে (১৬ জুলাই ২০২৬) সংশোধিত; ২০২৬ সালে ধারা ৪, ৬ ও ৮-এর সর্বোচ্চ সাজা পাঁচ বছর করা হয়েছে।',
    },
  },
  {
    id: PU,
    name: { en: 'The Private University Act, 2010', bn: 'বেসরকারী বিশ্ববিদ্যালয় আইন, ২০১০' },
    actNumber: 'Act No. 35 of 2010',
    year: 2010,
    categories: ['rights', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1057.html',
    legalStatus: 'active',
    notes: {
      en: 'No private university may be set up or run, and no foreign-university course offered, without the Government\'s provisional permission or certificate (s.3); open to all eligible students (s.4); 6% free-tuition seats (s.9(4)); approved campus only, no other branch (s.13); UGC approval of programmes (s.35); registration number on certificates (s.40); fee structure reported to the UGC (s.42); inspection and compensation to students on UGC direction (s.46); UGC inquiry on an aggrieved person\'s application within 60 days, and cancellation (s.48); offences up to 5 years or 10 lakh taka (s.49). The "Commission" is the University Grants Commission of Bangladesh (s.2(11)).',
      bn: 'সরকারের সাময়িক অনুমতিপত্র বা সনদপত্র ছাড়া বেসরকারী বিশ্ববিদ্যালয় স্থাপন, পরিচালনা বা বিদেশী বিশ্ববিদ্যালয়ের কোর্স চালানো যায় না (ধারা ৩); সকল যোগ্য শিক্ষার্থীর জন্য উন্মুক্ত (ধারা ৪); ৬% আসনে টিউশন ফি মওকুফ (ধারা ৯(৪)); শুধু অনুমোদিত ক্যাম্পাস, অন্য কোনো শাখা নয় (ধারা ১৩); প্রোগ্রামে ইউজিসির অনুমোদন (ধারা ৩৫); সনদে রেজিস্ট্রেশন নম্বর (ধারা ৪০); ফি কাঠামো ইউজিসিকে জানানো (ধারা ৪২); পরিদর্শন ও ইউজিসির নির্দেশে শিক্ষার্থীকে ক্ষতিপূরণ (ধারা ৪৬); সংক্ষুব্ধ ব্যক্তির আবেদনে ৬০ দিনে ইউজিসির তদন্ত ও সনদপত্র বাতিল (ধারা ৪৮); অপরাধে অনূর্ধ্ব ৫ বছর বা ১০ লক্ষ টাকা (ধারা ৪৯)। "কমিশন" মানে বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি) (ধারা ২(১১))।',
    },
  },
];

// ------------------------------------------------------------------------------------------- provisions
// Each spec: the section page, phrases the official text must contain, and the record's own fields.
const P = (o) => o;
const specs = [
  // ----------------------------------------------------------------- Primary Education (Compulsory) Act 1990
  P({
    id: 'primary-edu-1990-2',
    actId: PE,
    url: sec(738, 30357),
    sectionNumber: 'Section 2',
    phrases: ['“শিশু” অর্থ ছয় বত্সরের কম নহে এবং দশ বত্সরের অধিক নহে', '“অভিভাবক” অর্থ শিশুর পিতা'],
    effectiveDate: '1990-02-13',
    primaryCategory: 'rights',
    categories: ['rights', 'family'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'বাধ্যতামূলক প্রাথমিক শিক্ষায় "শিশু" মানে ৬ থেকে ১০ বছর বয়সী; অভিভাবক ও প্রাথমিক শিক্ষা প্রতিষ্ঠানের সংজ্ঞা (প্রাথমিক শিক্ষা আইন ধারা ২)',
      en: 'In compulsory primary education a "child" is aged 6 to 10; guardian and primary school defined (Primary Education Act s.2)',
    },
    plainExplanation: {
      bn: 'এই আইনে "শিশু" মানে ছয় বছরের কম নয় এবং দশ বছরের বেশি নয় এমন বালক বা বালিকা। "অভিভাবক" মানে বাবা, বাবা না থাকলে মা, দুজনই না থাকলে যিনি শিশুকে দেখাশোনা করেন। "প্রাথমিক শিক্ষা প্রতিষ্ঠান" মানে সরকারি বা বেসরকারি যেকোনো প্রতিষ্ঠান যেখানে প্রাথমিক শিক্ষা দেওয়া হয়।',
      en: 'Here a "child" is a boy or girl aged not less than six and not more than ten. The "guardian" is the father, failing him the mother, failing both the person looking after the child. A "primary education institution" is any government or non-government institution that provides primary education.',
    },
    caution: {
      bn: 'এই বয়সসীমা শুধু এই আইনের জন্য; শিশু আইন ২০১৩-এ "শিশু" মানে ১৮ বছরের কম।',
      en: 'This age range is for this Act only; under the Children Act 2013 a "child" is anyone under 18.',
    },
    modelDigest: {
      coreRuleBn: 'প্রাথমিক শিক্ষা (বাধ্যতামূলক করণ) আইন ধারা ২: বাধ্যতামূলক প্রাথমিক শিক্ষা ৬ থেকে ১০ বছর বয়সী শিশুর জন্য; অভিভাবক মানে বাবা, তারপর মা, তারপর তত্ত্বাবধায়ক।',
      coreRuleEn: 'Primary Education (Compulsory) Act s.2: compulsory primary education covers children aged 6 to 10; the guardian is the father, then the mother, then the carer.',
      appliesWhen: 'কত বছর বয়সে শিশুকে প্রাথমিক বিদ্যালয়ে পাঠানো বাধ্যতামূলক জানতে চাইলে।',
      doesNotApplyWhen: 'মাধ্যমিক শিক্ষা; শিশু আইনের শিশু সংজ্ঞা।',
      forum: 'উপজেলা / থানা প্রাথমিক শিক্ষা অফিস',
    },
    keywords: ['compulsory primary education age', 'বাধ্যতামূলক প্রাথমিক শিক্ষার বয়স', 'কত বছর বয়সে স্কুলে ভর্তি', 'child age 6 to 10 school', 'primary school age law'],
    relatedProvisions: ['primary-edu-1990-3', 'constitution-17'],
  }),
  P({
    id: 'primary-edu-1990-3',
    actId: PE,
    url: sec(738, 30358),
    sectionNumber: 'Section 3',
    phrases: ['সরকারী গেজেটে প্রজ্ঞাপন দ্বারা', 'বাসস্থানের নিকটস্থ প্রাথমিক শিক্ষা প্রতিষ্ঠানে ভর্তি করাইবেন', 'দুই কিলোমিটারের মধ্যে', 'আবেদন করা সত্ত্বেও'],
    effectiveDate: '1990-02-13',
    primaryCategory: 'rights',
    categories: ['rights', 'family'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'গেজেট প্রজ্ঞাপিত এলাকায় প্রাথমিক শিক্ষা বাধ্যতামূলক: অভিভাবককে শিশুকে কাছের স্কুলে ভর্তি করাতে হবে, যুক্তিসংগত কারণ ছাড়া (প্রাথমিক শিক্ষা আইন ধারা ৩)',
      en: 'Where notified, primary education is compulsory: the guardian must enrol the child in a nearby school unless there is a reasonable cause (Primary Education Act s.3)',
    },
    plainExplanation: {
      bn: 'সরকার গেজেট প্রজ্ঞাপন দিয়ে যেকোনো এলাকায় নির্দিষ্ট তারিখ থেকে প্রাথমিক শিক্ষা বাধ্যতামূলক করতে পারে। সেই এলাকার প্রত্যেক শিশুর অভিভাবক শিশুকে বাসার কাছের প্রাথমিক বিদ্যালয়ে ভর্তি করাবেন। যুক্তিসংগত কারণ শুধু এগুলো: অসুস্থতা বা অনিবার্য কারণ; দুই কিলোমিটারের মধ্যে কোনো প্রাথমিক বিদ্যালয় না থাকা; আবেদন করেও ভর্তি করাতে না পারা; শিশু যে শিক্ষা নিচ্ছে তা প্রাথমিক শিক্ষা অফিসারের মতে সমমানের না হওয়া; বা মানসিক অক্ষমতার কারণে অফিসারের মতে ভর্তি বাঞ্ছনীয় না হওয়া। ঐ এলাকায় কেউ শিশুকে এমন কাজে রাখতে পারবেন না যাতে স্কুলে যাওয়া বাধাগ্রস্ত হয়।',
      en: 'The Government can, by gazette notification, make primary education compulsory in any area from a set date. There every guardian must enrol the child in a primary school near home. The only reasonable causes are: illness or another unavoidable cause; no primary school within two kilometres; failing to get the child admitted despite applying; the Primary Education Officer finding the child\'s present schooling not equivalent; or, in the Officer\'s view, mental disability making admission undesirable. Nobody in such an area may keep a child at work that stops the child attending school.',
    },
    caution: {
      bn: 'আইনটি শুধু প্রজ্ঞাপিত এলাকায় প্রযোজ্য; কোন এলাকা প্রজ্ঞাপিত তা গেজেটে দেখতে হয়। আইনে স্কুলের ভর্তি প্রত্যাখ্যানের জন্য আলাদা শাস্তি নেই; আবেদন করেও ভর্তি না পাওয়া অভিভাবকের যুক্তিসংগত কারণ, এবং ভর্তি নিশ্চিত করা ওয়ার্ড কমিটির দায়িত্ব (ধারা ৫)।',
      en: 'The Act applies only in notified areas; which areas are notified must be checked in the gazette. It sets no separate penalty for a school refusing admission: failing to get admission after applying is a reasonable cause for the guardian, and securing enrolment is the ward committee\'s duty (s.5).',
    },
    modelDigest: {
      coreRuleBn: 'প্রাথমিক শিক্ষা আইন ধারা ৩: প্রজ্ঞাপিত এলাকায় অভিভাবক শিশুকে কাছের প্রাথমিক বিদ্যালয়ে ভর্তি করাবেন; যুক্তিসংগত কারণ: অসুস্থতা, ২ কিমির মধ্যে স্কুল নেই, আবেদন করেও ভর্তি না পাওয়া, সমমানের শিক্ষা নয়, মানসিক অক্ষমতা।',
      coreRuleEn: 'Primary Education Act s.3: in a notified area the guardian must enrol the child in a nearby primary school; reasonable causes: illness, no school within 2 km, refused despite applying, non-equivalent schooling, mental disability.',
      appliesWhen: 'শিশুকে স্কুলে ভর্তি করানো বাধ্যতামূলক কি না, বা স্কুল ভর্তি না নিলে কী হবে জানতে চাইলে।',
      doesNotApplyWhen: 'মাধ্যমিক বা উচ্চশিক্ষায় ভর্তি; বেসরকারি স্কুলের ফি।',
      forum: 'বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি (ওয়ার্ড); উপজেলা / থানা প্রাথমিক শিক্ষা অফিসার',
    },
    keywords: [
      'compulsory primary education law',
      'school refused admission primary',
      'বাধ্যতামূলক প্রাথমিক শিক্ষা',
      'প্রাথমিক বিদ্যালয়ে ভর্তি না নিলে',
      'school e vorti nicche na',
      'child labour instead of school',
    ],
    relatedProvisions: ['primary-edu-1990-2', 'primary-edu-1990-5', 'constitution-17'],
  }),
  P({
    id: 'primary-edu-1990-4',
    actId: PE,
    url: sec(738, 30359),
    sectionNumber: 'Section 4',
    phrases: ['বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি নামে একটি কমিটি থাকিবে', 'প্রধান শিক্ষক বা শিক্ষয়িত্রী, যিনি উহার সচিবও হইবেন'],
    effectiveDate: '1990-02-13',
    primaryCategory: 'rights',
    categories: ['rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'প্রতি ওয়ার্ডে বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি: ওয়ার্ড মেম্বার বা কমিশনার চেয়ারম্যান, প্রধান শিক্ষক সচিব (প্রাথমিক শিক্ষা আইন ধারা ৪)',
      en: 'A Compulsory Primary Education Committee for every ward: a ward member or commissioner chairs, the head teacher is secretary (Primary Education Act s.4)',
    },
    plainExplanation: {
      bn: 'বাধ্যতামূলক এলাকায় ইউনিয়ন বা পৌর এলাকার প্রতিটি ওয়ার্ডে একটি বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি থাকবে। ইউনিয়নে উপজেলা পরিষদ চেয়ারম্যানের মনোনীত একজন ওয়ার্ড মেম্বার চেয়ারম্যান; পৌর এলাকায় মেয়র বা চেয়ারম্যানের মনোনীত একজন ওয়ার্ড কমিশনার। সঙ্গে দুইজন বিদ্যোৎসাহী পুরুষ ও দুইজন বিদ্যোৎসাহী মহিলা, আর প্রাথমিক বিদ্যালয়ের প্রধান শিক্ষক বা শিক্ষয়িত্রী সচিব।',
      en: 'In a compulsory area every ward of a union or municipality has a Compulsory Primary Education Committee. In a union a ward member nominated by the Upazila Parishad chairman chairs it; in a municipality, a ward commissioner nominated by the mayor or chairman. It also has two men and two women interested in education, and the primary school\'s head teacher as secretary.',
    },
    caution: {
      bn: 'আইনের ভাষা ১৯৯০ সালের; পরে স্থানীয় সরকারের পদ ও নামের পরিবর্তন হয়েছে (যেমন ওয়ার্ড কমিশনার এখন কাউন্সিলর)।',
      en: 'The wording is from 1990; local government titles have changed since (a ward commissioner is now a councillor).',
    },
    modelDigest: {
      coreRuleBn: 'প্রাথমিক শিক্ষা আইন ধারা ৪: প্রতিটি ওয়ার্ডে বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি; ওয়ার্ড মেম্বার বা কমিশনার চেয়ারম্যান, প্রধান শিক্ষক সচিব।',
      coreRuleEn: 'Primary Education Act s.4: a Compulsory Primary Education Committee in every ward; a ward member or commissioner chairs it, the head teacher is secretary.',
      appliesWhen: 'স্কুলে ভর্তি বা উপস্থিতির বিষয়ে কোন কমিটির কাছে যাবেন জানতে চাইলে।',
      doesNotApplyWhen: 'স্কুল ব্যবস্থাপনা কমিটি (এসএমসি), যা আলাদা নিয়মে চলে।',
      forum: 'বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি (ওয়ার্ড)',
    },
    keywords: ['compulsory primary education committee', 'বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি', 'ward education committee', 'ওয়ার্ড কমিটি স্কুল ভর্তি'],
    relatedProvisions: ['primary-edu-1990-5', 'primary-edu-1990-6'],
  }),
  P({
    id: 'primary-edu-1990-5',
    actId: PE,
    url: sec(738, 30360),
    sectionNumber: 'Section 5',
    phrases: ['ভর্তি হওয়া এবং রীতিমত হাজির হওয়া নিশ্চিত করিবে', 'লিখিতভাবে নির্দেশ দিতে পারিবে', 'অন্ততঃ সাত দিন অনুপস্থিত'],
    effectiveDate: '1990-02-13',
    primaryCategory: 'rights',
    categories: ['rights', 'family'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'কমিটির দায়িত্ব: শিশুদের তালিকা, প্রত্যেক শিশুর ভর্তি ও নিয়মিত উপস্থিতি নিশ্চিত করা, অভিভাবককে লিখিত নির্দেশ (প্রাথমিক শিক্ষা আইন ধারা ৫)',
      en: "The committee's duties: list the children, secure every child's enrolment and regular attendance, give the guardian a written direction (Primary Education Act s.5)",
    },
    plainExplanation: {
      bn: 'কমিটি এলাকার প্রত্যেক শিশুর প্রাথমিক বিদ্যালয়ে ভর্তি ও নিয়মিত উপস্থিতি নিশ্চিত করবে। কমিটি শিশু, অভিভাবকের নাম ও বয়সসহ তালিকা করবে, প্রতি ডিসেম্বরের শেষ সপ্তাহে হালনাগাদ করবে এবং প্রাথমিক শিক্ষা অফিসার ও কাছের বিদ্যালয়ে পাঠাবে। প্রধান শিক্ষক প্রতি জানুয়ারির শেষ সপ্তাহে ভর্তি হওয়া শিশুদের তালিকা এবং প্রতি মাসের প্রথম সপ্তাহে আগের মাসে অন্তত সাত দিন অনুপস্থিত শিশুদের তালিকা কমিটি ও অফিসারকে পাঠাবেন। কোনো শিশু যুক্তিসংগত কারণ ছাড়া ভর্তি না হলে বা অনুমতি ছাড়া মাসে অন্তত সাত দিন অনুপস্থিত থাকলে, কমিটি অভিভাবকের কথা শুনে ও প্রয়োজনে তদন্ত করে, নির্দিষ্ট সময়ে ভর্তি বা নিয়মিত উপস্থিতির লিখিত নির্দেশ দিতে পারে।',
      en: "The committee must secure every local child's enrolment in a primary school and regular attendance. It keeps a list of children with the guardian's name and age, revises it in the last week of every December, and sends it to the Primary Education Officer and the nearby schools. The head teacher sends the committee and the Officer the list of enrolled children in the last week of January, and in the first week of each month the list of children absent at least seven days in the previous month. If a child is not enrolled without reasonable cause, or is absent at least seven days in a month without leave, the committee, after hearing the guardian and inquiring if needed, can direct the guardian in writing to enrol the child within a set time or to ensure attendance.",
    },
    caution: {
      bn: 'এই দায়িত্ব শুধু প্রজ্ঞাপিত বাধ্যতামূলক এলাকায়। স্কুল ভর্তি না নিলে কমিটি ও উপজেলা প্রাথমিক শিক্ষা অফিসারকে লিখিতভাবে জানানোর কথা আইনে সরাসরি বলা নেই, তবে ভর্তি নিশ্চিত করা কমিটির দায়িত্ব।',
      en: 'These duties apply only in notified compulsory areas. The Act does not spell out a complaint by the parent, but securing enrolment is the committee\'s duty, so writing to it and to the Upazila Primary Education Officer fits the Act.',
    },
    modelDigest: {
      coreRuleBn: 'প্রাথমিক শিক্ষা আইন ধারা ৫: ওয়ার্ড কমিটি প্রত্যেক শিশুর ভর্তি ও উপস্থিতি নিশ্চিত করবে, তালিকা রাখবে, আর ভর্তি না হলে বা মাসে ৭ দিন অনুপস্থিত থাকলে অভিভাবককে লিখিত নির্দেশ দিতে পারবে।',
      coreRuleEn: "Primary Education Act s.5: the ward committee must secure every child's enrolment and attendance, keep the lists, and may direct the guardian in writing when a child is not enrolled or is absent 7 days in a month.",
      appliesWhen: 'সরকারি প্রাথমিক বিদ্যালয় শিশুকে ভর্তি না নিলে কোথায় যাবেন, বা স্কুলে অনুপস্থিতির বিষয়ে কী হয় জানতে চাইলে।',
      doesNotApplyWhen: 'বেসরকারি কিন্ডারগার্টেনের ভর্তি ফি বা আসন সংখ্যা।',
      forum: 'বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটি (ওয়ার্ড); উপজেলা / থানা প্রাথমিক শিক্ষা অফিসার',
    },
    keywords: [
      'primary school refused admission complaint',
      'সরকারি প্রাথমিক বিদ্যালয়ে ভর্তি না নিলে অভিযোগ',
      'primary school vorti nicche na',
      'school absence committee direction',
      'ভর্তি নিশ্চিত করা কমিটির দায়িত্ব',
    ],
    relatedProvisions: ['primary-edu-1990-3', 'primary-edu-1990-4', 'primary-edu-1990-6'],
  }),
  P({
    id: 'primary-edu-1990-6',
    actId: PE,
    url: sec(738, 30361),
    sectionNumber: 'Section 6',
    phrases: ['অনধিক দুইশত টাকা অর্থদণ্ডে দণ্ডিত হইবেন', 'পরপর তিনবার ব্যর্থ হন'],
    effectiveDate: '1990-02-13',
    primaryCategory: 'rights',
    categories: ['rights', 'family'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'দায়িত্বে ব্যর্থ কমিটির প্রত্যেক সদস্য, বা কমিটির নির্দেশ পরপর তিনবার না মানা অভিভাবকের অনধিক ২০০ টাকা জরিমানা (প্রাথমিক শিক্ষা আইন ধারা ৬)',
      en: 'Fine of up to 200 taka for each member of a committee that fails its duties, or a guardian who ignores its direction three times in a row (Primary Education Act s.6)',
    },
    plainExplanation: {
      bn: 'কমিটি এই আইনের দায়িত্ব পালনে ব্যর্থ হলে এর প্রত্যেক সদস্যের অনধিক দুইশত টাকা অর্থদণ্ড। কোনো অভিভাবক ধারা ৫(৭)-এর লিখিত নির্দেশ পরপর তিনবার না মানলে তাঁরও অনধিক দুইশত টাকা অর্থদণ্ড।',
      en: 'If a committee fails its duties under the Act, each member is liable to a fine of up to two hundred taka. A guardian who fails three times in a row to follow a written direction under s.5(7) is liable to a fine of up to two hundred taka.',
    },
    caution: {
      bn: 'শাস্তি শুধু অর্থদণ্ড, কারাদণ্ড নেই; মামলা হয় কেবল কমিটির চেয়ারম্যানের লিখিত অভিযোগে (ধারা ৭)।',
      en: 'The penalty is a fine only, no imprisonment; a court takes the case only on the committee chairman\'s written complaint (s.7).',
    },
    modelDigest: {
      coreRuleBn: 'প্রাথমিক শিক্ষা আইন ধারা ৬: ব্যর্থ কমিটির প্রত্যেক সদস্য ও তিনবার নির্দেশ অমান্যকারী অভিভাবকের অনধিক ২০০ টাকা অর্থদণ্ড।',
      coreRuleEn: 'Primary Education Act s.6: up to 200 taka fine for each member of a failing committee and for a guardian who ignores the direction three times.',
      appliesWhen: 'শিশুকে স্কুলে না পাঠালে অভিভাবকের শাস্তি কী জানতে চাইলে।',
      doesNotApplyWhen: 'শিশুশ্রম (শ্রম আইন) বা শিশু নির্যাতনের শাস্তি।',
      forum: 'আদালত (কমিটির চেয়ারম্যানের লিখিত অভিযোগে)',
    },
    keywords: ['penalty parent not sending child to school', 'শিশুকে স্কুলে না পাঠালে শাস্তি', 'বাধ্যতামূলক প্রাথমিক শিক্ষা জরিমানা', '200 taka fine school'],
    relatedProvisions: ['primary-edu-1990-5', 'primary-edu-1990-7'],
  }),
  P({
    id: 'primary-edu-1990-7',
    actId: PE,
    url: sec(738, 30362),
    sectionNumber: 'Section 7',
    phrases: ['কমিটির চেয়ারম্যানের লিখিত অভিযোগ ছাড়া'],
    effectiveDate: '1990-02-13',
    primaryCategory: 'rights',
    categories: ['rights'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'এই আইনের অপরাধ আদালত নেয় শুধু কমিটির চেয়ারম্যানের লিখিত অভিযোগে (প্রাথমিক শিক্ষা আইন ধারা ৭)',
      en: "A court takes an offence under this Act only on the committee chairman's written complaint (Primary Education Act s.7)",
    },
    plainExplanation: {
      bn: 'বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটির চেয়ারম্যানের লিখিত অভিযোগ ছাড়া কোনো আদালত এই আইনের কোনো অপরাধ বিচারের জন্য গ্রহণ করবে না।',
      en: 'No court takes cognizance of an offence under this Act except on a written complaint by the chairman of the Compulsory Primary Education Committee.',
    },
    caution: {
      bn: 'সাধারণ মানুষ সরাসরি এই আইনে মামলা করতে পারেন না; কমিটির চেয়ারম্যানকে জানাতে হয়।',
      en: 'A member of the public cannot bring a case under this Act directly; the committee chairman has to be told.',
    },
    modelDigest: {
      coreRuleBn: 'প্রাথমিক শিক্ষা আইন ধারা ৭: অপরাধ আদালতে যায় শুধু কমিটির চেয়ারম্যানের লিখিত অভিযোগে।',
      coreRuleEn: "Primary Education Act s.7: an offence reaches court only on the committee chairman's written complaint.",
      appliesWhen: 'বাধ্যতামূলক প্রাথমিক শিক্ষা আইনে কে মামলা করতে পারে জানতে চাইলে।',
      doesNotApplyWhen: 'অন্য আইনের অপরাধ।',
      forum: 'বাধ্যতামূলক প্রাথমিক শিক্ষা কমিটির চেয়ারম্যান',
    },
    keywords: ['who can file case primary education act', 'প্রাথমিক শিক্ষা আইনে মামলা'],
    relatedProvisions: ['primary-edu-1990-6'],
  }),

  // ----------------------------------------------------------------- Public Examinations (Offences) Act 1980
  P({
    id: 'public-exams-1980-2',
    actId: PX,
    url: sec(610, 11230),
    sectionNumber: 'Section 2',
    phrases: ['“public examination” means any examination that is, or may be, held, conducted, regulated or organised by a University or Board', '"digital manipulation" includes'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats', 'rights'],
    applicableScope: 'criminal_offense',
    title: {
      bn: '"পাবলিক পরীক্ষা" মানে বিশ্ববিদ্যালয় বা বোর্ডের যেকোনো পরীক্ষা; "ডিজিটাল কারসাজি", পরীক্ষার্থী ও বোর্ডের সংজ্ঞা (পাবলিক পরীক্ষা আইন ধারা ২)',
      en: '"Public examination" means any examination held by a University or Board; "digital manipulation", examinee and Board defined (Public Examinations Act s.2)',
    },
    plainExplanation: {
      bn: '"পাবলিক পরীক্ষা" মানে বিশ্ববিদ্যালয় বা বোর্ড যে পরীক্ষা নেয়, পরিচালনা বা আয়োজন করে (যেমন এসএসসি, এইচএসসি, দাখিল, বিশ্ববিদ্যালয়ের পরীক্ষা)। "বোর্ড" মানে আইনে গঠিত যেকোনো শিক্ষা বোর্ড বা কর্তৃপক্ষ। "পরীক্ষার্থী" মানে যার নামে বিশ্ববিদ্যালয় বা বোর্ড প্রবেশপত্র দিয়েছে। ২০২৬ সালের সংশোধনীতে "ডিজিটাল কারসাজি" যুক্ত হয়েছে: পাবলিক পরীক্ষার ডেটাবেসে অননুমোদিত প্রবেশ, হ্যাকিং, পরিবর্তন, মুছে ফেলা বা গোপন করা।',
      en: '"Public examination" means any examination held, conducted, regulated or organised by a University or Board (such as SSC, HSC, Dakhil and university examinations). "Board" means any education board or authority set up under law. An "examinee" is a person to whom a University or Board has issued the admission authority (admit card). The 2026 amendment added "digital manipulation": unauthorised access to, hacking, alteration, deletion or suppression of a public examination database.',
    },
    caution: {
      bn: 'চাকরির নিয়োগ পরীক্ষা বিশ্ববিদ্যালয় বা বোর্ড না নিলে এই আইনের আওতায় পড়ে কি না তা পরীক্ষাটি কে নেয় তার ওপর নির্ভর করে।',
      en: 'Whether a recruitment test is covered depends on who holds it: the Act covers examinations held by a University or Board.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা (অপরাধ) আইন ধারা ২: পাবলিক পরীক্ষা মানে বিশ্ববিদ্যালয় বা বোর্ডের যেকোনো পরীক্ষা; ডিজিটাল কারসাজি মানে পরীক্ষার ডেটাবেসে হ্যাকিং বা পরিবর্তন।',
      coreRuleEn: 'Public Examinations (Offences) Act s.2: a public examination is any examination held by a University or Board; digital manipulation is hacking or altering an examination database.',
      appliesWhen: 'কোন পরীক্ষা পাবলিক পরীক্ষা আইনের আওতায় পড়ে জানতে চাইলে।',
      doesNotApplyWhen: 'স্কুলের নিজস্ব অভ্যন্তরীণ পরীক্ষা যা বোর্ড বা বিশ্ববিদ্যালয়ের নয়।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['public examination definition', 'পাবলিক পরীক্ষা কী', 'board exam law', 'digital manipulation exam database'],
    relatedProvisions: ['public-exams-1980-4', 'public-exams-1980-5a', 'public-exams-1980-14'],
  }),
  P({
    id: 'public-exams-1980-3',
    actId: PX,
    url: sec(610, 11231),
    sectionNumber: 'Section 3',
    phrases: ['appears at a public examination in the name of any other person or in a fictitious name', 'five years and shall not be less than one year'],
    primaryCategory: 'threats',
    categories: ['threats', 'rights'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'অন্যের নামে বা ভুয়া নামে পরীক্ষা দেওয়া (প্রক্সি): ১ থেকে ৫ বছর কারাদণ্ড (পাবলিক পরীক্ষা আইন ধারা ৩)',
      en: 'Sitting an examination in another person\'s name or a false name (proxy): 1 to 5 years\' imprisonment (Public Examinations Act s.3)',
    },
    plainExplanation: {
      bn: 'পরীক্ষার্থী না হয়েও নিজেকে পরীক্ষার্থী বলে পরীক্ষার হলে ঢুকলে, অথবা অন্যের নামে বা ভুয়া নামে পাবলিক পরীক্ষা দিলে, অন্তত এক বছর এবং অনধিক পাঁচ বছর কারাদণ্ড।',
      en: 'Entering the examination hall posing as an examinee when not one, or sitting a public examination in another person\'s name or a fictitious name, is punishable with imprisonment of at least one and up to five years.',
    },
    caution: {
      bn: 'যে পরীক্ষার্থী অন্যকে দিয়ে পরীক্ষা দেওয়ান তিনিও প্ররোচনার জন্য একই শাস্তি পেতে পারেন (ধারা ১৩)। শিশু হলে শিশু আইন ২০১৩ প্রযোজ্য (ধারা ১৩ক)।',
      en: 'The examinee who arranges the proxy can get the same punishment for abetment (s.13). A child is dealt with under the Children Act 2013 (s.13A).',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৩: প্রক্সি বা অন্যের নামে পরীক্ষা দিলে ন্যূনতম ১ বছর, সর্বোচ্চ ৫ বছর কারাদণ্ড।',
      coreRuleEn: "Public Examinations Act s.3: proxy or personation in a public examination: imprisonment of 1 to 5 years.",
      appliesWhen: 'অন্যের বদলে প্রক্সি পরীক্ষা দেওয়ার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'প্রশ্নপত্র ফাঁস (ধারা ৪); নকল সরবরাহ (ধারা ৯)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট; থানা (আমলযোগ্য)',
    },
    keywords: ['proxy exam punishment', 'impersonation board exam', 'প্রক্সি পরীক্ষা শাস্তি', 'অন্যের বদলে পরীক্ষা দেওয়া', 'proxy porikkha'],
    relatedProvisions: ['public-exams-1980-13', 'public-exams-1980-14', 'public-exams-1980-13a'],
  }),
  P({
    id: 'public-exams-1980-3a',
    actId: PX,
    url: sec(610, 59285),
    sectionNumber: 'Section 3A',
    phrases: ['electronic device prohibited by the authority concerned', 'willfully violates any lawful direction'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats', 'digital'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'নিষিদ্ধ ইলেকট্রনিক যন্ত্র নিয়ে পরীক্ষাকেন্দ্রে ঢোকা বা কর্তৃপক্ষের নির্দেশ ভঙ্গ: অনধিক ৫ বছর কারাদণ্ড ও জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৩ক)',
      en: 'Entering an exam centre with a prohibited electronic device or breaking the authority\'s directions: up to 5 years and fine (Public Examinations Act s.3A)',
    },
    plainExplanation: {
      bn: 'আইনসংগত অনুমতি ছাড়া কর্তৃপক্ষের নিষিদ্ধ করা কোনো ইলেকট্রনিক যন্ত্র (যেমন মোবাইল ফোন) নিয়ে পরীক্ষার হলে বা কেন্দ্রে ঢুকলে বা ঢোকার চেষ্টা করলে, অথবা পরীক্ষা পরিচালনায় কর্তৃপক্ষের আইনসংগত নির্দেশ ইচ্ছাকৃতভাবে ভঙ্গ করলে, অনধিক পাঁচ বছর কারাদণ্ড এবং অর্থদণ্ড। ধারাটি ২০২৬ সালে যুক্ত হয়েছে।',
      en: 'Entering or trying to enter an examination hall or centre, without lawful authority, with an electronic device the authority has prohibited (such as a mobile phone), or wilfully breaking a lawful direction of the authority on conducting the examination, is punishable with up to five years\' imprisonment and a fine. Added in 2026.',
    },
    caution: {
      bn: 'কোন যন্ত্র নিষিদ্ধ তা পরীক্ষা কর্তৃপক্ষের নির্দেশে থাকে; প্রবেশপত্র ও কেন্দ্রের নির্দেশনা দেখুন।',
      en: 'Which devices are prohibited is set by the examination authority\'s directions; check the admit card and the centre\'s instructions.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৩ক (২০২৬): নিষিদ্ধ ইলেকট্রনিক যন্ত্র নিয়ে পরীক্ষাকেন্দ্রে ঢোকা বা নির্দেশ ভঙ্গে অনধিক ৫ বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Public Examinations Act s.3A (2026): taking a prohibited electronic device into an exam centre or breaking directions: up to 5 years and fine.',
      appliesWhen: 'মোবাইল বা ডিভাইস নিয়ে পরীক্ষার হলে ঢোকার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'ডিভাইস দিয়ে উত্তর সরবরাহ (ধারা ৯ও দেখুন)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['mobile phone in exam hall punishment', 'electronic device exam centre', 'পরীক্ষার হলে মোবাইল', 'ডিভাইস নিয়ে পরীক্ষা'],
    relatedProvisions: ['public-exams-1980-9', 'public-exams-1980-14'],
  }),
  P({
    id: 'public-exams-1980-4',
    actId: PX,
    url: sec(610, 11232),
    sectionNumber: 'Section 4',
    phrases: ['Whoever possesses, discloses, publishes or distributes, by any means whatsoever including online platform', 'falsely purporting to be set for such examination', 'shall not be less than three years'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats', 'digital'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'পরীক্ষার আগে প্রশ্নপত্র রাখা, ফাঁস, প্রকাশ বা বিতরণ (অনলাইনসহ), ভুয়া প্রশ্নও: ৩ থেকে ৫ বছর কারাদণ্ড ও জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৪)',
      en: 'Possessing, leaking, publishing or distributing question papers before the examination (online too), or fake ones: 3 to 5 years and fine (Public Examinations Act s.4)',
    },
    plainExplanation: {
      bn: 'পাবলিক পরীক্ষার আগে সেই পরীক্ষার প্রশ্ন সংবলিত কাগজ, অথবা মিথ্যাভাবে সেই পরীক্ষার প্রশ্ন বলে দাবি করা কাগজ, কেউ যেকোনো মাধ্যমে (অনলাইন প্ল্যাটফর্মসহ) নিজের কাছে রাখলে, প্রকাশ করলে, ছাপালে বা বিতরণ করলে অন্তত তিন বছর এবং অনধিক পাঁচ বছর কারাদণ্ড, সঙ্গে অর্থদণ্ড।',
      en: 'Possessing, disclosing, publishing or distributing, by any means including an online platform, before a public examination, any paper with questions set for it, or questions falsely claimed to be set for it, is punishable with imprisonment of at least three and up to five years, and a fine.',
    },
    caution: {
      bn: '২০২৬ সালের সংশোধনীতে (১০০ নং আইন, ১৬ জুলাই ২০২৬) সর্বোচ্চ সাজা ১০ বছর থেকে ৫ বছর করা হয়েছে এবং "রাখা" ও "অনলাইন প্ল্যাটফর্ম" যুক্ত হয়েছে; আগের লেখায় ১০ বছর থাকতে পারে। ডিজিটাল মাধ্যমে ছড়ালে অন্য আইনও প্রযোজ্য হতে পারে।',
      en: 'The 2026 amendment (Act 100 of 2026, 16 July 2026) cut the maximum from ten to five years and added "possesses" and "online platform"; older material may still say ten years. Spreading it online may also fall under other laws.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৪: পরীক্ষার আগে প্রশ্নপত্র (বা ভুয়া প্রশ্ন) রাখা, ফাঁস, প্রকাশ বা বিতরণ, অনলাইনসহ: ন্যূনতম ৩ বছর, সর্বোচ্চ ৫ বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Public Examinations Act s.4: possessing, leaking, publishing or distributing question papers (or fake ones) before the exam, online included: 3 to 5 years and fine.',
      appliesWhen: 'প্রশ্নপত্র ফাঁস, প্রশ্ন বিক্রি বা ফেসবুকে প্রশ্ন ছড়ানোর শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'পরীক্ষা শেষ হওয়ার পর প্রশ্ন প্রকাশ; নকল সরবরাহ (ধারা ৯)।',
      forum: 'থানা (আমলযোগ্য); মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: [
      'question paper leak punishment',
      'প্রশ্নপত্র ফাঁসের শাস্তি',
      'প্রশ্ন ফাঁস',
      'proshno fash',
      'ssc hsc question leak jail',
      'fake question facebook exam',
    ],
    relatedProvisions: ['public-exams-1980-9a', 'public-exams-1980-12', 'public-exams-1980-14'],
  }),
  P({
    id: 'public-exams-1980-5',
    actId: PX,
    url: sec(610, 11233),
    sectionNumber: 'Section 5',
    phrases: ['alters or tampers with, in any manner, any marks, mark sheet, tabulation sheet', 'four years, or with fine, or with both'],
    effectiveDate: '1980-03-28',
    primaryCategory: 'threats',
    categories: ['threats', 'rights'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'নম্বর, মার্কশিট, টেবুলেশন শিট বা সনদ অবৈধভাবে বদলানো: অনধিক ৪ বছর কারাদণ্ড বা জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৫)',
      en: 'Altering or tampering with marks, mark sheets, tabulation sheets or certificates: up to 4 years or fine (Public Examinations Act s.5)',
    },
    plainExplanation: {
      bn: 'আইনসংগত ক্ষমতা ছাড়া পাবলিক পরীক্ষার নম্বর, মার্কশিট, টেবুলেশন শিট, সনদ, ডিপ্লোমা বা ডিগ্রি যেকোনোভাবে বদলালে বা কারসাজি করলে অনধিক চার বছর কারাদণ্ড, বা অর্থদণ্ড, বা উভয়।',
      en: 'Altering or tampering in any way, without lawful authority, with the marks, mark sheet, tabulation sheet, certificate, diploma or degree of a public examination is punishable with up to four years\' imprisonment, or a fine, or both.',
    },
    caution: {
      bn: 'ভুল নম্বর বা ফলাফলের বৈধ সংশোধন বোর্ডের নিয়মে হয় (ফল পুনঃনিরীক্ষণ); এই ধারা অবৈধ কারসাজির জন্য। ডেটাবেসে কারসাজি ধারা ৫ক-তে।',
      en: 'Correcting a wrong mark lawfully goes through the Board\'s rules (re-scrutiny); this section is about unlawful tampering. Tampering with the database is s.5A.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৫: নম্বর, মার্কশিট বা সনদে অবৈধ পরিবর্তন: অনধিক ৪ বছর কারাদণ্ড বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Public Examinations Act s.5: unlawfully altering marks, mark sheets or certificates: up to 4 years, or fine, or both.',
      appliesWhen: 'টাকা দিয়ে নম্বর বাড়ানো বা মার্কশিট বদলানোর শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'জাল সনদ তৈরি বা ব্যবহার (ধারা ৬); বোর্ডের ফল পুনঃনিরীক্ষণ।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['tampering marks exam punishment', 'নম্বর বাড়ানো অপরাধ', 'মার্কশিট পরিবর্তন শাস্তি', 'result change bribe board'],
    relatedProvisions: ['public-exams-1980-5a', 'public-exams-1980-6', 'public-exams-1980-12'],
  }),
  P({
    id: 'public-exams-1980-5a',
    actId: PX,
    url: sec(610, 59286),
    sectionNumber: 'Section 5A',
    phrases: ['Whoever commits digital manipulation'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'digital',
    categories: ['digital', 'threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'পাবলিক পরীক্ষার ডেটাবেসে ডিজিটাল কারসাজি (হ্যাকিং, পরিবর্তন, মুছে ফেলা): অনধিক ৫ বছর কারাদণ্ড ও জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৫ক)',
      en: 'Digital manipulation of a public examination database (hacking, altering, deleting): up to 5 years and fine (Public Examinations Act s.5A)',
    },
    plainExplanation: {
      bn: 'ডিজিটাল কারসাজি (পাবলিক পরীক্ষার ডেটাবেসে অননুমোদিত প্রবেশ, হ্যাকিং, পরিবর্তন, মুছে ফেলা বা গোপন করা; ধারা ২(কক)) করলে অনধিক পাঁচ বছর কারাদণ্ড এবং অর্থদণ্ড। ধারাটি ২০২৬ সালে যুক্ত হয়েছে।',
      en: 'Digital manipulation (unauthorised access to, hacking, alteration, deletion or suppression of a public examination database; s.2(aa)) is punishable with up to five years\' imprisonment and a fine. Added in 2026.',
    },
    caution: {
      bn: 'সাইবার অপরাধের সাধারণ আইনও একসাথে প্রযোজ্য হতে পারে।',
      en: 'The general cyber-crime law may apply as well.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৫ক (২০২৬): পরীক্ষার ডেটাবেসে হ্যাকিং বা পরিবর্তন: অনধিক ৫ বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Public Examinations Act s.5A (2026): hacking or altering an examination database: up to 5 years and fine.',
      appliesWhen: 'বোর্ডের সার্ভার হ্যাক করে ফল বদলানোর শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'কাগজের মার্কশিটে কারসাজি (ধারা ৫)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['hacking exam result database', 'বোর্ডের সার্ভার হ্যাক', 'digital manipulation exam', 'অনলাইনে ফল পরিবর্তন'],
    relatedProvisions: ['public-exams-1980-2', 'public-exams-1980-5'],
  }),
  P({
    id: 'public-exams-1980-6',
    actId: PX,
    url: sec(610, 11234),
    sectionNumber: 'Section 6',
    phrases: ['makes, prints, distributes, or uses', 'which he knows to be false or not issued by the University or Board', 'shall not be less than three years'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats', 'rights'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'জাল মার্কশিট, সনদ, ডিপ্লোমা বা ডিগ্রি তৈরি, ছাপা, বিতরণ, ব্যবহার বা রাখা: ৩ থেকে ৫ বছর কারাদণ্ড ও জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৬)',
      en: 'Making, printing, distributing, using or holding a false mark sheet, certificate, diploma or degree: 3 to 5 years and fine (Public Examinations Act s.6)',
    },
    plainExplanation: {
      bn: 'পাবলিক পরীক্ষার কোনো মার্কশিট, সনদ, ডিপ্লোমা বা ডিগ্রি জাল বা কর্তৃপক্ষের দেওয়া নয় জেনেও তা তৈরি, ছাপা, বিতরণ বা ব্যবহার করলে, বা আইনসংগত কারণ ছাড়া নিজের কাছে রাখলে, অন্তত তিন বছর এবং অনধিক পাঁচ বছর কারাদণ্ড, সঙ্গে অর্থদণ্ড।',
      en: 'Making, printing, distributing or using, or without lawful excuse holding, a mark sheet, certificate, diploma or degree of a public examination, knowing it to be false or not issued by the University or Board with authority to issue it, is punishable with imprisonment of at least three and up to five years, and a fine.',
    },
    caution: {
      bn: '২০২৬ সালের সংশোধনীতে সর্বোচ্চ সাজা ৭ বছর থেকে ৫ বছর করা হয়েছে। চাকরিতে জাল সনদ দিলে দণ্ডবিধির জালিয়াতির ধারাও প্রযোজ্য হতে পারে।',
      en: 'The 2026 amendment cut the maximum from seven to five years. Using a fake certificate for a job may also be forgery under the Penal Code.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৬: জাল মার্কশিট বা সনদ তৈরি, ব্যবহার বা রাখা: ন্যূনতম ৩ বছর, সর্বোচ্চ ৫ বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Public Examinations Act s.6: making, using or holding a false mark sheet or certificate: 3 to 5 years and fine.',
      appliesWhen: 'জাল সার্টিফিকেট বা ভুয়া ডিগ্রি ব্যবহারের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ সনদে ভুল সংশোধন (শিক্ষা বোর্ডের প্রক্রিয়া)।',
      forum: 'থানা (আমলযোগ্য); মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['fake certificate punishment', 'জাল সনদ শাস্তি', 'ভুয়া সার্টিফিকেট', 'fake degree jail bangladesh', 'jal certificate'],
    relatedProvisions: ['public-exams-1980-7', 'public-exams-1980-5'],
  }),
  P({
    id: 'public-exams-1980-7',
    actId: PX,
    url: sec(610, 11235),
    sectionNumber: 'Section 7',
    phrases: ['any blank form of mark sheet, certificate, diploma or degree', 'two years, or with fine, or with both'],
    effectiveDate: '1980-03-28',
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'কর্তৃপক্ষের দেওয়া নয় এমন ফাঁকা মার্কশিট বা সনদের ফরম রাখা: অনধিক ২ বছর কারাদণ্ড বা জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৭)',
      en: 'Holding blank mark-sheet or certificate forms not issued by the authority: up to 2 years or fine (Public Examinations Act s.7)',
    },
    plainExplanation: {
      bn: 'বিশ্ববিদ্যালয় বা বোর্ডের দেওয়া বা হস্তান্তর করা নয় এমন পাবলিক পরীক্ষার ফাঁকা মার্কশিট, সনদ, ডিপ্লোমা বা ডিগ্রির ফরম আইনসংগত কারণ ছাড়া নিজের কাছে রাখলে অনধিক দুই বছর কারাদণ্ড, বা অর্থদণ্ড, বা উভয়।',
      en: 'Holding without lawful excuse a blank form of a public-examination mark sheet, certificate, diploma or degree that was not issued or delivered by or under the authority of the University or Board is punishable with up to two years\' imprisonment, or a fine, or both.',
    },
    caution: { bn: 'পূরণ করা জাল সনদ ধারা ৬-এর আওতায়।', en: 'A filled-in false certificate falls under s.6.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৭: অননুমোদিত ফাঁকা মার্কশিট বা সনদ ফরম রাখা: অনধিক ২ বছর বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Public Examinations Act s.7: holding unauthorised blank mark-sheet or certificate forms: up to 2 years, or fine, or both.',
      appliesWhen: 'ফাঁকা সনদের ফরম কারও কাছে পাওয়া গেলে।',
      doesNotApplyWhen: 'জাল সনদ ব্যবহার (ধারা ৬)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['blank certificate form possession', 'ফাঁকা সনদের ফরম', 'blank mark sheet'],
    relatedProvisions: ['public-exams-1980-6'],
  }),
  P({
    id: 'public-exams-1980-8',
    actId: PX,
    url: sec(610, 11236),
    sectionNumber: 'Section 8',
    phrases: ['substitutes one answer script', 'any extra page with answer not written by the examinee himself', 'shall not be less than three years'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'উত্তরপত্র বদলানো বা পরীক্ষার্থীর নিজের লেখা নয় এমন অতিরিক্ত পাতা যোগ: ৩ থেকে ৫ বছর কারাদণ্ড ও জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৮)',
      en: 'Substituting an answer script, or adding pages not written by the examinee in the hall: 3 to 5 years and fine (Public Examinations Act s.8)',
    },
    plainExplanation: {
      bn: 'পাবলিক পরীক্ষার কোনো উত্তরপত্র বা তার অংশ আরেকটি দিয়ে বদলালে, বা পরীক্ষার সময়ে হলে পরীক্ষার্থীর নিজের লেখা নয় এমন উত্তরসহ অতিরিক্ত পাতা যোগ করলে, অন্তত তিন বছর এবং অনধিক পাঁচ বছর কারাদণ্ড, সঙ্গে অর্থদণ্ড।',
      en: 'Substituting one answer script of a public examination, or part of one, for another, or adding a page with answers not written by the examinee himself in the hall during the examination, is punishable with imprisonment of at least three and up to five years, and a fine.',
    },
    caution: { bn: '২০২৬ সালের সংশোধনীতে সর্বোচ্চ সাজা ১০ বছর থেকে ৫ বছর করা হয়েছে।', en: 'The 2026 amendment cut the maximum from ten to five years.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৮: উত্তরপত্র বদল বা বাইরের লেখা পাতা যোগ: ন্যূনতম ৩ বছর, সর্বোচ্চ ৫ বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Public Examinations Act s.8: substituting answer scripts or adding outside pages: 3 to 5 years and fine.',
      appliesWhen: 'খাতা বদলানো বা বাইরে লিখে খাতা ঢোকানোর শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'হলে নকল সরবরাহ (ধারা ৯)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['answer script substitution', 'খাতা বদল শাস্তি', 'উত্তরপত্র পরিবর্তন'],
    relatedProvisions: ['public-exams-1980-12', 'public-exams-1980-9'],
  }),
  P({
    id: 'public-exams-1980-9',
    actId: PX,
    url: sec(610, 11237),
    sectionNumber: 'Section 9',
    phrases: ['by supplying in the examination hall any written answer', 'by dictating any answer orally or by any mechanical means', 'five years and shall not be less than two years'],
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'পরীক্ষার হলে নকল, লিখিত উত্তর বা বই সরবরাহ, বা মুখে বা যন্ত্রে উত্তর বলে দিয়ে পরীক্ষার্থীকে সাহায্য: ২ থেকে ৫ বছর কারাদণ্ড ও জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৯)',
      en: 'Helping an examinee by supplying written answers or books in the hall, dictating answers, or any other means: 2 to 5 years and fine (Public Examinations Act s.9)',
    },
    plainExplanation: {
      bn: 'পরীক্ষার হলে লিখিত উত্তর, বই, কাগজ বা তার পাতা বা অংশ সরবরাহ করে, মুখে বা কোনো যান্ত্রিক উপায়ে উত্তর বলে দিয়ে, বা অন্য যেকোনো উপায়ে কোনো পরীক্ষার্থীকে সাহায্য করলে অন্তত দুই বছর এবং অনধিক পাঁচ বছর কারাদণ্ড, সঙ্গে অর্থদণ্ড।',
      en: 'Helping an examinee by supplying in the hall any written answer, book or paper, or a page or extract of one, by dictating an answer orally or by mechanical means, or by any other means, is punishable with imprisonment of at least two and up to five years, and a fine.',
    },
    caution: {
      bn: 'শিক্ষক বা পরীক্ষার দায়িত্বে থাকা কেউ করলে ধারা ১২ প্রযোজ্য হতে পারে; চুক্তি করে অসদুপায়ের ব্যবস্থা ধারা ৯ক।',
      en: 'If a teacher or someone on exam duty does it, s.12 may apply; arranging unfair means by contract is s.9A.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৯: হলে নকল বা উত্তর সরবরাহ, বলে দেওয়া বা অন্য উপায়ে সাহায্য: ন্যূনতম ২ বছর, সর্বোচ্চ ৫ বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Public Examinations Act s.9: supplying or dictating answers or otherwise helping an examinee in the hall: 2 to 5 years and fine.',
      appliesWhen: 'পরীক্ষায় নকল সরবরাহ বা উত্তর বলে দেওয়ার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'পরীক্ষার আগে প্রশ্ন ফাঁস (ধারা ৪)।',
      forum: 'থানা (আমলযোগ্য); মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['supplying answers in exam hall punishment', 'নকল সরবরাহ শাস্তি', 'পরীক্ষায় নকল', 'nokol supply porikkha', 'helping examinee cheat'],
    relatedProvisions: ['public-exams-1980-9a', 'public-exams-1980-12', 'public-exams-1980-13'],
  }),
  P({
    id: 'public-exams-1980-9a',
    actId: PX,
    url: sec(610, 59287),
    sectionNumber: 'Section 9A',
    phrases: ['contract, agreement or arrangement, whether written or oral', 'by applying any unfair means in a public examination'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'সংঘবদ্ধ পরীক্ষা অপরাধ: পরীক্ষার্থীকে অসদুপায়ে সাহায্যের চুক্তি বা ব্যবস্থা: অনধিক ৫ বছর কারাদণ্ড ও জরিমানা (পাবলিক পরীক্ষা আইন ধারা ৯ক)',
      en: 'Organised examination crime: a deal to help an examinee by unfair means: up to 5 years and fine (Public Examinations Act s.9A)',
    },
    plainExplanation: {
      bn: 'পাবলিক পরীক্ষায় অসদুপায়ে সাহায্য করার উদ্দেশ্যে পরীক্ষার্থী বা তার পক্ষে কারও সঙ্গে লিখিত বা মৌখিক চুক্তি বা ব্যবস্থা করলে, প্রস্তাব দিলে বা সে অনুযায়ী কাজ করলে অনধিক পাঁচ বছর কারাদণ্ড এবং অর্থদণ্ড। ধারাটি ২০২৬ সালে যুক্ত হয়েছে।',
      en: 'Entering into, offering, or acting on a written or oral contract, agreement or arrangement with an examinee, or anyone on his behalf, to help the examinee by unfair means in a public examination is punishable with up to five years\' imprisonment and a fine. Added in 2026.',
    },
    caution: { bn: 'টাকার বিনিময়ে "প্রশ্ন দেওয়া" বা "পাস করিয়ে দেওয়ার" চুক্তি এই ধারায় পড়তে পারে।', en: 'Deals to "supply questions" or "guarantee a pass" for money can fall under this section.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ৯ক (২০২৬): অসদুপায়ে সাহায্যের চুক্তি বা ব্যবস্থা: অনধিক ৫ বছর কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Public Examinations Act s.9A (2026): a deal to help an examinee by unfair means: up to 5 years and fine.',
      appliesWhen: 'টাকা নিয়ে পরীক্ষায় পাস করিয়ে দেওয়ার চক্র বা চুক্তির শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'বৈধ কোচিং বা প্রাইভেট পড়ানো।',
      forum: 'থানা (আমলযোগ্য); মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['exam cheating syndicate', 'পরীক্ষায় পাস করিয়ে দেওয়ার চুক্তি', 'organized exam crime', 'টাকা দিয়ে প্রশ্ন'],
    relatedProvisions: ['public-exams-1980-4', 'public-exams-1980-9', 'public-exams-1980-12a'],
  }),
  P({
    id: 'public-exams-1980-10',
    actId: PX,
    url: sec(610, 11238),
    sectionNumber: 'Section 10',
    phrases: ['not being appointed or authorised by a University or Board, conducts any public examination', 'two years, or with fine, or with both'],
    effectiveDate: '1980-03-28',
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'অননুমোদিত ব্যক্তির পরীক্ষা পরিচালনা বা খাতা দেখা, বা অন্যের নামে করা: অনধিক ২ বছর কারাদণ্ড বা জরিমানা (পাবলিক পরীক্ষা আইন ধারা ১০)',
      en: 'Conducting an examination or marking scripts without appointment, or in another\'s name: up to 2 years or fine (Public Examinations Act s.10)',
    },
    plainExplanation: {
      bn: 'বিশ্ববিদ্যালয় বা বোর্ড নিয়োগ বা অনুমতি না দিলেও পরীক্ষার হলে পাবলিক পরীক্ষা পরিচালনা করলে বা উত্তরপত্র মূল্যায়ন করলে, অথবা অন্যের নামে বা ভুয়া নামে তা করলে, অনধিক দুই বছর কারাদণ্ড, বা অর্থদণ্ড, বা উভয়।',
      en: 'Conducting a public examination in a hall, or examining an answer script, without appointment or authority from the University or Board, or doing so in another person\'s name or a fictitious name, is punishable with up to two years\' imprisonment, or a fine, or both.',
    },
    caution: { bn: 'নিয়োগপ্রাপ্ত পরীক্ষক অন্যকে দিয়ে খাতা দেখালে দুজনই দায়ী হতে পারেন (ধারা ১৩)।', en: 'An appointed examiner who has someone else mark the scripts may also be liable (s.13).' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১০: অননুমোদিত ব্যক্তির পরীক্ষা নেওয়া বা খাতা দেখা: অনধিক ২ বছর বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Public Examinations Act s.10: an unauthorised person conducting an examination or marking scripts: up to 2 years, or fine, or both.',
      appliesWhen: 'পরীক্ষকের বদলে অন্য কেউ খাতা দেখলে।',
      doesNotApplyWhen: 'নিয়োগপ্রাপ্ত পরীক্ষকের ভুল মূল্যায়ন (ধারা ১০ক)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['unauthorised examiner', 'অন্য কেউ খাতা দেখলে', 'answer script marked by someone else'],
    relatedProvisions: ['public-exams-1980-10a', 'public-exams-1980-12'],
  }),
  P({
    id: 'public-exams-1980-10a',
    actId: PX,
    url: sec(610, 59288),
    sectionNumber: 'Section 10A',
    phrases: ['over-assesses or under-assesses any public examination answer scripts', 'determined by a third examiner'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats', 'rights'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'উত্তরপত্রে অতিরিক্ত বা কম নম্বর দেওয়া (তৃতীয় পরীক্ষক নির্ধারণ করলে): অনধিক ২ বছর কারাদণ্ড বা জরিমানা (পাবলিক পরীক্ষা আইন ধারা ১০ক)',
      en: 'Over- or under-marking answer scripts (as found by a third examiner): up to 2 years or fine (Public Examinations Act s.10A)',
    },
    plainExplanation: {
      bn: 'পাবলিক পরীক্ষার উত্তরপত্রে অতিরিক্ত বা কম মূল্যায়ন করলে অনধিক দুই বছর কারাদণ্ড, বা অর্থদণ্ড, বা উভয়। তবে তৃতীয় পরীক্ষক সেই অতিরিক্ত বা কম মূল্যায়ন নির্ধারণ না করলে কাউকে দণ্ড দেওয়া যাবে না। ধারাটি ২০২৬ সালে যুক্ত হয়েছে।',
      en: 'Over-assessing or under-assessing public examination answer scripts is punishable with up to two years\' imprisonment, or a fine, or both; but no one is convicted unless a third examiner has determined the over- or under-assessment. Added in 2026.',
    },
    caution: {
      bn: 'পরীক্ষার্থীর নিজের প্রতিকার হলো বোর্ডের ফল পুনঃনিরীক্ষণ; এই ধারা পরীক্ষকের শাস্তির জন্য।',
      en: 'The examinee\'s own remedy is the Board\'s re-scrutiny; this section is about punishing the examiner.',
    },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১০ক (২০২৬): খাতায় বেশি বা কম নম্বর: অনধিক ২ বছর বা অর্থদণ্ড বা উভয়, তৃতীয় পরীক্ষক নির্ধারণ করলে তবেই।',
      coreRuleEn: 'Public Examinations Act s.10A (2026): over- or under-marking: up to 2 years, or fine, or both, only if a third examiner finds it.',
      appliesWhen: 'পরীক্ষক ইচ্ছাকৃত কম বা বেশি নম্বর দিলে তার শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'ফল পুনঃনিরীক্ষণের আবেদন পদ্ধতি।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['examiner gave wrong marks punishment', 'খাতায় কম নম্বর দিলে', 'undue assessment answer script', 'তৃতীয় পরীক্ষক'],
    relatedProvisions: ['public-exams-1980-10', 'public-exams-1980-5'],
  }),
  P({
    id: 'public-exams-1980-11',
    actId: PX,
    url: sec(610, 11239),
    sectionNumber: 'Section 11',
    phrases: ['obstructs the holding of a public examination', 'creates disturbances in any examination hall'],
    effectiveDate: '1980-03-28',
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'পাবলিক পরীক্ষায় বাধা বা হলে বিশৃঙ্খলা: অনধিক ১ বছর কারাদণ্ড বা জরিমানা (পাবলিক পরীক্ষা আইন ধারা ১১)',
      en: 'Obstructing a public examination or creating disturbance in the hall: up to 1 year or fine (Public Examinations Act s.11)',
    },
    plainExplanation: {
      bn: 'ইচ্ছাকৃতভাবে পরীক্ষার দায়িত্ব পালনে কাউকে বাধা দিলে, পাবলিক পরীক্ষা অনুষ্ঠানে বাধা দিলে, বা পরীক্ষার হলে বিশৃঙ্খলা করলে অনধিক এক বছর কারাদণ্ড, বা অর্থদণ্ড, বা উভয়।',
      en: 'Intentionally obstructing anyone performing examination duties, obstructing the holding of a public examination, or creating disturbance in an examination hall is punishable with up to one year\'s imprisonment, or a fine, or both.',
    },
    caution: { bn: 'পরীক্ষকের ওপর হামলা হলে দণ্ডবিধির ধারাও প্রযোজ্য।', en: 'An assault on exam staff also falls under the Penal Code.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১১: পরীক্ষায় বাধা বা হলে বিশৃঙ্খলা: অনধিক ১ বছর বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Public Examinations Act s.11: obstructing an exam or disturbing the hall: up to 1 year, or fine, or both.',
      appliesWhen: 'পরীক্ষাকেন্দ্রে হট্টগোল বা পরীক্ষা বন্ধের চেষ্টা হলে।',
      doesNotApplyWhen: 'নকল সরবরাহ (ধারা ৯)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['disturbance in exam hall', 'পরীক্ষায় বাধা', 'exam centre chaos'],
    relatedProvisions: ['public-exams-1980-14'],
  }),
  P({
    id: 'public-exams-1980-12',
    actId: PX,
    url: sec(610, 11240),
    sectionNumber: 'Section 12',
    phrases: ['being an officer or employee of a University or Board', 'imprisonment for a term which may extend to five years'],
    effectiveDate: '1980-03-28',
    primaryCategory: 'threats',
    categories: ['threats', 'rights'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'বিশ্ববিদ্যালয় বা বোর্ডের কর্মকর্তা-কর্মচারী বা পরীক্ষার দায়িত্বপ্রাপ্ত কেউ এই আইনের অপরাধ করলে: অনধিক ৫ বছর কারাদণ্ড বা জরিমানা (পাবলিক পরীক্ষা আইন ধারা ১২)',
      en: 'An officer or employee of a University or Board, or anyone on exam duty, committing an offence under the Act: up to 5 years or fine (Public Examinations Act s.12)',
    },
    plainExplanation: {
      bn: 'বিশ্ববিদ্যালয় বা বোর্ডের কর্মকর্তা বা কর্মচারী, অথবা পাবলিক পরীক্ষা সংক্রান্ত কোনো দায়িত্বপ্রাপ্ত ব্যক্তি (যেমন কেন্দ্র সচিব, হল পরিদর্শক) এই আইনের কোনো অপরাধ করলে অনধিক পাঁচ বছর কারাদণ্ড, বা অর্থদণ্ড, বা উভয়।',
      en: 'An officer or employee of a University or Board, or anyone entrusted with a duty in connection with a public examination (such as a centre secretary or invigilator), who commits an offence under this Act is punishable with up to five years\' imprisonment, or a fine, or both.',
    },
    caution: { bn: 'চাকরির বিধিতে আলাদা বিভাগীয় ব্যবস্থাও হতে পারে।', en: 'Separate departmental action under service rules may follow too.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১২: বোর্ড বা বিশ্ববিদ্যালয়ের কর্মচারী বা পরীক্ষার দায়িত্বে থাকা কেউ অপরাধ করলে অনধিক ৫ বছর বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Public Examinations Act s.12: a Board or University employee, or anyone on exam duty, committing an offence: up to 5 years, or fine, or both.',
      appliesWhen: 'শিক্ষক বা বোর্ডের কর্মচারী প্রশ্ন ফাঁস বা নকলে জড়িত থাকলে।',
      doesNotApplyWhen: 'সাধারণ ব্যক্তির অপরাধ (নিজ নিজ ধারা)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['teacher involved question leak', 'বোর্ড কর্মচারী প্রশ্ন ফাঁস', 'invigilator helping cheating'],
    relatedProvisions: ['public-exams-1980-4', 'public-exams-1980-9', 'public-exams-1980-12a'],
  }),
  P({
    id: 'public-exams-1980-12a',
    actId: PX,
    url: sec(610, 59289),
    sectionNumber: 'Section 12A',
    phrases: ['institution or service provider', 'debarment, suspension of license, or blacklisting'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'পরীক্ষা সংশ্লিষ্ট প্রতিষ্ঠান বা সেবাদাতার সহায়তা বা যোগসাজশে অপরাধ হলে জরিমানা, নিষেধাজ্ঞা, লাইসেন্স স্থগিত বা কালো তালিকা (পাবলিক পরীক্ষা আইন ধারা ১২ক)',
      en: 'Institutions or service providers whose aid or collusion causes an offence: fine, debarment, licence suspension or blacklisting (Public Examinations Act s.12A)',
    },
    plainExplanation: {
      bn: 'পরীক্ষা পরিচালনার সঙ্গে যুক্ত কোনো প্রতিষ্ঠান বা সেবাদাতার (যেমন ছাপাখানা) সহায়তা, যোগসাজশ বা ইচ্ছাকৃত কাজে এই আইনের অপরাধ হলে, সেই প্রতিষ্ঠান বা সেবাদাতা অর্থদণ্ডে দণ্ডিত হবে এবং ক্ষেত্রমতো নিষিদ্ধ, লাইসেন্স স্থগিত বা কালো তালিকাভুক্ত হতে পারে। ধারাটি ২০২৬ সালে যুক্ত হয়েছে।',
      en: 'Where an offence under this Act is committed through the aid, collusion or wilful act of an institution or service provider connected with conducting the examination (such as a press), it is liable to a fine and may be debarred, have its licence suspended or be blacklisted. Added in 2026.',
    },
    caution: { bn: 'ব্যক্তির শাস্তি আলাদাভাবে নিজ ধারায় হবে।', en: 'Individuals are still punished under their own sections.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১২ক (২০২৬): যোগসাজশকারী প্রতিষ্ঠান বা সেবাদাতার অর্থদণ্ড, নিষেধাজ্ঞা, লাইসেন্স স্থগিত বা কালো তালিকা।',
      coreRuleEn: 'Public Examinations Act s.12A (2026): a colluding institution or service provider: fine, debarment, licence suspension or blacklisting.',
      appliesWhen: 'কোনো স্কুল, কেন্দ্র বা ছাপাখানা প্রশ্ন ফাঁসে জড়িত থাকলে।',
      doesNotApplyWhen: 'ব্যক্তির দণ্ড।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট; সংশ্লিষ্ট কর্তৃপক্ষ',
    },
    keywords: ['exam centre blacklisted', 'প্রতিষ্ঠান কালো তালিকা পরীক্ষা', 'printing press question leak'],
    relatedProvisions: ['public-exams-1980-12', 'public-exams-1980-9a'],
  }),
  P({
    id: 'public-exams-1980-13',
    actId: PX,
    url: sec(610, 11241),
    sectionNumber: 'Section 13',
    phrases: ['Whoever abets or attempts to commit any offence under this Act'],
    effectiveDate: '1980-03-28',
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'এই আইনের অপরাধে প্ররোচনা বা চেষ্টা করলেও মূল অপরাধের সমান শাস্তি (পাবলিক পরীক্ষা আইন ধারা ১৩)',
      en: 'Abetting or attempting an offence under the Act carries the same punishment as the offence (Public Examinations Act s.13)',
    },
    plainExplanation: {
      bn: 'এই আইনের কোনো অপরাধে কেউ প্ররোচনা দিলে বা অপরাধ করার চেষ্টা করলে, সেই অপরাধের জন্য নির্ধারিত শাস্তিই পাবেন।',
      en: 'Whoever abets or attempts any offence under this Act is punishable with the punishment provided for that offence.',
    },
    caution: { bn: 'যে পরীক্ষার্থী নকল বা প্রক্সির ব্যবস্থা করান তিনিও দায়ী হতে পারেন।', en: 'An examinee who arranges a proxy or cheating can be liable too.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১৩: প্ররোচনা বা চেষ্টাতেও মূল অপরাধের সমান শাস্তি।',
      coreRuleEn: 'Public Examinations Act s.13: abetment or attempt gets the same punishment as the offence.',
      appliesWhen: 'প্রশ্ন কিনলে বা প্রক্সি ঠিক করলে পরীক্ষার্থী বা অভিভাবক দায়ী কি না জানতে চাইলে।',
      doesNotApplyWhen: 'পরীক্ষার সঙ্গে সম্পর্কহীন অপরাধে প্ররোচনা (দণ্ডবিধি দেখুন)।',
      forum: 'মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['abetment exam offence', 'প্রশ্ন কিনলে শাস্তি', 'attempt exam cheating'],
    relatedProvisions: ['public-exams-1980-3', 'public-exams-1980-4'],
  }),
  P({
    id: 'public-exams-1980-13a',
    actId: PX,
    url: sec(610, 59290),
    sectionNumber: 'Section 13A',
    phrases: ['if a child is in conflict with any provision of this Act', 'Children Act, 2013'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats', 'family'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'এই আইনের অপরাধে শিশু জড়িত হলে শিশু আইন, ২০১৩ অনুযায়ী ব্যবস্থা (পাবলিক পরীক্ষা আইন ধারা ১৩ক)',
      en: 'A child in conflict with this Act is dealt with under the Children Act 2013 (Public Examinations Act s.13A)',
    },
    plainExplanation: {
      bn: 'এই আইনের অন্য বিধানে যা-ই থাকুক, কোনো শিশু (১৮ বছরের কম) এই আইনের কোনো বিধানের সঙ্গে সংঘাতে জড়ালে তার বিষয়ে শিশু আইন, ২০১৩ অনুযায়ী ব্যবস্থা হবে। ধারাটি ২০২৬ সালে যুক্ত হয়েছে।',
      en: 'Whatever the rest of the Act says, a child in conflict with any of its provisions is dealt with under the Children Act 2013. Added in 2026.',
    },
    caution: { bn: 'এসএসসি পরীক্ষার্থীরা সাধারণত শিশু; তাদের ক্ষেত্রে শিশু-আদালত ও শিশু আইনের সুরক্ষা প্রযোজ্য।', en: 'Most SSC candidates are children; the Children\'s Court and Children Act protections apply to them.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১৩ক (২০২৬): শিশু জড়িত হলে শিশু আইন ২০১৩ প্রযোজ্য।',
      coreRuleEn: 'Public Examinations Act s.13A (2026): a child is dealt with under the Children Act 2013.',
      appliesWhen: 'নকল বা প্রক্সিতে ধরা পড়া পরীক্ষার্থী নাবালক হলে।',
      doesNotApplyWhen: 'প্রাপ্তবয়স্ক অপরাধী।',
      forum: 'শিশু-আদালত',
    },
    keywords: ['minor caught cheating exam', 'নাবালক পরীক্ষার্থী নকল', 'child exam offence'],
    relatedProvisions: ['children-2013-16', 'children-2013-33', 'public-exams-1980-3'],
  }),
  P({
    id: 'public-exams-1980-13b',
    actId: PX,
    url: sec(610, 59291),
    sectionNumber: 'Section 13B',
    phrases: ['shall be protected from disclosure of identity, legal liability and retaliation', 'six months'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'rights',
    categories: ['rights', 'threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'পরীক্ষা সংক্রান্ত অপরাধের বিশ্বাসযোগ্য তথ্যদাতার পরিচয়, দায় ও প্রতিশোধ থেকে সুরক্ষা; লঙ্ঘনে অনধিক ৬ মাস (পাবলিক পরীক্ষা আইন ধারা ১৩খ)',
      en: 'Whistleblowers on examination offences are protected from disclosure, liability and retaliation; breach up to 6 months (Public Examinations Act s.13B)',
    },
    plainExplanation: {
      bn: 'পরীক্ষা সংক্রান্ত কোনো অপরাধের বিষয়ে বিশ্বাসযোগ্য তথ্য দিলে তথ্যদাতার পরিচয় প্রকাশ, আইনি দায় ও প্রতিশোধ থেকে তিনি সুরক্ষিত থাকবেন। এই সুরক্ষা ভঙ্গ করলে অনধিক ছয় মাস কারাদণ্ড, বা অর্থদণ্ড, বা উভয়। ধারাটি ২০২৬ সালে যুক্ত হয়েছে।',
      en: 'A person who gives credible information about an examination offence is protected from disclosure of identity, legal liability and retaliation. Breaching this protection is punishable with up to six months\' imprisonment, or a fine, or both. Added in 2026.',
    },
    caution: { bn: 'তথ্য বিশ্বাসযোগ্য হতে হবে; মিথ্যা অভিযোগ সুরক্ষা পায় না।', en: 'The information must be credible; false allegations are not protected.' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১৩খ (২০২৬): প্রশ্ন ফাঁস বা পরীক্ষা অপরাধের তথ্যদাতা সুরক্ষিত; পরিচয় ফাঁস বা প্রতিশোধে অনধিক ৬ মাস।',
      coreRuleEn: 'Public Examinations Act s.13B (2026): whistleblowers on exam offences are protected; disclosing them or retaliating: up to 6 months.',
      appliesWhen: 'প্রশ্ন ফাঁসের খবর দিলে নিজের নিরাপত্তা নিয়ে চিন্তিত হলে।',
      doesNotApplyWhen: 'অন্য বিষয়ের তথ্য প্রকাশ (জনস্বার্থ তথ্য প্রকাশ আইন দেখুন)।',
      forum: 'থানা; মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['report question leak protection', 'প্রশ্ন ফাঁসের তথ্য দিলে সুরক্ষা', 'exam whistleblower'],
    relatedProvisions: ['public-exams-1980-4', 'public-exams-1980-14'],
  }),
  P({
    id: 'public-exams-1980-14',
    actId: PX,
    url: sec(610, 11242),
    sectionNumber: 'Section 14',
    phrases: ['an offence under this Act shall be congnizable', 'Metropolitan Magistrate in metropolitan area or a Senior Judicial Magistrate', 'summary trial of summons cases'],
    effectiveDate: AMENDED_2026,
    primaryCategory: 'threats',
    categories: ['threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'পাবলিক পরীক্ষা আইনের অপরাধ আমলযোগ্য; মেট্রোপলিটন বা সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট সংক্ষিপ্ত পদ্ধতিতে বিচার করেন (পাবলিক পরীক্ষা আইন ধারা ১৪)',
      en: 'Offences under the Public Examinations Act are cognizable and tried summarily by a Metropolitan or Senior Judicial Magistrate (Public Examinations Act s.14)',
    },
    plainExplanation: {
      bn: 'ফৌজদারি কার্যবিধিতে যা-ই থাকুক: এই আইনের অপরাধ আমলযোগ্য (পুলিশ পরোয়ানা ছাড়া ব্যবস্থা নিতে পারে, থানায় মামলা করা যায়); মেট্রোপলিটন এলাকায় মেট্রোপলিটন ম্যাজিস্ট্রেট এবং অন্যত্র সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট (প্রথম শ্রেণি) ছাড়া অন্য আদালত বিচার করবে না; এবং বিচার হবে সমন মামলার সংক্ষিপ্ত বিচার পদ্ধতিতে। ধারাটি ২০২৬ সালে প্রতিস্থাপিত।',
      en: 'Notwithstanding the Code of Criminal Procedure: offences under this Act are cognizable (police can act without a warrant and a case can be filed at the police station); only a Metropolitan Magistrate in a metropolitan area, or a Senior Judicial Magistrate (first class) elsewhere, tries them; and the trial is summary, by the procedure for summons cases. Substituted in 2026.',
    },
    caution: { bn: 'শিশু জড়িত হলে শিশু-আদালতে বিচার (ধারা ১৩ক)।', en: 'A child is tried in the Children\'s Court (s.13A).' },
    modelDigest: {
      coreRuleBn: 'পাবলিক পরীক্ষা আইন ধারা ১৪: অপরাধ আমলযোগ্য; মেট্রোপলিটন বা সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট সংক্ষিপ্ত পদ্ধতিতে বিচার করেন।',
      coreRuleEn: 'Public Examinations Act s.14: offences are cognizable; a Metropolitan or Senior Judicial Magistrate tries them summarily.',
      appliesWhen: 'প্রশ্ন ফাঁস বা নকলের মামলা কোথায় করবেন, কোন আদালতে বিচার হয় জানতে চাইলে।',
      doesNotApplyWhen: 'শিশু অভিযুক্ত (শিশু-আদালত)।',
      forum: 'থানা; মেট্রোপলিটন ম্যাজিস্ট্রেট / সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট',
    },
    keywords: ['which court exam offence', 'প্রশ্ন ফাঁসের মামলা কোথায়', 'public examination offence cognizable', 'কোন আইনে বিচার হয় পরীক্ষা'],
    relatedProvisions: ['public-exams-1980-4', 'public-exams-1980-13a'],
  }),

  // ----------------------------------------------------------------- Private University Act 2010
  P({
    id: 'private-univ-2010-3',
    actId: PU,
    url: sec(1057, 40784),
    sectionNumber: 'Section 3',
    phrases: ['সাময়িক অনুমতিপত্র বা, ক্ষেত্রমত, সনদপত্র গ্রহণ ব্যতীত', 'শাখা ক্যাম্পাস, স্টাডি সেন্টার বা টিউটোরিয়াল সেন্টার'],
    primaryCategory: 'rights',
    categories: ['rights', 'consumer'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সরকারের সাময়িক অনুমতিপত্র বা সনদপত্র ছাড়া বেসরকারী বিশ্ববিদ্যালয় স্থাপন, পরিচালনা বা বিদেশী ডিগ্রি দেওয়া নিষেধ; অননুমোদিত ক্যাম্পাসের বিজ্ঞাপন নিষেধ (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৩)',
      en: 'No private university, and no foreign degree course, without the Government\'s provisional permission or certificate; no advertising unapproved campuses (Private University Act s.3)',
    },
    plainExplanation: {
      bn: 'সরকারের কাছ থেকে সাময়িক অনুমতিপত্র বা সনদপত্র না নিয়ে বাংলাদেশে কোনো বেসরকারী বিশ্ববিদ্যালয় স্থাপন বা পরিচালনা করা যাবে না, এবং কোনো বিদেশী বিশ্ববিদ্যালয়ের অধীনে স্নাতক, স্নাতকোত্তর, ডিপ্লোমা বা সার্টিফিকেট কোর্স চালানো বা ডিগ্রি দেওয়া যাবে না। অননুমোদিত বিশ্ববিদ্যালয় বা বিদেশী বিশ্ববিদ্যালয়ের শাখা ক্যাম্পাস, স্টাডি সেন্টার বা টিউটোরিয়াল সেন্টারে ভর্তির জন্য ব্রোশিয়ার, প্রসপেক্টাস, লিফলেট বা পত্রিকা ও টিভির বিজ্ঞাপন প্রকাশ নিষেধ।',
      en: "No private university may be set up or run in Bangladesh without the Government's provisional permission or certificate, and no undergraduate, postgraduate, diploma or certificate course of a foreign university may be run, nor any such degree awarded. Brochures, prospectuses, leaflets and print or broadcast advertisements to admit students to an unapproved university, or to a branch campus, study centre or tutorial centre of a foreign university, are banned.",
    },
    caution: {
      bn: 'কোন বিশ্ববিদ্যালয় ও প্রোগ্রাম অনুমোদিত তা ইউজিসির তালিকায় মিলিয়ে নিন। ধারা ৩(২) ও ৩(৩) লঙ্ঘন ধারা ৪৯-এ অপরাধ।',
      en: 'Check the UGC\'s list for approved universities and programmes. Breaching s.3(2) or s.3(3) is an offence under s.49.',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৩: সরকারের অনুমতিপত্র বা সনদপত্র ছাড়া বেসরকারী বিশ্ববিদ্যালয় বা বিদেশী ডিগ্রি কোর্স চালানো যায় না; অননুমোদিত ক্যাম্পাসের বিজ্ঞাপন নিষিদ্ধ।',
      coreRuleEn: "Private University Act s.3: no private university or foreign degree course without the Government's permission or certificate; advertising unapproved campuses is banned.",
      appliesWhen: 'কোনো বিশ্ববিদ্যালয় বা বিদেশী ডিগ্রি প্রোগ্রাম বৈধ কি না, বা অনুমোদনহীন প্রতিষ্ঠানে ভর্তি হলে কী হবে জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি বিশ্ববিদ্যালয়; জাতীয় বিশ্ববিদ্যালয়ের অধিভুক্ত কলেজ।',
      forum: 'বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি); শিক্ষা মন্ত্রণালয়',
    },
    keywords: ['unapproved private university', 'অনুমোদনহীন বিশ্ববিদ্যালয়', 'foreign university branch campus bangladesh', 'বিদেশী ডিগ্রি বৈধ কি না', 'study centre illegal'],
    relatedProvisions: ['private-univ-2010-13', 'private-univ-2010-49'],
  }),
  P({
    id: 'private-univ-2010-4',
    actId: PU,
    url: sec(1057, 40785),
    sectionNumber: 'Section 4',
    phrases: ['জাতি, ধর্ম, বর্ণ, গোত্র, লিঙ্গ, জন্মস্থান বা শারীরিক প্রতিবন্ধকতা নির্বিশেষে'],
    primaryCategory: 'rights',
    categories: ['rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'বেসরকারী বিশ্ববিদ্যালয় জাতি, ধর্ম, বর্ণ, লিঙ্গ, জন্মস্থান বা প্রতিবন্ধিতা নির্বিশেষে সকল যোগ্য শিক্ষার্থীর জন্য উন্মুক্ত (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪)',
      en: 'A private university is open to every eligible student regardless of race, religion, caste, sex, birthplace or disability (Private University Act s.4)',
    },
    plainExplanation: {
      bn: 'বেসরকারী বিশ্ববিদ্যালয় জাতি, ধর্ম, বর্ণ, গোত্র, লিঙ্গ, জন্মস্থান বা শারীরিক প্রতিবন্ধকতা নির্বিশেষে সকল যোগ্য শিক্ষার্থীর ভর্তি, পড়াশোনা এবং কোর্স শেষে সার্টিফিকেট পাওয়ার জন্য উন্মুক্ত থাকবে।',
      en: 'A private university must be open to all eligible students, regardless of race, religion, caste, clan, sex, place of birth or physical disability, for admission, study, and the certificate on completing the course.',
    },
    caution: { bn: '"যোগ্য" মানে বিশ্ববিদ্যালয়ের ভর্তির যোগ্যতা পূরণ করা।', en: '"Eligible" means meeting the university\'s admission requirements.' },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪: সকল যোগ্য শিক্ষার্থীর জন্য উন্মুক্ত, বৈষম্য ছাড়া।',
      coreRuleEn: 'Private University Act s.4: open to all eligible students without discrimination.',
      appliesWhen: 'ধর্ম, লিঙ্গ বা প্রতিবন্ধিতার কারণে ভর্তি না নিলে।',
      doesNotApplyWhen: 'যোগ্যতা পূরণ না হলে ভর্তি না পাওয়া।',
      forum: 'বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি)',
    },
    keywords: ['private university discrimination admission', 'প্রতিবন্ধী শিক্ষার্থী ভর্তি বিশ্ববিদ্যালয়', 'বেসরকারি বিশ্ববিদ্যালয় সবার জন্য উন্মুক্ত'],
    relatedProvisions: ['private-univ-2010-48', 'constitution-28'],
  }),
  P({
    id: 'private-univ-2010-9',
    actId: PU,
    url: sec(1057, 40790),
    sectionNumber: 'Section 9',
    phrases: ['শতকরা তিন ভাগ আসন মুক্তিযোদ্ধাদের সন্তান', 'প্রত্যন্ত অনুন্নত অঞ্চলের মেধাবী অথচ দরিদ্র শিক্ষার্থীদের', 'টিউশন ফি অন্যান্য ফি ব্যতীত'],
    primaryCategory: 'rights',
    categories: ['rights', 'consumer'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সনদপত্রের শর্ত: ৬% আসনে বিনা টিউশন ফিতে পড়া (৩% মুক্তিযোদ্ধার সন্তান, ৩% প্রত্যন্ত অঞ্চলের মেধাবী দরিদ্র), নিজস্ব জমি ও স্থায়ী ক্যাম্পাস, নিরাপত্তা (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৯)',
      en: 'Conditions for the certificate: 6% of seats free of tuition (3% freedom fighters\' children, 3% poor meritorious students from remote areas), own land and permanent campus, safety (Private University Act s.9)',
    },
    plainExplanation: {
      bn: 'সাময়িক অনুমতিপ্রাপ্ত বিশ্ববিদ্যালয়কে সনদপত্রের জন্য যা পূরণ করতে হবে: ঢাকা ও চট্টগ্রাম মেট্রোপলিটন এলাকায় অন্তত ১ একর, অন্যত্র ২ একর নিষ্কণ্টক জমি; সেই জমিতে অনুমোদিত নকশায় স্থায়ী ক্যাম্পাস; প্রতি শিক্ষাবর্ষে ভর্তি হওয়া পূর্ণকালীন শিক্ষার্থীর অন্তত ৬% আসন সংরক্ষণ, যার ৩% মুক্তিযোদ্ধাদের সন্তান ও ৩% প্রত্যন্ত অনুন্নত অঞ্চলের মেধাবী কিন্তু দরিদ্র শিক্ষার্থী, যারা টিউশন ফি ও অন্যান্য ফি ছাড়া পড়বে, এবং তাদের তালিকা প্রতি বছর ইউজিসিতে জমা; ক্যাম্পাসে শিক্ষার্থীদের চলাফেরা, পড়াশোনা ও জীবনের নিরাপত্তা; বাজেটের নির্ধারিত অংশ গবেষণায় ব্যয়।',
      en: 'To get its certificate, a provisionally permitted university must have at least 1 acre of unencumbered land in the Dhaka and Chittagong metropolitan areas, or 2 acres elsewhere; build a permanent campus there to an approved plan; reserve at least 6% of the full-time students admitted each academic year, 3% for freedom fighters\' children and 3% for meritorious but poor students from remote, underdeveloped areas, who study without tuition and other fees, and file the list with the UGC each year; secure students\' movement, study and safety on campus; and spend a UGC-set share of its budget on research.',
    },
    caution: {
      bn: 'ধারাটি সনদপত্রের শর্ত হিসেবে লেখা; কোটার আবেদন পদ্ধতি প্রতিটি বিশ্ববিদ্যালয়ের নিজস্ব। শর্ত না মানলে ইউজিসিতে অভিযোগ করা যায় (ধারা ৪৮)।',
      en: 'The section is written as a condition of the certificate; how to apply for the quota is each university\'s own process. Non-compliance can be reported to the UGC (s.48).',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৯(৪): প্রতি বছর অন্তত ৬% আসন বিনা টিউশন ও অন্যান্য ফিতে: ৩% মুক্তিযোদ্ধার সন্তান, ৩% প্রত্যন্ত অঞ্চলের মেধাবী দরিদ্র; তালিকা ইউজিসিতে।',
      coreRuleEn: "Private University Act s.9(4): at least 6% of seats each year free of tuition and other fees: 3% freedom fighters' children, 3% poor meritorious students from remote areas; list filed with the UGC.",
      appliesWhen: 'বেসরকারি বিশ্ববিদ্যালয়ে মুক্তিযোদ্ধা কোটা বা দরিদ্র শিক্ষার্থীর ফ্রি পড়ার সুযোগ জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি বিশ্ববিদ্যালয়ের ভর্তি কোটা।',
      forum: 'সংশ্লিষ্ট বিশ্ববিদ্যালয়; বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি)',
    },
    keywords: ['private university tuition waiver freedom fighter', 'মুক্তিযোদ্ধা কোটা বেসরকারি বিশ্ববিদ্যালয়', 'দরিদ্র মেধাবী ফ্রি পড়া', 'tuition waiver 6 percent', 'private university own campus land'],
    relatedProvisions: ['private-univ-2010-48', 'private-univ-2010-42'],
  }),
  P({
    id: 'private-univ-2010-13',
    actId: PU,
    url: sec(1057, 40794),
    sectionNumber: 'Section 13',
    phrases: ['অনুমোদিত ক্যাম্পাস সীমিত রাখিতে হইবে', 'কোন ক্যাম্পাস বা শাখা স্থাপন ও পরিচালনা করা যাইবে না', '৯০ (নববই) দিনের মধ্যে'],
    primaryCategory: 'rights',
    categories: ['rights', 'consumer'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'বেসরকারী বিশ্ববিদ্যালয় শুধু অনুমোদিত ক্যাম্পাসে চলবে; অন্য কোথাও শাখা বা আউটার ক্যাম্পাস নিষেধ (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ১৩)',
      en: 'A private university runs only on its approved campus; no branch or outer campus anywhere else (Private University Act s.13)',
    },
    plainExplanation: {
      bn: 'সাময়িক অনুমতিপত্র বা সনদপত্রে কোন শহর বা স্থানে অনুমোদিত ক্যাম্পাস থাকবে তা নির্দিষ্ট থাকে। বিশ্ববিদ্যালয়কে সেই স্থানেই সীমিত থাকতে হবে; অন্য কোথাও কোনো কার্যক্রম, ক্যাম্পাস বা শাখা চালানো যাবে না। অনুমোদিত ক্যাম্পাসে নতুন অনুষদ, বিভাগ বা ইনস্টিটিউট খুলতে ইউজিসির কাছে আবেদন করতে হয়; ইউজিসি ৯০ দিনের মধ্যে সিদ্ধান্ত দেবে, আর সংক্ষুব্ধ পক্ষ ৩০ দিনের মধ্যে চ্যান্সেলরের কাছে আপিল করতে পারে।',
      en: 'The provisional permission or certificate names the town or place of the approved campus. The university must stay there; it may run no activity, campus or branch anywhere else. To open a new faculty, department or institute on the approved campus it applies to the UGC, which decides within 90 days; an aggrieved party can appeal to the Chancellor within 30 days.',
    },
    caution: {
      bn: 'আউটার ক্যাম্পাসে পড়লে সনদের স্বীকৃতি নিয়ে ঝুঁকি থাকে; ভর্তির আগে ইউজিসির ওয়েবসাইটে অনুমোদিত ক্যাম্পাসের ঠিকানা মিলিয়ে নিন। ধারা ১৩(২) লঙ্ঘন ধারা ৪৯-এ অপরাধ।',
      en: 'Studying at an outer campus puts recognition of the degree at risk; check the approved campus address with the UGC before admission. Breaching s.13(2) is an offence under s.49.',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ১৩(২): শুধু অনুমোদিত ক্যাম্পাস; অন্য কোথাও শাখা বা আউটার ক্যাম্পাস চালানো নিষিদ্ধ।',
      coreRuleEn: 'Private University Act s.13(2): only the approved campus; no branch or outer campus elsewhere.',
      appliesWhen: 'আউটার ক্যাম্পাস বা শাখা ক্যাম্পাসে ভর্তি বৈধ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'অনুমোদিত ক্যাম্পাসের মধ্যে নতুন ভবন।',
      forum: 'বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি); চ্যান্সেলর (আপিল)',
    },
    keywords: ['outer campus private university legal', 'আউটার ক্যাম্পাস বৈধ', 'শাখা ক্যাম্পাসে ভর্তি', 'branch campus illegal ugc', 'outer campus certificate valid'],
    relatedProvisions: ['private-univ-2010-3', 'private-univ-2010-49'],
  }),
  P({
    id: 'private-univ-2010-35',
    actId: PU,
    url: sec(1057, 40816),
    sectionNumber: 'Section 35',
    phrases: ['বিশ্ববিদ্যালয় মঞ্জুরী কমিশনের লিখিত অনুমোদন গ্রহণ করিবে', 'এক-তৃতীয়াংশের বেশী হইবে না'],
    primaryCategory: 'rights',
    categories: ['rights', 'consumer'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'বেসরকারী বিশ্ববিদ্যালয়ের প্রতিটি প্রোগ্রাম ও শিক্ষাক্রমে ইউজিসির লিখিত অনুমোদন লাগে (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৩৫)',
      en: 'Every programme and curriculum of a private university needs the UGC\'s written approval (Private University Act s.35)',
    },
    plainExplanation: {
      bn: 'প্রত্যেক বেসরকারী বিশ্ববিদ্যালয়কে শিক্ষা কার্যক্রম ও শিক্ষাক্রমের জন্য ইউজিসির লিখিত অনুমোদন নিতে হবে; অন্য আইনে কোনো সংস্থার অনুমোদন বাধ্যতামূলক হলে তাও নিতে হবে। খণ্ডকালীন শিক্ষক পূর্ণকালীন শিক্ষকের এক-তৃতীয়াংশের বেশি হবে না। ইউজিসি আবেদন ৯০ দিনে নিষ্পত্তি করবে; প্রত্যাখ্যানে ৩০ দিনের মধ্যে চ্যান্সেলরের কাছে আপিল। বিশ্ববিদ্যালয়ে অচলাবস্থা হলে শিক্ষার্থীদের স্বার্থে চ্যান্সেলর ইউজিসি ও শিক্ষা মন্ত্রণালয়ের সুপারিশে আদেশ দিতে পারেন।',
      en: 'Every private university must obtain the UGC\'s written approval for its academic plans and curricula, and any other body\'s approval another law requires. Part-time teachers may not exceed one third of the full-time teachers. The UGC decides applications within 90 days; on refusal, appeal to the Chancellor within 30 days. If the university falls into deadlock, the Chancellor, on the UGC\'s and Education Ministry\'s recommendation, can give orders to keep teaching going for students.',
    },
    caution: {
      bn: 'অননুমোদিত প্রোগ্রামে পড়লে সনদের স্বীকৃতি ঝুঁকিতে থাকে; ধারা ৩৫(১) লঙ্ঘন ধারা ৪৯-এ অপরাধ। পেশাগত ডিগ্রিতে (যেমন প্রকৌশল, আইন, ফার্মেসি) পেশাগত সংস্থার অনুমোদনও লাগতে পারে।',
      en: 'An unapproved programme puts recognition of the degree at risk; breaching s.35(1) is an offence under s.49. Professional degrees (engineering, law, pharmacy) may also need the professional body\'s approval.',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৩৫(১): প্রতিটি প্রোগ্রাম ও শিক্ষাক্রমে ইউজিসির লিখিত অনুমোদন বাধ্যতামূলক।',
      coreRuleEn: "Private University Act s.35(1): every programme and curriculum needs the UGC's written approval.",
      appliesWhen: 'বেসরকারি বিশ্ববিদ্যালয়ের কোনো প্রোগ্রাম অনুমোদিত কি না, বা অননুমোদিত প্রোগ্রামে পড়লে কী হবে জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি বিশ্ববিদ্যালয়ের প্রোগ্রাম।',
      forum: 'বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি); চ্যান্সেলর (আপিল)',
    },
    keywords: ['unapproved program private university', 'অননুমোদিত প্রোগ্রাম', 'ugc approved program check', 'প্রোগ্রাম অনুমোদন ইউজিসি'],
    relatedProvisions: ['private-univ-2010-48', 'private-univ-2010-49'],
  }),
  P({
    id: 'private-univ-2010-40',
    actId: PU,
    url: sec(1057, 40821),
    sectionNumber: 'Section 40',
    phrases: ['রেজিস্ট্রেশন নম্বর প্রদান করিতে হইবে', 'সনদপত্র ও মার্কশিটে উল্লেখ করিতে হইবে'],
    primaryCategory: 'rights',
    categories: ['rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'ভর্তির সময় প্রত্যেক শিক্ষার্থীর রেজিস্ট্রেশন নম্বর; তা সনদপত্র ও মার্কশিটে লিখতে হবে ও তথ্য সংরক্ষণ করতে হবে (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪০)',
      en: 'Every student gets a registration number on admission, which must appear on certificates and mark sheets, with records kept (Private University Act s.40)',
    },
    plainExplanation: {
      bn: 'ভর্তির সময় প্রত্যেক শিক্ষার্থীর নাম রেজিস্ট্রেশন করে একটি রেজিস্ট্রেশন নম্বর দিতে হবে, যা কোর্স শেষ না হওয়া পর্যন্ত বহাল থাকবে। বিশ্ববিদ্যালয়ের দেওয়া সনদপত্র ও মার্কশিটে এই নম্বর উল্লেখ করতে হবে এবং সংশ্লিষ্ট সব তথ্য ভবিষ্যতের জন্য সংরক্ষণ করতে হবে।',
      en: 'On admission every student must be registered and given a registration number, valid until the course ends. The number must appear on the certificates and mark sheets the university issues, and all related records must be kept for the future.',
    },
    caution: {
      bn: 'আইনে সনদ বা ট্রান্সক্রিপ্ট দেওয়ার সময়সীমা বা ফি নির্দিষ্ট নেই; তা বিশ্ববিদ্যালয়-সংবিধিতে থাকে। সনদ আটকে রাখলে ইউজিসিতে অভিযোগ করা যায় (ধারা ৪৮)।',
      en: 'The Act sets no time limit or fee for issuing a certificate or transcript; the university\'s statutes do. A withheld certificate can be reported to the UGC (s.48).',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪০: ভর্তিতে রেজিস্ট্রেশন নম্বর; সনদ ও মার্কশিটে তা উল্লেখ ও তথ্য সংরক্ষণ বাধ্যতামূলক।',
      coreRuleEn: 'Private University Act s.40: a registration number on admission, shown on certificates and mark sheets, with records kept.',
      appliesWhen: 'বেসরকারি বিশ্ববিদ্যালয়ের সনদ, মার্কশিট বা রেকর্ড সংক্রান্ত প্রশ্নে।',
      doesNotApplyWhen: 'শিক্ষা বোর্ডের সনদ।',
      forum: 'সংশ্লিষ্ট বিশ্ববিদ্যালয়; বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি)',
    },
    keywords: ['private university registration number certificate', 'transcript withheld private university', 'সনদ আটকে রাখা', 'মার্কশিট রেজিস্ট্রেশন নম্বর'],
    relatedProvisions: ['private-univ-2010-48', 'private-univ-2010-46'],
  }),
  P({
    id: 'private-univ-2010-42',
    actId: PU,
    url: sec(1057, 40823),
    sectionNumber: 'Section 42',
    phrases: ['আর্থ-সামাজিক অবস্থার মানদন্ডে সামঞ্জস্যপূর্ণ একটি শিক্ষার্থী ফি কাঠামো', 'কমিশন অবহিত হওয়ার পর প্রয়োজনে পরামর্শ প্রদান করিতে পারিবে'],
    primaryCategory: 'consumer',
    categories: ['consumer', 'rights'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'বেসরকারী বিশ্ববিদ্যালয় দেশের আর্থ-সামাজিক অবস্থার সঙ্গে সামঞ্জস্যপূর্ণ ফি কাঠামো করে ইউজিসিকে জানাবে; ইউজিসি পরামর্শ দিতে পারে (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪২)',
      en: 'A private university sets a fee structure in line with the country\'s socio-economic conditions and informs the UGC, which may advise (Private University Act s.42)',
    },
    plainExplanation: {
      bn: 'প্রত্যেক বেসরকারী বিশ্ববিদ্যালয় নিজের ব্যয় নির্বাহের জন্য দেশের আর্থ-সামাজিক অবস্থার মানদণ্ডে সামঞ্জস্যপূর্ণ একটি শিক্ষার্থী ফি কাঠামো তৈরি করে ইউজিসিকে জানাবে। ইউজিসি জানার পর প্রয়োজনে পরামর্শ দিতে পারে।',
      en: 'Each private university prepares a student fee structure, consistent with the country\'s socio-economic conditions, to meet its costs, and informs the UGC. Once informed, the UGC may advise if needed.',
    },
    caution: {
      bn: 'আইন ফির কোনো সর্বোচ্চ সীমা বা বৃদ্ধির হার ঠিক করে না, এবং ইউজিসির ভূমিকা "পরামর্শ"। হঠাৎ ফি বৃদ্ধি বা ঘোষিত কাঠামোর বাইরে টাকা চাইলে লিখিত প্রমাণসহ ইউজিসিতে অভিযোগ করা যায় (ধারা ৪৮); ফলাফল নিশ্চিত নয়।',
      en: 'The Act sets no fee cap or limit on increases, and the UGC\'s role is to "advise". A sudden increase, or a charge outside the announced structure, can be reported to the UGC with written proof (s.48); the outcome is not guaranteed.',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪২: ফি কাঠামো বিশ্ববিদ্যালয় নিজে করে ইউজিসিকে জানায়; ইউজিসি শুধু পরামর্শ দিতে পারে; আইনে ফির সীমা নেই।',
      coreRuleEn: 'Private University Act s.42: the university sets its own fee structure and informs the UGC, which may only advise; the Act sets no cap.',
      appliesWhen: 'বেসরকারি বিশ্ববিদ্যালয় সেমিস্টার ফি বাড়ালে বা অতিরিক্ত টাকা চাইলে আইনে কী আছে জানতে চাইলে।',
      doesNotApplyWhen: 'সরকারি বিশ্ববিদ্যালয়ের ফি; স্কুল-কলেজের ফি।',
      forum: 'সংশ্লিষ্ট বিশ্ববিদ্যালয়; বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি)',
    },
    keywords: ['private university fee increase complaint', 'সেমিস্টার ফি বাড়ালে', 'বেসরকারি বিশ্ববিদ্যালয়ের ফি', 'extra money certificate private university', 'ugc fee structure'],
    relatedProvisions: ['private-univ-2010-48', 'private-univ-2010-46'],
  }),
  P({
    id: 'private-univ-2010-46',
    actId: PU,
    url: sec(1057, 40827),
    sectionNumber: 'Section 46',
    phrases: ['শিক্ষা জীবন বিপন্ন বা ক্ষতিগ্রস্ত হইয়াছে', 'উপযুক্ত ক্ষতিপূরণ প্রদান করিবে', 'যে কোন বেসরকারী বিশ্ববিদ্যালয় পরিদর্শন করিতে পারিবে'],
    primaryCategory: 'rights',
    categories: ['rights', 'consumer'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'সরকার বা ইউজিসির পরিদর্শন ও নির্দেশ; ব্যবস্থাপনার ত্রুটিতে শিক্ষার্থীর শিক্ষাজীবন ক্ষতিগ্রস্ত হলে ইউজিসির নির্দেশে ক্ষতিপূরণ (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪৬)',
      en: 'Inspection and directions by the Government or UGC; compensation on UGC direction when management fault harms a student\'s studies (Private University Act s.46)',
    },
    plainExplanation: {
      bn: 'সরকার বা ইউজিসি যেকোনো বেসরকারী বিশ্ববিদ্যালয় পরিদর্শন করে অবকাঠামো ও শিক্ষার মান উন্নয়নে নির্দেশ দিতে পারে, এবং যেকোনো প্রতিবেদন বা তথ্য চাইতে পারে; বিশ্ববিদ্যালয় তা মানতে বাধ্য। শিক্ষক বা কর্মচারীর অভিযোগে বা পরিদর্শনে ব্যবস্থাপনাগত ত্রুটি বা গাফিলতিতে কোনো শিক্ষার্থীর শিক্ষাজীবন বিপন্ন বা ক্ষতিগ্রস্ত হয়েছে প্রমাণিত হলে, ইউজিসির নির্দেশে বিশ্ববিদ্যালয় সেই শিক্ষার্থীকে উপযুক্ত ক্ষতিপূরণ দেবে।',
      en: 'The Government or the UGC can inspect any private university and direct improvements to its infrastructure and teaching, and can call for any report or information; the university must comply. If, on a complaint by a teacher or employee or on inspection, management fault or negligence is proved to have endangered or harmed a student\'s academic life, the university must, on the UGC\'s direction, pay the student suitable compensation.',
    },
    caution: {
      bn: 'ধারার ভাষায় অভিযোগ আসে শিক্ষক বা কর্মচারী থেকে অথবা পরিদর্শনে; শিক্ষার্থীর নিজের অভিযোগের পথ ধারা ৪৮ (সংক্ষুব্ধ ব্যক্তির আবেদনে তদন্ত)। ক্ষতিপূরণের পরিমাণ আইনে নির্দিষ্ট নেই।',
      en: 'In this section the complaint comes from a teacher or employee or from an inspection; a student\'s own route is s.48 (inquiry on an aggrieved person\'s application). The amount of compensation is not fixed in the Act.',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪৬: সরকার বা ইউজিসি পরিদর্শন ও নির্দেশ দিতে পারে; ব্যবস্থাপনার ত্রুটিতে শিক্ষার্থীর ক্ষতি প্রমাণিত হলে ইউজিসির নির্দেশে ক্ষতিপূরণ।',
      coreRuleEn: "Private University Act s.46: the Government or UGC can inspect and direct; proven management fault harming a student leads to compensation on the UGC's direction.",
      appliesWhen: 'বিশ্ববিদ্যালয়ের গাফিলতিতে সেমিস্টার নষ্ট বা সনদ আটকে শিক্ষাজীবন ক্ষতিগ্রস্ত হলে।',
      doesNotApplyWhen: 'শিক্ষার্থীর নিজের অসদাচরণে শাস্তি।',
      forum: 'বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি); শিক্ষা মন্ত্রণালয়',
    },
    keywords: ['ugc compensation student private university', 'শিক্ষাজীবন ক্ষতিগ্রস্ত ক্ষতিপূরণ', 'ugc inspection private university', 'সেমিস্টার নষ্ট বিশ্ববিদ্যালয়'],
    relatedProvisions: ['private-univ-2010-48', 'private-univ-2010-42'],
  }),
  P({
    id: 'private-univ-2010-48',
    actId: PU,
    url: sec(1057, 40829),
    sectionNumber: 'Section 48',
    phrases: ['কোন সংক্ষুব্ধ ব্যক্তির আবেদনক্রমে', 'অনধিক ৬০ (ষাট) দিনের মধ্যে তদন্ত কাজ সম্পন্ন করিয়া', 'সনদপত্র বাতিলের আদেশ প্রদান করিবে'],
    primaryCategory: 'rights',
    categories: ['rights', 'consumer'],
    applicableScope: 'administrative_complaint',
    title: {
      bn: 'অনিয়ম, দুর্নীতি বা আইন লঙ্ঘনে সংক্ষুব্ধ ব্যক্তির আবেদনে ইউজিসির তদন্ত (৬০ দিনে), বিচারপতির পুনঃতদন্ত, সনদপত্র বাতিল ও শিক্ষার্থীর ক্ষতিপূরণ (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪৮)',
      en: 'UGC inquiry (within 60 days) on an aggrieved person\'s application for irregularity, corruption or breach of the Act; re-inquiry by a judge, cancellation and compensation to students (Private University Act s.48)',
    },
    plainExplanation: {
      bn: 'বেসরকারী বিশ্ববিদ্যালয়ের পরিচালনা, একাডেমিক বা আর্থিক ব্যবস্থাপনায় অনিয়ম বা দুর্নীতির অভিযোগ উঠলে, অথবা ধারা ৩, ৬, ৯, ১২, ১৩, ৩৫, ৩৯, ৪৪, ৪৫, ৪৬ বা আইনের অন্য বিধান লঙ্ঘিত হয়েছে মনে হলে, ইউজিসি নিজে থেকে বা কোনো সংক্ষুব্ধ ব্যক্তির আবেদনে তদন্ত করতে পারে। সংক্ষুব্ধ ব্যক্তির আবেদনে তদন্ত হলে ইউজিসি আবেদন পাওয়ার ৬০ দিনের মধ্যে তদন্ত শেষ করে সরকারের কাছে প্রতিবেদন দেবে। প্রাথমিক সত্যতা পেলে সরকার সুপ্রিম কোর্টের একজন (বর্তমান বা সাবেক) বিচারপতিকে দিয়ে পুনঃতদন্ত করাবে; অভিযোগ প্রমাণিত হলে শুনানির সুযোগ দিয়ে সনদপত্র বাতিল করবে (বিশ্ববিদ্যালয় ৩০ দিনে চ্যান্সেলরের কাছে আপিল করতে পারে)। বাতিলের ফলে শিক্ষার্থীর শিক্ষাজীবন ক্ষতিগ্রস্ত প্রমাণিত হলে ইউজিসির নির্দেশে বিশ্ববিদ্যালয় ক্ষতিপূরণ দেবে।',
      en: 'If irregularity or corruption is alleged in a private university\'s overall management or its academic or financial management, or a breach of ss.3, 6, 9, 12, 13, 35, 39, 44, 45, 46 or another provision appears, the UGC can inquire on its own or on an aggrieved person\'s application. On such an application the UGC must finish the inquiry and report to the Government within 60 days of receiving it. If the allegation is prima facie true, the Government has a sitting or former Supreme Court judge re-inquire; if it is proved, it cancels the certificate after a reasonable hearing (the university may appeal to the Chancellor within 30 days). If students\' studies are proved to be harmed by the cancellation, the university pays compensation on the UGC\'s direction.',
    },
    caution: {
      bn: 'আইনে আবেদনের ফরম বা ফি নির্দিষ্ট নেই; লিখিত আবেদন, প্রমাণের কপি ও প্রাপ্তিস্বীকার রাখুন। ইউজিসির নিজস্ব অভিযোগ ব্যবস্থার বিবরণ যাচাই করা হয়নি।',
      en: 'The Act prescribes no form or fee for the application; apply in writing, attach copies of proof, and keep the receipt. The UGC\'s own complaint channel has not been verified.',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪৮: সংক্ষুব্ধ ব্যক্তির আবেদনে ইউজিসি অনিয়ম বা আইন লঙ্ঘনের তদন্ত ৬০ দিনে শেষ করে সরকারকে প্রতিবেদন দেয়; প্রমাণিত হলে সনদপত্র বাতিল ও শিক্ষার্থীর ক্ষতিপূরণ।',
      coreRuleEn: "Private University Act s.48: on an aggrieved person's application the UGC inquires into irregularity or breach and reports to the Government within 60 days; if proved, cancellation and compensation to students.",
      appliesWhen: 'বেসরকারি বিশ্ববিদ্যালয় অতিরিক্ত ফি নিলে, সনদ বা ট্রান্সক্রিপ্ট আটকে রাখলে, অননুমোদিত প্রোগ্রাম বা ক্যাম্পাস চালালে ইউজিসিতে অভিযোগ করতে চাইলে।',
      doesNotApplyWhen: 'সরকারি বিশ্ববিদ্যালয়; শিক্ষার্থীর বিরুদ্ধে শৃঙ্খলা ব্যবস্থা।',
      forum: 'বিশ্ববিদ্যালয় মঞ্জুরী কমিশন (ইউজিসি)',
    },
    keywords: [
      'complaint to ugc private university',
      'ইউজিসিতে অভিযোগ',
      'ugc te complain',
      'বেসরকারি বিশ্ববিদ্যালয়ের বিরুদ্ধে অভিযোগ',
      'certificate withheld private university ugc',
      'private university irregularity inquiry',
    ],
    relatedProvisions: ['private-univ-2010-46', 'private-univ-2010-49', 'private-univ-2010-42'],
  }),
  P({
    id: 'private-univ-2010-49',
    actId: PU,
    url: sec(1057, 40830),
    sectionNumber: 'Section 49',
    phrases: ['অনূর্ধ্ব ৫ (পাঁচ) বৎসর কারাদন্ড অথবা ১০ (দশ) লক্ষ টাকা পর্যন্ত অর্থ দণ্ড', 'লিখিত অভিযোগ ব্যতীত'],
    primaryCategory: 'rights',
    categories: ['rights', 'threats'],
    applicableScope: 'criminal_offense',
    title: {
      bn: 'অনুমতি ছাড়া বিশ্ববিদ্যালয় বা আউটার ক্যাম্পাস চালানো, অননুমোদিত প্রোগ্রাম ইত্যাদি লঙ্ঘন অপরাধ: অনূর্ধ্ব ৫ বছর বা ১০ লক্ষ টাকা পর্যন্ত জরিমানা (বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪৯)',
      en: 'Running a university or outer campus without permission, unapproved programmes and other breaches are offences: up to 5 years or fine up to 10 lakh taka (Private University Act s.49)',
    },
    plainExplanation: {
      bn: 'ধারা ৩(২), ৩(৩), ৬(৯), ৬(১০), ১২, ১৩(২), ৩৫(১), ৩৯, ৪৪(৫), ৪৪(৬), ৪৪(৭), ৪৫(২), ৪৬(২), ৪৬(৩), ৪৬(৬) বা ৪৭ লঙ্ঘন করলে তা অপরাধ, এবং শাস্তি অনূর্ধ্ব পাঁচ বছর কারাদণ্ড, বা দশ লক্ষ টাকা পর্যন্ত অর্থদণ্ড, বা উভয়। তবে সরকার বা সরকারের ক্ষমতাপ্রাপ্ত কর্মকর্তার লিখিত অভিযোগ ছাড়া আদালত এই অপরাধ বিচারের জন্য নেবে না।',
      en: 'Breaching ss.3(2), 3(3), 6(9), 6(10), 12, 13(2), 35(1), 39, 44(5), 44(6), 44(7), 45(2), 46(2), 46(3), 46(6) or 47 is an offence punishable with up to five years\' imprisonment, or a fine of up to ten lakh taka, or both. But no court takes the offence except on the written complaint of the Government or an officer it empowers.',
    },
    caution: {
      bn: 'শিক্ষার্থী নিজে সরাসরি এই ধারায় মামলা করতে পারেন না; ইউজিসি বা শিক্ষা মন্ত্রণালয়কে জানাতে হয়।',
      en: 'A student cannot bring this case directly; the UGC or the Education Ministry has to be told.',
    },
    modelDigest: {
      coreRuleBn: 'বেসরকারী বিশ্ববিদ্যালয় আইন ধারা ৪৯: অনুমতিহীন বিশ্ববিদ্যালয়, আউটার ক্যাম্পাস, অননুমোদিত প্রোগ্রাম ইত্যাদিতে অনূর্ধ্ব ৫ বছর বা ১০ লক্ষ টাকা বা উভয়; মামলা শুধু সরকারের লিখিত অভিযোগে।',
      coreRuleEn: "Private University Act s.49: unpermitted university, outer campus, unapproved programme etc.: up to 5 years or 10 lakh taka or both; prosecution only on the Government's written complaint.",
      appliesWhen: 'অনুমোদনহীন বিশ্ববিদ্যালয় বা আউটার ক্যাম্পাস চালানোর শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'ফি বিরোধ (ধারা ৪২, ৪৮)।',
      forum: 'আদালত (সরকার বা ক্ষমতাপ্রাপ্ত কর্মকর্তার লিখিত অভিযোগে)',
    },
    keywords: ['illegal private university punishment', 'আউটার ক্যাম্পাস শাস্তি', 'অনুমোদনহীন বিশ্ববিদ্যালয় অপরাধ', 'private university act offence'],
    relatedProvisions: ['private-univ-2010-3', 'private-univ-2010-13', 'private-univ-2010-35'],
  }),
];

const provisionsNew = [];
for (const s of specs) {
  const page = await getSection(s.url);
  for (const ph of s.phrases) {
    if (!page.text.normalize('NFC').includes(ph.normalize('NFC'))) throw new Error(`${s.id}: phrase not on the official page: ${ph}`);
  }
  provisionsNew.push({
    id: s.id,
    actId: s.actId,
    sectionNumber: s.sectionNumber,
    primaryCategory: s.primaryCategory,
    categories: s.categories,
    applicableScope: s.applicableScope,
    title: s.title,
    originalText: page.text,
    originalLanguage: /[\u0980-\u09FF]/.test(page.text) ? 'bn' : 'en',
    plainExplanation: s.plainExplanation,
    caution: s.caution,
    modelDigest: s.modelDigest,
    sourceUrl: s.url,
    retrievalDate: RETRIEVED,
    ...(s.effectiveDate ? { effectiveDate: s.effectiveDate } : {}),
    legalStatus: 'active',
    reviewStatus: 'auto_checked',
    keywords: s.keywords,
    relatedProvisions: s.relatedProvisions,
  });
}

// ------------------------------------------------------------------------------------------- procedure
const numbered = (steps) => steps.map((st, i) => ({ order: i + 1, ...st }));
const procedure = {
  id: 'proc_private_university_complaint',
  lifeStage: 'education',
  topic: 'private_universities',
  title: {
    bn: 'বেসরকারী বিশ্ববিদ্যালয়ের বিরুদ্ধে অভিযোগ: অতিরিক্ত ফি, সনদ আটকে রাখা, অননুমোদিত প্রোগ্রাম বা ক্যাম্পাস (ইউজিসির তদন্ত)',
    en: 'Complaining about a private university: extra fees, withheld certificates, unapproved programmes or campuses (UGC inquiry)',
  },
  legalBasis: [
    'private-univ-2010-48',
    'private-univ-2010-46',
    'private-univ-2010-3',
    'private-univ-2010-13',
    'private-univ-2010-35',
    'private-univ-2010-42',
    'private-univ-2010-9',
    'private-univ-2010-40',
    'private-univ-2010-49',
  ],
  office: 'office_type_university_grants_commission',
  online: null,
  documents: [],
  fees: [],
  timeLimit: {
    bn: 'সংক্ষুব্ধ ব্যক্তির আবেদনে ইউজিসি আবেদন পাওয়ার অনধিক ৬০ দিনের মধ্যে তদন্ত শেষ করে সরকারের কাছে প্রতিবেদন দেবে (ধারা ৪৮(২))। শিক্ষার্থীর আবেদনের কোনো সময়সীমা আইনে নেই।',
    en: "On an aggrieved person's application, the UGC must finish its inquiry and report to the Government within 60 days of receiving it (s.48(2)). The Act sets no deadline for the student's own application.",
    sourceId: 'private-univ-2010-48',
  },
  steps: numbered([
    {
      bn: 'বিশ্ববিদ্যালয়টি সরকারের সাময়িক অনুমতিপত্র বা সনদপত্রপ্রাপ্ত কি না দেখুন; অনুমতি ছাড়া বিশ্ববিদ্যালয় বা বিদেশী ডিগ্রি কোর্স চালানো এবং অননুমোদিত ক্যাম্পাসের বিজ্ঞাপন নিষিদ্ধ।',
      en: "Check that the university holds the Government's provisional permission or certificate; running one, or a foreign degree course, without it, and advertising unapproved campuses, are banned.",
      sourceId: 'private-univ-2010-3',
    },
    {
      bn: 'আপনার ক্যাম্পাস অনুমোদিত ক্যাম্পাস কি না দেখুন: বিশ্ববিদ্যালয় শুধু অনুমতিপত্র বা সনদপত্রে লেখা শহর বা স্থানে চলতে পারে; অন্য কোথাও শাখা বা আউটার ক্যাম্পাস নিষিদ্ধ।',
      en: 'Check that your campus is the approved one: the university may run only in the town or place named in its permission or certificate; branches or outer campuses elsewhere are banned.',
      sourceId: 'private-univ-2010-13',
    },
    {
      bn: 'আপনার প্রোগ্রামে ইউজিসির লিখিত অনুমোদন আছে কি না দেখুন; প্রতিটি প্রোগ্রাম ও শিক্ষাক্রমে তা বাধ্যতামূলক।',
      en: "Check that your programme has the UGC's written approval; every programme and curriculum needs it.",
      sourceId: 'private-univ-2010-35',
    },
    {
      bn: 'ফি নিয়ে আপত্তি হলে জেনে রাখুন: আইন ফির সীমা ঠিক করে না; বিশ্ববিদ্যালয় আর্থ-সামাজিক অবস্থার সঙ্গে সামঞ্জস্যপূর্ণ ফি কাঠামো করে ইউজিসিকে জানায়, আর ইউজিসি পরামর্শ দিতে পারে। ঘোষিত কাঠামো ও রসিদ সংগ্রহ করে রাখুন।',
      en: 'On fees, know that the Act sets no cap: the university sets a fee structure in line with socio-economic conditions and informs the UGC, which may advise. Keep the announced fee structure and your receipts.',
      sourceId: 'private-univ-2010-42',
    },
    {
      bn: 'মুক্তিযোদ্ধার সন্তান বা প্রত্যন্ত অঞ্চলের মেধাবী দরিদ্র শিক্ষার্থী হলে: প্রতি বছর অন্তত ৬% আসন (৩% + ৩%) টিউশন ফি ও অন্যান্য ফি ছাড়া পড়ার জন্য সংরক্ষিত থাকার কথা।',
      en: "If you are a freedom fighter's child or a poor meritorious student from a remote area: at least 6% of seats each year (3% + 3%) should be reserved to study without tuition and other fees.",
      sourceId: 'private-univ-2010-9',
    },
    {
      bn: 'সনদ বা মার্কশিটে আপনার রেজিস্ট্রেশন নম্বর থাকার কথা, আর বিশ্ববিদ্যালয়কে সব তথ্য সংরক্ষণ করতে হয়। সনদ দেওয়ার সময়সীমা ও ফি বিশ্ববিদ্যালয়-সংবিধিতে থাকে; আইনে নেই।',
      en: "Your certificate and mark sheet should carry your registration number, and the university must keep the records. Deadlines and fees for issuing a certificate are in the university's statutes, not the Act.",
      sourceId: 'private-univ-2010-40',
    },
    {
      bn: 'প্রথমে বিশ্ববিদ্যালয়ের রেজিস্ট্রার বা সংশ্লিষ্ট দপ্তরে লিখিত আবেদন দিন এবং গ্রহণের প্রমাণ (সিল ও তারিখসহ কপি বা ইমেইল) রাখুন।',
      en: "First apply in writing to the university's registrar or the office concerned, and keep proof of receipt (a stamped, dated copy or the email).",
      sourceId: null,
    },
    {
      bn: 'সমাধান না হলে সংক্ষুব্ধ ব্যক্তি হিসেবে বিশ্ববিদ্যালয় মঞ্জুরী কমিশনে (ইউজিসি) তদন্তের জন্য লিখিত আবেদন করুন; অনিয়ম, দুর্নীতি বা আইন লঙ্ঘনে ইউজিসি তদন্ত করতে পারে এবং আবেদনে তদন্ত হলে ৬০ দিনের মধ্যে শেষ করে সরকারকে প্রতিবেদন দেবে। ঘটনার বিবরণ, তারিখ, রসিদ ও চিঠির কপি দিন।',
      en: "If that fails, apply in writing to the University Grants Commission (UGC) as an aggrieved person for an inquiry; the UGC can inquire into irregularity, corruption or breach of the Act, and on an application must finish and report to the Government within 60 days. Give the facts, dates, receipts and copies of letters.",
      sourceId: 'private-univ-2010-48',
    },
    {
      bn: 'ব্যবস্থাপনার ত্রুটি বা গাফিলতিতে শিক্ষাজীবন বিপন্ন বা ক্ষতিগ্রস্ত হয়েছে প্রমাণিত হলে, ইউজিসির নির্দেশে বিশ্ববিদ্যালয় ক্ষতিপূরণ দেবে; সরকার বা ইউজিসি পরিদর্শন ও নির্দেশও দিতে পারে।',
      en: "If management fault or negligence is proved to have endangered or harmed your studies, the university must pay compensation on the UGC's direction; the Government or UGC can also inspect and give directions.",
      sourceId: 'private-univ-2010-46',
    },
    {
      bn: 'অভিযোগের প্রাথমিক সত্যতা পেলে সরকার একজন বিচারপতিকে দিয়ে পুনঃতদন্ত করাবে; প্রমাণিত হলে শুনানি দিয়ে সনদপত্র বাতিল হতে পারে, এবং তাতে শিক্ষার্থী ক্ষতিগ্রস্ত হলে ক্ষতিপূরণ।',
      en: 'If the complaint is prima facie true, the Government has a judge re-inquire; if proved, the certificate can be cancelled after a hearing, with compensation to students harmed by it.',
      sourceId: 'private-univ-2010-48',
    },
    {
      bn: 'অনুমতিহীন বিশ্ববিদ্যালয়, আউটার ক্যাম্পাস বা অননুমোদিত প্রোগ্রাম চালানো অপরাধ (অনূর্ধ্ব ৫ বছর বা ১০ লক্ষ টাকা), তবে মামলা হয় শুধু সরকার বা ক্ষমতাপ্রাপ্ত কর্মকর্তার লিখিত অভিযোগে; তাই এসব বিষয় ইউজিসি বা শিক্ষা মন্ত্রণালয়কে জানান।',
      en: 'Running an unpermitted university, an outer campus or an unapproved programme is an offence (up to 5 years or 10 lakh taka), but a case lies only on the written complaint of the Government or an empowered officer; so report these to the UGC or the Education Ministry.',
      sourceId: 'private-univ-2010-49',
    },
  ]),
  ifRefused: {
    bn: 'ইউজিসি ৬০ দিনে তদন্ত শেষ না করলে ধারা ৪৮(২) উল্লেখ করে লিখিতভাবে আবার জানান এবং সব কপি রাখুন। সরকারি আইনি সহায়তা: ১৬৬৯৯।',
    en: 'If the UGC does not finish the inquiry within 60 days, write again citing s.48(2) and keep copies of everything. Free government legal aid: 16699.',
    sourceId: 'private-univ-2010-48',
  },
  draftType: null,
  sourceUrls: ['https://bdlaws.minlaw.gov.bd/act-1057.html'],
  retrievalDate: RETRIEVED,
  reviewStatus: 'auto_checked',
  blockedSources: [
    {
      item: "University Grants Commission of Bangladesh: its own complaint channel for students (form, address or portal)",
      url: 'https://ugc.gov.bd/',
      status: 'NOT VERIFIED — the home page builds its links with JavaScript and its HTML names no complaint page (checked 2026-12-22); the Act prescribes no form or fee',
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
const patch = {
  compulsory_primary_education: {
    actIds: [PE],
    provisionIds: ['primary-edu-1990-2', 'primary-edu-1990-3', 'primary-edu-1990-5', 'primary-edu-1990-6', 'constitution-17'],
    procedureIds: [],
    need: 'Partly done (2026-12-22): Primary Education (Compulsory) Act 1990 ss.2-7 (age 6-10, gazette-notified areas, ward committee, 200-taka fines) and Constitution art.17. Still open: which areas are notified (gazette), the Upazila Primary Education Office complaint route, offline topic.',
  },
  exam_malpractice: {
    actIds: [PX],
    provisionIds: ['public-exams-1980-3', 'public-exams-1980-4', 'public-exams-1980-6', 'public-exams-1980-9', 'public-exams-1980-14'],
    procedureIds: [],
    need: 'Partly done (2026-12-22): Public Examinations (Offences) Act 1980 ss.2-14 as amended by Act 100 of 2026 (16 July 2026; maximum in ss.4, 6, 8 lowered to five years). Still open: Board rules on expulsion and re-scrutiny, offline topic.',
  },
  private_universities: {
    actIds: [PU],
    provisionIds: ['private-univ-2010-3', 'private-univ-2010-9', 'private-univ-2010-13', 'private-univ-2010-42', 'private-univ-2010-48'],
    procedureIds: ['proc_private_university_complaint'],
    need: "Partly done (2026-12-22): Private University Act 2010 ss.3, 4, 9, 13, 35, 40, 42, 46, 48, 49; proc_private_university_complaint (UGC inquiry, 60 days). Not verified: the UGC's own complaint channel. Still open: offline topic.",
  },
};
let patched = 0;
for (const st of le.stages) {
  for (const t of st.topics) {
    const p = patch[t.id];
    if (!p) continue;
    t.actIds = [...new Set([...t.actIds, ...p.actIds])];
    t.provisionIds = [...new Set([...(t.provisionIds || []), ...p.provisionIds])];
    t.procedureIds = [...new Set([...t.procedureIds, ...p.procedureIds])];
    t.need = p.need;
    patched++;
  }
}
if (patched !== 3) throw new Error(`expected 3 life-event topics, patched ${patched}`);
write('lifeEvents.json', le);

console.log(`[wave3.1] ${acts.length} acts, ${provisionsNew.length} provisions, proc_private_university_complaint; 3 life-event topics patched`);
