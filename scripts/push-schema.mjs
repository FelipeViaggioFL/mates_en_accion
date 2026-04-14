// Push supabase/schema.sql to a Postgres database.
//
// Usage:
//   DATABASE_URL="postgresql://..." node scripts/push-schema.mjs
//
// Safe to re-run: the SQL uses `create table if not exists` and a
// `do $$ … exception when duplicate_object` block for policies.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.join(__dirname, "..", "supabase", "schema.sql");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Aborting.");
  process.exit(1);
}

const sql = readFileSync(schemaPath, "utf8");

const client = new pg.Client({
  connectionString,
  // Supabase pooler requires TLS but uses Supabase-issued certs we don't ship.
  ssl: { rejectUnauthorized: false },
});

try {
  console.log(`Connecting to ${new URL(connectionString).host}…`);
  await client.connect();
  console.log("Running schema.sql…");
  await client.query(sql);
  console.log("✓ schema applied");

  const { rows } = await client.query(
    `select table_name from information_schema.tables
     where table_schema = 'public'
     order by table_name`,
  );
  console.log("Public tables:");
  for (const r of rows) console.log(`  • ${r.table_name}`);
} catch (err) {
  console.error("✗ schema push failed:", err.message);
  process.exit(1);
} finally {
  await client.end();
}
