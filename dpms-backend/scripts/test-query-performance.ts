import "dotenv/config";
import { Client } from "pg";
import { randomUUID } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const source = new URL(
  process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
);
if (
  !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
  source.pathname !== "/dpms_db"
)
  throw new Error("Expected local dpms_db configuration");
const name = "dpms_performance_test_" + randomUUID().replaceAll("-", "");
const maintenanceUrl = new URL(source);
maintenanceUrl.pathname = "/postgres";
const maintenance = new Client({ connectionString: maintenanceUrl.toString() });
let owned = false;
let db: Client | undefined;
try {
  await maintenance.connect();
  const version = Number(
    (await maintenance.query("SHOW server_version_num")).rows[0]
      .server_version_num,
  );
  if (Math.floor(version / 10000) !== 19)
    throw new Error("PostgreSQL 19 required");
  await maintenance.query(`CREATE DATABASE "${name}"`);
  owned = true;
  const target = new URL(source);
  target.pathname = "/" + name;
  db = new Client({ connectionString: target.toString() });
  await db.connect();
  for (const dir of readdirSync("prisma/migrations").sort()) {
    const file = join("prisma/migrations", dir, "migration.sql");
    if (existsSync(file)) await db.query(readFileSync(file, "utf8"));
  }
  await db.query("SET statement_timeout = 30000");
  await db.query(
    `INSERT INTO "User" (id,name,email,"updatedAt") VALUES ('stage10-perf','Fictional performance owner','performance@stage10.dpms.example',now())`,
  );
  await db.query(
    `INSERT INTO "Organization" (id,slug,name,"registrationNumber","updatedAt") SELECT gen_random_uuid(),'stage10-perf-'||i,'Fictional Performance Organization '||i,'PERF-'||i,now() FROM generate_series(1,1000) i`,
  );
  await db.query(`INSERT INTO "RegistrationApplication" (id,reference,status,"organizationId","submittedById","createdAt","updatedAt",draft)
    SELECT gen_random_uuid(),'PERF-REG-'||i,'REJECTED',o.id,'stage10-perf',now()-(i*interval '1 minute'),now(),jsonb_build_object('organizationName',o.name)
    FROM generate_series(1,50000) i JOIN (SELECT id,name,row_number() OVER (ORDER BY slug) n FROM "Organization") o ON o.n=1+((i-1)%1000)`);
  await db.query('ANALYZE "Organization"');
  await db.query('ANALYZE "RegistrationApplication"');
  const organizationId = (
    await db.query('SELECT id FROM "Organization" ORDER BY slug LIMIT 1')
  ).rows[0].id;
  const queries = [
    {
      name: "organization-registration-page",
      sql: 'SELECT * FROM "RegistrationApplication" WHERE "organizationId"=$1 ORDER BY "createdAt" DESC LIMIT 20 OFFSET 20',
      values: [organizationId],
      maxRows: 20,
    },
    {
      name: "organization-registration-dashboard",
      sql: 'SELECT status,count(*) FROM "RegistrationApplication" WHERE "organizationId"=$1 GROUP BY status',
      values: [organizationId],
      maxRows: 9,
    },
    {
      name: "staff-status-queue",
      sql: 'SELECT * FROM "RegistrationApplication" WHERE status=$1 ORDER BY "createdAt" DESC LIMIT 20',
      values: ["REJECTED"],
      maxRows: 20,
    },
  ];
  const results = [];
  for (const query of queries) {
    const plan = (
      await db.query(
        "EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + query.sql,
        query.values,
      )
    ).rows[0]["QUERY PLAN"];
    const timings = [];
    for (let i = 0; i < 21; i++) {
      const start = performance.now();
      const result = await db.query(query.sql, query.values);
      if (result.rowCount! > query.maxRows) throw new Error("Unbounded result");
      if (
        query.name === "organization-registration-page" &&
        result.rows.some((row) => row.organizationId !== organizationId)
      )
        throw new Error("Scope mismatch");
      if (i) timings.push(performance.now() - start);
    }
    timings.sort((a, b) => a - b);
    results.push({
      name: query.name,
      repetitions: 20,
      p50Milliseconds: +timings[9].toFixed(3),
      p95Milliseconds: +timings[18].toFixed(3),
      thresholdMilliseconds: 500,
      plan,
    });
  }
  const output = resolve(".local/stage10");
  await mkdir(output, { recursive: true });
  await writeFile(
    join(output, "query-performance.json"),
    JSON.stringify(
      {
        measuredAt: new Date().toISOString(),
        postgresMajor: 19,
        fictionalOrganizations: 1000,
        fictionalHistoricalRegistrations: 50000,
        scope:
          "Direct SQL synthetic query fixtures; not valid workflow histories, production load or approved SLA",
        results,
      },
      null,
      2,
    ),
  );
  for (const result of results)
    console.info(
      `${result.name}: p95 ${result.p95Milliseconds} ms (20 measured repetitions)`,
    );
  if (
    results.some(
      (result) => result.p95Milliseconds > result.thresholdMilliseconds,
    )
  )
    throw new Error("Local query smoke budget exceeded");
  console.info(
    "Stage 10 query performance smoke passed in an owned temporary database; main dpms_db untouched.",
  );
} finally {
  await db?.end();
  if (owned && /^dpms_performance_test_[a-f0-9]{32}$/.test(name))
    await maintenance.query(`DROP DATABASE "${name}" WITH (FORCE)`);
  await maintenance.end();
}
