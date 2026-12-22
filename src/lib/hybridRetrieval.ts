import fs from 'fs';
import path from 'path';
import { provisions, type Provision } from '../data/legal';
import { intentCategories, normalize, retrieve, searchVariant, tokens, type Match } from './retrieval';
import { logEvent, errorFields } from './log';
import {
  civilRegistrationDetails,
  isCivilRegistrationDetailAct,
  ALL_CIVIL_REGISTRATION_DETAILS,
  nidDetails,
  nidNoticeAnswersDetails,
  nidSectionAnswersDetails,
  noticeAnswersDetails,
  passportDetails,
  passportNoticeAnswersDetails,
  passportSectionAnswersDetails,
  sectionAnswersDetails,
} from './queryLexicon';

interface SemanticIndexEntry {
  id: string;
  textHash: string;
  scale: number;
  vecB64: string;
  neighbors?: string[];
}

interface SemanticIndexFile {
  schema: string;
  model: string;
  dim: number;
  quantization: string;
  corpusVersion: string;
  count: number;
  vectors: SemanticIndexEntry[];
}

interface LoadedSemanticStore {
  model: string;
  dim: number;
  entries: Array<{
    id: string;
    provision: Provision;
    neighbors: string[];
  }>;
  matrix: Float32Array;
  neighborsById: Map<string, string[]>;
}

const FUNDAMENTAL_RIGHTS_CONSTITUTION_IDS = new Set([
  'constitution-26', 'constitution-27', 'constitution-28', 'constitution-29', 'constitution-30',
  'constitution-31', 'constitution-32', 'constitution-33', 'constitution-34', 'constitution-35',
  'constitution-36', 'constitution-37', 'constitution-38', 'constitution-39', 'constitution-40',
  'constitution-41', 'constitution-42', 'constitution-43', 'constitution-44',
  'constitution-102-1', 'constitution-102-2',
]);

// =========================================================================
// Ranker 2: Zero-Quota Subword Character N-Gram + ModelDigest Semantic Index
// =========================================================================
function buildSubwordNgrams(text: string): Map<string, number> {
  const clean = normalize(text);
  const counts = new Map<string, number>();
  if (!clean) return counts;

  const words = clean.split(' ').filter((w) => w.length >= 2);
  for (const w of words) {
    const padded = `_${w}_`;
    // 3-char and 4-char subword n-grams capture Bengali compound morphology, inflections, and Banglish typos
    for (const n of [3, 4]) {
      if (padded.length < n) continue;
      for (let i = 0; i <= padded.length - n; i += 1) {
        const ng = padded.slice(i, i + n);
        counts.set(ng, (counts.get(ng) ?? 0) + 1);
      }
    }
  }
  return counts;
}

interface SubwordDoc {
  provision: Provision;
  tfidf: Map<string, number>;
  norm: number;
}

let subwordDocsCache: SubwordDoc[] | null = null;
let subwordIdfCache: Map<string, number> | null = null;

function ensureSubwordIndex(): { docs: SubwordDoc[]; idf: Map<string, number> } {
  if (subwordDocsCache && subwordIdfCache) {
    return { docs: subwordDocsCache, idf: subwordIdfCache };
  }

  const rawTermMaps = provisions.map((p) => {
    const text = [
      p.title.bn,
      p.title.en,
      p.act.bn,
      p.act.en,
      p.modelDigest?.coreRuleBn || '',
      p.modelDigest?.coreRuleEn || '',
      p.modelDigest?.appliesWhen || '',
      ...(p.keywords || []).slice(0, 10),
    ].join(' ');
    return { provision: p, raw: buildSubwordNgrams(text) };
  });

  const df = new Map<string, number>();
  for (const doc of rawTermMaps) {
    for (const ng of doc.raw.keys()) {
      df.set(ng, (df.get(ng) ?? 0) + 1);
    }
  }

  const N = provisions.length;
  const idf = new Map<string, number>();
  for (const [ng, freq] of df.entries()) {
    // Ignore ultra-ubiquitous character trigrams (>35% of corpus) to maximize signal-to-noise
    if (freq > N * 0.35) continue;
    idf.set(ng, Math.log(1 + (N - freq + 0.5) / (freq + 0.5)));
  }

  const docs: SubwordDoc[] = rawTermMaps.map(({ provision, raw }) => {
    const tfidf = new Map<string, number>();
    let normSq = 0;
    for (const [ng, c] of raw.entries()) {
      const w = idf.get(ng);
      if (!w) continue;
      const val = (1 + Math.log(c)) * w;
      tfidf.set(ng, val);
      normSq += val * val;
    }
    return { provision, tfidf, norm: Math.sqrt(normSq) || 1 };
  });

  subwordDocsCache = docs;
  subwordIdfCache = idf;
  return { docs, idf };
}

function searchSubwordSemantic(
  query: string,
  guards: {
    asksHistoricalOrRepealed: boolean;
    asksConstitution: boolean;
    asksEpz: boolean;
    asksDhaka: boolean;
    /** Wave 1.1: the question asks a fee / online / correction detail that the ORGBDR notices answer */
    civilRegDetails?: string[];
    /** Wave 1.3: the question asks a correction / documents / lost-reissue / portal detail that the EC NID notices answer */
    nidDetails?: string[];
    /** Wave 1.4: the question asks a fee / documents / helpline detail that the DIP e-Passport notices answer */
    passportDetails?: string[];
    intents: string[];
  },
  topK: number
): Array<{ provision: Provision; cos: number }> {
  const { docs, idf } = ensureSubwordIndex();
  const qCounts = buildSubwordNgrams(query);
  if (qCounts.size === 0) return [];

  const qVec = new Map<string, number>();
  let qNormSq = 0;
  for (const [ng, c] of qCounts.entries()) {
    const w = idf.get(ng);
    if (!w) continue;
    const val = (1 + Math.log(c)) * w;
    qVec.set(ng, val);
    qNormSq += val * val;
  }
  const qNorm = Math.sqrt(qNormSq);
  if (qNorm === 0) return [];

  const scored: Array<{ provision: Provision; cos: number }> = [];
  for (const doc of docs) {
    const p = doc.provision;
    if (guards.intents.length > 0) {
      const cats = p.categories && p.categories.length > 0 ? p.categories : [p.category];
      if (!cats.some((c) => guards.intents.includes(c))) continue;
    }

    let dot = 0;
    for (const [ng, qVal] of qVec.entries()) {
      const dVal = doc.tfidf.get(ng);
      if (dVal) dot += qVal * dVal;
    }
    if (dot <= 0) continue;

    let cos = dot / (qNorm * doc.norm);
    if (p.legalStatus === 'repealed' && !guards.asksHistoricalOrRepealed) cos *= 0.68;
    if (p.actId === 'act_constitution_1972' && !guards.asksConstitution && !FUNDAMENTAL_RIGHTS_CONSTITUTION_IDS.has(p.id)) {
      cos *= 0.72;
    }
    if (p.actId === 'act_epz_labour_2019') {
      cos *= guards.asksEpz ? 1.15 : 0.55;
    }
    if (p.actId === 'act_dmp_1976') {
      cos *= guards.asksDhaka ? 1.08 : 0.62;
    }
    if (isCivilRegistrationDetailAct(p.actId) && !noticeAnswersDetails(p.id, guards.civilRegDetails || [])) {
      cos *= 0.7;
    }
    if (sectionAnswersDetails(p.id, guards.civilRegDetails || [])) {
      cos *= 1.15;
    }
    if (p.actId === 'act_nid_official_notices' && !nidNoticeAnswersDetails(p.id, guards.nidDetails || [])) {
      cos *= 0.7;
    }
    if (nidSectionAnswersDetails(p.id, guards.nidDetails || [])) {
      cos *= 1.15;
    }
    if (p.actId === 'act_dip_official_notices' && !passportNoticeAnswersDetails(p.id, guards.passportDetails || [])) {
      cos *= 0.7;
    }
    if (passportSectionAnswersDetails(p.id, guards.passportDetails || [])) {
      cos *= 1.15;
    }

    if (cos >= 0.12) {
      scored.push({ provision: p, cos });
    }
  }

  scored.sort((a, b) => b.cos - a.cos);
  return scored.slice(0, topK);
}

// =========================================================================
// Ranker 3: Optional Full Dense Gemini Vector Index (auto-enabled at >=90% coverage)
// =========================================================================
let cachedStore: LoadedSemanticStore | null | undefined;
let embedCircuitOpenUntil = 0;
const queryVecCache = new Map<string, Float32Array>();
const QUERY_VEC_CACHE_MAX = 400;

function loadSemanticStore(): LoadedSemanticStore | null {
  if (cachedStore !== undefined) return cachedStore;

  const candidates = [
    path.resolve(process.cwd(), 'src/data/corpus/semantic_index.json'),
    path.resolve(process.cwd(), 'public/packs/mylaws_semantic_vectors_int8.json'),
  ];

  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    cachedStore = null;
    return null;
  }

  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as SemanticIndexFile;
    if (!Array.isArray(raw.vectors) || raw.vectors.length < provisions.length * 0.9 || !raw.dim) {
      cachedStore = null;
      return null;
    }

    const provisionMap = new Map(provisions.map((p) => [p.id, p]));
    const validEntries: LoadedSemanticStore['entries'] = [];
    const dim = raw.dim;
    const tempRows: Float32Array[] = [];
    const neighborsById = new Map<string, string[]>();

    for (const item of raw.vectors) {
      const p = provisionMap.get(item.id);
      if (!p || !item.vecB64) continue;

      const buf = Buffer.from(item.vecB64, 'base64');
      if (buf.length !== dim) continue;

      const row = new Float32Array(dim);
      for (let i = 0; i < dim; i += 1) {
        row[i] = buf.readInt8(i) * item.scale;
      }
      tempRows.push(row);
      const nb = Array.isArray(item.neighbors) ? item.neighbors : [];
      neighborsById.set(item.id, nb);
      validEntries.push({ id: item.id, provision: p, neighbors: nb });
    }

    const matrix = new Float32Array(validEntries.length * dim);
    for (let i = 0; i < tempRows.length; i += 1) {
      matrix.set(tempRows[i], i * dim);
    }

    cachedStore = {
      model: raw.model || 'models/gemini-embedding-001',
      dim,
      entries: validEntries,
      matrix,
      neighborsById,
    };
    return cachedStore;
  } catch (err) {
    logEvent('warn', 'semantic_index_unavailable', errorFields(err));
    cachedStore = null;
    return null;
  }
}

/** How often the dense ranker actually ran (the index can be missing, or query embedding can fail). */
const denseStats = { indexLoaded: false, queries: 0, embedded: 0 };
export function getDenseStats(): { indexLoaded: boolean; queries: number; embedded: number } {
  return { ...denseStats };
}

/** Resets in-memory semantic index and query vector cache (for tests). */
export function resetHybridSearchCache(): void {
  cachedStore = undefined;
  embedCircuitOpenUntil = 0;
  queryVecCache.clear();
  denseStats.indexLoaded = false;
  denseStats.queries = 0;
  denseStats.embedded = 0;
}

/** Returns top precomputed semantic/related neighbors for a provision (supports 1-hop context expansion). */
export function getSemanticNeighbors(provisionId: string): string[] {
  const store = loadSemanticStore();
  const fromDense = store?.neighborsById.get(provisionId);
  if (fromDense && fromDense.length > 0) return fromDense;

  const p = provisions.find((item) => item.id === provisionId);
  if (!p) return [];
  const subMatches = searchSubwordSemantic(
    `${p.title.bn} ${p.title.en} ${p.modelDigest?.coreRuleBn || ''}`,
    {
      asksHistoricalOrRepealed: false,
      asksConstitution: p.actId === 'act_constitution_1972',
      asksEpz: p.actId === 'act_epz_labour_2019',
      asksDhaka: p.actId === 'act_dmp_1976',
      civilRegDetails: isCivilRegistrationDetailAct(p.actId) ? ALL_CIVIL_REGISTRATION_DETAILS : [],
      nidDetails: p.actId === 'act_nid_official_notices' ? ['correction', 'documents', 'lost', 'online'] : [],
      passportDetails: p.actId === 'act_dip_official_notices' ? ['fee', 'documents', 'helpline'] : [],
      intents: [],
    },
    6
  );
  return subMatches
    .map((m) => m.provision.id)
    .filter((id) => id !== provisionId)
    .slice(0, 4);
}

async function embedQueryVector(query: string, model: string, dim: number): Promise<Float32Array | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (Date.now() < embedCircuitOpenUntil) return null;

  const cacheKey = `${model}:${dim}:${query.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')}`;
  const cached = queryVecCache.get(cacheKey);
  if (cached) return cached;

  try {
    const modelPath = model.startsWith('models/') ? model : `models/${model}`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${modelPath}:embedContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelPath,
          content: { parts: [{ text: query.slice(0, 1200) }] },
          taskType: 'RETRIEVAL_QUERY',
          outputDimensionality: dim,
        }),
        signal: AbortSignal.timeout(2500),
      }
    );

    if (!res.ok) {
      if (res.status === 401 || res.status === 402 || res.status === 403) {
        embedCircuitOpenUntil = Date.now() + 15 * 60 * 1000;
      } else if (res.status === 429) {
        embedCircuitOpenUntil = Date.now() + 90 * 1000;
      } else {
        embedCircuitOpenUntil = Date.now() + 45 * 1000;
      }
      return null;
    }

    const data = await res.json();
    const values: number[] | undefined = data?.embedding?.values;
    if (!Array.isArray(values) || values.length !== dim) {
      return null;
    }

    let normSq = 0;
    for (let i = 0; i < dim; i += 1) {
      normSq += values[i] * values[i];
    }
    const norm = Math.sqrt(normSq) || 1;
    const vec = new Float32Array(dim);
    for (let i = 0; i < dim; i += 1) {
      vec[i] = values[i] / norm;
    }

    if (queryVecCache.size >= QUERY_VEC_CACHE_MAX) {
      const oldest = queryVecCache.keys().next().value;
      if (oldest) queryVecCache.delete(oldest);
    }
    queryVecCache.set(cacheKey, vec);
    return vec;
  } catch {
    embedCircuitOpenUntil = Date.now() + 30 * 1000;
    return null;
  }
}

/**
 * Multi-Signal Hybrid Search Engine:
 * Fuses Ranker 1 (Lexical BM25 + Bangla Stemmer), Ranker 2 (Zero-Quota Subword Character N-Gram +
 * ModelDigest Semantic Cosine), and optional Ranker 3 (Dense Gemini Vectors when >=90% indexed)
 * via Reciprocal Rank Fusion (RRF), preserving strict out-of-scope rejection.
 */
export async function retrieveHybrid(query: string, limit = 5): Promise<Match[]> {
  if (tokens(query).length === 0) return [];

  const expanded = searchVariant(query);
  const guards = {
    asksHistoricalOrRepealed: /\b(repeal|abolished|2023|2018|1982|section\s*25|cyber\s*security\s*act|digital\s*security\s*act|drugs\s*control)\b|বাতিল|রহিত|২০২৩|২০১৮|১৯৮২|সাইবার\s*নিরাপত্তা|ডিজিটাল\s*নিরাপত্তা/i.test(query),
    asksConstitution: /\b(constitution|article|ombudsman|emergency|voter|election\s*commission|administrative\s*tribunal|state\s*religion|state\s*language|ordinance|writ|supremacy|parliament|president)\b|সংবিধান|অনুচ্ছেদ|ন্যায়পাল|জরুরি\s*অবস্থা|ভোটার|নির্বাচন|প্রশাসনিক\s*ট্রাইব্যুনাল|রাষ্ট্রধর্ম|রাষ্ট্রভাষা|ক্ষমতার\s*মালিক|মৌলিক\s*নীতি|সংসদ|রাষ্ট্রপতি|অধ্যাদেশ|রিট/i.test(query),
    asksEpz: /\b(epz|bepza|export\s*processing)\b|ইপিজেড|বেপজা/i.test(query),
    asksDhaka: /\b(dhaka|dmp|mirpur|gulshan|uttara|dhanmondi|banani|motijheel|mohammadpur|tejg[a-z]+)\b|ঢাকা|ডিএমপি|মিরপুর|গুলশান|উত্তরা|ধানমন্ডি|বনানী|মতিঝিল|মোহাম্মদপুর/i.test(query),
    civilRegDetails: civilRegistrationDetails(query),
    nidDetails: nidDetails(query),
    passportDetails: passportDetails(query),
    intents: intentCategories(expanded),
  };

  const poolLimit = Math.max(limit * 4, 20);
  const lexMatches = retrieve(query, poolLimit);
  const subwordMatches = searchSubwordSemantic(expanded, guards, poolLimit);

  // Optional Dense Gemini Vector Ranking (only when full corpus coverage is available)
  let denseMatches: Array<{ provision: Provision; cos: number }> = [];
  const store = loadSemanticStore();
  if (store) {
    denseStats.indexLoaded = true;
    denseStats.queries += 1;
    const qVec = await embedQueryVector(query, store.model, store.dim);
    if (qVec) denseStats.embedded += 1;
    if (qVec) {
      const dim = store.dim;
      const scored: Array<{ provision: Provision; cos: number }> = [];
      for (let i = 0; i < store.entries.length; i += 1) {
        const entry = store.entries[i];
        const p = entry.provision;
        const offset = i * dim;
        let cos = 0;
        for (let d = 0; d < dim; d += 1) {
          cos += store.matrix[offset + d] * qVec[d];
        }
        if (p.legalStatus === 'repealed' && !guards.asksHistoricalOrRepealed) cos *= 0.72;
        if (p.actId === 'act_constitution_1972' && !guards.asksConstitution && !FUNDAMENTAL_RIGHTS_CONSTITUTION_IDS.has(p.id)) {
          cos *= 0.78;
        }
        if (p.actId === 'act_epz_labour_2019') cos *= guards.asksEpz ? 1.1 : 0.65;
        if (p.actId === 'act_dmp_1976') cos *= guards.asksDhaka ? 1.06 : 0.72;
        if (isCivilRegistrationDetailAct(p.actId) && !noticeAnswersDetails(p.id, guards.civilRegDetails || [])) cos *= 0.8;
        if (p.actId === 'act_nid_official_notices' && !nidNoticeAnswersDetails(p.id, guards.nidDetails || [])) cos *= 0.8;
        if (p.actId === 'act_dip_official_notices' && !passportNoticeAnswersDetails(p.id, guards.passportDetails || [])) cos *= 0.8;
        if (cos >= 0.56) scored.push({ provision: p, cos });
      }
      scored.sort((a, b) => b.cos - a.cos);
      denseMatches = scored.slice(0, poolLimit);
    }
  }

  // Out-of-scope safety guard (prevents unrelated science/astronomy/cooking queries from leaking low-confidence matches)
  const isClearlyNonLegal = /\b(chocolate\s*cake|recipe|bake|oven|black\s*hole|galaxy|stars|astronomy|photosynthesis|quantum)\b|নক্ষত্র|মহাকাশ\s*বিজ্ঞান|ছায়াপথ|কেক\s*বানানোর|রান্নার\s*রেসিপি/i.test(query) &&
    !/আইন|ধারা|মামলা|জেল|জরিমানা|অধিকার|আদালত|পুলিশ|জিডি|\b(law|act|section|court|police|complaint|rights|fine|jail|sued?)\b/i.test(query);
  if (isClearlyNonLegal) {
    return [];
  }

  const topSubCos = subwordMatches[0]?.cos ?? 0;
  const topDenseCos = denseMatches[0]?.cos ?? 0;
  if (lexMatches.length === 0 && topSubCos < 0.28 && topDenseCos < 0.64) {
    return [];
  }

  const RRF_K = 60;
  const fused = new Map<string, { provision: Provision; score: number; modalHits: number }>();

  const addRankList = (items: Array<{ provision: Provision }>, weight: number) => {
    items.forEach((item, idx) => {
      const rrf = weight / (RRF_K + idx + 1);
      const existing = fused.get(item.provision.id);
      if (existing) {
        existing.score += rrf;
        existing.modalHits += 1;
      } else {
        fused.set(item.provision.id, {
          provision: item.provision,
          score: rrf,
          modalHits: 1,
        });
      }
    });
  };

  addRankList(lexMatches, 1.75);
  // Filter subword hits strictly to strong overlap so off-topic n-grams never crowd out exact legal matches
  addRankList(subwordMatches.filter((m) => m.cos >= 0.14), 0.55);
  if (denseMatches.length > 0) {
    addRankList(denseMatches, 1.05);
  }

  // "Short title / commencement" sections share the act's name and keywords, so they match
  // almost any query about that act while telling the citizen nothing actionable. Demote them unless the
  // user is asking about the act itself or a definition.
  const asksActMeta = /\b(short\s*title|commencement|definition|defined|meaning\s+of|interpretation)\b|সংজ্ঞা|শিরোনাম|প্রবর্তন|অর্থ\s*কী/i.test(query);
  // (Definitions are NOT demoted: "is a government officer a 'worker'?" is answered by a definition.)
  const isBoilerplateSection = (p: Provision) => /^short\s*title/i.test(p.title?.en || '');

  return [...fused.values()]
    .map((entry) => ({
      provision: entry.provision,
      // Reward consensus across independent rankers
      score:
        (entry.score + (entry.modalHits > 1 ? 0.006 * (entry.modalHits - 1) : 0)) *
        (!asksActMeta && isBoilerplateSection(entry.provision) ? 0.45 : 1),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
