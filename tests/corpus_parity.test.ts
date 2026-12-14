import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));

/**
 * The website and the Flutter app must ship ONE corpus with ONE set of provision ids.
 * If this fails, run `node scripts/export_app_corpus.mjs` (compile_release.mjs runs it too).
 */
describe('web/app corpus parity', () => {
  const web = read('src/data/corpus/provisions.json') as any[];
  const app = read('flutter-app/assets/corpus/provisions.json') as any[];
  const webVersion = read('src/data/corpus/version.json');
  const appVersion = read('flutter-app/assets/corpus/version.json');

  it('app ships the same version.json (version + release hash + counts)', () => {
    expect(appVersion).toEqual(webVersion);
    expect(app.length).toBe(webVersion.provisionCount);
    expect(read('flutter-app/assets/corpus/acts.json').length).toBe(webVersion.actsCount);
  });

  it('app provisions are byte-identical to web provisions apart from relatedProvisions', () => {
    const appById = new Map(app.map((p) => [p.id, p]));
    expect(new Set(app.map((p) => p.id))).toEqual(new Set(web.map((p) => p.id)));
    for (const w of web) {
      const { relatedProvisions: _r, ...a } = appById.get(w.id);
      const { relatedProvisions: _w, ...wNoRel } = w;
      expect(a).toEqual(wNoRel);
    }
  });

  it('relatedProvisions only point at real corpus ids', () => {
    const ids = new Set(web.map((p) => p.id));
    for (const p of app) for (const r of p.relatedProvisions || []) expect(ids.has(r)).toBe(true);
  });

  it('app ships the same procedures as the web (roadmap 3.1)', () => {
    const webProcedures = read('src/data/corpus/procedures.json') as any[];
    const appProcedures = read('flutter-app/assets/corpus/procedures.json') as any[];
    expect(Array.isArray(webProcedures)).toBe(true);
    expect(appProcedures).toEqual(webProcedures);
    expect(webVersion.procedureCount).toBe(webProcedures.length);
  });
});
