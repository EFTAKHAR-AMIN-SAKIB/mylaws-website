import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readJsonIfExists(relPath, fallback = null) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return fallback;
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function readDraftCatalogIds(rootDir) {
  const draftsPath = path.join(rootDir, 'src/lib/drafts.ts');
  if (!fs.existsSync(draftsPath)) return new Set();
  const src = fs.readFileSync(draftsPath, 'utf8');
  const catalogMatch = src.match(/export const DRAFT_CATALOG[\s\S]*?\n\];/);
  const block = catalogMatch ? catalogMatch[0] : src;
  return new Set([...block.matchAll(/\bid:\s*'([^']+)'/g)].map((m) => m[1]));
}

function formatPct(hit, total) {
  if (!total) return '—';
  return `${hit}/${total} (${Math.round((hit / total) * 100)}%)`;
}

function escapeCell(text) {
  return String(text ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

export function buildCoverageData(rootDir = ROOT) {
  const readLocal = (relPath, fallback = null) => {
    const fullPath = path.join(rootDir, relPath);
    if (!fs.existsSync(fullPath)) return fallback;
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  };

  const lifeEvents = readLocal('src/data/corpus/lifeEvents.json');
  if (!lifeEvents || !Array.isArray(lifeEvents.stages)) {
    throw new Error('src/data/corpus/lifeEvents.json is missing or invalid');
  }

  const version = readLocal('src/data/corpus/version.json', {});
  const acts = readLocal('src/data/corpus/acts.json', []);
  const provisions = readLocal('src/data/corpus/provisions.json', []);
  const semanticIndex = readLocal('src/data/corpus/semantic_index.json', null);
  const proceduresRaw = readLocal('src/data/corpus/procedures.json', []);
  const casesRaw = readLocal('src/data/corpus/cases.json', []);
  const bankRaw = readLocal('flutter-app/assets/offline_bank/bank.json', { intents: [] });
  const conceptsRaw = readLocal('flutter-app/assets/offline_bank/concepts.json', { concepts: {} });
  const flowsRaw = readLocal('flutter-app/assets/offline_bank/flows.json', { flows: {} });
  const draftCatalogIds = readDraftCatalogIds(rootDir);

  const citizenQuestions = readLocal('tests/eval/citizen_questions.json', { cases: [] });
  const lifeEventsQuestions = readLocal('tests/eval/life_events.json', { cases: [] });
  const latestEval = readLocal('tests/eval/reports/latest.json', { results: [] });
  const lifeEventsEval = readLocal('tests/eval/reports/life_events.json', { results: [] });

  const procedures = Array.isArray(proceduresRaw) ? proceduresRaw : proceduresRaw?.procedures || [];
  const cases = Array.isArray(casesRaw) ? casesRaw : casesRaw?.cases || [];
  const bankIntents = Array.isArray(bankRaw?.intents) ? bankRaw.intents : [];
  const conceptsCount = Array.isArray(conceptsRaw?.concepts)
    ? conceptsRaw.concepts.length
    : Object.keys(conceptsRaw?.concepts || conceptsRaw || {}).length;
  const flowsCount = Array.isArray(flowsRaw?.flows)
    ? flowsRaw.flows.length
    : Object.keys(flowsRaw?.flows || flowsRaw || {}).length;

  const actById = new Map(acts.map((a) => [a.id, a]));
  const provisionById = new Map(provisions.map((p) => [p.id, p]));
  const provisionsByAct = new Map();
  for (const p of provisions) {
    if (!provisionsByAct.has(p.actId)) provisionsByAct.set(p.actId, []);
    provisionsByAct.get(p.actId).push(p);
  }

  const procedureById = new Map(procedures.map((p) => [p.id, p]));
  const proceduresByTopic = new Map();
  for (const proc of procedures) {
    if (!proc.topic) continue;
    if (!proceduresByTopic.has(proc.topic)) proceduresByTopic.set(proc.topic, []);
    proceduresByTopic.get(proc.topic).push(proc);
  }

  const bankById = new Map(bankIntents.map((b) => [b.id, b]));
  const knownEvalCaseIds = new Set([
    ...(citizenQuestions?.cases || []).map((c) => c.id),
    ...(lifeEventsQuestions?.cases || []).map((c) => c.id),
  ]);

  const evalResultById = new Map();
  for (const r of latestEval?.outcomes || latestEval?.results || []) {
    evalResultById.set(r.id, r);
  }
  const lifeEventEvalByTopic = new Map();
  for (const r of lifeEventsEval?.outcomes || lifeEventsEval?.results || []) {
    evalResultById.set(r.id, r);
    if (r.topic) {
      if (!lifeEventEvalByTopic.has(r.topic)) lifeEventEvalByTopic.set(r.topic, []);
      lifeEventEvalByTopic.get(r.topic).push(r.id);
    }
  }

  const errors = [];
  const mappedActIds = new Set();
  const mappedOfflineTopicIds = new Set();

  const stagesOut = [];
  const totals = {
    topics: 0,
    good: 0,
    partial: 0,
    missing: 0,
    evalTotal: 0,
    evalTop3Hits: 0,
    evalTop5Hits: 0,
  };
  const seenTotalEvalIds = new Set();

  for (const stage of lifeEvents.stages) {
    const stageRows = [];
    const seenStageEvalIds = new Set();
    const stageStats = {
      topics: 0,
      good: 0,
      partial: 0,
      missing: 0,
      activeProvisions: 0,
      offlineTopics: 0,
      procedures: 0,
      evalTotal: 0,
      evalTop3Hits: 0,
    };

    for (const topic of stage.topics || []) {
      const actIds = topic.actIds || [];
      const provisionIds = topic.provisionIds || [];
      const procedureIds = topic.procedureIds || [];
      const offlineTopicIds = topic.offlineTopicIds || [];
      const draftIds = topic.draftIds || [];
      const explicitEvalIds = topic.evalCaseIds || [];

      for (const id of actIds) {
        if (!actById.has(id)) errors.push(`Topic ${topic.id}: unknown actId "${id}"`);
        else mappedActIds.add(id);
      }
      for (const id of provisionIds) {
        if (!provisionById.has(id)) errors.push(`Topic ${topic.id}: unknown provisionId "${id}"`);
      }
      for (const id of procedureIds) {
        if (!procedureById.has(id)) errors.push(`Topic ${topic.id}: unknown procedureId "${id}"`);
      }
      for (const id of offlineTopicIds) {
        if (!bankById.has(id)) errors.push(`Topic ${topic.id}: unknown offlineTopicId "${id}"`);
        else mappedOfflineTopicIds.add(id);
      }
      for (const id of draftIds) {
        if (!draftCatalogIds.has(id)) errors.push(`Topic ${topic.id}: unknown draftId "${id}"`);
      }
      for (const id of explicitEvalIds) {
        if (!knownEvalCaseIds.has(id)) errors.push(`Topic ${topic.id}: unknown evalCaseId "${id}"`);
      }

      // Collect unique provisions for this topic
      const topicProvisionsMap = new Map();
      if (provisionIds.length > 0) {
        for (const pid of provisionIds) {
          const p = provisionById.get(pid);
          if (p) topicProvisionsMap.set(p.id, p);
        }
      } else {
        for (const aid of actIds) {
          for (const p of provisionsByAct.get(aid) || []) {
            topicProvisionsMap.set(p.id, p);
          }
        }
      }

      const topicProvisions = [...topicProvisionsMap.values()];
      const activeProvisions = topicProvisions.filter((p) => p.legalStatus !== 'repealed');
      const repealedProvisions = topicProvisions.filter((p) => p.legalStatus === 'repealed');
      const activeActs = actIds.filter((aid) => {
        const a = actById.get(aid);
        return a && a.legalStatus !== 'repealed';
      });

      // Procedures matched either explicitly or by proc.topic === topic.id
      const topicProcIds = new Set(procedureIds.filter((id) => procedureById.has(id)));
      for (const proc of proceduresByTopic.get(topic.id) || []) {
        topicProcIds.add(proc.id);
      }

      const validOfflineIds = offlineTopicIds.filter((id) => bankById.has(id));
      const validDraftIds = draftIds.filter((id) => draftCatalogIds.has(id));

      // Eval cases: prefer the dedicated 5-per-topic life_events eval report when present,
      // falling back to explicitEvalIds (citizen_questions.json) otherwise.
      const topicLifeEventIds = lifeEventEvalByTopic.get(topic.id) || [];
      const evalIds = topicLifeEventIds.length > 0 ? [...new Set(topicLifeEventIds)] : [...new Set(explicitEvalIds)];
      const evalResults = evalIds.map((id) => evalResultById.get(id)).filter(Boolean);
      const evalTotal = evalResults.length;
      const evalTop3Hits = evalResults.filter((r) => r.top3 === true).length;
      const evalTop5Hits = evalResults.filter((r) => r.top5 === true).length;
      const evalTop3Rate = evalTotal > 0 ? evalTop3Hits / evalTotal : null;

      // Case law layer special check
      const casesCount = topic.needsCaseLaw ? cases.length : 0;

      // Status calculation (Section 2, 4, 7, 9):
      // - missing: no active law in the corpus (or 0 structured cases for the case_law topic)
      // - good: active provisions + offline topic + passing eval (>=80% top-3) + procedure if required
      // - partial: active provisions exist, but missing offline topic, eval coverage/pass rate, or required procedure
      let statusKey = 'partial';
      let statusEmoji = '🟡';
      if (topic.needsCaseLaw) {
        if (casesCount === 0) {
          statusKey = 'missing';
          statusEmoji = '❌';
        } else {
          statusKey = 'partial';
          statusEmoji = '🟡';
        }
      } else if (activeProvisions.length === 0) {
        statusKey = 'missing';
        statusEmoji = '❌';
      } else {
        const hasOffline = validOfflineIds.length > 0;
        const hasPassingEval = evalTotal > 0 && evalTop3Rate !== null && evalTop3Rate >= 0.8;
        const hasProcedureOk = !topic.needsProcedure || topicProcIds.size > 0;
        if (hasOffline && hasPassingEval && hasProcedureOk) {
          statusKey = 'good';
          statusEmoji = '✅';
        } else {
          statusKey = 'partial';
          statusEmoji = '🟡';
        }
      }

      stageStats.topics += 1;
      stageStats[statusKey] += 1;
      stageStats.activeProvisions += activeProvisions.length;
      stageStats.offlineTopics += validOfflineIds.length;
      stageStats.procedures += topicProcIds.size;
      for (const r of evalResults) {
        if (!seenStageEvalIds.has(r.id)) {
          seenStageEvalIds.add(r.id);
          stageStats.evalTotal += 1;
          if (r.top3 === true) stageStats.evalTop3Hits += 1;
        }
        if (!seenTotalEvalIds.has(r.id)) {
          seenTotalEvalIds.add(r.id);
          totals.evalTotal += 1;
          if (r.top3 === true) totals.evalTop3Hits += 1;
          if (r.top5 === true) totals.evalTop5Hits += 1;
        }
      }

      totals.topics += 1;
      totals[statusKey] += 1;

      stageRows.push({
        id: topic.id,
        titleEn: topic.title?.en || topic.id,
        titleBn: topic.title?.bn || '',
        statusKey,
        statusEmoji,
        actsCount: activeActs.length,
        repealedActsCount: actIds.length - activeActs.length,
        activeProvisionsCount: activeProvisions.length,
        repealedProvisionsCount: repealedProvisions.length,
        proceduresCount: topicProcIds.size,
        needsProcedure: Boolean(topic.needsProcedure),
        offlineTopicsCount: validOfflineIds.length,
        draftsCount: validDraftIds.length,
        casesCount,
        evalTotal,
        evalTop3Hits,
        evalTop5Hits,
        evalTop3Rate,
        targetWave: topic.targetWave ?? null,
        need: topic.need || '',
      });
    }

    stagesOut.push({
      id: stage.id,
      code: stage.code,
      titleEn: stage.title?.en || stage.id,
      titleBn: stage.title?.bn || '',
      stats: stageStats,
      rows: stageRows,
    });
  }

  const unmappedActs = acts.filter((a) => !mappedActIds.has(a.id)).map((a) => a.id);
  const unmappedOfflineTopics = bankIntents.filter((b) => !mappedOfflineTopicIds.has(b.id)).map((b) => b.id);

  const activeProvisionsTotal = provisions.filter((p) => p.legalStatus !== 'repealed').length;
  const repealedProvisionsTotal = provisions.length - activeProvisionsTotal;
  const verifiedCount = provisions.filter((p) => p.reviewStatus === 'verified').length;
  const autoCheckedCount = provisions.filter((p) => p.reviewStatus === 'auto_checked').length;

  const semanticCount = Array.isArray(semanticIndex?.vectors) ? semanticIndex.vectors.length : 0;
  const semanticCoveragePct = provisions.length > 0 ? (semanticCount / provisions.length) * 100 : 0;

  return {
    corpusVersion: version.corpusVersion || 'unknown',
    contentHash: version.contentHash || 'unknown',
    layers: {
      acts: acts.length,
      provisions: provisions.length,
      activeProvisions: activeProvisionsTotal,
      repealedProvisions: repealedProvisionsTotal,
      verifiedProvisions: verifiedCount,
      autoCheckedProvisions: autoCheckedCount,
      semanticVectors: semanticCount,
      semanticCoveragePct,
      semanticActive: semanticCoveragePct >= 90,
      procedures: procedures.length,
      offlineTopics: bankIntents.length,
      concepts: conceptsCount,
      flows: flowsCount,
      drafts: draftCatalogIds.size,
      cases: cases.length,
    },
    evalMeta: {
      overallCases: latestEval?.cases || 0,
      overallTop3Rate: latestEval?.retrieval?.top3?.rate ?? null,
      overallTop5Rate: latestEval?.retrieval?.top5?.rate ?? null,
      denseIndexLoaded: latestEval?.dense?.indexLoaded ?? null,
      hasLifeEventsEval: Boolean((lifeEventsEval?.outcomes || lifeEventsEval?.results || []).length),
      lifeEventsCases: lifeEventsEval?.cases || 0,
      lifeEventsTop3: lifeEventsEval?.overall?.top3 || null,
      lifeEventsTop5: lifeEventsEval?.overall?.top5 || null,
      lifeEventsInCorpusTop3: lifeEventsEval?.inCorpus?.top3 || null,
      lifeEventsInCorpusTop5: lifeEventsEval?.inCorpus?.top5 || null,
    },
    totals,
    stages: stagesOut,
    integrity: {
      errors,
      unmappedActs,
      unmappedOfflineTopics,
    },
  };
}

export function renderCoverageMarkdown(data) {
  const lines = [];
  const today = new Date().toISOString().slice(0, 10);

  lines.push('# MyLaws Coverage Report');
  lines.push('');
  lines.push(
    `**Generated:** ${today} · **Corpus:** \`${data.corpusVersion}\` · **Hash:** \`${String(data.contentHash).slice(0, 12)}\``
  );
  lines.push('');
  lines.push(
    'Generated by `node scripts/coverage_report.mjs` from `src/data/corpus/lifeEvents.json`, the corpus (`acts.json`, `provisions.json`, `semantic_index.json`), `procedures.json` (when present), `cases.json` (when present), `flutter-app/assets/offline_bank/bank.json`, `src/lib/drafts.ts`, `tests/eval/reports/life_events.json` (Wave 0.6 life-stage eval), and `tests/eval/reports/latest.json`.'
  );
  lines.push('');
  lines.push(
    '**Status key (Roadmap Sections 2, 4 & 9):** ✅ **good** (active law in force + offline topic + passing eval ≥80% Top-3 + procedure where required) · 🟡 **partial** (active sections exist, but missing offline topic, eval coverage/pass rate, or required procedure) · ❌ **missing** (no active law in the corpus).'
  );
  lines.push('');

  lines.push('## Summary');
  lines.push('');
  lines.push('| Metric | Value |');
  lines.push('|---|---:|');
  lines.push(`| Life stages (A–M) | ${data.stages.length} |`);
  lines.push(`| Topics tracked | ${data.totals.topics} |`);
  lines.push(`| ✅ Good | ${data.totals.good} |`);
  lines.push(`| 🟡 Partial | ${data.totals.partial} |`);
  lines.push(`| ❌ Missing | ${data.totals.missing} |`);
  lines.push(`| Acts, ordinances & guidelines | ${data.layers.acts} |`);
  lines.push(
    `| Provisions (active / repealed reference) | ${data.layers.provisions} (${data.layers.activeProvisions} active, ${data.layers.repealedProvisions} repealed) |`
  );
  lines.push(
    `| Review status (\`verified\` / \`auto_checked\`) | ${data.layers.verifiedProvisions} / ${data.layers.autoCheckedProvisions} |`
  );
  lines.push(
    `| Semantic index vectors (dense threshold ≥90%) | ${data.layers.semanticVectors}/${data.layers.provisions} (${data.layers.semanticCoveragePct.toFixed(1)}% — ${data.layers.semanticActive ? 'active' : 'inactive'}) |`
  );
  lines.push(`| Structured procedures (\`procedures.json\`) | ${data.layers.procedures} |`);
  lines.push(`| Offline bank topics / concepts / guided flows | ${data.layers.offlineTopics} / ${data.layers.concepts} / ${data.layers.flows} |`);
  lines.push(`| Draft document templates | ${data.layers.drafts} |`);
  lines.push(`| Structured case law (\`cases.json\`) | ${data.layers.cases} |`);
  if (data.evalMeta.lifeEventsTop3 && data.evalMeta.lifeEventsTop5) {
    lines.push(
      `| Life-events eval — all 69 topics (Top-3 / Top-5) | ${data.evalMeta.lifeEventsTop3.hit}/${data.evalMeta.lifeEventsTop3.n} (${(data.evalMeta.lifeEventsTop3.rate * 100).toFixed(1)}%) / ${data.evalMeta.lifeEventsTop5.hit}/${data.evalMeta.lifeEventsTop5.n} (${(data.evalMeta.lifeEventsTop5.rate * 100).toFixed(1)}%) |`
    );
  }
  if (data.evalMeta.lifeEventsInCorpusTop3 && data.evalMeta.lifeEventsInCorpusTop5) {
    lines.push(
      `| Life-events eval — in-corpus topics (Top-3 / Top-5) | ${data.evalMeta.lifeEventsInCorpusTop3.hit}/${data.evalMeta.lifeEventsInCorpusTop3.n} (${(data.evalMeta.lifeEventsInCorpusTop3.rate * 100).toFixed(1)}%) / ${data.evalMeta.lifeEventsInCorpusTop5.hit}/${data.evalMeta.lifeEventsInCorpusTop5.n} (${(data.evalMeta.lifeEventsInCorpusTop5.rate * 100).toFixed(1)}%) |`
    );
  }
  if (!data.evalMeta.hasLifeEventsEval) {
    lines.push(`| Mapped topic eval pass rate (Top-3) | ${formatPct(data.totals.evalTop3Hits, data.totals.evalTotal)} |`);
  }
  if (data.evalMeta.overallTop3Rate !== null && data.evalMeta.overallTop5Rate !== null) {
    lines.push(
      `| Core citizen eval (Top-3 / Top-5) | ${(data.evalMeta.overallTop3Rate * 100).toFixed(1)}% / ${(data.evalMeta.overallTop5Rate * 100).toFixed(1)}% (${data.evalMeta.overallCases} cases) |`
    );
  }
  lines.push('');

  lines.push('## Coverage by Life Stage (A–M)');
  lines.push('');
  lines.push('| Stage | Topics | ✅ | 🟡 | ❌ | Active Sections | Procedures | Offline Topics | Eval (Top-3) |');
  lines.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const s of data.stages) {
    lines.push(
      `| ${s.code}. ${escapeCell(s.titleEn)} | ${s.stats.topics} | ${s.stats.good} | ${s.stats.partial} | ${s.stats.missing} | ${s.stats.activeProvisions} | ${s.stats.procedures} | ${s.stats.offlineTopics} | ${formatPct(s.stats.evalTop3Hits, s.stats.evalTotal)} |`
    );
  }
  lines.push('');

  lines.push('## Topic Breakdown');
  lines.push('');
  for (const s of data.stages) {
    lines.push(`### ${s.code}. ${s.titleEn} (${s.titleBn})`);
    lines.push('');
    lines.push('| Status | Topic | Acts | Sections | Procedures | Offline | Drafts | Eval (Top-3) | Wave | Need |');
    lines.push('|:---:|---|---:|---:|---:|---:|---:|---:|:---:|---|');
    for (const r of s.rows) {
      const secLabel =
        r.repealedProvisionsCount > 0
          ? `${r.activeProvisionsCount} (+${r.repealedProvisionsCount} rep.)`
          : String(r.activeProvisionsCount);
      const procLabel = r.needsProcedure ? `${r.proceduresCount} (req)` : String(r.proceduresCount);
      const waveLabel = r.targetWave ? `W${r.targetWave}` : '—';
      lines.push(
        `| ${r.statusEmoji} | ${escapeCell(r.titleEn)} | ${r.actsCount} | ${secLabel} | ${procLabel} | ${r.offlineTopicsCount} | ${r.draftsCount} | ${formatPct(r.evalTop3Hits, r.evalTotal)} | ${waveLabel} | ${escapeCell(r.need || '—')} |`
      );
    }
    lines.push('');
  }

  lines.push('## Integrity Checks');
  lines.push('');
  lines.push(`- Reference errors in \`lifeEvents.json\`: **${data.integrity.errors.length}**`);
  lines.push(`- Unmapped corpus acts: **${data.integrity.unmappedActs.length}**${data.integrity.unmappedActs.length ? ` (${data.integrity.unmappedActs.join(', ')})` : ''}`);
  lines.push(
    `- Unmapped offline bank topics: **${data.integrity.unmappedOfflineTopics.length}**${data.integrity.unmappedOfflineTopics.length ? ` (${data.integrity.unmappedOfflineTopics.join(', ')})` : ''}`
  );
  lines.push('');

  return lines.join('\n');
}

function main() {
  const data = buildCoverageData(ROOT);
  if (data.integrity.errors.length > 0) {
    console.error('Coverage report integrity errors:');
    for (const err of data.integrity.errors) {
      console.error('  -', err);
    }
    process.exit(1);
  }

  const outDir = path.join(ROOT, 'docs/coverage');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'COVERAGE.md');
  const markdown = renderCoverageMarkdown(data);
  fs.writeFileSync(outPath, markdown, 'utf8');

  console.log(`Wrote ${path.relative(ROOT, outPath)}`);
  console.log(
    `Topics: ${data.totals.topics} (✅ ${data.totals.good} good, 🟡 ${data.totals.partial} partial, ❌ ${data.totals.missing} missing)`
  );
  console.log(
    `Corpus: ${data.layers.acts} acts, ${data.layers.provisions} provisions (${data.layers.activeProvisions} active, ${data.layers.repealedProvisions} repealed)`
  );
  console.log(
    `Semantic index: ${data.layers.semanticVectors}/${data.layers.provisions} (${data.layers.semanticCoveragePct.toFixed(1)}%)`
  );
  console.log(
    `Unmapped acts: ${data.integrity.unmappedActs.length}, unmapped offline topics: ${data.integrity.unmappedOfflineTopics.length}`
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) {
  main();
}
