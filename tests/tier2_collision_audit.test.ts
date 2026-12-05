import { describe, it, expect } from 'vitest';
import { retrieve } from '../src/lib/retrieval';

describe('Tier-2 Civil, Multi-Faith Family & Citizen Services Retrieval', () => {
  it('retrieves Contract Act Sec 65/73 for advance refund & breach of contract', () => {
    const res = retrieve('চুক্তি বাতিল হলে অগ্রিম বা বায়নার টাকা ফেরত পাব কীভাবে', 3).map((m) => m.provision.id);
    expect(res.some((id) => id === 'contract-65' || id === 'contract-73' || id === 'contract-55')).toBe(true);
  });

  it('retrieves Limitation Act for condonation of delay and time-barred suits', () => {
    const res = retrieve('আপিল করতে দেরি হলে তামাদি আইনে বিলম্ব মওকুফ পাওয়া যায় কি', 3).map((m) => m.provision.id);
    expect(res.some((id) => id === 'limitation-5' || id === 'limitation-3')).toBe(true);
  });

  it('retrieves Hindu Marriage & Hindu Women Property laws without confusing with Muslim laws', () => {
    const marriage = retrieve('হিন্দু বিবাহ নিবন্ধন ও সনদ পাওয়ার নিয়ম কী', 3).map((m) => m.provision.id);
    const widow = retrieve('স্বামীর সম্পত্তিতে হিন্দু বিধবা নারীর অংশ কতটুকু', 3).map((m) => m.provision.id);

    expect(marriage.some((id) => id.startsWith('hindu-marriage-'))).toBe(true);
    expect(widow.some((id) => id.startsWith('hindu-property-'))).toBe(true);
  });

  it('retrieves Christian Marriage & Divorce Act provisions accurately', () => {
    const res = retrieve('খ্রিস্টান বিবাহবিচ্ছেদ ও মামলা চলাকালীন স্ত্রীর ভরণপোষণের নিয়ম কী', 3).map((m) => m.provision.id);
    expect(res.some((id) => id.startsWith('divorce-1869-') || id.startsWith('christian-marriage-'))).toBe(true);
  });

  it('retrieves Birth & Death Registration Act Sec 15 for certificate correction', () => {
    const res = retrieve('জন্ম সনদে নাম বা জন্ম তারিখ ভুল থাকলে সংশোধন করব কীভাবে', 3).map((m) => m.provision.id);
    expect(res.some((id) => id === 'birth-death-15' || id === 'birth-death-11')).toBe(true);
  });

  it('retrieves Power of Attorney Act and SAT Act Pre-emption & Mutation provisions', () => {
    const poa = retrieve('বিদেশ থেকে প্রবাসী পাওয়ার অব অ্যাটর্নি দিলে কীভাবে সত্যায়ন ও রেজিস্ট্রি করব', 3).map((m) => m.provision.id);
    const preempt = retrieve('শরিককে না জানিয়ে বাইরের লোকের কাছে জমি বিক্রি করলে অগ্রক্রয় মামলা করব কীভাবে', 3).map((m) => m.provision.id);

    expect(poa.some((id) => id.startsWith('poa-'))).toBe(true);
    expect(preempt).toContain('sat-96');
  });

  it('retrieves RTI Act Sec 24/25/27 when government office refuses information', () => {
    const res = retrieve('তথ্য অধিকার আইনে সরকারি অফিস তথ্য না দিলে আপিল ও জরিমানার বিধান কী', 3).map((m) => m.provision.id);
    expect(res.some((id) => id === 'rti-24' || id === 'rti-25' || id === 'rti-27')).toBe(true);
  });

  it('retrieves Child Marriage Restraint Act Sec 4/8/11 for halting child marriage', () => {
    const res = retrieve('এলাকায় বাল্যবিবাহ বন্ধ করতে হলে কোন কর্মকর্তাকে জানাব ও শাস্তি কী', 3).map((m) => m.provision.id);
    expect(res.some((id) => id.startsWith('child-marriage-'))).toBe(true);
  });
});
