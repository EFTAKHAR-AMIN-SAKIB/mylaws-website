import fs from 'fs';
import path from 'path';
// Retired 2026-12-06: the D1 corpus tables (acts, provisions, corpus_metadata) were dropped; answers use the
// bundled corpus in src/data/legal. Restore from backups/d1_backup_2026-12-06T06-54-06-662Z.json if ever needed.
console.error('Retired: the D1 corpus copy no longer exists (PROGRESS section 13).');
process.exit(1);

const workspaceDir = process.cwd();
const env = fs.readFileSync(path.join(workspaceDir, '.env'), 'utf-8');
const accountId = env.match(/CLOUDFLARE_ACCOUNT_ID=([^\r\n]+)/)?.[1];
const token = env.match(/CLOUDFLARE_API_TOKEN=([^\r\n]+)/)?.[1];
const dbId = env.match(/CLOUDFLARE_D1_DATABASE_ID=([^\r\n]+)/)?.[1];

const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${dbId}/query`;

async function executeSql(sql, params = []) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sql, params }),
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(`D1 query failed: ${JSON.stringify(data.errors)}`);
  }
  return data.result?.[0]?.results;
}

async function sync() {
  console.log('1. Checking and migrating D1 schema...');
  const tableInfo = await executeSql('PRAGMA table_info(provisions)');
  const colNames = new Set(tableInfo.map(c => c.name));

  const requiredCols = [
    { name: 'categories', type: 'TEXT' },
    { name: 'content_hash', type: 'TEXT' },
    { name: 'corpus_version', type: 'TEXT' },
    { name: 'review_status', type: 'TEXT' },
    { name: 'legal_status', type: 'TEXT' },
    { name: 'primary_category', type: 'TEXT' },
    { name: 'applicable_scope', type: 'TEXT' },
    { name: 'model_digest', type: 'TEXT' },
  ];

  for (const col of requiredCols) {
    if (!colNames.has(col.name)) {
      console.log(`Adding column "${col.name}" to D1 provisions table...`);
      await executeSql(`ALTER TABLE provisions ADD COLUMN ${col.name} ${col.type}`);
    }
  }

  // Create corpus_metadata table
  await executeSql(`
    CREATE TABLE IF NOT EXISTS corpus_metadata (
      version TEXT PRIMARY KEY,
      published_at TEXT NOT NULL,
      provision_count INTEGER NOT NULL,
      acts_count INTEGER NOT NULL,
      content_hash TEXT NOT NULL
    );
  `);

  // Load canonical compiled pack directly (Node-safe JSON)
  const pack = JSON.parse(fs.readFileSync(path.join(workspaceDir, 'public/packs/mylaws_corpus_latest.json'), 'utf8'));
  const provisions = pack.provisions || [];
  const acts = pack.acts || [];
  const CORPUS_VERSION = pack.version;
  const CORPUS_PUBLISHED_AT = pack.publishedAt;
  const CORPUS_HASH = pack.contentHash;

  console.log(`2. Syncing ${acts.length} acts into D1 table "acts"...`);
  for (const act of acts) {
    await executeSql(
      `INSERT OR REPLACE INTO acts (
        id, name_bn, name_en, act_number, year, category, official_bdlaws_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        act.id,
        act.name.bn,
        act.name.en,
        act.actNumber || '',
        act.year,
        act.categories[0] || 'rights',
        act.officialUrl || '',
      ]
    );
  }

  console.log(`3. Syncing ${provisions.length} canonical provisions in concurrent batches of 10...`);
  const batchSize = 10;
  for (let i = 0; i < provisions.length; i += batchSize) {
    const batch = provisions.slice(i, i + batchSize);
    await Promise.all(batch.map(p =>
      executeSql(
        `INSERT OR REPLACE INTO provisions (
          id, act_id, section_number, title_bn, title_en,
          verbatim_quote_bn, plain_explanation_bn, plain_explanation_en,
          caution_bn, caution_en, bdlaws_url, category,
          categories, content_hash, corpus_version, review_status, legal_status,
          primary_category, applicable_scope, model_digest
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.actId || p.act.en,
          p.section,
          p.title.bn,
          p.title.en,
          p.quote,
          p.explanation.bn,
          p.explanation.en,
          p.caution.bn,
          p.caution.en,
          p.sourceUrl,
          p.category,
          JSON.stringify(p.categories || [p.category]),
          p.contentHash || '',
          CORPUS_VERSION,
          p.reviewStatus || 'auto_checked',
          p.legalStatus || 'active',
          p.primaryCategory || p.category,
          p.applicableScope || 'private_dispute',
          p.modelDigest ? JSON.stringify(p.modelDigest) : null,
        ]
      )
    ));
    process.stdout.write(`  Synced ${Math.min(i + batchSize, provisions.length)} / ${provisions.length}\r`);
  }
  console.log(`\nAll ${provisions.length} provisions synced successfully!`);

  // Prune any orphaned provisions/acts removed from canonical corpus (e.g. empty omitted stubs)
  const existingProvRows = await executeSql('SELECT id FROM provisions');
  const canonicalProvIds = new Set(provisions.map(p => p.id));
  const staleProvIds = existingProvRows.map(r => r.id).filter(id => !canonicalProvIds.has(id));
  for (const staleId of staleProvIds) {
    console.log(`Pruning removed provision from D1: ${staleId}`);
    await executeSql('DELETE FROM provisions WHERE id = ?', [staleId]);
  }
  const existingActRows = await executeSql('SELECT id FROM acts');
  const canonicalActIds = new Set(acts.map(a => a.id));
  const staleActIds = existingActRows.map(r => r.id).filter(id => !canonicalActIds.has(id));
  for (const staleId of staleActIds) {
    console.log(`Pruning removed act from D1: ${staleId}`);
    await executeSql('DELETE FROM acts WHERE id = ?', [staleId]);
  }

  console.log('4. Recording published corpus release metadata...');
  await executeSql(
    `INSERT OR REPLACE INTO corpus_metadata (
      version, published_at, provision_count, acts_count, content_hash
    ) VALUES (?, ?, ?, ?, ?)`,
    [
      CORPUS_VERSION,
      CORPUS_PUBLISHED_AT,
      provisions.length,
      acts.length,
      CORPUS_HASH,
    ]
  );

  const countRes = await executeSql('SELECT count(*) as total FROM provisions');
  const actsCountRes = await executeSql('SELECT count(*) as total FROM acts');
  console.log(`\nVerified Production D1 state:`);
  console.log(`  Provisions count: ${countRes[0].total}`);
  console.log(`  Acts count: ${actsCountRes[0].total}`);
  console.log(`  Corpus Version: ${CORPUS_VERSION}`);
}

sync().catch(err => {
  console.error('D1 sync error:', err);
  process.exit(1);
});
