#!/usr/bin/env node
/**
 * Publishes an over-the-air law pack (docs/OTA_LAW_PACK.md). Data only, never code.
 *
 * Publish (after compile_release -> export_app_corpus -> offline bank build):
 *   node scripts/publish_law_pack.mjs --notes-bn "জন্ম নিবন্ধন সংশোধনের নতুন প্রক্রিয়া যোগ হয়েছে" \
 *        --notes-en "Added the new birth registration correction steps" [--min-app 1.2.1] [--pack-version 2026.12.20.0930]
 *   add --dry-run [--out <dir>] to write the exact R2 layout to a local folder instead (nothing leaves the machine)
 *
 * Roll back (re-point latest to an earlier pack; the current one is revoked so phones that installed it drop it):
 *   node scripts/publish_law_pack.mjs --rollback-to 2026.12.15.1200 [--dry-run --out <dir>]
 *
 * Validate only:  node scripts/publish_law_pack.mjs --validate-only [--from <dir>]
 *
 * Layout (bucket LAW_PACK_BUCKET, default mylaws-law-packs; served read-only by cloudflare/law-pack):
 *   v1/packs/<packVersion>/law-pack.tar.gz   immutable, never overwritten or deleted
 *   v1/packs/<packVersion>/manifest.json     signed manifest of that pack
 *   v1/latest/manifest.json                  the pointer apps read (uploaded last)
 *
 * Refuses to publish when validation fails, when the pack version already exists, when nothing changed
 * since the latest pack (unless --allow-same), or when the signing key is not one the app trusts.
 * Prints names, sizes and hashes only, never a secret.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LATEST_KEY,
  LocalStore,
  PREFIX,
  R2Store,
  buildPack,
  collectFiles,
  defaultPackVersion,
  keyIdOf,
  openManifest,
  privateKeyFromEnv,
  rawPublicKey,
  readArchive,
  readEnvFile,
  sha256Hex,
  signManifest,
  validateFiles,
} from './law_pack/lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const out = { flags: new Set() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) throw new Error(`unexpected argument ${a}`);
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      out[key] = next;
      i++;
    } else out.flags.add(key);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const has = (f) => args.flags.has(f);
const env = { ...readEnvFile(path.join(root, '.env')), ...process.env };

function trustedKeys() {
  const dart = fs.readFileSync(path.join(root, 'flutter-app/lib/core/config/law_pack_public_key.dart'), 'utf8');
  return [...dart.matchAll(/LawPackTrustedKey\('([0-9a-f]{16})', '([A-Za-z0-9+/=]{44})'\)/g)].map((m) =>
    Buffer.from(m[2], 'base64')
  );
}

function appVersion() {
  const m = /^version:\s*(\d+\.\d+\.\d+)/m.exec(fs.readFileSync(path.join(root, 'flutter-app/pubspec.yaml'), 'utf8'));
  if (!m) throw new Error('cannot read the app version from flutter-app/pubspec.yaml');
  return m[1];
}

function store() {
  if (has('dry-run')) {
    const out = path.resolve(root, args.out ?? '.law-pack-out');
    return new LocalStore(out);
  }
  const account = env.CLOUDFLARE_ACCOUNT_ID;
  const token = env.CLOUDFLARE_API_TOKEN;
  if (!account || !token) throw new Error('CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN missing in .env');
  return new R2Store({ account, token, bucket: env.LAW_PACK_BUCKET || 'mylaws-law-packs' });
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

function report({ errors, warnings, counts, version }) {
  console.log(
    `corpus ${version?.corpusVersion ?? '?'} (${String(version?.contentHash ?? '').slice(0, 12)}…): ` +
      `${counts.provisions} provisions, ${counts.acts} acts, ${counts.procedures} procedures, ${counts.bankIntents} bank intents`
  );
  for (const w of warnings) console.log(`warning: ${w}`);
  for (const e of errors) console.log(`ERROR: ${e}`);
}

async function readLatest(s, keys) {
  const raw = await s.get(LATEST_KEY);
  if (!raw) return null;
  try {
    return openManifest(JSON.parse(raw.toString('utf8')), keys);
  } catch (e) {
    console.log(`warning: current latest manifest is unreadable (${e.message}); it will be replaced`);
    return null;
  }
}

async function publish() {
  const files = collectFiles(root, args.from ? path.resolve(args.from) : undefined);
  const v = validateFiles(files, { root });
  report(v);
  if (v.errors.length) {
    console.error(`refusing to publish: ${v.errors.length} validation error(s)`);
    process.exit(1);
  }
  if (has('validate-only')) {
    console.log('validation passed');
    return;
  }
  const notes = { bn: args['notes-bn'], en: args['notes-en'] };
  if (args['notes-file']) Object.assign(notes, JSON.parse(fs.readFileSync(args['notes-file'], 'utf8')));
  if (!notes.bn || !notes.en) {
    console.error('refusing to publish: give short release notes in both languages (--notes-bn and --notes-en)');
    process.exit(1);
  }

  const keys = trustedKeys();
  const privateKey = privateKeyFromEnv(env.LAW_PACK_SIGNING_KEY);
  const keyId = keyIdOf(rawPublicKey(privateKey));
  if (!keys.some((k) => keyIdOf(k) === keyId)) {
    console.error(`refusing to publish: signing key ${keyId} is not in law_pack_public_key.dart, apps would ignore the pack`);
    process.exit(1);
  }

  const s = store();
  const latest = await readLatest(s, keys);
  const packVersion = args['pack-version'] ?? defaultPackVersion();
  const { payload, archive } = buildPack({
    files,
    packVersion,
    minAppVersion: args['min-app'] ?? appVersion(),
    notes,
    revoked: latest?.revokedPackVersions ?? [],
  });

  if (latest && !has('allow-same')) {
    const same =
      latest.files.length === payload.files.length &&
      latest.files.every((f, i) => f.path === payload.files[i].path && f.sha256 === payload.files[i].sha256);
    if (same) {
      console.error(`refusing to publish: the data is identical to the latest pack ${latest.packVersion} (--allow-same to force)`);
      process.exit(1);
    }
  }
  if (await s.get(`${PREFIX}/packs/${packVersion}/manifest.json`)) {
    console.error(`refusing to publish: pack ${packVersion} already exists (versions are never overwritten)`);
    process.exit(1);
  }

  // Self-check: the archive unpacks to exactly the manifest's files, and the app's keys verify the signature.
  const back = readArchive(archive);
  if (
    back.length !== payload.files.length ||
    back.some((f, i) => f.path !== payload.files[i].path || sha256Hex(f.bytes) !== payload.files[i].sha256)
  ) {
    throw new Error('archive self-check failed');
  }
  const envelope = signManifest(payload, privateKey);
  openManifest(envelope, keys);
  const manifestBytes = Buffer.from(JSON.stringify(envelope, null, 1) + '\n', 'utf8');

  console.log(
    `pack ${packVersion}: ${kb(payload.sizeBytes)} download (${kb(payload.unpackedBytes)} unpacked), ` +
      `${payload.files.length} files, sha256 ${payload.sha256.slice(0, 16)}…, min app ${payload.minAppVersion}, key ${keyId}`
  );
  if (payload.revokedPackVersions.length) console.log(`revoked: ${payload.revokedPackVersions.join(', ')}`);
  console.log(`target: ${s.label}${has('dry-run') ? ' (dry run: nothing is sent to Cloudflare)' : ''}`);

  await s.put(`${PREFIX}/${payload.archivePath}`, archive, 'application/gzip');
  await s.put(`${PREFIX}/packs/${packVersion}/manifest.json`, manifestBytes, 'application/json');
  await s.put(LATEST_KEY, manifestBytes, 'application/json'); // last: never points at missing files
  console.log(`published ${packVersion}${latest ? ` (previous latest: ${latest.packVersion})` : ''}`);
}

async function rollback(target) {
  const keys = trustedKeys();
  const privateKey = privateKeyFromEnv(env.LAW_PACK_SIGNING_KEY);
  const s = store();
  const raw = await s.get(`${PREFIX}/packs/${target}/manifest.json`);
  if (!raw) {
    console.error(`no pack ${target} in ${s.label}`);
    process.exit(1);
  }
  const payload = openManifest(JSON.parse(raw.toString('utf8')), keys);
  const archive = await s.get(`${PREFIX}/${payload.archivePath}`);
  if (!archive || sha256Hex(archive) !== payload.sha256) {
    console.error(`refusing to roll back: the archive of ${target} is missing or does not match its manifest`);
    process.exit(1);
  }
  const latest = await readLatest(s, keys);
  const revoked = new Set([...(latest?.revokedPackVersions ?? []), ...(payload.revokedPackVersions ?? [])]);
  if (latest && latest.packVersion !== target) revoked.add(latest.packVersion);
  for (const r of (args.revoke ?? '').split(',').filter(Boolean)) revoked.add(r);
  revoked.delete(target);
  const repointed = { ...payload, revokedPackVersions: [...revoked].sort() };
  const bytes = Buffer.from(JSON.stringify(signManifest(repointed, privateKey), null, 1) + '\n', 'utf8');
  await s.put(LATEST_KEY, bytes, 'application/json');
  console.log(
    `latest -> ${target} in ${s.label}; revoked: ${repointed.revokedPackVersions.join(', ') || 'none'}` +
      (has('dry-run') ? ' (dry run)' : '')
  );
}

try {
  if (args['rollback-to']) await rollback(args['rollback-to']);
  else await publish();
} catch (e) {
  console.error(`failed: ${e.message}`);
  process.exit(1);
}
