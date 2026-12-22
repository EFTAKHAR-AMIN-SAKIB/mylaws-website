/**
 * Wave 0.7 (docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md): procedures.json (schema in roadmap 3.1) is wired
 * through compile/export, retrieval, the model prompt and claim grounding. Wave 1.1 filled it with the four
 * birth/death registration procedures; a procedure must reach the model only with its legal basis and ground
 * its numbers, and a question outside those topics must behave exactly as before.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canonicalProcedures, provisions, type Procedure } from '@/data/legal';
import { planRetrieval } from '@/lib/answerRetrieval';
import {
  procedureForModel,
  procedureGroundingText,
  procedureSourceIds,
  proceduresForSources,
  retrieveProcedures,
} from '@/lib/procedures';
import { clearMetaResponseCache, generateMetaVerifiedAnswer, resetCircuitBreakers } from '@/lib/meta';
import { validateProcedures } from '../scripts/validate_procedures.mjs';

const root = path.resolve(__dirname, '..');
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const byId = (id: string) => provisions.find((p) => p.id === id)!;

/** A test-only procedure on labour-123 (not legal content; never written to the corpus). */
function fixture(overrides: Partial<Procedure> = {}): Procedure {
  return {
    id: 'proc_test_unpaid_wages_claim',
    lifeStage: 'work_livelihood',
    topic: 'unpaid_wages',
    title: { bn: 'বকেয়া মজুরির দাবি', en: 'Claiming unpaid wages' },
    legalBasis: ['labour-123'],
    office: 'office_type_labour_court',
    online: null,
    documents: [{ bn: 'নিয়োগপত্র', en: 'Appointment letter' }],
    fees: [{ condition: { bn: 'আবেদন ফি', en: 'Application fee' }, amountBdt: 300, sourceId: 'labour-123' }],
    timeLimit: { bn: 'মজুরি মেয়াদ শেষের 7 কর্মদিবসের মধ্যে', en: 'Within 7 working days after the wage period', sourceId: 'labour-123' },
    steps: [
      { order: 1, bn: 'মালিককে লিখিতভাবে জানান', en: 'Ask the employer in writing', sourceId: 'labour-123' },
      { order: 2, bn: 'সব কাগজের ফটোকপি রাখুন', en: 'Keep a photocopy of every paper' },
    ],
    ifRefused: null,
    draftType: null,
    sourceUrls: ['https://bdlaws.minlaw.gov.bd/act-952.html'],
    retrievalDate: '2026-12-14',
    reviewStatus: 'auto_checked',
    contentHash: 'test',
    ...overrides,
  };
}

describe('procedures.json (Wave 1.1: birth and death registration)', () => {
  const WAVE1 = ['proc_birth_certificate_correction', 'proc_birth_late_registration', 'proc_birth_registration', 'proc_death_registration'];

  it('web and app copies match, version.json counts them, and the Wave 1.1 procedures are there', () => {
    const web = readJson('src/data/corpus/procedures.json');
    expect(readJson('flutter-app/assets/corpus/procedures.json')).toEqual(web);
    expect(readJson('src/data/corpus/version.json').procedureCount).toBe(web.length);
    expect(canonicalProcedures.map((p) => p.id).sort()).toEqual(expect.arrayContaining(WAVE1));
  });

  it('the shipped file passes the validator, and no agent set a human review state', () => {
    expect(() => validateProcedures(canonicalProcedures, new Set(provisions.map((p) => p.id)))).not.toThrow();
    for (const p of canonicalProcedures.filter((x) => WAVE1.includes(x.id))) expect(p.reviewStatus).toBe('auto_checked');
  });

  it('every Wave 1.1 fee comes from the ORGBDR fee schedule or rule 21 of the Rules 2018 (no invented amounts)', () => {
    const procs = canonicalProcedures.filter((p) => [...WAVE1, 'proc_birth_death_certificate_duplicate'].includes(p.id));
    const fees = procs.flatMap((p) => p.fees);
    expect(fees.length).toBeGreaterThan(0);
    for (const f of fees) {
      expect(['birth-death-fee-schedule', 'birth-death-rules-2018-21']).toContain(f.sourceId);
      // Taka amounts only from the schedule; a mission's US-dollar fee has no taka amount.
      expect([0, 25, 50, 100, null]).toContain(f.amountBdt);
      if (f.amountBdt === null) expect(f.condition.en).toMatch(/US dollar/);
    }
    // The schedule's own text, and the rule 21 table, carry every amount the procedures state.
    const schedule = byId('birth-death-fee-schedule').quote;
    for (const amount of ['২৫ টাকা', '৫০ টাকা', '১০০ টাকা', 'বিনা ফিসে']) expect(schedule).toContain(amount);
    const rule21 = byId('birth-death-rules-2018-21').quote;
    for (const amount of ['২৫ টাকা', '৫০ টাকা', '১০০ টাকা', 'বিনা ফিসে', '১ মার্কিন ডলার', '২ মার্কিন ডলার']) expect(rule21).toContain(amount);
  });

  it('Wave 1.1: the documents come from rules 9 and 11 of the Rules 2018, and nothing waits on the Rules any more', () => {
    for (const id of WAVE1) {
      const p = canonicalProcedures.find((x) => x.id === id)!;
      expect(p.documents.length, id).toBeGreaterThan(0);
      // The Rules 2018 gazette PDF (orgbdr 3a0794717d…) is no longer listed as blocked.
      expect(JSON.stringify((p as unknown as { blockedSources?: unknown }).blockedSources ?? []), id).not.toContain("3a0794717d964d90a71794fb8c81857d");
    }
    const birth = canonicalProcedures.find((x) => x.id === 'proc_birth_registration')!;
    expect(birth.legalBasis).toContain('birth-death-rules-2018-9');
    expect(birth.steps.map((s) => s.en).join(' ')).toMatch(/15 working days/);
    const late = canonicalProcedures.find((x) => x.id === 'proc_birth_late_registration')!;
    expect(late.documents.map((d) => d.en).join(' ')).toMatch(/EPI/);
    const death = canonicalProcedures.find((x) => x.id === 'proc_death_registration')!;
    expect(death.documents.map((d) => d.en).join(' ')).toMatch(/burial or cremation receipt/);
    expect(death.steps.map((s) => s.en).join(' ')).toMatch(/3 July 2006/);
    const copy = canonicalProcedures.find((x) => x.id === 'proc_birth_death_certificate_duplicate')!;
    expect(copy.reviewStatus).toBe('auto_checked');
    expect(copy.timeLimit?.sourceId).toBe('birth-death-rules-2018-13');
    // Every Rules 2018 provision quotes the converted gazette text, never memory.
    for (const n of [3, 9, 10, 11, 12, 13, 15, 21, 22]) {
      const q = byId(`birth-death-rules-2018-${n}`).quote.normalize('NFC');
      expect(q.startsWith(`${String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d])}।`), `rule ${n}`).toBe(true);
    }
  });

  it('a wage question carries no procedure (none rests on the Labour Act yet)', async () => {
    const plan = await planRetrieval('amar company 2 mash beton dey nai', []);
    expect(plan.matches.length).toBeGreaterThan(0);
    expect(plan.procedures).toEqual([]);
  });

  it('birth and death registration questions carry the matching procedure', async () => {
    const cases: Array<[string, string]> = [
      ['জন্ম সনদে বাবার নাম ভুল, কিভাবে সংশোধন করব?', 'proc_birth_certificate_correction'],
      ['How do I correct my date of birth on my birth certificate and what is the fee?', 'proc_birth_certificate_correction'],
      ['How do I register my baby\'s birth in Bangladesh?', 'proc_birth_registration'],
      ['আমার বয়স ২২ বছর, জন্ম নিবন্ধন করা হয়নি, এখন কী করব?', 'proc_birth_late_registration'],
      ['How do I register a death and get a death certificate?', 'proc_death_registration'],
      ['mrittu sonod kivabe tulbo', 'proc_death_registration'],
      ['জন্ম সনদ হারিয়ে গেছে, নতুন কপি কিভাবে পাব?', 'proc_birth_death_certificate_duplicate'],
      ['jonmo sonod hariye geche', 'proc_birth_death_certificate_duplicate'],
      ['মৃত্যু সনদ পেতে কি কি কাগজ লাগে?', 'proc_death_registration'],
      ['দুইটি জন্ম নিবন্ধন হয়ে গেছে কী করব', 'proc_birth_certificate_correction'],
    ];
    for (const [q, id] of cases) {
      const plan = await planRetrieval(q, []);
      expect(plan.procedures.map((p) => p.id), q).toContain(id);
    }
  });

  it('the validator accepts the empty file', () => {
    expect(() => validateProcedures([], new Set(provisions.map((p) => p.id)))).not.toThrow();
  });
});

describe('procedures.json (Wave 1.3: NID correction and lost/damaged reissue)', () => {
  const WAVE1_NID = ['proc_nid_correction', 'proc_nid_lost'];

  it('ships proc_nid_correction and proc_nid_lost as auto_checked with no invented BDT fees', () => {
    const nidProcs = canonicalProcedures.filter((p) => WAVE1_NID.includes(p.id));
    expect(nidProcs.map((p) => p.id).sort()).toEqual(WAVE1_NID);
    for (const p of nidProcs) {
      expect(p.reviewStatus).toBe('auto_checked');
      expect(p.timeLimit).toBeNull();
      for (const f of p.fees) {
        expect([0, null]).toContain(f.amountBdt);
      }
    }
    const corr = nidProcs.find((p) => p.id === 'proc_nid_correction')!;
    expect(corr.draftType).toBe('nid_correction_statement');
    expect(corr.documents.length).toBeGreaterThan(0);
    const lost = nidProcs.find((p) => p.id === 'proc_nid_lost')!;
    expect(lost.draftType).toBeNull();
  });

  it('NID correction and lost-card questions carry the matching procedure', async () => {
    const cases: Array<[string, string]> = [
      ['আমার এনআইডি কার্ডে নামের বানান ভুল, কীভাবে সংশোধন করব?', 'proc_nid_correction'],
      ['What documents do I need to correct my father\'s name on my NID card?', 'proc_nid_correction'],
      ['আমার এনআইডি কার্ড হারিয়ে গেছে, নতুন কার্ড (রিইস্যু) কীভাবে তুলব?', 'proc_nid_lost'],
      ['amar voter id card hariye gese reissue korbo kivabe', 'proc_nid_lost'],
      ['My NID card is damaged, how do I get a reissued card?', 'proc_nid_lost'],
    ];
    for (const [q, id] of cases) {
      const plan = await planRetrieval(q, []);
      expect(plan.procedures.map((p) => p.id), q).toContain(id);
    }
  });
});

describe('procedures.json (Wave 1.4: e-Passport application and fees)', () => {
  it('ships proc_epassport_application (and defers proc_epassport_correction) with official update date on every fee row', () => {
    const proc = canonicalProcedures.find((p) => p.id === 'proc_epassport_application');
    expect(proc).toBeDefined();
    expect(canonicalProcedures.find((p) => p.id === 'proc_epassport_correction')).toBeUndefined();
    expect(proc!.reviewStatus).toBe('auto_checked');
    expect(proc!.fees.length).toBe(12);
    const schedule = byId('passport-dip-fee-schedule').quote;
    expect(schedule).toContain('19 জানুয়ারী 2020');
    for (const f of proc!.fees) {
      expect(f.sourceId).toBe('passport-dip-fee-schedule');
      expect(f.condition.bn).toContain('১৯ জানুয়ারি ২০২০');
      expect(f.condition.en).toContain('19 January 2020');
      expect([4025, 5750, 6325, 8050, 8625, 10350, 12075, 13800]).toContain(f.amountBdt);
    }
  });

  it('e-Passport application, fee, and reissue questions carry proc_epassport_application', async () => {
    const cases = [
      'ই-পাসপোর্ট করতে কী কী কাগজপত্র লাগে ও ফি কত?',
      'What is the fee and procedure for a 48-page 5-year e-Passport in Bangladesh?',
      'epassport korte ki ki kagoj lage',
      'How do I reissue or renew my Bangladesh passport?',
    ];
    for (const q of cases) {
      const plan = await planRetrieval(q, []);
      expect(plan.procedures.map((p) => p.id), q).toContain('proc_epassport_application');
    }
  });

  it('includes the Wave 1.5 Education Board certificate correction procedure strictly scoped to verified statutes', () => {
    const proc = canonicalProcedures.find((p) => p.id === 'proc_board_certificate_correction');
    expect(proc).toBeDefined();
    expect(proc!.reviewStatus).toBe('auto_checked');
    expect(proc!.legalBasis).toContain('edu-board-1961-18');
    expect(proc!.legalBasis).toContain('edu-board-1961-39');
    expect(proc!.draftType).toBe('board_certificate_correction');
    // Blocked Dhaka Board rules/fees/time limits must NEVER be invented from memory
    expect(proc!.documents).toEqual([]);
    expect(proc!.fees).toEqual([]);
    expect(proc!.timeLimit).toBeNull();
    expect((proc as any).blockedSources?.length).toBeGreaterThanOrEqual(3);
    // Duplicate board procedure stays deferred while Board duplicate regulations/fees are blocked
    expect(canonicalProcedures.find((p) => p.id === 'proc_board_certificate_duplicate')).toBeUndefined();
  });

  it('retrieves proc_board_certificate_correction for JSC/SSC/HSC correction questions in Bangla, Banglish and English', async () => {
    const cases = [
      'আমার এসএসসি সার্টিফিকেটে বাবার নামের বানান ভুল হয়েছে, বোর্ড থেকে কীভাবে সংশোধন করব এবং কী কী কাগজ লাগবে?',
      'জেএসসি, এসএসসি ও এইচএসসি সনদে মায়ের নাম ও জন্মতারিখ ভুল এসেছে, শিক্ষা বোর্ডে নাম সংশোধনের নিয়ম কী?',
      'amar jsc ssc ar hsc certificate e babar nam bhul ache, board theke kivabe thik korbo?',
      "My father's name is spelled wrong on my JSC, SSC, and HSC certificates—how do I apply to the education board to correct it?",
    ];
    for (const q of cases) {
      const plan = await planRetrieval(q, []);
      expect(plan.procedures.map((p) => p.id), q).toContain('proc_board_certificate_correction');
    }
  });
});

describe('procedure validator (roadmap 3.1 + section 9 gates)', () => {
  const ids = new Set(provisions.map((p) => p.id));

  it('accepts a well-formed procedure', () => {
    const { contentHash: _h, ...p } = fixture();
    expect(() => validateProcedures([p], ids)).not.toThrow();
  });

  it('rejects a fee, deadline or legal basis that does not trace to a provision', () => {
    const badFee = fixture({ fees: [{ condition: { bn: 'ফি', en: 'Fee' }, amountBdt: 50, sourceId: 'no-such-section' }] });
    expect(() => validateProcedures([badFee], ids)).toThrow(/fees\[0\].*no-such-section/);
    const badDeadline = fixture({ timeLimit: { bn: 'x', en: 'x', sourceId: '' } });
    expect(() => validateProcedures([badDeadline], ids)).toThrow(/timeLimit/);
    expect(() => validateProcedures([fixture({ legalBasis: [] })], ids)).toThrow(/legalBasis/);
  });

  it('rejects duplicate ids, unordered steps, non-https sources and agent-invented review states', () => {
    expect(() => validateProcedures([fixture(), fixture()], ids)).toThrow(/duplicate id/);
    const unordered = fixture({ steps: [{ order: 2, bn: 'ক', en: 'a' }] });
    expect(() => validateProcedures([unordered], ids)).toThrow(/order must be 1/);
    expect(() => validateProcedures([fixture({ sourceUrls: ['http://example.com'] })], ids)).toThrow(/sourceUrls/);
    expect(() => validateProcedures([fixture({ reviewStatus: 'draft' as any })], ids)).toThrow(/reviewStatus/);
  });
});

describe('procedure retrieval', () => {
  const pool = [
    fixture(),
    fixture({ id: 'proc_test_other', topic: 'birth_registration', legalBasis: ['birth-death-15'], title: { bn: 'জন্ম', en: 'Birth' } }),
  ];

  it('offers a procedure only when one of its legal-basis provisions was retrieved', () => {
    expect(retrieveProcedures('unpaid wages', [byId('labour-123')], 2, pool).map((p) => p.id)).toEqual([
      'proc_test_unpaid_wages_claim',
    ]);
    expect(retrieveProcedures('unpaid wages', [byId('consumer-51')], 2, pool)).toEqual([]);
    expect(retrieveProcedures('unpaid wages', [], 2, pool)).toEqual([]);
  });

  it('ranks by the rank of the matched provision', () => {
    const got = retrieveProcedures('question', [byId('birth-death-15'), byId('labour-123')], 2, pool).map((p) => p.id);
    expect(got).toEqual(['proc_test_other', 'proc_test_unpaid_wages_claim']);
  });

  it('lists every provision a procedure relies on, and filters to the model sources', () => {
    expect(procedureSourceIds(fixture())).toEqual(['labour-123']);
    expect(proceduresForSources(pool, [byId('labour-123')]).map((p) => p.id)).toEqual(['proc_test_unpaid_wages_claim']);
    expect(proceduresForSources(undefined, [byId('labour-123')])).toEqual([]);
  });

  it('model view and grounding text carry the fee and time limit', () => {
    const m = procedureForModel(fixture(), 'en');
    expect(m.fees[0]).toEqual({ condition: 'Application fee', amountBdt: 300, sourceId: 'labour-123' });
    expect(m.steps.map((s) => s.text)).toEqual(['Ask the employer in writing', 'Keep a photocopy of every paper']);
    expect(procedureGroundingText(fixture())).toMatch(/300 taka/);
  });
});

describe('procedures in the model prompt and claim grounding', () => {
  const SAVED_ENV = { ...process.env };
  const ANSWER =
    'Section 123 of the Labour Act 2006 says wages must be paid within 7 working days after the wage period ends. The application fee is 300 taka.';

  function reply() {
    return new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                issueTitle: 'Getting your unpaid salary',
                understanding: 'Your salary has not been paid.',
                answer: ANSWER,
                whatToDoNext: '',
                checklist: [{ text: 'Ask the employer in writing for the wages', condition: 'First step' }],
                sourceIds: ['labour-123'],
                extractedFacts: [],
              }),
            },
          },
        ],
      }),
      { status: 200 }
    );
  }

  let bodies: string[];
  beforeEach(() => {
    resetCircuitBreakers();
    clearMetaResponseCache();
    delete process.env.MODEL_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
    process.env.LLM_PROVIDER_ORDER = 'gemini';
    bodies = [];
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        bodies.push(String(init.body));
        return reply();
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    resetCircuitBreakers();
    process.env = { ...SAVED_ENV };
  });

  it('without procedures the prompt has no procedure section, and an invented fee is rejected', async () => {
    await expect(
      generateMetaVerifiedAnswer('My salary is unpaid', [byId('labour-123')], 'en', undefined, { useCache: false })
    ).rejects.toThrow();
    expect(bodies.length).toBeGreaterThan(0);
    for (const b of bodies) {
      expect(b).not.toContain('allowedProcedures');
      expect(b).not.toContain('PROCEDURES:');
    }
  });

  it('a supplied procedure reaches the model and grounds its fee', async () => {
    const res = await generateMetaVerifiedAnswer('My salary is unpaid', [byId('labour-123')], 'en', undefined, {
      useCache: false,
      procedures: [fixture()],
    });
    expect(res.answer).toContain('300 taka');
    expect(bodies[0]).toContain('allowedProcedures');
    expect(bodies[0]).toContain('proc_test_unpaid_wages_claim');
    expect(bodies[0]).toContain('PROCEDURES:');
  });

  it('a procedure whose legal basis is not an allowed source is not sent', async () => {
    await expect(
      generateMetaVerifiedAnswer('My salary is unpaid', [byId('labour-123')], 'en', undefined, {
        useCache: false,
        procedures: [fixture({ legalBasis: ['consumer-51'] })],
      })
    ).rejects.toThrow();
    for (const b of bodies) expect(b).not.toContain('allowedProcedures');
  });
});
