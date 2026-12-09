# Mamla.Guru vs MyLaws: feature gaps and what to add

**Written:** 2026-12-09 · **Branch:** `mylaws-final`

**Sources:** mamla.guru home page, `/demoGuide` (only the table of contents loaded), `/terms`, `/privacy`, and
`lawyer.mamla.guru/causelists` (it loaded but listed 0 records). Everything said about Mamla.Guru comes
from its own marketing and legal pages. None of it was tested.

**MyLaws's mission, the test every proposal must pass:** free, source-grounded legal information and
document preparation for ordinary Bangladeshi citizens. It works in Bangla, works offline on cheap phones,
and never invents a section, a number or a deadline.

---

## 1. Two different products

| | Mamla.Guru | MyLaws |
|---|---|---|
| Main user | Law firms and advocates (paid SaaS) | Citizens (free) |
| Citizen side | Free AI Q&A, "smart match" to a firm, wallet/top-up | The whole product |
| Business model | Free/Solo/Team/Firm plans, metered AI credits, bKash/Nagad | Free |
| Mobile / offline | None found | Android app, offline answers, works on 1–2 GB RAM phones |
| Grounding | Claims to check citations against a BD Laws database ("verified" badge) | Checks every citation and number against 1,736 official provisions, and falls back to rule-based answers |
| Drafting | AI templates for court and firm documents, PDF and Word | 10 complaint templates addressed to authorities (GD, DIFE, DNCRP…), Bangla A4 PDF |
| Court data | Supreme Court cause list (HCD/AD) | None |
| Documents in | OCR of scanned Bangla/English documents | None |
| Lawyer access | Firm directory and matching, unverified (they collect only a bar number) | Legal-aid guide (16699, district legal aid offices), with no directory on purpose |
| Corporate/tax | RJSC, deeds, trade licence, tax returns, compliance calendar | Out of scope |

**What this means:** Mamla.Guru is a practice-management tool with a citizen funnel attached, so most of
its features (billing, judges registry, munshi roles, firm CRM, tax, RJSC) do not belong in MyLaws. On
trust, MyLaws is already ahead: offline use, a checked fallback engine, and drafts for complaints to
government offices. The gaps worth closing are the citizen-facing ones listed below.

### What Mamla.Guru does weakly (MyLaws should not copy these)
- Its home page shows placeholder statistics ("0K+ enrolled advocates") and "Contact details will appear here".
- Lawyer matching has no verification, ratings or booking.
- It has no offline mode, no mobile app and no voice input.

---

## 2. Proposals, by priority

Each proposal names the gap it closes, why it fits the mission, and where it builds on existing plans
(`MYLAWS_KNOWLEDGE_EXPANSION_ROADMAP.md`).

### Tier 1: highest user value, fits the current architecture

**1. "Explain this paper": photograph a notice and get it explained** *(gap: Mamla.Guru's OCR)*
Citizens get documents they cannot read: legal notices, cheque-bounce notices, eviction letters, summons,
GD copies. The user photographs one, and MyLaws extracts the text, says what kind of document it is, the
deadline (only if the corpus states it), the matching provisions, and the draft reply to use.
- Bengali is not in on-device ML Kit, so the OCR runs online. Ask consent first, store nothing, and send
  the extracted text through the same grounding check as `/api/answer`.
- A reply never states a deadline that is not in a retrieved provision. This rule is the same as today.

**2. Hearing-date and legal-deadline reminders, kept on the phone** *(gap: Mamla.Guru's calendar and
"AI Munshi")* — this is roadmap 10.1.
- The deadline must come from the corpus: the 30-day cheque notice (NI Act s.138), the 30-day consumer
  complaint, the 45-day birth registration duty.
- "My case" card: the user types in their own case number, court and next hearing date. MyLaws reminds
  them and shows a checklist of what to bring.
- Store it only on the device and never sync it. This follows the privacy stance.

**3. Search by section and show its history** *(gap: Mamla.Guru's library of acts, sections and
amendments)* — roadmap 10.2.
- Typing "CrPC 497", "ধারা ৪৯৭" or "Labour Act 123" opens that provision on `/sources` and in the app.
- Show the amendment history and related sections where the corpus has them. This also helps lawyers and
  students without changing who the product is for.

**4. Show the verification, not just perform it** *(Mamla.Guru markets a "verified" badge, and MyLaws does
the stronger check without showing it)*
- On each source chip, show "Checked against official text, bdlaws.minlaw.gov.bd".
- When the rule-based engine answers, say so plainly.
- Add a public **Coverage page**: what MyLaws covers and does not (roadmap section 7 coverage report). An
  honest page like this beats Mamla.Guru's placeholder statistics, and it builds trust for scale.

### Tier 2: reach for low-literacy and rural users (the core audience)

**5. Bangla voice input and read-aloud** *(neither product has it)* — roadmap 10.1 lists read-aloud.
- Android speech recognition supports `bn-BD`. Use it for voice input, with the text shown for the user to
  confirm before it is sent.
- Bangla TTS reads the answer and the checklist aloud.
- This is the biggest reach multiplier for the people MyLaws exists for.

**6. Prepare a case summary for legal aid** *(the answer to Mamla.Guru's lawyer matching, without an
unverifiable directory)* — roadmap 10.2 "case file export".
- Export one PDF with the user's facts, the cited sections, the checklist, the prepared draft and the
  nearest legal aid office.
- The user takes it to the District Legal Aid Officer or any lawyer, and the first meeting is faster.
- Add `legal_aid_application` from Wave 3 of the drafts plan.

**7. Directory of all district legal aid offices** *(the matching gap, done the verified way)* — Wave 7.
- Replace the 4-row `offices.ts` with all 64 district legal aid offices, then DIFE, DNCRP and police
  stations. Each entry needs a source and a last-checked date. It works offline.
- **Do not** add a private-lawyer marketplace. It was removed because entries could not be verified, and
  Mamla.Guru shows the same weakness.

### Tier 3: depth and polish

**8. Fill details into drafts from the conversation, and export to Word** *(gap: Mamla.Guru's autofill and
.docx export)*
- Fill names, dates and offices from the conversation. The untracked `draft_context.dart` appears to start
  on this.
- Offer DOCX next to PDF so a lawyer or typist can edit it.
- Grow the drafts using the Wave 1–4 list (RTI request, birth registration correction, MFS fraud
  complaint…), with each template reviewed by a lawyer.

**9. Supreme Court cause list lookup, read-only** *(gap: Mamla.Guru's cause lists)*. Lowest priority.
- This helps only citizens who already have a High Court case, and the data source (supremecourt.gov.bd)
  may change format.
- If it is built, it is a public lookup by case number that links out to the official page, and it feeds
  proposal 2. Never call it "case tracking".

---

## 3. What not to build (outside the mission)

- Firm practice management: billing and VAT invoices, the judges registry, munshi and clerk roles, CRM,
  firm branding.
- RJSC company filings, tax returns, the WHT tracker, the compliance calendar.
- AI credits, wallets or paid tiers for citizens. A paywall breaks the free, source-grounded promise.
- A private-lawyer marketplace or ratings that cannot be verified.

---

## 4. What scaling needs first (from `PROGRESS.md`, still open)

Adding features before these are done multiplies risk:
1. Shared rate limiting (Upstash / Vercel KV). Today the quota fails open and limits each instance separately.
2. A release keystore and a Play Store build. Today the APK is debug-signed, which blocks mass distribution.
3. Corpus packs: a small bundled citizen pack plus downloadable full-code and case-law packs (roadmap 10.4).
4. Lawyer review of the 52 offline-bank topics and of each new draft (`offline_bank_review.csv`).
5. Rotate the secrets listed under "Decisions waiting for you".

## 5. Suggested order

Rotate secrets and add shared rate limiting, then the release build. After that: 4 (show verification),
3 (search by section), 2 (reminders), 5 (voice), 6 + 7 (legal aid summary and offices), 1 ("Explain this
paper"), 8 (drafts), and 9 (cause list), if it is built at all.
