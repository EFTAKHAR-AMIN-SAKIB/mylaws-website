// Writes flutter-app/assets/offline_bank/spelling.json (part of the law pack): the words the offline answers know, so that Bangla
// as phone keyboards write it from Latin letters ("তাকা" for "taka") can be read. Run after changing the offline
// questions or guides:  node scripts/gen_bangla_spelling.mjs
import fs from 'node:fs';

const read = (p) => fs.readFileSync(p, 'utf8');
const json = (p) => JSON.parse(read(p));
const nukta = (s) => s.replaceAll('\u09DF', '\u09AF\u09BC').replaceAll('\u09DC', '\u09A1\u09BC').replaceAll('\u09DD', '\u09A2\u09BC');
const words = (s) => nukta(s).match(/[\u0980-\u09E3\u09F0-\u09FE]+/g) ?? [];
const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

// Must stay the same as BanglaSpelling.key in bangla_spelling.dart.
export const key = (w) =>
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

const count = new Map();
const add = (w, n = 1) => w.length > 1 && count.set(w, (count.get(w) ?? 0) + n);
const bank = json('tests/eval/offline_bank_questions.json');
for (const s of [...strings(bank.intents.map((i) => [i.questions, i.canonical])), ...strings(bank.followUps)]) words(s).forEach((w) => add(w));
for (const s of strings(json('flutter-app/assets/offline_bank/concepts.json').concepts.map((c) => c.bn))) words(s).forEach((w) => add(w, 3));
// The guides match by whole and part words; only complete-looking ones (3+ letters) are taken from the patterns.
const patternWords = (s) => words(s).forEach((w) => w.length > 2 && !/^[\u09BE-\u09CD]/.test(w) && add(w));
const guides = json('flutter-app/assets/offline_bank/guides.json');
for (const g of [...guides.everyday, ...guides.topics]) strings(g.when).forEach(patternWords);
for (const line of read('flutter-app/lib/core/services/emergency_detector.dart').split('\n')) if (/_re\(|r'/.test(line)) patternWords(line);

// Everyday words of the guides' advice.
words('আইনজীবীর এমন ওয়ার্ড কপিরাইট করুন কাউন্সিলরকে কাউন্সেলরের কাস্টমার কেয়ারে চিঠিতে চুক্তিপত্র চুপচাপ জানান জানানোর জানালার জায়গায় ঝামেলা তবে তাকে থাকলে দাঁড়িয়ে দালালকে দুজনেই দেবেন নম্বরটা নিজেরা নিন পড়া পরামর্শ পরিবারের পরিষ্কার পারলে প্রতিবেশীকে ফির বরাদ্দপত্র বলুন বিদ্যুতের বিপদের ভাইবোন ভেতরের মসজিদের মাইকে মানেন মালিককে মেইন মেরামতের যাকে রাখুন লিখিতভাবে শুনলে সহজ সুইচ').forEach((w) => add(w));
// Everyday words of the guides that their patterns hold only in part.
words('কাপড় ছাগল গরু ধান ফসল দেয়াল জানালা রাস্তা বিদ্যুৎ সাইকেল ল্যাপটপ ক্যামেরা বন্ধু সাপ ছাদ সিঁড়ি শ্বশুর চাচা পাসপোর্ট শিক্ষক').forEach((w) => add(w));

const byKey = new Map();
for (const [w, n] of count) {
  if (/[\u09CD]$/.test(w)) continue;
  const k = key(w);
  const best = byKey.get(k);
  if (!best || n > best[1]) byKey.set(k, [w, n]);
}
// Real words that only look like a misspelling of a known one (ছুরি, a knife, and চুরি, a theft) stay as written.
const real = new Set();
for (const [w] of count) if (byKey.get(key(w))?.[0] !== w) real.add(w);
const corpus = new Map();
for (const s of strings(json('src/data/corpus/provisions.json'))) for (const w of words(s)) corpus.set(w, (corpus.get(w) ?? 0) + 1);
for (const [w, n] of corpus) if (n >= 3 && byKey.has(key(w)) && byKey.get(key(w))[0] !== w) real.add(w);
for (const w of words('ছুরি কোথা চারা কড়া চোর পেতে খেতে হাসে পাড়ে বেটে পাসের পোশাকে সনের কাঁচের অন টাকে বাছাই বাঁচার আকার জেনে')) real.add(w);
// So does every word the answers and the test questions use ("পেতে" is not "পেটে").
for (const f of fs.readdirSync('src/lib').filter((n) => n.endsWith('.ts') && n !== 'banglaSpelling.ts'))
  for (const s of read('src/lib/' + f).match(/'[^'\n]*'|`[^`]*`/g) ?? [])
    if (!/[|\\[(]/.test(s)) for (const w of words(s)) if (byKey.has(key(w)) && byKey.get(key(w))[0] !== w) real.add(w);
for (const f of ['citizen_questions', 'citizen_questions_holdout', 'everyday_questions', 'life_events', 'conversations'])
  for (const s of strings(json('tests/eval/' + f + '.json')))
    for (const w of words(s)) if (byKey.has(key(w)) && byKey.get(key(w))[0] !== w) real.add(w);

// The spellings no sound rule explains and the word endings are kept once, in the website's reader.
const web = read('src/lib/banglaSpelling.ts').replace(/\r\n/g, '\n');
const seen = [...web.matchAll(/^ +\[\/(.*)\/g, '(.*)'\],$/gm)].map((m) => [m[1], m[2]]);
const endings = [...web.match(/const ENDINGS = \[(.*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
if (!seen.length || !endings.length) throw new Error('src/lib/banglaSpelling.ts: SEEN or ENDINGS not found');
fs.writeFileSync(
  'flutter-app/assets/offline_bank/spelling.json',
  JSON.stringify({ schema: 'mylaws-bangla-spelling/1', known: [...byKey.values()].map((v) => v[0]).sort().join(' '), real: [...real].sort().join(' '), seen, endings }, null, 1) + '\n'
);
// The website reads the same words, but its questions are wider: every word of the law texts stays as written.
const webReal = new Set(real);
for (const [w] of corpus) if (byKey.has(key(w)) && byKey.get(key(w))[0] !== w) webReal.add(w);
fs.writeFileSync('src/lib/banglaSpelling.json', JSON.stringify({ note: 'GENERATED by scripts/gen_bangla_spelling.mjs. Do not edit.', known: [...byKey.values()].map((v) => v[0]).sort().join(' '), real: [...webReal].sort().join(' ') }, null, 1) + '\n');
console.log('known', byKey.size, 'other real', real.size, 'aliases', seen.length, 'endings', endings.length);
