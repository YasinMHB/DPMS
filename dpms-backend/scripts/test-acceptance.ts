import "dotenv/config";
import { Client } from "pg";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// Every integration runner owns and cleans its own randomly named database.
// This parent reads only counts from the configured application database.
const source = new URL(
  process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
);
if (
  !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
  source.pathname !== "/dpms_db"
)
  throw new Error("Stage 10 requires the configured local dpms_db connection");
const output = resolve(".local/stage10");
await mkdir(output, { recursive: true });
const main = new Client({ connectionString: source.toString() });
async function snapshot() {
  const result: Record<string, number> = {};
  const tables = await main.query<{ tablename: string }>(
    "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename",
  );
  for (const { tablename } of tables.rows) {
    const name = '"' + tablename.replaceAll('"', '""') + '"';
    result[tablename] = Number(
      (await main.query(`SELECT count(*) AS count FROM public.${name}`)).rows[0]
        .count,
    );
  }
  return result;
}
const startedAt = new Date().toISOString();
const checks: {
  name: string;
  exitCode: number;
  milliseconds: number;
  log: string;
}[] = [];
await main.connect();
try {
  await main.query("SET default_transaction_read_only=on");
  const version = Number(
    (await main.query("SHOW server_version_num")).rows[0].server_version_num,
  );
  if (Math.floor(version / 10000) !== 19)
    throw new Error("PostgreSQL 19 required");
  const before = await snapshot();
  for (const [name, args] of [
    ["backend-typecheck", ["x", "tsc", "--noEmit"]],
    ["backend-unit", ["test"]],
    ...[
      "auth",
      "workflows",
      "certificates",
      "complaints",
      "regulatory",
      "support",
    ].map((name) => [name, ["run", `test:${name}:integration`]]),
  ] as [string, string[]][]) {
    console.info(`Stage 10: ${name}`);
    const start = performance.now();
    const child = Bun.spawn([process.execPath, ...args], {
      cwd: process.cwd(),
      env: process.env,
      stdout: "pipe",
      stderr: "pipe",
    });
    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ]);
    const log = name + ".log";
    await writeFile(resolve(output, log), stdout + stderr);
    checks.push({
      name,
      exitCode,
      milliseconds: Math.round(performance.now() - start),
      log,
    });
    console.info(
      `${name}: ${exitCode === 0 ? "PASS" : "FAIL"} (${checks.at(-1)!.milliseconds} ms)`,
    );
  }
  const after = await snapshot();
  const mainRowCountsUnchanged =
    JSON.stringify(before) === JSON.stringify(after);
  await writeFile(
    resolve(output, "backend-results.json"),
    JSON.stringify(
      {
        startedAt,
        finishedAt: new Date().toISOString(),
        postgresMajor: 19,
        checks,
        mainRowCountsUnchanged,
        mainTableCount: Object.keys(before).length,
      },
      null,
      2,
    ),
  );
  if (!mainRowCountsUnchanged)
    throw new Error(
      "Main database row counts changed during acceptance; investigate before sign-off",
    );
  if (checks.some((check) => check.exitCode !== 0))
    throw new Error("Acceptance failures; see private .local/stage10 logs");
  console.info(
    "Stage 10 backend regression checks passed; main database row counts unchanged.",
  );
} finally {
  await main.end();
}
