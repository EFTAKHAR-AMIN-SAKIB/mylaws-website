-- Cloudflare D1 `mylaws-db`: live schema, exported 2026-12-06 from sqlite_master (no data).
-- D1 holds accounts and history (users, user_queries). offices (4 rows) is read by no code; the app uses
-- src/data/offices.ts. The legal corpus is bundled with the app (src/data/legal); the old D1 copy
-- (acts, provisions, corpus_metadata) was dropped on 2026-12-06, see docs/PROGRESS.md section 13.
-- Apply with: wrangler d1 execute mylaws-db --remote --file db/schema.sql (statements are idempotent).

CREATE TABLE IF NOT EXISTS offices (
      id TEXT PRIMARY KEY,
      name_bn TEXT NOT NULL,
      name_en TEXT NOT NULL,
      hotline TEXT,
      website TEXT,
      address_bn TEXT,
      address_en TEXT,
      mandate_bn TEXT,
      mandate_en TEXT
    );

CREATE TABLE IF NOT EXISTS user_queries (id TEXT PRIMARY KEY, userId TEXT NOT NULL, question TEXT NOT NULL, language TEXT NOT NULL, engineProvenance TEXT, status TEXT, responseSnippet TEXT, createdAt TEXT);

CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT, displayName TEXT, photoURL TEXT, provider TEXT, dailyQueryCount INTEGER DEFAULT 0, lastQueryDate TEXT, totalQueries INTEGER DEFAULT 0, createdAt TEXT, updatedAt TEXT);

CREATE INDEX IF NOT EXISTS idx_user_queries_created ON user_queries(createdAt);

CREATE INDEX IF NOT EXISTS idx_user_queries_user_created ON user_queries(userId, createdAt);
