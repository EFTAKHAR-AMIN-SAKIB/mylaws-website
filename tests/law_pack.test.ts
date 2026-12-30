/**
 * Over-the-air law packs (docs/OTA_LAW_PACK.md): the publisher refuses bad packs, the archive and the
 * Ed25519 signature round-trip, and the serving Worker only reads.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generateKeyPairSync } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import * as lib from '../scripts/law_pack/lib.mjs';
import worker, { allowedKey, cacheControl, parseRange } from '../cloudflare/law-pack/index.js';

const root = path.resolve(__dirname, '..');
type PackFile = { path: string; bytes: Buffer };

function repoFiles(): PackFile[] {
  return lib.collectFiles(root);
}
function replace(files: PackFile[], p: string, fn: (j: any) => any): PackFile[] {
  return files.map((f) =>
    f.path === p ? { path: p, bytes: Buffer.from(JSON.stringify(fn(JSON.parse(f.bytes.toString('utf8'))))) } : f
  );
}
const notes = { bn: 'জন্ম নিবন্ধন সংশোধনের নতুন প্রক্রিয়া যোগ হয়েছে', en: 'New birth registration correction steps' };

describe('pack validation', () => {
  it('the exported app assets are a valid pack', () => {
    const v = lib.validateFiles(repoFiles(), { root });
    expect(v.errors).toEqual([]);
    expect(v.warnings).toEqual([]); // meaning rules == meaning_rules.g.dart
    expect(v.counts.provisions).toBe(v.version.provisionCount);
  });

  it('refuses counts that do not match version.json', () => {
    const files = replace(repoFiles(), 'corpus/acts.json', (a) => a.slice(1));
    expect(lib.validateFiles(files).errors.join()).toMatch(/acts.json has \d+ rows, version.json says/);
  });

  it('refuses a bank built for another corpus', () => {
    const files = replace(repoFiles(), 'offline_bank/bank.json', (b) => ({ ...b, corpusVersion: 'other' }));
    expect(lib.validateFiles(files).errors.join()).toMatch(/bank.json is for corpus other/);
  });

  it('refuses JSON that does not parse, a missing file and a bad meaning pattern', () => {
    let files = repoFiles().map((f) => (f.path === 'offline_bank/flows.json' ? { ...f, bytes: Buffer.from('{oops') } : f));
    expect(lib.validateFiles(files).errors.join()).toMatch(/flows.json: not valid JSON/);
    files = repoFiles().filter((f) => f.path !== 'offline_bank/concepts.json');
    expect(lib.validateFiles(files).errors.join()).toMatch(/concepts.json: missing/);
    files = replace(repoFiles(), 'meaning/meaning_rules.json', (r) => ({ ...r, topics: [{ id: 'x', patterns: ['(['] }] }));
    expect(lib.validateFiles(files).errors.join()).toMatch(/bad pattern/);
  });

  it('carries the everyday guides and the spelling words, and refuses broken ones', () => {
    expect(lib.validateFiles(repoFiles()).counts.guides).toBeGreaterThanOrEqual(50);
    const errorsOf = (p: string, fn: (j: any) => any) => lib.validateFiles(replace(repoFiles(), p, fn)).errors.join();
    const guide = (fn: (g: any) => any) =>
      errorsOf('offline_bank/guides.json', (j) => ({ ...j, everyday: [fn(j.everyday[0]), ...j.everyday.slice(1)] }));
    expect(guide((g) => g)).toBe('');
    expect(guide((g) => ({ ...g, sources: ['no-such-section'] }))).toMatch(/unknown provision no-such-section/);
    expect(guide((g) => ({ ...g, when: [{ all: ['(['] }] }))).toMatch(/bad pattern/);
    expect(guide((g) => ({ ...g, when: [{ all: ['x|'] }] }))).toMatch(/bad pattern/); // would answer every question
    expect(guide((g) => ({ ...g, title: { bn: 'শুধু বাংলা' } }))).toMatch(/no en/);
    expect(errorsOf('offline_bank/spelling.json', (j) => ({ ...j, known: '' }))).toMatch(/spelling.json: known/);
    const wrong = replace(repoFiles(), 'offline_bank/guides.json', (j) => ({ ...j, topics: [{ ...j.topics[0], next: { bn: '৯৯৮-এ ফোন করুন', en: 'Call 998' } }] }));
    expect(lib.validateFiles(wrong).warnings.join()).toMatch(/not a known helpline.*998/);
  });

  it('packs made before the guides existed are still valid', () => {
    const old = repoFiles().filter((f) => !/guides|spelling/.test(f.path));
    expect(lib.validateFiles(old).errors).toEqual([]);
  });

  it('meaning rules in the pack are byte-identical to the Dart constant', () => {
    const rules = repoFiles().find((f) => f.path === 'meaning/meaning_rules.json')!.bytes.toString('utf8');
    const dart = fs.readFileSync(path.join(root, 'flutter-app/lib/core/services/offline_llm/meaning_rules.g.dart'), 'utf8').replace(/\r\n/g, '\n');
    expect(dart).toContain(`r'''\n${rules}''';`);
  });
});

describe('archive and signature', () => {
  const { privateKey } = generateKeyPairSync('ed25519');
  const raw = lib.rawPublicKey(privateKey);

  it('the archive is deterministic and unpacks to the same bytes', () => {
    const files = repoFiles();
    const a = lib.buildArchive(files, 1765000000);
    const b = lib.buildArchive(files, 1765000000);
    expect(lib.sha256Hex(a)).toBe(lib.sha256Hex(b));
    const back = lib.readArchive(a);
    expect(back.map((f: PackFile) => f.path)).toEqual(files.map((f) => f.path).sort());
    for (const f of back) expect(lib.sha256Hex(f.bytes)).toBe(lib.sha256Hex(files.find((x) => x.path === f.path)!.bytes));
  });

  it('builds a manifest the app can check: sizes, hashes, notes, archive path', () => {
    const { payload, archive } = lib.buildPack({ files: repoFiles(), packVersion: '2026.12.20.0930', minAppVersion: '1.2.1', notes });
    expect(payload.schemaVersion).toBe(1);
    expect(payload.archivePath).toBe('packs/2026.12.20.0930/law-pack.tar.gz');
    expect(payload.sizeBytes).toBe(archive.length);
    expect(payload.sha256).toBe(lib.sha256Hex(archive));
    expect(payload.files).toHaveLength(lib.PACK_FILES.length);
    expect(payload.releaseNotes).toEqual(notes);
    expect(payload.corpusPublishedAt).toBeTruthy();
  });

  it('refuses bad pack versions, app versions and missing or long notes', () => {
    const files = repoFiles();
    expect(() => lib.buildPack({ files, packVersion: 'v1', minAppVersion: '1.2.1', notes })).toThrow(/pack version/);
    expect(() => lib.buildPack({ files, packVersion: '2026.12.20.0930', minAppVersion: '1.2', notes })).toThrow(/minAppVersion/);
    expect(() => lib.buildPack({ files, packVersion: '2026.12.20.0930', minAppVersion: '1.2.1', notes: { bn: 'x' } })).toThrow(/en/);
    expect(() =>
      lib.buildPack({ files, packVersion: '2026.12.20.0930', minAppVersion: '1.2.1', notes: { bn: 'x'.repeat(300), en: 'y' } })
    ).toThrow(/280/);
  });

  it('signs and verifies; a tampered payload or another key fails', () => {
    const { payload } = lib.buildPack({ files: repoFiles(), packVersion: '2026.12.20.0930', minAppVersion: '1.2.1', notes });
    const env = lib.signManifest(payload, privateKey);
    expect(env.keyId).toBe(lib.keyIdOf(raw));
    expect(lib.openManifest(env, [raw]).packVersion).toBe('2026.12.20.0930');
    const tampered = { ...env, payload: Buffer.from(JSON.stringify({ ...payload, minAppVersion: '0.0.1' })).toString('base64') };
    expect(() => lib.openManifest(tampered, [raw])).toThrow(/signature/);
    const other = lib.rawPublicKey(generateKeyPairSync('ed25519').privateKey);
    expect(() => lib.openManifest(env, [other])).toThrow(/signature/);
  });

  it('the app trusts the key in law_pack_public_key.dart and it is a real Ed25519 key', () => {
    const dart = fs.readFileSync(path.join(root, 'flutter-app/lib/core/config/law_pack_public_key.dart'), 'utf8');
    const keys = [...dart.matchAll(/LawPackTrustedKey\('([0-9a-f]{16})', '([A-Za-z0-9+/=]{44})'\)/g)];
    expect(keys.length).toBeGreaterThan(0);
    for (const [, id, b64] of keys) {
      const k = Buffer.from(b64, 'base64');
      expect(k).toHaveLength(32);
      expect(lib.keyIdOf(k)).toBe(id);
      expect(() => lib.publicKeyFromRaw(k)).not.toThrow();
    }
    expect(dart).not.toMatch(/PRIVATE|pkcs8|MC4CAQ/); // no private key material
  });
});

describe('publisher CLI', () => {
  const script = path.join(root, 'scripts/publish_law_pack.mjs');
  const run = (args: string[], env: Record<string, string> = {}) => {
    try {
      return { code: 0, out: execFileSync('node', [script, ...args], { cwd: root, env: { ...process.env, ...env }, encoding: 'utf8', stdio: 'pipe' }) };
    } catch (e: any) {
      return { code: e.status as number, out: `${e.stdout}${e.stderr}` };
    }
  };
  const made: string[] = [];
  const tmp = () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'law-pack-cli-'));
    made.push(d);
    return d;
  };
  // Dry-run packs are signed with the real key: do not leave them behind.
  afterAll(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));
  const writePack = (dir: string, files: PackFile[]) => {
    for (const f of files) {
      fs.mkdirSync(path.dirname(path.join(dir, f.path)), { recursive: true });
      fs.writeFileSync(path.join(dir, f.path), f.bytes);
    }
  };

  it('refuses to publish a pack that fails validation, and touches nothing', () => {
    const src = tmp();
    const out = tmp();
    writePack(src, replace(repoFiles(), 'corpus/provisions.json', (p) => p.slice(0, 5)));
    const r = run(['--dry-run', '--out', out, '--from', src, '--notes-bn', 'x', '--notes-en', 'y']);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/refusing to publish: \d+ validation error/);
    expect(fs.readdirSync(out)).toEqual([]);
  });

  it('refuses without release notes in both languages', () => {
    const r = run(['--dry-run', '--out', tmp(), '--notes-bn', 'শুধু বাংলা']);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/release notes/);
  });

  it('refuses a signing key the app does not trust', () => {
    const k = generateKeyPairSync('ed25519').privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64');
    const r = run(['--dry-run', '--out', tmp(), '--notes-bn', 'x', '--notes-en', 'y'], { LAW_PACK_SIGNING_KEY: k });
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/not in law_pack_public_key.dart/);
    expect(r.out).not.toContain(k);
  });

  const hasKey = /^LAW_PACK_SIGNING_KEY=./m.test(fs.existsSync(path.join(root, '.env')) ? fs.readFileSync(path.join(root, '.env'), 'utf8') : '');
  it.skipIf(!hasKey)('dry run: publish, refuse a duplicate, publish again, roll back (keeps every version)', () => {
    const out = tmp();
    const args = (v: string) => ['--dry-run', '--out', out, '--pack-version', v, '--notes-bn', 'নতুন তথ্য', '--notes-en', 'New data'];
    expect(run(args('2026.12.20.0900')).code).toBe(0);
    const latest1 = JSON.parse(fs.readFileSync(path.join(out, 'v1/latest/manifest.json'), 'utf8'));
    expect(latest1.format).toBe('mylaws-law-pack-manifest/1');
    expect(fs.existsSync(path.join(out, 'v1/packs/2026.12.20.0900/law-pack.tar.gz'))).toBe(true);

    const same = run(args('2026.12.20.0901'));
    expect(same.code).toBe(1);
    expect(same.out).toMatch(/identical to the latest pack/);

    const src = tmp();
    writePack(src, replace(repoFiles(), 'offline_bank/flows.json', (f) => ({ ...f, note: 'changed' })));
    expect(run([...args('2026.12.21.0900'), '--from', src]).code).toBe(0);
    expect(run([...args('2026.12.21.0900'), '--from', src, '--allow-same']).out).toMatch(/already exists/);

    const rb = run(['--dry-run', '--out', out, '--rollback-to', '2026.12.20.0900']);
    expect(rb.code).toBe(0);
    expect(rb.out).toMatch(/revoked: 2026.12.21.0900/);
    const latest = JSON.parse(Buffer.from(JSON.parse(fs.readFileSync(path.join(out, 'v1/latest/manifest.json'), 'utf8')).payload, 'base64').toString('utf8'));
    expect(latest.packVersion).toBe('2026.12.20.0900');
    expect(latest.revokedPackVersions).toEqual(['2026.12.21.0900']);
    expect(fs.existsSync(path.join(out, 'v1/packs/2026.12.21.0900/law-pack.tar.gz'))).toBe(true); // never deleted
  });
});

describe('law-pack Worker is read-only and allowlisted', () => {
  type Obj = { size: number; httpEtag: string; range?: { offset: number; length?: number }; body: string | null };
  function bucket() {
    const calls: string[] = [];
    const obj: Obj = { size: 1000, httpEtag: '"e"', body: 'bytes' };
    return {
      calls,
      head: async (k: string) => (calls.push(`head ${k}`), obj),
      get: async (k: string, o: { range?: { offset: number; length?: number } }) => (calls.push(`get ${k}`), { ...obj, range: o.range }),
      put: async (k: string) => calls.push(`put ${k}`),
      delete: async (k: string) => calls.push(`delete ${k}`),
      list: async () => calls.push('list'),
    };
  }
  const req = (method: string, p: string, headers: Record<string, string> = {}) => new Request(`https://w.example${p}`, { method, headers });
  const pack = '/v1/packs/2026.12.20.0930/law-pack.tar.gz';

  it('serves only the manifest and pack archives', () => {
    expect(allowedKey('/v1/latest/manifest.json')).toBe('v1/latest/manifest.json');
    expect(allowedKey(pack)).toBe(pack.slice(1));
    expect(allowedKey('/v1/packs/2026.12.20.0930/manifest.json')).toBeTruthy();
    for (const bad of ['/', '/v1/packs/', '/v1/packs/../x', '/v1/packs/2026.12.20.0930/other.bin', '/download?key=x', '/Llama.gguf', '/v1/latest/../../secret']) {
      expect(allowedKey(bad)).toBeNull();
    }
  });

  it.each(['POST', 'PUT', 'DELETE', 'PATCH'])('%s is refused without touching the bucket', async (m) => {
    const b = bucket();
    const r = await worker.fetch(req(m, pack), { PACKS: b });
    expect(r.status).toBe(405);
    expect(b.calls).toEqual([]);
  });

  it('unknown keys are 404 without a bucket read', async () => {
    const b = bucket();
    expect((await worker.fetch(req('GET', '/v1/packs/x/secret.json'), { PACKS: b })).status).toBe(404);
    expect(b.calls).toEqual([]);
  });

  it('caching: the latest pointer briefly, versioned files forever', async () => {
    const b = bucket();
    const latest = await worker.fetch(req('GET', '/v1/latest/manifest.json'), { PACKS: b });
    expect(latest.headers.get('Cache-Control')).toMatch(/max-age=300/);
    expect(latest.headers.get('Content-Type')).toMatch(/json/);
    const archive = await worker.fetch(req('GET', pack), { PACKS: b });
    expect(archive.headers.get('Cache-Control')).toMatch(/immutable/);
    expect(cacheControl('v1/latest/manifest.json')).not.toMatch(/immutable/);
  });

  it('byte ranges for resumable downloads, and HEAD', async () => {
    const b = bucket();
    expect(parseRange('bytes=100-')).toEqual({ offset: 100 });
    const r = await worker.fetch(req('GET', pack, { Range: 'bytes=100-' }), { PACKS: b });
    expect(r.status).toBe(206);
    expect(r.headers.get('Content-Range')).toBe('bytes 100-999/1000');
    const h = await worker.fetch(req('HEAD', pack), { PACKS: b });
    expect(h.status).toBe(200);
    expect(h.headers.get('Content-Length')).toBe('1000');
    expect(b.calls.every((c) => c.startsWith('get') || c.startsWith('head'))).toBe(true);
  });
});
