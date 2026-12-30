/**
 * Lightweight text helpers that are safe to import from client components.
 * (Do NOT import the legal corpus here: anything this file imports ships to every browser.)
 */

/**
 * Intelligent Language Detector:
 * Identifies whether input is in Bengali (native script or Banglish) or English.
 */
export function detectInputLanguage(text: string, fallbackLang: 'en' | 'bn' = 'en'): 'en' | 'bn' {
  const trimmed = text.trim();
  if (!trimmed) return fallbackLang;

  // 1. Any Bengali Unicode script character -> always 'bn'
  if (/[\u0980-\u09FF]/.test(trimmed)) {
    return 'bn';
  }

  // 2. Latin script: count Banglish words against English words. Words both languages write the same
  //    way in Latin letters (police, salary, bike, court, GD…) count for neither, so
  //    "malik 3 mash er salary dey nai" is Banglish, while "my salary is unpaid" is English.
  const tokens = trimmed.toLowerCase().match(/[a-z']+/g) || [];
  let bn = 0;
  let en = 0;
  for (const tok of tokens) {
    if (BANGLISH_WORDS.has(tok)) bn++;
    else if (ENGLISH_WORDS.has(tok)) en++;
    else if (BANGLISH_VERB_ENDING.test(tok)) bn++;
  }
  if (bn > 0 && bn >= en) return 'bn';
  if (en > 0) return 'en';
  return fallbackLang;
}

/** Bangla verb endings no English word has: "diyeche", "dicche", "marchhe", "korechilo". */
const BANGLISH_VERB_ENDING = /[a-z]{2,}(?:echh?e|echh?i|cchh?e|cchh?i|cchh?en|chh?ilo|iye)$/;

/** Common Banglish words (Bangla written in Latin letters), including grammar words and spelling variants. */
const BANGLISH_WORDS: ReadonlySet<string> = new Set(
  (
    'ami amr amar amake amra amader apni apnr apnar apnake tumi tomar tomake se tar take uni unar tini tader ora oder ' +
    'ki keno kno kothay kothai kivabe kibhabe kemne kemon koto kobe kokhon kar kake kon konta ' +
    'na nai nei naki hya ha hae ji jee accha acha thik ache achhe chilo chhilo thakbe thake hobe hoy hoye hoyeche hoise hocche hoccha holo ' +
    'kori korbo korechi koreche korse korsi korte kore korlo korche korchhe kortese korben koren korun ' +
    'dey dei dise dilo dicche dichhe deyni deynai dey nai dite diben din debe nibo nise nilo nicche niye niyeche ' +
    'bole bolse bolche bolchhe bollo bolte bolben bujhlam bujhini bujhi bujhte jani jante janben janai ' +
    'jabo jai jay jete gese geche gelo gechhe ashe asche aschhe ashlo eshe ' +
    ' marse marche marlo maira dhore dhorse dhoreche dhorlo niye nie ' +
    'er ke te theke jonno jnno sathe shathe moddhe pore por kache diye dhore hote porjonto ' +
    'ekhon ekhn ajke aj kal kalke gotokal gotokaal raat sokal bikel ' +
    'kintu tobe tahole tahle jodi jdi abar ar o ba athoba karon jeno ' +
    'onek khub boro choto kichu kono sob shob ekta ekti duita dui pach ' +
    'mash maas mas bochor bochhor din shopta saptah ghonta ' +
    'malik maalik bhai vai apa apu bon ma baba abba amma bou jamai shoshur sasur shami swami stri chele meye shontan pola maiya ' +
    'bari basha basa jomi jomin jaiga jayga dokan gari taka poisha hajar lakh beton mojuri chakri kaj ' +
    'thana mamla mamala kagoj kagojpotro proman shasti saja bichar adalot ukil durniti churi chori cori curi chintai ' +
    'lagbe lage lagse lagche dorkar proyojon parbo pari parben paren chai chacchi chaichi ' +
    ' korben bolen bolun janaben ' +
    'protibeshi protibeshir pasher babar mayer meyer cheler bhaier swamir strir humki voy vul bhul kukur kamor khabar khabare ovijog abedon songshodhon nibondhon jonmo mrittu sompotti nirjaton bhara vara jore bajay basay barite oshlil ghush ferot hariye hoyrani felbe chay dokandar dokane beshi rakhse vejal mishay pathay dekhay lok pacchi pachchi tottho odhikar dolil namjari jamin talak biye biyer'
  )
    .split(/\s+/)
    .filter((w) => /^[a-z]+$/.test(w))
);

/** Common English words that are not also everyday Banglish. */
const ENGLISH_WORDS: ReadonlySet<string> = new Set(
  (
    'the a an is are was were be been am do does did have has had not no yes and or but if then than so because ' +
    'what how why who whom when where which can could will would should shall may might must ' +
    'i me my mine you your yours he him his she her it its we us our they them their this that these those ' +
    'of in on at to for from with without by about into over under after before during until ' +
    'provide offer service services hello hi hey good morning evening thanks thank ' +
    'stolen steal stole loss lost theft thief wages employer employee boss landlord tenant neighbour neighbor husband wife ' +
    'rights law laws constitution legal action notice contract money pay paid unpaid penalty jail ' +
    'want need get got give gave take took tell told know say said go went come came file report refuse refused ' +
    'months month years year days day weeks week hit beat threat threatened harass harassed divorce land house rent deposit ' +
    'please help'
  ).split(/\s+/)
);

/**
 * Converts English numeral digits to Bengali numerals (e.g. 30 -> ৩০)
 */
export function toBanglaNum(n: number | string): string {
  const s = n.toString();
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return s.replace(/\d/g, (d) => bnDigits[parseInt(d, 10)]);
}

/**
 * Converts Bengali numeral digits to clean, standard numerals (e.g. ৩০ -> 30, ১,০০০ -> 1,000)
 * Eliminates confusion where Bengali ১ looks like English 9, ৪ looks like 8, ৭ looks like 9/1, etc.
 */
export function toEnglishNum(text: string | null | undefined): string {
  if (!text) return '';
  return text.replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6));
}


/**
 * Digits for display: Bangla text keeps ASCII digits (123) by default, which read unambiguously on
 * every phone font; a citizen can choose Bangla digits (১২৩) in the header. English text always uses 123.
 */
export function formatDigits(text: string | null | undefined, lang: 'bn' | 'en', numerals: 'latin' | 'bangla'): string {
  const latin = toEnglishNum(text);
  return lang === 'bn' && numerals === 'bangla' ? toBanglaNum(latin) : latin;
}

const LAW_LABEL = /^\s*(?:\*\*)?\s*(?:আইনের মতে|আইন অনুসারে|what the law says)\s*(?:\*\*)?\s*[:ঃ]\s*(?:\*\*)?\s*/i;

/** The answer stands under the heading "আইনের মতে:". A model sometimes opens its text with the same words: they go. */
export const withoutLawLabel = (text: string): string => text.replace(LAW_LABEL, '');
