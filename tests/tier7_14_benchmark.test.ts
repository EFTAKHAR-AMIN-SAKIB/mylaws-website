import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as answerRoute } from '../src/app/api/answer/route';
import { retrieve } from '../src/lib/retrieval';
import { createLegalWorkflow } from '../src/lib/workflow';

interface TierBenchmarkCase {
  id: string;
  query: string;
  expectedAnyOf: string[];
  label: string;
}

const TIER7_14_CASES: TierBenchmarkCase[] = [
  { id: 't7-tax-psr', query: 'ব্যাংক থেকে ২০ লাখ টাকার বেশি ঋণ নিতে বা জমি রেজিস্ট্রিতে কি PSR বা আয়কর রিটার্ন জমার প্রমাণ লাগে?', expectedAnyOf: ['tax-264'], label: 'Income Tax Act 2023 s.264 PSR' },
  { id: 't7-nid-correction', query: 'ভোটার আইডি বা এনআইডি কার্ডে নির্বাচন কমিশনের ভুলে নাম সংশোধন করতে কি টাকা লাগে?', expectedAnyOf: ['nid-8', 'nid-5'], label: 'NID Act 2010 free EC error correction' },
  { id: 't8-deposit-2026', query: 'ব্যাংক দেউলিয়া বা অবসায়ন হলে আমানত সুরক্ষা আইনে কত টাকা কত দিনের মধ্যে পাওয়া যায়?', expectedAnyOf: ['dep-protect-21', 'dep-protect-23'], label: 'Deposit Protection Act 2026 2 lakh / 7 working days' },
  { id: 't8-insurance-72', query: 'সব কাগজ জমা দেওয়ার ৯০ দিন পরও বীমা কোম্পানি দাবি না দিলে কি সুদ দিতে বাধ্য?', expectedAnyOf: ['ins-72'], label: 'Insurance Act 2010 s.72 Bank Rate + 5%' },
  { id: 't8-labour26-maternity', query: 'নতুন শ্রম সংশোধনী ২০২৬ অনুযায়ী প্রসূতি বা মাতৃত্বকালীন ছুটি কত দিন?', expectedAnyOf: ['labour-46', 'labour-45'], label: 'Labour Amendment 2026 120-day maternity leave' },
  { id: 't9-public-service', query: 'সরকারি কর্মচারীর বিরুদ্ধে দায়িত্ব সংক্রান্ত ফৌজদারি মামলায় চার্জশিটের আগে গ্রেপ্তারে কি অনুমতি লাগে?', expectedAnyOf: ['psa-41'], label: 'Public Service Act 2018 s.41 arrest approval' },
  { id: 't10-mediation-21b', query: 'মামলা করার আগে মামলাপূর্ব বাধ্যতামূলক মধ্যস্থতা চুক্তি কি আদালতের ডিক্রির মতো কার্যকর হয়?', expectedAnyOf: ['legalaid-21b', 'legalaid-21c'], label: 'Legal Aid 2026 ss.21B-21C pre-case mediation' },
  { id: 't11-gambling-2026', query: 'অনলাইন বেটিং বা জুয়ার সাইটে প্রচারণা চালালে ২০২৬ আইনে কী শাস্তি ও ওয়ালেট ফ্রিজ হয়?', expectedAnyOf: ['gambling-6', 'gambling-11', 'gambling-17', 'gambling-38'], label: 'Prevention of Gambling Act 2026' },
  { id: 't11-dpdp-erasure', query: 'কোম্পানি বা অ্যাপ থেকে আমার ব্যক্তিগত তথ্য ও ডেটা মুছে ফেলার অধিকার (Right to Erasure) কি আছে?', expectedAnyOf: ['dpdp-13', 'dpdp-5'], label: 'Personal Data Protection Act 2026 s.13' },
  { id: 't12-landref-60bigha', query: 'একটি পরিবার সর্বোচ্চ কত বিঘা কৃষি জমি রাখতে পারে এবং বর্গা চুক্তি কি বাধ্যতামূলক?', expectedAnyOf: ['landref-4', 'landref-8', 'landref-12'], label: 'Land Reforms Act 2023 60 bigha & borga' },
  { id: 't12-disapp-2026', query: 'আইনশৃঙ্খলা বাহিনীর পরিচয়ে কাউকে তুলে নিয়ে গুম করে গোপন আটককেন্দ্রে রাখলে শাস্তি কী?', expectedAnyOf: ['disapp-4', 'disapp-5', 'disapp-6', 'disapp-8'], label: 'Enforced Disappearance Prevention Act 2026' },
  { id: 't12-bmdc-quack', query: 'এমবিবিএস ছাড়াই নামের আগে ডাক্তার লিখে চিকিৎসা করলে বিএমডিসি আইনে কী শাস্তি?', expectedAnyOf: ['bmdc-22', 'bmdc-29'], label: 'BMDC Act 2010 ss.22 & 29' },
  { id: 't12-wppf-5pct', query: 'কোম্পানির নিট মুনাফার ৫ শতাংশ শ্রমিক অংশগ্রহণ তহবিল WPPF কীভাবে ভাগ হয়?', expectedAnyOf: ['labour-232', 'labour-234'], label: 'Labour Act WPPF 5% (80:10:10)' },
  { id: 't13-ict-econtract', query: 'When and where is an email e-contract legally deemed dispatched and received under ICT Act?', expectedAnyOf: ['ict-14', 'ict-15', 'ict-6', 'ict-7'], label: 'ICT Act 2006 e-contract validity & dispatch' },
  { id: 't13-telecom-ai', query: 'AI দিয়ে কণ্ঠস্বর বা বায়োমেট্রিক নকল করলে টেলিযোগাযোগ আইন ২০২৬ সংশোধনীতে শাস্তি কী?', expectedAnyOf: ['telecom-70'], label: 'Telecom Act 2026 s.70(3) AI voice cloning' },
  { id: 't13-btrc-sim', query: 'একজন নাগরিকের এনআইডির বিপরীতে সর্বোচ্চ কয়টি সিম রাখা যায় এবং NEIR কোড কী?', expectedAnyOf: ['btrc-sim-limit', 'btrc-neir-imei-16161', 'btrc-sim-verification-16001'], label: 'BTRC 10-SIM limit & NEIR' },
  { id: 't14-crpc-memo', query: 'পুলিশ কাউকে গ্রেপ্তার করলে ২০২৬ ফৌজদারি কার্যবিধি অনুযায়ী নেমপ্লেট, মেমো এবং ১২ ঘণ্টার মধ্যে উকিলের সুযোগ কি বাধ্যতামূলক?', expectedAnyOf: ['crpc-46a'], label: 'CrPC 2026 s.46A arrest memo & 12h lawyer access' },
  { id: 't14-crpc-shown-arrest', query: 'অন্য মামলায় কারাগারে থাকা আসামিকে শ্যোন অ্যারেস্ট (shown arrest) দেখাতে হলে কি আদালতে হাজির ও শুনানি লাগে?', expectedAnyOf: ['crpc-167a'], label: 'CrPC 2026 s.167A shown arrest hearing' },
  { id: 't14-acid-crime', query: 'এসিড নিক্ষেপ করে কারো মুখ বা চোখ ক্ষতি করলে এসিড অপরাধ দমন আইনে সর্বোচ্চ শাস্তি ও ক্ষতিপূরণ কী?', expectedAnyOf: ['acid-4', 'acid-5', 'acid-9'], label: 'Acid Crime Prevention Act 2002' },
  { id: 't14-mobile-court', query: 'ভ্রাম্যমাণ আদালত বা মোবাইল কোর্ট সর্বোচ্চ কত বছর জেল দিতে পারে এবং কোথায় আপিল করা যায়?', expectedAnyOf: ['mobile-court-6', 'mobile-court-8', 'mobile-court-13'], label: 'Mobile Court Act 2009 2-yr cap & appeal' },
];

describe('Tiers 7–14 Comprehensive Citizen Benchmark & Domain 9 Fallback Quality', () => {
  it('achieves >= 95% Top-3 retrieval accuracy across 20 real-world Tier 7–14 queries', () => {
    let passed = 0;
    const misses: string[] = [];

    for (const c of TIER7_14_CASES) {
      const top3 = retrieve(c.query, 3).map((m) => m.provision.id);
      if (top3.some((id) => c.expectedAnyOf.includes(id))) {
        passed += 1;
      } else {
        misses.push(`[${c.id}] (${c.label}) Expected one of: ${c.expectedAnyOf.join(', ')} | Got: ${top3.join(', ')}`);
      }
    }

    if (misses.length > 0) {
      console.warn('Tier 7–14 benchmark misses:\n  ' + misses.join('\n  '));
    }

    const accuracy = (passed / TIER7_14_CASES.length) * 100;
    console.log(`TIER 7–14 BENCHMARK: ${passed}/${TIER7_14_CASES.length} (${accuracy.toFixed(1)}%)`);
    expect(accuracy).toBeGreaterThanOrEqual(95);
  });

  it('surfaces competent forum, statutory deadline, and related provisions in Domain 9 deterministic fallback', () => {
    const query = 'ব্যাংক দেউলিয়া বা অবসায়ন হলে আমানত সুরক্ষা আইনে কত টাকা কত দিনের মধ্যে পাওয়া যায়?';
    const matches = retrieve(query, 3).map((m) => m.provision);
    const workflow = createLegalWorkflow(
      { requestId: 't8-fallback-check', originalMessage: query, language: 'bn', facts: [] },
      'online',
      matches
    );

    expect(workflow.status).toBe('completed');
    expect(workflow.checklist.length).toBeGreaterThanOrEqual(2);
    // The forum and the free helpline are steps of the answer, in plain words.
    expect(workflow.checklist.some((step) => step.id === 'step-retrieved-forum' && (step.sourceIds?.length ?? 0) > 0)).toBe(true);
    expect(workflow.checklist.some((step) => step.text.includes('১৬৬৯৯'))).toBe(true);
  });

  it.skipIf(process.env.RUN_LIVE_QA !== 'true')(
    'produces natural Bengali guided AI answers for live Tier 13 Telecom & Tier 14 CrPC 2026 questions',
    async () => {
      const cases = [
        {
          query: 'পুলিশ কাউকে গ্রেপ্তার করলে ২০২৬ ফৌজদারি কার্যবিধি অনুযায়ী নেমপ্লেট, মেমো এবং ১২ ঘণ্টার মধ্যে উকিলের সুযোগ কি বাধ্যতামূলক?',
          facts: [
            { fieldId: 'district', value: 'ঢাকা', status: 'user_confirmed', provenance: 'user' },
            { fieldId: 'incident_type', value: 'arrest', status: 'user_confirmed', provenance: 'user' },
          ],
        },
        {
          query: 'AI দিয়ে কারো কণ্ঠস্বর নকল করে ফোনে প্রতারণা করলে টেলিযোগাযোগ আইনের ২০২৬ সংশোধনীতে শাস্তি কী?',
          facts: [],
        },
        {
          query: 'ব্যাংক দেউলিয়া বা অবসায়ন হলে আমানত সুরক্ষা আইনে কত টাকা কত দিনের মধ্যে পাওয়া যায়?',
          facts: [],
        },
      ];

      for (let i = 0; i < cases.length; i += 1) {
        const req = new NextRequest('http://localhost:3000/api/answer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-forwarded-for': `127.0.10.${i + 1}` },
          body: JSON.stringify({ originalMessage: cases[i].query, language: 'bn', facts: cases[i].facts }),
        });
        const res = await answerRoute(req);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(['completed', 'clarifying']).toContain(data.status);
        expect(['online_meta', 'online_guided_fallback']).toContain(data.engineProvenance);
        expect(data.plainLanguageExplanation?.meaning?.length).toBeGreaterThan(30);
        expect(data.relevantProvisions?.length).toBeGreaterThan(0);
        console.log(`LIVE QA [${i + 1}] status=${data.status} provenance=${data.engineProvenance} sources=${data.relevantProvisions.map((p: any) => p.id).join(',')}`);
        console.log(`  answer: ${String(data.plainLanguageExplanation?.meaning).slice(0, 260)}`);
      }
    },
    45000
  );
});
