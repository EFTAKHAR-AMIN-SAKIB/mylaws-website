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

  // 2. Strong Banglish tokens -> 'bn'
  const banglishSignals = /\b(ami|amr|amar|amake|apni|apnr|apnar|tumi|tomar|kori|cori|churi|curi|hoise|hoyeche|korbo|koreche|korte|bujhlam|bujhini|kintu|lagbe|jabo|thana|mamla|beton|dokan|bari|basha|shami|shontan|taka|hajar|koto|somoy|din|kagoj|proman|shasti)\b/i;
  if (banglishSignals.test(trimmed)) {
    return 'bn';
  }

  // 3. Clear English words -> 'en'
  const englishSignals = /\b(what|how|why|who|when|where|which|can|could|will|would|should|you|your|me|my|i|we|us|provide|offer|help|service|services|hello|hi|hey|good|morning|evening|stolen|loss|theft|salary|wages|employer|court|police|rights|law|laws|constitution|legal|action|notice|contract|money|pay|paid|unpaid|penalty|jail)\b/i;
  if (englishSignals.test(trimmed)) {
    return 'en';
  }

  return fallbackLang;
}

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
