# MyLaws — Android & Flutter App

MyLaws (`আমার অধিকার ও আইন`) is a citizen-first legal guide for Bangladesh, built to live in your pocket and work even when your internet connection does not. It explains everyday rights in plain, polite Bangla (`আপনি`) and English, cites the exact statutory provisions from the Bangladesh Code, walks you through what to do next, and helps you prepare printable A4 legal drafts.

- **Website:** [www.mylaws.app](https://www.mylaws.app)
- **Version:** `1.2.4+8`
- **Stack:** Flutter 3.27+, Dart 3.6+, Riverpod, GoRouter, LiteRT-LM (`flutter_edge_ai_litertlm`)
- **Targets:** Android 8.0+ (API 26+, target API 36) and Flutter Web

---

## Why we built this app

Dealing with a legal problem in Bangladesh is stressful enough without having to decode legal jargon or pay just to find out which office handles your complaint. When someone has unpaid wages, faces online harassment, buys counterfeit goods, or runs into a land or family dispute, they usually just need honest answers to three questions:

1. Which law actually applies to my situation?
2. What should I do first, and what proof should I keep?
3. How do I write a proper application or complaint?

MyLaws is not a lawyer and never submits anything on your behalf. It gives you grounded legal information, clear next steps, and ready-to-print drafts so you can walk into the right office prepared.

---

## How it works

### Works offline first, online when you want
- **Offline (Guest mode or no internet):** The app ships with **1,753 sections from 120 Bangladesh Acts** and a curated offline answer bank right inside the APK. You can search laws, ask everyday questions, follow checklists, and export A4 PDFs with zero network calls.
- **Optional on-device AI (Preview):** On supported phones (Android 11+, ARM64), you can optionally download the **Gemma 4 E2B** model (`~2.59 GB`, SHA-256 verified, Wi-Fi by default) directly from Hugging Face so AI synthesis runs locally on your phone.
- **Online (Optional sign-in):** Signing in with Google or email/password connects to the same RAG-grounded answer service as [www.mylaws.app](https://www.mylaws.app), with strict citation checking and automatic fallback to the offline engine if you lose signal.

### Every citation is verifiable
Every answer points back to the exact Act and section from the official Bangladesh Code, complete with the statutory text and a direct link to `bdlaws.minlaw.gov.bd` so you can verify it yourself.

### Practical checklists & helplines
Understanding the law is only useful if you know what to do next. Each answer includes an interactive checklist covering what evidence to save, what notice to send, and which official helpline or office to contact (such as Police **999**, National Legal Aid **16699**, DIFE **16104**, or DNCRP **16121**).

### 13 formal Bangla draft templates & A4 PDF export
Fill in your details once and export a clean, multi-page A4 PDF rendered locally on your phone with proper Bengali font shaping (`AnekBangla`, `Hind`):

- **Police General Diary (GD)** — Police Act 1861 s.44 & CrPC s.155
- **DIFE Labour Complaint** — Bangladesh Labour Act 2006 ss.124A & 132
- **DNCRP Consumer Complaint** — Consumers’ Right Protection Act 2009 ss.44, 45 & 76
- **Land Mutation, Land Crime & SRA s.9 Possession Recovery**
- **Cheque Dishonour Legal Notice** — Negotiable Instruments Act 1881 s.138
- **Criminal Bail Petition** — CrPC ss.496 & 497
- **Family Court Maintenance & Domestic Violence Petitions** — Family Courts Act 2023 & DV Act 2010
- **Document Correction Applications** — Education Board Certificate, Birth Registration, and NID correction drafts

---

## Legal domains covered

| Domain | Key Laws | Everyday Situations |
| :--- | :--- | :--- |
| **Work & Employment** | Bangladesh Labour Act 2006 (incl. 2026 Amendments), EPZ Labour Act 2019 | Unpaid salary, sudden dismissal, overtime dues, maternity benefits |
| **Threats & Police GD** | Penal Code 1860, Police Act 1861, CrPC 1898 (2026 Amendment) | Threats, theft, extortion, lost items, filing a General Diary |
| **Consumer Rights** | Consumers’ Right Protection Act 2009, NI Act 1881 | Online shopping fraud, expired medicine, fake goods, refund refusal |
| **Cyber & Digital Safety** | Cyber Protection Act 2026, Pornography Control Act 2012 | Online blackmail, leaked photos, impersonation, MFS/account fraud |
| **Land & Property** | Land Crime Prevention Act 2023, SAT Act 1950, SRA 1877 | Illegal dispossession, forged deeds, mutation, boundary disputes |
| **Family & Marriage** | Family Courts Act 2023, MFLO 1961, DV Act 2010, Dowry Prohibition 2018 | Dower (দেনমোহর), maintenance, custody, domestic violence protection |
| **Rights & Legal Aid** | Constitution of Bangladesh 1972, Legal Aid Services Act 2000 | Arrest safeguards, right to counsel, free government legal aid (**16699**) |

---

## Privacy & device security

- **Local by default:** Saved conversations, drafts, and settings stay on your phone (`SharedPreferences`).
- **No cloud auto-backup:** `android:allowBackup="false"` is set in `AndroidManifest.xml`, so Android never silently uploads your local chats or drafts to Google Drive.
- **Encrypted sign-in sessions:** If you choose to sign in, Firebase tokens are stored in Android Keystore-backed encrypted storage (`flutter_secure_storage`).
- **Minimal permissions & zero tracking:** The app requests `INTERNET`, `ACCESS_NETWORK_STATE` and, only when you choose to speak, the microphone—no location, camera, or contacts. There are no analytics SDKs, Crashlytics, or ad trackers.
- **Full control:** You can toggle cloud history off in Settings, redact/clear local items, or permanently delete your account and cloud data right from the app.

---

## Getting started

### Prerequisites
- [Flutter SDK](https://docs.flutter.dev/get-started/install) 3.27+
- Java 17+ and Android SDK 35/36
- Git

### Setup
```bash
git clone https://github.com/EFTAKHAR-AMIN-SAKIB/mylaws-website.git
cd mylaws-website/flutter-app
flutter pub get
```

### Run tests & static analysis
```bash
flutter test
dart analyze lib
dart analyze test
```

### Run locally
```bash
# Android (production flavor against the live API)
flutter run --flavor prod -t lib/main_live.dart

# Android (offline dev flavor with demo fixtures)
flutter run --flavor dev -t lib/main_dev.dart

# Web browser
flutter run -d chrome -t lib/main_live.dart --web-port 8080
```

---

## Building for release

### Android APK
```bash
# from the repository root: reads FIREBASE_WEB_API_KEY from .env without printing it
node scripts/build_release_apk.mjs
```
The built APK is written to `build/app/outputs/flutter-apk/app-prod-release.apk`.

- **Architecture:** one APK for every phone: ARM64 and ARMv7 (x86_64, used only by emulators and Chromebooks, is left out: 98.1 MB → 69.1 MB in 1.2.2)
- **Debug symbols:** kept in `release-symbols/<version>/` (git-ignored); `flutter symbolize` turns a stack trace from a phone back into names
- **Android support:** Min API 26 (Android 8.0), Target API 36
- **Release signing:** Reads `android/key.properties` when present (never committed to Git); falls back to debug signing for local preview builds. See [`../docs/PLAY_STORE_RELEASE.md`](../docs/PLAY_STORE_RELEASE.md) for Play Store signing setup.

### Flutter Web
```bash
flutter build web -t lib/main_live.dart --release
```

---

## Legal notice

MyLaws is an informational legal literacy and document preparation tool. It is not a law firm, court, or government authority, and using it does not create an attorney-client relationship. Always consult a licensed advocate enrolled with the Bangladesh Bar Council—or call the National Legal Aid Helpline (**16699**)—before taking formal legal action.
