# ⚖️ MyLaws — Bangladesh Legal Information & Preparation Assistant

> **A trustworthy, accessible, and source-grounded legal assistant, document preparation platform, and offline Flutter mobile application for citizens in Bangladesh.**  
> Built with Next.js 15 (App Router), React 19, TypeScript 5.7, Tailwind CSS, Cloudflare D1 Edge Database, Vitest, and Flutter 3.27+ (Dart).

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Flutter](https://img.shields.io/badge/Flutter-3.27%2B-02569B?style=flat&logo=flutter)](./flutter-app/)
[![Corpus](https://img.shields.io/badge/Corpus-1%2C736%20Provisions%20%7C%20115%20Acts-orange?style=flat)](https://bdlaws.minlaw.gov.bd)
[![Production](https://img.shields.io/badge/Production-Live%20on%20Vercel-success?style=flat)](https://mylaws-ai.vercel.app)

---

## 📖 Table of Contents
1. [Overview & Mission](#-overview--mission)
2. [7 Core Legal Categories & Statutory Coverage](#-7-core-legal-categories--statutory-coverage)
3. [System Architecture & Flow](#-system-architecture--flow)
4. [Dual-Engine Grounding (Multi-LLM Failover + Deterministic FSM)](#-dual-engine-grounding-multi-llm-failover--deterministic-fsm)
5. [Live Features & User Journeys](#-live-features--user-journeys)
6. [Flutter Mobile Application & Preview APK](#-flutter-mobile-application--preview-apk)
7. [Codebase Structure](#-codebase-structure)
8. [API Endpoints](#-api-endpoints)
9. [Bangla PDF Generation (Complex Script Shaping)](#-bangla-pdf-generation-complex-script-shaping)
10. [Local Development & Testing](#-local-development--testing)
11. [Production Deployment & Rollback](#-production-deployment--rollback)
12. [Disclaimers](#-disclaimers)

---

## 🎯 Overview & Mission

In Bangladesh, ordinary citizens frequently face legal injustices—such as **unpaid wages, arbitrary dismissal, digital blackmail, consumer deception, land dispossession, and domestic harassment**—simply because they do not know:
- Which specific statute protects them (e.g., Section 123 of Labour Act, Section 13 of Land Crime Act, Section 51 of Consumer Act).
- What procedural deadlines apply (e.g., 7 working days for wages, 30 calendar days for consumer complaints).
- How to draft formal complaint letters addressed to government authorities (DIFE, DNCRP, or Police Stations).

### Ground-Truth-First Architecture
Standard LLMs hallucinate non-existent sections, fabricate deadlines, and invent rights. **MyLaws solves this by anchoring all answers directly to official Bangladesh gazetted laws**:
- **Source Grounding**: Citations link to official texts from the Ministry of Law, Justice and Parliamentary Affairs (`bdlaws.minlaw.gov.bd`).
- **Citation Validator**: The AI adapter (`src/lib/meta.ts`) strictly validates citations; any response referencing fabricated or out-of-scope provisions is rejected and rerouted down the failover chain or to the verified canonical engine.
- **Resilient Fallback**: If external AI APIs time out or fail, the built-in deterministic workflow guarantees an immediate, verified 4-step canonical answer with official hotlines.

---

## 📚 7 Core Legal Categories & Statutory Coverage

The platform covers **1,736 verified statutory & precedent provisions across 115 Acts** (Tiers 1–14), organized into 7 fundamental citizen domains:

| # | Category | Key Enactments | Scope & Rights Protected |
|---|---|---|---|
| 1 | **Employment & Labor** (`work`) | Bangladesh Labour Act 2006 (incl. 2026 Amendments), EPZ Labour Act 2019 | Unpaid wages (Sec 123), weekly holidays (Sec 103), termination notice & severance (Sec 26), resignation (Sec 27), maternity benefits (Sec 46), workplace accident compensation (Sec 151), WPPF. |
| 2 | **Threats & General Diary** (`threats`) | The Penal Code 1860, Police Act 1861, CrPC 1898 (2026 Amendment), Acid Crime 2002 | Criminal intimidation (Sec 503/506), extortion (Sec 383/384), non-cognizable GD process (Sec 155), CrPC 2026 arrest safeguards (ss.46A–E, 54/54A, 167A, 173A–B). |
| 3 | **Cyber & Digital Security** (`digital`) | Cyber Protection Act 2026, ICT Act 2006, Telecom Regulation 2001/2026, Pornography Control 2012 | Online blackmail & intimate imagery extortion (Sec 8(1)), deepfake/MFS fraud, identity fraud (Penal Code 419), BTRC 10-SIM cap & NEIR. |
| 4 | **Consumer Rights & Fraud** (`consumer`) | Consumers’ Right Protection Act 2009, NI Act 1881, Deposit Protection Act 2026 | Adulterated goods/medicines (Sec 41), chemical mixing (Sec 42), short weight/measure (Sec 46/48), counterfeit manufacture (Sec 50), expired medicines (Sec 51), 30-day deadline (Sec 60), 25% reward (Sec 76(4)). |
| 5 | **Land & Property Disputes** (`land`) | Land Crime Act 2023, Land Reforms 2023, Agricultural Land Protection 2026, SAT 1950, SRA 1877 | Illegal dispossession (Sec 7), topsoil/agricultural land protection, recovery of possession (SRA Sec 8 & 9), mutation & pre-emption, deed forgery. |
| 6 | **Domestic Violence & Family Law** (`family`) | Family Courts Act 2023 (Act 26 of 2023), MFLO 1961, DV Act 2010, Dowry Prohibition 2018 | Family court jurisdiction (Sec 5), dower & maintenance enforcement, child custody, domestic violence protection orders, dowry prohibition. |
| 7 | **Fundamental Rights & Legal Aid** (`rights`) | Constitution of Bangladesh 1972 (all 153 Articles), Legal Aid Act 2000 (2026 Amendment) | Article 33 24-hour magistrate production requirement, right to counsel, mandatory pre-case mediation (s.21B), National Legal Aid Helpline (**16699**). |

---

## 🧠 System Architecture & Flow

```
[User Query: Bangla / English / Banglish]
                 │
                 ▼
        [/api/answer Endpoint]
                 │
  ┌──────────────┴────────────────────────┐
  ▼                                       ▼
[1. User Auth & Quota Guard]     [2. Hybrid Edge Retrieval]
 • Firebase Auth verification     • BM25F + Subword/Digest Cosine RRF
 • 30 queries/day quota check     • Banglish Phonetic Expansion
 • Rate limiting (10 req/min/IP)  • 1,736 Verified Statutory Provisions
  │
  ▼
[3. Grounded Synthesis Engine]
  ├── Branch A: Multi-LLM Failover (Meta muse-spark-1.3 → Gemini → Groq → OpenRouter)
  │    └── Strict Citation Validator + Circuit Breaker (rejects hallucinations)
  └── Branch B: Deterministic Canonical Legal FSM
       └── Zero-hallucination rule-based fallback
  │
  ▼
[4. 4-Part Response Synthesis]
  ├── 1. Problem Summary (Identifies statutory violations)
  ├── 2. Plain Language Explanation (Verbatim grounded summary)
  ├── 3. Action Checklist (Step-by-step guidance + hotlines)
  └── 4. Formal Draft Offer (GD, DIFE, DNCRP, Family, Land, NI 138, etc.)
                 │
                 ▼
[5. Bangla Draft Editor & A4 PDF Generator]
  • High-DPI Canvas rasterization preserving Bengali conjuncts (যুক্তাক্ষর)
  • Print-ready A4 PDF download
```

---

## ⚙️ Dual-Engine Grounding (Multi-LLM Failover + Deterministic FSM)

1. **Multi-Provider LLM Assistance & Failover**:
   Queries route through a prioritized provider chain (`Meta AI muse-spark-1.3` → `Gemini` → `Groq` → `OpenRouter`) with automatic circuit breakers (`src/lib/meta.ts`). Every model response passes a **runtime citation validation pass**; any output citing unsupported sections or contradicting retrieved statutory context is rejected and handed over to the next provider or the deterministic engine.
2. **Deterministic Guided Fallback**:
   If external models are unconfigured, rate-limited, or fail validation, the deterministic legal workflow (`src/lib/workflow.ts`) guarantees an immediate, verified 4-step canonical response.
3. **Phonetic Banglish & Hybrid Retrieval**:
   The hybrid retrieval engine (`src/lib/hybridRetrieval.ts` + `src/lib/retrieval.ts`) combines BM25 lexical scoring with subword/digest cosine similarity via Reciprocal Rank Fusion (RRF), handling Bangla, English, and phonetic Banglish.

---

## 🌟 Live Features & User Journeys

- **Bilingual Legal Assistant (`/ask`)**: Multi-turn consultation in Bangla and English with courtroom Justice Gavel reasoning indicator (`JusticeGavelAvatar`), local + Cloudflare D1 conversation history, granular privacy deletion (`Select & Delete` and `Purge All`), and instant translation toggle.
- **Interactive Sources Directory (`/sources`)**: Searchable repository of 1,736 provisions across 115 statutes with category filtering, verbatim Bangla text, and direct links to `bdlaws.minlaw.gov.bd`.
- **Bangla Draft Generator (`/drafts`)**: 10 standardized formal complaint templates (Police GD, DIFE Labour, DNCRP Consumer, Family Court, Domestic Violence, Land Crime, SRA 9, Mutation, NI Act 138, Bail) with print-ready A4 PDF export.
- **Verified Lawyers Directory (`/lawyers`)**: 64-district Bar Council & NLASO legal aid advocate directory with domain and court-level filtering.
- **Android preview download (`/download`)**: Direct download of the v1.1.0 preview APK. It is signed with the Android debug key (no release keystore yet) and is not a Play Store release. Size and SHA-256 come from `src/data/manifest.ts` and are checked against the file by the tests.

---

## 📱 Flutter Mobile Application & Preview APK

The **MyLaws Flutter** client is integrated directly in [`flutter-app/`](./flutter-app/) The preview APK (v1.1.0, versionCode 2, debug-signed) is a [GitHub Release asset](https://github.com/EFTAKHAR-AMIN-SAKIB/mylaws-website/releases/download/release-2026-12-05/MyLaws-1.1.0-preview-debug.apk) on tag `release-2026-12-05`; `/download` links to it through `src/data/manifest.ts`. APKs are not committed to git and are not part of the Vercel build. Keep the local build in `release/` (ignored) so `tests/audit_regression.test.ts` can check its size and SHA-256; `scripts/smoke_deployment.mjs` downloads the asset and checks both. A Play Store release needs a release keystore, which does not exist yet.

- **Offline Corpus & Search**: Pre-indexed **1,736 provisions across 115 Bangladesh Acts** powered by SQLite (Drift) + FTS5, Bangla stemmer, IDF BM25F, trigram matching, and 1-hop graph expansion.
- **Online and offline**: signed-in users get online answers from the same checked service as the website; without sign-in or internet the app answers from the law pack on the phone.
- **Draft Studio & A4 PDF**: 10 standardized formal legal templates rendered to multi-page A4 PDF with embedded Bengali typography (`NotoSansBengali`, `AnekBangla`, `Hind`).
- **Low-RAM Optimization**: Tuned for 1 GB / 2 GB entry-level Android smartphones (Android 8.0+ / API 26+).

---

## 📂 Codebase Structure

```
├── flutter-app/                    # Integrated Flutter 3.27+ Android & Web client
│   ├── lib/                        # Riverpod state, Drift FTS5, offline AI, Draft Studio, PDF
│   ├── assets/corpus/              # 1,736 provisions & 115 acts synced with web corpus
│   ├── test/                       # Flutter unit & widget tests
│   └── pubspec.yaml
├── release/                      # local APK builds (ignored); the APK itself is a GitHub Release asset
├── src/
│   ├── app/
│   │   ├── api/                    # /answer, /drafts/prepare, /manifest, /offices, /sources, /status, /translate, /user/*
│   │   ├── ask/page.tsx            # Bilingual AI Assistant + Local/D1 History & Purge Controls
│   │   ├── download/page.tsx       # Preview APK v1.1.0 download, honest labels & checksum
│   │   ├── drafts/page.tsx         # Bangla Draft Editor & A4 PDF preview
│   │   ├── lawyers/page.tsx        # 64-district Advocates & Legal Aid Directory
│   │   ├── login/page.tsx          # Firebase authentication
│   │   ├── privacy/page.tsx        # Privacy & data protection policy
│   │   ├── sources/page.tsx        # Searchable statutory library directory
│   │   ├── terms/page.tsx          # Terms of use & scope disclaimer
│   │   └── page.tsx                # Landing page with 3D Turntable Scales
│   ├── components/                 # Header, Footer, JusticeGavelAvatar, SourceDrawer, AuthModal, etc.
│   ├── data/                       # Canonical corpus JSON (1,736 provisions / 115 acts), manifest, offices, lawyers
│   ├── lib/                        # cloudflare, hybridRetrieval, retrieval, meta, workflow, drafts, pdf, userDb
│   └── types/contracts.ts          # Canonical TypeScript contracts
└── tests/                          # 32 Vitest suites covering retrieval, benchmarks, failover, API & APK integrity
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|:---:|
| `POST` | `/api/answer` | Accepts user legal question and conversation facts; returns verified workflow, checklist, citations, and draft offer. | Yes (Firebase ID Token) |
| `GET` | `/api/sources` | Search and filter the 1,736 verified provisions by query and category. | No |
| `POST` | `/api/drafts/prepare` | Merges user facts into a formal legal complaint template (DIFE, GD, DNCRP, etc.). | Yes |
| `POST` | `/api/translate` | Bilingual Bangla/English translation endpoint for assistant responses. | No |
| `GET` | `/api/offices` | Queries official government helpline contacts and office jurisdiction. | No |
| `GET` | `/api/status` | Reports system operational health, active LLM failover chain, provisions count (1,736), and corpus version. | No |
| `GET` | `/api/user/history` | Fetches authenticated user's past query history from Cloudflare D1. | Yes |
| `DELETE` | `/api/user/history` | Deletes a single query (`?id=...`) or purges all history for the user in Cloudflare D1. | Yes |
| `POST` | `/api/user/sync` | Synchronizes user profile and retrieves remaining daily query quota (30/day default). | Yes |

---

## 📄 Bangla PDF Generation (Complex Script Shaping)

Standard PDF engines break Bengali **conjuncts (যুক্তাক্ষর)** and **vowel marks (কার)**. 

**Our Solution (`src/lib/pdf.ts`)**:
- Uses an HTML5 Canvas to leverage the browser's native HarfBuzz text shaping engine with the `Noto Sans Bengali` font.
- Renders text with exact typographic fidelity into high-DPI A4-proportioned canvases.
- Automatically handles multi-page line wrapping, official headers, and signature lines before compiling into a clean A4 PDF via `jspdf`.

---

## 🚀 Local Development & Testing

### Prerequisites
- Node.js 20+ (tested on Node 22) & npm 10+
- Optional for mobile development: Flutter SDK 3.27+ (`flutter-app/`)

### Web Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   Copy `.env.example` to `.env.local` (or `.env`) and provide your development credentials.
   *(See `.env.example` for variable documentation. Never commit `.env` containing live secrets).*
3. Run tests & checks:
   ```bash
   npm test
   npm run lint
   npx tsc --noEmit
   ```
4. Start development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

### Flutter App Setup (`flutter-app/`)
```bash
cd flutter-app
flutter pub get
flutter analyze lib test
flutter test
flutter build apk --flavor prod --release --android-skip-build-dependency-validation
```

---

## 🌐 Production Deployment & Rollback

- **Live Production URL:** [`https://mylaws-ai.vercel.app`](https://mylaws-ai.vercel.app)
- **Deployment Platform:** Vercel (Edge Network + Serverless Functions)
- **Database:** Cloudflare D1 Edge SQLite (`mylaws-db`)

### Rollback Procedures
- **Application Rollback:** In the Vercel Dashboard, select the previous known-good deployment and click **"Promote to Production"**, or revert `main` via `git revert`.
- **Database Rollback:** The Cloudflare D1 schema and corpus can be restored using `node scripts/restore_d1.mjs backups/d1_backup_latest.json`. User accounts and query history tables are preserved automatically.

---

## 📜 Disclaimers

MyLaws is an **automated legal information and document preparation tool**, not a law firm, court, or substitute for licensed legal counsel. The information provided does not constitute formal legal advice or an attorney-client relationship. Users should consult a licensed advocate or contact the National Legal Aid Services Helpline (**16699**) before taking legal action.
