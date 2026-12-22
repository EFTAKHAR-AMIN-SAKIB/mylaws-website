/**
 * Wave 2.2 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): succession certificate.
 *
 * The Succession Act 1925 Part X (ss.370–389) is already in the corpus (verified). Section 390 is "[Omitted]" in
 * the Bangladesh text (bdlaws act-138, checked 2026-12-22), so Part X is complete. This script adds:
 *   - provisions.json  courtfees-sch1-11: Court-fees Act 1870, Schedule I, Article 11 (the court fee on a succession
 *                      certificate), from the official bdlaws schedule PDF; text read from
 *                      docs/official_sources/converted/court_fees_schedule.txt and checked against the rendered page 9
 *   - procedures.json  proc_succession_certificate (auto_checked), every step on Part X of the Act
 *   - lifeEvents.json  the old_age_death_inheritance / succession_certificate topic
 *
 * Idempotent. Run: node scripts/ingest_wave2_succession.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadConverted } from './lib/convertedSource.mjs';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v) => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + '\n', 'utf8');

const { header, lines } = loadConverted('court_fees_schedule');
const SCHEDULE_URL = header.source;
const RETRIEVED = header.retrieved;
if (header.sha256 !== '6d57ea4cdd6a10e7fe3d56ec6c118bfa8c6fe54f3e84e90fc77629e7947ca377') {
  throw new Error(`the Court-fees schedule PDF changed (sha256 ${header.sha256}); check Article 11 on the page again`);
}
const ACT_URL = 'https://bdlaws.minlaw.gov.bd/act-138.html';

// Article 11, cell by cell as on the rendered page (pdftotext -raw splits the last row over a page break).
const text = lines.join('\n');
const art = text.slice(text.indexOf('11. Certificate under the'), text.indexOf('12. Application to the High'));
const cells = [
  'When such amount or value of\nany debts or securities specified in\nthe certificate under section 374\nof the Act exceeds taka twenty\nthousand but dose not exceed taka\none lakh',
  'When the amount or value of any\ndebts or securities specified in the\ncertificate under section 374 of\nthe Act exceeds taka one lakh',
  'When the aggregate amount or\nvalue of any debts or securities\nspecified in the certificate and of\nany debts or securities to which\nthe certificate has been extended\nunder section 376 of the Act\nexceeds taka twenty thousand but\ndoes not exceed taka one lakh',
  'One per centum',
  'Two per centum',
  'One percentum of such\naggregate.',
  'Two per centum of such\naggregate.',
  'any debts or securities to which\nthe certificate has been extended\nunder section 376 of the Act\nexceeds taka one lakh',
  'When the aggregate amount or\nvalue of any debts or securities\nspecified in the certificate and of\nTwo per centum of such\naggregate.',
  '(1) The amount of a debt is the\namount including interest on\nthe pay on which the\ninclusion of the debt in the\ncertificate is applied for, so\nfar as such amount can be\nascertained.',
];
for (const c of cells) if (!art.includes(c)) throw new Error(`Article 11: cell not found in the converted text: ${c.slice(0, 40)}`);
const flat = (s) => s.replace(/\s*\n\s*/g, ' ').trim();
const note2 = flat(art.slice(art.indexOf('(2) Whether or not any power'), art.indexOf('ascertained.', art.indexOf('(2) Whether')) + 'ascertained.'.length));
const ARTICLE_11 = [
  'SCHEDULE I. A. Ad valorem fees. Number | Proper fees (Taka)',
  `11. Certificate under the Succession Act, 1925. | ${flat(cells[0])} | ${cells[3]}`,
  `| ${flat(cells[1])} | ${cells[4]}`,
  `| ${flat(cells[2])} | ${flat(cells[5])}`,
  '| When the aggregate amount or value of any debts or securities specified in the certificate and of any debts or securities to which the certificate has been extended under section 376 of the Act exceeds taka one lakh | Two per centum of such aggregate.',
  `Notes: ${flat(cells[9])}`,
  note2,
].join('\n');

const courtFeeProvision = {
  id: 'courtfees-sch1-11',
  actId: 'act_court_fees_1870',
  sectionNumber: 'Schedule I, Article 11',
  primaryCategory: 'family',
  categories: ['family', 'rights'],
  applicableScope: 'private_dispute',
  title: {
    bn: 'সাকসেশন সার্টিফিকেটের কোর্ট ফি: ২০ হাজার থেকে ১ লাখ টাকায় ১%, ১ লাখের বেশি হলে ২% (কোর্ট-ফি আইনের তফসিল ১, অনুচ্ছেদ ১১)',
    en: 'Court fee on a succession certificate: 1% from 20,000 to 1 lakh taka, 2% above 1 lakh (Court-fees Act, Schedule I, Article 11)',
  },
  originalText: ARTICLE_11,
  originalLanguage: 'en',
  plainExplanation: {
    bn: 'সাকসেশন সার্টিফিকেটে যে পাওনা ও সিকিউরিটি (ব্যাংকের টাকা, সঞ্চয়পত্র, শেয়ার ইত্যাদি) লেখা থাকবে, তার মোট পরিমাণ বা মূল্যের ওপর কোর্ট ফি: ২০,০০০ টাকার বেশি থেকে ১ লাখ টাকা পর্যন্ত হলে ১%; ১ লাখ টাকার বেশি হলে ২%। পরে সার্টিফিকেট আরও পাওনায় বাড়ানো (ধারা ৩৭৬) হলে মোট পরিমাণের ওপর একই হারে ফি। পাওনার পরিমাণ ধরা হয় আবেদনের দিন পর্যন্ত সুদসহ, আর সিকিউরিটির মূল্য ধরা হয় আবেদনের দিনের বাজারমূল্যে। মৃতের ওয়ারিশ আবেদন করলে ফি আগে জমা দিতে হয় না: সার্টিফিকেট মঞ্জুর হলে বিচারক ব্যাংক বা প্রতিষ্ঠানকে মৃতের টাকা থেকেই ফি ট্রেজারিতে জমা দিতে বলেন (উত্তরাধিকার আইনের ধারা ৩৭৯)।',
    en: 'The court fee is charged on the total amount or value of the debts and securities (bank money, savings certificates, shares and so on) named in the succession certificate: 1% when it is over 20,000 taka and up to 1 lakh taka; 2% when it is over 1 lakh taka. When the certificate is later extended to more debts (section 376), the same rates apply to the total. A debt counts with interest up to the day it is applied for; a security at its market value on that day. When an heir of the deceased applies, the fee is not paid up front: if the certificate is granted, the judge directs the bank or institution to pay the fee into the Treasury out of the deceased\'s money (Succession Act s.379).',
  },
  caution: {
    bn: 'তফসিলে ২০,০০০ টাকা বা তার কম পরিমাণের জন্য কোনো হার লেখা নেই; সে ক্ষেত্রে আদালতের সেরেস্তায় জেনে নিন। অন্যান্য খরচ (আইনজীবী, নোটিশ প্রকাশ, বন্ড) আলাদা। হার সরকার পরিবর্তন করতে পারে; দাখিলের আগে মিলিয়ে নিন।',
    en: 'The schedule states no rate for 20,000 taka or less; ask the court office in that case. Other costs (lawyer, publishing the notice, a bond) are separate. The rates can be changed; check before filing.',
  },
  modelDigest: {
    coreRuleBn: 'সাকসেশন সার্টিফিকেটের কোর্ট ফি: সার্টিফিকেটে লেখা পাওনা ও সিকিউরিটির মোট পরিমাণ ২০ হাজারের বেশি থেকে ১ লাখ টাকা পর্যন্ত হলে ১%, ১ লাখের বেশি হলে ২%; ওয়ারিশের আবেদনে ফি মৃতের টাকা থেকে ব্যাংক জমা দেয় (ধারা ৩৭৯)।',
    coreRuleEn: 'Succession certificate court fee: 1% of the debts and securities named when over 20,000 and up to 1 lakh taka, 2% above 1 lakh; for an heir the bank pays the fee out of the deceased\'s money (s.379).',
    appliesWhen: 'সাকসেশন সার্টিফিকেটের কোর্ট ফি কত, কে দেবে বা কখন দিতে হবে জানতে চাইলে।',
    doesNotApplyWhen: 'প্রোবেট বা লেটার অব অ্যাডমিনিস্ট্রেশনের ফি (তফসিল ১-এর অন্য অনুচ্ছেদ); ইউনিয়ন পরিষদের ওয়ারিশ সনদের ফি।',
    forum: 'জেলা জজ আদালত বা সরকার-ক্ষমতাপ্রাপ্ত দেওয়ানি আদালত (উত্তরাধিকার আইন ধারা ৩৭১, ৩৮৮)',
  },
  sourceUrl: SCHEDULE_URL,
  retrievalDate: RETRIEVED,
  effectiveDate: '2010-09-01',
  legalStatus: 'active',
  reviewStatus: 'auto_checked',
  keywords: [
    'succession certificate court fee',
    'succession certificate fee percentage',
    'court fees act schedule i article 11',
    'সাকসেশন সার্টিফিকেটের কোর্ট ফি',
    'সাকসেশন সার্টিফিকেট ফি কত',
    'উত্তরাধিকার সনদের কোর্ট ফি',
    'succession certificate fee koto',
  ],
  relatedProvisions: ['succession-1925-379', 'succession-1925-374', 'succession-1925-376', 'courtfees-6'],
};

// ------------------------------------------------------------------------------------------- procedure
const S = (n) => `succession-1925-${n}`;
const numbered = (steps) => steps.map((st, i) => ({ order: i + 1, ...st }));
const procedure = {
  id: 'proc_succession_certificate',
  lifeStage: 'old_age_death_inheritance',
  topic: 'succession_certificate',
  title: {
    bn: 'সাকসেশন সার্টিফিকেট: মৃত ব্যক্তির ব্যাংকের টাকা, সঞ্চয়পত্র ও শেয়ার তুলতে আদালতের সনদ',
    en: "Succession certificate: the court certificate heirs need to collect a deceased person's bank money, savings certificates and shares",
  },
  legalBasis: [S(370), S(371), S(372), S(373), S(374), S(375), S(379), S(381), S(384), S(388), S(214), 'courtfees-sch1-11'],
  office: 'office_type_district_civil_court',
  online: null,
  documents: [
    {
      bn: 'জেলা জজ বরাবর দরখাস্ত (পিটিশন), দেওয়ানি কার্যবিধিতে আরজির মতো করে স্বাক্ষর ও সত্যপাঠসহ (ধারা ৩৭২(১))।',
      en: 'A petition to the District Judge, signed and verified the way the Code of Civil Procedure requires for a plaint (s.372(1)).',
    },
    {
      bn: 'দরখাস্তে লিখতে হবে: (ক) মৃত্যুর সময়; (খ) মৃত্যুর সময় মৃতের সাধারণ বাসস্থান, আর সেটি ওই আদালতের এলাকার বাইরে হলে এলাকার ভেতরের সম্পত্তি; (গ) মৃতের পরিবার ও নিকটাত্মীয়দের নাম ও ঠিকানা; (ঘ) আবেদনকারী কোন অধিকারে দাবি করছেন; (ঙ) ধারা ৩৭০ বা অন্য আইনে সনদ দেওয়ায় কোনো বাধা নেই; (চ) যে পাওনা ও সিকিউরিটির জন্য সনদ চাওয়া হচ্ছে (ধারা ৩৭২(১))।',
      en: "The petition must state: (a) the time of death; (b) the deceased's ordinary residence at death and, if that was outside the court's area, the property within it; (c) the family and near relatives of the deceased and where they live; (d) the right in which you claim; (e) that nothing in section 370 or any other law bars the certificate; (f) the debts and securities the certificate is asked for (s.372(1)).",
    },
    {
      bn: 'প্রতিটি পাওনা ও সিকিউরিটির তালিকা (তপশিল): ব্যাংক/প্রতিষ্ঠানের নাম, হিসাব বা সনদ নম্বর এবং আবেদনের দিন পর্যন্ত সুদসহ পরিমাণ বা বাজারমূল্য (কোর্ট ফি এর ওপর ধরা হয়)।',
      en: 'A schedule of each debt and security: the bank or institution, the account or certificate number, and the amount with interest up to the day of the application or the market value (the court fee is reckoned on it).',
    },
  ],
  fees: [
    {
      condition: {
        bn: 'সনদে লেখা পাওনা ও সিকিউরিটির মোট পরিমাণ ২০,০০০ টাকার বেশি থেকে ১ লাখ টাকা পর্যন্ত: কোর্ট ফি তার ১%',
        en: 'Debts and securities named in the certificate total over 20,000 taka and up to 1 lakh taka: court fee of 1% of that total',
      },
      amountBdt: null,
      sourceId: 'courtfees-sch1-11',
    },
    {
      condition: {
        bn: 'মোট পরিমাণ ১ লাখ টাকার বেশি: কোর্ট ফি তার ২%',
        en: 'Total over 1 lakh taka: court fee of 2% of that total',
      },
      amountBdt: null,
      sourceId: 'courtfees-sch1-11',
    },
    {
      condition: {
        bn: 'মৃতের ওয়ারিশ বা উত্তরসূরি আবেদন করলে ফি আগে জমা দিতে হয় না; সনদ মঞ্জুর হলে বিচারক ব্যাংক/প্রতিষ্ঠানকে মৃতের টাকা থেকে ফি সরকারি ট্রেজারিতে জমা দিতে নির্দেশ দেন',
        en: "When an heir or successor of the deceased applies, the fee is not deposited up front; if the certificate is granted, the judge directs the bank or institution to pay it into the Government Treasury out of the deceased's money",
      },
      amountBdt: null,
      sourceId: S(379),
    },
  ],
  timeLimit: null,
  steps: numbered([
    {
      bn: 'আগে নিশ্চিত হোন এটিই সঠিক সনদ: সাকসেশন সার্টিফিকেট দিয়ে মৃতের পাওনা টাকা ও সিকিউরিটি (সরকারি সিকিউরিটি ও সঞ্চয়পত্র, কোম্পানির শেয়ার বা ডিবেঞ্চার ইত্যাদি) তোলা যায়; জমির নামজারির জন্য এটি নয়। যে পাওনার জন্য আইনে প্রোবেট বা লেটার অব অ্যাডমিনিস্ট্রেশন লাগে (ধারা ২১২, ২১৩), সেগুলোর জন্য এই সনদ দেওয়া হয় না।',
      en: "Check it is the right certificate: a succession certificate lets heirs collect the deceased's debts and securities (Government securities and savings instruments, company shares or debentures and so on); it is not for mutating land. It is not granted for a debt that the law requires to be claimed by probate or letters of administration (ss.212, 213).",
      sourceId: S(370),
    },
    {
      bn: 'কোন আদালত: মৃত্যুর সময় মৃত ব্যক্তি সাধারণত যেখানে বাস করতেন সেই জেলার জেলা জজ; স্থায়ী বাসস্থান না থাকলে যে জেলায় তাঁর কোনো সম্পত্তি আছে। সরকার গেজেট প্রজ্ঞাপনে নিচের আদালতকেও এই ক্ষমতা দিতে পারে; কোন আদালতে দরখাস্ত নেওয়া হয় তা জেলা জজ আদালতের সেরেস্তায় জেনে নিন।',
      en: 'Which court: the District Judge of the district where the deceased ordinarily lived at death; if there was no fixed home, of a district where any of the property is. The Government can give a lower court the same power by gazette notification; ask the District Judge\'s court office which court takes these petitions.',
      sourceId: S(371),
    },
    {
      bn: 'ধারা ৩৭২-এর সব তথ্যসহ দরখাস্ত দাখিল করুন। জেনেশুনে মিথ্যা তথ্য দিলে দণ্ডবিধির ধারা ১৯৮-এর অপরাধ হয়।',
      en: 'File the petition with every particular of section 372. Knowingly stating something false is an offence under section 198 of the Penal Code.',
      sourceId: S(372),
    },
    {
      bn: 'ওয়ারিশ ছাড়া অন্য কেউ আবেদন করলে কোর্ট ফির সমান টাকা দরখাস্তের সঙ্গে জমা দিতে হয়; ওয়ারিশের ক্ষেত্রে সনদ মঞ্জুর হলে ব্যাংক মৃতের টাকা থেকে ফি জমা দেয়।',
      en: "A person who is not an heir deposits a sum equal to the court fee with the petition; for an heir, the bank pays the fee out of the deceased's money once the certificate is granted.",
      sourceId: S(379),
    },
    {
      bn: 'আদালত শুনানির তারিখ ঠিক করে যাঁদের বিশেষ নোটিশ পাওয়া উচিত তাঁদের নোটিশ দেয় এবং আদালত ভবনে নোটিশ টাঙায় (প্রয়োজনে অন্যভাবে প্রকাশ করায়); তারপর সংক্ষিপ্তভাবে সিদ্ধান্ত দেয়। অন্য ওয়ারিশদের নাম-ঠিকানা সঠিক দিন, যাতে তাঁরা নোটিশ পান।',
      en: 'The court fixes a hearing date, serves notice on the people it thinks should get one, posts the notice at the court-house (and may publish it otherwise), and then decides summarily. Give the other heirs\' names and addresses correctly so that they are notified.',
      sourceId: S(373),
    },
    {
      bn: 'বিষয়টি জটিল হলেও আদালত প্রাথমিকভাবে সবচেয়ে ভালো দাবিদারকে সনদ দিতে পারে; একাধিক আবেদনকারী থাকলে স্বার্থের পরিমাণ ও যোগ্যতা বিবেচনা করে।',
      en: 'Even when the questions are too intricate for a summary hearing, the court may grant the certificate to the applicant with the best title on the face of it; with several applicants it weighs their interest and fitness.',
      sourceId: S(373),
    },
    {
      bn: 'আদালত সনদের আগে প্রাপ্ত টাকার হিসাব দেওয়া ও অন্য প্রাপকদের ক্ষতিপূরণের জন্য জামিনদারসহ বন্ড চাইতে পারে (জটিল বা একাধিক দাবিদারের ক্ষেত্রে চাইতেই হয়)।',
      en: 'Before granting, the court may (and in intricate or competing cases must) require a bond with sureties to account for what is collected and to protect others entitled to it.',
      sourceId: S(375),
    },
    {
      bn: 'সনদে পাওনা ও সিকিউরিটিগুলো নির্দিষ্ট করে লেখা থাকে, এবং সুদ/লভ্যাংশ নেওয়া বা সিকিউরিটি হস্তান্তরের ক্ষমতা দেওয়া যায়। ব্যাংক বা দেনাদার সনদধারীকে সরল বিশ্বাসে টাকা দিলে তাঁরা দায়মুক্ত হন, তাই ব্যাংক এই সনদ চায়।',
      en: 'The certificate names the debts and securities and can empower the holder to receive interest or dividends and to transfer the securities. A bank or debtor that pays the holder in good faith is fully discharged, which is why banks ask for it.',
      sourceId: S(374),
    },
    {
      bn: 'পরে আরও পাওনা পাওয়া গেলে একই আদালতে সনদ বাড়ানোর (extension) আবেদন করা যায়।',
      en: 'If more debts come to light later, apply to the same court to extend the certificate.',
      sourceId: 'succession-1925-376',
    },
    {
      bn: 'আইনে সঙ্গে দেওয়ার কাগজের তালিকা নেই; আদালত সাধারণত মৃত্যু ও ওয়ারিশ প্রমাণের কাগজ (যেমন মৃত্যু সনদ, ওয়ারিশ সনদ) এবং ব্যাংক/প্রতিষ্ঠানের হিসাবের কাগজ দেখতে চায়। কী লাগবে তা আইনজীবী বা আদালতের সেরেস্তায় জেনে নিন।',
      en: "The Act lists no supporting papers; courts usually want proof of the death and of the heirs (for example a death certificate and a warish certificate) and the bank's or institution's account papers. Ask a lawyer or the court office what to bring.",
      sourceId: null,
    },
  ]),
  ifRefused: {
    bn: 'জেলা জজের সনদ মঞ্জুর, নামঞ্জুর বা বাতিলের আদেশের বিরুদ্ধে হাইকোর্ট বিভাগে আপিল করা যায়, দেওয়ানি কার্যবিধির আপিলের সময়সীমার মধ্যে (ধারা ৩৮৪)। সরকার-ক্ষমতাপ্রাপ্ত নিচের আদালতের আদেশের বিরুদ্ধে আপিল যায় জেলা জজের কাছে (ধারা ৩৮৮)। সরকারি আইনি সহায়তা: ১৬৬৯৯।',
    en: "An order of the District Judge granting, refusing or revoking a certificate can be appealed to the High Court Division within the time the Code of Civil Procedure allows for an appeal (s.384). An order of a lower court given this power goes on appeal to the District Judge (s.388). Free government legal aid: 16699.",
    sourceId: S(384),
  },
  draftType: 'succession_certificate_petition',
  sourceUrls: [ACT_URL, SCHEDULE_URL],
  retrievalDate: RETRIEVED,
  reviewStatus: 'auto_checked',
  blockedSources: [],
};

// ------------------------------------------------------------------------------------------- apply
const upsert = (list, items) => {
  for (const it of items) {
    const i = list.findIndex((x) => x.id === it.id);
    if (i >= 0) list[i] = { ...it, ...(list[i].contentHash ? { contentHash: list[i].contentHash } : {}) };
    else list.push(it);
  }
};

const provisions = read('provisions.json');
const ids = new Set(provisions.map((p) => p.id));
for (const id of procedure.legalBasis.filter((x) => x !== 'courtfees-sch1-11')) if (!ids.has(id)) throw new Error(`${id} not in corpus`);
for (const id of courtFeeProvision.relatedProvisions) if (!ids.has(id)) throw new Error(`${id} not in corpus`);
upsert(provisions, [courtFeeProvision]);
write('provisions.json', provisions);

const procedures = read('procedures.json');
upsert(procedures, [procedure]);
write('procedures.json', procedures);

const le = read('lifeEvents.json');
for (const st of le.stages) {
  for (const t of st.topics) {
    if (t.id !== 'succession_certificate') continue;
    t.actIds = [...new Set([...t.actIds, 'act_court_fees_1870'])];
    t.provisionIds = [...new Set([...(t.provisionIds || []), 'courtfees-sch1-11'])];
    t.procedureIds = [...new Set([...t.procedureIds, 'proc_succession_certificate'])];
    t.draftIds = [...new Set([...t.draftIds, 'succession_certificate_petition'])];
    t.need = 'Done: Part X ss.370–389 (s.390 is omitted in Bangladesh), court fee (Court-fees Act Sch. I Art. 11), proc_succession_certificate, draft. Still open: offline topic.';
  }
}
write('lifeEvents.json', le);

console.log('[wave2.2] courtfees-sch1-11 + proc_succession_certificate; lifeEvents succession_certificate patched');
