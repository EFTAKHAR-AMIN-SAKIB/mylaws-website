import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { retrieveHybrid, getSemanticNeighbors, getDenseStats, resetHybridSearchCache } from '../src/lib/hybridRetrieval';
import { HELDOUT_BENCHMARK_CASES } from './heldout_benchmark.test';

const SAVED_ENV = { ...process.env };

describe('Hybrid Search Engine (BM25 + Subword/Digest Cosine + Optional Dense RRF)', () => {
  beforeEach(() => {
    resetHybridSearchCache();
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetHybridSearchCache();
    process.env = { ...SAVED_ENV };
  });

  it('retrieves accurate sources for colloquial Bangla, spelling variations & Banglish typos via Hybrid RRF', async () => {
    const typoSalary = await retrieveHybrid('মালিক চাকুরীর বেতন ঠিকমত দেয় না দুই মাস হলো', 5);
    expect(typoSalary.some((m) => m.provision.id === 'labour-123' || m.provision.id === 'labour-132')).toBe(true);

    const arrestNoPapers = await retrieveHybrid('পুলিশ রাতে কাগজপত্র ছাড়া বাসা থেকে তুলে নিয়ে গেছে', 5);
    expect(arrestNoPapers.some((m) => ['crpc-46a', 'crpc-54', 'crpc-61', 'constitution-33'].includes(m.provision.id))).toBe(true);

    const wppfProfit = await retrieveHybrid('বড় ফ্যাক্টরি বছরের লাভের টাকা থেকে শ্রমিকদের অংশ দেয় না', 5);
    expect(wppfProfit.some((m) => m.provision.id === 'labour-232' || m.provision.id === 'labour-234' || m.provision.id === 'labour-123')).toBe(true);

    const gamblingPromo = await retrieveHybrid('ইউটিউবার অনলাইন বেটিং অ্যাপের বিজ্ঞাপন দিয়ে মানুষ ঠকাচ্ছে', 5);
    expect(gamblingPromo.some((m) => m.provision.id.startsWith('gambling-'))).toBe(true);
  });

  it('maintains >= 96% Top-3 and 100% Top-5 accuracy on held-out in-scope benchmark questions', async () => {
    const inScope = HELDOUT_BENCHMARK_CASES.filter((q) => q.categoryType !== 'out_of_scope');
    let top3Hits = 0;
    let top5Hits = 0;

    for (const q of inScope) {
      const results = await retrieveHybrid(q.text, 5);
      const top3Ids = results.slice(0, 3).map((r) => r.provision.id);
      const top5Ids = results.map((r) => r.provision.id);
      if (top3Ids.some((id) => q.expectedSourceIds.includes(id))) top3Hits += 1;
      if (top5Ids.some((id) => q.expectedSourceIds.includes(id))) top5Hits += 1;
    }

    const acc3 = (top3Hits / inScope.length) * 100;
    const acc5 = (top5Hits / inScope.length) * 100;
    console.log(`HYBRID HELD-OUT: Top-3 ${top3Hits}/${inScope.length} (${acc3.toFixed(1)}%) | Top-5 ${top5Hits}/${inScope.length} (${acc5.toFixed(1)}%)`);
    expect(acc3).toBeGreaterThanOrEqual(96);
    expect(acc5).toBe(100);
  });

  it('rejects completely out-of-scope queries cleanly without returning unrelated laws', async () => {
    expect(await retrieveHybrid('how to bake a chocolate cake in oven with butter', 5)).toEqual([]);
    expect(await retrieveHybrid('নক্ষত্র কীভাবে তৈরি হয় মহাকাশ বিজ্ঞানে?', 5)).toEqual([]);
  });

  it('gracefully handles mocked 429 on optional dense layer and exposes semantic neighbors for all provisions', async () => {
    process.env.GEMINI_API_KEY = 'fake-key';
    vi.stubGlobal('fetch', vi.fn(async () => new Response('rate limit', { status: 429 })));

    const res = await retrieveHybrid('বিনা পরোয়ানায় গ্রেপ্তার হলে কী অধিকার আছে', 5);
    expect(res.length).toBe(5);
    expect(res.some((m) => ['crpc-54', 'crpc-46a', 'crpc-61', 'constitution-33'].includes(m.provision.id))).toBe(true);

    const neighbors = getSemanticNeighbors('crpc-46a');
    expect(neighbors.length).toBeGreaterThan(0);
    expect(neighbors).not.toContain('crpc-46a');
  });

  it('Wave 0.3: loads semantic_index.json at >=90% coverage (including birth-death-*) and activates dense ranking', async () => {
    const indexPath = path.resolve(process.cwd(), 'src/data/corpus/semantic_index.json');
    const corpusPath = path.resolve(process.cwd(), 'src/data/corpus/provisions.json');
    const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    const corpus = JSON.parse(fs.readFileSync(corpusPath, 'utf8'));

    expect(index.vectors.length).toBe(corpus.length);
    expect(index.vectors.length / corpus.length).toBeGreaterThanOrEqual(0.9);
    const ids = new Set(index.vectors.map((v: any) => v.id));
    expect(ids.has('birth-death-5')).toBe(true);
    expect(ids.has('birth-death-15')).toBe(true);

    // Decode the stored birth-death-15 vector to simulate an exact-match query embedding (no live network call)
    const target = index.vectors.find((v: any) => v.id === 'birth-death-15');
    const buf = Buffer.from(target.vecB64, 'base64');
    const queryVec = Array.from({ length: index.dim }, (_, i) => buf.readInt8(i) * target.scale);

    process.env.GEMINI_API_KEY = 'fake-key';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ embedding: { values: queryVec } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );

    const results = await retrieveHybrid('জন্ম নিবন্ধন সনদে ভুল তথ্য সংশোধন করার উপায়', 5);
    const stats = getDenseStats();
    expect(stats.indexLoaded).toBe(true);
    expect(stats.queries).toBe(1);
    expect(stats.embedded).toBe(1);
    expect(results.some((m) => m.provision.id === 'birth-death-15')).toBe(true);
  });

  it('enriches Flutter mobile offline compact RAG pack (Qwen 2.5 / Llama 3.2) with semantic neighbors & humanized prompt guide', () => {
    const compactPath = path.resolve(process.cwd(), 'public/packs/mylaws_offline_rag_compact.json');
    expect(fs.existsSync(compactPath)).toBe(true);
    const pack = JSON.parse(fs.readFileSync(compactPath, 'utf8'));
    expect(pack.targetModels).toEqual(['qwen-2.5', 'llama-3.2']);
    expect(pack.semanticNeighborsIncluded).toBe(true);
    expect(pack.mobilePromptGuide?.bn).toContain('আপনি');
    expect(pack.provisions.length).toBeGreaterThanOrEqual(1736);
    expect(pack.provisions.every((p: any) => Array.isArray(p.neighbors) && p.neighbors.length > 0)).toBe(true);
  });
});
