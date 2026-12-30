/**
 * Shared code for over-the-air law packs (docs/OTA_LAW_PACK.md): collect the app's data files, validate
 * them, build one deterministic .tar.gz, sign the manifest with Ed25519, and read/write the pack store
 * (a local folder for --dry-run, or the R2 bucket through the Cloudflare API).
 *
 * A pack carries DATA ONLY (corpus, procedures, offline bank, concepts, flows, guides, spelling words, meaning rules, draft templates,
 * life events),
 * never code. The app checks every byte against the signed manifest before it uses anything.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto';
import { validateCatalog as validateDraftTemplates } from '../../src/lib/draftTemplateEngine.mjs';

export const MANIFEST_FORMAT = 'mylaws-law-pack-manifest/1';
/** Bump only when the app must refuse older/newer pack layouts. The app accepts exactly this value. */
export const SCHEMA_VERSION = 1;
export const ARCHIVE_NAME = 'law-pack.tar.gz';
export const PREFIX = 'v1';
export const LATEST_KEY = `${PREFIX}/latest/manifest.json`;
export const PACK_VERSION_RE = /^\d{4}\.\d{2}\.\d{2}\.\d{4}(?:-[a-z0-9]{1,12})?$/;

/** Pack path -> where it comes from in the repo. Pack paths mirror the app's asset paths (minus "assets/"). */
export const PACK_FILES = [
  { path: 'corpus/version.json', from: 'flutter-app/assets/corpus/version.json', required: true },
  { path: 'corpus/acts.json', from: 'flutter-app/assets/corpus/acts.json', required: true },
  { path: 'corpus/provisions.json', from: 'flutter-app/assets/corpus/provisions.json', required: true },
  { path: 'corpus/procedures.json', from: 'flutter-app/assets/corpus/procedures.json', required: true },
  { path: 'offline_bank/bank.json', from: 'flutter-app/assets/offline_bank/bank.json', required: true },
  { path: 'offline_bank/concepts.json', from: 'flutter-app/assets/offline_bank/concepts.json', required: true },
  { path: 'offline_bank/flows.json', from: 'flutter-app/assets/offline_bank/flows.json', required: true },
  // Everyday guides and the words of the Bangla spelling reader. Optional: apps before 1.2.6 accept a listed file
  // they do not read, and an app that finds none keeps its bundled copy.
  { path: 'offline_bank/guides.json', from: 'flutter-app/assets/offline_bank/guides.json', required: false },
  { path: 'offline_bank/spelling.json', from: 'flutter-app/assets/offline_bank/spelling.json', required: false },
  // Same bytes as the Dart constant in meaning_rules.g.dart: LF line ends, trimmed, one final newline
  // (scripts/gen_meaning_rules.mjs writes the trimmed JSON and a newline before the closing quotes).
  { path: 'meaning/meaning_rules.json', from: 'src/lib/meaningRules.json', required: true, asDartConstant: true },
  // Draft templates (docs/DRAFT_TEMPLATES.md). Optional, so packs stay valid for apps before 1.2.3, which
  // accept a listed file they do not read. Same bytes as the constant in draft_templates.g.dart.
  { path: 'drafts/templates.json', from: 'src/data/drafts/templates.json', required: false, asDartConstant: true },
  // Carried for the life-stage browser (roadmap 10.1); the app does not read it yet.
  { path: 'life_events/life_events.json', from: 'src/data/corpus/lifeEvents.json', required: false },
];

export const sha256Hex = (buf) => createHash('sha256').update(buf).digest('hex');

/** Reads the pack files from the repo (default) or from a folder laid out like the pack (--from). */
export function collectFiles(root, fromDir) {
  const files = [];
  for (const spec of PACK_FILES) {
    const src = fromDir ? path.join(fromDir, spec.path) : path.join(root, spec.from);
    if (!fs.existsSync(src)) {
      if (spec.required) throw new Error(`missing pack file ${spec.path} (${path.relative(root, src) || src})`);
      continue;
    }
    let bytes = fs.readFileSync(src);
    if (spec.asDartConstant) bytes = Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n').trimEnd() + '\n', 'utf8');
    files.push({ path: spec.path, bytes });
  }
  return files;
}

/** The numbers a guide may tell people to call. Any other number would be a rule, which only the corpus may state. */
const HELPLINES = new Set(['999', '109', '1098', '16699', '100', '16121']); // 100 telecom (BTRC), 16121 consumer rights

const compiles = (p, flags) => {
  try {
    new RegExp(p, flags);
    return true;
  } catch {
    return false;
  }
};

/** Problems in the everyday guides (offline_topic_guides.dart reads them); empty when they are fine. */
export function validateGuides(guides, provisionIds) {
  const out = [];
  if (guides?.schema !== 'mylaws-offline-guides/1') return [`schema ${guides?.schema}`];
  for (const list of ['everyday', 'topics']) {
    if (!Array.isArray(guides[list]) || guides[list].length === 0) {
      out.push(`${list}: no guides`);
      continue;
    }
    const ids = new Set();
    for (const g of guides[list]) {
      const bad = (m) => out.push(`${g?.id}: ${m}`);
      if (typeof g?.id !== 'string' || !g.id || ids.has(g.id)) bad('id missing or used twice');
      ids.add(g?.id);
      if (typeof g?.category !== 'string' || !g.category) bad('no category');
      const texts = [g?.title, g?.opener, ...(g?.next ? [g.next] : []), ...(Array.isArray(g?.steps) ? g.steps : [undefined])];
      for (const t of texts) {
        for (const lang of ['bn', 'en']) if (typeof t?.[lang] !== 'string' || !t[lang].trim()) bad(`a text has no ${lang}`);
      }
      for (const id of g?.sources ?? []) if (provisionIds && !provisionIds.has(id)) bad(`rests on unknown provision ${id}`);
      if (!Array.isArray(g?.when) || g.when.length === 0 || g.when.some((w) => !w?.all?.length)) bad('no pattern');
      else
        for (const p of g.when.flatMap((w) => [...w.all, ...(w.none ?? [])]))
          if (typeof p !== 'string' || !p || !compiles(p, 'u') || new RegExp(p, 'u').test('')) bad(`bad pattern ${p}`);
    }
  }
  return out;
}

/** Long numbers in a guide's text that are not a helpline (a wrong phone number is dangerous advice). */
export function unknownGuideNumbers(guides) {
  const latin = (s) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  return [...guides.everyday, ...guides.topics].flatMap((g) =>
    [g.title, g.opener, g.next, ...g.steps]
      .flatMap((t) => (t ? [t.bn, t.en] : []))
      .flatMap((t) => latin(t).match(/\d{3,}/g) ?? [])
      .filter((n) => !HELPLINES.has(n))
      .map((n) => `${g.id}: ${n}`)
  );
}

/** Problems in the spelling words (bangla_spelling.dart reads them); empty when they are fine. */
export function validateSpelling(s) {
  if (s?.schema !== 'mylaws-bangla-spelling/1') return [`schema ${s?.schema}`];
  const out = [];
  if (typeof s.known !== 'string' || s.known.split(' ').length < 2 || / {2}|^ | $/.test(s.known)) out.push('known: not a word list');
  if (typeof s.real !== 'string') out.push('real: not a word list');
  if (!Array.isArray(s.endings) || s.endings.some((e) => typeof e !== 'string' || !e)) out.push('endings');
  if (!Array.isArray(s.seen)) out.push('seen');
  else for (const [p, to] of s.seen) if (typeof to !== 'string' || !p || !compiles(p, '')) out.push(`seen: bad pattern ${p}`);
  return out;
}

/**
 * Everything the app would check at install time, and more. Returns { errors, warnings, counts, version }.
 * A pack with any error is never published.
 */
export function validateFiles(files, { root } = {}) {
  const errors = [];
  const warnings = [];
  const byPath = new Map(files.map((f) => [f.path, f]));
  const parsed = {};
  for (const spec of PACK_FILES) {
    const f = byPath.get(spec.path);
    if (!f) {
      if (spec.required) errors.push(`${spec.path}: missing`);
      continue;
    }
    if (f.bytes.length === 0) errors.push(`${spec.path}: empty`);
    try {
      parsed[spec.path] = JSON.parse(f.bytes.toString('utf8'));
    } catch (e) {
      errors.push(`${spec.path}: not valid JSON (${e.message})`);
    }
  }
  for (const f of files) {
    if (!PACK_FILES.some((s) => s.path === f.path)) errors.push(`${f.path}: not a known pack file`);
  }
  const version = parsed['corpus/version.json'];
  const provisions = parsed['corpus/provisions.json'];
  const acts = parsed['corpus/acts.json'];
  const procedures = parsed['corpus/procedures.json'];
  const bank = parsed['offline_bank/bank.json'];
  const concepts = parsed['offline_bank/concepts.json'];
  const flows = parsed['offline_bank/flows.json'];
  const rules = parsed['meaning/meaning_rules.json'];
  const lifeEvents = parsed['life_events/life_events.json'];

  if (version) {
    for (const k of ['corpusVersion', 'contentHash', 'publishedAt']) {
      if (typeof version[k] !== 'string' || !version[k]) errors.push(`corpus/version.json: ${k} missing`);
    }
    if (version.publishedAt && Number.isNaN(Date.parse(version.publishedAt))) {
      errors.push('corpus/version.json: publishedAt is not a date');
    }
  }
  const countCheck = (name, list, declared) => {
    if (!Array.isArray(list)) {
      errors.push(`corpus/${name}.json: not a list`);
      return;
    }
    if (typeof declared !== 'number') errors.push(`corpus/version.json: ${name} count missing`);
    else if (declared !== list.length) {
      errors.push(`corpus/${name}.json has ${list.length} rows, version.json says ${declared}`);
    }
  };
  if (version) {
    countCheck('provisions', provisions, version.provisionCount);
    countCheck('acts', acts, version.actsCount);
    countCheck('procedures', procedures, version.procedureCount);
  }
  if (Array.isArray(provisions)) {
    const ids = new Set();
    for (const p of provisions) {
      if (!p || typeof p.id !== 'string' || !p.id) {
        errors.push('corpus/provisions.json: a provision has no id');
        break;
      }
      if (ids.has(p.id)) errors.push(`corpus/provisions.json: duplicate id ${p.id}`);
      ids.add(p.id);
    }
    if (Array.isArray(procedures)) {
      for (const pr of procedures) {
        for (const id of pr.legalBasis ?? []) {
          if (!ids.has(id)) errors.push(`corpus/procedures.json: ${pr.id} rests on unknown provision ${id}`);
        }
      }
    }
  }
  if (bank) {
    if (!Array.isArray(bank.intents) || bank.intents.length === 0) errors.push('offline_bank/bank.json: no intents');
    if (version && bank.corpusVersion !== version.corpusVersion) {
      errors.push(`offline_bank/bank.json is for corpus ${bank.corpusVersion}, the pack is ${version?.corpusVersion}`);
    }
    if (version && bank.corpusHash && bank.corpusHash !== version.contentHash) {
      errors.push('offline_bank/bank.json corpusHash differs from corpus/version.json contentHash');
    }
  }
  if (concepts && (typeof concepts !== 'object' || Array.isArray(concepts))) errors.push('offline_bank/concepts.json: not an object');
  if (flows && (typeof flows !== 'object' || Array.isArray(flows))) errors.push('offline_bank/flows.json: not an object');
  if (rules) {
    if (rules.schema !== 'mylaws-meaning-rules/1') errors.push(`meaning/meaning_rules.json: schema ${rules.schema}`);
    let patterns = 0;
    const walk = (v, where) => {
      if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
      else if (v && typeof v === 'object') {
        for (const [k, x] of Object.entries(v)) {
          if (/patterns?$|^(question|answer|wrong|right|bad|good)$/i.test(k) && (typeof x === 'string' || Array.isArray(x))) {
            for (const p of [x].flat()) {
              if (typeof p !== 'string') continue;
              patterns++;
              try {
                new RegExp(p, 'iu');
              } catch (e) {
                errors.push(`meaning/meaning_rules.json ${where}.${k}: bad pattern (${e.message})`);
              }
            }
          } else walk(x, `${where}.${k}`);
        }
      }
    };
    walk(rules, '$');
    if (patterns === 0) errors.push('meaning/meaning_rules.json: no patterns found');
    if (root) {
      // Web and app must agree: the generated Dart constant should hold the same rules.
      const g = path.join(root, 'flutter-app/lib/core/services/offline_llm/meaning_rules.g.dart');
      if (fs.existsSync(g)) {
        const dart = fs.readFileSync(g, 'utf8');
        const lf = dart.replace(/\r\n/g, '\n');
        const inner = lf.slice(lf.indexOf("r'''\n") + 5, lf.lastIndexOf("'''"));
        const packRules = byPath.get('meaning/meaning_rules.json')?.bytes.toString('utf8');
        if (packRules !== undefined && inner !== packRules) {
          warnings.push('meaning rules differ from meaning_rules.g.dart (run node scripts/gen_meaning_rules.mjs)');
        }
      }
    }
  }
  const guides = parsed['offline_bank/guides.json'];
  let guideErrors = [];
  if (guides !== undefined) {
    const ids = Array.isArray(provisions) ? new Set(provisions.map((p) => p?.id)) : undefined;
    guideErrors = validateGuides(guides, ids);
    errors.push(...guideErrors.map((e) => `offline_bank/guides.json: ${e}`));
  }
  const spelling = parsed['offline_bank/spelling.json'];
  if (spelling !== undefined) errors.push(...validateSpelling(spelling).map((e) => `offline_bank/spelling.json: ${e}`));
  const drafts = parsed['drafts/templates.json'];
  if (drafts !== undefined) {
    // Every template must render, and every section it cites must be a provision of THIS pack's corpus.
    const ids = Array.isArray(provisions) ? new Set(provisions.map((p) => p?.id)) : undefined;
    const r = validateDraftTemplates(drafts, { provisionIds: ids });
    for (const e of r.errors) errors.push(`drafts/templates.json: ${e}`);
    for (const w of r.warnings) warnings.push(`drafts/templates.json: ${w}`);
    if (root) {
      const g = path.join(root, 'flutter-app/lib/domain/drafts/draft_templates.g.dart');
      if (fs.existsSync(g)) {
        const lf = fs.readFileSync(g, 'utf8').replace(/\r\n/g, '\n');
        const inner = lf.slice(lf.indexOf("r'''\n") + 5, lf.lastIndexOf("'''"));
        const packDrafts = byPath.get('drafts/templates.json')?.bytes.toString('utf8');
        if (packDrafts !== undefined && inner !== packDrafts) {
          warnings.push('draft templates differ from draft_templates.g.dart (run node scripts/gen_draft_templates.mjs)');
        }
      }
    }
  }
  if (guides !== undefined && guideErrors.length === 0) {
    for (const n of unknownGuideNumbers(guides)) warnings.push(`offline_bank/guides.json: number that is not a known helpline, ${n}`);
  }
  if (lifeEvents !== undefined && !Array.isArray(lifeEvents) && typeof lifeEvents !== 'object') {
    errors.push('life_events/life_events.json: not JSON data');
  }
  const counts = {
    provisions: Array.isArray(provisions) ? provisions.length : 0,
    acts: Array.isArray(acts) ? acts.length : 0,
    procedures: Array.isArray(procedures) ? procedures.length : 0,
    bankIntents: Array.isArray(bank?.intents) ? bank.intents.length : 0,
    guides: (guides?.everyday?.length ?? 0) + (guides?.topics?.length ?? 0),
    draftTemplates: Array.isArray(drafts?.templates) ? drafts.templates.length : 0,
  };
  return { errors, warnings, counts, version };
}

// ---------- deterministic tar.gz ----------

function octal(n, width) {
  return n.toString(8).padStart(width - 1, '0') + '\0';
}

function tarHeader(name, size, mtime) {
  if (Buffer.byteLength(name) > 99) throw new Error(`tar name too long: ${name}`);
  const h = Buffer.alloc(512, 0);
  h.write(name, 0, 100, 'utf8');
  h.write(octal(0o644, 8), 100, 8, 'ascii');
  h.write(octal(0, 8), 108, 8, 'ascii');
  h.write(octal(0, 8), 116, 8, 'ascii');
  h.write(octal(size, 12), 124, 12, 'ascii');
  h.write(octal(mtime, 12), 136, 12, 'ascii');
  h.fill(' ', 148, 156); // checksum placeholder
  h.write('0', 156, 1, 'ascii'); // regular file
  h.write('ustar\0', 257, 6, 'ascii');
  h.write('00', 263, 2, 'ascii');
  let sum = 0;
  for (const b of h) sum += b;
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  return h;
}

/** A ustar archive of [files] (sorted by path), gzip-compressed. Same input -> same bytes. */
export function buildArchive(files, mtimeSeconds) {
  const parts = [];
  for (const f of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    parts.push(tarHeader(f.path, f.bytes.length, mtimeSeconds));
    parts.push(f.bytes);
    const pad = (512 - (f.bytes.length % 512)) % 512;
    if (pad) parts.push(Buffer.alloc(pad, 0));
  }
  parts.push(Buffer.alloc(1024, 0));
  return zlib.gzipSync(Buffer.concat(parts), { level: 9 });
}

/** Reads back an archive made by [buildArchive] (used by validation and tests). */
export function readArchive(gz) {
  const tar = zlib.gunzipSync(gz);
  const out = [];
  let off = 0;
  while (off + 512 <= tar.length) {
    const h = tar.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    const name = h.subarray(0, 100).toString('utf8').replace(/\0.*$/s, '');
    const size = parseInt(h.subarray(124, 136).toString('ascii').replace(/\0.*$/s, '').trim(), 8);
    off += 512;
    out.push({ path: name, bytes: Buffer.from(tar.subarray(off, off + size)) });
    off += Math.ceil(size / 512) * 512;
  }
  return out;
}

// ---------- keys and signatures ----------

/** LAW_PACK_SIGNING_KEY is a base64 PKCS#8 DER Ed25519 private key (scripts/gen_law_pack_keys.mjs). */
export function privateKeyFromEnv(b64) {
  if (!b64) throw new Error('LAW_PACK_SIGNING_KEY is not set in .env (run node scripts/gen_law_pack_keys.mjs)');
  const key = createPrivateKey({ key: Buffer.from(b64, 'base64'), format: 'der', type: 'pkcs8' });
  if (key.asymmetricKeyType !== 'ed25519') throw new Error('LAW_PACK_SIGNING_KEY is not an Ed25519 key');
  return key;
}

export function rawPublicKey(keyObject) {
  const pub = keyObject.type === 'private' ? createPublicKey(keyObject) : keyObject;
  return pub.export({ format: 'der', type: 'spki' }).subarray(-32);
}

export const keyIdOf = (rawPub) => sha256Hex(rawPub).slice(0, 16);

export function publicKeyFromRaw(raw) {
  const spkiPrefix = Buffer.from('302a300506032b6570032100', 'hex');
  return createPublicKey({ key: Buffer.concat([spkiPrefix, Buffer.from(raw)]), format: 'der', type: 'spki' });
}

/** The served manifest: the payload's exact bytes (base64) and an Ed25519 signature over those bytes. */
export function signManifest(payload, privateKey) {
  const bytes = Buffer.from(JSON.stringify(payload, null, 1), 'utf8');
  const signature = sign(null, bytes, privateKey);
  const raw = rawPublicKey(privateKey);
  return {
    format: MANIFEST_FORMAT,
    keyId: keyIdOf(raw),
    payload: bytes.toString('base64'),
    signature: signature.toString('base64'),
  };
}

/** Returns the payload object if [envelope] is signed by one of [rawPublicKeys], else throws. */
export function openManifest(envelope, rawPublicKeys) {
  if (envelope?.format !== MANIFEST_FORMAT) throw new Error('not a law-pack manifest');
  const bytes = Buffer.from(envelope.payload ?? '', 'base64');
  const sig = Buffer.from(envelope.signature ?? '', 'base64');
  const ok = rawPublicKeys.some((raw) => verify(null, bytes, publicKeyFromRaw(raw), sig));
  if (!ok) throw new Error('manifest signature does not verify');
  return JSON.parse(bytes.toString('utf8'));
}

// ---------- building one pack ----------

export function defaultPackVersion(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}.${p(date.getUTCMonth() + 1)}.${p(date.getUTCDate())}.${p(date.getUTCHours())}${p(date.getUTCMinutes())}`;
}

/**
 * Builds the archive and the manifest payload. [notes] = { bn, en }: short, citizen-friendly release notes.
 */
export function buildPack({ files, packVersion, minAppVersion, notes, publishedAt = new Date(), revoked = [] }) {
  if (!PACK_VERSION_RE.test(packVersion)) throw new Error(`pack version ${packVersion} is not YYYY.MM.DD.HHMM[-tag]`);
  if (!/^\d+\.\d+\.\d+$/.test(minAppVersion)) throw new Error(`minAppVersion ${minAppVersion} is not x.y.z`);
  for (const lang of ['bn', 'en']) {
    const t = notes?.[lang];
    if (typeof t !== 'string' || !t.trim()) throw new Error(`release notes (${lang}) missing`);
    if (t.length > 280) throw new Error(`release notes (${lang}) longer than 280 characters`);
  }
  const version = JSON.parse(files.find((f) => f.path === 'corpus/version.json').bytes.toString('utf8'));
  const archive = buildArchive(files, Math.floor(Date.parse(version.publishedAt) / 1000));
  const archivePath = `packs/${packVersion}/${ARCHIVE_NAME}`;
  const counts = validateFiles(files).counts;
  const payload = {
    schemaVersion: SCHEMA_VERSION,
    packVersion,
    publishedAt: publishedAt.toISOString(),
    minAppVersion,
    corpusVersion: version.corpusVersion,
    contentHash: version.contentHash,
    corpusPublishedAt: version.publishedAt,
    archivePath,
    sizeBytes: archive.length,
    sha256: sha256Hex(archive),
    unpackedBytes: files.reduce((n, f) => n + f.bytes.length, 0),
    counts,
    files: [...files]
      .sort((a, b) => a.path.localeCompare(b.path))
      .map((f) => ({ path: f.path, sizeBytes: f.bytes.length, sha256: sha256Hex(f.bytes) })),
    releaseNotes: { bn: notes.bn.trim(), en: notes.en.trim() },
    revokedPackVersions: [...new Set(revoked)].filter((v) => v !== packVersion),
  };
  return { payload, archive };
}

// ---------- stores: a local folder (dry run) or R2 through the Cloudflare API ----------

export class LocalStore {
  constructor(dir) {
    this.dir = dir;
    this.label = `local folder ${dir}`;
  }
  async get(key) {
    const f = path.join(this.dir, key);
    return fs.existsSync(f) ? fs.readFileSync(f) : null;
  }
  async put(key, bytes) {
    const f = path.join(this.dir, key);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, bytes);
  }
}

export class R2Store {
  constructor({ account, token, bucket }) {
    this.base = `https://api.cloudflare.com/client/v4/accounts/${account}/r2/buckets/${bucket}/objects/`;
    this.headers = { Authorization: `Bearer ${token}` };
    this.label = `R2 bucket ${bucket}`;
  }
  async get(key) {
    const r = await fetch(this.base + encodeURIComponent(key), { headers: this.headers });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`R2 GET ${key}: HTTP ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
  }
  async put(key, bytes, contentType = 'application/octet-stream') {
    const r = await fetch(this.base + encodeURIComponent(key), {
      method: 'PUT',
      headers: { ...this.headers, 'Content-Type': contentType },
      body: bytes,
    });
    if (!r.ok) throw new Error(`R2 PUT ${key}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  }
}

export function readEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}
