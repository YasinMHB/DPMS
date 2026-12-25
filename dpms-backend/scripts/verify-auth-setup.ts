import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
import { getAuth } from "../src/modules/auth/auth";
import { createApp } from "../src/app";

// No authentication messages or user records are created by this check.
const prisma = getPrisma();
const server = createApp({ auth: getAuth(), prisma }).listen(0, "127.0.0.1");
try {
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("No listener address");
  const base = `http://127.0.0.1:${address.port}`;
  const health = await fetch(base + "/health");
  const auth = await fetch(base + "/api/auth/ok");
  const anonymous = await fetch(base + "/api/me");
  if (health.status !== 200 || auth.status !== 200 || anonymous.status !== 401)
    throw new Error("Unexpected authentication HTTP status");
  const [users, roles, permissions, grants, migrations] = await Promise.all([
    prisma.user.count(),
    prisma.role.count(),
    prisma.permission.count(),
    prisma.rolePermission.count(),
    prisma.$queryRaw<
      Array<{ migration_name: string; finished_at: Date | null }>
    >`SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at`,
  ]);
  const column = await prisma.$queryRaw<
    Array<{ column_name: string }>
  >`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'Session' AND column_name = 'mfaVerifiedAt'`;
  if (!column.length) throw new Error("Session MFA migration is missing");
  console.info(
    JSON.stringify(
      {
        health: health.status,
        auth: auth.status,
        anonymous: anonymous.status,
        users,
        roles,
        permissions,
        grants,
        mfaSessionColumn: true,
        migrations,
      },
      null,
      2,
    ),
  );
} catch {
  console.error(
    "Authentication setup verification failed. Check settings, database migration and bootstrap.",
  );
  process.exitCode = 1;
} finally {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await disconnectDatabase();
}
