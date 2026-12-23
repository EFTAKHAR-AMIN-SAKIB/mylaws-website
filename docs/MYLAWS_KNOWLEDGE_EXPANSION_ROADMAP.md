# MyLaws Knowledge Expansion Roadmap

**Written:** 2026-12-08 · **Corpus measured:** `2026.12.06-tier14-official-text-pass5` · **Branch:** `mylaws-final`

This is the working plan for growing MyLaws from "good answers for about 50 common problems" into a
reference that covers a Bangladeshi citizen's legal life from birth to death, and that lawyers, law
students and teachers can also use. It is written for the agent who does the next piece of work.

**How to use this file**

1. Read section 1 (where we are) and section 2 (how the data is built) once.
2. Pick the first unchecked item in section 6 (the waves). Do one item per session.
3. Follow the SOP in section 8 for that item. Tick the box in section 6 and add a line to
   `docs/PROGRESS.md` with the evidence (test names, counts, phone run).
4. Never skip a quality gate in section 9 to go faster. A wrong legal answer is worse than none.

`docs/DATABASE_STRUCTURE_AND_AI_EXPANSION_SPEC.md` holds the field-by-field schema of an act and a
provision. Parts of its section 1 are out of date (it still says D1 stores the corpus; that copy was
dropped on 2026-12-06). Where the two files disagree, this file and the code win.

---

## 1. Where we are (measured 2026-12-08)

| Layer | Count | Notes |
|---|---:|---|
| Acts, ordinances, guidelines | **115** | Same 115 in the website (`src/data/corpus`) and the app (`flutter-app/assets/corpus`). |
| Provisions (sections/articles) | **1,736** | 1,729 `verified`, 7 `auto_checked`. Scope: 792 private dispute, 406 administrative complaint, 331 criminal, 170 writ against the state, 37 repealed reference. |
| Offline answer bank topics | **52** | `flutter-app/assets/offline_bank/bank.json`, 594 example phrasings, built by `tests/eval/offline_bank_build.test.ts`. Not lawyer-reviewed (`docs/offline_bank_review.csv`). |
| Offline concepts (synonyms) | **86** | `concepts.json`: Bangla, Banglish and English words mapped to one meaning. |
| Guided offline flows | **10** | `flows.json`: wages, termination, theft/GD, land grabbing, dowry violence, maintenance/dower, cyber blackmail, consumer fraud, cheque bounce, arrest/bail. |
| Draft documents | **10** | GD, DIFE, DNCRP, cheque notice, bail, domestic violence, maintenance/dower, land mutation, land crime, possession recovery. |
| Office directory | **4** | National legal aid, DIFE HQ, police GD, DNCRP (`src/data/offices.ts`). No district or upazila offices. |
| Case law (court decisions) | **1** | Only the BLAST arrest/remand guidelines and the 2009 sexual-harassment guidelines, stored as "acts". |
| Government procedures (step-by-step services) | **0** | No structured data. Procedures live only inside answer text and checklists. |

### 1.1 Where the depth is

Well covered (30+ sections): Constitution 167, Labour Act 103, Children Act 100, Food Safety 90,
Consumer Rights 83, Penal Code 54, BSTI 52, Land Acquisition 51, Specific Relief 51, Real Estate 39,
CrPC 37, Domestic Violence 37, Premises Rent 36, Family Courts 34.

By the seven old categories: rights 64 acts, threats 47, consumer 43, land 32, family 25, work 16,
digital 14 (an act can carry more than one).

### 1.2 What this audit found wrong

1. **The question in the screenshot (father's name wrong on JSC/SSC/HSC certificates) has no law in
   the corpus at all.** It is governed by the education boards' own rules and the Intermediate and
   Secondary Education Ordinance, 1961, none of which we hold. The server fell back to "general
   guidance", and the rights list was filled with lines from unrelated laws (Pornography Control
   Act s.8, 999, Penal Code s.384). The app no longer shows the rights list (2026-12-08), but the
   server still produces it; see wave 0.
2. **Birth registration is thin, not missing.** We hold six sections of the Birth and Death
   Registration Act, 2004 (5, 8, 11, 13, 15, 21) and the website's retrieval knows the words
   জন্ম নিবন্ধন / জন্ম সনদ / birth certificate. But:
   - there is **no offline topic** for it, so the app with no internet (or with the online answer
     timing out) has nothing to say;
   - we hold **none of the Birth and Death Registration Rules, 2018** (documents, fees, who signs,
     online BDRIS steps), which is what a citizen actually needs;
   - the **concepts list has no word for birth, death, certificate, NID correction, passport,
     school or board**, so the offline matcher cannot even recognise the question.
3. **Most real citizen problems are procedures, not statute sections**: correcting a certificate,
   getting a warish (heirship) certificate, changing NID data, applying for a passport, getting a
   trade licence, claiming a pension. The data model has no place for a procedure (documents,
   fee, office, time, online link, appeal). This is the single biggest structural gap.
4. **Large codes are sampled, not covered.** Penal Code 54 of 511 sections, CrPC 37 of 565, CPC 21
   of 158 sections and none of the Orders, Evidence Act 15 of 167, Registration Act 4, Limitation
   Act 6. Fine for a citizen, not enough for a lawyer.
5. **No case law layer.** Lawyers and law students need leading Appellate and High Court Division
   decisions (DLR, BLD, BLC, ADC citations). We have none as structured data.
6. **The office directory has 4 rows.** Every checklist says "go to the Upazila office" but we
   cannot give an address, phone or hotline below national level.

---

## 2. How the data is built today (the real pipeline)

```
src/data/corpus/acts.json  ─┐
src/data/corpus/provisions.json ─┤  scripts/compile_release.mjs   → src/data/legal.generated.ts (website)
                              │  (hashes, version.json)          → flutter-app/assets/corpus/* (app copy)
                              │
src/lib/retrieval.ts + hybridRetrieval.ts + queryLexicon.ts  (BM25 + Banglish + semantic_index.json)
        │
src/lib/workflow.ts / meta.ts   (model call; the model only sees retrieved sections)
        │
src/lib/grounding.ts + meaning.ts + meaningRules.json   (every claim must cite a retrieved section;
        │                                               meaning rules catch wrong deadlines/forums)
        ▼
POST /api/answer  → website /ask and the Flutter app (online)

tests/eval/offline_bank_build.test.ts  → flutter-app/assets/offline_bank/{bank,concepts,flows}.json
        │                                 (answers written by the online pipeline, then re-checked)
        ▼
Flutter OfflineBankMatcher  (no internet, or online timed out)
```

Rules that follow from this pipeline:

- **The corpus JSON is the only source of truth.** Never edit `legal.generated.ts`, the app's
  corpus copy, or `bank.json` by hand. Regenerate them.
- **A topic is not "covered" until all three exist:** sections in the corpus, an offline bank
  topic (with concepts), and a passing eval question in `tests/eval`.
- **The website and the app must ship the same corpus version.** `tests/corpus_parity.test.ts`
  checks this.

---

## 3. Target data model (what to add to the schema)

Keep `acts` and `provisions` as they are. Add four new entity types, each in its own JSON file under
`src/data/corpus/`, compiled the same way and copied to the app.

> 2026-12-23: 18 sections for everyday problems were added outside the waves (see PROGRESS.md, "Everyday problems").

### 3.1 `procedures.json` (new, highest value)

A government or court service, step by step. This is what most citizen questions need.

```json
{
  "id": "proc_birth_certificate_correction",
  "lifeStage": "birth_identity",
  "topic": "birth_registration",
  "title": { "bn": "জন্ম নিবন্ধন সনদের তথ্য সংশোধন", "en": "Correcting a birth registration certificate" },
  "legalBasis": ["birth-death-15", "birth-death-rules-2018-r12"],
  "office": "office_type_birth_registrar",
  "online": { "url": "https://bdris.gov.bd", "label": { "bn": "BDRIS অনলাইন আবেদন", "en": "BDRIS online application" } },
  "documents": [ { "bn": "…", "en": "…" } ],
  "fees": [ { "condition": { "bn": "…", "en": "…" }, "amountBdt": null, "sourceId": "birth-death-rules-2018-sch" } ],
  "timeLimit": { "bn": "…", "en": "…", "sourceId": "birth-death-15" },
  "steps": [ { "order": 1, "bn": "…", "en": "…", "sourceId": "…" } ],
  "ifRefused": { "bn": "…", "en": "…", "sourceId": "…" },
  "draftType": "birth_registration_correction",
  "sourceUrls": ["https://bdris.gov.bd/…"],
  "retrievalDate": "YYYY-MM-DD",
  "reviewStatus": "auto_checked | verified | lawyer_reviewed"
}
```

Rules: every fee, deadline and office must carry a `sourceId` (a provision, a rule or a gazette
notice). A step without a source is allowed only for neutral practical advice ("keep a photocopy").
Fees change often: store the gazette or circular date and show it.

### 3.2 `offices.json` (replace the 4-row `offices.ts`)

Office **types** first (Union Parishad, Pourashava, City Corporation zonal office, AC Land, UNO,
DC, District Legal Aid Office, Family Court, Labour Court, DIFE regional office, DNCRP district
office, Passport office, Election Commission upazila office, Sub-Registry, Education Board ×11,
etc.), then office **instances** by district and upazila with phone and address, each with a
source URL and a `checkedOn` date. Start with types only; instances are wave 7.

### 3.3 `cases.json` (case law, for lawyers and students)

```json
{
  "id": "case_blast_v_bangladesh_2003",
  "citation": "55 DLR (HCD) 363",
  "court": "High Court Division",
  "parties": "BLAST v Bangladesh",
  "year": 2003,
  "subject": ["arrest", "remand"],
  "provisionsInterpreted": ["crpc-54", "crpc-167"],
  "holding": { "bn": "…", "en": "…" },
  "status": "followed | modified | overruled",
  "laterHistory": "Upheld with modifications, 69 DLR (AD) 63 (2016)",
  "sourceUrl": "…",
  "reviewStatus": "…"
}
```

Only cases with a checked citation and a public source. Never paraphrase a holding from memory.

### 3.4 `lifeEvents.json` (the taxonomy, section 4)

Maps each life stage and topic to the acts, procedures, offline topics and drafts that answer it.
This drives the coverage report (section 7), the home-screen topic browser and the gap list.

### 3.5 New fields on existing provisions

| Field | Why |
|---|---|
| `lifeStage[]` | Lets retrieval and the coverage report group by life stage (section 4). |
| `audience[]` | `citizen`, `lawyer`, `student`. Lawyer-only sections (court procedure detail) should not crowd a citizen's answer. |
| `amendedBy[]`, `amendmentNote` | Several acts were amended in 2024–2026; show when the text was last checked against an amendment. |
| `relatedProvisions[]` | Cross-references ("see also s.498A"), used for "related sections" and for students. |

Raise the `categories` list from 7 to the 14 life-stage areas below, keeping the 7 old values as
aliases so nothing breaks.

---

## 4. The life-cycle taxonomy (birth to death)

Status key: **✅ good** (sections + offline topic + eval) · **🟡 partial** (some sections, no offline
topic or no procedure) · **❌ missing** (no law in the corpus).

### A. Birth, identity and citizenship

| Topic | Status | Have | Need |
|---|---|---|---|
| Birth registration, late registration | ✅ | Birth & Death Reg. Act 2004 ss.5, 8, 11, 13; ORGBDR fee schedule, BDRIS services, FAQs; `proc_birth_registration`, `proc_birth_late_registration`; offline topic; concepts (2026-12-14). Birth and Death Registration Rules 2018 rules 3, 9, 10, 13, 21, 22 (documents, late-registration proof, abroad, lost-certificate copy, fees in taka and US dollars, waivers); `proc_birth_death_certificate_duplicate` (2026-12-22) | A newer BDRIS foreign-mission fee list (scanned PDF), the BDRIS application manual |
| Birth certificate correction | ✅ | s.15; ORGBDR fee schedule (100 / 50 taka), FAQ 4 (English version); `proc_birth_certificate_correction`; offline topic; draft `birth_registration_correction` (web + app) (2026-12-14). Rules 2018 rule 15 (Form 8, double registrations) and rule 21 (2026-12-22) | The Rules give no fixed list of supporting papers for a correction |
| Citizenship, dual citizenship | ❌ | — | Citizenship Act 1951; Bangladesh Citizenship (Temporary Provisions) Order 1972; dual-citizenship procedure |
| NID: new, correction, lost | ✅ | NID Act 2010 ss.4, 5, 8, 9, 10, 11, 14, 15, 18 (verified active operating law; Act 40 of 2023 deferred commencement s.1(2) & EC saving clause s.30(3)(খ)); EC portal FAQ/docs/helpline 105 (`act_nid_official_notices`); `proc_nid_correction`, `proc_nid_lost`; offline topics `nid_correction`, `nid_lost`; draft `nid_correction_statement` (web + app) (2026-12-14) | EC fee schedule (`/nid-pub/fees` requires NID + CAPTCHA), `ক/খ/গ/ঘ` correction categories SOP, NIDW PDF forms, and any 2025/2026 BG Press repeal gazette: BLOCKED, manual PDF drop |
| Passport | ✅ | Passport Order 1973 (6); DIP fee schedule (`Last updated: 19 জানুয়ারী 2020`), Citizen's Charter, helpline 16445 & GRS (`act_dip_official_notices`); `proc_epassport_application`; offline topic `epassport`; concepts (2026-12-14) | `epassport.gov.bd` 5-step & fee pages (HTTP 403), Home Ministry 18 Feb 2025 police-verification circular, 13 Dec 2022 correction circular, and Oct 2026 DIP Charter PDF: BLOCKED, manual PDF drop |
| Name or date-of-birth mismatch across documents | ❌ | — | A cross-document procedure (birth cert → NID → certificates → passport order of correction) |

### B. Childhood and children's rights

| Topic | Status | Have | Need |
|---|---|---|---|
| Child protection, juvenile justice | ✅ | Children Act 2013 (100) | Offline topics (child arrested, child abuse) |
| Child marriage | ✅ | Child Marriage Restraint Act 2017 (5) | Rules 2018 |
| Custody and guardianship | 🟡 | Guardians and Wards Act 1890 (5) | More sections (7, 17, 25); offline topic exists |
| Child labour | 🟡 | Labour Act ss.34–44 | Hazardous work list (gazette) |
| Adoption / taking in a child | ❌ | — | Explain the legal position (no general adoption law for Muslims; guardianship route) with sources |

### C. Education

| Topic | Status | Have | Need |
|---|---|---|---|
| **Board certificate correction (name, parents' names, date of birth)** | ✅ | Intermediate and Secondary Education Ordinance 1961 (ss.1–2, 3–3A, 18, 39) + 2021 Amendment Act (s.18(2A)); `proc_board_certificate_correction` (statutory basis); offline topic `board_certificate_correction`; drafts `board_certificate_correction` & `affidavit_name_correction` (web + app); screenshot regression test (2026-12-14) | Dhaka Education Board Name & Age Correction rules/notice (documents, EIIN filing, affidavit/newspaper rules, DOB time limit) and Sonali Sheba Fee Schedule: BLOCKED, manual PDF drop; other general/Madrasah/Technical boards may differ |
| Lost certificate / duplicate | 🟡 | Intermediate and Secondary Education Ordinance 1961 (ss.18, 39) statutory authority (2026-12-14) | Board duplicate certificate regulations (GD, newspaper notice, Sonali Sheba fees) and `proc_board_certificate_duplicate`: BLOCKED, manual PDF drop |
| Compulsory primary education, admission | 🟡 | Primary Education (Compulsory) Act 1990 ss.2–7 (age 6–10, gazette-notified areas, ward committee, 200-taka fines); Constitution art.17 (2026-12-22) | Which areas are notified (gazette); the Upazila Primary Education Office complaint route; offline topic |
| Exam malpractice | 🟡 | Public Examinations (Offences) Act 1980 ss.2–14, as amended by Act 100 of 2026 (16 July 2026: new ss.3A, 5A, 9A, 10A, 12A, 13A, 13B; s.14 replaced; maximum in ss.4, 6, 8 cut to five years) (2026-12-22) | Board rules on expulsion and re-scrutiny; offline topic |
| Private universities, fees | 🟡 | Private University Act 2010 ss.3, 4, 9, 13, 35, 40, 42, 46, 48, 49; `proc_private_university_complaint` (UGC inquiry within 60 days) (2026-12-22) | The UGC's own complaint channel (not verified); offline topic |
| Ragging, harassment on campus | 🟡 | Sexual-harassment guidelines 2009 | Penal Code sections, institutional complaint procedure |

### D. Work and livelihood

| Topic | Status | Have | Need |
|---|---|---|---|
| Wages, termination, overtime, maternity, injury, minimum wage | ✅ | Labour Act 103, Rules 6, EPZ 8, RMG wage gazette | Domestic Workers Protection and Welfare Policy 2015 |
| Government service | 🟡 | Public Service Act 2018 (8), Admin Tribunals 1980 (5) | Govt Servants (Discipline & Appeal) Rules 2018; (Conduct) Rules 1979; pension rules |
| Migrant workers | 🟡 | Overseas Employment Act 2013 (9) | Wage Earners' Welfare Board Act 2018; procedure for complaints at BMET |
| Workers' welfare fund, provident fund | ❌ | — | Bangladesh Labour Welfare Foundation Act 2006 |

### E. Marriage and family

| Topic | Status | Have | Need |
|---|---|---|---|
| Muslim marriage, registration, talaq, dower, maintenance, second marriage | ✅ | MFLO 1961, Family Courts 2023, DMMA 1939, Registration Act 1974 | Muslim Marriages and Divorces (Registration) Rules 2009 (kazi fees) |
| Hindu marriage and maintenance | 🟡 | Hindu Marriage Registration Act 2012 (4) | Hindu Married Women's Right to Separate Residence and Maintenance Act 1946 |
| Christian / special marriage | 🟡 | 1872 acts, Divorce Act 1869 (2) | More Divorce Act sections |
| Dowry, domestic violence | ✅ | Dowry 2018, DV 2010 (37), Nari o Shishu 2000 | — |
| Parents' maintenance | ✅ | Parents Care Act 2013 | — |

### F. Housing, land and property

| Topic | Status | Have | Need |
|---|---|---|---|
| Mutation, inheritance share, partition, possession, forged deed, land crime | ✅ | SAT 1950, Partition 1893, Specific Relief, Land Crime 2023, etc. | Land Development Tax Act 2023; Survey Act 1875; Non-Agricultural Tenancy Act 1949 |
| Buying land, registration, stamp duty | 🟡 | Registration Act 1908 (4), Stamp Act (5), TP Act (12) | More Registration Act sections (17, 23, 49, 52A); registration fee schedule |
| Flats, apartments, developers | 🟡 | Real Estate Act 2010 (39) | Apartment Ownership Act 2008 |
| Renting | ✅ | Premises Rent Control Act 1991 (36) | — |
| Vested property, waqf, khas land | ❌ | — | Vested Property Return Act 2001; Waqf Ordinance 1962 |
| Hill Tracts land | ❌ | — | CHT Land Dispute Resolution Commission Act 2001 |

### G. Money, business and consumers

| Topic | Status | Have | Need |
|---|---|---|---|
| Consumer complaints, food, drugs, standards | ✅ | Consumer 2009 (83), Food Safety (90), BSTI (52), Drugs | — |
| Cheque bounce, loans, banks | ✅ | NI Act (4), Artha Rin (8), Bank Company (7) | More NI Act sections (138–141) |
| Mobile money (bKash, Nagad) fraud | 🟡 | Cyber laws, BTRC directives | Bangladesh Bank MFS regulations; Payment and Settlement Systems Act |
| Starting a business, trade licence, TIN, VAT | 🟡 | Companies 1994 (9), Partnership (7), Income Tax 2023 (9), VAT (10) | Trade licence rules (City Corp / Pourashava); procedure set |
| Insurance claims | 🟡 | Insurance Act 2010 (7) | Claim procedure; IDRA complaint |
| Bankruptcy | ❌ | — | Bankruptcy Act 1997 |

### H. Health

| Topic | Status | Have | Need |
|---|---|---|---|
| Private clinics, doctor misconduct | 🟡 | Private Clinics Ordinance 1982 (3), BMDC 2010 (3) | Medical negligence route (Consumer Act s.52?, civil suit, BMDC complaint) with sources |
| Mental health | ❌ | — | Mental Health Act 2018 |
| Organ donation, blood | ❌ | — | Transplantation of Human Organs Act 1999; Safe Blood Transfusion Act 2002 |
| Tobacco | ✅ | Tobacco Control Act 2005 | — |

### I. Safety, crime and police

| Topic | Status | Have | Need |
|---|---|---|---|
| GD, FIR, arrest, bail, remand, torture | ✅ | CrPC (37), BLAST guidelines, Torture Act | CrPC 154–157, 173, 200, 204, 497–498, 561A in full |
| Theft, assault, threats, cheating | ✅ | Penal Code (54) | Grow toward all commonly charged sections (~150) |
| Women and children repression, acid, trafficking | ✅ | 2000, 2002, trafficking acts | Victim compensation route |
| Road accidents | 🟡 | Road Transport Act 2018 (7) | Accident compensation fund sections and procedure |
| Drugs, arms | ✅ | Narcotics 2018, Arms 1878 | — |
| Probation, first offenders | ❌ | — | Probation of Offenders Ordinance 1960 |

### J. Digital life

| Topic | Status | Have | Need |
|---|---|---|---|
| Hacking, blackmail, fake profiles, harassment, data | ✅ | Cyber Protection 2026, Cyber Security 2023, ICT 2006, Pornography 2012, PDPA 2026 | Procedures: BTRC, CIRT, police cyber units |

### K. Government, rights and services

| Topic | Status | Have | Need |
|---|---|---|---|
| Fundamental rights, writs | ✅ | Constitution (167) | — |
| RTI, legal aid, NHRC, anti-corruption | ✅ | RTI 2009, Legal Aid 2000 (7), NHRC, ACC | Legal Aid Regulations 2015 (who is eligible) |
| Local government services (warish certificate, trade licence, holding tax) | 🟡 | UP 2009, Pourashava 2009, City Corp 2009 (6–7 each) | Procedures for each certificate |
| Disability, social safety net | 🟡 | Disability Act 2013 (8) | Allowance procedures |
| Elections and voting | ❌ | — | Representation of the People Order 1972; Electoral Rolls Act 2009 |
| Environment, noise | 🟡 | Environment Conservation Act 1995 (7) | Noise Pollution (Control) Rules 2006; Brick Kilns Act 2013 |

### L. Courts and procedure (for lawyers and students)

| Topic | Status | Have | Need |
|---|---|---|---|
| Civil procedure | 🟡 | CPC 21 sections | All sections + key Orders (VII, IX, XXI, XXXIX) |
| Evidence | 🟡 | 15 sections | Full act |
| Limitation | 🟡 | 6 sections | First Schedule articles most used |
| Court fees | 🟡 | 6 | Schedules |
| Bar and practice | ❌ | — | Bangladesh Legal Practitioners and Bar Council Order 1972 |
| Case law | ❌ | 2 guidelines | `cases.json` layer (section 3.3) |

### M. Old age, death and inheritance

| Topic | Status | Have | Need |
|---|---|---|---|
| Death registration | ✅ | Birth & Death Reg. Act ss.5, 8, 11, 13; ORGBDR fee schedule; `proc_death_registration`; offline topic (2026-12-14). Rules 2018 rules 11, 12, 13, 21 (documents, where to apply, 7 working days, deaths before 3 July 2006, deaths abroad) (2026-12-22) | — |
| Warish (heirship) certificate | ❌ | Citizen-charter duty only: UP s.49, Pourashava s.53, City Corp s.44 (in the corpus) | BLOCKED: no official text names the certificate, its papers or fee (checked 2026-12-22, see 2.1); needs LGD's model citizen charter or a text-layer 2013 model tax schedule |
| Succession certificate (bank money, shares) | ✅ | Succession Act 1925 Part X ss.370–389 (s.390 is "[Omitted]" in the Bangladesh text); Court-fees Act 1870 Sch. I Art. 11 (`courtfees-sch1-11`: 1% over 20,000 up to 1 lakh taka, 2% above); `proc_succession_certificate`; draft `succession_certificate_petition` (web + app); lexicon so these questions do not go to land mutation (2026-12-22) | The practice papers courts ask for (death certificate, warish certificate) are not in the Act; the procedure says so |
| Muslim inheritance shares | 🟡 | Shariat Act 1937 (2), MFLO s.4 | A faraid calculator with sourced shares (see 10.2) |
| Hindu inheritance | 🟡 | Hindu Women's Property Act 1937 (2) | Explain Dayabhaga position with sources |
| Wills | 🟡 | Succession Act | Probate procedure |
| Pension and nominee claims | 🟡 | Public Service Act 2018 ss.23, 26, 43, 44, 47, 50, 51 (the Retirement Act 1974 is repealed); Administrative Tribunals Act s.4 (pension rights, 6 months); Pensions Act 1871 ss.4, 5, 6, 11, 12; Provident Funds Act 1925 ss.2–5 (dependants, nominee); bank nominee (Bank Company Act s.103); `proc_government_pension_claim` (2026-12-22) | Pension and family-pension forms and papers: BLOCKED (Pension Simplification Order 2020 is an image-only scan; CAFO site unreachable); savings-certificate nominee rules; draft; offline topic |
| Old-age allowance | ❌ | — | Programme rules (policy, not statute; mark as such) |

---

## 5. How much more is needed (sizing)

These are targets, not promises. Each wave below is sized so it can be checked properly.

| Layer | Today | After waves 1–4 (citizen-complete) | After waves 5–8 (lawyer/student) |
|---|---:|---:|---:|
| Acts and rules | 115 | ~170 | ~230 |
| Provisions | 1,736 | ~2,600 | ~6,000 (full CPC, CrPC, Evidence, Penal Code) |
| Procedures | 0 | ~120 | ~200 |
| Offline topics | 52 | ~150 | ~250 |
| Concepts | 86 | ~200 | ~300 |
| Drafts | 10 | ~25 | ~40 |
| Office types / instances | 4 / 0 | ~40 / 0 | ~40 / ~1,000 |
| Cases | 0 | 0 | ~500 leading cases |

Rough effort: a wave of 15–25 topics is 3–6 agent sessions plus your review. Waves 0–4 make the
app answer nearly every everyday citizen question; waves 5–8 make it useful to lawyers and
students. The app bundle is 73.5 MB today; at 6,000 provisions the corpus JSON is about 30 MB, so
from wave 6 the app should download the full codes on demand instead of bundling them (section 10.4).

---

## 6. The waves (do them in order, one item per session)

### Wave 0: answer quality fixes (before adding data)

**Root cause of the screenshot (traced 2026-12-08).** Only `createLegalWorkflow` in
`src/lib/workflow.ts` writes the rights list; each domain template has a hard-coded one. The
routing flags (`isDigital` at about workflow.ts:1020) test `effectiveQuery`, which is *all earlier
user messages plus the current one* (about workflow.ts:718). One earlier message with
ইন্টারনেট/ফেসবুক/হ্যাক sends every later question in the thread into the cyber template, whose
rights are exactly the Pornography Act s.8 / 999 / Penal Code s.384 lines in the screenshot. The
topic-shift guard (`src/lib/answerRetrieval.ts`, about 146–166) only drops history when both the old
and new questions retrieve a category, so "old question matched nothing" never counts as a shift.
With no history at all, the question falls to Domain 9 (about workflow.ts:3347), which titles the
answer after the closest unrelated section (Special Marriage Act s.14).

- [x] **0.1 Server: no template rights or heading when the model cites nothing.** Done 2026-12-08 in
  `src/app/api/answer/route.ts` (the `metaRes.sourceIds.length === 0` branch clears
  `userRightsAndOptions` and `heading`). Implemented and tested in commit `89b8515`
  (`tests/route_topic_routing.test.ts` covers the certificate question with an earlier cyber turn).
- [x] **0.2 Route templates on the current message, not the whole history.** Implemented and tested
  in commit `89b8515` (`src/lib/answerRetrieval.ts` `requestForWorkflow` and topic-shift handling;
  verified in `tests/route_topic_routing.test.ts` for both model-off routing and non-followup turns).
- [x] **0.3 Dense ranker is switched off.** Rebuilt `src/data/corpus/semantic_index.json` on
  2026-12-14 via `node scripts/build_semantic_index.mjs`: now holds **1,736/1,736 vectors (100%
  coverage, 848.8 KB)** for corpus `2026.12.06-tier14-official-text-pass5`, including all 6
  `birth-death-*` vectors and top-4 precomputed semantic neighbors. Verified `hybridRetrieval.ts`
  activates dense ranking (`indexLoaded: true`) in `tests/hybrid_retrieval.test.ts`. Remember to
  rebuild after every wave.
- [x] **0.4 Banglish and word collisions.** Done 2026-12-14: shared `CIVIL_REGISTRATION` matcher in
  `src/lib/queryLexicon.ts` (Bangla, Banglish, English) used by `retrieval.ts` (category, inheritance,
  deed-registration and expiry-date guards) and `followup.ts` (primary inquiry, record-certificate and
  record-correction guards). Regression tests: `tests/wave0_banglish_collisions.test.ts`. Evidence in
  `docs/PROGRESS.md`. Original finding: "jonmo nibondhon" gets no category; "নিবন্ধন" next to a
  land word adds deed-registration terms, and "মৃত্যু" triggers the land-inheritance expansion
  (`retrieval.ts` about 875–887). "certificate" and "সংশোধন/ভুল হয়েছে" are read as follow-up or
  fact-correction words (`followup.ts` about 473 and 765).
- [x] **0.5 Offline concepts.** জন্ম নিবন্ধন / birth registration exist only inside the `gov_office`
  concept, which is `weak`, so the offline matcher can never match on it. Add real concepts in
  wave 1. Done 2026-12-14: `concepts.json` has strong `birth` (জন্ম, নবজাতক, birth, jonmo…),
  `death` (মৃত্যু, death, mrittu…) and `bdris`, and weak `registration` (নিবন্ধন, nibondhon),
  `certificate` (সনদ, sonod) and `correction` (সংশোধন, ভুল, vul): a match needs a strong concept,
  so "registration" or "certificate" alone never decides it. `gov_office` is unchanged. Matcher
  holdouts: holdout 1 108/109 (unchanged), holdout 2 55/55, new holdout 3 (birth/death, written before
  the first run) 11/12 at first run with 0 wrong-category and 0 no-answer matches above the threshold.
- [x] **0.6 Eval set by life stage.** Done 2026-12-14: added `tests/eval/life_events.json` (345
  questions = 5 per topic × 69 topics across Stages A–M, mixing `bn`, `banglish`, and `en` in every
  topic, including JSC/SSC/HSC parent-name certificate correction and birth registration/correction)
  and `tests/eval/life_events_eval.test.ts` (wired into `npm run eval` and `scripts/coverage_report.mjs`).
  Baseline recorded 2026-12-14 (`2026.12.06-tier14-official-text-pass5`): **211/345 (61.2%) Top-3**,
  **222/345 (64.3%) Top-5**, **138/345 (40.0%) cited**, **345/345 (100.0%) language** across all 69
  topics (21 missing-corpus topics = 0/5); **211/240 (87.9%) Top-3 / 222/240 (92.5%) Top-5** across
  the 48 in-corpus topics. Per-topic Top-3 non-regression floors locked in `life_events.json`.
- [x] **0.7 Wire `procedures.json` end to end (prerequisite for wave 1).** Done 2026-12-14. The file
  ships as `[]`. `scripts/compile_release.mjs` validates it (`scripts/validate_procedures.mjs`: every
  legal basis, fee, time limit, step and refusal `sourceId` must be a provision id), hashes it, and
  writes `procedureCount` to `version.json`. The release hash only changes once there are procedures.
  `scripts/export_app_corpus.mjs` copies it to `flutter-app/assets/corpus/`. Web: `src/lib/procedures.ts`
  picks procedures whose legal basis was retrieved (`planRetrieval().procedures`). `meta.ts` sends
  them as `allowedProcedures` and grounds their fees and time limits. App: `ProcedureRecord`,
  `BundledProcedureCatalog`, `BundledCorpusInfo.procedureCount`. Tests: `tests/procedures_wiring.test.ts`,
  `tests/corpus_parity.test.ts`, `flutter-app/test/procedure_catalog_test.dart`.

### Wave 1: identity documents (the screenshot's gap)

- [x] 1.1 Birth and Death Registration Rules 2018: the rules on documents, fees, correction and
  late registration. Add `procedures.json` with `proc_birth_registration`,
  `proc_birth_late_registration`, `proc_birth_certificate_correction`, `proc_death_registration`.
  **Partly done 2026-12-14.** Done: the four procedures are in `procedures.json` (`auto_checked`),
  built on the Act 2004 ss.5, 8, 11, 13, 15 and on five new official notices
  (`act_bdr_official_notices`, `auto_checked`, verbatim from orgbdr.gov.bd / bdris.gov.bd): the ORGBDR
  domestic fee schedule (free within 45 days, 25 / 50 taka late, 100 taka date of birth, 50 taka other
  details, free original), the BDRIS service list with helpline 16152, and FAQs 1, 4 and 6. Still
  **BLOCKED (manual PDF drop)**, so not in the corpus and not in any procedure: the Rules 2018 text
  (non-Unicode SutonnyMJ + scans), hence `documents: []` in every procedure and no rule-15 detail
  beyond FAQ 4; the BDRIS application manual; the foreign-mission fee PDF (the procedures are scoped to
  domestic registration). Each procedure lists these under `blockedSources`. Tick this item when the
  Rules 2018 text is in the corpus and the document lists are filled from it.
  **Done 2026-12-22.** The Rules 2018 gazette PDF on orgbdr.gov.bd (S.R.O. 79-Law/2018, gazette
  8 March 2018) is typed in Bijoy (SutonnyMJ), not scanned. New deterministic converter
  `scripts/lib/bijoyToUnicode.mjs` (unit test `tests/bijoy_to_unicode.test.ts`) and extractor
  `scripts/extract_bijoy_pdf.mjs` (`pdftotext -raw` → Unicode; SHA-256 and a vocabulary check in the
  header) produce `docs/official_sources/converted/bdr_rules_2018.txt`; rules 3, 9 and the rule 21
  fee table were compared with the rendered gazette pages. `scripts/ingest_wave1_bdr_rules_2018.mjs`
  adds `act_bdr_rules_2018` with rules 3, 9, 10, 11, 12, 13, 15, 21, 22 (`birth-death-rules-2018-*`,
  `auto_checked`; each excerpt is asserted against phrases checked on the page), fills `documents`,
  steps and time limits (15 / 5 working days for a birth, 7 for a death, deaths before 3 July 2006,
  s.20 appeal) in the four procedures, adds the mission fees in US dollars (`amountBdt: null`) and the
  fee waivers from rule 21, and adds `proc_birth_death_certificate_duplicate` (rule 13). The Rules
  2018 are removed from every `blockedSources` (incl. `proc_cross_document_mismatch`). Retrieval: the
  Rules sit behind the Act like the notices unless the question asks a detail they answer (new
  lexicon details `documents`, `lost`, `abroad`, `double`, `missing`); `tests/wave1_bdr_rules_2018.test.ts`.
  Still open: a newer foreign-mission fee list (scanned) and the BDRIS application manual.
- [x] 1.2 Offline topics and concepts: `birth_registration`, `birth_certificate_correction`,
  `death_registration`. Concepts: জন্ম, মৃত্যু, সনদ, নিবন্ধন, সংশোধন, ভুল, BDRIS, jonmo, nibondhon.
  Done 2026-12-14: the three intents went through the real pipeline (`offline_bank_questions.json` →
  online generation → developer hand-check → `RUN_BANK_BUILD`): 6 new answers in `bank.json`
  (bn + en each), none removed or changed; the correction intent offers the
  `birth_registration_correction` draft. Concepts as in 0.5; meaning rules got a `civil_registration`
  topic and fee / helpline party rules.
- [ ] 1.3 NID: confirm which NID law is in force; add the correction categories and fees;
  procedure; offline topics `nid_correction`, `nid_lost`.
  **Partly done 2026-12-14.** Done: statutory status verified (`জাতীয় পরিচয় নিবন্ধন আইন, ২০১০`,
  `act-1030.html`, remains active on `bdlaws` with no `[রহিত]` tag and governs Election Commission NID
  services; Act 40 of 2023, `act-1458.html`, has deferred commencement under `s.1(2)` and an EC
  transitional saving clause under `s.30(3)(খ)`). Added `nid-9` (Act 2010 s.9 lost/damaged reissue,
  `auto_checked`), `act_nid_official_notices` with 3 verbatim EC portal notices (`nid-ec-portal-services`
  helpline 105 / `services.nidw.gov.bd`, `nid-ec-correction-documents` rules 1–8/10/11 & FAQ 22/9,
  `nid-ec-lost-reissue-faq` FAQ 1 & 3, all `auto_checked`), `proc_nid_correction` and `proc_nid_lost`
  (no unsourced BDT fees: `amountBdt: 0` for EC error under s.8(খ) and `amountBdt: null` pointing to
  `services.nidw.gov.bd/nid-pub/fees`), offline bank topics `nid_correction` and `nid_lost` (4 hand-checked
  answers in `bank.json`, strong `nid` concept, holdout4 8/8 = 100%), meaning rules (helpline `105`,
  s.8(খ) free EC error, FAQ 3 no simultaneous lost+correction, `nid_service` topic), and draft
  `nid_correction_statement` on Web and Flutter (`nid-8` basis, no unsourced fees/deadlines). Still
  **BLOCKED (manual PDF drop)** and therefore NOT ingested (listed under `blockedSources` in both
  procedures): EC NID fee schedule (`/nid-pub/fees` requires NID + CAPTCHA; `ecs.gov.bd` Cloudflare 403;
  `nidw.gov.bd` `ECONNRESET`), EC correction categories SOP (`ক/খ/গ/ঘ`), NIDW PDF forms
  (`New_Correction_Form.pdf`, `New_Lost_Form.pdf`), and any 2025/2026 BG Press Gazette repeal ordinance
  of Act 40 of 2023. Tick this item when the fee schedule and correction-category SOP are dropped and
  ingested.
- [ ] 1.4 Passport: e-passport procedure and fees; offline topic. **Partly done 2026-12-14.** Ingested via
  `scripts/ingest_wave1_epassport.mjs`: `act_dip_official_notices` with 3 verbatim DIP static-page notices
  (`passport-dip-fee-schedule` with verbatim `Last updated: 19 জানুয়ারী 2020`, `passport-dip-citizens-charter`
  on form/NID/BRC/A-Challan/NOC/reissue/lost GD rules, and `passport-dip-helpline-grs` on call center `16445`
  & 3-tier GRS, all `auto_checked`), `proc_epassport_application` (12 domestic VAT-inclusive fee rows each
  carrying the `19 January 2020` DIP update date, 21/10/2 working-day delivery tiers, A-Challan & 6 designated
  banks, GRS recourse), offline bank topic `epassport` (2 hand-checked answers in `bank.json`, strong `passport`
  concept, holdout5 6/6 = 100%), and meaning rules (`16445`, no handwritten forms, 48p 5y Regular `4,025` BDT,
  `passport_service` topic). Still **BLOCKED (manual PDF drop)** and therefore NOT ingested (listed under
  `blockedSources` in `proc_epassport_application`; `proc_epassport_correction` deferred): `epassport.gov.bd`
  5-step & fee pages (HTTP 403), Home Ministry 18 Feb 2025 police-verification relaxation circular, 13 Dec 2022
  passport correction circular, and Oct 2026 DIP Citizen's Charter PDF. Tick this item when those circulars
  are dropped and ingested.
- [ ] 1.5 **Education board certificates**: Intermediate and Secondary Education Ordinance 1961 and
  the boards' correction rules; procedure for name / parent's name / date-of-birth correction;
  offline topic `board_certificate_correction`; draft (wave 1 drafts below). **Partly done 2026-12-14.**
  Ingested via `scripts/ingest_wave1_education_board.mjs`: `act_intermediate_secondary_edu_1961`
  (`act-318.html`: `edu-board-1961-1-2`, `edu-board-1961-3-3a`, `edu-board-1961-18`, `edu-board-1961-39`)
  and `act_intermediate_secondary_edu_amendment_2021` (`act-1366.html`: `edu-board-2021-2` inserting s.18(2A)),
  all `auto_checked`; `proc_board_certificate_correction` strictly scoped to verified 1961 Ordinance authority
  (`documents: []`, `fees: []`, `timeLimit: null`); offline bank topic `board_certificate_correction` (2
  hand-checked answers in `bank.json`, strong `education_board` concept, holdout6 6/6 = 100%); meaning rules
  (`education_certificate` `allow: ["edu-board-"]`, `edu_board_wrong_forum`); BOTH Wave 1 drafts
  `board_certificate_correction` (citing Ordinance 1961 ss.18 & 39) and `affidavit_name_correction` (explicitly
  format-only, zero hardcoded stamp/fee/deadline) on Web and Flutter; and `tests/screenshot_board_certificate_regression.test.ts`
  verifying the exact screenshot query (fresh and after a cyber turn) retrieves `edu-board-1961-*` +
  `proc_board_certificate_correction`, offers `board_certificate_correction`, and returns zero cyber or Special
  Marriage Act citations. Still **BLOCKED (manual PDF drop)** and therefore NOT ingested (listed under
  `blockedSources`; `proc_board_certificate_duplicate` deferred): Dhaka Education Board Name & Age Correction
  official notice/regulations (documents, EIIN filing, affidavit/newspaper rules, DOB time limit), Dhaka Board
  Sonali Sheba Fee Schedule, other general/Madrasah/Technical board rules, and duplicate certificate rules. Tick
  this item when the Dhaka Board correction notice and Sonali Sheba fee list are dropped and ingested.
- [x] 1.6 Cross-document mismatch procedure (which document to fix first, and why). **Done 2026-12-14** via
  `scripts/ingest_wave1_cross_document.mjs` (idempotent; **no new provision**): `proc_cross_document_mismatch`
  (`auto_checked`) rests only on existing Wave 1.1–1.5 provisions (`nid-ec-correction-documents`, `nid-8`,
  `birth-death-15`, `edu-board-1961-18`, `passport-dip-citizens-charter`; fees from `birth-death-fee-schedule`,
  `nid-8`, `nid-ec-portal-services`). The order is the Election Commission's own rule (NIDW FAQ 9: where documents
  differ, the SSC/equivalent name and age decide; without SSC, birth certificate / passport / driving licence) plus
  FAQ 22 (each item corrected once), s.15 (birth registration), s.18 (Board) and the DIP Citizen's Charter (passport
  built on NID/BRC): fix the SSC at the Board only if the SSC itself is wrong; without SSC fix the birth certificate
  first; NID only once the proof is final; passport last. Two neutral steps (make a side-by-side list; keep copies,
  never apply with different spellings at once) carry `sourceId: null`. `blockedSources`: Rules 2018, EC ক/খ/গ/ঘ SOP
  and fee schedule, Dhaka Board correction regulations and Sonali Sheba fees, Home Ministry passport circulars of
  13 Dec 2022 and 18 Feb 2025. Retrieval: `isCrossDocumentMismatch` in `queryLexicon.ts` (generic আলাদা / ভিন্ন /
  different count only next to a name/DOB word and two named documents or a "several documents" phrase; land
  records excluded), `intentCategories` → `rights` only, procedure offered first only for a mismatch question
  (`procedures.ts`). Offline topic `cross_document_mismatch` through the real pipeline (bn `fix`: the model wrote
  "Act 2006", corrected to 2004; en `keep`), strong `mismatch` / weak `differ` concepts, holdout 7 **6/6** at first
  run. Stage A topic ✅: **5/5 Top-3** (overall Top-3 219 → 224, Top-5 228 → 233, cited 146 → 151, zero regressions).
  Tests: `tests/wave1_cross_document_mismatch.test.ts` (36).

**Wave 1 audit (2026-12-14, after 1.6).** All 17 provisions added since `84ea3a3` are verbatim, first-party
`https://…gov.bd`, dated, `auto_checked`; no pre-existing provision's `reviewStatus` changed; no 2023 NID Act, unenacted
bill or blocked circular is in the corpus; all 9 procedures pass `validate_procedures.mjs` and every fee matches its
source text. Fixed: (1) meaning topic `passport_service` and rules `dip_helpline` / `epassport_*` only matched
"e-passport", never plain English "passport" (`e-?passports?` → `(?:e-?)?passports?`), so off-topic checks were silent
on English passport answers since Wave 1.4; (2) `edu_board_wrong_forum` no longer fires when the question also names
an NID, passport or birth certificate (a cross-document answer rightly names the Election Commission); (3) the English
draft text "Births and Deaths Registration Act" → official "Birth and Death Registration Act, 2004" (Web + Flutter).
Regression cases `w16-*` in `tests/eval/meaning_errors.json`. Still open (not Wave 1 data): the rule-based rights
template adds `constitution-27/31` citations to every identity-topic answer when the model is off.

### Wave 2: death, inheritance and old age

- [ ] 2.1 Warish certificate procedure (UP, Pourashava, City Corporation) with legal basis.
  **BLOCKED 2026-12-22: no official source.** Checked: the three Local Government Acts 2009 on
  bdlaws, including the UP Act's Second Schedule (all 39 functions, read on the official schedule PDF:
  item 12 is birth and death registration, and no item issues certificates); the UP Model Regulations
  2016; the 2012 model tax schedule; web searches of lgd.gov.bd (no circular on it found). The 2013 model tax schedule on
  the LGD site is an image-only scan. Union-portal pages and news guides list papers and fees, but
  they differ from union to union and are not law, so they are not used. The only official hook is
  the citizen-charter duty (UP s.49, Pourashava s.53, City Corporation s.44), which makes each
  council publish the service, its fee, time limit and complaint route, but does not name the
  service. To unblock: LGD's model citizen charter (নাগরিক সনদ নির্দেশিকা) or any LGD circular that
  names ওয়ারিশ / উত্তরাধিকারী সনদ, or a text-layer copy of the 2013 schedule. Meanwhile, a deceased
  person's money is answered through the court route (2.2).
- [x] 2.2 Succession Act ss.370–390; succession certificate procedure; draft.
  **Done 2026-12-22.** Part X was already in the corpus (ss.370–389; s.390 is "[Omitted]" on
  bdlaws act-138, so there is nothing to add). The court fee comes from Schedule I Article 11 of the
  Court-fees Act 1870, as substituted by Act XLV of 2010 (from 1 September 2010): the official
  Schedule PDF (bdlaws `21___Schedule.pdf`) is converted to `docs/official_sources/converted/court_fees_schedule.txt`
  (SHA-256 in the header) and the cells are asserted against it; page 9 was checked visually.
  `scripts/ingest_wave2_succession.mjs` adds provision `courtfees-sch1-11` and
  `proc_succession_certificate` (District Judge, s.371 jurisdiction, s.372 particulars, s.373
  hearing, s.374 contents, s.379 fee, s.384 appeal; fees as percentages with `amountBdt: null`;
  no time limit, because the Act sets none) and links the `succession_certificate` life-event topic.
  New draft `succession_certificate_petition` (templates 3.1.0) follows s.372(1)(a)–(f) and
  computes no fee. Retrieval: `SUCCESSION_CERTIFICATE` / `isSuccessionCertificateQuery` in
  `queryLexicon.ts` keep a deceased person's bank money, savings certificates and shares on Part X
  instead of land mutation (a land word still goes to mutation; "share" alone, as in "her husband's
  share", does not count). Tests: `tests/wave2_succession_certificate.test.ts`, app
  `draft_context_test.dart`.
- [ ] 2.3 Muslim inheritance shares as structured data with sources; Hindu inheritance explanation.
- [ ] 2.4 Pension, provident fund and bank nominee claims.
  **Partly done 2026-12-22.** The roadmap's Public Servants (Retirement) Act 1974 is listed as
  [Repealed] on bdlaws (act-460); retirement and benefits are now in the Public Service Act 2018.
  `scripts/ingest_wave2_pension.mjs` reads each section from bdlaws (key phrases asserted) and adds
  `act_pensions_1871`, `act_provident_funds_1925` and 14 `auto_checked` provisions: `psa-23`, `-26`,
  `-44`, `-47`, `-51`; `pensions-1871-4`, `-5`, `-6`, `-11`, `-12`; `provident-funds-1925-2` … `-5`.
  `proc_government_pension_claim`: when retirement comes, PRL, the s.50(2) duty to dispose in time,
  s.51 holds, the s.26 remedy and appeal, the Administrative Tribunal (6 months; 2 months' silence
  counts as refusal) and Appellate Tribunal, protection from attachment, and provident fund after
  death (dependants, the nominee's exclusive right, 5,000 taka limit). Documents and fees are left
  empty: the Finance Division's Pension Simplification Order 2020 (forms and papers) is a 19 MB
  image-only scan, and the CAFO family-pension page did not connect; both are in `blockedSources`.
  Not added: the Post Office National Savings Certificates Ordinance 1944 (old Post Office
  certificates only, and it works through the 1873 Savings Banks Act). Retrieval: `isPensionOrFundQuery`
  keeps pension, gratuity, PRL and provident fund questions off land mutation and the family court.
  Still open: the draft (a s.26 remedy application is possible from the statute), the papers, and the
  offline topic. Tests: `tests/wave2_pension.test.ts`.
- [ ] 2.5 Offline topics: death registration, warish certificate, succession certificate, pension claim.
  **Needs the owner (2026-12-22):** offline answers are written by the online pipeline
  (`tests/eval/offline_bank_generate.test.ts`, model calls) and enter the bank only after a hand-check,
  so this step needs API use and a human review.
  (Death registration done in wave 1.2, 2026-12-14.)

### Wave 3: education, health and local services

- [x] 3.1 Primary Education (Compulsory) Act 1990; Public Examinations (Crimes) Act 1980; Private University Act 2010.
  **Done 2026-12-22** (offline topics stay with 2.5). `scripts/ingest_wave3_education.mjs` reads each section from
  bdlaws (key phrases asserted) and adds `act_primary_education_1990` (Act 27 of 1990), `act_public_exams_1980`
  (the bdlaws title is the Public Examinations (**Offences**) Act, 1980; Act XLII of 1980) and
  `act_private_university_2010` (Act 35 of 2010), with 36 `auto_checked` provisions: `primary-edu-1990-2` … `-7`;
  `public-exams-1980-2` … `-14` incl. 3a, 5a, 9a, 10a, 12a, 13a, 13b; `private-univ-2010-3`, `-4`, `-9`, `-13`, `-35`,
  `-40`, `-42`, `-46`, `-48`, `-49`. bdlaws shows the 1980 Act as amended by the Public Examinations (Offences)
  (Amendment) Act, 2026 (Act 100 of 2026, 16 July 2026), which **lowered** the maximum for question leaks (s.4, 10 → 5
  years), false certificates (s.6, 7 → 5) and answer-script substitution (s.8, 10 → 5); the amended sections carry
  effectiveDate 2026-07-16. The Primary Education Act applies only in gazette-notified areas, and its cautions say so.
  New `proc_private_university_complaint` (s.48: an aggrieved person's application, UGC inquiry within 60 days;
  documents and fees empty; the UGC's own complaint channel recorded as not verified). Retrieval: `isExamOffenceQuery`
  keeps leaks, copying, proxies, fake admit cards and fake certificates off the board-correction route and points
  each at its section; `isPrimarySchoolQuery` keeps admission questions off the family court; the UGC procedure is
  offered only when a university is named, and the pension procedure only with a pension or retirement word.
  Tests: `tests/wave3_education.test.ts`.
- [ ] 3.2 Mental Health Act 2018; organ and blood acts; medical negligence route.
- [ ] 3.3 Local government certificates: character, citizenship, income, trade licence, holding tax.
- [ ] 3.4 Social safety net and disability allowance procedures (mark as policy where not statute).

### Wave 4: money, business, transport

- [ ] 4.1 MFS and payment rules; bank complaint (Bangladesh Bank CIPC) procedure.
- [ ] 4.2 Trade licence, TIN, VAT registration procedures.
- [ ] 4.3 Road accident compensation; driving licence procedures.
- [ ] 4.4 Apartment Ownership Act 2008; Land Development Tax Act 2023; registration fee schedule.

### Wave 5: full codes for lawyers

- [ ] 5.1 Penal Code: every section, `audience: lawyer` for the rarely used ones.
- [ ] 5.2 CrPC full, CPC full with Orders, Evidence Act full, Limitation Act First Schedule.
- [ ] 5.3 Retrieval: keep citizen answers on citizen sections (filter by `audience`).

### Wave 6: case law

- [ ] 6.1 `cases.json` schema, compile step, source rules.
- [ ] 6.2 First 100 leading cases tied to sections we already cite most.
- [ ] 6.3 Show "Courts have said" under a section in the source sheet (lawyer mode only).

### Wave 7: office directory

- [ ] 7.1 `offices.json` office types (about 40).
- [ ] 7.2 Instances for all 64 districts, then upazilas, each with a source and `checkedOn`.
- [ ] 7.3 "Nearest office" in the app (district picker; no location tracking by default).

### Wave 8: students and teachers (section 10.3)

---

## 7. Coverage report (build this in wave 0)

Add `scripts/coverage_report.mjs` that reads `lifeEvents.json`, the corpus, the procedures, the
bank and the eval results and writes `docs/coverage/COVERAGE.md`: one row per topic with
✅/🟡/❌, counts and the eval pass rate. Run it at the end of every wave and paste the summary
into `docs/PROGRESS.md`. Section 4 of this file is the hand-made first version of that report.

---

## 8. SOP: adding one topic (agent checklist)

1. **Find the official text.** Acts: `bdlaws.minlaw.gov.bd`. Rules and fees: the gazette
   (`dpp.gov.bd/bgpress`) or the ministry's own site. Procedures: the official service portal
   (for example `bdris.gov.bd`, `services.nidw.gov.bd`, `epassport.gov.bd`). Save the URL and the
   date you read it. If you cannot reach the official source, stop and report; never write a
   section from memory.
2. **Add the act** to `src/data/corpus/acts.json` (schema in the existing spec, section 2.1).
3. **Add provisions** with the verbatim `originalText`, a plain `bn` and `en` explanation, `caution`,
   `sourceUrl`, `retrievalDate`, `reviewStatus: "auto_checked"`. Only a human may set `verified`.
4. **Add the procedure** (section 3.1) if the topic is a service. Every fee, deadline and office has a
   `sourceId`.
5. **Retrieval words**: add the topic's words to `src/lib/queryLexicon.ts` (Bangla, Banglish,
   English) and to the offline `concepts.json` source.
6. **Meaning rules**: if the topic has a deadline, fee or forum that a model could get wrong, add a
   rule to `src/lib/meaningRules.json`.
7. **Eval**: add at least 5 questions to `tests/eval/life_events.json` and the expected sections.
8. **Compile**: `node scripts/compile_release.mjs`, then copy to the app as the script documents;
   `tests/corpus_parity.test.ts` must pass.
9. **Offline bank**: rebuild with `tests/eval/offline_bank_build.test.ts`; never hand-edit `bank.json`.
10. **Tests**: `npm test` (website) and `flutter test` (app). Both green.
11. **Phone check**: ask the question online and in airplane mode on a real phone; screenshot both.
12. **Record**: tick the item here, add evidence to `docs/PROGRESS.md`, and list the new rows in
    `docs/offline_bank_review.csv` for lawyer review.

---

## 9. Quality gates (never skip)

- **No section without verbatim official text and a source URL.**
- **No fee, deadline or office in UI code.** They come from the corpus, a procedure or the office
  data, as `flutter-app/AGENTS.md` already requires.
- **General guidance must say so** (the app shows a quiet "General guidance" badge and footer
  instead of "Verified" when no section matched).
- **Law in force only.** Mark repealed or replaced laws `repealed_reference`; check 2024–2026
  amendments and ordinances before relying on an older text.
- **`verified` and `lawyer_reviewed` are set by people, not agents.**
- **Eval pass rate never goes down** for a topic that was already passing.

---

## 10. Future goals beyond the corpus

### 10.1 For citizens

- Topic browser on the home screen grouped by life stage (A–M above), each opening its procedure.
- "What documents do I need?" checklists that the user can tick and keep.
- Reminders for deadlines that come from the corpus (for example the 45-day birth registration duty,
  30-day cheque notice), stored on the device only.
- Read-aloud of answers in Bangla for people who read with difficulty.

### 10.2 For lawyers

- **Lawyer mode** (a setting): shows section numbers inline, full original text, amendments, related
  sections and case law; hides the simplified explanation unless asked.
- Search by section ("CrPC 497", "ধারা ৪৯৭") straight to the text.
- Limitation calculator (from the Limitation Act schedule) and court-fee calculator (from the Court
  Fees Act schedules), both showing the article they used.
- Faraid (Muslim inheritance) calculator with each share sourced.
- Draft library with formal court formats (plaint, written statement, petition, affidavit, vakalatnama
  cover) once the templates are reviewed by a practising lawyer.
- Export a "case file" (question, sections, checklist, drafts) as PDF.

### 10.3 For law students and teachers

- **Study mode**: act-by-act reading with plain explanations next to the original text.
- **Case briefs** from `cases.json`: facts, issue, holding, reasoning, later history.
- **Practice questions**: multiple choice and short answers generated only from corpus text, with the
  answer's section shown; bar-exam and LLB-syllabus tags (`syllabus: ["llb_hons_y2_crpc", "bar_mcq"]`).
- **Flashcards** for sections and leading cases, with spaced repetition on the device.
- **Teacher tools**: build a reading list or quiz from chosen sections and share it as a link; class
  progress only with the students' consent.
- **Moot problems**: fact patterns tagged to sections, with the relevant cases listed, no model answer
  presented as authoritative.

### 10.4 Platform work these goals need

- Split the corpus into a small bundled "citizen pack" and downloadable "full code" and "case law"
  packs with hashes, like the model download in Phase D.
- Move retrieval for full codes to the server (D1 or a vector index) so the app stays small.
- A review queue for lawyers: each new or changed row goes to `docs/*_review.csv` or a small admin
  page, and `reviewStatus` is only raised from there.

---

## 11. Draft expansion plan

Each new draft needs: an entry in `src/lib/drafts.ts` (catalog, fields, template, detection), the
same in `flutter-app/lib/domain/models/draft_document.dart` (enum, titles, recipient, template), the
draft offer mapping in `answer_card.dart`, the saved-drafts icon, a test on both sides, and a
procedure or provision as its legal basis. Templates name no fee or deadline that is not in the
corpus.

| Wave | Draft id | To whom | Basis |
|---|---|---|---|
| 1 | `board_certificate_correction` | Controller of Examinations, the relevant Education Board (through the school or college head) | Ordinance 1961 + board rules |
| 1 | `birth_registration_correction` | Birth and death registrar (UP chairman / Pourashava mayor / City Corp. officer) | Act 2004 s.15 + Rules 2018 |
| 1 | `nid_correction_statement` | Upazila/Thana Election Officer | NID law (confirm current act) |
| 1 | `affidavit_name_correction` | Notary public / First Class Magistrate (format only) | Practice; mark as format |
| 2 | `warish_certificate_application` | UP chairman / Pourashava mayor / City Corp. councillor | Local government acts |
| 2 | `succession_certificate_petition` | District Judge's court | Succession Act s.372 |
| 2 | `pension_claim_letter` | Accounts office of the employer | Retirement Act 1974 + rules |
| 3 | `rti_request` | Designated officer of the office | RTI Act 2009 s.8 (form "ক") |
| 3 | `rti_appeal` | Appellate authority | RTI Act s.24 |
| 3 | `legal_aid_application` | District Legal Aid Officer | Legal Aid Act 2000 + Regulations 2015 |
| 3 | `school_admission_complaint` | Upazila Education Officer | Primary Education Act 1990 |
| 4 | `bank_complaint_cipc` | Bangladesh Bank, Customer Interest Protection Centre | BB circulars |
| 4 | `mfs_fraud_complaint` | MFS provider, then Bangladesh Bank | MFS regulations |
| 4 | `security_deposit_refund_notice` | Landlord | Premises Rent Control Act |
| 4 | `employer_experience_certificate_request` | Employer | Labour Act s.31 |
| 4 | `consumer_legal_notice` | Seller / company | Consumer Act 2009 |
| 5 | Formal court formats (plaint, written statement, affidavit) | Courts | CPC; lawyer review required |

Wave 1 drafts come first because they answer the screenshot's question directly.
