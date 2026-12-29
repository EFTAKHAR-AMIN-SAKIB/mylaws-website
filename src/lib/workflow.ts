import { withEmergencyStep } from './emergency';
import { provisions, CORPUS_VERSION, type Lang, type Provision } from '../data/legal';
import { everydayWorkflow, familyDemandsMoney, isSmallTalk, matchEveryday } from './everydayAnswers';
import { missingSectionRequest, parseSectionRequest, provisionsForSection } from './sectionLookup';
import { nationalLegalAid, difeOffice, policeGdOffice, dncrpOffice, womenChildHelpline } from '../data/offices';
import {
  isGreetingQuery,
  isCapabilityQuery,
  generateGreetingResponse,
  generateCapabilityResponse,
  generateGeneralConversationalResponse,
} from './followup';
import type {
  ChecklistStep,
  Claim,
  DocumentType,
  FactValue,
  AnswerResult,
  AnswerRequest,
  ExecutionMode,
  ClarificationQuestion,
} from '@/types/contracts';

export const SOURCE_VERSION = CORPUS_VERSION;

export type EmploymentType = 'unknown' | 'private' | 'epz' | 'public' | 'other';

export function isWageArrearsQuestion(text: string): boolean {
  const hasWageTerm =
    /\b(wages?|salary|salaries|allowance|allowances|remuneration|beton|betan|betn|mojuri|bhata|vhata)\b/i.test(text) ||
    /বেতন|মজুরি|মজুরী|ভাতা|পারিশ্রমিক/u.test(text);

  const hasArrearsContext =
    /\b(unpaid|due|arrears?|pending|withheld|not\s+paid|haven't\s+paid|owes?|did\s+not\s+pay|deynai|painai|paisi\s*na)\b/i.test(text) ||
    /বকেয়া|বকেয়া|দেয়নি|দেয়নাই|দেয়\s*নাই|পাইনি|পাই\s*নাই|আটকে|আটক|পরিশোধ\s*করেনি|দেওয়া\s*হচ্ছে\s*না|দেওয়া\s*হয়নি/u.test(text);

  return hasWageTerm && hasArrearsContext;
}

/**
 * The citizen says their job was ended: fired, dismissed, terminated, laid off, retrenched, or
 * "removed from the job" in Bangla or Banglish. Words that also have non-job meanings ("dismissed",
 * "terminated", "fired") count only with a job word or a "fired me"/"got fired" shape, so "the case
 * was dismissed", "the lease was terminated" and "fired a gun" are not termination questions.
 */
export function isTerminationQuestion(text: string): boolean {
  const t = text.normalize('NFC');
  // Job words only: "মালিক"/"owner" can be a landlord, so they do not count here.
  const jobWord =
    /\b(job|work|employ\w*|employer|company|factory|office|boss|manager|salary|chakri|chakuri)\b/i.test(t) ||
    /চাকরি|চাকুরি|চাকরী|চাকুরী|কারখানা|ফ্যাক্টরি|অফিস|কোম্পানি/u.test(t);
  // A person is the one fired: "I got fired", "he was laid off", "they sacked me", "laid me off".
  const enShape =
    /\b(i|we|he|she|they)\s+(?:\w+\s+){0,2}(fired|sacked|dismissed|terminated|laid\s*off|let\s+go|retrenched)\b/i.test(t) ||
    /\b(fired|sacked|dismissed|terminated|retrenched)\s+(me|us|him|her|them)\b/i.test(t) ||
    /\b(laid|lay|lays|laying)\s+(me|us|him|her|them)\s+off\b/i.test(t) ||
    /\b(lost\s+my\s+job|kicked\s+(me\s+)?out\s+of\s+(my\s+|the\s+)?job|removed\s+(me\s+)?from\s+(my\s+|the\s+)?job)\b/i.test(t);
  const enWithJob =
    jobWord && /\b(fired|sacked|dismiss(ed|al)|terminat(ed|ion)|laid\s*off|lay\s*-?\s*off|retrench\w*|without\s+(any\s+)?notice)\b/i.test(t);
  const bn =
    /(চাকরি|চাকুরি|চাকরী|চাকুরী)\s*(থেকে|হতে|হইতে)\s*(বাদ|বের|সরিয়ে|ছাঁটাই|অব্যাহতি|বরখাস্ত)/u.test(t) ||
    /(চাকরি|চাকুরি|চাকরী|চাকুরী)\s*(চলে\s*গেছে|চলে\s*গেল|খেয়ে|নট\s*করে|শেষ\s*করে\s*দিয়েছে|হারিয়েছি|হারালাম)/u.test(t) ||
    /চাকরিচ্যুত|চাকুরিচ্যুত|চাকরি\s*চ্যুত|বরখাস্ত|ছাঁটাই|লে-?\s*অফ/u.test(t) ||
    (jobWord && /নোটিশ\s*(ছাড়া|ছাড়াই|না\s*দিয়ে|না\s*দিয়েই)/u.test(t));
  const banglish =
    /\b(chakri|chakuri|job)\s+(theke|hote)\s+(ber|bad|baad|sorie|soriye|shoriye|chatai|chhatai|borkhasto)\b/i.test(t) ||
    /\b(chakri|chakuri|job)\s+(chole\s+)?(gese|geche|gechhe|kheye|nai\s+kore|not\s+kore)\b/i.test(t) ||
    /\b(borkhasto|chatai|chhatai|chakrichyuto)\b/i.test(t) ||
    /\b(?:fire|terminate)\s+(kor(e|se|che|chhe)|dise|diyeche|diyechhe|dilo)\b/i.test(t) ||
    (jobWord && /\bnotice\s+(chara|charai|chhara|na\s+diye)\b/i.test(t));
  return enShape || enWithJob || bn || banglish;
}

export function isWorkQuestion(text: string): boolean {
  return (
    isWageArrearsQuestion(text) ||
    isTerminationQuestion(text) ||
    /\b(wages?|salary|salaries|employer|appointment\s+letter|worker|employee|termination|dismissal|overtime|allowance|remuneration|job|beton|betan|mojuri|niyogpotro|chakri)\b/i.test(text) ||
    /বেতন|মজুরি|মজুরী|ভাতা|নিয়োগপত্র|নিয়োগপত্র|শ্রমিক|কর্মচারী|কর্মকর্তা|চাকরি|চাকরী|ছাঁটাই|চাকরি\s*চ্যুতি|ওভারটাইম|পারিশ্রমিক/u.test(text)
  );
}

export function isAssaultOrInjuryQuestion(text: string): boolean {
  return (
    /\b(assault|beating|attack|attacked|stab|stabbed|stabbing|knife|churi\s+diye|blade|injured|injury|hurt|wound|wounded|mardhor|marpit|marpeet|aghat|marse|mereche|beat|beaten|hit|hits|hitting|punch|punched|slap|slapped)\b/i.test(text) ||
    /মারধর|আঘাত|কুপিয়েছে|কুপিয়ে|ছুরি\s*দিয়ে|চাকু|জখম|রক্তাক্ত|শারীরিক\s*নির্যাতন|হামলা|মারামারি|ছুরিকাঘাত|মেরেছে|থাপ্প(?:ড়|ড়)|ঘুষি/u.test(text)
  );
}

export function isTheftOrLossQuestion(text: string): boolean {
  // If explicitly an assault or weapon attack, do not classify as theft
  if (isAssaultOrInjuryQuestion(text)) return false;
  return (
    /\b(stolen|theft|thief|steal|stole|snatch|snatched|snatching|robbed|robbery|pickpocket|mobile\s+stolen|phone\s+stolen|shop\s+theft|burglary|bike\s+stolen|motorcycle\s+stolen|car\s+stolen|vehicle\s+stolen)\b/i.test(text) ||
    /চুরি|ছিনতাই|পকেটমার|ডাকাতি|মোবাইল\s*চুরি|ফোন\s*চুরি|দোকান\s*চুরি|মাল\s*চুরি|মালামাল\s*চুরি|বাইক\s*চুরি|মোটরসাইকেল\s*চুরি|গাড়ি\s*চুরি|সাইকেল\s*চুরি|হারিয়ে|হারানো|হারিয়েছে|হারাইছে/u.test(text) ||
    (/\b(churi|cori|chori|curi)\b/i.test(text) && !/\b(diye|aghat|knife|stab)\b/i.test(text)) ||
    /\b(dokan\s+theke\s+maal|maal\s+cori|maal\s+churi|dokan\s+cori|dokan\s+churi|bike\s+cori|bike\s+churi|gari\s+cori|gari\s+churi)\b/i.test(text)
  );
}

export function isGdQuestion(text: string): boolean {
  return (
    isTheftOrLossQuestion(text) ||
    isAssaultOrInjuryQuestion(text) ||
    /\b(gd|general\s+diary|fir|thana|police|harass\w*|threat\w*|blackmail\w*|kill\s+me|lost|document\s+loss)\b/i.test(text) ||
    /সাধারণ\s*ডায়েরি|সাধারণ\s*ডায়েরি|জিডি|এজাহার|মামলা|এফআইআর|থানা|পুলিশ|হুমকি|ব্ল্যাকমেইল|হারিয়ে|নিখোঁজ|নিরাপত্তা\s*ঝুঁকি/u.test(text)
  );
}

// A landlord, tenant or rent: "টাকা ফেরত দিচ্ছে না" there is a rent-advance question, not a shop refund
// (2026-12-19: "আমার বাড়িওয়ালা অগ্রিম টাকা ফেরত দিচ্ছে না" got the consumer checklist with medicine photos).
const TENANCY_RE = new RegExp(
  '\\b(?:landlord|landlady|tenant|tenancy|rent|rented|renting|advance\\s+rent|security\\s+deposit|bariwala|bariola|barioala|vara|bhara)\\b|বাড়িওয়ালা|বাড়িওয়ালী|বাড়ির\\s*মালিক|বাসার\\s*মালিক|বাড়ি\\s*ভাড়া|বাসা\\s*ভাড়া|ঘর\\s*ভাড়া|দোকান\\s*ভাড়া|ভাড়াটিয়া|ভাড়াটে|অগ্রিম\\s*ভাড়া|ভাড়ার\\s*অগ্রিম|জামানত'.normalize('NFC'),
  'iu'
);
// Words that keep it a consumer matter even next to a rent word (a product, a shop, a delivery).
const STRONG_CONSUMER_RE = new RegExp(
  '\\b(?:consumer|mrp|overcharge\\w*|expired|expiry|fake|delivery|online\\s+shop|dncrp|underweight|short\\s*weight|short\\s*measure|products?)\\b|মেয়াদ\\s*(?:নেই|শেষ|পার)|ভোক্তা|অতিরিক্ত\\s*দাম|মেয়াদোত্তীর্ণ|ডেলিভারি|নকল|ভেজাল|ওজনে\\s*কম|পণ্য'.normalize('NFC'),
  'iu'
);

export function isConsumerQuestion(text: string): boolean {
  const consumerWords =
    /\b(consumer|mrp|overcharge|expired|fake|refund|delivery|online\s+shop|fraud|cheating|dncrp|expiry|underweight|short\s*weight|short\s*measure)\b/i.test(text) ||
    /\bpast\s+(?:its|the)\s+(?:expiry\s+)?date\b|\bless\b[\w\s]{0,20}\bthan\s+(?:i|we)\s+paid\b/i.test(text) ||
    /মে(?:য়|য়)াদ\s*(?:নেই|শেষ|পার)|ভোক্তা|অতিরিক্ত\s*দাম|মেয়াদোত্তীর্ণ|মেয়াদোত্তীর্ণ|ডেলিভারি|টাকা\s*ফেরত|নকল|ভেজাল|ওজনে\s*কম|পণ্য|প্রতারণা/u.test(text);
  if (!consumerWords) return false;
  const t = text.normalize('NFC');
  return !(TENANCY_RE.test(t) && !STRONG_CONSUMER_RE.test(t));
}

export function isAmbiguousOrVagueQuery(text: string): boolean {
  const clean = text.trim().toLowerCase().replace(/[!?.,।\-]+/g, ' ').trim();
  const words = clean.split(/\s+/).filter(Boolean);

  const vaguePhrases = [
    'আমার সাথে খুব বড় অন্যায় হয়েছে',
    'আমার সাথে খুব বড় অন্যায় হয়েছে',
    'আমি এর বিচার চাই',
    'আমি বিচার চাই',
    'একটি অবিচার হয়েছে',
    'অন্যায় হয়েছে',
    'আইনি প্রতিকার চাই',
    'আইনি পরামর্শ চাই',
    'সহায়তা চাই',
    'আমাকে সাহায্য করুন',
    'বিচার চাই',
    'একটি সমস্যা হয়েছে',
    'something bad happened',
    'i want justice',
    'justice needed',
    'i need legal help',
    'there has been injustice',
    'i was wronged',
    'help me please',
    'i want to file a complaint',
    'i want to make a complaint',
    'i want to file a case',
    'i have a legal problem',
    'ekta problem',
    'help korben',
    'help koren',
    'sahajjo chai',
    'shahajjo chai',
    'bichar chai',
    'amake help',
    'অভিযোগ করতে চাই',
    'মামলা করতে চাই',
    'আমার একটা সমস্যা',
    'একটা আইনি সমস্যা',
  ];

  const specificTerms = /জমি|বেতন|চাকরি|ভাড়া|বাড়ি|দখল|মারধর|চুরি|ছিনতাই|পণ্য|ওষুধ|টাকা|চেক|ডিভোর্স|দেনমোহর|ভরণপোষণ|পুলিশ|জিডি|সাইবার|হ্যাক|দোকান|ক্যাশ|মেমো|আইনজীবী|উকিল|লিগ্যাল এইড|১৬৬৯৯|আইনগত সহায়তা|আইনি সহায়তা|অসচ্ছল|blackmail|theft|salary|rent|land|evict|assault|cheating|fraud|wage|stolen|arrest|bail|lawyer|advocate|legal aid|16699|indigent/u;

  if (isGreetingQuery(text) || isCapabilityQuery(text) || isSmallTalk(text)) {
    return false;
  }

  if (vaguePhrases.some((p) => clean.includes(p.toLowerCase()))) {
    return !specificTerms.test(clean);
  }

  return false;
}

// What the citizen must actually say for a land template to apply (see isLand below).
const INHERITANCE_MUTATION_RE =
  /পৈতৃক\s*(?:সম্পত্তি|জমি|ভিটা)|সম্পত্তি\s*ভাগ|\b(?:paitrik|poitrik)\b|\bancestral\s+(?:land|property)\b|বাবা\s*মারা|পিতা\s*মারা|মা\s*মারা|মারা\s*গেছেন?|ওয়ারিশ|ওয়ারিশান|নামজারি|মিউটেশন|উত্তরাধিকার|খতিয়ান\s*সংশোধন|বণ্টননামা|\b(?:inheritance|inherited|mutation|heirs?|successors?|passed\s*away|deceased)\b|\b(?:father|mother|parent)(?:['’]s|s)?\s+(?:land|property|plot)\b|\b(?:land|property|plot)\s+(?:in|into|to)\s+(?:my|our)\s+names?\b|\b(?:mara\s*geche|mara\s*gese|babar\s*jomi|mayer\s*jomi|jomi\s*nijer\s*name|namjari|warish|oarish)\b/i;
const SOIL_CUTTING_RE =
  /মাটি\s*কাটা|মাটি\s*কেটে|ড্রেজার|টপসয়েল|মাটি\s*ভরাট|বালু\s*ভরাট|\bsoil\s*cutting\b|\bcutting\s+(?:the\s+)?(?:top\s*)?soil\b|\bsoil\s+(?:is\s+being\s+|being\s+)?(?:cut|dug|excavated|removed)\b|\bdredg|\btopsoil\b|\bmati\s*kat/i;
const POSSESSION_DISPUTE_RE =
  /\b(?:dispossess\w*|evict\w*|kicked\s+(?:us\s+|me\s+)?out|encroach\w*|demolish\w*|demolition|(?:land|property)\s*grab\w*|grab\w*\s+(?:our|my|the)\s+(?:(?:ancestral|family|father's|paternal)\s+)?(?:land|property|plot)|(?:take|took|taking|seize\w*|occup(?:y|ied|ying))\s+(?:away\s+)?(?:our|my|the)\s+(?:(?:ancestral|family|father's|paternal)\s+)?(?:land|property|house|home|plot)|(?:built|building|put\s+up|raised)\s+(?:a\s+)?(?:boundary\s+)?wall\s+on\s+(?:our|my)|(?:land|property|house|plot)\s+(?:dispute|possession)|possession\s+of\s+(?:the\s+|our\s+|my\s+)?(?:land|property|house|plot))\b|দখল|বেদখল|উচ্ছেদ|বাস্তুচ্যুত|জোর\s*করে\s*(?:জমি|বাড়ি)|\b(?:dokhol|dakhal|uchhed|ucched)\b/i;

// Bangla letters such as য় and ড় come in composed and decomposed forms; patterns and text are both NFC.
const nfcRe = (source: string, flags = 'iu') => new RegExp(source.normalize('NFC'), flags);
// Latin words need word boundaries ("bou" is inside "about"); short Bangla words that occur inside other
// words (জা in জমি, মা in আমার) are left out on purpose.
const FAMILY_MEMBER_SRC =
  '(?:\\b(?:husband|wife|spouse|in-?laws?|mother-in-law|father-in-law|sister-in-law|brother-in-law|shami|swami|shoshur|shashuri)\\b|স্বামী|স্ত্রী|বউ|বৌ|শ্বশুর|শাশুড়ি|ননদ|দেবর|ভাসুর)';
const HARM_SRC =
  '(?:\\b(?:beat\\w*|hit(?:s|ting)?|slap\\w*|kick\\w*|abus\\w*|tortur\\w*|assault\\w*|hurt\\w*|mare|maare|marche|mardhor|maardhor|nirjaton|pitay)\\b|মারধর|মারে|মারছে|মেরেছে|মারেন|পেটায়|পেটাচ্ছে|পিটিয়েছে|নির্যাতন|আঘাত|গায়ে\\s*হাত|অত্যাচার)';
/** Violence inside the family: the dower template must never answer it. */
const DOMESTIC_VIOLENCE_RE = nfcRe(
  `domestic\\s+(?:violence|abuse)|পারিবারিক\\s*(?:সহিংসতা|নির্যাতন)|সুরক্ষা\\s*আদেশ|protection\\s+order|${FAMILY_MEMBER_SRC}[^.?!।]{0,50}${HARM_SRC}|${HARM_SRC}[^.?!।]{0,50}${FAMILY_MEMBER_SRC}`
);
const DOWRY_RE = nfcRe('\\bdowry\\b|যৌতুক|\\bjoutuk\\b|\\bjoutok\\b');
/** What the dower/maintenance/divorce template actually answers. */
const DOWER_MAINTENANCE_RE = nfcRe(
  `\\b(?:dower|mahr|mohr|denmohor|denmohar|maintenance|khorposh|divorce|talaq|talak|custody\\s+of\\s+(?:my|our|the)\\s+(?:child|children|son|daughter|kids?)|guardianship|nikah\\w*|kabin\\w*|family\\s+court|marriage|married)\\b|দেনমোহর|মোহরানা|ভরণপোষণ|খোরপোশ|ডিভোর্স|তালাক|সন্তানের\\s*হেফাজত|অভিভাবকত্ব|কাবিন|নিকাহ|পারিবারিক\\s*আদালত|বিয়ে|বিবাহ|বাবার\\s*বাড়ি|খরচ\\s*দেয়\\s*না|${FAMILY_MEMBER_SRC}`
);

export function isDomesticViolenceText(text: string): boolean {
  const t = text.normalize('NFC');
  return DOMESTIC_VIOLENCE_RE.test(t) || (DOWRY_RE.test(t) && nfcRe(HARM_SRC).test(t));
}

/**
 * Violence or a dowry demand inside the family. Every legal statement comes from the official text in
 * the corpus: Domestic Violence (Prevention and Protection) Act 2010 ss.3, 11, 13, 21; Dowry Prohibition
 * Act 2018 s.3; Prevention of Women and Children Repression Act 2000 s.11. It does not assume who the
 * citizen is (the 2010 Act protects women and children, so it says so), and it never names a deadline.
 */
function familyViolenceWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[],
  query: string
): AnswerResult {
  const t = query.normalize('NFC');
  const dowry = DOWRY_RE.test(t) || (!isDomesticViolenceText(t) && familyDemandsMoney(t));
  // Routed here without a word the older patterns know ("jamai mod kheye pitay"): it is violence.
  const violence = isDomesticViolenceText(t) || !dowry;

  const explanation: Claim[] = [];
  if (violence) {
    explanation.push(
      {
        text: isBn
          ? 'পারিবারিক সহিংসতা (প্রতিরোধ ও সুরক্ষা) আইন, ২০১০-এর ধারা ৩ অনুযায়ী পরিবারের কোনো নারী বা শিশুর ওপর শারীরিক, মানসিক বা যৌন নির্যাতন, অথবা আর্থিক ক্ষতি, সবই পারিবারিক সহিংসতা।'
          : 'Under Section 3 of the Domestic Violence (Prevention and Protection) Act 2010, physical, mental or sexual abuse of a woman or child in the family, or causing them financial harm, is domestic violence.',
        sourceIds: ['domestic-3'],
      },
      {
        text: isBn
          ? 'ধারা ১১ অনুযায়ী নির্যাতনের শিকার ব্যক্তি নিজে, বা তাঁর পক্ষে অন্য কেউ, প্রতিকারের জন্য আদালতে আবেদন করতে পারেন; ধারা ২১ অনুযায়ী এটি জুডিশিয়াল বা মেট্রোপলিটন ম্যাজিস্ট্রেটের আদালতে চলে। ধারা ১৩ অনুযায়ী আদালত সন্তুষ্ট হলে অপর পক্ষের কথা শোনার আগেই অন্তর্বর্তী সুরক্ষা আদেশ দিতে পারে।'
          : 'Under Section 11, the person harmed, or someone on their behalf, can apply to the court for relief; under Section 21 the case is heard by a Judicial or Metropolitan Magistrate. Under Section 13, if the court is satisfied, it can give an interim protection order even before hearing the other side.',
        sourceIds: ['domestic-11', 'domestic-21', 'domestic-13'],
      }
    );
  }
  if (dowry) {
    explanation.push({
      text: isBn
        ? 'যৌতুক নিরোধ আইন, ২০১৮-এর ধারা ৩ অনুযায়ী বিয়ের এক পক্ষ অন্য পক্ষের কাছে যৌতুক চাইলেই তা অপরাধ। যৌতুকের জন্য স্বামী বা তাঁর পরিবারের কেউ জখম করলে নারী ও শিশু নির্যাতন দমন আইন, ২০০০-এর ধারা ১১ অনুযায়ী কঠোর শাস্তি আছে।'
        : 'Under Section 3 of the Dowry Prohibition Act 2018, a party to a marriage who demands dowry from the other commits an offence. If a husband or his family hurts a woman for dowry, Section 11 of the Prevention of Women and Children Repression Act 2000 provides severe punishment.',
      sourceIds: ['dowry-2018-3', 'nari-shishu-11'],
    });
  }

  const checklist: ChecklistStep[] = [
    {
      id: 'step-dv-evidence',
      text: isBn
        ? 'আঘাত থাকলে সরকারি হাসপাতালে চিকিৎসা নিন এবং চিকিৎসার কাগজ, আঘাতের ছবি ও হুমকির মেসেজ নিরাপদে রাখুন।'
        : 'If you are hurt, get treated at a government hospital and keep the medical papers, photos of injuries and any threatening messages somewhere safe.',
      sourceIds: [],
    },
    ...(violence
      ? [{
          id: 'step-dv-protection-order',
          text: isBn
            ? 'সুরক্ষা আদেশের জন্য জুডিশিয়াল বা মেট্রোপলিটন ম্যাজিস্ট্রেটের আদালতে আবেদন করুন (পারিবারিক সহিংসতা আইনের ধারা ১১)।'
            : 'Apply to the Judicial or Metropolitan Magistrate’s court for a protection order (Domestic Violence Act, Section 11).',
          sourceIds: ['domestic-11', 'domestic-21'],
        }]
      : []),
    {
      id: 'step-dv-police',
      text: isBn
        ? 'চাইলে থানায় গিয়ে লিখিত অভিযোগ দিন; ঘটনার তারিখ, কে কী করেছে আর সাক্ষীদের নাম লিখে নিয়ে যান।'
        : 'If you choose, make a written complaint at the police station; take the dates, what each person did, and the names of any witnesses.',
      sourceIds: dowry ? ['dowry-2018-3'] : [],
    },
    {
      id: 'step-dv-helpline-109',
      text: isBn
        ? 'পরামর্শ, আশ্রয় ও পুলিশি সহায়তার জন্য নারী ও শিশু নির্যাতন প্রতিরোধে সরকারি টোল-ফ্রি হেল্পলাইন ১০৯-এ ফোন করুন।'
        : 'Call 109, the free government helpline for violence against women and children, for counselling, shelter and help from the police.',
      sourceIds: [],
      officeId: womenChildHelpline.id,
    },
    {
      id: 'step-dv-legal-aid',
      text: isBn
        ? 'বিনামূল্যে সরকারি আইনজীবীর জন্য জাতীয় আইনগত সহায়তা হেল্পলাইন ১৬৬৯৯-এ ফোন করুন।'
        : 'Call the national legal aid helpline 16699 for a free government lawyer.',
      sourceIds: ['legalaid-16'],
      officeId: nationalLegalAid.id,
    },
  ];

  // Short plain answer; the full statements (with their sections) are the explanation claims above.
  const parts: string[] = [
    isBn ? 'এখনই বিপদ মনে হলে আগে ৯৯৯-এ ফোন করুন বা নিরাপদ কারও কাছে চলে যান।' : 'If you feel in danger right now, call 999 first or go to someone safe.',
  ];
  if (violence) {
    parts.push(
      isBn
        ? 'পারিবারিক সহিংসতা (প্রতিরোধ ও সুরক্ষা) আইন, ২০১০ অনুযায়ী পরিবারের নারী বা শিশুর ওপর শারীরিক, মানসিক, যৌন নির্যাতন বা আর্থিক ক্ষতি, সবই পারিবারিক সহিংসতা (ধারা ৩)। আপনি ম্যাজিস্ট্রেটের আদালতে সুরক্ষা আদেশ চাইতে পারেন (ধারা ১১), আর আদালত সন্তুষ্ট হলে অপর পক্ষের কথা শোনার আগেই অন্তর্বর্তী সুরক্ষা আদেশ দিতে পারে (ধারা ১৩)।'
        : 'Under the Domestic Violence (Prevention and Protection) Act 2010, physical, mental or sexual abuse of a woman or child in the family, or financial harm to them, is domestic violence (Section 3). You can ask a Magistrate’s court for a protection order (Section 11), and if satisfied the court can give an interim order even before hearing the other side (Section 13).'
    );
  }
  if (dowry) {
    parts.push(
      isBn
        ? 'যৌতুক চাওয়াই অপরাধ (যৌতুক নিরোধ আইন, ২০১৮, ধারা ৩); যৌতুকের জন্য জখম করলে নারী ও শিশু নির্যাতন দমন আইন, ২০০০-এর ধারা ১১-তে কঠোর শাস্তি আছে।'
        : 'Demanding dowry is itself an offence (Dowry Prohibition Act 2018, Section 3); hurting a woman for dowry carries severe punishment under Section 11 of the Prevention of Women and Children Repression Act 2000.'
    );
  }
  const meaning = parts.join(' ');

  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: violence ? 'domestic_violence' : 'dowry_demand', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation,
    limitations: [
      isBn
        ? 'পারিবারিক সহিংসতা আইন, ২০১০ পরিবারের নারী ও শিশুদের সুরক্ষা দেয়; অন্যদের ক্ষেত্রে মারধরের জন্য সাধারণ ফৌজদারি আইনে থানায় অভিযোগ করা যায়।'
        : 'The Domestic Violence Act 2010 protects women and children in the family; anyone else who is beaten can complain at the police station under the ordinary criminal law.',
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: [],
    problemSummary: {
      identifiedIssue: violence
        ? (isBn ? 'পরিবারে নির্যাতন: সুরক্ষার উপায়' : 'Abuse at home: getting protection')
        : (isBn ? 'যৌতুক দাবি: আইন কী বলে' : 'A dowry demand: what the law says'),
      understanding: violence
        ? (isBn
            ? 'আপনি পরিবারের মানুষের হাতে নির্যাতনের কথা বলছেন; এটা সহ্য করার কথা নয়, আর আইন আপনাকে সুরক্ষা দেয়।'
            : 'You are describing abuse by someone in your family. You do not have to put up with it, and the law can protect you.')
        : (isBn
            ? 'আপনি যৌতুক দাবির কথা বলছেন; যৌতুক চাওয়াই আইনে অপরাধ।'
            : 'You are describing a dowry demand; demanding dowry is itself an offence.'),
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn ? 'পারিবারিক সহিংসতা ও যৌতুক' : 'Domestic violence and dowry',
      meaning,
      userRightsAndOptions: [],
      whatToDoNext: checklist[0].text,
    },
  };
}

const KIDNAP_RE = nfcRe(
  '\\b(?:kidnap\\w*|abduct\\w*|opohoron|opohron)\\b|অপহরণ|তুলে\\s*নিয়ে\\s*গেছে|উঠিয়ে\\s*নিয়ে\\s*গেছে|ধরে\\s*নিয়ে\\s*গেছে'
);
// "The police took him" is an arrest (CrPC ss.54, 61; Constitution art.33), not a kidnapping. Production live check of
// 1.2.0 (2026-12-06): "পুলিশ ওয়ারেন্ট ছাড়া আমার ভাইকে ধরে নিয়ে গেছে" then "কত ঘণ্টার মধ্যে আদালতে নিতে হবে?" got the kidnapping answer.
const POLICE_TOOK_RE = nfcRe(
  '\\b(?:police|polis|RAB|DB)\\b[^.?!।]{0,60}?(?:took|picked|arrest\\w*|dhore|tule)|(?:পুলিশ|র‍্যাব|র্যাব|ডিবি)[^.?!।]{0,60}?(?:ধরে|তুলে|উঠিয়ে|গ্রেপ্তার|গ্রেফতার)|\\b(?:without\\s+(?:a\\s+)?warrant|arrested)\\b|ওয়ারেন্ট|পরোয়ানা|গ্রেফতার|গ্রেপ্তার'
);
const SEXUAL_HARASSMENT_RE = nfcRe(
  '\\bsexual(?:ly)?\\s+(?:harass\\w*|messages?|comments?|advances?)\\b|\\b(?:touch(?:es|ing|ed)?\\s+me|groped?|jouno\\s*hoyrani|jouno\\s*hoyranir)\\b|যৌন\\s*হয়রানি|গায়ে\\s*হাত\\s*দেয়|শ্লীলতাহানি'
);
const WORKPLACE_RE = nfcRe(
  '\\b(?:office|work|workplace|job|boss|manager|supervisor|colleague|factory|company|ofis)\\b|অফিস|কর্মস্থল|কর্মক্ষেত্র|বস|সুপারভাইজার|ম্যানেজার|কারখানা|সহকর্মী'
);
const STREET_HARASSMENT_RE = nfcRe(
  '\\beve[\\s-]*teas\\w*|\\bharass\\w*\\b[^.?!]{0,40}\\b(?:way\\s+to|street|road|school|college|bus|market|outside)\\b|\\b(?:street|road)\\s+harass\\w*|উত্যক্ত|উত্ত্যক্ত|ইভ\\s*টিজিং|রাস্তায়[^।?!]{0,30}(?:হয়রানি|বিরক্ত|শিস)|\\b(?:utthokto|uttokto|eve\\s*teasing)\\b'
);

const UNPAID_SAID_RE = nfcRe(
  '(?:বেতন|মজুরি|পাওনা|টাকা|salary|wages?|pay|beton|betan|mojuri)[^.?!।]{0,40}(?:দিচ্ছে\\s*না|দেয়\\s*না|দেয়নি|দেয়\\s*নাই|দেননি|পাইনি|পাচ্ছি\\s*না|পাই\\s*নাই|বকেয়া|আটকে|not\\s+(?:been\\s+)?paid|unpaid|withh[eo]ld\\w*|dey\\s*na|dicche\\s*na|dey\\s*nai|pai\\s*nai|painai|deynai)|unpaid\\s+(?:salary|wages?)|বকেয়া\\s*(?:বেতন|মজুরি)'
);

/** Which harassment or abduction answer applies, if any (the citizen's words only). */
export function harassmentKind(text: string): 'abduction' | 'workplace' | 'street' | null {
  const t = text.normalize('NFC');
  if (KIDNAP_RE.test(t)) return 'abduction';
  if (SEXUAL_HARASSMENT_RE.test(t) && WORKPLACE_RE.test(t)) return 'workplace';
  if (STREET_HARASSMENT_RE.test(t)) return 'street';
  return null;
}

/**
 * Kidnapping, street harassment of women, and sexual harassment at work. Every number comes from the
 * cited provisions' official text: Penal Code ss.363, 509; DMP Ordinance s.76; Prevention of Women and
 * Children Repression Act 2000 ss.7, 10; the 2009 High Court workplace guidelines. Victim neutral: it
 * never says "your sister" or "your child" unless the citizen did.
 */
function harassmentAbductionWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[],
  kind: 'abduction' | 'workplace' | 'street'
): AnswerResult {
  const legalAid: ChecklistStep = {
    id: 'step-harass-legal-aid',
    text: isBn
      ? 'বিনামূল্যে সরকারি আইনজীবীর জন্য জাতীয় আইনগত সহায়তা হেল্পলাইন ১৬৬৯৯-এ ফোন করুন।'
      : 'Call the national legal aid helpline 16699 for a free government lawyer.',
    sourceIds: ['legalaid-16'],
    officeId: nationalLegalAid.id,
  };

  let explanation: Claim[];
  let checklist: ChecklistStep[];
  let title: string;
  let understanding: string;
  let lead: string;

  if (kind === 'abduction') {
    explanation = [
      {
        text: isBn
          ? 'দণ্ডবিধির ধারা ৩৬৩ অনুযায়ী কাউকে অপহরণ করা অপরাধ, সাজা ৭ বছর পর্যন্ত কারাদণ্ড ও অর্থদণ্ড। কোনো নারী বা শিশুকে অপহরণ করলে নারী ও শিশু নির্যাতন দমন আইন, ২০০০-এর ধারা ৭ অনুযায়ী যাবজ্জীবন বা অন্তত ১৪ বছর সশ্রম কারাদণ্ড।'
          : 'Under Section 363 of the Penal Code, kidnapping is an offence punishable with up to 7 years’ imprisonment and a fine. Abducting a woman or a child is punishable under Section 7 of the Prevention of Women and Children Repression Act 2000 with life imprisonment or at least 14 years’ rigorous imprisonment.',
        sourceIds: ['penal-363', 'nari-shishu-7'],
      },
    ];
    checklist = [
      {
        id: 'step-abduction-999',
        text: isBn ? 'এখনই ৯৯৯-এ ফোন করুন; দেরি করবেন না।' : 'Call 999 now; do not wait.',
        sourceIds: [],
      },
      {
        id: 'step-abduction-fir',
        text: isBn
          ? 'নিকটস্থ থানায় এজাহার (FIR) দিন: যাঁকে নিয়ে গেছে তাঁর ছবি, পরনের কাপড়, শেষ কোথায় দেখা গেছে আর সন্দেহভাজনের বিবরণ সঙ্গে নিন।'
          : 'Make a first information report (FIR) at the nearest police station: take a photo of the person, what they were wearing, where they were last seen, and anything you know about the suspects.',
        sourceIds: ['penal-363'],
      },
      {
        id: 'step-abduction-calls',
        text: isBn
          ? 'মুক্তিপণ বা হুমকির ফোন বা মেসেজ এলে মুছবেন না; নম্বর ও সময় লিখে পুলিশকে দিন।'
          : 'If ransom or threatening calls or messages come, do not delete them; note the number and time and give them to the police.',
        sourceIds: [],
      },
      legalAid,
    ];
    title = isBn ? 'অপহরণ: এখনই যা করবেন' : 'Kidnapping: what to do now';
    understanding = isBn
      ? 'কাউকে অপহরণ করা হয়েছে, এটা ভীষণ ভয়ের; সবচেয়ে জরুরি হলো এখনই পুলিশকে জানানো।'
      : 'Someone has been taken, which is terrifying; the most urgent thing is to tell the police right now.';
    lead = isBn ? 'এখনই ৯৯৯-এ ফোন করুন।' : 'Call 999 now.';
  } else if (kind === 'workplace') {
    explanation = [
      {
        text: isBn
          ? 'হাইকোর্টের ২০০৯ সালের বাধ্যতামূলক নির্দেশনা অনুযায়ী প্রতিটি সরকারি-বেসরকারি কর্মস্থলে একজন নারীর নেতৃত্বে যৌন হয়রানির অভিযোগ কমিটি থাকতে হয়; অভিযোগ পেলে কমিটি গোপনীয়তা রেখে ৩০ কার্যদিবসের মধ্যে (সর্বোচ্চ ৬০) তদন্ত করে।'
          : 'Under the High Court’s binding 2009 guidelines, every public and private workplace must have a sexual harassment complaint committee led by a woman; it must inquire into a complaint confidentially within 30 working days (60 at most).',
        sourceIds: ['hc-harass-workplace-2009'],
      },
      {
        text: isBn
          ? 'যৌন উদ্দেশ্যে কোনো নারী বা শিশুর শরীর স্পর্শ করা নারী ও শিশু নির্যাতন দমন আইন, ২০০০-এর ধারা ১০ অনুযায়ী যৌন পীড়ন, সাজা ৩ থেকে ১০ বছর সশ্রম কারাদণ্ড।'
          : 'Touching a woman or child with sexual intent is sexual oppression under Section 10 of the Prevention of Women and Children Repression Act 2000, punishable with 3 to 10 years’ rigorous imprisonment.',
        sourceIds: ['nari-shishu-10'],
      },
    ];
    checklist = [
      {
        id: 'step-workplace-record',
        text: isBn
          ? 'প্রতিটি ঘটনার তারিখ, সময়, কী হয়েছে আর কে দেখেছে লিখে রাখুন; মেসেজের স্ক্রিনশট রাখুন।'
          : 'Write down the date, time and what happened each time, and who saw it; keep screenshots of messages.',
        sourceIds: [],
      },
      {
        id: 'step-workplace-committee',
        text: isBn
          ? 'কর্মস্থলের যৌন হয়রানি অভিযোগ কমিটির কাছে লিখিত অভিযোগ দিন।'
          : 'Give a written complaint to your workplace’s sexual harassment complaint committee.',
        sourceIds: ['hc-harass-workplace-2009'],
      },
      {
        id: 'step-workplace-case',
        text: isBn
          ? 'শরীরে হাত দিলে থানায় বা নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনালে মামলা করতে পারেন।'
          : 'If you were touched, you can also file a case at the police station or the Women and Children Repression Prevention Tribunal.',
        sourceIds: ['nari-shishu-10'],
      },
      legalAid,
    ];
    title = isBn ? 'কর্মস্থলে যৌন হয়রানি' : 'Sexual harassment at work';
    understanding = isBn
      ? 'কর্মস্থলে যৌন হয়রানির কথা বলছেন; এটা আপনার দোষ নয়, আর এর প্রতিকার আছে।'
      : 'You are describing sexual harassment at work. It is not your fault, and there is a remedy.';
    lead = '';
  } else {
    explanation = [
      {
        text: isBn
          ? 'দণ্ডবিধির ধারা ৫০৯ অনুযায়ী কোনো নারীর শালীনতার অপমান করতে কথা, শব্দ বা অঙ্গভঙ্গি করা অপরাধ, সাজা ১ বছর পর্যন্ত বিনাশ্রম কারাদণ্ড বা জরিমানা বা দুটোই। ঢাকা মহানগরে রাস্তায় নারীকে উত্ত্যক্ত করলে ডিএমপি অধ্যাদেশের ধারা ৭৬-ও প্রযোজ্য।'
          : 'Under Section 509 of the Penal Code, words, sounds or gestures meant to insult a woman’s modesty are an offence punishable with up to 1 year’s simple imprisonment, a fine, or both. In Dhaka city, harassing a woman in the street also falls under Section 76 of the DMP Ordinance.',
        sourceIds: ['penal-509', 'dmp-76'],
      },
    ];
    checklist = [
      {
        id: 'step-street-record',
        text: isBn
          ? 'কবে, কোথায়, কারা করছে লিখে রাখুন; নিরাপদে পারলে ছবি বা ভিডিও রাখুন।'
          : 'Write down when, where and who; if it is safe, keep a photo or video.',
        sourceIds: [],
      },
      {
        id: 'step-street-police',
        text: isBn
          ? 'নিকটস্থ থানায় লিখিত অভিযোগ দিন; স্কুল-কলেজের পথে হলে প্রতিষ্ঠানের প্রধানকেও জানান।'
          : 'Make a written complaint at the nearest police station; if it happens on the way to school or college, tell the head of the institution too.',
        sourceIds: ['penal-509'],
      },
      legalAid,
    ];
    title = isBn ? 'রাস্তায় হয়রানি (ইভ টিজিং)' : 'Street harassment';
    understanding = isBn
      ? 'রাস্তায় মেয়েদের উত্ত্যক্ত করার কথা বলছেন; এটা অপরাধ, চুপ করে সহ্য করতে হবে না।'
      : 'You are describing harassment of women in the street. It is an offence, and no one has to put up with it.';
    lead = isBn ? 'কেউ এখনই বিপদে থাকলে ৯৯৯-এ ফোন করুন।' : 'If anyone is in danger right now, call 999.';
  }

  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: kind === 'abduction' ? 'abduction' : kind === 'workplace' ? 'workplace_sexual_harassment' : 'street_harassment', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation,
    limitations: [],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: kind === 'workplace' ? [] : ['gd'],
    problemSummary: { identifiedIssue: title, understanding, additionalInfoNeeded: [] },
    plainLanguageExplanation: {
      heading: title,
      meaning: [lead, ...explanation.map((c) => c.text)].filter(Boolean).join(' '),
      userRightsAndOptions: [],
      whatToDoNext: checklist[0].text,
    },
  };
}

/**
 * Job ended (fired, dismissed, terminated, removed "without notice"). Every number comes from the
 * official text of Labour Act 2006 sections 23, 24, 26, 30 and 33 as stored in the corpus. The
 * answer is conditional: it does not assume whether the worker was permanent, paid monthly, or
 * charged with misconduct, and says that EPZ and government jobs follow other laws.
 */
/** An accident at work that hurt the worker (not a beating by someone at work, which is a crime). */
const WORK_INJURY_RE = nfcRe(
  '\\b(?:accident\\w*|injur\\w*|lost\\s+(?:a|my|his|her|two|three)\\s+(?:finger|fingers|hand|arm|leg|eye|toe)|amputat\\w*|crushed|burn(?:ed|t)\\s+(?:my|his|her)|machine\\w*\\s+(?:cut|crushed|caught)|(?:cut|crushed|chopped)\\s+off\\s+(?:a|my|his|her)\\s+(?:finger|fingers|hand|arm|leg|toe)|(?:finger|fingers|hand|arm|leg)\\s+(?:was|got|were)\\s+(?:cut|crushed|caught)|durghotona|ahoto|ahot)\\b|দুর্ঘটনা|আহত|জখম|আঙুল\\s*(?:কেটে|হারিয়ে)|হাত\\s*কেটে|পা\\s*ভেঙে|মেশিনে|পুড়ে\\s*গে'
);
/** Blackmail, threats to spread private images, or the images themselves. */
const CYBER_BLACKMAIL_RE = nfcRe(
  '\\b(?:intimate|nude\\w*|naked|blackmail\\w*|sextort\\w*|viral|leak\\w*|pornograph\\w*|private\\s+(?:photos?|pictures?|pics?|videos?|chobi)|chobi|video\\s+(?:chere|chhere|charbe)|(?:post|share|spread|upload|publish|send)\\w*\\s+(?:my|her|his|our|their)\\s+(?:\\w+\\s+)?(?:photos?|pictures?|pics?|videos?|images?))\\b|(?:ছবি|ভিডিও)\\s*(?:পোস্ট|ছেড়ে|দিয়ে\\s*দেবে|ইন্টারনেটে)|অন্তরঙ্গ|নগ্ন|গোপন\\s*(?:ছবি|ভিডিও)|ব্যক্তিগত\\s*(?:ছবি|ভিডিও)|ব্ল্যাকমেইল|(?:ছবি|ভিডিও)\\s*(?:ছড়|ফাঁস|ভাইরাল)|ভাইরাল|পর্নোগ্রাফি'
);
const WORK_VIOLENCE_RE = nfcRe('\\b(?:beat\\w*|hit|slap\\w*|assault\\w*|attack\\w*|mardhor|marse)\\b|মারধর|মেরেছে|পিটিয়েছে|হামলা');

export function isWorkInjuryQuestion(text: string): boolean {
  const t = text.normalize('NFC');
  return WORK_INJURY_RE.test(t) && !WORK_VIOLENCE_RE.test(t);
}

/**
 * Injury by an accident at work: Labour Act 2006 s.150 (employer liable), s.151 (amounts), s.151A
 * (Employment Injury Scheme). It names no amount: the right figure depends on the injury and its schedule.
 */
function workplaceInjuryWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[]
): AnswerResult {
  const employment = accumulatedFacts.find((f) => f.fieldId === 'employment')?.value.toLowerCase();
  const otherLaw = employment === 'epz' || employment === 'public';
  const explanation: Claim[] = [
    {
      text: isBn
        ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ১৫০ অনুযায়ী চাকরি চলাকালে কাজের কারণে দুর্ঘটনায় শ্রমিক জখম হলে মালিক ক্ষতিপূরণ দিতে বাধ্য। ব্যতিক্রম কেবল সীমিত: জখমে তিন দিনের বেশি কাজের ক্ষমতা না হারালে, অথবা দুর্ঘটনার সময় শ্রমিক মদ বা মাদকের প্রভাবে থাকলে বা ইচ্ছাকৃতভাবে নিরাপত্তার নিয়ম ভাঙলে।'
        : 'Under Section 150 of the Bangladesh Labour Act 2006, if a worker is injured by an accident arising out of and in the course of employment, the employer must pay compensation. The exceptions are narrow: an injury that does not disable the worker for more than three days, or an accident caused by the worker being drunk or wilfully breaking safety rules.',
      sourceIds: ['labour-150'],
    },
    {
      text: isBn
        ? 'ধারা ১৫১ অনুযায়ী ক্ষতিপূরণের পরিমাণ জখমের ধরন অনুযায়ী নির্ধারিত হয়, আর মৃত্যু ও স্থায়ী সম্পূর্ণ অক্ষমতার জন্য আইনে ন্যূনতম পরিমাণ বেঁধে দেওয়া আছে। ধারা ১৫১ক অনুযায়ী সরকার যেসব খাতে কর্মসংস্থান জখম স্কিম চালু করেছে, সেখানে ক্ষতিপূরণ ওই স্কিমের তহবিল থেকে আসে।'
        : 'Under Section 151, the amount depends on the injury, and the law sets minimum amounts for death and permanent total disability. Under Section 151A, in sectors the government has brought under the Employment Injury Scheme, compensation is paid from that scheme’s fund.',
      sourceIds: ['labour-151', 'labour-151a'],
    },
  ];
  const checklist: ChecklistStep[] = [
    {
      id: 'step-injury-treatment',
      text: isBn
        ? 'আগে চিকিৎসা নিন, আর হাসপাতালের কাগজ, ডাক্তারের সনদ (কী জখম আর কতটা অক্ষমতা) ও ছবি সংরক্ষণ করুন।'
        : 'Get treatment first, and keep the hospital papers, a doctor’s certificate (the injury and how much it disables you) and photos.',
      sourceIds: [],
    },
    {
      id: 'step-injury-notice',
      text: isBn
        ? 'দুর্ঘটনার তারিখ, সময়, স্থান ও কী কাজ করছিলেন তা লিখে মালিককে লিখিতভাবে জানান এবং একটি কপি রাখুন; সহকর্মী সাক্ষীদের নাম লিখে রাখুন।'
        : 'Tell the employer in writing the date, time, place and the work you were doing, keep a copy, and note the names of co-workers who saw it.',
      sourceIds: ['labour-150'],
    },
    {
      id: 'step-injury-claim',
      text: isBn
        ? 'ধারা ১৫০ অনুযায়ী মালিকের কাছে ক্ষতিপূরণ চান, এবং জিজ্ঞেস করুন আপনার খাত কর্মসংস্থান জখম স্কিমের আওতায় কিনা (ধারা ১৫১ক)।'
        : 'Ask the employer for compensation under Section 150, and ask whether your sector is under the Employment Injury Scheme (Section 151A).',
      sourceIds: ['labour-150', 'labour-151a'],
    },
    {
      id: 'step-injury-dife',
      text: isBn
        ? 'মালিক ক্ষতিপূরণ না দিলে কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরে (DIFE, হেল্পলাইন ১৬৩৫৭) অভিযোগ করুন, আর শ্রম আদালতে দাবির জন্য বিনামূল্যে সরকারি আইনজীবী পেতে ১৬৬৯৯-এ ফোন করুন।'
        : 'If the employer does not pay, complain to the Department of Inspection for Factories and Establishments (DIFE, helpline 16357), and call 16699 for a free government lawyer to claim in the Labour Court.',
      sourceIds: [],
      officeId: difeOffice.id,
    },
  ];
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'workplace_injury', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation,
    limitations: [
      otherLaw
        ? isBn
          ? 'ইপিজেড ও সরকারি চাকরিতে আলাদা আইন ও বিধি প্রযোজ্য হতে পারে; ক্ষতিপূরণের পথ নিশ্চিত হতে ১৬৬৯৯-এ পরামর্শ নিন।'
          : 'EPZ and government jobs may follow other laws and rules; call 16699 to confirm how to claim.'
        : isBn
          ? 'এটি বাংলাদেশ শ্রম আইনের আওতাভুক্ত শ্রমিকদের জন্য; ইপিজেড ও সরকারি চাকরিতে আলাদা নিয়ম থাকতে পারে।'
          : 'This applies to workers covered by the Bangladesh Labour Act 2006; EPZ and government jobs may follow other rules.',
      isBn
        ? 'এটি প্রস্তুতির জন্য তথ্য, আইনজীবীর পরামর্শ বা আদালতের আদেশ নয়।'
        : 'This is information to help you prepare, not a lawyer’s advice or a court order.',
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: [],
    problemSummary: {
      identifiedIssue: isBn ? 'কর্মস্থলে দুর্ঘটনায় জখম: ক্ষতিপূরণ' : 'Injured in an accident at work: compensation',
      understanding: isBn
        ? 'আপনি কাজের সময় দুর্ঘটনায় জখম হয়েছেন। আইন অনুযায়ী এমন জখমের জন্য মালিককে ক্ষতিপূরণ দিতে হয়।'
        : 'You were hurt in an accident while working. The law makes the employer pay compensation for such an injury.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn ? 'বাংলাদেশ শ্রম আইন, ২০০৬ (ধারা ১৫০, ১৫১, ১৫১ক)' : 'Bangladesh Labour Act 2006 (Sections 150, 151, 151A)',
      meaning: isBn
        ? 'হ্যাঁ, সাধারণত মালিক দায়ী। শ্রম আইনের ধারা ১৫০ অনুযায়ী কাজের সময় কাজের কারণে দুর্ঘটনায় জখম হলে মালিক ক্ষতিপূরণ দিতে বাধ্য; কত টাকা, তা জখমের ধরন অনুযায়ী ধারা ১৫১-এ ঠিক হয়।'
        : 'Yes, usually the employer is liable. Under Section 150 of the Labour Act, an injury from an accident at work in the course of the job must be compensated by the employer; the amount depends on the injury under Section 151.',
      userRightsAndOptions: isBn
        ? ['ধারা ১৫০ অনুযায়ী মালিকের কাছ থেকে ক্ষতিপূরণ।', 'জখমের ধরন অনুযায়ী ধারা ১৫১-এর পরিমাণ।', 'DIFE-তে অভিযোগ ও বিনামূল্যে আইনি সহায়তা (১৬৬৯৯)।']
        : ['Compensation from the employer under Section 150.', 'An amount set by the injury under Section 151.', 'A complaint to DIFE and free legal aid (16699).'],
      whatToDoNext: checklist[0].text,
    },
  };
}

/** Money taken from a bKash/Nagad/Rocket or bank account by hacking, OTP or PIN fraud. */
const MFS_RE = nfcRe(
  '\\b(?:bkash|b-kash|nagad|rocket|upay|mfs|mobile\\s+(?:banking|wallet)|bank\\s+account|bank\\s+card|debit\\s+card|credit\\s+card|otp)\\b|বিকাশ|নগদ|রকেট|মোবাইল\\s*ব্যাংকিং|ব্যাংক\\s*অ্যাকাউন্ট|ওটিপি|পিন\\s*নম্বর'
);
const MONEY_TAKEN_RE = nfcRe(
  '\\b(?:hack\\w*|stole|stolen|took|taken|withdr[ae]w\\w*|cash(?:ed)?\\s*out|transferred|fraud\\w*|scam\\w*|cheat\\w*|vanished|missing|niye\\s*(?:geche|gese|nise)|kete\\s*niyeche|pretend\\w*|posing\\s+as|impersonat\\w*|fake\\s+(?:agent|officer|call)|(?:got|took|asked\\s+for|shared|gave)\\s+(?:my|the|him|them)?\\s*(?:otp|pin)|taka\\s*(?:chole|cole)\\s*(?:geche|gese))\\b|হ্যাক|টাকা\\s*(?:নিয়ে|তুলে|সরিয়ে|কেটে|চলে\\s*গে|উধাও|গায়েব)|(?:ওটিপি|OTP|পিন)\\s*(?:নিয়ে|জেনে|চেয়ে|দিয়ে\\s*দি)|পরিচয়\\s*দিয়ে|ভুয়া|ভুয়া|প্রতারণা|প্রতারক|উধাও|খোয়া|চুরি'
);
const INTIMATE_RE = nfcRe(
  '\\b(?:intimate|nude|naked|private\\s+(?:photo|picture|video|chobi)|blackmail\\w*|sextort\\w*|chobi)\\b|অন্তরঙ্গ|নগ্ন|গোপন\\s*ছবি|ব্যক্তিগত\\s*ছবি|ব্ল্যাকমেইল|ছবি\\s*ছড়'
);

/** Goods paid for through bKash and never sent: the wallet was not broken into, so it is a consumer matter. */
const UNSENT_ORDER_RE = nfcRe('\\b(?:order(?:ed)?|deliver\\w*|product|parcel)\\b|অর্ডার|ডেলিভারি|পণ্য|পার্সেল');
const WALLET_ENTERED_RE = nfcRe('\\b(?:hack\\w*|otp|pin)\\b|হ্যাক|ওটিপি|পিন');

function isUnsentOrder(text: string): boolean {
  const t = text.normalize('NFC');
  return UNSENT_ORDER_RE.test(t) && !WALLET_ENTERED_RE.test(t);
}

export function isMfsFraudQuestion(text: string): boolean {
  const t = text.normalize('NFC');
  return !isUnsentOrder(t) && MFS_RE.test(t) && MONEY_TAKEN_RE.test(t) && !INTIMATE_RE.test(t);
}

/**
 * Money taken from a mobile wallet or bank account: Cyber Protection Act 2026 s.24 (unauthorised
 * e-transactions) and s.18 (illegal access), Penal Code s.420 (cheating). No helpline number is named
 * except 999: the provider's own number is printed on the card and in the app.
 */
function mfsFraudWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[]
): AnswerResult {
  const checklist: ChecklistStep[] = [
    {
      id: 'step-mfs-block',
      text: isBn
        ? 'এখনই আপনার বিকাশ/নগদ/রকেট বা ব্যাংকের অফিশিয়াল হেল্পলাইনে (অ্যাপে বা কার্ডে লেখা নম্বর) ফোন করে অ্যাকাউন্ট বন্ধ করান এবং ট্রানজেকশনটি জানান; যত দ্রুত জানাবেন, টাকা আটকানোর সম্ভাবনা তত বেশি।'
        : 'Right now, call your bKash/Nagad/Rocket or bank’s official helpline (the number in the app or on your card), block the account and report the transaction; the sooner you report, the better the chance the money can be held.',
      sourceIds: [],
    },
    {
      id: 'step-mfs-evidence',
      text: isBn
        ? 'ট্রানজেকশন আইডি, টাকার অঙ্ক, তারিখ-সময়, যে নম্বরে টাকা গেছে, আর প্রতারকের কল বা মেসেজের স্ক্রিনশট সংরক্ষণ করুন। কাউকে আর ওটিপি বা পিন দেবেন না, পিন বদলে ফেলুন।'
        : 'Save the transaction ID, amount, date and time, the number the money went to, and screenshots of the caller’s calls or messages. Never share your OTP or PIN again, and change your PIN.',
      sourceIds: [],
    },
    {
      id: 'step-mfs-police',
      text: isBn
        ? 'নিকটস্থ থানায় লিখিত অভিযোগ বা এজাহার দিন: অনুমতি ছাড়া মোবাইল ব্যাংকিং থেকে টাকা সরানো সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ২৪ অনুযায়ী অপরাধ। অন্তত জিডি করে কপি রাখুন, প্রোভাইডার এটা চাইতে পারে।'
        : 'Make a written complaint or FIR at your police station: moving money from a mobile wallet without permission is an offence under Section 24 of the Cyber Protection Act 2026. At least file a GD and keep the copy; the provider may ask for it.',
      sourceIds: ['cyber-prot-24'],
      officeId: policeGdOffice.id,
    },
    {
      id: 'step-mfs-legal-aid',
      text: isBn
        ? 'মামলার জন্য বিনামূল্যে সরকারি আইনজীবী পেতে জাতীয় আইনগত সহায়তা হেল্পলাইন ১৬৬৯৯-এ ফোন করুন।'
        : 'Call the national legal aid helpline 16699 for a free government lawyer for the case.',
      sourceIds: ['legalaid-16'],
      officeId: nationalLegalAid.id,
    },
  ];
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'mfs_account_fraud', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation: [
      {
        text: isBn
          ? 'সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ২৪ অনুযায়ী ব্যাংক বা মোবাইল আর্থিক সেবা (বিকাশ, নগদ, রকেট) থেকে অনুমতি ছাড়া ইলেকট্রনিক উপায়ে টাকা সরানো অপরাধ।'
          : 'Under Section 24 of the Cyber Protection Act 2026, moving money electronically from a bank or mobile financial service (bKash, Nagad, Rocket) without authority is an offence.',
        sourceIds: ['cyber-prot-24'],
      },
      {
        text: isBn
          ? 'ধারা ১৮ অনুযায়ী অনুমতি ছাড়া কারও মোবাইল, ডিভাইস বা অ্যাকাউন্টে ঢোকা (হ্যাকিং) আলাদা অপরাধ; আর মিথ্যা পরিচয় দিয়ে বা ভুল বুঝিয়ে টাকা নিলে দণ্ডবিধির ৪২০ ধারায় প্রতারণার অপরাধও হতে পারে।'
          : 'Under Section 18, getting into someone’s phone, device or account without permission (hacking) is a separate offence; and taking money by deceiving someone can also be cheating under Section 420 of the Penal Code.',
        sourceIds: ['cyber-prot-18', 'penal-420'],
      },
    ],
    limitations: [
      isBn
        ? 'টাকা ফেরত পাওয়া নির্ভর করে কত দ্রুত প্রোভাইডারকে জানানো হলো আর টাকা কোথায় গেছে তার ওপর; আইন অপরাধের শাস্তি দেয়, ফেরতের নিশ্চয়তা দেয় না।'
        : 'Getting the money back depends on how quickly the provider is told and where the money went; the law punishes the offence but does not guarantee a refund.',
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: ['gd'],
    problemSummary: {
      identifiedIssue: isBn ? 'মোবাইল ব্যাংকিং বা ব্যাংক অ্যাকাউন্ট থেকে টাকা হাতিয়ে নেওয়া' : 'Money taken from a mobile wallet or bank account',
      understanding: isBn
        ? 'আপনার অ্যাকাউন্ট থেকে অনুমতি ছাড়া টাকা নেওয়া হয়েছে। প্রথম কাজ: এখনই প্রোভাইডারকে জানিয়ে অ্যাকাউন্ট বন্ধ করা।'
        : 'Money was taken from your account without your permission. The first thing to do is tell the provider now and block the account.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn ? 'সাইবার সুরক্ষা আইন, ২০২৬ (ধারা ১৮, ২৪) ও দণ্ডবিধি (ধারা ৪২০)' : 'Cyber Protection Act 2026 (Sections 18, 24) & Penal Code (Section 420)',
      meaning: isBn
        ? 'অনুমতি ছাড়া কারও বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্ট থেকে টাকা সরানো সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ২৪ অনুযায়ী অপরাধ। আগে প্রোভাইডারের হেল্পলাইনে ফোন করে অ্যাকাউন্ট বন্ধ করুন, তারপর প্রমাণসহ থানায় অভিযোগ করুন।'
        : 'Moving money out of someone’s bKash, Nagad or bank account without permission is an offence under Section 24 of the Cyber Protection Act 2026. First call the provider’s helpline and block the account, then complain at the police station with the evidence.',
      userRightsAndOptions: isBn
        ? ['প্রোভাইডারের কাছে অভিযোগ ও অ্যাকাউন্ট বন্ধ।', 'ধারা ২৪ ও দণ্ডবিধির ৪২০ ধারায় থানায় অভিযোগ বা এজাহার।', 'বিনামূল্যে সরকারি আইনি সহায়তা (১৬৬৯৯)।']
        : ['A complaint to the provider and a blocked account.', 'A police complaint or FIR under Section 24 and Penal Code Section 420.', 'Free government legal aid (16699).'],
      whatToDoNext: checklist[0].text,
    },
  };
}

/** A landlord pushing a tenant out: notice, threats, or cutting water, gas or electricity. */
const EVICT_RE = nfcRe(
  '\\b(?:evict\\w*|kick(?:s|ing|ed)?\\s+(?:me|us)\\s+out|throw(?:s|ing|n)?\\s+(?:me|us)\\s+out|force\\w*\\s+(?:me|us)\\s+(?:out|to\\s+leave)|notice\\s+to\\s+quit|leave\\s+the\\s+(?:flat|house|room|apartment)|(?:cut|cuts|cutting)\\s+(?:off\\s+)?(?:the\\s+|my\\s+|our\\s+)?(?:water|gas|electricity|power)|ber\\s*kore\\s*di\\w*)\\b|উচ্ছেদ|বের\\s*করে\\s*দি|বাসা\\s*থেকে\\s*নামিয়ে|বাসা\\s*ছাড়তে\\s*(?:বল|চাপ|হুমকি)|(?:পানি|গ্যাস|বিদ্যুৎ|বিদ্যুৎ|কারেন্ট)[^।?]{0,25}(?:কেটে|বন্ধ)'
);
export function isTenantEvictionQuestion(text: string): boolean {
  const t = text.normalize('NFC');
  return TENANCY_RE.test(t) && EVICT_RE.test(t) && !STRONG_CONSUMER_RE.test(t);
}

/**
 * A landlord evicting a tenant: Premises Rent Control Act 1991 s.18 (no eviction while the standard
 * rent is paid, except on the Act's grounds), s.19 (rent the landlord refuses goes by money order, then
 * to the Rent Controller), s.24 (cutting utilities to force eviction: up to 6 months) and s.28
 * (complaints go to the Rent Controller); legal-aid mediation under s.21B for house-rent disputes.
 */
function tenantEvictionWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[]
): AnswerResult {
  const checklist: ChecklistStep[] = [
    {
      id: 'step-evict-rent',
      text: isBn
        ? 'নিয়মিত ভাড়া দিয়ে যান আর রসিদ নিন। বাড়িওয়ালা ভাড়া নিতে না চাইলে পরের মাসের ১৫ তারিখের মধ্যে পোস্টাল মানি অর্ডারে পাঠান; ফেরত এলে ভাড়া নিয়ন্ত্রকের কাছে জমা দিন, যাতে ভাড়া বাকি পড়েছে বলে উচ্ছেদের সুযোগ না থাকে।'
        : 'Keep paying the rent on time and take receipts. If the landlord refuses it, send it by postal money order by the 15th of the next month; if it comes back, deposit it with the Rent Controller, so there is no unpaid rent to evict you for.',
      sourceIds: ['rent-control-18', 'premises-rent-19'],
    },
    {
      id: 'step-evict-record',
      text: isBn
        ? 'বাড়িওয়ালার নোটিশ, মেসেজ বা হুমকি লিখিত বা স্ক্রিনশট আকারে রাখুন, আর ভাড়ার চুক্তি ও রসিদ গুছিয়ে রাখুন।'
        : 'Keep the landlord’s notice, messages or threats in writing or as screenshots, together with the rent agreement and receipts.',
      sourceIds: [],
    },
    {
      id: 'step-evict-utilities',
      text: isBn
        ? 'বের করে দিতে পানি, গ্যাস বা বিদ্যুৎ কেটে দিলে ভাড়া নিয়ন্ত্রকের কাছে অভিযোগ করুন এবং থানায় জানান: এটা ধারা ২৪ অনুযায়ী অপরাধ।'
        : 'If water, gas or electricity is cut off to force you out, complain to the Rent Controller and tell the police: it is an offence under Section 24.',
      sourceIds: ['premises-rent-24', 'premises-rent-28'],
      officeId: policeGdOffice.id,
    },
    {
      id: 'step-evict-mediation',
      text: isBn
        ? 'বাড়ি ভাড়ার বিরোধে জেলা জজ আদালতের লিগ্যাল এইড অফিসে মামলা-পূর্ব মধ্যস্থতার আবেদন করা যায়; বিনামূল্যে পরামর্শ ও সরকারি আইনজীবীর জন্য ১৬৬৯৯-এ ফোন করুন।'
        : 'For a house-rent dispute you can apply for pre-case mediation at the legal aid office of the district judge court; call 16699 for free advice and a government lawyer.',
      sourceIds: ['legalaid-21b'],
      officeId: nationalLegalAid.id,
    },
  ];
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'tenant_eviction', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation: [
      {
        text: isBn
          ? 'বাড়িভাড়া নিয়ন্ত্রণ আইন, ১৯৯১-এর ধারা ১৮ অনুযায়ী ভাড়াটিয়া নিয়মিত ভাড়া দিলে তাঁকে সাধারণত উচ্ছেদ করা যায় না; বাড়িওয়ালা কেবল আইনে বলা কারণে, যেমন যুক্তিসংগত নিজের প্রয়োজন বা শর্তভঙ্গে, উচ্ছেদের ডিক্রি চাইতে পারেন।'
          : 'Under Section 18 of the Premises Rent Control Act 1991, a tenant who keeps paying the rent generally cannot be evicted; the landlord can seek an eviction decree only on the grounds the Act allows, such as a genuine own need or a breach of the tenancy terms.',
        sourceIds: ['rent-control-18'],
      },
      {
        text: isBn
          ? 'ধারা ২৪ অনুযায়ী উচ্ছেদের উদ্দেশ্যে পানি, গ্যাস, বিদ্যুৎ বা পয়ঃনিষ্কাশন সংযোগ কেটে দেওয়া বা বন্ধ রাখা অপরাধ, শাস্তি সর্বোচ্চ ৬ মাস কারাদণ্ড বা অর্থদণ্ড বা উভয়।'
          : 'Under Section 24, cutting off or withholding water, gas, electricity or sewerage to force a tenant out is an offence, punishable with up to 6 months in prison, a fine, or both.',
        sourceIds: ['premises-rent-24'],
      },
    ],
    limitations: [
      isBn
        ? 'সরকারি, রাজউক, সিডিএ বা ক্যান্টনমেন্টের বাড়িতে এই আইন প্রযোজ্য নয়।'
        : 'This Act does not apply to premises of the Government, RAJUK, CDA or a Cantonment Board.',
      LIMIT_PREPARE(isBn),
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: [],
    problemSummary: {
      identifiedIssue: isBn ? 'বাড়িওয়ালা বাসা থেকে বের করে দিতে চায়' : 'Landlord wants to evict you',
      understanding: isBn
        ? 'বাড়িওয়ালা আপনাকে বাসা থেকে বের করে দিতে চাইছেন। নিয়মিত ভাড়া দিলে আইন আপনাকে সুরক্ষা দেয়, আর জোর করে সেবা বন্ধ করা অপরাধ।'
        : 'Your landlord wants you out. If you keep paying the rent, the law protects you, and cutting off services to force you out is an offence.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn ? 'বাড়িভাড়া নিয়ন্ত্রণ আইন, ১৯৯১ (ধারা ১৮, ১৯, ২৪)' : 'Premises Rent Control Act 1991 (Sections 18, 19, 24)',
      meaning: isBn
        ? 'নিয়মিত ভাড়া দিলে আইনে বলা কারণ ছাড়া আপনাকে উচ্ছেদ করা যায় না (ধারা ১৮)। বের করে দিতে পানি, গ্যাস বা বিদ্যুৎ কাটা অপরাধ (ধারা ২৪)। ভাড়া দিয়ে যান, প্রমাণ রাখুন।'
        : 'If you keep paying the rent, you cannot be evicted except on the grounds the Act allows (Section 18). Cutting water, gas or electricity to push you out is an offence (Section 24). Keep paying and keep the proof.',
      userRightsAndOptions: isBn
        ? ['ভাড়া দিয়ে গেলে উচ্ছেদ থেকে সুরক্ষা।', 'সেবা কাটলে ভাড়া নিয়ন্ত্রক ও থানায় অভিযোগ।', 'লিগ্যাল এইড অফিসে মধ্যস্থতা (১৬৬৯৯)।']
        : ['Protection from eviction while you pay the rent.', 'A complaint to the Rent Controller and police if services are cut.', 'Mediation at the legal aid office (16699).'],
      whatToDoNext: checklist[0].text,
    },
  };
}

/** Something taken by force or fear on the street: robbery, not theft by stealth. */
const SNATCH_RE = nfcRe(
  '\\b(?:snatch\\w*|mugg\\w*|robbed|robbery|robbers?|knife\\s*point|gun\\s*point|pulled\\s+a\\s+(?:knife|gun)|chhintai|chintai|chinotai)\\b|ছিনতাই|ছিনিয়ে|কেড়ে\\s*নি|দস্যু|ডাকাত'
);
export function isSnatchingQuestion(text: string): boolean {
  return SNATCH_RE.test(text.normalize('NFC'));
}

/** Stopped by traffic police over a driving licence: the only traffic offence the corpus holds (s.66). */
const TRAFFIC_RE = nfcRe('\\btraffic\\b|\\bsergeant\\b|ট্রাফিক|সার্জেন্ট');
const LICENCE_RE = nfcRe('\\blicen[cs]e\\b|লাইসেন্স|লাইসেন্স');
const ROAD_ACCIDENT_RE = nfcRe('\\b(?:accident|crash\\w*|hit\\s+by|injur\\w*|died|killed)\\b|দুর্ঘটনা|ধাক্কা|আহত|মারা\\s*গে');
export function isTrafficLicenceQuestion(text: string): boolean {
  const t = text.normalize('NFC');
  return TRAFFIC_RE.test(t) && LICENCE_RE.test(t) && !ROAD_ACCIDENT_RE.test(t);
}

/** Harassing or obscene messages online or by phone, with no threat to spread private images. */
const HARASS_ACT_RE = nfcRe(
  '\\b(?:harass\\w*|obscene|abusive|vulgar|dirty\\s+(?:messages?|texts?|words)|stalk\\w*|keeps?\\s+(?:messaging|texting|calling))\\b|হয়রানি|হয়রানি|অশ্লীল|গালাগাল|বাজে\\s*(?:মেসেজ|কথা)|উত্ত্যক্ত|বিরক্ত\\s*কর'
);
const HARASS_CHANNEL_RE = nfcRe(
  '\\b(?:facebook|fb|messenger|whatsapp|imo|instagram|tiktok|telegram|online|inbox|messages?|texts?|sms|calls?|phone|social\\s+media)\\b|ফেসবুক|মেসেঞ্জার|হোয়াটসঅ্যাপ|ইমো|ইনস্টাগ্রাম|টিকটক|অনলাইন|ইনবক্স|মেসেজ|এসএমএস|ফোন|কল'
);
const HARASS_ELSEWHERE_RE = nfcRe(
  '\\b(?:office|workplace|boss|colleague|manager|school|college|university|teacher)\\b|অফিস|কর্মস্থল|বস|সহকর্মী|স্কুল|কলেজ|বিশ্ববিদ্যালয়|বিশ্ববিদ্যালয়|শিক্ষক'
);
export function isOnlineHarassmentQuestion(text: string): boolean {
  const t = text.normalize('NFC');
  return HARASS_ACT_RE.test(t) && HARASS_CHANNEL_RE.test(t) && !CYBER_BLACKMAIL_RE.test(t) && !HARASS_ELSEWHERE_RE.test(t);
}

const LIMIT_PREPARE = (isBn: boolean) =>
  isBn
    ? 'এটি প্রস্তুতির জন্য তথ্য, আইনজীবীর পরামর্শ বা আদালতের আদেশ নয়।'
    : 'This is information to help you prepare, not a lawyer’s advice or a court order.';

const LEGAL_AID_STEP = (isBn: boolean, id: string): ChecklistStep => ({
  id,
  text: isBn
    ? 'মামলা বা অভিযোগে সাহায্যের জন্য বিনামূল্যে সরকারি আইনজীবী পেতে জাতীয় আইনগত সহায়তা হেল্পলাইন ১৬৬৯৯-এ ফোন করুন।'
    : 'Call the national legal aid helpline 16699 for a free government lawyer to help with the case or complaint.',
  sourceIds: ['legalaid-16'],
  officeId: nationalLegalAid.id,
});

/**
 * Snatching or mugging: Penal Code s.390 (robbery is theft with instant fear or hurt), s.392 (up to 10
 * years, 14 on a highway at night), the Law and Order Disruption (Speedy Trial) Act ss.2 and 4 (snatching,
 * 2–7 years) and CrPC s.154 (the police must record an FIR).
 */
function snatchingWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[],
  query: string
): AnswerResult {
  const t = query.normalize('NFC');
  const tookPhone = /\b(?:mobile|phone|handset)\b|মোবাইল|ফোন/i.test(t);
  const checklist: ChecklistStep[] = [
    {
      id: 'step-snatch-safety',
      text: isBn
        ? 'আঘাত পেলে বা এখনো বিপদে থাকলে ৯৯৯-এ ফোন করুন এবং চিকিৎসা নিন; চিকিৎসার কাগজ (মেডিকেল রিপোর্ট) রেখে দিন, মামলায় কাজে লাগবে।'
        : 'If you were hurt or are still in danger, call 999 and get treatment; keep the medical report, it helps the case.',
      sourceIds: ['penal-392'],
    },
    {
      id: 'step-snatch-fir',
      text: isBn
        ? 'যত দ্রুত সম্ভব থানায় গিয়ে এজাহার (FIR) দিন, শুধু জিডি নয়: ছিনতাই আমলযোগ্য অপরাধ, তাই ফৌজদারি কার্যবিধির ধারা ১৫৪ অনুযায়ী ওসি মামলা নিতে বাধ্য। থানা মামলা না নিলে পুলিশ সুপারের কাছে লিখিত দরখাস্ত বা ম্যাজিস্ট্রেট আদালতে সরাসরি নালিশি (সি আর) মামলা করা যায়।'
        : 'Go to the police station as soon as you can and file an FIR, not just a GD: snatching is a cognizable offence, so the officer-in-charge must record it under CrPC Section 154. If the station refuses, you can petition the Superintendent of Police in writing or file a complaint case (C.R.) directly before the Magistrate.',
      sourceIds: ['crpc-154', 'penal-392'],
      officeId: policeGdOffice.id,
    },
    {
      id: 'step-snatch-details',
      text: isBn
        ? 'ঘটনার সময়, জায়গা, কী কী নিয়েছে আর ছিনতাইকারীদের চেহারা-পোশাক লিখে রাখুন; আশপাশের দোকান বা রাস্তার সিসিটিভি ফুটেজ সংরক্ষণের জন্য পুলিশকে জানান।'
        : 'Write down the time, place, what was taken and what the attackers looked like; tell the police about any CCTV cameras nearby so the footage is kept.',
      sourceIds: ['penal-392'],
    },
    ...(tookPhone
      ? [{
          id: 'step-snatch-imei',
          text: isBn
            ? 'ফোনের বাক্স বা কেনার রসিদ থেকে ১৫ ডিজিটের IMEI নম্বর বের করে অভিযোগে লিখে দিন; সিম আর মোবাইল ব্যাংকিং অ্যাকাউন্ট দ্রুত বন্ধ করতে অপারেটর ও প্রোভাইডারকে জানান।'
            : 'Find the 15-digit IMEI on the phone box or purchase receipt and put it in your complaint; ask your operator and mobile wallet provider to block the SIM and account quickly.',
          sourceIds: ['btrc-neir-imei-16161'],
        }]
      : []),
    LEGAL_AID_STEP(isBn, 'step-snatch-legal-aid'),
  ];
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'street_robbery_snatching', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation: [
      {
        text: isBn
          ? 'ভয় দেখিয়ে বা আঘাত করে কিছু কেড়ে নিলে তা সাধারণ চুরি নয়, দণ্ডবিধির ধারা ৩৯০ অনুযায়ী দস্যুতা (ছিনতাই)।'
          : 'Taking something by putting a person in instant fear or by hurting them is not ordinary theft but robbery under Section 390 of the Penal Code.',
        sourceIds: ['penal-390'],
      },
      {
        text: isBn
          ? 'ধারা ৩৯২ অনুযায়ী দস্যুতার শাস্তি সর্বোচ্চ ১০ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড; সূর্যাস্ত থেকে সূর্যোদয়ের মধ্যে মহাসড়কে হলে ১৪ বছর পর্যন্ত।'
          : 'Under Section 392, robbery is punished with rigorous imprisonment of up to 10 years and a fine; up to 14 years if it happens on a highway between sunset and sunrise.',
        sourceIds: ['penal-392'],
      },
      {
        text: isBn
          ? 'টাকা, অলংকার বা গাড়ি ছিনতাই আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ (দ্রুত বিচার) আইনেও অপরাধ, যার শাস্তি ২ থেকে ৭ বছর সশ্রম কারাদণ্ড ও অর্থদণ্ড।'
          : 'Snatching money, jewellery or a vehicle is also an offence under the Law and Order Disruption Offences (Speedy Trial) Act, punished with 2 to 7 years of rigorous imprisonment and a fine.',
        sourceIds: ['speedy-lo-2', 'speedy-lo-4'],
      },
    ],
    limitations: [
      isBn
        ? 'জিনিস ফেরত পাওয়া নির্ভর করে পুলিশ অপরাধীদের ধরতে পারে কিনা তার ওপর; দ্রুত এজাহার দিলে সম্ভাবনা বাড়ে।'
        : 'Getting your things back depends on the police catching the offenders; filing the FIR quickly improves the chance.',
      LIMIT_PREPARE(isBn),
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: ['gd'],
    problemSummary: {
      identifiedIssue: isBn ? 'রাস্তায় ছিনতাই: থানায় মামলা' : 'Robbed on the street: filing a case',
      understanding: isBn
        ? 'ভয় দেখিয়ে আপনার জিনিস কেড়ে নেওয়া হয়েছে। আইনে এটা দস্যুতা, আর থানা এর এজাহার নিতে বাধ্য।'
        : 'Your things were taken from you by force or fear. In law this is robbery, and the police must record your FIR.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn
        ? 'দণ্ডবিধি (ধারা ৩৯০, ৩৯২) ও আইন-শৃঙ্খলা বিঘ্নকারী অপরাধ (দ্রুত বিচার) আইন (ধারা ২, ৪)'
        : 'Penal Code (Sections 390, 392) & Law and Order Disruption Offences (Speedy Trial) Act (Sections 2, 4)',
      meaning: isBn
        ? 'ভয় দেখিয়ে বা আঘাত করে কিছু কেড়ে নেওয়া দণ্ডবিধির ধারা ৩৯০ অনুযায়ী দস্যুতা, শাস্তি সর্বোচ্চ ১০ বছর (ধারা ৩৯২)। থানায় এজাহার দিন; ওসি মামলা নিতে বাধ্য (ফৌজদারি কার্যবিধি ধারা ১৫৪)।'
        : 'Taking something by fear or force is robbery under Penal Code Section 390, punishable with up to 10 years (Section 392). File an FIR at the police station; the officer-in-charge must record it (CrPC Section 154).',
      userRightsAndOptions: isBn
        ? ['থানায় এজাহার (FIR) দায়েরের অধিকার।', 'থানা মামলা না নিলে পুলিশ সুপার বা ম্যাজিস্ট্রেট আদালতে যাওয়া।', 'বিনামূল্যে সরকারি আইনি সহায়তা (১৬৬৯৯)।']
        : ['The right to file an FIR at the police station.', 'Going to the Superintendent of Police or the Magistrate if the station refuses.', 'Free government legal aid (16699).'],
      whatToDoNext: checklist[1].text,
    },
  };
}

/**
 * Stopped by traffic police for riding or driving without a licence: Road Transport Act 2018 s.66 (up to
 * 6 months or Tk 25,000 or both) and its note that fines are taken against a spot-fine or prosecution
 * slip (s.113). Other traffic offences are not in the corpus and are not named.
 */
function trafficLicenceWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[]
): AnswerResult {
  const checklist: ChecklistStep[] = [
    {
      id: 'step-traffic-slip',
      text: isBn
        ? 'জরিমানা হলে ট্রাফিক পুলিশের কাছে লিখিত স্পট ফাইন বা প্রসিকিউশন (মামলা) স্লিপ চান; স্লিপ ছাড়া কাউকে নগদ টাকা দেবেন না।'
        : 'If you are fined, ask the traffic officer for the written spot-fine or prosecution slip; do not hand anyone cash without that slip.',
      sourceIds: ['road-66'],
    },
    {
      id: 'step-traffic-note',
      text: isBn
        ? 'স্লিপ ছাড়া টাকা চাইলে রাস্তায় তর্ক করবেন না; কর্মকর্তার নাম, ব্যাজ নম্বর, সময় ও জায়গা লিখে রাখুন, পরে সংশ্লিষ্ট ট্রাফিক বিভাগ বা থানার ঊর্ধ্বতন কর্মকর্তার কাছে লিখিত অভিযোগ দিন।'
        : 'If money is demanded without a slip, do not argue on the road; note the officer’s name, badge number, time and place, and later make a written complaint to a senior officer of that traffic division or police station.',
      sourceIds: [],
    },
    {
      id: 'step-traffic-licence',
      text: isBn
        ? 'বিআরটিএ থেকে বৈধ ড্রাইভিং লাইসেন্স করে নিন এবং চালানোর সময় লাইসেন্স ও গাড়ির কাগজ সাথে রাখুন।'
        : 'Get a valid driving licence from BRTA, and carry the licence and vehicle papers whenever you drive.',
      sourceIds: ['road-66'],
    },
    LEGAL_AID_STEP(isBn, 'step-traffic-legal-aid'),
  ];
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'traffic_licence_fine', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation: [
      {
        text: isBn
          ? 'সড়ক পরিবহন আইন, ২০১৮-এর ধারা ৬৬ অনুযায়ী বৈধ ড্রাইভিং লাইসেন্স ছাড়া মোটরযান চালালে সর্বোচ্চ ৬ মাস কারাদণ্ড, বা ২৫,০০০ টাকা পর্যন্ত অর্থদণ্ড, বা উভয় দণ্ড হতে পারে। এটা সর্বোচ্চ সীমা, এর বেশি জরিমানা আইনে নেই।'
          : 'Under Section 66 of the Road Transport Act 2018, driving a motor vehicle without a valid licence can bring up to 6 months in prison, a fine of up to Tk 25,000, or both. That is the maximum; the law sets no higher fine.',
        sourceIds: ['road-66'],
      },
      {
        text: isBn
          ? 'ট্রাফিক পুলিশ জরিমানা নেয় ধারা ১১৩ অনুযায়ী স্পট ফাইন বা প্রসিকিউশন স্লিপের মাধ্যমে, তাই জরিমানার লিখিত প্রমাণ থাকে।'
          : 'Traffic police take fines through a spot-fine or prosecution slip under Section 113, so every fine has a written record.',
        sourceIds: ['road-66'],
      },
    ],
    limitations: [
      isBn
        ? 'এখানে শুধু লাইসেন্স ছাড়া চালানোর শাস্তি বলা হয়েছে; হেলমেট, গতিসীমা বা অন্যান্য ট্রাফিক অপরাধের ধারা এখনো MyLaws-এর ডেটাবেজে নেই।'
        : 'This covers only driving without a licence; sections for helmets, speeding and other traffic offences are not yet in the MyLaws database.',
      LIMIT_PREPARE(isBn),
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: [],
    problemSummary: {
      identifiedIssue: isBn ? 'লাইসেন্স ছাড়া চালানো: ট্রাফিক জরিমানা' : 'Driving without a licence: traffic fine',
      understanding: isBn
        ? 'ট্রাফিক পুলিশ আপনাকে লাইসেন্স ছাড়া চালানোর জন্য ধরেছে। এর জন্য আইনে সর্বোচ্চ ২৫,০০০ টাকা জরিমানা বা ৬ মাস কারাদণ্ডের বিধান আছে, তবে যেকোনো জরিমানা অবশ্যই সরকারি লিখিত স্লিপের বিপরীতে দেবেন; রসিদ ছাড়া নগদ টাকা দেবেন না।'
        : 'Traffic police stopped you for driving without a licence. This carries a maximum fine of Tk 25,000, up to 6 months in prison, or both, and you only ever pay against an official written slip, never as cash without a receipt.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn ? 'সড়ক পরিবহন আইন, ২০১৮ (ধারা ৬৬)' : 'Road Transport Act 2018 (Section 66)',
      meaning: isBn
        ? 'সড়ক পরিবহন আইন, ২০১৮-এর ধারা ৬৬ অনুযায়ী বৈধ ড্রাইভিং লাইসেন্স ছাড়া গাড়ি চালালে সর্বোচ্চ ২৫,০০০ টাকা জরিমানা বা ৬ মাস কারাদণ্ড বা উভয় দণ্ড হতে পারে। ট্রাফিক পুলিশ লিখিত স্পট ফাইন বা প্রসিকিউশন স্লিপ ছাড়া কোনো টাকা দাবি করতে পারে না; তাই সব সময় অফিসিয়াল স্লিপ দেখে জরিমানা পরিশোধ করুন।'
        : 'Under Section 66 of the Road Transport Act 2018, driving without a valid licence can bring a maximum fine of Tk 25,000, up to 6 months in prison, or both. Pay a fine only against an official written spot-fine or prosecution slip, never without a receipt.',
      userRightsAndOptions: isBn
        ? ['লিখিত জরিমানার স্লিপ চাওয়ার অধিকার।', 'আইনের সর্বোচ্চ সীমার বেশি জরিমানা নেই।', 'বিনামূল্যে সরকারি আইনি সহায়তা (১৬৬৯৯)।']
        : ['The right to a written fine slip.', 'No fine above the legal maximum.', 'Free government legal aid (16699).'],
      whatToDoNext: checklist[0].text,
    },
  };
}

/**
 * Harassing or obscene messages by phone or online: Telecommunication Act s.69 (obscene or menacing
 * messages), Cyber Protection Act 2026 s.25 (sexual harassment online) and Penal Code s.509 (words that
 * insult a woman's modesty); a GD, BTRC 100 for phone harassment, and 109 for women and children.
 */
function onlineHarassmentWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[]
): AnswerResult {
  const checklist: ChecklistStep[] = [
    {
      id: 'step-harass-evidence',
      text: isBn
        ? 'উত্তর দেবেন না, কিন্তু কিছু মুছবেন না: মেসেজ, কল লিস্ট আর প্রোফাইলের লিংক বা নম্বরসহ তারিখ-সময় দেখা যায় এমন স্ক্রিনশট রাখুন।'
        : 'Do not reply, but do not delete anything: keep screenshots of the messages, call logs and the profile link or number, with dates and times visible.',
      sourceIds: ['telecom-69'],
    },
    {
      id: 'step-harass-report',
      text: isBn
        ? 'যে অ্যাপে হয়রানি হচ্ছে (ফেসবুক, মেসেঞ্জার ইত্যাদি) সেখানে আইডিগুলো রিপোর্ট ও ব্লক করুন; নতুন আইডি খুললে সেগুলোরও স্ক্রিনশট রাখুন।'
        : 'Report and block the accounts in the app where it happens (Facebook, Messenger and so on); if new accounts appear, screenshot those too.',
      sourceIds: [],
    },
    {
      id: 'step-harass-gd',
      text: isBn
        ? 'স্ক্রিনশটসহ থানায় বা অনলাইনে (gd.police.gov.bd) বিনামূল্যে জিডি করুন; হয়রানি চলতে থাকলে বা হুমকি দিলে মামলা করা যায়।'
        : 'File a free GD at the police station or online (gd.police.gov.bd) with the screenshots; if it continues or turns into threats, you can file a case.',
      sourceIds: ['police-44-gd'],
      officeId: policeGdOffice.id,
    },
    {
      id: 'step-harass-btrc',
      text: isBn
        ? 'ফোন কল বা এসএমএসে হয়রানি হলে বিটিআরসির টোল-ফ্রি হেল্পলাইন ১০০-তে অভিযোগ করুন।'
        : 'For harassment by phone calls or SMS, complain to BTRC’s toll-free helpline 100.',
      sourceIds: ['btrc-harassment-helpline-100'],
    },
    {
      id: 'step-harass-109',
      text: isBn
        ? 'আপনি নারী বা শিশু হলে নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন ১০৯-এ ফোন করে সাহায্য নিতে পারেন।'
        : 'If you are a woman or a child, you can call the helpline 109 for help.',
      sourceIds: ['penal-509'],
      officeId: womenChildHelpline.id,
    },
  ];
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'online_harassment', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation: [
      {
        text: isBn
          ? 'বাংলাদেশ টেলিযোগাযোগ নিয়ন্ত্রণ আইনের ধারা ৬৯ অনুযায়ী টেলিযোগাযোগ মাধ্যমে অশ্লীল, ভীতিপ্রদ বা গুরুতর অপমানকর বার্তা পাঠানো অপরাধ: সর্বোচ্চ ২ বছর কারাদণ্ড, বা ১.৫ কোটি টাকা পর্যন্ত অর্থদণ্ড, বা উভয়।'
          : 'Under Section 69 of the Bangladesh Telecommunication Regulation Act, sending obscene, menacing or grossly offensive messages by telecommunication is an offence: up to 2 years in prison, a fine of up to Tk 1.5 crore, or both.',
        sourceIds: ['telecom-69'],
      },
      {
        text: isBn
          ? 'ডিজিটাল মাধ্যমে যৌন হয়রানি, বা ছবি-ভিডিও ছড়ানোর হুমকি থাকলে, সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ২৫-ও প্রযোজ্য।'
          : 'If it is sexual harassment through digital media, or there is a threat to spread photos or videos, Section 25 of the Cyber Protection Act 2026 also applies.',
        sourceIds: ['cyber-prot-25'],
      },
      {
        text: isBn
          ? 'ভুক্তভোগী নারী হলে অশালীন কথা বা ইঙ্গিতে শালীনতাহানি দণ্ডবিধির ধারা ৫০৯ অনুযায়ী অপরাধ, শাস্তি ১ বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড।'
          : 'If the victim is a woman, insulting her modesty with words or gestures is an offence under Section 509 of the Penal Code, punishable with up to 1 year in prison or a fine.',
        sourceIds: ['penal-509'],
      },
    ],
    limitations: [LIMIT_PREPARE(isBn)],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: ['gd'],
    problemSummary: {
      identifiedIssue: isBn ? 'অনলাইনে বা ফোনে হয়রানি' : 'Harassment online or by phone',
      understanding: isBn
        ? 'কেউ বারবার অশ্লীল বা বিরক্তিকর মেসেজ দিয়ে আপনাকে হয়রানি করছে। এটা আইনে অপরাধ, আর প্রমাণ রেখে জিডি দিয়ে শুরু করা যায়।'
        : 'Someone keeps harassing you with obscene or abusive messages. That is an offence, and you can start with the evidence and a GD.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn
        ? 'টেলিযোগাযোগ নিয়ন্ত্রণ আইন (ধারা ৬৯), সাইবার সুরক্ষা আইন, ২০২৬ (ধারা ২৫) ও দণ্ডবিধি (ধারা ৫০৯)'
        : 'Telecommunication Regulation Act (Section 69), Cyber Protection Act 2026 (Section 25) & Penal Code (Section 509)',
      meaning: isBn
        ? 'ফোন বা অনলাইনে অশ্লীল বা ভীতিপ্রদ মেসেজ পাঠানো টেলিযোগাযোগ আইনের ধারা ৬৯ অনুযায়ী অপরাধ। প্রমাণ রাখুন, আইডি রিপোর্ট করুন, আর স্ক্রিনশটসহ জিডি করুন।'
        : 'Sending obscene or menacing messages by phone or online is an offence under Section 69 of the Telecommunication Act. Keep the evidence, report the accounts, and file a GD with the screenshots.',
      userRightsAndOptions: isBn
        ? ['থানায় বা অনলাইনে বিনামূল্যে জিডি।', 'ফোন হয়রানিতে বিটিআরসি ১০০।', 'নারী ও শিশুর জন্য হেল্পলাইন ১০৯।']
        : ['A free GD at the station or online.', 'BTRC 100 for phone harassment.', 'Helpline 109 for women and children.'],
      whatToDoNext: checklist[0].text,
    },
  };
}

/** The husband is the one asking ("my wife wants a divorce"): the wife-side dower template does not fit. */
const HUSBAND_SPEAKER_RE = nfcRe(
  "\\b(?:my\\s+wife|my\\s+(?:ex[-\\s]?)?wife's|amar\\s+(?:bou|stri|wife)|amar\\s+bou(?:er)?)\\b|আমার\\s*(?:স্ত্রী|বউ|বৌ|বিবি)"
);
const CHILD_CUSTODY_RE = nfcRe(
  '\\b(?:custody|guardianship|who\\s+(?:keeps|gets|will\\s+keep)\\s+(?:the\\s+)?(?:child|children|kids?|son|daughter|baby)|(?:child|children|baby|son|daughter)\\s+(?:stay|live)\\s+with|bacha\\s+(?:kar|kader)\\s+kache)\\b|হেফাজত|অভিভাবকত্ব|বাচ্চা\\s*(?:কার|কাদের)\\s*কাছে|সন্তান\\s*(?:কার|কাদের)\\s*কাছে|বাচ্চাকে\\s*কে\\s*রাখবে'
);

/**
 * Divorce asked from either side, dower owed at divorce and who keeps the children. Muslim Family
 * Laws Ordinance 1961 s.7 (notice, 90 days) and s.10 (dower is a debt); Family Courts Act 2023 ss.5, 27
 * and Guardians and Wards Act 1890 s.17 (the child's welfare decides custody). It never names a share
 * or an age: those depend on facts and personal law the corpus does not hold.
 */
function divorceDowerCustodyWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[],
  query: string
): AnswerResult {
  const t = query.normalize('NFC');
  const husband = HUSBAND_SPEAKER_RE.test(t);
  const custody = CHILD_CUSTODY_RE.test(t);
  const explanation: Claim[] = [
    {
      text: isBn
        ? 'মুসলিম পারিবারিক আইন অধ্যাদেশ, ১৯৬১-এর ধারা ১০ অনুযায়ী কাবিননামায় লেখা দেনমোহর স্বামীর একটি দেনা: তাৎক্ষণিক দেনমোহর চাইলেই দিতে হয়, আর বিলম্বিত দেনমোহর বিবাহবিচ্ছেদ বা মৃত্যুতে পরিশোধযোগ্য হয়। তাই কত দিতে হবে তা ঠিক হয় কাবিননামায় লেখা অঙ্ক থেকে, যা আগে পরিশোধ হয়েছে তা বাদ দিয়ে।'
        : 'Under Section 10 of the Muslim Family Laws Ordinance 1961, the dower (mahr) written in the Nikahnama is a debt the husband owes: prompt dower is payable on demand, and deferred dower becomes payable on divorce or death. So the amount is the figure written in the Nikahnama, less whatever has already been paid.',
      sourceIds: ['mflo-10'],
    },
    {
      text: isBn
        ? 'ধারা ৭ অনুযায়ী মুখে তালাক বললেই তালাক কার্যকর হয় না: যিনি তালাক দেন তাঁকে ইউনিয়ন পরিষদ বা সিটি কর্পোরেশনের চেয়ারম্যান/মেয়রকে লিখিত নোটিশ এবং অপর পক্ষকে কপি দিতে হয়, আর নোটিশ দেওয়ার ৯০ দিন পর তালাক কার্যকর হয়।'
        : 'Under Section 7, saying "talaq" alone does not end the marriage: the person divorcing must send written notice to the Union Parishad or City Corporation chairman and a copy to the other spouse, and the divorce takes effect 90 days after the notice.',
      sourceIds: ['mflo-7'],
    },
  ];
  if (custody) {
    explanation.push({
      text: isBn
        ? 'সন্তানের হেফাজত ও অভিভাবকত্বের মামলা পারিবারিক আদালতে হয় (পারিবারিক আদালত আইন, ২০২৩, ধারা ৫ ও ২৭)। আদালত সিদ্ধান্ত নেয় সন্তানের কল্যাণ দেখে; বাবা বা মা কারও একার নিরঙ্কুশ অধিকার নেই (অভিভাবক ও প্রতিপাল্য আইন, ১৮৯০, ধারা ১৭)।'
        : 'Custody and guardianship of children are decided by the Family Court (Family Courts Act 2023, Sections 5 and 27). The court decides by the child’s welfare; neither parent has an absolute right (Guardians and Wards Act 1890, Section 17).',
      sourceIds: ['family-court-2023-5', 'family-court-2023-27', 'guardians-17'],
    });
  }
  const checklist: ChecklistStep[] = [
    {
      id: 'step-divorce-nikahnama',
      text: isBn
        ? 'কাবিননামার কপি সংগ্রহ করুন: সেখানে দেনমোহরের মোট অঙ্ক আর কতটা আগে পরিশোধ হয়েছে তা দেখুন, আর পরিশোধের রসিদ বা প্রমাণ গুছিয়ে রাখুন।'
        : 'Get a copy of the Nikahnama: check the total dower written there and how much was already paid, and keep receipts or proof of any payment.',
      sourceIds: ['mflo-10'],
    },
    {
      id: 'step-divorce-notice',
      text: isBn
        ? 'তালাক হলে ধারা ৭ অনুযায়ী চেয়ারম্যান/মেয়রকে লিখিত নোটিশ ও অপর পক্ষকে কপি পাঠানো হয়েছে কিনা নিশ্চিত করুন; নোটিশের ৯০ দিন পর তালাক কার্যকর হয়।'
        : 'If there is a divorce, make sure written notice went to the chairman or mayor and a copy to the other spouse under Section 7; it takes effect 90 days after the notice.',
      sourceIds: ['mflo-7'],
    },
    ...(custody
      ? [{
          id: 'step-divorce-custody',
          text: isBn
            ? 'সন্তান কার কাছে থাকবে তা নিয়ে একমত না হলে পারিবারিক আদালতে হেফাজতের আবেদন করা যায়; সন্তানের পড়াশোনা, স্বাস্থ্য ও দেখাশোনা কে ভালোভাবে করতে পারবেন তার প্রমাণ রাখুন।'
            : 'If you cannot agree who the children live with, either parent can apply to the Family Court for custody; keep evidence of who can best look after their schooling, health and care.',
          sourceIds: ['family-court-2023-27', 'guardians-17'],
        }]
      : []),
    {
      id: 'step-divorce-legal-aid',
      text: isBn
        ? 'পারিবারিক বিরোধে মামলার আগে জেলা লিগ্যাল এইড অফিসে মধ্যস্থতার সুযোগ আছে; বিনামূল্যে পরামর্শ ও আইনজীবীর জন্য ১৬৬৯৯-এ ফোন করুন।'
        : 'For family disputes the District Legal Aid Office offers mediation before a case; call 16699 for free advice and a lawyer.',
      sourceIds: ['legalaid-16'],
      officeId: nationalLegalAid.id,
    },
  ];
  const meaning = isBn
    ? `${husband ? 'বিবাহবিচ্ছেদ হলে স্বামীকে কাবিননামায় লেখা দেনমোহরের যতটা এখনো বাকি, তা পরিশোধ করতে হয়' : 'বিবাহবিচ্ছেদ হলে কাবিননামায় লেখা দেনমোহরের যতটা এখনো বাকি, তা স্ত্রীর পাওনা'} (মুসলিম পারিবারিক আইন অধ্যাদেশ, ধারা ১০); নির্দিষ্ট অঙ্ক কাবিননামা দেখে ঠিক হয়। তালাক কার্যকর হয় চেয়ারম্যানকে নোটিশের ৯০ দিন পর (ধারা ৭)।${custody ? ' সন্তান কার কাছে থাকবে, একমত না হলে পারিবারিক আদালত সন্তানের কল্যাণ দেখে ঠিক করে।' : ''}`
    : `${husband ? 'On divorce, the husband must pay whatever part of the dower written in the Nikahnama is still unpaid' : 'On divorce, whatever part of the dower written in the Nikahnama is still unpaid is owed to the wife'} (Muslim Family Laws Ordinance, Section 10); the exact amount comes from the Nikahnama. A divorce takes effect 90 days after notice to the chairman (Section 7).${custody ? ' If the parents cannot agree who the children live with, the Family Court decides by the child’s welfare.' : ''}`;
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: custody ? 'divorce_dower_custody' : 'divorce_dower', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation,
    limitations: [
      isBn
        ? 'এখানে মুসলিম পারিবারিক আইনের কথা বলা হয়েছে; হিন্দু, খ্রিস্টান বা বিশেষ বিবাহ আইনে বিয়ে হলে নিয়ম আলাদা। হেফাজতের চূড়ান্ত সিদ্ধান্ত আদালতের।'
        : 'This covers Muslim family law; marriages under Hindu, Christian or Special Marriage law follow other rules. The final custody decision is the court’s.',
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: [],
    problemSummary: {
      identifiedIssue: isBn
        ? custody ? 'বিবাহবিচ্ছেদ: দেনমোহর ও সন্তানের হেফাজত' : 'বিবাহবিচ্ছেদ ও দেনমোহর'
        : custody ? 'Divorce: dower and custody of the children' : 'Divorce and dower',
      understanding: isBn
        ? `বিবাহবিচ্ছেদের সময় বকেয়া দেনমোহর${custody ? ' আর সন্তান কার কাছে থাকবে' : ''} তা নিয়ে আপনি জানতে চেয়েছেন। বিচ্ছেদ হলেও স্ত্রীর অপরিশোধিত দেনমোহর তাঁর আইনগত পাওনা থাকে, যা পারিবারিক আদালতের মাধ্যমে আদায় করা যায়${custody ? '; আর সন্তানের হেফাজত আদালত ঠিক করে সন্তানের কল্যাণ বিবেচনায়।' : '।'}`
        : `You asked about unpaid dower on divorce${custody ? ' and who the children will live with' : ''}. Even after divorce, any unpaid dower remains the wife’s legal entitlement recoverable through the Family Court${custody ? ', and custody is decided by the court based on the child’s welfare.' : '.'}`,
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn
        ? 'মুসলিম পারিবারিক আইন অধ্যাদেশ, ১৯৬১ (ধারা ৭, ১০)' + (custody ? ' ও অভিভাবক ও প্রতিপাল্য আইন, ১৮৯০' : '')
        : 'Muslim Family Laws Ordinance 1961 (Sections 7, 10)' + (custody ? ' and Guardians and Wards Act 1890' : ''),
      meaning,
      userRightsAndOptions: isBn
        ? ['কাবিননামা অনুযায়ী বাকি দেনমোহরের হিসাব।', 'ধারা ৭-এর নোটিশ ছাড়া তালাক কার্যকর নয়।', ...(custody ? ['সন্তানের কল্যাণ দেখে পারিবারিক আদালতে হেফাজতের সিদ্ধান্ত।'] : []), 'জেলা লিগ্যাল এইডে মধ্যস্থতা ও বিনামূল্যে আইনজীবী (১৬৬৯৯)।']
        : ['The unpaid dower, worked out from the Nikahnama.', 'No divorce takes effect without the Section 7 notice.', ...(custody ? ['Custody decided by the Family Court on the child’s welfare.'] : []), 'Mediation and a free lawyer through District Legal Aid (16699).'],
      whatToDoNext: checklist[0].text,
    },
  };
}

/** A tenant asking for an advance or deposit back. */
const RENT_MONEY_BACK_RE = nfcRe(
  '\\b(?:advance|deposit|security|refund\\w*|return\\w*|back|ferot|jamanat|ogrim)\\b|অগ্রিম|জামানত|ফেরত|অ্যাডভান্স|এডভান্স'
);

export function isRentAdvanceQuestion(text: string): boolean {
  const t = text.normalize('NFC');
  return TENANCY_RE.test(t) && !STRONG_CONSUMER_RE.test(t) && RENT_MONEY_BACK_RE.test(t);
}

/**
 * A landlord keeping a tenant's advance: Premises Rent Control Act 1991 s.10 (no advance above one
 * month's rent) and s.14 (recovering an illegal advance), and Legal Aid Services Act 2000 s.21B
 * (house-rent disputes go to mediation at the legal aid office first).
 */
function rentAdvanceWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[]
): AnswerResult {
  const checklist: ChecklistStep[] = [
    {
      id: 'step-rent-proof',
      text: isBn
        ? 'ভাড়ার চুক্তি, অগ্রিম দেওয়ার রসিদ বা বিকাশ/ব্যাংক লেনদেনের প্রমাণ, ভাড়ার রসিদ আর বাসা ছাড়ার তারিখ গুছিয়ে রাখুন।'
        : 'Keep the rent agreement, the receipt or bKash/bank record of the advance, rent receipts and the date you moved out.',
      sourceIds: [],
    },
    {
      id: 'step-rent-demand',
      text: isBn
        ? 'বাড়িওয়ালাকে লিখিতভাবে (মেসেজ বা চিঠিতে) অগ্রিমের টাকা ফেরত চান, একটা যুক্তিসংগত সময় দিন, আর কপি রেখে দিন।'
        : 'Ask the landlord in writing (a message or letter) to return the advance by a reasonable date, and keep a copy.',
      sourceIds: [],
    },
    {
      id: 'step-rent-mediation',
      text: isBn
        ? 'টাকা না দিলে জেলা জজ আদালতের লিগ্যাল এইড অফিসে মামলা-পূর্ব মধ্যস্থতার আবেদন করুন: বাড়ি ভাড়ার বিরোধে আগে এই মধ্যস্থতা করতে হয়, আর সেখানে হওয়া আপস মানতে বাধ্য।'
        : 'If the landlord does not pay, apply for pre-case mediation at the legal aid office of the district judge court: house-rent disputes go to this mediation first, and a settlement made there is binding.',
      sourceIds: ['legalaid-21b', 'legalaid-21c'],
      officeId: nationalLegalAid.id,
    },
    {
      id: 'step-rent-court',
      text: isBn
        ? 'মধ্যস্থতা ব্যর্থ হলে তার প্রতিবেদন নিয়ে আদালতে টাকা আদায়ের মামলা করা যায়; বিনামূল্যে সরকারি আইনজীবীর জন্য ১৬৬৯৯-এ ফোন করুন।'
        : 'If mediation fails, you can sue in court to recover the money with the mediation report; call 16699 for a free government lawyer.',
      sourceIds: ['legalaid-21b'],
    },
  ];
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'rent_advance_refund', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation: [
      {
        text: isBn
          ? 'বাড়ি ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১-এর ধারা ১০ অনুযায়ী বাড়িওয়ালা এক মাসের ভাড়ার বেশি অগ্রিম, সালামি বা প্রিমিয়াম নিতে বা চাইতে পারেন না।'
          : 'Under Section 10 of the Premises Rent Control Act 1991, a landlord may not ask for or take more than one month’s rent as advance, or any premium or salami.',
        sourceIds: ['premises-rent-10'],
      },
      {
        text: isBn
          ? 'ধারা ১৪ অনুযায়ী এভাবে বেশি নেওয়া টাকা ভাড়াটিয়া ফেরত চাইতে বা ভাড়ার সাথে সমন্বয় করতে পারেন, তবে টাকা দেওয়ার ৬ মাসের মধ্যে।'
          : 'Under Section 14, a tenant can recover such excess money, or adjust it against rent, within 6 months of paying it.',
        sourceIds: ['premises-rent-14'],
      },
      {
        text: isBn
          ? 'আইনগত সহায়তা প্রদান আইন, ২০০০-এর ধারা ২১খ অনুযায়ী বাড়ি ভাড়ার বিরোধে মামলার আগে লিগ্যাল এইড অফিসে মধ্যস্থতার আবেদন করতে হয়; মধ্যস্থতা ব্যর্থ হলে তবেই মামলা।'
          : 'Under Section 21B of the Legal Aid Services Act 2000, a house-rent dispute must first go to mediation at the legal aid office; only if mediation fails can a suit be filed.',
        sourceIds: ['legalaid-21b'],
      },
    ],
    limitations: [
      isBn
        ? 'অগ্রিম যদি চুক্তি অনুযায়ী বৈধ জামানত হয়, তাহলে বকেয়া ভাড়া বা ক্ষতির হিসাব বাদ দিয়ে বাকিটা ফেরত পাওয়ার কথা; ধারা ১৪-এর ৬ মাসের সময়সীমা শুধু বেআইনি বাড়তি অগ্রিমের ক্ষেত্রে।'
        : 'If the advance was a lawful deposit under your agreement, the balance after any unpaid rent or damage should come back; the 6-month limit in Section 14 is for an illegal excess advance.',
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: [],
    problemSummary: {
      identifiedIssue: isBn ? 'বাড়িওয়ালা অগ্রিম/জামানত ফেরত দিচ্ছেন না' : 'Landlord not returning the advance',
      understanding: isBn
        ? 'বাসা ছাড়ার পরও বাড়িওয়ালা আপনার অগ্রিম বা জামানতের টাকা ফেরত দিচ্ছেন না। এক মাসের ভাড়ার বেশি অগ্রিম নেওয়া বেআইনি এবং বাড়তি টাকা ৬ মাসের মধ্যে ফেরত চাওয়া যায়; প্রথমে লিখিতভাবে টাকা চান, না দিলে জেলা লিগ্যাল এইড অফিসে বিনামূল্যে মধ্যস্থতার আবেদন করুন।'
        : 'You have moved out and the landlord is not returning your advance or deposit. Taking more than 1 month’s rent as advance is unlawful and excess advance can be claimed back within 6 months; ask in writing first, then apply for free mediation at District Legal Aid.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn ? 'বাড়ি ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১ (ধারা ১০, ১৪) ও আইনগত সহায়তা প্রদান আইন (ধারা ২১খ)' : 'Premises Rent Control Act 1991 (Sections 10, 14) and Legal Aid Services Act (Section 21B)',
      meaning: isBn
        ? 'বাড়ি ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১-এর ধারা ১০ অনুযায়ী বাড়িওয়ালা এক মাসের ভাড়ার বেশি অগ্রিম বা সালামি নিতে পারেন না। ধারা ১৪ অনুযায়ী এভাবে বেশি নেওয়া টাকা ভাড়াটিয়া ৬ মাসের মধ্যে ফেরত চাইতে বা ভাড়ার সাথে সমন্বয় করতে পারেন। এছাড়া আইনগত সহায়তা প্রদান আইন, ২০০০-এর ধারা ২১খ অনুযায়ী বাড়ি ভাড়ার বিরোধে মামলার আগে জেলা লিগ্যাল এইড অফিসে বিনামূল্যে মধ্যস্থতার আবেদন করতে হয়; মীমাংসা না হলে আদালতে মামলা করা যায়।'
        : 'Under Section 10 of the Premises Rent Control Act 1991, a landlord cannot demand or take more than one month’s rent as advance. Under Section 14, a tenant can claim back that excess advance, or adjust it against rent, within 6 months of paying it. Under Section 21B of the Legal Aid Services Act 2000, house-rent disputes must first go to free mediation at the District Legal Aid Office before a suit can be filed.',
      userRightsAndOptions: isBn
        ? ['এক মাসের বেশি অগ্রিম বেআইনি (ধারা ১০)।', 'বাড়তি টাকা ফেরত বা ভাড়ার সাথে সমন্বয় (ধারা ১৪)।', 'লিগ্যাল এইড অফিসে বিনামূল্যে মধ্যস্থতা, ব্যর্থ হলে মামলা।']
        : ['More than one month’s advance is illegal (Section 10).', 'Excess money back, or adjusted against rent (Section 14).', 'Free mediation at the legal aid office; a case if it fails.'],
      whatToDoNext: checklist[1].text,
    },
  };
}

function terminationWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode,
  isBn: boolean,
  accumulatedFacts: FactValue[]
): AnswerResult {
  const employment = accumulatedFacts.find((f) => f.fieldId === 'employment')?.value.toLowerCase();
  const otherLaw = employment === 'epz' || employment === 'public';

  const explanation: Claim[] = [
    {
      text: isBn
        ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ২৬ অনুযায়ী অসদাচরণের অভিযোগ ছাড়া মালিক চাকরির অবসান করতে চাইলে লিখিত নোটিশ দিতে হয়: স্থায়ী শ্রমিকের জন্য মাসিক মজুরিতে ১২০ দিন, অন্যদের ৬০ দিন; অস্থায়ী শ্রমিকের জন্য ৩০ বা ১৪ দিন। নোটিশ না দিলে নোটিশ মেয়াদের মজুরি দিতে হয়।'
        : 'Under Section 26 of the Bangladesh Labour Act 2006, an employer who ends a job without a misconduct charge must give written notice: for a permanent worker, 120 days if paid monthly and 60 days otherwise; for a temporary worker, 30 or 14 days. Without notice, the employer must pay wages for the notice period instead.',
      sourceIds: ['labour-26'],
    },
    {
      text: isBn
        ? 'ধারা ২৬ অনুযায়ী এভাবে চাকরি গেলে স্থায়ী শ্রমিক প্রতিটি সম্পূর্ণ বছরের চাকরির জন্য ৩০ দিনের মজুরি, অথবা প্রদেয় হলে গ্রাচ্যুইটি, যেটি বেশি, ক্ষতিপূরণ হিসেবে পাবেন।'
        : 'Under Section 26, a permanent worker whose job is ended this way is also owed 30 days\' wages for every completed year of service, or gratuity if payable, whichever is more.',
      sourceIds: ['labour-26'],
    },
    {
      text: isBn
        ? 'মালিক যদি অসদাচরণের কথা বলেন, ধারা ২৩ ও ২৪ অনুযায়ী লিখিত অভিযোগ, জবাবের জন্য অন্তত সাত দিন, শুনানি এবং তদন্তে দোষী সাব্যস্ত হওয়া ছাড়া বিনা নোটিশে বরখাস্ত করা যায় না।'
        : 'If the employer claims misconduct, Sections 23 and 24 allow dismissal without notice only after a written charge, at least seven days to reply, a hearing, and an inquiry that finds the worker guilty.',
      sourceIds: ['labour-23', 'labour-24'],
    },
    {
      text: isBn
        ? 'ধারা ৩০ অনুযায়ী যে কোনো কারণে চাকরি শেষ হলে সর্বোচ্চ ৩০ কর্মদিবসের মধ্যে সকল পাওনা পরিশোধ করতে হয়।'
        : 'Under Section 30, when a job ends for any reason, all dues must be paid within at most 30 working days.',
      sourceIds: ['labour-30'],
    },
    {
      text: isBn
        ? 'প্রতিকার চাইলে ধারা ৩৩ অনুযায়ী কারণ জানার ৩০ দিনের মধ্যে মালিকের কাছে রেজিস্ট্রি ডাকে লিখিত অভিযোগ পাঠাতে হয়। মালিক ৩০ দিনের মধ্যে সিদ্ধান্ত না দিলে বা আপনি অসন্তুষ্ট হলে পরবর্তী ৩০ দিনের মধ্যে শ্রম আদালতে অভিযোগ করা যায়; কোনো কোর্ট-ফি লাগে না।'
        : 'To seek a remedy, Section 33 requires a written complaint to the employer by registered post within 30 days of learning the cause. If the employer gives no decision within 30 days, or you are not satisfied, you can complain to the Labour Court within the next 30 days; no court fee is payable.',
      sourceIds: ['labour-33'],
    },
  ];

  const checklist: ChecklistStep[] = [
    {
      id: 'step-termination-1',
      text: isBn
        ? 'চাকরি শেষের চিঠি বা বার্তা, নিয়োগপত্র, পরিচয়পত্র এবং বেতনের প্রমাণ সংরক্ষণ করুন।'
        : 'Keep the termination letter or message, your appointment letter, ID card and proof of wages.',
      sourceIds: ['labour-5'],
      requiredDocuments: isBn ? ['নিয়োগপত্র বা কাজের প্রমাণ', 'চাকরি শেষের চিঠি বা বার্তা'] : ['Appointment letter or proof of work', 'Termination letter or message'],
    },
    {
      id: 'step-termination-2',
      text: isBn
        ? 'আপনার পাওনা হিসাব করুন: নোটিশ বা নোটিশ মেয়াদের মজুরি, স্থায়ী শ্রমিক হলে প্রতি সম্পূর্ণ বছরের জন্য ৩০ দিনের মজুরি, এবং বকেয়া মজুরি ও অন্যান্য পাওনা, যা ৩০ কর্মদিবসের মধ্যে প্রাপ্য।'
        : 'Work out what you are owed: notice or wages for the notice period, 30 days\' wages per completed year if you were a permanent worker, and any unpaid wages and other dues, which are payable within 30 working days.',
      sourceIds: ['labour-26', 'labour-30'],
    },
    {
      id: 'step-termination-3',
      text: isBn
        ? 'কারণ জানার ৩০ দিনের মধ্যে মালিকের কাছে রেজিস্ট্রি ডাকে লিখিত অভিযোগ পাঠান এবং রসিদ রাখুন।'
        : 'Within 30 days of learning the cause, send a written complaint to the employer by registered post and keep the receipt.',
      sourceIds: ['labour-33'],
      condition: isBn ? 'ধারা ৩৩-এর সময়সীমা' : 'Section 33 time limit',
    },
    {
      id: 'step-termination-4',
      text: isBn
        ? 'মালিক ৩০ দিনের মধ্যে সিদ্ধান্ত না দিলে বা আপনি অসন্তুষ্ট হলে পরবর্তী ৩০ দিনের মধ্যে শ্রম আদালতে লিখিত অভিযোগ করুন। বিনামূল্যে আইনি সহায়তার জন্য ১৬৬৯৯ নম্বরে কল করুন।'
        : 'If the employer gives no decision within 30 days, or you are not satisfied, complain in writing to the Labour Court within the next 30 days. For free legal aid, call 16699.',
      sourceIds: ['labour-33'],
      officeId: nationalLegalAid.id,
    },
    {
      id: 'step-termination-5',
      text: isBn
        ? 'পরামর্শের জন্য কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরে (DIFE) যোগাযোগ করতে পারেন।'
        : 'You can also contact the Department of Inspection for Factories and Establishments (DIFE) for advice.',
      sourceIds: [],
      officeId: difeOffice.id,
    },
  ];

  const limitations = [
    isBn
      ? 'এই তথ্য বাংলাদেশ শ্রম আইন, ২০০৬-এর আওতাধীন শ্রমিকদের জন্য। ইপিজেড কারখানা ও সরকারি চাকরিতে ভিন্ন আইন প্রযোজ্য, এবং প্রধানত প্রশাসনিক বা ব্যবস্থাপনামূলক কাজে নিয়োজিতরা এই আইনে শ্রমিক নন।'
      : 'This applies to workers covered by the Bangladesh Labour Act 2006. EPZ factories and government jobs follow other laws, and people employed mainly in administrative or managerial work are not "workers" under this Act.',
    isBn
      ? 'এটি কেবল তথ্য ও প্রস্তুতির সহায়তা; কোনো আইনজীবীর পরামর্শ বা আদালতের আদেশ নয়।'
      : 'This is information to help you prepare, not a lawyer\'s advice or a court order.',
  ];
  if (otherLaw) {
    limitations.unshift(
      isBn
        ? 'আপনি ইপিজেড বা সরকারি চাকরির কথা বলেছেন: সেখানে এই ধারাগুলো প্রযোজ্য না-ও হতে পারে।'
        : 'You mentioned an EPZ or government job: these sections may not apply there.'
    );
  }

  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      ...accumulatedFacts,
      { fieldId: 'issue_type', value: 'termination', status: 'inferred', provenance: 'intent_classification' },
    ],
    checklist,
    explanation,
    limitations,
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: ['dife'],
    groundingLevel: 'statutory',
    problemSummary: {
      identifiedIssue: isBn ? 'চাকরি থেকে অব্যাহতি: নোটিশ, ক্ষতিপূরণ ও অভিযোগ' : 'Job ended: notice, compensation and complaint',
      understanding: isBn
        ? 'হঠাৎ চাকরি হারানো বা বাদ দেওয়া খুবই কষ্টের। অসদাচরণের প্রমাণ ছাড়া মালিক আপনাকে হঠাৎ বিদায় দিতে পারেন না; আপনি নোটিশ বা নোটিশ মেয়াদের মজুরি, স্থায়ী হলে প্রতি সম্পূর্ণ বছরের জন্য ৩০ দিনের মজুরি এবং ৩০ কর্মদিবসের মধ্যে সব পাওনা দাবি করে ৩০ দিনের মধ্যে মালিককে লিখিত অভিযোগ ও পরে বিনা কোর্ট-ফিতে শ্রম আদালতে যেতে পারেন।'
        : 'Losing a job suddenly is hard to face. Without proved misconduct, your employer owes notice or notice-period pay, 30 days’ wages per completed year if permanent, and all dues within 30 working days; you can send a written complaint within 30 days and then move the Labour Court with no court fee.',
      additionalInfoNeeded: isBn
        ? ['আপনি স্থায়ী না অস্থায়ী শ্রমিক ছিলেন, এবং মজুরি মাসিক ছিল কি না', 'মালিক কোনো অসদাচরণের অভিযোগ এনেছিলেন কি না']
        : ['Whether you were a permanent or temporary worker, and paid monthly or not', 'Whether the employer accused you of misconduct'],
    },
    plainLanguageExplanation: {
      heading: isBn ? 'বাংলাদেশ শ্রম আইন ২০০৬ (ধারা ২৬, ৩০ ও ৩৩)' : 'Bangladesh Labour Act 2006 (Sections 26, 30 and 33)',
      meaning: isBn
        ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ২৬ অনুযায়ী অসদাচরণের অভিযোগ ছাড়া মালিক চাকরি শেষ করতে চাইলে লিখিত নোটিশ বা নোটিশ মেয়াদের মজুরি দিতে হয়, এবং স্থায়ী শ্রমিক প্রতি সম্পূর্ণ বছরের চাকরির জন্য ৩০ দিনের মজুরি বা গ্রাচ্যুইটি (যেটি বেশি) ক্ষতিপূরণ পান। অসদাচরণের অভিযোগ তুললে ধারা ২৩ ও ২৪ অনুযায়ী লিখিত অভিযোগ, জবাবের সুযোগ ও তদন্ত ছাড়া বরখাস্ত করা যায় না। ধারা ৩০ অনুযায়ী সব পাওনা ৩০ কর্মদিবসের মধ্যে দিতে হয়, আর প্রতিকার চাইলে ধারা ৩৩ অনুযায়ী কারণ জানার ৩০ দিনের মধ্যে মালিককে লিখিত অভিযোগ ও পরে শ্রম আদালতে বিনা কোর্ট-ফিতে মামলা করা যায়।'
        : 'Under Section 26 of the Bangladesh Labour Act 2006, an employer ending a job without a misconduct charge must give written notice or notice-period wages, and a permanent worker is owed 30 days’ wages per completed year of service or gratuity, whichever is more. If misconduct is alleged, Sections 23 and 24 require a written charge, at least 7 days to reply, a hearing, and an inquiry finding guilt before dismissal. Under Section 30 all dues must be paid within 30 working days, and under Section 33 you can send a written complaint to the employer within 30 days and then move the Labour Court with no court fee.',
      userRightsAndOptions: isBn
        ? ['নোটিশ বা নোটিশ মেয়াদের মজুরি পাওয়ার অধিকার।', 'স্থায়ী শ্রমিক হলে চাকরির বছর অনুযায়ী ক্ষতিপূরণ।', 'মালিকের কাছে, তারপর শ্রম আদালতে অভিযোগ করার সুযোগ।']
        : ['Notice, or wages for the notice period.', 'Compensation for each completed year if you were a permanent worker.', 'A complaint to the employer, then to the Labour Court.'],
      whatToDoNext: isBn
        ? 'আগে কাগজপত্র গুছিয়ে নিন, তারপর ৩০ দিনের সময়সীমার মধ্যে মালিকের কাছে লিখিত অভিযোগ পাঠান।'
        : 'First gather your papers, then send the written complaint to your employer within the 30-day limit.',
    },
  };
}

export function createLegalWorkflow(
  request: AnswerRequest,
  mode: ExecutionMode = 'online',
  candidateProvisions: Provision[] = []
): AnswerResult {
  // Immediate danger comes before any legal explanation, whatever branch answers the question.
  return withEmergencyStep(
    oneQuestionAtMost(createLegalWorkflowCore(request, mode, candidateProvisions)),
    request.originalMessage,
    request.language === 'bn' ? 'bn' : 'en'
  );
}

/** A clarifying reply asks one question (the first, most important one), never a form of several. */
export function oneQuestionAtMost(result: AnswerResult): AnswerResult {
  if (result.clarificationQuestions && result.clarificationQuestions.length > 1) {
    result.clarificationQuestions = result.clarificationQuestions.slice(0, 1);
  }
  if (result.questions && result.questions.length > 1) result.questions = result.questions.slice(0, 1);
  if (result.problemSummary?.additionalInfoNeeded && result.problemSummary.additionalInfoNeeded.length > 1) {
    result.problemSummary.additionalInfoNeeded = result.problemSummary.additionalInfoNeeded.slice(0, 1);
  }
  return result;
}

/** Everyday problems that stay Bangladeshi matters when the other person is in another country. */
const ABROAD_OK = new Set(['overseas_broker', 'husband_absent', 'maintenance', 'second_wife', 'dower', 'talaq_procedure', 'wife_divorce', 'sister_share',
  'bank_money', 'wrong_number', 'scam', 'online_shop', 'fb_hacked', 'fake_id', 'phone_abuse', 'phone_threat']);

function createLegalWorkflowCore(
  request: AnswerRequest,
  mode: ExecutionMode = 'online',
  candidateProvisions: Provision[] = []
): AnswerResult {
  const { originalMessage, language, conversationHistory = [] } = request;
  const isBn = language === 'bn';

  // Build accumulated context from history if this is a follow-up or answer to a clarification question
  const hasHistory = Array.isArray(conversationHistory) && conversationHistory.length > 0;
  const previousUserMessages = hasHistory
    ? conversationHistory
        .filter((m) => m.role === 'user')
        .map((m) => m.content)
        .join(' ')
    : '';
  const effectiveQuery = previousUserMessages
    ? `${previousUserMessages} ${originalMessage}`.trim()
    : originalMessage.trim();

  // A timeline word ("গতকাল", "today") is kept as the citizen said it. No legal conclusion is added: whether a
  // limitation period applies depends on the law of the case, which the answer cites separately.
  const isYesterday = /(?<![\p{L}\p{M}])(?:গতকাল|yesterday)(?![\p{L}\p{M}])/iu.test(originalMessage.normalize('NFC'));
  const isToday = /(?<![\p{L}\p{M}])(?:আজকে|আজ|today)(?![\p{L}\p{M}])/iu.test(originalMessage.normalize('NFC'));
  const accumulatedFacts = [...(request.facts || [])];
  if (isYesterday && !accumulatedFacts.some(f => f.fieldId === 'occurrence_date')) {
    accumulatedFacts.push({
      fieldId: 'occurrence_date',
      value: isBn ? 'গতকাল' : 'Yesterday',
      status: 'user_reported',
      provenance: 'user_input'
    });
  } else if (isToday && !accumulatedFacts.some(f => f.fieldId === 'occurrence_date')) {
    accumulatedFacts.push({
      fieldId: 'occurrence_date',
      value: isBn ? 'আজ' : 'Today',
      status: 'user_reported',
      provenance: 'user_input'
    });
  }

  // 0. Greeting & Salutation Intent Handling
  if (isGreetingQuery(originalMessage)) {
    const greetingRes = generateGreetingResponse(language, originalMessage);
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: accumulatedFacts,
      checklist: [],
      explanation: [],
      limitations: [],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      isFollowUp: true,
      isGreeting: true,
      followUpResponse: greetingRes,
      problemSummary: {
        identifiedIssue: isBn ? 'স্বাগতম ও পরিচিতি' : 'Welcome & Introduction',
        understanding: greetingRes.directAnswer,
      },
    };
  }

  // 0.5 Capability, About & Service Overview Handling
  if (isCapabilityQuery(originalMessage)) {
    const capRes = generateCapabilityResponse(language);
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: accumulatedFacts,
      checklist: [],
      explanation: [],
      limitations: [],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      isFollowUp: true,
      isCapability: true,
      followUpResponse: capRes,
      problemSummary: {
        identifiedIssue: isBn ? 'MyLaws-এর সেবাসমূহ ও সক্ষমতা' : 'MyLaws Capabilities & Services',
        understanding: capRes.directAnswer,
      },
    };
  }

  // 0.6 General / Casual Out-of-Scope Handling
  if (isSmallTalk(originalMessage)) {
    const generalRes = generateGeneralConversationalResponse(originalMessage, language);
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: accumulatedFacts,
      checklist: [],
      explanation: [],
      limitations: [],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      isFollowUp: true,
      isOutOfScope: true,
      followUpResponse: generalRes,
      problemSummary: {
        identifiedIssue: isBn ? 'সাধারণ আলোচনা ও আইনি সেবা সংযোগ' : 'General Conversation & Legal Guidance',
        understanding: generalRes.directAnswer,
      },
    };
  }

  // "US"/"UK" only in capitals: "not telling us where he is" is not about America (audit 2026-12-21).
  const foreignMention =
    /\b(india|kolkata|delhi|mumbai|pakistan|london|dubai|usa|california|singapore|america|canada|foreign|international)\b|ভারত|কলকাতা|দিল্লি|আমেরিকা|বিদেশ/i.test(originalMessage) ||
    /\b(?:US|UK|U\.S\.|U\.K\.)\b/.test(originalMessage);

  // Another country's law asked about from Bangladesh ("a US tax return", "UK visa") is still foreign law.
  const asksForeignLaw =
    /\b(?:US|UK|U\.S\.|U\.K\.)\s+(?:tax|taxes|visa|law|laws|court|citizenship|immigration|green\s*card|passport|IRS)\b/.test(originalMessage) ||
    /\b(?:american|british|indian|canadian|australian|usa|uk)\s+(?:tax|taxes|visa|law|laws|court|citizenship|immigration|green\s*card|passport)\b|\b(?:IRS|green\s*card)\b/i.test(originalMessage);

  // 0.65 The problems people bring most often each have a written answer (everydayContent.ts). The current message
  // decides first; earlier turns only when this message is a follow-up that names no problem itself. A question
  // about a named section, or about another country's law, is never one of these.
  // Something that happened abroad stays outside, except a family or broker problem whose person is abroad.
  const everydayFor = (text: string) => {
    const match = matchEveryday(text, hasHistory);
    return match && foreignMention && !('id' in match && ABROAD_OK.has(match.id)) ? null : match;
  };
  const everydayAllowed = !asksForeignLaw && !parseSectionRequest(originalMessage);
  const everyday = everydayAllowed ? everydayFor(originalMessage) || (hasHistory ? everydayFor(effectiveQuery) : null) : null;
  if (everyday && 'id' in everyday) {
    return everydayWorkflow(everyday.id, request, mode, isBn, accumulatedFacts, SOURCE_VERSION);
  }
  const hint = everyday && 'hint' in everyday ? everyday.hint : null;

  // 0.7 Vague / Ambiguous Legal Inquiries requiring factual clarification (only for initial turn without history)
  if (!hasHistory && isAmbiguousOrVagueQuery(originalMessage) && accumulatedFacts.length === 0) {
    // One caring question with its reason; nothing is assumed about what happened.
    const ask = isBn
      ? 'কী হয়েছে, এক-দুই লাইনে বলবেন? যেমন বেতন, জমি, কেনাকাটা, অনলাইন হয়রানি, মারধর বা পরিবারের কোনো বিষয়।'
      : 'Could you tell me in a line or two what happened? For example pay, land, something you bought, online harassment, violence, or a family matter.';
    const why = isBn
      ? 'এটা জানলে কোন আইন খাটে আর কোথায় যাবেন, ঠিক বলতে পারব।'
      : 'Then I can tell you which law applies and exactly where to go.';
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'clarifying',
      followUpQuestion: ask,
      questions: [ask],
      clarificationQuestions: [
        {
          id: 'clarify-dispute-nature',
          fieldId: 'dispute_nature',
          question: {
            bn: 'কী হয়েছে, এক-দুই লাইনে বলবেন? যেমন বেতন, জমি, কেনাকাটা, অনলাইন হয়রানি, মারধর বা পরিবারের কোনো বিষয়।',
            en: 'Could you tell me in a line or two what happened? For example pay, land, something you bought, online harassment, violence, or a family matter.',
          },
          importance: {
            bn: 'এটা জানলে কোন আইন খাটে আর কোথায় যাবেন, ঠিক বলতে পারব।',
            en: 'Then I can tell you which law applies and exactly where to go.',
          },
        },
      ],
      userFacts: [
        {
          fieldId: 'query',
          value: originalMessage,
          status: 'user_reported',
          provenance: 'user_input',
        },
      ],
      checklist: [],
      explanation: [],
      limitations: [],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      problemSummary: {
        identifiedIssue: isBn ? 'একটু জানতে চাই' : 'One quick question',
        understanding: isBn
          ? 'আপনি সাহায্য চাইছেন, আমি পাশে আছি।'
          : 'You are looking for help, and I am here to help.',
      },
    };
  }

  // 1. Accurate Negation & Contradiction Detection
  const hasPaymentNegation =
    /(not|haven't|havent|hasn't|never|didn't|did\s+not|wasn't|was\s+not)\s+(been\s+)?paid\s+in\s+full/i.test(originalMessage) ||
    /পাই\s*নাই|পাইনি|দেয়\s*নাই|দেয়নি|দেয়নাই/u.test(originalMessage) ||
    /\b(deynai|painai|paisi\s*na)\b/i.test(originalMessage);

  const paidInFull =
    !hasPaymentNegation &&
    (/paid in full|no unpaid wages remain|পুরো বেতন পেয়েছি|সব বেতন পেয়েছি|পুরো বেতন পেয়েছি/i.test(originalMessage) ||
      /\b(shob beton paisi|puro beton paisi)\b/i.test(originalMessage));

  if (paidInFull) {
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'unsupported',
      questions: [],
      userFacts: [
        {
          fieldId: 'condition',
          value: 'Full payment reported',
          status: 'user_reported',
          provenance: 'user_input',
        },
      ],
      checklist: [],
      explanation: [
        {
          text: isBn
            ? 'আপনার বর্ণনানুযায়ী পুরো মজুরি পরিশোধ করা হয়েছে। কোনো বকেয়া বা বিরোধ না থাকলে শ্রম আইনের বকেয়া মজুরি আদায়ের বিধান প্রযোজ্য নয়।'
            : 'According to your description, all wages have been paid in full. When no arrears exist, statutory wage-recovery provisions are inapplicable.',
          sourceIds: [],
        },
      ],
      limitations: [
        isBn
          ? 'বিরোধ বা আইনি ভিত্তি ছাড়া কোনো আইনি পদক্ষেপ গ্রহণ করা যায় না।'
          : 'Legal claims cannot be initiated without an active dispute or unpaid entitlement.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
    };
  }

  // 2. Scoped Foreign Jurisdiction Detection
  const mentionsBangladeshLoc =
    /\b(dhaka|chittagong|ctg|gazipur|narayanganj|sylhet|khulna|rajshahi|barishal|rangpur|cumilla|savar|mirpur|motijheel|uttara|bangladesh|bd)\b/i.test(originalMessage) ||
    /ঢাকা|চট্টগ্রাম|গাজীপুর|নারায়ণগঞ্জ|সিলেট|খুলনা|রাজশাহী|বরিশাল|রংপুর|কুমিল্লা|সাভার|মিরপুর|মতিঝিল|উত্তরা|বাংলাদেশ/u.test(originalMessage);

  const mentionsTradeContext =
    /\b(import|export|from|supplier|goods|products?|raw\s+materials?)\b/i.test(originalMessage) ||
    /আমদানি|রপ্তানি|সাপ্লায়ার|পণ্য|মাল|কিনি|বিক্রি/u.test(originalMessage);

  const isExplicitForeignWorkplace =
    /\b(worked\s+in|working\s+in|company\s+in|office\s+in|employed\s+in|job\s+in)\s+(india|kolkata|delhi|mumbai|pakistan|london|dubai|usa|the\s+us|the\s+uk|california|singapore|america|canada)\b/i.test(originalMessage) ||
    /(ভারতে|কলকাতায়|দিল্লিতে|পাকিস্তানে|লন্ডনে|দুবাইয়ে|আমেরিকায়)\s*(চাকরি|কাজ|কর্মস্থল)/u.test(originalMessage);

  const isAdmiraltyOrMaritime =
    /\b(admiralty|maritime|vessel|collision|collided|container\s+vessel|high\s+seas|international\s+waters)\b/i.test(originalMessage);

  const outside =
    isExplicitForeignWorkplace || isAdmiraltyOrMaritime || asksForeignLaw || (foreignMention && !mentionsBangladeshLoc && !mentionsTradeContext);

  if (outside) {
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'unsupported',
      isOutOfScope: true,
      disclaimer: isBn
        ? 'এই বিষয়টি বাংলাদেশের সাধারণ আইন ও ফোরামের আঞ্চলিক এখতিয়ারের বহির্ভূত বা বিশেষ আন্তর্জাতিক/অ্যাডমিরালটি আদালতের অধীন।'
        : 'This matter falls outside territorial municipal jurisdiction or is governed by specialized maritime admiralty jurisdiction.',
      questions: [],
      userFacts: [
        {
          fieldId: 'jurisdiction',
          value: isAdmiraltyOrMaritime ? 'Admiralty / International Waters' : 'Outside Bangladesh',
          status: 'user_reported',
          provenance: 'user_input',
        },
      ],
      checklist: [],
      explanation: [
        {
          text: isBn
            ? isAdmiraltyOrMaritime
              ? 'আন্তর্জাতিক জলসীমায় সংঘর্ষ বা জাহাজের বিরোধ বাংলাদেশের প্রচলিত দেওয়ানি ফোরামের এখতিয়ারাধীন নয়। এ জাতীয় বিরোধ হাইকোর্ট বিভাগের অ্যাডমিরালটি বেঞ্চ (Admiralty Court Act 2000) অথবা আন্তর্জাতিক ট্রাইব্যুনাল দ্বারা নিষ্পত্তিযোগ্য।'
              : 'MyLaws শুধুমাত্র বাংলাদেশের ভৌগোলিক এলাকার মধ্যে সংঘটিত ঘটনার জন্য প্রযোজ্য আইনের তথ্য প্রদান করে। বিদেশের কর্মস্থল বা ঘটনার ক্ষেত্রে সংশ্লিষ্ট দেশের আইন প্রযোজ্য।'
            : isAdmiraltyOrMaritime
              ? 'Vessel collisions in international waters fall under specialized admiralty law (The Admiralty Court Act, 2000) and the original jurisdiction of the High Court Division, requiring licensed admiralty counsel.'
              : 'MyLaws only covers Bangladesh legal information. For incidents occurring outside Bangladesh, foreign jurisdictions apply.',
          sourceIds: [],
        },
      ],
      limitations: [
        isBn
          ? 'এই সিস্টেমে শুধুমাত্র বাংলাদেশের ভেরিফাইড আইন ও বিধির প্রামাণ্য বিধান অন্তর্ভুক্ত রয়েছে।'
          : 'This system is restricted to verified Bangladesh statutory instruments.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
    };
  }

  // An exact section the verified corpus does not hold: say so, and point to the official text,
  // rather than answer about whatever nearby section retrieval found.
  const missingSection = missingSectionRequest(originalMessage);
  if (missingSection) {
    const label = missingSection.kind === 'article'
      ? (isBn ? `অনুচ্ছেদ ${missingSection.section}` : `Article ${missingSection.section}`)
      : (isBn ? `ধারা ${missingSection.section}` : `Section ${missingSection.section}`);
    const actName = isBn ? missingSection.actName.bn : missingSection.actName.en;
    const text = isBn
      ? `${actName}-এর ${label} আমাদের যাচাই-করা আইনের তালিকায় নেই। এমন ধারা হয়তো নেই, অথবা আমরা এখনো যোগ করিনি; তাই এর বিষয়ে আমরা কিছু বলতে পারছি না। পুরো আইনের সরকারি পাঠ bdlaws.minlaw.gov.bd-তে দেখুন, অথবা আপনার সমস্যাটা নিজের ভাষায় লিখুন, আমরা প্রযোজ্য ধারা খুঁজে দেব।`
      : `${label} of the ${actName} is not in our list of checked law sections. The section may not exist, or we have not added it yet, so we cannot say what it provides. Read the full official text on bdlaws.minlaw.gov.bd, or describe your situation in your own words and we will find the sections that apply.`;
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'unsupported',
      groundingLevel: 'general_guidance',
      questions: [],
      userFacts: accumulatedFacts,
      checklist: [],
      explanation: [{ text, sourceIds: [] }],
      limitations: [
        isBn
          ? 'MyLaws বাংলাদেশের নির্বাচিত আইনের নির্বাচিত ধারা যাচাই করে রাখে, সব আইনের সব ধারা নয়।'
          : 'MyLaws holds selected, checked sections of selected Bangladesh laws, not every section of every law.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      relevantProvisions: [],
      problemSummary: {
        identifiedIssue: isBn ? `${label} পাওয়া যায়নি` : `${label} not found`,
        understanding: text,
        additionalInfoNeeded: [],
      },
    };
  }

  // Detect specific topics
  const hasWorkFacts = accumulatedFacts.some((f) => f.fieldId === 'employment' || f.fieldId === 'workplace');
  const isWork = hint === 'wages' || hint === 'termination' || isWorkQuestion(effectiveQuery) || hasWorkFacts;
  const isConsumer = isConsumerQuestion(effectiveQuery);

  const isLegalAid =
    /\b(legal\s*aid|16699|panel\s*lawyer|free\s*lawyer|government\s*lawyer|indigent|public\s*defender)\b/i.test(effectiveQuery) ||
    /লিগ্যাল\s*এইড|১৬৬৯৯|আইনগত\s*সহায়তা|আইনি\s*সহায়তা|বিনামূল্যে\s*(?:সরকারি\s*)?আইনজীবী|প্যানেল\s*আইনজীবী|অসচ্ছল|টাকার\s*অভাবে\s*আইনজীবী|সরকারি\s*আইনজীবী/u.test(effectiveQuery) ||
    candidateProvisions.some((p) => p.id?.startsWith('legalaid-') && !/\b(arrest|without\s+warrant|lockup|24\s+hours|48\s+hours)\b/i.test(effectiveQuery) && !/গ্রেফতার|গ্রেপ্তার|ওয়ারেন্ট|পরোয়ানা|লকআপ|২৪ ঘণ্টা|৪৮ ঘণ্টা/u.test(effectiveQuery));

  const isRights =
    !isLegalAid &&
    (hint === 'arrest' || /\b(arrest\w*|without\s+warrant|lockup|24\s+hours|48\s+hours|magistrate|remand|bail|habeas|illegal\s+detention|detained|in\s+police\s+custody)\b/i.test(effectiveQuery) ||
    /গ্রেফতার|গ্রেপ্তার|ওয়ারেন্ট|পরোয়ানা|ওয়ারেন্ট ছাড়া|পরোয়ানা ছাড়া|লকআপ|২৪ ঘণ্টা|৪৮ ঘণ্টা|ম্যাজিস্ট্রেট|রিমান্ড|জামিন|হেবিয়াস করপাস|আটক|হাজত/u.test(effectiveQuery) ||
    candidateProvisions.some((p) => (p.id === 'const-33-arrest' || p.id === 'crpc-61' || p.id === 'crpc-46a' || p.id === 'crpc-54' || p.id === 'crpc-167a') && !/\b(jomi|land|baba|mara|property|khotian|mutation)\b/i.test(effectiveQuery) && !/জমি|বাবা|মারা|সম্পত্তি|খতিয়ান|নামজারি/u.test(effectiveQuery)));

  // Violence or a dowry demand in the family gets its own answer (protection order, 999), never the
  // dower template. Only the citizen's words decide this, not a retrieval hit.
  const isFamilyViolence =
    !isLegalAid && (hint === 'family_violence' || isDomesticViolenceText(effectiveQuery) || DOWRY_RE.test(effectiveQuery.normalize('NFC')));

  // The dower/maintenance/divorce template applies only when the citizen raises one of those matters
  // (or names a spouse), not because a family provision was retrieved for "I want to file a complaint".
  const isFamily =
    !isLegalAid && !isRights && !isFamilyViolence && DOWER_MAINTENANCE_RE.test(effectiveQuery.normalize('NFC'));

  // Land templates apply only when the citizen raises a land matter (a possession dispute,
  // inheritance/mutation or soil cutting). A retrieval hit alone, e.g. an easement section for
  // "my neighbour hit me", must not put them into a land template that assumes an eviction.
  const isInheritanceMutationQuery = INHERITANCE_MUTATION_RE.test(effectiveQuery);
  const isSoilCuttingQuery = SOIL_CUTTING_RE.test(effectiveQuery);
  const isPossessionDisputeQuery = POSSESSION_DISPUTE_RE.test(effectiveQuery);
  const isLand =
    !isLegalAid && !isRights && !isFamily &&
    (isInheritanceMutationQuery || isSoilCuttingQuery || isPossessionDisputeQuery);

  const isDigital =
    !isLegalAid && !isRights && !isFamily && !isLand &&
    (/\b(?:hack(?:ed|ing)?\s+(?:(?:my|our|his|her|the)\s+)?(?:account|id|page|profile|facebook|fb|phone|email|gmail|whatsapp|imo|instagram)|(?:account|id|page|profile|facebook|fb|email|gmail|whatsapp|imo|instagram)\s+(?:was|got|has\s+been|is|been)\s+hack(?:ed)?)\b/i.test(effectiveQuery) ||
    /\b(cyber|hack|fb|facebook|viral|intimate|blackmail\w*|sextort\w*|phishing|whatsapp|leak(?:ed|ing)?\s+(?:(?:my|our|his|her|their)\s+)?(?:private\s+)?(?:photos?|pictures?|pics?|videos?|chats?|messages?|nudes?)|nude\w*|pornography|private\s+(?:photos?|pictures?|videos?|chobi))\b/i.test(effectiveQuery) ||
      /সাইবার|হ্যাক|ফেসবুক|ইন্টারনেট|ভাইরাল|ব্ল্যাকমেইল|পর্নোগ্রাফি|নগ্ন ছবি|অন্তরঙ্গ|ডিজিটাল প্রতারণা/u.test(effectiveQuery) ||
      candidateProvisions.some((p) => (p.category === 'digital' || p.categories?.includes('digital')) && (p.actId?.includes('cyber') || p.actId?.includes('ict') || p.actId?.includes('pornography')))) &&
    // The digital template is about blackmail with private images. A cyber law in the search results is not
    // enough (audit 2026-12-21: a bKash OTP scam got "intimate photo blackmail"); other online problems
    // are answered from the sections found.
    CYBER_BLACKMAIL_RE.test(effectiveQuery.normalize('NFC')) || (hint === 'blackmail' && !isLegalAid && !isRights);

  const isGd = !isLegalAid && !isRights && !isDigital && !isLand && !isFamily && isGdQuestion(effectiveQuery);

  // -------------------------------------------------------------
  // DOMAIN 1: WORKPLACE & UNPAID WAGES
  // -------------------------------------------------------------
  if (isFamilyViolence) {
    return familyViolenceWorkflow(request, mode, isBn, accumulatedFacts, effectiveQuery);
  }

  const hintedHarassment = hint === 'office_harassment' ? 'workplace' : hint === 'street_harassment' ? 'street' : null;
  const harassmentRaw = !isLegalAid ? hintedHarassment || harassmentKind(effectiveQuery) : null;
  const harassment = harassmentRaw === 'abduction' && POLICE_TOOK_RE.test(effectiveQuery.normalize('NFC')) ? null : harassmentRaw;
  if (harassment) {
    return harassmentAbductionWorkflow(request, mode, isBn, accumulatedFacts, harassment);
  }

  // An accident at work is a compensation question (Labour Act ss.150-151A), not unpaid wages.
  if (!isLegalAid && isWorkInjuryQuestion(effectiveQuery) && (isWork || WORKPLACE_RE.test(effectiveQuery.normalize('NFC')))) {
    return workplaceInjuryWorkflow(request, mode, isBn, accumulatedFacts);
  }

  if (isWork) {
    // A job that was ended is a different question from unpaid wages (Labour Act ss.23-33).
    if (hint === 'termination' || isTerminationQuestion(effectiveQuery)) {
      return terminationWorkflow(request, mode, isBn, accumulatedFacts);
    }
    const workplaceFact = accumulatedFacts.find((f) => f.fieldId === 'workplace' && f.value.trim().length > 0);
    const employmentFact = accumulatedFacts.find(
      (f) => f.fieldId === 'employment' && ['private', 'epz', 'public'].includes(f.value.toLowerCase())
    );

    const hasWorkplace = Boolean(workplaceFact);
    const hasEmployment = Boolean(employmentFact);

    // The one fact that changes the answer: a private, EPZ or government job (different laws and offices).
    // Said in the citizen's own words: pay withheld (then the reply can say so), otherwise stay neutral.
    const unpaidSaid = UNPAID_SAID_RE.test(effectiveQuery.normalize('NFC'));
    if (!hasEmployment) {
      const clarificationQuestions: ClarificationQuestion[] = [];
      const questions: string[] = [];

      if (!hasEmployment) {
        const qText = isBn
          ? 'চাকরিটা কি বেসরকারি প্রতিষ্ঠানে, ইপিজেডে (EPZ), নাকি সরকারি অফিসে? এটা জানলে কোন আইন খাটে আর কোথায় অভিযোগ করবেন, ঠিক বলতে পারব।'
          : 'Was the job at a private business, in an EPZ, or in government service? Knowing this tells me which law applies and where you can complain.';
        questions.push(qText);
        clarificationQuestions.push({
          id: 'clarify-employment',
          fieldId: 'employment',
          question: {
            bn: 'চাকরিটা কি বেসরকারি প্রতিষ্ঠানে, ইপিজেডে (EPZ), নাকি সরকারি অফিসে?',
            en: 'Was the job at a private business, in an EPZ, or in government service?',
          },
          importance: {
            bn: 'এটা জানলে কোন আইন খাটে আর কোথায় অভিযোগ করবেন, ঠিক বলতে পারব: বেসরকারি চাকরিতে শ্রম আইন, ইপিজেড আর সরকারি চাকরিতে আলাদা নিয়ম।',
            en: 'This tells me which law applies and where you can complain: the Labour Act covers private jobs; EPZ and government jobs follow other rules.',
          },
          answerType: 'choice',
          options: [
            { label: { bn: 'বেসরকারি প্রতিষ্ঠান / কারখানা / দোকান', en: 'Private enterprise / shop / factory' }, value: 'private' },
            { label: { bn: 'ইপিজেড (EPZ) এলাকার কারখানা', en: 'Export Processing Zone (EPZ)' }, value: 'epz' },
            { label: { bn: 'সরকারি / স্বায়ত্তশাসিত প্রতিষ্ঠান', en: 'Government service' }, value: 'public' },
          ],
        });
      }

      const mentionsHolidayOrHours =
        /সাপ্তাহিক ছুটি|ছুটি|day off|weekly holiday|overtime|ওভারটাইম|১২ ঘণ্টা/i.test(originalMessage);

      const safeChecklist: ChecklistStep[] = [];

      if (mentionsHolidayOrHours) {
        safeChecklist.push({
          id: 'step-wage-holiday',
          text: isBn
            ? 'শ্রম আইন ২০০৬-এর ১০৩ ধারা অনুযায়ী কারখানায় সপ্তাহে ১ দিন এবং দোকান ও প্রতিষ্ঠানে সপ্তাহে দেড় দিন (১.৫ দিন) অবৈতনিক নয় বরং পূর্ণ মজুরিসহ সাপ্তাহিক ছুটি শ্রমিকের সংবিধিবদ্ধ অধিকার।'
            : 'Under Section 103 of the Labour Act 2006, workers are entitled to 1 full weekly holiday in factories, and 1.5 consecutive days in shops and commercial establishments with full wages.',
          sourceIds: ['labour-103'],
          condition: isBn ? 'ধারা ১০৩ সাপ্তাহিক ছুটি' : 'Section 103 weekly holiday entitlement',
        });
      }

      safeChecklist.push(
        {
          id: 'step-wage-preserve-1',
          text: isBn
            ? 'নিয়োগ সংক্রান্ত নথিপত্র এবং পরিচয়পত্র (ID card), উপস্থিতি রেকর্ড বা পে-স্লিপ আলাদা করুন।'
            : 'Safeguard your employment records, photo ID, attendance card, or payslips.',
          sourceIds: ['labour-5'],
          condition: isBn ? 'আপনার হেফাজতে থাকা বৈধ নথির কপি রাখুন' : 'Retain records already lawfully in your custody',
          requiredDocuments: isBn ? ['নিয়োগপত্র বা কাজের প্রমাণ', 'বকেয়া হিসাব'] : ['Appointment letter or proof of work', 'Wage calculation'],
        },
        {
          id: 'step-wage-preserve-2',
          text: isBn
            ? 'আইন অনুযায়ী মজুরি পরিশোধের সময়সীমা পার হয়েছে কি না নিশ্চিত হোন (মজুরিকাল শেষের ৭ কর্মদিবস; চাকরি শেষ হলে অবসানের তারিখ থেকে ৩০ কর্মদিবস)।'
            : 'Confirm whether the statutory payment deadline has lapsed (7 working days after the wage period ends; 30 working days after the job ends).',
          sourceIds: ['labour-123'],
          condition: isBn ? 'ধারা ১২৩ এর সময়সীমা প্রযোজ্য' : 'Statutory time limits under Section 123 apply',
        },
        {
          id: 'step-wage-preserve-3',
          text: isBn
            ? 'কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর (DIFE) অথবা জাতীয় আইনি সহায়তা হেল্পলাইনে (১৬৬৯৯) যোগাযোগ করে আপনার এলাকার এখতিয়ার যাচাই করুন।'
            : 'Contact the DIFE inspectorate or National Legal Aid (16699) to verify regional jurisdiction.',
          sourceIds: ['labour-124a'],
          officeId: difeOffice.id,
        }
      );

      const safeExplanation: Claim[] = [];
      if (mentionsHolidayOrHours) {
        safeExplanation.push({
          text: isBn
            ? 'বাংলাদেশ শ্রম আইন ২০০৬-এর ১০৩ ধারা অনুযায়ী শ্রমিককে প্রতি সপ্তাহে সাপ্তাহিক ছুটি প্রদান বাধ্যতামূলক (কারখানায় ১ দিন, দোকানে ১.৫ দিন)। এছাড়া ১২১ ধারা অনুযায়ী মালিক সময়মতো মজুরি প্রদানে সরাসরি দায়ী এবং ১২২ ধারা অনুযায়ী মজুরির মেয়াদ ১ মাসের বেশি হতে পারে না।'
            : 'Under Section 103 of the Labour Act 2006, mandatory weekly holidays (1 day for factories, 1.5 days for shops) must be granted with wages. Under Section 121, employers bear direct responsibility for wages, and Section 122 restricts wage periods to at most one month.',
          sourceIds: ['labour-103', 'labour-121', 'labour-122'],
        });
      }

      safeExplanation.push(
        {
          text: isBn
            ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ১২৩ অনুযায়ী নিয়মিত মজুরি মজুরিকাল শেষ হওয়ার পরবর্তী ৭ কার্যদিবসের মধ্যে পরিশোধ বাধ্যতামূলক।'
            : 'Under Section 123 of the Bangladesh Labour Act 2006, wages must be paid within 7 working days following the end of the wage period.',
          sourceIds: ['labour-123'],
        },
        {
          text: isBn
            ? 'বকেয়া বা কর্তিত মজুরির জন্য ধারা ১২৪ক অনুযায়ী শ্রম পরিদর্শকের নিকট আপসের আবেদন করা যায়, অথবা ধারা ১৩২ অনুযায়ী শ্রম আদালতে ১২ মাসের মধ্যে আবেদন করা যায়।'
            : 'For unpaid wages, a worker may seek conciliation via the Chief Inspector under Section 124A, or apply to the Labour Court within 12 months under Section 132.',
          sourceIds: ['labour-124a', 'labour-132'],
        }
      );

      return {
        schemaVersion: 1,
        answerId: request.requestId,
        mode,
        status: 'clarifying',
        questions,
        clarificationQuestions,
        userFacts: [
          ...accumulatedFacts,
          {
            fieldId: 'issue_type',
            value: 'unpaid_wages',
            status: 'inferred',
            provenance: 'intent_classification',
          },
        ],
        checklist: safeChecklist,
        explanation: safeExplanation,
        limitations: [
          isBn
            ? 'কর্মস্থলের ধরন ও এলাকা নিশ্চিত না হওয়া পর্যন্ত নির্দিষ্ট আঞ্চলিক দপ্তর বা প্রমিত খসড়া চূড়ান্ত করা সম্ভব নয়।'
            : 'Formal draft preparation and local authority referral require confirmed establishment type and district.',
        ],
        sourcePackVersion: SOURCE_VERSION,
        allowedDraftOptions: ['dife'],
        problemSummary: {
          identifiedIssue: isBn ? 'বকেয়া মজুরি ও শ্রম অধিকারের লঙ্ঘন' : 'Unpaid Wages & Statutory Labour Rights Violation',
          understanding: unpaidSaid
            ? (isBn
                ? 'বেতন না পাওয়া খুবই কষ্টের; আইনে এর প্রতিকার আছে, শুধু একটা জিনিস জানা দরকার।'
                : 'Not being paid is hard, and the law gives you a remedy; I just need to know one thing.')
            : (isBn
                ? 'কাজের অধিকার নিয়ে আপনার প্রশ্নের উত্তর আইনে আছে; শুধু একটা জিনিস জানা দরকার।'
                : 'The law answers your question about your rights at work; I just need to know one thing.'),
          additionalInfoNeeded: questions,
        },
        plainLanguageExplanation: {
          heading: isBn
            ? 'বাংলাদেশ শ্রম আইন ২০০৬ ও বিধিবদ্ধ অধিকার'
            : 'Bangladesh Labour Act 2006 & Statutory Rights',
          meaning: isBn
            ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ১২৩ অনুযায়ী মজুরির মেয়াদ শেষ হওয়ার পরবর্তী ৭ কার্যদিবসের মধ্যে নিয়োগকর্তাকে পুরো পাওনা পরিশোধ করতে হয়; মালিক চাইলেই আপনার বেতন অনির্দিষ্টকাল আটকে রাখতে পারেন না। তবে প্রতিষ্ঠানটি প্রাইভেট, ইপিজেড না সরকারি, তার ওপর অভিযোগের দপ্তর নির্ভর করে।'
            : 'Under Section 123 of the Bangladesh Labour Act 2006, an employer cannot withhold your salary indefinitely and must pay full wages within 7 working days after the wage period ends. Which office you complain to depends on whether the workplace is private, inside an EPZ, or government service.',
          userRightsAndOptions: isBn
            ? [
                'কাজের বিনিময়ে অর্জিত মজুরি যথাসময়ে বুঝে পাওয়ার মৌলিক অধিকার।',
                'কলকারখানা পরিদর্শন অধিদপ্তরে (DIFE) লিখিত অভিযোগ বা মধ্যস্থতার আবেদন।',
              ]
            : [
                'Fundamental right to timely payment of earned wages.',
                'Right to seek conciliation and recovery before the designated statutory body.',
              ],
          whatToDoNext: isBn
            ? 'নিচের প্রশ্নটির উত্তর দিন, তাহলে আপনার জন্য ঠিক ধাপগুলো বলে দেব।'
            : 'Answer the question below and I will give you the exact steps.',
        },
        draftOffer: {
          prompt: isBn
            ? 'আপনি কি এই ঘটনার ভিত্তিতে কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর (DIFE) বরাবর লিখিত অভিযোগ খসড়া করতে চান?'
            : 'Would you like to prepare a formal written complaint to the DIFE Labour Inspector?',
          documentType: 'dife',
          documentTitle: isBn
            ? 'কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর (DIFE) বরাবর লিখিত অভিযোগ'
            : 'Formal Written Complaint to Inspector General of Labour (DIFE)',
          description: isBn
            ? 'MyLaws আপনার নিশ্চিত তথ্যের ভিত্তিতে শ্রম পরিদর্শক বরাবর দাখিলযোগ্য একটি প্রমিত অভিযোগপত্র তৈরি করবে। বাকি বিবরণ সরাসরি সম্পাদনা করে A4 PDF ডাউনলোড করতে পারবেন।'
            : 'MyLaws will generate a structured written complaint addressed to the Labour Inspector, exportable as an A4 PDF.',
          missingDetails: questions,
        },
      };
    }

    const empType = employmentFact?.value.toLowerCase() || 'private';

    // SUB-PATH A: EPZ EMPLOYMENT
    if (empType === 'epz') {
      return {
        schemaVersion: 1,
        answerId: request.requestId,
        mode,
        status: 'completed',
        questions: [],
        userFacts: [
          ...accumulatedFacts,
          {
            fieldId: 'jurisdiction_framework',
            value: 'BEPZA_EPZ_Labour_Act_2019',
            status: 'user_confirmed',
            provenance: 'rule_routing',
          },
        ],
        checklist: [
          {
            id: 'step-epz-1',
            text: isBn
              ? 'নিয়োগপত্র, আইডি কার্ড, গেট পাস এবং বকেয়া মজুরির লিখিত হিসাব সংরক্ষণ করুন।'
              : 'Preserve appointment records, ID card, factory gate pass, and written arrears statement.',
            requiredDocuments: isBn ? ['ইপিজেড আইডি ও গেটপাস', 'বকেয়া হিসাব'] : ['EPZ ID & gate pass', 'Wage arrears calculation'],
          },
          {
            id: 'step-epz-2',
            text: isBn
              ? 'সংশ্লিষ্ট ইপিজেড-এর শিল্প সম্পর্ক বিভাগ (Industrial Relations Department) বা ইন্ডাস্ট্রিয়াল রিলেশনস কাউন্সিলর (IRC)-এর নিকট লিখিতভাবে অভিযোগ দাখিল করুন।'
              : 'Submit a written complaint to the Industrial Relations Department or Counsellor (IRC) of your respective EPZ.',
            condition: isBn ? 'ইপিজেড কর্তৃপক্ষ (BEPZA)-এর মধ্যস্থতা প্রযোজ্য' : 'BEPZA administrative conciliation applies',
          },
          {
            id: 'step-epz-3',
            text: isBn
              ? 'আপস ব্যর্থ হলে বা সহায়তা প্রয়োজন হলে জাতীয় আইনি সহায়তা হেল্পলাইনে (১৬৬৯৯) যোগাযোগ করে ইপিজেড শ্রম ট্রাইব্যুনাল সংক্রান্ত পরামর্শ নিন।'
              : 'Contact National Legal Aid (16699) for free counsel regarding the specialized EPZ Labour Tribunal.',
            officeId: nationalLegalAid.id,
            sourceIds: ['legalaid-16'],
          },
        ],
        explanation: [
          {
            text: isBn
              ? 'বাংলাদেশ ইপিজেড শ্রম আইন, ২০১৯ অনুযায়ী রপ্তানি প্রক্রিয়াকরণ অঞ্চলের (EPZ) কারখানাগুলো সাধারণ শ্রম পরিদর্শকের (DIFE) পরিবর্তে বেপজা (BEPZA)-এর শিল্প সম্পর্ক শাখা ও ইপিজেড শ্রম ট্রাইব্যুনালের আওতাধীন।'
              : 'Under the Bangladesh EPZ Labour Act 2019, enterprises in Export Processing Zones fall under the regulatory authority of BEPZA Counsellors and the EPZ Labour Tribunal, rather than the general DIFE inspectorate.',
            sourceIds: [],
          },
        ],
        limitations: [
          isBn
            ? 'ইপিজেড এলাকার বিরোধে সাধারণ শ্রম পরিদর্শক (DIFE)-এর নিকট সাধারণ অভিযোগ প্রযোজ্য নয়; বেপজা কাউন্সেলরের নিকট আবেদন করতে হয়।'
            : 'General DIFE complaints do not apply to EPZ enterprises; applications must be made before BEPZA Counsellors.',
        ],
        sourcePackVersion: SOURCE_VERSION,
        allowedDraftOptions: [],
        problemSummary: {
          identifiedIssue: isBn ? 'ইপিজেড (EPZ) শ্রম অধিকার ও পাওনা' : 'EPZ Employment Rights & Wage Arrears',
          understanding: isBn
            ? 'আপনি ইপিজেড (EPZ)-এর প্রতিষ্ঠানে কাজ ও বকেয়া পাওনার কথা বলেছেন। এখানেও আপনার পুরো মজুরি পাওয়ার অধিকার সুরক্ষিত, তবে সাধারণ শ্রম অফিসের বদলে সংশ্লিষ্ট ইপিজেডের বেপজা শিল্প সম্পর্ক অফিস বা কাউন্সেলরের মাধ্যমে আবেদন করতে হয়।'
            : 'You mentioned work and unpaid dues at an EPZ establishment. Your right to full wages is protected here too, though complaints go through the zone’s BEPZA Industrial Relations office or Counsellor rather than general labour offices.',
          additionalInfoNeeded: [],
        },
        plainLanguageExplanation: {
          heading: isBn
            ? 'বাংলাদেশ ইপিজেড শ্রম আইন ২০১৯'
            : 'Bangladesh EPZ Labour Act 2019',
          meaning: isBn
            ? 'ইপিজেড এলাকার কারখানা ও প্রতিষ্ঠানের শ্রমিকদের ক্ষেত্রে বাংলাদেশ ইপিজেড শ্রম আইন, ২০১৯ প্রযোজ্য। তাই বকেয়া মজুরি বা চাকরির বিরোধে সাধারণ কলকারখানা পরিদর্শন অধিদপ্তর (DIFE) বা সাধারণ শ্রম আদালতের পরিবর্তে সংশ্লিষ্ট ইপিজেডের জেনারেল ম্যানেজার (শিল্প সম্পর্ক) বা বেপজা কাউন্সেলরের কাছে আবেদন করে পাওনা আদায় ও মধ্যস্থতা চাইতে হয়।'
            : 'Workers in EPZ establishments are governed by the Bangladesh EPZ Labour Act 2019, not the general Labour Act. For unpaid wage claims or workplace disputes, you must apply to the zone’s BEPZA Industrial Relations Department or Counsellor for conciliation and recovery instead of DIFE or ordinary Labour Courts.',
          userRightsAndOptions: isBn
            ? [
                'ইপিজেড শ্রম আইন ২০১৯ অনুযায়ী বকেয়া মজুরি শতভাগ আদায়ের অধিকার।',
                'বেপজা (BEPZA) কাউন্সেলরের মাধ্যমে মধ্যস্থতা ও নিষ্পত্তির সুযোগ।',
              ]
            : [
                'Full statutory entitlement to recovered wage arrears under EPZ Labour Act 2019.',
                'Conciliation through BEPZA Industrial Relations Counsellors.',
              ],
          whatToDoNext: isBn
            ? 'আপনার নিয়োগ ও আইডি কার্ডের কপি নিয়ে সংশ্লিষ্ট ইপিজেড অফিসের শিল্প সম্পর্ক বিভাগে যোগাযোগ করুন।'
            : 'Approach your zone’s BEPZA Industrial Relations office.',
        },
      };
    }

    // SUB-PATH B: PUBLIC SERVICE
    if (empType === 'public') {
      return {
        schemaVersion: 1,
        answerId: request.requestId,
        mode,
        status: 'completed',
        questions: [],
        userFacts: [
          ...accumulatedFacts,
          {
            fieldId: 'jurisdiction_framework',
            value: 'Public_Service_Rules',
            status: 'user_confirmed',
            provenance: 'rule_routing',
          },
        ],
        checklist: [
          {
            id: 'step-pub-1',
            text: isBn
              ? 'নিয়োগ প্রজ্ঞাপন, পোস্টিং অর্ডার, পে-ফিক্সেশন ও বকেয়া বিল সংক্রান্ত অফিসিয়াল কপি সংরক্ষণ করুন।'
              : 'Preserve your gazette notification, posting order, pay-fixation, and pending bill records.',
            requiredDocuments: isBn ? ['নিয়োগ প্রজ্ঞাপন বা পোস্টিং কপি', 'বেতন ফিক্সেশন কপি'] : ['Gazette notification/posting copy', 'Pay fixation document'],
          },
          {
            id: 'step-pub-2',
            text: isBn
              ? 'বিভাগীয় নিয়ম অনুযায়ী ঊর্ধ্বতন কর্তৃপক্ষ বা হিসাবরক্ষণ কর্মকর্তা (CAO/DCAG) বরাবর লিখিত আবেদন বা বিভাগীয় আপিল দায়ের করুন।'
              : 'Submit a departmental appeal or written representation to the competent authority or Chief Accounts Officer.',
          },
          {
            id: 'step-pub-3',
            text: isBn
              ? 'বিভাগীয় আপিল নিষ্পত্তিতে বিলম্ব হলে জাতীয় আইনি সহায়তা হেল্পলাইনে (১৬৬৯৯) যোগাযোগ করে প্রশাসনিক ট্রাইব্যুনাল সংক্রান্ত পরামর্শ নিন।'
              : 'Consult National Legal Aid (16699) regarding proceedings before the Administrative Tribunal under Act VII of 1980.',
            officeId: nationalLegalAid.id,
            sourceIds: ['legalaid-16'],
          },
        ],
        explanation: [
          {
            text: isBn
              ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ১(৪) অনুযায়ী সরকারি কর্মকর্তা-কর্মচারীরা সাধারণ শ্রম আইনের আওতা বহির্ভূত।'
              : 'Under Section 1(4) of the Bangladesh Labour Act 2006, civil servants and government employees are excluded from the Act.',
            sourceIds: [],
          },
        ],
        limitations: [
          isBn
            ? 'সরকারি চাকুরিজীবীদের ক্ষেত্রে কলকারখানা পরিদর্শন অধিদপ্তর (DIFE) বা সাধারণ শ্রম আদালতের কোনো এখতিয়ার নেই।'
            : 'The DIFE labour inspectorate and ordinary Labour Courts have no statutory jurisdiction over government civil service.',
        ],
        sourcePackVersion: SOURCE_VERSION,
        allowedDraftOptions: [],
        problemSummary: {
          identifiedIssue: isBn ? 'সরকারি চাকুরিজীবীদের চাকরি ও পাওনা বিধিমালা' : 'Civil Service Employment & Pay Regulations',
          understanding: isBn
            ? 'আপনি সরকারি বা স্বায়ত্তশাসিত প্রতিষ্ঠানের চাকরির কথা উল্লেখ করেছেন। সরকারি কর্মচারীদের পাওনা ও চাকরির বিরোধ সাধারণ শ্রম আইনের পরিবর্তে সরকারি চাকরি বিধিমালা দ্বারা নিয়ন্ত্রিত হয়।'
            : 'You mentioned government service. Civil service pay disputes fall under public service rules and the Administrative Tribunal, not the general Labour Act.',
          additionalInfoNeeded: [],
        },
        plainLanguageExplanation: {
          heading: isBn
            ? 'বাংলাদেশ সংবিধান ও প্রশাসনিক ট্রাইব্যুনাল আইন ১৯৮০'
            : 'Constitution of Bangladesh & Administrative Tribunals Act 1980',
          meaning: isBn
            ? 'সরকারি কর্মকর্তা-কর্মচারীদের বকেয়া বেতন বা চাকরির বিরোধে সাধারণ শ্রম আদালতে যাওয়া যায় না। প্রথমে বিভাগীয় আবেদন করতে হয় এবং পরবর্তীতে প্রশাসনিক ট্রাইব্যুনালে প্রতিকার চাইতে হয়।'
            : 'Civil servants cannot approach ordinary Labour Courts. The prescribed path involves departmental representations followed by the Administrative Tribunal.',
          userRightsAndOptions: isBn
            ? [
                'বিভাগীয় নিয়ম অনুযায়ী নির্ধারিত বেতন ও ভাতাদি প্রাপ্তির অধিকার।',
                'প্রশাসনিক ট্রাইব্যুনালে আইনি প্রতিকার প্রার্থনার অধিকার।',
              ]
            : [
                'Entitlement to government-scale pay and allowances.',
                'Right to appeal before the Administrative Tribunal.',
              ],
          whatToDoNext: isBn
            ? 'আপনার নিয়োগ ও ফিক্সেশন কপি নিয়ে সংশ্লিষ্ট কর্তৃপক্ষের নিকট বিভাগীয় আবেদন দাখিল করুন।'
            : 'Submit a formal departmental representation with your service book and pay records.',
        },
      };
    }

    // SUB-PATH C: PRIVATE EMPLOYMENT (Labour Act 2006 Applies)
    const checklist: ChecklistStep[] = [
      {
        id: 'step-wage-1',
        text: isBn
          ? 'নিয়োগ সংক্রান্ত নথিপত্র এবং বকেয়া মাসের হিসাব আলাদা করুন (নিয়োগপত্র, আইডি কার্ড, পে-স্লিপ, ব্যাংকিং তথ্য ইত্যাদি)।'
          : 'Gather and organize your employment records and wage arrears calculation (appointment letter, photo ID, salary slips, or bank records).',
        sourceIds: ['labour-5', 'labour-123'],
        condition: isBn ? 'আপনার হেফাজতে থাকা বৈধ নথির কপি রাখুন' : 'Retain records already lawfully in your custody',
        requiredDocuments: isBn ? ['নিয়োগপত্র বা কাজের প্রমাণ', 'বকেয়া মজুরির হিসাব'] : ['Appointment letter or proof of work', 'Wage arrears calculation'],
        helpfulEvidence: isBn ? ['মালিকের সাথে বার্তা বা ইমেইল', 'বেতন স্লিপ বা ক্যাশ ভাউচার'] : ['Messages/emails with employer', 'Payslips or payment vouchers'],
      },
      {
        id: 'step-wage-2',
        text: isBn
          ? 'আইন অনুযায়ী মজুরি পরিশোধের সময়সীমা পার হয়েছে কি না নিশ্চিত হোন (মজুরিকাল শেষের ৭ কর্মদিবস; চাকরি শেষ হলে অবসানের তারিখ থেকে ৩০ কর্মদিবস)।'
          : 'Confirm whether the statutory payment deadline has lapsed (7 working days after the wage period ends; 30 working days after the job ends).',
        sourceIds: ['labour-123'],
        condition: isBn ? 'ধারা ১২৩ এর সময়সীমা প্রযোজ্য' : 'Statutory time limits under Section 123 apply',
      },
      {
        id: 'step-wage-3',
        text: isBn
          ? `কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর (DIFE)-এর ${workplaceFact?.value || 'আঞ্চলিক'} শ্রম পরিদর্শক বরাবর লিখিত অভিযোগ বা আপসের আবেদন দাখিল করুন।`
          : `Prepare and submit a written complaint or conciliation application to the regional DIFE inspectorate of ${workplaceFact?.value || 'the area'}.`,
        sourceIds: ['labour-124a', 'labour-132'],
        officeId: difeOffice.id,
        condition: isBn ? 'সংশ্লিষ্ট এলাকার শ্রম পরিদর্শক দপ্তরে দাখিল প্রযোজ্য' : 'Submit to the relevant regional DIFE inspectorate',
      },
      {
        id: 'step-wage-4',
        text: isBn
          ? 'আপস ব্যর্থ হলে অথবা সরাসরি আইনি সহায়তার জন্য জাতীয় আইনি সহায়তা হেল্পলাইনে (১৬৬৯৯) যোগাযোগ করে শ্রম আদালতের প্যানেল আইনজীবীর সেবা নিন।'
          : 'If conciliation fails or for direct court assistance, call National Legal Aid (16699) for free panel attorney services at the Labour Court.',
        sourceIds: ['legalaid-16'],
        officeId: nationalLegalAid.id,
      },
    ];

    const explanation: Claim[] = [
      {
        text: isBn
          ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ১২৩ অনুযায়ী মজুরিকাল শেষ হওয়ার পরবর্তী ৭ কর্মদিবসের মধ্যে মজুরি পরিশোধ বাধ্যতামূলক; চাকরি শেষ হলে সকল প্রাপ্য মজুরি অবসানের তারিখ থেকে ৩০ কর্মদিবসের মধ্যে দিতে হবে।'
          : 'Under Section 123 of the Bangladesh Labour Act 2006, wages must be paid within 7 working days after the wage period ends, and all wages due within 30 working days after the job ends.',
        sourceIds: ['labour-123'],
      },
      {
        text: isBn
          ? 'বকেয়া বা কর্তিত মজুরির জন্য ধারা ১২৪ক অনুযায়ী শ্রম পরিদর্শকের নিকট আপসের আবেদন করা যায়, অথবা ধারা ১৩২ অনুযায়ী শ্রম আদালতে ১২ মাসের মধ্যে আবেদন করা যায়।'
          : 'For unpaid wages, a worker may seek conciliation via the Chief Inspector under Section 124A, or apply to the Labour Court within 12 months under Section 132.',
        sourceIds: ['labour-124a', 'labour-132'],
      },
      {
        text: isBn
          ? 'ধারা ৫ অনুযায়ী নিয়োগকারীকে লিখিত নিয়োগপত্র ও ছবিসহ পরিচয়পত্র প্রদান করতে হয়। নিয়োগপত্র না থাকলেও অন্যান্য দালিলিক সাক্ষ্য-প্রমাণ দিয়ে চাকরি প্রমাণ করা সম্ভব।'
          : 'Section 5 mandates that employers issue an appointment letter and identity card. Even in its absence, circumstantial evidence may establish employment.',
        sourceIds: ['labour-5'],
      },
    ];

    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: [
        ...accumulatedFacts,
        {
          fieldId: 'issue_type',
          value: 'unpaid_wages',
          status: 'user_confirmed',
          provenance: 'intent_classification',
        },
      ],
      checklist,
      explanation,
      limitations: [
        isBn
          ? 'ধারা ১৩২ অনুযায়ী মজুরি পরিশোধের নির্ধারিত সময়সীমা পার হওয়ার ১২ মাসের মধ্যে শ্রম আদালতে আবেদন করতে হয়।'
          : 'Under Section 132, applications to the Labour Court must be presented within 12 months from the date of default.',
        isBn
          ? 'এটি কেবল তথ্য ও প্রস্তুতির সহায়তা; কোনো আইনজীবী বা সরকারি কর্মকর্তার আনুষ্ঠানিক আদেশ নয়।'
          : 'This is an information and preparation aid, not official legal advice or court decree.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: ['dife'],
      problemSummary: {
        identifiedIssue: isBn ? 'বকেয়া মজুরি ও শ্রম অধিকারের লঙ্ঘন' : 'Unpaid Wages & Statutory Labour Rights Violation',
        understanding: isBn
          ? 'কাজ করার পরও বেতন আটকে রাখা খুবই অন্যায়। মজুরিকাল শেষের ৭ কর্মদিবসের মধ্যে (চাকরি শেষ হলে ৩০ কর্মদিবসের মধ্যে) পুরো বেতন দেওয়া বাধ্যতামূলক; শ্রম পরিদর্শকের কাছে অভিযোগ বা ১২ মাসের মধ্যে শ্রম আদালতে আবেদন করে আপনি পুরো বকেয়া আদায় করতে পারেন।'
          : 'Working hard and not getting paid is unfair. Full wages must be paid within 7 working days after the wage period ends (or 30 working days when a job ends); you can seek conciliation through DIFE or apply to the Labour Court within 12 months to recover your arrears.',
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: isBn
          ? 'বাংলাদেশ শ্রম আইন ২০০৬ (ধারা ১২৩, ১২৪ক ও ১৩২)'
          : 'Bangladesh Labour Act 2006 (Sections 123, 124A & 132)',
        meaning: isBn
          ? 'বাংলাদেশ শ্রম আইন, ২০০৬-এর ধারা ১২৩ অনুযায়ী মজুরির মেয়াদ শেষ হওয়ার পরবর্তী ৭ কর্মদিবসের মধ্যে নিয়োগকর্তাকে পুরো মজুরি পরিশোধ করতে হয়, আর চাকরি শেষ হলে সকল পাওনা ৩০ কর্মদিবসের মধ্যে দিতে হয়। বকেয়া বা কর্তিত মজুরি আদায়ের জন্য ধারা ১২৪ক অনুযায়ী শ্রম পরিদর্শকের (DIFE) কাছে আপসের আবেদন করা যায়, অথবা ধারা ১৩২ অনুযায়ী নির্ধারিত সময় পার হওয়ার ১২ মাসের মধ্যে শ্রম আদালতে আবেদন করা যায়।'
          : 'Under Section 123 of the Bangladesh Labour Act 2006, the employer must pay full wages within 7 working days after the wage period ends, and all dues within 30 working days after a job ends. For unpaid or deducted wages, Section 124A lets you apply to the Chief Inspector (DIFE) for conciliation, or Section 132 lets you apply to the Labour Court within 12 months of the default.',
        userRightsAndOptions: isBn
          ? [
              'আপনার বকেয়া বেতন ও সকল পাওনা শতভাগ বুঝে পাওয়ার পূর্ণ আইনগত অধিকার রয়েছে।',
              'কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরের (DIFE) শ্রম পরিদর্শক বরাবর লিখিত অভিযোগ দাখিল বা মধ্যস্থতার আবেদন করতে পারেন।',
              'সমঝোতা না হলে শ্রম আদালতের মাধ্যমে বকেয়ার সাথে ক্ষতিপূরণসহ অর্থ আদায়ের মামলা দায়ের করার সুযোগ রয়েছে।'
            ]
          : [
              'You hold a strict statutory entitlement to recover 100% of your unpaid wage arrears.',
              'You can submit a written complaint or conciliation application before the regional Labour Inspector (DIFE).',
              'If conciliation fails, you may initiate proceedings in the Labour Court for recovery plus compensation.'
            ],
        whatToDoNext: isBn
          ? 'প্রথমেই আপনার কাজের প্রমাণাদি (যেমন নিয়োগপত্র, আইডি কার্ড, মেসেজ, বেতন স্লিপ) গুছিয়ে রাখুন এবং নিচের চেকলিস্টের ধাপগুলো ধারাবাহিকভাবে অনুসরণ করুন।'
          : 'First safeguard your records of employment (appointment letter, ID card, payslips) and proceed through the action checklist below.'
      },
      draftOffer: {
        prompt: isBn
          ? 'আপনি কি এই ঘটনার ভিত্তিতে কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর (DIFE) বরাবর একটি আনুষ্ঠানিক লিখিত অভিযোগ খসড়া প্রস্তুত করতে চান?'
          : 'Would you like to prepare a formal complaint addressed to the DIFE Labour Inspector?',
        documentType: 'dife',
        documentTitle: isBn
          ? 'কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর (DIFE) বরাবর লিখিত অভিযোগ'
          : 'Formal Written Complaint to Inspector General of Labour (DIFE)',
        description: isBn
          ? 'MyLaws আপনার নিশ্চিত তথ্যের ভিত্তিতে শ্রম পরিদর্শক বরাবর দাখিলযোগ্য একটি প্রমিত অভিযোগপত্র তৈরি করবে। আপনি সরাসরি সম্পাদনা করে প্রিন্ট-রেডি A4 PDF ডাউনলোড করতে পারবেন।'
          : 'MyLaws will generate a structured written complaint addressed to the Labour Inspector, exportable as an A4 PDF.',
        missingDetails: isBn
          ? ['মালিক বা প্রতিষ্ঠানের সুনির্দিষ্ট নাম ও ঠিকানা', 'বকেয়া মাসের সুনির্দিষ্ট তালিকা ও টাকার পরিমাণ']
          : ['Employer/company name & address', 'Specific list of unpaid months and amount']
      }
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 2: CONSUMER FRAUD, EXPIRED MEDICINE & STATUTORY REMEDIES
  // -------------------------------------------------------------
  // A landlord keeping a tenant's advance: rent law and legal-aid mediation, not a consumer refund.
  if (!isLegalAid && !isRights && !isFamilyViolence && (hint === 'rent_advance' || isRentAdvanceQuestion(effectiveQuery))) {
    return rentAdvanceWorkflow(request, mode, isBn, accumulatedFacts);
  }
  // A landlord pushing a tenant out is rent law, never a land dispossession case.
  if (!isLegalAid && !isRights && !isFamilyViolence && (hint === 'eviction' || isTenantEvictionQuestion(effectiveQuery))) {
    return tenantEvictionWorkflow(request, mode, isBn, accumulatedFacts);
  }

  // Money taken from a wallet or bank account is its own matter, not a consumer dispute or sextortion.
  if (!isLegalAid && !isRights && ((hint === 'mfs' && !isUnsentOrder(effectiveQuery)) || isMfsFraudQuestion(effectiveQuery))) {
    return mfsFraudWorkflow(request, mode, isBn, accumulatedFacts);
  }

  // Everyday street and phone problems each get their own answer (audit 2026-12-21: snatching got the
  // assault sections, a traffic fine the threat template, harassment a telecom false-signal section).
  if (!isLegalAid && !isRights && !isFamilyViolence && (hint === 'snatching' || isSnatchingQuestion(effectiveQuery))) {
    return snatchingWorkflow(request, mode, isBn, accumulatedFacts, effectiveQuery);
  }
  if (!isLegalAid && !isRights && isTrafficLicenceQuestion(effectiveQuery)) {
    return trafficLicenceWorkflow(request, mode, isBn, accumulatedFacts);
  }
  if (!isLegalAid && !isRights && !isFamilyViolence && isOnlineHarassmentQuestion(effectiveQuery)) {
    return onlineHarassmentWorkflow(request, mode, isBn, accumulatedFacts);
  }

  if (isConsumer) {
    const isExpired = /মে(?:য়|য়)াদ\s*(?:নেই|শেষ|পার)|\bpast\s+(?:its|the)\s+(?:expiry\s+)?date\b|expiry|মেয়াদোত্তীর্ণ|মেয়াদ উত্তীর্ণ|তারিখ পার|date\s*over|expired|ঔষধ|ওষুধ|medicine|ফার্মেসি/i.test(effectiveQuery);
    const isMixingFoodHarmful = /খাদ্যে\s*মিশ্রণ|নিষিদ্ধ\s*উপাদান|রাসায়নিক\s*মেশানো|বিষাক্ত\s*উপাদান|formalin|toxic\s*chemical/i.test(effectiveQuery);
    const isAdulteration = !isExpired && (/ভেজাল|adulterat/i.test(effectiveQuery) || isMixingFoodHarmful);
    const isCounterfeit = /নকল|জাল|fake|duplicate|counterfeit/i.test(effectiveQuery);
    const isShortMeasure = /পরিমাপে কম|কম পরিমাপ|তেল কম|পেট্রোল\s*পাম্প|মিটার\s*কারচুপি|short\s*measure|fuel\s*fraud/i.test(effectiveQuery);
    const isShortWeight = !isShortMeasure && /ওজনে কম|কম ওজন|বাটখারা|স্কেল|short\s*weight|underweight|\bless\b[\w\s]{0,20}\bthan\s+(?:i|we)\s+paid\b/i.test(effectiveQuery);

    const checklist: ChecklistStep[] = [];
    if (isExpired) {
      checklist.push({
        id: 'step-consumer-1',
        text: isBn
          ? 'ফার্মেসির ক্রয় রশিদ/ক্যাশ মেমো এবং মেয়াদোত্তীর্ণ ওষুধের মোড়ক/স্ট্রিপ (যাতে ব্যাচ নম্বর ও মেয়াদ স্পষ্ট থাকে) নিরাপদ হেফাজতে সংরক্ষণ করুন।'
          : 'Preserve the pharmacy invoice/cash memo and the expired medicine strip or packaging showing the expired batch number and date.',
        sourceIds: ['consumer-51'],
        condition: isBn ? 'মেয়াদোত্তীর্ণ ওষুধের নমুনা ও ক্যাশ মেমো সংরক্ষণ' : 'Preserve expired medicine sample and purchase receipt',
        requiredDocuments: isBn ? ['ক্রয় রসিদ/ক্যাশ মেমো', 'ওষুধের মোড়কের ছবি'] : ['Purchase memo', 'Photo of expired packaging'],
      });
    } else if (isAdulteration) {
      checklist.push({
        id: 'step-consumer-1',
        text: isBn
          ? 'ভেজাল বা ক্ষতিকর রাসায়নিকযুক্ত পণ্যের ক্রয় রশিদ এবং পণ্যের অবিকৃত নমুনা নিরাপদ হেফাজতে সংরক্ষণ করুন (ভোক্তা আইনের ধারা ৪১ ও ৪২ অনুযায়ী)।'
          : 'Preserve the purchase receipt and an unadulterated sample of the contaminated product (under CRPA Sections 41 & 42).',
        sourceIds: isMixingFoodHarmful ? ['consumer-42', 'consumer-41'] : ['consumer-41'],
        condition: isBn ? 'দালিলিক প্রমাণ ও পণ্যের নমুনা সংরক্ষণ আবশ্যক' : 'Documentary evidence and product sample required',
      });
    } else if (isCounterfeit) {
      checklist.push({
        id: 'step-consumer-1',
        text: isBn
          ? 'নকল বা জাল পণ্যের ক্রয় রশিদ, আসল পণ্যের সাথে তুলনামূলক ছবি ও বিক্রেতার মেমো সংরক্ষণ করুন।'
          : 'Gather the purchase memo, comparison photos against the genuine product, and vendor receipts.',
        sourceIds: ['consumer-50'],
        condition: isBn ? 'নকল পণ্যের নমুনা ও মেমো সংরক্ষণ' : 'Preserve sample of counterfeit product and memo',
      });
    } else if (isShortMeasure) {
      checklist.push({
        id: 'step-consumer-1',
        text: isBn
          ? 'পরিমাপে কম দেওয়ার ক্ষেত্রে ডিসপেনসার মিটারের রিডিংয়ের ছবি, বিল/ক্যাশ মেমো ও প্রতিষ্ঠানের বিবরণ সংরক্ষণ করুন।'
          : 'Preserve dispenser meter reading photos, fuel/liquid bills, and station details.',
        sourceIds: ['consumer-48', 'consumer-49'],
        condition: isBn ? 'পরিমাপ কারচুপির প্রমাণ সংরক্ষণ' : 'Preserve volume measurement evidence',
      });
    } else if (isShortWeight) {
      checklist.push({
        id: 'step-consumer-1',
        text: isBn
          ? 'কম ওজনে সরবরাহকৃত পণ্যের ডিজিটাল ওজন স্কেলের ছবি, ক্যাশ মেমো ও বিক্রেতার দোকানের তথ্য সংরক্ষণ করুন।'
          : 'Preserve digital weight scale evidence, cash memo, and shop identification.',
        sourceIds: ['consumer-46', 'consumer-47'],
        condition: isBn ? 'ওজন পরিমাপের প্রমাণ সংরক্ষণ' : 'Preserve weight measurement proof',
      });
    } else {
      checklist.push({
        id: 'step-consumer-1',
        text: isBn
          ? 'ক্রয় সংক্রান্ত সকল রসিদ, অনলাইন অর্ডারের স্ক্রিনশট, পেমেন্ট ট্রানজ্যাকশন আইডি ও চ্যাট লগ নিরাপদ হেফাজতে সংরক্ষণ করুন।'
          : 'Gather and preserve all invoices, online order confirmation screenshots, transaction IDs, and communication logs.',
        sourceIds: ['consumer-45'],
        condition: isBn ? 'দালিলিক প্রমাণ সংরক্ষণ আবশ্যক' : 'Documentary evidence required',
        requiredDocuments: isBn ? ['পেমেন্ট বা অর্ডারের রসিদ', 'বিজ্ঞাপন বা চ্যাট হিস্ট্রি'] : ['Payment receipt or order copy', 'Advertisement or chat history'],
        helpfulEvidence: isBn ? ['বিকাশ/নগদ/ব্যাংক স্টেটমেন্ট', 'ডেলিভারি ট্র্যাকিং স্ট্যাটাস'] : ['bKash/Nagad/Bank statement', 'Delivery tracking status'],
      });
    }

    checklist.push(
      {
        id: 'step-consumer-2',
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইনের ধারা ৬০ অনুযায়ী কারণ উদ্ভব হওয়ার ৩০ দিনের মধ্যে প্রতিকার চাওয়ার সংবিধিবদ্ধ সময়সীমা নিশ্চিত করুন।'
          : 'Confirm that the 30-day statutory limitation period under Section 60 has not lapsed.',
        sourceIds: ['consumer-60'],
        condition: isBn ? 'ধারা ৬০ অনুযায়ী ৩০ দিনের সময়সীমা' : 'Section 60 statutory limit of 30 days',
      },
      {
        id: 'step-consumer-3',
        text: isBn
          ? 'জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর (DNCRP হটলাইন ১৬১২১) বা মহাপরিচালক বরাবর লিখিত অভিযোগ দাখিল করুন।'
          : 'Lodge a formal written complaint before the Directorate of National Consumer Rights Protection (DNCRP 16121).',
        sourceIds: isExpired ? ['consumer-51', 'consumer-60'] : ['consumer-40', 'consumer-44', 'consumer-45'],
        officeId: dncrpOffice.id,
      },
      {
        id: 'step-consumer-4',
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯-এর ধারা ৭৬(৪) অনুযায়ী বিক্রেতার ওপর আরোপিত ও আদায়কৃত প্রশাসনিক জরিমানার ২৫ শতাংশ অর্থ অভিযোগকারী হিসেবে পাওয়ার দাবি রাখুন।'
          : 'Under Section 76(4) of the Consumers’ Right Protection Act 2009, claim your statutory right to receive 25% of any administrative fine realized from the vendor.',
        sourceIds: ['consumer-76'],
      }
    );

    const explanation: Claim[] = [];
    if (isExpired) {
      explanation.push({
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৫১ অনুযায়ী কোনো মেয়াদোত্তীর্ণ ওষুধ বা পণ্য বিক্রয় করা বা বিক্রয়ের প্রস্তাব করা দণ্ডনীয় অপরাধ (অনূর্ধ্ব ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা অর্থদণ্ড বা উভয় দণ্ড)।'
          : 'Under Section 51 of the Consumers’ Right Protection Act 2009, selling or offering for sale expired goods or medicines is a statutory offense punishable with up to 1 year imprisonment or up to 50,000 BDT fine, or both.',
        sourceIds: ['consumer-51'],
      });
    } else if (isAdulteration) {
      if (isMixingFoodHarmful) {
        explanation.push({
          text: isBn
            ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪২ অনুযায়ী খাদ্য পণ্যে মানুষের জীবন বা স্বাস্থ্যের জন্য ক্ষতিকারক নিষিদ্ধ দ্রব্যের মিশ্রণ করা শাস্তিযোগ্য অপরাধ (অনূর্ধ্ব ৩ বছর কারাদণ্ড বা অনধিক ২ লাখ টাকা জরিমানা বা উভয় দণ্ড)।'
            : 'Under Section 42 of the Consumers’ Right Protection Act 2009, mixing prohibited substances injurious to human life or health into food products is punishable with up to 3 years imprisonment or up to 200,000 BDT fine, or both.',
          sourceIds: ['consumer-42'],
        });
      }
      explanation.push({
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪১ অনুযায়ী জ্ঞাতসারে কোনো ভেজাল মিশ্রিত পণ্য বা ঔষধ বিক্রয় করা বা বিক্রয়ের প্রস্তাব করা দণ্ডনীয় অপরাধ (অনূর্ধ্ব ৩ বছর কারাদণ্ড বা অনধিক ২ লাখ টাকা জরিমানা বা উভয় দণ্ড)।'
          : 'Under Section 41 of the Consumers’ Right Protection Act 2009, knowingly selling or offering for sale adulterated goods or medicines is punishable with up to 3 years imprisonment or up to 200,000 BDT fine, or both.',
        sourceIds: ['consumer-41'],
      });
    } else if (isCounterfeit) {
      explanation.push({
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৫০ অনুযায়ী পণ্যের নকল প্রস্তুত বা উৎপাদন করা শাস্তিযোগ্য অপরাধ (অনূর্ধ্ব ৩ বছর কারাদণ্ড বা অনধিক ২ লাখ টাকা অর্থদণ্ড বা উভয় দণ্ড)। উল্লেখ্য, ধারা ৫০ নকল প্রস্তুত ও উৎপাদনে প্রযোজ্য; জাল ট্রেডমার্কযুক্ত পণ্য বিক্রয়ের ক্ষেত্রে দণ্ডবিধির ধারা ৪৮৬ এবং সেবা/পণ্য প্রতারণায় ভোক্তা আইনের ৪৫ ধারা প্রযোজ্য।'
          : 'Under Section 50 of the Consumers’ Right Protection Act 2009, manufacturing or producing counterfeit goods is punishable with up to 3 years imprisonment or up to 200,000 BDT fine. Note that Section 50 strictly penalizes manufacture and production; the sale of counterfeit trademark goods is governed by Penal Code Section 486, alongside CRPA Section 45.',
        sourceIds: ['consumer-50'],
      });
    } else if (isShortMeasure) {
      explanation.push({
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪৮ অনুযায়ী প্রতিশ্রুত পরিমাপ অপেক্ষা কম পরিমাপে পণ্য বিক্রয় বা সরবরাহ করা এবং ধারা ৪৯ অনুযায়ী পরিমাপের ফিতায় কারচুপি করা দণ্ডনীয় অপরাধ (অনূর্ধ্ব ১ বছর কারাদণ্ড বা ৫০ হাজার টাকা জরিমানা)।'
          : 'Under Section 48 of the Consumers’ Right Protection Act 2009, selling or delivering goods at less than the agreed measure/volume, and tampering with measuring tools under Section 49, carries up to 1 year imprisonment or up to 50,000 BDT fine.',
        sourceIds: ['consumer-48', 'consumer-49'],
      });
    } else if (isShortWeight) {
      explanation.push({
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪৬ অনুযায়ী ওজনে কম দেওয়া এবং ধারা ৪৭ অনুযায়ী বাটখারা বা ওজন পরিমাপক যন্ত্রে কারচুপি দণ্ডনীয় অপরাধ (অনূর্ধ্ব ১ বছর কারাদণ্ড বা ৫০ হাজার টাকা জরিমানা)।'
          : 'Under Section 46 of the Consumers’ Right Protection Act 2009, delivering short weight, and tampering with scales under Section 47, is punishable with up to 1 year imprisonment or up to 50,000 BDT fine.',
        sourceIds: ['consumer-46', 'consumer-47'],
      });
    } else {
      explanation.push({
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪৫ অনুযায়ী প্রতিশ্রুত পণ্য বা সেবা যথাযথভাবে বিক্রয় বা সরবরাহ না করা শাস্তিযোগ্য অপরাধ (অনূর্ধ্ব ১ বছর কারাদণ্ড বা ৫০ হাজার টাকা অর্থদণ্ড)।'
          : 'Under Section 45 of the Consumers’ Right Protection Act 2009, failing to deliver agreed goods or services after receiving payment is a statutory offense punishable with up to 1 year imprisonment or up to 50,000 BDT fine.',
        sourceIds: ['consumer-45'],
      });
    }

    explanation.push(
      {
        text: isBn
          ? 'ভোক্তা অধিকার সংরক্ষণ আইনের ধারা ৬০ অনুযায়ী কারণ উদ্ভব হওয়ার ৩০ দিনের মধ্যে জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরে লিখিত অভিযোগ দাখিল করতে হয়।'
          : 'Under Section 60, written complaints must be submitted to the Directorate within 30 days of the cause of action arising.',
        sourceIds: ['consumer-60'],
      },
      {
        text: isBn
          ? 'ধারা ৭৬(৪) অনুযায়ী বিক্রেতার ওপর আরোপিত ও আদায়কৃত প্রশাসনিক জরিমানার ২৫ শতাংশ অর্থ অভিযোগকারী সরকারি পুরস্কার হিসেবে পাওয়ার অধিকারী (দোকানদার কর্তৃক অন-দ্য-স্পট তাৎক্ষণিক নগদ ক্ষতিপূরণ নয়)।'
          : 'Under Section 76(4), complainants are entitled by statute to receive 25% of any administrative fine realized from the wrongdoer (not instant private damages).',
        sourceIds: ['consumer-76'],
      }
    );

    const headingText = isBn
      ? isExpired
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ (ধারা ৫১, ৬০ ও ৭৬(৪))'
        : isMixingFoodHarmful
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ (ধারা ৪২ ও ৬০)'
        : isAdulteration
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ (ধারা ৪১ ও ৬০)'
        : isCounterfeit
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ (ধারা ৫০ ও দণ্ডবিধি ৪৮৬)'
        : isShortMeasure
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ (ধারা ৪৮ ও ৪৯)'
        : isShortWeight
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ (ধারা ৪৬ ও ৪৭)'
        : 'ভোক্তা অধিকার সংরক্ষণ আইন ২০০৯ (ধারা ৪৫ ও ৬০)'
      : isExpired
      ? 'Consumers’ Right Protection Act 2009 (Sections 51, 60 & 76(4))'
      : isMixingFoodHarmful
      ? 'Consumers’ Right Protection Act 2009 (Sections 42 & 60)'
      : isAdulteration
      ? 'Consumers’ Right Protection Act 2009 (Sections 41 & 60)'
      : isCounterfeit
      ? 'Consumers’ Right Protection Act 2009 (Section 50 & Penal Code 486)'
      : isShortMeasure
      ? 'Consumers’ Right Protection Act 2009 (Sections 48 & 49)'
      : isShortWeight
      ? 'Consumers’ Right Protection Act 2009 (Sections 46 & 47)'
      : 'Consumers’ Right Protection Act 2009 (Sections 45 & 60)';

    const understandingText = isBn
      ? isExpired
        ? 'মেয়াদোত্তীর্ণ ওষুধ বা পণ্য বিক্রি করে আপনার সঙ্গে অন্যায় করা হয়েছে। ৩০ দিনের মধ্যে ভোক্তা অধিকার দপ্তরে অভিযোগ করলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫% আপনি পাবেন।'
        : isMixingFoodHarmful
        ? 'খাবারে স্বাস্থ্যের জন্য ক্ষতিকর বা নিষিদ্ধ কিছু মেশানো গুরুতর অপরাধ। ৩০ দিনের মধ্যে ভোক্তা অধিকার দপ্তরে অভিযোগ করলে দায়ী ব্যক্তির সর্বোচ্চ ৩ বছর কারাদণ্ড বা ২ লাখ টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫% আপনি পাবেন।'
        : isAdulteration
        ? 'ভেজাল পণ্য বা ওষুধ বিক্রি করে ক্রেতাকে ঠকানো গুরুতর অপরাধ। ৩০ দিনের মধ্যে ভোক্তা অধিকার দপ্তরে অভিযোগ করলে বিক্রেতার সর্বোচ্চ ৩ বছর কারাদণ্ড বা ২ লাখ টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫% আপনি পাবেন।'
        : isCounterfeit
        ? 'নকল পণ্য তৈরি বা বিক্রি করে আপনাকে ঠকানো হয়েছে। প্রমাণসহ ৩০ দিনের মধ্যে অভিযোগ করলে দায়ীদের সর্বোচ্চ ৩ বছর কারাদণ্ড বা ২ লাখ টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫% আপনি পাবেন।'
        : isShortMeasure
        ? 'প্রতিশ্রুত পরিমাপের চেয়ে কম দেওয়া ক্রেতার অধিকারের লঙ্ঘন ও অপরাধ। ৩০ দিনের মধ্যে ভোক্তা অধিকার দপ্তরে অভিযোগ করলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫% আপনি পাবেন।'
        : isShortWeight
        ? 'ওজনে কম দেওয়া বা পাল্লায় কারচুপি করা আইনে অপরাধ। ৩০ দিনের মধ্যে ভোক্তা অধিকার দপ্তরে অভিযোগ করলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫% আপনি পাবেন।'
        : 'টাকা নেওয়ার পরও কথা অনুযায়ী পণ্য বা সেবা না দেওয়া আইনে অপরাধ। ৩০ দিনের মধ্যে ভোক্তা অধিকার দপ্তরে অভিযোগ করলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে, আর আদায় করা জরিমানার ২৫% আপনি পাবেন।'
      : isExpired
      ? 'Selling expired medicine or goods is unlawful and puts health at risk. Filing a complaint with the consumer protection office within 30 days can bring up to 1 year in prison or a 50,000 BDT fine for the seller, and you receive 25% of any realized fine.'
      : isMixingFoodHarmful
      ? 'Mixing harmful or banned substances into food is a serious offence. Complaining within 30 days can bring up to 3 years in prison or a 200,000 BDT fine for the offender, and you receive 25% of any realized fine.'
      : isAdulteration
      ? 'Selling adulterated goods or medicine cheats buyers and is a serious offence. Filing a complaint within 30 days can bring up to 3 years in prison or a 200,000 BDT fine for the seller, and you receive 25% of any realized fine.'
      : isCounterfeit
      ? 'Making or selling counterfeit goods is unlawful. Filing a complaint within 30 days can bring up to 3 years in prison or a 200,000 BDT fine for the offender, and you receive 25% of any realized fine.'
      : isShortMeasure
      ? 'Giving less than the promised measure violates your rights as a buyer. Filing a complaint within 30 days can bring up to 1 year in prison or a 50,000 BDT fine for the seller, and you receive 25% of any realized fine.'
      : isShortWeight
      ? 'Giving short weight or tampering with scales is an offence. Filing a complaint within 30 days can bring up to 1 year in prison or a 50,000 BDT fine for the seller, and you receive 25% of any realized fine.'
      : 'Taking your money without delivering the promised goods or service is against the law. Filing a complaint within 30 days can bring up to 1 year in prison or a 50,000 BDT fine for the seller, and you receive 25% of any realized fine.';

    const meaningText = isBn
      ? isExpired
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৫১ অনুযায়ী মেয়াদোত্তীর্ণ ওষুধ বা পণ্য বিক্রি করলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা বা উভয় দণ্ড হতে পারে। ধারা ৬০ অনুযায়ী ঘটনার ৩০ দিনের মধ্যে জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরে লিখিত অভিযোগ করতে হয়, আর ধারা ৭৬(৪) অনুযায়ী বিক্রেতার কাছ থেকে আদায় করা জরিমানার ২৫% অভিযোগকারীকে পুরস্কার হিসেবে দেওয়া হয়।'
        : isMixingFoodHarmful
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪২ অনুযায়ী খাবারে স্বাস্থ্যের জন্য ক্ষতিকর বা নিষিদ্ধ উপাদান মেশালে দায়ী ব্যক্তির সর্বোচ্চ ৩ বছর কারাদণ্ড বা ২ লাখ টাকা পর্যন্ত জরিমানা বা উভয় দণ্ড হতে পারে। ধারা ৬০ অনুযায়ী ৩০ দিনের মধ্যে অভিযোগ দিলে অধিদপ্তর ব্যবস্থা নেয় এবং ধারা ৭৬(৪) অনুযায়ী আদায় করা জরিমানার ২৫% অভিযোগকারী পান।'
        : isAdulteration
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪১ অনুযায়ী জেনেশুনে ভেজাল পণ্য বা ওষুধ বিক্রি করলে বিক্রেতার সর্বোচ্চ ৩ বছর কারাদণ্ড বা ২ লাখ টাকা পর্যন্ত জরিমানা বা উভয় দণ্ড হতে পারে। ধারা ৬০ অনুযায়ী ৩০ দিনের মধ্যে লিখিত অভিযোগ করলে তদন্ত ও জরিমানা হয়, আর ধারা ৭৬(৪) অনুযায়ী আদায় করা জরিমানার ২৫% অভিযোগকারী পান।'
        : isCounterfeit
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৫০ অনুযায়ী নকল পণ্য প্রস্তুত বা উৎপাদন করলে সর্বোচ্চ ৩ বছর কারাদণ্ড বা ২ লাখ টাকা পর্যন্ত জরিমানা বা উভয় দণ্ড হতে পারে। জাল ট্রেডমার্কযুক্ত পণ্য বিক্রির ক্ষেত্রে দণ্ডবিধির ধারা ৪৮৬ এবং প্রতারণায় ভোক্তা আইনের ধারা ৪৫ খাটে। ধারা ৬০ অনুযায়ী ৩০ দিনের মধ্যে অভিযোগ দিলে ব্যবস্থা নেওয়া হয় এবং ধারা ৭৬(৪) অনুযায়ী আদায় করা জরিমানার ২৫% অভিযোগকারী পান।'
        : isShortMeasure
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪৮ ও ৪৯ অনুযায়ী পরিমাপে কম দেওয়া বা মাপার যন্ত্রে কারচুপি করলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে। ধারা ৬০ অনুযায়ী ৩০ দিনের মধ্যে লিখিত অভিযোগ করা যায় এবং ধারা ৭৬(৪) অনুযায়ী আদায় করা জরিমানার ২৫% অভিযোগকারী পান।'
        : isShortWeight
        ? 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪৬ ও ৪৭ অনুযায়ী ওজনে কম দেওয়া বা বাটখারায় কারচুপি করলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে। ধারা ৬০ অনুযায়ী ৩০ দিনের মধ্যে অভিযোগ দিলে ব্যবস্থা নেওয়া হয় এবং ধারা ৭৬(৪) অনুযায়ী আদায় করা জরিমানার ২৫% অভিযোগকারী পান।'
        : 'ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯-এর ধারা ৪৫ অনুযায়ী টাকা নিয়ে প্রতিশ্রুত পণ্য বা সেবা না দিলে বিক্রেতার সর্বোচ্চ ১ বছর কারাদণ্ড বা ৫০,০০০ টাকা পর্যন্ত জরিমানা হতে পারে। ধারা ৬০ অনুযায়ী ঘটনার ৩০ দিনের মধ্যে জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরে লিখিত অভিযোগ দাখিল করতে হয়, এবং ধারা ৭৬(৪) অনুযায়ী বিক্রেতার কাছ থেকে আদায় করা জরিমানার ২৫% অভিযোগকারীকে দেওয়া হয়।'
      : isExpired
      ? 'Under Section 51 of the Consumers’ Right Protection Act 2009, a seller who sells expired medicine or goods faces up to 1 year in prison, a fine of up to 50,000 BDT, or both. Under Section 60, a written complaint must be filed with DNCRP within 30 days, and under Section 76(4), the complainant receives 25% of any administrative fine actually realized from the seller.'
      : isMixingFoodHarmful
      ? 'Under Section 42 of the Consumers’ Right Protection Act 2009, anyone mixing prohibited substances harmful to health into food faces up to 3 years in prison, a fine of up to 200,000 BDT, or both. Filing a complaint with DNCRP within 30 days under Section 60 triggers investigation, and Section 76(4) awards the complainant 25% of any fine realized.'
      : isAdulteration
      ? 'Under Section 41 of the Consumers’ Right Protection Act 2009, knowingly selling adulterated goods or medicine carries up to 3 years in prison, a fine of up to 200,000 BDT, or both. File a written complaint with DNCRP within 30 days under Section 60; under Section 76(4), the complainant receives 25% of any realized fine.'
      : isCounterfeit
      ? 'Under Section 50 of the Consumers’ Right Protection Act 2009, producing counterfeit goods carries up to 3 years in prison or a fine of up to 200,000 BDT. Selling counterfeit trademark goods is covered by Penal Code Section 486, alongside Section 45 for service or product deception. File within 30 days under Section 60; Section 76(4) awards 25% of any fine realized.'
      : isShortMeasure
      ? 'Under Sections 48 and 49 of the Consumers’ Right Protection Act 2009, delivering short measure or tampering with measuring tools carries up to 1 year in prison or a fine of up to 50,000 BDT. File a complaint with DNCRP within 30 days under Section 60; Section 76(4) awards 25% of any realized fine.'
      : isShortWeight
      ? 'Under Sections 46 and 47 of the Consumers’ Right Protection Act 2009, delivering short weight or tampering with scales carries up to 1 year in prison or a fine of up to 50,000 BDT. File within 30 days under Section 60; Section 76(4) awards 25% of any realized fine.'
      : 'Under Section 45 of the Consumers’ Right Protection Act 2009, a seller who takes payment and fails to deliver the agreed goods or service faces up to 1 year in prison or a fine of up to 50,000 BDT. Under Section 60, a written complaint must be filed with DNCRP within 30 days, and under Section 76(4), the complainant receives 25% of any realized fine.';

    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      clarificationQuestions: [],
      userFacts: [
        ...accumulatedFacts,
        {
          fieldId: 'issue_type',
          value: isExpired ? 'consumer_expired_medicine' : 'consumer_fraud',
          status: 'user_confirmed',
          provenance: 'intent_classification',
        },
      ],
      checklist,
      explanation,
      limitations: [
        isBn
          ? 'ধারা ৬০ অনুযায়ী ঘটনার ৩০ দিন অতিক্রান্ত হলে ভোক্তা অধিদপ্তরে অভিযোগ দায়ের করা যায় না।'
          : 'Under Section 60, complaints filed after the 30-day limitation period are time-barred.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: ['dncrp'],
      problemSummary: {
        identifiedIssue: isBn
          ? isExpired
            ? 'মেয়াদোত্তীর্ণ ওষুধ বিক্রয় ও ভোক্তা অধিকার লঙ্ঘন'
            : 'ভোক্তা অধিকার লঙ্ঘন ও অনলাইন ডেলিভারি প্রতারণা'
          : isExpired
          ? 'Sale of Expired Medicine & Consumer Rights Violation'
          : 'Consumer Rights Violation & Commercial Deception',
        understanding: understandingText,
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: headingText,
        meaning: meaningText,
        userRightsAndOptions: isBn
          ? [
              isExpired
                ? 'ধারা ৫১ অনুযায়ী মেয়াদোত্তীর্ণ ওষুধ বিক্রয়কারীর বিরুদ্ধে শাস্তিমূলক পদক্ষেপের দাবি।'
                : 'ধারা ৪৫ অনুযায়ী প্রতিশ্রুত পণ্য বা অর্থ প্রাপ্তির আইনগত দাবি।',
              'জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরে (হটলাইন ১৬১২১) ধারা ৬০ অনুযায়ী ৩০ দিনের মধ্যে লিখিত অভিযোগ দাখিল।',
              'ধারা ৭৬(৪) অনুযায়ী বিক্রেতার ওপর আরোপিত ও আদায়কৃত প্রশাসনিক জরিমানার ২৫ শতাংশ অর্থ পাওয়ার আইনগত অধিকার।'
            ]
          : [
              isExpired
                ? 'Statutory claim against seller of expired medicine under Section 51.'
                : 'Statutory claim for delivery of agreed goods or remedy under Section 45.',
              'Submit a written complaint to DNCRP (hotline 16121) within 30 days under Section 60.',
              'Statutory entitlement to 25% of any realized administrative fine under Section 76(4).'
            ],
        whatToDoNext: isBn
          ? 'ক্রয় রসিদ/ক্যাশ মেমো ও ওষুধের ছবি নিরাপদে রাখুন এবং ৩০ দিনের সময়সীমার মধ্যে ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর বরাবর অভিযোগ দাখিল করুন।'
          : 'Safeguard your purchase receipts and product photos, and file your complaint with DNCRP within the 30-day statutory window.'
      },
      draftOffer: {
        prompt: isBn
          ? 'আপনি কি এই ঘটনার ভিত্তিতে জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর (DNCRP) বরাবর একটি আনুষ্ঠানিক লিখিত অভিযোগ খসড়া প্রস্তুত করতে চান?'
          : 'Would you like to prepare a formal complaint addressed to the Directorate of National Consumer Rights Protection (DNCRP)?',
        documentType: 'dncrp',
        documentTitle: isBn
          ? 'জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর (DNCRP) বরাবর লিখিত অভিযোগ'
          : 'Written Complaint to National Consumer Rights Protection (DNCRP)',
        description: isBn
          ? 'MyLaws আপনার নিশ্চিত তথ্যের ভিত্তিতে ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর বরাবর দাখিলযোগ্য একটি প্রমিত অভিযোগপত্র তৈরি করবে। আপনি বাংলায় সরাসরি সম্পাদনা করে প্রিন্ট-রেডি A4 PDF ডাউনলোড করতে পারবেন।'
          : 'MyLaws will generate a structured complaint addressed to the Consumer Rights Directorate, exportable as an A4 PDF.',
        missingDetails: isBn
          ? ['বিক্রেতা বা প্রতিষ্ঠানের নাম ও যোগাযোগের মাধ্যম', 'লেনদেন বা অর্ডারের তারিখ ও রসিদ নম্বর']
          : ['Vendor/shop name and contact details', 'Transaction date and receipt/order ID']
      }
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 3: THREATS, HARASSMENT, ASSAULT, THEFT & POLICE GD/FIR
  // -------------------------------------------------------------
  if (isGd) {
    const priorIssue = accumulatedFacts.find((f) => f.fieldId === 'issue_type')?.value;
    const historyText = request.conversationHistory?.map((m) => m.content).join(' ') || '';
    const combinedMsg = `${historyText} ${originalMessage}`;

    const isAssault =
      isAssaultOrInjuryQuestion(originalMessage) ||
      priorIssue === 'police_fir_assault' ||
      (isAssaultOrInjuryQuestion(combinedMsg) && !isTheftOrLossQuestion(originalMessage));

    const isTheft =
      !isAssault &&
      (isTheftOrLossQuestion(originalMessage) ||
        (priorIssue?.includes('theft') ?? false) ||
        isTheftOrLossQuestion(combinedMsg));

    // Echo the citizen's own words: name a bike or a weapon only if they did.
    const saidBike = /\b(bike|motorbike|motorcycle|scooter)\b|বাইক|মোটরসাইকেল/i.test(effectiveQuery);
    const vehicleWordBn = saidBike ? 'বাইক' : 'যানবাহন';
    const vehicleWordEn = saidBike ? 'motorbike' : 'vehicle';
    const saidWeapon = /\b(knife|blade|weapon|machete|churi\s+diye|chaku|dao)\b|ছুরি|চাকু|অস্ত্র|কুপি/i.test(effectiveQuery);
    const hasVehicleInQuery = /\b(bike|motorbike|motorcycle|scooter|gari|car|cycle|bicycle|cng|বাইক|মোটরসাইকেল|গাড়ি|স্কুটার|সাইকেল|যানবাহন)\b/i.test(originalMessage);
    const hasShopInQuery = /\b(dokan|shop|store|maal|goods|inventory|bazar|market|ব্যবসা|দোকান|মালামাল|মাল|গুদাম)\b/i.test(originalMessage);
    const hasMobileInQuery = /\b(mobile|phone|handset|imei|sim|মোবাইল|ফোন|হ্যান্ডসেট|সিম)\b/i.test(originalMessage);

    const isVehicleTheft =
      isTheft &&
      (hasVehicleInQuery ||
        (!hasShopInQuery && !hasMobileInQuery && (
          /\b(bike|motorbike|motorcycle|scooter|gari|car|cycle|bicycle|cng|বাইক|মোটরসাইকেল|গাড়ি|স্কুটার|সাইকেল|যানবাহন)\b/i.test(combinedMsg) ||
          priorIssue === 'police_gd_vehicle_theft'
        )));

    const isShopTheft =
      isTheft &&
      !isVehicleTheft &&
      (hasShopInQuery ||
        (!hasVehicleInQuery && !hasMobileInQuery && (
          /\b(dokan|shop|store|maal|goods|inventory|bazar|market|ব্যবসা|দোকান|মালামাল|মাল|গুদাম)\b/i.test(combinedMsg) ||
          priorIssue === 'police_fir_shop_theft'
        )));

    const isMobileTheft =
      isTheft &&
      !isVehicleTheft &&
      !isShopTheft &&
      (hasMobileInQuery ||
        (!hasVehicleInQuery && !hasShopInQuery && (
          /\b(mobile|phone|handset|imei|sim|মোবাইল|ফোন|হ্যান্ডসেট|সিম)\b/i.test(combinedMsg) ||
          priorIssue === 'police_gd_theft'
        )));

    let placeFact = accumulatedFacts.find((f) => f.fieldId === 'place' && f.value.trim().length > 0);
    let dateFact = accumulatedFacts.find((f) => f.fieldId === 'incident_date' && f.value.trim().length > 0);

    // Check request.location / request.date if not already in facts
    if (!placeFact && request.location && request.location.trim().length > 0) {
      placeFact = {
        fieldId: 'place',
        value: request.location.trim(),
        status: 'user_reported',
        provenance: 'request_location',
      };
      accumulatedFacts.push(placeFact);
    }

    if (!dateFact && request.date && request.date.trim().length > 0) {
      dateFact = {
        fieldId: 'incident_date',
        value: request.date.trim(),
        status: 'user_reported',
        provenance: 'request_date',
      };
      accumulatedFacts.push(dateFact);
    }

    // Auto-extract common date/time mentions from text if still missing
    if (!dateFact) {
      const timeMatch = originalMessage.match(
        /\b(?:today|yesterday|tonight|this morning|last night|আজ|গতকাল|গতরাত|কালকে\s*রাতে|রাতে)(?:\s+(?:at\s+)?\d{1,2}(?::\d{2})?\s*(?:am|pm|ঘণ্টায়|টায়)?)?/i
      );
      if (timeMatch) {
        dateFact = {
          fieldId: 'incident_date',
          value: timeMatch[0].trim(),
          status: 'inferred',
          provenance: 'text_extraction',
        };
        accumulatedFacts.push(dateFact);
      }
    }


    const checklist: ChecklistStep[] = isAssault
      ? [
          {
            id: 'step-assault-1',
            text: isBn
              ? 'অবিলম্বে নিকটস্থ সরকারি হাসপাতাল বা উপজেলা স্বাস্থ্য কমপ্লেক্সে জরুরি চিকিৎসা গ্রহণ করুন এবং চিকিৎসকের ইনজুরি সার্টিফিকেট (জখমী সনদ) সংগ্রহ করুন।'
              : 'Immediately seek treatment at the nearest government hospital/Upazila Health Complex and secure a certified Medical Injury Report.',
            sourceIds: ['penal-323'],
            condition: isBn ? 'ডাক্তারী জখমী সনদ মামলার প্রধান সাক্ষ্য-প্রমাণ' : 'Medical Injury Certificate is primary prosecution evidence',
            requiredDocuments: isBn ? ['হাসপাতালের জরুরি প্রেসক্রিপশন ও চিকিৎসার রসিদ', 'চিকিৎসকের অফিসিয়াল ইনজুরি সার্টিফিকেট'] : ['Hospital emergency prescription & receipt', 'Certified Medical Injury Report'],
            helpfulEvidence: isBn ? ['আঘাত ও ক্ষতের স্পষ্ট ছবি', 'রক্তাক্ত কাপড় ও ক্ষতের বিবরণ'] : ['Clear photos of wounds', 'Preserved bloodstained clothes'],
          },
          {
            id: 'step-assault-2',
            text: isBn
              ? 'আক্রমণকারী যদি আশেপাশে থাকে বা পুনরায় কোনো শারীরিক বিপদের আশঙ্কা থাকে, তবে তাৎক্ষণিক জাতীয় জরুরি সেবা ৯৯৯ নম্বরে ফোন দিয়ে পুলিশি সুরক্ষা নিন।'
              : 'If the assailant poses ongoing danger or remains nearby, call the 999 National Emergency Service for immediate police protection.',
            condition: isBn ? 'তাৎক্ষণিক জীবনের নিরাপত্তা' : 'Immediate personal security',
          },
          {
            id: 'step-assault-3',
            text: isBn
              ? 'সংশ্লিষ্ট এলাকার থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর ফৌজদারি কার্যবিধির ১৫৪ ধারা অনুযায়ী নিয়মিত এজাহার (FIR) দায়ের করুন।'
              : 'Lodge a formal First Information Report (FIR) under CrPC Section 154 addressed to the Officer-in-Charge (OC) of the local police station.',
            sourceIds: ['crpc-154', 'penal-323', 'police-44-gd'],
            officeId: policeGdOffice.id,
          },
          {
            id: 'step-assault-4',
            text: isBn
              ? 'আক্রমণকারীর পরিচয়, ব্যবহৃত অস্ত্রের বিবরণ ও প্রত্যক্ষদর্শীদের সাক্ষ্য থানা তদন্তকারী কর্মকর্তার (IO) নিকট লিপিবদ্ধ নিশ্চিত করুন।'
              : 'Provide assailant details, weapon description, and witness contacts to the police investigation officer for prompt arrest.',
            sourceIds: ['police-44-gd'],
            officeId: policeGdOffice.id,
          },
        ]
      : isShopTheft
      ? [
          {
            id: 'step-shop-1',
            text: isBn
              ? 'চুরি হওয়া সকল মালামালের সুনির্দিষ্ট তালিকা, ব্র্যান্ড, পরিমাণ ও আনুমানিক মূল্যের হিসাব ক্যাশ মেমো/ভাউচারসহ প্রস্তুত করুন।'
              : 'Compile an itemized list of all stolen goods, brands, quantities, and approximate valuations supported by cash memos/invoices.',
            sourceIds: ['penal-380'],
            condition: isBn ? 'ক্ষতির সুনির্দিষ্ট পরিমাণ নির্ধারণ' : 'Itemized valuation of loss required',
            requiredDocuments: isBn
              ? ['দোকানের ট্রেড লাইসেন্স বা বরাদ্দপত্র', 'চুরি হওয়া মালের ক্রয় রসিদ বা ইনভেন্টরি লগ', 'জাতীয় পরিচয়পত্র (NID)']
              : ['Shop trade license or tenancy deed', 'Purchase invoices or inventory stock log', 'National ID (NID)'],
            helpfulEvidence: isBn
              ? ['সিসিটিভি ক্যামেরার ভিডিও ফুটেজ (পেনড্রাইভে সংরক্ষিত)', 'তালা ভাঙা বা কাটার স্পষ্ট ছবি', 'দোকানের কর্মচারী বা প্রতিবেশীদের সাক্ষ্য']
              : ['CCTV camera footage on pen drive', 'Clear photos of broken locks or forced entry', 'Witness contact details'],
          },
          {
            id: 'step-shop-2',
            text: isBn
              ? 'দোকান ও ব্যবসা প্রতিষ্ঠানের সিসিটিভি ফুটেজ তাৎক্ষণিকভাবে পেনড্রাইভে ব্যাকআপ নিন এবং ঘটনার স্থান অবিকৃত রাখুন।'
              : 'Immediately backup shop CCTV footage onto a pen drive and preserve physical crime scene evidence.',
            sourceIds: ['police-44-gd'],
            condition: isBn ? 'ডিজিটাল ও পারিপার্শ্বিক প্রমাণ সংরক্ষণ' : 'Digital and forensic evidence preservation',
          },
          {
            id: 'step-shop-3',
            text: isBn
              ? 'সংশ্লিষ্ট এলাকার থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর দণ্ডবিধির ৩৮০ ধারায় নিয়মিত ফৌজদারি এজাহার (FIR) বা সাধারণ ডায়েরি দাখিল করুন।'
              : 'Lodge a formal First Information Report (FIR) under Section 380 of the Penal Code addressed to the local Thana Officer-in-Charge (OC).',
            sourceIds: ['penal-380', 'police-44-gd'],
            officeId: policeGdOffice.id,
          },
          {
            id: 'step-shop-4',
            text: isBn
              ? 'থানা পুলিশ মামলা গ্রহণে কালক্ষেপণ করলে সার্কেল এএসপি বরাবরে লিখিত অভিযোগ বা সিআর মামলা (CrPC 156(3)) দায়ের করার প্রস্তুতি রাখুন।'
              : 'If Thana delays case registration, escalate to the Circle ASP or file a direct CR complaint under CrPC Section 156(3).',
            sourceIds: ['police-44-gd'],
            officeId: nationalLegalAid.id,
          },
        ]
      : isVehicleTheft
      ? [
          {
            id: 'step-vehicle-1',
            text: isBn
              ? 'বাইকের বিআরটিএ রেজিস্ট্রেশন সনদ (Smart Card বা Blue Book), ইঞ্জিন নম্বর, চেসিস নম্বর এবং ট্যাক্স টোকেন এক জায়গায় গুছিয়ে নিন।'
              : 'Collect your BRTA Vehicle Registration Certificate (Smart Card / Blue Book), Engine Number, Chassis Number, and Tax Token.',
            sourceIds: ['penal-379'],
            condition: isBn ? 'গাড়ির সুনির্দিষ্ট পরিচয় ও মালিকানা প্রমাণ' : 'Proof of vehicle ownership and identification numbers',
            requiredDocuments: isBn
              ? ['বিআরটিএ রেজিস্ট্রেশন সার্টিফিকেট / ব্লু-বুক', 'ইঞ্জিন ও চেসিস নম্বর সম্বলিত কর টোকেন / রসিদ', 'জাতীয় পরিচয়পত্র (NID)']
              : ['BRTA Registration Smart Card / Blue Book', 'Tax token with Engine & Chassis numbers', 'National ID (NID)'],
            helpfulEvidence: isBn
              ? ['যানবাহন ক্রয়ের রসিদ বা শোরুম ক্যাশ মেমো', 'যানবাহনের স্পষ্ট ছবি (রঙ ও শনাক্তকরণ চিহ্ন)']
              : ['Original sales receipt / invoice', 'Clear photograph of the vehicle'],
          },
          {
            id: 'step-vehicle-2',
            text: isBn
              ? 'চুরির স্থান (রাস্তা, গ্যারেজ বা বাজার) ও আশপাশের সিসিটিভি ক্যামেরা ফুটেজ দ্রুত সংগ্রহ ও পেনড্রাইভে ব্যাকআপ রাখুন।'
              : 'Immediately secure and backup CCTV camera footage covering the parking area or street on a pen drive.',
            sourceIds: ['police-44-gd'],
            condition: isBn ? 'চোর শনাক্তকরণ ও ঘটনার সময় প্রমাণ' : 'Forensic proof of incident timing and perpetrator identification',
            helpfulEvidence: isBn
              ? ['পার্কিংয়ের সিসিটিভি ভিডিও ক্লিপ (পেনড্রাইভে)', 'পার্কিং স্লিপ বা টিকিট (যদি থাকে)', 'প্রত্যক্ষদর্শীর বিবরণ']
              : ['CCTV clip on pen drive', 'Parking slip or token', 'Eyewitness accounts'],
          },
          {
            id: 'step-vehicle-3',
            text: isBn
              ? 'যে এলাকা থেকে বাইকটি চুরি হয়েছে, সেই এলাকার সংশ্লিষ্ট থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর সাধারণ ডায়েরি (GD) বা নিয়মিত ফৌজদারি এজাহার (FIR) দায়ের করুন।'
              : 'Lodge a formal General Diary (GD) or First Information Report (FIR) addressed to the local Thana Officer-in-Charge (OC).',
            sourceIds: ['penal-379', 'police-44-gd'],
            officeId: policeGdOffice.id,
          },
          {
            id: 'step-vehicle-4',
            text: isBn
              ? 'থানার মাধ্যমে হাইওয়ে ও জেলা চেকপোস্টে তাৎক্ষণিক ওয়্যারলেস বার্তা (W/T alert) পাঠানো নিশ্চিত করুন এবং বিআরটিএ-তে জিডি কপি দিয়ে গাড়ির ডিজিটাল মালিকানা হস্তান্তর লক করার আবেদন দিন।'
              : 'Request Thana duty officers to broadcast an immediate highway checkpoint wireless alert (W/T), and submit the GD copy to BRTA to lock ownership transfer.',
            sourceIds: ['police-44-gd'],
            officeId: policeGdOffice.id,
          },
        ]
      : isMobileTheft
      ? [
          {
            id: 'step-theft-1',
            text: isBn
              ? 'ফোনের ক্রয় রসিদ বা বক্স থেকে ১৫ ডিজিটের আইএমইআই (IMEI) নম্বর, মডেল ও রঙের বিবরণ সংরক্ষণ করুন।'
              : 'Collect your 15-digit IMEI number, handset model, and brand details from the phone box or receipt.',
            sourceIds: ['penal-379'],
            condition: isBn ? 'ডিভাইসের সঠিক শনাক্তকরণ' : 'Handset identification details required',
            requiredDocuments: isBn ? ['ক্রয় মেমো বা ফোন বক্স', 'জাতীয় পরিচয়পত্র (NID)'] : ['Purchase receipt or phone box', 'National ID (NID)'],
          },
          {
            id: 'step-theft-2',
            text: isBn
              ? 'মোবাইল অপারেটরের হেল্পলাইনে কল করে বা কাস্টমার কেয়ারে গিয়ে চুরি হওয়া সিম কার্ডটি দ্রুত বন্ধ (Bar/Deactivate) করুন।'
              : 'Call your mobile operator’s helpline or visit its customer care to block the stolen SIM card quickly, so it cannot be used for OTP fraud.',
            sourceIds: ['penal-379'],
            condition: isBn ? 'আর্থিক ও পরিচয় জালিয়াতি রোধ' : 'Prevent OTP and financial fraud',
          },
          {
            id: 'step-theft-3',
            text: isBn
              ? 'যে এলাকায় ঘটনাটি ঘটেছে, সেই থানায় গিয়ে এজাহার (মামলা) দিন, শুধু জিডি নয়। চুরি আমলযোগ্য অপরাধ, ধারা ১৫৪ অনুযায়ী থানাকে তা লিখে নিতে হয়।'
              : 'File an FIR (a case) at the police station of the area, not just a GD. Theft is a cognizable offence, and under section 154 the station must record it.',
            sourceIds: ['crpc-154', 'police-44-gd'],
            officeId: policeGdOffice.id,
          },
          {
            id: 'step-theft-4',
            text: isBn
              ? 'মামলা বা জিডির নম্বর ও আইএমইআই বিবরণ থানা ডিউটি অফিসার ও সিআইডি সাইবার পুলিশ ইউনিটে প্রদান করে হ্যান্ডসেট ট্র্যাকিং নিশ্চিত করুন।'
              : 'Give the case or GD number and the IMEI to the Thana investigation officer for electronic tracking and handset recovery.',
            sourceIds: ['police-44-gd'],
            officeId: policeGdOffice.id,
          },
        ]
      : isTheft
      ? [
          {
            id: 'step-prop-1',
            text: isBn
              ? 'চুরি হওয়া মালামালের সুনির্দিষ্ট তালিকা, ক্রয় রসিদ, সিরিয়াল নম্বর বা শনাক্তকরণ বিবরণ সংগ্রহ করুন।'
              : 'Compile a list of missing property, purchase receipts, serial numbers, and identifying marks.',
            sourceIds: ['penal-379'],
            condition: isBn ? 'সম্পত্তির সঠিক মালিকানা ও মূল্য নির্ধারণ' : 'Proof of ownership and property valuation',
            requiredDocuments: isBn ? ['ক্রয় রসিদ বা ভাউচার', 'জাতীয় পরিচয়পত্র (NID)'] : ['Purchase receipt or invoice', 'National ID (NID)'],
          },
          {
            id: 'step-prop-2',
            text: isBn
              ? 'ঘটনার স্থান ও সম্ভাব্য প্রত্যক্ষদর্শীদের সাক্ষ্য কিংবা আশপাশের সিসিটিভি ফুটেজ সংগ্রহ করে রাখুন।'
              : 'Preserve physical evidence, eyewitness details, and any nearby CCTV camera footage.',
            condition: isBn ? 'ঘটনার প্রামাণিক রেকর্ড সংরক্ষণ' : 'Preserve corroborating evidence',
          },
          {
            id: 'step-prop-3',
            text: isBn
              ? 'যে এলাকায় ঘটনাটি ঘটেছে, সেই থানায় গিয়ে এজাহার (মামলা) দিন, শুধু জিডি নয়। চুরি আমলযোগ্য অপরাধ, ধারা ১৫৪ অনুযায়ী থানাকে তা লিখে নিতে হয়।'
              : 'File an FIR (a case) at the police station of the area, not just a GD. Theft is a cognizable offence, and under section 154 the station must record it.',
            sourceIds: ['crpc-154', 'police-44-gd'],
            officeId: policeGdOffice.id,
          },
          {
            id: 'step-prop-4',
            text: isBn
              ? 'মামলা বা জিডির নম্বর সংগ্রহ করে থানার দায়িত্বপ্রাপ্ত তদন্তকারী কর্মকর্তার সাথে নিয়মিত যোগাযোগ বজায় রাখুন।'
              : 'Get the case or GD number and coordinate with the assigned investigation officer for recovery.',
            sourceIds: ['police-44-gd'],
            officeId: policeGdOffice.id,
          },
        ]
      : [
          {
            id: 'step-gd-1',
            text: isBn
              ? 'হুমকির ডিজিটাল প্রমাণাদি (কল রেকর্ডিং, এসএমএস, ফেসবুক মেসেঞ্জার বা হোয়াটসঅ্যাপের স্ক্রিনশট) নিরাপদে সংরক্ষণ ও ব্যাকআপ নিন।'
              : 'Preserve digital evidence safely (call recordings, SMS, Facebook Messenger/WhatsApp screenshots) with timestamps.',
            sourceIds: ['penal-503'],
            condition: isBn ? 'ডিজিটাল প্রমাণ সংরক্ষণ আবশ্যক' : 'Preserve digital evidence without alteration',
            requiredDocuments: isBn ? ['হুমকির স্ক্রিনশট বা মেসেজ কপি', 'হুমকিদাতার নম্বর বা প্রোফাইল'] : ['Threat screenshots/messages', 'Sender phone or profile link'],
            helpfulEvidence: isBn ? ['কল লগ বা অডিও রেকর্ডিং', 'ঘটনার সময়কাল ও প্রত্যক্ষদর্শী'] : ['Call logs or audio clips', 'Timeline and witnesses'],
          },
          {
            id: 'step-gd-2',
            text: isBn
              ? 'হুমকিদাতার সাথে কোনো প্রকার উত্তপ্ত বাক্যবিনিময় বা পাল্টা হুমকি প্রদান থেকে সম্পূর্ণ বিরত থাকুন।'
              : 'Avoid confronting, engaging in arguments, or counter-threatening the sender.',
            condition: isBn ? 'ব্যক্তিগত নিরাপত্তা রক্ষা' : 'Personal safety first',
          },
          {
            id: 'step-gd-3',
            text: isBn
              ? 'সংশ্লিষ্ট এলাকার থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর সাধারণ ডায়েরি (GD) করার জন্য একটি প্রমিত লিখিত আবেদন প্রস্তুত করুন।'
              : 'Prepare a structured General Diary (GD) application addressed to the Officer-in-Charge of the local police station.',
            sourceIds: ['penal-507'],
            officeId: policeGdOffice.id,
          },
          {
            id: 'step-gd-4',
            text: isBn
              ? 'যদি তাৎক্ষণিক শারীরিক আক্রমণ বা গুরুতর বিপদের আশঙ্কা থাকে, তবে কোনো আনুষ্ঠানিকতার অপেক্ষা না করে সরাসরি জাতীয় জরুরি সেবা ৯৯৯ নম্বরে কল দিন।'
              : 'If there is immediate physical danger, call the 999 National Emergency Service without delay for police protection.',
            sourceIds: [],
            officeId: policeGdOffice.id,
          },
        ];

    const explanation: Claim[] = isAssault
      ? [
          {
            text: isBn
              ? 'দণ্ডবিধি, ১৮৬০-এর ধারা ৩২৩ ও ৩২৪ অনুযায়ী ধারালো অস্ত্র বা ছুরি দিয়ে কাউকে শারীরিক আঘাত বা জখম করা একটি আমলযোগ্য গুরুতর ফৌজদারি অপরাধ।'
              : 'Under Sections 323 and 324 of the Penal Code 1860, voluntarily causing hurt by dangerous weapons or cutting instruments is a serious cognizable crime.',
            sourceIds: ['penal-323', 'penal-324'],
          },
          {
            text: isBn
              ? 'ফৌজদারি কার্যবিধি ১৫৪ ধারা অনুযায়ী থানার ভারপ্রাপ্ত কর্মকর্তা আমলযোগ্য অপরাধের এজাহার (FIR) নথিভুক্ত করতে বাধ্য এবং ধারা ৫৪ অনুযায়ী পরোয়ানা ছাড়াই আসামিকে গ্রেফতারের ক্ষমতা রাখেন।'
              : 'Under CrPC Section 154, the Officer-in-Charge is required to record an FIR for cognizable crimes and possesses statutory power under Section 54 to arrest suspects without a warrant.',
            sourceIds: ['crpc-154', 'crpc-54', 'police-44-gd'],
          },
        ]
      : isVehicleTheft
      ? [
          {
            text: isBn
              ? 'দণ্ডবিধি, ১৮৬০-এর ধারা ৩৭৯ অনুযায়ী কারো সম্মতি ছাড়া যেকোনো যানবাহন নিয়ে যাওয়া চুরির অপরাধ, যাতে ৩ বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড হতে পারে। তালা ভেঙে গ্যারেজ বা বাড়ি থেকে নিলে ধারা ৩৮০-তে ৭ বছর পর্যন্ত কারাদণ্ড হতে পারে।'
              : 'Under Section 379 of the Penal Code 1860, stealing a vehicle is a criminal theft punishable with up to 3 years imprisonment or fine (or up to 7 years under Section 380 if stolen from a garage or building).',
            sourceIds: ['penal-379', 'penal-380'],
          },
          {
            text: isBn
              ? 'পুলিশ আইন ১৮৬১-এর ধারা ৪৪ ও ফৌজদারি কার্যবিধি অনুযায়ী থানায় জিডি লিপিবদ্ধ করার পর পুলিশ তাৎক্ষণিক সব চেকপোস্টে ওয়্যারলেস বার্তা পাঠিয়ে চোরাই গাড়ি আটকে দেওয়ার আইনি এখতিয়ার রাখে।'
              : 'Under Section 44 of the Police Act 1861, recording a GD empowers police to broadcast highway checkpoint alerts and initiate statutory vehicle tracking.',
            sourceIds: ['police-44-gd'],
          },
        ]
      : isShopTheft
      ? [
          {
            text: isBn
              ? 'দণ্ডবিধি, ১৮৬০-এর ধারা ৩৮০ অনুযায়ী কোনো দোকান, গুদাম, ব্যবসা প্রতিষ্ঠান বা ভবন থেকে মালামাল চুরি করা একটি মারাত্মক আমলযোগ্য অপরাধ, যাতে ৭ বছর পর্যন্ত কারাদণ্ড ও অর্থদণ্ড হতে পারে।'
              : 'Under Section 380 of the Penal Code 1860, theft committed in a shop, building, or warehouse is a serious cognizable crime punishable with imprisonment for up to 7 years and fine.',
            sourceIds: ['penal-380'],
          },
          {
            text: isBn
              ? 'ফৌজদারি কার্যবিধি ১৫৪ ধারা অনুযায়ী থানার ভারপ্রাপ্ত কর্মকর্তা দোকান চুরির ঘটনায় এজাহার (FIR) নথিভুক্ত করতে বাধ্য এবং ধারা ৫৪ অনুযায়ী পরোয়ানা ছাড়াই তদন্ত ও আসামি গ্রেফতারের ক্ষমতা রাখেন।'
              : 'Under CrPC Section 154, the Officer-in-Charge is legally required to record an FIR for shop theft, and police hold statutory power to recover stolen inventory.',
            sourceIds: ['police-44-gd'],
          },
        ]
      : isMobileTheft
      ? [
          {
            text: isBn
              ? 'দণ্ডবিধি, ১৮৬০-এর ধারা ৩৭৯ অনুযায়ী বিনা অনুমতিতে কারো মোবাইল ফোন নিয়ে যাওয়া চুরির অপরাধ, যাতে ৩ বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড হতে পারে।'
              : 'Under Section 379 of the Penal Code 1860, stealing a mobile phone constitutes criminal theft punishable with up to 3 years imprisonment or fine.',
            sourceIds: ['penal-379'],
          },
          {
            text: isBn
              ? 'পুলিশ আইন ১৮৬১-এর ধারা ৪৪ অনুযায়ী থানায় সাধারণ ডায়েরি (GD) করে হারানো বা চুরি যাওয়া ফোনের আইএমইআই সরকারিভাবে ট্র্যাক ও ব্লক করার আইনি অধিকার রয়েছে।'
              : 'Section 44 of the Police Act 1861 establishes the right to lodge a GD to record stolen phones and initiate electronic IMEI tracking.',
            sourceIds: ['police-44-gd'],
          },
        ]
      : isTheft
      ? [
          {
            text: isBn
              ? 'দণ্ডবিধি, ১৮৬০-এর ধারা ৩৭৯ অনুযায়ী বিনা অনুমতিতে কারো অধিকারভুক্ত যেকোনো অস্থাবর সম্পত্তি নিয়ে যাওয়া চুরির অপরাধ, যাতে ৩ বছর পর্যন্ত কারাদণ্ড বা অর্থদণ্ড হতে পারে।'
              : 'Under Section 379 of the Penal Code 1860, whoever commits theft shall be punished with imprisonment for up to three years, or with fine, or with both.',
            sourceIds: ['penal-379'],
          },
          {
            text: isBn
              ? 'পুলিশ আইন ১৮৬১-এর ধারা ৪৪ ও ফৌজদারি কার্যবিধি ১৫৫ অনুযায়ী থানায় সাধারণ ডায়েরি (GD) করে হারানো বা চুরি যাওয়া সম্পদের সরকারি রেকর্ড রাখা ও ট্র্যাকিংয়ের অধিকার রয়েছে।'
              : 'Section 44 of the Police Act 1861 and CrPC Section 155 establish the right to lodge a General Diary (GD) to record stolen or lost property and initiate formal law enforcement tracking.',
            sourceIds: ['police-44-gd'],
          },
        ]
      : [
          {
            text: isBn
              ? 'দণ্ডবিধি, ১৮৬০-এর ধারা ৫০৩ অনুযায়ী কাউকে শারীরিক, মানসিক, সামাজিক সুনাম বা সম্পত্তির ক্ষতির হুমকি দেওয়া অপরাধমূলক ভীতি প্রদর্শন (Criminal Intimidation)।'
              : 'Under Section 503 of the Penal Code 1860, threatening injury to person, reputation, or property constitutes criminal intimidation.',
            sourceIds: ['penal-503'],
          },
          {
            text: isBn
              ? 'ধারা ৫০৬ অনুযায়ী হুমকির শাস্তি সর্বোচ্চ ২ বছর কারাদণ্ড; তবে হত্যার বা গুরুতর জখমের হুমকি হলে সর্বোচ্চ ৭ বছর পর্যন্ত কারাদণ্ড হতে পারে।'
              : 'Under Section 506, criminal intimidation is punishable with up to 2 years in prison; a threat to kill or cause grievous hurt can bring up to 7 years.',
            sourceIds: ['penal-506'],
          },
          {
            text: isBn
              ? 'ধারা ৫০৭ অনুযায়ী বেনামি বার্তা বা ভুয়া একাউন্ট ব্যবহার করে পরিচয় গোপন রেখে হুমকি দেওয়া হলে তা অতিরিক্ত শাস্তিযোগ্য অপরাধ।'
              : 'Section 507 provides enhanced penalties for criminal intimidation committed by anonymous communications or hidden identities.',
            sourceIds: ['penal-507'],
          },
        ];

    const clarificationQuestions: ClarificationQuestion[] = [];
    const questions: string[] = [];

    // The answer does not depend on the place or the time; the GD draft asks for them in its own form.

    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: questions.length > 0 ? 'clarifying' : 'completed',
      questions,
      clarificationQuestions,
      userFacts: [
        ...accumulatedFacts,
        {
          fieldId: 'issue_type',
          value: isAssault
            ? 'police_fir_assault'
            : isVehicleTheft
            ? 'police_gd_vehicle_theft'
            : isShopTheft
            ? 'police_fir_shop_theft'
            : isMobileTheft
            ? 'police_gd_theft'
            : isTheft
            ? 'police_gd_property_theft'
            : 'police_gd_threat',
          status: questions.length > 0 ? 'inferred' : 'user_confirmed',
          provenance: 'intent_classification',
        },
      ],
      checklist,
      explanation,
      limitations: [
        isBn
          ? 'জিডি বা এজাহার কোনো চূড়ান্ত আদালত রায় নয়; এটি আইনগত প্রাথমিক তথ্য নথিভুক্তকরণ ও তদন্ত শুরুর প্রক্রিয়া।'
          : 'A GD or FIR is an official statutory record initiating investigation, not a final court judgment.',
        isBn
          ? 'পুলিশের এজাহার ও জিডি গ্রহণের প্রক্রিয়া সংশ্লিষ্ট থানার দায়িত্বপ্রাপ্ত কর্মকর্তার এখতিয়ারভুক্ত।'
          : 'Registration of an FIR or GD remains subject to the assessment of the Officer-in-Charge.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: ['gd'],
      problemSummary: {
        identifiedIssue: isAssault
          ? isBn
            ? 'মারধর, ধারালো অস্ত্রের আঘাত ও ফৌজদারি এজাহার (FIR)'
            : 'Physical Assault, Weapon Injury & Criminal FIR'
          : isVehicleTheft
          ? isBn
            ? 'মোটরসাইকেল / বাইক চুরি ও আইনগত উদ্ধার পদক্ষেপ (জিডি/এজাহার)'
            : 'Motorbike / Vehicle Theft & Police Recovery (GD/FIR)'
          : isShopTheft
          ? isBn
            ? 'দোকান থেকে মালামাল চুরি ও ফৌজদারি এজাহার (FIR / দণ্ডবিধি ৩৮০ ধারা)'
            : 'Shop Burglary / Theft & Criminal FIR (Penal Code Section 380)'
          : isMobileTheft
          ? isBn
            ? 'মোবাইল ফোন চুরি ও সাধারণ ডায়েরি (জিডি)'
            : 'Mobile Phone Theft & Police General Diary (GD)'
          : isTheft
          ? isBn
            ? 'মালামাল / সম্পত্তি চুরি ও সাধারণ ডায়েরি (জিডি)'
            : 'Property Theft & Police General Diary (GD)'
          : isBn
          ? 'অপরিচিত ব্যক্তি কর্তৃক হুমকি ও নিরাপত্তা ঝুঁকি (Criminal Intimidation)'
          : 'Criminal Intimidation & Personal Security Threat',
        understanding: isAssault
          ? isBn
            ? saidWeapon
              ? 'খুবই দুঃখজনক ও ভয়ের ঘটনা; এই মুহূর্তে আপনার নিরাপত্তা আর চিকিৎসাই আগে। ইচ্ছাকৃতভাবে আঘাত করা অপরাধ, তাই সরকারি হাসপাতালে চিকিৎসা ও জখমের সনদ নিয়ে থানায় এজাহার করলে পুলিশ তদন্ত ও ব্যবস্থা নেবে।'
              : 'খুবই দুঃখজনক ও ভয়ের ঘটনা; এই মুহূর্তে আপনার নিরাপত্তা আর চিকিৎসাই আগে। ইচ্ছাকৃতভাবে আঘাত করা অপরাধ, তাই সরকারি হাসপাতালে চিকিৎসা ও জখমের সনদ নিয়ে থানায় এজাহার করলে পুলিশ তদন্ত ও ব্যবস্থা নেবে।'
            : saidWeapon
              ? 'I am very sorry this happened; right now your safety and medical care come first. Hurting someone on purpose is a crime, and once you get treated and take an injury report, you can file an FIR so police investigate and take action.'
              : 'I am very sorry this happened; right now your safety and medical care come first. Hurting someone on purpose is a crime, and once you get treated and take an injury report, you can file an FIR so police investigate and take action.'
          : isVehicleTheft
          ? isBn
            ? `আপনার ${vehicleWordBn} চুরি হওয়া খুবই দুশ্চিন্তার। কাগজপত্র নিয়ে দ্রুত থানায় জিডি বা এজাহার করলে পুলিশ সব চেকপোস্টে সতর্কবার্তা পাঠিয়ে উদ্ধারের ব্যবস্থা নেবে; এই চুরির জন্য আসামির সর্বোচ্চ ৩ বছর (বা তালা ভেঙে বাড়ি/গ্যারেজ থেকে নিলে ৭ বছর) পর্যন্ত জেল হতে পারে।`
            : `Having your ${vehicleWordEn} stolen is upsetting. Filing a GD or FIR promptly lets police alert checkpoints and trace it, and offenders face up to 3 years in prison (or up to 7 years if stolen from a building or locked garage).`
          : isShopTheft
          ? isBn
            ? 'দোকান থেকে মাল চুরি হওয়া বড় আর্থিক ক্ষতি ও গুরুতর অপরাধ। মালামালের তালিকা ও প্রমাণ নিয়ে দ্রুত থানায় এজাহার বা জিডি করুন; দোকান চুরির জন্য আসামির সর্বোচ্চ ৭ বছর পর্যন্ত জেল হতে পারে।'
            : 'Goods stolen from a shop are a serious financial loss and a crime. File an FIR or GD promptly with a list of items and proof; offenders face up to 7 years in prison.'
          : isMobileTheft
          ? isBn
            ? 'ফোন চুরি হওয়া খুবই ঝামেলার। দ্রুত থানায় জিডি করলে ফোন ট্র্যাক করে উদ্ধারের প্রক্রিয়া শুরু ও অপব্যবহার ঠেকানো যায়, এবং চোরের সর্বোচ্চ ৩ বছর পর্যন্ত জেল হতে পারে।'
            : 'Having your phone stolen is stressful. Filing a GD quickly helps stop misuse and starts tracking and recovery, and the offender faces up to 3 years in prison.'
          : isTheft
          ? isBn
            ? 'জিনিসপত্র চুরি হওয়া খুবই কষ্টের। থানায় জিডি করলে পুলিশ তদন্ত ও উদ্ধারের প্রক্রিয়া শুরু করবে, এবং চোরের সর্বোচ্চ ৩ বছর পর্যন্ত জেল বা জরিমানা হতে পারে।'
            : 'Having your things stolen is upsetting. Filing a GD starts official recovery and investigation, and the offender faces up to 3 years in prison or a fine.'
          : isBn
          ? 'হুমকি পাওয়া খুবই চাপের; তবে আপনি একা নন। কাউকে ভয় দেখানো অপরাধ, তাই প্রমাণ রেখে থানায় জিডি করলে পুলিশ আপনাকে সুরক্ষা ও আইনগত ব্যবস্থা নেবে।'
          : 'Being threatened is frightening, but you are not alone. Threatening someone is a crime; keep the evidence and file a GD so police can protect you and take action.',
        additionalInfoNeeded: questions,
      },
      plainLanguageExplanation: {
        heading: isAssault
          ? isBn
            ? 'দণ্ডবিধি ১৮৬০ (ধারা ৩২৩/৩২৪) ও ফৌজদারি কার্যবিধি (ধারা ১৫৪ - এজাহার)'
            : 'Penal Code 1860 (Sections 323/324) & CrPC (Section 154 - FIR)'
          : isVehicleTheft
          ? isBn
            ? 'দণ্ডবিধি ১৮৬০ (ধারা ৩৭৯/৩৮০) ও পুলিশ আইনের সংবিধিবদ্ধ বিধান'
            : 'Penal Code 1860 (Sections 379/380) & Police Act Vehicle Recovery'
          : isShopTheft
          ? isBn
            ? 'দণ্ডবিধি ১৮৬০ (ধারা ৩৮০ - দোকানে চুরি) ও ফৌজদারি কার্যবিধি (ধারা ১৫৪)'
            : 'Penal Code 1860 (Section 380 - Theft in Building/Shop) & CrPC (Section 154)'
          : isMobileTheft
          ? isBn
            ? 'দণ্ডবিধি ১৮৬০ (ধারা ৩৭৯) ও পুলিশ আইনের সংবিধিবদ্ধ বিধান'
            : 'Penal Code 1860 (Section 379) & Statutory GD Provisions'
          : isTheft
          ? isBn
            ? 'দণ্ডবিধি ১৮৬০ (ধারা ৩৭৯) ও পুলিশ আইনের সংবিধিবদ্ধ বিধান'
            : 'Penal Code 1860 (Section 379) & Statutory GD Provisions'
          : isBn
          ? 'দণ্ডবিধি ১৮৬০ (ধারা ৫০৩/৫০৭) ও পুলিশ আইনের সংবিধিবদ্ধ বিধান'
          : 'Penal Code 1860 (Section 503/507) & Statutory GD Provisions',
        meaning: isAssault
          ? isBn
            ? 'সহজ ভাষায় বললে, ইচ্ছাকৃতভাবে কাউকে আঘাত করা দণ্ডবিধি, ১৮৬০ অনুযায়ী অপরাধ, আর অস্ত্র ব্যবহার করলে তা আরও গুরুতর। প্রথম কাজ হলো সরকারি হাসপাতালে চিকিৎসা নিয়ে ইনজুরি সার্টিফিকেট (জখমের সনদ) সংগ্রহ করা, যা গুরুত্বপূর্ণ প্রমাণ। থানায় এজাহার (FIR, ফৌজদারি কার্যবিধির ধারা ১৫৪) করলে পুলিশ তদন্ত শুরু করে; গুরুতর অপরাধে পুলিশ পরোয়ানা ছাড়াই গ্রেফতার করতে পারে (ধারা ৫৪)।'
            : 'In plain language, hurting someone on purpose is a crime under the Penal Code 1860, and more serious when a weapon is used. Your first priority is treatment at a government hospital and a certified injury report, which is key evidence. Filing an FIR (CrPC Section 154) starts a police investigation; in serious cases the police can arrest without a warrant (CrPC Section 54).'
          : isVehicleTheft
          ? isBn
            ? 'সহজ কথায় বললে, আপনার অনুমতি ছাড়া যানবাহন নিয়ে যাওয়া দণ্ডবিধির ৩৭৯ ধারায় শাস্তিযোগ্য ফৌজদারি অপরাধ (Theft), যাতে সর্বোচ্চ ৩ বছর পর্যন্ত কারাদণ্ড বা জরিমানা হতে পারে। আর যদি বাড়ি, গ্যারেজ বা প্রতিষ্ঠান থেকে তালা কেটে বা ভেঙে নেওয়া হয়, তবে ৩৮০ ধারায় ৭ বছর পর্যন্ত জেল হতে পারে। আপনার সবচেয়ে জরুরি কাজ হলো দেরি না করে যে এলাকা থেকে বাইক চুরি হয়েছে, সেই এলাকার থানায় গিয়ে সাধারণ ডায়েরি (GD) বা এজাহার দায়ের করা। থানার ডিউটি অফিসারকে বাইকের রেজিস্ট্রেশন, ইঞ্জিন ও চেসিস নম্বর দিলে তারা সব চেকপোস্টে মেসেজ পাঠিয়ে গাড়ি উদ্ধারে অভিযান শুরু করতে পারে।'
            : 'In plain terms, taking your vehicle without permission is a serious criminal offense under Section 379 of the Penal Code (punishable with up to 3 years imprisonment or fine), and under Section 380 (up to 7 years) if stolen from a building or locked garage. Your first priority is lodging a GD or FIR at the local police station with your registration, engine, and chassis numbers so police can alert highway checkpoints and trace the vehicle.'
          : isShopTheft
          ? isBn
            ? 'সহজ কথায়, দোকান বা যেকোনো ব্যবসা প্রতিষ্ঠান থেকে মালামাল চুরি সাধারণ চুরির চেয়ে বেশি গুরুতর—এটি দণ্ডবিধির ৩৮০ ধারার আওতায় পড়ে এবং এতে সর্বোচ্চ ৭ বছরের জেল হতে পারে। আপনার প্রথম কাজ হলো দোকানের চুরি হওয়া মালামালের সুনির্দিষ্ট তালিকা তৈরি করা, সিসিটিভি ফুটেজ থাকলে তা ব্যাকআপ নেওয়া এবং নিকটস্থ থানায় ওসির বরাবরে সরাসরি এজাহার (FIR) বা সাধারণ ডায়েরি (GD) দায়ের করা। পুলিশ এই ধারায় সরাসরি মামলা নিয়ে আসামি গ্রেফতার ও মালামাল উদ্ধারে অভিযান চালাতে আইনত বাধ্য।'
            : 'In plain language, stealing goods from a shop or commercial premises is a severe form of theft under Section 380 of the Penal Code 1860, punishable by up to 7 years imprisonment. Your immediate priority is making an itemized inventory of stolen merchandise, securing any CCTV footage on a pen drive, and submitting a formal petition to the local police station Officer-in-Charge (OC).'
          : isMobileTheft
          ? isBn
            ? 'সহজ কথায় বললে, কারো সম্মতি ছাড়া তার মোবাইল ফোন নিয়ে যাওয়া দণ্ডবিধির ৩৭৯ ধারা অনুযায়ী চুরির অপরাধ, যাতে ৩ বছর পর্যন্ত কারাদণ্ড হতে পারে। আপনার প্রাথমিক ও সবচেয়ে কার্যকর প্রতিকার হলো স্থানীয় থানায় একটি সাধারণ ডায়েরি (GD) লিপিবদ্ধ করা। জিডির এন্ট্রি নম্বর ব্যবহার করে পুলিশ ও বিটিআরসি ফোনের ১৫ ডিজিটের আইএমইআই (IMEI) ট্র্যাকিং শুরু করতে পারে এবং হ্যান্ডসেটটি ব্লক করা সম্ভব হয়।'
            : 'In plain language, taking anyone\'s mobile phone without consent is theft under Section 379 of the Penal Code 1860. Lodging a General Diary (GD) at the local police station allows law enforcement and telecom authorities to initiate IMEI tracking and block the stolen device on national registries.'
          : isTheft
          ? isBn
            ? 'সহজ কথায়, কারো সম্মতি ছাড়া তার মালামাল বা সম্পত্তি নিয়ে যাওয়া দণ্ডবিধির ৩৭৯ ধারা অনুযায়ী চুরির অপরাধ, যাতে ৩ বছর পর্যন্ত কারাদণ্ড বা জরিমানা হতে পারে। আপনার প্রাথমিক ও সর্বাধিক কার্যকর প্রতিকার হলো স্থানীয় থানায় একটি সাধারণ ডায়েরি (GD) লিপিবদ্ধ করা, যার ভিত্তিতে পুলিশ তদন্ত ও মাল উদ্ধারের কার্যক্রম চালাতে পারে।'
            : 'In plain language, taking anyone\'s personal property without consent is defined as theft under Section 379 of the Penal Code 1860. Your immediate legal recourse is lodging a General Diary (GD) at the local police station to initiate official recovery.'
          : isBn
          ? 'সহজ কথায়, কাউকে ভয় দেখানো বা কোনো ক্ষতি করার হুমকি দেওয়া বাংলাদেশে দণ্ডবিধির আওতায় একটি সুনির্দিষ্ট ফৌজদারি অপরাধ (Criminal Intimidation)। যদি হুমকিদাতা নাম-পরিচয় গোপন রেখে বা ভুয়া একাউন্ট থেকে বার্তা পাঠায়, তবে আইনের চোখে অপরাধটি আরও বেশি গুরুতর। আপনার তাৎক্ষণিক আইনি সুরক্ষা হলো থানায় সাধারণ ডায়েরি (GD) নথিভুক্ত করা।'
          : 'In plain language, threatening anyone with injury is a defined criminal offense (Section 503, Penal Code). Anonymous threats attract enhanced penalties under Section 507. Your primary legal record is lodging a General Diary (GD).',
        userRightsAndOptions: isAssault
          ? isBn
            ? [
                'নিকটস্থ সরকারি হাসপাতাল থেকে জরুরি চিকিৎসা ও অফিসিয়াল ইনজুরি সার্টিফিকেট পাওয়ার আইনি অধিকার।',
                'থানায় গিয়ে বিনামূল্যে সরাসরি নিয়মিত ফৌজদারি এজাহার (FIR) দায়ের করার অধিকার।',
                'পুলিশ কর্তৃক তাৎক্ষণিক তদন্ত ও আসামি গ্রেফতার কার্যক্রম নিশ্চিত করার অধিকার।'
              ]
            : [
                'Right to emergency medical treatment and certified Medical Injury Certificate from a government hospital.',
                'Right to file a First Information Report (FIR) free of charge at the local police station.',
                'Right to police investigation and immediate statutory arrest of the accused.'
              ]
          : isVehicleTheft
          ? isBn
            ? [
                'নিকটস্থ থানায় বিনামূল্যে তাৎক্ষণিক সাধারণ ডায়েরি (GD) বা এজাহার দায়ের করার আইনগত অধিকার।',
                'থানার ওয়্যারলেসের মাধ্যমে ট্রাফিক ও হাইওয়ে চেকপোস্টগুলোতে বাইকের নম্বর পাঠিয়ে তল্লাশি নিশ্চিত করা।',
                'জিডির অনুলিপি নিয়ে বিআরটিএ-তে আবেদন দিয়ে গাড়ির মালিকানা হস্তান্তর ও ডিজিটাল রেজিস্ট্রেশন সাময়িক ব্লক করা।',
              ]
            : [
                'Statutory right to lodge a GD or FIR free of charge at the local police station.',
                'Right to have police broadcast the vehicle registration to traffic and highway checkpoints via wireless alert.',
                'Right to notify BRTA to freeze vehicle ownership transfer and prevent fraudulent paperwork.',
              ]
          : isShopTheft
          ? isBn
            ? [
                'দণ্ডবিধি ৩৮০ ধারায় থানায় সরাসরি নিয়মিত ফৌজদারি এজাহার (FIR) নথিভুক্ত করার পূর্ণ অধিকার।',
                'দোকানের সিসিটিভি ফুটেজ, ক্যাশ মেমো ও ইনভেন্টরি তালিকা সরকারি তদন্তের প্রামাণ্য নথি হিসেবে জমা দেওয়ার অধিকার।',
                'পুলিশ মামলা গ্রহণে অনীহা প্রকাশ করলে সার্কেল এএসপি বা মেট্রোপলিটন কোর্টে সিআর মামলা (CrPC 156(3)) দায়ের করার অধিকার।',
              ]
            : [
                'Right to have a cognizable criminal case (FIR) registered at the local police station under Section 380.',
                'Right to submit CCTV footage, invoices, and inventory logs as official forensic evidence.',
                'Right to escalate to the Circle ASP or lodge a direct complaint (CR Case) before the Magistrate under Section 156(3) CrPC if Thana refuses.',
              ]
          : isMobileTheft
          ? isBn
            ? [
                'নিকটস্থ থানায় বিনামূল্যে সাধারণ ডায়েরি (GD) দায়ের করে সরকারি জিডি নম্বর সংগ্রহ করা।',
                'মোবাইল অপারেটরের হেল্পলাইনে (১২১) কল করে চুরি হওয়া সিমটি সাময়িক বন্ধ করা।',
                'জিডি কপি ও ১৫ ডিজিটের আইএমইআই (IMEI) নম্বর পুলিশে প্রদান করে হ্যান্ডসেট ট্র্যাকিং ও উদ্ধার কার্যক্রম শুরু করা।',
              ]
            : [
                'File a formal General Diary (GD) free of charge at the local police station to secure an official GD number.',
                'Call your telecom operator hotline (121) immediately to suspend the stolen SIM card and prevent fraud.',
                'Submit the GD copy and 15-digit IMEI number to police investigation officers for tracking and handset recovery.',
              ]
          : isTheft
          ? isBn
            ? [
                'নিকটস্থ থানায় বিনামূল্যে সাধারণ ডায়েরি (GD) দায়ের করে সরকারি জিডি নম্বর সংগ্রহ করা।',
                'চুরি হওয়া সম্পত্তির রসিদ, চালান বা শনাক্তকরণ বিবরণ পুলিশের নিকট জমা দেওয়া।',
                'তদন্তকারী কর্মকর্তার মাধ্যমে চোরাই মাল উদ্ধার ও জিম্মানামায় ফেরত পাওয়ার অধিকার।',
              ]
            : [
                'File a formal General Diary (GD) free of charge at the local police station to secure an official GD number.',
                'Submit ownership receipts and property identification details to the investigating police officer.',
                'Right to seek restitution and return of recovered stolen property upon proper verification.',
              ]
          : isBn
          ? [
              'নিকটস্থ থানায় একটি সাধারণ ডায়েরি (GD) দায়ের করে ঘটনার আনুষ্ঠানিক সরকারি রেকর্ড সৃষ্টি করা।',
              'হুমকির মেসেজ, স্ক্রিনশট, অডিও ক্লিপ ও ফোন নম্বর ডিজিটাল প্রমাণ হিসেবে পুলিশের নিকট উপস্থাপন করা।',
              'যদি তাৎক্ষণিক শারীরিক বিপদের আশঙ্কা থাকে, তবে সরাসরি জাতীয় জরুরি সেবা ৯৯৯ নম্বরে কল দিয়ে পুলিশের সাহায্য নেওয়া।',
            ]
          : [
              'Formally lodge a General Diary (GD) with your local police station to establish an official record.',
              'Submit digital evidence (screenshots, recordings, phone numbers, profile links) to the police.',
              'Dial the 999 National Emergency Service immediately if there is any immediate physical threat.',
            ],
        whatToDoNext: isAssault
          ? isBn
            ? '১. দ্রুত সরকারি হাসপাতালে গিয়ে চিকিৎসা নিয়ে ডাক্তারী জখমী সনদ সংগ্রহ করুন। ২. নিচের প্রস্তুত এজাহার (FIR) খসড়াটি নিয়ে সংশ্লিষ্ট থানায় ওসির নিকট দাখিল করুন।'
            : '1. Seek immediate care at a government hospital to secure a certified Injury Report. 2. Lodge an FIR application with the local Thana OC using the draft below.'
          : isVehicleTheft
          ? isBn
            ? '১. বাইকের ব্লু-বুক বা রেজিস্ট্রেশন কার্ড, ইঞ্জিন ও চেসিস নম্বর সাথে নিন। ২. আশপাশের সিসিটিভি ফুটেজ সংগ্রহ করুন। ৩. নিচের প্রস্তুত আবেদনপত্রটি নিয়ে সংশ্লিষ্ট থানায় ওসির বরাবর দ্রুত জিডি জমা দিন।'
            : '1. Gather your BRTA registration card/blue book, engine and chassis numbers. 2. Secure any CCTV footage. 3. Lodge your GD with the local Thana OC using the draft below.'
          : isShopTheft
          ? isBn
            ? '১. চুরি হওয়া মালামালের সুনির্দিষ্ট তালিকা ও আর্থিক ক্ষতির পরিমাণ প্রস্তুত করুন। ২. সিসিটিভি ক্যামেরার ভিডিও ব্যাকআপ পেনড্রাইভে রাখুন। ৩. নিচের প্রস্তুত আবেদনপত্রটি নিয়ে সংশ্লিষ্ট থানায় ওসির বরাবর দ্রুত জমা দিন।'
            : '1. Prepare an itemized list of stolen merchandise and estimated loss. 2. Secure CCTV backup on a pen drive. 3. Lodge the formal petition with the local Thana OC immediately.'
          : isMobileTheft
          ? isBn
            ? '১. ফোনের বক্স বা ক্রয়ের রসিদ থেকে ১৫ ডিজিটের আইএমইআই (IMEI) নম্বর নোট করুন। ২. সিম কার্ড ব্লক করতে মোবাইল অপারেটরে কল দিন। ৩. নিচের প্রস্তুত খসড়াটি ব্যবহার করে সংশ্লিষ্ট থানায় ওসির বরাবর জিডি জমা দিন।'
            : '1. Note down your 15-digit IMEI number from your phone box or receipt. 2. Call your mobile operator to suspend your SIM card. 3. Prepare and submit a formal GD application addressed to the Officer-in-Charge (OC).'
          : isTheft
          ? isBn
            ? '১. চুরি হওয়া মালামালের তালিকা ও ক্রয়ের রসিদ সংগ্রহ করুন। ২. ঘটনাস্থল ও সাক্ষীদের তথ্য সংরক্ষণ করুন। ৩. নিচের প্রস্তুত খসড়াটি ব্যবহার করে সংশ্লিষ্ট থানায় ওসির বরাবর জিডি জমা দিন।'
            : '1. Organize property purchase receipts and details. 2. Preserve witness and incident information. 3. Prepare and submit a formal GD application to the Thana OC.'
          : isBn
          ? 'হুমকিদাতার সাথে কোনো প্রকার উত্তপ্ত বাক্যবিনিময়ে যাবেন না। দ্রুত সব স্ক্রিনশট ও প্রমাণ নিরাপদে ব্যাকআপ রাখুন এবং সংশ্লিষ্ট থানার ওসির বরাবরে জিডি খসড়া প্রস্তুত করুন।'
          : 'Avoid confronting the sender. Back up all digital evidence safely and prepare a GD application addressed to the Officer-in-Charge.',
      },
      draftOffer: {
        prompt: isAssault
          ? isBn
            ? 'আপনি কি আক্রমণকারীর বিরুদ্ধে থানায় সরাসরি ফৌজদারি এজাহার (FIR) দায়ের করার জন্য একটি আনুষ্ঠানিক দরখাস্ত প্রস্তুত করতে চান?'
            : 'Would you like to prepare a formal First Information Report (FIR) petition addressed to the Police Station (OC)?'
          : isVehicleTheft
          ? isBn
            ? 'আপনি কি থানায় যানবাহন চুরির আনুষ্ঠানিক সাধারণ ডায়েরি (GD) করার জন্য একটি লিখিত দরখাস্ত প্রস্তুত করতে চান?'
            : 'Would you like to prepare an official General Diary (GD) application addressed to the Officer-in-Charge (OC) for your stolen vehicle?'
          : isShopTheft
          ? isBn
            ? 'আপনি কি দোকান থেকে মালামাল চুরির ঘটনায় থানায় এজাহার (FIR) বা সাধারণ ডায়েরি (GD) দাখিল করার জন্য একটি আনুষ্ঠানিক দরখাস্ত প্রস্তুত করতে চান?'
            : 'Would you like to generate a formal police complaint petition (FIR/GD) for the shop burglary under Section 380?'
          : isMobileTheft
          ? isBn
            ? 'আপনি কি মোবাইল ফোন চুরির ঘটনায় থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর একটি আনুষ্ঠানিক সাধারণ ডায়েরি (GD) আবেদন প্রস্তুত করতে চান?'
            : 'Would you like to prepare an official General Diary (GD) application addressed to the Officer-in-Charge (OC) for your stolen mobile phone?'
          : isTheft
          ? isBn
            ? 'আপনি কি মালামাল চুরির ঘটনায় থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর একটি আনুষ্ঠানিক সাধারণ ডায়েরি (GD) আবেদন প্রস্তুত করতে চান?'
            : 'Would you like to prepare an official General Diary (GD) application for the stolen property?'
          : isBn
          ? 'আপনি কি এই ঘটনার ভিত্তিতে থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর একটি আনুষ্ঠানিক সাধারণ ডায়েরি (GD) খসড়া আবেদন প্রস্তুত করতে চান?'
          : 'Would you like to prepare a structured General Diary (GD) draft application addressed to the police station?',
        documentType: 'gd',
        documentTitle: isAssault
          ? isBn
            ? 'থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর ফৌজদারি এজাহার (FIR) আবেদন'
            : 'First Information Report (FIR) Application to Officer-in-Charge (OC)'
          : isVehicleTheft
          ? isBn
            ? 'মোটরসাইকেল / বাইক চুরির সাধারণ ডায়েরি (GD) আবেদন'
            : 'Police General Diary (GD) Application for Stolen Motorbike / Vehicle'
          : isShopTheft
          ? isBn
            ? 'দোকানে মালামাল চুরির এজাহার / সাধারণ ডায়েরি (GD) আবেদন'
            : 'Police Petition for Shop Theft & Burglary (Penal Code 380)'
          : isMobileTheft
          ? isBn
            ? 'মোবাইল ফোন চুরির সাধারণ ডায়েরি (GD) আবেদন'
            : 'General Diary (GD) Application for Stolen Mobile Phone'
          : isTheft
          ? isBn
            ? 'মালামাল চুরির সাধারণ ডায়েরি (GD) আবেদন'
            : 'General Diary (GD) Application for Stolen Property'
          : isBn
          ? 'থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর সাধারণ ডায়েরি (GD) আবেদন'
          : 'General Diary (GD) Application to Officer-in-Charge (OC)',
        description: isAssault
          ? isBn
            ? 'MyLaws আপনার ঘটনার বিবরণ, ক্ষতের প্রকৃতি ও আক্রমণকারীর তথ্যের ভিত্তিতে থানায় নিয়মিত মামলা দায়েরের জন্য একটি প্রমিত এজাহার (FIR) খসড়া তৈরি করবে। আপনি সরাসরি বাংলায় সম্পাদনা করে প্রিন্ট-রেডি A4 PDF ডাউনলোড করতে পারবেন।'
            : 'MyLaws will generate a structured legal First Information Report (FIR) application for the Thana Officer-in-Charge (OC), detailing the weapon assault and injury, exportable as an official A4 PDF.'
          : isVehicleTheft
          ? isBn
            ? 'MyLaws আপনার যানবাহনের রেজিস্ট্রেশন নম্বর, ইঞ্জিন ও চেসিস নম্বর এবং চুরির সময়ের বিবরণ দিয়ে থানার ভারপ্রাপ্ত কর্মকর্তা (OC) বরাবর একটি পরিচ্ছন্ন জিডি দরখাস্ত তৈরি করবে। আপনি সরাসরি সম্পাদনা করে প্রিন্ট-রেডি A4 PDF ডাউনলোড করতে পারবেন।'
            : 'MyLaws will generate an official police GD application detailing the vehicle registration, engine and chassis numbers, and incident timeline, exportable as a print-ready A4 PDF.'
          : isShopTheft
          ? isBn
            ? 'MyLaws আপনার দোকানের নাম, ঠিকানা, চুরি হওয়া পণ্যের তালিকা ও আনুমানিক মূল্যের ভিত্তিতে থানায় ওসির বরাবরে দাখিলের জন্য একটি সুনির্দিষ্ট অভিযোগপত্র খসড়া তৈরি করবে। আপনি সরাসরি বাংলায় সম্পাদনা করে প্রিন্ট-রেডি A4 PDF ডাউনলোড করতে পারবেন।'
            : 'MyLaws will generate an official police complaint specifying the shop address, itemized stolen inventory, and estimated financial loss for the Officer-in-Charge, exportable as an official A4 PDF.'
          : isMobileTheft
          ? isBn
            ? 'MyLaws আপনার ঘটনার বিবরণ ও আইএমইআই অনুযায়ী থানার ওসির নিকট দাখিলের জন্য একটি প্রমিত জিডি খসড়া প্রস্তুত করবে। আপনি সরাসরি সম্পাদনা করে তাৎক্ষণিক A4 PDF ডাউনলোড করতে পারবেন।'
            : 'MyLaws will generate a structured legal GD application for the Thana Officer-in-Charge (OC), detailing the incident time, place, and handset IMEI, exportable as an official print-ready A4 PDF.'
          : isTheft
          ? isBn
            ? 'MyLaws আপনার চুরি যাওয়া সম্পত্তির তালিকা ও বিবরণ অনুযায়ী থানার ওসির নিকট দাখিলের জন্য একটি প্রমিত জিডি খসড়া প্রস্তুত করবে। আপনি সরাসরি সম্পাদনা করে তাৎক্ষণিক A4 PDF ডাউনলোড করতে পারবেন।'
            : 'MyLaws will generate a structured legal GD application for the Thana Officer-in-Charge (OC), exportable as an official print-ready A4 PDF.'
          : isBn
          ? 'MyLaws আপনার ঘটনার বিবরণ অনুযায়ী থানার ওসির নিকট দাখিলের জন্য একটি প্রমিত জিডি খসড়া প্রস্তুত করবে। আপনি সরাসরি সম্পাদনা করে তাৎক্ষণিক A4 PDF ডাউনলোড করতে পারবেন।'
          : 'MyLaws will generate a structured GD application for the police station, exportable as an A4 PDF.',
        missingDetails: isAssault
          ? isBn
            ? ['আক্রমণকারী বা সন্দেহভাজনের নাম-পরিচয় (যদি জানা থাকে)', 'ঘটনার সুনির্দিষ্ট স্থান বা সড়ক এবং প্রত্যক্ষদর্শীদের নাম']
            : ['Assailant name/identity (if known)', 'Exact road/place and witness details']
          : isVehicleTheft
          ? isBn
            ? ['যানবাহনের রেজিস্ট্রেশন নম্বর (যেমন: ঢাকা মেট্রো-হ-১২-৩৪৫৬), ইঞ্জিন ও চেসিস নম্বর', 'ঘটনাস্থল (কোন সড়ক, দোকান বা গ্যারেজ থেকে নেওয়া হয়েছে)']
            : ['Vehicle registration number, engine & chassis numbers', 'Incident location/street']
          : isShopTheft
          ? isBn
            ? ['দোকানের নাম ও সুনির্দিষ্ট ঠিকানা', 'চুরি হওয়া মালামালের আনুমানিক তালিকা ও মূল্য', 'ঘটনার সময় ও সিসিটিভি ক্যামেরার তথ্য']
            : ['Shop name & full address', 'Inventory list of stolen goods & estimated value', 'Incident timeframe & CCTV status']
          : isMobileTheft
          ? isBn
            ? ['মোবাইলের ব্র্যান্ড, মডেল ও ১৫ ডিজিটের আইএমইআই (IMEI) নম্বর', 'ঘটনা সংঘটনের এলাকা বা থানার নাম']
            : ['Handset Brand, Model & 15-digit IMEI number', 'Incident location or Police Station jurisdiction']
          : isTheft
          ? isBn
            ? ['চুরি যাওয়া মালামালের সুনির্দিষ্ট বিবরণ ও আনুমানিক মূল্য', 'ঘটনা সংঘটনের এলাকা বা থানার নাম']
            : ['Itemized property description & estimated valuation', 'Incident location or police station name']
          : isBn
          ? ['ঘটনা সংঘটনের এলাকা বা থানার নাম', 'হুমকিদাতার ফোন নম্বর বা সোশ্যাল মিডিয়া প্রোফাইল লিঙ্ক (যদি জানা থাকে)']
          : ['Incident jurisdiction or police station name', 'Sender phone number or profile link (if known)'],
      },
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 4: LAND & PROPERTY (Land Crime Prevention Act 2023, SRA 1877)
  // -------------------------------------------------------------
  if (isLand) {
    // Someone occupying the land is a dispossession, even on inherited land: that answer leads.
    const isInheritanceMutation = isInheritanceMutationQuery && !isPossessionDisputeQuery;

    if (isInheritanceMutation) {
      return {
        schemaVersion: 1,
        answerId: request.requestId,
        mode,
        status: 'completed',
        questions: [],
        userFacts: [
          ...accumulatedFacts,
          { fieldId: 'issue_type', value: 'land_inheritance_mutation', status: 'user_confirmed', provenance: 'intent_classification' },
        ],
        checklist: [
          {
            id: 'step-mut-1',
            text: isBn
              ? 'বাবার মৃত্যু নিবন্ধন সম্পন্ন করে ইউনিয়ন পরিষদ, পৌরসভা বা সিটি কর্পোরেশন থেকে মূল মৃত্যু সনদ (Death Certificate) সংগ্রহ করুন।'
              : 'Obtain official Death Certificate from the local Union Parishad, Municipality, or City Corporation.',
            sourceIds: [],
            condition: isBn ? 'মৃত্যু সনদ সংগ্রহ' : 'Obtain Death Certificate',
          },
          {
            id: 'step-mut-2',
            text: isBn
              ? 'বাবার সকল বৈধ ওয়ারিশগণের (স্ত্রী, পুত্র, কন্যা প্রমুখ) নাম ও জাতীয় পরিচয়পত্রসহ ইউনিয়ন পরিষদ/পৌরসভা থেকে ওয়ারিশান সনদ গ্রহণ করুন।'
              : 'Collect Warishan (Succession) Certificate listing all legal heirs with NID verification.',
            sourceIds: [],
            condition: isBn ? 'ওয়ারিশান সনদ গ্রহণ' : 'Collect Warishan Certificate',
          },
          {
            id: 'step-mut-3',
            text: isBn
              ? 'একাধিক ওয়ারিশ থাকলে নিজেদের মধ্যে আপসে সম্পত্তি বণ্টন চূড়ান্ত করে রেজিস্ট্রি বণ্টননামা দলিল করে নিন (একক ওয়ারিশ হলে প্রয়োজন নেই)।'
              : 'Execute an amicable registered partition deed if multiple heirs exist.',
            sourceIds: ['sra-8'],
          },
          {
            id: 'step-mut-4',
            text: isBn
              ? 'উপজেলা সহকারী কমিশনার (ভূমি) / AC Land অফিসে বা অনলাইনে mutation.land.gov.bd পোর্টালে ই-নামজারির আবেদন দাখিল করুন।'
              : 'Apply for online e-mutation at mutation.land.gov.bd or the Assistant Commissioner (Land) office.',
            sourceIds: [],
          },
          {
            id: 'step-mut-5',
            text: isBn
              ? 'শুনানি ও সরেজমিন তদন্তের পর নতুন খতিয়ান (পর্চা) সংগ্রহ করুন এবং নিজের নামে ভূমি উন্নয়ন কর (খাজনা) পরিশোধ করুন।'
              : 'Collect the updated mutated Khatiyan and pay Land Development Tax (Dakhila) under the new name.',
            sourceIds: [],
          },
        ],
        explanation: [
          {
            text: isBn
              ? 'বাংলাদেশে পিতার মৃত্যুর পর তার নামীয় স্থাবর সম্পত্তির মালিকানা ওয়ারিশগণের নামে স্থানান্তর করতে হলে প্রথমে ওয়ারিশান সনদ নিতে হয় এবং পরবর্তীতে ভূমি সহকারী কমিশনার (এসি ল্যান্ড) অফিসে নামজারি (Mutation) বাধ্যতামূলক।'
              : 'Under Bangladesh land administration, upon the demise of a landowner, the legal heirs must obtain a Warishan Certificate and apply for mutation before the Assistant Commissioner (Land) to record their names in the revenue khatiyan.',
            sourceIds: [],
          },
          {
            text: isBn
              ? 'নামজারি সম্পন্ন না করে পিতার নামীয় জমি বৈধভাবে হস্তান্তর, বিক্রি বা নিজ নামে খাজনা দাখিলা নেওয়া যায় না। ই-নামজারি (mutation.land.gov.bd) ওয়েবসাইটের মাধ্যমে ঘরে বসেই আবেদন করা যায়।'
              : 'Without mutation, inherited land cannot be formally conveyed, alienated, or assessed for revenue under the heirs’ names. Online e-mutation can be lodged at mutation.land.gov.bd.',
            sourceIds: [],
          },
        ],
        limitations: [
          isBn
            ? 'সকল ওয়ারিশের পারস্পরিক সম্মতি না থাকলে বা বণ্টন নিয়ে বিরোধ থাকলে দেওয়ানি আদালতে বণ্টন মামলা (Partition Suit) দায়ের করতে হতে পারে।'
            : 'If heirs dispute the division, a formal partition suit must be instituted before the competent Civil Court.',
        ],
        sourcePackVersion: SOURCE_VERSION,
        allowedDraftOptions: [],
        problemSummary: {
          identifiedIssue: isBn ? 'বাবার জমি ওয়ারিশ সূত্রে নামজারি' : 'Inheritance Land Mutation & Title Transfer',
          understanding: isBn
            ? 'আপনি উত্তরাধিকার সূত্রে পাওয়া জমি ওয়ারিশদের নামে রেকর্ড ও নামজারি করতে চান। আইনগত ওয়ারিশ হিসেবে বাবার জমিতে আপনার বৈধ অধিকার আছে, আর মৃত্যু সনদ ও ওয়ারিশান সনদ তুলে অনলাইনে বা এসিল্যান্ড অফিসে সহজেই নামজারি করা যায় (বণ্টনে মতভেদ থাকলে দেওয়ানি আদালতের মাধ্যমে ভাগ করা যায়)।'
            : 'You want to record and mutate inherited land into the legal heirs’ names. As a lawful heir, you have a right to your share and can update the record through e-mutation or the AC (Land) office using death and succession certificates (or seek partition in civil court if heirs disagree).',
          additionalInfoNeeded: [],
        },
        plainLanguageExplanation: {
          heading: isBn
            ? 'ওয়ারিশান সূত্রে জমির নামজারি ও রেকর্ড হালনাগাদ প্রক্রিয়া'
            : 'Land Mutation & Inheritance Title Registration Procedure',
          meaning: isBn
            ? 'সহজ কথায়, ঘাবড়ানোর কিছু নেই। বাবার জমি নিজের বা ওয়ারিশদের নামে আনতে হলে মূল ৫টি ধাপ অনুসরণ করতে হবে: প্রথমে ইউনিয়ন পরিষদ বা পৌরসভা থেকে বাবার মৃত্যু সনদ ও ওয়ারিশান সনদ তুলবেন। এরপর ওয়ারিশরা মিলে বণ্টন চূড়ান্ত করবেন। এরপর mutation.land.gov.bd ওয়েবসাইটে অনলাইনে বা এসি ল্যান্ড অফিসে নামজারির আবেদন করবেন। শুনানি শেষে আপনার নামে নতুন খতিয়ান তৈরি হবে এবং আপনি নিজের নামে খাজনা দিতে পারবেন।'
            : 'In plain terms, to transfer your late father’s land to your name, follow 5 key steps: 1) Obtain the official Death Certificate and Warishan (Succession) Certificate from your Union Parishad or Municipality. 2) Agree on partition among all legal heirs. 3) Apply for online e-mutation at mutation.land.gov.bd or the Upazila AC Land office. 4) Attend the hearing and submit original documents. 5) Receive your updated Khatiyan and pay land taxes in your name.',
          userRightsAndOptions: isBn
            ? [
                'আইনগত ওয়ারিশ হিসেবে বাবার সম্পত্তির বৈধ হিস্যা পাওয়ার পূর্ণ অধিকার।',
                'অনলাইনে (mutation.land.gov.bd) ঘরে বসেই নামজারি ও জমাভাগ আবেদনের সুবিধা।',
                'কোনো জটিলতা দেখা দিলে জেলা লিগ্যাল এইড (১৬৬৯৯) বা সহকারী কমিশনারের (ভূমি) পরামর্শ নেওয়ার সুযোগ।'
              ]
            : [
                'Statutory right as a legal heir to inherited share under succession law.',
                'Online e-mutation facility at mutation.land.gov.bd without visiting offices in advance.',
                'Access to Legal Aid (16699) or AC Land office if disputes arise.'
              ],
          whatToDoNext: isBn
            ? 'সংশ্লিষ্ট ইউনিয়ন পরিষদ বা পৌরসভা থেকে বাবার মৃত্যু সনদ ও ওয়ারিশান সনদ সংগ্রহ করে অনলাইনে mutation.land.gov.bd ওয়েবসাইটে ই-নামজারির আবেদন করুন।'
            : 'Collect your late father’s Death Certificate and Warishan Certificate from the local authority, and file for online e-mutation at mutation.land.gov.bd.'
        }
      };
    }

    const isSoilCutting = isSoilCuttingQuery;

    if (isSoilCutting) {
      return {
        schemaVersion: 1,
        answerId: request.requestId,
        mode,
        status: 'completed',
        questions: [],
        userFacts: [
          ...accumulatedFacts,
          { fieldId: 'issue_type', value: 'land_crime_topsoil_cutting', status: 'user_confirmed', provenance: 'intent_classification' },
        ],
        checklist: [
          {
            id: 'step-land-1',
            text: isBn
              ? 'জমির খতিয়ান, পর্চা, খাজনার দাখিলা এবং অবৈধ ড্রেজিং বা মাটি কাটার ছবি/ভিডিও প্রমাণ সংগ্রহ ও নিরাপদ সংরক্ষণ করুন।'
              : 'Safeguard land records (khatiyan, revenue receipts) and gather photographic/video evidence of unauthorized soil dredging.',
            sourceIds: ['land-crime-13'],
            condition: isBn ? 'দালিলিক ও চাক্ষুষ প্রমাণ সংরক্ষণ' : 'Preserve documentary and visual evidence',
          },
          {
            id: 'step-land-2',
            text: isBn
              ? 'অবিলম্বে স্থানীয় উপজেলা নির্বাহী অফিসার (UNO) বা সহকারী কমিশনার (ভূমি) / AC Land বরাবর লিখিত দরখাস্ত দাখিল করুন।'
              : 'Lodge an immediate written petition before the Upazila Nirbahi Officer (UNO) or Assistant Commissioner (Land).',
            sourceIds: ['land-crime-13'],
          },
          {
            id: 'step-land-3',
            text: isBn
              ? 'জমির ক্ষতিকর রূপান্তর ও শান্তিভঙ্গ রোধে সংশ্লিষ্ট নির্বাহী ম্যাজিস্ট্রেট আদালতে ফৌজদারি কার্যবিধির ১৪৪/১৪৫ ধারায় নিষেধাজ্ঞার দরখাস্ত করুন।'
              : 'File an urgent petition before the Executive Magistrate Court under Section 144/145 CrPC to restrain further excavation.',
            sourceIds: ['crpc-144', 'crpc-145'],
          },
          {
            id: 'step-land-4',
            text: isBn
              ? 'ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন ২০২৩-এর ১৯(১) ধারা অনুযায়ী বিষয়টি আমলযোগ্য, জামিনযোগ্য ও আপোষযোগ্য বিধায় দ্রুত আইনানুগ প্রতিকার দাবি করুন।'
              : 'Pursue legal redress knowing that under Section 19(1), offenses under Section 13 are cognizable, bailable, and compoundable.',
            sourceIds: ['land-crime-19'],
          },
        ],
        explanation: [
          {
            text: isBn
              ? 'ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন, ২০২৩-এর ধারা ১৩ অনুযায়ী জেলা প্রশাসকের (DC) লিখিত অনুমতি ছাড়া কৃষিজমির উপরিভাগের উর্বর মাটি (টপসয়েল) কাটা অথবা রেকর্ডীয় মালিকের অনুমতি ছাড়া বালু বা মাটি দ্বারা কৃষিজমি ভরাট করা দণ্ডনীয় অপরাধ (অনধিক ২ বছর কারাদণ্ড ও অর্থদণ্ড)। তবে ধারা ১৩-এর শর্তানুযায়ী: কোনো ব্যক্তি যদি (১) নিজের মালিকানাধীন জমি থেকে, (২) বসতবাড়ি নির্মাণ বা ব্যক্তিগত প্রয়োজনে সীমিত পরিসরে, এবং (৩) জমির সামগ্রিক উর্বরতার ক্ষতি না করে মাটি কাটেন বা উত্তোলন করেন—কেবলমাত্র সেই শর্তগুলো একসঙ্গে পূরণ হলেই এটি অপরাধ হিসেবে গণ্য হবে না (কোনো শর্ত ভঙ্গ হলে বা বাণিজ্যিক বিক্রি হলে তা দণ্ডনীয়)।'
              : 'Under Section 13 of the Land Crime Prevention and Redress Act 2023, cutting the topsoil of agricultural land without written permission from the Deputy Commissioner (DC), or filling agricultural land without owner permission, is punishable by up to 2 years imprisonment and fine. Under the statutory proviso, an exception applies only if all conditions are cumulatively met: (1) conducted on one\'s own land, (2) limited in scale strictly for personal homestead construction or personal necessity, and (3) without causing damage to the soil fertility.',
            sourceIds: ['land-crime-13'],
          },
          {
            text: isBn
              ? 'ধারা ১৯(১) অনুযায়ী ধারা ৪ ও ৫ এর অপরাধ ছাড়া এই আইনের অধীন অন্যান্য অপরাধ—যার মধ্যে ধারা ১৩ অন্তর্ভুক্ত—আমলযোগ্য (cognizable), জামিনযোগ্য (bailable) এবং আপোষযোগ্য (compoundable)। এটি কোনো অ-জামিনযোগ্য অপরাধ নয়।'
              : 'Under Section 19(1), with the exception of Sections 4 and 5, all offenses under this Act—including Section 13—are cognizable, bailable, and compoundable. It is strictly not a non-bailable offense.',
            sourceIds: ['land-crime-19'],
          },
          {
            text: isBn
              ? 'জরুরি শান্তিভঙ্গ রোধ এবং জমিতে খনন কাজ তাৎক্ষণিক স্থগিত করতে ফৌজদারি কার্যবিধির ১৪৫ ধারা অনুযায়ী নির্বাহী ম্যাজিস্ট্রেট আদালতের কর্তৃত্ব রয়েছে।'
              : 'Under Section 145 of the Code of Criminal Procedure, Executive Magistrates possess authority to issue urgent protective orders restraining unlawful interference.',
            sourceIds: ['crpc-145'],
          },
        ],
        limitations: [
          isBn
            ? 'নিজস্ব বসতবাড়ি নির্মাণের আইনি ব্যতিক্রম ও ক্ষতিপূরণের বিষয়সমূহ সহকারী কমিশনার (ভূমি) বা আদালতের আনুষ্ঠানিক তদন্ত সাপেক্ষে নির্ধারিত হবে।'
            : 'Homestead construction exceptions and compensation assessments require formal local inquiry by the Assistant Commissioner (Land) or court.',
        ],
        sourcePackVersion: SOURCE_VERSION,
        allowedDraftOptions: [],
        problemSummary: {
          identifiedIssue: isBn ? 'কৃষিজমির টপসয়েল কাটা ও ভূমি অপরাধ প্রতিরোধ আইন' : 'Agricultural Topsoil Cutting & Land Crime Redress',
          understanding: isBn
            ? 'কৃষিজমির উপরিভাগের মাটি অনুমতি ছাড়া কেটে নেওয়া গুরুতর অপরাধ। উপজেলা প্রশাসন (ইউএনও বা এসিল্যান্ড) বা নির্বাহী ম্যাজিস্ট্রেটের কাছে আবেদন করে অবৈধ মাটি কাটা দ্রুত বন্ধ করতে পারবেন, আর দায়ী ব্যক্তির সর্বোচ্চ ২ বছর কারাদণ্ড ও জরিমানা হতে পারে।'
            : 'Cutting topsoil from farmland without permission is unlawful. Petitioning the UNO, AC (Land), or Executive Magistrate can stop unauthorized dredging immediately, and offenders face up to 2 years in prison and a fine.',
          additionalInfoNeeded: [],
        },
        plainLanguageExplanation: {
          heading: isBn
            ? 'ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন, ২০২৩ (ধারা ১৩ ও ১৯)'
            : 'Land Crime Prevention and Redress Act 2023 (Sections 13 & 19)',
          meaning: isBn
            ? 'সহজ কথায়, জেলা প্রশাসকের পূর্বানুমতি ছাড়া কৃষিজমির উপরিভাগের উর্বর মাটি কাটা বা বিক্রি করা সম্পূর্ণ বেআইনি (ধারা ১৩)। তবে আইনের শর্তানুযায়ী: নিজস্ব জমিতে নিজের বসতবাড়ি বা প্রয়োজনে সীমিত পরিসরে এবং জমির উর্বরতা নষ্ট না করে মাটি কাটার ক্ষেত্রে এটি অপরাধ গণ্য হবে না। একইসাথে ধারা ১৯(১) অনুযায়ী এই অপরাধটি আমলযোগ্য হলেও জামিনযোগ্য ও আপোষযোগ্য। আপনি উপজেলা প্রশাসন (UNO / AC Land) ও নির্বাহী ম্যাজিস্ট্রেট আদালতে আবেদন করে বেআইনি ড্রেজিং তাৎক্ষণিক বন্ধ করাতে পারেন।'
            : 'In plain language, cutting topsoil from agricultural land without DC permission is illegal under Section 13, punishable by up to 2 years imprisonment. An exception applies only if conducted on one\'s own land on a limited scale for personal dwelling without damaging soil fertility. Crucially, under Section 19(1), this offense is bailable and compoundable. You can petition the Upazila Administration (UNO / AC Land) or Executive Magistrate to halt unauthorized dredging immediately.',
          userRightsAndOptions: isBn
            ? [
                'কৃষিজমির উর্বরতা রক্ষা ও অনুমতিহীন ড্রেজিং বন্ধের আইনি অধিকার।',
                'উপজেলা প্রশাসন (UNO/AC Land) ও নির্বাহী ম্যাজিস্ট্রেটের নিকট তাৎক্ষণিক হস্তক্ষেপ প্রার্থনা।',
                'ধারা ১৯(১) অনুযায়ী জামিনযোগ্য ও আপোষযোগ্য কাঠামোর আওতায় ক্ষতিপূরণ ও প্রতিকার দাবি।'
              ]
            : [
                'Statutory right to protect agricultural land fertility against unauthorized dredging.',
                'Immediate administrative petition before the UNO / Assistant Commissioner (Land).',
                'Pursuing compensation and remediation under Section 13 & 19(1).'
              ],
          whatToDoNext: isBn
            ? 'জমির খতিয়ান ও ড্রেজিংয়ের ছবি সংগ্রহ করুন এবং দ্রুত উপজেলা নির্বাহী অফিসার (UNO) বা সহকারী কমিশনার (ভূমি) বরাবর লিখিত অভিযোগ দাখিল করুন।'
            : 'Gather your land documents and photographic evidence, and submit a written petition to the Upazila Nirbahi Officer (UNO) or Assistant Commissioner (Land).'
        }
      };
    }

    // Dispossession / General Land
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: [
        ...accumulatedFacts,
        { fieldId: 'issue_type', value: 'land_dispossession_recovery', status: 'user_confirmed', provenance: 'intent_classification' },
      ],
      checklist: [
        {
          id: 'step-land-disp-1',
          text: isBn
            ? 'পূর্ববর্তী বৈধ দখলের প্রমাণ (বিদ্যুৎ/গ্যাস বিল, হোল্ডিং ট্যাক্স রসিদ, খাজনা দাখিলা, ছবি) নিরাপদ রাখুন।'
            : 'Safeguard documentary proof of prior peaceful possession (utility bills, tax receipts, rent rolls, photos).',
          sourceIds: ['sra-9'],
          condition: isBn ? 'পূর্ববর্তী দখলের প্রমাণ সংরক্ষণ' : 'Proof of prior possession required',
        },
        {
          id: 'step-land-disp-2',
          text: isBn
            ? 'শান্তিভঙ্গ রোধে নিকটস্থ নির্বাহী ম্যাজিস্ট্রেট আদালতে ফৌজদারি কার্যবিধির ১৪৫ ধারায় পিটিশন দাখিল করুন।'
            : 'Lodge an urgent petition before the Executive Magistrate Court under Section 145 CrPC to maintain public peace.',
          sourceIds: ['crpc-145', 'land-crime-8'],
        },
        {
          id: 'step-land-disp-3',
          text: isBn
            ? 'দখলচ্যুতির ৬ মাসের মধ্যে দেওয়ানি আদালতে সুনির্দিষ্ট প্রতিকার আইনের ৯ ধারায় সংক্ষিপ্ত মোকদ্দমা দায়ের করুন।'
            : 'Institute a summary suit for recovery of possession under Section 9 of the Specific Relief Act 1877 within 6 months.',
          sourceIds: ['sra-9', 'sra-8'],
          condition: isBn ? 'ধারা ৯ অনুযায়ী ৬ মাসের সময়সীমা' : '6-month statutory limit under Section 9',
        },
        {
          id: 'step-land-disp-4',
          text: isBn
            ? 'বিনামূল্যে সরকারি আইনি সহায়তার জন্য জাতীয় লিগ্যাল এইড সংস্থায় (১৬৬৯৯) যোগাযোগ করুন।'
            : 'Contact National Legal Aid (16699) to obtain free legal assistance and panel counsel.',
          sourceIds: ['legalaid-16'],
          officeId: nationalLegalAid.id,
        },
      ],
      explanation: [
        {
          text: isBn
            ? 'সুনির্দিষ্ট প্রতিকার আইন, ১৮৭৭-এর ধারা ৯ অনুযায়ী আদালতের বৈধ ডিক্রি ছাড়া কোনো ব্যক্তিকে তার সম্মতি ব্যতিরেকে স্থাবর সম্পত্তি থেকে উচ্ছেদ করা হলে তিনি স্বত্ব বা মালিকানা প্রমাণ ছাড়াই পূর্ববর্তী দখলের ভিত্তিতে ৬ মাসের মধ্যে দখল পুনরুদ্ধারের মোকদ্দমা করতে পারেন।'
            : 'Under Section 9 of the Specific Relief Act 1877, any person dispossessed of immovable property without consent and otherwise than in due course of law may recover possession within 6 months based purely on prior peaceful possession, without needing to establish title.',
          sourceIds: ['sra-9', 'sra-8'],
        },
        {
          text: isBn
            ? 'ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন ২০২৩-এর ধারা ৮ অনুযায়ী উপযুক্ত আদালতের আদেশ বা আইনের বৈধ প্রক্রিয়া ব্যতীত বলপ্রয়োগ করে কাউকে তার বাড়ি বা জমি থেকে উচ্ছেদ করা দণ্ডনীয় ফৌজদারি অপরাধ।'
            : 'Under Section 8 of the Land Crime Prevention and Redress Act 2023, forcibly dispossessing anyone from their home or land without due process of law constitutes a punishable statutory offense.',
          sourceIds: ['land-crime-8'],
        },
        {
          text: isBn
            ? 'ফৌজদারি কার্যবিধির ১৪৫ ধারা অনুযায়ী জমি বা বাড়ি নিয়ে বিরোধে শান্তিভঙ্গ রোধে নির্বাহী ম্যাজিস্ট্রেট অবিলম্বে পুলিশ তদন্ত ও দখল রক্ষার আদেশ দিতে পারেন।'
            : 'Under Section 145 of the CrPC, Executive Magistrates possess statutory authority to maintain peace and preserve possession pending adjudication by civil courts.',
          sourceIds: ['crpc-145'],
        },
      ],
      limitations: [
        isBn
          ? 'সুনির্দিষ্ট প্রতিকার আইনের ৯ ধারায় মামলা দখলচ্যুতির ৬ মাসের মধ্যে দায়ের করতে হয়; অন্যথায় স্বত্বভিত্তিক সাধারণ দেওয়ানি মামলা (ধারা ৮) করতে হবে।'
          : 'Suits under Section 9 of the Specific Relief Act must be filed strictly within 6 months of dispossession; otherwise, regular title-based suits under Section 8 are required.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      problemSummary: {
        identifiedIssue: isBn ? 'অবৈধ দখলচ্যুতি ও দখল পুনরুদ্ধারের আইনি প্রতিকার' : 'Unlawful Dispossession & Recovery of Possession',
        understanding: isBn
          ? 'আদালতের আদেশ ছাড়া কাউকে বাড়ি বা জমি থেকে জোর করে সরিয়ে দেওয়া বেআইনি। আপনি নির্বাহী ম্যাজিস্ট্রেটের কাছে জরুরি আবেদন করতে পারেন অথবা দখল হারানোর ৬ মাসের মধ্যে দেওয়ানি আদালতে মামলা করে মালিকানার দলিল প্রমাণ ছাড়াই দখল ফিরে পাওয়ার চেষ্টা করতে পারেন।'
          : 'Forcing someone off their home or land without a court order is unlawful. You can petition the Executive Magistrate for urgent intervention or file a quick civil suit within 6 months of dispossession to recover possession without proving title deeds first.',
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: isBn
          ? 'সুনির্দিষ্ট প্রতিকার আইন ১৮৭৭ (ধারা ৮ ও ৯) এবং ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন ২০২৩ (ধারা ৮)'
          : 'Specific Relief Act 1877 (Sections 8 & 9) and Land Crime Prevention and Redress Act 2023 (Section 8)',
        meaning: isBn
          ? 'সহজ কথায়, আইনের বৈধ প্রক্রিয়া ছাড়া কাউকে তার বসবাসরত বাড়ি বা জমি থেকে জোর করে বের করে দেওয়া বেআইনি। সুনির্দিষ্ট প্রতিকার আইনের ৯ ধারা অনুযায়ী দখল হারানোর ৬ মাসের মধ্যে আপনি দেওয়ানি আদালতে মামলা করে মালিকানার জটিল প্রমাণ ছাড়াই পূর্ববর্তী দখলের ভিত্তিতে বাড়ি ফিরে পেতে পারেন। একইসাথে নির্বাহী ম্যাজিস্ট্রেট আদালতে ১৪৫ ধারায় পিটিশন দিয়ে তাৎক্ষণিক হস্তক্ষেপ চাইতে পারেন।'
          : 'In plain language, kicking anyone out of their peaceful home without a court decree is illegal. Under Section 9 of the Specific Relief Act, you can sue in civil court within 6 months to recover possession based on prior occupation alone, without having to prove title deeds first. You can also petition the Executive Magistrate under Section 145 CrPC.',
        userRightsAndOptions: isBn
          ? [
              'ধারা ৯ অনুযায়ী ৬ মাসের মধ্যে দ্রুত দখল পুনরুদ্ধারের মোকদ্দমা দায়েরের অধিকার।',
              'ফৌজদারি কার্যবিধির ১৪৫ ধারায় নির্বাহী ম্যাজিস্ট্রেট আদালতে শান্তি রক্ষার পিটিশন।',
              'ভূমি অপরাধ আইনের ৮ ধারায় বলপূর্বক বেদখলের বিরুদ্ধে প্রতিকার প্রার্থনা।'
            ]
          : [
              'Statutory right to recover possession within 6 months under Section 9.',
              'Emergency petition before Executive Magistrate under Section 145 CrPC.',
              'Criminal redress under Section 8 of the Land Crime Prevention and Redress Act 2023.'
            ],
        whatToDoNext: isBn
          ? 'দখলের প্রমাণাদি (বিল, খাজনার দাখিলা) নিয়ে অবিলম্বে একজন দেওয়ানি আইনজীবী বা জেলা লিগ্যাল এইড অফিসারের (১৬৬৯৯) পরামর্শে ১৪৫ ধারা ও ৯ ধারায় ব্যবস্থা নিন।'
          : 'Safeguard proof of possession (utility bills, receipts) and seek prompt counsel through a civil advocate or National Legal Aid (16699) to file under Section 145 CrPC and Section 9 SRA.'
      }
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 5: FAMILY & MARRIAGE (Family Courts Act 2023, MFLO 1961)
  // -------------------------------------------------------------
  // Divorce asked by the husband, or a question about the children, is not the wife-side dower template.
  if (isFamily && (HUSBAND_SPEAKER_RE.test(effectiveQuery.normalize('NFC')) || CHILD_CUSTODY_RE.test(effectiveQuery.normalize('NFC')))) {
    return divorceDowerCustodyWorkflow(request, mode, isBn, accumulatedFacts, effectiveQuery);
  }

  if (isFamily) {
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: [
        ...accumulatedFacts,
        { fieldId: 'issue_type', value: 'family_dower_maintenance', status: 'user_confirmed', provenance: 'intent_classification' },
      ],
      checklist: [
        {
          id: 'step-family-1',
          text: isBn
            ? 'নিকাহনামা (কাবিননামা), জাতীয় পরিচয়পত্র এবং দেনমোহর ও বিগত মাসসমূহের অপরিশোধিত খোরপোশের তালিকা প্রস্তুত করুন।'
            : 'Gather your Nikahnama (marriage contract), national ID, and itemized calculation of unpaid dower and maintenance.',
          sourceIds: ['family-court-2023-5'],
          condition: isBn ? 'কাবিননামা ও পাওনার হিসাব আবশ্যক' : 'Nikahnama and calculation required',
        },
        {
          id: 'step-family-2',
          text: isBn
            ? 'দ্রুত প্রশাসনিক খোরপোশের আদেশের জন্য স্থানীয় ইউনিয়ন পরিষদ বা পৌরসভা চেয়ারম্যান বরাবরে সালিশি কাউন্সিলে আবেদন দাখিল করুন।'
            : 'Lodge an application before the local Union Parishad or Municipal Chairman under Section 9 MFLO for an expedited maintenance certificate.',
          sourceIds: ['mflo-9'],
        },
        {
          id: 'step-family-3',
          text: isBn
            ? 'পারিবারিক আদালত আইন, ২০২৩ (২০২৩ সনের ২৬ নং আইন)-এর ৫ ও ৬ ধারা অনুযায়ী স্ত্রী যে এলাকায় সচরাচর বসবাস করছেন (বাবার বাড়ির এলাকা) সেই এলাকার পারিবারিক আদালতে দেনমোহর ও ভরণপোষণের মামলা দায়ের করুন।'
            : 'Institute a suit in the Family Court within whose territorial jurisdiction the wife ordinarily resides (e.g. paternal home) under Sections 5 and 6 of the Family Courts Act, 2023 (Act No. 26 of 2023).',
          sourceIds: ['family-court-2023-5', 'family-court-2023-6'],
        },
        {
          id: 'step-family-4',
          text: isBn
            ? 'বিনামূল্যে সরকারি আইনি সহায়তা ও প্যানেল আইনজীবী পেতে জেলা লিগ্যাল এইড হেল্পলাইনে (১৬৬৯৯) যোগাযোগ করুন।'
            : 'Contact National Legal Aid (16699) to obtain free legal advice and representation from a panel lawyer.',
          sourceIds: ['legalaid-16'],
          officeId: nationalLegalAid.id,
        },
      ],
      explanation: [
        {
          text: isBn
            ? 'পারিবারিক আদালত আইন, ২০২৩ (২০২৩ সনের ২৬ নং আইন)-এর ধারা ৫ অনুযায়ী ৫টি নির্দিষ্ট বিষয়ে পারিবারিক আদালতের একচ্ছত্র এখতিয়ার রয়েছে: (১) বিবাহ বিচ্ছেদ, (২) দাম্পত্য অধিকার পুনরুদ্ধার, (৩) দেনমোহর, (৪) ভরণপোষণ, এবং (৫) অপ্রাপ্তবয়স্ক সন্তানের অভিভাবকত্ব ও হেফাজত।'
            : 'Under Section 5 of the Family Courts Act 2023 (Act No. 26 of 2023), Family Courts possess exclusive subject-matter jurisdiction over 5 matrimonial matters: (1) dissolution of marriage, (2) restitution of conjugal rights, (3) dower, (4) maintenance, and (5) guardianship and custody of children.',
          sourceIds: ['family-court-2023-5'],
        },
        {
          text: isBn
            ? 'ধারা ৬ অনুযায়ী বাদী বা স্ত্রী যে এলাকার পারিবারিক আদালতের আঞ্চলিক অধিক্ষেত্রে সচরাচর বসবাস করেন, সেখানেই মামলা দায়ের করার স্পষ্ট সংবিধিবদ্ধ অধিকার প্রদান করা হয়েছে।'
            : 'Under Section 6, the wife is explicitly empowered to institute matrimonial suits in the Family Court within whose territorial jurisdiction she ordinarily resides (protecting her when residing at her paternal home).',
          sourceIds: ['family-court-2023-6'],
        },
        {
          text: isBn
            ? 'মুসলিম পারিবারিক আইন অধ্যাদেশ, ১৯৬১-এর ধারা ৯ অনুযায়ী স্বামী যথোপযুক্ত ভরণপোষণ প্রদানে ব্যর্থ হলে স্ত্রী স্থানীয় সালিশি কাউন্সিলের মাধ্যমে বাধ্যতামূলক খোরপোশের আদেশ পেতে পারেন।'
            : 'Under Section 9 of the Muslim Family Laws Ordinance 1961, when a husband fails to maintain his wife adequately, she may petition the local Arbitration Council for an enforceable maintenance certificate.',
          sourceIds: ['mflo-9'],
        },
      ],
      limitations: [
        isBn
          ? 'দেনমোহর ও খোরপোশের সুনির্দিষ্ট আর্থিক অংক নির্ধারণে কাবিননামার শর্তাবলী ও স্বামীর আর্থিক সামর্থ্য আদালত বিবেচনা করবে।'
          : 'Exact quantum of maintenance and prompt dower enforcement are subject to Nikahnama terms and husband’s financial capacity.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      problemSummary: {
        identifiedIssue: isBn ? 'দেনমোহর, ভরণপোষণ ও পারিবারিক আদালতের এখতিয়ার' : 'Dower, Maintenance & Family Court Jurisdiction',
        understanding: isBn
          ? 'স্বামী দেনমোহর বা ভরণপোষণ না দিলে আপনি অসহায় নন। আইন অনুযায়ী বিচ্ছেদ ছাড়াই স্ত্রী তার বকেয়া দেনমোহর ও নিয়মিত ভরণপোষণ দাবি করতে পারেন, এবং নিজের বসবাসের এলাকার পারিবারিক আদালতে বা স্থানীয় সালিশি কাউন্সিলে আবেদন করতে পারেন।'
          : 'When a husband withholds dower or maintenance, you are not helpless. Even without divorce, a wife has the legal right to claim unpaid dower and regular maintenance before the Family Court where she lives or through the local Arbitration Council.',
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: isBn
          ? 'পারিবারিক আদালত আইন, ২০২৩ (২০২৩ সনের ২৬ নং আইন, ধারা ৫ ও ৬) এবং মুসলিম পারিবারিক আইন অধ্যাদেশ, ১৯৬১'
          : 'Family Courts Act 2023 (Act No. 26 of 2023, Sections 5 & 6) and Muslim Family Laws Ordinance 1961',
        meaning: isBn
          ? 'সহজ কথায়, ডিভোর্স না হলেও স্ত্রী তার প্রাপ্য দেনমোহর এবং নিয়মিত ভরণপোষণ পাওয়ার পূর্ণ অধিকারী। পারিবারিক আদালত আইন ২০২৩ (২০২৩ সনের ২৬ নং আইন)-এর ৫ ধারা অনুযায়ী দেনমোহর ও ভরণপোষণের মামলা পারিবারিক আদালতের একচ্ছত্র এখতিয়ারাধীন। এছাড়া ৬ ধারা অনুযায়ী স্ত্রী যে এলাকায় সচরাচর বসবাস করেন (যেমন বাবার বাড়ি), সেই এলাকার পারিবারিক আদালতেই মামলা করা যায়; স্বামীর এলাকায় যেতে হয় না।'
          : 'In plain language, even without divorce, a wife has a statutory right to her dower and monthly maintenance. Under Section 5 of the Family Courts Act 2023 (Act No. 26 of 2023), the Family Court holds exclusive jurisdiction over these matters. Under Section 6, a wife can file in the Family Court where she ordinarily lives (for example her parents’ home), without going to the husband’s area.',
        userRightsAndOptions: isBn
          ? [
              'পারিবারিক আদালত আইনের ৫ ও ৬ ধারা অনুযায়ী নিজ বসবাসের এলাকায় দেনমোহর ও ভরণপোষণের মোকদ্দমা দায়ের।',
              'মুসলিম পারিবারিক আইন অধ্যাদেশের ৯ ধারায় ইউনিয়ন পরিষদ সালিশি কাউন্সিলে দ্রুত খোরপোশের আবেদন।',
              'জেলা লিগ্যাল এইড অফিস (১৬৬৯৯) থেকে বিনামূল্যে সরকারি আইনজীবী সেবা গ্রহণের সুযোগ।'
            ]
          : [
              'File suit for dower and maintenance in your local Family Court under Sections 5 and 6.',
              'Petition the local Arbitration Council under Section 9 of MFLO 1961.',
              'Access free government legal aid and representation via 16699.'
            ],
        whatToDoNext: isBn
          ? 'কাবিননামার কপি ও জাতীয় পরিচয়পত্র সংগ্রহ করুন এবং ইউনিয়ন পরিষদ সালিশি কাউন্সিল অথবা স্থানীয় পারিবারিক আদালতে মামলা করার জন্য জেলা লিগ্যাল এইড (১৬৬৯৯) বা পারিবারিক আইনজীবীর পরামর্শ নিন।'
          : 'Collect your Nikahnama and national ID, and consult National Legal Aid (16699) or a family advocate to file before the local Family Court.'
      }
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 6: CYBER & DIGITAL SECURITY (Pornography Act 2012, Cyber Protection 2026)
  // -------------------------------------------------------------
  if (isDigital) {
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: [
        ...accumulatedFacts,
        { fieldId: 'issue_type', value: 'cyber_blackmail_intimate_media', status: 'user_confirmed', provenance: 'intent_classification' },
      ],
      checklist: [
        {
          id: 'step-cyber-1',
          text: isBn
            ? 'হুমকিদাতার মেসেজ, প্রোফাইল লিঙ্ক, পোস্ট, ফোন নম্বর ও আর্থিক দাবির সকল স্ক্রিনশট ও ডিজিটাল প্রমাণ অবিকৃত অবস্থায় সংরক্ষণ করুন।'
            : 'Capture and securely preserve unedited screenshots of threats, messages, profile links, phone numbers, and extortion demands.',
          sourceIds: ['cyber-pornography-8'],
          condition: isBn ? 'ডিজিটাল প্রমাণ সংরক্ষণ আবশ্যক' : 'Digital evidence preservation required',
        },
        {
          id: 'step-cyber-3',
          text: isBn
            ? 'নিকটস্থ থানায় পর্নোগ্রাফি নিয়ন্ত্রণ আইন ২০১২-এর ধারা ৮ এবং দণ্ডবিধির ৩৮৪ ধারায় তাৎক্ষণিক এজাহার (FIR) বা সাধারণ ডায়েরি (GD) দাখিল করুন।'
            : 'Lodge an immediate FIR or GD at your local police station under Section 8 of the Pornography Control Act 2012 and Section 384 Penal Code.',
          sourceIds: ['cyber-pornography-8', 'pornography-8-2', 'penal-384'],
        },
        {
          id: 'step-cyber-4',
          text: isBn
            ? 'ব্ল্যাকমেইলকারীকে কোনো টাকা দেবেন না, কোনো মেসেজ মুছবেন না, আর যে অ্যাপ বা সাইটে ছবি ছড়ানোর ভয় দেখাচ্ছে সেখানে অ্যাকাউন্টটি রিপোর্ট করুন।'
            : 'Do not pay the blackmailer and do not delete any messages; report the account on the app or site where they are threatening to post the images.',
          sourceIds: [],
        },
      ],
      explanation: [
        {
          text: isBn
            ? 'পর্নোগ্রাফি নিয়ন্ত্রণ আইন, ২০১২-এর ধারা ৮(২) অনুযায়ী এমন ছবি বা ভিডিও দিয়ে ভয় দেখিয়ে টাকা বা অন্য সুবিধা আদায় করা অপরাধ; সাজা সর্বোচ্চ ৫ বছর সশ্রম কারাদণ্ড এবং ২ লক্ষ টাকা পর্যন্ত অর্থদণ্ড। ধারা ৮(৩) অনুযায়ী ইন্টারনেট বা মোবাইলে তা ছড়িয়ে দিলেও একই সাজা।'
            : 'Under Section 8(2) of the Pornography Control Act 2012, using such photos or videos to threaten someone for money or any other benefit is an offence punishable by up to 5 years rigorous imprisonment and a fine of up to 2 lakh Taka. Under Section 8(3), spreading them through the internet or a mobile phone carries the same punishment.',
          // Official text (pass 5): s.8(2) and s.8(3) are 5 years and 2 lakh; 7 years is s.8(1) (producing pornography),
          // which this template used to quote for blackmail. Found in the production live check of 1.2.0, 2026-12-06.
          sourceIds: ['pornography-8-2', 'pornography-8-3'],
        },
        {
          text: isBn
            ? 'সাইবার সুরক্ষা আইন, ২০২৬-এর ধারা ২৫ অনুযায়ী ডিজিটাল মাধ্যমে ব্ল্যাকমেইল বা সেক্সটর্শন অপরাধ: সাজা অনধিক ২ বছর কারাদণ্ড, বা অনধিক ১০ লক্ষ টাকা অর্থদণ্ড, বা উভয়; ভুক্তভোগী নারী বা শিশু হলে অনধিক ৫ বছর কারাদণ্ড, বা অনধিক ২০ লক্ষ টাকা অর্থদণ্ড, বা উভয়। টাকা আদায় করলে দণ্ডবিধির ৩৮৪ ধারা (চাঁদাবাজি) প্রযোজ্য হতে পারে।'
            : 'Under Section 25 of the Cyber Protection Act 2026, blackmail or sextortion through digital media is punishable by up to 2 years imprisonment, or a fine of up to 10 lakh Taka, or both; if the victim is a woman or a child, up to 5 years imprisonment, or a fine of up to 20 lakh Taka, or both. If money is extorted, Section 384 of the Penal Code (extortion) may also apply.',
          // This used to cite cyber-22 (Cyber Security Act 2023 s.22, digital forgery, repealed) as the 2026 law.
          sourceIds: ['cyber-prot-25', 'penal-384'],
        },
        {
          text: isBn
            ? 'কেউ অন্যের পরিচয় ধারণ করে প্রতারণা করলে দণ্ডবিধির ৪১৯ ধারাও প্রযোজ্য হতে পারে।'
            : 'If someone cheats by pretending to be another person, Section 419 of the Penal Code may also apply.',
          sourceIds: ['penal-419'],
        },
      ],
      limitations: [
        isBn
          ? 'ডিজিটাল আলামত ধ্বংস বা মুছে ফেললে তদন্ত ব্যাহত হতে পারে; তাই কোনো মেসেজ ডিলিট না করে স্ক্রিনশট ও লিঙ্ক সংরক্ষণ আবশ্যক।'
          : 'Do not delete incriminating messages or profiles, as unaltered digital metadata is essential for police cyber forensics.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: ['gd'],
      problemSummary: {
        identifiedIssue: isBn ? 'সাইবার ব্ল্যাকমেইল ও অন্তরঙ্গ ছবি ছড়িয়ে দেওয়ার হুমকি' : 'Cyber Extortion & Non-Consensual Intimate Media Threats',
        understanding: isBn
          ? 'ব্যক্তিগত বা অন্তরঙ্গ ছবি ছড়িয়ে দেওয়ার হুমকি দিয়ে টাকা চাওয়া গুরুতর অপরাধ; ভয়ে কোনো টাকা দেবেন না। সব স্ক্রিনশট ও লিংক রেখে থানায় বা সাইবার ট্রাইব্যুনালে মামলা করলে আসামির সর্বোচ্চ ৫ বছর সশ্রম কারাদণ্ড এবং ২ লক্ষ টাকা পর্যন্ত জরিমানা হতে পারে।'
          : 'Threatening to spread private or intimate photos to demand money is a serious crime; do not pay out of fear. Keep all screenshots and links and file a police complaint or case; the accused faces up to 5 years of rigorous imprisonment and a fine of up to 2 lakh Taka.',
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: isBn
          ? 'পর্নোগ্রাফি নিয়ন্ত্রণ আইন ২০১২ (ধারা ৮) এবং সাইবার সুরক্ষা সংস্কার ২০২৬'
          : 'Pornography Control Act 2012 (Section 8) & Cyber Protection Act 2026',
        meaning: isBn
          ? 'সহজ কথায়, কারও ব্যক্তিগত বা গোপন ছবি ছড়িয়ে দেওয়ার ভয় দেখিয়ে টাকা বা অন্য কোনো সুবিধা আদায় করতে চাওয়া পর্নোগ্রাফি নিয়ন্ত্রণ আইনের ধারা ৮(২) অনুযায়ী অপরাধ, যার সাজা সর্বোচ্চ ৫ বছর সশ্রম কারাদণ্ড ও ২ লক্ষ টাকা পর্যন্ত অর্থদণ্ড। টাকা দিলে ব্ল্যাকমেইল সাধারণত থামে না, তাই কিছু দেবেন না। স্ক্রিনশট ও প্রোফাইল লিঙ্ক রেখে থানায় যোগাযোগ করুন; এখনই বিপদ মনে হলে ৯৯৯-এ ফোন করুন।'
          : 'In plain language, threatening to spread someone’s private or intimate images to get money or any other benefit is an offence under Section 8(2) of the Pornography Control Act 2012, punishable with up to 5 years’ rigorous imprisonment and a fine of up to 2 lakh Taka. Paying rarely stops blackmail, so do not pay. Keep screenshots and profile links and go to your police station; if you feel in danger right now, call 999.',
        userRightsAndOptions: isBn
          ? [
              'পর্নোগ্রাফি নিয়ন্ত্রণ আইন ২০১২-এর ধারা ৮ অনুযায়ী তাৎক্ষণিক পুলিশি হস্তক্ষেপ ও গ্রেফতারের দাবি।',
              'স্থানীয় থানায় পুলিশের সহায়তা, জরুরি হলে ৯৯৯।',
              'দণ্ডবিধির ৩৮৪ ধারায় চাঁদাবাজি ও সাইবার সুরক্ষা আইনে মামলা দায়েরের অধিকার।'
            ]
          : [
              'Immediate police arrest and intervention under Section 8 of Pornography Control Act 2012.',
              'Police help at your local police station, or 999 in an emergency.',
              'Criminal prosecution under Section 384 of the Penal Code and Cyber Protection Act 2026.'
            ],
        whatToDoNext: isBn
          ? 'সব চ্যাট, মেসেজ ও প্রোফাইলের স্ক্রিনশট রাখুন, অপরাধীকে কোনো টাকা দেবেন না এবং নিকটস্থ থানায় যোগাযোগ করুন।'
          : 'Keep screenshots of every chat, message and profile, do not pay, and go to your nearest police station.'
      },
      draftOffer: {
        prompt: isBn
          ? 'আপনি কি এই ঘটনার ভিত্তিতে থানায় একটি সাধারণ ডায়েরি (GD) বা লিখিত অভিযোগের খসড়া তৈরি করতে চান?'
          : 'Would you like to prepare a formal General Diary (GD) draft regarding this cyber threat?',
        documentType: 'gd',
        documentTitle: isBn
          ? 'সাইবার হুমকি ও ব্ল্যাকমেইল সংক্রান্ত সাধারণ ডায়েরি (GD)'
          : 'General Diary (GD) Application for Cyber Threat & Harassment',
        description: isBn
          ? 'MyLaws আপনার তথ্যের ভিত্তিতে থানায় দাখিলযোগ্য একটি প্রমিত জিডি খসড়া প্রস্তুত করবে। আপনি প্রিন্ট-রেডি A4 PDF ডাউনলোড করতে পারবেন।'
          : 'MyLaws will generate a structured GD application for submission to the local police station.',
        missingDetails: isBn
          ? ['হুমকিদাতার অ্যাকাউন্ট বা ফোন নম্বর', 'ঘটনাস্থল বা সংশ্লিষ্ট থানা']
          : ['Sender account or phone number', 'Police station jurisdiction']
      }
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 7: FUNDAMENTAL RIGHTS & ARREST/BAIL (Constitution Art 33, CrPC 61)
  // -------------------------------------------------------------
  if (isRights) {
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: [
        ...accumulatedFacts,
        { fieldId: 'issue_type', value: 'unlawful_arrest_detention', status: 'user_confirmed', provenance: 'intent_classification' },
      ],
      checklist: [
        {
          id: 'step-rights-1',
          text: isBn
            ? 'কোন থানা বা তদন্তকারী সংস্থা গ্রেফতার করেছে, গ্রেফতারের সুনির্দিষ্ট সময় ও স্থান নথিবদ্ধ করুন।'
            : 'Record the arresting police station, arresting officer identity, and exact date/time of apprehension.',
          sourceIds: ['constitution-33'],
          condition: isBn ? 'গ্রেফতারের সময় ও স্থান নথিবদ্ধকরণ' : 'Log arrest time and location',
        },
        {
          id: 'step-rights-2',
          text: isBn
            ? 'থানা বা তদন্ত কর্মকর্তার নিকট গ্রেফতারকৃত ব্যক্তিকে ২৪ ঘণ্টার মধ্যে নিকটস্থ ম্যাজিস্ট্রেটের আদালতে হাজির করার বাধ্যবাধকতা স্মরণ করিয়ে দিন।'
            : 'Demand that the arresting agency comply with the mandatory 24-hour statutory limit to present the detainee before a Magistrate.',
          sourceIds: ['crpc-61', 'constitution-33'],
        },
        {
          id: 'step-rights-3',
          text: isBn
            ? 'আদালতে সোপর্দ করার সাথে সাথে সংশ্লিষ্ট চিফ জুডিশিয়াল বা মেট্রোপলিটন ম্যাজিস্ট্রেট আদালতে আইনজীবীর মাধ্যমে জরুরি জামিনের আবেদন দাখিল করুন।'
            : 'Move an immediate bail application through an advocate before the Chief Judicial or Metropolitan Magistrate Court.',
          sourceIds: ['crpc-61', 'crpc-167'],
        },
        {
          id: 'step-rights-4',
          text: isBn
            ? 'বিনা খরচে সরকারি প্যানেল আইনজীবী পেতে জাতীয় লিগ্যাল এইড হেল্পলাইনে (১৬৬৯৯) জরুরি যোগাযোগ করুন।'
            : 'Contact National Legal Aid (16699) immediately for free state-funded legal representation and panel advocate appointment.',
          sourceIds: ['legalaid-16', 'legalaid-9'],
          officeId: nationalLegalAid.id,
        },
        {
          id: 'step-rights-habeas',
          text: isBn
            ? 'পুলিশ যদি আটক ব্যক্তি কোথায় আছেন তা না জানায়, বা ২৪ ঘণ্টা পার হলেও ম্যাজিস্ট্রেটের সামনে না নেয়, তাহলে আইনজীবীর মাধ্যমে হাইকোর্ট বিভাগে হেবিয়াস কর্পাস রিট করে তাঁকে আদালতে হাজির করার আদেশ চাইতে পারেন (সংবিধানের অনুচ্ছেদ ১০২)।'
            : 'If the police will not say where the person is held, or do not take them before a Magistrate within 24 hours, a lawyer can file a habeas corpus writ in the High Court Division asking that they be produced before the court (Constitution, Article 102).',
          sourceIds: ['constitution-102-2', 'crpc-491'],
          condition: isBn ? 'অবস্থান জানানো না হলে বা ২৪ ঘণ্টা পেরোলে' : 'If whereabouts are hidden or 24 hours pass',
        },
      ],
      explanation: [
        {
          text: isBn
            ? 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধানের অনুচ্ছেদ ৩৩(২) অনুযায়ী পরোয়ানা ব্যতিরেকে গ্রেফতারকৃত প্রত্যেক ব্যক্তিকে গ্রেফতারের স্থান থেকে ম্যাজিস্ট্রেটের আদালতে পৌঁছানোর প্রয়োজনীয় সময় ব্যতীত ২৪ ঘণ্টার মধ্যে নিকটতম ম্যাজিস্ট্রেটের আদালতে হাজির করতে হবে এবং ম্যাজিস্ট্রেটের স্পষ্ট আদেশ ছাড়া এর চেয়ে বেশি সময় আটকে রাখা যাবে না।'
            : 'Under Article 33(2) of the Constitution of Bangladesh, every person arrested without warrant must be produced before the nearest Magistrate within 24 hours (excluding journey time) and cannot be detained in custody beyond that period without the authority of a Magistrate.',
          sourceIds: ['constitution-33'],
        },
        {
          text: isBn
            ? 'ফৌজদারি কার্যবিধির ধারা ৬১ অনুযায়ী কোনো পুলিশ কর্মকর্তা ম্যাজিস্ট্রেটের বিশেষ আদেশ ব্যতীত গ্রেফতারকৃত কোনো ব্যক্তিকে ২৪ ঘণ্টার বেশি সময় পুলিশ হেফাজতে আটকে রাখতে পারবেন না।'
            : 'Under Section 61 of the Code of Criminal Procedure, no police officer shall detain in custody a person arrested without warrant for a longer period than under all circumstances of the case is reasonable, and such period shall not exceed 24 hours.',
          sourceIds: ['crpc-61'],
        },
        {
          text: isBn
            ? 'আইনগত সহায়তা প্রদান আইন, ২০০০-এর ধারা ১৬ অনুযায়ী যে কোনো অসচ্ছল নাগরিক বা আটক ব্যক্তি সরকারের খরচে জেলা লিগ্যাল এইড অফিসারের মাধ্যমে আইনজীবী ও জামিন সহায়তার অধিকারী।'
            : 'Under Section 16 of the Legal Aid Services Act 2000, detained indigent persons are entitled to free government-funded legal counsel and bail assistance through the District Legal Aid Officer (Hotline 16699).',
          sourceIds: ['legalaid-16', 'legalaid-9'],
        },
      ],
      limitations: [
        isBn
          ? 'ম্যাজিস্ট্রেটের আদেশ ছাড়া ২৪ ঘণ্টার অতিরিক্ত আটক সংবিধান পরিপন্থী; তবে আদালতে সোপর্দ করার পর ম্যাজিস্ট্রেট রিমান্ড বা জেলহাজতের আদেশ দিতে পারেন।'
          : 'Detention beyond 24 hours without magistrate order is unconstitutional; however, upon production, the Magistrate may order judicial custody or police remand under Section 167.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      problemSummary: {
        identifiedIssue: isBn ? 'পরোয়ানা ছাড়া গ্রেফতার ও ২৪ ঘণ্টার বেশি অবৈধ আটক' : 'Arrest Without Warrant & Unlawful Detention Beyond 24 Hours',
        understanding: isBn
          ? 'পরোয়ানা ছাড়া গ্রেফতার করে থানায় আটকে রাখার ঘটনা খুবই দুশ্চিন্তার। পুলিশ ম্যাজিস্ট্রেটের আদেশ ছাড়া কাউকে ২৪ ঘণ্টার বেশি আটকে রাখতে পারে না; ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটের সামনে হাজির করার বাধ্যবাধকতা রয়েছে এবং তখন আইনজীবীর মাধ্যমে জামিন চাইতে বা বেআইনি আটকে হাইকোর্টে যেতে পারবেন।'
          : 'Having someone arrested without a warrant and held at a police station is deeply worrying. Police must produce the person before a Magistrate within 24 hours and cannot hold them longer without a Magistrate’s order; you can then seek bail or go to the High Court if detained unlawfully.',
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: isBn
          ? 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধান (অনুচ্ছেদ ৩৩) ও ফৌজদারি কার্যবিধি (ধারা ৬১)'
          : 'Constitution of Bangladesh (Article 33) & Code of Criminal Procedure (Section 61)',
        meaning: isBn
          ? 'সহজ কথায়, সংবিধানের ৩৩(২) অনুচ্ছেদ এবং ফৌজদারি কার্যবিধির ৬১ ধারা অনুযায়ী পরোয়ানা ছাড়া গ্রেফতারকৃত যে কোনো ব্যক্তিকে ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটের আদালতে হাজির করা পুলিশের জন্য বাধ্যতামূলক। ম্যাজিস্ট্রেটের লিখিত অনুমতি ছাড়া কোনো নাগরিককে থানায় ২৪ ঘণ্টার বেশি আটকে রাখা বেআইনি। অবিলম্বে আদালতে আইনজীবী ও লিগ্যাল এইড (১৬৬৯৯) নিয়ে জামিনের পদক্ষেপ নিন।'
          : 'In plain language, Article 33(2) of the Constitution and Section 61 of the CrPC mandate that any person arrested without a warrant must be produced before a Magistrate within 24 hours. Holding anyone in police custody beyond 24 hours without an order from a Magistrate is illegal and violates fundamental rights. Move an immediate bail petition before the Magistrate Court.',
        userRightsAndOptions: isBn
          ? [
              'সংবিধানের অনুচ্ছেদ ৩৩(২) অনুযায়ী ২৪ ঘণ্টার মধ্যে ম্যাজিস্ট্রেটের আদালতে সোপর্দ হওয়ার সাংবিধানিক অধিকার।',
              'ফৌজদারি কার্যবিধির ৬১ ও ১৬৭ ধারার আওতায় আদালতে অবিলম্বে জামিন প্রার্থনা।',
              'জাতীয় লিগ্যাল এইড সংস্থা (১৬৬৯৯) থেকে বিনামূল্যে সরকারি প্যানেল আইনজীবী পাওয়ার অধিকার।'
            ]
          : [
              'Constitutional entitlement to be produced before a Magistrate within 24 hours under Article 33(2).',
              'Immediate application for bail before the Magistrate under Sections 61 and 167 CrPC.',
              'Access to free state-appointed legal counsel via National Legal Aid (16699).'
            ],
        whatToDoNext: isBn
          ? 'সংশ্লিষ্ট মেট্রোপলিটন বা জুডিশিয়াল ম্যাজিস্ট্রেট আদালতে খোঁজ নিন এবং জাতীয় আইনি সহায়তা হেল্পলাইনে (১৬৬৯৯) যোগাযোগ করে জামিনের জন্য আইনজীবী নিয়োগ করুন।'
          : 'Locate the case before the designated Metropolitan/Judicial Magistrate Court and contact National Legal Aid (16699) to appoint a counsel for immediate bail.'
      }
    };
  }

  // -------------------------------------------------------------
  // -------------------------------------------------------------
  // DOMAIN 8: LEGAL AID & INDIGENT CITIZEN ACCESS (Legal Aid Services Act 2000, 16699)
  // -------------------------------------------------------------
  if (isLegalAid) {
    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: [
        ...accumulatedFacts,
        { fieldId: 'issue_type', value: 'legal_aid_indigent_access', status: 'user_confirmed', provenance: 'intent_classification' },
      ],
      checklist: [
        {
          id: 'step-legalaid-1',
          text: isBn
            ? 'আয়ের প্রত্যয়নপত্র (ইউনিয়ন পরিষদ চেয়ারম্যান বা ওয়ার্ড কাউন্সিলর কর্তৃক প্রদত্ত) এবং জাতীয় পরিচয়পত্রের (NID) কপি সংগ্রহ করুন।'
            : 'Obtain an income certificate (issued by UP Chairman or Ward Councilor) and a copy of your National ID (NID).',
          sourceIds: ['legalaid-20', 'legalaid-16'],
          condition: isBn ? 'আয়ের প্রত্যয়নপত্র ও NID সংগ্রহ' : 'Collect Income Certificate & NID',
        },
        {
          id: 'step-legalaid-2',
          text: isBn
            ? 'সংশ্লিষ্ট জেলা জজ আদালতের জেলা লিগ্যাল এইড অফিসে নির্ধারিত ফরমে আবেদনপত্র দাখিল করুন।'
            : 'Submit an application on the prescribed form to the District Legal Aid Office at the District Judgeship.',
          sourceIds: ['legalaid-9', 'legalaid-16'],
          officeId: nationalLegalAid.id,
        },
        {
          id: 'step-legalaid-3',
          text: isBn
            ? 'জেলা লিগ্যাল এইড কমিটি কর্তৃক আবেদন অনুমোদনের পর সম্পূর্ণ বিনামূল্যে সরকারি প্যানেল আইনজীবী নিয়োগ ও কোর্ট ফি মওকুফের সুবিধা নিন।'
            : 'Upon approval by the District Legal Aid Committee, receive a dedicated state-appointed panel advocate and full waiver/coverage of court fees.',
          sourceIds: ['legalaid-11', 'legalaid-20'],
        },
        {
          id: 'step-legalaid-4',
          text: isBn
            ? 'জরুরি পরামর্শ বা আবেদনের অবস্থা জানতে জাতীয় লিগ্যাল এইডের টোল-ফ্রি হেল্পলাইন ১৬৬৯৯ নম্বরে (২৪/৭) সরাসরি কল করুন।'
            : 'For immediate assistance or application tracking, call the National Legal Aid 24/7 toll-free helpline at 16699.',
          sourceIds: ['legalaid-16', 'legalaid-24'],
          officeId: nationalLegalAid.id,
        },
      ],
      explanation: [
        {
          text: isBn
            ? 'আইনগত সহায়তা প্রদান আইন, ২০০০-এর ধারা ১৬ অনুযায়ী যে কোনো অসচ্ছল বা আর্থিকভাবে অসমর্থ নাগরিক আদালতে মামলা পরিচালনা ও আত্মপক্ষ সমর্থনের জন্য সরকারি খরচে আইনজীবী ও আইনি সহায়তার পূর্ণ অধিকারী।'
            : 'Under Section 16 of the Legal Aid Services Act 2000, any indigent or financially disadvantaged citizen has the full right to state-funded legal representation and counsel before courts.',
          sourceIds: ['legalaid-16'],
        },
        {
          text: isBn
            ? 'একই আইনের ধারা ৯ ও ১১ অনুযায়ী প্রতিটি জেলা জজ আদালতে জেলা লিগ্যাল এইড অফিস ও কমিটি রয়েছে, যা অসচ্ছল বিচারপ্রার্থীদের আবেদন যাচাই করে অভিজ্ঞ প্যানেল আইনজীবী নিয়োগ এবং মামলার যাবতীয় খরচ বহন করে।'
            : 'Under Sections 9 and 11 of the Act, District Legal Aid Committees operating at every District Court are mandated to evaluate applications, assign experienced panel advocates, and bear all official court expenses.',
          sourceIds: ['legalaid-9', 'legalaid-11'],
        },
        {
          text: isBn
            ? 'ধারা ২০ অনুযায়ী নির্ধারিত বার্ষিক আয়ের নিম্নে থাকা ব্যক্তি, অসচ্ছল বিধবা, প্রতিবন্ধী এবং অসহায় কারাবন্দীরা অগ্রাধিকার ভিত্তিতে বিনামূল্যে আইনি সহায়তা পাওয়ার যোগ্য।'
            : 'Under Section 20, individuals below the statutory income threshold, indigent widows, disabled citizens, and impoverished detainees receive prioritized free legal aid.',
          sourceIds: ['legalaid-20'],
        },
        {
          text: isBn
            ? 'ধারা ২৪ অনুযায়ী লিগ্যাল এইড অফিসের মাধ্যমে মামলা দায়েরের পূর্বে বা বিচারাধীন অবস্থায় বিকল্প বিরোধ নিষ্পত্তি (ADR / সালিশ) সেবাও সম্পূর্ণ বিনামূল্যে গ্রহণ করা যায়।'
            : 'Under Section 24, pre-trial mediation and Alternative Dispute Resolution (ADR) services are also provided entirely free of cost through the Legal Aid Office.',
          sourceIds: ['legalaid-24'],
        },
      ],
      limitations: [
        isBn
          ? 'সরকারি আইনি সহায়তা পেতে আয়ের নির্ধারিত শর্ত পূরণ করতে হয় এবং প্রয়োজনীয় কাগজপত্র (NID ও আয়ের সনদ) দাখিল করতে হয়।'
          : 'To qualify for free government legal aid, applicants must meet the statutory income criteria and submit requisite documentation (NID and income certificate).',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      problemSummary: {
        identifiedIssue: isBn
          ? 'বিনামূল্যে সরকারি আইনি সহায়তা ও প্যানেল আইনজীবী প্রাপ্তি (লিগ্যাল এইড ১৬৬৯৯)'
          : 'Free Government Legal Aid & State Panel Lawyer Representation (Hotline 16699)',
        understanding: isBn
          ? 'টাকা ছাড়া কীভাবে আইনজীবী পাবেন জানতে চেয়েছেন; সরকারি খরচে এই সাহায্য পাওয়া যায়।'
          : 'You want to know how to get a lawyer without money; the government provides this help free of charge.',
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: isBn
          ? 'আইনগত সহায়তা প্রদান আইন, ২০০০ ও জাতীয় লিগ্যাল এইড নির্দেশিকা'
          : 'Legal Aid Services Act 2000 & National Legal Aid Guidelines',
        meaning: isBn
          ? 'টাকার অভাবে আইনজীবী রাখতে না পারলে চিন্তা করবেন না, সরকারি ব্যবস্থা আছে। আইনগত সহায়তা প্রদান আইন, ২০০০ অনুযায়ী প্রতিটি জেলা জজ আদালতে লিগ্যাল এইড অফিস আছে, যেখানে অসচ্ছল বিচারপ্রার্থীর আইনজীবী ও মামলার খরচ সরকার দেয় (ধারা ১১)। দরিদ্র, দুস্থ বা স্বামী-পরিত্যক্তা নারী, প্রতিবন্ধী ব্যক্তি এবং বিনা বিচারে আটক ব্যক্তিরা এর যোগ্য (ধারা ২০)। আবেদন সরাসরি বা অনলাইনে করা যায় (ধারা ১৬); জানতে ১৬৬৯৯-এ ফোন করুন।'
          : 'If you cannot afford a lawyer, do not worry: there is a government scheme. Under the Legal Aid Services Act 2000, every district judge court has a legal aid office where the government pays the lawyer and case costs for people who cannot afford them (Section 11). Poor or destitute people, distressed or abandoned women, people with disabilities and people held without trial qualify (Section 20). You can apply in person or online (Section 16); call 16699 to find out more.',
        userRightsAndOptions: isBn
          ? [
              'আইনগত সহায়তা প্রদান আইন, ২০০০-এর ধারা ১৬ অনুযায়ী সম্পূর্ণ বিনামূল্যে সরকারি প্যানেল আইনজীবী পাওয়ার আইনি অধিকার।',
              'আদালতের যাবতীয় কোর্ট ফি ও মামলা পরিচালনার সরকারি ব্যয় মওকুফের সুবিধা।',
              'জাতীয় লিগ্যাল এইড টোল-ফ্রি হেল্পলাইন ১৬৬৯৯-এর মাধ্যমে ২৪/৭ তাৎক্ষণিক আইনি পরামর্শ গ্রহণ।',
              'মামলা করার পূর্বে বিনামূল্যে বিকল্প বিরোধ নিষ্পত্তি (ADR) বা আপস-মীমাংসার সুযোগ।'
            ]
          : [
              'Statutory right to a free state-appointed panel advocate under Section 16 of the Legal Aid Services Act 2000.',
              'Full coverage of court fees and official litigation expenses by the government.',
              'Access to 24/7 instant legal advice via National Legal Aid Toll-Free Helpline 16699.',
              'Pre-trial alternative dispute resolution (ADR) and mediation without court costs.'
            ],
        whatToDoNext: isBn
          ? 'নিকটস্থ জেলা জজ আদালতের জেলা লিগ্যাল এইড অফিসে যোগাযোগ করুন অথবা ২৪ ঘণ্টা খোলা টোল-ফ্রি ১৬৬৯৯ নম্বরে কল করে পরামর্শ নিন।'
          : 'Visit the District Legal Aid Office at your nearest District Court or call the 24/7 toll-free helpline at 16699 for guidance.'
      }
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 9: CANDIDATE-PROVISIONS-GROUNDED FALLBACK
  // -------------------------------------------------------------
  if (candidateProvisions && candidateProvisions.length > 0) {
    // A section the citizen named leads the answer; otherwise the best active match does.
    const namedSection = parseSectionRequest(originalMessage);
    const namedProvision = namedSection ? provisionsForSection(namedSection).find((p) => p.legalStatus !== 'repealed') : undefined;
    const topP = namedProvision || candidateProvisions.find((p) => p.legalStatus !== 'repealed') || candidateProvisions[0];
    // Further sections only on the same subject as the main one (audit 2026-12-21: robbery and dacoity were
    // listed under a question about cheating), and none when the citizen asked about one section.
    const secondary = namedProvision
      ? []
      : candidateProvisions
          .filter((p) => p.id !== topP.id && p.legalStatus !== 'repealed' && p.actId === topP.actId && p.primaryCategory === topP.primaryCategory)
          .slice(0, 2);
    const topTitle = topP.title ? topP.title[isBn ? 'bn' : 'en'] : topP.id;
    const topAct = topP.act ? topP.act[isBn ? 'bn' : 'en'] : topP.actId || 'আইন';
    const topQuote = topP.quote || '';
    const topExplanation = topP.explanation ? topP.explanation[isBn ? 'bn' : 'en'] : '';
    const forumHint = localizeForum(topP.modelDigest?.forum, isBn);
    const deadlineHint = topP.modelDigest?.deadline;

    const checklistSteps: ChecklistStep[] = [
      {
        id: 'step-retrieved-1',
        text: isBn
          ? 'এই বিষয়ের কাগজপত্র, রসিদ, মেসেজ আর তারিখগুলো এক জায়গায় গুছিয়ে রাখুন।'
          : 'Keep the papers, receipts, messages and dates about this in one place.',
        sourceIds: [],
      },
      ...(forumHint
        ? [
            {
              id: 'step-retrieved-forum',
              text: isBn
                ? `এ বিষয়ে যেখানে যেতে হয়: ${forumHint}${deadlineHint ? ` (সময়সীমা: ${deadlineHint})` : ''}।`
                : `Where to go about this: ${forumHint}${deadlineHint ? ` (Deadline: ${deadlineHint})` : ''}.`,
              sourceIds: [topP.id],
            },
          ]
        : []),
      {
        id: 'step-retrieved-2',
        text: isBn
          ? 'নিশ্চিত হতে ১৬৬৯৯ নম্বরে ফোন করে ঘটনাটা খুলে বলুন; সরকারি এই আইনি পরামর্শে কোনো টাকা লাগে না।'
          : 'To be sure, call 16699 and explain what happened; this government legal advice is free.',
        sourceIds: [],
        officeId: nationalLegalAid.id,
      },
    ];

    return {
      schemaVersion: 1,
      answerId: request.requestId,
      mode,
      status: 'completed',
      questions: [],
      userFacts: [
        ...accumulatedFacts,
        {
          fieldId: 'query',
          value: originalMessage,
          status: 'user_reported',
          provenance: 'user_input',
        },
      ],
      checklist: checklistSteps,
      explanation: [
        {
          text: topExplanation || (isBn
            ? `${topAct}-এর ${topP.section} অনুযায়ী: "${topQuote}"`
            : `Under ${topAct} (${topP.section}): "${topQuote}"`),
          sourceIds: [topP.id],
        },
        ...secondary.map((sp) => ({
          text:
            sp.explanation?.[isBn ? 'bn' : 'en'] ||
            `${sp.act?.[isBn ? 'bn' : 'en'] || sp.actId} (${sp.section}): ${sp.title?.[isBn ? 'bn' : 'en'] || ''}`,
          sourceIds: [sp.id],
        })),
      ],
      limitations: [
        isBn
          ? 'এটি আইনের সাধারণ তথ্য। আপনার ঘটনায় ঠিক কোন ধারা খাটবে, তা একজন আইনজীবী বা লিগ্যাল এইড অফিস নিশ্চিত করতে পারবে।'
          : 'This is general information about the law. A lawyer or the legal aid office can confirm which section fits your case.',
      ],
      sourcePackVersion: SOURCE_VERSION,
      allowedDraftOptions: [],
      problemSummary: {
        identifiedIssue: topTitle,
        understanding: isBn
          ? 'আপনার প্রশ্নের সবচেয়ে কাছের আইনটি সহজ ভাষায় নিচে দিলাম; আপনার ঘটনার সাথে মেলে কি না একবার মিলিয়ে নিন।'
          : 'Here is the law closest to your question, in plain words; please check that it matches what happened.',
        additionalInfoNeeded: [],
      },
      plainLanguageExplanation: {
        heading: `${topAct} (${topP.section})`,
        meaning: topExplanation
          ? `${topExplanation} (${topAct}, ${topP.section})`
          : topQuote,
        userRightsAndOptions: [],
        whatToDoNext: checklistSteps[0].text,
      },
    };
  }

  // -------------------------------------------------------------
  // DOMAIN 10: GENERIC / OTHER LEGAL INQUIRY FALLBACK (NO FAKE DRAFTS)
  // -------------------------------------------------------------
  return {
    schemaVersion: 1,
    answerId: request.requestId,
    mode,
    status: 'completed',
    questions: [],
    userFacts: [
      {
        fieldId: 'query',
        value: originalMessage,
        status: 'user_reported',
        provenance: 'user_input',
      },
    ],
    checklist: [
      {
        id: 'step-gen-1',
        text: isBn
          ? 'কী হয়েছে, কবে হয়েছে আর কে জড়িত, লিখে রাখুন। কাগজ, রসিদ, মেসেজ বা ছবি থাকলে সেগুলোও রেখে দিন।'
          : 'Write down what happened, when, and who was involved. Keep any papers, receipts, messages or photos.',
        sourceIds: [],
      },
      {
        id: 'step-gen-2',
        text: isBn
          ? '১৬৬৯৯ নম্বরে ফোন করে ঘটনাটা খুলে বলুন; সরকারি এই আইনি পরামর্শে কোনো টাকা লাগে না।'
          : 'Call 16699 and explain what happened; this government legal advice is free.',
        sourceIds: [],
        officeId: nationalLegalAid.id,
      },
    ],
    groundingLevel: 'general_guidance',
    explanation: [
      {
        text: isBn
          ? 'এই প্রশ্নের সঙ্গে সরাসরি মেলে এমন আইনের ধারা এখনো খুঁজে পাইনি, তাই আন্দাজে কিছু বলছি না। কী হয়েছে, কে করেছে আর কোথায়, একটু খুলে লিখলে আবার খুঁজে দেখব।'
          : 'I have not found a section of law that directly matches this question, so I will not guess. Tell me a little more about what happened, who did it and where, and I will look again.',
        sourceIds: [],
      },
    ],
    limitations: [
      isBn
        ? 'বাংলাদেশের সব আইন এখনো MyLaws-এ নেই। জরুরি হলে একজন আইনজীবী বা লিগ্যাল এইড অফিসের সঙ্গে কথা বলুন।'
        : 'MyLaws does not yet hold every law of Bangladesh. If it is urgent, talk to a lawyer or the legal aid office.',
    ],
    sourcePackVersion: SOURCE_VERSION,
    allowedDraftOptions: [], // NO DRAFT OFFERED FOR GENERIC / UNVERIFIED DOMAINS
    problemSummary: {
      identifiedIssue: isBn ? 'আরেকটু জানা দরকার' : 'A little more detail needed',
      understanding: isBn
        ? 'আপনার প্রশ্নটা পেয়েছি, কিন্তু ঠিক কোন আইনে পড়বে এখনো নিশ্চিত হতে পারিনি।'
        : 'I have your question, but I am not yet sure which law it falls under.',
      additionalInfoNeeded: [],
    },
    plainLanguageExplanation: {
      heading: isBn
        ? 'নির্দিষ্ট ধারা পাওয়া যায়নি'
        : 'No matching law section found',
      meaning: isBn
        ? 'ভুল আইন বলার চেয়ে আন্দাজ না করাই ভালো। কী হয়েছে, কে করেছে আর কোথায়, একটু খুলে লিখুন; আমি আবার খুঁজে দেখব।'
        : 'It is better not to guess than to give you the wrong law. Tell me a little more about what happened, who did it and where, and I will look again.',
      userRightsAndOptions: [],
      whatToDoNext: isBn
        ? 'ঘটনাটা একটু খুলে লিখুন, অথবা ১৬৬৯৯ নম্বরে ফোন করুন।'
        : 'Write a little more about what happened, or call 16699.',
    },
  };
}


/**
 * Digest forums are written once, sometimes in Bangla ("শ্রম আদালত (Labour Court) / DIFE 16357").
 * Bangla answers use them as written. English answers keep only English: a Bangla part with an
 * English gloss in brackets becomes the gloss, a Bangla-only part is dropped, and if nothing English
 * is left the hint is omitted rather than shown in the wrong language.
 */
export function localizeForum(forum: string | undefined, isBn: boolean): string | undefined {
  if (!forum) return undefined;
  if (isBn) return forum;
  const bangla = /[\u0980-\u09FF]/;
  if (!bangla.test(forum)) return forum;
  const parts = forum
    .split('/')
    .map((part) => {
      const p = part.trim();
      if (!bangla.test(p)) return p;
      const gloss = p.match(/\(([^()\u0980-\u09FF]+)\)/);
      return gloss ? gloss[1].trim() : '';
    })
    .filter(Boolean);
  return parts.length ? parts.join(' / ') : undefined;
}
