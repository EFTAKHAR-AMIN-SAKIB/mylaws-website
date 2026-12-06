/**
 * Whether an offline-bank answer generated on an older corpus version can carry over to the current one
 * (tests/eval/offline_bank_corpus_migrations.json): only along a recorded chain of versions, and only if
 * none of the provisions it cites changed on the way.
 */
import fs from 'node:fs';
import path from 'node:path';

interface Migration {
  from: string;
  to: string;
  changedProvisionIds: string[];
}

const MIGRATIONS: Migration[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'offline_bank_corpus_migrations.json'), 'utf8'),
).migrations;

/** null when the answer carries over to `current`; otherwise why not. */
export function corpusCarryOverProblem(version: string, current: string, sourceIds: string[]): string | null {
  if (version === current) return null;
  const seen = new Set<string>();
  let v = version;
  while (v !== current) {
    if (seen.has(v)) return `corpus migration chain from ${version} loops`;
    seen.add(v);
    const m = MIGRATIONS.find((x) => x.from === v);
    if (!m) return `generated on corpus ${version} (no migration to ${current})`;
    const hit = sourceIds.filter((id) => m.changedProvisionIds.includes(id));
    if (hit.length) return `generated on corpus ${version}; cited ${hit.join(', ')} changed in ${m.to}`;
    v = m.to;
  }
  return null;
}
