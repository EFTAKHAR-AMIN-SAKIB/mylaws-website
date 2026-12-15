#!/usr/bin/env node
/**
 * Creates the R2 bucket for law packs (only with --create-bucket) and deploys cloudflare/law-pack as the
 * read-only Worker `mylaws-law-pack` with the bucket bound as PACKS, then turns on its workers.dev URL.
 * See docs/OTA_LAW_PACK.md. Uses CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN from .env and prints names,
 * the URL host and HTTP results only, never a secret. Run only with the owner's approval.
 *
 *   node scripts/deploy_law_pack_worker.mjs --create-bucket   # first time
 *   node scripts/deploy_law_pack_worker.mjs                   # redeploy the Worker code
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readEnvFile } from './law_pack/lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = readEnvFile(path.join(root, '.env'));
const NAME = 'mylaws-law-pack';
const BUCKET = env.LAW_PACK_BUCKET || 'mylaws-law-packs';
const account = env.CLOUDFLARE_ACCOUNT_ID;
const token = env.CLOUDFLARE_API_TOKEN;
if (!account || !token) throw new Error('CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN missing in .env');
const api = `https://api.cloudflare.com/client/v4/accounts/${account}`;
const H = { Authorization: `Bearer ${token}` };

const call = async (url, init = {}) => {
  const r = await fetch(url, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok && body.success !== false, status: r.status, body };
};

const buckets = await call(`${api}/r2/buckets`);
if (!buckets.ok) throw new Error(`cannot list R2 buckets: HTTP ${buckets.status}`);
const exists = (buckets.body.result?.buckets ?? []).some((b) => b.name === BUCKET);
if (!exists) {
  if (!process.argv.includes('--create-bucket')) {
    console.error(`bucket ${BUCKET} does not exist; rerun with --create-bucket to create it`);
    process.exit(1);
  }
  const made = await call(`${api}/r2/buckets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: BUCKET }),
  });
  if (!made.ok) throw new Error(`bucket create failed: HTTP ${made.status} ${JSON.stringify(made.body.errors ?? [])}`);
  console.log(`created R2 bucket ${BUCKET} (private; no r2.dev public URL)`);
} else console.log(`R2 bucket ${BUCKET} exists`);

const form = new FormData();
form.append(
  'metadata',
  new Blob(
    [
      JSON.stringify({
        main_module: 'index.js',
        compatibility_date: '2026-11-01',
        bindings: [{ type: 'r2_bucket', name: 'PACKS', bucket_name: BUCKET }],
      }),
    ],
    { type: 'application/json' }
  )
);
form.append(
  'index.js',
  new Blob([fs.readFileSync(path.join(root, 'cloudflare/law-pack/index.js'), 'utf8')], {
    type: 'application/javascript+module',
  }),
  'index.js'
);
const up = await call(`${api}/workers/scripts/${NAME}`, { method: 'PUT', body: form });
if (!up.ok) throw new Error(`upload failed: HTTP ${up.status} ${JSON.stringify(up.body.errors ?? [])}`);
console.log(`uploaded Worker ${NAME} (binding PACKS -> ${BUCKET}, read-only)`);
const sub = await call(`${api}/workers/scripts/${NAME}/subdomain`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ enabled: true, previews_enabled: false }),
});
if (!sub.ok) throw new Error(`workers.dev route failed: HTTP ${sub.status}`);
const acct = await call(`${api}/workers/subdomain`);
console.log(`URL: https://${NAME}.${acct.body.result?.subdomain}.workers.dev (app default LAW_PACK_BASE_URL)`);
