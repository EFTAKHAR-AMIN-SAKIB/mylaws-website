#!/usr/bin/env node
/**
 * One corpus for web and app.
 *
 * Writes flutter-app/assets/corpus/{provisions,acts,procedures,version}.json from the web's compiled corpus
 * (src/data/corpus/*.json). Provision objects are copied as-is (full original text, same ids, same
 * per-provision contentHash), and version.json is copied verbatim so the app can show the same
 * corpus version and release hash as the website. Procedures (roadmap 3.1) are copied as-is too.
 *
 * The only app-specific field is `relatedProvisions` (navigation hints shown under a source). It is
 * not legal content; it is kept from the previous app asset only when every id still exists.
 *
 * Run: node scripts/export_app_corpus.mjs   (also run at the end of scripts/compile_release.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webDir = path.join(root, 'src/data/corpus');
const appDir = path.join(root, 'flutter-app/assets/corpus');

export function exportAppCorpus({ quiet = false } = {}) {
  const provisions = JSON.parse(fs.readFileSync(path.join(webDir, 'provisions.json'), 'utf8'));
  const acts = JSON.parse(fs.readFileSync(path.join(webDir, 'acts.json'), 'utf8'));
  const version = JSON.parse(fs.readFileSync(path.join(webDir, 'version.json'), 'utf8'));
  const proceduresPath = path.join(webDir, 'procedures.json');
  const procedures = fs.existsSync(proceduresPath) ? JSON.parse(fs.readFileSync(proceduresPath, 'utf8')) : [];

  if (provisions.length !== version.provisionCount || acts.length !== version.actsCount) {
    throw new Error(
      `version.json counts (${version.provisionCount}/${version.actsCount}) do not match corpus (${provisions.length}/${acts.length}). Run compile_release first.`
    );
  }
  if (!Array.isArray(procedures) || (version.procedureCount ?? 0) !== procedures.length) {
    throw new Error(
      `version.json procedureCount (${version.procedureCount}) does not match procedures.json (${procedures.length}). Run compile_release first.`
    );
  }

  const ids = new Set(provisions.map((p) => p.id));
  let previousRelated = new Map();
  const appProvisionsPath = path.join(appDir, 'provisions.json');
  if (fs.existsSync(appProvisionsPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(appProvisionsPath, 'utf8'));
      previousRelated = new Map(prev.map((p) => [p.id, p.relatedProvisions]));
    } catch {
      previousRelated = new Map();
    }
  }

  const appProvisions = provisions.map((p) => {
    const related = (p.relatedProvisions || previousRelated.get(p.id) || []).filter(
      (id) => id !== p.id && ids.has(id)
    );
    return { ...p, relatedProvisions: related };
  });

  fs.mkdirSync(appDir, { recursive: true });
  // Compact JSON: the app parses it on device; whitespace only costs APK size and decode time.
  fs.writeFileSync(appProvisionsPath, JSON.stringify(appProvisions), 'utf8');
  fs.writeFileSync(path.join(appDir, 'acts.json'), JSON.stringify(acts), 'utf8');
  fs.writeFileSync(path.join(appDir, 'procedures.json'), JSON.stringify(procedures), 'utf8');
  fs.writeFileSync(path.join(appDir, 'version.json'), JSON.stringify(version, null, 2) + '\n', 'utf8');

  if (!quiet) {
    console.log(
      `[export_app_corpus] ${appProvisions.length} provisions, ${acts.length} acts, ${procedures.length} procedures, version ${version.corpusVersion} (${version.contentHash.slice(0, 12)}…) -> flutter-app/assets/corpus/`
    );
  }
  return { provisions: appProvisions.length, acts: acts.length, procedures: procedures.length, version };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  exportAppCorpus();
}
