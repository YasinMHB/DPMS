import "dotenv/config";
import { Client } from "pg";
import { readFileSync } from "node:fs";

// Read-only inspection. Never print credentials or the connection string.
const value = process.env.DATABASE_URL;
if (!value) throw new Error("DATABASE_URL is missing");
const url = new URL(value);
const schema = url.searchParams.get("schema") ?? "public";
const connection = new URL(value);
if (process.argv.includes("--maintenance")) connection.pathname = "/postgres";
const client = new Client({ connectionString: connection.toString(), connectionTimeoutMillis: 5000 });
try {
  await client.connect();
  const identity = await client.query(`SELECT current_database() AS database,
    current_setting('server_version') AS version,
    current_setting('server_version_num')::int AS version_number,
    inet_server_port() AS port`);
  const tables = await client.query("SELECT tablename FROM pg_tables WHERE schemaname = $1 ORDER BY tablename", [schema]);
  console.info(JSON.stringify({ host: url.hostname, schema, ...identity.rows[0], tables: tables.rows.map(r => r.tablename) }, null, 2));
  if (tables.rows.some(r => r.tablename === "_prisma_migrations")) {
    if (schema !== "public") throw new Error("Inspect migration history manually for a non-public schema");
    const migrations = await client.query('SELECT migration_name, finished_at, rolled_back_at, applied_steps_count FROM public._prisma_migrations ORDER BY started_at');
    console.info(JSON.stringify({ migrations: migrations.rows }, null, 2));
  }
  if (process.argv.includes("--verify")) {
    if (schema !== "public") throw new Error("Verification currently expects public schema");
    const expected = [...readFileSync("prisma/schema.prisma", "utf8").matchAll(/^model (\w+) \{/gm)].map(m => m[1]);
    const missing = expected.filter(name => !tables.rows.some(r => r.tablename === name));
    if (missing.length) throw new Error("Expected model tables are missing");
    let applicationRows = 0;
    for (const table of expected) {
      // Names come only from the schema's word-character model declarations.
      const result = await client.query(`SELECT count(*)::int AS count FROM public."${table}"`);
      applicationRows += result.rows[0].count;
    }
    const constraints = await client.query("SELECT contype, count(*)::int AS count FROM pg_constraint WHERE connamespace = 'public'::regnamespace GROUP BY contype ORDER BY contype");
    const triggers = await client.query("SELECT count(*)::int AS count FROM pg_trigger WHERE NOT tgisinternal AND tgrelid IN (SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace)");
    console.info(JSON.stringify({ verifiedModelTables: expected.length, applicationRows, constraints: constraints.rows, historyTriggers: triggers.rows[0].count }, null, 2));
  }
} catch (error) {
  console.error("Database inspection failed", { code: (error as {code?: string}).code ?? "UNKNOWN" });
  process.exitCode = 1;
} finally { await client.end(); }
