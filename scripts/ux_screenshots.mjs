#!/usr/bin/env node
/**
 * UX audit screenshots: each page at 360, 768 and 1440 px wide, in English and Bangla, with headless
 * Chrome. Writes docs/ux/<page>_<lang>_<width>.png (first screen only, 900 px tall at 1440, 800 px
 * otherwise). The site is light-only (AppContext removes dark mode), so there is no dark set.
 *
 * Run against a local server:  npx next start -p 3100   then   [UX_OUT=dir] node scripts/ux_screenshots.mjs [baseUrl]
 * The answer-card preview (/ask?demo=complete) needs a non-production server (VERCEL_ENV=preview).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const base = process.argv[2] || 'http://localhost:3100';
const demoBase = process.argv[3] || base;
const chrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => fs.existsSync(p));
if (!chrome) throw new Error('Chrome not found');

const pages = [
  ['home', '/'],
  ['ask', '/ask'],
  ['ask-answer', '/ask?demo=complete', demoBase],
  ['sources', '/sources'],
  ['download', '/download'],
  ['privacy', '/privacy'],
];
const widths = [360, 768, 1440];
// UX_OUT=docs/ux/phase-e/before (for example) keeps a before/after pair apart from the first audit.
const outDir = path.resolve(process.env.UX_OUT || 'docs/ux');
fs.mkdirSync(outDir, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mylaws-ux-'));

for (const [name, route, host] of pages) {
  for (const lang of ['en', 'bn']) {
    for (const w of widths) {
      const url = `${host || base}${route}${route.includes('?') ? '&' : '?'}lang=${lang}`;
      const file = path.join(outDir, `${name}_${lang}_${w}.png`);
      execFileSync(chrome, [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        `--user-data-dir=${profile}`,
        // Chrome on Windows will not make a window narrower than ~500 px, so phone width is a 2x window
        // at device scale 2: the page still sees a 360 CSS-pixel viewport.
        ...(w < 500
          ? [`--window-size=${w * 2},${800 * 2}`, '--force-device-scale-factor=2']
          : [`--window-size=${w},${w === 1440 ? 900 : 800}`]),
        '--virtual-time-budget=6000',
        `--screenshot=${file}`,
        url,
      ], { stdio: 'ignore', timeout: 60000 });
      console.log(path.relative(process.cwd(), file));
    }
  }
}
