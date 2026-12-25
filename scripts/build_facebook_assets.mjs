// Renders the Facebook page logo and cover from the vector brand mark.
// Usage: node scripts/build_facebook_assets.mjs   (needs Google Chrome; set CHROME to override its path)
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = resolve('public/social/facebook');
const NAVY = '#102332', CREAM = '#F6F0E1', BRONZE = '#A87A35', GOLD = '#E3B866';
const font = (n) => pathToFileURL(resolve(`flutter-app/assets/fonts/${n}.ttf`)).href;

// Mark artwork in its own 1024 box; recoloured with currentColor.
const mark = readFileSync('flutter-app/assets/images/mylaws-symbol.svg', 'utf8')
  .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/fill="#102332"/g, 'fill="currentColor"');

const page = (w, h, body, css = '') => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Anek;src:url(${font('anek_600')});font-weight:600}
@font-face{font-family:Hind;src:url(${font('hind_medium')});font-weight:500}
@font-face{font-family:News;src:url(${font('newsreader_semibold')});font-weight:600}
*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;position:relative}
svg{position:absolute;inset:0}${css}</style>${body}`;

// Logo: no ring (Facebook crops to a circle); strokes slightly thickened so the scale strings survive at 40 px.
const logo = (bg, fg) => page(1080, 1080, `<svg width="1080" height="1080" viewBox="0 0 1024 1024" style="background:${bg};color:${fg}">
<g transform="translate(512 512) scale(.98) translate(-512 -512)" stroke="currentColor" stroke-width="3" stroke-linejoin="round">${mark}</g></svg>`);

// Cover 1640x624. Phones show only the middle ~1109 px, so everything that matters sits in x 300-1355.
// The arm rises from the bottom edge; the disc is printed like a block-print poster (uneven edge, ink gaps).
const cover = (lang, h1, sub) => page(1640, 624, `<svg width="1640" height="624" style="background:${NAVY};color:${CREAM}">
<defs>
<filter id="print" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="8" result="edge"/>
<feDisplacementMap in="SourceGraphic" in2="edge" scale="7" xChannelSelector="R" yChannelSelector="G" result="rough"/>
<feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="2" seed="21" result="grain"/>
<feTurbulence type="fractalNoise" baseFrequency=".009 .014" numOctaves="2" seed="5" result="wear"/>
<feComposite in="grain" in2="wear" operator="arithmetic" k2=".55" k3=".75" result="mix"/>
<feColorMatrix in="mix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 10.15" result="ink"/>
<feComposite in="rough" in2="ink" operator="in"/></filter></defs>
<circle cx="1096" cy="345" r="205" fill="${BRONZE}" filter="url(#print)"/>
<g transform="translate(758 60) scale(.66)">${mark}<path fill="currentColor" d="M231 793L292 741L330 780L362 847L325 905L160 860Z"/></g></svg>
<div class="t ${lang}"><h1>${h1}</h1><p>${sub}</p><b>www.mylaws.app</b></div>`, `
.t{position:absolute;left:300px;top:62px;color:${CREAM};white-space:nowrap}
h1{font:600 80px/1.2 Anek}
p{font:500 34px/1.45 Hind;margin-top:20px;color:#DDD9CC}
b{display:block;font:600 40px/1 News;color:${GOLD};margin-top:24px}
.en h1{font:600 80px/1.06 News;letter-spacing:-.015em}`);

const jobs = {
  'mylaws-facebook-logo': [1080, 1080, logo(CREAM, NAVY)],
  'mylaws-facebook-logo-navy': [1080, 1080, logo(NAVY, CREAM)],
  'mylaws-facebook-cover-bn': [1640, 624, cover('bn', 'আপনার অধিকার<br>আপনার হাতেই', 'নিজের ভাষায় সমস্যাটি বলুন।<br>আইন ও করণীয় জানুন সহজ কথায়।')],
  'mylaws-facebook-cover-en': [1640, 624, cover('en', 'Your rights,<br>in your hands', 'Tell us what happened.<br>See the law and your next step.')],
};

const tmp = mkdtempSync(join(tmpdir(), 'mylaws-fb-'));
try {
  for (const [name, [w, h, html]] of Object.entries(jobs)) {
    const f = join(tmp, `${name}.html`);
    writeFileSync(f, html);
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      `--user-data-dir=${join(tmp, 'profile')}`, '--force-device-scale-factor=2', '--virtual-time-budget=3000',
      `--window-size=${w},${h}`, `--screenshot=${join(OUT, `${name}.png`)}`, pathToFileURL(f).href], { stdio: 'ignore' });
    console.log(`${name}.png`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
