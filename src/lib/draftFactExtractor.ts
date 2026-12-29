/**
 * Draft auto-fill from the citizen's own words (2026-12-09). Deterministic and conservative: a field is
 * filled only when the citizen wrote it explicitly in one of their messages, behind a clear marker
 * ("আমার নাম …", "my name is …", a BD mobile number, "… থানা", "৳ / টাকা", "রোল নং …"). It never reads
 * the generated answer (that text holds fines and section numbers, not the citizen's facts), and it never
 * guesses: anything not found stays empty for the citizen to fill in.
 *
 * Mirrored in flutter-app/lib/features/drafts/draft_fact_extractor.dart; keep both in step.
 */

export type DraftFacts = Partial<
  Record<
    | 'name'
    | 'fatherOrHusbandName'
    | 'motherName'
    | 'nidNumber'
    | 'contact'
    | 'address'
    | 'permanentAddress'
    | 'place'
    | 'date'
    | 'incidentTime'
    | 'recipient'
    | 'respondent'
    | 'amount'
    | 'chequeNo'
    | 'caseNo'
    | 'institution'
    | 'documentDetails'
    | 'wrongEntry'
    | 'correctEntry'
    | 'gdKind'
    | 'phoneBrandModel'
    | 'phoneImei1'
    | 'phoneImei2'
    | 'phoneColor'
    | 'phoneSim'
    | 'lostDocType'
    | 'lostDocNumber'
    | 'lostItem'
    | 'missingPersonName'
    | 'threatChannel',
    string
  >
>;

const CORRECTION_TYPES = new Set([
  'board_certificate_correction',
  'affidavit_name_correction',
  'birth_registration_correction',
  'nid_correction',
  'nid_correction_statement',
]);

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
function asciiDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

function norm(s: string): string {
  return asciiDigits(s.normalize('NFC')).replace(/[ \t]+/g, ' ');
}

/** Words that end a captured name or phrase (Bangla and English). */
const STOP = new Set([
  'এবং', 'আর', 'আমি', 'আমার', 'আমাকে', 'আমরা', 'থেকে', 'ভুল', 'সঠিক', 'সংশোধন', 'পরিবর্তন', 'বদল', 'এসেছে', 'হয়েছে',
  'লেখা', 'আছে', 'বয়স', 'পিতা', 'মাতা', 'ঠিকানা', 'মোবাইল', 'ফোন', 'নম্বর', 'থাকি', 'করি', 'কিন্তু', 'তাই', 'যে',
  'and', 'i', 'im', "i'm", 'from', 'my', 'is', 'am', 'but', 'so', 'the', 'who', 'wrong', 'correct', 'phone', 'mobile',
  'age', 'address', 'live', 'work',
]);

function cut(phrase: string, maxWords: number): string {
  const out: string[] = [];
  for (const raw of phrase.trim().split(/\s+/)) {
    const w = raw.replace(/[।,.;:!?()"“”'']+$/u, '');
    if (!w || STOP.has(w.toLowerCase())) break;
    out.push(w);
    if (raw !== w || out.length >= maxWords) break; // punctuation after a word ends the phrase
  }
  return out.join(' ');
}

function first(text: string, patterns: RegExp[], pick: (m: RegExpMatchArray) => string): string {
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      const v = pick(m).trim();
      if (v) return v;
    }
  }
  return '';
}

const MONTHS =
  'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর';

function extractFrom(t: string, correction: boolean, isGd: boolean): DraftFacts {
  const f: DraftFacts = {};

  f.name = first(
    t,
    [/আমার নাম\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,3})/u, /\bmy name is\s+(\S+(?:\s+\S+){0,3})/i],
    (m) => cut(m[1], 4)
  );

  if (!correction) {
    f.fatherOrHusbandName = first(
      t,
      [
        /(?:পিতার নাম|বাবার নাম|স্বামীর নাম|পিতা\s*[:：]|স্বামী\s*[:：])\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,3})/u,
        /\b(?:father'?s?|husband'?s?)\s+name\s*(?:is|:)?\s+(\S+(?:\s+\S+){0,3})/i,
      ],
      (m) => cut(m[1], 4)
    );
    f.motherName = first(
      t,
      [
        /(?:মাতার নাম|মায়ের নাম|মাতা\s*[:：])\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,3})/u,
        /\bmother'?s?\s+name\s*(?:is|:)?\s+(\S+(?:\s+\S+){0,3})/i,
      ],
      (m) => cut(m[1], 4)
    );
    f.permanentAddress = first(
      t,
      [
        /(?:স্থায়ী ঠিকানা|স্থায়ী ঠিকানা|permanent address)\s*[:：]\s*([^\n।]+)/iu,
      ],
      (m) => m[1].replace(/[,\s]+$/, '').slice(0, 120)
    );
    const nidRaw = t.match(
      /(?:এনআইডি|জাতীয় পরিচয়\s*পত্র|জাতীয় পরিচয়\s*পত্র|NID)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{10}|\d{13}|\d{17})(?!\d)/iu
    );
    if (nidRaw) f.nidNumber = nidRaw[1];
  }

  const phone = t.match(/(?<!\d)(?:\+?88[- ]?)?(01[3-9]\d{2}[- ]?\d{6})(?!\d)/);
  if (phone) f.contact = phone[1].replace(/[- ]/g, '');

  f.address = first(
    t,
    [/(?:বর্তমান ঠিকানা|ঠিকানা|address)\s*[:：]\s*([^\n।]+)/iu, /\bI live (?:in|at)\s+([^.\n]+)/i, /আমার বাসা\s+([^।\n]+?)(?:\s*তে|\s*য়)?\s*(?:।|$|\n)/u],
    (m) => m[1].replace(/[,\s]+$/, '').slice(0, 120)
  );

  const thana = t.match(/(?:^|\s)([^\s,।]+)\s+(?:থানা|থানায়|থানার)(?=[\s,।]|$)/u) || t.match(/\b([A-Z][a-z]+)\s+(?:police station|thana)\b/);
  const district = t.match(/(?:^|\s)([^\s,।]+)\s+জেলা(?:য়|র)?(?=[\s,।]|$)/u) || t.match(/\b([A-Z][a-z]+)\s+district\b/);
  const place: string[] = [];
  if (thana && !STOP.has(thana[1])) place.push(/[a-z]/i.test(thana[1]) ? `${thana[1]} Police Station` : `${thana[1]} থানা`);
  if (district && !STOP.has(district[1])) place.push(/[a-z]/i.test(district[1]) ? `${district[1]} District` : `${district[1]} জেলা`);
  if (place.length) {
    f.place = place.join(', ');
    if (isGd && thana && !STOP.has(thana[1])) {
      f.recipient = `ভারপ্রাপ্ত কর্মকর্তা (OC), ${place.join(', ')}`;
    }
  }

  if (!correction) {
    f.date = first(
      t,
      [
        /(?<!\d)(\d{1,2}[/.-]\d{1,2}[/.-](?:19|20)\d{2})(?!\d)/,
        new RegExp(`(?<!\\d)(\\d{1,2}\\s+(?:${MONTHS}),?\\s+(?:19|20)\\d{2})(?!\\d)`, 'iu'),
        new RegExp(`((?:${MONTHS})\\s+\\d{1,2},?\\s+(?:19|20)\\d{2})(?!\\d)`, 'iu'),
      ],
      (m) => m[1]
    );
    f.incidentTime = first(
      t,
      [
        /((?:সকাল|দুপুর|বিকাল|বিকেল|সন্ধ্যা|রাত|ভোর)\s*\d{1,2}(?::\d{2})?\s*(?:টা|টার|ঘটিকা)?)/u,
        /\b(\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.))\b/i,
      ],
      (m) => m[1].trim()
    );
  }

  if (isGd) {
    const imeiRe = /(?:imei|আইএমইআই)\s*[12১২]?\s*(?:নং|নম্বর|no\.?|number|#)?\s*[:：-]?\s*(\d{14,16})(?!\d)/giu;
    const imeis: string[] = [];
    for (const m of t.matchAll(imeiRe)) {
      if (!imeis.includes(m[1])) imeis.push(m[1]);
    }
    if (imeis[0]) f.phoneImei1 = imeis[0];
    if (imeis[1]) f.phoneImei2 = imeis[1];

    const brandModel = t.match(
      /\b((?:Samsung|iPhone|Apple|Xiaomi|Redmi|Poco|Oppo|Vivo|Realme|OnePlus|Huawei|Honor|Nokia|Motorola|Walton|Symphony|Tecno|Infinix|Itel|Google\s+Pixel|Sony|Asus|Lenovo)(?:\s+[A-Za-z0-9+_-]+){0,3})/i
    );
    if (brandModel) {
      f.phoneBrandModel = brandModel[1]
        .replace(/\s+(?:phone|mobile|handset|set|ফোন|মোবাইল|সেট).*$/iu, '')
        .trim();
    }

    const colorMatch = t.match(/(?:রঙ|রং|color|colour)\s*[:：]?\s*([^\s,।]+(?:\s+[^\s,।]+)?)/iu);
    if (colorMatch && !STOP.has(colorMatch[1].toLowerCase())) f.phoneColor = colorMatch[1].trim();

    const lostCue = /হারিয়ে|হারানো|হারায়ে|খুঁজে পাচ্ছি না|\b(?:lost|missing\s+(?:my|the)|misplaced|hariye\w*|harano)\b/iu.test(t);
    const missingPersonCue = /নিখোঁজ|খুঁজে পাওয়া যাচ্ছে না|বাসা থেকে বের হয়ে|\b(?:missing\s+(?:person|child|son|daughter|brother|sister|husband|wife|father|mother)|nikhoj)\b/iu.test(t);
    const threatCue = /হুমকি|ভয় দেখ|হয়রানি|ব্ল্যাকমেইল|নিরাপত্তাহীন|\b(?:threat\w*|intimidat\w*|harass\w*|blackmail\w*|humki)\b/iu.test(t);
    const foundCue = /কুড়িয়ে পেয়েছি|পেয়েছি|প্রাপ্তি|\b(?:found\s+(?:a|an|this|someone))\b/iu.test(t);
    const mobileCue = /মোবাইল|স্মার্টফোন|হ্যান্ডসেট|ফোন|\b(?:mobile|phone|smartphone|handset|iphone)\b/iu.test(t) || Boolean(f.phoneImei1 || f.phoneBrandModel);
    const docCue = /এনআইডি|জাতীয় পরিচয়\s*পত্র|পাসপোর্ট|সার্টিফিকেট|সনদ|ড্রাইভিং লাইসেন্স|লাইসেন্স|চেক বই|ব্যাংক কার্ড|এটিএম|\b(?:nid|passport|certificate|driving\s+licen[cs]e|bank\s+card|cheque\s+book)\b/iu.test(t);

    if (missingPersonCue) {
      f.gdKind = 'missing_person';
    } else if (threatCue && !lostCue) {
      f.gdKind = 'threat';
      const threatPhone = t.match(/(?:নম্বর|number|num)\s*[:：]?\s*(\+?88[- ]?)?(01[3-9]\d{2}[- ]?\d{6})\s*(?:থেকে|from)?/iu);
      if (threatPhone) f.threatChannel = threatPhone[2].replace(/[- ]/g, '');
    } else if (foundCue && !lostCue) {
      f.gdKind = 'found';
    } else if (lostCue || f.phoneImei1) {
      if (mobileCue) {
        f.gdKind = 'lost_mobile';
      } else if (docCue) {
        f.gdKind = 'lost_document';
        if (/এনআইডি|জাতীয় পরিচয়\s*পত্র|\bnid\b/iu.test(t)) {
          f.lostDocType = 'nid';
          if (f.nidNumber) f.lostDocNumber = f.nidNumber;
        } else if (/পাসপোর্ট|\bpassport\b/iu.test(t)) {
          f.lostDocType = 'passport';
          const pp = t.match(/(?:পাসপোর্ট|passport)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*([A-Z]{1,2}\d{6,9})/iu);
          if (pp) f.lostDocNumber = pp[1];
        } else if (/সার্টিফিকেট|সনদ|\bcertificate\b/iu.test(t)) {
          f.lostDocType = 'certificate';
        } else if (/ড্রাইভিং লাইসেন্স|লাইসেন্স|\blicen[cs]e\b/iu.test(t)) {
          f.lostDocType = 'driving_license';
        } else if (/ব্যাংক কার্ড|চেক বই|এটিএম|\b(?:bank\s+card|cheque\s+book)\b/iu.test(t)) {
          f.lostDocType = 'bank_card';
        } else {
          f.lostDocType = 'other_doc';
        }
      } else {
        f.gdKind = 'lost';
      }
    }
  }

  f.respondent = first(
    t,
    [
      /(?:কোম্পানির নাম|প্রতিষ্ঠানের নাম|মালিকের নাম|আসামির নাম|অভিযুক্তের নাম|দোকানের নাম|বিবাদীর নাম)\s*(?:হলো|হল|:)?\s+(\S+(?:\s+\S+){0,4})/u,
      /(?:^|\s)((?:[^\s,।]+\s+){0,3}(?:লিমিটেড|লিঃ|গার্মেন্টস|ফ্যাক্টরি|টেক্সটাইল))(?=[\s,।]|$)/u,
      /\b(?:my employer|the company|the factory|the shop|the accused|opposite party)\s+(?:is|named|called)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,4})/,
      /\b([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,3}\s+(?:Ltd\.?|Limited|Garments|Textiles?|Factory))/,
    ],
    (m) => dropLeadingStops(m[1]).replace(/[,।]+$/u, '')
  );

  const amount = t.match(/(?:৳|tk\.?|bdt)\s*(\d[\d,]*(?:\.\d+)?)/i) || t.match(/(?<![\d/])(\d[\d,]*(?:\.\d+)?)\s*(?:টাকা|taka|tk\b|bdt\b|\/-)/i);
  if (amount) f.amount = `${amount[1]} টাকা`;

  const cheque = t.match(/(?:চেক|cheque|check)\s*(?:নং|নম্বর|no\.?|number|#)\s*[:：]?\s*([A-Za-z]{0,3}\d[\d-]{3,})/iu);
  if (cheque) f.chequeNo = cheque[1];

  const caseNo = t.match(/(?:মামলা|জিআর|সিআর|case|gr|cr)\s*(?:নং|নম্বর|no\.?|number|#)\s*[:：]?\s*(\d[\d/-]*)/iu);
  if (caseNo) f.caseNo = caseNo[1];

  if (correction) {
    f.institution = first(
      t,
      [
        /(?:^|\s)((?:[^\s,।]+\s+){1,3}(?:উচ্চ বিদ্যালয়|বিদ্যালয়|স্কুল|কলেজ|মাদ্রাসা))(?=[\s,।]|$)/u,
        /\b((?:[A-Z][\w.'-]*\s+){1,4}(?:High School|School|College|Madrasa|Madrasah))\b/,
      ],
      (m) => {
        const words = m[1].trim().split(/\s+/);
        while (words.length > 1 && STOP.has(words[0].toLowerCase())) words.shift();
        return words.join(' ');
      }
    );

    const details: string[] = [];
    const exam = t.match(/(?:^|[\s(])(এসএসসি|এইচএসসি|জেএসসি|জেডিসি|দাখিল|আলিম|SSC|HSC|JSC|JDC|Dakhil|Alim)(?=[\s,।)]|$)/iu);
    if (exam) details.push(exam[1]);
    const year = exam ? t.slice(exam.index).match(/(?<!\d)((?:19|20)\d{2})(?!\d)/) : null;
    if (year) details.push(year[1]);
    const board = t.match(/(?:^|\s)([^\s,।]+)\s+(?:শিক্ষা\s*)?বোর্ড/u) || t.match(/\b([A-Z][a-z]+)\s+(?:education\s+)?board\b/i);
    if (board && !STOP.has(board[1]) && !/^(শিক্ষা|education|the)$/i.test(board[1])) details.push(/[a-z]/i.test(board[1]) ? `${board[1]} Board` : `${board[1]} বোর্ড`);
    const roll = t.match(/(?:রোল|roll)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{3,})/iu);
    if (roll) details.push(/রোল/u.test(roll[0]) ? `রোল ${roll[1]}` : `Roll ${roll[1]}`);
    const reg = t.match(/(?:রেজিস্ট্রেশন|রেজি\.?|registration|reg\.?)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{4,})/iu);
    if (reg) details.push(/রেজি/u.test(reg[0]) ? `রেজিস্ট্রেশন ${reg[1]}` : `Reg. ${reg[1]}`);
    const nid = t.match(/(?:এনআইডি|জাতীয় পরিচয়\s*পত্র|NID)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{10}|\d{13}|\d{17})(?!\d)/iu);
    if (nid) details.push(`NID ${nid[1]}`);
    const brn = t.match(/(?:জন্ম\s*নিবন্ধন|birth\s+registration|BRN|BDRIS)\s*(?:নং|নম্বর|no\.?|number)?\s*[:：]?\s*(\d{17})(?!\d)/iu);
    if (brn) details.push(`জন্ম নিবন্ধন ${brn[1]}`);
    if (details.length) f.documentDetails = details.join(', ');

    // "X এর জায়গায় Y লেখা হয়েছে" / "Y written instead of X" / labelled "ভুল: … সঠিক: …".
    const swapBn = t.match(/["“']?([^"“”'\s,।]+(?:\s+[^"“”'\s,।]+){0,2})["”']?\s*(?:-?এর|-?র)?\s*(?:জায়গায়|বদলে|পরিবর্তে)\s*["“']?([^"“”'\s,।]+(?:\s+[^"“”'\s,।]+){0,2}?)["”']?\s*(?:লেখা|লিখেছে|এসেছে|ছাপা)/u);
    const swapEn = t.match(/["“']?([^"“”',.]+?)["”']?\s+(?:is\s+)?(?:written|printed|spelled|spelt)?\s*instead of\s+["“']?([^"“”',.]+?)["”']?(?:[,.]|$)/i);
    const wrongLbl = t.match(/(?:ভুল(?:\s*তথ্য)?|wrong(?:\s*entry)?)\s*[:：]\s*["“']?([^"“”'\n,।]+)/iu);
    const rightLbl = t.match(/(?:সঠিক(?:\s*তথ্য)?|correct(?:\s*entry)?|should be|হওয়ার কথা|হবে)\s*[:：]?\s*["“']([^"“”'\n]+)["”']/iu);
    if (swapBn) {
      f.correctEntry = stripLead(swapBn[1]);
      f.wrongEntry = swapBn[2].trim();
    } else if (swapEn) {
      f.wrongEntry = swapEn[1].replace(/^.*\b(?:as|is)\s+/i, '').trim();
      f.correctEntry = swapEn[2].trim();
    }
    if (!f.wrongEntry && wrongLbl) f.wrongEntry = wrongLbl[1].trim();
    if (!f.correctEntry && rightLbl) f.correctEntry = rightLbl[1].trim();
  }

  for (const k of Object.keys(f) as (keyof DraftFacts)[]) if (!f[k]) delete f[k];
  return f;
}

function dropLeadingStops(s: string): string {
  const words = s.trim().split(/\s+/);
  while (words.length > 1 && STOP.has(words[0].toLowerCase())) words.shift();
  return cut(words.join(' '), 5);
}

function stripLead(s: string): string {
  const words = s.trim().split(/\s+/);
  while (words.length > 1 && /^(সঠিক|নাম|আমার|বাবার|মায়ের|my|the|correct)$/i.test(words[0])) words.shift();
  return words.join(' ');
}

/**
 * Facts the citizen wrote in their own messages, newest message first: a value from a later message
 * replaces an earlier one (a citizen correcting a number), and a field none of them carries stays absent.
 */
export function extractDraftFacts(userMessages: string[], docType = ''): DraftFacts {
  const correction = CORRECTION_TYPES.has(docType);
  const isGd = docType === 'gd';
  const out: DraftFacts = {};
  for (const msg of [...userMessages].reverse()) {
    if (!msg || !msg.trim()) continue;
    const found = extractFrom(norm(msg), correction, isGd);
    for (const [k, v] of Object.entries(found) as [keyof DraftFacts, string][]) {
      if (!out[k]) out[k] = v;
    }
  }
  return out;
}
