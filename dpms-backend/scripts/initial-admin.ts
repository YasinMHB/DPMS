import { parseArgs } from "node:util";
import { z } from "zod";
import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
import { databaseUrl } from "../src/config/env";

// Local, one-time bootstrap. Register and verify your email normally first.
// No password, verification bypass or public privilege-escalation route.
try {
  const args = parseArgs({
    options: { email: { type: "string" } },
    strict: true,
  });
  const email = z.email().parse(args.values.email).trim().toLowerCase();
  const url = new URL(databaseUrl());
  if (
    process.env.NODE_ENV !== "development" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.pathname !== "/dpms_db"
  )
    throw new Error(
      "Initial administrator setup requires local development dpms_db",
    );
  const prisma = getPrisma();
  await prisma.$transaction(
    async (tx) => {
      const role = await tx.role.findUnique({
        where: { name: "System Administrator" },
      });
      if (!role || role.scope !== "GLOBAL")
        throw new Error("Run access:bootstrap first");
      if (await tx.userRole.count({ where: { roleId: role.id } }))
        throw new Error(
          "An initial administrator already exists; use authorized access APIs",
        );
      const user = await tx.user.findUnique({ where: { email } });
      if (
        !user ||
        !user.emailVerified ||
        user.status !== "ACTIVE" ||
        user.deletedAt
      )
        throw new Error(
          "Register and verify this account before administrator setup",
        );
      await tx.userRole.create({ data: { userId: user.id, roleId: role.id } });
      await tx.session.deleteMany({ where: { userId: user.id } });
      await tx.auditLog.create({
        data: {
          action: "access.initial_admin_bootstrapped",
          entityType: "User",
          entityId: user.id,
        },
      });
    },
    { isolationLevel: "Serializable" },
  );
  console.info(
    "Initial administrator assigned. Sign in again and complete MFA enrollment before staff access.",
  );
} catch (error) {
  console.error(
    error instanceof z.ZodError
      ? "Supply a valid --email for the verified account"
      : error instanceof Error
        ? error.message
        : "Initial administrator setup failed",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
