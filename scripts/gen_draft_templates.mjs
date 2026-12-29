#!/usr/bin/env node
/**
 * Draft templates: src/data/drafts/templates.json is the one source. This script
 *   1. validates it (shape, fields, options, and that every legalBasis id is a provision in the app corpus),
 *   2. writes it into the Flutter app as a Dart constant (flutter-app/lib/domain/drafts/draft_templates.g.dart), the
 *      templates the app uses until a law pack brings newer ones (drafts/templates.json in the pack),
 *   3. writes flutter-app/test/fixtures/draft_templates_golden.json: the drafts the website's engine renders for a set
 *      of inputs. The website test (tests/draft_templates.test.ts) and the app test
 *      (flutter-app/test/draft_template_engine_test.dart) both check their engine against it, so the two can't drift.
 *
 *   node scripts/gen_draft_templates.mjs          write all three
 *   node scripts/gen_draft_templates.mjs --check  fail if a generated file is out of date (CI)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTemplate, validateCatalog, templateFields } from '../src/lib/draftTemplateEngine.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src', 'data', 'drafts', 'templates.json');
const dartOut = path.join(root, 'flutter-app', 'lib', 'domain', 'drafts', 'draft_templates.g.dart');
const goldenOut = path.join(root, 'flutter-app', 'test', 'fixtures', 'draft_templates_golden.json');
const provisionsPath = path.join(root, 'flutter-app', 'assets', 'corpus', 'provisions.json');

export function corpusProvisionIds() {
  const raw = JSON.parse(fs.readFileSync(provisionsPath, 'utf8'));
  const list = Array.isArray(raw) ? raw : raw.provisions;
  return new Set(list.map((p) => p.id));
}

/** Inputs the golden file covers: each template empty, filled, and each choice option at least once. */
export function goldenCases(catalog) {
  const cases = [];
  for (const t of catalog.templates) {
    const fields = templateFields(catalog, t.id);
    cases.push({ template: t.id, values: {} });
    const full = {};
    for (const f of fields) {
      if (f.kind === 'choice') full[f.key] = f.options[0].id;
      else if (f.kind === 'multichoice') full[f.key] = f.options.slice(0, 2).map((o) => o.id).join(',');
      else if (f.key === 'amount' || f.key === 'valuation') full[f.key] = '৫০,০০০';
      else if (f.key === 'date' || f.key === 'arrestDate') full[f.key] = '১২ মার্চ ২০২৬';
      else full[f.key] = `${f.key} মান`;
    }
    cases.push({ template: t.id, values: full });
    for (const f of fields.filter((x) => x.kind === 'choice' || x.kind === 'multichoice')) {
      for (const o of f.options.slice(1)) cases.push({ template: t.id, values: { ...full, [f.key]: o.id } });
      if (f.kind === 'multichoice') cases.push({ template: t.id, values: { ...full, [f.key]: f.options.map((o) => o.id).join(',') } });
      cases.push({ template: t.id, values: { ...full, [f.key]: '' } });
      cases.push({ template: t.id, values: { ...full, [f.key]: 'unknownOption' } });
    }
  }
  // Edge cases of the language itself.
  cases.push({ template: 'cheque_dishonour', values: { amount: '৫০০০ টাকা', name: '  রহিম  ', chequeDetails: 'পুরনো আইডি', bankMemoDate: '১ মার্চ' } });
  cases.push({ template: 'gd', values: { date: 'গত ৫ মে', name: '[আবেদনকারীর নাম লিখুন]', contact: '' } });
  cases.push({ template: 'possession_recovery', values: { date: 'গত ৫ মে' } });
  // GD v3.2.0: every category with optional fields empty vs filled.
  cases.push({ template: 'gd', values: { gdKind: 'lost_mobile', name: 'রহিম উদ্দিন', fatherOrHusbandName: 'করিম উদ্দিন', contact: '01712345678', address: 'মিরপুর-১০, ঢাকা', phoneBrandModel: 'Samsung Galaxy A54', phoneImei1: '356938035643809', place: 'মিরপুর-১০ গোলচত্বর', date: '১৫ অক্টোবর ২০২৬', chronology: 'ফোনটি অসাবধানতাবশত হারিয়ে যায়।', recipient: 'ভারপ্রাপ্ত কর্মকর্তা (OC), মিরপুর থানা, ঢাকা', applicationDate: '১৬ অক্টোবর ২০২৬' } });
  cases.push({ template: 'gd', values: { gdKind: 'lost_mobile', name: 'রহিম উদ্দিন', fatherOrHusbandName: 'করিম উদ্দিন', motherName: 'আমেনা বেগম', nidNumber: '1234567890', contact: '01712345678', address: 'মিরপুর-১০, ঢাকা', permanentAddress: 'সাভার, ঢাকা', phoneBrandModel: 'Samsung Galaxy A54', phoneImei1: '356938035643809', phoneImei2: '356938035643817', phoneColor: 'কালো', phoneSim: '01712345678 (গ্রামীণফোন)', place: 'মিরপুর-১০ গোলচত্বর', date: '১৫ অক্টোবর ২০২৬', incidentTime: 'বিকাল ৪:৩০ ঘটিকা', chronology: 'ফোনটি অসাবধানতাবশত হারিয়ে যায়।', recipient: 'ভারপ্রাপ্ত কর্মকর্তা (OC), মিরপুর থানা, ঢাকা', applicationDate: '১৬ অক্টোবর ২০২৬' } });
  cases.push({ template: 'gd', values: { gdKind: 'lost_document', lostDocType: 'nid', lostDocNumber: '1234567890', lostDocIssuer: 'বাংলাদেশ নির্বাচন কমিশন' } });
  cases.push({ template: 'gd', values: { gdKind: 'missing_person', missingPersonName: 'রফিক (ভাই)', missingPersonDesc: 'বয়স ২৫ বছর, উচ্চতা ৫ ফুট ৬ ইঞ্চি', missingClothes: 'নীল শার্ট ও কালো প্যান্ট', missingPhone: '01812345678' } });
  cases.push({ template: 'gd', values: { gdKind: 'found', foundItem: 'একটি কালো মানিব্যাগ ও এনআইডি কার্ড' } });
  cases.push({ template: 'gd', values: { gdKind: 'threat', respondent: 'অজ্ঞাতনামা', threatChannel: '01900000000' } });
  cases.push({ template: 'gd', values: { gdKind: 'other' } });
  cases.push({ template: 'dife', values: { amount: '1,000 Tk', applicationDate: '2026-12-19' } });
  cases.push({ template: 'bail_petition', values: { date: '১ জুন', arrestDate: '' } });
  return cases;
}

function main() {
  const check = process.argv.includes('--check');
  const json = fs.readFileSync(src, 'utf8');
  const catalog = JSON.parse(json);
  const { errors, warnings } = validateCatalog(catalog, { provisionIds: corpusProvisionIds() });
  for (const w of warnings) console.warn(`warning: ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`);
    process.exit(1);
  }
  if (json.includes("'''")) throw new Error("templates.json may not contain ''' (Dart raw string delimiter)");

  const dart = `// GENERATED by scripts/gen_draft_templates.mjs from src/data/drafts/templates.json. Do not edit.
// ignore_for_file: lines_longer_than_80_chars
const String draftTemplatesJson = r'''
${json.replace(/\r\n/g, '\n').trimEnd()}
''';
`;
  const golden = {
    note: 'GENERATED by scripts/gen_draft_templates.mjs. What src/lib/draftTemplateEngine.mjs renders; the app engine must match.',
    templatesVersion: catalog.templatesVersion,
    cases: goldenCases(catalog).map((c) => ({ ...c, expected: renderTemplate(catalog, c.template, c.values) })),
  };
  const goldenText = `${JSON.stringify(golden, null, 1)}\n`;

  const outputs = [
    [dartOut, dart],
    [goldenOut, goldenText],
  ];
  let stale = false;
  for (const [file, text] of outputs) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null;
    if (current === text) continue;
    if (check) {
      console.error(`out of date: ${path.relative(root, file)} (run node scripts/gen_draft_templates.mjs)`);
      stale = true;
    } else {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
      console.log(`wrote ${path.relative(root, file)}`);
    }
  }
  if (stale) process.exit(1);
  console.log(`draft templates ${catalog.templatesVersion}: ${catalog.templates.length} templates, ${golden.cases.length} golden cases`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
