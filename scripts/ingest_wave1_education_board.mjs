/**
 * Wave 1.5 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): Education board certificate correction
 * (Intermediate and Secondary Education Ordinance, 1961 + 2021 Amendment Act + statutory procedure).
 *
 * Adds to src/data/corpus/ (idempotent: re-running replaces the same ids):
 *   - acts.json        act_intermediate_secondary_edu_1961 (Ordinance XXXIII of 1961)
 *                      act_intermediate_secondary_edu_amendment_2021 (Act No. 1 of 2021)
 *   - provisions.json  five verified statutory provisions verbatim from
 *                      docs/official_sources/wave1_verified_sources.md section 4.1
 *                      (retrieved 2026-12-14), all reviewStatus "auto_checked":
 *                        - edu-board-1961-1-2   (ss. 1 & 2: short title, extent, definitions)
 *                        - edu-board-1961-3-3a  (ss. 3 & 3A: BISE Dhaka & other regional Boards)
 *                        - edu-board-1961-18    (s. 18: examinations, results, grant/withdraw certificates)
 *                        - edu-board-1961-39    (s. 39: Board regulations on certificates & fees)
 *                        - edu-board-2021-2     (2021 Act s. 2 inserting s. 18(2A): special assessment)
 *   - procedures.json  proc_board_certificate_correction (strictly scoped to verified 1961 Ordinance
 *                      authority with documents: [], fees: [], timeLimit: null, and blockedSources)
 *   - lifeEvents.json  board_certificate_correction and lost_certificate_duplicate linked to the new
 *                      acts, provisions, procedure, offline topic, and Wave 1.5 drafts
 *
 * Only verified text is used. Still BLOCKED (manual PDF drop, see wave1_verified_sources.md section 4.2)
 * and therefore NOT ingested: Dhaka Education Board Name & Age Correction regulations/notices
 * (required documents, EIIN filing, affidavit/newspaper rules, DOB time limit, Name & Age Correction
 * Committee rules), Sonali Sheba Fee Schedule, and duplicate certificate rules (proc_board_certificate_duplicate
 * is deferred until official Board duplicate regulations/fees are dropped and verified).
 *
 * Run: node scripts/ingest_wave1_education_board.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CORPUS = path.join(ROOT, 'src/data/corpus');
const read = (f) => JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8'));
const write = (f, v, nl = '') => fs.writeFileSync(path.join(CORPUS, f), JSON.stringify(v, null, 2) + nl, 'utf8');

const RETRIEVED = '2026-12-14';
const ORD_1961_URL = 'https://bdlaws.minlaw.gov.bd/act-318.html';
const ORD_1961_DETAILS_URL = 'https://bdlaws.minlaw.gov.bd/act-details-318.html';
const ACT_2021_URL = 'https://bdlaws.minlaw.gov.bd/act-1366.html';
const ACT_2021_DETAILS_URL = 'https://bdlaws.minlaw.gov.bd/act-details-1366.html';
const DHAKA_BOARD_URL = 'https://dhakaeducationboard.gov.bd/';

const ACT_1961_ID = 'act_intermediate_secondary_edu_1961';
const ACT_2021_ID = 'act_intermediate_secondary_edu_amendment_2021';
const BOARD_FORUM = 'সংশ্লিষ্ট মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড (পরীক্ষা নিয়ন্ত্রক, নিজ শিক্ষাপ্রতিষ্ঠানের প্রধানের মাধ্যমে)';

// ---------------------------------------------------------------------------------------------- acts
const actsToAdd = [
  {
    id: ACT_1961_ID,
    name: {
      en: 'The Intermediate and Secondary Education Ordinance, 1961',
      bn: 'ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন অর্ডিন্যান্স, ১৯৬১ (মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা অধ্যাদেশ, ১৯৬১)',
    },
    actNumber: 'East Pakistan Ordinance No. XXXIII of 1961',
    year: 1961,
    categories: ['rights'],
    officialUrl: ORD_1961_URL,
    legalStatus: 'active',
    notes: {
      en: 'Establishes the Board of Intermediate and Secondary Education, Dhaka (s.3) and authorizes the Government to establish other regional Boards by Gazette notification (s.3A). Confers Board powers to conduct examinations, publish results, and grant or withdraw certificates (s.18, amended in 2021 by s.18(2A)), and to make Government-approved regulations on grant/withholding of certificates and fees (s.39). Note: other general boards, Madrasah Education Board, and Technical Education Board may have separate rules/statutes. Dhaka Education Board detailed correction regulations and Sonali Sheba fee list remain BLOCKED (manual PDF drop needed).',
      bn: 'এই অধ্যাদেশে ঢাকা মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড প্রতিষ্ঠা (ধারা ৩) এবং সরকারি গেজেট প্রজ্ঞাপনের মাধ্যমে অন্যান্য আঞ্চলিক শিক্ষা বোর্ড প্রতিষ্ঠার ক্ষমতা (ধারা ৩এ) দেওয়া হয়েছে। ধারা ১৮-তে পরীক্ষা গ্রহণ, ফল প্রকাশ ও সনদ প্রদান/প্রত্যাহারের ক্ষমতা (২০২১ সালে ধারা ১৮(২এ) সংযোজিত) এবং ধারা ৩৯-এ সরকারের পূর্বানুমোদনে সনদ প্রদান/স্থগিত ও ফি নির্ধারণের প্রবিধান প্রণয়নের ক্ষমতা দেওয়া হয়েছে। উল্লেখ্য, অন্যান্য সাধারণ শিক্ষা বোর্ড, মাদ্রাসা শিক্ষা বোর্ড ও কারিগরি শিক্ষা বোর্ডের নিয়ম ভিন্ন হতে পারে। ঢাকা শিক্ষা বোর্ডের বিস্তারিত নাম/বয়স সংশোধন নীতিমালা ও সোনালী সেবা ফি তালিকা এখনো হাতে PDF যাচাই বাকি (BLOCKED)।',
    },
  },
  {
    id: ACT_2021_ID,
    name: {
      en: 'Intermediate and Secondary Education (Amendment) Act, 2021',
      bn: 'ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন (সংশোধন) আইন, ২০২১',
    },
    actNumber: 'Act No. 1 of 2021 (২০২১ সনের ০১ নং আইন)',
    year: 2021,
    categories: ['rights'],
    officialUrl: ACT_2021_URL,
    legalStatus: 'active',
    notes: {
      en: 'Enacted 25 January 2021. Inserts sub-section (2A) into section 18 of the Intermediate and Secondary Education Ordinance, 1961, empowering the Government by Gazette order to issue instructions for assessment and grant of certificates without holding examinations during a pandemic, epidemic, Act of God, or other inevitable circumstances.',
      bn: '২৫ জানুয়ারি ২০২১ তারিখে প্রণীত। ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন অর্ডিন্যান্স, ১৯৬১-এর ধারা ১৮-এর উপধারা (২)-এর পর উপধারা (২এ) সংযোজন করে মহামারি, অতিমারি, দৈব-দুর্বিপাক বা অনিবার্য পরিস্থিতিতে পরীক্ষা গ্রহণ ছাড়াই মূল্যায়ন ও সনদ প্রদানের বিষয়ে সরকারি গেজেট আদেশ জারির ক্ষমতা দেয়।',
    },
  },
];

// --------------------------------------------------------------------------------------- provisions
const base1961 = {
  actId: ACT_1961_ID,
  categories: ['rights'],
  primaryCategory: 'rights',
  applicableScope: 'administrative_complaint',
  originalLanguage: 'en',
  retrievalDate: RETRIEVED,
  legalStatus: 'active',
  reviewStatus: 'auto_checked',
  sourceUrl: ORD_1961_DETAILS_URL,
};

const provisionsToAdd = [
  {
    ...base1961,
    id: 'edu-board-1961-1-2',
    sectionNumber: 'Sections 1 & 2',
    title: {
      bn: 'শিরোনাম, বিস্তৃতি ও সংজ্ঞা — শিক্ষা বোর্ড ও প্রবিধান (ধারা ১ ও ২)',
      en: 'Short title, extent and definitions — Board and regulations (Sections 1 & 2)',
    },
    originalText: [
      'Short title, extent and commencement',
      '1. (1) This Ordinance may be called the [* * *] Intermediate and Secondary Education Ordinance, 1961.',
      '(2) It extends to the whole of Bangladesh.',
      '(3) It shall come into force at once.',
      '',
      'Definitions',
      '2. In this Ordinance, unless there is anything repugnant in the subject or context-',
      '(a) “Board” means the Board of Intermediate and Secondary Education, Dacca, established under sub section (1) of section 3 and shall include a Board established under sub section (1) of section 3A;',
      '(e) “regulations” means regulations made by the Board under this Ordinance;',
    ].join('\n'),
    plainExplanation: {
      bn: 'ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন অর্ডিন্যান্স, ১৯৬১ সমগ্র বাংলাদেশে প্রযোজ্য। ধারা ২(ক) অনুযায়ী "বোর্ড" বলতে ধারা ৩(১)-এর অধীনে প্রতিষ্ঠিত ঢাকা মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড এবং ধারা ৩এ(১)-এর অধীনে প্রতিষ্ঠিত অন্যান্য আঞ্চলিক শিক্ষা বোর্ডকে বোঝায়; আর ধারা ২(ঙ) অনুযায়ী "প্রবিধান" (regulations) বলতে এই অধ্যাদেশের অধীনে বোর্ড কর্তৃক প্রণীত প্রবিধানকে বোঝায়।',
      en: 'The Intermediate and Secondary Education Ordinance, 1961 extends to the whole of Bangladesh. Under section 2(a), "Board" means the Board of Intermediate and Secondary Education, Dhaka (established under s.3(1)) and includes any other Board established under s.3A(1). Under section 2(e), "regulations" means regulations made by the Board under this Ordinance.',
    },
    caution: {
      bn: 'মাদ্রাসা শিক্ষা বোর্ড এবং কারিগরি শিক্ষা বোর্ড পৃথক আইন ও প্রবিধানের অধীনে পরিচালিত হয়; আপনার সনদ যে বোর্ড ইস্যু করেছে সেই বোর্ডের প্রযোজ্য নিয়ম যাচাই করুন।',
      en: 'The Madrasah Education Board and Bangladesh Technical Education Board operate under separate statutes and regulations; confirm the rules of the specific Board that issued your certificate.',
    },
    modelDigest: {
      coreRuleBn: '১৯৬১ সালের অধ্যাদেশ সমগ্র বাংলাদেশে প্রযোজ্য; "বোর্ড" বলতে ঢাকা শিক্ষা বোর্ড (ধারা ৩) এবং ধারা ৩এ-এর অধীনে প্রতিষ্ঠিত অন্যান্য আঞ্চলিক বোর্ড বোঝায়, আর "প্রবিধান" বলতে বোর্ড প্রণীত নিয়ম।',
      coreRuleEn: 'The 1961 Ordinance applies across Bangladesh; "Board" covers BISE Dhaka (s.3) and other Boards established under s.3A, and "regulations" means Board-made regulations.',
      appliesWhen: 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ডের আইনি সংজ্ঞা ও আওতা জানতে চাইলে।',
      doesNotApplyWhen: 'মাদ্রাসা বা কারিগরি শিক্ষা বোর্ডের পৃথক আইন বা বিশ্ববিদ্যালয় সনদ।',
      forum: BOARD_FORUM,
    },
    keywords: [
      'intermediate and secondary education ordinance 1961',
      'education board definition regulations bangladesh',
      'bise dhaka board statute',
      'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা অধ্যাদেশ ১৯৬১',
      'শিক্ষা বোর্ড সংজ্ঞা ও প্রবিধান',
    ],
    relatedProvisions: ['edu-board-1961-3-3a', 'edu-board-1961-18', 'edu-board-1961-39'],
  },
  {
    ...base1961,
    id: 'edu-board-1961-3-3a',
    sectionNumber: 'Sections 3 & 3A',
    title: {
      bn: 'ঢাকা শিক্ষা বোর্ড ও অন্যান্য আঞ্চলিক শিক্ষা বোর্ড প্রতিষ্ঠা (ধারা ৩ ও ৩এ)',
      en: 'Establishment of Dhaka Education Board and other regional Boards (Sections 3 & 3A)',
    },
    originalText: [
      'Establishment of the Board of Intermediate and Secondary Education, Bangladesh',
      '3. (1) Under this Ordinance, a Board shall be established for the organisation, regulation, supervision, control and development of Intermediate and Secondary Education in accordance with the provisions of the Ordinance.',
      '(2) The Board shall, by the name of the Board of Intermediate and Secondary Education, Dacca, be a body corporate with perpetual succession and a common seal and shall have, subject to regulations, power to acquire and hold movable and immovable property, to transfer such property when held by it, to contract, and to do other things necessary for carrying out the purposes of this Ordinance, and shall by the said name sue or be sued.',
      '(3) The powers of regulation, supervision, control and development of Intermediate and Secondary Education shall vest in the Board of Intermediate and Secondary Education, Dacca.',
      '',
      'Establishment of other Board or Boards',
      '3A. (1) Notwithstanding anything contained in section 3, the Government, if it thinks fit may establish, by notification in the official Gazette, one or more other Board or Boards in respect of such area or areas as may be specified in the notification, for the organisation, regulation, supervision, control and development of intermediate and secondary education in such specified area or areas in accordance with the provisions of this Ordinance.',
    ].join('\n'),
    plainExplanation: {
      bn: 'ধারা ৩-এ ঢাকা মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ডকে একটি সংবিধিবদ্ধ সংস্থা (body corporate) হিসেবে প্রতিষ্ঠা করা হয়েছে। ধারা ৩এ(১) অনুযায়ী সরকার সরকারি গেজেট প্রজ্ঞাপনের মাধ্যমে নির্দিষ্ট এলাকার জন্য আরও এক বা একাধিক আঞ্চলিক মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড প্রতিষ্ঠা করতে পারে। তাই জেএসসি, এসএসসি বা এইচএসসি সনদ সংশোধন বা দ্বিনকলের আবেদন সেই নির্দিষ্ট শিক্ষা বোর্ডেই করতে হয় যে বোর্ড সনদটি ইস্যু করেছে।',
      en: 'Section 3 establishes the Board of Intermediate and Secondary Education, Dhaka as a body corporate. Under section 3A(1), the Government may by official Gazette notification establish one or more other regional Boards for specified areas under this Ordinance. Therefore, any JSC, SSC, or HSC certificate service (such as correction or duplicate issuance) must be directed to the specific Education Board that issued the certificate.',
    },
    caution: {
      bn: 'প্রত্যেক সাধারণ শিক্ষা বোর্ডের (যেমন ঢাকা, রাজশাহী, কুমিল্লা, যশোর, চট্টগ্রাম, বরিশাল, সিলেট, দিনাজপুর, ময়মনসিংহ) নিজস্ব অনলাইন পোর্টাল ও প্রবিধান ভিন্ন হতে পারে; মাদ্রাসা ও কারিগরি বোর্ড পৃথক আইনে চলে।',
      en: 'Each regional general Education Board may have its own portal, workflow, and fees; Madrasah and Technical Education Boards operate under separate laws. Always confirm with your issuing Board.',
    },
    modelDigest: {
      coreRuleBn: 'ধারা ৩ ও ৩এ অনুযায়ী ঢাকা বোর্ড ও গেজেটভুক্ত অন্যান্য আঞ্চলিক শিক্ষা বোর্ড নিজ নিজ এলাকার মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা নিয়ন্ত্রণ করে; সনদের যেকোনো সংশোধনের জন্য সনদ ইস্যুকারী বোর্ডেই আবেদন করতে হয়।',
      coreRuleEn: 'Under ss. 3 & 3A, BISE Dhaka and other Gazette-established regional Boards govern Intermediate and Secondary education in their respective areas; apply to the Board that issued the certificate.',
      appliesWhen: 'কোন শিক্ষা বোর্ডে এসএসসি/এইচএসসি/জেএসসি সনদ সংশোধনের আবেদন করতে হবে বা বোর্ডের আইনি এখতিয়ার জানতে চাইলে।',
      doesNotApplyWhen: 'জাতীয় বিশ্ববিদ্যালয় বা পাবলিক/প্রাইভেট বিশ্ববিদ্যালয়ের ডিগ্রি সনদ।',
      forum: BOARD_FORUM,
    },
    keywords: [
      'dhaka education board jurisdiction',
      'other education boards section 3a bangladesh',
      'which education board to apply ssc hsc',
      'ঢাকা শিক্ষা বোর্ড এখতিয়ার',
      'কোন শিক্ষা বোর্ডে আবেদন করব',
      'আঞ্চলিক শিক্ষা বোর্ড',
    ],
    relatedProvisions: ['edu-board-1961-1-2', 'edu-board-1961-18', 'edu-board-1961-39'],
  },
  {
    ...base1961,
    id: 'edu-board-1961-18',
    sectionNumber: 'Section 18',
    title: {
      bn: 'শিক্ষা বোর্ডের ক্ষমতা — পরীক্ষা গ্রহণ, ফল প্রকাশ ও সনদ প্রদান বা প্রত্যাহার (ধারা ১৮)',
      en: 'Powers of the Board — examinations, results, and granting or withdrawing certificates (Section 18)',
    },
    originalText: [
      'Powers of the Board',
      '18. (1) Subject to the provisions of this Ordinance, the Board shall have power to organise, regulate, supervise, control and develop Intermediate and Secondary Education within its jurisdiction.',
      '(2) In particular and without prejudice to the generality of the power conferred by sub section (1), the Board shall have the powers-',
      '(vi) to hold, conduct and regulate examinations at the end of the Intermediate and Secondary stage or any other stage thereof;',
      '(vii) to publish the results of examinations held by the Board;',
      '(viii) to grant certificates to persons who have passed examinations held by the Board and to withdraw certificates from them;',
    ].join('\n'),
    plainExplanation: {
      bn: 'ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন অর্ডিন্যান্স, ১৯৬১-এর ধারা ১৮(১) ও ১৮(২)(vi)–(viii) অনুযায়ী নিজ অধিক্ষেত্রের মধ্যে মাধ্যমিক ও উচ্চমাধ্যমিক বা এর যেকোনো পর্যায়ের (যেমন জেএসসি, এসএসসি, এইচএসসি) পরীক্ষা গ্রহণ ও নিয়ন্ত্রণ করা, ফলাফল প্রকাশ করা এবং উত্তীর্ণদের সনদপত্র (সার্টিফিকেট) প্রদান ও প্রত্যাহার করার পূর্ণ আইনি ক্ষমতা সংশ্লিষ্ট শিক্ষা বোর্ডের ওপর ন্যস্ত। তাই বোর্ডের ইস্যুকৃত সনদ, মার্কশিট বা অ্যাডমিট কার্ডের নাম, পিতা-মাতার নাম বা জন্মতারিখ সংশোধন কিংবা হারানো সনদের দ্বিনকল (ডুপ্লিকেট) প্রদানের এখতিয়ার সংশ্লিষ্ট শিক্ষা বোর্ডের।',
      en: 'Under section 18(1) and section 18(2)(vi)–(viii) of the Intermediate and Secondary Education Ordinance, 1961, the Board holds statutory authority within its jurisdiction to conduct and regulate examinations at the Intermediate, Secondary, or any other stage (such as JSC, SSC, HSC), publish results, and grant certificates to successful candidates or withdraw certificates from them. Accordingly, correcting a student name, father\'s name, mother\'s name, or date of birth on board certificates/marksheets, or issuing a replacement/duplicate certificate, lies within the authority of the issuing Education Board.',
    },
    caution: {
      bn: 'ধারা ১৮ শিক্ষা বোর্ডের মূল আইনি ক্ষমতা নির্ধারণ করে; নাম, পিতা-মাতার নাম বা জন্মতারিখ সংশোধনের বিস্তারিত কাগজপত্র, সময়সীমা, এফিডেভিট/পত্রিকার বিজ্ঞপ্তির নিয়ম এবং সোনালী সেবা ফি প্রত্যেক বোর্ডের নিজস্ব প্রবিধানে থাকে (যা এখানে এখনো যাচাইকৃত PDF হিসেবে সংযুক্ত হয়নি — নিজ শিক্ষা বোর্ডের অফিসিয়াল ওয়েবসাইট বা শিক্ষাপ্রতিষ্ঠান থেকে নিশ্চিত হন)।',
      en: 'Section 18 establishes the Board\'s statutory authority over certificates; the specific required documents, age/date-of-birth correction time limits, affidavit or newspaper notice rules, and Sonali Sheba fees are set by each Board\'s own regulations (not yet verified/stored here — confirm directly with your issuing Education Board or school/college).',
    },
    modelDigest: {
      coreRuleBn: '১৯৬১ সালের অধ্যাদেশের ধারা ১৮(২)(vi)–(viii) অনুযায়ী মাধ্যমিক ও উচ্চমাধ্যমিক বা এর যেকোনো পর্যায়ের (জেএসসি/এসএসসি/এইচএসসি) পরীক্ষা গ্রহণ, ফল প্রকাশ এবং সনদ প্রদান বা প্রত্যাহারের আইনি ক্ষমতা সংশ্লিষ্ট শিক্ষা বোর্ডের।',
      coreRuleEn: 'Under s.18(2)(vi)–(viii) of the 1961 Ordinance, the issuing Education Board has statutory power to conduct examinations (JSC/SSC/HSC), publish results, and grant or withdraw certificates.',
      appliesWhen: 'জেএসসি, এসএসসি বা এইচএসসি সার্টিফিকেট, মার্কশিট বা অ্যাডমিট কার্ডে নিজের নাম, বাবার নাম, মায়ের নাম বা জন্মতারিখ ভুল হলে বা হারানো সনদের বিষয়ে বোর্ডের আইনি ক্ষমতা জানতে চাইলে।',
      doesNotApplyWhen: 'জাতীয় পরিচয়পত্র (এনআইডি), জন্ম নিবন্ধন সনদ (BDRIS), পাসপোর্ট বা বিবাহ নিবন্ধন সনদ সংশোধন।',
      forum: BOARD_FORUM,
    },
    keywords: [
      'jsc ssc hsc certificate correction bangladesh',
      'education board father name mother name spelling mistake',
      'date of birth correction ssc hsc certificate',
      'board certificate marksheet admit card correction',
      'duplicate lost ssc hsc certificate education board',
      'ssc certificate e babar nam vul',
      'hsc certificate e mayer nam bhul',
      'board certificate songshodhon',
      'এসএসসি সার্টিফিকেট বাবার নাম ভুল',
      'জেএসসি এসএসসি এইচএসসি সনদ সংশোধন',
      'শিক্ষা বোর্ড নাম সংশোধন',
      'বোর্ড সার্টিফিকেট জন্মতারিখ সংশোধন',
      'মার্কশিট অ্যাডমিট কার্ড সংশোধন',
      'হারানো এসএসসি এইচএসসি সার্টিফিকেট দ্বিনকল ডুপ্লিকেট',
    ],
    relatedProvisions: ['edu-board-1961-39', 'edu-board-1961-3-3a', 'edu-board-2021-2'],
  },
  {
    ...base1961,
    id: 'edu-board-1961-39',
    sectionNumber: 'Section 39',
    title: {
      bn: 'শিক্ষা বোর্ডের প্রবিধান প্রণয়নের ক্ষমতা — সনদ প্রদান, স্থগিত, শর্ত ও ফি (ধারা ৩৯)',
      en: 'Board power to make regulations — certificates, eligibility conditions, and fees (Section 39)',
    },
    originalText: [
      'Regulations',
      '39. (1) The Board [may, with the previous approval of the Government] make regulations for the purpose of carrying into effect the provisions of this Ordinance.',
      '(2) In particular and without prejudice to the generality of the power conferred by sub section (1), the Board may make regulations providing for all or any of the following matters, namely-',
      '(iii) the grant and withholding of certificates;',
      '(viii) the conditions under which candidates shall be admitted to the Examinations of the Board and shall be eligible for certificates;',
      '(x) the fixing and receiving fees for admission to the examinations of the Board and for other purposes;',
      '(xi) the holding and conduct of all examinations of the Board;',
      '(xxiv) all other matters which are to be or may be prescribed by regulations.',
      '(5) Regulations made under this Ordinance shall ordinarily be published in the official Gazette.',
    ].join('\n'),
    plainExplanation: {
      bn: 'ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন অর্ডিন্যান্স, ১৯৬১-এর ধারা ৩৯(১), ৩৯(২)(iii), (viii), (x), (xi), (xxiv) এবং ৩৯(৫) অনুযায়ী শিক্ষা বোর্ড সরকারের পূর্বানুমোদন নিয়ে প্রবিধান (regulations) প্রণয়ন করতে পারে, যা সাধারণত সরকারি গেজেটে প্রকাশিত হয়। এই প্রবিধানের মাধ্যমেই বোর্ড সনদ প্রদান ও স্থগিত করার নিয়ম, সনদের যোগ্যতা ও শর্তাবলি এবং পরীক্ষা ও অন্যান্য সেবার (যেমন সনদ সংশোধন বা দ্বিনকল উত্তোলনের) ফি নির্ধারণ ও গ্রহণ করে।',
      en: 'Under section 39(1), section 39(2)(iii), (viii), (x), (xi), (xxiv), and section 39(5) of the Intermediate and Secondary Education Ordinance, 1961, an Education Board may, with the previous approval of the Government, make regulations (ordinarily published in the official Gazette) governing the grant and withholding of certificates, conditions of eligibility for certificates, and the fixing and receiving of fees for examinations and other purposes (such as certificate correction or duplicate issuance).',
    },
    caution: {
      bn: 'ঢাকা শিক্ষা বোর্ডের নাম/পিতা-মাতার নাম/জন্মতারিখ সংশোধনের বিস্তারিত প্রবিধান, প্রয়োজনীয় কাগজপত্রের তালিকা, সময়সীমা এবং সোনালী সেবা ফি তালিকা এখনো যাচাইকৃত সরকারি PDF থেকে এখানে যুক্ত করা যায়নি (অফিসিয়াল সাইটে বট-চ্যালেঞ্জ/৪০৪)। কোনো ফি বা কাগজপত্রের তালিকা অনুমান না করে সরাসরি সংশ্লিষ্ট শিক্ষা বোর্ডের অফিসিয়াল পোর্টাল বা নিজ স্কুল/কলেজের মাধ্যমে বর্তমান নিয়ম ও ফি জেনে নিন; অন্য সাধারণ, মাদ্রাসা ও কারিগরি বোর্ডের নিয়ম ভিন্ন হতে পারে।',
      en: 'Dhaka Education Board\'s detailed name/parents\'-name/date-of-birth correction regulations, document checklist, time limits, and Sonali Sheba fee list have not yet been verified from official PDFs (official pages were blocked/404). Do not rely on guessed fees or deadlines—confirm current rules and fees directly with your issuing Education Board or school/college; other general, Madrasah, and Technical boards may differ.',
    },
    modelDigest: {
      coreRuleBn: 'ধারা ৩৯(১)–(২)(iii),(viii),(x) ও (৫) অনুযায়ী শিক্ষা বোর্ড সরকারের পূর্বানুমোদনে গেজেটভুক্ত প্রবিধান তৈরি করে সনদ প্রদান/স্থগিত, শর্তাবলি এবং পরীক্ষা ও অন্যান্য সেবার ফি নির্ধারণ করে।',
      coreRuleEn: 'Under s.39(1), s.39(2)(iii), (viii), (x) & s.39(5), each Board makes Government-approved Gazette regulations governing grant/withholding of certificates, eligibility conditions, and fees for examinations and other purposes.',
      appliesWhen: 'শিক্ষা বোর্ডের সনদ সংশোধন বা দ্বিনকলের নিয়ম, কাগজপত্র, সময়সীমা বা ফি কোন আইনি ক্ষমতায় নির্ধারিত হয় জানতে চাইলে।',
      doesNotApplyWhen: 'জন্ম নিবন্ধন (BDRIS), এনআইডি (নির্বাচন কমিশন) বা ই-পাসপোর্ট (DIP) ফি ও নিয়ম।',
      forum: BOARD_FORUM,
    },
    keywords: [
      'education board regulations certificate fees section 39',
      'board certificate correction rules documents fees bangladesh',
      'dhaka education board sonali sheba fee authority',
      'ssc hsc jsc name correction rules bangladesh',
      'father name mother name dob correction board regulations',
      'board theke kivabe songshodhon korbo ki ki kagoj lagbe',
      'বোর্ড থেকে কীভাবে সংশোধন করব কী কী কাগজ লাগবে',
      'শিক্ষা বোর্ড সনদ সংশোধনের নিয়ম ও ফি',
      'এসএসসি এইচএসসি সনদ সংশোধন প্রবিধান',
      'মায়ের নাম ও জন্মতারিখ সংশোধন শিক্ষা বোর্ড',
    ],
    relatedProvisions: ['edu-board-1961-18', 'edu-board-1961-3-3a', 'edu-board-1961-1-2'],
  },
  {
    actId: ACT_2021_ID,
    id: 'edu-board-2021-2',
    sectionNumber: 'Section 2 (inserting Section 18(2A) into Ordinance XXXIII of 1961)',
    title: {
      bn: 'মহামারি বা অনিবার্য পরিস্থিতিতে পরীক্ষা ছাড়াই মূল্যায়ন ও সনদ প্রদান — ধারা ১৮(২এ) সংযোজন',
      en: 'Assessment and grant of certificates without examination in pandemic or inevitable circumstances — Section 18(2A)',
    },
    categories: ['rights'],
    primaryCategory: 'rights',
    applicableScope: 'administrative_complaint',
    originalLanguage: 'bn',
    originalText: [
      '২। Intermediate and Secondary Education Ordinance, 1961 (Ordinance No. XXXIII of 1961) এর section 18 এর sub-section (2) এর পর নিম্নরূপ sub-section (2A) সন্নিবেশিত হইবে, যথাঃ-',
      '“(2A) Notwithstanding anything contained in clauses (vi), (vii) and (viii) of sub-section (2), if it is not possible to hold and conduct examinations at the end of the Intermediate and Secondary stage or any other stage thereof due to pandemic, epidemic, Act of God or for any other inevitable circumstances as determined by the government from time to time, the government may, by an order in the official Gazette, issue instructions for assessment and grant of certificates without holding and conducting examinations.”',
    ].join('\n'),
    plainExplanation: {
      bn: 'ইন্টারমিডিয়েট অ্যান্ড সেকেন্ডারি এডুকেশন (সংশোধন) আইন, ২০২১-এর ধারা ২ দ্বারা ১৯৬১ সালের অধ্যাদেশের ধারা ১৮-তে নতুন উপধারা (২এ) যুক্ত করা হয়েছে। এতে বলা হয়েছে, মহামারি, অতিমারি, দৈব-দুর্বিপাক বা সরকার নির্ধারিত অন্য কোনো অনিবার্য পরিস্থিতিতে মাধ্যমিক, উচ্চমাধ্যমিক বা এর যেকোনো পর্যায়ের পরীক্ষা নেওয়া সম্ভব না হলে সরকার সরকারি গেজেটে আদেশ জারি করে পরীক্ষা ছাড়াই মূল্যায়ন ও সনদপত্র প্রদানের নির্দেশনা দিতে পারবে।',
      en: 'Section 2 of the Intermediate and Secondary Education (Amendment) Act, 2021 inserts sub-section (2A) into section 18 of the 1961 Ordinance. It empowers the Government, when examinations at the Intermediate, Secondary, or any other stage cannot be held due to pandemic, epidemic, Act of God, or other inevitable circumstances determined by the Government, to issue official Gazette instructions for assessment and grant of certificates without holding examinations.',
    },
    caution: {
      bn: 'এই বিধানটি কেবল মহামারি বা অনিবার্য পরিস্থিতিতে পরীক্ষা ছাড়াই মূল্যায়ন ও সনদ প্রদানের সরকারি গেজেট আদেশের ক্ষেত্রে প্রযোজ্য; সাধারণ সনদ সংশোধনের ক্ষেত্রে ধারা ১৮ ও ৩৯ এবং সংশ্লিষ্ট বোর্ডের প্রবিধান প্রযোজ্য।',
      en: 'This provision applies to Gazette-ordered assessment and certification without examinations during pandemics or inevitable circumstances; routine certificate corrections are governed by sections 18 and 39 and Board regulations.',
    },
    modelDigest: {
      coreRuleBn: '২০২১ সালের সংশোধনী আইনের ধারা ২ (অধ্যাদেশ ১৯৬১-এর ধারা ১৮(২এ)) অনুযায়ী মহামারি, অতিমারি, দৈব-দুর্বিপাক বা অনিবার্য পরিস্থিতিতে সরকার গেজেট আদেশে পরীক্ষা ছাড়াই মূল্যায়ন ও বোর্ড সনদ প্রদানের নির্দেশনা দিতে পারে।',
      coreRuleEn: 'Under s.2 of the 2021 Amendment Act (inserting s.18(2A) into the 1961 Ordinance), during a pandemic, epidemic, Act of God, or inevitable circumstances, the Government may by Gazette order instruct assessment and grant of board certificates without holding examinations.',
      appliesWhen: 'মহামারি বা দুর্যোগে পরীক্ষা ছাড়াই এসএসসি/এইচএসসি মূল্যায়ন ও সনদ প্রদানের আইনি ভিত্তি জানতে চাইলে।',
      doesNotApplyWhen: 'স্বাভাবিক সময়ের পরীক্ষা বা সাধারণ নাম সংশোধনের ফি।',
      forum: BOARD_FORUM,
    },
    sourceUrl: ACT_2021_DETAILS_URL,
    retrievalDate: RETRIEVED,
    legalStatus: 'active',
    reviewStatus: 'auto_checked',
    keywords: [
      'intermediate secondary education amendment act 2021',
      'section 18 2a auto pass certificate pandemic bangladesh',
      'assessment without examination hsc ssc board certificate',
      'মহামারি পরীক্ষা ছাড়া সনদ ২০২১ আইন',
      'ধারা ১৮ ২এ শিক্ষা বোর্ড সনদ',
    ],
    relatedProvisions: ['edu-board-1961-18', 'edu-board-1961-39'],
  },
];

// --------------------------------------------------------------------------------------- procedure
const proceduresToAdd = [
  {
    id: 'proc_board_certificate_correction',
    lifeStage: 'education',
    topic: 'board_certificate_correction',
    title: {
      bn: 'শিক্ষা বোর্ডের সনদে নাম, পিতা-মাতার নাম বা জন্মতারিখ সংশোধন (আইনি ভিত্তি ও প্রাথমিক ধাপ)',
      en: "Correcting name, parents' names, or date of birth on an Education Board certificate (statutory basis)",
    },
    legalBasis: ['edu-board-1961-18', 'edu-board-1961-39', 'edu-board-1961-3-3a'],
    office: 'office_type_education_board',
    online: {
      url: DHAKA_BOARD_URL,
      label: {
        bn: 'ঢাকা শিক্ষা বোর্ডের অফিসিয়াল পোর্টাল (অন্য বোর্ডের ক্ষেত্রে নিজ ইস্যুকারী বোর্ডের পোর্টাল দেখুন)',
        en: "Dhaka Education Board official portal (for other boards, check your own issuing Board's portal)",
      },
    },
    // Strict Section 9 source discipline: Dhaka Board's required document list, Sonali Sheba fees,
    // and age/DOB correction time limits are BLOCKED (not yet dropped in docs/official_sources/).
    // Never invent documents, fees, affidavit/newspaper rules, or deadlines from memory.
    documents: [],
    fees: [],
    timeLimit: null,
    steps: [
      {
        order: 1,
        bn: 'আপনার জেএসসি, এসএসসি বা এইচএসসি সনদ যে নির্দিষ্ট শিক্ষা বোর্ড থেকে ইস্যু হয়েছে তা চিহ্নিত করুন। ১৯৬১ সালের অধ্যাদেশের ধারা ৩ ও ৩এ অনুযায়ী ঢাকা বোর্ড এবং সরকারি গেজেটে প্রতিষ্ঠিত প্রতিটি আঞ্চলিক সাধারণ বোর্ড নিজ নিজ এলাকার এখতিয়ার রাখে (মাদ্রাসা ও কারিগরি বোর্ডের কাঠামো আলাদা)।',
        en: 'Identify the specific Education Board that issued your JSC, SSC, or HSC certificate. Under sections 3 and 3A of the 1961 Ordinance, BISE Dhaka and each regional general Board established by Gazette notification exercise jurisdiction over their own areas (Madrasah and Technical boards have separate frameworks).',
        sourceId: 'edu-board-1961-3-3a',
      },
      {
        order: 2,
        bn: 'সংশ্লিষ্ট শিক্ষা বোর্ডের বর্তমান অফিসিয়াল প্রবিধান, প্রয়োজনীয় কাগজপত্রের তালিকা, সময়সীমা ও ফি সরাসরি বোর্ডের অফিসিয়াল পোর্টাল বা নিজ শিক্ষাপ্রতিষ্ঠান থেকে জেনে নিন। ধারা ১৮(২)(viii) অনুযায়ী বোর্ড সনদ প্রদান/প্রত্যাহারের ক্ষমতা রাখে এবং ধারা ৩৯(১)–(২)(iii), (viii), (x) অনুযায়ী সরকারের পূর্বানুমোদনে প্রবিধান করে সনদের শর্ত ও ফি নির্ধারণ করে।',
        en: "Check the issuing Board's current official regulations, required documents, time limits, and fee schedule directly via the Board's official portal or your school/college. Under s.18(2)(viii) the Board holds authority over granting/withdrawing certificates, and under s.39(1)–(2)(iii), (viii), (x) each Board sets certificate conditions and fees by Government-approved regulations.",
        sourceId: 'edu-board-1961-39',
      },
      {
        order: 3,
        bn: 'আবেদনের আগে আপনার পরীক্ষার নাম (জেএসসি/এসএসসি/এইচএসসি), পাসের সন, রোল ও রেজিস্ট্রেশন নম্বর, সনদে মুদ্রিত ভুল বানান/তথ্য এবং চাওয়া সঠিক তথ্য স্পষ্টভাবে একটি লিখিত বিবরণীতে সাজিয়ে নিন।',
        en: 'Before applying, prepare a clear written statement listing the examination name (JSC/SSC/HSC), passing year, roll and registration numbers, the exact wrong entry on the certificate, and the exact correct entry requested.',
        sourceId: null,
      },
      {
        order: 4,
        bn: 'আপনার স্কুল বা কলেজের প্রধান এবং সংশ্লিষ্ট শিক্ষা বোর্ডের পরীক্ষা নিয়ন্ত্রকের দপ্তর থেকে বর্তমান আবেদন মাধ্যম (অনলাইন/প্রতিষ্ঠান-প্রধানের মাধ্যমে), প্রযোজ্য ফি জমার মাধ্যম ও প্রয়োজনীয় সংযুক্তি নিশ্চিত হয়ে আবেদন জমা দিন এবং প্রতিটি রসিদ ও ফটোকপি সংরক্ষণ করুন।',
        en: "Confirm the current filing channel (online / through your school or college head), applicable fee payment method, and required supporting documents with your school/college head and the issuing Board's Controller of Examinations office before submitting, and keep photocopies and receipts.",
        sourceId: null,
      },
    ],
    ifRefused: null,
    draftType: 'board_certificate_correction',
    sourceUrls: [ORD_1961_URL, ACT_2021_URL],
    retrievalDate: RETRIEVED,
    reviewStatus: 'auto_checked',
    blockedSources: [
      'Dhaka Education Board Name, Parents\' Name & Age/Date-of-Birth Correction official notice / regulations (required documents, EIIN head-of-institution filing rule, affidavit & newspaper notice rules, DOB time limit, Name & Age Correction Committee rules) — dhakaeducationboard.gov.bd and efile.dhakaeducationboard.gov.bd behind anti-bot challenge; dhakaeducationboard.portal.gov.bd static pages empty (BLOCKED, manual PDF drop needed)',
      'Dhaka Education Board official Sonali Sheba Fee Schedule (name correction, age/DOB correction, urgent fee, duplicate certificate fee) — Income_Fee_List_of_Dhaka_Board.pdf returned HTTP 404 (BLOCKED, manual PDF drop needed)',
      'Other general Education Boards (Rajshahi, Cumilla, Jashore, Chattogram, Barishal, Sylhet, Dinajpur, Mymensingh), Bangladesh Madrasah Education Board, and Bangladesh Technical Education Board correction regulations and fees — not yet ingested; rules and fees may differ by Board',
      'Duplicate / lost Education Board certificate procedure (proc_board_certificate_duplicate, GD/newspaper/fee rules) — deferred until official Board duplicate regulations and fee schedule are manually dropped and verified',
    ],
  },
];

// --------------------------------------------------------------------------------------- apply
const upsertById = (list, items) => {
  const byId = new Map(items.map((x) => [x.id, x]));
  const kept = list.filter((x) => !byId.has(x.id));
  return [...kept, ...items];
};

const acts = upsertById(read('acts.json'), actsToAdd);
const provisions = upsertById(read('provisions.json'), provisionsToAdd);
const procedures = upsertById(read('procedures.json'), proceduresToAdd);

const lifeEvents = read('lifeEvents.json');
const stageC = lifeEvents.stages.find((s) => s.id === 'education');
if (!stageC) throw new Error('education stage missing in lifeEvents.json');

const patchTopic = (id, patch) => {
  const t = stageC.topics.find((x) => x.id === id);
  if (!t) throw new Error(`topic ${id} missing in lifeEvents.json`);
  Object.assign(t, patch);
};

patchTopic('board_certificate_correction', {
  actIds: [ACT_1961_ID, ACT_2021_ID],
  provisionIds: [
    'edu-board-1961-1-2',
    'edu-board-1961-3-3a',
    'edu-board-1961-18',
    'edu-board-1961-39',
    'edu-board-2021-2',
  ],
  procedureIds: ['proc_board_certificate_correction'],
  offlineTopicIds: ['board_certificate_correction'],
  draftIds: ['board_certificate_correction', 'affidavit_name_correction'],
  need: 'Dhaka Education Board Name & Age Correction official notice/regulations (documents, EIIN filing, affidavit/newspaper rules, DOB time limit) and Sonali Sheba Fee Schedule are still BLOCKED (manual PDF drop); other general/Madrasah/Technical boards may differ.',
});

patchTopic('lost_certificate_duplicate', {
  actIds: [ACT_1961_ID],
  provisionIds: ['edu-board-1961-18', 'edu-board-1961-39'],
  procedureIds: [],
  offlineTopicIds: [],
  draftIds: [],
  need: 'Board duplicate certificate regulations (GD, newspaper notice, fees) and proc_board_certificate_duplicate are still BLOCKED (manual PDF drop from dhakaeducationboard.gov.bd).',
});

write('acts.json', acts);
write('provisions.json', provisions);
write('procedures.json', procedures, '\n');
write('lifeEvents.json', lifeEvents, '\n');

console.log(
  `Wave 1.5 education board ingested: ${acts.length} acts, ${provisions.length} provisions, ${procedures.length} procedures.`
);
