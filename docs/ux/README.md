# UX audit — 2026-12-05

**Phase E (2026-12-06):** see [`phase-e/README.md`](phase-e/README.md) for the accessibility, performance and CSP pass, with before/after screenshots and Lighthouse scores.

Screenshots: `<page>_<lang>_<width>.png` for `/`, `/ask`, `/ask?demo=complete` (answer card), `/sources`, `/download` and `/privacy`, at 360, 768 and 1440 px, in English and Bangla. Each shows the first screen.

- Regenerate: `npx next start -p 3100`, then `node scripts/ux_screenshots.mjs http://localhost:3100 <preview-server>`. The answer card needs a server with `VERCEL_ENV=preview`, because `/api/dev/demo-answer` returns 404 in production.
- There is no dark set: the website is light-only by design (`AppContext` removes the dark class). The Flutter app has its own theme setting.

## Findings and what changed

| # | Finding | How it was checked | Change |
|---|---|---|---|
| 1 | At 768 px the desktop header needed 1,107 px. The language switch, "Ask MyLaws" and Login were off-screen and could not be reached. | Built-in browser at 768 px: `header.scrollWidth` was 1107. | The navigation switch moved from `md` (768) to `lg` (1024): header, bottom nav, page padding and composer offset. Tablets now get the phone layout with the bottom nav. At 768 the header is 753 px wide and fits. |
| 2 | At 1024 px the Bangla header was cramped: the logo touched "হোম" and "আইনি উৎস" wrapped. | Browser at 1024 px, zoomed. | Nav labels no longer wrap; gaps are tighter at `lg`; the "Get app" pill shows from 1280 px. Checked at 1024 (bn, en) and 1440. |
| 3 | `/sources` claimed every provision keeps "a verbatim excerpt under 25 words" and was "audited 29 October 2026". The corpus stores full section text, retrieval dates differ by provision, and the bdlaws review found sections whose text does not match yet. | Corpus data and `docs/corpus_review/`. | The cards now say what is true: section text from bdlaws with a link, per-provision retrieval dates, and that the linked text is the authority. |
| 4 | Reduced motion: CSS animations were already neutralised, but seven `scrollIntoView`/`scrollTo` calls forced smooth scrolling, and the answer typewriter always animated. | Code review. | `src/lib/motion.ts`: scrolling is instant and answers appear at once when `prefers-reduced-motion` is set. The typewriter still reports completion, so later sections appear. |
| 5 | At 360 px there is no horizontal overflow (`scrollWidth` 360 on `/`). The answer card, checklist, citation chips and composer fit. | Browser at 360 px. Early headless screenshots looked cut off: Chrome on Windows will not make a window narrower than about 500 px. The script now renders 360 as a 2× window. | None needed. |
| 6 | `/ask` first-load JS. | `next build`. | 220 kB, down from 228 kB at baseline: the demo engine no longer ships to the browser. |

## Not done

- No audit with a screen reader.
- ~~No colour-contrast measurement~~: measured and fixed in Phase E, see `phase-e/README.md`.
- `/sources` (Bangla) shows the page date with Bangla digits but counts with ASCII digits ("1736টি"). Page chrome does not follow the numerals setting yet; only answer text does.
