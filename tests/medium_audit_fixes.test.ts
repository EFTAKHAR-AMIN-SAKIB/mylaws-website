/**
 * Phase B medium audit findings (docs/FINAL_AUDIT.md):
 * - M3: facts the model "extracts" pre-filled drafts unchecked. Now only known draft fields, and only
 *   values the citizen actually wrote.
 * - M4: office links were attached to model steps by position. Now by the forum the step names.
 * - M7: Banglish was detected from a ~40-word allowlist ("malik 3 mash er salary dey nai" -> English).
 */
import { describe, expect, it } from 'vitest';
import { filterExtractedFacts } from '../src/lib/meta';
import { officeForStepText, nationalLegalAid, difeOffice, policeGdOffice, dncrpOffice } from '../src/data/offices';
import { detectInputLanguage } from '../src/lib/text';
import { hasFollowUpSignal } from '../src/lib/followup';
import { isContinuation, planRetrieval, startsNewTopic } from '../src/lib/answerRetrieval';

describe('M8: follow-up and topic change', () => {
  it('follow-up wording matches whole words only', () => {
    expect(hasFollowUpSignal('what papers do I need?')).toBe(true);
    expect(hasFollowUpSignal('কোথায় অভিযোগ করব?')).toBe(true);
    expect(hasFollowUpSignal('my landlord is evicting me')).toBe(false);
    expect(hasFollowUpSignal('a fight with my brother sometimes')).toBe(false); // old: "it" in "with", "time" in "sometimes"
  });

  it('a pronoun far into a long message is not a continuation; a leading one is', () => {
    expect(isContinuation('Someone hacked my Facebook account and is posting from it')).toBe(false);
    expect(isContinuation('what about that?')).toBe(true);
    expect(isContinuation('he gave me only one week to leave')).toBe(true);
    expect(isContinuation('and if the police refuse?')).toBe(true);
  });

  it('an announced new matter starts fresh', () => {
    expect(startsNewTopic('Also my landlord is evicting me from the flat next week')).toBe(true);
    expect(startsNewTopic('আরেকটা বিষয়, অনলাইনে অর্ডার করা পণ্য এখনও দেয়নি')).toBe(true);
    expect(startsNewTopic('also?')).toBe(false);
  });

  it('planRetrieval: new matter is fresh, short follow-ups stay follow-ups', async () => {
    const wage = [
      { role: 'user' as const, content: 'My employer has not paid my salary' },
      { role: 'assistant' as const, content: 'Unpaid wages can be claimed under the Labour Act.' },
    ];
    const fresh = await planRetrieval('Also my landlord is evicting me from the flat next week', wage);
    expect(fresh.isFollowUp).toBe(false);
    expect(fresh.searchContext).toBe('Also my landlord is evicting me from the flat next week');
    for (const q of ['where do I complain?', 'what papers?', 'ok', 'আর?']) {
      expect((await planRetrieval(q, wage)).isFollowUp).toBe(true);
    }
  });
});

describe('M3: model-extracted facts', () => {
  const said = ['আমি গাজীপুরের একটা কারখানায় কাজ করি, মালিক ৩ মাসের বেতন ১৫০০০ টাকা দেয়নি'];

  it('keeps a known field whose value the citizen wrote (Bangla digits and forms normalised)', () => {
    expect(filterExtractedFacts([{ fieldId: 'amount', value: '15000' }], said)).toEqual([{ fieldId: 'amount', value: '15000' }]);
    expect(filterExtractedFacts([{ fieldId: 'period', value: '৩ মাসের' }], said)).toHaveLength(1);
  });

  it('drops values the citizen never wrote', () => {
    expect(filterExtractedFacts([{ fieldId: 'place', value: 'Dhaka' }], said)).toEqual([]);
    expect(filterExtractedFacts([{ fieldId: 'respondent', value: 'রহিম গার্মেন্টস' }], said)).toEqual([]);
    expect(filterExtractedFacts([{ fieldId: 'amount', value: '150' }], said)).toEqual([]); // part of 15000 only
  });

  it('drops unknown fields and personal details even when written', () => {
    const facts = [
      { fieldId: 'name', value: 'আমি' },
      { fieldId: 'contact', value: '15000' },
      { fieldId: 'workplace', value: '15000' },
      { fieldId: 'chronology', value: 'মালিক' },
    ];
    expect(filterExtractedFacts(facts, said)).toEqual([]);
  });

  it('reads earlier citizen turns, ignores junk and keeps one value per field', () => {
    const texts = ['my employer in Gazipur has not paid me', 'it has been 4 months'];
    const out = filterExtractedFacts(
      [null, 'x', { fieldId: 'place', value: 'Gazipur' }, { fieldId: 'place', value: 'paid' }, { fieldId: 'period', value: '4 months' }],
      texts
    );
    expect(out).toEqual([{ fieldId: 'place', value: 'Gazipur' }, { fieldId: 'period', value: '4 months' }]);
    expect(filterExtractedFacts(undefined, texts)).toEqual([]);
  });
});

describe('M4: office for a model checklist step', () => {
  const all = [nationalLegalAid.id, difeOffice.id, policeGdOffice.id, dncrpOffice.id];

  it('links by the forum the step names', () => {
    expect(officeForStepText('নিকটস্থ DIFE অফিসে লিখিত অভিযোগ দিন', all)).toBe(difeOffice.id);
    expect(officeForStepText('খরচের সমস্যা হলে 16699 নম্বরে ফোন করুন', all)).toBe(nationalLegalAid.id);
    expect(officeForStepText('Go to the police station and file a GD', all)).toBe(policeGdOffice.id);
    expect(officeForStepText('ভোক্তা অধিকার অধিদপ্তরে অভিযোগ করুন', all)).toBe(dncrpOffice.id);
  });

  it('takes the first forum named, and none when no forum is named', () => {
    expect(officeForStepText('থানায় জিডি করুন; টাকা না থাকলে 16699', all)).toBe(policeGdOffice.id);
    expect(officeForStepText('নিয়োগপত্র, হাজিরা আর বেতন স্লিপ এক ফাইলে রাখুন', all)).toBeUndefined();
  });

  it('only offers offices the case linked', () => {
    expect(officeForStepText('থানায় জিডি করুন', [difeOffice.id])).toBeUndefined();
  });
});

describe('M7: Banglish detection', () => {
  it.each([
    'malik 3 mash er salary dey nai',
    'kale amr bike cori hoyeche, ami ekhon ki korbo',
    'amar 2 mash er beton baki',
    'police amar baba ke dhore niye geche, kono karon bole nai',
    'bou amake mare',
    'landlord deposit ferot dicche na',
    'help korben',
  ])('"%s" is Bangla', (q) => expect(detectInputLanguage(q)).toBe('bn'));

  it.each([
    'my salary is unpaid for 3 months',
    'please help',
    'hello how can you help me',
    'what you can provide me?',
    'hi',
    'My neighbour hit me',
    'What age can a girl marry?',
  ])('"%s" is English', (q) => expect(detectInputLanguage(q)).toBe('en'));

  it('keeps the fallback when nothing is recognisable', () => {
    expect(detectInputLanguage('GD', 'bn')).toBe('bn');
    expect(detectInputLanguage('GD', 'en')).toBe('en');
  });
});
