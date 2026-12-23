/**
 * Corpus audit fixes (2026-12-23). Found while checking the sections people's everyday questions rest on: every
 * number in a plain explanation (years, days, taka) was compared with the numbers in its official text.
 *
 * 1. Cut text. 44 provisions of the Domestic Violence Act 2010, Dowry Prohibition Act 2018, Muslim Family Laws
 *    Ordinance 1961, Parents' Maintenance Act 2013 and Special Marriage Act 1872 held only the first sub-section or
 *    the opening words. Each now holds the whole section from its bdlaws page.
 * 2. Explanations that did not say what the section says (wrong punishment, wrong deadline, or another section's
 *    rule). Each is rewritten from the official text.
 *
 * Everything changed here is marked auto_checked: a person has to review it before it is verified again.
 * Idempotent. Run: node scripts/fix_corpus_audit_2026_12_23.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { getSection } from './bdlaws_section.mjs';

const FILE = path.join(process.cwd(), 'src/data/corpus/provisions.json');
const provisions = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const TODAY = '2026-12-23';
const letters = (t) => t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu, '');

/* 1. Cut text. */
const CUT = [
  ...[1, 2, 3, 4, 5, 6, 7, 11, 12, 14, 15, 16, 19, 20, 21, 22, 25, 26, 27, 28, 31, 37].map((n) => `domestic-${n}`),
  ...[1, 2, 10, 11].map((n) => `dowry-2018-${n}`),
  'mflo-1', 'mflo-7', 'mflo-9', 'mflo-12', 'mflo-13',
  ...[1, 2, 3, 5, 7, 8].map((n) => `parents-care-2013-${n}`),
  ...[2, 4, 6, 7, 8, 14, 23].map((n) => `special-marriage-1872-${n}`),
];
let completed = 0;
for (const id of CUT) {
  const p = byId.get(id);
  const page = await getSection(p.sourceUrl);
  const opening = letters(p.originalText).slice(0, 25);
  if (!letters(page.text).includes(opening)) throw new Error(`${id}: the page does not open like the stored text`);
  if (letters(page.text).length < letters(p.originalText).length) throw new Error(`${id}: the page is shorter than the stored text`);
  if (p.originalText === page.text) continue;
  p.originalText = page.text;
  p.retrievalDate = TODAY;
  p.reviewStatus = 'auto_checked';
  completed += 1;
}

/* 2. Explanations. `check` must be in the official text. */
const FIX = {
  'consumer-61': {
    check: ['৯০ (নব্বই) দিনের মধ্যে'],
    bn: 'ভোক্তা অভিযোগ করার (ধারা ৬০) ৯০ দিনের মধ্যে মামলার জন্য অভিযোগপত্র আদালতে দাখিল না হলে ম্যাজিস্ট্রেট অপরাধটি আমলে নেবেন না।',
    en: 'If the charge sheet is not filed within 90 days of the consumer’s complaint under section 60, the Magistrate will not take cognizance of the offence.',
    caution: { bn: 'আপনার নিজের অভিযোগের সময়সীমা আলাদা: ঘটনার ৩০ দিনের মধ্যে (ধারা ৬০)।', en: 'Your own time limit is separate: complain within 30 days of the cause (section 60).' },
  },
  'consumer-65': {
    check: ['৬০ (ষাট) দিনের মধ্যে'],
    bn: 'ম্যাজিস্ট্রেটের রায় বা আদেশে সংক্ষুব্ধ পক্ষ ৬০ দিনের মধ্যে স্থানীয় সেশন জজের আদালতে আপিল করতে পারে।',
    en: 'A party aggrieved by the Magistrate’s judgment or order can appeal to the local Sessions Judge within 60 days.',
  },
  'domestic-4': {
    check: ['পুলিশ অফিসার', 'অবহিত করিবেন'],
    bn: 'পুলিশ কর্মকর্তা পারিবারিক সহিংসতার খবর পেলে ভুক্তভোগীকে জানাতে বাধ্য যে এই আইনে প্রতিকার পাওয়ার অধিকার আছে, চিকিৎসা ও প্রয়োগকারী কর্মকর্তার সেবা কোথায় পাওয়া যায়, এবং সরকারি খরচে আইনি সহায়তা পাওয়া যায়।',
    en: 'A police officer who learns of domestic violence must tell the victim about the right to remedies under this Act, medical services, the enforcement officer’s services, and legal aid at government cost.',
  },
  'domestic-14': {
    check: ['সুরক্ষা আদেশ প্রদান করিতে পারিবে', 'যোগাযোগ'],
    bn: 'দুই পক্ষকে শুনে আদালত যদি দেখে পারিবারিক সহিংসতা হয়েছে বা হতে পারে, তাহলে সুরক্ষা আদেশ দিয়ে প্রতিপক্ষকে সহিংসতা করা, তাতে সাহায্য বা উসকানি দেওয়া, ভুক্তভোগীর কর্মস্থল বা শিক্ষাপ্রতিষ্ঠানে যাওয়া এবং ফোনে বা অন্যভাবে যোগাযোগ করা থেকে বিরত রাখতে পারে।',
    en: 'After hearing both sides, if domestic violence has happened or is likely, the court can make a protection order stopping the respondent from committing, aiding or provoking violence, going to the victim’s workplace or school, and contacting the victim by phone or otherwise.',
    caution: { bn: 'সুরক্ষা আদেশ ভাঙা আলাদা অপরাধ (ধারা ৩০)।', en: 'Breaching a protection order is itself an offence (section 30).' },
  },
  'domestic-15': {
    check: ['বসবাস আদেশ', 'অংশীদারী বাসগৃহ'],
    bn: 'ভুক্তভোগীর আবেদনে আদালত বসবাস আদেশ দিতে পারে: তাকে সংসারের বাসা থেকে বের করে দেওয়া বা থাকতে বাধা দেওয়া নিষেধ করতে পারে, প্রতিপক্ষকে সেই বাসায় বা অংশে যেতে মানা করতে পারে, এবং দরকারে নিরাপদ আশ্রয় বা বিকল্প বাসার ভাড়ার ব্যবস্থা করাতে পারে।',
    en: 'On the victim’s application the court can make a residence order: forbid evicting the victim from the shared home or obstructing their stay, bar the respondent from that home or part of it, and where needed arrange safe shelter or have the respondent pay rent for another home.',
    caution: { bn: 'বাসা থেকে বের করে দিলে বা দেওয়ার ভয় থাকলে আবেদনে বসবাস আদেশ আলাদা করে চান।', en: 'If you were put out of the home, or fear it, ask for a residence order specifically in your application.' },
  },
  'domestic-16': {
    check: ['ক্ষতিপূরণের জন্য আবেদন', '৬ (ছয়) মাসের মধ্যে'],
    bn: 'সহিংসতায় শারীরিক, মানসিক, আর্থিক বা সম্পত্তির ক্ষতি হলে ভুক্তভোগী মূল আবেদনের সঙ্গে বা আলাদা দরখাস্তে ক্ষতিপূরণ চাইতে পারেন। আদালত ৬ মাসের মধ্যে আবেদন নিষ্পত্তি করবে এবং প্রতিপক্ষকে উপযুক্ত আর্থিক ক্ষতিপূরণ দিতে আদেশ দিতে পারে।',
    en: 'If the violence caused physical, mental, financial or property loss, the victim can ask for compensation in the main application or a separate one. The court decides it within six months and can order the respondent to pay suitable compensation.',
    caution: { bn: 'চিকিৎসার কাগজ, খরচের রসিদ ও ক্ষতির ছবি রাখুন।', en: 'Keep medical papers, expense receipts and photos of the damage.' },
  },
  'domestic-19': {
    check: ['বলবৎ থাকিবে'],
    bn: 'সুরক্ষা আদেশ চলতে থাকে, যতক্ষণ না ভুক্তভোগী নিজে প্রত্যাহারের আবেদন করেন এবং আদালত তা মঞ্জুর করে। পরিস্থিতি বদলালে যে কোনো পক্ষের আবেদনে, দুই পক্ষকে শুনে আদালত আদেশ বদলাতে বা বাতিল করতে পারে।',
    en: 'A protection order stays in force until the victim applies to withdraw it and the court accepts. If circumstances change, the court can alter or revoke an order on either side’s application after hearing both.',
  },
  'domestic-20': {
    check: ['নোটিশ জারীর তারিখ হইতে অনধিক ৬০ (ষাট) কার্যদিবসের মধ্যে'],
    bn: 'ক্ষতিপূরণের আবেদন ছাড়া এই আইনের প্রতিটি আবেদন নোটিশ জারির তারিখ থেকে ৬০ কার্যদিবসের মধ্যে আদালতকে নিষ্পত্তি করতে হবে।',
    en: 'Except for compensation claims, the court must decide every application under this Act within 60 working days of the notice being issued.',
  },
  'domestic-27': {
    title: { bn: 'আবেদন খারিজ ও পুনরুজ্জীবন (ধারা ২৭)', en: 'Dismissal and restoration of an application (Section 27)' },
    check: ['অনুপস্থিতির কারণে', '৩০ (ত্রিশ) কার্যদিবসের মধ্যে'],
    bn: 'আবেদনকারী হাজির না হওয়ায় আবেদন খারিজ হয়ে গেলে, খারিজের ৩০ কার্যদিবসের মধ্যে আবেদন করলে আদালত যুক্তিসঙ্গত মনে করলে মামলাটি যেখানে থেমেছিল সেখান থেকে আবার চালু করতে পারে।',
    en: 'If an application was dismissed because the applicant was absent, the same court can revive it from the stage it had reached, if asked within 30 working days and the reason is reasonable.',
    caution: { bn: 'শুনানির দিন যেতে না পারলে আইনজীবীর মাধ্যমে আগে সময় চান।', en: 'If you cannot attend a hearing, ask for time through your lawyer beforehand.' },
  },
  'domestic-28': {
    title: { bn: 'আপিল (ধারা ২৮)', en: 'Appeal (Section 28)' },
    check: ['৩০ (ত্রিশ) কার্যদিবসের মধ্যে চীফ জুডিসিয়াল ম্যাজিস্ট্রেট'],
    bn: 'এই আইনের কোনো আদেশে সংক্ষুব্ধ পক্ষ ৩০ কার্যদিবসের মধ্যে চিফ জুডিসিয়াল ম্যাজিস্ট্রেট বা (মহানগরে) চিফ মেট্রোপলিটন ম্যাজিস্ট্রেট আদালতে আপিল করতে পারে। আপিল ৬০ কার্যদিবসের মধ্যে নিষ্পত্তি করতে হয়।',
    en: 'A party aggrieved by an order under this Act can appeal within 30 working days to the Chief Judicial Magistrate, or in a metropolitan area the Chief Metropolitan Magistrate. The appeal must be decided within 60 working days.',
    caution: { bn: 'আদেশের কপি তুলে রাখুন এবং ৩০ কার্যদিবসের সময়সীমা পার হতে দেবেন না।', en: 'Get a copy of the order and do not miss the 30-working-day limit.' },
  },
  'domestic-30': {
    check: ['৬(ছয়) মাস', '২ (দুই) বৎসর', '১ (এক) লক্ষ টাকা'],
    bn: 'সুরক্ষা আদেশ বা তার কোনো শর্ত ভাঙলে ছয় মাস পর্যন্ত কারাদণ্ড, বা দশ হাজার টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড। আবার করলে দুই বছর পর্যন্ত কারাদণ্ড, বা এক লক্ষ টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড।',
    en: 'Breaching a protection order or any of its terms carries up to six months in prison, a fine up to 10,000 taka, or both. A repeat carries up to two years, a fine up to 1 lakh taka, or both.',
  },
  'domestic-32': {
    check: ['আইনানুগ কারণ নাই জানিয়াও আবেদন করেন', '১ (এক) বৎসর', '৫০ (পঞ্চাশ) হাজার'],
    bn: 'আইনসঙ্গত কারণ নেই জেনেও কারও ক্ষতি করতে এই আইনে আবেদন করলে এক বছর পর্যন্ত কারাদণ্ড, বা পঞ্চাশ হাজার টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড হতে পারে।',
    en: 'Applying under this Act to harm someone while knowing there is no lawful ground carries up to one year in prison, a fine up to 50,000 taka, or both.',
    caution: { bn: 'প্রমাণ কম থাকা আর জেনেশুনে মিথ্যা আবেদন এক নয়; সত্য ঘটনায় আবেদন করতে ভয় পাবেন না।', en: 'Weak evidence is not the same as a knowingly false application; do not fear applying over real violence.' },
  },
  'family-court-2023-16': {
    check: ['প্রকাশ্য আদালতে', 'কারণসমূহের উল্লেখ থাকিবে'],
    bn: 'পারিবারিক আদালতের রায় বা আদেশ আদালতের ভাষায় লিখিত হবে এবং ঘোষণার সময় প্রকাশ্য আদালতে বিচারক তাতে সই ও তারিখ দেবেন। আপিলযোগ্য রায়ে সিদ্ধান্ত ও তার কারণ লেখা থাকতে হবে।',
    en: 'A Family Court judgment or order must be written in the language of the court, and signed and dated by the judge in open court. A judgment open to appeal must state the decision and its reasons.',
  },
  'labour-19': {
    check: ['১ (এক) বৎসরের অধিককাল', '৩০(ত্রিশ) দিনের', '৪৫ (পঁয়তাল্লিশ) দিনের'],
    bn: 'কোনো মালিকের অধীনে এক বছরের বেশি টানা চাকরিরত অবস্থায় শ্রমিক মারা গেলে মালিক তার মনোনীত ব্যক্তি বা পোষ্যকে প্রতি পূর্ণ বছর (বা ছয় মাসের বেশি সময়) চাকরির জন্য ৩০ দিনের মজুরি দেবেন; কর্মরত অবস্থায় বা কর্মকালীন দুর্ঘটনার কারণে মৃত্যু হলে ৪৫ দিনের মজুরি; অথবা গ্র্যাচুইটি, যেটি বেশি।',
    en: 'If a worker dies after more than one year of continuous service, the employer pays the nominee or dependant, for each completed year (or more than six months), 30 days’ wages, or 45 days’ wages if the death was at work or from a work accident, or gratuity, whichever is higher.',
  },
  'labour-48': {
    check: ['২৬ (ছাব্বিশ) দ্বারা ভাগ'],
    bn: 'প্রসূতি কল্যাণ সুবিধা দৈনিক, সাপ্তাহিক বা মাসিক গড় মজুরি হারে পুরোটা নগদে, ব্যাংক হিসাবে বা ইএফটিতে দিতে হবে। দৈনিক গড় মজুরি বের করতে সর্বশেষ ধার্য মাসিক মোট মজুরিকে ২৬ দিয়ে ভাগ করতে হয়।',
    en: 'Maternity benefit is paid in full at the average daily, weekly or monthly wage, in cash, to a bank account or by EFT. The daily average is the last fixed gross monthly wage divided by 26.',
  },
  'labour-49': {
    check: ['৬০ (ষাট) দিনের মধ্যে মৃত্যুবরণ'],
    bn: 'প্রসূতি কল্যাণ সুবিধার অধিকারী নারী প্রসবকালে বা পরের ৬০ দিনের মধ্যে মারা গেলে, শিশু বেঁচে থাকলে শিশুর দায়িত্ব যিনি নেন তাকে, আর শিশু জীবিত না থাকলে নারীর মনোনীত ব্যক্তি বা আইনগত প্রতিনিধিকে মালিক এই সুবিধা দেবেন।',
    en: 'If a woman entitled to maternity benefit dies in childbirth or within 60 days after, the employer pays the benefit to the person who takes care of the child if it is alive, or otherwise to her nominee or legal representative.',
  },
  'labour-50': {
    check: ['৬০ (ষাট) দিন', 'বঞ্চিত হইবেন না'],
    bn: 'প্রসবের আগের ছয় মাস বা পরের ৬০ দিনের মধ্যে মালিক যথেষ্ট কারণ ছাড়া কোনো নারীকে চাকরি থেকে বাদ দেওয়ার নোটিশ বা আদেশ দিলেও, তিনি যে প্রসূতি কল্যাণ সুবিধা পেতেন তা থেকে বঞ্চিত হবেন না।',
    en: 'If, within six months before or 60 days after delivery, an employer gives notice or an order ending a woman’s job without sufficient cause, she does not lose the maternity benefit she would have received.',
    title: { bn: 'প্রসবের আগে-পরে চাকরি গেলেও প্রসূতি সুবিধা বহাল', en: 'Maternity benefit survives a dismissal around childbirth' },
    caution: { bn: 'চাকরি ফেরত বা অন্য পাওনার দাবি আলাদা; সেজন্য শ্রম আদালত বা ১৬১০৪-এ খোঁজ নিন।', en: 'Getting the job back or other dues is a separate claim; ask 16104 or the Labour Court.' },
  },
  'mflo-7': {
    digestBn: 'মুসলিম পারিবারিক আইন ৭: তালাক উচ্চারণের পর যত শীঘ্র সম্ভব চেয়ারম্যানকে লিখিত নোটিশ ও স্ত্রীকে কপি দিতে হয়। চেয়ারম্যান নোটিশ পাওয়ার ৯০ দিন পর (স্ত্রী গর্ভবতী হলে গর্ভকাল শেষ, যেটি পরে) তালাক কার্যকর হয়। নোটিশ না দিলে এক বছর পর্যন্ত কারাদণ্ড বা দশ হাজার টাকা পর্যন্ত অর্থদণ্ড বা উভয়।',
    digestEn: 'MFLO s.7: after pronouncing talaq the husband must give the Chairman written notice as soon as may be, with a copy to the wife. It takes effect 90 days after the Chairman receives it, or at the end of a pregnancy if later. No notice: up to one year in prison, a fine up to 10,000 taka, or both.',
    check: ['ninety days from the day on which notice', 'Within thirty days', 'ten thousand taka'],
    bn: 'স্বামী তালাক দিতে চাইলে যে ভাবেই তালাক উচ্চারণ করুন, যত তাড়াতাড়ি সম্ভব চেয়ারম্যানকে লিখিত নোটিশ দিতে হবে এবং স্ত্রীকে তার কপি দিতে হবে। চেয়ারম্যান নোটিশ পাওয়ার দিন থেকে ৯০ দিন না গেলে তালাক কার্যকর হয় না; স্ত্রী গর্ভবতী থাকলে ৯০ দিন বা গর্ভকাল, যেটি পরে শেষ হয়। এর মধ্যে ৩০ দিনের ভেতর সালিশি পরিষদ মীমাংসার চেষ্টা করবে। নোটিশ না দিলে এক বছর পর্যন্ত কারাদণ্ড, বা দশ হাজার টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড হতে পারে।',
    en: 'A man who wants to divorce must, as soon as possible after pronouncing talaq in any form, give the Chairman written notice and supply a copy to his wife. The talaq does not take effect until 90 days after the Chairman receives the notice, or if she is pregnant, until the later of that and the end of the pregnancy. Within 30 days the Chairman forms an Arbitration Council to try to reconcile them. Not giving notice carries up to one year in prison, a fine up to 10,000 taka, or both.',
  },
  'penal-385': {
    check: ['fourteen years and shall not be less than five years'],
    bn: 'চাঁদা আদায়ের জন্য কাউকে ক্ষতির ভয় দেখালে বা দেখানোর চেষ্টা করলেই অপরাধ, টাকা না পেলেও। শাস্তি পাঁচ থেকে চৌদ্দ বছর পর্যন্ত কারাদণ্ড, বা অর্থদণ্ড, বা উভয় দণ্ড।',
    en: 'Putting someone in fear of injury in order to extort, or trying to, is an offence even if no money changes hands. The punishment is five to fourteen years in prison, a fine, or both.',
  },
  'pornography-8': {
    digestBn: 'পর্নোগ্রাফি আইন ৮: (১) তৈরি বা জ্ঞাতে-অজ্ঞাতে ধারণ: ৭ বছর ও ২ লাখ টাকা পর্যন্ত; (২) মর্যাদাহানি, ভয় দেখিয়ে সুবিধা আদায় বা মানসিক নির্যাতন: ৫ বছর ও ২ লাখ; (৩) ইন্টারনেট বা মোবাইলে সরবরাহ: ৫ বছর ও ২ লাখ; (৪)-(৫) প্রদর্শন, বিক্রি বা প্রচার: ২ বছর ও ১ লাখ; (৬) শিশু পর্নোগ্রাফি: ১০ বছর ও ৫ লাখ টাকা পর্যন্ত।',
    digestEn: 'Pornography Act s.8, up to: (1) producing or recording, with or without knowledge: 7 years and 2 lakh taka; (2) harming dignity, extorting or tormenting with it: 5 years and 2 lakh; (3) supply by internet or mobile: 5 years and 2 lakh; (4)-(5) display, sale or publicity: 2 years and 1 lakh; (6) child pornography: 10 years and 5 lakh.',
    title: { bn: 'পর্নোগ্রাফি অপরাধের দণ্ড (ব্ল্যাকমেইল, ধারণ, অনলাইনে ছড়ানো ও শিশু পর্নোগ্রাফি)', en: 'Punishments for pornography offences (blackmail, recording, online supply, child pornography)' },
    check: ['৭ (সাত) বৎসর', '৫ (পাঁচ) বৎসর', '১০ (দশ) বৎসর'],
    bn: 'ধারা ৮-এর প্রধান সাজা: (১) পর্নোগ্রাফি তৈরি করা, বা কাউকে বাধ্য করে বা প্রলোভনে ফেলে তার জ্ঞাতে বা অজ্ঞাতে ছবি বা ভিডিও ধারণ: সর্বোচ্চ ৭ বছর সশ্রম কারাদণ্ড ও ২ লাখ টাকা পর্যন্ত অর্থদণ্ড; (২) এর মাধ্যমে মর্যাদাহানি, ভয় দেখিয়ে টাকা বা সুবিধা আদায়, বা মানসিক নির্যাতন: সর্বোচ্চ ৫ বছর ও ২ লাখ টাকা; (৩) ইন্টারনেট, মোবাইল বা অন্য ডিভাইসে সরবরাহ: সর্বোচ্চ ৫ বছর ও ২ লাখ টাকা; (৪)-(৫) প্রদর্শন করে গণ-উপদ্রব, বিক্রি, ভাড়া বা প্রচার: সর্বোচ্চ ২ বছর ও ১ লাখ টাকা; (৬) শিশু পর্নোগ্রাফি: সর্বোচ্চ ১০ বছর ও ৫ লাখ টাকা।',
    en: 'Main punishments in section 8: (1) producing pornography, or forcing or luring someone and recording them with or without their knowledge: up to 7 years’ rigorous imprisonment and a fine up to 2 lakh taka; (2) using it to harm someone’s dignity, extort money or favours, or torment them: up to 5 years and 2 lakh; (3) supplying it by internet, mobile or another device: up to 5 years and 2 lakh; (4)-(5) public nuisance by display, sale, hire or publicity: up to 2 years and 1 lakh; (6) child pornography: up to 10 years and 5 lakh.',
  },
  'pornography-8-1': {
    title: { bn: 'পর্নোগ্রাফি তৈরি বা প্রলোভনে ফেলে ছবি-ভিডিও ধারণের দণ্ড (সর্বোচ্চ ৭ বছর কারাদণ্ড)', en: 'Producing pornography or recording someone lured into it (up to 7 years)' },
    check: ['তাহার জ্ঞাতে বা অজ্ঞাতে স্থির চিত্র', '৭ (সাত) বৎসর'],
    bn: '৮(১) উপধারা অনুযায়ী পর্নোগ্রাফি তৈরি করলে, কাউকে এতে অংশ নিতে বাধ্য করলে, বা প্রলোভনে ফেলে অংশ নিইয়ে তার জ্ঞাতে বা অজ্ঞাতে ছবি বা ভিডিও ধারণ করলে সর্বোচ্চ ৭ বছর সশ্রম কারাদণ্ড এবং ২ লাখ টাকা পর্যন্ত অর্থদণ্ড হতে পারে।',
    en: 'Under section 8(1), producing pornography, forcing someone to take part, or luring them into it and recording photos or video with or without their knowledge carries up to 7 years’ rigorous imprisonment and a fine up to 2 lakh taka.',
    caution: { bn: 'এই আইনের অপরাধ আমলযোগ্য; গোপন ক্যামেরা পেলে সেটি সরাবেন না, পুলিশকে জানান।', en: 'Offences under this Act are cognizable; if you find a hidden camera, leave it in place and call the police.' },
  },
  'pornography-8-3': {
    title: { bn: 'ইন্টারনেট বা মোবাইলে পর্নোগ্রাফি ছড়ানোর দণ্ড (সর্বোচ্চ ৫ বছর কারাদণ্ড)', en: 'Supplying pornography by internet or mobile (up to 5 years)' },
    check: ['মোবাইল ফোন বা অন্য কোন ইলেকট্রনিক ডিভাইসের মাধ্যমে পর্নোগ্রাফি সরবরাহ'],
    bn: '৮(৩) উপধারা অনুযায়ী ইন্টারনেট, ওয়েবসাইট, মোবাইল ফোন বা অন্য ইলেকট্রনিক ডিভাইসে পর্নোগ্রাফি (যেমন কারও অন্তরঙ্গ ছবি বা ভিডিও) সরবরাহ করলে সর্বোচ্চ ৫ বছর সশ্রম কারাদণ্ড এবং ২ লাখ টাকা পর্যন্ত অর্থদণ্ড হতে পারে।',
    en: 'Under section 8(3), supplying pornography (such as someone’s intimate photo or video) by internet, website, mobile phone or another electronic device carries up to 5 years’ rigorous imprisonment and a fine up to 2 lakh taka.',
    caution: { bn: 'অন্যের পাঠানো এমন ছবি বা ভিডিও ফরোয়ার্ড করাও সরবরাহ হিসেবে ধরা হতে পারে।', en: 'Forwarding such a photo or video sent by someone else may also count as supplying it.' },
    keywords: ['intimate photo spread online', 'intimate video leaked', 'pornography internet mobile supply', 'ছবি ভাইরাল', 'ভিডিও ছড়িয়ে দিয়েছে', 'অন্তরঙ্গ ছবি ইন্টারনেটে', 'chobi viral', 'video chere diyeche', 'পর্নোগ্রাফি নিয়ন্ত্রণ আইন ধারা ৮(৩)'],
  },
  'pornography-8-4': {
    title: { bn: 'পর্নোগ্রাফি প্রদর্শন করে গণ-উপদ্রবের দণ্ড (সর্বোচ্চ ২ বছর কারাদণ্ড)', en: 'Public nuisance by displaying pornography (up to 2 years)' },
    check: ['প্রদর্শনের মাধ্যমে গণউপদ্রব'],
    bn: '৮(৪) উপধারা অনুযায়ী পর্নোগ্রাফি দেখিয়ে গণ-উপদ্রব সৃষ্টি করলে সর্বোচ্চ ২ বছর সশ্রম কারাদণ্ড এবং ১ লাখ টাকা পর্যন্ত অর্থদণ্ড হতে পারে।',
    en: 'Under section 8(4), causing a public nuisance by displaying pornography carries up to 2 years’ rigorous imprisonment and a fine up to 1 lakh taka.',
    caution: { bn: 'ইন্টারনেট বা মোবাইলে ছড়ালে উপধারা (৩) খাটে, যার সাজা বেশি।', en: 'Spreading it by internet or mobile falls under sub-section (3), which is punished more heavily.' },
  },
  'pornography-8-5': {
    title: { bn: 'পর্নোগ্রাফি বিক্রি, ভাড়া, বিতরণ, প্রচার বা সংরক্ষণের দণ্ড (সর্বোচ্চ ২ বছর কারাদণ্ড)', en: 'Selling, hiring, distributing, publicising or keeping pornography (up to 2 years)' },
    check: ['বিজ্ঞাপন প্রচার করিলে', '২ (দুই) বৎসর'],
    bn: '৮(৫) উপধারা অনুযায়ী পর্নোগ্রাফি বিক্রি, ভাড়া, বিতরণ, সরবরাহ, প্রকাশ্যে প্রদর্শন বা প্রচার করলে, এসব কাজের জন্য তৈরি, পরিবহন বা সংরক্ষণ করলে, বা কোথায় পাওয়া যায় তার বিজ্ঞাপন দিলে সর্বোচ্চ ২ বছর সশ্রম কারাদণ্ড এবং ১ লাখ টাকা পর্যন্ত অর্থদণ্ড হতে পারে।',
    en: 'Under section 8(5), selling, hiring out, distributing, supplying, publicly displaying or publicising pornography, making, carrying or keeping it for that, or advertising where to get it carries up to 2 years’ rigorous imprisonment and a fine up to 1 lakh taka.',
    caution: { bn: 'যারা সরাসরি জড়িত বা সাহায্য করে, উপধারা (৭) অনুযায়ী তাদের সাজাও একই।', en: 'Under sub-section (7), everyone directly involved or assisting faces the same punishment.' },
  },
  'pornography-8-6': {
    title: { bn: 'শিশু পর্নোগ্রাফির দণ্ড (সর্বোচ্চ ১০ বছর কারাদণ্ড)', en: 'Child pornography (up to 10 years)' },
    check: ['কোন শিশুকে ব্যবহার করিয়া পর্নোগ্রাফি', '১০ (দশ) বৎসর', '৫,০০,০০০'],
    bn: '৮(৬) উপধারা অনুযায়ী শিশুকে ব্যবহার করে পর্নোগ্রাফি তৈরি, বিতরণ বা প্রকাশ করলে, অথবা শিশু পর্নোগ্রাফি বিক্রি, সরবরাহ, প্রদর্শন বা বিজ্ঞাপন প্রচার করলে সর্বোচ্চ ১০ বছর সশ্রম কারাদণ্ড এবং ৫ লাখ টাকা পর্যন্ত অর্থদণ্ড হতে পারে।',
    en: 'Under section 8(6), using a child to produce, distribute or publish pornography, or selling, supplying, displaying or advertising child pornography carries up to 10 years’ rigorous imprisonment and a fine up to 5 lakh taka.',
    caution: { bn: 'শিশুর এমন ছবি বা ভিডিও পেলে কাউকে ফরোয়ার্ড করবেন না; থানায় বা ৯৯৯-এ জানান।', en: 'If you come across such a photo or video of a child, do not forward it; report it to the police or 999.' },
    keywords: ['child pornography', 'child sexual abuse material', 'শিশু পর্নোগ্রাফি', 'শিশুর নগ্ন ছবি', 'shishu pornography', 'baccar kharap chobi', 'পর্নোগ্রাফি নিয়ন্ত্রণ আইন ধারা ৮(৬)'],
  },
  'pornography-11': {
    check: ['ফৌজদারী কার্যবিধিতে বর্ণিত পদ্ধতি অনুযায়ী', 'বিশেষ আদালত বা ট্রাইব্যুনালকে'],
    bn: 'পর্নোগ্রাফি নিয়ন্ত্রণ আইনের অপরাধের বিচার ফৌজদারি কার্যবিধির পদ্ধতিতে হয়; সরকার গেজেটে প্রজ্ঞাপন দিয়ে কোনো বিশেষ আদালত বা ট্রাইব্যুনালকেও এই বিচারের ক্ষমতা দিতে পারে।',
    en: 'Offences under the Pornography Control Act are tried under the Code of Criminal Procedure; the government can, by gazette, also empower a special court or tribunal to try them.',
  },
  'premises-rent-6': {
    check: ['সূর্যোদয় হইতে সূর্যাস্তের মধ্যে'],
    bn: 'তদন্তের জন্য ভাড়া নিয়ন্ত্রক, বা তিনি ক্ষমতা দিলে তার অধীন কর্মকর্তা, সূর্যোদয় থেকে সূর্যাস্তের মধ্যে যে কোনো সময় বাড়িতে ঢুকে পরিদর্শন করতে পারেন এবং লিখিত আদেশে হিসাব বা দলিল দেখাতে বলতে পারেন।',
    en: 'For an inquiry, the Rent Controller, or an officer the Controller empowers, can enter and inspect a house at any time between sunrise and sunset, and can order accounts or documents to be produced.',
  },
  'premises-rent-8': {
    check: ['পরস্পর সম্মত হইয়া অতিরিক্ত ভাড়া নির্ধারণ'],
    bn: 'ভাড়া দেওয়ার পর বাড়িওয়ালা নিজ খরচে (সাধারণ মেরামত নয়) বাড়িতে কিছু যোগ, উন্নয়ন বা পরিবর্তন করলে বা আসবাব দিলে, দুই পক্ষ একমত হয়ে বাড়তি ভাড়া ঠিক করতে পারে।',
    en: 'If, after letting, the landlord pays for additions, improvements or alterations (not ordinary repairs) or supplies furniture, landlord and tenant can agree on an additional rent.',
    caution: { bn: 'বাড়িওয়ালা একা এই বাড়তি ভাড়া চাপাতে পারেন না; দুই পক্ষের সম্মতি লাগে।', en: 'The landlord cannot impose this alone; both sides must agree.' },
  },
  'premises-rent-16': {
    check: ['অব্যবহিত পরের মাস হইতে', 'প্রতি দুই ব'],
    bn: 'মানসম্মত ভাড়া ঠিক করার সময় ভাড়া বাড়ানো বা কমানো হলে তা দরখাস্তের তারিখের পরের মাস থেকে কার্যকর হয়। বাড়িওয়ালা বা ভাড়াটিয়ার আবেদনে ভাড়া নিয়ন্ত্রক প্রতি দুই বছর পর মানসম্মত ভাড়া আবার ঠিক করতে পারেন।',
    en: 'When the standard rent is fixed higher or lower, it applies from the month after the application. On the landlord’s or tenant’s application, the Rent Controller can fix the standard rent again after every two years.',
  },
  'premises-rent-24': {
    check: ['পাঁচশত টাকা পর্যন্ত', 'এক হাজার টাকা পর্যন্ত'],
    bn: 'যে ভাড়াটিয়াকে আইনত উচ্ছেদ করা যায় না, তার বাসার পানি, বিদ্যুৎ, গ্যাস বা ভাড়ার শর্তের অন্য কোনো সুবিধা (মেরামত বা পৌর কর্তৃপক্ষের নির্দেশ ছাড়া) ইচ্ছা করে বন্ধ করলে ভাড়াটিয়ার অভিযোগে প্রথমবার পাঁচশ টাকা পর্যন্ত, পরে প্রতিবার এক হাজার টাকা পর্যন্ত অর্থদণ্ড হতে পারে।',
    en: 'Deliberately cutting off water, power, gas or another service that comes with the tenancy (other than for repairs or on municipal orders), when the tenant cannot lawfully be evicted, is punishable on the tenant’s complaint with a fine up to 500 taka the first time and up to 1,000 taka each later time.',
    caution: { bn: 'জরিমানার অঙ্ক কম, তাই দ্রুত সংযোগ ফেরত পেতে ভাড়া নিয়ন্ত্রকের কাছেও আবেদন করুন।', en: 'The fine is small, so also apply to the Rent Controller to get the supply back.' },
  },
  'real-estate-27': {
    title: { bn: 'চুক্তি করে কাজ না করা বা ফেলে রাখা: প্রতারণামূলক অপরাধ (ধারা ২৭)', en: 'Taking a contract and leaving the project undone: a fraud offence (Section 27)' },
    check: ['প্রতারণামূলক অপরাধ', '২ (দুই) বৎসর', '২০ (বিশ) লক্ষ'],
    bn: 'ডেভেলপার জমির মালিকের সঙ্গে চুক্তি করে বা ক্রেতাকে বরাদ্দপত্র দিয়ে কাজ শুরু না করলে, বা বিনা কারণে মাঝপথে ফেলে রাখলে এবং সেজন্য কোনো আর্থিক সুবিধাও না দিলে তা প্রতারণামূলক অপরাধ। শাস্তি দুই বছর পর্যন্ত কারাদণ্ড, বা বিশ লক্ষ টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড।',
    en: 'It is a fraud offence for a developer to sign with a landowner, or give a buyer an allotment letter, and then not start, or leave the work unfinished without reason, while giving them no financial benefit for it. It carries up to two years in prison, a fine up to 20 lakh taka, or both.',
  },
  'bsti-25': {
    check: ['৩ (তিন) মাসের মধ্যে'],
    bn: 'বিএসটিআইয়ের লাইসেন্স সংক্রান্ত আদেশে সংক্ষুব্ধ ব্যক্তি সিদ্ধান্ত পাওয়ার ৩ মাসের মধ্যে নির্ধারিত ফি দিয়ে সরকারের কাছে আপিল করতে পারেন।',
    en: 'A person aggrieved by a BSTI licence order can appeal to the government within 3 months of receiving the decision, on paying the prescribed fee.',
  },
  'bsti-29': {
    check: ['৪(চার) বৎসর', '৫০(পঞ্চাশ) হাজার'],
    bn: 'ধারা ২১-এর প্রজ্ঞাপনের বিধান লঙ্ঘন করলে চার বছর পর্যন্ত কারাদণ্ড, বা পঞ্চাশ হাজার থেকে দুই লক্ষ টাকা অর্থদণ্ড, বা উভয় দণ্ড।',
    en: 'Breaching a notification under section 21 carries up to four years in prison, a fine of 50,000 to 2 lakh taka, or both.',
  },
  'bsti-31': {
    check: ['১(এক) লক্ষ', '২৫ (পঁচিশ) হাজার'],
    bn: 'এই আইন, বিধি বা প্রবিধান লঙ্ঘনের জন্য আলাদা শাস্তি বলা না থাকলে পঁচিশ হাজার থেকে এক লক্ষ টাকা পর্যন্ত অর্থদণ্ড।',
    en: 'Where no other punishment is given, breaching this Act, its rules or regulations carries a fine of 25,000 to 1 lakh taka.',
  },
};
const nfc = (s) => s.normalize('NFC');
for (const [id, f] of Object.entries(FIX)) {
  const p = byId.get(id);
  if (!p) throw new Error(`${id} is not in the corpus`);
  for (const c of f.check) if (!nfc(p.originalText).includes(nfc(c))) throw new Error(`${id}: not in the official text: ${c}`);
  p.plainExplanation = { bn: f.bn, en: f.en };
  p.modelDigest = { ...p.modelDigest, coreRuleBn: f.digestBn || f.bn, coreRuleEn: f.digestEn || f.en };
  if (f.title) p.title = f.title;
  if (f.caution) p.caution = f.caution;
  if (f.keywords) p.keywords = f.keywords;
  p.reviewStatus = 'auto_checked';
}

fs.writeFileSync(FILE, JSON.stringify(provisions, null, 2) + '\n', 'utf8');
console.log(`[audit-fix] ${completed} cut texts completed (${CUT.length} checked), ${Object.keys(FIX).length} explanations rewritten`);
