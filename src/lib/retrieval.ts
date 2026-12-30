import { provisions, type Category, type Lang, type Provision } from '../data/legal';
import {
  civilRegistrationDetails,
  isCivilRegistration,
  isCrossDocumentMismatch,
  isEducationBoardQuery,
  isFamilyAttacker,
  lexiconTerms,
  nidDetails,
  nidNoticeAnswersDetails,
  nidSectionAnswersDetails,
  noticeAnswersDetails,
  isCivilRegistrationDetailAct,
  isSuccessionCertificateQuery,
  isPensionOrFundQuery,
  isExamOffenceQuery,
  isPrimarySchoolQuery,
  isChildCustodyQuery,
  passportDetails,
  passportNoticeAnswersDetails,
  passportSectionAnswersDetails,
  sectionAnswersDetails,
  lexiconConcepts,
} from './queryLexicon';
import { isPoliceRefusalText } from './followup';

const stop = new Set(
  'a an the i my me we our you your he his she her it its to for of is are was were be been in on at and or but with from can could would should what how do does did about tell please have has had not law laws bangladesh legal rights know want help need am this that which explain'.split(' ')
);

const bnStop = new Set(
  'আমি আমার আমাকে আমাদের আপনি আপনার কি কী কেন কিভাবে কীভাবে এবং বা এর এই সেই একটি আছে হয় হবে করে করতে আইন অধিকার বাংলাদেশ সম্পর্কে জানতে চাই বলুন যদি তাহলে'.split(' ')
);

export function normalize(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6))
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokens(s: string): string[] {
  return normalize(s)
    .split(' ')
    .filter((t) => t.length > 1 && !stop.has(t) && !bnStop.has(t));
}

export function isBanglish(text: string): boolean {
  return (
    !/[\u0980-\u09ff]/.test(text) &&
    /\b(amr|amar|ami|kono|beton|betan|deynai|krbo|korbo|nai|tahole|ki|kivabe|jani|dhorse|police|thana|jomi|bari|mrp|dokan|taka|malik|bap|chek|cheque|jonmo|jonmer|nibondhon|nibandhan|sonod|shonod|mrittu)\b/i.test(
      text
    )
  );
}

export function detectLanguage(s: string, fallback: Lang = 'en'): Lang {
  const bn = (s.match(/[\u0980-\u09ff]/g) || []).length;
  const en = (s.match(/[a-z]/gi) || []).length;
  if (bn) return bn >= en * 0.25 ? 'bn' : 'en';
  if (isBanglish(s)) return 'bn';
  return en ? 'en' : fallback;
}

/**
 * Lightweight morphological stemmer for Bengali nominal inflections.
 * Only strips suffixes when the remaining base preserves >= 3 characters to prevent over-stemming.
 */
export function stemToken(t: string): string {
  if (/^[\u0980-\u09ff]{4,}$/.test(t)) {
    const stripped = t.replace(
      /(গুলোকে|গুলোতে|গুলোর|গুলির|সমূহের|সমূহকে|গুলো|গুলি|সমূহ|দেরকে|দের|গণের|য়ের|ের|কে|তে|য়ে)$/,
      ''
    );
    if (stripped.length >= 3) return stripped;
  }
  return t;
}

export interface Match {
  provision: Provision;
  score: number;
}

const docs = provisions.map((p) => {
  const docTerms = tokens([
    p.title.en,
    p.title.bn,
    p.section,
    p.quote,
    ...p.keywords,
  ].join(' '));
  const termCounts = new Map<string, number>();
  const stemToExact = new Map<string, string[]>();
  for (const term of docTerms) {
    termCounts.set(term, (termCounts.get(term) ?? 0) + 1);
  }
  const uniqueTerms = [...termCounts.keys()];
  for (const term of uniqueTerms) {
    const st = stemToken(term);
    if (st !== term) {
      const list = stemToExact.get(st);
      if (list) list.push(term);
      else stemToExact.set(st, [term]);
    }
  }
  return {
    p,
    length: docTerms.length,
    termCounts,
    uniqueTerms,
    stemToExact,
    phraseKeywords: p.keywords.map((k) => normalize(k)).filter((nk) => nk.includes(' ')),
  };
});

const docFreq = new Map<string, number>();
for (const doc of docs) {
  for (const term of doc.uniqueTerms) {
    docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
  }
}

const average = docs.reduce((s, d) => s + d.length, 0) / Math.max(docs.length, 1);

const categorySignals: Record<Category, string[]> = {
  work: [
    'employer',
    'salary',
    'salaries',
    'wage',
    'wages',
    'overtime',
    'appointment letter',
    'worker',
    'dife',
    'epz',
    'bepza',
    'maternity',
    'leave',
    'holiday',
    'injury',
    'compensation',
    'child labor',
    'বেতন',
    'মজুরি',
    'মজুরী',
    'ভাতা',
    'ওভারটাইম',
    'নিয়োগপত্র',
    'নিয়োগপত্র',
    'শ্রমিক',
    'ইপিজেড',
    'বেপজা',
    'মাতৃত্বকালীন',
    'ছুটি',
    'অসুস্থতা',
    'ক্ষতিপূরণ',
    'শিশুশ্রম',
    'beton',
    'betan',
    'mojuri',
    'overseas',
    'visa fraud',
    'bmet',
    'recruiting agent',
    'dalal',
    'administrative tribunal',
    'civil servant',
    'ভিসা',
    'দালাল',
    'বিদেশ',
    'বিএমইটি',
    'প্রশাসনিক ট্রাইব্যুনাল',
    'সরকারি কর্মচারী',
    'উৎসব ছুটি',
    'গ্র্যাচুইটি',
    'মাতৃত্বকালীন',
    'এমপ্লয়মেন্ট ইনজুরি',
    'festival holiday',
    'maternity 120',
    'employment injury',
    'public service',
    'pension',
    'retirement',
    'suspension',
    'অবসর',
    'পেনশন',
    'সাময়িক বরখাস্ত',
    'বিভাগীয় মামলা',
    'সরকারি চাকরি আইন',
    'wppf',
    'profit sharing',
    'trade union',
    'sexual harassment committee',
    'প্রফিট শেয়ার',
    'অংশগ্রহণ তহবিল',
    'মুনাফার ৫%',
    'ট্রেড ইউনিয়ন',
    'যৌন হয়রানি',
    'অভিযোগ কমিটি',
  ],
  threats: [
    'threat',
    'assault',
    'intimidation',
    'extortion',
    'trespass',
    'general diary',
    'gd',
    'beating',
    'eve teasing',
    'eve-teasing',
    'vandalism',
    'theft',
    'stolen',
    'steal',
    'snatch',
    'snatching',
    'robbery',
    'pickpocket',
    'mobile',
    'phone',
    'road accident',
    'reckless driving',
    'acid',
    'abduction',
    'rape',
    'হুমকি',
    'মারধর',
    'জিডি',
    'চাঁদাবাজি',
    'অনধিকার প্রবেশ',
    'ইভটিজিং',
    'ভীতি প্রদর্শন',
    'ভাঙচুর',
    'সাধারণ ডায়েরি',
    'চুরি',
    'ছিনতাই',
    'পকেটমার',
    'মোবাইল চুরি',
    'ফোন চুরি',
    'হারিয়ে',
    'হারানো',
    'সড়ক দুর্ঘটনা',
    'অ্যাসিড',
    'ধর্ষণ',
    'শ্লীলতাহানি',
    'chadabaji',
    'mardhor',
    'humki',
    'churi',
    'cori',
    'chori',
    'curi',
    'dokan churi',
    'maal cori',
    'maal churi',
    'shop theft',
    'burglary',
    'মাল চুরি',
    'দোকানের মালামাল চুরি',
    'দোকান চুরি',
    'bike',
    'motorbike',
    'motorcycle',
    'scooter',
    'gari',
    'cycle',
    'বাইক',
    'মোটরসাইকেল',
    'গাড়ি',
    'স্কুটার',
    'সাইকেল',
    'বাইক চুরি',
    'মোটরসাইকেল চুরি',
    'গাড়ি চুরি',
    'bike churi',
    'bike cori',
    'gari churi',
    'gari cori',
    'bribe',
    'dudok',
    'ঘুষ',
    'দুদক',
    'জ্ঞাত আয়',
    'পুলিশের স্বীকারোক্তি',
    'gambling',
    'betting',
    'money laundering',
    'hundi',
    'dmp',
    'জুয়া',
    'বেটিং',
    'মানিলন্ডারিং',
    'হুন্ডি',
    'ডিএমপি',
    'acid',
    'speedy trial',
    'road blockade',
    'anti-terrorism',
    'terrorist financing',
    'mobile court',
    'special powers',
    'counterfeit currency',
    'smuggling',
    'sabotage',
    'explosive',
    'bomb',
    'fire license',
    'flammable',
    'food hoarding',
    'shown arrest',
    'arrest memo',
    'interim report',
    'এসিড',
    'অ্যাসিড',
    'দ্রুত বিচার',
    'রাস্তা অবরোধ',
    'সন্ত্রাস বিরোধী',
    'মোবাইল কোর্ট',
    'ভ্রাম্যমাণ আদালত',
    'বিশেষ ক্ষমতা',
    'জাল টাকা',
    'চোরাচালান',
    'নাশকতা',
    'বিস্ফোরক',
    'বোমা',
    'ককটেল',
    'ফায়ার সার্ভিস',
    'ফায়ার লাইসেন্স',
    'দাহ্যবস্তু',
    'খাদ্য মজুত',
    'মজুতদারি',
    'শোন অ্যারেস্ট',
    'গ্রেপ্তার মেমো',
    'অন্তর্বর্তী প্রতিবেদন',
  ],
  consumer: [
    'shop',
    'seller',
    'refund',
    'expired',
    'product',
    'delivery',
    'delivered',
    'consumer',
    'dncrp',
    'fraud',
    'mrp',
    'weight',
    'short measure',
    'manufacturing defect',
    'defective',
    'pressure cooker',
    'exploded',
    'cheque',
    'dishonour',
    'bounced',
    'extra fare',
    'পণ্য',
    'দোকান',
    'ভোক্তা',
    'মেয়াদোত্তীর্ণ',
    'মেয়াদোত্তীর্ণ',
    'বিক্রেতা',
    'ডেলিভারি',
    'রিফান্ড',
    'ওজনে কম',
    'প্রতারণা',
    'চেক',
    'চেক বাউন্স',
    'চেক ডিজঅনার',
    'অতিরিক্ত ভাড়া',
    'contract',
    'breach of contract',
    'advance money',
    'চুক্তি',
    'চুক্তি ভঙ্গ',
    'অগ্রিম টাকা',
    'artha rin',
    'bank loan',
    'auction',
    'microcredit',
    'mra',
    'pharmacy',
    'antibiotic',
    'cosmetics',
    'অর্থঋণ',
    'ব্যাংক ঋণ',
    'নিলাম',
    'ক্ষুদ্রঋণ',
    'এনজিও ঋণ',
    'ফার্মেসি',
    'নকল ঔষধ',
    'এন্টিবায়োটিক',
    'কসমেটিকস',
    'income tax',
    'tax return',
    'psr',
    'tin',
    'etin',
    'arbitration',
    'arbitrator',
    'company',
    'opc',
    'agm',
    'rjsc',
    'shareholder',
    'আয়কর',
    'রিটার্ন',
    'টিআইএন',
    'পিএসআর',
    'সালিস',
    'কোম্পানি',
    'শেয়ারহোল্ডার',
    'এজিএম',
    'ওপিসি',
    'vat',
    'mushak',
    'bin',
    'bank deposit',
    'unclaimed deposit',
    'willful defaulter',
    'deposit protection',
    'insurance claim',
    'surrender value',
    'idra',
    'ভ্যাট',
    'মূসক',
    'মুসক',
    'চালান',
    'ব্যাংক আমানত',
    'অদাবিকৃত',
    'খেলাপি',
    'আমানত সুরক্ষা',
    'বীমা',
    'আইডিআরএ',
    'নমিনি',
    'partnership',
    'partner',
    'unregistered firm',
    'পার্টনারশিপ',
    'অংশীদারি',
    'অংশীদারিত্ব',
    'অনিবন্ধিত ফার্ম',
    'customs',
    'baggage',
    'bfiu',
    'fera',
    'cooperative',
    'samity',
    'কাস্টমস',
    'ব্যাগেজ',
    'বিমানবন্দর শুল্ক',
    'বিএফআইইউ',
    'বৈদেশিক মুদ্রা',
    'হুন্ডি',
    'সমবায়',
    'doctor',
    'clinic',
    'bmdc',
    'quack doctor',
    'ডাক্তার',
    'ক্লিনিক',
    'ভুয়া ডাক্তার',
    'মেডিকেল',
  ],
  land: [
    'property',
    'land',
    'deed',
    'ownership',
    'khatian',
    'bayna',
    'forged',
    'grabbing',
    'mutation',
    'namjari',
    'eviction',
    'boundary',
    'ancestral',
    'house',
    'homestead',
    'dispossess',
    'dispossession',
    'possession',
    'kicked out',
    'ejectment',
    'tenant',
    'landlord',
    'জমি',
    'সম্পত্তি',
    'দলিল',
    'মালিকানা',
    'খতিয়ান',
    'বায়না',
    'জাল দলিল',
    'দখল',
    'বেদখল',
    'নামজারি',
    'উচ্ছেদ',
    'সীমানা',
    'বাড়ি',
    'বসতবাড়ি',
    'পৈতৃক',
    'পৈত্রিক',
    'power of attorney',
    'pre-emption',
    'পাওয়ার অব অ্যাটর্নি',
    'অগ্রক্রয়',
    'ল্যান্ড সার্ভে ট্রাইব্যুনাল',
    'building construction',
    'rajuk',
    'bnbc',
    'demolition',
    'hill cutting',
    'lifetime usufruct',
    'ইমারত',
    'ভবন',
    'নকশা',
    'রাজউক',
    'বিল্ডিং কোড',
    'বিএনবিসি',
    'পাহাড় কাটা',
    'ভোগাধিকার',
    'khaikhalashi',
    'diluvion',
    'alluvion',
    'char land',
    'easement',
    'landlocked',
    'right of way',
    'খাইখালাসি',
    'জমি বন্ধক',
    'নদীভাঙন',
    'পয়স্তি',
    'শিকস্তি',
    'ইজমেন্ট',
    'সুখাধিকার',
    'আবদ্ধ জমি',
    'চলাচলের পথ',
    'আলো-বাতাস',
    'ডিক্রি জারি',
    '60 bigha',
    'benami',
    'borga',
    'sharecropper',
    'farmland',
    'zoning',
    '৬০ বিঘা',
    'বেনামি',
    'বর্গা',
    'তেভাগা',
    'কৃষিভূমি',
    'কৃষি জমি',
    'বাস্তুভিটা',
  ],
  family: [
    'domestic',
    'family',
    'spouse',
    'husband',
    'wife',
    'violence',
    'dowry',
    'talaq',
    'divorce',
    'maintenance',
    'dower',
    'mahr',
    'custody',
    'child marriage',
    'পারিবারিক',
    'পরিবার',
    'স্বামী',
    'স্ত্রী',
    'সহিংসতা',
    'যৌতুক',
    'তালাক',
    'ভরণপোষণ',
    'দেনমোহর',
    'হেফাজত',
    'বাল্যবিয়ে',
    'সুরক্ষা আদেশ',
    'বসবাসের অধিকার',
    'hindu marriage',
    'hindu widow',
    'christian marriage',
    'হিন্দু বিবাহ',
    'হিন্দু বিধবা',
    'খ্রিস্টান বিবাহ',
    'বাল্যবিবাহ',
    'shariat',
    'faraiz',
    'kabinnama',
    'nikah registrar',
    'ফারায়েজ',
    'শরীয়ত',
    'কাবিননামা',
    'তালাকনামা',
    'বিয়ের প্রলোভন',
    'false promise of marriage',
  ],
  digital: [
    'online',
    'privacy',
    'threat',
    'threatening',
    'blackmail',
    'harassment',
    'facebook',
    'hacking',
    'hacked',
    'fake id',
    'impersonation',
    'intimate',
    'video viral',
    'cyber',
    'scam',
    'scammer',
    'forgery',
    'fraud',
    'bkash',
    'nagad',
    'deepfake',
    'অনলাইন',
    'গোপনীয়তা',
    'ব্ল্যাকমেইল',
    'হয়রানি',
    'হ্যাকিং',
    'ভুয়া আইডি',
    'ভিডিও ফাঁসের হুমকি',
    'সাইবার',
    'বিকাশ',
    'নগদ',
    'ডিপফেক',
    'online gambling',
    'online betting',
    'data protection',
    'personal data',
    'data breach',
    'erasure',
    'অনলাইন জুয়া',
    'অনলাইন বেটিং',
    'ব্যক্তিগত উপাত্ত',
    'ডেটা ব্রিচ',
    'তথ্য মুছে ফেলা',
    'e-contract',
    'electronic record',
    'electronic signature',
    'digital signature',
    'cyber tribunal',
    'telecom',
    'btrc',
    'sim',
    'imei',
    'neir',
    '16001',
    '16161',
    '16002',
    'dnd',
    'cdr',
    'wiretapping',
    'interception',
    'warrantless',
    'data preservation',
    'ই-চুক্তি',
    'ইলেকট্রনিক স্বাক্ষর',
    'ইলেকট্রনিক রেকর্ড',
    'ডিজিটাল স্বাক্ষর',
    'সাইবার ট্রাইব্যুনাল',
    'টেলিযোগাযোগ',
    'বিটিআরসি',
    'সিম',
    'এনইআইআর',
    'আইএমইআই',
    'আড়িপাতা',
    'ইন্টারসেপশন',
    'কল লিস্ট',
    'তল্লাশি',
    'কন্টেন্ট ব্লক',
    'সার্ভারের ডাটা',
  ],
  rights: [
    'arrest',
    'arrested',
    'detention',
    'discrimination',
    'equality',
    'torture',
    'police custody',
    'magistrate',
    'bail',
    'remand',
    'fir',
    'legal aid',
    '16699',
    'custodial torture',
    'driving license',
    'accident compensation',
    'গ্রেপ্তার',
    'গ্রেফতার',
    'আটক',
    'হাজত',
    'জামিন',
    'রিমান্ড',
    'নির্যাতন',
    'হেফাজতে',
    'এজাহার',
    'লিগ্যাল এইড',
    'ব্লাস্ট রায়',
    'দুর্ঘটনা ক্ষতিপূরণ',
    'birth certificate',
    'death certificate',
    'rti',
    'limitation',
    'জন্ম নিবন্ধন',
    'জন্ম সনদ',
    'মৃত্যু সনদ',
    'তথ্য অধিকার',
    'তামাদি',
    'constitution',
    'ombudsman',
    'nid',
    'national identity',
    'passport',
    'disability',
    'suborna',
    'wheelchair',
    'এনআইডি',
    'জাতীয় পরিচয়পত্র',
    'পাসপোর্ট',
    'প্রতিবন্ধী',
    'সুবর্ণ নাগরিক',
    'হুইলচেয়ার',
    'union parishad',
    'citizen charter',
    'city corporation',
    'holding tax',
    'ইউনিয়ন পরিষদ',
    'নাগরিক সনদ',
    'সিটি কর্পোরেশন',
    'হোল্ডিং ট্যাক্স',
    'ওয়ারিশ সনদ',
    'pourashava',
    'municipality',
    'nhrc',
    'human rights commission',
    'পৌরসভা',
    'মানবাধিকার কমিশন',
    'হাজতখানা পরিদর্শন',
    'emergency',
    'voter',
    'election commission',
    'administrative tribunal',
    'সংবিধান',
    'অনুচ্ছেদ',
    'ন্যায়পাল',
    'জরুরি অবস্থা',
    'ভোটার',
    'নির্বাচন কমিশন',
    'প্রশাসনিক ট্রাইব্যুনাল',
    'রাষ্ট্রধর্ম',
    'রাষ্ট্রভাষা',
    'মৌলিক নীতি',
    'polythene',
    'hill cutting',
    'wetland',
    'jaladhar',
    'environment court',
    'environmental clearance',
    'bribe',
    'dudok',
    'whistleblower',
    '106',
    'digital evidence',
    'whatsapp screenshot',
    'call recording',
    'cctv',
    'mediation',
    'res judicata',
    'পলিথিন',
    'পাহাড় কাটা',
    'জলাধার',
    'পুকুর ভরাট',
    'পরিবেশ দূষণ',
    'পরিবেশ ছাড়পত্র',
    'ঘুষ',
    'দুদক',
    'জ্ঞাত আয়',
    'হোয়াটসঅ্যাপ স্ক্রিনশট',
    'কল রেকর্ড',
    'সিসিটিভি',
    'ডিজিটাল প্রমাণ',
    'মধ্যস্থতা',
    'কোর্ট ফি ফেরত',
    'পুলিশের স্বীকারোক্তি',
    'village court',
    'gram adalat',
    'union parishad',
    'গ্রাম আদালত',
    'ইউনিয়ন পরিষদ',
    'চেয়ারম্যান বিচার',
    'dying declaration',
    'estoppel',
    'double jeopardy',
    'pre-case mediation',
    'stamp duty',
    'unstamped',
    'court fee',
    'remand',
    'criminal revision',
    'মামলাপূর্ব মধ্যস্থতা',
    'স্ট্যাম্প',
    'কোর্ট ফি',
    'রিমান্ড',
    'ফৌজদারি রিভিশন',
    'মামলা বদলি',
    'public nuisance',
    'temporary injunction',
    'মৃত্যুকালীন',
    'এস্টপেল',
    'রাস্তা দখল',
    'জনদুর্ভোগ',
    'ডিক্রির ভুল',
    'দোবারা দোষ',
    'মিথ্যা মামলা',
    'মিথ্যা মামলা ক্ষতিপূরণ',
    'enforced disappearance',
    'human trafficking',
    'tobacco',
    'smoking',
    'sexual harassment',
    'গুম',
    'আয়নাঘর',
    'মানব পাচার',
    'ধূমপান',
    'তামাক',
    'যৌন হয়রানি',
    'অভিযোগ কমিটি',
  ],
};

/** Words that name land or a land title document (not just a house someone lives in). */
const LAND_TITLE = /\b(jomi|jami|dalil|deed|khatian|porcha|namjari|mutation|land|plot|dag|dokhol|bedokhol|dispossess\w*|possession|ancestral|homestead)\b|জমি|দলিল|খতিয়ান|খতিয়ান|পর্চা|নামজারি|দখল|পৈতৃক|পৈত্রিক/i;

export function intentCategories(query: string): Category[] {
  const q = normalize(query);
  const cats = (Object.entries(categorySignals) as [Category, string[]][])
    .filter(([, signals]) =>
      signals.some((s) => {
        const n = normalize(s);
        return /[\u0980-\u09ff]/.test(n) ? q.includes(n) : ` ${q} `.includes(` ${n} `);
      })
    )
    .map(([category]) => category);
  // Wave 1.6: a name / date-of-birth mismatch across identity documents (birth certificate, NID, SSC/HSC,
  // passport) is a citizen-rights (government service) matter; "বাবার নাম" or "certificate" must not pull in
  // family, marriage or cyber statutes.
  if (isCrossDocumentMismatch(query)) return ['rights'];
  // A lent bike or laptop that is never given back is breach of trust (Penal Code 405-406), not a contract or land suit.
  if (lexiconConcepts(query).includes('borrowed thing not returned')) return ['threats'];
  // Wave 0.4: a birth or death registration question ("jonmo nibondhon", "জন্ম সনদ") is a citizen-rights
  // (government service) matter in any spelling, and a house named next to it ("বাড়িতে বসে") is not land.
  if (isCivilRegistration(query)) {
    if (!cats.includes('rights')) cats.push('rights');
    if (!LAND_TITLE.test(query)) return cats.filter((c) => c !== 'land');
  }
  // Wave 1.5: Education Board certificate queries (JSC/SSC/HSC/marksheet/admit card) belong to rights/admin;
  // parent names ("বাবার নাম", "মায়ের নাম") or "certificate" must not pull in family/marriage/cyber statutes.
  if (isEducationBoardQuery(query)) {
    if (!cats.includes('rights')) cats.push('rights');
    const asksLossOrGd = /হারিয়ে|হারিয়ে|হারানো|জিডি|\b(?:lost|gd|general\s+diary)\b/i.test(query);
    return cats.filter((c) => c === 'rights' || (asksLossOrGd && c === 'threats'));
  }
  return cats;
}

export function searchVariant(text: string): string {
  let res = text;
  // Everyday words (English, Bangla, Banglish) -> statutory words. See queryLexicon.ts.
  const lex = lexiconTerms(text);
  if (lex) res += ` ${lex}`;
  const isFamilyAbuse = isFamilyAttacker(text) && !/\b(police|custody|remand|thana)\b|পুলিশ|রিমান্ড|হেফাজত|থানা/i.test(text);
  // A purchase that never arrived is a consumer matter, not theft; a tenancy or a break-in alone is not a land title matter.
  const isOnlineOrder = /\b(ordered|order|online|delivery|delivered|e-?commerce|daraz)\b|অর্ডার|অনলাইন|ডেলিভারি/i.test(text);
  const isTenancy = /\b(landlord|tenant|tenancy|rent|bariwala|bariola|vara|bhara)\b|বাড়িওয়ালা|বাড়িওয়ালা|ভাড়া|ভাড়া/i.test(text);
  const isHouseCrime = /\b(broke\s+into|break(?:ing|s)?\s+into|burglar\w*|thief|stole|stolen|robb\w*)\b|ঘরে\s*ঢুকে|চুরি|ডাকাতি/i.test(text);
  const namesLandTitle = LAND_TITLE.test(text);
  // Wave 0.4: birth/death registration shares words with deed registration (নিবন্ধন), inheritance
  // (মৃত্যু, death) and expiry dates (date of birth); those expansions check this first.
  const isCivilReg = isCivilRegistration(text);
  const isUnpaidClaim =
    /\b(unpaid|arrears?|due|withheld|not\s+paid|pending|salary|wages|chakri|service)\b/i.test(text) ||
    /বকেয়া|বকেয়া|দেয়নি|দেয়নাই|আটক|পায়নি|পাইনি|চাকরি|ছাঁটাই/u.test(text) ||
    /\b(deynai|painai|paisi\s+na)\b/i.test(text);

  if (isUnpaidClaim && (/\b(beton|betan|betn|mojuri|salary|wages?|allowance)\b|বেতন|মজুরি/i.test(text))) {
    res += ' wages wage salary unpaid employment arrears labour act 123 132';
  } else if (/\b(beton|betan|mojuri|salary|wages?)\b|বেতন|মজুরি/i.test(text)) {
    res += ' wages wage salary employment';
  }

  // Theft & Loss
  if (!isOnlineOrder && /\b(stolen|theft|thief|churi|cori|steal|lost|mobile|phone|bike|motorcycle|snatch|snatched|burglary)\b|চুরি|ছিনতাই|পকেটমার|হারিয়ে|হারানো|হারাইছে/i.test(text)) {
    res += ' theft stolen penal code 379 380 police';
  }

  // Threats & Intimidation (split so a plain threat retrieves s.506 instead of unrelated extortion/riot sections)
  if (/\b(threat\w*|intimidation|humki|voy|marbe|murder|kill|assault|beating)\b|হুমকি|ভীতি|মেরে ফেলা|মারধর/i.test(text)) {
    res += ' criminal intimidation threat penal code 506';
  }
  if (/\b(extortion|chandabaji)\b|চাঁদাবাজি/i.test(text)) {
    res += ' extortion penal code 384 383';
  }
  if (/\b(mob|gang|riot)\b|দাঙ্গা|বেআইনি সমাবেশ/i.test(text)) {
    res += ' unlawful assembly riot penal code 141 143';
  }

  // Police General Diary
  if (/\b(gd|general diary)\b|জিডি|সাধারণ ডায়েরি/i.test(text)) {
    res += ' general diary police act 44 crpc 155';
  }

  // Inheritance, Demise & Succession Expansions (only when demise/heir/mutation context exists).
  // An heir/mutation word is enough. A death alone ("মৃত্যু", "died") is an inheritance matter only when
  // property is named or nothing else explains it: a death certificate or a death threat is not (Wave 0.4).
  const namesHeirship = /\b(babar\s*jomi|bap\s*er\s*jomi|warish|warishan|uttoradhikar|uttaradhikar|namjari|mutation|heir|inheritance)\b|ওয়ারিশ|ওয়ারিশ|উত্তরাধিকার|নামজারি|খারিজ/i.test(text);
  const namesDemise = /\b(mara\s*geche|mara\s*gese|marageche|death|died|deceased)\b|মারা\s*গেছেন|মারা\s*গেছে|মৃত্যু/i.test(text);
  const namesEstate = namesLandTitle || /\b(property|estate|sompotti|sompod|assets?)\b|সম্পত্তি|সম্পদ/i.test(text);
  const isDeathThreat = /\b(threat\w*|humki)\b|হুমকি/i.test(text);
  // Wave 2.2: a succession certificate, or a deceased person's bank money / savings certificates / shares, is a
  // court matter under the Succession Act 1925 Part X, not a land mutation (unless land is named too).
  const asksSuccessionCertificate = isSuccessionCertificateQuery(text) && !namesLandTitle;
  // Wave 2.4: a pension, gratuity, PRL or provident fund is paid under the Public Service Act 2018, the Pensions Act
  // 1871 and the Provident Funds Act 1925, not by land mutation (a death in the question does not make it one).
  const asksPensionOrFund = isPensionOrFundQuery(text) && !namesLandTitle;
  if (asksSuccessionCertificate) {
    res += ' succession certificate act 1925 district judge debts securities petition 370 371 372 214';
  } else if (asksPensionOrFund) {
    res += ' public service act 2018 pension retirement benefits 50 51 26 administrative tribunal 4';
    if (/\b(?:provident\s*fund|gpf|nominee)\b|প্রভিডেন্ট|ভবিষ্য\s*তহবিল|জিপিএফ|নমিনি/i.test(text)) {
      res += ' provident funds act 1925 nominee dependant 3 4 5';
    }
    if (/\b(?:attach\w*|seiz\w*|creditors?|krok)\b|ক্রোক|জব্দ|পাওনাদার|বন্ধক/i.test(text)) res += ' pensions act 1871 11 12 attachment';
  } else if (namesHeirship || (namesDemise && (namesEstate || !(isCivilReg || isDeathThreat)))) {
    res += ' land mutation succession act 1925 warish inheritance khatian partition deed ac land sra 8';
  }

  // Land & Property Expansions (a tenancy or a break-in alone is not a land title matter; nor is a birth or
  // death registration made "at home")
  if (
    (namesLandTitle || !(isTenancy || isHouseCrime || isCivilReg)) &&
    /\b(jomi|jami|dalil|namjari|khatian|porcha|kharid|bayna|utched|dokhol|bedokhol|dag|eviction|evict|evicted|kicked\s*out|ancestral|house|homestead|property|land|dispossess|dispossessed|possession|boundary|tenant|landlord)\b|জমি|দলিল|নামজারি|খতিয়ান|পর্চা|বায়না|উচ্ছেদ|দখল|বেদখল|বাড়িওয়ালা|ভাড়াটিয়া|বাড়ি|বাড়ি|বসতবাড়ি|বসতবাড়ি|পৈত্রিক|পৈতৃক|সম্পত্তি/i.test(text)
  ) {
    res += ' land property title specific relief 8 9 39 land crime 2023 land crime 8 executive magistrate';
    // "নিবন্ধন"/"register" means deed registration only when it is not a birth/death registration.
    if (/\b(dalil|deed|registry)\b|দলিল|রেজিস্ট্রি/i.test(text) || (!isCivilReg && /\bregister\b|নিবন্ধন/i.test(text))) {
      res += ' deed registration 17';
    }
  }

  // Land Soil Cutting & Topsoil
  if (/\b(soil|mati|dredger|topsoil)\b|মাটি|ড্রেজার|টপ\s*সয়েল|টপ\s*সয়েল|মাটি\s*কাটা/i.test(text)) {
    res += ' land crime 13 topsoil cutting dredger';
  }

  // Consumer Rights Specific Expansions
  if (/\b(expired|expiry|meyadottirno)\b|মেয়াদোত্তীর্ণ|মেয়াদোত্তীর্ণ|তারিখ\s*শেষ/i.test(text) || (!isCivilReg && /\bdate\b/i.test(text))) {
    res += ' consumer act 51 expired goods medicine';
  }
  if (/\b(adulterat|bhezal|vezal)\b|ভেজাল|ভেজালযুক্ত/i.test(text)) {
    res += ' consumer act 41 adulterated food medicine';
  }
  if (/\b(limitation|deadline|30\s*days)\b|সময়সীমা|সময়সীমা|৩০\s*দিন|৩০\s*দিনের\s*মধ্যে/i.test(text)) {
    res += ' consumer act 60 complaint limitation 30 days';
  }
  if (/\b(manufacturing\s*defect|defective|exploded|cooker|hazardous\s*goods)\b|ত্রুটিপূর্ণ\s*পণ্য|নষ্ট\s*পণ্য/i.test(text)) {
    res += ' consumer act 29 43 defective hazardous goods harmful life safety';
  }
  if (/লোগো\s*নকল|ব্র্যান্ড.*নকল|নকল\s*(?:পণ্য|প্রসাধনী).*(?:তৈরি|বিক্রি)|\b(counterfeit\s*(?:goods|brand|logo)|fake\s*brand)\b/i.test(text)) {
    res += ' consumer act 50 76 counterfeit manufacture';
  }
  if (/\b(unregistered\s*deed|300\s*taka\s*stamp|non[-\s]?registration)\b|অনিবন্ধিত\s*দলিল|স্ট্যাম্প/i.test(text)) {
    res += ' registration act 49 17 transfer of property 54';
  }

  // Family, Marriage & Domestic Abuse Expansions. A birth or death registration question names a child
  // ("register my child's birth") without being a family dispute: there the child alone does not count.
  const familyChildOnly =
    isCivilReg &&
    !/\b(talaq|talak|denmohor|mohorana|dower|khorposh|bhoronposhon|maintenance|joutuk|dowry|hefazot|custody)\b|তালাক|দেনমোহর|মোহরানা|খোরপোশ|ভরণপোষণ|যৌতুক|হেফাজত|অভিভাবকত্ব/i.test(text);
  // A family pension ("পারিবারিক পেনশন") for a widow and children is a pension question, not a family dispute.
  // Wave 3.1: a child's admission to a primary school is an education question, not a family dispute.
  const asksPrimarySchool = isPrimarySchoolQuery(text);
  if (asksPrimarySchool) res += ' primary education compulsory act 1990 3 5 committee admission guardian child 6 10';
  // Wave 3.1: each examination offence points at its own section of the Public Examinations (Offences) Act 1980.
  if (isExamOffenceQuery(text)) {
    if (/\b(?:leak\w*|proshno\s*fash\w*)\b|ফাঁস/i.test(text)) res += ' question paper leak disclose publish distribute before examination 4';
    if (/\b(?:impersonat\w*|personation|proxy|fake\s+admit\s*cards?)\b|প্রক্সি|অন্যের\s*(?:হ(?:\u09DF|\u09AF\u09BC)ে|বদলে|নামে)|প্রবেশপত্র|এডমিট|অ্যাডমিট/i.test(text.normalize('NFC'))) res += ' personation examinee another name 3';
    if (/\b(?:fake|forged|false|jal|vuya|bhuya)\s+(?:academic\s+)?(?:certificates?|degrees?|mark\s*sheets?|diplomas?)\b|জাল|ভু(?:\u09DF|\u09AF\u09BC)া\s*(?:সনদ|সার্টিফিকেট|মার্কশিট|ডিগ্রি)/i.test(text.normalize('NFC'))) res += ' false mark sheet certificate degree 6';
    if (/\b(?:nokol|cheat\w*|supply\w*|help\w*|unfair\s+means)\b|নকল|অসদুপা(?:\u09DF|\u09AF\u09BC)/i.test(text.normalize('NFC'))) res += ' helping examinees supplying answer 9';
  }
  if (!familyChildOnly && !asksPensionOrFund && !asksPrimarySchool && /\b(talaq|talak|denmohor|mohorana|dower|khorposh|bhoronposhon|maintenance|joutuk|dowry|shami|bou|boubhat|shontan|hefazot|custody|child)\b|তালাক|দেনমোহর|মোহরানা|খোরপোশ|ভরণপোষণ|যৌতুক|সন্তান|হেফাজত|অভিভাবকত্ব|পারিবারিক\s*সুরক্ষা|বসবাসের\s*অধিকার|সুরক্ষা\s*আদেশ/i.test(text)) {
    res += ' family court muslim family domestic violence 14 15 30 dowry 2018 maintenance custody guardians';
    if (/\b(dower|deferred\s*dower|mohorana|denmohor)\b|দেনমোহর|মোহরানা/i.test(text)) {
      res += ' mflo 10 4 5 13 dower family court';
    }
  }

  // Cyber & Digital Harassment Expansions
  if (/\b(fb|facebook|id\s*hack|hacked|viral|porn|bad\s*photo|leaked|intimate|cyber|blackmail|server|deleted\s*database|bkash|nagad|rocket|otp|deepfake)\b|ফেসবুক|আইডি\s*হ্যাক|ভাইরাল|ব্ল্যাকমেইল|ছবি\s*ফাঁস|ভিডিও\s*ছড়িয়ে|গোপন\s*ভিডিও|সাইবার|সার্ভার|বিকাশ|নগদ|ওটিপি|ডিপফেক/i.test(text)) {
    res += ' cyber protection act 2026 digital harassment cyber fraud';
    if (/\b(porn|intimate|leaked|viral|blackmail|video|photo)\b|পর্নোগ্রাফি|অন্তরঙ্গ|গোপন\s*(?:ছবি|ভিডিও)|ব্ল্যাকমেইল/i.test(text)) {
      res += ' pornography act 8 cyber protection 25';
    }
    if (/ব্ল্যাকমেইল/i.test(text) && /জমি|দলিল/i.test(text)) {
      res += ' penal code 384 extortion land crime 4';
    }
    if (/\b(fake|impersonat|id\s*hack|hacked|account|otp)\b|ভুয়া|ভুয়া|নকল|ছদ্মবেশ|আইডি\s*হ্যাক|সেজে|ওটিপি/i.test(text)) {
      res += ' impersonation cheating penal code 420 419 cyber protection 18';
    }
    if (/\b(bkash|nagad|rocket|mfs|transaction|transfer|otp)\b|বিকাশ|নগদ|রকেট|ই-ট্রানজেকশন|ওটিপি/i.test(text)) {
      res += ' cyber protection 24 unauthorized e-transaction';
    }
    if (/\b(section\s*25|cyber\s*security\s*act|digital\s*security\s*act|defam\w*|speech|opinion|offensive)\b|২৫|সাইবার\s*নিরাপত্তা|ডিজিটাল\s*নিরাপত্তা|মতামত|মানহানি/i.test(text)) {
      res += ' cyber security act 2023 repealed online defamation abatement section 50 21 24 25 28 29';
    }
  }

  // Consumer Rights, Contracts & Advance Refund Expansions (skip when query is about e-contract / digital signature)
  if (
    !/ই[- ]?চুক্তি|ইলেকট্রনিক\s*(?:স্বাক্ষর|রেকর্ড)|ডিজিটাল\s*স্বাক্ষর|\b(e[- ]?contract|electronic\s*(?:record|signature)|digital\s*signature)\b/i.test(text) &&
    /\b(contract|breach|earnest\s*money|advance\s*money|void\s*agreement|agreement)\b|চুক্তি|বায়নার\s*টাকা|অগ্রিম\s*টাকা\s*ফেরত|চুক্তি\s*ভঙ্গ/i.test(text)
  ) {
    res += ' contract act 10 55 65 73 74 refund advance compensation';
  }
  if (/\b(limitation|time\s*barred|condonation|acknowledgment|adverse\s*possession)\b|তামাদি|সময়সীমা\s*পার|বিলম্ব\s*মওকুফ|১২\s*বছর\s*দখল/i.test(text)) {
    res += ' limitation act 3 5 14 18 19 28 time barred';
  }

  // Birth & Death Registration + RTI Expansions
  // Wave 0.4: isCivilReg also covers Banglish ("jonmo nibondhon", "mrittu sonod").
  if (isCivilReg || /\b(name\s*correction)\b|জন্ম\s*নিবন্ধন|জন্ম\s*সনদ|মৃত্যু\s*সনদ|জন্ম\s*তারিখ\s*ভুল/i.test(text)) {
    res += ' birth death act 5 8 11 13 15 21 correction 45 days';
  }
  if (/\b(rti|right\s*to\s*information|information\s*commission)\b|তথ্য\s*অধিকার|তথ্য\s*কমিশন|তথ্য\s*না\s*দিলে/i.test(text)) {
    res += ' rti act 4 7 8 9 24 25 27 appeal information commission';
  }

  // Power of Attorney, Pre-emption & Land Mutation/Survey Expansions
  if (/\b(power\s*of\s*attorney|irrevocable\s*poa|poa)\b|পাওয়ার\s*অব\s*অ্যাটর্নি|অপ্রত্যাহারযোগ্য\s*পাওয়ার/i.test(text)) {
    res += ' poa 4 6 11 13 power of attorney registration mofa';
  }
  if (/\b(pre[-\s]?emption|co[-\s]?sharer|land\s*survey\s*tribunal|bs\s*khatian|rs\s*khatian)\b|অগ্রক্রয়|প্রি[-\s]?এম্পশন|শরিক\s*জমি\s*বিক্রি|ল্যান্ড\s*সার্ভে\s*ট্রাইব্যুনাল|খতিয়ান\s*ভুল/i.test(text)) {
    res += ' sat 96 143b 143c 145a pre-emption mutation land survey tribunal';
  }

  // Family, Marriage (Muslim, Hindu, Christian) & Child Marriage Expansions
  if (/\b(hindu\s*marriage|hindu\s*widow|christian\s*marriage|christian\s*divorce|alimony|child\s*marriage)\b|হিন্দু\s*বিবাহ|হিন্দু\s*বিধবা|খ্রিস্টান\s*বিবাহ|খ্রিস্টান\s*ডিভোর্স|বাল্যবিবাহ|বাল্যবিয়ে/i.test(text)) {
    res += ' hindu marriage 3 5 6 12 hindu property 2 3 christian marriage 4 60 divorce act 10 36 child marriage 4 5 8 11';
  }

  // Cheque Dishonour (Negotiable Instruments Act, 1881)
  if (/\b(cheque|check\s*bounce|dishonour|dishonor|bounced|ni\s*act)\b|চেক\s*(?:বাউন্স|ডিজঅনার|প্রত্যাখ্যান|ফিরে|মামলা)|ব্যাংক\s*চেক/i.test(text)) {
    res += ' ni act 138 141 cheque dishonour bounce notice 30 days';
  }

  // EPZ Labour Specific Expansion
  if (/\b(epz|bepza)\b|ইপিজেড|বেপজা/i.test(text)) {
    res += ' epz labour 26 28 137 bepza';
  }
  if (/\b(general\s*manager|managerial|administrative.*(?:capacity|manager)|worker\s*definition)\b/i.test(text)) {
    res += ' worker definition managerial employee excluded worker labour 2 65';
  }
  if (/১৪৪\s*ধারা|ধারা\s*১৪৪|\bsection\s*144\b/i.test(text)) {
    res += ' crpc 144 restraining order';
  }

  // Road Transport & Accident Expansions
  if (/\b(road\s*accident|bus\s*fare|extra\s*fare|driving\s*license|reckless\s*driving|hit\s*and\s*run)\b|সড়ক\s*দুর্ঘটনা|সড়ক\s*দুর্ঘটনা|গাড়ি\s*চাপা|লাইসেন্স\s*ছাড়া|অতিরিক্ত\s*ভাড়া|ট্রাফিক\s*জরিমানা/i.test(text)) {
    res += ' road transport 52 62 66 80 98 105 brta';
  }

  // Fraud, Scams, Cheating & Forged Documents (split cheating vs document forgery)
  if (/\b(forgery|forged|fake\s*(stamp|letter|doc|appointment))\b|জাল(?:িয়াতি|িয়াত|িয়াতি)?|ভুয়া\s*নিয়োগপত্র/i.test(text)) {
    res += ' forgery penal code 468 465';
  }
  if (/\b(scam|scammer|fraud|fraudulent|cheating|otp)\b|প্রতারণা|আত্মসাৎ|হাতিয়ে|ওটিপি/i.test(text)) {
    res += ' cheating 420 protarona penal code 420 419';
  }

  // Extortion / Blackmail for property or money
  if (/\b(extort|extortion|blackmail)\b|চাঁদাবাজি|ব্ল্যাকমেইল/i.test(text)) {
    res += ' extortion penal code 384';
  }

  // Arrest, Detention, Remand & 24h Magistrate Rule. Not for "custody of my son" after a divorce (a family
  // question) or "the police station won't take my case" (recording an FIR, CrPC 154).
  if (!isChildCustodyQuery(text) && !isPoliceRefusalText(text) && /\b(arrest|arrested|jail|police\s*dhorse|hajat|remand|reman|custody|confession|detain)\b|গ্রেপ্তার|গ্রেফতার|আটক|আটকে|থানায়|থানায়|জেরা|হাজত|রিমান্ড|হেফাজতে/i.test(text)) {
    res += ' crpc 54 crpc 61 crpc 167 constitution 33 35 24 hours magistrate';
  }

  // Custodial Torture (abuse by a husband or in-laws is domestic violence, not custodial torture)
  if (!isFamilyAbuse && /\b(torture|electric\s*shock|custodial)\b|নির্যাতন|হেফাজতে\s*মৃত্যু|থানায়\s*মারধর/i.test(text)) {
    res += ' torture prevention 4 15';
  }

  // Bail, Writ & Legal Aid
  if (/\b(bail|jamindari|jamin)\b|জামিন/i.test(text)) {
    res += ' crpc 496 497 498 bail';
  }
  if (/\b(16699|legal\s*aid)\b|লিগ্যাল\s*এইড/i.test(text)) {
    res += ' legal aid 16';
  }
  if (/\b(habeas|writ)\b|রিট/i.test(text)) {
    res += ' constitution 102 writ';
  }

  // Women & Child Oppression (Nari o Shishu)
  if (/\b(rape|acid|molestation|abducted)\b|ধর্ষণ|অ্যাসিড|শ্লীলতাহানি|থানা\s*মামলা\s*নেয়\s*না/i.test(text)) {
    res += ' nari o shishu 9 10 25a';
  }

  // Custodial Torture & Cruel Punishment Safeguards
  if (!isFamilyAbuse && /\b(torture|electric\s*shocks?|custodial|cruel|inhuman)\b|নির্যাতন|হেফাজতে\s*মৃত্যু|রিমান্ডে\s*মারধর/i.test(text)) {
    res += ' torture prevention 15 13 4 constitution 35 cruel inhuman degrading punishment';
  }

  // Intimate Media / Pornography Blackmail
  if (/\b(pornography|nude|intimate|blackmail|extortion)\b|অন্তরঙ্গ\s*ছবি|নগ্ন\s*ছবি|ব্ল্যাকমেইল|পর্নোগ্রাফি/i.test(text)) {
    res += ' pornography control act 8 2 intimate media blackmail';
  }

  // Constitution Structural & Citizen Queries
  if (/\b(constitution|ombudsman|emergency|voter|election\s*commission|administrative\s*tribunal|state\s*religion|state\s*language|supremacy)\b|সংবিধান|অনুচ্ছেদ|ন্যায়পাল|জরুরি\s*অবস্থা|ভোটার|নির্বাচন\s*কমিশন|প্রশাসনিক\s*ট্রাইব্যুনাল|রাষ্ট্রধর্ম|রাষ্ট্রভাষা|ক্ষমতার\s*মালিক|মৌলিক\s*নীতি/i.test(text)) {
    res += ' constitution article';
    if (/জরুরি\s*অবস্থা|emergency/i.test(text)) res += ' 141a 141b 141c';
    if (/ভোটার|voter/i.test(text)) res += ' 122 118';
    if (/প্রশাসনিক\s*ট্রাইব্যুনাল|administrative\s*tribunal/i.test(text)) res += ' 117 135';
    if (/ন্যায়পাল|ombudsman/i.test(text)) res += ' 77';
    if (/ক্ষমতার\s*মালিক|সর্বোচ্চ\s*আইন|supremacy/i.test(text)) res += ' 7';
  }

  // Evidence Act 1872 (Police confession & 2022 Digital Evidence)
  if (/হোয়াটসঅ্যাপ.*স্ক্রিনশট|কল\s*রেকর্ড|সিসিটিভি|ডিজিটাল\s*প্রমাণ|\b(whatsapp\s*screenshot|call\s*recording|cctv|digital\s*evidence|65b|45a)\b/i.test(text)) {
    res += ' evidence 65b 65a 45a digital record certificate';
  }
  if (/পুলিশের\s*স্বীকারোক্তি|থানায়\s*স্বীকারোক্তি|রিমান্ডে\s*স্বীকারোক্তি|\b(confession\s*to\s*police|police\s*confession|forced\s*confession|custody\s*confession)\b/i.test(text)) {
    res += ' evidence 24 25 26 confession police magistrate';
  }

  // CPC 1908 (Mediation, Gov Notice, Res Judicata, Revision)
  if (/মধ্যস্থতা|কোর্ট\s*ফি\s*ফেরত|\b(mediation|89a|court\s*fee\s*refund)\b/i.test(text)) {
    res += ' cpc 89a mediation legal aid court fee refund';
  }
  if (/সরকারের\s*বিরুদ্ধে.*নোটিশ|২\s*মাসের\s*নোটিশ|\b(notice\s*to\s*government|section\s*80\s*cpc)\b/i.test(text)) {
    res += ' cpc 80 notice government';
  }
  if (/দেওয়ানি\s*রিভিশন|রেস\s*জুডিকাটা|\b(res\s*judicata|civil\s*revision|cpc\s*115|cpc\s*151)\b/i.test(text)) {
    res += ' cpc 11 115 151 revision';
  }

  // Environment Conservation Act 1995
  if (/পলিথিন|পাহাড়\s*কাটা|জলাধার|পুকুর\s*ভরাট|পরিবেশ\s*ছাড়পত্র|পরিবেশ\s*দূষণ|\b(polythene|hill\s*cutting|wetland|jaladhar|environmental\s*clearance|environment\s*court)\b/i.test(text)) {
    res += ' environment 6a 6b 6e 8 12 15 17 polythene hill wetland doe';
  }

  // Anti-Corruption Commission Act 2004
  if (/ঘুষ|দুদক|জ্ঞাত\s*আয়|তথ্য\s*প্রদানকারীর\s*পরিচয়|হটলাইন\s*১০?৬|\b(bribe|bribery|dudok|acc\s*106|whistleblower|disproportionate\s*assets)\b/i.test(text)) {
    res += ' acc 17 27 28a 28b 28c anti corruption dudok';
  }

  // Tier 5B: Drugs & Cosmetics Act 2023 (active replacement of 1982 Ordinance)
  if (/ঔষধ|ওষুধ|ফার্মেসি|এন্টিবায়োটিক|কসমেটিক|নকল\s*ওষুধ|ফুটপাতে\s*ওষুধ|\b(pharmacy|antibiotic|cosmetics|counterfeit\s*drug|expired\s*medicine|drugs\s*2023)\b/i.test(text)) {
    res += ' drugs cosmetics 2023 14 37 38 39 40 45 54 63 70 72 82 dgda';
  }

  // Tier 5B: Overseas Employment & Migrants Act 2013
  if (/ভিসা|দালাল|বিদেশ.*চাকরি|রিক্রুটিং|বিএমইটি|পাসপোর্ট\s*আটক|\b(overseas|migrant|visa\s*fraud|recruiting\s*agent|bmet|dalal)\b/i.test(text)) {
    res += ' overseas employment migrants 2013 14a 15 21 22 27 28 31 33 43 bmet visa dalal';
  }

  // Tier 5B: Artha Rin Adalat Ain 2003 & Microcredit 2006
  if (/অর্থঋণ|ব্যাংক\s*ঋণ|খেলাপি\s*ঋণ|বন্ধকী.*নিলাম|২০০%\s*সুদ|\b(artha\s*rin|bank\s*loan|collateral\s*auction|200\s*percent|50\s*percent\s*appeal)\b/i.test(text)) {
    res += ' artha rin adalat 2003 5 12 22 32 33 34 41 47 bank loan';
  }
  if (/ক্ষুদ্রঋণ|এনজিও\s*ঋণ|সমিতি.*ঋণ|এমআরএ|\b(microcredit|mra|ngo\s*loan|samity)\b/i.test(text)) {
    res += ' microcredit mra 2006 15 17 24 35';
  }

  // Tier 5B: Village Courts (Gram Adalat) Act 2006 (as amended 2024)
  if (/গ্রাম\s*আদালত|ইউনিয়ন\s*পরিষদ.*মামলা|\b(village\s*court|gram\s*adalat|union\s*parishad\s*court)\b/i.test(text)) {
    res += ' village court gram adalat 2006 union parishad';
    if (/কত\s*টাকা|সর্বোচ্চ|লক্ষ|এখতিয়ার|ক্ষমতা|বিচার\s*করা\s*যায়|কোন\s*মামলা|ক্ষতিপূরণ|\b(limit|cap|amount|3\s*lakh|power|jurisdiction)\b/i.test(text)) {
      res += ' 7 3 3 lakh compensation';
    }
    if (/উকিল|আইনজীবী|\b(lawyer|advocate)\b/i.test(text)) res += ' 14 lawyer advocate';
    if (/কত\s*দিন|সময়সীমা|তামাদি|\b(days|limitation|deadline)\b/i.test(text)) res += ' 6a 30 60 days';
    if (/আপিল|\bappeal\b/i.test(text)) res += ' 8 30 appeal';
    if (/মিথ্যা\s*মামলা|\bfalse\s*case\b/i.test(text)) res += ' 9a 5000';
  }

  // Tier 5B: Administrative Tribunals Act 1980 (Civil Servants)
  if (/প্রশাসনিক\s*ট্রাইব্যুনাল|সরকারি\s*চাকরি.*বরখাস্ত|সরকারি\s*কর্মচারী.*পেনশন|\b(administrative\s*tribunal|civil\s*servant|govt\s*employee.*dismiss|aat)\b/i.test(text)) {
    res += ' administrative tribunal 1980 4 5 6 6a 10 civil servant';
  }

  // Tier 6: Core Codes Missing Everyday Provisions (Intent-targeted expansions)
  if (/ছিনতাই|দস্যুতা|ডাকাতি|\b(robbery|dacoity)\b/i.test(text)) {
    res += /ডাকাতি|dacoity/i.test(text) ? ' penal 395 dacoity' : ' penal 390 392 robbery snatching';
  }
  if (/তালা\s*ভেঙে|সিঁধেল|রাতের\s*চুরি|\b(house[- ]breaking|night\s*burglary)\b/i.test(text)) {
    res += ' penal 457 burglary';
  }
  if (/আটকে\s*রাখা.*উদ্ধার|হ্যাবিয়াস\s*কর্পাস|\b(habeas\s*corpus|wrongfully\s*confined|crpc\s*100|crpc\s*491)\b/i.test(text)) {
    res += ' crpc 100 491 rescue confined';
  }
  if (/রাস্তা.*দখল|রাস্তা\s*বন্ধ|জনদুর্ভোগ|\b(public\s*nuisance|road\s*obstruction|crpc\s*133)\b/i.test(text)) {
    res += ' crpc 133 public nuisance road';
  }
  if (/অব্যাহতি|ভিত্তিহীন.*মামলা|\b(discharge.*groundless|crpc\s*241a|crpc\s*265c)\b/i.test(text)) {
    res += ' crpc 241a 265c discharge groundless';
  }
  if (/মিথ্যা\s*মামলা.*(খালাস|ক্ষতিপূরণ|অব্যাহতি|৫০,?০০০|সাজা|হয়রানি)|\b(false\s*case\s*compensation|crpc\s*250|vexatious)\b/i.test(text)) {
    res += ' crpc 250 false frivolous vexatious 50000';
  }
  if (/অস্থায়ী\s*নিষেধাজ্ঞা|স্টে\s*অর্ডার|\b(temporary\s*injunction|stay\s*order|cpc\s*94|cpc\s*95)\b/i.test(text)) {
    res += ' cpc 94 95 injunction stay';
  }
  if (/ডিক্রির\s*ভুল|করণিক\s*ভুল|রায়ের\s*রিভিউ|\b(clerical\s*mistake|cpc\s*152|cpc\s*114|review\s*judgment|cpc\s*144|restitution)\b/i.test(text)) {
    res += ' cpc 114 144 152 clerical mistake review restitution';
  }
  if (/মৃত্যুকালীন|এস্টপেল|লিখিত\s*দলিল.*মৌখিক|\b(dying\s*declaration|estoppel|oral\s*evidence\s*written|evidence\s*32|92|115|145)\b/i.test(text)) {
    res += ' evidence 32 91 92 115 145';
  }
  if (/গ্যারান্টর|জামিনদার|কুরিয়ার.*হারালে|সার্ভিস\s*সেন্টার.*নষ্ট|\b(guarantor|surety|bailment|bailee|contract\s*128|148|151)\b/i.test(text)) {
    res += ' contract 126 128 148 151 surety guarantor bailment';
  }
  if (/যৌতুকের\s*জন্য\s*(মৃত্যু|হত্যা|জখম)|ধর্ষণ.*৯০\s*দিন|১৮০\s*কার্যদিবস|\b(dowry\s*death|90\s*working\s*days|180\s*working\s*days)\b/i.test(text)) {
    res += ' nari shishu 11 18 20';
  }

  // Tier 7: Personal Inheritance, Identity, Passport, Arbitration, Companies, Building, Income Tax & Disability Rights
  if (/ফারায়েজ|শরীয়ত|কাবিননামা|কাজী.*নিবন্ধন|\b(shariat|faraiz|muslim\s*inheritance|kabinnama|talaq[- ]i[- ]tafweez)\b/i.test(text)) {
    res += ' shariat personal law muslim marriage registration kabinnama 1937 1974';
  }
  if (/জীবনকালীন\s*ভোগাধিকার|আজীবন\s*ভোগস্বত্ব|\b(lifetime\s*usufruct|life\s*interest.*gift|122a|122b)\b/i.test(text)) {
    res += ' property 122a 122b lifetime usufruct gift 2026';
  }
  if (
    !/সিম|\bsim\b|16001|১৬০০১|btrc|বিটিআরসি/i.test(text) &&
    /এনআইডি|জাতী(?:য়|য়)\s*পরিচ(?:য়|য়)\s*পত্র|ভোটার\s*আইডি|স্মার্ট\s*কার্ড|ডাবল\s*এনআইডি|\b(nid|nidw|national\s*id(?:entity)?(?:\s*card)?|voter\s*id|smart\s*card|dual\s*nid|fake\s*nid)\b/i.test(text)
  ) {
    res += ' nid national identity registration 2010 election commission 4 5 8 9 14 15 18';
  }
  if (/ই-?পাসপোর্ট|পাসপোর্ট|\be-?passports?\b/i.test(text)) {
    res += ' passport order 1973 3 5 6 7 10 11 impound refuse appeal';
  }
  if (/সালিস|রোয়েদাদ|আর্বিট্রেশন|\b(arbitration|arbitral\s*award|arbitrator)\b/i.test(text)) {
    res += ' arbitration 2001 7 7a 9 12 39 42 43 44';
  }
  if (/কোম্পানি|ওপিসি|এক\s*ব্যক্তি\s*কোম্পানি|শেয়ারহোল্ডার|এজিএম|আরজেএসসি|\b(company\s*formation|one\s*person\s*company|opc|agm|rjsc|minority\s*shareholder|winding\s*up)\b/i.test(text)) {
    res += ' companies 1994 rjsc 5 11 24 81 90 106 233 241 392b opc';
  }
  if (/রাজউক|ইমারত|ভবন\s*নির্মাণ|বিল্ডিং\s*কোড|বিএনবিসি|নকশা\s*পাস|\b(building\s*construction|rajuk|bnbc|demolition\s*notice|sanction\s*plan)\b/i.test(text)) {
    res += ' building construction 1952 bnbc rajuk 3 3a 3b 3c 12 15 18a';
  }
  if (/আয়কর|রিটার্ন\s*দাখিল|টিআইএন|পিএসআর|কর\s*আপিল|\b(income\s*tax|tax\s*return|psr|etin|tax\s*incentive|taxes\s*appellate\s*tribunal)\b/i.test(text)) {
    res += ' income tax 2023 nbr 166 170 170a 180 261 264 266 286 291 psr';
  }
  if (/প্রতিবন্ধী|সুবর্ণ\s*নাগরিক|গণপরিবহনে.*আসন|\b(disabilit|suborna|reserved\s*seat.*5%|accessibility\s*ramp)\b/i.test(text)) {
    res += ' disability rights 2013 16 31 32 33 34 35 36 37';
  }

  // Tier 8: Local Government, VAT, Bank Company, Deposit Protection 2026, Insurance & Labour 2026 Amendments
  if (/ইউনিয়ন\s*পরিষদ|ওয়ারিশ\s*সনদ|নাগরিক\s*সনদ|\b(union\s*parishad|citizen\s*charter)\b/i.test(text)) {
    res += ' union parishad 2009 47 49 65 69 89 103 citizen charter';
  }
  if (/সিটি\s*কর্পোরেশন|হোল্ডিং\s*ট্যাক্স|প্রাইভেট\s*ক্লিনিক.*নিবন্ধন|\b(city\s*corporation|holding\s*tax)\b/i.test(text)) {
    res += ' city corporation 2009 41 44 82 88 93 112 116 citizen charter holding tax';
  }
  if (/ভ্যাট|মূসক|মুসক|চালান|মূসক-?৬\.৩|মার্চেন্ট.*বিন|\b(vat|mushak|tax\s*invoice|vat\s*refund|bin\s*display)\b/i.test(text)) {
    res += ' vat 2012 4 13 16 51 54 68 72 85 111 122 mushak bin';
  }
  if (/অদাবিকৃত.*আমানত|নিষ্ক্রিয়\s*ব্যাংক|ইচ্ছাকৃত\s*খেলাপি|ব্যাংক.*লকার|ব্যাংক.*নমিনি|সিআইবি|\b(unclaimed\s*deposit|dormant\s*account|willful\s*defaulter|bank\s*locker|bank\s*nominee|cib\s*defaulter)\b/i.test(text)) {
    res += ' bank company 1991';
    if (/অদাবিকৃত|নিষ্ক্রিয়|\b(unclaimed|dormant)\b/i.test(text)) res += ' unclaimed deposit dormant account 35 অদাবিকৃত নিষ্ক্রিয় দশ বৎসর';
    if (/নমিনি|লকার|\b(nominee|locker)\b/i.test(text)) res += ' 103 107 nominee locker';
    if (/ইচ্ছাকৃত\s*খেলাপি|\bwillful\b/i.test(text)) res += ' 27b willful defaulter';
    if (/খেলাপি|সিআইবি|\bcib\b/i.test(text)) res += ' 27aa';
  }
  if (/ব্যাংক\s*(?:বন্ধ|দেউলিয়া|অবসায়ন).*কত\s*টাকা|আমানত\s*সুরক্ষা|\b(deposit\s*protection|deposit\s*insurance|2\s*lakh|bank\s*collapse)\b/i.test(text)) {
    res += ' deposit protection 2026 4 21 23 24 25 2 lakh 7 working days';
  }
  if (/বীমা|ইনস্যুরেন্স|আইডিআরএ|সারেন্ডার\s*ভ্যালু|পলিসি\s*তামাদি|\b(insurance|idra|surrender\s*value|incontestability|lapsed\s*policy)\b/i.test(text)) {
    res += ' insurance 2010 idra 57 68 71 72 73 85 89 90 days';
  }
  if (/উৎসব\s*ছুটি|১২০\s*দিন.*প্রসূতি|এমপ্লয়মেন্ট\s*ইনজুরি|বাসস্থান.*উচ্ছেদ|\b(festival\s*holiday|13\s*days|maternity.*120|employment\s*injury|151a)\b/i.test(text)) {
    res += ' labour act 2006 23 27 32 45 46 47 117 118 132 151a 213';
  }

  // Tier 9: Cyber Protection Act 2026, Pourashava 2009, Public Service 2018, Partnership 1932 & NHRC 2026
  if (/সাইবার.*(জামিন|আপোষ|অধ্যাদেশ\s*২০২৫|আইন\s*২০২৬)|\b(cyber\s*protection\s*act\s*2026|cyber\s*bailable|cyber\s*compoundable|cyber\s*46|cyber\s*51)\b/i.test(text)) {
    res += ' cyber protection act 2026 46 50 51 bailable compoundable';
  }
  if (/পৌরসভা|পৌর\s*(কর|হোল্ডিং|নাগরিক\s*সনদ|ক্লিনিক)|\b(pourashava|municipality.*citizen\s*charter|municipality.*holding\s*tax)\b/i.test(text)) {
    res += ' pourashava 2009 53 79 98 104 118 124';
  }
  if (/সরকারি\s*চাকরি\s*আইন|অবসর.*৫৯|পেনশন.*বিলম্ব|সাময়িক\s*বরখাস্ত.*খালাস|গ্রেপ্তার.*পূর্বানুমতি|\b(public\s*service\s*act\s*2018|retirement\s*59|pre[- ]chargesheet\s*arrest|govt\s*pension\s*delay)\b/i.test(text)) {
    res += ' public service act 2018 25 31 32 34 39 41 43 50';
  }
  if (/পার্টনারশিপ|অংশীদারি|অনিবন্ধিত\s*ফার্ম|\b(partnership|partner\s*liability|unregistered\s*firm|dissolution\s*firm|section\s*69\s*partnership)\b/i.test(text)) {
    res += ' partnership 1932 4 14 18 25 42 44 69 unregistered';
  }
  if (/মানবাধিকার\s*কমিশন|হাজতখানা\s*পরিদর্শন|\b(nhrc|human\s*rights\s*commission|custody\s*inspection)\b/i.test(text)) {
    res += ' nhrc human rights commission 2026 13 14 15 16 17 18 24';
  }

  // Tier 10: Stamp 1899, Court-Fees 1870, Easements 1882, SAT 86/87/95, CrPC/CPC Procedure & 2026 Legal Aid/Nari o Shishu
  if (/মামলাপূর্ব\s*মধ্যস্থতা|বাধ্যতামূলক\s*মধ্যস্থতা|মধ্যস্থতা\s*চুক্তি.*ডিক্রি|\b(pre[- ]case\s*mediation|mandatory\s*mediation|legal\s*aid\s*21b|21c)\b/i.test(text)) {
    res += ' legal aid 21b 21c mandatory pre-case mediation decree';
  }
  if (/বিয়ের\s*প্রলোভন|বিয়ের\s*আশ্বাস.*\b(শারীরিক|যৌন)|\b(false\s*promise\s*of\s*marriage|breach\s*of\s*promise.*marriage|section\s*9b)\b/i.test(text)) {
    res += ' nari o shishu 9b false promise marriage 7 years';
  }
  if (/খাইখালাসি|জমি\s*বন্ধক.*(৭\s*বছর|ফেরত)|নদীভাঙন.*(৩০\s*বছর|জেগে\s*ওঠা|পয়স্তি)|নতুন\s*চর.*খাস|\b(khaikhalashi|usufructuary\s*mortgage.*7\s*years|diluvion.*30|alluvion\s*char|sat\s*(?:86|87|95))\b/i.test(text)) {
    res += ' sat 86 87 95 khaikhalashi 7 years diluvion 30 years char';
  }
  if (/স্ট্যাম্প\s*(?:ছাড়া|ঘাটতি|জব্দ|জরিমানা|আইন)|সাদা\s*কাগজ.*চুক্তি|\b(stamp\s*(?:act|duty|penalty)|unstamped|impound.*stamp|inadmissible.*stamp)\b/i.test(text)) {
    res += ' stamp act 1899 3 17 33 35 62 penalty 10x unstamped';
  }
  if (/কোর্ট[- ]?ফি.*(?:হিসাব|ফেরত|রিমান্ড|ঘাটতি|মওকুফ)|\b(court[- ]?fee|deficit\s*court\s*fee|remand\s*refund|section\s*7\s*court\s*fee|cpc\s*149)\b/i.test(text)) {
    res += ' court fees act 1870 6 7 12 13 19 remand refund cpc 149';
  }
  if (/ইজমেন্ট|সুখাধিকার|আবদ্ধ\s*জমি.*রাস্তা|২০\s*বছর.*(?:রাস্তা|আলো[- ]বাতাস)|প্রতিবেশী.*(?:রাস্তা|দেয়াল|আলো[- ]বাতাস)|\b(easement|easement\s*of\s*necessity|landlocked.*right\s*of\s*way|20\s*years\s*prescription)\b/i.test(text)) {
    res += ' easements act 1882 4 13 15 33 35 47 necessity 20 years injunction';
  }
  if (/ডিক্রি\s*জারি|মামলা\s*বদলি|ফৌজদারি\s*রিভিশন|\b(execution\s*of\s*decree|cpc\s*51|transfer\s*civil\s*suit|cpc\s*24|criminal\s*revision|crpc\s*(?:435|439a))\b/i.test(text)) {
    res += ' crpc 435 439a criminal revision cpc 24 51 execution transfer';
  }

  // Tier 11: Gambling 2026, DPDP 2026, Customs 2023, AML 2012, FERA 1947, Cooperative 2001 & DMP 1976
  if (/জুয়া|বেটিং|ক্যাসিনো|1xbet|\b(gambling|betting|casino|influencer.*promo.*gambling|gambling\s*wallet)\b/i.test(text)) {
    res += ' gambling prevention act 2026 4 5 6 11 16 17 38 39 online betting influencer';
  }
  if (/ব্যক্তিগত\s*(?:তথ্য|উপাত্ত)|ডেটা\s*(?:ব্রিচ|প্রাইভেসি|মুছে\s*ফেলা|পোর্টেবিলিটি|সুরক্ষা)|\b(personal\s*data|data\s*protection|data\s*breach|right\s*to\s*erasure|dpdp|data\s*portability)\b/i.test(text)) {
    res += ' personal data protection act 2026 dpdp 5 7 11 13 20 31 32 35 erasure breach consent';
  }
  if (/কাস্টমস|ব্যাগেজ|বিমানবন্দর.*(?:শুল্ক|আটক|বাজেয়াপ্ত)|ডিএম\s*রশিদ|\b(customs\s*(?:2023|appeal|show\s*cause|detention)|baggage\s*exemption|re-export\s*baggage|dm\s*receipt)\b/i.test(text)) {
    res += ' customs act 2023 154 156 157 203 220 226 baggage appeal';
  }
  if (/মানিলন্ডারিং|অর্থপাচার|বিএফআইইউ|হিসাব\s*(?:ফ্রিজ|অবরুদ্ধ|স্থগিত)|\b(money\s*laundering|aml\s*(?:2012|bail|freeze)|bfiu|bank\s*account\s*freeze)\b/i.test(text)) {
    res += ' money laundering 2012 aml 4 11 14 16 23 bfiu freeze';
  }
  if (/হুন্ডি|বৈদেশিক\s*মুদ্রা|ডলার\s*কেনাবেচা|বিমানবন্দর.*স্বর্ণ|\b(hundi|hawala|fera\s*1947|foreign\s*exchange.*authorised\s*dealer)\b/i.test(text)) {
    res += ' fera 1947 4 5 8 23 hundi foreign exchange gold';
  }
  if (/সমবায়\s*সমিতি|ফ্ল্যাট\s*মালিক\s*সমিতি|সমিতির\s*নামে\s*ব্যাংক|\b(cooperative\s*societ|samabay|coop\s*(?:23a|23b|49|52|86))\b/i.test(text)) {
    res += ' cooperative societies act 2001 10 23a 23b 49 52 86 registrar bank';
  }
  if (/ডিএমপি|ঢাকা.*(?:ইভটিজিং|সন্দেহজনক\s*আটক|ম্যাজিস্ট্রেটে\s*পাঠাতে\s*বিলম্ব)|\b(dmp\s*ordinance|dhaka\s*metropolitan\s*police|dmp\s*(?:16|54|68|76|86|100))\b/i.test(text)) {
    res += ' dmp ordinance 1976 16 54 68 76 86 100';
  }

  // Tier 12: Land Reforms 2023, Agri-Land 2026, Enforced Disappearance 2026, Human Trafficking 2026, BMDC/Clinics, Tobacco 2026, WPPF/Trade Union & SC 2009 Sexual Harassment Guidelines
  if (/৬০\s*বিঘা|বেনামি|বর্গা(?:দার|চাষ|চুক্তি)|তেভাগা|বাস্তুভিটা.*উচ্ছেদ|\b(60\s*bigha|benami|borga|sharecropper|tebhaga|land\s*reforms\s*2023)\b/i.test(text)) {
    res += ' land reforms 2023 4 5 6 8 12 13 16 60 bigha benami borga tebhaga';
  }
  if (/কৃষি\s*জমি.*(?:ভরাট|রিসোর্ট|আবাসন|মাটি\s*কাটা|শ্রেণি)|কৃষিভূমি\s*সুরক্ষা|ফসলি\s*জমি|\b(agricultural\s*land\s*protection|farmland\s*conversion|crop\s*land.*2026|agriland)\b/i.test(text)) {
    res += ' agricultural land protection 2026 7 10 11 14 farmland crop';
  }
  if (/গুম|আয়নাঘর|গোপন\s*আটককেন্দ্র|\b(enforced\s*disappearance|secret\s*detention|aynaghor)\b/i.test(text)) {
    res += ' enforced disappearance 2026 4 5 6 8 16 gum secret detention';
  }
  if (/মানব\s*পাচার|অভিবাসী\s*চোরাচালান|ঋণ[- ]দাস|\b(human\s*trafficking|migrant\s*smuggling|debt\s*bondage|forced\s*labour.*2026)\b/i.test(text)) {
    res += ' human trafficking 2026 6 9 15 24 migrant smuggling debt bondage';
  }
  if (/ভুয়া\s*ডাক্তার|বিএমডিসি|ডাক্তার\s*পদবি|চিকিৎসকের\s*অবহেলা|প্রাইভেট\s*ক্লিনিক.*(?:লাইসেন্স|ফি|চার্জ|মূল্যতালিকা)|\b(quack\s*doctor|bmdc|medical\s*negligence|private\s*clinic.*licence|doctor\s*prefix|mbbs\s*bds)\b/i.test(text)) {
    res += ' bmdc 2010 22 23 29 private clinics 1982 3 7 8 dghs mbbs';
  }
  if (/ধূমপান|তামাক|সিগারেট.*(?:১৮|১০০\s*মিটার|স্কুল|পাবলিক)|\b(smoking\s*ban|tobacco\s*control|100\s*meters.*school.*tobacco)\b/i.test(text)) {
    res += ' tobacco control 2005 2026 4 6a 6b 100 meters public smoking';
  }
  if (/ডব্লিউপিপিএফ|প্রফিট\s*শেয়ার|অংশগ্রহণ\s*তহবিল|মুনাফার\s*৫%|(?:লাভের|মুনাফার).*(?:অংশ|ভাগ)|(?:লাভের|মুনাফার).*শ্রমিক|ট্রেড\s*ইউনিয়ন|\b(wppf|workers\s*profit\s*participation|5%\s*net\s*profit|80:10:10|trade\s*union|196a)\b/i.test(text)) {
    res += ' labour act 176 196a 232 234 wppf 5 percent net profit 80 10 10 trade union';
  }
  if (/যৌন\s*হয়রানি.*অভিযোগ\s*কমিটি|কর্মক্ষেত্র.*যৌন\s*হয়রানি|বিশ্ববিদ্যালয়.*যৌন\s*হয়রানি|\b(sexual\s*harassment\s*committee|bnwla\s*2009|workplace\s*harassment\s*guidelines)\b/i.test(text)) {
    res += ' supreme court 2009 sexual harassment guidelines complaint committee workplace university';
  }

  // Tier 13: Telecom 2026 (act-1680), ICT Act 2006 E-Contracts/Digital Signatures, Cyber Protection 2026 Procedure & BTRC Directives
  if (/ই[- ]?চুক্তি|ইলেকট্রনিক\s*(?:স্বাক্ষর|রেকর্ড|দলিল)|ডিজিটাল\s*স্বাক্ষর|নেটওয়ার্ক\s*সেবা\s*প্রদানকারী|\b(e[- ]?contract|electronic\s*(?:record|signature)|digital\s*signature|attribution.*electronic|dispatch.*receipt.*email|intermediary\s*safe\s*harbor|ict\s*act\s*2006)\b/i.test(text)) {
    res += ' ict act 2006 electronic record signature e-contract attribution dispatch receipt 5 6 7 8 9 13 14 15 16 17 64 65 68 79';
  }
  if (/সাইবার\s*ট্রাইব্যুনাল.*(?:গঠন|বিচারক|এখতিয়ার|আপিল)|\b(cyber\s*tribunal.*(?:establishment|appeal|jurisdiction))\b/i.test(text)) {
    res += ' cyber tribunal ict act 68 cyber protection 41 45';
  }
  if (/টেলিযোগাযোগ|বিটিআরসি.*অভিযোগ|কল\s*লিস্ট|সিডিআর|আড়িপাতা|ইন্টারসেপশন|কণ্ঠস্বর.*নকল|প্যারেন্টাল\s*কন্ট্রোল|\b(telecom\s*(?:act|amendment|2026)|btrc.*online\s*complaint|lawful\s*interception|wiretapping|call\s*detail\s*record|\bcdr\b|ai\s*voice\s*clon)/i.test(text)) {
    res += ' telecom regulation act 2001 2026 btrc 52a 59a 66 66a 70 71 72a 77 97a 97b';
  }
  if (/সাইবার.*(?:ব্লক|অপসারণ|তল্লাশি|পরোয়ানা|জব্দ|তথ্য\s*সংরক্ষণ|ডাটা.*সংরক্ষণ|জামিন|আপোষ|ম্যাজিস্ট্রেট.*যাচাই|নালিশ|১৮০\s*কার্যদিবস|৯০\s*দিন)|\b(cyber.*(?:block|unblock|warrantless|search\s*warrant|data\s*preservation|magistrate\s*screening|bailable|compoundable|forensic\s*evidence|disposal\s*180))/i.test(text)) {
    res += ' cyber protection act 2026 8 19 23 26 31 32 34 35 36 37 40 41 43 45 46';
  }
  if (/(\b10\s*sim|সর্বোচ্চ.*সিম|কয়টি\s*সিম|কয়টি\s*সিম|16001|১৬০০১|neir|এনইআইআর|imei|আইএমইআই|16161|১৬১৬১|16002|১৬০০২|\bdnd\b|ডিএনডি|বিজ্ঞাপনী\s*এসএমএস)/i.test(text)) {
    res += ' btrc directive sim limit 10 nid 16001 neir imei 16161 16002 dnd 100';
  }

  // Tier 14: CrPC 2026 Reforms, Nari/Narcotics 2026, Acid Crime, Speedy Trial, Anti-Terrorism, Mobile Court, Special Powers, Explosives, Fire Prevention & Food Hoarding
  if (/গ্রেপ্তার\s*মেমো|নেমপ্লেট|পরিবারকে\s*জানা|আইনজীবী\s*সাক্ষাৎ|তালিকা\s*প্রদর্শন|শোন\s*অ্যারেস্ট|অন্তর্বর্তী\s*(?:তদন্ত|প্রতিবেদন|অব্যাহতি)|৬০\s*কার্যদিবস.*তদন্ত|\b(arrest\s*memo|46a|46b|46c|46e|54a|shown\s*arrest|167a|173a|173b|interim\s*investigation\s*report|60\s*working\s*days.*investigation)\b/i.test(text)) {
    res += ' crpc 46a 46b 46c 46e 54 54a 167 167a 173a 173b arrest memo shown arrest interim report 2026';
  }
  if (/শিশু\s*সহিংসতা\s*দমন\s*ট্রাইব্যুনাল|সাক্ষী.*(?:সুরক্ষা|ভাতা)|সম্মতি.*অনুমান|অনলাইন.*মাদক|ক্রিপ্টো.*মাদক|হয়রানিমূলক.*মাদক\s*তল্লাশি|\b(child\s*violence\s*tribunal|24a|26a|32b|online\s*drug.*crypto|36a.*narcotics|unlawful\s*narcotics\s*search)\b/i.test(text)) {
    res += ' nari shishu 24a 26a 32b narcotics 36a 39';
  }
  if (/এসিড\s*(?:নিক্ষেপ|অপরাধ|দগ্ধ|ট্রাইব্যুনাল)|\b(acid\s*(?:attack|crime|burn|throwing|tribunal))\b/i.test(text)) {
    res += ' acid crime prevention 2002 4 5 6 8 9 14 23 acid';
  }
  if (/দ্রুত\s*বিচার|রাস্তা\s*অবরোধ|টেন্ডার.*বাধা|শক্তির\s*মহড়া|ত্রাস\s*সৃষ্টি|\b(speedy\s*trial|law\s*and\s*order\s*disruption|road\s*blockade|tender\s*obstruction)\b/i.test(text)) {
    res += ' speedy trial law order 2002 2 4 6 10 13 14 tribunal 5 6 10 14 16 90 working days';
  }
  if (/সন্ত্রাস\s*বিরোধী|সন্ত্রাসী\s*(?:কার্য|অর্থায়ন|সম্পত্তি|ট্রাইব্যুনাল)|সত্তা\s*নিষিদ্ধ|\b(anti[- ]?terrorism|terrorist\s*(?:act|financing|asset|tribunal)|proscribed\s*entity)\b/i.test(text)) {
    res += ' anti terrorism 2009 2026 6 7 18 20 23a 28 32 39';
  }
  if (/মোবাইল\s*কোর্ট|ভ্রাম্যমাণ\s*আদালত|\b(mobile\s*court|executive\s*magistrate.*on[- ]?the[- ]?spot)\b/i.test(text)) {
    res += ' mobile court 2009 6 7 8 10 13 2 years district magistrate appeal';
  }
  if (/বিশেষ\s*ক্ষমতা\s*আইন|জাল\s*টাকা|জাল\s*নোট|চোরাচালান|নাশকতা|\b(special\s*powers\s*act|counterfeit\s*currency|fake\s*notes|smuggling|sabotage)\b/i.test(text)) {
    res += ' special powers act 1974 15 25 25a 25b 26 32 counterfeit smuggling sabotage';
  }
  if (/বিস্ফোরক|বোমা|ককটেল|\b(explosive\s*substances|bomb|molotov|ied)\b/i.test(text)) {
    res += ' explosive substances 1908 3 4 5 6a bomb explosion';
  }
  if (/ফায়ার\s*(?:সার্ভিস|লাইসেন্স|ছাড়পত্র)|অগ্নি\s*(?:প্রতিরোধ|নির্বাপণ)|দাহ্যবস্তু|কেমিক্যাল\s*মজুত|\b(fire\s*(?:prevention|license|clearance|service)|flammable\s*storage|obstructing\s*firefighters)\b/i.test(text)) {
    res += ' fire prevention 2003 4 7 17 18 19 21 warehouse factory clearance';
  }
  if (/খাদ্য\s*(?:মজুত|সংকট.*গুজব|ক্ষতিকর\s*কার্যক্রম)|চাল.*মজুতদারি|কাল্পনিক\s*নাম.*চাল|\b(food\s*hoarding|grain\s*hoarding|false\s*food\s*rumor|food\s*prejudicial\s*2023)\b/i.test(text)) {
    res += ' food hoarding prejudicial 2023 3 4 7 14 17 rice grain syndicate';
  }
  if (/(police|পুলিশ).*(took|picked\s*up|detained|taken|without\s*(?:showing\s*)?(?:papers|warrant|order)|তুলে\s*নিয়ে|ধরে\s*নিয়ে|কাগজ\s*ছাড়া|পরোয়ানা\s*ছাড়া)/i.test(text)) {
    res += ' arrest without warrant crpc 54 61 constitution 33 magistrate 24 hours';
  }

  return res;
}

const FUNDAMENTAL_RIGHTS_CONSTITUTION_IDS = new Set([
  'constitution-26', 'constitution-27', 'constitution-28', 'constitution-29', 'constitution-30',
  'constitution-31', 'constitution-32', 'constitution-33', 'constitution-34', 'constitution-35',
  'constitution-36', 'constitution-37', 'constitution-38', 'constitution-39', 'constitution-40',
  'constitution-41', 'constitution-42', 'constitution-43', 'constitution-44',
  'constitution-102-1', 'constitution-102-2',
]);

export function retrieve(query: string, limit = 3): Match[] {
  const expanded = searchVariant(query);
  const ts = [...new Set(tokens(expanded))];
  if (!ts.length) return [];
  const q = normalize(expanded);
  const intents = intentCategories(expanded);
  const asksHistoricalOrRepealed = /\b(repeal|abolished|2023|2018|1982|section\s*25|cyber\s*security\s*act|digital\s*security\s*act|drugs\s*control)\b|বাতিল|রহিত|২০২৩|২০১৮|১৯৮২|সাইবার\s*নিরাপত্তা|ডিজিটাল\s*নিরাপত্তা/i.test(query);
  const asksConstitution = /\b(constitution|article|ombudsman|emergency|voter|election\s*commission|administrative\s*tribunal|state\s*religion|state\s*language|ordinance|writ|supremacy|parliament|president)\b|সংবিধান|অনুচ্ছেদ|ন্যায়পাল|জরুরি\s*অবস্থা|ভোটার|নির্বাচন|প্রশাসনিক\s*ট্রাইব্যুনাল|রাষ্ট্রধর্ম|রাষ্ট্রভাষা|ক্ষমতার\s*মালিক|মৌলিক\s*নীতি|সংসদ|রাষ্ট্রপতি|অধ্যাদেশ|রিট/i.test(query);
  const asksEpz = /\b(epz|bepza|export\s*processing)\b|ইপিজেড|বেপজা/i.test(query);
  const asksDhaka = /\b(dhaka|dmp|mirpur|gulshan|uttara|dhanmondi|banani|motijheel|mohammadpur|tejg[a-z]+)\b|ঢাকা|ডিএমপি|মিরপুর|গুলশান|উত্তরা|ধানমন্ডি|বনানী|মতিঝিল|মোহাম্মদপুর/i.test(query);
  // Wave 1.1: the ORGBDR / BDRIS notices (fees, online service, FAQ) answer practical details; the Birth and
  // Death Registration Act answers the rest. Without such a detail the notices stay behind the Act.
  const civilRegDetails = civilRegistrationDetails(query);
  // Wave 1.3: official EC NID portal notices (documents, lost reissue, helpline) stay behind Act 2010
  // sections unless the query asks a practical detail they answer.
  const nidDets = nidDetails(query);
  // Wave 1.4: official DIP e-Passport notices (fee schedule, Citizen's Charter, helpline/GRS) stay behind
  // Passport Order 1973 articles unless the query asks a practical detail they answer.
  const passportDets = passportDetails(query);
  const repairAsked = lexiconConcepts(query).includes('landlord does not repair');

  const results = docs
    .filter((d) => {
      if (!intents.length) return true;
      const cats = d.p.categories && d.p.categories.length > 0 ? d.p.categories : [d.p.category];
      return cats.some((c) => intents.includes(c));
    })
    .map(({ p, length, termCounts, uniqueTerms, stemToExact, phraseKeywords }) => {
      let score = 0;
      for (const t of ts) {
        const count = termCounts.get(t) ?? 0;
        if (count) {
          const df = docFreq.get(t) ?? 0;
          const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
          score += (idf * count * 2.2) / (count + 1.2 * (0.25 + (0.75 * length) / average));
        } else {
          const stem = stemToken(t);
          const matchedTerms = stemToExact.get(stem) ?? (uniqueTerms.includes(stem) ? [stem] : undefined);
          if (matchedTerms && matchedTerms.length > 0) {
            const mt = matchedTerms[0];
            const stemCount = termCounts.get(mt) ?? 0;
            const df = docFreq.get(mt) ?? 0;
            const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
            score += ((idf * stemCount * 2.2) / (stemCount + 1.2 * (0.25 + (0.75 * length) / average))) * 0.55;
          } else if (t.length >= 5 && uniqueTerms.some((x) => x.length >= 5 && (x.startsWith(t) || t.startsWith(x)))) {
            score += 0.5;
          }
        }
      }
      const phrase = phraseKeywords.some((nk) => q.includes(nk));
      if (phrase) score += 3.0;

      if (intents.length > 0 && p.primaryCategory && intents.includes(p.primaryCategory)) {
        score += 0.6;
      }

      if (p.legalStatus === 'repealed' && !asksHistoricalOrRepealed) {
        score *= 0.65;
      }

      // Prevent structural Constitution articles (outside Part III Fundamental Rights) from crowding out specific criminal/labour statutes
      if (p.actId === 'act_constitution_1972' && !asksConstitution && !FUNDAMENTAL_RIGHTS_CONSTITUTION_IDS.has(p.id)) {
        score *= 0.72;
      }

      // Isolate EPZ Labour Act strictly to EPZ/BEPZA queries so ordinary garment/factory workers get Labour Act 2006 first
      if (p.actId === 'act_epz_labour_2019') {
        if (asksEpz) score += 1.5;
        else score *= 0.52;
      }

      if (isCivilRegistrationDetailAct(p.actId) && !noticeAnswersDetails(p.id, civilRegDetails)) {
        score *= 0.55;
      }
      if (sectionAnswersDetails(p.id, civilRegDetails)) {
        score *= 1.35;
      }

      if (p.actId === 'act_nid_official_notices' && !nidNoticeAnswersDetails(p.id, nidDets)) {
        score *= 0.55;
      }
      if (nidSectionAnswersDetails(p.id, nidDets)) {
        score *= 1.35;
      }

      if (p.actId === 'act_dip_official_notices' && !passportNoticeAnswersDetails(p.id, passportDets)) {
        score *= 0.55;
      }
      // Section 21 is the one about a landlord who does not repair; the rest of the Act only shares its words.
      if (repairAsked && p.id === 'premises-rent-21') score *= 2;
      if (passportSectionAnswersDetails(p.id, passportDets)) {
        score *= 1.35;
      }

      // Keep Dhaka Metropolitan Police Ordinance 1976 scoped so nationwide CrPC rules rank first for non-Dhaka queries
      if (p.actId === 'act_dmp_1976') {
        if (asksDhaka) score += 0.8;
        else score *= 0.55;
      }

      return { provision: p, score };
    })
    .filter((x) => x.score >= 1.2)
    .sort((a, b) => b.score - a.score);

  return results.filter((x) => x.score >= Math.max(1.2, (results[0]?.score || 0) * 0.22)).slice(0, limit);
}

export function searchLibrary(query: string, category?: Category | null): Provision[] {
  let pool = provisions;
  if (category) {
    pool = pool.filter((p) => (p.categories && p.categories.length > 0 ? p.categories.includes(category) : p.category === category));
  }
  if (!query.trim()) return pool;
  const q = normalize(query);
  const scored = retrieve(query, provisions.length)
    .map((x) => x.provision)
    .filter((p) => !category || (p.categories && p.categories.length > 0 ? p.categories.includes(category) : p.category === category));
  const extra = pool.filter((p) =>
    normalize(`${p.act.en} ${p.act.bn} ${p.section} ${p.title.en} ${p.title.bn} ${p.quote}`).includes(q)
  );
  return [...new Map([...scored, ...extra].map((p) => [p.id, p])).values()];
}
