import words from './banglaSpelling.json';

/**
 * Reads Bangla the way phone keyboards write it from Latin letters: "taka" comes out as তাকা, "joutuk" as জউতুক,
 * "bariwala" as বারিওয়ালা. The result is only for finding the law and the right template: the model, the saved
 * question and the screen keep the citizen's own words. The app has the same reader for its offline answers
 * (flutter-app/lib/core/services/bangla_spelling.dart).
 */
const nukta = (s: string) => s.replaceAll('\u09DF', '\u09AF\u09BC').replaceAll('\u09DC', '\u09A1\u09BC').replaceAll('\u09DD', '\u09A2\u09BC');

/** One key for spellings that sound alike; the same as key() in scripts/gen_bangla_spelling.mjs. */
const key = (w: string) =>
  nukta(w)
    .replace(/[\u0981\u0983\u200c\u200d]/g, '')
    .replace(/[\u09A1\u09A2]\u09BC/g, 'র')
    .replace(/\u09AF\u09BC/g, 'Y')
    .replace(/ক্ষ/g, 'খ')
    .replace(/\u09CD\u09AF/g, '')
    .replace(/(.)\u09CD\1/g, '$1')
    .replace(/ৃ/g, '্রি')
    .replace(/[োৌ]/g, '')
    .replace(/[ট]/g, 'ত').replace(/ঠ/g, 'থ').replace(/ড/g, 'দ').replace(/ঢ/g, 'ধ')
    .replace(/ণ/g, 'ন').replace(/[শষ]/g, 'স').replace(/ৎ/g, 'ত').replace(/য/g, 'জ').replace(/ছ/g, 'চ')
    .replace(/ী/g, 'ি').replace(/ূ/g, 'ু');

const KNOWN = new Map(words.known.split(' ').map((w) => [key(w), w]));
const REAL = new Set([...words.known.split(' '), ...words.real.split(' ')]);

/** Spellings no sound rule explains, seen from a real phone keyboard. */
const SEEN: Array<[RegExp, string]> = (
  [
    [/বা[রড]়?ি ?(?:ওয়ালা|ওলা|অলা)/g, 'বাড়িওয়ালা'],
    [/(?<![\u0980-\u09FF])[বভ]ি?কা[শস](?=\s|$|[েএ])/g, 'বিকাশ'],
    [/ফা?ে?চে?বু+ক/g, 'ফেসবুক'],
    [/ফেসবুক ই[দড]ি?(?=\s|$)/g, 'ফেসবুক আইডি'],
    [/মবা?িল(?:ে)?(?=\s|$)/g, 'মোবাইল'],
    [/মবাইল/g, 'মোবাইল'],
    [/(মোবাইল|ফোন|বাইক|সাইকেল|ল্যাপটপ|টাকা|বাসায়|ঘরে|দোকানে) ছুরি (?=হ|কর)/g, '$1 চুরি '],
    [/সামি(?:তি|ত্য)/g, 'সমিতি'],
    [/মাসজিদ/g, 'মসজিদ'],
    [/দরজি/g, 'দর্জি'],
    [/সা[পফ] এ(?=\s)/g, 'সাপে'],
    [/বের ?(?:ো|অ)?চ্ছে/g, 'বের হচ্ছে'],
    [/(?<![\u0980-\u09FF])[জয]উতুক/g, 'যৌতুক'],
    [/(?<![\u0980-\u09FF])[শস][শস]ুর/g, 'শ্বশুর'],
    [/ভেং+ে/g, 'ভেঙে'],
    [/(?<![\u0980-\u09FF])ল[োও]?য়ান/g, 'লোন'],
    [/পাস+্?স?প[োর]*্?র?[তট](?![\u0980-\u09FF])/g, 'পাসপোর্ট'],
    [/তেয়াছের|টিচার/g, 'শিক্ষক'],
    [/ব্লাচকমাইল/g, 'ব্ল্যাকমেইল'],
    [/চম্পান্য/g, 'কোম্পানি'],
    [/(?<![\u0980-\u09FF])রায়াতে/g, 'রাতে'],
    [/(?<![\u0980-\u09FF])রাস্তে/g, 'রাস্তায়'],
  ] as Array<[RegExp, string]>
).map(([re, to]) => [new RegExp(nukta(re.source), 'g'), nukta(to)]);

const ENDINGS = ['গুলো', 'দের', 'টাকে', 'টার', 'টা', 'টি', 'ের', 'কে', 'তে', 'র', 'ে', 'ও', 'ই'].map(nukta);
const WORD = /[\u0980-\u09E3\u09F0-\u09FE]+/g;

const aliases = (s: string) => SEEN.reduce((t, [re, to]) => t.replace(re, to), s);

function one(w: string): string {
  if (REAL.has(w)) return w;
  const whole = KNOWN.get(key(w));
  if (whole) return whole;
  for (const e of ENDINGS) {
    if (w.length - e.length < 3 || !w.endsWith(e)) continue;
    const stem = w.slice(0, -e.length);
    if (REAL.has(stem)) return w;
    const known = KNOWN.get(key(stem));
    if (known) return known + e;
  }
  return w;
}

/** The text with keyboard spellings read as the words they stand for; correctly written text comes back unchanged. */
export function readBanglaSpelling(text: string): string {
  const s = nukta(text);
  if (!s.match(WORD)) return text;
  const read = aliases(aliases(s).replace(WORD, one));
  return read === s ? text : read;
}
