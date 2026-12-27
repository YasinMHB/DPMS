import "dotenv/config";
process.env.NODE_ENV = "development";
process.env.DPMS_DEV_DISABLE_2FA = "false";
import { Client } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { betterAuth } from "better-auth";
import { hashPassword } from "better-auth/crypto";
import { createAuthOptions } from "../src/modules/auth/auth-options";
import { readAuthSettings } from "../src/config/auth-env";
import { bootstrapAccess } from "../src/modules/access/access-bootstrap";
import { createMailDelivery } from "../src/modules/auth/auth-mail";
import { LocalDocumentStorage } from "../src/modules/documents/document-storage";
import { randomUUID, randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join, basename, sep } from "node:path";

// This runner owns only its randomly named database, temporary storage and child.
const source = new URL(
  process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
);
if (
  !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
  source.pathname !== "/dpms_db"
)
  throw new Error("Configured local dpms_db connection required");
const frontend = resolve("../dpms-frontend"),
  dist = ".next-original-check",
  backendOrigin = "http://127.0.0.1:5019",
  origin = "http://localhost:3119";
const manifest = JSON.parse(
  readFileSync(join(frontend, dist, "routes-manifest.json"), "utf8"),
);
if (!JSON.stringify(manifest.rewrites).includes(backendOrigin + "/api"))
  throw new Error(
    "Build Stage 9 with DPMS_DIST_DIR=.next-original-check and DPMS_BACKEND_ORIGIN=http://127.0.0.1:5019 first",
  );
const maintenanceUrl = new URL(source);
maintenanceUrl.pathname = "/postgres";
const maintenance = new Client({ connectionString: maintenanceUrl.toString() }),
  name = "dpms_frontend_test_" + randomUUID().replaceAll("-", "");
const root = await mkdtemp(join(tmpdir(), "dpms-stage9-"));
let owned = false,
  db: PrismaClient | undefined,
  server: import("node:http").Server | undefined,
  next: ReturnType<typeof Bun.spawn> | undefined;
try {
  await maintenance.connect();
  const version = await maintenance.query(
    "SELECT current_setting('server_version_num')::int AS version",
  );
  if (Math.floor(version.rows[0].version / 10000) !== 19)
    throw new Error("PostgreSQL 19 required");
  await maintenance.query(`CREATE DATABASE "${name}"`);
  owned = true;
  const url = new URL(source);
  url.pathname = "/" + name;
  const sql = new Client({ connectionString: url.toString() });
  try {
    await sql.connect();
    for (const dir of readdirSync("prisma/migrations").sort()) {
      const file = join("prisma/migrations", dir, "migration.sql");
      if (existsSync(file)) await sql.query(readFileSync(file, "utf8"));
    }
  } finally {
    await sql.end();
  }
  db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url.toString() }),
  });
  await bootstrapAccess(db);
  const password = "StageNineFixture2026!",
    passwordHash = await hashPassword(password);
  const identities: Record<string, { id: string; email: string }> = {};
  for (const [key, roleName] of [
    ["owner", "Citizen"],
    ["citizen", "Citizen"],
    ["stranger", "Citizen"],
    ["staff", "System Administrator"],
  ]) {
    const id = randomUUID(),
      email = key + "@stage9.dpms.example";
    await db.user.create({
      data: {
        id,
        name: "Fictional " + key,
        email,
        status: "ACTIVE",
        emailVerified: true,
      },
    });
    await db.account.create({
      data: {
        id: randomUUID(),
        userId: id,
        accountId: id,
        providerId: "credential",
        password: passwordHash,
      },
    });
    const role = await db.role.findUniqueOrThrow({ where: { name: roleName } });
    await db.userRole.create({ data: { userId: id, roleId: role.id } });
    identities[key] = { id, email };
  }
  process.env.FRONTEND_URL = origin;
  const settings = readAuthSettings({
    NODE_ENV: "test",
    BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    BETTER_AUTH_URL: backendOrigin,
    FRONTEND_URL: origin,
  });
  const mail = createMailDelivery(settings, join(root, "auth-mail")),
    options = createAuthOptions(mail, db, settings);
  options.rateLimit = { enabled: false };
  const auth = betterAuth(options);
  const { createApp } = await import("../src/app");
  server = createApp(
    { auth, prisma: db },
    {
      mail,
      documents: {
        storage: new LocalDocumentStorage(join(root, "files")),
        scanner: {
          async scan() {
            return "CLEAN" as const;
          },
        },
        allowUnscanned: false,
      },
      finance: { returnOrigin: origin },
    },
  ).listen(5019, "127.0.0.1");
  await new Promise<void>((ok, no) => {
    server!.once("listening", ok);
    server!.once("error", no);
  });
  next = Bun.spawn(
    [
      "node",
      join(frontend, "node_modules/next/dist/bin/next"),
      "start",
      "-p",
      "3119",
    ],
    {
      cwd: frontend,
      env: {
        ...process.env,
        NODE_ENV: "production",
        DPMS_DIST_DIR: dist,
        DPMS_BACKEND_ORIGIN: backendOrigin,
      },
      stdout: "ignore",
      stderr: "pipe",
    },
  );
  let ready = false;
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(origin)).ok) {
        ready = true;
        break;
      }
    } catch {}
    await Bun.sleep(250);
  }
  if (!ready) throw new Error("Isolated Next server did not start");
  const result = Bun.spawn(["node", "scripts/original-browser.mjs"], {
    cwd: frontend,
    env: {
      ...process.env,
      STAGE9_FIXTURES: JSON.stringify({
        origin,
        root,
        password,
        identities,
        registration: JSON.parse(
          readFileSync("docs/registration-example.json", "utf8"),
        ),
        complaint: JSON.parse(
          readFileSync("docs/complaint-example.json", "utf8"),
        ),
        projectPolicy:
          process.env.RUN_STAGE10_ACCEPTANCE === "true"
            ? JSON.parse(
                readFileSync("docs/university-project-policy.json", "utf8"),
              )
            : undefined,
      }),
    },
    stdout: "inherit",
    stderr: "inherit",
  });
  if ((await result.exited) !== 0)
    throw new Error("Original-screen browser checks failed");
  console.info(
    "Original-screen browser checks passed using the real Next proxy, HttpOnly cookies, Express APIs and isolated PostgreSQL 19. Main dpms_db unchanged.",
  );
} finally {
  if (next) {
    next.kill();
    await next.exited;
  }
  if (server) await new Promise<void>((ok) => server!.close(() => ok()));
  await db?.$disconnect();
  if (owned && /^dpms_frontend_test_[a-f0-9]{32}$/.test(name))
    await maintenance.query(`DROP DATABASE "${name}" WITH (FORCE)`);
  await maintenance.end();
  const target = resolve(root);
  if (
    target.startsWith(resolve(tmpdir()) + sep) &&
    basename(target).startsWith("dpms-stage9-")
  )
    await rm(target, { recursive: true, force: true });
}
