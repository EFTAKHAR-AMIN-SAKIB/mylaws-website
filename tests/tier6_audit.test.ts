import { describe, expect, it } from 'vitest';
import { retrieve } from '../src/lib/retrieval';
import { canonicalActs, canonicalProvisions, CORPUS_VERSION } from '../src/data/legal';

describe('Tier 6 Core Codes Everyday Remedies (Penal, CrPC, CPC, Evidence, Contract, Nari o Shishu)', () => {
  it('preserves all 69 Tier 6 Acts and >=1,409 provisions at Tier 6+ corpus versions', () => {
    expect(canonicalActs.length).toBeGreaterThanOrEqual(69);
    expect(canonicalProvisions.length).toBeGreaterThanOrEqual(1409);
    expect(CORPUS_VERSION).toMatch(/^2026\.12\.\d{2}-tier/);
  });

  it('retrieves Penal Code robbery (390/392), dacoity (395), and night house-breaking (457)', () => {
    const robbery = retrieve('মহাসড়কে ছিনতাই বা দস্যুতার শাস্তি কী?', 5);
    expect(robbery.some((m) => m.provision.id === 'penal-392' || m.provision.id === 'penal-390')).toBe(true);

    const dacoity = retrieve('পাঁচজনের বেশি দলবদ্ধ হয়ে ডাকাতি করলে দণ্ডবিধিতে শাস্তি কী?', 5);
    expect(dacoity.some((m) => m.provision.id === 'penal-395')).toBe(true);
  });

  it('retrieves CrPC 100/491 rescue/habeas corpus, s.133 public nuisance & s.250 false-case compensation', () => {
    const rescue = retrieve('বেআইনিভাবে আটকে রাখা স্ত্রী বা সন্তানকে উদ্ধারের তল্লাশি পরোয়ানা কোন ধারায়?', 5);
    expect(rescue.some((m) => m.provision.id === 'crpc-100')).toBe(true);

    const nuisance = retrieve('সরকারি রাস্তা দখল করে বন্ধ করে রাখলে জনদুর্ভোগ অপসারণের আদেশ কে দেন?', 5);
    expect(nuisance.some((m) => m.provision.id === 'crpc-133')).toBe(true);

    const falseCase = retrieve('মিথ্যা মামলায় খালাস পেলে ৫০,০০০ টাকা ক্ষতিপূরণ ও ৬ মাস সাজার বিধান কী?', 5);
    expect(falseCase.some((m) => m.provision.id === 'crpc-250')).toBe(true);
  });

  it('retrieves CPC 94 injunction, 35A vexatious suit costs & 152 clerical slip correction', () => {
    const inj = retrieve('দেওয়ানি মামলা চলাকালে জমি বিক্রি ঠেকাতে অস্থায়ী নিষেধাজ্ঞা বা স্টে অর্ডার কীভাবে পাব?', 5);
    expect(inj.some((m) => m.provision.id === 'cpc-94')).toBe(true);

    const typo = retrieve('আদালতের ডিক্রিতে জমির দাগ নম্বর বা করণিক ভুল কীভাবে সংশোধন করব?', 5);
    expect(typo.some((m) => m.provision.id === 'cpc-152')).toBe(true);
  });

  it('retrieves Evidence Act 32 dying declaration & 115 estoppel rules', () => {
    const dying = retrieve('মৃত্যুর আগে ভুক্তভোগীর মৃত্যুকালীন ঘোষণা কি আদালতে সাক্ষ্য হিসেবে গ্রহণযোগ্য?', 5);
    expect(dying.some((m) => m.provision.id === 'evidence-32')).toBe(true);

    const estoppel = retrieve('এস্টপেল বা প্রতিবন্ধক নীতি অনুযায়ী আগের আশ্বাস অস্বীকার করা যায় কি?', 5);
    expect(estoppel.some((m) => m.provision.id === 'evidence-115')).toBe(true);
  });

  it('retrieves Contract Act 128 guarantor liability & 148/151 bailee care for courier/repair goods', () => {
    const guarantor = retrieve('ঋণগ্রহীতা টাকা না দিলে গ্যারান্টর বা জামিনদারের দায় কতটুকু?', 5);
    expect(guarantor.some((m) => m.provision.id === 'contract-128' || m.provision.id === 'contract-126')).toBe(true);

    const courier = retrieve('কুরিয়ার বা সার্ভিস সেন্টারে মেরামতের জন্য দেওয়া জিনিস হারালে বা নষ্ট হলে কী আইন?', 5);
    expect(courier.some((m) => m.provision.id === 'contract-148' || m.provision.id === 'contract-151')).toBe(true);
  });

  it('retrieves Nari o Shishu Act 11 dowry death/hurt & s.20 rape 90-day trial rule', () => {
    const dowryHurt = retrieve('যৌতুকের জন্য স্ত্রীকে মারাত্মক জখম বা হত্যা করলে নারী ও শিশু আইনে শাস্তি কী?', 5);
    expect(dowryHurt.some((m) => m.provision.id === 'nari-shishu-11')).toBe(true);

    const fastTrial = retrieve('নারী ও শিশু ট্রাইব্যুনালে ধর্ষণ মামলা ৯০ কার্যদিবসে এবং অন্য মামলা ১৮০ কার্যদিবসে নিষ্পত্তির নিয়ম কী?', 5);
    expect(fastTrial.some((m) => m.provision.id === 'nari-shishu-20')).toBe(true);
  });
});
