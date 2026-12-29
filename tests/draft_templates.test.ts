/**
 * Draft templates (src/data/drafts/templates.json): one file for the website, the app and the law pack.
 * These checks pin the legal corrections of the 2026-12-19 review to the official text in the corpus, so a later
 * edit cannot quietly bring an error back.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import templates from '@/data/drafts/templates.json';
import { renderTemplate, validateCatalog, templateFields, activeTemplateFields, type DraftTemplateCatalog } from '@/lib/draftTemplateEngine.mjs';
import { DRAFT_CATALOG, getRequiredFields, prepareDraftDocument, detectDraftType } from '@/lib/drafts';
import type { DocumentType } from '@/types/contracts';

const catalog = templates as unknown as DraftTemplateCatalog;
const root = path.resolve(__dirname, '..');
const provisions = JSON.parse(fs.readFileSync(path.join(root, 'flutter-app/assets/corpus/provisions.json'), 'utf8'));
const provisionList: Array<{ id: string; originalText?: string }> = Array.isArray(provisions) ? provisions : provisions.provisions;
const provisionIds = new Set(provisionList.map((p) => p.id));

/** Every template filled with plausible values and every choice option picked, as one text. */
function allText(id: string): string {
  const values: Record<string, string> = {};
  for (const f of templateFields(catalog, id)) {
    values[f.key] = f.options.length ? f.options.map((o) => o.id).join(',') : `${f.key}-মান`;
  }
  return renderTemplate(catalog, id, values).paragraphs.join('\n');
}

describe('draft templates file', () => {
  it('is valid and every legal basis is a provision of the corpus', () => {
    const { errors } = validateCatalog(catalog, { provisionIds });
    expect(errors).toEqual([]);
  });

  it('holds the 15 draft types of the contract, each once', () => {
    const ids = catalog.templates.map((t) => t.id).sort();
    const contract: DocumentType[] = [
      'affidavit_name_correction', 'bail_petition', 'birth_registration_correction', 'board_certificate_correction',
      'cheque_dishonour', 'dife', 'dncrp', 'domestic_violence', 'family_maintenance', 'gd', 'land_crime_complaint',
      'land_mutation', 'nid_correction_statement', 'possession_recovery', 'succession_certificate_petition',
    ];
    expect(ids).toEqual([...contract].sort());
    expect(DRAFT_CATALOG.map((d) => d.id).sort()).toEqual([...contract].sort());
  });

  it('generated files are up to date (node scripts/gen_draft_templates.mjs)', () => {
    const dart = fs.readFileSync(path.join(root, 'flutter-app/lib/domain/drafts/draft_templates.g.dart'), 'utf8').replace(/\r\n/g, '\n');
    const json = fs.readFileSync(path.join(root, 'src/data/drafts/templates.json'), 'utf8').replace(/\r\n/g, '\n').trimEnd();
    expect(dart.includes(json)).toBe(true);
  });

  it('renders exactly the golden drafts the app is checked against', () => {
    const golden = JSON.parse(fs.readFileSync(path.join(root, 'flutter-app/test/fixtures/draft_templates_golden.json'), 'utf8'));
    expect(golden.templatesVersion).toBe(catalog.templatesVersion);
    expect(golden.cases.length).toBeGreaterThan(50);
    for (const c of golden.cases) {
      expect(renderTemplate(catalog, c.template, c.values), `${c.template} ${JSON.stringify(c.values)}`).toEqual(c.expected);
    }
  });

  it('a required field left empty blocks the draft; an optional one never does', () => {
    for (const t of catalog.templates) {
      const active = activeTemplateFields(catalog, t.id, {});
      const { unresolved } = renderTemplate(catalog, t.id, {});
      for (const f of active.filter((x) => x.required)) {
        expect(unresolved, `${t.id}.${f.key}`).toContain(f.key);
      }
      for (const f of active.filter((x) => !x.required && x.kind === 'text')) {
        expect(unresolved, `${t.id}.${f.key}`).not.toContain(f.key);
      }
    }
    expect(renderTemplate(catalog, 'gd', { gdKind: 'lost' }).unresolved).toContain('lostItem');
    expect(renderTemplate(catalog, 'gd', { gdKind: 'threat' }).unresolved).not.toContain('lostItem');
    expect(renderTemplate(catalog, 'gd', { gdKind: 'lost_mobile' }).unresolved).toEqual(
      expect.arrayContaining(['phoneBrandModel', 'phoneImei1', 'fatherOrHusbandName'])
    );
    expect(renderTemplate(catalog, 'gd', { gdKind: 'lost_document' }).unresolved).toEqual(
      expect.arrayContaining(['lostDocType', 'lostDocNumber'])
    );
    expect(renderTemplate(catalog, 'gd', { gdKind: 'missing_person' }).unresolved).toEqual(
      expect.arrayContaining(['missingPersonName', 'missingPersonDesc'])
    );
    expect(renderTemplate(catalog, 'gd', { gdKind: 'found' }).unresolved).toContain('foundItem');
  });

  it('a fully filled draft has no placeholder left', () => {
    for (const t of catalog.templates) {
      const values: Record<string, string> = {};
      for (const f of templateFields(catalog, t.id)) values[f.key] = f.options.length ? f.options[0].id : 'মান';
      const out = renderTemplate(catalog, t.id, values);
      expect(out.unresolved, t.id).toEqual([]);
      expect(out.paragraphs.join('\n'), t.id).not.toMatch(/\[[^\]]*(লিখুন|বেছে নিন)\]/);
      expect(out.paragraphs.join('\n'), t.id).not.toMatch(/\{\{|\}\}|\u0000/);
    }
  });

  it('GD covers all 7 official types cleanly with optional lines omitted when empty', () => {
    const kinds = ['lost_mobile', 'lost_document', 'lost', 'missing_person', 'threat', 'found', 'other'];
    for (const gdKind of kinds) {
      const values: Record<string, string> = { gdKind };
      for (const f of activeTemplateFields(catalog, 'gd', { gdKind })) {
        if (f.key === 'gdKind') continue;
        if (f.required) values[f.key] = f.options.length ? f.options[0].id : `${f.key}-মান`;
      }
      const rendered = renderTemplate(catalog, 'gd', values);
      expect(rendered.unresolved, gdKind).toEqual([]);
      const text = rendered.paragraphs.join('\n');
      expect(text, gdKind).not.toMatch(/মাতার নাম:\s*$/m);
      expect(text, gdKind).not.toMatch(/স্থায়ী ঠিকানা:\s*$/m);
      expect(text, gdKind).not.toMatch(/আনুমানিক সময়:\s*$/m);
      expect(text, gdKind).not.toMatch(/IMEI নম্বর ২:\s*$/m);
      expect(text, gdKind).not.toMatch(/\{\{|\}\}|\u0000/);
      if (gdKind === 'threat') expect(text, gdKind).toContain('নিরাপত্তা নিয়া শঙ্কিত');
      else expect(text, gdKind).not.toContain('নিরাপত্তা নিয়া শঙ্কিত');
    }

    const mobile = renderTemplate(catalog, 'gd', {
      gdKind: 'lost_mobile',
      phoneBrandModel: 'Samsung Galaxy A54',
      phoneImei1: '356938035643809',
    });
    const subject = mobile.paragraphs.find((p) => p.startsWith('বিষয়:'))!;
    expect(subject).toBe('বিষয়: মোবাইল ফোন হারানো সংক্রান্ত সাধারণ ডায়েরি (জিডি) ভুক্তির আবেদন।');
    expect(subject).not.toContain('356938035643809');
    expect(mobile.paragraphs.join('\n')).toContain('356938035643809');
    expect(mobile.paragraphs.join('\n')).toContain('জাতীয় পরিচয়পত্র (NID) / জন্ম নিবন্ধন নম্বর: ________________');
  });

  it('numbers paragraphs in order over the paragraphs actually shown', () => {
    const text = renderTemplate(catalog, 'gd', { gdKind: 'lost' }).paragraphs.join('\n');
    const nums = [...text.matchAll(/^([০-৯]+)\. /gmu)].map((m) => m[1]);
    expect(nums).toEqual(['১', '২', '৩', '৪', '৫']);
  });
});

describe('legal corrections of the 2026-12-19 review (checked against the corpus text)', () => {
  const text = (id: string) => provisionList.find((p) => p.id === id)?.originalText ?? '';

  it('cheque: payment period is clause (c) of s.138(1); dishonour grounds are only the two of s.138', () => {
    expect(text('ni-138')).toMatch(/\(c\) the drawer of such cheque fails to make the payment[^]*thirty days\]? of the receipt of the said notice/);
    const t = allText('cheque_dishonour');
    expect(t).toContain('ধারা ১৩৮(১)-এর শর্তাংশ (গ)');
    expect(t).not.toMatch(/১৩৮\(খ\) অনুযায়ী[^।]*৩০ \(ত্রিশ\) দিনের মধ্যে চেকের/);
    expect(t).not.toMatch(/ব্যবসায়িক লেনদেন|অ্যাকাউন্ট পেয়ি/);
    const reasons = catalog.fields.dishonourReason.options!.map((o) => o.id);
    expect(reasons).toEqual(['insufficient', 'exceedsArrangement']);
  });

  it('family: court fee Tk 200 (s.25), witness schedule (s.6(3)), no Civil Procedure Code', () => {
    expect(text('family-court-2023-25')).toMatch(/200|২০০/);
    const t = allText('family_maintenance');
    expect(t).toContain('২০০ টাকা');
    expect(t).toContain('সাক্ষীগণের তপশিল');
    expect(t).not.toMatch(/দেওয়ানি কার্যবিধি|আদেশ ৬ বিধি ১৫|কোর্ট ফি আইন মোতাবেক|ইসলামি শরিয়ত|বাবার বাড়ি/);
    expect(getRequiredFields('family_maintenance')).toEqual(expect.arrayContaining(['witnesses', 'marriageStatus', 'respondentAddress']));
  });

  it('land crime: the act makes these offences bailable, and the draft does not say otherwise', () => {
    expect(text('land-crime-19')).toBeTruthy();
    const t = allText('land_crime_complaint');
    expect(t).not.toMatch(/জামিন-অযোগ্য|জামিন অযোগ্য|ড্রেজার ও এক্সকাভেটর/);
    expect(t).toContain('ধারা ১৩');
    expect(t).toContain('ধারা ১৪');
  });

  it('possession: limitation is Art. 3 of the First Schedule; no "half court fee" claim', () => {
    const t = allText('possession_recovery');
    expect(t).toContain('প্রথম তফসিলের অনুচ্ছেদ ৩');
    expect(t).not.toMatch(/তামাদি আইনের ৯ ধারা|অর্ধেক|লাঠিয়াল/);
    expect(t).toContain('চৌহদ্দি: উত্তরে ________');
  });

  it('domestic violence: Judicial / Metropolitan Magistrate, interim order of s.13, violence kinds chosen not assumed', () => {
    const t = catalog.templates.find((x) => x.id === 'domestic_violence')!;
    expect(t.recipientDefaultBn).not.toMatch(/চিফ/);
    expect(allText('domestic_violence')).toContain('ধারা ১৩');
    const empty = renderTemplate(catalog, 'domestic_violence', {}).paragraphs.join('\n');
    expect(empty).not.toMatch(/শারীরিক নির্যাতন|মারধর/);
  });

  it('bail: no ground is asserted unless chosen; women / under-16 / sick cite the s.497 proviso', () => {
    const empty = renderTemplate(catalog, 'bail_petition', {}).paragraphs.join('\n');
    expect(empty).not.toMatch(/একমাত্র উপার্জনক্ষম|নিয়মিত শিক্ষার্থী|সম্পূর্ণ মিথ্যা|বয়োবৃদ্ধ|আসামি একজন নারী/);
    expect(allText('bail_petition')).toContain('ধারা ৪৯৭(১)-এর শর্তাংশ');
  });

  it('mutation: cites SAT s.143 (verified), not 143A; the deceased owner is named, not "father" by default', () => {
    const t = allText('land_mutation');
    expect(t).toContain('ধারা ১৪৩ অনুযায়ী');
    expect(t).not.toMatch(/১৪৩এ|১৪৩ক|মরহুম পূর্ববর্তী রেকর্ডীয় মালিক|মুসলিম ফারায়েজ|নিরঙ্কুশ/);
  });

  it('consumer: lists only offence sections that exist, including 44 and 51; no claim it was filed in time', () => {
    const t = allText('dncrp');
    for (const s of ['৪০', '৪১', '৪৪', '৪৫', '৪৬', '৪৮', '৫১', '৫৩']) expect(t).toContain(`(ধারা ${s})`);
    expect(t).not.toMatch(/৩০ দিনের মধ্যে দাখিল করা হইল/);
  });

  it('GD: a lost-item GD does not claim a threat to life', () => {
    const lost = renderTemplate(catalog, 'gd', { gdKind: 'lost' }).paragraphs.join('\n');
    expect(lost).not.toMatch(/প্রাণনাশ|নিরাপত্তা নিয়া শঙ্কিত/);
    expect(renderTemplate(catalog, 'gd', { gdKind: 'threat' }).paragraphs.join('\n')).toContain('নিরাপত্তা নিয়া শঙ্কিত');
  });

  it('v3.3.0: remaining 14 templates have clean identity blocks, labels, filters and choices', () => {
    const lc = renderTemplate(catalog, 'land_crime_complaint', {
      name: 'রহিম',
      fatherOrHusbandName: 'করিম',
      permanentAddress: 'কুমিল্লা',
    }).paragraphs.join('\n');
    expect(lc.indexOf('পিতা / স্বামীর নাম: করিম')).toBeGreaterThan(-1);
    expect(lc.indexOf('স্থায়ী ঠিকানা: কুমিল্লা')).toBeGreaterThan(-1);
    expect(lc.indexOf('আবেদনকারীর পরিচয়:')).toBeGreaterThan(lc.indexOf('জানাইতেছি যে—'));
    expect(lc.indexOf('পিতা / স্বামীর নাম: করিম')).toBeGreaterThan(lc.indexOf('আবেদনকারীর পরিচয়:'));
    expect(lc.indexOf('পিতা / স্বামীর নাম: করিম')).toBeLessThan(lc.indexOf('ঘটনাস্থল:'));

    const aff = renderTemplate(catalog, 'affidavit_name_correction', {
      name: 'রহিম',
      fatherOrHusbandName: 'করিম',
      permanentAddress: 'কুমিল্লা',
    }).paragraphs.join('\n');
    expect(aff.indexOf('পিতা / স্বামীর নাম: করিম')).toBeLessThan(aff.indexOf('শপথপূর্বক ঘোষণা করিতেছি যে—'));
    expect(aff.indexOf('স্থায়ী ঠিকানা: কুমিল্লা')).toBeLessThan(aff.indexOf('শপথপূর্বক ঘোষণা করিতেছি যে—'));
    expect(aff).not.toContain('ধারা');

    const birthDocField = templateFields(catalog, 'birth_registration_correction').find((f) => f.key === 'documentDetails')!;
    const nidDocField = templateFields(catalog, 'nid_correction_statement').find((f) => f.key === 'documentDetails')!;
    for (const f of [birthDocField, nidDocField]) {
      expect(f.bn).not.toMatch(/পরীক্ষা|বোর্ড|রোল/);
    }

    const fmPlain = renderTemplate(catalog, 'family_maintenance', { amount: '৫০,০০০' }).paragraphs.join('\n');
    expect(fmPlain).toContain('৫০,০০০ টাকা');
    expect(fmPlain).not.toContain('সন্তানদের বিবরণ:');
    expect(fmPlain).not.toContain('পিতার নাম:');
    const fmFull = renderTemplate(catalog, 'family_maintenance', {
      amount: 'দেনমোহর ৩,০০,০০০ টাকা',
      childrenDetails: 'আলিফ (৫ বছর)',
      respondentFather: 'জব্বার',
    }).paragraphs.join('\n');
    expect(fmFull).toContain('দেনমোহর ৩,০০,০০০ টাকা');
    expect(fmFull).not.toContain('টাকা টাকা');
    expect(fmFull).toContain('সন্তানদের বিবরণ:\nআলিফ (৫ বছর)');
    expect(fmFull).toContain('পিতার নাম: জব্বার');

    const dv = renderTemplate(catalog, 'domestic_violence', { dvReliefs: 'residence,custody' }).paragraphs.find((p) => p.startsWith('বিষয়:'))!;
    expect(dv).toContain('বসবাস আদেশ (ধারা ১৫)');
    expect(dv).toContain('সন্তানের হেফাজত আদেশ (ধারা ১৭)');
    expect(dv).not.toContain('ধারা ১৩');

    const bailDefault = renderTemplate(catalog, 'bail_petition', {}).paragraphs.find((p) => p.startsWith('বিষয়:'))!;
    expect(bailDefault).toContain('ধারা ৪৯৬ (জামিনযোগ্য অপরাধের ক্ষেত্রে) অথবা ধারা ৪৯৭ (জামিন-অযোগ্য অপরাধের ক্ষেত্রে)');
    const bailBailable = renderTemplate(catalog, 'bail_petition', { offenceBailability: 'bailable' }).paragraphs.find((p) => p.startsWith('বিষয়:'))!;
    expect(bailBailable).toContain('ধারা ৪৯৬ (জামিনযোগ্য অপরাধ)');
    expect(bailBailable).not.toContain('ধারা ৪৯৭');
    const bailNonBailable = renderTemplate(catalog, 'bail_petition', { offenceBailability: 'non_bailable' }).paragraphs.find((p) => p.startsWith('বিষয়:'))!;
    expect(bailNonBailable).toContain('ধারা ৪৯৭ (জামিন-অযোগ্য অপরাধ)');
    expect(bailNonBailable).not.toContain('ধারা ৪৯৬');

    const dncrpEmpty = renderTemplate(catalog, 'dncrp', {}).paragraphs.join('\n');
    expect(dncrpEmpty).not.toContain('পণ্য / সেবা ও রসিদ নম্বর:');
    const dncrpFilled = renderTemplate(catalog, 'dncrp', { productDetails: 'দুধ ১ লিটার, মেমো #৪২' }).paragraphs.join('\n');
    expect(dncrpFilled).toContain('পণ্য / সেবা ও রসিদ নম্বর: দুধ ১ লিটার, মেমো #৪২');

    const dife = renderTemplate(catalog, 'dife', {
      address: 'মিরপুর, ঢাকা',
      permanentAddress: 'কুমিল্লা',
      contact: '01712345678',
    }).paragraphs.join('\n');
    expect(dife).toContain('বর্তমান ঠিকানা: মিরপুর, ঢাকা\nস্থায়ী ঠিকানা: কুমিল্লা\nমোবাইল নম্বর: 01712345678');
  });
});

describe('website adapter', () => {
  it('keeps old field ids working (chequeDetails, bankMemoDate)', () => {
    const doc = prepareDraftDocument(
      'cheque_dishonour',
      {
        fields: [
          { fieldId: 'chequeDetails', value: 'চেক ১২৩', status: 'user_confirmed', provenance: 'user' },
          { fieldId: 'bankMemoDate', value: '৩ মার্চ', status: 'user_confirmed', provenance: 'user' },
        ],
      },
      'd1'
    );
    expect(doc.paragraphs.join('\n')).toContain('চেক ১২৩');
    expect(doc.unresolvedPlaceholders).not.toContain('chequeNo');
    expect(doc.unresolvedPlaceholders).not.toContain('dishonourDate');
    expect(doc.templateId).toBe('cheque_dishonour-application-v3');
    expect(doc.templateVersion).toBe(catalog.templatesVersion);
  });

  it('a bare "court application" mention no longer offers the domestic violence petition', () => {
    expect(detectDraftType('আদালতে আবেদন করুন')).toBeUndefined();
    expect(detectDraftType('পারিবারিক সহিংসতা প্রতিরোধে আদালতে আবেদন')).toBe('domestic_violence');
  });
});
