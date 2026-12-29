import { describe, expect, it } from 'vitest';
import { findLaw } from '@/lib/agent/findLaw';
import { unsureClaims } from '@/lib/agent/claims';
import { unmatchedSections, usedSections } from '@/lib/agent/citations';
import { addLaws, applyCaseUpdate, caseFileText, correctFact, EMPTY_CASE, fileForModel, removeFact, togglePaper, toggleStep, withGuide } from '@/lib/agent/caseFile';
import { calendarDay, reminderFile } from '@/lib/agent/reminder';
import { notesRequest, searchFirst, writtenAnswer, type WrittenTurn } from '@/lib/agent/writtenTalk';
import { missingSectionRequest, parseSectionRequest } from '@/lib/sectionLookup';
import { provisions } from '@/data/legal';

const BIRTH = 'জন্ম নিবন্ধনে নামের বানান ভুল';

describe('a section asked for by number', () => {
  it.each([
    ['শ্রম আইনের ১২৩ ধারা', 'labour-123'],
    ['বাংলাদেশ শ্রম আইন, ২০০৬ ধারা ১২৩', 'labour-123'],
    ['২০০৬ সালের শ্রম আইনের ১২৪ক ধারা', 'labour-124a'],
    ['ফৌজদারি কার্যবিধির ১৫৪ ধারা', 'crpc-154'],
    ['বাড়িভাড়া নিয়ন্ত্রণ আইনের ১০ ধারা', 'premises-rent-10'],
    ['ভোক্তা অধিকার আইনের ৪০ ধারা', 'consumer-40'],
    ['নারী ও শিশু নির্যাতন দমন আইনের ১১ নং ধারা', 'nari-shishu-11'],
    ['এনআই অ্যাক্টের ১৩৮ ধারা', 'ni-138'],
    ['সংবিধানের ৩৩ অনুচ্ছেদ', 'constitution-33'],
    ['Section 506 of the Penal Code', 'penal-506'],
  ])('%s', async (asked, id) => {
    const r = await findLaw(asked, 'bn');
    expect(r.provisions.map((p) => p.id)).toContain(id);
    expect(new Set(r.provisions.map((p) => p.actId)).size).toBe(1);
  });
  it('tells the EPZ Labour Act from the Labour Act, and a year from a section', () => {
    expect(parseSectionRequest('ইপিজেড শ্রম আইনের ১০ ধারা')?.actId).toBe('act_epz_labour_2019');
    expect(parseSectionRequest('শ্রম আইন, ২০০৬ ধারা ২৬')?.section).toBe('26');
    expect(parseSectionRequest('দণ্ডবিধির ধারা ৪২০ আর ৫০৬ ধারা')?.section).toBe('420');
    expect(parseSectionRequest('৪২০ ধারায় মামলা হয়েছে')).toBeNull();
    expect(parseSectionRequest('৩০ দিনের মধ্যে শ্রম আইনে মামলা')).toBeNull();
  });
  it('says it does not have a section that is not there', async () => {
    expect(missingSectionRequest('শ্রম আইনের ৯৯৯ ধারা')).not.toBeNull();
    const r = await findLaw('শ্রম আইনের ৯৯৯ ধারা', 'bn');
    expect(r.provisions).toEqual([]);
    expect(r.law.note).toContain('does not have section 999');
  });
});

describe('what the agent gets from the search', () => {
  it('gets the official guide, with the exact fee and the papers', async () => {
    const r = await findLaw(BIRTH, 'bn');
    expect(r.guide?.id).toBe('proc_birth_certificate_correction');
    expect(r.law.guide?.fees).toContainEqual({ for: expect.stringContaining('নাম'), taka: 50 });
    expect(r.law.guide?.papers.length).toBeGreaterThan(1);
    expect(r.law.guide?.apply_online).toContain('bdris.gov.bd');
  });
  it('is told what to ask first when the story leaves the law open', async () => {
    expect((await findLaw('মালিক দুই মাস বেতন দিচ্ছে না', 'bn')).law.ask_first?.question).toMatch(/\p{Script=Bengali}/u);
  });
  it('adds sections for the legal words without losing those for the story', async () => {
    const story = 'বস রাতে হোটেলে ডাকে, না গেলে চাকরি থাকবে না বলে';
    const [plain, helped] = await Promise.all([findLaw(story, 'bn'), findLaw(story, 'bn', 'কর্মক্ষেত্রে যৌন হয়রানি')]);
    const ids = helped.provisions.map((p) => p.id);
    expect(ids).toContain('hc-harass-workplace-2009');
    for (const p of plain.provisions) expect(ids).toContain(p.id);
  });
});

describe('fees, limits and numbers the agent says', () => {
  const law = provisions.filter((p) => p.id === 'birth-death-15');
  const guide = JSON.stringify({ fees: [{ for: 'নাম সংশোধন', taka: 50 }] });
  it('accepts what the sources say', () => {
    expect(unsureClaims('নাম ঠিক করতে ফি ৫০ টাকা। ৯০ দিনের মধ্যে আবেদন করুন।', law, [guide], [])).toEqual([]);
    expect(unsureClaims('সরকারি আইনি পরামর্শের জন্য ১৬৬৯৯ নম্বরে ফোন করুন।', law, [], [])).toEqual([]);
  });
  it('catches an amount from nowhere, and a fee that is only called lower', () => {
    expect(unsureClaims('ফি ৭৫ টাকা।', law, [guide], [])).toEqual(['75 টাকা']);
    // What the live agent said on 2026-12-28; the fee is 50 taka whenever one applies.
    expect(unsureClaims('৯০ দিনের মধ্যে আবেদন করলে ফি কম লাগে।', law, [guide], [])).toHaveLength(1);
  });
  it('lets the agent repeat what the person said', () => {
    expect(unsureClaims('২ মাসের বেতন, মোট ৩০,০০০ টাকা, তাই তো?', [], [], ['দুই মাসের বেতন ৩০০০০ টাকা পাই'])).toEqual([]);
    expect(unsureClaims('আপনার নম্বর ০১৭১২-৩৪৫৬৭৮ বসিয়েছি।', [], [], ['আমার ফোন 01712345678'])).toEqual([]);
  });
});

describe('the law under an answer', () => {
  const found = provisions.filter((p) => ['birth-death-15', 'birth-death-13', 'labour-123'].includes(p.id));
  it('shows the sections it named, or the best one of a law it named', () => {
    expect(usedSections('শ্রম আইনের ১২৩ ধারা', found, ['birth-death-15'])).toEqual(['labour-123']);
    expect(usedSections('জন্ম ও মৃত্যু নিবন্ধন আইন, ২০০৪ অনুযায়ী আবেদন করুন', found, ['birth-death-15', 'birth-death-13'])).toEqual(['birth-death-15']);
    expect(usedSections('কার নাম ভুল হয়েছে?', found, ['birth-death-15'])).toEqual([]);
  });
});

describe('the case file in the hands of the person', () => {
  const file = applyCaseUpdate(EMPTY_CASE, { facts: [{ label: 'মাস', value: 'দুই' }, { label: 'মালিক', value: 'করিম' }], papers: [{ name: 'আইডি কার্ড', have: false }], next_steps: ['জিডি করুন'] }, new Set());
  it('keeps a correction when the agent repeats the old value, and takes a newer one', () => {
    const mine = correctFact(file, 'মাস', 'তিন');
    expect(applyCaseUpdate(mine, { facts: [{ label: 'মাস', value: 'দুই' }] }, new Set()).facts[0].value).toBe('তিন');
    expect(applyCaseUpdate(mine, { facts: [{ label: 'মাস', value: 'চার' }] }, new Set()).facts[0].value).toBe('চার');
    expect(correctFact(file, 'মাস', '  ')).toEqual(file);
  });
  it('does not bring back a removed row, or untick a paper', () => {
    const mine = togglePaper(removeFact(file, 'মালিক'), 'আইডি কার্ড');
    const after = applyCaseUpdate(mine, { facts: [{ label: 'মালিক', value: 'করিম' }], papers: [{ name: 'আইডি কার্ড', have: false }] }, new Set());
    expect(after.facts.map((f) => f.label)).toEqual(['মাস']);
    expect(after.papers[0].have).toBe(true);
  });
  it('takes the papers of a guide once, and swaps them when the matter changes', async () => {
    const [birth, death] = await Promise.all([findLaw(BIRTH, 'bn'), findLaw('মৃত্যু নিবন্ধন কীভাবে করব', 'bn')]);
    const one = withGuide(file, birth.guide);
    expect(one.papers).toHaveLength(1 + birth.guide!.papers.length);
    expect(withGuide(one, birth.guide)).toBe(one);
    const two = withGuide(togglePaper(one, birth.guide!.papers[1]), death.guide);
    expect(two.papers.map((p) => p.name)).toEqual(expect.arrayContaining(['আইডি কার্ড', birth.guide!.papers[1], ...death.guide!.papers]));
    expect(two.papers.map((p) => p.name)).not.toContain(birth.guide!.papers[0]);
    expect(caseFileText(one, 'bn', (id) => id)).toContain('50 টাকা');
  });
  it('never tells a language model what was typed into the application', () => {
    const f = { ...addLaws(toggleStep(file, 'জিডি করুন'), ['labour-123']), application: { type: 'gd' as const, values: { name: 'রহিমা', contact: '01700000000' }, missing: ['address'] } };
    const told = JSON.stringify(fileForModel(f)) + notesRequest(f);
    expect(told).not.toMatch(/রহিমা|01700000000/);
    expect(told).toContain('"done":true');
  });
});

describe('a date for the phone calendar', () => {
  it('reads a full date and nothing less', () => {
    expect(calendarDay('১০ জানুয়ারি, ২০২৭')).toBe('2027-01-10');
    expect(calendarDay('28 December 2026, 7:00')).toBe('2026-12-28');
    for (const x of ['৩১ ফেব্রুয়ারি ২০২৭', 'আগামী সপ্তাহে', '১০ জানুয়ারি']) expect(calendarDay(x)).toBeNull();
  });
  it('writes lines a calendar can read', () => {
    const ics = reminderFile('শ্রম আদালতে অভিযোগ করার শেষ দিন, সব কাগজ সাথে নিয়ে যেতে হবে; ভুলবেন না', '2027-01-31', 'MyLaws', new Date('2026-12-28T10:00:00Z'));
    expect(ics).toContain('DTSTART;VALUE=DATE:20270131');
    expect(ics).toContain('DTEND;VALUE=DATE:20270201');
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(ics.replace(/\r\n /g, '')).toContain('শেষ দিন\\, সব');
  });
});

describe('the first typed message', () => {
  const run = (sections: unknown[]) => async () => ({ sections });
  it('is looked up before a model reads it', async () => {
    const turns: WrittenTurn[] = [{ role: 'user', text: BIRTH }];
    await searchFirst(turns, run([{}]));
    expect(turns.map((t) => t.role)).toEqual(['user', 'calls', 'result']);
    await searchFirst([...turns, { role: 'user', text: 'আর কী কী লাগবে এখন' }], async () => { throw new Error('searched twice'); });
  });
  it('adds nothing for a greeting or an empty search', async () => {
    for (const text of ['হ্যালো', 'আজ আবহাওয়া কেমন থাকবে']) {
      const turns: WrittenTurn[] = [{ role: 'user', text }];
      await searchFirst(turns, run([]));
      expect(turns).toHaveLength(1);
    }
  });
  it('sends back a draft with a number from nowhere, once', async () => {
    const turns: WrittenTurn[] = [{ role: 'user', text: 'ফি কত?' }];
    const drafts = ['ফি ৭৫ টাকা।', 'ফি ৫০ টাকা।'];
    const text = await writtenAnswer(turns, async () => ({ text: drafts.shift()!, calls: [] }), async () => ({}), { doubts: (x) => (x.includes('৭৫') ? ['৭৫ টাকা'] : []) });
    expect(text).toBe('ফি ৫০ টাকা।');
    expect(turns.filter((t) => t.role === 'agent')).toHaveLength(1);
  });
});

describe('suggestions to tap', () => {
  const asks = (quick_replies: string[], said = '') => applyCaseUpdate(EMPTY_CASE, { quick_replies }, new Set(), said).asks;
  it('leaves out a detail the person never gave', () => {
    expect(asks(['আমার বর্তমান ঠিকানা ঢাকা', 'আমার নাম রহিম', 'টাকা দিয়েছি জানুয়ারিতে'])).toEqual([]);
    expect(asks(['বেতন ১২ হাজার টাকা', 'My name is Rahim', 'কোথায় জমা দেব?'])).toEqual(['কোথায় জমা দেব?']);
  });
  it('keeps answers, questions and what the person said', () => {
    expect(asks(['মেসেজ আছে', 'আমার নাম কোথায় লিখব?', 'মা বেঁচে আছেন'])).toHaveLength(3);
    expect(asks(['২ মাসের বেতন বাকি'], '2 মাস বেতন পাই না')).toHaveLength(1);
  });
});

describe('section numbers that match nothing', () => {
  it('does not take the year of a law for a section', () => {
    expect(unmatchedSections('দণ্ডবিধি ১৮৬০ এর নিয়মে সাজা হয়। দণ্ডবিধি ৩০২ দেখুন।', [])).toEqual([]);
    expect(unmatchedSections('ধারা ৯৮ বলছে টাকা পাবেন।', [])).toEqual(['98']);
  });
  it('lets the agent say it did not find a section, and nothing more', () => {
    expect(unmatchedSections('আমি শ্রম আইনে ৯৯৯ ধারা খুঁজে পাইনি। শ্রম আইনে ৯৯৯ ধারা বলে কিছু নেই।', [])).toEqual([]);
    expect(unmatchedSections('I could not find section 999. The Act does not have section 999.', [])).toEqual([]);
    expect(unmatchedSections('Under section 99 they cannot dismiss you.', [])).toEqual(['99']);
    expect(unmatchedSections('৯৯ ধারায় চিন্তার কিছু নেই, মালিক বের করতে পারবে না।', [])).toEqual(['99']);
  });
});
