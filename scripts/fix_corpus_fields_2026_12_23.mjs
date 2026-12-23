/**
 * Corpus field audit (2026-12-23): the fields the explanation audit of the same day left out.
 *
 * 1. bailable / cognizable: kept or changed only where the Act's own procedure section says so (or Schedule II of
 *    the CrPC, for the Negotiable Instruments Act and the birth registration offences, whose values were right).
 * 2. keywords, doesNotApplyWhen, forum: data/corpus_field_fixes_2026_12_23.json holds the corrections by provision
 *    id, with `why` and phrases that must be in the official text. doesNotApplyWhen values that were pasted on a
 *    whole Act and said what the Act does (a "does not apply" line must not) are replaced from
 *    data/corpus_shared_exclusions_2026_12_23.json.
 * 3. Stored text: the garbled coop-52, the passport charter's missing items 5 to 7, and the labour rules, garment
 *    wage gazette and minimum wage entries whose "official text" was a paraphrase. Sources are in
 *    docs/official_sources; the new wording is in data/corpus_text_rewrites_2026_12_23.mjs.
 * 4. The labour inspection department (DIFE) helpline is 16357 on dife.gov.bd and mole.gov.bd, not 16104.
 *
 * Everything changed here is marked auto_checked: a person has to review it before it is verified again.
 * Idempotent. Run: node scripts/fix_corpus_fields_2026_12_23.mjs && node scripts/compile_release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { getSection } from './bdlaws_section.mjs';
import { REWRITES, RULES_URL, GAZETTE_URL, LABOUR } from './data/corpus_text_rewrites_2026_12_23.mjs';

const at = (f) => path.join(process.cwd(), f);
const FILE = at('src/data/corpus/provisions.json');
const ACTS = at('src/data/corpus/acts.json');
const provisions = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const byId = new Map(provisions.map((p) => [p.id, p]));
const before = new Map(provisions.map((p) => [p.id, JSON.stringify(p)]));
const TODAY = '2026-12-23';
const nfc = (s) => s.normalize('NFC');
const flat = (s) => nfc(s).replace(/\s+/g, ' ');
const get = (id) => {
  const p = byId.get(id);
  if (!p) throw new Error(`${id} is not in the corpus`);
  return p;
};
const mustSay = (id, text, phrase) => {
  if (!flat(text).includes(flat(phrase))) throw new Error(`${id}: the official text does not say "${phrase}"`);
};
const setText = (p, text) => {
  if (p.originalText === text) return;
  p.originalText = text;
  p.retrievalDate = TODAY;
};

/* 1. Bail and cognizance. null removes the key: the Act does not settle it. */
const act = (n, s) => `https://bdlaws.minlaw.gov.bd/act-${n}/section-${s}.html`;
const BAIL = [
  { url: act(1133, 43350), says: ['বিচারার্থ গ্রহণীয় (Cognizable)', 'জামিন অযোগ্য (non-bailable)'],
    set: Object.fromEntries([3, 4, 5, 6, 8, 12, 15].map((n) => [`torture-prevention-${n}`, [false, true]])) },
  { url: act(1207, 45743), says: ['আমলযোগ্য, জামিনযোগ্য এবং অ-আপোষযোগ্য'],
    set: { 'child-marriage-5': [true, true], 'child-marriage-8': [true, true], 'child-marriage-11': [true, true] } },
  { url: act(1262, 47969), says: ['সকল অপরাধ আমলযোগ্য (cognizable) হইবে', 'অন্যান্য অপরাধসমূহ জামিনযোগ্য'],
    set: { 'road-62': [true, true], 'road-66': [true, true], 'road-80': [true, true], 'road-98': [false, true], 'road-105': [false, true] } },
  // s.19 makes every offence cognizable; refusing bail depends on conditions, so procedure sections carry no value.
  { url: act(835, 32534), says: ['বিচারার্থ গ্রহণীয় হইবে'],
    set: { 'nari-shishu-14': [null, true], 'nari-shishu-17': [false, true], 'nari-shishu-25a': [null, true], 'nari-shishu-26': [null, null] } },
  { set: { 'epz-labour-6': [null, null] } },
];
for (const { url, says = [], set } of BAIL) {
  if (url) {
    const text = (await getSection(url)).text;
    for (const s of says) mustSay(url, text, s);
  }
  for (const [id, values] of Object.entries(set)) {
    const d = get(id).modelDigest;
    ['bailable', 'cognizable'].forEach((key, i) => {
      if (values[i] === null) delete d[key];
      else d[key] = values[i];
    });
  }
}

/* 2. Keywords, exclusions and forums. */
const fixes = JSON.parse(fs.readFileSync(at('scripts/data/corpus_field_fixes_2026_12_23.json'), 'utf8'));
for (const [id, f] of Object.entries(fixes)) {
  const p = get(id);
  for (const phrase of f.check || []) mustSay(id, p.originalText, phrase);
  for (const [other, phrases] of Object.entries(f.checkIn || {})) for (const s of [phrases].flat()) mustSay(other, get(other).originalText, s);
  const drop = new Set(f.removeKeywords || []);
  p.keywords = [...new Set([...(p.keywords || []), ...(f.addKeywords || [])])].filter((k) => !drop.has(k));
  for (const key of ['doesNotApplyWhen', 'forum']) {
    if (f[key] === undefined) continue;
    if (f[key]) p.modelDigest[key] = f[key];
    else delete p.modelDigest[key];
  }
}
const shared = JSON.parse(fs.readFileSync(at('scripts/data/corpus_shared_exclusions_2026_12_23.json'), 'utf8'));
const FORUMS = [
  // s.11 of the Pornography Control Act: the criminal court, or a court or tribunal the Government names.
  ['act_pornography_2012', 'Cyber Tribunal / Police Station / Cyber Police', 'থানা / ফৌজদারি আদালত, বা সরকার গেজেটে ক্ষমতা দিলে বিশেষ আদালত বা ট্রাইব্যুনাল'],
  ['act_domestic_violence_2010', 'Judicial Magistrate Court / Hotline 109', 'Judicial Magistrate or Metropolitan Magistrate Court / Hotline 109'],
  ['act_family_courts_2023', 'Family Court / Arbitration Council (Union/City Corp)', 'Family Court'],
];
for (const p of provisions) {
  const d = p.modelDigest;
  if (d && shared[p.actId]?.from === d.doesNotApplyWhen) d.doesNotApplyWhen = shared[p.actId].to;
  for (const [actId, from, to] of FORUMS) if (p.actId === actId && d?.forum === from) d.forum = to;
}

/* 3. Stored text. */
const source = (name) => fs.readFileSync(at(`docs/official_sources/${name}`), 'utf8').replace(/\r\n/g, '\n');
const sections = (name) => {
  const out = {};
  for (const part of source(`transcribed/${name}`).split(/^## /m).slice(1)) {
    const end = part.indexOf('\n');
    out[part.slice(0, end).trim()] = part.slice(end + 1).trim();
  }
  return (...keys) => keys.map((k) => {
    if (!out[k]) throw new Error(`${name}: no part "${k}"`);
    return out[k];
  }).join('\n');
};

// bdlaws itself has sub-section (3) pasted into the middle of a word in sub-section (2); the clean (3) follows it.
{
  const p = get('coop-52');
  const m = p.originalText.match(/সন্তু(\(৩\)[^৷]*৷) ষ্ট হইলে/);
  if (m) {
    const rest = p.originalText.replace(m[0], 'সন্তুষ্ট হইলে');
    if (!rest.includes(m[1])) throw new Error('coop-52: the pasted piece is not a copy of sub-section (3)');
    setText(p, rest);
  } else mustSay('coop-52', p.originalText, 'সন্তুষ্ট হইলে');
}

{
  const p = get('passport-dip-citizens-charter');
  const items = sections('dip_citizens_charter_items_5_7.txt')('items');
  if (!p.originalText.includes(items)) {
    if (p.originalText.split('\n৮) দত্তক').length !== 2) throw new Error('passport charter: item 8 not found once');
    setText(p, p.originalText.replace('\n৮) দত্তক', `\n${items}\n৮) দত্তক`));
  }
  const addition = {
    bn: ' সরকারি কর্মীর নির্ভরশীল স্বামী/স্ত্রী বা ১৫ বছরের কম বয়সী সন্তানের জন্য ওয়েবসাইটে প্রদর্শিত মূল NOC, আর অবসরপ্রাপ্ত কর্মীর স্বামী/স্ত্রীর জন্য অবসর আদেশ বা পেনশন বইয়ের ফটোকপি লাগে (মূল কপি দেখাতে হয়)।',
    en: " A government employee's dependent spouse, or child under 15, needs the original NOC shown on the issuing authority's website; a retired employee's spouse needs a photocopy of the retirement order or pension book, with the original shown.",
  };
  for (const lang of ['bn', 'en']) if (!p.plainExplanation[lang].includes(addition[lang])) p.plainExplanation[lang] += addition[lang];
  p.keywords = [...new Set([...p.keywords, 'government employee spouse child passport noc', 'retired government employee spouse passport pension book'])];
}

// The Labour Rules 2015 as gazetted: a rule runs to the next rule's number; page headings go, wrapped lines join.
const ruleLines = source('converted/labour_rules_2015.txt').split('\n');
const BN = '০১২৩৪৫৬৭৮৯';
const bn = (n) => String(n).replace(/\d/g, (x) => BN[x]);
function rule(n) {
  const start = ruleLines.findIndex((l) => l.startsWith(`${bn(n)}। `));
  const end = ruleLines.findIndex((l, i) => i > start && (l.startsWith(`${bn(n + 1)}। `) || nfc(l.trim()).endsWith(nfc(' অধ্যায়'))));
  if (start < 0 || end < 0) throw new Error(`Labour Rules: rule ${n} not found`);
  const out = [];
  for (const raw of ruleLines.slice(start, end)) {
    const line = raw.trim();
    if (!line || /বাংলাদেশ গেজেট, অতিরিক্ত/.test(line)) continue;
    if (!out.length || /^(\([^)]{1,3}\) |টীকা|তবে শর্ত|আরও শর্ত)/.test(line)) out.push(line);
    else out[out.length - 1] += ` ${line}`;
  }
  const text = nfc(out.join('\n')).replace(nfc('সন্তান-সম্ভ্ভাবার'), nfc('সন্তান-সম্ভবার'));
  if (/[€�]/.test(text)) throw new Error(`Labour Rules: rule ${n} has unconverted letters`);
  return text;
}
const amend = sections('labour_rules_amendment_2022.txt');
const swap = (n, text, from, to) => {
  from = nfc(from);
  if (text.split(from).length !== 2) throw new Error(`Labour Rules ${n}: "${from}" not found once`);
  return text.replace(from, () => to);
};
// Text added or changed by S.R.O. 284-Law/2022 stands in [ ], as bdlaws prints amendments.
const rules = {
  25: () => swap(25, rule(25), 'পরিদর্শকের নিকট প্রেরণ করিতে হইবে।', `[${amend('25-1')}]।`),
  27: () => `${swap(27, rule(27), 'ছাঁটাইয়ের নোটিস।—', 'ছাঁটাইয়ের নোটিস।—[(১)] ')}\n[${amend('27-2')}]`,
  29: () => {
    const text = swap(29, rule(29), 'নির্দেশ প্রদান করিবেন।', `নির্দেশ প্রদান করিবেন;\n[${amend('29-1-ga')}]`);
    return swap(29, text, 'প্রতিনিধি হিসাবে মনোনয়ন করিতে পারিবে।', `প্রতিনিধি হিসাবে মনোনয়ন করিতে পারিবে:\n[${amend('29-7')}]`);
  },
  38: () => `${rule(38)}\n[${amend('38-proviso')}]\n[${amend('38ka')}]`,
  39: () => `${rule(39)}\n[${amend('39ka')}]`,
  110: () => `${rule(110)}\n[${amend('110-5')}]`,
};
const gazette = sections('rmg_minimum_wage_2023.txt');
const pay = (k) => gazette(k).split(' পদবিন্যাস:')[0];
const labour = async (n) => (await getSection(LABOUR(n))).text;
const definition = (await labour(29070)).match(/\(১০\) ‘‘গ্রাচুইটি’’[^\]]*\]/);
if (!definition) throw new Error('Labour Act s.2(10) not found');

const TEXT = {
  'labour-rules-2015-overtime': rule(102),
  'labour-rules-2015-inquiry': rules[29](),
  'labour-rules-2015-maternity': `${rules[38]()}\n\n${rules[39]()}`,
  'labour-rules-2015-layoff-calc': `${rules[25]()}\n\n${rule(26)}\n\n${rules[27]()}`,
  'labour-rules-2015-festival-work': rules[110](),
  'labour-rules-2015-gratuity': `২। ${definition[0]}`,
  'general-minimum-wage-enforcement': `${await labour(29425)}\n\n${await labour(30086)}`,
  'rmg-wage-2023-structure': gazette('preamble', 'ka', 'ka-4', 'cond-1', 'cond-8', 'cond-10', 'effect'),
  'rmg-wage-2023-grades': gazette('ka', 'ka-1', 'ka-2', 'ka-3', 'ka-4', 'kha', 'cond-3'),
  'rmg-wage-2023-increment': gazette('cond-3', 'cond-14'),
  'rmg-wage-2023-apprentice': gazette('ka', 'apprentice'),
  'rmg-wage-2023-overtime-rate': [gazette('ka'), ...['ka-1', 'ka-2', 'ka-3', 'ka-4'].map(pay), gazette('cond-15', 'cond-16'),
    `\nবাংলাদেশ শ্রম বিধিমালা, ২০১৫:\n${rule(102).split('\n(২)')[0]}`].join('\n'),
};
for (const [id, text] of Object.entries(TEXT)) setText(get(id), text);
for (const [id, r] of Object.entries(REWRITES)) {
  const p = get(id);
  if (!TEXT[id]) throw new Error(`${id}: no official text`);
  for (const phrase of r.check) mustSay(id, p.originalText, phrase);
  for (const [other, phrase] of Object.entries(r.checkIn || {})) mustSay(other, get(other).originalText, phrase);
  if (r.actId) p.actId = r.actId;
  if (r.effectiveDate) p.effectiveDate = r.effectiveDate;
  p.sectionNumber = r.sectionNumber;
  p.sourceUrl = r.sourceUrl;
  p.title = r.title;
  p.plainExplanation = { bn: r.bn, en: r.en };
  p.caution = { bn: r.cautionBn, en: r.cautionEn };
  p.keywords = r.keywords;
  p.relatedProvisions = r.related;
  const d = p.modelDigest;
  Object.assign(d, { coreRuleBn: r.digestBn, coreRuleEn: r.digestEn, forum: r.forum, doesNotApplyWhen: r.dna });
  if (r.deadline !== undefined) {
    if (r.deadline) d.deadline = r.deadline;
    else delete d.deadline;
  }
}
// What the rules entries used to claim belongs to these sections of the Act.
const MOVE = {
  'labour-24': ['খোরাকী ভাতা', ['khoraki bhata', 'subsistence allowance suspension', 'charge sheet 7 days']],
  'labour-16': ['লে-অফ', ['lay off calculation', 'le off khotipuron hishab', 'layoff compensation formula']],
  'labour-20': ['ছাঁটাই', ['chatai hishab', 'retrenchment calculation']],
  'labour-47': ['তিন কর্ম দিবসের মধ্যে', ['maternity benefit payment 3 working days', 'maternity benefit installments']],
};
for (const [id, [phrase, words]] of Object.entries(MOVE)) {
  const p = get(id);
  mustSay(id, p.originalText, phrase);
  p.keywords = [...new Set([...p.keywords, ...words])];
}

/* 4. DIFE helpline. */
const phone = (v) => {
  if (typeof v === 'string') return v.replace(/16104/g, '16357').replace(/১৬১০৪/g, '১৬৩৫৭');
  if (Array.isArray(v)) return [...new Set(v.map(phone))];
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, phone(x)]));
  return v;
};
for (const p of provisions) for (const key of ['modelDigest', 'keywords', 'caution', 'plainExplanation']) if (p[key]) p[key] = phone(p[key]);

/* Limits, status and saving. */
let changed = 0;
for (const p of provisions) {
  for (const k of ['coreRuleBn', 'coreRuleEn']) {
    if ((p.modelDigest?.[k] || '').length > 400) throw new Error(`${p.id}: ${k} is ${p.modelDigest[k].length} characters`);
  }
  if (JSON.stringify(p) === before.get(p.id)) continue;
  p.reviewStatus = 'auto_checked';
  changed += 1;
}
fs.writeFileSync(FILE, `${JSON.stringify(provisions, null, 2)}\n`);

const acts = JSON.parse(fs.readFileSync(ACTS, 'utf8'));
const labourRules = acts.find((a) => a.id === 'act_labour_rules_2015');
labourRules.officialUrl = RULES_URL;
labourRules.notes = {
  en: 'Rules made under section 351 of the Labour Act 2006, amended by S.R.O. No. 284-Law/2022. In the corpus: overtime rate (rule 102), misconduct inquiry (rule 29), maternity benefit calculation (rules 38-39A), lay-off and retrenchment notices (rules 25-27) and festival holidays (rule 110).',
  bn: 'শ্রম আইন, ২০০৬ এর ধারা ৩৫১ অনুযায়ী করা বিধিমালা; এস.আর.ও. ২৮৪-আইন/২০২২ দ্বারা সংশোধিত। এখানে আছে ওভারটাইমের হার (বিধি ১০২), অসদাচরণের তদন্ত (বিধি ২৯), প্রসূতি কল্যাণ সুবিধার হিসাব (বিধি ৩৮-৩৯ক), লে-অফ ও ছাঁটাইয়ের নোটিশ (বিধি ২৫-২৭) এবং উৎসব ছুটি (বিধি ১১০)।',
};
const wages = acts.find((a) => a.id === 'act_minimum_wage_rmg_2023');
wages.actNumber = 'Notification No. 40.00.0000.016.32.021.13.30 (Bangladesh Gazette, 20 December 2023)';
wages.officialUrl = GAZETTE_URL;
wages.notes = {
  en: 'Labour ministry notification under section 140 of the Labour Act: four wage grades for garment workers from Tk 12,500 (Grade 4) to Tk 15,035 (Grade 1), separate staff grades, apprentice pay of Tk 9,875 and a 5% yearly rise on basic wage, in force from 1 December 2023.',
  bn: 'শ্রম আইনের ধারা ১৪০ অনুযায়ী শ্রম মন্ত্রণালয়ের প্রজ্ঞাপন: পোশাক শ্রমিকের চারটি গ্রেডে মজুরি ১২,৫০০ টাকা (গ্রেড-৪) থেকে ১৫,০৩৫ টাকা (গ্রেড-১), কর্মচারীদের আলাদা গ্রেড, শিক্ষানবিশের ৯,৮৭৫ টাকা এবং মূল মজুরিতে বছরে ৫% বৃদ্ধি; ১ ডিসেম্বর ২০২৩ থেকে কার্যকর।',
};
fs.writeFileSync(ACTS, `${JSON.stringify(acts, null, 2)}\n`);
console.log(`Changed ${changed} provisions (${Object.keys(fixes).length} field corrections, ${Object.keys(TEXT).length + 2} stored texts).`);
