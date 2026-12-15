#!/usr/bin/env node
/**
 * Local end-to-end rehearsal of an over-the-air law pack (docs/OTA_LAW_PACK.md). Nothing leaves this machine.
 *
 *   node scripts/law_pack_e2e.mjs            build, publish --dry-run, serve, run the app test, clean up
 *   node scripts/law_pack_e2e.mjs --serve    build, publish --dry-run, then keep serving for a device:
 *        flutter run --flavor prod --dart-define=LAW_PACK_BASE_URL=http://<this PC's LAN IP>:8787
 *        (an Android emulator reaches this PC as http://10.0.2.2:8787)
 *
 * The rehearsal pack is the bundled data with a newer corpus version and one marked sentence in the
 * unpaid-wages answer, so the test can tell which data the engine answered from. It is signed with the
 * real key in .env, so it is written to a temp folder and deleted afterwards (also with --serve, on Ctrl+C).
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectFiles, defaultPackVersion, sha256Hex } from './law_pack/lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serveOnly = process.argv.includes('--serve');
const MARKER = 'OTA-E2E';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mylaws-law-pack-e2e-'));
const cleanup = () => fs.rmSync(tmp, { recursive: true, force: true });

function buildChangedPack(dir) {
  const files = collectFiles(root);
  const json = (p) => JSON.parse(files.find((f) => f.path === p).bytes.toString('utf8'));
  const version = json('corpus/version.json');
  const bank = json('offline_bank/bank.json');
  const corpusVersion = `${version.corpusVersion}-ota-e2e`;
  const contentHash = sha256Hex(`${version.contentHash}:${MARKER}`);
  Object.assign(version, { corpusVersion, contentHash, publishedAt: new Date().toISOString() });
  bank.corpusVersion = corpusVersion;
  if (bank.corpusHash) bank.corpusHash = contentHash;
  const wages = bank.intents.find((i) => i.id === 'wages_unpaid');
  wages.answers.en.answer += ` [${MARKER}: this answer came from the over-the-air rehearsal pack.]`;
  wages.answers.bn.answer += ` [${MARKER}: এই উত্তর নতুন আইনি তথ্য প্যাক থেকে এসেছে।]`;
  const changed = { 'corpus/version.json': version, 'offline_bank/bank.json': bank };
  for (const f of files) {
    const out = path.join(dir, f.path);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, changed[f.path] ? JSON.stringify(changed[f.path]) : f.bytes);
  }
  return corpusVersion;
}

function serve(dir) {
  const server = http.createServer((req, res) => {
    const key = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    const file = path.join(dir, key);
    if (!/^v1\/[a-z0-9./-]+$/.test(key) || key.includes('..') || !fs.existsSync(file) || req.method !== 'GET') {
      res.writeHead(404).end();
      return;
    }
    const size = fs.statSync(file).size;
    const type = key.endsWith('.json') ? 'application/json' : 'application/gzip';
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (m) {
      const start = Number(m[1]);
      const end = m[2] ? Number(m[2]) : size - 1;
      if (start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}` });
      fs.createReadStream(file, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes' });
      fs.createReadStream(file).pipe(res);
    }
    console.log(`  served ${req.method} /${key}${m ? ` (${req.headers.range})` : ''}`);
  });
  return new Promise((resolve) => server.listen(serveOnly ? 8787 : 0, serveOnly ? '0.0.0.0' : '127.0.0.1', () => resolve(server)));
}

const src = path.join(tmp, 'src');
const out = path.join(tmp, 'out');
const corpusVersion = buildChangedPack(src);
console.log(`rehearsal pack: corpus ${corpusVersion}`);
const pub = spawnSync(
  process.execPath,
  [
    path.join(root, 'scripts/publish_law_pack.mjs'),
    '--from', src, '--dry-run', '--out', out,
    '--pack-version', defaultPackVersion(), '--allow-same',
    '--notes-bn', 'পরীক্ষামূলক আপডেট: বকেয়া বেতনের উত্তরে একটি চিহ্ন যোগ হয়েছে',
    '--notes-en', 'Rehearsal update: a marker was added to the unpaid wages answer',
  ],
  { cwd: root, stdio: 'inherit' }
);
if (pub.status !== 0) {
  cleanup();
  process.exit(pub.status ?? 1);
}

const server = await serve(out);
const port = server.address().port;
if (serveOnly) {
  console.log(`serving the rehearsal pack on port ${port}; Ctrl+C stops and deletes it`);
  process.on('SIGINT', () => {
    server.close();
    cleanup();
    process.exit(0);
  });
} else {
  const flutter = process.platform === 'win32' ? 'flutter.bat' : 'flutter';
  // Async: the server above runs in this process and must keep answering while the test downloads.
  const child = spawn(
    flutter,
    ['test', '--no-pub', `--dart-define=LAW_PACK_BASE_URL=http://127.0.0.1:${port}`, `--dart-define=LAW_PACK_E2E_MARKER=${MARKER}`, 'test/law_pack_e2e_test.dart'],
    { cwd: path.join(root, 'flutter-app'), stdio: 'inherit', shell: process.platform === 'win32' }
  );
  const code = await new Promise((resolve) => child.on('exit', (c) => resolve(c ?? 1)));
  server.close();
  cleanup();
  process.exit(code);
}
