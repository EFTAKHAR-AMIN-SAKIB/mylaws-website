# Wave 1 Official Bangladesh Government Sources — Verified Excerpts & Blockers

**Retrieval date:** `2026-12-14`  
**Methodology:** Follow `docs/MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md` Section 8 Step 1 and Section 9 (Quality Gates). Every excerpt below was fetched directly from first-party Bangladesh government portals (`bdlaws.minlaw.gov.bd`, `bdris.gov.bd`, `orgbdr.gov.bd`, `services.nidw.gov.bd`, `dip.gov.bd`, `dhakaeducationboard.portal.gov.bd`) on `2026-12-14`. Nothing is paraphrased or filled in from memory or third-party blogs. Every official source that returned an HTTP error, anti-bot/CAPTCHA gate, empty placeholder, or scanned-only / non-Unicode (Bijoy `SutonnyMJ`) PDF is explicitly listed as **`BLOCKED — needs manual PDF drop`**.

---

## Verification Summary Matrix (2026-12-14)

| Area | Source | Status | Exact Official URL |
|---|---|---|---|
| **1. Birth & Death** | Birth and Death Registration Act, 2004 (`জন্ম ও মৃত্যু নিবন্ধন আইন, ২০০৪`) | **VERIFIED** (active on `bdlaws`) | `https://bdlaws.minlaw.gov.bd/act-921.html` (`act-details-921.html`) |
| **1. Birth & Death** | Official BDRIS Domestic Fee Schedule (`জন্ম ও মৃত্যু নিবন্ধন ফি`) | **VERIFIED** (verbatim HTML table) | `https://orgbdr.gov.bd/pages/static-pages/69cf48059d736d71f1a34c8c` |
| **1. Birth & Death** | BDRIS Portal Services, Endpoints & Helpline (`১৬১৫২`) | **VERIFIED** (verbatim HTML) | `https://bdris.gov.bd/` |
| **1. Birth & Death** | Official ORGBDR FAQ (citing Act 2004 & Rules 2018 Rule 15) | **VERIFIED** (verbatim HTML) | `https://orgbdr.gov.bd/pages/static-pages/6922e065933eb65569e26d6e` |
| **1. Birth & Death** | Birth and Death Registration Rules, 2018 (`জন্ম ও মৃত্যু নিবন্ধন বিধিমালা, ২০১৮`, 44 pp.) | **`BLOCKED — needs manual PDF drop`** (legacy non-Unicode `SutonnyMJ` font + 11 scan images) | `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2024/12/3a0794717d964d90a71794fb8c81857d.pdf` |
| **1. Birth & Death** | BDRIS Application Manual (`BirthRegistration_application_process.pdf`, 7 pp.) & BDRIS live forms (`/br/application`, `/br/correction`) | **`BLOCKED — needs manual PDF drop`** (Nikosh PDF glyph-reordering on text extraction; `/br/application` & `/br/correction` returned HTTP 403) | `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/3/d8fe4c39-548a-444f-806b-6e844a4a8238.pdf` |
| **1. Birth & Death** | BDRIS Foreign Mission Fee PDF (`mission_fee.pdf`) & Domestic Fee PDF (`fee_bd.pdf`) | **`BLOCKED — needs manual PDF drop`** (scanned image-only PDF, `/Font=0, /Image=1`; domestic fees verified from HTML above) | `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/3/e3da78e0-cf31-49ca-9d71-3ce162f1ba9d.pdf` |
| **1. Birth & Death** | 2026 Amendment Bill (`বিল নং..., ২০২৬`) linked on `orgbdr.gov.bd` | **NOT LAW IN FORCE** (draft bill only; Bijoy `SutonnyMJ` PDF — do not ingest as active statute) | `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/9/c213a48e-68e9-4553-885b-126d276a3e5e.pdf` |
| **2. NID** | National Identity Registration Act, 2010 (`জাতীয় পরিচয় নিবন্ধন আইন, ২০১০`, Act 3 of 2010) | **VERIFIED** (active operating law on `bdlaws`, no `[রহিত]` tag) | `https://bdlaws.minlaw.gov.bd/act-1030.html` (`act-details-1030.html`) |
| **2. NID** | National Identity Registration Act, 2023 (`জাতীয় পরিচয় নিবন্ধন আইন, ২০২৩`, Act 40 of 2023) | **VERIFIED** (deferred commencement under s.1(2); EC saving clause s.30(3)(খ)) | `https://bdlaws.minlaw.gov.bd/act-1458.html` (`act-details-1458.html`) |
| **2. NID** | EC NID Portal Correction Documents, Lost-Card Rules, Registration Steps & FAQ (`১০৫`) | **VERIFIED** (verbatim HTML) | `https://services.nidw.gov.bd/nid-pub/faq?tab=faq-correction` |
| **2. NID** | EC NID Fee Calculator & Official Fee Schedule | **`BLOCKED — needs manual PDF drop`** (`/nid-pub/fees` calculator requires NID number + CAPTCHA; `ecs.gov.bd` Cloudflare 403; `nidw.gov.bd` `ECONNRESET`) | `https://services.nidw.gov.bd/nid-pub/fees` |
| **2. NID** | EC NID Correction Categories SOP (`ক, খ, গ, ঘ` / `ক-১, খ-১, গ-১`) | **`BLOCKED — needs manual PDF drop`** (`ecs.gov.bd` Cloudflare 403; `nidw.gov.bd` `ECONNRESET`) | `https://www.ecs.gov.bd/` · `https://www.nidw.gov.bd/` |
| **2. NID** | Any 2025/2026 BG Press Gazette Repeal Ordinance of NID Act 2023 | **`BLOCKED — needs manual PDF drop`** (not present in `bdlaws` chronological index through `act-1760`) | `https://bdlaws.minlaw.gov.bd/laws-of-bangladesh-chronological-index.html` |
| **3. e-Passport** | Official DIP e-Passport Fee Schedule (`ই-পাসপোর্ট ফি`) | **VERIFIED** (verbatim HTML; note DIP page states `Last updated: 19 জানুয়ারী 2020`) | `https://dip.gov.bd/pages/static-pages/6922e0bd933eb65569e2868c` |
| **3. e-Passport** | Official DIP Citizen's Charter (`সেবা প্রদান প্রতিশ্রুতি` — docs, A-Challan, call center `১৬৪৪৫`, GRS) | **VERIFIED** (verbatim HTML) | `https://dip.gov.bd/pages/static-pages/6922e033933eb65569e25f86` |
| **3. e-Passport** | `epassport.gov.bd` 5 Steps, Fees, Instructions & Urgent Applications | **`BLOCKED — needs manual PDF drop`** (all 4 URLs returned HTTP `403 Access Denied`) | `https://www.epassport.gov.bd/instructions/five-step-to-your-epassport` · `https://www.epassport.gov.bd/instructions/passport-fees` |
| **3. e-Passport** | Home Ministry Circular Relaxing Police Verification (`৫৮.০০.০০০০.০৪৩.৯৯.০০২.২৪ (অংশ-২).৯৭`, 18 Feb 2025) | **`BLOCKED — needs manual PDF drop`** (scanned image-only PDF, `/Font=0, /Image=1`, empty text layer) | `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/dde7e9c842ec4e4e9815fcf377688b71.pdf` |
| **3. e-Passport** | Home Ministry Passport Info Correction & Re-issue Circular (13 Dec 2022) | **`BLOCKED — needs manual PDF drop`** (scanned PDF with garbled OCR layer) | `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/6865f2a2b73c4ac6a747007d7cc62a07.pdf` |
| **4. Education Board** | The Intermediate and Secondary Education Ordinance, 1961 (East Pakistan Ordinance No. XXXIII of 1961) | **VERIFIED** (verbatim HTML on `bdlaws`) | `https://bdlaws.minlaw.gov.bd/act-318.html` (`act-details-318.html`) |
| **4. Education Board** | Intermediate and Secondary Education (Amendment) Act, 2021 (Act No. 1 of 2021) | **VERIFIED** (verbatim HTML on `bdlaws`) | `https://bdlaws.minlaw.gov.bd/act-1366.html` (`act-details-1366.html`) |
| **4. Education Board** | Dhaka Education Board Certificate Name/Parent-Name/Age Correction Rules, Required Documents & Sonali Sheba Fees | **`BLOCKED — needs manual PDF drop`** (`dhakaeducationboard.gov.bd` & `efile.dhakaeducationboard.gov.bd` gated by `_challenge-engine` anti-bot; `dhakaeducationboard.portal.gov.bd` correction/charter/Sonali pages empty; fee & charter PDFs returned HTTP `404`) | `https://dhakaeducationboard.gov.bd/` · `https://efile.dhakaeducationboard.gov.bd/` · `https://dhakaeducationboard.portal.gov.bd/pages/static-pages/691997c6933eb65569ddf0e5` |

---

## 1. Birth and Death Registration Rules, 2018 & BDRIS (`bdris.gov.bd` / `orgbdr.gov.bd`)

### 1.1 Verified Official Sources (Retrieved `2026-12-14`)

#### A. Official BDRIS Domestic Fee Schedule (`orgbdr.gov.bd`)
- **Exact URL:** `https://orgbdr.gov.bd/pages/static-pages/69cf48059d736d71f1a34c8c`
- **Retrieval date:** `2026-12-14`
- **Verbatim official text:**

> | ক্রম নং | বাবদ | হার |
> |---|---|---|
> | ১। | জন্ম বা মৃত্যুর ৪৫ (পঁয়তাল্লিশ) দিন পর্যন্ত কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন - | বিনা ফিসে |
> | ২। | জন্ম বা মৃত্যুর ৪৫ (পঁয়তাল্লিশ) দিন পর হইতে ৫ (পাঁচ) বৎসর পর্যন্ত কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন (সাকুল্য) - | ২৫ টাকা |
> | ৩। | জন্ম বা মৃত্যুর ৫ (পাঁচ) বৎসর পর হইতে কোন ব্যক্তির জন্ম বা মৃত্যু নিবন্ধন (সাকুল্য) - | ৫০ টাকা |
> | ৪। | জন্ম তারিখ সংশোধনের জন্য আবেদন ফি - | ১০০ টাকা |
> | ৫। | জন্ম তারিখ ব্যতীত নাম, পিতার নাম, মাতার নাম, ঠিকানা ইত্যাদি অন্যান্য তথ্য সংশোধনের জন্য আবেদন ফি - | ৫০ টাকা |
> | ৬। | বাংলা ও ইংরেজি উভয় ভাষায় মূল সনদ বা তথ্য সংশোধনের পর সনদের কপি সরবরাহ | বিনা ফিসে |
> | ৭। | বাংলা ও ইংরেজি উভয় ভাষায় সনদের নকল সরবরাহ | ৫০ টাকা |

#### B. Official BDRIS Portal Navigation & Helpline (`bdris.gov.bd`)
- **Exact URL:** `https://bdris.gov.bd/`
- **Retrieval date:** `2026-12-14`
- **Verbatim official service links & helpline observed on homepage:**
  - Helpline displayed in header: `১৬১৫২`
  - Birth registration application: `https://bdris.gov.bd/br/application` (`জন্ম নিবন্ধন আবেদন`)
  - Birth registration status: `https://bdris.gov.bd/br/application/status` (`জন্ম নিবন্ধন আবেদনের বর্তমান অবস্থা`)
  - Birth registration correction: `https://bdris.gov.bd/br/correction` (`জন্ম নিবন্ধন তথ্য সংশোধন আবেদন`)
  - Birth certificate reprint: `https://bdris.gov.bd/br/reprint/add` (`জন্ম নিবন্ধন সনদ পুনঃ মুদ্রন`)
  - Birth certificate verification: `https://everify.bdris.gov.bd` (`জন্ম নিবন্ধন তথ্য অনুসন্ধান`)
  - Death registration application: `https://bdris.gov.bd/dr/application` (`নতুন মৃত্যু নিবন্ধন আবেদন`)
  - Death registration correction: `https://bdris.gov.bd/dr/correction` (`মৃত্যু নিবন্ধন তথ্য সংশোধন আবেদন`)
  - Death certificate reprint: `https://bdris.gov.bd/dr/reprint/add` (`মৃত্যু নিবন্ধন সনদ পুনঃ মুদ্রন`)
  - Death certificate verification: `https://everify.bdris.gov.bd/UDRNVerification` (`মৃত্যু নিবন্ধন তথ্য অনুসন্ধান`)
  - Print application: `https://bdris.gov.bd/application/print` (`জন্ম নিবন্ধন আবেদন পত্র প্রিন্ট`)

#### C. Official ORGBDR FAQ (`orgbdr.gov.bd`)
- **Exact URL:** `https://orgbdr.gov.bd/pages/static-pages/6922e065933eb65569e26d6e`
- **Retrieval date:** `2026-12-14`
- **Verbatim official excerpts:**

> ১। জন্মের ৪৫ দিনের মধ্যে কিংবা পরবর্তী সময়েও নিবন্ধন করতে অনেক সময় পিতা মাতার জন্ম নিবন্ধন পাওয়া যায় না, করণীয় কী?
> জন্ম ও মৃত্যু নিবন্ধন আইন ২০০৪ অনুযায়ী জন্ম নিবন্ধন সকলের জন্য ব্যধ্যতামূলক (ধারা ৫(১), ৬ক এবং ৮(১)) । আইনের এ নির্দেশনা কেউ না মানলে তিনি আইন লঙ্ঘনকারী হিসাবে গণ্য হবেন এবং অনধিক ৫০০০ টাকা অর্থ দণ্ডে দণ্ডিত হতে পারেন। তাছাড়া, এখন বিদ্যালয়ে ভর্তি, চাকরিতে নিয়োগ, পাসপোর্ট, জাতীয় পরিচয় পত্রসহ ১৯ টি ক্ষেত্রে জন্ম সনদ আবশ্যক। আবার জন্ম নিবন্ধন ব্যতীত কোন ব্যক্তির মৃত্যু নিবন্ধন করা যাবে না। মৃত্যু নিবন্ধন না হলে উত্তরাধিকার নিশ্চিত করা যাবে না।
>
> ৪। পূর্বের যে সকল জন্ম-মৃত্যু নিবন্ধন শুধু বাংলায় আছে সেগুলি কীভাবে ইংরেজিতে করা হবে?
> সফটওয়্যারে কোন তথ্য সংযোজন বা বিয়োজন সংশোধন হিসাবে গণ্য হবে। নিবন্ধনের ক্ষেত্রে প্রথমেই তা উভয় ভাষায় করা প্রয়োজন ছিল। ইংরেজিতে না থাকায় তা এখন সংযোজন করতে গেলে তাও সংশোধন হিসাবে গণ্য হবে এবং তা জন্ম ও মৃত্যু নিবন্ধন বিধিমালা ২০১৮-এর ১৫ বিধি অনুযায়ী সংশোধন করতে হবে।
>
> ৬। ১৭ ডিজিটের কম জন্ম নিবন্ধন নম্বর কিভাবে ১৭ ডিজিটে উন্নীত করা যাবে?
> ১৭ ডিজিটের কম জন্ম নিবন্ধন নম্বর হলে সংশ্লিষ্ট নিবন্ধকের কার্যালয়ে পুরাতন সনদটি জমা প্রদান করে ১৭ ডিজিটের জন্ম নিবন্ধন নম্বর সম্বলিত সনদ নেওয়া যাবে।

#### D. Statutory Status Check — Draft 2026 Amendment Bill (NOT LAW IN FORCE)
- **Exact URL:** `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/9/c213a48e-68e9-4553-885b-126d276a3e5e.pdf` (linked from `orgbdr.gov.bd` as `জন্ম ও মৃত্যু নিবন্ধন (সংশোধন )আইন, ২০২৬`)
- **Retrieval date:** `2026-12-14`
- **Verification note (Quality Gate Section 9):** Page 1 header explicitly reads `বিল নং........................, ২০২৬ — জন্ম ও মৃত্যু নিবন্ধন আইন, ২০০৪ এর অধিকতর সংশোধনকল্পে আনীত বিল` (an **unenacted draft bill**, not a Gazette-notified Act; also absent from `bdlaws.minlaw.gov.bd` through `act-1760`). **Do not ingest as active law.** The active statute remains `জন্ম ও মৃত্যু নিবন্ধন আইন, ২০০৪` (`https://bdlaws.minlaw.gov.bd/act-921.html`).

### 1.2 Blocked / Scanned-Only Items — Area 1
- **`BLOCKED — needs manual PDF drop`**: **Birth and Death Registration Rules, 2018 (`জন্ম ও মৃত্যু নিবন্ধন বিধিমালা, ২০১৮`) full text**
  - Official URL: `https://orgbdr.gov.bd/pages/static-pages/6922df21933eb65569e20100` -> PDF `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2024/12/3a0794717d964d90a71794fb8c81857d.pdf` (8.08 MB, ~44 pages).
  - Reason: Uses legacy non-Unicode Bijoy (`SutonnyMJ`) font encoding plus 11 embedded scan images; automated text extraction yields garbled characters. Needs a clean Unicode copy or human-verified transcription of Rules on registration, late registration, required documents, Rule 15 correction, and fee schedule before Wave 1.1 corpus ingestion.
- **`BLOCKED — needs manual PDF drop`**: **BDRIS Application Process & Correction Procedure Manuals**
  - Official URLs: `https://orgbdr.gov.bd/pages/static-pages/6922db5f933eb65569e09bfd`, `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/3/d8fe4c39-548a-444f-806b-6e844a4a8238.pdf` (`BirthRegistration_application_process.pdf`, 7 pp.), `https://bdris.gov.bd/br/application`, `https://bdris.gov.bd/br/correction`.
  - Reason: Direct GET to `bdris.gov.bd/br/application` and `/br/correction` returned HTTP `403`; `BirthRegistration_application_process.pdf` uses `Nikosh` font whose extracted text layer reorders Bengali vowel signs, and the correction procedure link on `orgbdr_proc` had no separate PDF/HTML body.
- **`BLOCKED — needs manual PDF drop`**: **BDRIS Foreign Mission Fee Schedule (`mission_fee.pdf`)**
  - Official URL: `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-orgbdr/2026/3/e3da78e0-cf31-49ca-9d71-3ce162f1ba9d.pdf`.
  - Reason: Scanned image-only PDF (`/Font=0, /Image=1`). (Domestic fees are already verified verbatim from the HTML table above.)

---

## 2. Current NID Act in Force (2010 vs 2023 Status) & EC Correction Rules/Fees (`services.nidw.gov.bd`)

### 2.1 Statutory Status Verification (2010 Act vs 2023 Act) — Retrieved `2026-12-14`

Checked directly against `https://bdlaws.minlaw.gov.bd/laws-of-bangladesh-chronological-index.html` (all 5,085 indexed laws up to `act-1760` in 2026) and the full official HTML texts of both statutes:

1. **জাতীয় পরিচয় নিবন্ধন আইন, ২০১০ (`2010 সনের ৩ নং আইন`, 28 January 2010)**
   - **Exact URL:** `https://bdlaws.minlaw.gov.bd/act-1030.html` (`https://bdlaws.minlaw.gov.bd/act-details-1030.html`)
   - **Status on `bdlaws.minlaw.gov.bd`:** **Active (NO `[রহিত]` tag)**. Note that `bdlaws.minlaw.gov.bd` actively marks repealed ordinances/acts with `[রহিত]` in its chronological index (e.g., `act-1510`, `act-1536`, `act-1552`, `act-1563`, `act-1564`), and `act-1030` is **not** marked `[রহিত]`.
   - **Verbatim official excerpts (`act-details-1030.html`):**

> সংক্ষিপ্ত শিরোনাম ও প্রবর্তন
> ১। (১) এই আইন জাতীয় পরিচয় নিবন্ধন আইন, ২০১০ নামে অভিহিত হইবে।
> (২) ইহা অবিলম্বে কার্যকর হইবে।
>
> জাতীয় পরিচয়পত্র সংশোধন
> ৮। কোন নাগরিকের অনুকূলে যে তথ্য-উপাত্তের ভিত্তিতে জাতীয় পরিচয়পত্র প্রদান করা হইয়াছে-
> (ক) উক্ত তথ্য-উপাত্তের সংশোধনের প্রয়োজন হইলে নাগরিক কর্তৃক প্রদত্ত আবেদনের ভিত্তিতে, নির্ধারিত পদ্ধতি ও ফি প্রদান সাপেক্ষে, কমিশন কর্তৃক উহা সংশোধন করা যাইবে; অথবা
> (খ) উক্ত তথ্যাদি জাতীয় [পরিচয়পত্র বা তথ্য-উপাত্তে] সঠিকভাবে লিপিবদ্ধ না হইলে উক্ত নাগরিক কর্তৃক প্রদত্ত আবেদনের ভিত্তিতে কমিশন কর্তৃক, কোন রকম ফি প্রদান ব্যতিরেকে, উহা সংশোধন করা যাইবে।
>
> নূতন জাতীয় পরিচয়পত্র প্রদান
> ৯। (১) কোন নাগরিকের জাতীয় পরিচয়পত্র হারাইয়া গেলে বা অন্যভাবে নষ্ট হইয়া গেলে তিনি নির্ধারিত পদ্ধতিতে ও ফি প্রদান সাপেক্ষে নূতন জাতীয় পরিচয়পত্রের জন্য আবেদন করিতে পারিবেন।
> (২) উপ-ধারা (১) এর অধীন আবেদন প্রাপ্তির পর কমিশন উক্ত নাগরিক বরাবরে নির্ধারিত পদ্ধতিতে ও সময়ে নূতন পরিচয়পত্র প্রদান করিবে।

2. **জাতীয় পরিচয় নিবন্ধন আইন, ২০২৩ (`২০২৩ সনের ৪০ নং আইন`, 18 September 2023)**
   - **Exact URL:** `https://bdlaws.minlaw.gov.bd/act-1458.html` (`https://bdlaws.minlaw.gov.bd/act-details-1458.html`)
   - **Commencement & transitional saving clause (verbatim from `act-details-1458.html`):**

> সংক্ষিপ্ত শিরোনাম ও প্রবর্তন
> ১। (১) এই আইন জাতীয় পরিচয় নিবন্ধন আইন, ২০২৩ নামে অভিহিত হইবে।
> (২) সরকার, সরকারি গেজেটে প্রজ্ঞাপন দ্বারা, যে তারিখ নির্ধারণ করিবে সেই তারিখে এই আইন কার্যকর হইবে।
>
> জাতীয় পরিচয়পত্র সংশোধন
> ৯। কোনো নাগরিকের অনুকূলে যে তথ্য-উপাত্তের ভিত্তিতে জাতীয় পরিচয়পত্র প্রদান করা হইয়াছে-
> (ক) উক্ত তথ্য-উপাত্তের সংশোধনের প্রয়োজন হইলে নাগরিক কর্তৃক প্রদত্ত আবেদনের ভিত্তিতে, নির্ধারিত পদ্ধতি ও ফি প্রদান সাপেক্ষে, নিবন্ধক কর্তৃক উহা সংশোধন করা যাইবে; অথবা
> (খ) উক্ত তথ্য-উপাত্ত জাতীয় পরিচয়পত্রে সঠিকভাবে লিপিবদ্ধ না হইলে উক্ত নাগরিক কর্তৃক প্রদত্ত আবেদনের ভিত্তিতে নিবন্ধক কর্তৃক, কোনো প্রকার ফি প্রদান ব্যতিরেকে, উহা সংশোধন করা যাইবে।
>
> রহিতকরণ ও হেফাজত
> ৩০। (১) জাতীয় পরিচয় নিবন্ধন আইন, ২০১০ (২০১০ সনের ৩ নং আইন), অতঃপর উক্ত আইন বলিয়া উল্লিখিত, এতদ্দ্বারা রহিত করা হইল।
> (২) উপধারা (১) এর অধীন উক্তরূপ রহিতকরণের সঙ্গে সঙ্গে নির্বাচন কমিশনের নিকট রক্ষিত এবং নির্বাচন কমিশন কর্তৃক সংগৃহীত জাতীয় পরিচয় নিবন্ধন ও জাতীয় পরিচয়পত্র সংক্রান্ত সকল তথ্য উপাত্তের কপি এবং সম্পদ ও দায় দেনা ইত্যাদি নিবন্ধকের নিকট হস্তান্তরিত হইবে।
> (৩) উপধারা (১) এর অধীন উক্তরূপ রহিতকরণ সত্ত্বেও, উক্ত আইনের অধীন-
> (ক) প্রদত্ত আদেশ, কৃত কাজকর্ম, গৃহীত ব্যবস্থা এবং নির্বাচন কমিশন কর্তৃক সংগৃহীত তথ্য-উপাত্ত, নাগরিক বরাবর প্রদত্ত ও বিতরণকৃত জাতীয় পরিচয়পত্র, ইত্যাদি এই আইনের অধীনে প্রদত্ত, কৃত, গৃহীত, সংগৃহীত ও বিতরণকৃত বলিয়া গণ্য হইবে;
> (খ) এই আইনের যাহা কিছু উল্লেখ থাকুক না কেন, এই আইনের অধীন নিযুক্ত নিবন্ধক ও নিবন্ধকের কার্যালয়ের কার্যক্রম সম্পূর্ণরূপে শুরু না হওয়া পর্যন্ত বিদ্যমান পদ্ধতিতে নির্বাচন কমিশন জাতীয় পরিচয়পত্র প্রদান করিতে পারিবে; এবং
> (গ) গৃহীত কার্যধারা, দায়েরকৃত কোনো মামলা অনিষ্পন্ন বা চলমান থাকিলে উহা এমনভাবে নিষ্পত্তি করিতে হইবে যেন উক্ত আইন রহিত হয় নাই।

- **Operational & Legal Finding (2026-12-14):**
  - `জাতীয় পরিচয় নিবন্ধন আইন, ২০২৩` (Act 40 of 2023) contains a **deferred commencement clause** (`ধারা ১(২)`) requiring a Government Gazette notification to enter into force, plus an explicit transitional saving clause (`ধারা ৩০(৩)(খ)`) keeping Election Commission NID issuance in force until a Registrar's office fully commences.
  - On `2026-12-14`, `bdlaws.minlaw.gov.bd` lists `act-1030.html` (2010 Act) without `[রহিত]`, lists no commencement Gazette note on `act-1458.html` (2023 Act), and the live official NID portal `https://services.nidw.gov.bd/nid-pub/` continues to operate under **`বাংলাদেশ নির্বাচন কমিশন`** (Bangladesh Election Commission).
  - Therefore, **the National Identity Registration Act, 2010 (`act-1030.html`) remains the active operating statute for Election Commission NID services today**; however, any BG Press Gazette repealing Act 40 of 2023 (not indexed in `bdlaws` through `act-1760`) should be confirmed via manual Gazette PDF drop before Wave 1.3 finalizes statutory notes.

### 2.2 Verified Official EC NID Correction Documents, Lost-Card & Registration Rules (`services.nidw.gov.bd`)
- **Exact URLs:**
  - `https://services.nidw.gov.bd/nid-pub/faq?tab=faq-general`
  - `https://services.nidw.gov.bd/nid-pub/faq?tab=faq-correction`
  - `https://services.nidw.gov.bd/nid-pub/faq?tab=faq-lost`
  - `https://services.nidw.gov.bd/nid-pub/faq?tab=faq-register`
  - `https://services.nidw.gov.bd/nid-pub/form/download`
- **Retrieval date:** `2026-12-14`
- **Official Contact (verbatim from footer):** `বাংলাদেশ নির্বাচন কমিশন | ই-মেইলঃ info@nidw.gov.bd | হেল্পলাইনঃ ১০৫, +৮৮ ০১৭০৮-৫০১২৬১ | যোগাযোগের সময়ঃ রবিবার-বৃহস্পতিবার, সকাল ৯:০০টা - বিকাল ৫:০০টা পর্যন্ত।`
- **Verbatim official required-documents rules for NID updates/corrections:**

> জাতীয় পরিচয়পত্রের তথ্য হালনাগাদের জন্য কি কি দলিলাদি প্রয়োজন?
> (১) জাতীয় পরিচয়পত্রধারীর নাম (বাংলা/ইংরেজি) এবং জন্মতারিখ সংশোধনের ক্ষেত্রে, উক্ত সংশোধনের স্বপক্ষে, ক্ষেত্রমত, নিম্নবর্ণিত কাগজপত্র/তথ্যাদি জমা দিতে হইবে, যথা:-
> - শিক্ষাগত যোগ্যতা ন্যূনতম এসএসসি/সমমান হইলে এসএসসি/সমমান সনদপত্র
> - শিক্ষাগত যোগ্যতা ন্যূনতম এসএসসি/সমমান না হইলে এবং তিনি সরকারি, স্বায়ত্বশাসিত, আধা-স্বায়ত্বশাসিত কিংবা সংবিধিবদ্ধ কোনো সংস্থায় চাকুরীরত হইলে, চাকুরী বই/মান্থলি পেমেন্ট অর্ডার (এমপিও)
> - অন্যান্য ক্ষেত্রে, জাতীয় পরিচয়পত্রধারীর পাসপোর্ট/জন্ম নিবন্ধন সনদ/ড্রাইভিং লাইসেন্স/ট্রেড লাইসেন্স/কাবিননামার সত্যায়িত অনুলিপি
> - নামের আমূল পরিবর্তনের ক্ষেত্রে, প্রার্থিত পরিবর্তনের যথার্থতা সম্পর্কে গ্রহণযোগ্য দলিলাদি [এসএসসি সনদ/পাসপোর্ট/চাকুরী বই/মান্থলি পেমেন্ট অর্ডার (এমপিও)/ড্রার্ইভিং লাইসেন্স, যাহার ক্ষেত্রে যেটি প্রযোজ্য] ছাড়াও ম্যাজিস্ট্রেট আদালতে সম্পাদিত হলফনামা ও জাতীয় দৈনিক পত্রিকায় প্রকাশিত বিজ্ঞপ্তির কপি
> - ধর্ম পরিবর্তনের কারণে নাম পরিবর্তনের ক্ষেত্রে, ম্যাজিস্ট্রেট আদালতে সম্পাদিত হলফনামা ও জাতীয় দৈনিক পত্রিকায় প্রকাশিত বিজ্ঞপ্তির কপি এবং আবেদনের যথার্থতা সম্পর্কে গ্রহণযোগ্য দলিলাদি (শিক্ষাগত যোগ্যতার সনদপত্র/পাসপোর্ট/ড্রাইভিং লাইসেন্স/জন্ম নিবন্ধন সনদ, ইত্যাদি যাহার ক্ষেত্রে যেটি প্রযোজ্য)।
>
> (২) বিবাহ বা বিবাহ বিচ্ছেদ বা অন্য কোন কারণে কোনো মহিলা তাহার নামের সহিত স্বামীর নামের অংশ (টাইটেল) সংযোজন বা বিয়োজন বা সংশোধন করিতে চাহিলে, তাহাকে কাবিননামা/তালাকনামা/মৃত্যু সনদ/ম্যাজিস্ট্রেট আদালতে সম্পাদিত হলফনামা/বিবাহ বিচ্ছেদ ডিক্রির সত্যায়িত অনুলিপি জমা দিতে হইবে। এক্ষেত্রে দায়িত্বপ্রাপ্ত কর্মকর্তা, প্রয়োজনে, সরেজমিন তদন্ত করিতে পারিবেন।
>
> (৩) পিতা/মাতার নাম সংশোধনের ক্ষেত্রে, জাতীয় পরিচয়পত্রধারীর এসএসসি, এইচএসসি বা সমমান সনদপত্র (যদি উহাতে পিতা/মাতার নাম উল্লিখিত থাকে) এবং জাতীয় পরিচয়পত্রধারীর পিতা, মাতা, ভাই ও বোনের জাতীয় পরিচয়পত্রের সত্যায়িত অনুলিপি জমা দিতে হইবে। এক্ষেত্রে দায়িত্বপ্রাপ্ত কর্মকর্তা, প্রয়োজনে, সরেজমিন তদন্ত করিতে পারিবেন।
>
> (৪) পিতা/মাতার নামের পূর্বে “মৃত” অভিব্যক্তিটি সংযোজন বা বিয়োজন করিতে চাহিলে, প্রযোজ্য ক্ষেত্রে, পিতা/মাতার মৃত্যু সনদের সত্যায়িত অনুলিপি বা তাহাদের জাতীয় পরিচয়পত্রের সত্যায়িত অনুলিপি ও জীবিত থাকিবার সমর্থনে সংশ্লিষ্ট এলাকার ইউপি চেয়ারম্যান/পৌর মেয়র/কাউন্সিলরের প্রত্যয়নপত্র জমা দিতে হইবে।
>
> (৫) ঠিকানা (বাসা/হোল্ডিং/গ্রাম/রাস্তা/ডাকঘর) সংশোধনের ক্ষেত্রে, সঠিক ঠিকানার স্বপক্ষে বাড়ির দলিল/টেলিফোন, গ্যাস বা পানির বিল/বাড়ি ভাড়ার চুক্তিপত্র/বাড়িভাড়া রশিদের সত্যায়িত অনুলিপি জমা দিতে হইবে।
>
> (৬) রক্তের গ্রুপ সংযোজন বা সংশোধনের ক্ষেত্রে, উহার স্বপক্ষে ডাক্তারী সনদপত্র জমা দিতে হইবে।
>
> (৭) শিক্ষাগত যোগ্যতা সংশোধনের জন্য জাতীয় পরিচয়পত্রধারীর সর্বোচ্চ শিক্ষাগত যোগ্যতার সনদপত্রের সত্যায়িত অনুলিপি জমা দিতে হইবে।
>
> (৮) টিআইএন/ড্রাইভিং লাইসেন্স নম্বর/পাসপোর্ট নম্বর সংশোধনের ক্ষেত্রে, প্রয়োজনে, টিআইএন সনদ/ড্রাইভিং লাইসেন্স/পাসপোর্টের সত্যায়িত অনুলিপি জমা দিতে হইবে।
>
> (১০) আবেদনপত্রের সহিত দাখিলকৃত অনুলিপিসমূহ নিম্নবর্ণিত ব্যক্তিবর্গ সত্যায়ন করিতে পারিবেন: সংসদ সদস্য; স্থানীয় সরকারের নির্বাচিত জনপ্রতিনিধি; গেজেটেড সরকারি কর্মকর্তা; মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা প্রতিষ্ঠানের প্রধান।
>
> (১১) অসম্পূর্ণ বা ত্রুটিপূর্ণ আবেদন বাতিল বলিয়া গণ্য হইবে।

- **Verbatim official lost-card & correction rules (`faq-correction` & `faq-lost`):**

> ২২। প্রশ্নঃ একটি কার্ড কতবার সংশোধন করা যায়? উত্তরঃ এক তথ্য শুধুমাত্র একবার সংশোধন করা যাবে। তবে যুক্তিযুক্ত না হলে কোন সংশোধন গ্রহণযোগ্য হবে না।
>
> ১। প্রশ্নঃ আইডি কার্ড হারিয়ে গিয়েছে। কিভাবে নতুন কার্ড পেতে পারি? উত্তরঃ অনলাইনে পুনরায় মুদ্রণের (রিইস্যু) জন্য আবেদন করুন। আবেদন অনুমোদিত হওয়ার পর আপনার মোবাইল অথবা ইমেইলে বার্তা পাঠানো হবে। এরপর অনলাইন থেকে আপনার এনআইডি কার্ড এর কপি ডাউনলোড করে নিন।
>
> ৩। প্রশ্নঃ হারানো ও সংশোধন একই সাথে করা যায় কি? উত্তরঃ হারানো ও সংশোধন একই সাথে সম্ভব নয়। আগে হারানো কার্ড তুলতে হবে, পরবর্তীতে সংশোধনের জন্য আবেদন করা যাবে।
>
> ৯। প্রশ্নঃ বিভিন্ন দলিলে আমার বিভিন্ন বয়স/নাম আছে। কোনটা ভোটার রেজিস্ট্রেশনের ক্ষেত্রে প্রযোজ্য হবে? উত্তরঃ এসএসসি অথবা সমমানের পরীক্ষার সনদে উল্লেখিত বয়স ও নাম। ভবিষ্যতে ৫ম/৮ম সমাপনী পরীক্ষার সনদ ও গ্রহণযোগ্য হবে। লেখাপড়া না জানা থাকলে জন্ম সনদ,পাসপোর্ট,ড্রাইভিং লাইসেন্স দিয়ে ও আবেদন করা যাবে।

- **Official Application Types exposed on `/nid-pub/fees`:**
  - `জাতীয় পরিচয়পত্র সংশোধন` · `অন্যান্য তথ্য সংশোধন` · `জাতীয় পরিচয়পত্র ও অন্যান্য তথ্য সংশোধন` · `রিইস্যু`

### 2.3 Blocked / Scanned-Only Items — Area 2
- **`BLOCKED — needs manual PDF drop`**: **Official EC NID Correction & Re-issue Fee Table (BDT + 15% VAT)**
  - Official URL: `https://services.nidw.gov.bd/nid-pub/fees` (JS posts to `/nid-pub/fees/calculate-fee`).
  - Reason: Server-side calculator requires an active NID number and solving a CAPTCHA (`ছবিতে প্রদর্শিত কোডটি প্রদান করুন`). No static fee schedule is exposed in HTML/JS. `https://www.ecs.gov.bd/` returned Cloudflare `403 Just a moment`; `https://www.nidw.gov.bd/` returned `ECONNRESET`.
- **`BLOCKED — needs manual PDF drop`**: **Official EC Standard Operating Procedure (SOP) for NID Correction Categories (`ক, খ, গ, ঘ` / `ক-১, খ-১, গ-১`)**
  - Official URLs attempted: `https://www.ecs.gov.bd/`, `https://www.nidw.gov.bd/`.
  - Reason: Unreachable (`403` Cloudflare challenge / `ECONNRESET`). Do not ingest third-party blog summaries of categories or fees.
- **`BLOCKED — needs manual PDF drop`**: **Official NIDW Forms (`New_Correction_Form.pdf`, `New_Lost_Form.pdf`)**
  - Official URLs: `https://services.nidw.gov.bd/resources/forms/New_Correction_Form.pdf` (scanned image PDF), `https://services.nidw.gov.bd/resources/forms/New_Lost_Form.pdf` (`SutonnyMJ` legacy encoding).
- **`BLOCKED — needs manual PDF drop`**: **BG Press Official Gazette for any 2025/2026 Repeal Ordinance of NID Act 2023** (if promulgated separately and not yet indexed on `bdlaws.minlaw.gov.bd`).

---

## 3. e-Passport Procedure & Fees (`epassport.gov.bd` / `dip.gov.bd`)

### 3.1 Verified Official Sources (Retrieved `2026-12-14`)

#### A. Official DIP e-Passport Fee Schedule (`dip.gov.bd`)
- **Exact URL:** `https://dip.gov.bd/pages/static-pages/6922e0bd933eb65569e2868c`
- **Retrieval date:** `2026-12-14`
- **Verbatim official text:**

> পাসপোর্ট ফি সংক্রান্ত
> Last updated: 19 জানুয়ারী 2020
> ই-পাসপোর্ট আবেদন অনলাইনে দাখিল করার সময়ে পাসপোর্ট ফি পরিশোধ করা যাবে। পাসপোর্ট ফি স্বয়ংক্রিয়ভাবে হিসাব করা হবে। বাংলাদেশস্থ পাসপোর্ট অফিসের আবেদন দাখিলের ক্ষেত্রে অনলাইনে পেমেন্ট করা যাবে।
> অনলাইন পেমেন্ট ছাড়াও ওয়ান ব্যাংক, প্রিমিয়ার ব্যাংক, সোনালী ব্যাংক, ট্রাস্ট ব্যাংক, ব্যাংক এশিয়া এবং ঢাকা ব্যাংকে নির্ধারিত ফি জমা দেওয়া যাবে
> আঞ্চলিক পাসপোর্ট অফিসে পাসপোর্ট ফি:
>
> Passport with 48 pages and 5 years validity
> - Regular delivery within 21 days: TK 4,025
> - Express delivery within 10 days: TK 6,325
> - Super Express delivery within 2 days: TK 8,625
>
> Passport with 48 pages and 10 years validity
> - Regular delivery within 21 days: TK 5,750
> - Express delivery within 10 days: TK 8,050
> - Super Express delivery within 2 days: TK 10,350
>
> Passport with 64 pages and 5 years validity
> - Regular delivery within 21 days: TK 6,325
> - Express delivery within 10 days: TK 8,625
> - Super Express delivery within 2 days: TK 12,075
>
> Passport with 64 pages and 10 years validity
> - Regular delivery within 21 days: TK 8,050
> - Express delivery within 10 days: TK 10,350
> - Super Express delivery within 2 days: TK 13,800

*(Note: Because the DIP static fee page displays `Last updated: 19 জানুয়ারী 2020`, cross-verify against `epassport.gov.bd/instructions/passport-fees` and the 2024/2026 DIP circulars via manual PDF drop before finalizing Wave 1.4.)*

#### B. Official DIP Citizen's Charter (`dip.gov.bd` — e-Passport Procedure, Documents & Grievance Redress)
- **Exact URL:** `https://dip.gov.bd/pages/static-pages/6922e033933eb65569e25f86`
- **Retrieval date:** `2026-12-14`
- **Official Helpline (verbatim from `dip.gov.bd`):** বাংলাদেশ থেকে `১৬৪৪৫` এবং প্রবাস/বিদেশ থেকে `০৯৬৬৬৭১৬৪৪৫` / `০৯৬৬৬৭১৬৪৪৬`
- **Verbatim official e-Passport issuance & re-issue excerpt:**

> (ক) ইলেকট্রনিক (E-Passport) পাসপোর্ট ইস্যু
> সেবা প্রদান পদ্ধতি: অফলাইন (PDF) অথবা অনলাইনের মাধ্যমে আবেদন গ্রহণ করা হয়। আবেদনকারী যে এলাকায় বসবাস করেন সেই এলাকা সংশ্লিষ্ট বিভাগীয় পাসপোর্ট ও ভিসা অফিস অথবা আঞ্চলিক পাসপোর্ট অফিস হতে এই সেবা প্রদান করা হয়।
>
> প্রয়োজনীয় কাগজপত্র:
> ১) অনলাইনে /অফলাইনে (PDF) পূরণকৃত আবেদন ১ কপি, উল্লেখ্য হাতে লেখা আবেদন গ্রহণযোগ্য নয়।
> ২) ১ (এক) কপি জাতীয় পরিচয়পত্র (NID-২০ বছরের ঊর্ধে) অথবা ডিজিটাল জন্ম নিবন্ধন সনদ (BRC-১৮ বছরের নিন্মে) ; ১৮-২০ বছরের বয়সীদের ক্ষেত্রে NID/BRC প্রযোজ্য হবে।
> * অপ্রাপ্ত বয়স্ক (১৮ বছরের কম) যাদের NID নাই, তার পিতা / মাতা’র জাতীয় পরিচয়পত্র (NID) প্রযোজ্য হবে।
> * উল্লেখ্য যে NID/BRC এর মূল কপি প্রদর্শন বাধ্যতামূলক;
> ৩) পাসপোর্ট ফি জমাদানের এ-চালান (Automated challan) কপি।
> ৪) মন্ত্রণালয়/বিভাগ/অধিদপ্তর/ পরিদপ্তর/ অধস্তন অফিস এবং স্বায়ত্বশাসিত সংস্হা/ কর্পোরেশনে কর্মরত কর্মকর্তা/কর্মচারীদের ক্ষেত্রেঃ আবেদনকারীর অনুকুলে প্রদত্ত অনাপত্তিসনদ (NOC/GO)ইস্যুকারী কর্তৃপক্ষের ওয়েবসাইটে আপলোড/প্রদর্শিত থাকা; ১ সেট আবেদন ফরম; ১ (এক) কপি জাতীয় পরিচয়পত্র।
> ৮) দত্তক/ অভিভাবকত্ব গ্রহণের ক্ষেত্রে স্বরাষ্ট্র মন্ত্রণালয় সুরক্ষা সেবা বিভাগ কর্তৃক জারিকৃত আদেশ।
> ৯) রি-ইস্যু আবেদনের ক্ষেত্রেঃ অপরিবর্তিত তথ্যের আবেদনে ফরম পূরণ (পৃষ্ঠা-১ এর ক্রমিক ১-৩৭) সহ পাসপোর্ট এর ফটোকপি। পরিবর্তিত তথ্যের আবেদনে ফরম (পৃষ্ঠা-২ও ৩) পূরণসহ পাসপোর্ট এর ফটোকপি। পূর্ববর্তী মূল পাসপোর্ট প্রদর্শন বাধ্যতামূলক। উল্লেখ্য, হারানো (LOST) ই-পাসপোর্ট এর ক্ষেত্রে মূল জিডি (GD) দাখিল করতে হবে।
> ১০) ০৬ বছর বয়সের নিন্মের আবেদনের ক্ষেত্রে ৩R সাইজের ল্যাব প্রিন্ট রঙ্গিন ছবি।
> ১১) তথ্য পরিবর্তনের ক্ষেত্রে স্বরাষ্ট্র মন্ত্রণালয় কর্তৃক জারিকৃত পরিপত্র, (৫৮.০০.০০০০.০৪৩.৯৯.০০২.২৪.(অংশ-২).৯৭; তারিখ: ১৮ ফেব্রুয়ারি ২০২৫) এর নির্দেশনা মোতাবেক প্রযোজ্য ডকুমেন্ট দাখিল করতে হবে।
>
> অভিযোগ প্রতিকার ব্যবস্থাপনা (GRS):
> ১. দায়িত্বপ্রাপ্ত কর্মকর্তা সমাধান দিতে না পারলে -> অভিযোগ নিষ্পত্তি কর্মকর্তা (অনিক), ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (`dadmin@passport.gov.bd`) — নিষ্পত্তির সময়সীমা: ৩০ কার্যদিবস (সাধারণ), ৪০ কার্যদিবস (তদন্তের উদ্যোগ গৃহীত হলে)।
> ২. ফোকাল পয়েন্ট কর্মকর্তা নির্দিষ্ট সময়ে সমাধান দিতে না পারলে -> আপিল কর্মকর্তা, সুরক্ষা সেবা বিভাগ, স্বরাষ্ট্র মন্ত্রণালয় (`budget2@ssd.gov.bd`) — ২০ কার্যদিবস।
> ৩. আপিল কর্মকর্তা নির্দিষ্ট সময়ে সমাধান দিতে না পারলে -> মন্ত্রিপরিষদ বিভাগের অভিযোগ ব্যবস্থাপনা সেল (`secycnr@cabinet.gov.bd`) — ৬০ কার্যদিবস।

### 3.2 Blocked / Scanned-Only Items — Area 3
- **`BLOCKED — needs manual PDF drop`**: **e-Passport Portal Instruction Pages (`epassport.gov.bd`)**
  - Official URLs attempted:
    - `https://www.epassport.gov.bd/instructions/five-step-to-your-epassport`
    - `https://www.epassport.gov.bd/instructions/passport-fees`
    - `https://www.epassport.gov.bd/instructions/instructions`
    - `https://www.epassport.gov.bd/instructions/urgent-applications`
  - Reason: All 4 URLs returned HTTP `403 Access Denied` (WAF block on direct automated HTTP fetches). Needs manual save/PDF drop from a regular browser session to verify current 2026 5-step wording, working-day vs calendar-day delivery windows, and updated fees/VAT.
- **`BLOCKED — needs manual PDF drop`**: **Ministry of Home Affairs Circular Relaxing Police Verification (`৫৮.০০.০০০০.০৪৩.৯৯.০০২.২৪ (অংশ-২).৯৭`, 18 February 2025)**
  - Official URL: `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/dde7e9c842ec4e4e9815fcf377688b71.pdf` (1 page).
  - Reason: **Scanned image-only PDF** (`/Font=0, /Image=1`, empty OCR text layer). Needs manual human-verified Unicode transcription before quoting verbatim in corpus/procedures.
- **`BLOCKED — needs manual PDF drop`**: **Home Ministry Circular on Passport Info Correction & Re-issue (`৫৮.০০.০০০০.০৪৩.৩২.০০৭.১৭ (অংশ).১৫৮`, 13 December 2022)**
  - Official URL: `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/6865f2a2b73c4ac6a747007d7cc62a07.pdf` (2 pages).
  - Reason: **Scanned PDF with garbled OCR layer**.
- **`BLOCKED — needs manual PDF drop`**: **DIP Citizen's Charter PDF (Oct 2026)** (`https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2026/10/74b80c70-bfbe-4667-bc2d-55bb466f7155.pdf`) & **18+ 10-Year Validity Circular (23 Jan 2023)** (`https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dip/2024/12/1a5ac8076dd94738aef4345b3f281542.pdf`).

---

## 4. Intermediate and Secondary Education Ordinance, 1961 & Dhaka Education Board Certificate Correction Rules/Fees

### 4.1 Verified Official Statutes (`bdlaws.minlaw.gov.bd`) — Retrieved `2026-12-14`

#### A. The Intermediate and Secondary Education Ordinance, 1961 (East Pakistan Ordinance No. XXXIII of 1961)
- **Exact URL:** `https://bdlaws.minlaw.gov.bd/act-318.html` (`https://bdlaws.minlaw.gov.bd/act-details-318.html`)
- **Retrieval date:** `2026-12-14`
- **Verbatim official excerpts (`act-details-318.html`):**

> **Short title, extent and commencement**
> 1. (1) This Ordinance may be called the [* * *] Intermediate and Secondary Education Ordinance, 1961.
> (2) It extends to the whole of Bangladesh.
> (3) It shall come into force at once.
>
> **Definitions**
> 2. In this Ordinance, unless there is anything repugnant in the subject or context-
> (a) “Board” means the Board of Intermediate and Secondary Education, Dacca, established under sub section (1) of section 3 and shall include a Board established under sub section (1) of section 3A;
> ...
> (e) “regulations” means regulations made by the Board under this Ordinance;
>
> **Establishment of the Board of Intermediate and Secondary Education, Bangladesh**
> 3. (1) Under this Ordinance, a Board shall be established for the organisation, regulation, supervision, control and development of Intermediate and Secondary Education in accordance with the provisions of the Ordinance.
> (2) The Board shall, by the name of the Board of Intermediate and Secondary Education, Dacca, be a body corporate with perpetual succession and a common seal and shall have, subject to regulations, power to acquire and hold movable and immovable property, to transfer such property when held by it, to contract, and to do other things necessary for carrying out the purposes of this Ordinance, and shall by the said name sue or be sued.
> (3) The powers of regulation, supervision, control and development of Intermediate and Secondary Education shall vest in the Board of Intermediate and Secondary Education, Dacca.
>
> **Establishment of other Board or Boards**
> 3A. (1) Notwithstanding anything contained in section 3, the Government, if it thinks fit may establish, by notification in the official Gazette, one or more other Board or Boards in respect of such area or areas as may be specified in the notification, for the organisation, regulation, supervision, control and development of intermediate and secondary education in such specified area or areas in accordance with the provisions of this Ordinance.
>
> **Powers of the Board**
> 18. (1) Subject to the provisions of this Ordinance, the Board shall have power to organise, regulate, supervise, control and develop Intermediate and Secondary Education within its jurisdiction.
> (2) In particular and without prejudice to the generality of the power conferred by sub section (1), the Board shall have the powers-
> ...
> (vi) to hold, conduct and regulate examinations at the end of the Intermediate and Secondary stage or any other stage thereof;
> (vii) to publish the results of examinations held by the Board;
> (viii) to grant certificates to persons who have passed examinations held by the Board and to withdraw certificates from them;
>
> **Regulations**
> 39. (1) The Board [may, with the previous approval of the Government] make regulations for the purpose of carrying into effect the provisions of this Ordinance.
> (2) In particular and without prejudice to the generality of the power conferred by sub section (1), the Board may make regulations providing for all or any of the following matters, namely-
> ...
> (iii) the grant and withholding of certificates;
> ...
> (viii) the conditions under which candidates shall be admitted to the Examinations of the Board and shall be eligible for certificates;
> ...
> (x) the fixing and receiving fees for admission to the examinations of the Board and for other purposes;
> (xi) the holding and conduct of all examinations of the Board;
> ...
> (xxiv) all other matters which are to be or may be prescribed by regulations.
> ...
> (5) Regulations made under this Ordinance shall ordinarily be published in the official Gazette.

#### B. Intermediate and Secondary Education (Amendment) Act, 2021 (`২০২১ সনের ০১ নং আইন`, 25 January 2021)
- **Exact URL:** `https://bdlaws.minlaw.gov.bd/act-1366.html` (`https://bdlaws.minlaw.gov.bd/act-details-1366.html`)
- **Retrieval date:** `2026-12-14`
- **Verbatim official excerpt:**

> ২। Intermediate and Secondary Education Ordinance, 1961 (Ordinance No. XXXIII of 1961) এর section 18 এর sub-section (2) এর পর নিম্নরূপ sub-section (2A) সন্নিবেশিত হইবে, যথাঃ-
> “(2A) Notwithstanding anything contained in clauses (vi), (vii) and (viii) of sub-section (2), if it is not possible to hold and conduct examinations at the end of the Intermediate and Secondary stage or any other stage thereof due to pandemic, epidemic, Act of God or for any other inevitable circumstances as determined by the government from time to time, the government may, by an order in the official Gazette, issue instructions for assessment and grant of certificates without holding and conducting examinations.”

### 4.2 Blocked / Scanned-Only Items — Area 4
- **`BLOCKED — needs manual PDF drop`**: **Dhaka Education Board Name, Parents' Name & Age/Date-of-Birth Correction Regulations, Required Documents, Time Limits, and Sonali Sheba Fees**
  - Official URLs attempted:
    - `https://dhakaeducationboard.gov.bd/` -> redirected to `_challenge-engine?goto=%2Fsite%2F` (**"Verifying you are not a robot"** anti-bot challenge).
    - `https://efile.dhakaeducationboard.gov.bd/` -> redirected to `_challenge-engine?goto=%2F` (**"Verifying you are not a robot"** anti-bot challenge).
    - `https://dhakaeducationboard.portal.gov.bd/pages/static-pages/691997c6933eb65569ddf0e5` (`নাম সংশোধন (সাধারন)` / `নাম সংশোধন (মিটিং)` / `বয়স সংশোধন`) -> returned HTTP 200 with **empty content body** (`কন্টেন্ট: পাতা` only).
    - `https://dhakaeducationboard.portal.gov.bd/pages/static-pages/691997d2933eb65569ddf75f` (`সিটিজেন্‌স চার্টার`) and `691997d1933eb65569ddf6bb` (`সোনালী সেবা`) -> returned HTTP 200 with **empty content body**.
    - `https://dhakaeducationboard.portal.gov.bd/data/20240110161505934152.pdf` (Citizen Charter 2024) and `https://dhakaeducationboard.portal.gov.bd/data/Income_Fee_List_of_Dhaka_Board.pdf` (Fee List) -> returned **HTTP 404 Not Found**.
  - **Action required before Wave 1.5:** Manual download/PDF drop by the user from `dhakaeducationboard.gov.bd` / `efile.dhakaeducationboard.gov.bd` of:
    1. Dhaka Education Board Name & Age Correction official notice / regulations (documents required, EIIN head-of-institution filing rule, affidavit & newspaper notice rules, time limit for DOB correction, Name & Age Correction Committee rules);
    2. Dhaka Education Board current official Sonali Sheba Fee Schedule (name correction, age/DOB correction, urgent fee, duplicate certificate fee).

---

## Manual PDF Drop Checklist (Actionable Summary for Wave 1 Ingestion)

To unblock every remaining Wave 1 rule/fee without guessing or relying on third-party blogs, drop official PDFs (or verified Unicode text) for:
1. **Wave 1.1 (Birth/Death):** Clean Unicode copy of `জন্ম ও মৃত্যু নিবন্ধন বিধিমালা, ২০১৮` (Rules 2018 — especially registration, late registration, Rule 15 correction, documents, and fees), plus `mission_fee.pdf` and BDRIS correction steps.
2. **Wave 1.3 (NID):** Official EC NID correction/reissue fee circular (BDT + 15% VAT), official EC correction categories SOP (`ক, খ, গ, ঘ`), and (if promulgated) the official BG Press Gazette repealing `জাতীয় পরিচয় নিবন্ধন আইন, ২০২৩`.
3. **Wave 1.4 (e-Passport):** Saved pages/PDF from `epassport.gov.bd/instructions/five-step-to-your-epassport` & `passport-fees`, plus human-verified transcription of Home Ministry Circular `৫৮.০০.০০০০.০৪৩.৯৯.০০২.২৪ (অংশ-২).৯৭` (18 Feb 2025, police verification relaxation) and Circular `৫৮.০০.০০০০.০৪৩.৩২.০০৭.১৭ (অংশ).১৫৮` (13 Dec 2022, passport correction/re-issue).
4. **Wave 1.5 (Education Board):** Dhaka Education Board official Name & Age Correction rules/notice and current Sonali Sheba Fee List from `dhakaeducationboard.gov.bd` / `efile.dhakaeducationboard.gov.bd`.
