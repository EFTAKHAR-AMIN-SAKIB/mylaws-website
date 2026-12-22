/**
 * Corpus audit fixes (2026-12-22). Every problem fixed here was already on main; the waves added on 2026-12-22 have
 * none (their 60 sections match bdlaws word for word). Each stored originalText was compared with its bdlaws page.
 *
 * 1. Next-section headings. 93 provisions end with the heading of the following section (for example
 *    "... portions thereof. Procedure on application"), picked up when they were first copied. The heading is
 *    removed by taking the page text; the words of the law are unchanged, so reviewStatus is kept.
 * 2. Cut or changed text. 27 provisions held the section with words cut out ("..."), only its opening words, an
 *    older wording, or text that is not on the page. Each now holds the full section from its bdlaws page.
 *    penal-506 pointed at s.378 (Theft) and penal-499 at s.405 (Criminal breach of trust); penal-499 also held a
 *    Bangla translation of an English-language Act. crpc-155's page has moved. guardians-17 said "Section 17 & 25".
 * 3. Text that is not the law. labour-151 pointed into the Constitution and held a made-up sentence with taka
 *    figures; property-54 held a paraphrase about registration that is not in s.54; sat-143a described a mutation
 *    procedure, but s.143A was omitted in 1975 (mutation is s.143, already in the corpus). Each now holds the
 *    official text, and its title, explanation and digest say only what that text says.
 *    property-54 had only the definition of sale; with its further pages it also holds "Sale how made" (only by a
 *    registered instrument) and "Contract for sale", and its explanation says that, without the old taka figure.
 * 3b. Split sections. bdlaws puts parts of some sections on further pages (see CONTINUATIONS). 16 provisions held
 *    only the first page (Penal Code s.506 without its death-threat limb, s.499 without its ten Exceptions, Divorce
 *    Act s.10 without the wife's petition ...). Each now holds the whole section.
 * 4. Language labels: mflo-5, penal-417 and penal-441 are English text labelled "bn".
 * 5. relatedProvisions that named ids not in the corpus: renamed where the intended provision is in the corpus
 *    under another id, removed where it is not.
 *
 * A provision whose law text changed is marked auto_checked: a person has to review it before it is verified.
 * Kept as they are, and reported instead: sra-1 and sra-3 (the bdlaws page shows less of the section than the
 * corpus does), labour-104 and dmp-86 (the page has font or encoding damage the corpus text does not), footnote
 * marker digits, and provisions that hold one clause of a long section on purpose.
 *
 * Idempotent. Run: node scripts/fix_corpus_audit_2026_12_22.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fetchBdlawsPage, parseSectionPage } from './bdlaws_section.mjs';

const FILE = path.join(process.cwd(), 'src/data/corpus/provisions.json');
const provisions = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const TODAY = '2026-12-22';
const URL = (act, sec) => `https://bdlaws.minlaw.gov.bd/act-${act}/section-${sec}.html`;

const norm = (s) => s.normalize('NFC').replace(/[\u200c\u200d]/g, '').replace(/\s+/g, ' ').trim();
// Footnote markers ("1 [", "16[") are page furniture, not words of the law.
const words = (s) => norm(s).replace(/(^|[\s(;,.।৷])[0-9০-৯]{1,3}\s*\[/g, '$1[').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const bnDigits = (s) => s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

async function page(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      return parseSectionPage(await fetchBdlawsPage(url, { delayMs: 1500 }));
    } catch (e) {
      if (attempt >= 3) throw new Error(`${url}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

function opensWith(text, num) {
  const n = num.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^\\[?(${n}|${bnDigits(n)})\\s*[.।৷(]`, 'i').test(text);
}

/**
 * bdlaws splits some sections over several pages: the numbered page, then one page per marginal heading inside the
 * section ("If threat be to cause death or grievous hurt, etc.", "Sale how made", "Second Exception" ...). These
 * are the further pages of each section, in the section's own order (the act's page list on bdlaws puts the First
 * Exception to s.499 after s.498 and the wife's petition in Divorce Act s.10 after "Contents of petition"; the
 * page ids give the right order). Sections whose corpus text already holds every page (sra-1, sra-3) are not here.
 */
const CONTINUATIONS = {
  'crpc-107': [[75, 15015]],
  'crpc-145': [[75, 20793], [75, 20794]],
  'crpc-155': [[75, 20847]],
  'penal-390': [[11, 3247], [11, 3248]],
  'penal-499': [3541, 3542, 3543, 3544, 3545, 3546, 3547, 3548, 3549, 3550].map((s) => [11, s]),
  'penal-506': [[11, 3569]],
  'property-54': [[48, 29466], [48, 26432]],
  'property-58': [26417, 26419, 26421, 26423, 26425, 26427].map((s) => [48, s]),
  'property-105': [[48, 26493]],
  'property-122': [[48, 26494]],
  'contract-55': [[26, 237], [26, 238]],
  'contract-56': [[26, 240], [26, 241]],
  'contract-73': [[26, 260]],
  'divorce-1869-10': [[20, 4312], [20, 4313]],
  'evidence-32': [8408, 8409, 8410, 8411, 8412, 8413, 8414, 8415].map((s) => [24, s]),
  'easement-4': [[49, 26525]],
};

/** The whole section: its numbered page, then its further pages. */
async function section(id, url) {
  const texts = [(await page(url)).text];
  for (const [act, sec] of CONTINUATIONS[id] ?? []) {
    const { text } = await page(URL(act, sec));
    if (!text) throw new Error(`${id}: further page ${sec} is empty`);
    texts.push(text);
  }
  return texts.join(' ');
}

/** Put the page text in p. Returns true when the words of the law changed (not just a trailing heading). */
function takePageText(p, text, url) {
  const before = words(p.originalText);
  const after = words(text);
  const onlyTrailingJunk = before.startsWith(after) && before.length > after.length;
  const changed = before !== after && !onlyTrailingJunk;
  p.originalText = text;
  p.originalLanguage = /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
  p.sourceUrl = url;
  p.retrievalDate = TODAY;
  if (changed) p.reviewStatus = 'auto_checked';
  return changed;
}

// ── 1. Trailing next-section headings ──────────────────────────────────────────────────────────────────────────
const TRAILING_HEADING = [
  'children-2013-1', 'children-2013-10', 'children-2013-11', 'children-2013-13', 'children-2013-15',
  'children-2013-16', 'children-2013-17', 'children-2013-19', 'children-2013-2', 'children-2013-21',
  'children-2013-22', 'children-2013-23', 'children-2013-24', 'children-2013-25', 'children-2013-26',
  'children-2013-27', 'children-2013-29', 'children-2013-3', 'children-2013-30', 'children-2013-31',
  'children-2013-32', 'children-2013-33', 'children-2013-34', 'children-2013-35', 'children-2013-36',
  'children-2013-37', 'children-2013-38', 'children-2013-39', 'children-2013-40', 'children-2013-41',
  'children-2013-44', 'children-2013-45', 'children-2013-47', 'children-2013-48', 'children-2013-49',
  'children-2013-5', 'children-2013-51', 'children-2013-52', 'children-2013-54', 'children-2013-55',
  'children-2013-56', 'children-2013-57', 'children-2013-59', 'children-2013-6', 'children-2013-63',
  'children-2013-64', 'children-2013-67', 'children-2013-68', 'children-2013-69', 'children-2013-7',
  'children-2013-70', 'children-2013-71', 'children-2013-75', 'children-2013-76', 'children-2013-77',
  'children-2013-78', 'children-2013-79', 'children-2013-8', 'children-2013-80', 'children-2013-81',
  'children-2013-82', 'children-2013-83', 'children-2013-84', 'children-2013-85', 'children-2013-87',
  'children-2013-88', 'children-2013-89', 'children-2013-9', 'children-2013-90', 'children-2013-91',
  'children-2013-92', 'children-2013-93', 'children-2013-96', 'children-2013-98', 'children-2013-99',
  'succession-1925-1', 'succession-1925-2', 'succession-1925-214', 'succession-1925-370', 'succession-1925-371',
  'succession-1925-372', 'succession-1925-373', 'succession-1925-374', 'succession-1925-375',
  'succession-1925-376', 'succession-1925-378', 'succession-1925-379', 'succession-1925-382',
  'succession-1925-383', 'succession-1925-384', 'succession-1925-386', 'succession-1925-388',
  'succession-1925-389',
];

let headingsRemoved = 0;
for (const id of TRAILING_HEADING) {
  const p = byId.get(id);
  if (!p) throw new Error(`${id} not in corpus`);
  const { text } = await page(p.sourceUrl);
  if (norm(p.originalText) === norm(text)) continue; // already fixed
  const before = words(p.originalText);
  const after = words(text);
  if (!(before.startsWith(after) && before.length - after.length < 120)) throw new Error(`${id}: more than a heading differs`);
  if (takePageText(p, text, p.sourceUrl)) throw new Error(`${id}: law text would change`);
  headingsRemoved++;
}

// ── 2. Cut, old or wrong text: take the full official section ─────────────────────────────────────────────────
// [id, section number the page must open with, corrected URL or null to keep the current one]
const TEXT_FIXES = [
  ['crpc-61', '61', null],
  ['crpc-107', '107', null],
  ['crpc-155', '155', URL(75, 20846)],
  ['guardians-17', '17', null],
  ['penal-141', '141', null],
  ['penal-341', '341', null],
  ['penal-383', '383', null],
  ['penal-384', '384', null],
  ['penal-385', '385', null],
  ['penal-503', '503', null],
  ['penal-507', '507', null],
  ['penal-506', '506', URL(11, 3568)],
  ['penal-499', '499', URL(11, 3540)],
  ['property-5', '5', null],
  ['property-58', '58', null],
  ['property-105', '105', null],
  ['property-123', '123', null],
  ['mflo-2', '2', null],
  ['mflo-3', '3', null],
  ['mflo-6', '6', null],
  ['mflo-11a', '11A', null],
  ['parents-care-2013-4', '4', null],
  ['labour-105', '105', null],
  ['consumer-49', '49', null],
  ['consumer-51', '51', null],
  ['consumer-60', '60', null],
  ['children-2013-14', '14', null],
];

let textsReplaced = 0;
for (const [id, num, newUrl] of TEXT_FIXES) {
  const p = byId.get(id);
  if (!p) throw new Error(`${id} not in corpus`);
  const url = newUrl ?? p.sourceUrl;
  const text = await section(id, url);
  if (!opensWith(text, num)) throw new Error(`${id}: ${url} does not open with section ${num}`);
  if (/\.\.\.|…/.test(text)) throw new Error(`${id}: the official page itself has an ellipsis; check by hand`);
  if (norm(p.originalText) === norm(text) && p.sourceUrl === url) continue;
  takePageText(p, text, url);
  if (id === 'guardians-17') p.sectionNumber = 'Section 17';
  textsReplaced++;
}

// ── 3. Provisions whose text was not the law ──────────────────────────────────────────────────────────────────
const REWRITE = {
  'labour-151': {
    num: '151',
    url: URL(952, 29390),
    title: {
      en: 'Amount of compensation for a work injury (Section 151)',
      bn: 'কর্মকালীন জখমে ক্ষতিপূরণের পরিমাণ (ধারা ১৫১)',
    },
    plainExplanation: {
      en: "Section 151 sets how much compensation is due for a work injury. For death it is the amount in the second column of the Fifth Schedule, paid on top of the worker's usual retrenchment, dismissal, termination or resignation dues. For permanent total disability it is the amount in the third column. For permanent partial disability it is a percentage of the total-disability amount that matches the loss of earning capacity (by the First Schedule where the injury is listed there). For temporary disability, monthly compensation is paid after a four-day waiting period.",
      bn: 'ধারা ১৫১ কর্মকালীন জখমে কত ক্ষতিপূরণ দিতে হবে তা নির্ধারণ করে। মৃত্যু হলে পঞ্চম তফসিলের দ্বিতীয় কলামে উল্লিখিত অর্থ, যা চাকরির স্বাভাবিক ছাঁটাই, বরখাস্ত, অবসান বা পদত্যাগজনিত পাওনার অতিরিক্ত। স্থায়ী সম্পূর্ণ অক্ষমতায় তৃতীয় কলামের অর্থ। স্থায়ী আংশিক অক্ষমতায় উপার্জন ক্ষমতা যতটা কমেছে সেই হারে, সম্পূর্ণ অক্ষমতার ক্ষতিপূরণের শতকরা অংশ (জখমটি প্রথম তফসিলে থাকলে সেই হারে)। অস্থায়ী অক্ষমতায় চার দিনের অপেক্ষাকালের পর মাসিক ক্ষতিপূরণ।',
    },
    caution: {
      en: 'The taka amounts are in the Fifth Schedule of the Act, which is not reproduced here and has been amended; check the current Schedule before stating a figure. If the employer does not pay, the claim goes to the Labour Court.',
      bn: 'টাকার অঙ্ক আইনের পঞ্চম তফসিলে আছে, যা এখানে দেওয়া নেই এবং সংশোধিত হয়েছে; অঙ্ক বলার আগে বর্তমান তফসিল দেখে নিন। মালিক ক্ষতিপূরণ না দিলে শ্রম আদালতে দাবি করতে হয়।',
    },
    digest: {
      coreRuleBn: 'জখমে মৃত্যু হলে পঞ্চম তফসিলের দ্বিতীয় কলামের অর্থ (চাকরির স্বাভাবিক পাওনার অতিরিক্ত), স্থায়ী সম্পূর্ণ অক্ষমতায় তৃতীয় কলামের অর্থ, স্থায়ী আংশিক অক্ষমতায় উপার্জন ক্ষমতা হানির হারে শতকরা অংশ, আর অস্থায়ী অক্ষমতায় চার দিন পর থেকে মাসিক ক্ষতিপূরণ।',
      coreRuleEn: 'Death: the amount in column 2 of the Fifth Schedule, on top of normal termination dues. Permanent total disability: column 3. Permanent partial disability: a percentage matching the lost earning capacity. Temporary disability: monthly compensation after a four-day waiting period.',
    },
  },
  'property-54': {
    num: '54',
    url: URL(48, 16094),
    title: {
      en: 'Sale of immovable property: meaning, and only by registered instrument (Section 54)',
      bn: 'স্থাবর সম্পত্তি বিক্রয়: সংজ্ঞা, এবং কেবল রেজিস্ট্রিকৃত দলিলে (ধারা ৫৪)',
    },
    plainExplanation: {
      en: 'Section 54 defines a sale as a transfer of ownership in exchange for a price paid or promised, or part-paid and part-promised. A sale of tangible immovable property, or of a reversion or other intangible thing, can be made only by a registered instrument. Delivery of tangible immovable property takes place when the seller puts the buyer, or the person the buyer names, in possession. A contract for sale is an agreement that a sale will take place on settled terms; by itself it creates no interest in or charge on the property.',
      bn: 'ধারা ৫৪ অনুযায়ী বিক্রয় হলো পরিশোধিত, প্রতিশ্রুত, বা আংশিক পরিশোধিত ও আংশিক প্রতিশ্রুত মূল্যের বিনিময়ে মালিকানা হস্তান্তর। দৃশ্যমান (tangible) স্থাবর সম্পত্তি, অথবা রিভার্শন বা অন্য অদৃশ্য বস্তুর বিক্রয় কেবল রেজিস্ট্রিকৃত দলিলের মাধ্যমেই করা যায়। বিক্রেতা যখন ক্রেতাকে (বা ক্রেতা যাকে বলেন তাকে) সম্পত্তির দখল দেন, তখন দখল হস্তান্তর হয়। বিক্রয়ের চুক্তি (বায়না) হলো নির্ধারিত শর্তে বিক্রয় হবে এমন চুক্তি; এটি নিজে সম্পত্তিতে কোনো স্বত্ব বা দায় সৃষ্টি করে না।',
    },
    caution: {
      en: 'Where a value limit once stood, the bdlaws text now shows an omission ([* * *]), so do not quote a taka threshold from this section. Registering a contract for sale is in section 54A.',
      bn: 'যেখানে আগে মূল্যের সীমা ছিল, bdlaws-এর পাঠে সেখানে এখন বিলুপ্তি ([* * *]) দেখানো আছে; তাই এই ধারা থেকে কোনো টাকার সীমা বলবেন না। বিক্রয়ের চুক্তি (বায়না) রেজিস্ট্রির বিধান ধারা ৫৪ক-এ।',
    },
    digest: {
      coreRuleBn: 'বিক্রয় হলো মূল্যের বিনিময়ে মালিকানা হস্তান্তর। দৃশ্যমান স্থাবর সম্পত্তি, বা রিভার্শন বা অন্য অদৃশ্য বস্তুর বিক্রয় কেবল রেজিস্ট্রিকৃত দলিলে করা যায়; ক্রেতাকে দখল দিলে দখল হস্তান্তর হয়। বিক্রয়ের চুক্তি নিজে সম্পত্তিতে কোনো স্বত্ব সৃষ্টি করে না।',
      coreRuleEn: 'A sale is a transfer of ownership for a price paid or promised. A sale of tangible immovable property, or of a reversion or other intangible thing, can be made only by a registered instrument; delivery means putting the buyer in possession. A contract for sale by itself creates no interest in the property.',
      doesNotApplyWhen: 'কোন কোন দলিল রেজিস্ট্রি বাধ্যতামূলক তার তালিকা রেজিস্ট্রেশন আইন, ১৯০৮-এর ধারা ১৭-এ; বায়না দলিল রেজিস্ট্রি ধারা ৫৪ক-এ।',
    },
    keywords: [
      'sale defined', 'definition of sale', 'registered instrument', 'land registration', 'sale deed', 'dolil registry',
      'jomi bikri', 'বিক্রয়ের সংজ্ঞা', 'দলিল রেজিস্ট্রি', 'জমি রেজিস্ট্রি', 'সাফ কবলা',
    ],
    related: ['property-54a', 'registration-17'],
  },
  'sat-143a': {
    num: '143A',
    url: URL(241, 7249),
    legalStatus: 'repealed',
    applicableScope: 'repealed_reference',
    title: {
      en: '[Omitted] Section 143A of the State Acquisition and Tenancy Act, 1950',
      bn: '[বিলুপ্ত] রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইন, ১৯৫০-এর ধারা ১৪৩ক',
    },
    plainExplanation: {
      en: 'Section 143A is omitted: bdlaws shows it as omitted by section 2 of the State Acquisition and Tenancy (Amendment) Ordinance, 1975 (Ordinance No. XLIV of 1975). Keeping the record-of-rights up to date, including mutation after a transfer or inheritance, is under section 143.',
      bn: 'ধারা ১৪৩ক বিলুপ্ত: bdlaws অনুযায়ী রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব (সংশোধন) অধ্যাদেশ, ১৯৭৫ (১৯৭৫ সনের XLIV নং অধ্যাদেশ)-এর ২ ধারাবলে এটি বিলুপ্ত। হস্তান্তর বা উত্তরাধিকারের পর নামজারিসহ খতিয়ান হালনাগাদ রাখার বিধান ধারা ১৪৩-এ।',
    },
    caution: {
      en: 'Do not cite section 143A as current law; cite section 143 for mutation.',
      bn: 'বিলুপ্ত ধারা ১৪৩ক বর্তমান আইন হিসেবে উল্লেখ করবেন না; নামজারির জন্য ধারা ১৪৩ দেখুন।',
    },
    digest: {
      coreRuleBn: 'ধারা ১৪৩ক ১৯৭৫ সনের XLIV নং অধ্যাদেশের ২ ধারাবলে বিলুপ্ত; নামজারি ও খতিয়ান হালনাগাদের বিধান ধারা ১৪৩-এ।',
      coreRuleEn: 'Section 143A was omitted by s.2 of Ordinance No. XLIV of 1975; mutation and updating the record-of-rights are under section 143.',
      doesNotApplyWhen: 'বিলুপ্ত ধারা; বর্তমান নামজারির প্রশ্নে প্রযোজ্য নয়, সেখানে ধারা ১৪৩ প্রযোজ্য।',
    },
    keywords: ['section 143a', 'ধারা ১৪৩ক', 'ধারা ১৪৩এ', 'omitted section 143a'],
    related: ['sat-143'],
  },
};

let rewritten = 0;
for (const [id, fix] of Object.entries(REWRITE)) {
  const p = byId.get(id);
  if (!p) throw new Error(`${id} not in corpus`);
  const text = await section(id, fix.url);
  if (!opensWith(text, fix.num)) throw new Error(`${id}: ${fix.url} does not open with section ${fix.num}`);
  takePageText(p, text, fix.url);
  p.reviewStatus = 'auto_checked';
  p.title = fix.title;
  p.plainExplanation = fix.plainExplanation;
  p.caution = fix.caution;
  p.modelDigest = { ...p.modelDigest, ...fix.digest };
  if (fix.legalStatus) p.legalStatus = fix.legalStatus;
  if (fix.applicableScope) p.applicableScope = fix.applicableScope;
  if (fix.keywords) p.keywords = fix.keywords;
  if (fix.related) p.relatedProvisions = fix.related;
  rewritten++;
}

// ── 3b. Sections that hold only their first page (the rest of the section is on further bdlaws pages) ─────────
let completed = 0;
for (const id of Object.keys(CONTINUATIONS)) {
  if (TEXT_FIXES.some(([x]) => x === id) || REWRITE[id]) continue; // done above with their further pages
  const p = byId.get(id);
  if (!p) throw new Error(`${id} not in corpus`);
  const text = await section(id, p.sourceUrl);
  const num = p.sectionNumber.replace(/^Section\s+/i, '');
  if (!opensWith(text, num)) throw new Error(`${id}: ${p.sourceUrl} does not open with section ${num}`);
  if (norm(p.originalText) === norm(text)) continue;
  if (!words(text).startsWith(words(p.originalText))) throw new Error(`${id}: stored text is not the first page`);
  takePageText(p, text, p.sourceUrl);
  completed++;
}

// ── 4. Language labels ────────────────────────────────────────────────────────────────────────────────────────
for (const id of ['mflo-5', 'penal-417', 'penal-441']) {
  const p = byId.get(id);
  if (/[\u0980-\u09FF]/.test(p.originalText)) throw new Error(`${id}: has Bangla text after all`);
  p.originalLanguage = 'en';
}

// ── 5. relatedProvisions that point nowhere ──────────────────────────────────────────────────────────────────
const RENAME = {
  'legal-aid-16': 'legalaid-16',
  'artha-rin-5': 'artharin-5',
  'artha-rin-12': 'artharin-12',
  'artha-rin-47': 'artharin-47',
  'reg-49': 'registration-49',
  'torture-15': 'torture-prevention-15',
  'acquisition-2017-4': 'acquisition-4',
  'child-marriage-7': 'child-marriage-2017-7',
  'constitution-102': 'constitution-102-1',
};
let renamed = 0;
let removed = 0;
for (const p of provisions) {
  if (!p.relatedProvisions) continue;
  const next = [];
  for (const r of p.relatedProvisions) {
    const target = byId.has(r) ? r : RENAME[r];
    if (target && byId.has(target)) {
      if (target !== r) renamed++;
      if (!next.includes(target) && target !== p.id) next.push(target);
    } else removed++;
  }
  p.relatedProvisions = next;
}

fs.writeFileSync(FILE, JSON.stringify(provisions, null, 2) + '\n', 'utf8');
console.log(
  `[audit-fix] ${headingsRemoved} trailing headings removed, ${textsReplaced} texts replaced with the full section, ` +
    `${rewritten} provisions rewritten from the official text, ${completed} sections completed from their further pages, ` +
    `3 language labels, ${renamed} related links renamed, ${removed} removed`
);
