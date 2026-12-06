/**
 * The D1 proxy Worker runs only the statements in cloudflare/d1-proxy/allowlist.json. This test runs
 * every D1 function in src/lib/userDb.ts against a recording queryD1 and checks the set of statements is
 * exactly the allowlist, so a new or changed query cannot ship without the Worker knowing it.
 * Regenerate after an intended change: UPDATE_D1_ALLOWLIST=true npx vitest run tests/d1_allowlist.test.ts
 * (then redeploy the Worker: node scripts/deploy_d1_proxy.mjs).
 */
import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';

const seen = new Set<string>();
let script: ((sql: string) => unknown[] | null) | null = null;
vi.mock('../src/lib/cloudflare', () => ({
  queryD1: vi.fn(async (sql: string) => {
    seen.add(sql.replace(/\s+/g, ' ').trim());
    return script ? script(sql) : [];
  }),
}));

import * as db from '../src/lib/userDb';

const FILE = 'cloudflare/d1-proxy/allowlist.json';
// Every SQL literal in userDb.ts (quoted or template), whitespace-normalised.
const sqlLiterals = [...fs.readFileSync('src/lib/userDb.ts', 'utf8').matchAll(/['`]\s*((?:SELECT|INSERT|UPDATE|DELETE)\b[^'`]*)['`]/g)].map((m) =>
  m[1].replace(/\s+/g, ' ').trim()
);

describe('D1 proxy allowlist', () => {
  it('equals the statements userDb.ts sends', async () => {
    await db.upsertD1User({ id: 'u' });
    await db.getUserQuotaStatus('u', 30);
    // reserveQuota through every branch: no row → create → take; and a full day.
    let n = 0;
    script = (sql) => (/^\s*UPDATE users\s+SET dailyQueryCount = CASE/.test(sql) ? (n++ === 0 ? [] : [{ dailyQueryCount: 1 }]) : []);
    await db.reserveQuota('u', 30);
    script = (sql) => (/^\s*SELECT dailyQueryCount, lastQueryDate/.test(sql.trim()) ? [{ dailyQueryCount: 30, lastQueryDate: db.bangladeshDateString() }] : []);
    await db.reserveQuota('u', 30);
    script = null;
    await db.refundQuota('u', '2026-12-06');
    await db.recordQuery({ userId: 'u', question: 'q', language: 'en' });
    await db.getUserHistoryFromD1('u', 10);
    await db.purgeExpiredHistory();
    await db.deleteAllUserDataFromD1('u');
    await db.deleteUserHistoryFromD1('u', 'id1');
    await db.deleteUserHistoryFromD1('u');

    const statements = [...seen].sort();
    if (process.env.UPDATE_D1_ALLOWLIST === 'true') fs.writeFileSync(FILE, JSON.stringify(statements, null, 2) + '\n');
    expect(JSON.parse(fs.readFileSync(FILE, 'utf8'))).toEqual(statements);
    // No statement in the source was missed by the calls above.
    expect(sqlLiterals.length).toBeGreaterThanOrEqual(10);
    expect(sqlLiterals.filter((l) => !statements.includes(l))).toEqual([]);
    expect(statements.every((s) => !/\b(DROP|ALTER|ATTACH|PRAGMA)\b/i.test(s))).toBe(true);
  });
});
