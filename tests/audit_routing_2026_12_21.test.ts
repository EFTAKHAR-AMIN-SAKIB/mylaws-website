import { describe, expect, it } from 'vitest';
import { createLegalWorkflow } from '../src/lib/workflow';
import { findMeaningProblems } from '../src/lib/meaning';
import { parseSectionRequest, missingSectionRequest } from '../src/lib/sectionLookup';
import { planRetrieval, requestForWorkflow } from '../src/lib/answerRetrieval';

/** The same path as /api/answer without a model: retrieval, then the workflow on the top 3 matches. */
async function run(q: string, language: 'en' | 'bn' = 'en', facts: { fieldId: string; value: string }[] = []) {
  const request = { requestId: 't', originalMessage: q, language, facts: facts.map((f) => ({ ...f, status: 'user_confirmed', provenance: 'user_input' })), conversationHistory: [] } as any;
  const plan = await planRetrieval(q, [], {});
  return createLegalWorkflow(requestForWorkflow(request, plan), 'online', plan.matches.map((m) => m.provision).slice(0, 3));
}
const issue = (r: any) => r.userFacts.find((f: any) => f.fieldId === 'issue_type')?.value;

// Each case below answered the wrong question in the audit of 2026-12-21.
describe('audit 2026-12-21: each question gets its own answer', () => {
  it('an accident at work is a compensation question, not unpaid wages', async () => {
    const r = await run('I was injured at the factory and lost a finger. Is the employer liable?', 'en', [{ fieldId: 'employment', value: 'private' }]);
    expect(issue(r)).toBe('workplace_injury');
    expect(JSON.stringify(r)).toContain('labour-150');
    expect(JSON.stringify(r)).not.toMatch(/unpaid wage/i);
    const bn = await run('কারখানায় মেশিনে কাজ করতে গিয়ে দুর্ঘটনায় আমার আঙুল কেটে গেছে, মালিক কি ক্ষতিপূরণ দেবে?', 'bn');
    expect(issue(bn)).toBe('workplace_injury');
  });

  it('money taken from bKash is wallet fraud, not sextortion', async () => {
    const r = await run('Someone hacked my bKash and took 20,000 taka. What can I do?');
    expect(issue(r)).toBe('mfs_account_fraud');
    expect(JSON.stringify(r)).toContain('cyber-prot-24');
    expect(JSON.stringify(r)).not.toMatch(/intimate|pornography/i);
    expect(issue(await run('বিকাশ থেকে প্রতারক ওটিপি নিয়ে টাকা তুলে নিয়েছে', 'bn'))).toBe('mfs_account_fraud');
  });

  it('the Bangla bKash OTP demo question is wallet fraud, not photo blackmail', async () => {
    for (const q of [
      'একজন বিকাশ অফিসার পরিচয় দিয়ে ফোন করে আমার OTP নিয়ে নেয়, তারপর অ্যাকাউন্ট থেকে ২০,০০০ টাকা চলে গেছে। এখন কী করব?',
      'Someone pretending to be a bKash agent got my OTP and 20,000 taka is gone from my account.',
    ]) {
      const r = await run(q, /[\u0980-\u09FF]/.test(q) ? 'bn' : 'en');
      expect(issue(r)).toBe('mfs_account_fraud');
      expect(JSON.stringify(r)).not.toMatch(/intimate|অন্তরঙ্গ|ব্ল্যাকমেইল/i);
    }
  });

  it('a cyber law in the search results alone never gives the photo-blackmail template', async () => {
    const r = await run('Someone made a fake Facebook profile with my name and is posting nonsense. What can I do?');
    expect(issue(r)).not.toBe('cyber_blackmail_intimate_media');
    const t = await run('someone is threatening to post my photos online');
    expect(issue(t)).toBe('cyber_blackmail_intimate_media');
  });

  it('a finger cut off by a machine finds the injury sections, not lay-off pay', async () => {
    const plan = await planRetrieval('A machine at my factory cut off my finger while I was working. Does the employer have to pay compensation?', [], {});
    expect(plan.matches.slice(0, 3).map((m) => m.provision.id)).toContain('labour-150');
  });

  it('everyday street and phone problems each get their own answer', async () => {
    const cases: [string, 'en' | 'bn', string, string][] = [
      ['রাতে রিকশায় যাওয়ার সময় ছিনতাইকারীরা ছুরি দেখিয়ে আমার মানিব্যাগ আর ফোন নিয়ে গেছে। মামলা করব কীভাবে?', 'bn', 'street_robbery_snatching', 'penal-392'],
      ['Muggers pulled a knife and took my wallet and phone while I was on a rickshaw at night. How do I file a case?', 'en', 'street_robbery_snatching', 'crpc-154'],
      ['লাইসেন্স ছাড়া মোটরসাইকেল চালানোর জন্য ট্রাফিক পুলিশ আমার কাছে ২০,০০০ টাকা চাইছে, কোনো স্লিপ বা কাগজ দিচ্ছে না। আইনে জরিমানা কত, আর এখন কী করব?', 'bn', 'traffic_licence_fine', 'road-66'],
      ['Traffic police stopped me for riding a motorbike without a licence and want 20,000 taka with no receipt. What is the legal fine?', 'en', 'traffic_licence_fine', 'road-66'],
      ['একজন অপরিচিত লোক ফেসবুকে প্রতিদিন আমাকে অশ্লীল মেসেজ দিয়ে হয়রানি করছে, ব্লক করলে নতুন আইডি খুলে আবার করে। আমি কী করতে পারি?', 'bn', 'online_harassment', 'telecom-69'],
      ['A stranger keeps sending me obscene messages on Facebook every day. What can I do?', 'en', 'online_harassment', 'telecom-69'],
      ['A man in my area keeps threatening to kill me, on the phone and in person. What should I do to stay safe?', 'en', 'police_gd_threat', 'penal-506'],
    ];
    for (const [q, lang, want, section] of cases) {
      const r = await run(q, lang);
      expect(issue(r), q).toBe(want);
      expect(JSON.stringify(r), q).toContain(section);
    }
    // A road accident is not a traffic-fine question, and photo blackmail is not plain harassment.
    expect(issue(await run('Traffic police say my licence is fake after a bus hit my car and injured me'))).not.toBe('traffic_licence_fine');
    expect(issue(await run('my ex keeps messaging me on facebook threatening to leak my private photos'))).toBe('cyber_blackmail_intimate_media');
  });

  it('a landlord evicting a tenant is rent law, not land dispossession', async () => {
    for (const [q, lang] of [
      ['My landlord wants to evict me from my flat without any notice. What can I do?', 'en'],
      ['বাড়িওয়ালা কোনো নোটিশ ছাড়াই আমাকে বাসা থেকে বের করে দিতে চায়। আমি কী করতে পারি?', 'bn'],
      ['Landlord cut off our water and gas to force us out of the house', 'en'],
    ] as const) {
      const r = await run(q, lang);
      expect(issue(r), q).toBe('tenant_eviction');
      expect(JSON.stringify(r), q).toContain('rent-control-18');
      expect(JSON.stringify(r), q).not.toMatch(/land-crime|Specific Relief/);
    }
    // Moving out and asking for the advance back stays the advance-refund answer.
    expect(issue(await run('বাসা ছেড়ে দিয়েছি, কিন্তু বাড়িওয়ালা অগ্রিম ভাড়ার টাকা ফেরত দিচ্ছে না', 'bn'))).toBe('rent_advance_refund');
  });

  it('a threat to leak intimate photos still gets the sextortion answer', async () => {
    const r = await run('my ex is threatening to leak my private photos unless I pay him on bKash');
    expect(issue(r)).toBe('cyber_blackmail_intimate_media');
  });

  it('"not telling us where he is" is an arrest in Bangladesh, not a US matter', async () => {
    const r = await run('Police arrested my brother last night and are not telling us where he is.');
    expect(r.status).toBe('completed');
    expect(r.checklist.some((s: any) => s.id === 'step-rights-habeas')).toBe(true);
  });

  it('another country’s law is outside scope even when asked from Bangladesh', async () => {
    const r = await run('How do I file a US tax return from Bangladesh?');
    expect(r.status).toBe('unsupported');
    expect(r.isOutOfScope).toBe(true);
  });

  it('a section the corpus does not hold is named as missing, never answered with another', async () => {
    expect(missingSectionRequest('What does section 999 of the Labour Act say about overtime?')?.section).toBe('999');
    const r = await run('What does section 999 of the Labour Act say about overtime?');
    expect(r.status).toBe('unsupported');
    expect(r.groundingLevel).toBe('general_guidance');
    expect(r.explanation[0].text).toContain('Section 999');
    expect(missingSectionRequest('শ্রম আইনের ধারা ৯৯৯ কী বলে?')?.section).toBe('999');
  });

  it('a section the corpus holds is answered normally', async () => {
    expect(parseSectionRequest('What is the punishment under Section 420 of the Penal Code?')?.actId).toBe('act_penal_code_1860');
    expect(missingSectionRequest('What is the punishment under Section 420 of the Penal Code?')).toBeNull();
    expect(missingSectionRequest('Labour Act section 124A conciliation')).toBeNull();
    expect(missingSectionRequest('What does Article 33 of the Constitution say?')).toBeNull();
  });

  it('dowry violence keeps the protection order and the 109 helpline', async () => {
    const r = await run('আমার স্বামী আমাকে মারধর করে এবং যৌতুক চায়। আমি কী করতে পারি?', 'bn');
    const ids = r.checklist.map((s: any) => s.id);
    expect(ids).toContain('step-dv-protection-order');
    expect(ids).toContain('step-dv-helpline-109');
  });

  it('a husband asking about divorce gets dower-on-divorce and custody, not the wife-side template', async () => {
    const r = await run('আমার স্ত্রী আমাকে তালাক দিতে চায়, দেনমোহর কত দিতে হবে আর বাচ্চা কার কাছে থাকবে?', 'bn');
    expect(issue(r)).toBe('divorce_dower_custody');
    const text = JSON.stringify(r);
    expect(text).toContain('mflo-10');
    expect(text).toContain('guardians-17');
    expect(text).not.toContain('বাবার বাড়ির যে এলাকায়');
  });

  it('child custody is a family question, never the arrest template', async () => {
    const r = await run('Who gets custody of my son after divorce?');
    expect(issue(r)).toBe('child_custody');
    expect(JSON.stringify(r)).toContain('guardians-17');
  });

  it('a landlord keeping the advance gets rent law and legal-aid mediation', async () => {
    for (const [q, lang] of [
      ['আমার বাড়িওয়ালা বাসা ছাড়ার পর অগ্রিম টাকা ফেরত দিচ্ছে না', 'bn'],
      ['My landlord is not returning my advance after I moved out', 'en'],
    ] as const) {
      const r = await run(q, lang);
      expect(issue(r)).toBe('rent_advance_refund');
      const text = JSON.stringify(r);
      expect(text).toContain('premises-rent-10');
      expect(text).toContain('legalaid-21b');
    }
  });

  it('someone occupying ancestral land is a dispossession (SRA s.9), not a mutation', async () => {
    const r = await run('Someone has occupied my ancestral land and built a wall. What should I do?');
    expect(issue(r)).toBe('land_dispossession_recovery');
    expect(JSON.stringify(r)).toContain('sra-9');
  });

  it('the cheating section answer lists no unrelated robbery sections', async () => {
    const r = await run('What does section 420 of the penal code say?');
    const ids = new Set([...r.checklist, ...r.explanation].flatMap((c) => c.sourceIds as string[]));
    expect([...ids].some((id) => /penal-(?:390|391|392|395)/.test(String(id)))).toBe(false);
    expect(JSON.stringify(r)).not.toContain('constitution-31');
  });
});


describe('audit 2026-12-21: inheritance shares are never invented', () => {
  it('rejects a share between heirs that no source states', () => {
    const problems = findMeaningProblems({
      answer: 'মুসলিম আইনে প্রতি দুই ভাইয়ের সমান সম্পত্তি এক বোন পাবে। বাকিটা আদালত ঠিক করবে।',
      question: 'বাবা মারা গেছেন, আমরা দুই ভাই এক বোন। উত্তরাধিকার সম্পত্তি কীভাবে ভাগ হবে?',
      language: 'bn',
      sources: [{ id: 'x', text: 'Muslim inheritance follows Shariat.' }],
    });
    expect(problems.some((p) => p.kind === 'inheritance_share')).toBe(true);
  });

  it('allows a general sentence and anything outside inheritance', () => {
    expect(
      findMeaningProblems({
        answer: 'ভাগ নির্ভর করে কে কে ওয়ারিশ আছেন তার ওপর; একজন আইনজীবী বা ১৬৬৯৯ হিসাব করে দেবে।',
        question: 'বাবার সম্পত্তি উত্তরাধিকার সূত্রে কীভাবে ভাগ হবে?',
        language: 'bn',
        sources: [],
      }).filter((p) => p.kind === 'inheritance_share')
    ).toEqual([]);
    expect(
      findMeaningProblems({
        answer: 'Your wife and you have equal rights to apply to the court.',
        question: 'Can my wife and I both apply?',
        language: 'en',
        sources: [],
      }).filter((p) => p.kind === 'inheritance_share')
    ).toEqual([]);
  });
});
