import { test, expect } from "bun:test";
import { Client } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { betterAuth } from "better-auth";
import { createOTP } from "@better-auth/utils/otp";
import { base32 } from "@better-auth/utils/base32";
import { randomUUID, randomBytes } from "node:crypto";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { PrismaClient } from "../src/generated/prisma/client";
import { createAuthOptions } from "../src/modules/auth/auth-options";
import { readAuthSettings } from "../src/config/auth-env";
import { bootstrapAccess } from "../src/modules/access/access-bootstrap";
import {
  loadPrincipal,
  requireComplaintOwner,
} from "../src/modules/access/access-service";
import { createApp } from "../src/app";
import type { AuthMail } from "../src/modules/auth/auth-mail";

const integration =
  process.env.RUN_AUTH_INTEGRATION === "true" ? test : test.skip;
integration(
  "Stage 3 real PostgreSQL HTTP authentication, MFA, sessions and authorization",
  async () => {
    const source = new URL(
      process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
    );
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
      source.pathname !== "/dpms_db"
    )
      throw new Error(
        "Integration requires the configured local dpms_db connection",
      );
    const database = "dpms_auth_test_" + randomUUID().replaceAll("-", "");
    const maintenanceUrl = new URL(source);
    maintenanceUrl.pathname = "/postgres";
    const maintenance = new Client({
      connectionString: maintenanceUrl.toString(),
    });
    let owned = false,
      prisma: PrismaClient | undefined,
      server: ReturnType<ReturnType<typeof createApp>["listen"]> | undefined;
    const messages: AuthMail[] = [];
    try {
      await maintenance.connect();
      const version = await maintenance.query(
        "SELECT current_setting('server_version_num')::int AS version",
      );
      if (Math.floor(version.rows[0].version / 10000) !== 19)
        throw new Error("Integration requires PostgreSQL 19");
      await maintenance.query(`CREATE DATABASE "${database}"`);
      owned = true;
      const testUrl = new URL(source);
      testUrl.pathname = "/" + database;
      const migrationClient = new Client({
        connectionString: testUrl.toString(),
      });
      try {
        await migrationClient.connect();
        for (const directory of readdirSync("prisma/migrations").sort()) {
          const path = `prisma/migrations/${directory}/migration.sql`;
          if (existsSync(path))
            await migrationClient.query(readFileSync(path, "utf8"));
        }
      } finally {
        await migrationClient.end();
      }
      prisma = new PrismaClient({
        adapter: new PrismaPg({ connectionString: testUrl.toString() }),
      });
      await bootstrapAccess(prisma);
      const settings = readAuthSettings({
        NODE_ENV: "test",
        BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
        BETTER_AUTH_URL: "http://localhost:5000",
        FRONTEND_URL: "http://localhost:3000",
        MAIL_TRANSPORT: "outbox",
      });
      const options = createAuthOptions(
        {
          async send(message) {
            messages.push(message);
          },
        },
        prisma,
        settings,
      );
      // Functional tests use no transport throttle; a separate default-options
      // HTTP instance below checks the actual production/development rate policy.
      options.rateLimit = { enabled: false };
      const auth = betterAuth(options);
      server = createApp({ auth, prisma }).listen(0, "127.0.0.1");
      await new Promise<void>((r) => server!.once("listening", r));
      const address = server.address();
      if (!address || typeof address === "string")
        throw new Error("No test HTTP address");
      const base = `http://127.0.0.1:${address.port}`;
      type Jar = Map<string, string>;
      const citizen: Jar = new Map(),
        other: Jar = new Map(),
        staff: Jar = new Map(),
        oldStaff: Jar = new Map();
      async function request(
        path: string,
        body?: unknown,
        jar: Jar = new Map(),
        method = body === undefined ? "GET" : "POST",
        origin = "http://localhost:3000",
      ) {
        const response = await fetch(base + path, {
          method,
          redirect: "manual",
          headers: {
            origin,
            "content-type": "application/json",
            cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        for (const cookie of response.headers.getSetCookie()) {
          const pair = cookie.split(";")[0],
            index = pair.indexOf("="),
            key = pair.slice(0, index),
            value = pair.slice(index + 1);
          if (!value || /max-age=0/i.test(cookie)) jar.delete(key);
          else jar.set(key, value);
        }
        return response;
      }
      const password = "IntegrationExample2026!";
      async function signup(email: string) {
        const response = await request("/api/auth/sign-up/email", {
          name: "Fictional Test User",
          email,
          password,
          callbackURL: "http://localhost:3000/login",
        });
        expect(response.status).toBe(200);
        const record = await prisma!.user.findUniqueOrThrow({
          where: { email: email.toLowerCase() },
        });
        expect(record.emailVerified).toBe(false);
        expect(record.status).toBe("PENDING_VERIFICATION");
        const mail = [...messages]
          .reverse()
          .find((m) => m.to === record.email && m.subject.includes("Verify"));
        expect(!!mail).toBe(true);
        const link = new URL(mail!.text.match(/https?:\/\/\S+/)![0]);
        expect((await request(link.pathname + link.search)).status).toBe(302);
        const active = await prisma!.user.findUniqueOrThrow({
          where: { id: record.id },
        });
        expect(active.status).toBe("ACTIVE");
        return record.id;
      }
      expect((await request("/api/me")).status).toBe(401);
      expect(
        (
          await request("/api/auth/sign-up/email", {
            name: "Attacker",
            email: "attacker@dpms.example",
            password,
            role: "System Administrator",
          })
        ).status,
      ).toBe(400);
      const a = await signup("citizen-a@dpms.example"),
        b = await signup("citizen-b@dpms.example"),
        s = await signup("staff@dpms.example");
      const credentials = await prisma.account.findFirstOrThrow({
        where: { userId: a, providerId: "credential" },
      });
      expect(credentials.password === password).toBe(false);
      // Login normalization, real session cookies and citizen permission boundary.
      const login = await request(
        "/api/auth/sign-in/email",
        { email: "CITIZEN-A@DPMS.EXAMPLE", password },
        citizen,
      );
      expect(login.status).toBe(200);
      expect(
        login.headers.getSetCookie().some((c) => /HttpOnly/i.test(c)),
      ).toBe(true);
      const self = await (await request("/api/me", undefined, citizen)).json();
      expect(self.user.id).toBe(a);
      expect(self.roles.includes("Citizen")).toBe(true);
      expect(
        (await request("/api/access/roles", undefined, citizen)).status,
      ).toBe(403);
      expect(
        (
          await request(
            "/api/auth/update-user",
            { status: "ACTIVE", twoFactorEnabled: true },
            citizen,
          )
        ).status,
      ).toBe(400);
      // Active memberships authorize one organization, never another.
      const org1 = await prisma.organization.create({
          data: { slug: "test-one", name: "Test One" },
        }),
        org2 = await prisma.organization.create({
          data: { slug: "test-two", name: "Test Two" },
        });
      const orgRole = await prisma.role.findUniqueOrThrow({
        where: { name: "Organization Administrator" },
      });
      await prisma.organizationMembership.create({
        data: {
          userId: a,
          organizationId: org1.id,
          roleId: orgRole.id,
          status: "ACTIVE",
        },
      });
      expect(
        (
          await request(
            `/api/organizations/${org1.id}/access`,
            undefined,
            citizen,
          )
        ).status,
      ).toBe(200);
      expect(
        (
          await request(
            `/api/organizations/${org2.id}/access`,
            undefined,
            citizen,
          )
        ).status,
      ).toBe(403);
      await prisma.organizationMembership.update({
        where: {
          organizationId_userId: { organizationId: org1.id, userId: a },
        },
        data: { status: "SUSPENDED" },
      });
      expect(
        (
          await request(
            `/api/organizations/${org1.id}/access`,
            undefined,
            citizen,
          )
        ).status,
      ).toBe(403);
      const complaint = await prisma.complaint.create({
        data: {
          reference: "TEST-CMP",
          citizenId: a,
          channels: [],
          personalDataCategories: [],
          impactTypes: [],
          requestedActions: [],
        },
      });
      await requireComplaintOwner(
        prisma,
        await loadPrincipal(prisma, a),
        complaint.id,
      );
      await expect(
        requireComplaintOwner(
          prisma,
          await loadPrincipal(prisma, b),
          complaint.id,
        ),
      ).rejects.toMatchObject({ status: 404 });
      // Unverified accounts cannot authenticate even with a valid password.
      await prisma.user.update({
        where: { id: b },
        data: { status: "PENDING_VERIFICATION", emailVerified: false },
      });
      expect(
        (
          await request(
            "/api/auth/sign-in/email",
            { email: "citizen-b@dpms.example", password },
            other,
          )
        ).status,
      ).toBe(403);
      await prisma.user.update({
        where: { id: b },
        data: { status: "ACTIVE", emailVerified: true },
      });
      // Staff must enroll, and old password-only sessions must remain unprivileged.
      const adminRole = await prisma.role.findUniqueOrThrow({
        where: { name: "System Administrator" },
      });
      await prisma.userRole.create({
        data: { userId: s, roleId: adminRole.id },
      });
      expect(
        (
          await request(
            "/api/auth/sign-in/email",
            { email: "staff@dpms.example", password },
            staff,
          )
        ).status,
      ).toBe(200);
      expect(
        (
          await request(
            "/api/auth/sign-in/email",
            { email: "staff@dpms.example", password },
            oldStaff,
          )
        ).status,
      ).toBe(200);
      expect(
        (await request("/api/access/roles", undefined, staff)).status,
      ).toBe(403);
      const enabled = await request(
        "/api/auth/two-factor/enable",
        { password },
        staff,
      );
      expect(enabled.status).toBe(200);
      const enrollment = await enabled.json();
      expect(enrollment.backupCodes.length).toBeGreaterThan(0);
      const protectedFactor = await prisma.twoFactor.findUniqueOrThrow({
        where: { userId: s },
      });
      expect(
        protectedFactor.backupCodes.includes(enrollment.backupCodes[0]),
      ).toBe(false);
      const secret = base32.decode(
        new URL(enrollment.totpURI).searchParams.get("secret")!,
      );
      const code = await createOTP(secret).totp();
      expect(
        (await request("/api/auth/two-factor/verify-totp", { code }, staff))
          .status,
      ).toBe(200);
      expect(
        (await request("/api/access/roles", undefined, staff)).status,
      ).toBe(200);
      const stale = await (
        await request("/api/me", undefined, oldStaff)
      ).json();
      expect(stale.mfaChallengeRequired).toBe(true);
      expect(
        (
          await request(
            "/api/auth/two-factor/get-totp-uri",
            { password },
            oldStaff,
          )
        ).status,
      ).toBe(403);
      expect(
        (
          await request(
            "/api/auth/two-factor/generate-backup-codes",
            { password },
            oldStaff,
          )
        ).status,
      ).toBe(403);
      expect(
        (await request("/api/auth/two-factor/enable", { password }, oldStaff))
          .status,
      ).toBe(403);
      expect(
        (await request("/api/access/roles", undefined, oldStaff)).status,
      ).toBe(403);
      expect(
        (await request("/api/auth/two-factor/disable", { password }, staff))
          .status,
      ).toBe(403);
      expect((await request("/api/auth/sign-out", {}, staff)).status).toBe(200);
      const challenge = await request(
        "/api/auth/sign-in/email",
        { email: "staff@dpms.example", password },
        staff,
      );
      expect(challenge.status).toBe(200);
      expect((await challenge.json()).twoFactorRedirect).toBe(true);
      expect((await request("/api/me", undefined, staff)).status).toBe(401);
      expect(
        (
          await request(
            "/api/auth/two-factor/verify-totp",
            { code: "not-a-valid-code" },
            staff,
          )
        ).status,
      ).toBe(401);
      expect(
        (
          await request(
            "/api/auth/two-factor/verify-backup-code",
            { code: enrollment.backupCodes[0] },
            staff,
          )
        ).status,
      ).toBe(200);
      expect(
        (
          await request(
            "/api/auth/two-factor/verify-backup-code",
            { code: enrollment.backupCodes[0] },
            staff,
          )
        ).status,
      ).toBe(401);
      expect(
        (await request("/api/access/roles", undefined, staff)).status,
      ).toBe(200);
      // Native and domain origin controls, global role assignment and account lock.
      expect(
        (
          await request(
            "/api/auth/request-password-reset",
            { email: "citizen-a@dpms.example" },
            new Map(),
            "POST",
            "https://untrusted.example",
          )
        ).status,
      ).toBe(403);
      expect(
        (
          await request(
            `/api/access/users/${a}/roles`,
            { roleId: adminRole.id },
            staff,
            "POST",
            "https://untrusted.example",
          )
        ).status,
      ).toBe(403);
      const officerRole = await prisma.role.findUniqueOrThrow({
        where: { name: "DPA Officer" },
      });
      expect(
        (await request("/api/access/permissions", undefined, staff)).status,
      ).toBe(200);
      expect(
        (
          await request(
            `/api/access/roles/${officerRole.id}/permissions`,
            { permissions: ["complaints.review"] },
            staff,
            "PUT",
          )
        ).status,
      ).toBe(204);
      expect(
        (
          await request(
            `/api/access/roles/${officerRole.id}/permissions`,
            { permissions: ["access.manage"] },
            staff,
            "PUT",
          )
        ).status,
      ).toBe(400);
      expect(
        (
          await request(
            `/api/access/roles/${adminRole.id}/permissions`,
            { permissions: ["access.manage"] },
            staff,
            "PUT",
          )
        ).status,
      ).toBe(403);
      expect(
        await prisma.rolePermission.count({
          where: { roleId: officerRole.id },
        }),
      ).toBe(1);
      expect(
        (
          await request(
            `/api/access/users/${b}/roles`,
            { roleId: officerRole.id },
            staff,
          )
        ).status,
      ).toBe(204);
      expect(
        (
          await request(
            `/api/access/users/${b}/roles/${officerRole.id}`,
            undefined,
            staff,
            "DELETE",
          )
        ).status,
      ).toBe(204);
      expect(
        (
          await request(
            `/api/access/users/${b}/roles`,
            { roleId: orgRole.id },
            staff,
          )
        ).status,
      ).toBe(400);
      expect(
        (
          await request(
            `/api/access/users/${s}/roles`,
            { roleId: officerRole.id },
            staff,
          )
        ).status,
      ).toBe(403);
      expect(
        (
          await request(
            `/api/access/users/${a}/status`,
            { status: "LOCKED" },
            staff,
            "PATCH",
          )
        ).status,
      ).toBe(204);
      expect((await request("/api/me", undefined, citizen)).status).toBe(401);
      expect(
        (
          await request(
            "/api/auth/sign-in/email",
            { email: "citizen-a@dpms.example", password },
            citizen,
          )
        ).status,
      ).toBe(403);
      expect(
        (
          await request(
            `/api/access/users/${a}/status`,
            { status: "ACTIVE" },
            staff,
            "PATCH",
          )
        ).status,
      ).toBe(204);
      // Reset tokens are hashed at rest, expire, are single-use and revoke sessions.
      expect(
        (
          await request(
            "/api/auth/sign-in/email",
            { email: "citizen-a@dpms.example", password },
            citizen,
          )
        ).status,
      ).toBe(200);
      expect(
        (
          await request("/api/auth/request-password-reset", {
            email: "citizen-a@dpms.example",
            redirectTo: "http://localhost:3000/reset-password",
          })
        ).status,
      ).toBe(200);
      const reset = [...messages]
        .reverse()
        .find(
          (m) =>
            m.to === "citizen-a@dpms.example" && m.subject.includes("Reset"),
        )!;
      const resetUrl = new URL(reset.text.match(/https?:\/\/\S+/)![0]),
        token = resetUrl.pathname.split("/").at(-1)!;
      expect(
        await prisma.verification.count({
          where: { identifier: { contains: token } },
        }),
      ).toBe(0);
      const replacement = "ReplacementExample2026!";
      expect(
        (
          await request("/api/auth/reset-password", {
            token,
            newPassword: replacement,
          })
        ).status,
      ).toBe(200);
      expect(
        (
          await request("/api/auth/reset-password", {
            token,
            newPassword: replacement,
          })
        ).status,
      ).toBe(400);
      expect((await request("/api/me", undefined, citizen)).status).toBe(401);
      expect(
        (
          await request(
            "/api/auth/sign-in/email",
            { email: "citizen-a@dpms.example", password },
            citizen,
          )
        ).status,
      ).toBe(401);
      expect(
        (
          await request(
            "/api/auth/sign-in/email",
            { email: "citizen-a@dpms.example", password: replacement },
            citizen,
          )
        ).status,
      ).toBe(200);
      const existingMailCount = messages.length;
      expect(
        (
          await request("/api/auth/request-password-reset", {
            email: "missing@dpms.example",
          })
        ).status,
      ).toBe(200);
      expect(messages.length).toBe(existingMailCount);
      expect(
        (
          await request("/api/auth/request-password-reset", {
            email: "citizen-a@dpms.example",
          })
        ).status,
      ).toBe(200);
      const expiredMail = [...messages]
          .reverse()
          .find((m) => m.subject.includes("Reset"))!,
        expiredToken = new URL(
          expiredMail.text.match(/https?:\/\/\S+/)![0],
        ).pathname
          .split("/")
          .at(-1)!;
      await prisma.verification.updateMany({
        data: { expiresAt: new Date(0) },
      });
      expect(
        (
          await request("/api/auth/reset-password", {
            token: expiredToken,
            newPassword: replacement,
          })
        ).status,
      ).toBe(400);
      await prisma.session.updateMany({
        where: { userId: a },
        data: { expiresAt: new Date(0) },
      });
      expect((await request("/api/me", undefined, citizen)).status).toBe(401);
      const events = await prisma.auditLog.findMany({
        select: { action: true, changes: true },
      });
      expect(events.some((e) => e.action === "auth.password_reset")).toBe(true);
      expect(JSON.stringify(events).includes(password)).toBe(false);
      expect(JSON.stringify(events).includes(token)).toBe(false);
      // Default HTTP limiter must ignore spoofed client-supplied IP headers.
      const limitedAuth = betterAuth(
        createAuthOptions({ async send() {} }, prisma, settings),
      );
      const limitedServer = createApp({ auth: limitedAuth, prisma }).listen(
        0,
        "127.0.0.1",
      );
      try {
        await new Promise<void>((r) => limitedServer.once("listening", r));
        const limitedAddress = limitedServer.address();
        if (!limitedAddress || typeof limitedAddress === "string")
          throw new Error("No limiter address");
        let last: Response | undefined;
        for (let i = 0; i < 6; i++)
          last = await fetch(
            `http://127.0.0.1:${limitedAddress.port}/api/auth/sign-in/email`,
            {
              method: "POST",
              headers: {
                origin: "http://localhost:3000",
                "content-type": "application/json",
                "x-dpms-client-ip": `192.0.2.${i}`,
                "x-forwarded-for": `192.0.2.${i}`,
              },
              body: JSON.stringify({ email: "missing@dpms.example", password }),
            },
          );
        expect(last!.status).toBe(429);
        expect(last!.headers.has("x-retry-after")).toBe(true);
      } finally {
        await new Promise<void>((r) => limitedServer.close(() => r()));
      }
      console.info(
        "Stage 3 integration verified in an isolated temporary PostgreSQL database; main dpms_db unchanged.",
      );
    } finally {
      if (server) await new Promise<void>((r) => server!.close(() => r()));
      await prisma?.$disconnect();
      // Only the random database successfully created by THIS test is removable.
      if (owned && /^dpms_auth_test_[a-f0-9]{32}$/.test(database))
        await maintenance.query(`DROP DATABASE "${database}" WITH (FORCE)`);
      await maintenance.end();
    }
  },
  120_000,
);
