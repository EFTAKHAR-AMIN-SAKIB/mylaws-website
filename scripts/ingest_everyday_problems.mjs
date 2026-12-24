/**
 * Everyday problems (2026-12-23): sections people's most common questions needed and the corpus lacked, plus
 * corrections of plain explanations that did not say what the official section says.
 *
 * Added, with the official text read from bdlaws section pages (scripts/bdlaws_section.mjs, cached in
 * .cache/bdlaws/) and checked against key phrases (all auto_checked):
 *   - acts.json        act_payment_settlement_2024, act_money_lenders_1940, act_hindu_separate_residence_1946
 *   - provisions.json  penal-182, -211, -268, -290, -294, -352, -403, -494, -495, -504; contract-72;
 *                      child-marriage-2; payment-settlement-11, -24; money-lenders-1940-30, -41; hindu-separate-1946-2, -3
 * Corrected (explanation only, official text unchanged; now auto_checked for human review):
 *   - real-estate-15   said "monthly rent"; the section gives a full refund with compensation, 15% if none is agreed
 *   - real-estate-17   said "refund with interest"; the section lets the developer keep 10%
 *   - mflo-8           pointed at section 9; the notice procedure is section 7
 *   - mflo-9           the section covers wives; a child's maintenance is a Family Court suit
 *   - premises-rent-14 the refund is ordered by the Rent Controller, on an application within six months
 *
 * Read and not added: the Hindu Law of Inheritance (Amendment) Act 1929 (Mitakshara families only, so it does not
 * answer a Bangladeshi Hindu daughter's question); Penal Code s.497 (adultery) is left to a lawyer's advice.
 *
 * Idempotent. Run: node scripts/ingest_everyday_problems.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { getSection } from './bdlaws_section.mjs';

const CORPUS = path.join(process.cwd(), 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v) => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + '\n', 'utf8');
const RETRIEVED = '2026-12-23';
const sec = (act, id) => `https://bdlaws.minlaw.gov.bd/act-${act}/section-${id}.html`;

const acts = [
  {
    id: 'act_payment_settlement_2024',
    name: { en: 'Payment and Settlement Systems Act, 2024', bn: 'পরিশোধ ও নিষ্পত্তি ব্যবস্থা আইন, ২০২৪' },
    actNumber: 'Act IX of 2024',
    year: 2024,
    categories: ['digital', 'consumer'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-1496.html',
    legalStatus: 'active',
    notes: {
      en: 'Banks, mobile financial services and other payment providers. In force from 31 December 2024 (ss.18(4) and 31 from 12 August 2024). Providers answer jointly for their staff and agents (s.11); an unauthorised, mistaken or fraudulent payment can be taken back from the recipient (s.24).',
      bn: 'ব্যাংক, মোবাইল আর্থিক সেবা ও অন্য পরিশোধ সেবাদানকারীদের আইন। ৩১ ডিসেম্বর ২০২৪ থেকে কার্যকর (ধারা ১৮(৪) ও ৩১ কার্যকর ১২ আগস্ট ২০২৪ থেকে)। প্রতিষ্ঠান তার কর্মচারী ও এজেন্টের কাজের জন্য যৌথভাবে দায়ী (ধারা ১১); অননুমোদিত, ভুল বা অসদুপায়ে যাওয়া টাকা প্রাপকের হিসাব থেকে ফেরত নেওয়া যায় (ধারা ২৪)।',
    },
  },
  {
    id: 'act_money_lenders_1940',
    name: { en: 'The Money-Lenders Act, 1940', bn: 'মহাজনি আইন, ১৯৪০' },
    actNumber: 'Act X of 1940',
    year: 1940,
    categories: ['consumer', 'rights'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-186.html',
    legalStatus: 'active',
    notes: {
      en: 'Private money-lending. Limits what a borrower can be made to pay (s.30) and punishes molesting a debtor (s.41). Bank loans, co-operative loans, commercial loans and some others are outside its definition of a loan (s.2(12)).',
      bn: 'ব্যক্তিগত সুদের কারবার। ঋণগ্রহীতার কাছ থেকে সর্বোচ্চ কত আদায় করা যায় (ধারা ৩০) এবং দেনাদারকে হয়রানির শাস্তি (ধারা ৪১)। ব্যাংক, সমবায় সমিতি ও ব্যবসায়িক ঋণসহ কিছু ঋণ এর সংজ্ঞার বাইরে (ধারা ২(১২))।',
    },
  },
  {
    id: 'act_hindu_separate_residence_1946',
    name: {
      en: "The Hindu Married Women's Right to Separate Residence and Maintenance Act, 1946",
      bn: 'হিন্দু বিবাহিত নারীর পৃথক বসবাস ও ভরণপোষণের অধিকার আইন, ১৯৪৬',
    },
    actNumber: 'Act XIX of 1946',
    year: 1946,
    categories: ['family'],
    officialUrl: 'https://bdlaws.minlaw.gov.bd/act-214.html',
    legalStatus: 'active',
    notes: {
      en: 'The grounds on which a Hindu wife can live apart and still be maintained by her husband (s.2), and how the court fixes the amount (s.3).',
      bn: 'কোন কোন কারণে হিন্দু স্ত্রী আলাদা থেকেও স্বামীর কাছ থেকে ভরণপোষণ পান (ধারা ২) এবং আদালত কীভাবে পরিমাণ ঠিক করে (ধারা ৩)।',
    },
  },
];

const PENAL = 'act_penal_code_1860';
const penal = (n, page, x) => ({
  id: `penal-${n}`, actId: PENAL, url: sec(11, page), sectionNumber: `Section ${n}`, effectiveDate: '1862-01-01',
  primaryCategory: 'threats', categories: ['threats'], applicableScope: 'criminal_offense', ...x,
});

const specs = [
  penal(182, 2935, {
    phrases: ['182.', 'any information which he knows or believes to be false', 'six months', 'one thousand taka'],
    categories: ['threats', 'rights'],
    title: { bn: 'সরকারি কর্মচারীকে মিথ্যা তথ্য দিয়ে অন্যের ক্ষতি করানো (দণ্ডবিধি ধারা ১৮২)', en: 'False information to a public servant to get another person harmed (Penal Code s.182)' },
    plainExplanation: {
      bn: 'কেউ মিথ্যা জেনেও পুলিশ বা অন্য সরকারি কর্মচারীকে এমন তথ্য দিলে, যাতে তিনি ক্ষমতা ব্যবহার করে কারও ক্ষতি বা হয়রানি করেন, তার ছয় মাস পর্যন্ত কারাদণ্ড, বা এক হাজার টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড হতে পারে।',
      en: 'Whoever gives the police or another public servant information they know to be false, so that official power is used to injure or annoy someone, faces up to six months in prison, a fine up to 1,000 taka, or both.',
    },
    caution: { bn: 'তথ্যটি মিথ্যা, এটা জেনেই দেওয়া হয়েছে, তা প্রমাণ করতে হয়।', en: 'It must be shown that the person knew or believed the information was false.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ১৮২: জেনেশুনে সরকারি কর্মচারীকে মিথ্যা তথ্য দিয়ে কারও ক্ষতি বা হয়রানি করালে ছয় মাস পর্যন্ত কারাদণ্ড বা এক হাজার টাকা পর্যন্ত অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Penal Code s.182: knowingly false information to a public servant to injure or annoy someone: up to six months, or fine up to 1,000 taka, or both.',
      appliesWhen: 'কেউ থানায় বা সরকারি দপ্তরে মিথ্যা অভিযোগ বা তথ্য দিয়ে হয়রানি করলে।',
      doesNotApplyWhen: 'সরল বিশ্বাসে দেওয়া তথ্য ভুল হলে; আদালতে মিথ্যা ফৌজদারি মামলা করলে ধারা ২১১।',
      forum: 'ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['false information to police', 'false gd against me', 'থানায় মিথ্যা অভিযোগ', 'মিথ্যা তথ্য দিয়ে হয়রানি', 'mittha gd'],
    relatedProvisions: ['penal-211', 'crpc-250'],
  }),
  penal(211, 2980, {
    phrases: ['211.', 'knowing that there is no just or lawful ground', 'two years', 'seven years'],
    categories: ['threats', 'rights'],
    title: { bn: 'ক্ষতি করার জন্য মিথ্যা মামলা বা অভিযোগের শাস্তি (দণ্ডবিধি ধারা ২১১)', en: 'False criminal case or charge made to injure someone (Penal Code s.211)' },
    plainExplanation: {
      bn: 'কোনো ন্যায্য কারণ নেই জেনেও কারও ক্ষতি করতে তার বিরুদ্ধে মিথ্যা ফৌজদারি মামলা বা অপরাধের অভিযোগ করলে দুই বছর পর্যন্ত কারাদণ্ড, বা অর্থদণ্ড, বা উভয় দণ্ড হতে পারে। মিথ্যা মামলাটি মৃত্যুদণ্ড, যাবজ্জীবন বা সাত বছর বা তার বেশি কারাদণ্ডের অপরাধের হলে শাস্তি সাত বছর পর্যন্ত কারাদণ্ড এবং অর্থদণ্ড।',
      en: 'Starting a false criminal case, or falsely charging someone with an offence, to injure them while knowing there is no just ground carries up to two years in prison, a fine, or both. If the false charge is of an offence punishable with death, life imprisonment or seven years or more, it is up to seven years and a fine.',
    },
    caution: { bn: 'আসামি খালাস পেলেই মামলাটি মিথ্যা প্রমাণ হয় না; বাদী জেনেশুনে মিথ্যা মামলা করেছেন, তা দেখাতে হয়।', en: 'An acquittal alone does not prove the case was false; it must be shown that the accuser knew there was no just ground.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ২১১: ক্ষতি করতে জেনেশুনে মিথ্যা ফৌজদারি মামলা বা অভিযোগ করলে দুই বছর পর্যন্ত, গুরুতর অপরাধের মিথ্যা মামলায় সাত বছর পর্যন্ত কারাদণ্ড।',
      coreRuleEn: 'Penal Code s.211: a knowingly false criminal case or charge made to injure: up to two years; up to seven years if the false charge is of a grave offence.',
      appliesWhen: 'কারও বিরুদ্ধে জেনেশুনে মিথ্যা ফৌজদারি মামলা হলে।',
      doesNotApplyWhen: 'নারী ও শিশু নির্যাতন দমন আইনে মিথ্যা মামলা (ঐ আইনের ধারা ১৭); দেওয়ানি মামলা।',
      forum: 'ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['false case punishment', 'someone filed a false case', 'মিথ্যা মামলা', 'মিথ্যা মামলার শাস্তি', 'mittha mamla', 'mithha mamla'],
    relatedProvisions: ['penal-182', 'crpc-250', 'nari-shishu-17'],
  }),
  penal(268, 3086, {
    phrases: ['268.', 'common injury, danger or annoyance'],
    primaryCategory: 'rights', categories: ['rights', 'threats'],
    title: { bn: 'গণ-উপদ্রব কী (দণ্ডবিধি ধারা ২৬৮)', en: 'What is a public nuisance (Penal Code s.268)' },
    plainExplanation: {
      bn: 'এমন কাজ বা বেআইনি অবহেলা, যা আশপাশের মানুষের বা জনসাধারণের ক্ষতি, বিপদ বা বিরক্তি ঘটায়, তা গণ-উপদ্রব। কাজটিতে কারও কিছু সুবিধা হলেও তা মাফ হয় না।',
      en: 'An act or illegal omission that causes common injury, danger or annoyance to the public or to people living nearby is a public nuisance. It is not excused because it brings someone some convenience or advantage.',
    },
    caution: { bn: 'শুধু একজনের ব্যক্তিগত বিরক্তি হলে এই ধারা নাও খাটতে পারে; আশপাশের আরও মানুষের অসুবিধা হচ্ছে, তা দেখানো দরকার।', en: 'One person’s private annoyance may not be enough; show that others nearby are affected too.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ২৬৮: আশপাশের মানুষ বা জনসাধারণের ক্ষতি, বিপদ বা বিরক্তি ঘটায় এমন কাজ গণ-উপদ্রব।',
      coreRuleEn: 'Penal Code s.268: an act causing common injury, danger or annoyance to the public or neighbours is a public nuisance.',
      appliesWhen: 'উচ্চ শব্দ, দুর্গন্ধ, ধোঁয়া বা ময়লায় আশপাশের মানুষ অতিষ্ঠ হলে।',
      doesNotApplyWhen: 'দুই ব্যক্তির মধ্যে ব্যক্তিগত বিরোধ।',
      forum: 'ম্যাজিস্ট্রেট আদালত / নির্বাহী ম্যাজিস্ট্রেট',
    },
    keywords: ['public nuisance', 'loud noise neighbour', 'loud music at night', 'উচ্চ শব্দ', 'জোরে গান বাজানো', 'গণ-উপদ্রব', 'uchu shobdo'],
    relatedProvisions: ['penal-290', 'crpc-133'],
  }),
  penal(290, 3108, {
    phrases: ['290.', 'two hundred taka'],
    primaryCategory: 'rights', categories: ['rights', 'threats'],
    title: { bn: 'গণ-উপদ্রবের শাস্তি (দণ্ডবিধি ধারা ২৯০)', en: 'Punishment for public nuisance (Penal Code s.290)' },
    plainExplanation: {
      bn: 'দণ্ডবিধিতে আলাদা শাস্তি নেই এমন গণ-উপদ্রব করলে দুইশ টাকা পর্যন্ত অর্থদণ্ড হতে পারে।',
      en: 'A public nuisance with no other punishment in the Penal Code is punished with a fine of up to 200 taka.',
    },
    caution: { bn: 'শাস্তি সামান্য; উপদ্রব বন্ধ করাতে নির্বাহী ম্যাজিস্ট্রেটের আদেশ বা পরিবেশ অধিদপ্তরে অভিযোগ বেশি কাজে লাগতে পারে।', en: 'The fine is small; an Executive Magistrate’s order or a complaint to the Department of Environment may do more to stop it.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ২৯০: গণ-উপদ্রবে দুইশ টাকা পর্যন্ত অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.290: public nuisance: fine up to 200 taka.',
      appliesWhen: 'গণ-উপদ্রবের শাস্তি জানতে চাইলে।',
      doesNotApplyWhen: 'যে উপদ্রবের জন্য আলাদা ধারা বা আলাদা আইন আছে।',
      forum: 'ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['nuisance punishment', 'noise fine', 'উপদ্রবের শাস্তি'],
    relatedProvisions: ['penal-268', 'crpc-133'],
  }),
  penal(294, 3112, {
    phrases: ['294.', 'to the annoyance of others', 'obscene songs, ballad or words', 'three months'],
    title: { bn: 'প্রকাশ্যে অশ্লীল কাজ বা কথা (দণ্ডবিধি ধারা ২৯৪)', en: 'Obscene acts or words in public (Penal Code s.294)' },
    plainExplanation: {
      bn: 'অন্যকে বিরক্ত করে প্রকাশ্য জায়গায় অশ্লীল কাজ করলে, বা প্রকাশ্য জায়গায় বা তার কাছে অশ্লীল গান বা কথা বললে তিন মাস পর্যন্ত কারাদণ্ড, বা অর্থদণ্ড, বা উভয় দণ্ড হতে পারে।',
      en: 'Annoying others with an obscene act in a public place, or with obscene songs or words in or near one, carries up to three months in prison, a fine, or both.',
    },
    caution: { bn: 'ঘটনাটি প্রকাশ্য জায়গায় বা তার কাছে হতে হবে।', en: 'It must happen in or near a public place.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ২৯৪: প্রকাশ্যে অশ্লীল কাজ, গান বা কথা: তিন মাস পর্যন্ত কারাদণ্ড বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Penal Code s.294: obscene acts, songs or words in public: up to three months, or fine, or both.',
      appliesWhen: 'রাস্তা, বাস বা অন্য প্রকাশ্য জায়গায় কেউ অশ্লীল কথা বা অঙ্গভঙ্গি করলে।',
      doesNotApplyWhen: 'ফোন বা অনলাইনে অশ্লীল কথা বা ছবি।',
      forum: 'থানা / ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['obscene words in public', 'eve teasing', 'catcalling', 'রাস্তায় অশ্লীল কথা', 'ইভটিজিং', 'rastay kharap kotha'],
    relatedProvisions: ['penal-509', 'penal-354'],
  }),
  penal(352, 3205, {
    phrases: ['352.', 'three months', 'five hundred taka'],
    title: { bn: 'মারতে আসা বা গায়ে হাত তোলার শাস্তি (দণ্ডবিধি ধারা ৩৫২)', en: 'Punishment for assault or criminal force (Penal Code s.352)' },
    plainExplanation: {
      bn: 'গুরুতর ও আকস্মিক উসকানি ছাড়া কাউকে মারতে উদ্যত হলে বা তার ওপর বেআইনি বল প্রয়োগ করলে তিন মাস পর্যন্ত কারাদণ্ড, বা পাঁচশ টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড হতে পারে।',
      en: 'Assaulting someone or using criminal force on them, without grave and sudden provocation, carries up to three months in prison, a fine up to 500 taka, or both.',
    },
    caution: { bn: 'আঘাতে ব্যথা বা জখম হলে ধারা ৩২৩ থেকে ৩২৬ খাটতে পারে, যেগুলোর শাস্তি বেশি।', en: 'If there is pain or injury, sections 323 to 326 may apply, with heavier punishment.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ৩৫২: উসকানি ছাড়া আক্রমণ বা বেআইনি বল প্রয়োগ: তিন মাস পর্যন্ত কারাদণ্ড বা পাঁচশ টাকা পর্যন্ত অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Penal Code s.352: assault or criminal force without grave provocation: up to three months, or fine up to 500 taka, or both.',
      appliesWhen: 'কেউ মারতে এলে, ধাক্কা দিলে বা গায়ে হাত তুললে, জখম না হলেও।',
      doesNotApplyWhen: 'জখম হলে (ধারা ৩২৩-৩২৬); পরিবারের ভেতরের সহিংসতা (পারিবারিক সহিংসতা আইন)।',
      forum: 'ম্যাজিস্ট্রেট আদালত / থানা',
    },
    keywords: ['assault punishment', 'pushed me', 'slapped me', 'ধাক্কা দিয়েছে', 'গায়ে হাত তুলেছে', 'thappor', 'dhakka'],
    relatedProvisions: ['penal-351', 'penal-323'],
  }),
  penal(403, 3266, {
    phrases: ['403.', 'converts to his own use any moveable property', 'two years', 'reasonable means'],
    categories: ['threats', 'consumer', 'digital'],
    title: { bn: 'অন্যের টাকা বা জিনিস অসৎভাবে নিজের করে নেওয়া (দণ্ডবিধি ধারা ৪০৩)', en: "Dishonestly keeping another person's money or goods (Penal Code s.403)" },
    plainExplanation: {
      bn: 'অন্যের টাকা বা অস্থাবর জিনিস অসৎভাবে আত্মসাৎ করলে বা নিজের কাজে লাগালে দুই বছর পর্যন্ত কারাদণ্ড, বা অর্থদণ্ড, বা উভয় দণ্ড হতে পারে। ফেরত দেওয়ার জন্য কুড়িয়ে নেওয়া অপরাধ নয়; কিন্তু মালিক কে জানলে বা জানার উপায় থাকলে, বা মালিককে খোঁজার যুক্তিসঙ্গত চেষ্টা ও অপেক্ষা না করে নিজের করে নিলে তা অপরাধ।',
      en: 'Dishonestly misappropriating another person’s money or movable property, or converting it to your own use, carries up to two years in prison, a fine, or both. Picking up a lost item to return it is no offence; keeping it is, if you know or can find out who owns it, or have not made reasonable efforts and waited a reasonable time for the owner.',
    },
    caution: { bn: '"অসৎ উদ্দেশ্য" প্রমাণ করতে হয়; তাই ফেরত চাওয়ার লিখিত প্রমাণ রাখুন।', en: 'Dishonest intention must be proved, so keep written proof that you asked for it back.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ৪০৩: অন্যের টাকা বা অস্থাবর সম্পত্তি অসৎভাবে আত্মসাৎ বা নিজের কাজে ব্যবহার করলে দুই বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Penal Code s.403: dishonestly misappropriating movable property or converting it to one’s own use: up to two years, or fine, or both.',
      appliesWhen: 'ভুলে আসা টাকা বা কুড়িয়ে পাওয়া জিনিস মালিক জেনেও ফেরত না দিলে।',
      doesNotApplyWhen: 'বিশ্বাস করে রাখতে দেওয়া টাকা আত্মসাৎ (ধারা ৪০৬); শুরু থেকেই ঠকিয়ে নেওয়া (ধারা ৪২০); চুরি (ধারা ৩৭৯)।',
      forum: 'থানা / ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['sent money to wrong number', 'refuses to return money sent by mistake', 'found money', 'found phone', 'ভুল নম্বরে টাকা', 'কুড়িয়ে পাওয়া', 'vul number e taka', 'kuriye paoa'],
    relatedProvisions: ['contract-72', 'payment-settlement-24', 'penal-406'],
  }),
  penal(494, 3531, {
    phrases: ['494.', 'such marriage is void by reason of its taking place during the life', 'seven years'],
    primaryCategory: 'family', categories: ['family', 'threats'],
    title: { bn: 'স্বামী বা স্ত্রী থাকতে আবার বিয়ে, যখন সেই বিয়ে বাতিল (দণ্ডবিধি ধারা ৪৯৪)', en: 'Marrying again while the husband or wife is alive, when that marriage is void (Penal Code s.494)' },
    plainExplanation: {
      bn: 'স্বামী বা স্ত্রী বেঁচে থাকতে কেউ আবার বিয়ে করলে, এবং আগের বিয়ে থাকার কারণে নতুন বিয়েটি বাতিল হলে, সাত বছর পর্যন্ত কারাদণ্ড এবং অর্থদণ্ড হতে পারে। আদালত আগের বিয়ে বাতিল ঘোষণা করলে, বা আগের স্বামী/স্ত্রী টানা সাত বছর নিখোঁজ থাকলে ও নতুন সঙ্গীকে তা জানানো হলে, এই ধারা খাটে না।',
      en: 'A person who marries again while their husband or wife is alive, where the new marriage is void because of the first, faces up to seven years in prison and a fine. It does not apply if a court has declared the first marriage void, or if the first spouse has been missing for seven years and the new partner was told.',
    },
    caution: { bn: 'স্ত্রী তালাক না দিয়ে আবার বিয়ে করলে এটি খাটতে পারে। মুসলিম স্বামীর অনুমতি ছাড়া দ্বিতীয় বিয়ের জন্য আলাদা বিধান মুসলিম পারিবারিক আইন অধ্যাদেশের ধারা ৬।', en: 'It can apply when a wife remarries without a divorce. A Muslim husband’s second marriage without permission is dealt with by section 6 of the Muslim Family Laws Ordinance.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ৪৯৪: স্বামী/স্ত্রী জীবিত থাকতে করা বিয়ে সে কারণে বাতিল হলে সাত বছর পর্যন্ত কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.494: marrying again when the marriage is void because a spouse is living: up to seven years and fine.',
      appliesWhen: 'স্ত্রী তালাক ছাড়াই অন্যকে বিয়ে করলে।',
      doesNotApplyWhen: 'মুসলিম স্বামীর সালিশি পরিষদের অনুমতি ছাড়া দ্বিতীয় বিয়ে (মুসলিম পারিবারিক আইন অধ্যাদেশ ধারা ৬); বিয়ে ছাড়া সম্পর্ক।',
      forum: 'ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['bigamy', 'wife remarried without divorce', 'তালাক না দিয়ে বিয়ে', 'স্ত্রী আবার বিয়ে করেছে', 'talak chara biye'],
    relatedProvisions: ['penal-495', 'mflo-6', 'mflo-7'],
  }),
  penal(495, 3532, {
    phrases: ['495.', 'the fact of the former marriage', 'ten years'],
    primaryCategory: 'family', categories: ['family', 'threats'],
    title: { bn: 'আগের বিয়ে গোপন করে আবার বিয়ে (দণ্ডবিধি ধারা ৪৯৫)', en: 'Hiding an earlier marriage from the new spouse (Penal Code s.495)' },
    plainExplanation: {
      bn: 'ধারা ৪৯৪-এর অপরাধ যে করেছে, সে যদি নতুন সঙ্গীর কাছে আগের বিয়ের কথা গোপন করে থাকে, তবে দশ বছর পর্যন্ত কারাদণ্ড এবং অর্থদণ্ড হতে পারে।',
      en: 'Someone who commits the offence in section 494 and hid the earlier marriage from the new spouse faces up to ten years in prison and a fine.',
    },
    caution: { bn: 'আগে ধারা ৪৯৪-এর অপরাধ হতে হবে, অর্থাৎ নতুন বিয়েটি আগের বিয়ের কারণে বাতিল হতে হবে।', en: 'It rests on section 494: the new marriage must be void because of the first.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ৪৯৫: ধারা ৪৯৪-এর অপরাধে আগের বিয়ে গোপন করলে দশ বছর পর্যন্ত কারাদণ্ড ও অর্থদণ্ড।',
      coreRuleEn: 'Penal Code s.495: the section 494 offence with the former marriage concealed: up to ten years and fine.',
      appliesWhen: 'আগের বিয়ে লুকিয়ে এমন বিয়ে করলে যা ধারা ৪৯৪-এ অপরাধ।',
      doesNotApplyWhen: 'নতুন বিয়েটি বাতিল না হলে।',
      forum: 'ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['hid first marriage', 'আগের বিয়ে গোপন', 'ager biye gopon'],
    relatedProvisions: ['penal-494', 'mflo-6'],
  }),
  penal(504, 3565, {
    phrases: ['504.', 'intentionally insults', 'break the public peace', 'two years'],
    title: { bn: 'শান্তিভঙ্গে উসকানি দিতে অপমান বা গালাগালি (দণ্ডবিধি ধারা ৫০৪)', en: 'Insult meant to provoke a breach of the peace (Penal Code s.504)' },
    plainExplanation: {
      bn: 'কেউ ইচ্ছা করে এমনভাবে অপমান বা গালাগালি করলে, যাতে অপর পক্ষ উত্তেজিত হয়ে শান্তিভঙ্গ বা অন্য অপরাধ করে বসতে পারে, এবং সে তা চায় বা জানে, তার দুই বছর পর্যন্ত কারাদণ্ড, বা অর্থদণ্ড, বা উভয় দণ্ড হতে পারে।',
      en: 'Intentionally insulting someone, meaning or knowing it is likely to provoke them into breaking the peace or committing an offence, carries up to two years in prison, a fine, or both.',
    },
    caution: { bn: 'সব কটু কথা এই ধারায় পড়ে না; গালি এমন হতে হবে যাতে শান্তিভঙ্গের আশঙ্কা থাকে।', en: 'Not every rude word counts; the insult must be likely to provoke a breach of the peace.' },
    modelDigest: {
      coreRuleBn: 'দণ্ডবিধি ৫০৪: শান্তিভঙ্গে উসকানি দিতে ইচ্ছাকৃত অপমান: দুই বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড বা উভয়।',
      coreRuleEn: 'Penal Code s.504: intentional insult to provoke a breach of the peace: up to two years, or fine, or both.',
      appliesWhen: 'প্রতিবেশী বা অন্য কেউ সামনে এসে গালাগালি বা অপমান করলে।',
      doesNotApplyWhen: 'সুনাম নষ্টের জন্য মিথ্যা রটনা (ধারা ৫০০); নারীর শালীনতায় আঘাত করা কথা (ধারা ৫০৯)।',
      forum: 'ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['verbal abuse', 'insulted me', 'neighbour swears at me', 'গালাগালি', 'গালি দেয়', 'অপমান', 'gali dey', 'galagali', 'opoman'],
    relatedProvisions: ['penal-500', 'penal-509', 'penal-506'],
  }),
  {
    id: 'contract-72', actId: 'act_contract_1872', url: sec(26, 258), sectionNumber: 'Section 72', effectiveDate: '1872-09-01',
    phrases: ['72.', 'by mistake or under coercion, must repay or return it'],
    primaryCategory: 'consumer', categories: ['consumer', 'digital'], applicableScope: 'private_dispute',
    title: { bn: 'ভুলে বা চাপে পাওয়া টাকা বা জিনিস ফেরত দিতে হবে (চুক্তি আইন ধারা ৭২)', en: 'Money or goods received by mistake or coercion must be returned (Contract Act s.72)' },
    plainExplanation: {
      bn: 'কাউকে ভুল করে, বা জোর-জবরদস্তির মুখে, টাকা বা কোনো জিনিস দেওয়া হয়ে গেলে, যে তা পেয়েছে তাকে ফেরত দিতেই হবে।',
      en: 'A person to whom money has been paid or anything delivered by mistake or under coercion must repay or return it.',
    },
    caution: { bn: 'স্বেচ্ছায় না দিলে টাকা আদায়ে দেওয়ানি মামলা লাগতে পারে; লেনদেনের প্রমাণ রাখুন।', en: 'If the person will not return it, a civil suit may be needed; keep proof of the transaction.' },
    modelDigest: {
      coreRuleBn: 'চুক্তি আইন ৭২: ভুলে বা চাপের মুখে দেওয়া টাকা বা জিনিস প্রাপককে ফেরত দিতে হবে।',
      coreRuleEn: 'Contract Act s.72: money paid or a thing delivered by mistake or under coercion must be repaid or returned.',
      appliesWhen: 'ভুল নম্বরে বা ভুল অ্যাকাউন্টে টাকা চলে গেলে।',
      doesNotApplyWhen: 'ধার দেওয়া টাকা; প্রতারণা করে নেওয়া টাকা।',
      forum: 'দেওয়ানি আদালত',
    },
    keywords: ['sent money by mistake', 'wrong number transfer', 'ভুল নাম্বারে বিকাশ', 'ভুল করে টাকা পাঠিয়েছি', 'vul number', 'bhul number e taka', 'wrong bkash number'],
    relatedProvisions: ['penal-403', 'payment-settlement-24'],
  },
  {
    id: 'child-marriage-2', actId: 'act_child_marriage_2017', url: sec(1207, 45731), sectionNumber: 'Section 2', effectiveDate: '2017-03-11',
    phrases: ['২।', '২১ (একুশ) বৎসর পূর্ণ করেন নাই এমন কোনো পুরুষ', '১৮ (আঠারো) বৎসর পূর্ণ করেন নাই এমন কোনো নারী'],
    primaryCategory: 'family', categories: ['family', 'rights'], applicableScope: 'private_dispute',
    title: { bn: 'বিয়ের আইনি বয়স ও বাল্যবিবাহ কাকে বলে (বাল্যবিবাহ নিরোধ আইন ধারা ২)', en: 'Legal age of marriage and what counts as child marriage (Child Marriage Restraint Act s.2)' },
    plainExplanation: {
      bn: 'বিয়ের জন্য ছেলের বয়স ২১ বছর আর মেয়ের বয়স ১৮ বছর পূর্ণ হতে হয়। দুজনের একজনেরও বয়স এর কম হলে সেটা বাল্যবিবাহ।',
      en: 'For marriage a man must have completed 21 years and a woman 18. If either of them is younger, it is a child marriage.',
    },
    caution: { bn: 'বয়সের প্রমাণ হিসেবে জন্মসনদ, জাতীয় পরিচয়পত্র বা স্কুলের সনদ সঙ্গে রাখুন।', en: 'Keep a birth certificate, NID or school certificate as proof of age.' },
    modelDigest: {
      coreRuleBn: 'বাল্যবিবাহ নিরোধ আইন ২: পুরুষ ২১ ও নারী ১৮ বছর পূর্ণ না করলে অপ্রাপ্ত বয়স্ক; যে কোনো এক পক্ষ অপ্রাপ্ত বয়স্ক হলেই বাল্যবিবাহ।',
      coreRuleEn: 'Child Marriage Restraint Act s.2: a man under 21 or a woman under 18 is a minor for marriage; if either party is, it is a child marriage.',
      appliesWhen: 'বিয়ের আইনি বয়স কত, বা কোনো বিয়ে বাল্যবিবাহ কি না জানতে চাইলে।',
      doesNotApplyWhen: 'বিয়ে বন্ধ করার উপায় (ধারা ৪, ৫) বা শাস্তি (ধারা ৭, ৮)।',
      forum: 'উপজেলা নির্বাহী কর্মকর্তা / থানা / ১০৯',
    },
    keywords: ['legal age of marriage', 'marriage age', 'বিয়ের বয়স', 'কত বছরে বিয়ে', 'biyer boyosh', 'koto bochor boyose biye'],
    relatedProvisions: ['child-marriage-4', 'child-marriage-8'],
  },
  {
    id: 'payment-settlement-24', actId: 'act_payment_settlement_2024', url: sec(1496, 54124), sectionNumber: 'Section 24', effectiveDate: '2024-12-31',
    phrases: ['২৪।', 'অননুমোদিত, ভুলভাবে, অসদুপায়ে', 'কর্তন করিতে পারিবে', 'ফেরত প্রদান করিবার জন্য নির্দেশ'],
    primaryCategory: 'digital', categories: ['digital', 'consumer'], applicableScope: 'administrative_complaint',
    title: { bn: 'অননুমোদিত বা ভুল লেনদেনের টাকা ফেরত আনা (পরিশোধ ও নিষ্পত্তি ব্যবস্থা আইন ধারা ২৪)', en: 'Getting back an unauthorised or mistaken payment (Payment and Settlement Systems Act s.24)' },
    plainExplanation: {
      bn: 'অননুমোদিত, ভুল, অসদুপায়ে বা কারিগরি ত্রুটিতে কোনো টাকা চলে গেলে, ব্যাংক বা পরিশোধ সেবাদানকারী প্রতিষ্ঠান নোটিশ ছাড়াই প্রাপকের হিসাব থেকে সেই টাকা কেটে নিতে পারে; হিসাবে যথেষ্ট টাকা না থাকলে প্রাপককে ফেরত দেওয়ার নির্দেশ দিতে পারে।',
      en: 'Where a payment goes through that was unauthorised, mistaken, made by improper means or caused by a technical fault, the bank or payment provider may deduct the money from the recipient’s account without notice, and if there is not enough there, may direct the recipient to return it.',
    },
    caution: { bn: 'আইন প্রতিষ্ঠানকে এই ক্ষমতা দিয়েছে, কিন্তু টাকা ফেরতের নিশ্চয়তা দেয়নি; প্রাপক টাকা তুলে নেওয়ার আগে জানালে সুযোগ বেশি।', en: 'The law gives the provider this power; it does not guarantee a refund. Report before the recipient withdraws the money.' },
    modelDigest: {
      coreRuleBn: 'পরিশোধ ও নিষ্পত্তি ব্যবস্থা আইন ২০২৪ ধারা ২৪: অননুমোদিত, ভুল বা অসদুপায়ে যাওয়া টাকা প্রতিষ্ঠান প্রাপকের হিসাব থেকে কেটে নিতে বা ফেরতের নির্দেশ দিতে পারে।',
      coreRuleEn: 'Payment and Settlement Systems Act 2024 s.24: a provider may deduct an unauthorised, mistaken or improperly made payment from the recipient’s account or direct its return.',
      appliesWhen: 'ভুল নম্বরে টাকা গেলে, কার্ড বা ব্যাংক হিসাব থেকে অজান্তে টাকা কাটলে।',
      doesNotApplyWhen: 'পণ্যের মান বা ডেলিভারি নিয়ে বিরোধ (ভোক্তা অধিকার আইন); ধারের টাকা।',
      forum: 'সংশ্লিষ্ট ব্যাংক বা মোবাইল আর্থিক সেবা প্রতিষ্ঠান / বাংলাদেশ ব্যাংক',
    },
    keywords: ['unauthorised transaction refund', 'money gone from bank account', 'credit card used without permission', 'ব্যাংক থেকে টাকা উধাও', 'কার্ড থেকে টাকা কেটে নিয়েছে', 'ভুল নাম্বারে টাকা', 'অননুমোদিত লেনদেন', 'bank theke taka kete nise', 'card theke taka'],
    relatedProvisions: ['payment-settlement-11', 'contract-72', 'cyber-prot-24'],
  },
  {
    id: 'payment-settlement-11', actId: 'act_payment_settlement_2024', url: sec(1496, 54111), sectionNumber: 'Section 11', effectiveDate: '2024-12-31',
    phrases: ['১১।', 'এজেন্ট', 'যৌথভাবে দায়ী থাকিবে'],
    primaryCategory: 'digital', categories: ['digital', 'consumer'], applicableScope: 'administrative_complaint',
    title: { bn: 'কর্মচারী ও এজেন্টের কাজের জন্য প্রতিষ্ঠানের দায় (পরিশোধ ও নিষ্পত্তি ব্যবস্থা আইন ধারা ১১)', en: 'Provider liable for its staff and agents (Payment and Settlement Systems Act s.11)' },
    plainExplanation: {
      bn: 'পরিশোধ সেবাদানকারী প্রতিষ্ঠান তার কর্মচারী, এজেন্ট, শাখা বা চুক্তিবদ্ধ তৃতীয় পক্ষের এ সংক্রান্ত সব কাজের জন্য তাদের সঙ্গে যৌথভাবে দায়ী থাকে।',
      en: 'A payment provider is jointly liable for everything its employees, agents, branches or outsourced third parties do in this business.',
    },
    caution: { bn: 'এজেন্ট বা কর্মচারী জড়িত ছিল, তার প্রমাণ (রসিদ, এজেন্ট নম্বর, সময়) রাখুন।', en: 'Keep proof that an agent or employee was involved (receipt, agent number, time).' },
    modelDigest: {
      coreRuleBn: 'পরিশোধ ও নিষ্পত্তি ব্যবস্থা আইন ২০২৪ ধারা ১১: প্রতিষ্ঠান তার কর্মচারী, এজেন্ট ও শাখার কাজের জন্য যৌথভাবে দায়ী।',
      coreRuleEn: 'Payment and Settlement Systems Act 2024 s.11: providers are jointly liable for their staff, agents and branches.',
      appliesWhen: 'এজেন্ট বা কর্মচারীর কারণে গ্রাহকের টাকা গেলে।',
      doesNotApplyWhen: 'বাইরের প্রতারক গ্রাহককে ভুল বুঝিয়ে টাকা নিলে।',
      forum: 'সংশ্লিষ্ট প্রতিষ্ঠান / বাংলাদেশ ব্যাংক',
    },
    keywords: ['bkash agent took money', 'agent fraud liability', 'এজেন্ট টাকা মেরে দিয়েছে', 'agent taka mere dise'],
    relatedProvisions: ['payment-settlement-24'],
  },
  {
    id: 'money-lenders-1940-30', actId: 'act_money_lenders_1940', url: sec(186, 5782), sectionNumber: 'Section 30',
    phrases: ['30.', 'exceeds twice the principal of the original loan', 'ten per centum simple', 'eight per centum simple'],
    primaryCategory: 'consumer', categories: ['consumer', 'rights'], applicableScope: 'private_dispute',
    title: { bn: 'সুদের কারবারি সর্বোচ্চ কত আদায় করতে পারে (মহাজনি আইন ধারা ৩০)', en: 'The most a money-lender can recover (Money-Lenders Act s.30)' },
    plainExplanation: {
      bn: 'এই আইনের আওতার ঋণে, চুক্তিতে যা-ই লেখা থাকুক, ঋণগ্রহীতা আসল ও সুদ মিলিয়ে মূল ঋণের দ্বিগুণের বেশি দিতে বাধ্য নন (আগে দেওয়া টাকাও এর মধ্যে ধরা হয়)। সুদের সীমা বছরে সরল হারে জামানত ছাড়া ঋণে ১০ শতাংশ, আর জামানতসহ ঋণে ৮ শতাংশ।',
      en: 'For a loan under this Act, whatever the agreement says, a borrower is not liable to pay more than twice the original principal in total, counting what is already paid. Interest is capped at 10% a year simple on an unsecured loan and 8% on a secured one.',
    },
    caution: { bn: 'ব্যাংক ঋণ, সমবায় সমিতির ঋণ, ব্যবসার জন্য নেওয়া ঋণসহ কিছু ঋণ এই আইনের বাইরে। আপনার ঋণে এটা খাটে কি না, ১৬৬৯৯-এ জেনে নিন।', en: 'Bank loans, co-operative loans, loans for business and some others are outside this Act. Call 16699 to check whether it covers yours.' },
    modelDigest: {
      coreRuleBn: 'মহাজনি আইন ১৯৪০ ধারা ৩০: আসল-সুদ মিলিয়ে মূল ঋণের দ্বিগুণের বেশি আদায়যোগ্য নয়; সরল সুদ বছরে ১০% (জামানত ছাড়া) বা ৮% (জামানতসহ) পর্যন্ত।',
      coreRuleEn: 'Money-Lenders Act 1940 s.30: no more than twice the principal in all; simple interest up to 10% (unsecured) or 8% (secured) a year.',
      appliesWhen: 'ব্যক্তিগত সুদের কারবারি বা মহাজনের কাছ থেকে নেওয়া ধারে চড়া সুদ চাইলে।',
      doesNotApplyWhen: 'ব্যাংক, সমবায় সমিতি বা সোসাইটি আইনে নিবন্ধিত সমিতির ঋণ; ব্যবসায়িক ঋণ; সনদপ্রাপ্ত ক্ষুদ্রঋণ প্রতিষ্ঠান (এমআরএ)।',
      forum: 'দেওয়ানি আদালত',
    },
    keywords: ['loan shark high interest', 'private money lender interest limit', 'সুদের টাকা', 'চড়া সুদ', 'মহাজন', 'দাদন', 'সুদখোর', 'shuder taka', 'sud', 'mohajon'],
    relatedProvisions: ['money-lenders-1940-41', 'mra-15'],
  },
  {
    id: 'money-lenders-1940-41', actId: 'act_money_lenders_1940', url: sec(186, 5793), sectionNumber: 'Section 41',
    phrases: ['41.', 'molests, or abets the molestation of, a debtor', 'one year', 'one thousand Taka', 'cognizable and bailable'],
    primaryCategory: 'threats', categories: ['threats', 'consumer', 'rights'], applicableScope: 'criminal_offense',
    title: { bn: 'পাওনা আদায়ে দেনাদারকে হয়রানির শাস্তি (মহাজনি আইন ধারা ৪১)', en: 'Punishment for molesting a debtor to recover a debt (Money-Lenders Act s.41)' },
    plainExplanation: {
      bn: 'পাওনা আদায়ের জন্য দেনাদারকে হয়রানি করলে এক বছর পর্যন্ত কারাদণ্ড, বা এক হাজার টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড হতে পারে। হয়রানি মানে বাধা দেওয়া, বল প্রয়োগ বা ভয় দেখানো, বারবার পিছু নেওয়া, জিনিসপত্রে হস্তক্ষেপ করা, বা বাসা বা কাজের জায়গায় গিয়ে ঘোরাফেরা করা। শুধু টাকা ফেরত চাইতে বা খোঁজ নিতে যাওয়া হয়রানি নয়। অপরাধটি আমলযোগ্য ও জামিনযোগ্য।',
      en: 'Molesting a debtor to recover a debt carries up to one year in prison, a fine up to 1,000 taka, or both. It means obstructing, using violence or intimidation, persistently following, interfering with property, or loitering at the home or workplace. Going there only to make a formal demand or get information is not molestation. The offence is cognizable and bailable.',
    },
    caution: { bn: 'পাওনা টাকা মাফ হয় না; আইন শুধু আদায়ের নামে হয়রানি বন্ধ করে।', en: 'The debt is not cancelled; the law only forbids harassment to collect it.' },
    modelDigest: {
      coreRuleBn: 'মহাজনি আইন ১৯৪০ ধারা ৪১: পাওনা আদায়ে দেনাদারকে ভয় দেখানো, পিছু নেওয়া বা বাসা/কর্মস্থলে হয়রানি করলে এক বছর পর্যন্ত কারাদণ্ড বা এক হাজার টাকা পর্যন্ত অর্থদণ্ড বা উভয়; আমলযোগ্য।',
      coreRuleEn: 'Money-Lenders Act 1940 s.41: intimidating, following or besetting a debtor to recover a debt: up to one year, or fine up to 1,000 taka, or both; cognizable.',
      appliesWhen: 'পাওনাদার বা তার লোক বাসায় বা কাজের জায়গায় এসে ভয় দেখালে বা হয়রানি করলে।',
      doesNotApplyWhen: 'শুধু পাওনা ফেরত চাইতে বা খোঁজ নিতে এলে।',
      forum: 'থানা / ম্যাজিস্ট্রেট আদালত',
    },
    keywords: ['debt collector harassment', 'lender threatens me', 'কিস্তির জন্য হয়রানি', 'পাওনাদার হুমকি', 'এনজিও কিস্তি অপমান', 'kistir jonno chap', 'pawnadar', 'loan app harassment'],
    relatedProvisions: ['money-lenders-1940-30', 'penal-506'],
  },
  {
    id: 'hindu-separate-1946-2', actId: 'act_hindu_separate_residence_1946', url: sec(214, 2714), sectionNumber: 'Section 2', effectiveDate: '1946-04-23',
    phrases: ['2.', 'separate residence and maintenance from her husband', 'if he marries again', 'guilty of desertion'],
    primaryCategory: 'family', categories: ['family'], applicableScope: 'private_dispute',
    title: { bn: 'হিন্দু স্ত্রী কখন আলাদা থেকে ভরণপোষণ পাবেন (১৯৪৬ সালের আইন ধারা ২)', en: 'When a Hindu wife can live apart and be maintained (1946 Act s.2)' },
    plainExplanation: {
      bn: 'হিন্দু বিবাহিত নারী আলাদা থেকেও স্বামীর কাছ থেকে ভরণপোষণ পেতে পারেন, যদি স্বামী আবার বিয়ে করেন, এমন নিষ্ঠুরতা করেন যে একসঙ্গে থাকা নিরাপদ নয়, তাঁকে ছেড়ে চলে যান, অন্য ধর্ম গ্রহণ করেন, উপপত্নী রাখেন, স্ত্রীর কাছ থেকে না পাওয়া ঘৃণ্য রোগে ভোগেন, বা অন্য কোনো ন্যায্য কারণ থাকে। স্ত্রী নিজে ধর্মত্যাগ করলে, ব্যভিচারী হলে, বা দাম্পত্য অধিকার পুনরুদ্ধারের ডিক্রি যথেষ্ট কারণ ছাড়া না মানলে এই অধিকার থাকে না।',
      en: 'A Hindu married woman can live apart and still be maintained by her husband if he marries again, is so cruel that living together is unsafe or undesirable, deserts her, converts to another religion, keeps a concubine, has a loathsome disease not contracted from her, or there is another justifiable cause. She loses the right if she is unchaste, converts, or without sufficient cause disobeys a decree for restitution of conjugal rights.',
    },
    caution: { bn: 'এটি আলাদা থাকা ও ভরণপোষণের অধিকার, বিবাহবিচ্ছেদ নয়।', en: 'This gives separate residence and maintenance, not divorce.' },
    modelDigest: {
      coreRuleBn: '১৯৪৬ সালের আইন ধারা ২: স্বামী আবার বিয়ে, নিষ্ঠুরতা, পরিত্যাগ, ধর্মান্তর বা উপপত্নী রাখলে হিন্দু স্ত্রী আলাদা থেকে ভরণপোষণ পান।',
      coreRuleEn: '1946 Act s.2: a Hindu wife may live apart with maintenance if the husband remarries, is cruel, deserts her, converts or keeps a concubine.',
      appliesWhen: 'হিন্দু স্ত্রী স্বামীর নির্যাতন, পরিত্যাগ বা দ্বিতীয় বিয়ের কারণে আলাদা থাকতে ও খরচ পেতে চাইলে।',
      doesNotApplyWhen: 'মুসলিম দম্পতি (মুসলিম পারিবারিক আইন অধ্যাদেশ); বিবাহবিচ্ছেদ চাওয়া।',
      forum: 'পারিবারিক আদালত',
    },
    keywords: ['hindu wife maintenance', 'hindu husband second marriage', 'hindu separation', 'হিন্দু স্ত্রী ভরণপোষণ', 'হিন্দু স্বামী দ্বিতীয় বিয়ে', 'হিন্দু ডিভোর্স', 'hindu stri voronposhon', 'hindu divorce'],
    relatedProvisions: ['hindu-separate-1946-3', 'family-court-2023-5'],
  },
  {
    id: 'hindu-separate-1946-3', actId: 'act_hindu_separate_residence_1946', url: sec(214, 2715), sectionNumber: 'Section 3', effectiveDate: '1946-04-23',
    phrases: ['3.', 'social standing of the parties', "extent of the husband's means"],
    primaryCategory: 'family', categories: ['family'], applicableScope: 'private_dispute',
    title: { bn: 'হিন্দু স্ত্রীর ভরণপোষণের পরিমাণ (১৯৪৬ সালের আইন ধারা ৩)', en: "Amount of a Hindu wife's maintenance (1946 Act s.3)" },
    plainExplanation: {
      bn: 'আলাদা বসবাস ও ভরণপোষণের দাবি মঞ্জুর করলে আদালত দুই পক্ষের সামাজিক অবস্থান ও স্বামীর সামর্থ্য দেখে টাকার পরিমাণ ঠিক করে।',
      en: "When the court allows separate residence and maintenance, it sets the amount by looking at the parties' social standing and the husband's means.",
    },
    caution: { bn: 'আইনে নির্দিষ্ট অঙ্ক নেই; স্বামীর আয়ের প্রমাণ দিলে সুবিধা হয়।', en: 'The Act sets no figure; proof of the husband’s income helps.' },
    modelDigest: {
      coreRuleBn: '১৯৪৬ সালের আইন ধারা ৩: আদালত সামাজিক অবস্থান ও স্বামীর সামর্থ্য দেখে ভরণপোষণের পরিমাণ ঠিক করে।',
      coreRuleEn: "1946 Act s.3: the court fixes maintenance by the parties' social standing and the husband's means.",
      appliesWhen: 'হিন্দু স্ত্রী কত টাকা ভরণপোষণ পাবেন জানতে চাইলে।',
      doesNotApplyWhen: 'মুসলিম স্ত্রীর ভরণপোষণ।',
      forum: 'পারিবারিক আদালত',
    },
    keywords: ['hindu maintenance amount', 'হিন্দু স্ত্রী কত খরচ পাবে'],
    relatedProvisions: ['hindu-separate-1946-2', 'family-court-2023-5'],
  },
];

/** Explanations that did not match their own official text. `phrases` must be in that text. */
const corrections = [
  {
    id: 'real-estate-15',
    phrases: ['সমুদয় অর্থ চুক্তিতে নির্ধারিত পরিমাণ ক্ষতিপূরণসহ ৬ (ছয়) মাসের মধ্যে', '১৫% হারে ক্ষতিপূরণ', '৩ (তিন) কিস্তিতে'],
    plainExplanation: {
      bn: 'ডেভেলপার চুক্তির সময়ের মধ্যে ফ্ল্যাট বা প্লট বুঝিয়ে দিতে না পারলে, ক্রেতার দেওয়া সব টাকা চুক্তিতে লেখা ক্ষতিপূরণসহ ৬ মাসের মধ্যে অ্যাকাউন্ট পেয়ি চেকে ফেরত দিতে হবে। চুক্তিতে ক্ষতিপূরণের হার লেখা না থাকলে তা পরিশোধিত মোট টাকার ওপর ১৫% হারে ধরা হবে। দুই পক্ষ মিলে সম্পূরক চুক্তিতে সময় বাড়ালেও ক্রেতা ক্ষতিপূরণ পাবেন।',
      en: 'If the developer does not hand over the flat or plot within the agreed time, it must return all the money the buyer paid, with the compensation set in the contract, within six months by account-payee cheque. If the contract names no rate, compensation is 15% on the total paid. If both sides extend the time by a supplementary contract, the buyer still gets compensation.',
    },
    caution: { bn: 'চুক্তিপত্রে হস্তান্তরের তারিখ ও ক্ষতিপূরণের হার কী লেখা আছে আগে দেখুন; টাকা জমার রসিদ গুছিয়ে রাখুন।', en: 'First check the handover date and compensation rate in your contract, and keep the payment receipts.' },
    core: {
      bn: 'রিয়েল এস্টেট আইন ধারা ১৫: সময়মতো হস্তান্তর না হলে ৬ মাসের মধ্যে সব টাকা ক্ষতিপূরণসহ ফেরত; চুক্তিতে হার না থাকলে ১৫%।',
      en: 'Real Estate Act s.15: no handover in time means a full refund with compensation within six months; 15% if the contract sets no rate.',
    },
  },
  {
    id: 'real-estate-17',
    phrases: ['পরিশোধিত অর্থের ১০% অর্থ কর্তনপূর্বক', '৩ (তিন) মাসের মধ্যে'],
    plainExplanation: {
      bn: 'ক্রেতা নিজে লিখিত আবেদন করে বরাদ্দ বাতিল করতে চাইলে ডেভেলপার আনুষঙ্গিক খরচ বাবদ পরিশোধিত টাকার ১০% কেটে বাকি টাকা ৩ মাসের মধ্যে এককালীন চেক বা পে-অর্ডারে ফেরত দেবে।',
      en: 'If the buyer asks in writing to cancel the allotment, the developer returns the money paid, less 10% for incidental costs, within three months in one cheque or pay order.',
    },
    caution: { bn: 'ডেভেলপার সময়মতো ফ্ল্যাট না দিলে এই ধারায় নয়, ধারা ১৫-এ টাকা চান: সেখানে ১০% কাটা যায় না, বরং ক্ষতিপূরণ পাওয়া যায়।', en: 'If the developer is the one in default, claim under section 15 instead: nothing is deducted there, and compensation is due.' },
    core: {
      bn: 'রিয়েল এস্টেট আইন ধারা ১৭: ক্রেতা নিজে বরাদ্দ বাতিল করলে ১০% কেটে বাকি টাকা ৩ মাসের মধ্যে ফেরত।',
      en: 'Real Estate Act s.17: when the buyer cancels, the money less 10% is refunded within three months.',
    },
  },
  {
    id: 'mflo-8',
    phrases: ['the provisions of section 7 shall, mutatis mutandis'],
    plainExplanation: {
      bn: 'স্ত্রীকে তালাকের ক্ষমতা দেওয়া থাকলে (তালাক-ই-তাওফিজ, নিকাহনামার ১৮ নম্বর কলাম) তিনি নিজেই তালাক দিতে পারেন। এ ক্ষেত্রে, এবং তালাক ছাড়া অন্যভাবে বিয়ে ভাঙতে চাইলেও, ধারা ৭-এর নোটিশের নিয়ম মানতে হয়।',
      en: 'If the right to divorce was delegated to the wife (talaq-e-tawfeez, column 18 of the nikahnama), she can divorce on her own. In that case, and whenever either party ends the marriage otherwise than by talaq, the notice procedure of section 7 applies.',
    },
    core: {
      bn: 'মুসলিম পারিবারিক আইন অধ্যাদেশ ধারা ৮: তালাকের ক্ষমতা দেওয়া থাকলে স্ত্রী নিজে তালাক দিতে পারেন; ধারা ৭-এর নোটিশের নিয়ম খাটে।',
      en: 'MFLO s.8: a wife with the delegated right can divorce herself; the section 7 notice procedure applies.',
    },
  },
  {
    id: 'mflo-9',
    phrases: ['If any husband fails to maintain his wife adequately', 'apply to the Chairman who shall constitute an Arbitration Council'],
    title: { bn: 'স্ত্রীর ভরণপোষণ: চেয়ারম্যানের কাছে আবেদন', en: "A wife's maintenance: application to the Chairman" },
    plainExplanation: {
      bn: 'স্বামী স্ত্রীকে ঠিকমতো ভরণপোষণ না দিলে, বা একাধিক স্ত্রীকে সমানভাবে না দিলে, স্ত্রী চেয়ারম্যানের কাছে আবেদন করতে পারেন। সালিশি পরিষদ তখন কত টাকা দিতে হবে তা ঠিক করে সনদ দিতে পারে। এর পাশাপাশি পারিবারিক আদালতে মামলার পথও খোলা থাকে; সন্তানের ভরণপোষণও পারিবারিক আদালতে চাওয়া যায়।',
      en: "If a husband does not maintain his wife adequately, or does not maintain several wives equitably, the wife can apply to the Chairman, and the Arbitration Council may certify the amount he must pay. Other legal remedies stay open, including a Family Court suit, where a child's maintenance can also be claimed.",
    },
    core: {
      bn: 'মুসলিম পারিবারিক আইন অধ্যাদেশ ধারা ৯: স্বামী ভরণপোষণ না দিলে স্ত্রী চেয়ারম্যানের কাছে আবেদন করতে পারেন; সালিশি পরিষদ পরিমাণ ঠিক করে সনদ দেয়; পারিবারিক আদালতে মামলাও করা যায়।',
      en: 'MFLO s.9: an unmaintained wife may apply to the Chairman; the Arbitration Council certifies the amount; a Family Court suit is also open.',
    },
  },
  {
    id: 'premises-rent-14',
    phrases: ['ছয় মাসের মধ্যে, অর্থ প্রদানকারী বা জমাকারীর আবেদনক্রমে', 'জামানত'],
    plainExplanation: {
      bn: 'বাড়িওয়ালা আইনে নিষিদ্ধ সেলামি, জামানত, এক মাসের বেশি অগ্রিম বা অনাদায়যোগ্য বাড়তি ভাড়া নিলে, টাকা দেওয়ার তারিখ থেকে ছয় মাসের মধ্যে ভাড়াটিয়া ভাড়া নিয়ন্ত্রকের কাছে আবেদন করতে পারেন; নিয়ন্ত্রক টাকা ফেরত বা ভাড়ার সঙ্গে সমন্বয়ের নির্দেশ দিতে পারেন, যা আদালতের ডিক্রির মতো কার্যকর হয়।',
      en: 'If the landlord took a premium, deposit, advance above one month’s rent or excess rent that the Act forbids, the tenant can apply to the Rent Controller within six months of paying; the Controller can order a refund or an adjustment, enforced like a court decree.',
    },
    caution: { bn: 'ছয় মাস পেরিয়ে গেলে এই ধারায় আবেদন চলে না; তখন টাকা আদায়ে দেওয়ানি আদালত বা লিগ্যাল এইডের মধ্যস্থতা ভাবতে হবে।', en: 'After six months this application is not open; consider a civil suit or legal-aid mediation for the money.' },
    core: {
      bn: 'বাড়িভাড়া আইন ধারা ১৪: নিষিদ্ধ অগ্রিম, জামানত বা বাড়তি ভাড়া দেওয়ার ছয় মাসের মধ্যে ভাড়া নিয়ন্ত্রকের কাছে আবেদন করলে ফেরত বা সমন্বয়ের আদেশ হতে পারে।',
      en: 'Rent Control Act s.14: within six months of paying a forbidden advance, deposit or excess rent, the Rent Controller can order a refund or adjustment.',
    },
  },
];

const added = [];
for (const s of specs) {
  const page = await getSection(s.url);
  for (const ph of s.phrases) if (!page.text.normalize('NFC').includes(ph.normalize('NFC'))) throw new Error(`${s.id}: phrase not on the official page: ${ph}`);
  const { url, phrases, ...rest } = s;
  added.push({
    id: rest.id, actId: rest.actId, sectionNumber: rest.sectionNumber, primaryCategory: rest.primaryCategory, categories: rest.categories,
    applicableScope: rest.applicableScope, title: rest.title, originalText: page.text,
    originalLanguage: /[\u0980-\u09FF]/.test(page.text) ? 'bn' : 'en',
    plainExplanation: rest.plainExplanation, caution: rest.caution, modelDigest: rest.modelDigest, sourceUrl: url, retrievalDate: RETRIEVED,
    ...(rest.effectiveDate ? { effectiveDate: rest.effectiveDate } : {}),
    legalStatus: 'active', reviewStatus: 'auto_checked', keywords: rest.keywords, relatedProvisions: rest.relatedProvisions,
  });
}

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
upsert(provisions, added);
for (const c of corrections) {
  const p = provisions.find((x) => x.id === c.id);
  for (const ph of c.phrases) if (!p.originalText.normalize('NFC').includes(ph.normalize('NFC'))) throw new Error(`${c.id}: phrase not in the official text: ${ph}`);
  p.plainExplanation = c.plainExplanation;
  if (c.title) p.title = c.title;
  if (c.caution) p.caution = c.caution;
  p.modelDigest = { ...p.modelDigest, coreRuleBn: c.core.bn, coreRuleEn: c.core.en };
  p.reviewStatus = 'auto_checked';
}
const ids = new Set(provisions.map((p) => p.id));
for (const p of added) for (const r of p.relatedProvisions) if (!ids.has(r)) throw new Error(`${p.id}: related ${r} not in corpus`);
write('provisions.json', provisions);

/** Where the new sections belong in the life-event map. */
const TOPIC_PROVISIONS = {
  hindu_marriage_maintenance: ['hindu-separate-1946-2', 'hindu-separate-1946-3'],
  mobile_money_mfs_fraud: ['payment-settlement-24', 'payment-settlement-11', 'contract-72', 'penal-403'],
  cheque_bounce_loans_banks: ['money-lenders-1940-30', 'money-lenders-1940-41'],
  theft_assault_threats_cheating: ['penal-352', 'penal-504', 'penal-294', 'penal-403', 'penal-211', 'penal-182'],
  environment_noise: ['penal-268', 'penal-290'],
  muslim_marriage_divorce_maintenance: ['penal-494', 'penal-495'],
};
const actOf = new Map(provisions.map((p) => [p.id, p.actId]));
const le = read('lifeEvents.json');
for (const st of le.stages) for (const t of st.topics) {
  const extra = TOPIC_PROVISIONS[t.id];
  if (!extra) continue;
  t.provisionIds = [...new Set([...(t.provisionIds || []), ...extra])];
  t.actIds = [...new Set([...(t.actIds || []), ...extra.map((id) => actOf.get(id))])];
}
write('lifeEvents.json', le);
console.log(`[everyday] ${acts.length} acts, ${added.length} provisions added, ${corrections.length} explanations corrected`);
