import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { provisions } from '../src/data/legal';
import { findUngroundedClaims, provisionGroundingText } from '../src/lib/grounding';

/**
 * The offline app's topic replies (flutter-app/lib/core/services/offline_legal_inference_engine.dart) are
 * fixed text. Like the web templates, every id they cite must be in the corpus (the app bundles the same
 * corpus), and every section number, quantity or long number in their text must be backed by the cited
 * provisions (verified helplines and act years excepted, as in src/lib/grounding.ts).
 */
const ENGINE = 'flutter-app/lib/core/services/offline_legal_inference_engine.dart';
const byId = new Map(provisions.map((p) => [p.id, p]));
const src = fs.readFileSync(ENGINE, 'utf8').replace(/\r\n/g, '\n');

const start = src.indexOf('if (!preferDynamicTier14 && isLabour) {');
const end = src.indexOf('} else if (isAdministrative) {');
const region = src.slice(start, end);
const branches = region.split(/\n\s*\} else if \(!preferDynamicTier14 && /).map((b, i) => ({
  name: i === 0 ? 'isLabour' : b.slice(0, b.indexOf(')')),
  body: b,
}));

const literals = (code: string) =>
  [...code.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\'/g, "'"));

describe('offline topic replies are grounded', () => {
  it('finds the eight topic branches', () => {
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    expect(branches.map((b) => b.name)).toEqual([
      'isLabour', 'isTheftOrLost', 'isConsumer', 'isCyber', 'isCheque', 'isProperty', 'isTenantOrRent', 'isFamilyCourt',
    ]);
  });

  for (const b of branches) {
    it(b.name, () => {
      const idsMatch = b.body.match(/sourceIds = \[([^\]]*)\]/);
      expect(idsMatch, 'sourceIds').not.toBeNull();
      const ids = literals(idsMatch![1]);
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(byId.has(id), `unknown id ${id}`).toBe(true);

      const visible = literals(b.body.replace(idsMatch![0], ''))
        .filter((t) => /[\p{L}]{3,}/u.test(t) && !/^[a-z_]+$/.test(t) && !/^step-\d$/.test(t))
        .join('\n');
      const grounding = ids.map((id) => provisionGroundingText(byId.get(id)!));
      expect(findUngroundedClaims(visible, grounding)).toEqual([]);
    });
  }
});
