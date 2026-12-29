# Draft templates

All 14 drafts (GD, cheque notice, bail, family court plaint, and the rest) come from one data file:
**`src/data/drafts/templates.json`**. The website, the Flutter app and the over-the-air law pack all read it, so a
correction is made once and reaches every platform. No code change and no APK is needed.

| Who | How it gets the templates |
|---|---|
| Website | `src/lib/drafts.ts` imports the JSON and renders it with `src/lib/draftTemplateEngine.mjs`. |
| App, bundled | `scripts/gen_draft_templates.mjs` copies the JSON into `flutter-app/lib/domain/drafts/draft_templates.g.dart`. |
| App, after a pack update | The pack carries `drafts/templates.json`. `DraftTemplateCatalog.usePackJson` switches to it after the update, with no restart. |

## What a template may and may not do

- A template only places the citizen's own values into fixed text. It has no expressions, loops or code.
- **It never states a fact the citizen did not give.** Some facts differ from case to case: why a cheque was given,
  whether a marriage still subsists, the kind of violence, the grounds for bail, whether an item was lost or
  someone made a threat. For these the template uses a *choice* field. The citizen picks the option, and only
  the picked option's text goes into the draft.
- **It mentions evidence only when the citizen gave it.** Each template has a `papers…` multiple choice (the papers the
  citizen ticks) and `attachments` (typed text, and on the website the photos). Both are shown under a `filled` condition,
  so an empty one leaves no trace. Never give `attachments` a fallback list.
- Every section a template cites is listed in its `legalBasis` (provision ids from the corpus). The validator
  refuses an id the corpus does not hold, so a template cannot cite a section we have no official text for.
- A *required* field left empty stays as `[… লিখুন]` and blocks export. An *optional* one either disappears or
  shows its fallback text.

The language is described at the top of `draftTemplateEngine.mjs`. In short:

- `{{key}}` and `{{key?fallback}}` insert a value, or its fallback.
- Filters change how a value is shown: `|date` (`গত …`), `|amount` (`… টাকা`), `|list` (lines `ক. …`) and `|join` (`a, b ও c`).
- `{{#}}` is the paragraph number.
- A paragraph can have a `when` condition on a field (`is` / `isNot` / `filled`).

## Change a template

1. Edit `src/data/drafts/templates.json`. If the change is legal (a section, court, fee or deadline), check it
   against the provision's `originalText` in `flutter-app/assets/corpus/provisions.json`, then add the provision
   id to `legalBasis`. Bump `templatesVersion`: patch for wording, minor for new fields or templates.
2. `node scripts/gen_draft_templates.mjs` validates the file, then writes the Dart constant and the golden file.
   The golden file shows what each template renders for a set of inputs.
3. `npx vitest run tests/draft_templates.test.ts tests/drafts.test.ts`, then
   `cd flutter-app && flutter test test/draft_template_engine_test.dart test/law_pack_test.dart`.
   The website and app tests both check their engine against the same golden file.
4. Ship it in either of two ways:
   - **Website:** deploy as usual.
   - **Phones, no APK:** publish a law pack (`docs/OTA_LAW_PACK.md`). `scripts/publish_law_pack.mjs` validates
     the templates against the corpus of *that* pack. A templates-only change can go in a data-only pack, which
     uses the same corpus.

## Rules the app applies to a pack's templates

- The app uses them only when:
  - their schema is `mylaws-draft-templates/1`,
  - every template parses and renders,
  - `templatesVersion` is not older than the bundled one, and
  - every template the app was built with is still there. A pack may correct or add a template, never remove one.
- If any of these fails, the app keeps the bundled templates. A broken file of the app's own schema makes the whole
  pack fail its parse test, so the pack is never switched on.
- A template a pack adds appears in the drafts library under its `groups`. In the chat, the app offers a draft
  through `DraftContext` (`lib/features/answer/draft_context.dart`), whose cues today cover the 14 built-in types,
  so a new type does not appear there until that file learns its cues.
- An `icon` the build does not know is drawn as a plain document. The allowed keys are `DRAFT_ICONS` in the engine.
- Older app versions (before 1.2.3) accept a pack that lists `drafts/templates.json` and simply do not read it.

## Review status

On 2026-12-19 the templates were corrected against the official text in the corpus (bdlaws). They still need a
lawyer's final review before anyone can call them lawyer-reviewed. The corrections were:

- **Cheque:**
  - The payment period is clause (c) of NI Act s.138(1), not (b).
  - The only dishonour grounds are the two in s.138.
  - The reason the cheque was given is now chosen, not assumed.
- **Family court:**
  - Court fee: a fixed Tk 200 (Family Courts Act 2023 s.25).
  - The Civil Procedure Code verification is removed (s.28 says the CPC does not apply).
  - A witness schedule is added (s.6(3)).
  - The wife's-residence jurisdiction is stated (s.6(1) proviso).
  - The state of the marriage is chosen.
- **Land crime:**
  - The false claim that these offences are non-bailable is gone (s.19: only ss.4 and 5 are non-bailable).
  - Both s.13 offences are covered: topsoil cutting and filling.
  - s.14 restoration and the mobile-court remedy are mentioned.
- **Possession (SRA s.9):**
  - Limitation is First Schedule Art. 3 (six months).
  - The court fee is neutral wording.
  - "Without consent and otherwise than in due course of law" is stated.
  - The court is set by the suit's value.
  - The Land Crime Act s.8 alternative is mentioned.
- **Domestic violence:**
  - Judicial or Metropolitan Magistrate.
  - The interim order of s.13 is added.
  - The kinds of violence (s.3) and the orders sought are chosen.
- **Bail:** no ground is asserted unless chosen. The woman, under-16 and sick grounds cite the s.497 proviso.
- **Mutation:**
  - SAT Act s.143 (not 143A).
  - The deceased owner and the relationship are named.
  - The heirs are listed.
  - "Applicable law of succession" replaces "Muslim faraiz".
- **Consumer:**
  - The offence list matches ss.40–53, now including 44 and 51.
  - No claim that the complaint was filed within 30 days.
- **GD:** lost-item, threat and other variants. Only a threat GD speaks of fear for safety.

On 2026-12-29 (v3.4.0) the remaining assumed facts became questions: custody or surrender (bail), still employed or
not (Labour Act s.123(1) / (2)), filed within six months or not (SRA s.9), how the notice is served (NI Act
s.138(1A)), how the land was acquired (mutation), whose birth record it is, which board papers are wrong, and why the
family court has jurisdiction (s.6(1)). Deadline notes on the form are in `src/lib/draftWarnings.ts`; they are never printed.
