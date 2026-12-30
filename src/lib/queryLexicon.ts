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

const EXPLICIT_CIVIL_RECORD =
  /\b(?:birth\s*(?:certificate|registration|reg(?:istry)?|record)|death\s*(?:certificate|registration|reg(?:istry)?|record)|bdris|(?:jonm|jonom|jnm)\w*\s*(?:nibon?dh?on|niban?dh?an|registration|regi|sonod|shonod|sanad|certificate)|(?:mrit|mirtu)\w*\s*(?:nibon?dh?on|niban?dh?an|registration|sonod|shonod|sanad|certificate))\b|জন্ম\s*(?:নিবন্ধন|সনদ)|জন্মনিবন্ধন|মৃত্যু\s*(?:নিবন্ধন|সনদ)|মৃত্যুনিবন্ধন/i;

/**
 * Wave 1.5: queries about Bangladesh Education Board certificates (JSC/JDC/SSC/HSC/marksheet/admit card).
 */
export const EDUCATION_BOARD_QUERY =
  /\b(?:jsc|jdc|ssc|hsc|dakhil|alim|bise|education\s*boards?|board\s*(?:certificates?|exam\w*|results?|mark\s*sheets?|admit\s*cards?|registration\s*cards?)|mark\s*sheets?|admit\s*cards?)\b|জেএসসি|জেডিসি|এসএসসি|এইচএসসি|দাখিল\s*(?:পরীক্ষা|সনদ|সার্টিফিকেট|মার্কশিট|বোর্ড|ও\s*আলিম)|আলিম\s*(?:পরীক্ষা|সনদ|সার্টিফিকেট|মার্কশিট|বোর্ড)|শিক্ষা\s*বোর্ড|বোর্ড\s*(?:সনদ|সার্টিফিকেট|পরীক্ষা|মার্কশিট|অ্যাডমিট|এডমিট)|মার্কশিট|অ্যাডমিট\s*কার্ড|এডমিট\s*কার্ড/i;

/**
 * Wave 3.1: an offence under the Public Examinations (Offences) Act 1980: question leaks, copying or supplying
 * answers, proxies, fake admit cards, unfair means. "নকল" alone also means a certified copy, so it counts only next
 * to an exam or supply word.
 */
export const EXAM_OFFENCE =
  /\b(?:question\s*(?:papers?\s*)?leak\w*|leak\w*\s+(?:the\s+|of\s+(?:the\s+)?)?(?:public\s+)?(?:exam\w*\s+)?question|proshno\s*fash\w*|cheat\w*\s+(?:in|on|at|during)\s+(?:the\s+|a\s+)?(?:board\s+|public\s+)?exam\w*|impersonat\w*|personation|proxy|unfair\s+means|public\s+examinations?\s*\(?(?:offences|crimes)|nokol\s*(?:kora|kore|korle|dile|supply|deoa)|fake\s+admit\s*cards?|(?:fake|forged|false|jal|vuya|bhuya)\s+(?:academic\s+)?(?:certificates?|degrees?|mark\s*sheets?|diplomas?))\b|(?:জাল|ভু(?:\u09DF|\u09AF\u09BC)া)\s*(?:একাডেমিক\s*|শিক্ষা\s*)?(?:সনদ|সার্টিফিকেট|মার্কশিট|ডিগ্রি)|প্রশ্ন(?:পত্র)?\s*ফাঁস|পরীক্ষা(?:\u09DF|\u09AF\u09BC)?\s*নকল|নকল\s*(?:করা|করে|করলে|সরবরাহ|দেও(?:\u09DF|\u09AF\u09BC)া|দিলে)|প্রক্সি|অন্যের\s*(?:হ(?:\u09DF|\u09AF\u09BC)ে|বদলে|নামে)\s*পরীক্ষা|ভু(?:\u09DF|\u09AF\u09BC)া\s*(?:প্রবেশপত্র|এডমিট|অ্যাডমিট|পরীক্ষার্থী)|অসদুপা(?:\u09DF|\u09AF\u09BC)|পাবলিক\s*পরীক্ষা\s*\(?অপরাধ/i;

/** Wave 3.1: the question is about an examination offence (leak, copying, proxy, fake admit card). */
export function isExamOffenceQuery(text: string): boolean {
  return EXAM_OFFENCE.test(text.normalize('NFC'));
}

const EXAM_MALPRACTICE_EXCLUSION = EXAM_OFFENCE;

/**
 * Wave 3.1: compulsory primary education and admission to a primary school (Primary Education (Compulsory) Act
 * 1990), so "child" in such a question does not send it to the family court.
 */
export const PRIMARY_SCHOOL =
  /\b(?:primary\s*(?:schools?|education)|school\s*admission|catchment\s*area|compulsory\s*(?:primary\s*)?education|school\s*e\s*vorti)\b|প্রাথমিক\s*(?:বিদ্যাল(?:\u09DF|\u09AF\u09BC)|শিক্ষা|স্কুল)|(?:বিদ্যাল(?:\u09DF|\u09AF\u09BC)ে|স্কুলে)\s*(?:ভর্তি|পাঠানো)/i;

/** Wave 3.1: the question is about compulsory primary education or primary-school admission. */
export function isPrimarySchoolQuery(text: string): boolean {
  return PRIMARY_SCHOOL.test(text.normalize('NFC'));
}

/**
 * Custody of a child after separation or divorce (Guardians and Wards Act 1890), not police custody, so the word
 * "custody" in such a question does not pull in the arrest and detention sections.
 */
export const CHILD_CUSTODY =
  /\bcustody\s+of\s+(?:the\s+|my\s+|our\s+|his\s+|her\s+)?(?:child|children|kids?|son|daughter|baby)\b|\b(?:child|children's|child's|son's|daughter's)\s+custody\b|সন্তানের\s*হেফাজত|বাচ্চার\s*(?:হেফাজত|কাস্টডি)|(?:সন্তান|বাচ্চা)\s*কার\s*কাছে/i;
const POLICE_WORD = /\b(?:police|thana|arrest\w*|remand|jail|hajat)\b|পুলিশ|থানা|গ্রেপ্তার|গ্রেফতার|রিমান্ড|হাজত/i;

/** The question is about who keeps a child, and names no police or arrest. */
export function isChildCustodyQuery(text: string): boolean {
  const nfc = text.normalize('NFC');
  return CHILD_CUSTODY.test(nfc) && !POLICE_WORD.test(nfc);
}

/** The query is about Education Board certificates/records (not exam-leak offences). */
export function isEducationBoardQuery(text: string): boolean {
  const nfc = text.normalize('NFC');
  return EDUCATION_BOARD_QUERY.test(nfc) && !EXAM_MALPRACTICE_EXCLUSION.test(nfc);
}

/** The query is about a birth or death registration record (see CIVIL_REGISTRATION). */
export function isCivilRegistration(text: string): boolean {
  const nfc = text.normalize('NFC');
  if (!CIVIL_REGISTRATION.test(nfc)) return false;
  // "date of birth" / "জন্মতারিখ" on an SSC/HSC board certificate without naming a birth/death record
  // is an Education Board question, not a BDRIS civil-registration question (Wave 1.5).
  if (isEducationBoardQuery(nfc) && !EXPLICIT_CIVIL_RECORD.test(nfc)) return false;
  return true;
}

/**
 * Wave 1.3: queries about Bangladesh National Identity Card (NID) services (excluding BTRC SIM-per-NID limits).
 */
export const NID_QUERY =
  /\b(?:nid|nidw|national\s*id(?:entity)?(?:\s*card)?|voter\s*id|smart\s*card)\b|এনআইডি|জাতী(?:য়|য়)\s*পরিচ(?:য়|য়)\s*পত্র|জাতী(?:য়|য়)\s*পরিচ(?:য়|য়)পত্র|ভোটার\s*আইডি|স্মার্ট\s*কার্ড/i;

const NID_SIM_EXCLUSION = /সিম|\bsim\b|16001|১৬০০১|btrc|বিটিআরসি/i;

/** The query is about NID services (not BTRC SIM-card limits). */
export function isNidQuery(text: string): boolean {
  const nfc = text.normalize('NFC');
  return NID_QUERY.test(nfc) && !NID_SIM_EXCLUSION.test(nfc);
}

/**
 * Wave 1.4: queries about Bangladesh e-Passport / DIP services (excluding bribery/corruption complaints).
 */
export const PASSPORT_QUERY = /\b(?:e-?passports?|passports?|dip|mrp)\b|ই-?পাসপোর্ট|পাসপোর্ট/i;

const PASSPORT_BRIBE_EXCLUSION = /ঘুষ|দুর্নীতি|\b(?:bribes?|bribery|corrupt\w*|ghush|durniti)\b/i;

/** The query is about passport / e-Passport services (not bribery complaints). */
export function isPassportQuery(text: string): boolean {
  const nfc = text.normalize('NFC');
  return PASSPORT_QUERY.test(nfc) && !PASSPORT_BRIBE_EXCLUSION.test(nfc);
}

/**
 * Wave 1.6: the same person's name, parents' names or date of birth differ across two or more identity
 * documents (birth registration certificate, NID, JSC/SSC/HSC certificate, passport). Generic words such
 * as "আলাদা", "ভিন্ন", "different" or "এক না" count only next to a name / date-of-birth word AND either two
 * named documents or an explicit "several documents" phrase, so they never fire on their own.
 * Patterns are NFC-normalised (য় is decomposed in NFC) and tested against NFC text.
 */
const nfcPattern = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags);

/**
 * Wave 2.2: a succession certificate (a court certificate under the Succession Act 1925, Part X). "উত্তরাধিকার সনদ" is
 * left out: people also use it for the Union Parishad's warish (heirship) certificate.
 */
export const SUCCESSION_CERTIFICATE =
  /\bsuccession\s*(?:certificate|cert|sertificate|sonod|shonod|sanad)s?\b|\bsak+s?h?es+(?:i)?on\s*(?:certificate|sertificate|sonod)?\b|সাকসেশন/i;

/** A deceased person's money that a succession certificate collects (bank deposits, savings certificates, shares). */
const DECEASED_ASSETS =
  /\b(?:bank\s*(?:money|account|balance|deposit)s?|deposits?|savings?\s*certificates?|sanchay\s*patra|sonchoypotro|shares|share\s*certificates?|stocks?|fdr|dps|prize\s*bonds?|bank\s*er\s*taka)\b|ব্যাংকের\s*টাকা|ব্যাংক\s*হিসাব|ব্যাংক\s*অ্যাকাউন্ট|সঞ্চ(?:\u09DF|\u09AF\u09BC)পত্র|শে(?:\u09DF|\u09AF\u09BC)ার|এফডিআর|ডিপিএস|প্রাইজবন্ড|জমানো\s*টাকা/i;
/** Pension, provident fund and gratuity are paid under their own rules, not by a succession certificate. */
const NOT_SUCCESSION_MONEY = /\b(?:pension|provident\s*fund|gratuity)\b|পেনশন|প্রভিডেন্ট|ভবিষ্য\s*তহবিল|আনুতোষিক/i;

/**
 * Wave 2.4: a public servant's pension, family pension, gratuity, PRL or provident fund (Public Service Act 2018,
 * Pensions Act 1871, Provident Funds Act 1925). "suspension" does not match (word boundary).
 */
export const PENSION_OR_FUND =
  /\b(?:pension\w*|provident\s*fund|gpf|gratuity|prl|retire(?:ment|d)?\s*benefits?)\b|পেনশন|প্রভিডেন্ট|ভবিষ্য\s*তহবিল|জিপিএফ|আনুতোষিক|গ্র্যাচুইটি|অবসর\s*সুবিধা|অবসর\s*ভাতা|পিআরএল|অবসর-?\s*উত্তর\s*ছুটি/i;

/** Wave 2.4: the question is about a pension, gratuity, PRL or provident fund. */
export function isPensionOrFundQuery(text: string): boolean {
  return PENSION_OR_FUND.test(text.normalize('NFC'));
}

/** The question is about someone who has died (used next to a money or asset word). */
const DECEASED =
  /\b(?:died|dead|deceased|late|passed\s+away|death|mara\s*(?:gech\w*|gese\w*|jan|jay|gelo)|mrit\w*|morhum)\b|মারা\s*(?:গেছ|গেল|যান|যা(?:\u09DF|\u09AF\u09BC)|গি(?:\u09DF|\u09AF\u09BC))|মৃত|প্র(?:\u09DF|\u09AF\u09BC)াত|মরহুম|মৃত্যুর\s*পর/i;

/**
 * Wave 2.2: the question asks for a succession certificate, or how heirs collect a deceased person's bank money,
 * savings certificates or shares (which is what the certificate is for).
 */
export function isSuccessionCertificateQuery(text: string): boolean {
  const t = text.normalize('NFC');
  return (
    SUCCESSION_CERTIFICATE.test(t) ||
    (DECEASED_ASSETS.test(t) && DECEASED.test(t) && !NOT_SUCCESSION_MONEY.test(t))
  );
}
const CROSS_DOC_BIRTH_RECORD = nfcPattern(
  /\b(?:birth\s*(?:certificate|registration|reg(?:istry)?|record)|brc|bdris|(?:jonm|jonom|jnm)\w*\s*(?:nibon?dh?on|niban?dh?an|registration|regi|sonod|shonod|sanad|certificate))\b|জন্ম\s*(?:নিবন্ধন|সনদ)|জন্মনিবন্ধন/i
);
const CROSS_DOC_KINDS: RegExp[] = [CROSS_DOC_BIRTH_RECORD, NID_QUERY, EDUCATION_BOARD_QUERY, PASSPORT_QUERY];
const CROSS_DOC_FIELD = nfcPattern(
  /নাম|বানান|জন্ম\s*তারিখ|জন্মতারিখ|বয়স|\b(?:names?|spell\w*|dob|date\s+of\s+birth|birth\s*date|age|father\w*|mother\w*|parents?\w*|nam|namer|naam|banan|boyosh|boyos|boyes|tarikh)\b/i
);
const CROSS_DOC_MISMATCH = nfcPattern(
  /অমিল|মিল\s*(?:নেই|নাই|হচ্ছে\s*না|হয়\s*না)|মিলছে\s*না|মিলে\s*না|এক\s*(?:না|নয়|নেই)|আলাদা|ভিন্ন|(?:দুই|দু|তিন|বিভিন্ন)\s*(?:রকম|রকমের|ধরনের)|দুই\s*(?:নাম|বানান|তারিখ)|\b(?:mis-?match\w*|differ\w*|different|inconsisten\w*|(?:does\s*not|doesn['’]?t|do\s*not|don['’]?t|not)\s+match\w*|mil\s*(?:nai|nei|nay|hoy\s*na|hocche\s*na)|milche\s*na|mile\s*na|ek\s*na|alada|vinno|bhinno|dui\s*rokom|tin\s*rokom)\b/i
);
const CROSS_DOC_SEVERAL = nfcPattern(
  /(?:দুই|দু|বিভিন্ন|সব|সকল|একাধিক)\s*(?:কাগজ|কাগজপত্র|দলিল|ডকুমেন্ট|সনদ|সার্টিফিকেট)|\b(?:(?:two|several|different|all|multiple|my)\s+(?:documents|papers|certificates|records)|across\s+(?:my\s+)?(?:documents|papers|certificates|records)|(?:dui|bivinno|bibhinno|shob|sob)\s*(?:kagoj\w*|dolil\w*|document\w*|sonod|certificate\w*))\b/i
);
const CROSS_DOC_STRONG = nfcPattern(
  /অমিল|মিল\s*(?:নেই|নাই)|মিলছে\s*না|\b(?:mis-?match\w*|(?:does\s*not|doesn['’]?t|not)\s+match\w*|mil\s*(?:nai|nei)|milche\s*na)\b/i
);
const CROSS_DOC_ORDER = nfcPattern(
  /কোনটা\s*আগে|কোনটি\s*আগে|আগে\s*কোন|কোন\s*ক্রমে|\b(?:which\s+(?:one|document|first)|fix\s+first|correct\s+first|sequence|konta\s*(?:age|agey|aage)|age\s*konta)\b/i
);
// Land records also carry "নাম" (নামজারি) and "দলিল": a land question is never an identity-document mismatch.
const CROSS_DOC_LAND = nfcPattern(/নামজারি|খতিয়ান|পর্চা|জমি|\b(?:namjari|khatian|porcha|mutation|land|jomi|jami|deed)\b/i);

/** The query is about a name / parents' name / date-of-birth mismatch across identity documents (Wave 1.6). */
export function isCrossDocumentMismatch(text: string): boolean {
  const nfc = text.normalize('NFC');
  if (!CROSS_DOC_FIELD.test(nfc) || CROSS_DOC_LAND.test(nfc)) return false;
  const kinds = CROSS_DOC_KINDS.filter((re) => re.test(nfc)).length;
  if (kinds >= 2) return CROSS_DOC_MISMATCH.test(nfc) || CROSS_DOC_ORDER.test(nfc);
  if (CROSS_DOC_SEVERAL.test(nfc)) return CROSS_DOC_MISMATCH.test(nfc);
  return kinds === 1 && CROSS_DOC_STRONG.test(nfc);
}

const CROSS_DOC_CONCEPT = 'cross-document name / date-of-birth mismatch';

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
    pattern: /\b(injur\w*|accident|hurt)\b.*\b(work|factory|job|site)\b|\b(machine|factory|work\w*|job)\b.*\b(cut\s+off|crushed|amputat\w*|lost\s+(?:a|my|his|her)\s+(?:finger|hand|arm|leg|eye))\b|\b(cut\s+off|crushed|amputat\w*|lost\s+(?:a|my|his|her)\s+(?:finger|hand|arm|leg|eye))\b.*\b(machine|factory|work\w*|job)\b|\b(work|factory)\b.*\b(injur\w*|accident)\b|kaj\s*korte\s*giye|কাজ\s*করতে\s*গিয়ে|কাজ\s*করতে\s*গিয়ে|কারখানায়.*(?:আহত|কেটে|দুর্ঘটনা)/i,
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

  {
    concept: 'landlord does not repair',
    pattern:
      /(?:বাড়িওয়ালা|বাড়িওয়ালা|বাসার\s*মালিক|ভাড়া\s*বাসা|ভাড়া\s*বাসা).*(?:মেরামত|ঠিক\s*কর|পানি\s*(?:নেই|নাই|পড়|পড়|দেয়\s*না|দেয়\s*না)|লাইন\s*কেটে)|\b(?:landlord|bari\s?(?:w|o)?ala|bariola)\b.*\b(?:repair\w*|fix\w*|leak\w*|no\s+water|mer+am+[ao]?t|thik\s*kor\w*)\b/i,
    terms: 'premises rent control act 1991 section 21 repair maintenance landlord fails controller notice water supply tenant repair deduct',
  },
  {
    concept: 'borrowed thing not returned',
    pattern:
      /(?:বন্ধু|আত্মীয়|আত্মীয়|পরিচিত|রুমমেট).*(?:বাইক|ল্যাপটপ|ফোন|মোবাইল|ক্যামেরা|সাইকেল|গাড়ি|গাড়ি|গয়না|গয়না).*(?:ফেরত|ফিরিয়ে|ফিরিয়ে)|\b(?:friend|cousin|roommate|bondhu)\b.*\b(?:bike|laptop|phone|camera|bicycle|car|jewell?ery|cycle)\b.*\b(?:return\w*|give\s+(?:it\s+)?back|ferot)\b/i,
    unless: /চুরি|ছিনতাই|\b(?:stole|stolen|churi)\b/i,
    terms: 'criminal breach of trust penal code 1860 405 406 entrusted movable property dishonestly misappropriates 403 বিশ্বাসভঙ্গ আত্মসাৎ জিম্মা',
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
  // Wave 2.2: a succession certificate (Succession Act 1925 Part X) lets heirs collect a deceased person's debts
  // and securities (bank deposits, savings certificates, shares). It is a court certificate, not the
  // Union Parishad's warish (heirship) certificate.
  {
    concept: 'succession certificate',
    pattern: SUCCESSION_CERTIFICATE,
    terms: 'succession certificate act 1925 district judge debts securities petition 370 371 372 373 374 379 381',
  },
  {
    concept: "a deceased person's bank money, savings certificates or shares",
    pattern: DECEASED_ASSETS,
    requires: DECEASED,
    unless: NOT_SUCCESSION_MONEY,
    terms: 'succession certificate debts securities deceased 214 370 372 379',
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
    terms: 'house trespass house breaking theft dwelling penal code 447 448 457 380',
  },
  {
    concept: 'snatching / robbery',
    pattern: /\b(snatch\w*|robb\w*|mugg\w*|knife\s*point|pulled\s+a\s+knife)\b|ছিনতাই|ছিনিয়ে|কেড়ে\s*নি|chintai|chinta[iy]/i,
    terms: 'robbery snatching instant fear hurt penal code 390 392 law and order disruption speedy trial snatch 2 4',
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
    pattern: /\b(abusive|obscene|threatening|vulgar|dirty)\s+(?:sms|calls?|messages?|texts?)\b|\bkeeps\s+(?:calling|messaging|texting)\b|\bharass\w*\b.*\b(?:facebook|messenger|whatsapp|online|messages?|inbox|phone)\b|অশ্লীল\s*(?:মেসেজ|কথা|ছবি\s*পাঠা)|(?:ফেসবুক|মেসেঞ্জার|অনলাইন|ইনবক্স|মেসেজ).*হয়রানি|হয়রানি.*(?:ফেসবুক|মেসেঞ্জার|অনলাইন|ইনবক্স|মেসেজ)|গালিগালাজ|ফোন\s*করে.*(?:হুমকি|গালি|বিরক্ত)|phone\s*kore\s*gali/i,
    terms: 'telecommunication abusive obscene menacing call message offence telecommunication act 69 70 cyber sexual harassment 25 insulting modesty woman 509',
  },
  {
    concept: 'traffic police / driving licence',
    // A driving licence only: a firearm or trade licence is another law.
    pattern: /\btraffic\b.*\blicen[cs]e\b|\blicen[cs]e\b.*\btraffic\b|\bdriving\s+licen[cs]e\b|\b(?:driv\w*|rid\w*)\b.{0,40}\bwithout\s+(?:a\s+)?licen[cs]e\b|ট্রাফিক.*লাইসেন্স|লাইসেন্স.*ট্রাফিক|ড্রাইভিং\s*লাইসেন্স|লাইসেন্স\s*ছাড়া\s*(?:মোটরসাইকেল|বাইক|গাড়ি|গাড়ি|সিএনজি)?\s*চালা/i,
    terms: 'driving without valid driving license penalty road transport act 2018 section 66 traffic fine',
  },
  {
    concept: 'hacking',
    pattern: /\b(hack\w*|break\s+into\s+(?:someone'?s\s+)?(?:email|account)|account\s+(?:was\s+)?taken\s+over)\b|হ্যাক/i,
    terms: 'illegal access hacking of personal devices accounts servers unauthorized access cyber protection act 18',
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
  // Wave 1.1 (Birth and Death Registration Rules 2018): the details the Rules answer. য় is written both ways
  // (U+09DF and য + nukta) because queries arrive in either form.
  {
    concept: 'birth / death registration documents',
    pattern:
      /\b(?:documents?|papers?|paperwork|proofs?|kagoj\w*|kagaj\w*|ki\s*ki\s*lag\w*|what\s+(?:do\s+i|is)\s+(?:need|needed|required))\b|কাগজ|ডকুমেন্ট|প্রমাণ|কী\s*কী\s*লাগ|কি\s*কি\s*লাগ|কী\s*লাগ|কি\s*লাগ/i,
    requires: CIVIL_REGISTRATION,
    terms: 'documents required form proof place date of birth permanent address epi card declaration death doctor burial certificate rule 9 rule 11',
  },
  {
    concept: 'lost or damaged birth / death certificate',
    pattern:
      /\b(?:lost|lose|missing|misplaced|damaged|torn|duplicate\s+(?:copy|certificate)|copy|hari(?:ye|e|y)\w*|nosto|noshto|chi(?:re|ŗe)\w*)\b|হারি(?:\u09DF|\u09AF\u09BC)ে|হারা(?:\u09DF|\u09AF\u09BC)|নষ্ট|ছিঁ(?:\u09DC|\u09A1\u09BC)ে|প্রতিলিপি|নকল\s*(?:সনদ|কপি)|সনদের\s*নকল|নতুন\s*কপি/i,
    requires: CIVIL_REGISTRATION,
    terms: 'lost damaged certificate copy duplicate form 7 fee 50 taka 7 working days rule 13',
  },
  {
    concept: 'birth / death registration abroad',
    pattern: /\b(?:abroad|overseas|embassy|mission|high\s+commission|consulate|foreign\s+country|probash\w*|bidesh\w*)\b|প্রবাস|বিদেশ|দূতাবাস|হাইকমিশন|মিশনে/i,
    requires: CIVIL_REGISTRATION,
    terms: 'abroad embassy mission birth death registration us dollar passport rule 10 rule 12',
  },
  {
    concept: 'double birth registration',
    pattern:
      /\b(?:two|double|twice|multiple|duplicate\s+registration|registered\s+twice|cancel\w*|duita|dui\s*ta|batil)\b|দুইটি|দুটি|দুটো|দুইবার|দুবার|একাধিক|বাতিল/i,
    requires: CIVIL_REGISTRATION,
    terms: 'two birth registrations cancel duplicate registration form 8 rule 15 section 21',
  },
  {
    concept: 'registration with missing parent or address details',
    pattern:
      /\b(?:orphan\w*|without\s+(?:a\s+)?(?:father|mother|address)|no\s+(?:father|mother|address)|unknown\s+(?:father|mother|parent\w*)|third\s+gender|hijra|street\s+child\w*|homeless|etim|baba\s+nai)\b|এতিম|অনাথ|বাবার\s*নাম\s*(?:ছা(?:\u09DC|\u09A1\u09BC)া|নেই|নাই)|পিতৃপরিচ(?:\u09DF|\u09AF\u09BC)হীন|তৃতী(?:\u09DF|\u09AF\u09BC)\s*লিঙ্গ|হিজ(?:\u09DC|\u09A1\u09BC)া|পথশিশু|ঠিকানা\s*(?:নেই|নাই|ছা(?:\u09DC|\u09A1\u09BC)া)/i,
    requires: CIVIL_REGISTRATION,
    terms: 'orphan third gender unknown parent homeless registration not available cannot refuse rule 3',
  },
  // Wave 1.3: details of a National Identity Card (NID) question. Scoped by NID_QUERY and excluding SIM limits.
  {
    concept: 'NID information correction',
    pattern: /\b(?:correct\w*|wrong|mistakes?|misspel\w*|spelt|spelled|fix|update|edit|change|songshodh\w*|shongshodh\w*|sangshodh\w*|vul|bhul)\b|সংশোধন|ভুল|বানান|হালনাগাদ|ঠিক\s*কর/i,
    requires: NID_QUERY,
    unless: NID_SIM_EXCLUSION,
    terms: 'nid correction section 8 election commission free fee mistake',
  },
  {
    concept: 'NID correction required documents',
    pattern: /\b(?:documents?|papers?|proof|attest\w*|affidavit|ssc|kagoj\w*|dolil\w*|how\s*many\s*times|kotobar)\b|কাগজপত্র|দলিলাদি|প্রমাণপত্র|সত্যায়িত|সত্যায়িত|হলফনামা|কতবার/i,
    requires: NID_QUERY,
    unless: NID_SIM_EXCLUSION,
    terms: 'nid correction documents attestation ssc affidavit one time faq',
  },
  {
    concept: 'NID lost or damaged reissue',
    pattern: /\b(?:lost|misplaced|damaged?|broken|reissue|reprint|replacement|download|hariye\w*|harano|nosto)\b|হারিয়ে|হারিয়ে|হারানো|নষ্ট|রিইস্যু|পুনঃ\s*মুদ্রণ|পুনরায়\s*মুদ্রণ|নতুন\s*কার্ড/i,
    requires: NID_QUERY,
    unless: NID_SIM_EXCLUSION,
    terms: 'lost damaged nid reissue section 9 new card download faq',
  },
  {
    concept: 'NID online portal / helpline / fee',
    pattern: /\b(?:online|nidw|helpline|hotline|105|website|portal|fees?|costs?|how\s+much|koto\s*taka|calculator)\b|অনলাইন|পোর্টাল|হেল্পলাইন|১০৫|ফি(?:\s|$|[,।?])|কত\s*টাকা/i,
    requires: NID_QUERY,
    unless: NID_SIM_EXCLUSION,
    terms: 'nidw portal online services helpline 105 fee calculator election commission',
  },
  // Wave 1.4: details of an e-Passport / DIP question (scoped by PASSPORT_QUERY, excluding bribery complaints).
  {
    concept: 'e-Passport fee or delivery timeline',
    pattern: /\b(?:fees?|costs?|charges?|how\s+much|koto\s*taka|khoroch|taka|48\s*pages?|64\s*pages?|5\s*years?|10\s*years?|regular|express|super\s*express|urgent|bank|a-?challan|delivery)\b|ফি(?:\s|$|[,।?])|খরচ|কত\s*টাকা|৪৮\s*পৃষ্ঠা|৬৪\s*পৃষ্ঠা|৫\s*বছর|১০\s*বছর|জরুরি|অতি\s*জরুরি|ব্যাংক|এ-?চালান/i,
    requires: PASSPORT_QUERY,
    unless: PASSPORT_BRIBE_EXCLUSION,
    terms: 'epassport fee schedule 48 pages 64 pages regular express super express achallan bank delivery days',
  },
  {
    concept: 'e-Passport application documents or reissue',
    pattern: /\b(?:apply|application|online|how\s+to\s+(?:get|make|apply|renew)|documents?|papers?|requirements?|re-?issue|renew\w*|lost|minor|child|baby|kid|noc|go|3r|photo|kagoj\w*|kivabe\s*(?:korbo|pabo|banabo))\b|আবেদন|অনলাইন|কীভাবে\s*(?:করব|পাব|বানাব)|কিভাবে\s*(?:করব|পাব|বানাব)|কাগজপত্র|কী\s*লাগে|কি\s*লাগে|রি-?ইস্যু|রিনিউ|নবায়ন|হারানো|হারিয়ে|শিশু|বাচ্চা|অনাপত্তিসনদ/i,
    requires: PASSPORT_QUERY,
    unless: PASSPORT_BRIBE_EXCLUSION,
    terms: 'epassport application required documents citizens charter nid brc achallan noc reissue lost gd',
  },
  {
    concept: 'e-Passport helpline or grievance redress',
    pattern: /\b(?:helpline|hotline|call\s*cent(?:er|re)|16445|grs|complain\w*|delay\w*)\b|হেল্পলাইন|হটলাইন|কল\s*সেন্টার|১৬৪৪৫|অভিযোগ|অনিক|বিলম্ব/i,
    requires: PASSPORT_QUERY,
    unless: PASSPORT_BRIBE_EXCLUSION,
    terms: 'epassport helpline 16445 dip complaint grs focal point working days',
  },
  // Wave 1.5: Education Board certificates (JSC/JDC/SSC/HSC/marksheet/admit card), excluding exam-leak offences.
  {
    concept: 'education board certificate',
    pattern: EDUCATION_BOARD_QUERY,
    unless: EXAM_MALPRACTICE_EXCLUSION,
    terms: 'intermediate secondary education ordinance 1961 board certificate section 18 39 regulations',
  },
  {
    concept: 'education board certificate correction',
    pattern: /\b(?:correct\w*|wrong|mistakes?|misspel\w*|spelt|spelled|fix|change|name|father|mother|date\s+of\s+birth|dob|songshodh\w*|shongshodh\w*|sangshodh\w*|vul|bhul|thik)\b|সংশোধন|ভুল|বানান|বাবার\s*নাম|মা(?:য়ে|য়ে)র\s*নাম|পিতার\s*নাম|মাতার\s*নাম|জন্ম\s*তারিখ|ঠিক\s*কর/i,
    requires: EDUCATION_BOARD_QUERY,
    unless: EXAM_MALPRACTICE_EXCLUSION,
    terms: 'education board certificate correction regulations fees section 18 39 grant withdraw',
  },
  {
    concept: 'education board duplicate or lost certificate',
    pattern: /\b(?:duplicate|lost|burn\w*|burnt|damaged?|reissue|hariye\w*|harano|gd)\b|হারিয়ে|হারিয়ে|হারানো|দ্বিনকল|ডুপ্লিকেট|পুড়ে|নষ্ট|জিডি/i,
    requires: EDUCATION_BOARD_QUERY,
    unless: EXAM_MALPRACTICE_EXCLUSION,
    terms: 'education board duplicate certificate grant regulations fees section 18 39',
  },
  {
    concept: 'education board pandemic assessment 2021',
    pattern: /\b(?:pandemic|epidemic|covid|auto\s*pass|without\s+exam\w*)\b|মহামারি|অতিমারি|পরীক্ষা\s*ছাড়াই|অটোপাস/i,
    requires: EDUCATION_BOARD_QUERY,
    terms: 'intermediate secondary education amendment act 2021 section 18 2a assessment certificate pandemic',
  },
  // Wave 1.6: name / date-of-birth mismatch across documents (decided by isCrossDocumentMismatch in applicable()).
  {
    concept: CROSS_DOC_CONCEPT,
    pattern: CROSS_DOC_FIELD,
    terms:
      'different documents name age voter registration correction one time nid birth registration correction section 15 passport brc বিভিন্ন দলিলে বয়স নাম ভোটার রেজিস্ট্রেশন সংশোধন',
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
  const isPureEduBoard = isEducationBoardQuery(text) && !EXPLICIT_CIVIL_RECORD.test(text.normalize('NFC'));
  return RULES.filter((r) => {
    if (isPureEduBoard && (r.pattern === CIVIL_REGISTRATION || r.requires === CIVIL_REGISTRATION)) return false;
    if (!r.pattern.test(text)) return false;
    if (r.unless?.test(text)) return false;
    if (r.requires && !r.requires.test(text)) return false;
    if (r.concept === 'violence by husband or in-laws') return FAMILY_ATTACKER.test(text);
    if (r.concept === CROSS_DOC_CONCEPT) return isCrossDocumentMismatch(text);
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
  'birth / death registration documents': 'documents',
  'lost or damaged birth / death certificate': 'lost',
  'birth / death registration abroad': 'abroad',
  'double birth registration': 'double',
  'registration with missing parent or address details': 'missing',
};

/** Which details each official notice answers. A notice not listed here answers none. */
const NOTICE_ANSWERS: Record<string, string[]> = {
  'birth-death-fee-schedule': ['fee', 'late', 'correction'],
  'birth-death-bdris-services': ['online'],
  'birth-death-faq-english-correction': ['english'],
  'birth-death-faq-17-digit': ['digits'],
  'birth-death-faq-mandatory': ['required'],
  // Wave 1.1: the Birth and Death Registration Rules 2018 (act_bdr_rules_2018), rule by rule.
  'birth-death-rules-2018-3': ['missing'],
  'birth-death-rules-2018-9': ['documents', 'late'],
  'birth-death-rules-2018-10': ['abroad'],
  'birth-death-rules-2018-11': ['documents', 'late'],
  'birth-death-rules-2018-12': ['abroad'],
  'birth-death-rules-2018-13': ['lost'],
  'birth-death-rules-2018-15': ['double'],
  'birth-death-rules-2018-21': ['fee', 'abroad', 'lost'],
  'birth-death-rules-2018-22': ['required'],
};

/**
 * Acts whose provisions answer only particular details of a birth or death registration question (the official
 * notices and the Rules 2018): retrieval keeps them behind the Act's sections unless the question asks one.
 */
const CIVIL_REGISTRATION_DETAIL_ACTS = new Set(['act_bdr_official_notices', 'act_bdr_rules_2018']);
export function isCivilRegistrationDetailAct(actId: string | undefined): boolean {
  if (!actId) return false;
  return CIVIL_REGISTRATION_DETAIL_ACTS.has(actId);
}
/** Every detail a civil-registration notice or rule can answer (for comparing one provision with another). */
export const ALL_CIVIL_REGISTRATION_DETAILS = [...new Set(Object.values(CIVIL_REGISTRATION_DETAIL))];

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
 * The section of the Birth and Death Registration Act 2004 that answers a detail: s.15 is the correction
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

/**
 * Wave 1.3: practical details of an NID question (correction, required documents, lost/damaged reissue,
 * online portal / helpline / fee). Official EC notices (act_nid_official_notices) answer those; Act 2010
 * answers the rest.
 */
const NID_DETAIL: Record<string, string> = {
  'NID information correction': 'correction',
  'NID correction required documents': 'documents',
  'NID lost or damaged reissue': 'lost',
  'NID online portal / helpline / fee': 'online',
  [CROSS_DOC_CONCEPT]: 'mismatch',
};

const NID_NOTICE_ANSWERS: Record<string, string[]> = {
  // FAQ 9 in this notice says which document decides when names or ages differ (Wave 1.6).
  'nid-ec-correction-documents': ['correction', 'documents', 'mismatch'],
  'nid-ec-lost-reissue-faq': ['lost'],
  'nid-ec-portal-services': ['online'],
};

const NID_SECTION_ANSWERS: Record<string, string[]> = {
  'nid-8': ['correction'],
  'nid-9': ['lost'],
};

/** The practical NID details the query asks about (empty when none). */
export function nidDetails(text: string): string[] {
  return applicable(text)
    .map((r) => NID_DETAIL[r.concept])
    .filter((d): d is string => Boolean(d));
}

/** Whether the official EC NID notice `provisionId` answers one of `details` (from nidDetails). */
export function nidNoticeAnswersDetails(provisionId: string, details: string[]): boolean {
  const answers = NID_NOTICE_ANSWERS[provisionId];
  return !!answers && answers.some((d) => details.includes(d));
}

/** Whether an Act 2010 section (s.8 correction, s.9 lost/damaged reissue) directly answers one of `details`. */
export function nidSectionAnswersDetails(provisionId: string, details: string[]): boolean {
  const answers = NID_SECTION_ANSWERS[provisionId];
  return !!answers && answers.some((d) => details.includes(d));
}

const NID_GLOSS: Array<[RegExp, string]> = [
  [/\b(?:nid|nidw|voter\s*id|smart\s*card)\b/i, 'nid national identity এনআইডি'],
  [/\b(?:songshodh|shongshodh|sangshodh)\w*|\b(?:vul|bhul|thik)\b/i, 'correction সংশোধন'],
  [/\b(?:hariye|harano|nosto|lost|damaged|reissue|reprint)\w*\b|হারিয়ে|হারিয়ে|হারানো|নষ্ট|রিইস্যু/i, 'lost damaged reissue হারানো নষ্ট পুনঃমুদ্রণ'],
];

/** English/Bangla gloss for Banglish NID questions so procedure titles match cleanly. */
export function nidGloss(text: string): string {
  if (!isNidQuery(text)) return '';
  const nfc = text.normalize('NFC');
  return NID_GLOSS.filter(([re]) => re.test(nfc))
    .map(([, w]) => w)
    .join(' ');
}

/**
 * Wave 1.4: practical details of an e-Passport / DIP question (fees/delivery, documents/reissue,
 * helpline/GRS). Official DIP notices (act_dip_official_notices) answer those; Passport Order 1973
 * answers statutory refusal, impounding, appeal, and offence questions.
 */
const PASSPORT_DETAIL: Record<string, string> = {
  'e-Passport fee or delivery timeline': 'fee',
  'e-Passport application documents or reissue': 'documents',
  'e-Passport helpline or grievance redress': 'helpline',
};

const PASSPORT_NOTICE_ANSWERS: Record<string, string[]> = {
  'passport-dip-fee-schedule': ['fee', 'documents'],
  'passport-dip-citizens-charter': ['documents'],
  'passport-dip-helpline-grs': ['helpline'],
};

const PASSPORT_SECTION_ANSWERS: Record<string, string[]> = {
  'passport-5': ['documents'],
};

/** The practical e-Passport / DIP details the query asks about (empty when none). */
export function passportDetails(text: string): string[] {
  return applicable(text)
    .map((r) => PASSPORT_DETAIL[r.concept])
    .filter((d): d is string => Boolean(d));
}

/** Whether the official DIP notice `provisionId` answers one of `details` (from passportDetails). */
export function passportNoticeAnswersDetails(provisionId: string, details: string[]): boolean {
  const answers = PASSPORT_NOTICE_ANSWERS[provisionId];
  return !!answers && answers.some((d) => details.includes(d));
}

/** Whether a Passport Order 1973 article directly answers one of `details`. */
export function passportSectionAnswersDetails(provisionId: string, details: string[]): boolean {
  const answers = PASSPORT_SECTION_ANSWERS[provisionId];
  return !!answers && answers.some((d) => details.includes(d));
}

const PASSPORT_GLOSS: Array<[RegExp, string]> = [
  [/\b(?:e-?passports?|passports?|dip)\b|ই-?পাসপোর্ট|পাসপোর্ট/i, 'epassport passport application ই-পাসপোর্ট আবেদন'],
  [/\b(?:re-?issue|renew\w*|hariye|harano|lost)\b|রি-?ইস্যু|রিনিউ|নবায়ন|হারানো|হারিয়ে/i, 're-issue রি-ইস্যু'],
];

/** English/Bangla gloss for Banglish e-Passport questions so procedure titles match cleanly. */
export function passportGloss(text: string): string {
  if (!isPassportQuery(text)) return '';
  const nfc = text.normalize('NFC');
  return PASSPORT_GLOSS.filter(([re]) => re.test(nfc))
    .map(([, w]) => w)
    .join(' ');
}

const EDUCATION_BOARD_GLOSS: Array<[RegExp, string]> = [
  [/\b(?:jsc|jdc|ssc|hsc|bise|board|mark\s*sheet|admit\s*card)\b|জেএসসি|এসএসসি|এইচএসসি|বোর্ড|মার্কশিট/i, 'education board certificate শিক্ষা বোর্ড সনদ'],
  [/\b(?:songshodh|shongshodh|sangshodh|vul|bhul|thik|correct\w*|wrong|mistake|misspel\w*|name|father|mother|dob)\b|সংশোধন|ভুল|বানান|নাম|জন্মতারিখ/i, 'correction name date birth সংশোধন নাম জন্মতারিখ'],
];

/** English/Bangla gloss for Banglish Education Board questions so procedure titles match cleanly. */
export function educationBoardGloss(text: string): string {
  if (!isEducationBoardQuery(text)) return '';
  const nfc = text.normalize('NFC');
  return EDUCATION_BOARD_GLOSS.filter(([re]) => re.test(nfc))
    .map(([, w]) => w)
    .join(' ');
}

/** English/Bangla gloss for a cross-document mismatch question so the Wave 1.6 procedure title matches cleanly. */
export function crossDocumentGloss(text: string): string {
  if (!isCrossDocumentMismatch(text)) return '';
  return 'mismatch document correct first অমিল কাগজ আগে সংশোধন name date birth নাম জন্মতারিখ';
}

/** For tests and review: which concepts a query triggers. */
export function lexiconConcepts(text: string): string[] {
  return applicable(text).map((r) => r.concept);
}

/** The citizen names a husband, wife or in-law (or dowry): violence is then a family-law matter first. */
export function isFamilyAttacker(text: string): boolean {
  return FAMILY_ATTACKER.test(text);
}
