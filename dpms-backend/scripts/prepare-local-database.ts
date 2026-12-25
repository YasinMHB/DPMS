import "dotenv/config";
import { Client } from "pg";

// Creates only an absent local dpms_db, after verifying PostgreSQL major 19.
// Does not drop/reset a database, migrate tables or seed records.
const configured = new URL(process.env.DATABASE_URL ?? "postgresql://unconfigured/none");
if (!["localhost", "127.0.0.1", "[::1]"].includes(configured.hostname) || configured.pathname !== "/dpms_db") {
  throw new Error("Expected a local DATABASE_URL targeting dpms_db");
}
configured.pathname = "/postgres";
const client = new Client({ connectionString: configured.toString(), connectionTimeoutMillis: 5000 });
try {
  await client.connect();
  const identity = await client.query("SELECT current_setting('server_version_num')::int AS version, inet_server_port() AS port");
  if (Math.floor(identity.rows[0].version / 10000) !== 19) throw new Error("Expected PostgreSQL 19");
  const existing = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", ["dpms_db"]);
  if (existing.rowCount) console.info("dpms_db already exists; left unchanged.");
  else {
    await client.query('CREATE DATABASE "dpms_db"');
    console.info(`Created dpms_db on PostgreSQL 19, port ${identity.rows[0].port}.`);
  }
} catch (error) {
  console.error("Local database preparation failed", {code: (error as {code?:string}).code ?? "GUARD_OR_CONFIGURATION_ERROR"});
  process.exitCode = 1;
} finally { await client.end(); }
