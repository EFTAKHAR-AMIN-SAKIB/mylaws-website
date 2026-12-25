# ⚖️ MyLaws — Bangladesh Legal Information & Preparation Assistant

> **A source-grounded, local-first legal assistant, Bangla document preparation studio, and offline-capable Flutter Android app for citizens in Bangladesh.**  
> Built with Next.js 15 (App Router), React 19, TypeScript 5.7, Tailwind CSS, Cloudflare D1, Vitest, and Flutter 3.27+ (Dart).

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Flutter](https://img.shields.io/badge/Flutter-3.27%2B-02569B?style=flat&logo=flutter)](./flutter-app/)
[![Corpus](https://img.shields.io/badge/Corpus-1%2C736%20Provisions%20%7C%20115%20Acts-825A23?style=flat)](https://bdlaws.minlaw.gov.bd)
[![Live](https://img.shields.io/badge/Live-www.mylaws.app-success?style=flat)](https://www.mylaws.app)

---

## 📖 Table of Contents

1. [Overview & Core Guarantees](#-overview--core-guarantees)
2. [7 Core Legal Domains & Statutory Coverage](#-7-core-legal-domains--statutory-coverage)
3. [System Architecture & RAG Grounding](#-system-architecture--rag-grounding)
4. [Privacy & Security Architecture (Web + Android)](#-privacy--security-architecture-web--android)
5. [Live Features & User Journeys](#-live-features--user-journeys)
6. [Flutter Android Application](#-flutter-android-application)
7. [Repository Structure](#-repository-structure)
8. [API Endpoints](#-api-endpoints)
9. [Bangla A4 PDF Generation](#-bangla-a4-pdf-generation)
10. [Local Development & Testing](#-local-development--testing)
11. [Deployment & Rollback](#-deployment--rollback)
12. [Disclaimers](#-disclaimers)

---

## 🎯 Overview & Core Guarantees

Ordinary citizens in Bangladesh frequently face everyday legal challenges—**unpaid wages, unlawful dismissal, online threats or blackmail, consumer fraud, land dispossession, and family disputes**—without knowing which statute protects them, what deadlines apply, or how to prepare a formal complaint.

MyLaws is built around the two biggest concerns of the AI era:

### 1. Zero AI Hallucination (RAG-Grounded Answers)
- **Retrieve first, answer second:** MyLaws searches **1,736 verified provisions across 115 Bangladesh Acts** (`bdlaws.minlaw.gov.bd`) before generating an explanation.
- **Strict citation & meaning verification:** `src/lib/meta.ts` and `src/lib/grounding.ts` validate model output against retrieved statutory text—rejecting unretrieved citations, invented section numbers, penalties, deadlines, or unverified phone numbers—and optionally run a second meaning-verification pass.
- **Deterministic fallback:** If external AI providers are unavailable or fail verification, a rule-based legal workflow (`src/lib/workflow.ts`) answers directly from the same verified corpus.

### 2. Local-First Privacy (Device First, Cloud Optional)
- **Stored on your device by default:** Conversations and settings live in browser `localStorage` on the web and `SharedPreferences` on Android; Draft Studio inputs stay in memory on web and generate A4 PDFs locally on your device.
- **User-controlled cloud history:** Signed-in users can toggle cloud query history on or off from `/privacy` (web) or Settings (Android), purge history immediately, or delete their entire account.
- **Zero tracking:** No Google Analytics, no Firebase Analytics/Crashlytics, no ad networks, and no third-party tracking cookies.

---

## 📚 7 Core Legal Domains & Statutory Coverage

Covers **1,736 verified statutory & precedent provisions across 115 Acts** (Tiers 1–14):

| # | Category | Key Enactments | Scope & Citizen Rights |
|---|---|---|---|
| 1 | **Employment & Labour** (`work`) | Bangladesh Labour Act 2006 (incl. 2026 Amendments), EPZ Labour Act 2019 | Unpaid wages (s.123), weekly holidays (s.103), termination notice & severance (s.26), resignation (s.27), maternity benefits (s.46), workplace injury compensation (s.151). |
| 2 | **Threats & General Diary** (`threats`) | Penal Code 1860, Police Act 1861, CrPC 1898 (2026 Amendment), Acid Crime 2002 | Criminal intimidation (ss.503/506), theft (s.379), extortion (ss.383/384), non-cognizable GD process (s.155), CrPC 2026 arrest safeguards. |
| 3 | **Cyber & Digital Security** (`digital`) | Cyber Protection Act 2026, ICT Act 2006, Telecom Regulation 2001/2026, Pornography Control 2012 | Online blackmail & intimate imagery extortion, MFS/identity fraud, BTRC SIM cap & NEIR. |
| 4 | **Consumer Rights & Fraud** (`consumer`) | Consumers’ Right Protection Act 2009, NI Act 1881, Deposit Protection Act 2026 | Adulterated goods (s.41), counterfeit goods (s.50), expired medicine (s.51), 30-day DNCRP filing window (s.60), 25% reward (s.76(4)). |
| 5 | **Land & Property Disputes** (`land`) | Land Crime Act 2023, Land Reforms 2023, Agricultural Land Protection 2026, SAT 1950, SRA 1877 | Illegal dispossession (s.7), agricultural land protection, possession recovery (SRA ss.8–9), mutation & deed forgery. |
| 6 | **Domestic Violence & Family Law** (`family`) | Family Courts Act 2023, MFLO 1961, DV Act 2010, Dowry Prohibition 2018 | Family court jurisdiction (s.5), dower & maintenance, child custody, domestic violence protection orders, dowry prohibition. |
| 7 | **Fundamental Rights & Legal Aid** (`rights`) | Constitution of Bangladesh 1972 (all 153 Articles), Legal Aid Act 2000 (2026 Amendment) | Art. 33 24-hour magistrate production, right to counsel, pre-case mediation (s.21B), National Legal Aid Helpline (**16699**). |

---

## 🧠 System Architecture & RAG Grounding

```text
[User Query: Bangla / English / Banglish]
                 │
                 ▼
        [/api/answer Endpoint]
                 │
   ┌─────────────┴──────────────────────────┐
   ▼                                        ▼
[1. Auth & Quota Guard]          [2. Hybrid Corpus Retrieval]
 • Firebase ID Token check        • BM25F + Subword/Digest Cosine RRF
 • 30 queries/day (UTC+6 reset)   • Phonetic Banglish Expansion
 • Salted-hash rate limiting      • 1,736 Verified Statutory Provisions
   │
   ▼
[3. Grounded Synthesis & Verification]
 ├── Multi-LLM Failover: Meta AI (muse-spark-1.3) → Gemini → Groq → OpenRouter
 │    └── Citation & numeric grounding checker + meaning-verification pass
 └── Deterministic Fallback: Rule-based legal workflow from the same corpus
   │
   ▼
[4. Structured 4-Part Citizen Response]
 ├── 1. Problem Summary & Statutory Mapping
 ├── 2. Plain-Language Explanation with Exact Citations
 ├── 3. Action Checklist & Official Helplines (999, 16699, 16104, 16121)
 └── 4. Formal Draft Offer → Local Bangla A4 PDF Export
```

---

## 🔒 Privacy & Security Architecture (Web + Android)

Full details live on [`/privacy`](https://www.mylaws.app/privacy) (`src/app/privacy/page.tsx`):

| Layer | Website (`src/`) | Android App (`flutter-app/`) |
|---|---|---|
| **Open Without Sign-In** | `/sources`, `/drafts`, `/lawyers`, `/download`, `/privacy`, `/terms` | Guest / Offline mode: all 1,736 provisions, offline Q&A bank, and 13 draft templates |
| **Authentication** | Firebase Auth (Google / Email) required for `/ask` & online `/api/translate`; tokens in IndexedDB | Optional Firebase Auth for online mode; tokens encrypted in Android Keystore (`flutter_secure_storage`) |
| **Local Storage** | Up to 30 threads + settings in `localStorage`; Draft Studio fields stay in memory (A4 PDF rendered locally); Service Worker caches only offline shell | Saved chats, drafts, and settings in `SharedPreferences`; `android:allowBackup="false"` prevents Google Drive auto-backup |
| **Cloud Data (D1)** | Profile/quota (`users`) + optional query snippets (`user_queries`, auto-purged after **90 days**); **drafts are never stored in D1** | Same optional D1 history when signed in online; `Delete Account` in Settings wipes D1 + Firebase login + local data |
| **AI Provider Privacy** | No personal identity (UID, email, name, IP) sent to Meta / Gemini / Groq / OpenRouter; server logs redact free text | Optional on-device **Gemma 4 E2B** (`~2.59 GB`, SHA-256 verified) downloaded from Hugging Face on user tap and run offline |
| **Permissions & Tracking** | Zero analytics/ad trackers; self-hosted fonts; `Permissions-Policy` disables camera, mic, geolocation | Only `INTERNET` & `ACCESS_NETWORK_STATE`; zero analytics or Crashlytics |

---

## 🌟 Live Features & User Journeys

- **Interactive Landing Page (`/`)**: 3D Turntable Scales hero, interactive 3D Phone Preview (`PhoneShowcase.tsx`), kinetic & annotated **Built for Trust** section (`TrustPillars.tsx`) highlighting Zero AI Hallucination and Local-First Privacy, and interactive topic explorer.
- **Bilingual Legal Assistant (`/ask`)**: Multi-turn consultation in Bangla, English, and Banglish with `JusticeGavelAvatar`, verifiable statutory drawer, local + optional D1 history, one-click `Purge All`, and faithful Bangla/English answer translation.
- **Statutory Sources Directory (`/sources`)**: Searchable library of 1,736 verified provisions across 115 Acts with category filters and direct links to `bdlaws.minlaw.gov.bd`.
- **Bangla Draft Studio (`/drafts`)**: 10 web templates (Police GD, DIFE Labour, DNCRP Consumer, Family Court, Domestic Violence, Land Crime, SRA s.9, Mutation, NI Act s.138, Bail) with live preview and client-side A4 PDF export. Up to 6 evidence photos (receipt, screenshot, product) can be added as captioned pages; they are resized on the device and never uploaded.
- **Legal Help Guide (`/lawyers`)**: Official guidance for National Legal Aid (**16699**), district legal aid offices, and verifying licensed advocates.
- **Android Download (`/download`)**: Preview APK download with manifest-verified size and SHA-256 checksum.

---

## 📱 Flutter Android Application

Located in [`flutter-app/`](./flutter-app/):

- **Offline-First Engine**: Bundles all **1,736 provisions across 115 Acts** plus a verified offline Q&A bank, running fully offline without sign-in or internet.
- **Optional On-Device AI**: Preview builds support optional local download of Gemma 4 E2B (LiteRT-LM, SHA-256 verified, Wi-Fi default) for offline synthesis.
- **Draft Studio & A4 PDF**: **13 standardized templates** (including board certificate, birth registration, and NID correction drafts) rendered locally to multi-page A4 PDF with embedded Bengali fonts.
- **Low-RAM Ready**: Optimized for entry-level Android devices (Android 8.0+ / API 26+).

---

## 📂 Repository Structure

```text
├── src/
│   ├── app/
│   │   ├── api/                  # /answer, /drafts/prepare, /manifest, /offices, /sources, /status, /translate, /user/*, /cron/retention, /csp-report
│   │   ├── ask/                  # Bilingual AI assistant + local/D1 history & purge controls
│   │   ├── download/             # Android preview APK download page
│   │   ├── drafts/               # Bangla Draft Studio & local A4 PDF export
│   │   ├── lawyers/              # Legal aid & verification guide
│   │   ├── login/                # Firebase authentication
│   │   ├── privacy/              # Full Web + Android privacy architecture policy & history toggle
│   │   ├── sources/              # Searchable 1,736-provision statutory directory
│   │   ├── terms/                # Terms of use & legal disclaimer
│   │   └── page.tsx              # Landing page (Hero, PhoneShowcase, TrustPillars, Topics)
│   ├── components/               # Header, Footer, PhoneShowcase, TrustPillars, TurntableScales, SourceDrawer, etc.
│   ├── data/                     # Verified corpus JSON (1,736 provisions / 115 acts), manifest, offices
│   ├── lib/                      # hybridRetrieval, retrieval, meta, grounding, workflow, drafts, pdf, userDb, cloudflare
│   └── types/                    # Shared TypeScript contracts
├── flutter-app/                  # Flutter 3.27+ Android client (offline corpus, 13 drafts, PDF, optional online/local AI)
├── cloudflare/                   # Cloudflare Workers (HMAC-signed D1 proxy + allowlist, model download, retired-app)
├── db/                           # Cloudflare D1 SQLite schema (users, user_queries)
├── docs/                         # Architecture audit, database/expansion specs, Play Store release guide
├── public/                       # Static assets, turntable frames, PWA manifest & icons, offline packs
├── scripts/                      # Corpus compilation, release verification, D1 backup/proxy utilities
└── tests/                        # Vitest suites covering retrieval, grounding, templates, retention, API & parity
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|:---:|
| `POST` | `/api/answer` | Retrieves matching provisions and returns grounded explanation, checklist, citations, and draft offer. | Yes (Firebase ID Token) |
| `GET` | `/api/sources` | Search and filter the 1,736 verified provisions by query and category. | No |
| `POST` | `/api/drafts/prepare` | Stateless formatting of user facts into a formal complaint template (`gd`, `dife`, `dncrp`). | No |
| `POST` | `/api/translate` | Bilingual Bangla/English translation (`texts` mode requires Firebase token). | Mode-dependent |
| `GET` | `/api/offices` | Official government helpline contacts and office directory. | No |
| `GET` | `/api/manifest` | Returns APK and corpus version metadata & checksums. | No |
| `GET` | `/api/status` | System health, provisions count, and corpus version (provider details require `STATUS_SECRET`). | No |
| `POST` | `/api/user/sync` | Syncs user profile and returns remaining daily query quota (30/day). | Yes |
| `GET` / `DELETE` | `/api/user/history` | Reads recent 90-day queries or deletes one/all saved queries in Cloudflare D1. | Yes |
| `DELETE` | `/api/user/account` | Permanently deletes D1 queries, profile/quota row, and Firebase Auth account. | Yes |
| `GET` | `/api/cron/retention` | Daily scheduled 90-day history purge (`CRON_SECRET`). | Cron Secret |

---

## 📄 Bangla A4 PDF Generation

Standard PDF libraries break Bengali **conjuncts (যুক্তাক্ষর)** and **vowel marks (কার)**.  
`src/lib/pdf.ts` renders A4-proportioned HTML5 Canvas pages using the browser's native HarfBuzz text shaping with `Noto Sans Bengali` and compiles crisp multi-page A4 PDFs locally via `jspdf`—so personal draft details never leave the user's device.

---

## 🚀 Local Development & Testing

### Prerequisites
- Node.js 20+ (CI runs on Node 22) & npm 10+
- Optional for mobile: Flutter SDK 3.27+ (`flutter-app/`)

### Web Setup
```bash
npm install
cp .env.example .env.local   # fill in your local dev keys (never commit .env files)
npm run dev                  # starts Next.js dev server on http://localhost:3000
```

### Verification & Tests
```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

### Flutter App (`flutter-app/`)
```bash
cd flutter-app
flutter pub get
flutter analyze lib test
flutter test
flutter build apk --flavor prod --release --android-skip-build-dependency-validation
```

---

## 🌐 Deployment & Rollback

- **Live Website:** [`https://www.mylaws.app`](https://www.mylaws.app) (`https://mylaws-bd.vercel.app`)
- **Hosting:** Vercel (Next.js App Router + Serverless Functions + Daily Retention Cron)
- **Database:** Cloudflare D1 Edge SQLite (via direct API or HMAC-signed Worker proxy in `cloudflare/d1-proxy/`)
- **Rollback:** Promote the previous known-good deployment in Vercel, or revert via `git revert`.

---

## 📜 Disclaimers

MyLaws is an **automated legal information and document preparation tool**, not a law firm, court, or substitute for licensed legal counsel. Nothing on this platform constitutes formal legal advice or creates an attorney-client relationship. Consult a licensed advocate or call the National Legal Aid Services Helpline (**16699**) before taking legal action.
