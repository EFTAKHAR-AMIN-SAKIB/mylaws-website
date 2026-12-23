/**
 * Four entries that could mislead (2026-12-23). Run it after the other fix scripts of the same day.
 *
 * 1. mflo-5 was stored as active although the 1974 Act omitted it.
 * 2. Personal Data Protection Act 2026: s.1(3) says ss.23 and 31 to 35 start only on a date the Government names
 *    after 18 months from promulgation. The complaint, fine and compensation entries said nothing about it. The other
 *    sections count from 6 November 2025. The Authority is the National Data Management Authority (s.2(4)).
 * 3. special-marriage-1872-2: the ages 18 and 14 now stand beside the ages of the 2017 Act in the explanation too.
 * 4. e-Passport delivery: the fee page counts days, the Citizen's Charter counts working days after a favourable
 *    police report. Both are now stated together.
 *
 * Everything changed is auto_checked. Idempotent. Run: node scripts/fix_corpus_status_2026_12_23.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import { getSection } from './bdlaws_section.mjs';

const FILE = 'src/data/corpus/provisions.json';
const PROC = 'src/data/corpus/procedures.json';
const provisions = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const before = new Map(provisions.map((p) => [p.id, JSON.stringify(p)]));
const flat = (s) => s.normalize('NFC').replace(/\s+/g, ' ');
const must = (text, phrase) => {
  if (!flat(text).includes(flat(phrase))) throw new Error(`the official text does not say "${phrase}"`);
};
const append = (text, extra) => (text.includes(extra) ? text : `${text.trim()} ${extra}`);
const prepend = (text, extra) => (text.includes(extra) ? text : `${extra} ${text.trim()}`);

/* 1 */
const mflo5 = byId.get('mflo-5');
must(mflo5.originalText, 'Omitted by section 15 of the Muslim Marriages and Divorces (Registration) Act, 1974');
mflo5.legalStatus = 'repealed';
mflo5.applicableScope = 'repealed_reference';

/* 2 */
const LAW = (n) => `https://bdlaws.minlaw.gov.bd/act-1692/section-${n}.html`;
must((await getSection(LAW(57267))).text, 'ধারা ২৩ এবং ধারা ৩১ হইতে ৩৫ ব্যতীত, এই আইন ৬ নভেম্বর, ২০২৫ তারিখে কার্যকর হইয়াছে বলিয়া গণ্য হইবে, এবং আইনটি জারির পরবর্তী ১৮ (আঠারো) মাস অতিবাহিত হইবার পর');
must((await getSection(LAW(57268))).text, 'অধীন প্রতিষ্ঠিত জাতীয় উপাত্ত ব্যবস্থাপনা কর্তৃপক্ষ');
const LATER = {
  bn: 'এই ধারা এখনো চালু হয়নি: আইনের ধারা ১(৩) অনুযায়ী আইন জারির ১৮ মাস পর সরকার গেজেটে যে তারিখ দেবে, তখন থেকে কার্যকর হবে।',
  en: 'Not in force yet: under section 1(3) it starts on a date the Government sets by gazette after 18 months from promulgation.',
};
const SHORT = {
  'dpdp-31': { bn: 'তখন তথ্যের অধিকার লঙ্ঘিত হলে কর্তৃপক্ষের কাছে অভিযোগ করা যাবে (ধারা ৩১)।', en: 'From then, anyone may complain to the Authority about a breach of data rights (s.31).' },
  'dpdp-32': { bn: 'তখন ডেটা অধিকার লঙ্ঘনে অনধিক ২৫ লক্ষ, গুরুত্বপূর্ণ উপাত্ত-জিম্মাদারে অনধিক ৫০ লক্ষ টাকা প্রশাসনিক জরিমানা হবে (ধারা ৩২)।', en: 'From then, an administrative fine of up to 25 lakh taka for breaching data rights, up to 50 lakh for a significant data fiduciary (s.32).' },
  'dpdp-35': { bn: 'তখন কর্তৃপক্ষ জরিমানার অতিরিক্ত ক্ষতিপূরণ নির্ধারণ করতে পারবে (ধারা ৩৫)।', en: 'From then, the Authority may set compensation in addition to the fine (s.35).' },
};
for (const p of provisions.filter((x) => x.actId === 'act_personal_data_protection_2026')) {
  if (p.modelDigest?.forum === 'ব্যক্তিগত উপাত্ত সুরক্ষা কর্তৃপক্ষ') p.modelDigest.forum = 'জাতীয় উপাত্ত ব্যবস্থাপনা কর্তৃপক্ষ (National Data Management Authority)';
  const short = SHORT[p.id];
  if (!short) {
    p.effectiveDate = '2025-11-06';
    continue;
  }
  p.legalStatus = 'transitional';
  delete p.effectiveDate;
  for (const l of ['bn', 'en']) p.plainExplanation[l] = prepend(p.plainExplanation[l], LATER[l]);
  p.modelDigest.coreRuleBn = `${LATER.bn} ${short.bn}`;
  p.modelDigest.coreRuleEn = `${LATER.en} ${short.en}`;
}

/* 3 */
const sm = byId.get('special-marriage-1872-2');
must(sm.originalText, 'the man must have completed his age of eighteen years, and the woman her age of fourteen years');
const AGE = {
  bn: 'তবে বাল্যবিবাহ নিরোধ আইন, ২০১৭ অনুযায়ী এখন বিয়ের ন্যূনতম বয়স ছেলের ২১ ও মেয়ের ১৮।',
  en: 'But the Child Marriage Restraint Act, 2017 now sets the minimum age at 21 for men and 18 for women.',
};
for (const l of ['bn', 'en']) sm.plainExplanation[l] = append(sm.plainExplanation[l], AGE[l]);
sm.modelDigest.coreRuleBn = `দুজনেই হিন্দু, বৌদ্ধ, শিখ বা জৈন হলে, বা কেউই ধারায় বলা ধর্ম পালন না করলে এই আইনে বিয়ে করা যায়। জীবিত স্বামী-স্ত্রী থাকা চলবে না; ২১-এর কম হলে অভিভাবকের সম্মতি; নিষিদ্ধ আত্মীয়তা চলবে না। ধারায় বয়স ১৮ ও ১৪ লেখা। ${AGE.bn}`;
sm.modelDigest.coreRuleEn = `Two people may marry under this Act if both are Hindu, Buddhist, Sikh or Jaina, or neither professes a religion it names. No living spouse; a guardian's consent under 21; no prohibited kinship. The section says 18 and 14. ${AGE.en}`;

/* 4. Read on dip.gov.bd, service 1 of the Citizen's Charter, 2026-12-23. */
const CHARTER = 'সময়সীমা (দেশে): ক. সাধারণ ফি এবং অনুকুল পুলিশ প্রতিবেদন প্রাপ্তি সাপেক্ষে ১৫ কর্মদিবসের মধ্যে। খ. জরুরি ফি এবং পুলিশ প্রতিবেদন প্রাপ্তি সাপেক্ষে ৭ কর্মদিবসের মধ্যে।';
const BOTH = {
  bn: 'DIP-এর সেবা প্রদান প্রতিশ্রুতিতে সময় কর্মদিবসে লেখা: সাধারণ ১৫, জরুরি ৭ কর্মদিবস, অনুকূল পুলিশ প্রতিবেদন পাওয়ার শর্তে। তাই পুলিশ প্রতিবেদনে দেরি হলে পাসপোর্টেও দেরি হতে পারে।',
  en: "The DIP Citizen's Charter counts working days: 15 for regular and 7 for urgent, subject to a favourable police report. So a late police report can delay the passport.",
};
const charter = byId.get('passport-dip-citizens-charter');
charter.originalText = charter.originalText.includes(CHARTER) ? charter.originalText : `${charter.originalText.trim()}\n${CHARTER}`;
const fee = byId.get('passport-dip-fee-schedule');
const proc = JSON.parse(fs.readFileSync(PROC, 'utf8'));
const limits = (Array.isArray(proc) ? proc : proc.procedures).map((x) => x.timeLimit).filter((t) => t?.sourceId === 'passport-dip-fee-schedule');
if (limits.length === 0) throw new Error('passport procedure time limit not found');
for (const l of ['bn', 'en']) {
  charter.plainExplanation[l] = append(charter.plainExplanation[l], BOTH[l]);
  fee.caution[l] = append(fee.caution[l], BOTH[l]);
  for (const t of limits) t[l] = append(t[l], BOTH[l]);
}

let changed = 0;
for (const p of provisions) {
  if (JSON.stringify(p) === before.get(p.id)) continue;
  p.reviewStatus = 'auto_checked';
  for (const k of ['coreRuleBn', 'coreRuleEn']) if ((p.modelDigest?.[k] || '').length > 400) throw new Error(`${p.id} ${k} is over 400 characters`);
  changed += 1;
}
fs.writeFileSync(FILE, `${JSON.stringify(provisions, null, 2)}${fs.readFileSync(FILE, 'utf8').endsWith('\n') ? '\n' : ''}`);
fs.writeFileSync(PROC, `${JSON.stringify(proc, null, 2)}${fs.readFileSync(PROC, 'utf8').endsWith('\n') ? '\n' : ''}`);
console.log(`[fix-status] ${changed} provisions changed`);
