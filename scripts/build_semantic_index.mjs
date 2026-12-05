import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const workspaceDir = process.cwd();
const CORPUS_DIR = path.join(workspaceDir, 'src/data/corpus');
const OUTPUT_PATH = path.join(CORPUS_DIR, 'semantic_index.json');
const MODEL = 'models/gemini-embedding-001';
const DIM = 256;
const BATCH_SIZE = 45;

function loadEnvKey(varName) {
  if (process.env[varName]?.trim()) return process.env[varName].trim();
  for (const envFile of ['.env.local', '.env']) {
    const p = path.join(workspaceDir, envFile);
    if (!fs.existsSync(p)) continue;
    const raw = fs.readFileSync(p, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      if (trimmed.slice(0, eq).trim() === varName) {
        const val = trimmed.slice(eq + 1).trim();
        if (val) return val;
      }
    }
  }
  return '';
}

function buildSemanticDocumentText(cp, act) {
  const actName = [act?.name?.bn, act?.name?.en].filter(Boolean).join(' / ');
  const digest = cp.modelDigest
    ? [cp.modelDigest.coreRuleBn, cp.modelDigest.coreRuleEn, cp.modelDigest.appliesWhen, cp.modelDigest.forum]
        .filter(Boolean)
        .join(' | ')
    : '';
  const explanation = [cp.plainExplanation?.bn, cp.plainExplanation?.en].filter(Boolean).join(' | ');
  const keywords = (cp.keywords || []).slice(0, 8).join(', ');

  return [
    `${actName} (${cp.sectionNumber})`,
    `${cp.title?.bn || ''} | ${cp.title?.en || ''}`,
    digest,
    explanation.slice(0, 220),
    keywords,
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 850);
}

function quantizeUnitVectorToInt8Base64(values) {
  let normSq = 0;
  for (let i = 0; i < values.length; i += 1) {
    normSq += values[i] * values[i];
  }
  const norm = Math.sqrt(normSq) || 1;
  const normalized = new Float32Array(values.length);
  let maxAbs = 0;
  for (let i = 0; i < values.length; i += 1) {
    const u = values[i] / norm;
    normalized[i] = u;
    const a = Math.abs(u);
    if (a > maxAbs) maxAbs = a;
  }
  const scale = maxAbs > 0 ? maxAbs / 127 : 1;
  const buf = Buffer.allocUnsafe(values.length);
  for (let i = 0; i < values.length; i += 1) {
    const q = Math.max(-127, Math.min(127, Math.round(normalized[i] / scale)));
    buf.writeInt8(q, i);
  }
  return { scale: Number(scale.toFixed(7)), vecB64: buf.toString('base64'), unit: normalized };
}

function decodeInt8UnitVector(vecB64, scale) {
  const buf = Buffer.from(vecB64, 'base64');
  const arr = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i += 1) {
    arr[i] = buf.readInt8(i) * scale;
  }
  return arr;
}

async function embedBatch(apiKey, texts) {
  const url = `https://generativelanguage.googleapis.com/v1beta/${MODEL}:batchEmbedContents?key=${encodeURIComponent(apiKey)}`;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: texts.map((text) => ({
          model: MODEL,
          content: { parts: [{ text }] },
          taskType: 'RETRIEVAL_DOCUMENT',
          outputDimensionality: DIM,
        })),
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (res.ok) {
      const data = await res.json();
      if (!Array.isArray(data.embeddings) || data.embeddings.length !== texts.length) {
        throw new Error(`Unexpected embeddings count: ${data.embeddings?.length} vs ${texts.length}`);
      }
      return data.embeddings.map((e) => e.values);
    }

    const errTxt = await res.text().catch(() => '');
    if ((res.status === 429 || res.status >= 500) && attempt < 6) {
      const retryMatch = errTxt.match(/retry in\s+([\d.]+)s/i);
      const waitMs = retryMatch
        ? Math.min(Math.ceil((Number(retryMatch[1]) + 2) * 1000), 65000)
        : 3000 * attempt;
      console.warn(`Batch retry ${attempt} after HTTP ${res.status} (waiting ${Math.round(waitMs / 1000)}s)...`);
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }
    throw new Error(`Gemini batchEmbedContents failed (${res.status}): ${errTxt.slice(0, 400)}`);
  }
  throw new Error('Exhausted retries in embedBatch');
}

function writeIndexFile(corpusVersion, vectorsOut) {
  const payload = {
    schema: 'mylaws-semantic-v1',
    model: MODEL,
    dim: DIM,
    quantization: 'int8-unit',
    corpusVersion,
    generatedAt: new Date().toISOString(),
    count: vectorsOut.length,
    vectors: vectorsOut,
  };
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload), 'utf8');
}

async function main() {
  const apiKey = loadEnvKey('GEMINI_API_KEY');
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing in environment or .env');
  }

  const acts = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'acts.json'), 'utf8'));
  const provisions = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'provisions.json'), 'utf8'));
  const version = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, 'version.json'), 'utf8'));
  const actMap = new Map(acts.map((a) => [a.id, a]));

  const existingMap = new Map();
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      const existing = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
      if (existing.model === MODEL && existing.dim === DIM && Array.isArray(existing.vectors)) {
        for (const item of existing.vectors) {
          existingMap.set(item.id, item);
        }
      }
    } catch {
      // Ignore corrupt prior index
    }
  }

  const items = provisions.map((cp) => {
    const act = actMap.get(cp.actId);
    const docText = buildSemanticDocumentText(cp, act);
    const textHash = crypto.createHash('sha256').update(docText).digest('hex').slice(0, 16);
    const prior = existingMap.get(cp.id);
    return {
      cp,
      docText,
      textHash,
      cached: prior && prior.textHash === textHash ? prior : null,
    };
  });

  const toEmbed = items.filter((it) => !it.cached);
  console.log(`Semantic Index Builder (${MODEL}): ${provisions.length} provisions (${toEmbed.length} to embed, ${items.length - toEmbed.length} cached)...`);

  const embeddedById = new Map();
  for (let i = 0; i < toEmbed.length; i += BATCH_SIZE) {
    const batch = toEmbed.slice(i, i + BATCH_SIZE);
    const vectors = await embedBatch(
      apiKey,
      batch.map((b) => b.docText)
    );
    for (let j = 0; j < batch.length; j += 1) {
      const q = quantizeUnitVectorToInt8Base64(vectors[j]);
      embeddedById.set(batch[j].cp.id, {
        id: batch[j].cp.id,
        textHash: batch[j].textHash,
        scale: q.scale,
        vecB64: q.vecB64,
        unit: q.unit,
      });
    }
    const done = Math.min(i + BATCH_SIZE, toEmbed.length);
    console.log(`  Embedded ${done}/${toEmbed.length}`);

    // Save partial checkpoint on every batch so interrupted runs resume cleanly
    const partial = items
      .map((it) => {
        const entry = it.cached || embeddedById.get(it.cp.id);
        return entry
          ? { id: entry.id, textHash: entry.textHash, scale: entry.scale, vecB64: entry.vecB64, neighbors: entry.neighbors || [] }
          : null;
      })
      .filter(Boolean);
    writeIndexFile(version.corpusVersion, partial);

    if (i + BATCH_SIZE < toEmbed.length) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  const entries = items.map((it) => {
    if (it.cached) {
      return {
        id: it.cp.id,
        legalStatus: it.cp.legalStatus || 'active',
        textHash: it.textHash,
        scale: it.cached.scale,
        vecB64: it.cached.vecB64,
        unit: decodeInt8UnitVector(it.cached.vecB64, it.cached.scale),
      };
    }
    const fresh = embeddedById.get(it.cp.id);
    return {
      id: it.cp.id,
      legalStatus: it.cp.legalStatus || 'active',
      textHash: fresh.textHash,
      scale: fresh.scale,
      vecB64: fresh.vecB64,
      unit: fresh.unit,
    };
  });

  console.log('Computing precomputed top-4 semantic neighbors...');
  const vectorsOut = entries.map((src, idx) => {
    const uA = src.unit;
    const top = [];
    for (let j = 0; j < entries.length; j += 1) {
      if (j === idx || entries[j].legalStatus === 'repealed') continue;
      const uB = entries[j].unit;
      let dot = 0;
      for (let d = 0; d < DIM; d += 1) {
        dot += uA[d] * uB[d];
      }
      if (top.length < 4 || dot > top[top.length - 1].score) {
        top.push({ id: entries[j].id, score: dot });
        top.sort((a, b) => b.score - a.score);
        if (top.length > 4) top.length = 4;
      }
    }
    return {
      id: src.id,
      textHash: src.textHash,
      scale: src.scale,
      vecB64: src.vecB64,
      neighbors: top.map((t) => t.id),
    };
  });

  writeIndexFile(version.corpusVersion, vectorsOut);
  const sizeKb = (fs.statSync(OUTPUT_PATH).size / 1024).toFixed(1);
  console.log(`Saved ${OUTPUT_PATH} (${vectorsOut.length} vectors, ${sizeKb} KB).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
