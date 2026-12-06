/**
 * Deploys cloudflare/d1-proxy as the Worker `mylaws-d1-proxy` with a D1 binding (DB) and its HMAC
 * secret (PROXY_SECRET), and turns on its workers.dev URL.
 *
 * - Uses CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN / CLOUDFLARE_D1_DATABASE_ID from .env.
 * - Reuses D1_PROXY_SECRET from .env, or creates one (32 random bytes) and appends it with D1_PROXY_URL.
 * - Inlines cloudflare/d1-proxy/allowlist.json (kept equal to the app's SQL by tests/d1_allowlist.test.ts).
 * - Prints names, the URL host and HTTP results only, never a secret.
 * - Does not touch Vercel: the app keeps D1_TRANSPORT=rest until someone sets D1_TRANSPORT=proxy there.
 */
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';

const NAME = 'mylaws-d1-proxy';
let env = fs.readFileSync('.env', 'utf8');
const get = (k) => env.match(new RegExp(`^${k}=([^\\r\\n]*)`, 'm'))?.[1]?.trim();
const account = get('CLOUDFLARE_ACCOUNT_ID'), token = get('CLOUDFLARE_API_TOKEN'), dbId = get('CLOUDFLARE_D1_DATABASE_ID');
if (!account || !token || !dbId) throw new Error('Cloudflare settings missing in .env');
const nl = env.includes('\r\n') ? '\r\n' : '\n';
const setEnv = (k, v) => {
  env = get(k) !== undefined ? env.replace(new RegExp(`^${k}=.*$`, 'm'), `${k}=${v}`) : `${env.trimEnd()}${nl}${k}=${v}${nl}`;
  fs.writeFileSync('.env', env);
};

let secret = get('D1_PROXY_SECRET');
if (!secret) {
  secret = randomBytes(32).toString('hex');
  setEnv('D1_PROXY_SECRET', secret);
  console.log('created D1_PROXY_SECRET in .env');
}

const allow = JSON.parse(fs.readFileSync('cloudflare/d1-proxy/allowlist.json', 'utf8'));
const source = `const ALLOWED_SQL = ${JSON.stringify(allow)};\n` + fs.readFileSync('cloudflare/d1-proxy/index.js', 'utf8');
const base = `https://api.cloudflare.com/client/v4/accounts/${account}/workers`;
const H = { Authorization: `Bearer ${token}` };

const form = new FormData();
form.append(
  'metadata',
  new Blob(
    [
      JSON.stringify({
        main_module: 'index.js',
        compatibility_date: '2026-11-01',
        bindings: [
          { type: 'd1', name: 'DB', id: dbId },
          { type: 'secret_text', name: 'PROXY_SECRET', text: secret },
        ],
      }),
    ],
    { type: 'application/json' }
  )
);
form.append('index.js', new Blob([source], { type: 'application/javascript+module' }), 'index.js');
const up = await (await fetch(`${base}/scripts/${NAME}`, { method: 'PUT', headers: H, body: form })).json();
if (!up.success) throw new Error(`upload failed: ${JSON.stringify(up.errors)}`);
console.log(`uploaded ${NAME}: ${allow.length} allowed statements, bindings DB (D1) + PROXY_SECRET`);

const sub = await (
  await fetch(`${base}/scripts/${NAME}/subdomain`, {
    method: 'POST',
    headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: true, previews_enabled: false }),
  })
).json();
if (!sub.success) throw new Error(`workers.dev route failed: ${JSON.stringify(sub.errors)}`);
const acct = await (await fetch(`${base}/subdomain`, { headers: H })).json();
const url = `https://${NAME}.${acct.result.subdomain}.workers.dev`;
setEnv('D1_PROXY_URL', url);
console.log('workers.dev enabled:', new URL(url).host, '(D1_PROXY_URL set in .env)');
