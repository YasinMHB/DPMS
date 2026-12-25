import { test, expect } from "bun:test";
import { Client } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { betterAuth } from "better-auth";
import { hashPassword } from "better-auth/crypto";
import { createOTP } from "@better-auth/utils/otp";
import { base32 } from "@better-auth/utils/base32";
import { randomUUID, randomBytes } from "node:crypto";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, basename, sep } from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { createAuthOptions } from "../src/modules/auth/auth-options";
import { readAuthSettings } from "../src/config/auth-env";
import { bootstrapAccess } from "../src/modules/access/access-bootstrap";
import { LocalDocumentStorage } from "../src/modules/documents/document-storage";
import { createApp } from "../src/app";
import type { AuthMail } from "../src/modules/auth/auth-mail";
import type { ScanResult } from "../src/modules/documents/document-scanner";

const integration =
  process.env.RUN_WORKFLOW_INTEGRATION === "true" ? test : test.skip;
integration(
  "Stage 4 real HTTP organization, registration, review, documents and history workflows",
  async () => {
    const source = new URL(
      process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
    );
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
      source.pathname !== "/dpms_db"
    )
      throw new Error("Expected local dpms_db connection");
    const name = "dpms_workflow_test_" + randomUUID().replaceAll("-", "");
    const maintenanceUrl = new URL(source);
    maintenanceUrl.pathname = "/postgres";
    const maintenance = new Client({
      connectionString: maintenanceUrl.toString(),
    });
    let owned = false,
      prisma: PrismaClient | undefined,
      server: ReturnType<ReturnType<typeof createApp>["listen"]> | undefined;
    const root = await mkdtemp(join(tmpdir(), "dpms-stage4-"));
    try {
      await maintenance.connect();
      const version = await maintenance.query(
        "SELECT current_setting('server_version_num')::int AS version",
      );
      if (Math.floor(version.rows[0].version / 10000) !== 19)
        throw new Error("Expected PostgreSQL 19");
      await maintenance.query(`CREATE DATABASE "${name}"`);
      owned = true;
      const url = new URL(source);
      url.pathname = "/" + name;
      const connection = new Client({ connectionString: url.toString() });
      try {
        await connection.connect();
        for (const dir of readdirSync("prisma/migrations").sort()) {
          const file = `prisma/migrations/${dir}/migration.sql`;
          if (existsSync(file))
            await connection.query(readFileSync(file, "utf8"));
        }
      } finally {
        await connection.end();
      }
      prisma = new PrismaClient({
        adapter: new PrismaPg({ connectionString: url.toString() }),
      });
      await bootstrapAccess(prisma);
      const settings = readAuthSettings({
        NODE_ENV: "test",
        BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
        BETTER_AUTH_URL: "http://localhost:5000",
        FRONTEND_URL: "http://localhost:3000",
      });
      const options = createAuthOptions({ async send() {} }, prisma, settings);
      options.rateLimit = { enabled: false };
      const auth = betterAuth(options);
      const messages: AuthMail[] = [];
      let mailFailure = false,
        scan: ScanResult = "CLEAN";
      const fileRuntime = {
        storage: new LocalDocumentStorage(root),
        scanner: {
          async scan() {
            return scan;
          },
        },
        allowUnscanned: false,
      };
      server = createApp(
        { auth, prisma },
        {
          documents: fileRuntime,
          mail: {
            async send(message) {
              if (mailFailure) throw new Error("Fixture mail failure");
              messages.push(message);
            },
          },
        },
      ).listen(0, "127.0.0.1");
      await new Promise<void>((r) => server!.once("listening", r));
      const address = server.address();
      if (!address || typeof address === "string")
        throw new Error("No workflow HTTP address");
      const base = `http://127.0.0.1:${address.port}`;
      type Jar = Map<string, string>;
      async function request(
        path: string,
        body: unknown | undefined,
        jar: Jar,
        method = body === undefined ? "GET" : "POST",
        headers: Record<string, string> = {},
      ) {
        const response = await fetch(base + path, {
          method,
          redirect: "manual",
          headers: {
            origin: "http://localhost:3000",
            "content-type": Buffer.isBuffer(body)
              ? "application/octet-stream"
              : "application/json",
            cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "),
            ...headers,
          },
          body:
            body === undefined
              ? undefined
              : Buffer.isBuffer(body)
                ? new Uint8Array(body).buffer
                : JSON.stringify(body),
        });
        for (const c of response.headers.getSetCookie()) {
          const pair = c.split(";")[0],
            i = pair.indexOf("="),
            key = pair.slice(0, i),
            value = pair.slice(i + 1);
          if (!value || /max-age=0/i.test(c)) jar.delete(key);
          else jar.set(key, value);
        }
        return response;
      }
      async function json(
        path: string,
        body: unknown | undefined,
        jar: Jar,
        method = body === undefined ? "GET" : "POST",
        status = 200,
      ) {
        const result = await request(path, body, jar, method);
        expect(result.status, `${method} ${path}`).toBe(status);
        return result.json();
      }
      const password = "WorkflowFixturePassword2026!",
        passwordHash = await hashPassword(password);
      async function account(email: string, role = "Citizen") {
        const user = await prisma!.user.create({
          data: {
            id: randomUUID(),
            email,
            name: "Fictional Workflow User",
            emailVerified: true,
            status: "ACTIVE",
          },
        });
        await prisma!.account.create({
          data: {
            id: randomUUID(),
            userId: user.id,
            providerId: "credential",
            accountId: user.id,
            password: passwordHash,
          },
        });
        const assigned = await prisma!.role.findUniqueOrThrow({
          where: { name: role },
        });
        await prisma!.userRole.create({
          data: { userId: user.id, roleId: assigned.id },
        });
        const jar: Jar = new Map();
        await json("/api/auth/sign-in/email", { email, password }, jar);
        if (role !== "Citizen") {
          const factor = await json(
            "/api/auth/two-factor/enable",
            { password },
            jar,
          );
          const code = await createOTP(
            base32.decode(new URL(factor.totpURI).searchParams.get("secret")!),
          ).totp();
          await json("/api/auth/two-factor/verify-totp", { code }, jar);
        }
        return { user, jar };
      }
      const owner = await account("owner@dpms.example"),
        outsider = await account("outsider@dpms.example"),
        invitee = await account("invitee@dpms.example"),
        staff = await account("reviewer@dpms.example", "DPA Officer"),
        staff2 = await account("reviewer2@dpms.example", "DPA Officer");
      expect(
        (
          await request(
            "/api/organizations",
            { name: "No auth", registrationNumber: "NOAUTH" },
            new Map(),
          )
        ).status,
      ).toBe(401);
      const org = await json(
        "/api/organizations",
        { name: "Fictional Finance", registrationNumber: "reg-fixture-1" },
        owner.jar,
        "POST",
        201,
      );
      const org2 = await json(
        "/api/organizations",
        { name: "Fictional Logistics", registrationNumber: "reg-fixture-2" },
        outsider.jar,
        "POST",
        201,
      );
      expect(org.status).toBe("PENDING_APPROVAL");
      expect(org.registrationNumber).toBe("REG-FIXTURE-1");
      expect(
        (
          await request(
            "/api/organizations",
            { name: "Duplicate", registrationNumber: "REG-FIXTURE-1" },
            outsider.jar,
          )
        ).status,
      ).toBe(409);
      expect(
        (await request(`/api/organizations/${org.id}`, undefined, outsider.jar))
          .status,
      ).toBe(403);
      const invitesPath = `/api/organizations/${org.id}/invitations`;
      const invitation = await json(
        invitesPath,
        { email: invitee.user.email, role: "Read-Only Viewer" },
        owner.jar,
        "POST",
        201,
      );
      expect("tokenHash" in invitation).toBe(false);
      expect("token" in invitation).toBe(false);
      const token = new URL(
        messages.at(-1)!.text.match(/https?:\/\/\S+/)![0],
      ).searchParams.get("token")!;
      expect(
        await prisma.organizationInvitation.count({
          where: { tokenHash: token },
        }),
      ).toBe(0);
      expect(
        (
          await request(
            "/api/organizations/invitations/accept",
            { token },
            outsider.jar,
          )
        ).status,
      ).toBe(403);
      await json(
        "/api/organizations/invitations/accept",
        { token },
        invitee.jar,
      );
      expect(
        (
          await request(
            "/api/organizations/invitations/accept",
            { token },
            invitee.jar,
          )
        ).status,
      ).toBe(409);
      expect(
        (await request(`/api/organizations/${org.id}`, undefined, invitee.jar))
          .status,
      ).toBe(200);
      expect(
        (
          await request(
            `/api/organizations/${org.id}/registrations`,
            {},
            invitee.jar,
          )
        ).status,
      ).toBe(403);
      mailFailure = true;
      expect(
        (
          await request(
            invitesPath,
            { email: "mail-failure@dpms.example", role: "Read-Only Viewer" },
            owner.jar,
          )
        ).status,
      ).toBe(503);
      mailFailure = false;
      expect(
        (
          await prisma.organizationInvitation.findFirstOrThrow({
            where: { email: "mail-failure@dpms.example" },
          })
        ).status,
      ).toBe("REVOKED");
      const expired = await json(
        invitesPath,
        { email: "expired@dpms.example", role: "Read-Only Viewer" },
        owner.jar,
        "POST",
        201,
      );
      const expiredToken = new URL(
        messages.at(-1)!.text.match(/https?:\/\/\S+/)![0],
      ).searchParams.get("token")!;
      await prisma.organizationInvitation.update({
        where: { id: expired.id },
        data: { expiresAt: new Date(0) },
      });
      expect(
        (
          await request(
            "/api/organizations/invitations/accept",
            { token: expiredToken },
            owner.jar,
          )
        ).status,
      ).toBe(410);
      const revoked = await json(
        invitesPath,
        { email: "revoked@dpms.example", role: "Read-Only Viewer" },
        owner.jar,
        "POST",
        201,
      );
      const revokedToken = new URL(
        messages.at(-1)!.text.match(/https?:\/\/\S+/)![0],
      ).searchParams.get("token")!;
      expect(
        (await request(`${invitesPath}/${revoked.id}/revoke`, {}, owner.jar))
          .status,
      ).toBe(204);
      expect(
        (
          await request(
            "/api/organizations/invitations/accept",
            { token: revokedToken },
            owner.jar,
          )
        ).status,
      ).toBe(409);
      const pending = await json(
        "/api/organizations/join-requests",
        { registrationNumber: org.registrationNumber },
        outsider.jar,
        "POST",
        201,
      );
      expect(pending.status).toBe("PENDING");
      expect(
        (await request(`/api/organizations/${org.id}`, undefined, outsider.jar))
          .status,
      ).toBe(403);
      await json(
        `/api/organizations/${org.id}/memberships/${pending.id}`,
        { role: "Read-Only Viewer", status: "ACTIVE" },
        owner.jar,
        "PATCH",
      );
      await json(
        "/api/auth/sign-in/email",
        { email: outsider.user.email, password },
        outsider.jar,
      );
      expect(
        (await request(`/api/organizations/${org.id}`, undefined, outsider.jar))
          .status,
      ).toBe(200);
      const members = await json(
        `/api/organizations/${org.id}/memberships`,
        undefined,
        owner.jar,
      );
      const ownMembership = members.memberships.find(
        (m: any) => m.user.id === owner.user.id,
      );
      expect(
        (
          await request(
            `/api/organizations/${org.id}/memberships/${ownMembership.id}`,
            { role: "Read-Only Viewer", status: "SUSPENDED" },
            owner.jar,
            "PATCH",
          )
        ).status,
      ).toBe(403);
      await json(
        `/api/organizations/${org.id}/contacts`,
        { kind: "DPO", name: "Fictional DPO", email: "dpo@dpms.example" },
        owner.jar,
        "POST",
        201,
      );
      const application = await json(
        `/api/organizations/${org.id}/registrations`,
        {},
        owner.jar,
        "POST",
        201,
      );
      expect(
        (
          await request(
            `/api/organizations/${org.id}/registrations`,
            {},
            owner.jar,
          )
        ).status,
      ).toBe(409);
      expect(
        (
          await request(
            `/api/registrations/${application.id}`,
            undefined,
            staff.jar,
          )
        ).status,
      ).toBe(404);
      const partial = await json(
        `/api/registrations/${application.id}/draft`,
        {
          expectedRevision: 0,
          data: { organizationName: "Fictional Finance" },
        },
        owner.jar,
        "PATCH",
      );
      expect(
        (
          await request(
            `/api/registrations/${application.id}/submit`,
            { expectedRevision: partial.revision },
            owner.jar,
          )
        ).status,
      ).toBe(400);
      const pdf = Buffer.from(
        "%PDF-1.7\nFictional DPMS test evidence only\n%%EOF",
      );
      async function upload(
        id: string,
        purpose: string,
        jar: Jar = owner.jar,
        fileName = "evidence.pdf",
        mime = "application/pdf",
      ) {
        return request(`/api/registrations/${id}/documents`, pdf, jar, "POST", {
          "x-file-name": encodeURIComponent(fileName),
          "x-file-type": mime,
          "x-document-purpose": purpose,
        });
      }
      expect(
        (await upload(application.id, "OTHER", owner.jar, "../escape.pdf"))
          .status,
      ).toBe(400);
      expect(
        (
          await upload(
            application.id,
            "OTHER",
            owner.jar,
            "image.png",
            "image/png",
          )
        ).status,
      ).toBe(415);
      expect((await upload(application.id, "OTHER", invitee.jar)).status).toBe(
        403,
      );
      scan = "LOCAL_UNSCANNED";
      expect((await upload(application.id, "OTHER")).status).toBe(503);
      scan = "ERROR";
      expect((await upload(application.id, "OTHER")).status).toBe(503);
      scan = "INFECTED";
      expect((await upload(application.id, "OTHER")).status).toBe(422);
      scan = "CLEAN";
      const d1Response = await upload(
        application.id,
        "REGISTRATION_CERTIFICATE",
      );
      expect(d1Response.status).toBe(201);
      const d1 = await d1Response.json();
      const d2Response = await upload(application.id, "OPERATING_LICENSE");
      expect(d2Response.status).toBe(201);
      const d2 = await d2Response.json();
      expect("storageKey" in d1).toBe(false);
      expect(
        (await request(`/api/documents/${d1.id}/content`, undefined, staff.jar))
          .status,
      ).toBe(404);
      const downloaded = await request(
        `/api/documents/${d1.id}/content`,
        undefined,
        owner.jar,
      );
      expect(downloaded.status).toBe(200);
      expect(Buffer.from(await downloaded.arrayBuffer()).equals(pdf)).toBe(
        true,
      );
      expect(
        downloaded.headers.get("content-disposition")!.startsWith("attachment"),
      ).toBe(true);
      const outsiderDoc = await request(
        `/api/documents/${d1.id}/content`,
        undefined,
        new Map(),
      );
      expect(outsiderDoc.status).toBe(401);
      const form = {
        organizationName: "Fictional Finance",
        organizationType: "Private Company",
        sector: "Finance",
        registrationNumber: org.registrationNumber,
        licenseNumber: "FIXTURE-LIC",
        licenseIssuedAt: "2025-01-01",
        licenseExpiresAt: "2028-01-01",
        country: "Somalia",
        region: "Banadir",
        district: "Hodan",
        city: "Mogadishu",
        streetAddress: "Fictional Road",
        email: "contact@dpms.example",
        phone: "+252610000001",
        contactName: "Fictional Representative",
        contactPosition: "Compliance lead",
        contactEmail: owner.user.email,
        contactPhone: "+252610000001",
        dataProtectionRole: "CONTROLLER",
        mainActivities: "Fictional test operations",
        handlesPersonalInformation: true,
        personalInformationHandling: "Fictional protected records",
        accuracyDeclaration: true,
        reviewAcknowledged: true,
        furtherInformationAcknowledged: true,
        declarantName: "Fictional Representative",
        declarantPosition: "Compliance lead",
        signature: "Fictional Representative",
        declarationDate: "2026-12-01",
        documentIds: [d1.id, d2.id],
      };
      const saved = await json(
        `/api/registrations/${application.id}/draft`,
        { expectedRevision: partial.revision, data: form },
        owner.jar,
        "PATCH",
      );
      expect(
        (
          await request(
            `/api/registrations/${application.id}/submit`,
            { expectedRevision: 0 },
            owner.jar,
          )
        ).status,
      ).toBe(409);
      let current = await json(
        `/api/registrations/${application.id}/submit`,
        { expectedRevision: saved.revision },
        owner.jar,
      );
      expect(current.status).toBe("SUBMITTED");
      expect(
        (
          await request(
            `/api/registrations/${application.id}/draft`,
            { expectedRevision: current.revision, data: {} },
            owner.jar,
            "PATCH",
          )
        ).status,
      ).toBe(409);
      expect((await upload(application.id, "OTHER")).status).toBe(409);
      expect(
        (
          await request(
            `/api/staff/registrations/${application.id}/assign`,
            { expectedRevision: current.revision, reviewerId: owner.user.id },
            staff.jar,
          )
        ).status,
      ).toBe(400);
      current = await json(
        `/api/staff/registrations/${application.id}/assign`,
        { expectedRevision: current.revision, reviewerId: staff.user.id },
        staff.jar,
      );
      expect(
        (
          await request(
            `/api/staff/registrations/${application.id}/decision`,
            {
              expectedRevision: current.revision,
              decision: "APPROVED",
              documentsComplete: true,
              notes: "Unassigned reviewer",
            },
            staff2.jar,
          )
        ).status,
      ).toBe(409);
      const info = await json(
        `/api/staff/registrations/${application.id}/information-requests`,
        {
          expectedRevision: current.revision,
          subject: "Clarify activities",
          body: "Please clarify the fictional handling process.",
        },
        staff.jar,
        "POST",
        201,
      );
      current = await json(
        `/api/registrations/${application.id}`,
        undefined,
        owner.jar,
      );
      expect(current.status).toBe("MORE_INFO_REQUIRED");
      expect(
        (
          await request(
            `/api/registrations/${application.id}/submit`,
            { expectedRevision: current.revision },
            owner.jar,
          )
        ).status,
      ).toBe(409);
      await json(
        `/api/registration-requests/${info.id}/responses`,
        { body: "First clarification." },
        owner.jar,
        "POST",
        201,
      );
      await json(
        `/api/registration-requests/${info.id}/responses`,
        { body: "Further clarification.", documentIds: [d1.id] },
        owner.jar,
        "POST",
        201,
      );
      const revised = await json(
        `/api/registrations/${application.id}/draft`,
        {
          expectedRevision: current.revision,
          data: { mainActivities: "Revised fictional activities" },
        },
        owner.jar,
        "PATCH",
      );
      current = await json(
        `/api/registrations/${application.id}/submit`,
        { expectedRevision: revised.revision },
        owner.jar,
      );
      const versions = await prisma.registrationApplicationVersion.findMany({
        where: { applicationId: application.id },
        orderBy: { version: "asc" },
      });
      expect(versions.length).toBe(2);
      expect(versions[0].mainActivities).toBe("Fictional test operations");
      expect(versions[1].mainActivities).toBe("Revised fictional activities");
      expect(
        await prisma.dpaRequestResponse.count({
          where: { requestId: info.id },
        }),
      ).toBe(2);
      expect(
        (await prisma.dpaRequest.findUniqueOrThrow({ where: { id: info.id } }))
          .status,
      ).toBe("CLOSED");
      current = await json(
        `/api/staff/registrations/${application.id}/assign`,
        { expectedRevision: current.revision, reviewerId: staff2.user.id },
        staff.jar,
      );
      expect(
        (
          await request(
            `/api/staff/registrations/${application.id}/decision`,
            {
              expectedRevision: current.revision,
              decision: "APPROVED",
              documentsComplete: false,
              notes: "Incomplete documents",
            },
            staff2.jar,
          )
        ).status,
      ).toBe(400);
      current = await json(
        `/api/staff/registrations/${application.id}/decision`,
        {
          expectedRevision: current.revision,
          decision: "APPROVED",
          documentsComplete: true,
          notes: "Approved fictional complete application",
        },
        staff2.jar,
      );
      expect(current.status).toBe("APPROVED");
      expect(await prisma.certificate.count()).toBe(0);
      expect(await prisma.invoice.count()).toBe(0);
      await expect(
        prisma.registrationApplicationVersion.update({
          where: { id: versions[0].id },
          data: { organizationName: "Tamper" },
        }),
      ).rejects.toThrow();
      const approved = await json(
        `/api/organizations/${org.id}`,
        undefined,
        owner.jar,
      );
      expect(approved.status).toBe("REGISTERED");
      expect(approved.mainActivities).toBe("Revised fictional activities");
      expect(
        (
          await request(
            `/api/organizations/${org.id}`,
            {
              expectedRevision: approved.revision,
              changes: { name: "Direct edit" },
            },
            owner.jar,
            "PATCH",
          )
        ).status,
      ).toBe(409);
      const amendment = await json(
        `/api/organizations/${org.id}/amendments`,
        {
          expectedRevision: approved.revision,
          changes: { tradingName: "Approved New Trading Name" },
          reason: "Fictional amendment",
        },
        owner.jar,
        "POST",
        201,
      );
      const stale = await json(
        `/api/organizations/${org.id}/amendments`,
        {
          expectedRevision: approved.revision,
          changes: { tradingName: "Stale Trading Name" },
          reason: "Competing amendment",
        },
        owner.jar,
        "POST",
        201,
      );
      await json(
        `/api/staff/organization-amendments/${amendment.id}/decision`,
        { decision: "APPROVED", notes: "Accepted change" },
        staff.jar,
      );
      expect(
        (
          await request(
            `/api/staff/organization-amendments/${stale.id}/decision`,
            { decision: "APPROVED", notes: "Must not overwrite" },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      expect(
        (
          await request(
            `/api/staff/organization-amendments/${amendment.id}/decision`,
            { decision: "REJECTED", notes: "Cannot rewrite decision" },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      const second = await json(
        `/api/organizations/${org2.id}/registrations`,
        {},
        outsider.jar,
        "POST",
        201,
      );
      expect(
        (
          await request(
            `/api/registrations/${second.id}/draft`,
            { expectedRevision: 0, data: { documentIds: [d1.id] } },
            outsider.jar,
            "PATCH",
          )
        ).status,
      ).toBe(400);
      const races = await Promise.all([
        request(
          `/api/registrations/${second.id}/draft`,
          { expectedRevision: 0, data: { sector: "One" } },
          outsider.jar,
          "PATCH",
        ),
        request(
          `/api/registrations/${second.id}/draft`,
          { expectedRevision: 0, data: { sector: "Two" } },
          outsider.jar,
          "PATCH",
        ),
      ]);
      expect(races.map((r) => r.status).sort()).toEqual([200, 409]);
      const a = await upload(
          second.id,
          "REGISTRATION_CERTIFICATE",
          outsider.jar,
        ),
        b = await upload(second.id, "OPERATING_LICENSE", outsider.jar);
      expect(a.status).toBe(201);
      expect(b.status).toBe(201);
      const da = await a.json(),
        db = await b.json();
      let otherApp = await json(
        `/api/registrations/${second.id}/draft`,
        {
          expectedRevision: 1,
          data: {
            ...form,
            organizationName: "Fictional Logistics",
            registrationNumber: org2.registrationNumber,
            documentIds: [da.id, db.id],
          },
        },
        outsider.jar,
        "PATCH",
      );
      otherApp = await json(
        `/api/registrations/${second.id}/submit`,
        { expectedRevision: otherApp.revision },
        outsider.jar,
      );
      otherApp = await json(
        `/api/staff/registrations/${second.id}/assign`,
        { expectedRevision: otherApp.revision, reviewerId: staff.user.id },
        staff.jar,
      );
      otherApp = await json(
        `/api/staff/registrations/${second.id}/decision`,
        {
          expectedRevision: otherApp.revision,
          decision: "RETURNED",
          documentsComplete: false,
          notes: "Return to correct the form",
        },
        staff.jar,
      );
      expect(otherApp.status).toBe("RETURNED");
      otherApp = await json(
        `/api/registrations/${second.id}/submit`,
        { expectedRevision: otherApp.revision },
        outsider.jar,
      );
      otherApp = await json(
        `/api/staff/registrations/${second.id}/assign`,
        { expectedRevision: otherApp.revision, reviewerId: staff.user.id },
        staff.jar,
      );
      otherApp = await json(
        `/api/staff/registrations/${second.id}/decision`,
        {
          expectedRevision: otherApp.revision,
          decision: "REJECTED",
          documentsComplete: false,
          notes: "Rejected fictional application",
        },
        staff.jar,
      );
      expect(otherApp.status).toBe("REJECTED");
      const replacement = await json(
        `/api/organizations/${org2.id}/registrations`,
        {},
        outsider.jar,
        "POST",
        201,
      );
      expect(replacement.reference === second.reference).toBe(false);
      fileRuntime.allowUnscanned = true;
      scan = "LOCAL_UNSCANNED";
      const local1 = await upload(
          replacement.id,
          "REGISTRATION_CERTIFICATE",
          outsider.jar,
        ),
        local2 = await upload(
          replacement.id,
          "OPERATING_LICENSE",
          outsider.jar,
        );
      expect(local1.status).toBe(201);
      expect(local2.status).toBe(201);
      const localDoc1 = await local1.json(),
        localDoc2 = await local2.json();
      expect(localDoc1.scanStatus).toBe("LOCAL_UNSCANNED");
      let localApp = await json(
        `/api/registrations/${replacement.id}/draft`,
        {
          expectedRevision: 0,
          data: {
            ...form,
            organizationName: "Fictional Logistics",
            registrationNumber: org2.registrationNumber,
            documentIds: [localDoc1.id, localDoc2.id],
          },
        },
        outsider.jar,
        "PATCH",
      );
      localApp = await json(
        `/api/registrations/${replacement.id}/submit`,
        { expectedRevision: localApp.revision },
        outsider.jar,
      );
      localApp = await json(
        `/api/staff/registrations/${replacement.id}/assign`,
        { expectedRevision: localApp.revision, reviewerId: staff.user.id },
        staff.jar,
      );
      const unacknowledged = await request(
        `/api/staff/registrations/${replacement.id}/decision`,
        {
          expectedRevision: localApp.revision,
          decision: "APPROVED",
          documentsComplete: true,
          notes: "Development approval",
        },
        staff.jar,
      );
      expect(unacknowledged.status).toBe(400);
      expect((await unacknowledged.json()).error).toBe(
        "UNSCANNED_DEVELOPMENT_DOCUMENTS_REQUIRE_ACKNOWLEDGEMENT",
      );
      const localApproved = await json(
        `/api/staff/registrations/${replacement.id}/decision`,
        {
          expectedRevision: localApp.revision,
          decision: "APPROVED",
          documentsComplete: true,
          acknowledgeUnscanned: true,
          notes: "Explicit local-only unscanned acknowledgement",
        },
        staff.jar,
      );
      expect(localApproved.status).toBe("APPROVED");
      fileRuntime.allowUnscanned = false;
      scan = "CLEAN";
      const otherVersion =
        await prisma.registrationApplicationVersion.findFirstOrThrow({
          where: { applicationId: second.id },
        });
      await expect(
        prisma.documentAttachment.create({
          data: { documentId: d1.id, applicationVersionId: otherVersion.id },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.document.update({
          where: { id: d1.id },
          data: { fileName: "rewritten.pdf" },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.organizationAmendment.update({
          where: { id: amendment.id },
          data: { proposedChanges: { name: "Tampered" } },
        }),
      ).rejects.toThrow();
      const viewer = await prisma.role.findUniqueOrThrow({
        where: { name: "Read-Only Viewer" },
      });
      await prisma.organizationMembership.create({
        data: {
          organizationId: org.id,
          userId: staff2.user.id,
          roleId: viewer.id,
          status: "ACTIVE",
        },
      });
      expect(
        (
          await request(
            `/api/staff/organization-amendments/${stale.id}/decision`,
            {
              decision: "REJECTED",
              notes: "Affiliated reviewer must not decide",
            },
            staff2.jar,
          )
        ).status,
      ).toBe(403);
      expect(await prisma.applicationReview.count()).toBe(4);
      expect(await prisma.notification.count()).toBeGreaterThan(0);
      const events = JSON.stringify(
        await prisma.auditLog.findMany({
          select: { action: true, changes: true },
        }),
      );
      expect(events.includes(password)).toBe(false);
      expect(events.includes(token)).toBe(false);
      console.info(
        "Stage 4 workflows verified in an isolated temporary PostgreSQL database; dpms_db unchanged.",
      );
    } finally {
      if (server) await new Promise<void>((r) => server!.close(() => r()));
      await prisma?.$disconnect();
      if (owned && /^dpms_workflow_test_[a-f0-9]{32}$/.test(name))
        await maintenance.query(`DROP DATABASE "${name}" WITH (FORCE)`);
      await maintenance.end();
      if (
        resolve(root).startsWith(resolve(tmpdir()) + sep) &&
        basename(root).startsWith("dpms-stage4-")
      )
        await rm(root, { recursive: true });
    }
  },
  120000,
);
