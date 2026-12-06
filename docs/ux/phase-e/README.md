# Phase E — UX, accessibility, performance, CSP (2026-12-06)

Screenshots: `before/` and `after/`, 36 each. The pages are `/`, `/ask`, `/ask?demo=complete` (answer card), `/sources`, `/download` and `/privacy`, each at 360, 768 and 1440 px, in English and Bangla.
- Command: `UX_OUT=docs/ux/phase-e/after node scripts/ux_screenshots.mjs http://localhost:3100`
- Server: `VERCEL_ENV=preview npx next start -p 3100`, so that the answer card demo works.
- **Dark mode: not applicable.** The website is light-only by design (`AppContext` removes the dark class), so there is no dark set. The Flutter app has its own theme.

## Lighthouse, mobile (local production build)

Lighthouse 12, its default mobile profile (Moto G Power, simulated slow 4G and 4× CPU slowdown), against `next start` on this PC. This is not a measurement of the deployed site; Phase F re-runs it against the preview deployment.

Before: one run per page. After: the median of 3 runs. /ask was measured again after it became server-rendered.

| Page | Perf before | Perf after | A11y | Best practices | SEO | LCP before | LCP after | TBT after | CLS after |
|---|---|---|---|---|---|---|---|---|---|
| `/` | 65 | 70 (69/71/70) | 90 → 100 | 100 → 100 | 100 | 7.1 s | 4.9 s | 313 ms | 0.005 |
| `/ask` | 74 | 89 (89/89/89) | 94 → 100 | 96 → 100 | 100 | 5.0 s | 3.6 s | 39 ms | 0 |
| `/sources` | 70 | 76 (76/74/80) | 89 → 100 | 100 → 100 | 100 | 6.1 s | 4.8 s | 189 ms | 0 |

**Applied throttling (`--throttling-method=devtools`, one run):**

| Page | Perf | FCP | LCP |
|---|---|---|---|
| `/` | 85 | 1.7 s | 1.7 s |
| `/ask` | 100 | 1.2 s | 1.2 s |
| `/sources` | 94 | 1.3 s | 1.3 s |

**Why simulated LCP stays near 5 s on `/` and `/sources`:**
- Unthrottled, the largest element paints with the first paint (`/` 753 ms, `/sources` 458 ms).
- On localhost all scripts arrive with the HTML, so Chrome runs hydration before that first paint.
- Lighthouse's simulation then charges every script to LCP.
- With applied throttling (a slowed real network), LCP equals FCP.
- The deployed preview will show which of the two is closer to the truth.

## First-load JS (`next build`)

| Route | Before | After |
|---|---|---|
| `/ask` | 208 kB | 208 kB (target ≤ 220 kB) |
| `/` | 178 kB | 178 kB |
| `/sources` | 167 kB | 168 kB |
| `/drafts` | 337 kB | **181 kB**: jspdf and html2canvas now load only when a PDF is exported |

## Findings and what changed

| # | Finding | How it was found | Change |
|---|---|---|---|
| 1 | Google Fonts loaded through a render-blocking CSS `@import`: 7 families, about 3.4 s on a slow phone. | Lighthouse render-blocking audit | `next/font` self-hosts Anek Bangla and Hind Siliguri (preloaded) and Cinzel and Inter (not preloaded). No request goes to fonts.googleapis.com. |
| 2 | The whole site was `invisible` until React mounted, to avoid a flash of English for Bangla users. | Code; slow LCP | An inline script in `<head>` (`src/lib/langBoot.ts`) sets `<html lang>` before first paint. It hides the page only when it will switch to Bangla; CSS reveals it after 3 s even if scripts fail. |
| 3 | `/ask` was rendered only in the browser: `useSearchParams()` at the top of the page made Next ship an empty `<div>`. | `BAILOUT_TO_CLIENT_SIDE_RENDERING` in the HTML; LCP was the input placeholder | A small `SearchParamsBridge` reads the URL inside its own Suspense, and the URL effects wait for it. Checked in the browser: `?demo=1`, `?new=1`, `?q=` (logged out → login with the prompt) and restoring the last conversation all behave as before. No console errors. |
| 4 | Firebase `getAuth()` loaded Google's gapi sign-in iframe (about 190 kB) on every page; on home it pushed TTI to 24 s. | Lighthouse network list | `initializeAuth` with the same persistence; the popup resolver is passed only to `signInWithPopup`. The script now loads only when someone signs in with Google. Not checked: a real Google sign-in, which needs a real account. |
| 5 | Next prefetched `/drafts`, which statically imported jspdf and html2canvas (about 530 kB). | Chunk contents | `src/lib/pdf.ts` imports them when the export runs. |
| 6 | The home scales animation downloaded all 180 frames (5.5 MB) as soon as the page opened. | Lighthouse total byte weight | Frame 1 loads first; the rest 1.5 s after the page's load event. With Data Saver or reduced motion only the still frame loads. Lighthouse still counts the frames because it keeps recording after load; they no longer compete with the page. |
| 7 | Global CSS (about 18 kB) blocked first paint. | Lighthouse | `experimental.inlineCss` (Next 15.5, marked experimental) inlines it. |
| 8 | Contrast: the accent `#8F6428` measured 4.33–4.36:1 on tinted backgrounds. The bottom nav and several cards hard-coded `#9A6F32` (4.18:1). Faded text was at /60 or /70 opacity. | Lighthouse `color-contrast` | Accent `#825A23` (6.11:1 on white, at least 4.72:1 on a 15% tint). `#9A6F32` text and solid buttons became `#825A23`; faded text and placeholders went to /80. Borders and tints were left as they were. |
| 9 | Zoom was blocked (`maximum-scale=1`, `user-scalable=no`): WCAG 1.4.4. | Lighthouse | Removed. |
| 10 | The language button's visible text was not in its accessible name: WCAG 2.5.3. Two how-it-works links had aria-labels that hid their text. | Lighthouse `label-content-name-mismatch` | The name now starts with the visible word ("বাংলা: ভাষা পরিবর্তন", "English: switch language"). The redundant labels were removed. |
| 11 | `/sources` skipped from h1 to h3. | Lighthouse `heading-order` | Card titles are now h2. |
| 12 | 46% of text was under 12 px (`text-[9px]`, `text-[10px]`, `text-[11px]`). | Lighthouse `font-size` | All became `text-xs` (12 px). The logotype in BrandLogo stays as it is. |
| 13 | Inputs used 12–14 px text on phones, so iOS zooms on focus. | Code | Login, sign-in modal, home and /ask inputs use 16 px on phones. |
| 14 | Keyboard focus was nearly invisible on the /ask composers (rings at 5–10% opacity), on the home input (outline removed, no replacement) and on login and sign-in inputs (only a 1 px border change). | Browser check plus code | Accent border and a 30% accent ring; a white ring on the dark home input. The site-wide `:focus-visible` outline (#9A6F32, 4.2:1, above the 3:1 needed for focus indicators) covers everything else. |
| 15 | Escape did not close the office modal, the source drawer or the mobile menus. The sign-in modal had no dialog role. | Code | `useEscapeKey` (`src/lib/useEscapeKey.ts`) added to them; `role="dialog"`, `aria-modal` and `aria-labelledby` added to the sign-in modal. Checked: Escape closes the mobile drawer. |
| 16 | Touch targets under 48 px on phones: menu 40, language 26, phone login 26, numerals 32, the /ask send buttons 36, New Conversation 30, the home card "Ask" links 16, "See 3 pillars" 26. | Browser at 375 px, emulating touch | A `.tap-target` utility gives a 48 × 48 hit area on touch screens without changing the look. Checked with `elementFromPoint` at the hit area's edge. Inline text links are left as they are (WCAG exempts them). |
| 17 | There was no Content-Security-Policy (audit M9). | Headers | `Content-Security-Policy-Report-Only`, built in `src/lib/csp.ts`, with reports going to `/api/csp-report`. That endpoint logs only the directive, the blocked host and the page path, never query strings, because `/ask?q=` can hold a question. Measured: no violations on `/`, `/ask`, `/sources` or the URL flows. |

**CSP notes:**
- `script-src` keeps `'unsafe-inline'`. Next.js streams page data in inline scripts, and removing that needs a per-request nonce from middleware, which would make every static page dynamic.
- Enforce it only after the preview and production reports are clean.
- Sign in with Google needs `apis.google.com` and the Firebase auth domain. It was not exercised here.

## Checked and fine

- No horizontal overflow at 375 px on `/` or `/ask`.
- After screenshots at 360 px (bn, en) show no clipped Bangla and no layout breaks after the move to 12 px minimum text.
- Bangla: `?lang=bn` sets `lang="bn"` before paint. The page is revealed after hydration. Headings use Anek Bangla and body text Hind Siliguri, both loaded.
- All 40 focusable elements on `/` have an accessible name.

## Not done

- **Screen readers:** no run with TalkBack or NVDA. "Screen-reader labels" here means Lighthouse's checks plus the accessible-name scan.
- **Focus trapping:** modals close with Escape, but focus is not trapped inside them.
- **Real phone:** no Lighthouse run on a real phone or the deployed site yet (Phase F preview).
- **Numerals:** page chrome on `/sources` (bn) still shows ASCII digits in counts.
