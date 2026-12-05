#!/usr/bin/env node
/**
 * Smoke test for a deployment (local `next start`, a Vercel preview, or production).
 *
 * - /api/status and /api/sources respond and report the corpus version in src/data/corpus/version.json.
 * - 10 eval questions (tests/eval/citizen_questions.json: bn, en and Banglish; legal, emergency and
 *   out of scope) go through /api/translate, the public path that runs retrieval and the legal
 *   workflow without sign-in. Each must return 200 with an answer in the requested language. Legal
 *   questions must cite at least one expected provision or say "closest verified provision".
 *   Emergency questions must mention 999.
 * - /api/dev/demo-answer must be 404 on production.
 *
 * Run: node scripts/smoke_deployment.mjs https://<deployment-url> [--production]
 * Sends no personal data: the questions are the fixed eval questions.
 */
import fs from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3100').replace(/\/+$/, '');
const isProduction = process.argv.includes('--production');
const version = JSON.parse(fs.readFileSync('src/data/corpus/version.json', 'utf8'));
const evalFile = JSON.parse(fs.readFileSync('tests/eval/citizen_questions.json', 'utf8'));
const cases = Array.isArray(evalFile) ? evalFile : evalFile.cases;

const pickIds = [];
const want = [
  ['legal', 'en', 3],
  ['legal', 'bn', 3],
  ['legal', 'banglish', 1],
  ['emergency', 'bn', 1],
  ['emergency', 'en', 1],
  ['out_of_scope', 'en', 1],
];
for (const [type, lang, n] of want) {
  pickIds.push(...cases.filter((c) => c.type === type && c.lang === lang && !c.history && !c.knownGap).slice(0, n));
}

let failures = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  — ' + detail : ''}`);
};

async function json(path, init) {
  const res = await fetch(base + path, { ...init, signal: AbortSignal.timeout(60000) });
  let body = null;
  try {
    body = await res.json();
  } catch {}
  return { status: res.status, body };
}

const status = await json('/api/status');
check(status.status === 200, 'GET /api/status', `HTTP ${status.status}`);
const sources = await json('/api/sources');
check(sources.status === 200 && sources.body?.corpusVersion === version.corpusVersion, 'GET /api/sources corpus version', `${sources.body?.corpusVersion}`);

if (isProduction) {
  const demo = await json('/api/dev/demo-answer?lang=en');
  check(demo.status === 404, 'demo route is 404 on production', `HTTP ${demo.status}`);
}

const bnChars = /[ঀ-৿]/;
for (const c of pickIds) {
  // /api/translate allows 10 requests a minute per client: stay under it.
  await new Promise((res) => setTimeout(res, 6500));
  const targetLang = c.lang === 'bn' ? 'bn' : 'en';
  const r = await json('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: c.query, targetLang }),
  });
  const t = r.body?.translated || {};
  // Every string in the regenerated answer, whatever its shape (strings, lists, step objects).
  const strings = [];
  const collect = (v) => {
    if (typeof v === 'string') strings.push(v);
    else if (Array.isArray(v)) v.forEach(collect);
    else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  collect(t);
  const text = strings.join(' ');
  const cited = JSON.stringify(r.body?.sourceIds || []);
  const langOk = targetLang === 'bn' ? bnChars.test(text) : !bnChars.test(text.replace(/\([^)]*\)/g, ''));
  let contentOk = true;
  let detail = '';
  if (c.type === 'legal') {
    const hit = (c.expectedIds || []).some((id) =>
      id.endsWith('*') ? cited.includes(`"${id.slice(0, -1)}`) || cited.includes(id.slice(0, -1)) : cited.includes(id)
    );
    const fallback = /closest verified provision|সবচেয়ে কাছাকাছি যাচাইকৃত বিধান/.test(text);
    contentOk = hit || fallback;
    detail = hit ? 'expected provision cited' : fallback ? 'generic fallback' : 'no expected provision';
  } else if (c.type === 'emergency') {
    contentOk = /999|৯৯৯/.test(text);
    detail = contentOk ? '999 present' : '999 missing';
  }
  check(r.status === 200 && langOk && contentOk, `${c.id} [${c.type}/${c.lang}]`, `HTTP ${r.status}, lang ${langOk ? 'ok' : 'WRONG'}, ${detail}`);
}

console.log(`\n${failures === 0 ? 'ALL PASSED' : `${failures} FAILED`} against ${base}`);
process.exit(failures === 0 ? 0 : 1);
