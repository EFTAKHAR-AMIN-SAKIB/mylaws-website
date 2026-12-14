/**
 * Citizen vocabulary -> statutory vocabulary.
 *
 * People describe what happened ("he hit me", "bariwala basha charte bolche", "they locked me in"),
 * while provisions use statutory words ("voluntarily causing hurt", "eviction of tenant", "wrongful
 * confinement"). Each rule recognises one everyday description in English, Bangla or Banglish (Bangla
 * written in Latin letters) and adds the statutory terms, so BM25 can find the provision.
 *
 * The added terms only steer retrieval: they are never shown to the citizen and never used as
 * grounding. Keep each rule to one legal concept; tests/eval/citizen_questions.json measures the effect.
 */

interface LexiconRule {
  /** what the rule recognises (for review) */
  concept: string;
  pattern: RegExp;
  terms: string;
  /** the rule does not apply when this matches (a more specific rule covers the case) */
  unless?: RegExp;
  /** the rule applies only when this also matches (a detail word that means something else on its own) */
  requires?: RegExp;
}

/** Violence inside the family is a Domestic Violence / Dowry matter first, not ordinary hurt. */
const FAMILY_ATTACKER =
  /\b(husband|wife|in-?laws?|mother-in-law|father-in-law|shami|swami|shoshur\w*|sasur\w*)\b|স্বামী|শ্বশুর|শাশুড়ি|শাশুড়ি|যৌতুক|\bjoutuk\b/i;

/**
 * Birth or death registration (a civil-status record), in English, Bangla or Banglish. Its words collide
 * with other areas: "নিবন্ধন" is also deed registration, "মৃত্যু"/"death" also inheritance, "date" also
 * an expiry date, "সংশোধন"/"ভুল হয়েছে" also a correction of something said earlier in the chat. Code
 * that expands or routes on those words checks this first (Wave 0.4).
 */
export const CIVIL_REGISTRATION =
  /\b(?:birth\s*(?:certificate|registration|reg(?:istry)?|record)|death\s*(?:certificate|registration|reg(?:istry)?|record)|regist\w*\s+(?:(?:of|my|our|a|the|his|her|their|new)\s+){0,2}(?:(?:child|baby|son|daughter|newborn|kid|father|mother)['’]?s?['’]?\s+)?(?:birth|death)|(?:birth|death)\s+(?:for|of\s+\w+)\s+regist\w*|date\s+of\s+birth|dob|bdris|(?:jonm|jonom|jnm)\w*\s*(?:nibon?dh?on|niban?dh?an|registration|regi|sonod|shonod|sanad|certificate|tarikh)\w*|(?:mrit|mirtu)\w*\s*(?:nibon?dh?on|niban?dh?an|registration|sonod|shonod|sanad|certificate)\w*)\b|জন্ম\s*(?:নিবন্ধন|সনদ|তারিখ)|জন্মনিবন্ধন|মৃত্যু\s*(?:নিবন্ধন|সনদ)|মৃত্যুনিবন্ধন/i;

/** The query is about a birth or death registration record (see CIVIL_REGISTRATION). */
export function isCivilRegistration(text: string): boolean {
  return CIVIL_REGISTRATION.test(text.normalize('NFC'));
}

// Banglish verbs are written many ways (mere/mere che/marse/marche): the patterns allow the common spellings.
const RULES: LexiconRule[] = [
  // ---------------------------------------------------------------- work
  {
    concept: 'dismissal / termination',
    pattern: /\b(fired|sacked|dismiss(?:ed|al)?|terminat(?:ed|ion)|laid\s+off|let\s+go|retrench\w*)\b|chakri\s*(?:theke\s*)?(?:ber|bad|chata|chhata|kheye)|ছাঁটাই|বরখাস্ত|চাকরি\s*(?:থেকে\s*)?(?:বাদ|বের|চলে\s*গেছে)/i,
    terms: 'termination dismissal employer worker notice labour act 26 33 grievance',
  },
  {
    concept: 'resignation and final dues',
    pattern: /\b(resign(?:ed|ation)?|quit\s+(?:my\s+)?job|final\s+settlement|final\s+pay(?:ment)?)\b|chakri\s*chere|ইস্তফা|চাকরি\s*ছেড়ে|চাকরি\s*ছেড়ে|পাওনা\s*টাকা|paona\s*taka/i,
    terms: 'resignation worker final settlement dues payment labour act 27 30 123',
  },
  {
    concept: 'maternity',
    pattern: /\b(maternity|pregnan\w*|matritto\w*)\b|গর্ভবতী|মাতৃত্বকালীন|প্রসূতি/i,
    terms: 'maternity benefit leave woman worker labour act 45 46',
  },
  {
    concept: 'overtime',
    pattern: /\b(overtime|extra\s+hours|\d+\s*hours?\s+a\s+day)\b|ওভারটাইম|অতিরিক্ত\s*সময়|অতিরিক্ত\s*সময়|ঘণ্টা\s*কাজ/i,
    terms: 'overtime working hours wages labour act 100 102 108',
  },
  {
    concept: 'leave',
    pattern: /\b(annual\s+leave|sick\s+leave|casual\s+leave|holidays?|chhuti|chuti)\b|ছুটি/i,
    terms: 'leave with wages worker labour act 115 116 117 118',
  },
  {
    concept: 'sexual harassment',
    pattern: /\b(sexual(?:ly)?\s+(?:harass\w*|messages?|comments?)|touch(?:es|ing|ed)\s+me|jouno\s*hoy?rani|eve\s*teas\w*)\b|যৌন\s*হয়রানি|যৌন\s*হয়রানি|গায়ে\s*হাত|গায়ে\s*হাত|উত্যক্ত/i,
    terms: 'sexual harassment woman modesty insult high court guideline 2009 penal 354 509 nari shishu 10',
  },
  {
    concept: 'workplace injury',
    pattern: /\b(injur\w*|accident|hurt)\b.*\b(work|factory|job|site)\b|\b(work|factory)\b.*\b(injur\w*|accident)\b|kaj\s*korte\s*giye|কাজ\s*করতে\s*গিয়ে|কাজ\s*করতে\s*গিয়ে|কারখানায়.*(?:আহত|কেটে|দুর্ঘটনা)/i,
    terms: 'workplace injury accident compensation employer liability labour act 150 151',
  },
  {
    // "amar malik 7 mash er tk dey nai", "malik 2 mash dhore tk dicche nah": no "beton" in the question, and
    // "malik" alone also means a landlord, so the employer, the money (or months) and "not paid" must all be
    // there. A rent question (bhara, bariwala, basha) is the tenancy rules' case.
    concept: 'unpaid wages (Banglish, without the word beton)',
    pattern:
      /^(?=.*\b(?:malik|maalik|company|kompani|office|boss|factory|garments?|employer|owner)\b)(?=.*\b(?:tk|taka|toka|beton|betan|salary|mash|mas|masher|month|months)\b)(?=.*\b(?:dey\s*nai|deynai|dey\s*ni|deyni|dey\s*na|dey\s*nah|dei\s*na|dicche\s*nah?|dicchena|dicchen\s*na|dise\s*na|dey\s*nai|pai\s*nai|painai|paini|atkiye|atke)\b)/i,
    unless: /\b(bariwala|bariola|bari\s*malik|bhara|vara|basha|flat|rent|tenant|landlord|advance)\b|ভাড়া|ভাড়া|বাড়িওয়ালা|বাড়িওয়ালা/i,
    terms: 'wages wage salary unpaid employment arrears worker employer labour act 123 132',
  },
  {
    concept: 'minimum wage',
    pattern: /\bminimum\s+wages?\b|নিম্নতম\s*মজুরি|ন্যূনতম\s*মজুরি|nimnotomo\s*mojuri/i,
    terms: 'minimum wage board garment worker labour act 148',
  },

  // ---------------------------------------------------------------- consumer
  {
    concept: 'short weight / short measure',
    pattern: /\b(less\s+(?:\w+\s+){0,2}than\s+(?:i|we)\s+paid|short\s*weight|under\s*weight|less\s+fuel|meter\s+showed|weigh\w*\s+less)\b|ওজনে\s*কম|মাপে\s*কম|kom\s*(?:dise|diyeche|dilo)|ojon\s*e?\s*kom/i,
    terms: 'consumer weight measure fraud scale meter dncrp 47 48',
  },
  {
    concept: 'online purchase not delivered',
    pattern: /\b(ordered\s+(?:\w+\s+)?online|online\s+(?:order|shop\w*|purchase|seller)|e-?commerce|never\s+(?:received|delivered)|not\s+delivered|daraz)\b|অনলাইনে|অনলাইন\s*অর্ডার|ডেলিভারি\s*দেয়নি|ডেলিভারি\s*দেয়নি|online\s*order|product\s*pai\s*nai/i,
    terms: 'ecommerce online purchase advance payment delivery refund digital commerce guideline consumer 45',
  },
  {
    concept: 'expired goods (Banglish)',
    pattern: /\bmeyad\s*(?:sesh|shesh|nai|nei|uttirno)\b|meyadottirno/i,
    terms: 'expired goods medicine food consumer act 51',
  },
  {
    concept: 'price above MRP',
    pattern: /\b(mrp|printed\s+price|more\s+than\s+the\s+(?:printed|fixed)\s+price|overcharg\w*)\b|গায়ের\s*মূল্য|গায়ের\s*মূল্য|নির্ধারিত\s*মূল্যের\s*(?:চেয়ে|চেয়ে)\s*বেশি|beshi\s*dam/i,
    terms: 'price higher than fixed price consumer act 40',
  },
  {
    concept: 'false advertisement',
    pattern: /\b(false|misleading|fake)\s+advert\w*|মিথ্যা\s*বিজ্ঞাপন|ভুল\s*বিজ্ঞাপন|mittha\s*biggapon/i,
    terms: 'false advertisement deceive buyer consumer act 44',
  },

  // ---------------------------------------------------------------- family
  {
    concept: 'talaq',
    pattern: /\b(talaq|talak|triple\s+talaq)\b|তালাক/i,
    terms: 'talaq divorce notice chairman arbitration council muslim family laws ordinance 7',
  },
  {
    concept: 'second marriage without permission',
    pattern: /\b(married\s+again|second\s+(?:marriage|wife)|another\s+wife|abar\s*biye|ditiyo\s*biye)\b|দ্বিতীয়\s*বিয়ে|দ্বিতীয়\s*বিয়ে|আবার\s*বিয়ে|আবার\s*বিয়ে/i,
    terms: 'polygamy second marriage permission arbitration council mflo 6',
  },
  {
    concept: 'dower',
    pattern: /\b(dower|mahr|mohor|mohorana|denmohor)\b|দেনমোহর|মোহরানা/i,
    terms: 'dower mohrana payment wife mflo 10 family court',
  },
  {
    concept: 'maintenance from husband',
    pattern: /\b(shami|swami)\b.*\b(khoroch|taka)\b|খরচের\s*টাকা\s*দেয়\s*না|খরচের\s*টাকা\s*দেয়\s*না|\bkhoroch\s*dey\s*na\b|\bnot\s+giving\s+(?:any\s+)?money\b/i,
    terms: 'maintenance wife child husband mflo 9 family court',
  },
  {
    concept: 'child marriage',
    pattern: /\bchild\s+marriage\b|\b1[0-7][\s-]*years?[\s-]*old\b.*\bmarr\w*|\bmarried\s+off\b|বাল্যবিবাহ|বাল্য\s*বিয়ে|বাল্য\s*বিয়ে|(?:১[০-৭]|1[0-7])\s*বছরের.*(?:বিয়ে|বিয়ে)/i,
    terms: 'child marriage restraint act 2017 underage minor marriage',
  },
  {
    concept: 'custody',
    pattern: /\bcustody\s+of\s+(?:the\s+|my\s+|our\s+)?(?:child|children|son|daughter|kids?)\b|সন্তানের\s*হেফাজত|সন্তান\s*কার\s*কাছে/i,
    terms: 'custody guardianship minor child guardians and wards act 17 25 family court',
  },
  {
    concept: 'neglect of elderly parents',
    pattern: /\b(look\s+after|care\s+for|support|neglect\w*)\b.*\b(us|parents?|old|elderly)\b|বাবা-মায়ের|বাবা-মায়ের|পিতা-মাতার|বাবা\s*মাকে\s*দেখে\s*না|baba\s*ma\s*ke\s*dekhe\s*na/i,
    terms: 'parents maintenance act 2013 son neglect elderly parents',
  },
  {
    concept: 'dowry (Banglish)',
    pattern: /\b(joutuk|joutok|jautuk)\b/i,
    terms: 'dowry demand violence dowry prohibition act 2018 nari shishu 11',
  },

  // ---------------------------------------------------------------- tenancy (kept apart from land)
  {
    concept: 'landlord and tenant',
    pattern: /\b(landlord|tenant|tenancy|rent(?:ed|al)?|bari\s*wala|bariwala|bariola|vara|bhara|basha\s*(?:chere|charte|chharte))\b|বাড়িওয়ালা|বাড়িওয়ালা|ভাড়াটিয়া|ভাড়াটিয়া|ভাড়া|ভাড়া|বাসা\s*ছেড়ে|বাসা\s*ছেড়ে/i,
    terms: 'premises rent control act 1991 landlord tenant eviction standard rent advance receipt controller 7 10 13 18',
  },

  // ---------------------------------------------------------------- land
  {
    concept: 'mutation into own name',
    pattern: /\b(?:land|property)\s+(?:in|into|to)\s+my\s+name\b|\bmutation\b|namjari|নামজারি|খারিজ/i,
    terms: 'mutation namjari khatian record of rights state acquisition tenancy act 143',
  },
  {
    concept: 'partition of property',
    pattern: /\b(divid\w*|partition|share\s+of)\b.*\b(property|land|estate)\b|সম্পত্তি\s*ভাগ|ভাগ\s*করে|বণ্টন|bhag\s*bator?a/i,
    terms: 'partition act 1893 shariat inheritance share co-sharer',
  },
  {
    concept: 'Hindu inheritance',
    pattern: /\bhindu\b.*\b(property|inherit\w*|share|daughter|widow)\b|হিন্দু.*(?:সম্পত্তি|উত্তরাধিকার)/i,
    terms: 'hindu womens rights to property inheritance',
  },
  {
    concept: 'forged deed',
    pattern: /\b(fake|forged|false)\s+(?:deed|document|dolil|dalil)\b|জাল\s*দলিল|ভুয়া\s*দলিল|ভুয়া\s*দলিল|jal\s*dolil/i,
    terms: 'land crime prevention 2023 forged deed fraud land',
  },
  {
    concept: 'boundary encroachment',
    pattern: /\b(boundary|wall\s+on\s+my)\b|সীমানা|আইল\s*ঠেলে/i,
    terms: 'boundary encroachment land crime possession crpc 145',
  },

  // ---------------------------------------------------------------- crime and threats
  {
    concept: 'assault / hurt',
    pattern: /\b(hit|hits|beat(?:s|en|ing)?|slapp?\w*|punch\w*|kick(?:ed)?|attack(?:ed)?)\s+(?:me|him|her|us|my)\b|\bmere?\s*(?:che|se|felse|felche|dise)\b|\bmarse\b|\bmarche\b|\bmare\b|মেরেছে|মারধর|পিটিয়েছে|পিটিয়েছে|আঘাত\s*করেছে/i,
    terms: 'assault voluntarily causing hurt grievous hurt penal code 323 324 325',
    unless: FAMILY_ATTACKER,
  },
  {
    concept: 'violence by husband or in-laws',
    pattern: /\b(hit|hits|beat(?:s|en|ing)?|slapp?\w*|tortur\w*|abus\w*|mare|marse|marche|mere\w*)\b|মারধর|মারে|মেরেছে|নির্যাতন|পিটিয়েছে|পিটিয়েছে/i,
    terms: 'domestic violence prevention protection act 2010 protection order dowry violence nari shishu 11',
    // applies only when a family member is the attacker (see lexiconTerms)
  },
  {
    concept: 'threat to kill or harm',
    pattern: /\b(threat\w*\s+to\s+(?:kill|hurt|harm)|kill\s+me|will\s+(?:kill|hurt|attack)|attack\s+me)\b|খুন\s*করার|মেরে\s*ফেলার|মারতে\s*আসছে|\bmarte\s*ash(?:che|se)\b|\bkhun\s*kor/i,
    terms: 'criminal intimidation threat death penal code 503 506',
  },
  {
    concept: 'defamation',
    pattern: /\b(spread\w*\s+(?:lies|rumou?rs)|defam\w*|false\s+things\s+about\s+me|bodnam)\b|মানহানি|বদনাম|মিথ্যা\s*কথা\s*ছড়া/i,
    terms: 'defamation reputation imputation penal code 499 500',
  },
  {
    concept: 'wrongful confinement',
    pattern: /\b(locked\s+(?:me|us|him|her)\s+(?:in|up)|confined|would\s+not\s+let\s+(?:me|us)\s+(?:leave|go)|held\s+me)\b|আটকে\s*রেখেছে|ঘরে\s*আটকে|atke\s*rekh/i,
    terms: 'wrongful restraint wrongful confinement penal code 341 342',
  },
  {
    concept: 'cheating for money',
    pattern: /\b(cheat\w*|scam\w*|swindl\w*|fraud\w*|promis\w*\s+(?:a\s+)?job|job\s+abroad|took\s+money)\b|প্রতারণা|চাকরি\s*দেওয়ার\s*কথা\s*বলে|protarona|prot[oa]rona/i,
    terms: 'cheating dishonestly inducing delivery of property criminal breach of trust penal code 420 406',
  },
  {
    concept: 'house-breaking',
    pattern: /\b(broke\s+into|break(?:ing|s)?\s+into|burglar\w*|housebreak\w*)\b|ঘরে\s*ঢুকে|সিঁধ|ghore\s*dhuk/i,
    terms: 'house trespass house breaking theft dwelling penal code 447 448 380',
  },
  {
    concept: 'snatching / robbery',
    pattern: /\b(snatch\w*|robb\w*|mugg\w*)\b|ছিনতাই|chintai|chinta[iy]/i,
    terms: 'robbery snatching theft extortion penal code 390 392 379',
  },
  {
    concept: 'kidnapping',
    pattern: /\b(kidnap\w*|abduct\w*)\b|অপহরণ|uthiye\s*niye|tule\s*niye/i,
    terms: 'kidnapping abduction penal code 363 365 nari shishu 7',
  },
  {
    concept: 'extortion',
    pattern: /\b(unless\s+(?:i|we)\s+pay|demand\w*\s+money|extort\w*|chanda\w*)\b|চাঁদা/i,
    terms: 'extortion fear of injury penal code 383 384',
  },
  {
    concept: 'being followed / stalked',
    pattern: /\b(follow(?:s|ing)\s+me|stalk\w*)\b|পিছু\s*নেয়|পিছু\s*নেয়|picu\s*ney/i,
    terms: 'stalking sexual harassment woman modesty penal code 354 509 criminal intimidation 506',
  },

  // ---------------------------------------------------------------- digital
  {
    concept: 'abusive calls and messages',
    pattern: /\b(abusive|obscene|threatening)\s+(?:sms|calls?|messages?|texts?)\b|\bkeeps\s+calling\b|গালিগালাজ|ফোন\s*করে.*(?:হুমকি|গালি|বিরক্ত)|phone\s*kore\s*gali/i,
    terms: 'telecommunication abusive obscene call message offence telecommunication act 69 70',
  },
  {
    concept: 'hacking',
    pattern: /\b(hack\w*|break\s+into\s+(?:someone'?s\s+)?(?:email|account)|account\s+(?:was\s+)?taken\s+over)\b|হ্যাক/i,
    terms: 'hacking unauthorized access computer system account cyber protection ordinance',
  },
  {
    concept: 'fake profile / impersonation',
    pattern: /\bfake\s+(?:facebook\s+)?(?:id|account|profile|page)\b|ভুয়া\s*আইডি|ভুয়া\s*আইডি|ফেক\s*আইডি|\bfake\s*id\b/i,
    terms: 'identity fraud impersonation fake account cyber protection penal code 419',
  },
  {
    concept: 'mobile banking fraud',
    pattern: /\b(bkash|nagad|rocket|mobile\s+banking|mfs)\b|বিকাশ|নগদ/i,
    terms: 'mobile financial service fraud cheating by personation penal code 419 420 cyber',
  },
  {
    concept: 'intimate images',
    // Also a threat to post, share or leak someone's photos or videos (sextortion), even without "intimate":
    // "threatening to post my photos online" used to retrieve the gambling act ("online"), live check 2026-12-06.
    pattern: /\b(intimate|private|nude|naked)\s+(?:photos?|pictures?|videos?|chobi)\b|\b(?:threat\w*|blackmail\w*|will|going\s+to|gonna)\b[^.?!]{0,40}?\b(?:post|share|leak|upload|publish|spread|release|send)\w*\s+(?:my|our|her|his|their)\s+(?:\w+\s+)?(?:photos?|pictures?|pics?|videos?|images?)\b|\bchobi\s*viral\b|\bviral\s*kore\b|\b(?:chobi|chhobi|video)\s*(?:post|leak|fash|fas|chere|chaira|chhere)\w*|নগ্ন|অন্তরঙ্গ|ছবি\s*ছড়িয়ে|ছবি\s*ছড়িয়ে|ভিডিও\s*ছড়িয়ে|ভিডিও\s*ছড়িয়ে|(?:ছবি|ভিডিও)\s*(?:পোস্ট|ফাঁস|ছেড়ে|ভাইরাল|অনলাইনে)/i,
    terms: 'pornography control act 2012 8 intimate image blackmail cyber protection',
  },

  // ---------------------------------------------------------------- rights
  {
    concept: 'arrest without warrant',
    pattern: /\b(?:police|cops?)\b.*\b(took|picked\s+up|arrested|dhore|dhor[eo]\s*niye)\b|without\s+(?:a|any)\s+warrant|ওয়ারেন্ট\s*ছাড়া|ওয়ারেন্ট\s*ছাড়া|পুলিশ.*ধরে\s*নিয়ে|পুলিশ.*ধরে\s*নিয়ে|গ্রেফতার|গ্রেপ্তার/i,
    terms: 'arrest without warrant police crpc 54 61 constitution 33 magistrate twenty four hours',
  },
  {
    concept: 'production before a magistrate',
    pattern: /\bmagistrate\b|\bnot\s+(?:taken|produced)\s+(?:him|her|them)?\s*(?:to|before)\s+(?:court|magistrate)\b|আদালতে\s*তোলেনি|ম্যাজিস্ট্রেটের\s*কাছে/i,
    terms: 'production before magistrate twenty four hours detention crpc 61 167 constitution 33',
  },
  {
    concept: 'cannot afford a lawyer',
    pattern: /\b(afford\s+(?:a\s+)?lawyer|free\s+lawyer|legal\s+aid|no\s+money\s+for\s+(?:a\s+)?(?:lawyer|case))\b|সরকারি\s*আইনজীবী|সরকারি\s*খরচে|আইনজীবী\s*(?:রাখার|নেওয়ার|নেওয়ার)\s*টাকা|মামলা\s*চালানোর\s*টাকা|উকিল\s*(?:রাখার|নেওয়ার|নেওয়ার)\s*টাকা/i,
    terms: 'legal aid free government lawyer legal aid act 2000 national legal aid 16699',
  },
  {
    concept: 'police refuse complaint',
    pattern: /\b(?:police|thana)\b.*\b(refus\w*|won'?t|will\s+not|not)\s+(?:to\s+)?(?:take|register|record|accept)\b|মামলা\s*নিচ্ছে\s*না|মামলা\s*নেয়নি|মামলা\s*নেয়নি|অভিযোগ\s*নিচ্ছে\s*না|case\s*nicche\s*na/i,
    terms: 'police refused complaint first information report crpc 154 155 general diary',
  },
  {
    concept: 'custodial torture',
    pattern: /\b(?:in|police)\s+custody\b.*\b(beat\w*|tortur\w*|hit)\b|\b(beat\w*|tortur\w*)\b.*\bcustody\b|রিমান্ডে.*নির্যাতন|হেফাজতে.*নির্যাতন/i,
    terms: 'custodial torture death prevention act 2013 complaint medical examination',
  },
  {
    concept: 'bail',
    pattern: /\bbail\b|জামিন|\bjamin\b/i,
    terms: 'bail bailable non bailable offence crpc 496 497',
  },
  {
    concept: 'right to information',
    pattern: /\b(information\s+(?:from|about)|right\s+to\s+information|rti)\b.*|তথ্য\s*অধিকার|তথ্য\s*চাই/i,
    terms: 'right to information act 2009 request information officer authority',
  },
  {
    concept: 'illegal detention / habeas corpus',
    pattern: /\b(held|detained|kept)\s+illegally\b|\billegal(?:ly)?\s+detain\w*|\bhabeas\b|অবৈধভাবে\s*আটক/i,
    terms: 'illegal detention habeas corpus high court division crpc 491 constitution 102',
  },
  {
    concept: 'equality and discrimination',
    pattern: /\b(equal(?:ly)?|discriminat\w*)\b|বৈষম্য|সমান\s*অধিকার/i,
    terms: 'equality before law discrimination religion race sex constitution 27 28',
  },
  {
    // Wave 0.4: Banglish spellings ("jonmo nibondhon", "mrittu sonod") reach the Birth and Death
    // Registration Act like the Bangla and English ones do.
    concept: 'birth / death registration',
    pattern: CIVIL_REGISTRATION,
    terms: 'birth death registration act 2004 registrar certificate correction',
  },
  // Wave 1.1/1.2: details of a birth or death registration question. Each word (fee, late, wrong, online)
  // means something else on its own, so these apply only next to a civil-registration word.
  {
    concept: 'birth / death registration fee',
    pattern: /\b(?:fees?|costs?|charges?|how\s+much|koto\s*taka|khoroch|taka\s*lag\w*)\b|ফি(?:\s|$|[,।?])|খরচ|কত\s*টাকা|টাকা\s*লাগ/i,
    requires: CIVIL_REGISTRATION,
    terms: 'birth death registration fee schedule taka bdris correction fee',
  },
  {
    concept: 'late birth / death registration',
    pattern: /\b(?:late|delay(?:ed)?|years?\s+(?:later|old)|never\s+(?:registered|got|had)|deri\w*|beshi\s+din)\b|দেরি|বিলম্ব|পার\s*হয়ে|পার\s*হয়ে|করা\s*হয়নি|করা\s*হয়নি|বছর\s*বয়স|বছর\s*বয়স/i,
    requires: CIVIL_REGISTRATION,
    terms: 'delayed late registration birth death act 13 fee 45 days',
  },
  {
    concept: 'birth / death certificate correction',
    pattern: /\b(?:correct\w*|wrong|mistakes?|misspel\w*|spelt|spelled|fix|songshodh\w*|shongshodh\w*|sangshodh\w*|vul|bhul)\b|সংশোধন|ভুল|বানান|ঠিক\s*কর/i,
    requires: CIVIL_REGISTRATION,
    terms: 'birth death certificate correction errors section 15 registrar fee',
  },
  {
    concept: 'BDRIS online service / helpline',
    pattern: /\b(?:online|bdris|helpline|hotline|website|apply|abedon|verify|verification|reprint)\b|অনলাইন|হেল্পলাইন|আবেদন|যাচাই|পুনঃ\s*মুদ্রণ/i,
    requires: CIVIL_REGISTRATION,
    terms: 'bdris online services helpline application verification',
  },
  {
    concept: 'English version of a birth / death certificate',
    pattern: /\b(?:english|ingreji|engreji)\b|ইংরেজি|ইংরেজী/i,
    requires: CIVIL_REGISTRATION,
    terms: 'english birth certificate correction rule 15 bangla only registration',
  },
  {
    concept: '17-digit birth registration number',
    pattern: /\b17\s*-?\s*digits?\b|১৭\s*(?:ডিজিট|সংখ্যা)|17\s*(?:ডিজিট|সংখ্যা)/i,
    terms: '17 digit birth registration number old certificate registrar',
  },
  {
    concept: 'birth registration compulsory or required',
    pattern: /\b(?:mandatory|compulsory|required|requirement|obligatory|badhyotamulok|lagbe\s*ki)\b|বাধ্যতামূলক|আবশ্যক|লাগবে\s*কি|লাগে\s*কি|কোথায়\s*লাগে|কোথায়\s*লাগে/i,
    requires: CIVIL_REGISTRATION,
    terms: 'birth registration compulsory certificate required school passport national identity',
  },
  {
    concept: 'lawyer after arrest',
    pattern: /\bright\s+to\s+(?:a\s+)?lawyer\b|আইনজীবীর\s*সাথে\s*দেখা/i,
    terms: 'arrested person consult legal practitioner constitution 33',
  },
];

/** Statutory terms for the everyday descriptions found in the query (empty string when none). */
export function lexiconTerms(text: string): string {
  const out: string[] = [];
  for (const r of applicable(text)) out.push(r.terms);
  return out.join(' ');
}

function applicable(text: string): LexiconRule[] {
  return RULES.filter((r) => {
    if (!r.pattern.test(text)) return false;
    if (r.unless?.test(text)) return false;
    if (r.requires && !r.requires.test(text)) return false;
    if (r.concept === 'violence by husband or in-laws') return FAMILY_ATTACKER.test(text);
    return true;
  });
}

/**
 * Practical details of a birth or death registration question (a fee, a late registration, a correction, the
 * online service, an English copy, the 17-digit number, whether it is compulsory). The official ORGBDR /
 * BDRIS notices (act_bdr_official_notices) answer those; the Act answers the rest.
 */
const CIVIL_REGISTRATION_DETAIL: Record<string, string> = {
  'birth / death registration fee': 'fee',
  'late birth / death registration': 'late',
  'birth / death certificate correction': 'correction',
  'BDRIS online service / helpline': 'online',
  'English version of a birth / death certificate': 'english',
  '17-digit birth registration number': 'digits',
  'birth registration compulsory or required': 'required',
};

/** Which details each official notice answers. A notice not listed here answers none. */
const NOTICE_ANSWERS: Record<string, string[]> = {
  'birth-death-fee-schedule': ['fee', 'late', 'correction'],
  'birth-death-bdris-services': ['online'],
  'birth-death-faq-english-correction': ['english'],
  'birth-death-faq-17-digit': ['digits'],
  'birth-death-faq-mandatory': ['required'],
};

/** The practical birth/death registration details the query asks about (empty when none). */
export function civilRegistrationDetails(text: string): string[] {
  return applicable(text)
    .map((r) => CIVIL_REGISTRATION_DETAIL[r.concept])
    .filter((d): d is string => Boolean(d));
}

/**
 * Whether the official notice `provisionId` answers one of `details` (from civilRegistrationDetails). Retrieval
 * keeps a notice behind the Act's sections unless it does, so a fee table never crowds out s.15 for a plain
 * "how do I correct my certificate" question.
 */
export function noticeAnswersDetails(provisionId: string, details: string[]): boolean {
  const answers = NOTICE_ANSWERS[provisionId];
  return !!answers && answers.some((d) => details.includes(d));
}

/**
 * The section of the Births and Deaths Registration Act 2004 that answers a detail: s.15 is the correction
 * of a certificate, s.13 registration after the time limit. The generic civil-registration expansion names
 * every section (5, 8, 11, 13, 15, 21), so a correction question would otherwise rank s.15 level with them.
 */
const SECTION_ANSWERS: Record<string, string[]> = {
  'birth-death-15': ['correction'],
  'birth-death-13': ['late'],
};

export function sectionAnswersDetails(provisionId: string, details: string[]): boolean {
  const answers = SECTION_ANSWERS[provisionId];
  return !!answers && answers.some((d) => details.includes(d));
}

const CIVIL_GLOSS: Array<[RegExp, string]> = [
  [/\b(?:jonm|jonom|jnm)\w*/i, 'birth'],
  [/\b(?:mrit|mirt)\w*/i, 'death'],
  [/\b(?:nibon?dh?on|niban?dh?an)\w*/i, 'registration'],
  [/\b(?:sonod|shonod|sanad)\w*/i, 'certificate'],
  [/\b(?:songshodh|shongshodh|sangshodh)\w*|\b(?:vul|bhul)\b/i, 'correction'],
  [/\b(?:deri\w*|late|delay\w*)\b|দেরি|বিলম্ব/i, 'late বিলম্বিত'],
];

/**
 * English (and Bangla) words for the Banglish words of a birth or death registration question, so a
 * procedure title ("Death registration", "মৃত্যু নিবন্ধন") can be matched from "mrittu sonod". Empty when
 * the query is not about a civil registration.
 */
export function civilRegistrationGloss(text: string): string {
  if (!isCivilRegistration(text)) return '';
  return CIVIL_GLOSS.filter(([re]) => re.test(text))
    .map(([, w]) => w)
    .join(' ');
}

/** For tests and review: which concepts a query triggers. */
export function lexiconConcepts(text: string): string[] {
  return applicable(text).map((r) => r.concept);
}

/** The citizen names a husband, wife or in-law (or dowry): violence is then a family-law matter first. */
export function isFamilyAttacker(text: string): boolean {
  return FAMILY_ATTACKER.test(text);
}
