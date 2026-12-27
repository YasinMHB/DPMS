import { test, expect } from "bun:test";
import { Client } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { betterAuth } from "better-auth";
import { hashPassword } from "better-auth/crypto";
import { createOTP } from "@better-auth/utils/otp";
import { base32 } from "@better-auth/utils/base32";
import { randomUUID, randomBytes, createHash } from "node:crypto";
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

const integration =
  process.env.RUN_COMPLAINT_INTEGRATION === "true" ? test : test.skip;
integration(
  "Stage 6 real HTTP complaint intake, investigation, replies, decisions and privacy",
  async () => {
    const source = new URL(
      process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
    );
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
      source.pathname !== "/dpms_db"
    )
      throw new Error("Expected configured local dpms_db connection");
    const name = "dpms_complaint_test_" + randomUUID().replaceAll("-", "");
    const maintenanceUrl = new URL(source);
    maintenanceUrl.pathname = "/postgres";
    const maintenance = new Client({
      connectionString: maintenanceUrl.toString(),
    });
    let owned = false,
      prisma: PrismaClient | undefined,
      server: ReturnType<ReturnType<typeof createApp>["listen"]> | undefined;
    const root = await mkdtemp(join(tmpdir(), "dpms-stage6-")),
      storage = new LocalDocumentStorage(root),
      pdf = Buffer.from("%PDF-1.7\nFictional Stage 6 evidence\n%%EOF");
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
          const file = `prisma/migrations/${dir}/migration.sql`;
          if (existsSync(file)) await sql.query(readFileSync(file, "utf8"));
        }
      } finally {
        await sql.end();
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
      const files = {
        storage,
        scanner: {
          async scan() {
            return "CLEAN" as const;
          },
        },
        allowUnscanned: false,
      };
      server = createApp({ auth, prisma }, { documents: files }).listen(
        0,
        "127.0.0.1",
      );
      await new Promise<void>((r) => server!.once("listening", r));
      const address = server.address();
      if (!address || typeof address === "string")
        throw new Error("No test listener");
      const base = `http://127.0.0.1:${address.port}`;
      type Jar = Map<string, string>;
      async function request(
        path: string,
        body: unknown | undefined,
        jar: Jar = new Map(),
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
        jar: Jar = new Map(),
        status = 200,
        method = body === undefined ? "GET" : "POST",
      ) {
        const response = await request(path, body, jar, method);
        expect(response.status, `${method} ${path}`).toBe(status);
        return response.json();
      }
      const password = "CertificateFixture2026!",
        passwordHash = await hashPassword(password);
      async function actor(email: string, roleName = "Citizen") {
        const user = await prisma!.user.create({
          data: {
            id: randomUUID(),
            name: "Fictional Complaint User",
            email,
            status: "ACTIVE",
            emailVerified: true,
          },
        });
        await prisma!.account.create({
          data: {
            id: randomUUID(),
            userId: user.id,
            accountId: user.id,
            providerId: "credential",
            password: passwordHash,
          },
        });
        const role = await prisma!.role.findUniqueOrThrow({
          where: { name: roleName },
        });
        await prisma!.userRole.create({
          data: { userId: user.id, roleId: role.id },
        });
        const jar: Jar = new Map();
        await json("/api/auth/sign-in/email", { email, password }, jar);
        if (roleName !== "Citizen") {
          const factor = await json(
            "/api/auth/two-factor/enable",
            { password },
            jar,
          );
          await json(
            "/api/auth/two-factor/verify-totp",
            {
              code: await createOTP(
                base32.decode(
                  new URL(factor.totpURI).searchParams.get("secret")!,
                ),
              ).totp(),
            },
            jar,
          );
        }
        return { user, jar };
      }
      const citizen = await actor("citizen@dpms.example"),
        stranger = await actor("stranger@dpms.example"),
        orgUser = await actor("organization@dpms.example"),
        otherOrgUser = await actor("otherorg@dpms.example"),
        staff = await actor("officer@dpms.example", "DPA Officer"),
        otherStaff = await actor("otherofficer@dpms.example", "DPA Officer");
      const org = await prisma.organization.create({
        data: {
          name: "Fictional Respondent Ltd",
          slug: "complaint-fixture",
          status: "REGISTERED",
          registrationNumber: "CMP-ORG-001",
        },
      });
      const secondOrg = await prisma.organization.create({
        data: {
          name: "Unrelated Ltd",
          slug: "unrelated-complaint",
          status: "REGISTERED",
          registrationNumber: "CMP-ORG-002",
        },
      });
      const orgRole = await prisma.role.findUniqueOrThrow({
        where: { name: "Organization Administrator" },
      });
      for (const [u, o] of [
        [orgUser, org],
        [otherOrgUser, secondOrg],
      ] as const)
        await prisma.organizationMembership.create({
          data: {
            organizationId: o.id,
            userId: u.user.id,
            roleId: orgRole.id,
            status: "ACTIVE",
          },
        });
      const categories = await json(
        "/api/complaint-categories",
        undefined,
        citizen.jar,
      );
      expect(categories.categories).toHaveLength(7);
      const categoryId = categories.categories.find(
        (v: any) => v.code === "shared",
      ).id;
      const form = {
        categoryId,
        reportedOrganizationName: org.name,
        organizationId: org.id,
        complainantName: "Private Complainant",
        complainantEmail: "private@dpms.example",
        complainantPhone: "000000000",
        complainantLocation: "Fictional District",
        preferredContact: "EMAIL",
        onBehalfOfAnother: false,
        incidentDate: "2026-01-01",
        awarenessDate: "2026-01-02",
        channels: ["Email"],
        personalDataCategories: ["Contact details"],
        incidentDescription:
          "Private incident details with sensitive personal information.",
        discoveredHow: "Notified by service",
        ongoing: false,
        impactTypes: ["Distress"],
        impactDescription: "Private distress details",
        requestedActions: ["Investigate"],
        contactedOrganization: false,
        accuracyDeclaration: true,
        consentToProcess: true,
        consentToShare: true,
        declarantName: "Private Complainant",
        signature: "Private Complainant",
        declarationDate: "2026-01-03",
        documentIds: [],
      };
      const create = () => json("/api/complaints", {}, citizen.jar, 201);
      async function save(id: string, draft: unknown, r = 0) {
        return json(
          "/api/complaints/" + id + "/draft",
          { expectedRevision: r, draft },
          citizen.jar,
          200,
          "PATCH",
        );
      }
      async function assign(
        c: any,
        jar = staff.jar,
        officerId = staff.user.id,
      ) {
        return json(
          "/api/staff/complaints/" + c.id + "/assign",
          {
            expectedRevision: c.revision,
            officerId,
            reason: "Assigned for review",
          },
          jar,
        );
      }
      async function upload(
        id: string,
        jar: Jar,
        purpose = "COMPLAINT_EVIDENCE",
        body = pdf,
        status = 201,
      ) {
        const r = await request(
          "/api/complaints/" + id + "/documents",
          body,
          jar,
          "POST",
          {
            "x-file-name": "evidence.pdf",
            "x-file-type": "application/pdf",
            "x-document-purpose": purpose,
          },
        );
        expect(r.status).toBe(status);
        return r.json();
      }
      const c = await create();
      await json("/api/complaints", {}, new Map(), 401);
      await json("/api/complaints/" + c.id, undefined, stranger.jar, 404);
      await json("/api/complaints/" + c.id, undefined, staff.jar, 404);
      await json(
        "/api/complaints/" + c.id + "/submit",
        { expectedRevision: 0 },
        citizen.jar,
        400,
      );
      await save(c.id, { consentToProcess: false, accuracyDeclaration: false });
      const d = await upload(c.id, citizen.jar);
      expect(
        (
          await json(
            "/api/complaints/" + c.id + "/documents",
            undefined,
            citizen.jar,
          )
        ).documents.map((x: any) => x.id),
      ).toEqual([d.id]);
      await upload(c.id, stranger.jar, "COMPLAINT_EVIDENCE", pdf, 404);
      await upload(
        c.id,
        citizen.jar,
        "COMPLAINT_EVIDENCE",
        Buffer.from("bad"),
        415,
      );
      let current = await save(c.id, { ...form, documentIds: [d.id] }, 1);
      await json(
        "/api/complaints/" + c.id + "/draft",
        { expectedRevision: 1, draft: {} },
        citizen.jar,
        409,
        "PATCH",
      );
      const other = await create(),
        foreign = await upload(other.id, citizen.jar);
      await save(other.id, { ...form, documentIds: [d.id] });
      await json(
        "/api/complaints/" + other.id + "/submit",
        { expectedRevision: 1 },
        citizen.jar,
        400,
      );
      await prisma.document.update({
        where: { id: d.id },
        data: { scanStatus: "PENDING" },
      });
      await json(
        "/api/complaints/" + c.id + "/submit",
        { expectedRevision: current.revision },
        citizen.jar,
        409,
      );
      await prisma.document.update({
        where: { id: d.id },
        data: { scanStatus: "CLEAN" },
      });
      const stored = await prisma.document.findUniqueOrThrow({
        where: { id: d.id },
      });
      await storage.remove(stored.storageKey);
      await json(
        "/api/complaints/" + c.id + "/submit",
        { expectedRevision: current.revision },
        citizen.jar,
        503,
      );
      await storage.put(
        stored.storageKey,
        Buffer.from("%PDF-1.7 changed bytes %%EOF"),
      );
      await json(
        "/api/complaints/" + c.id + "/submit",
        { expectedRevision: current.revision },
        citizen.jar,
        409,
      );
      await storage.remove(stored.storageKey);
      await storage.put(stored.storageKey, pdf);
      current = await json(
        "/api/complaints/" + c.id + "/submit",
        { expectedRevision: current.revision },
        citizen.jar,
      );
      expect(current.status).toBe("SUBMITTED");
      await json(
        "/api/complaints/" + c.id + "/draft",
        { expectedRevision: current.revision, draft: {} },
        citizen.jar,
        409,
        "PATCH",
      );
      await json(
        "/api/complaints/" + c.id + "/submit",
        { expectedRevision: current.revision },
        citizen.jar,
        409,
      );
      await json("/api/complaints/" + c.id, undefined, orgUser.jar, 404);
      expect(
        (
          await json(
            "/api/organizations/" + org.id + "/complaints",
            undefined,
            orgUser.jar,
          )
        ).complaints,
      ).toHaveLength(0);
      expect(
        (await json("/api/complaints", undefined, stranger.jar)).complaints,
      ).toHaveLength(0);
      await json("/api/staff/complaints", undefined, citizen.jar, 403);
      const queue = await json("/api/staff/complaints", undefined, staff.jar);
      expect(queue.complaints.map((v: any) => v.id)).toEqual([c.id]);
      await json(
        "/api/staff/complaints?status=DRAFT",
        undefined,
        staff.jar,
        400,
      );
      await json("/api/complaints?page=0", undefined, citizen.jar, 400);
      await json(
        "/api/staff/complaints/" + c.id + "/assign",
        {
          expectedRevision: current.revision,
          officerId: citizen.user.id,
          reason: "Invalid officer",
        },
        staff.jar,
        400,
      );
      current = await assign(current);
      await prisma.session.updateMany({
        where: { userId: staff.user.id },
        data: { mfaVerifiedAt: null },
      });
      await json("/api/complaints/" + c.id, undefined, staff.jar, 403);
      await prisma.session.updateMany({
        where: { userId: staff.user.id },
        data: { mfaVerifiedAt: new Date() },
      });
      expect(current.status).toBe("UNDER_REVIEW");
      await json(
        "/api/staff/complaints/" + c.id + "/notes",
        {
          expectedRevision: current.revision,
          body: "Secret note",
          documentIds: [],
          occurredAt: new Date().toISOString(),
        },
        otherStaff.jar,
        403,
      );
      const internal = await upload(c.id, staff.jar, "INVESTIGATION");
      let note = await json(
        "/api/staff/complaints/" + c.id + "/notes",
        {
          expectedRevision: current.revision,
          body: "Secret investigation note",
          documentIds: [internal.id],
          occurredAt: new Date().toISOString(),
        },
        staff.jar,
        201,
      );
      current.revision = note.revision;
      const staffDetails = await json(
        "/api/complaints/" + c.id,
        undefined,
        staff.jar,
      );
      expect(staffDetails.notes[0].body).toBe("Secret investigation note");
      expect(
        JSON.stringify(
          await json("/api/complaints/" + c.id, undefined, citizen.jar),
        ),
      ).not.toContain("Secret investigation note");
      expect(
        (
          await request(
            "/api/complaints/" +
              c.id +
              "/documents/" +
              internal.id +
              "/content",
            undefined,
            citizen.jar,
          )
        ).status,
      ).toBe(404);
      expect(
        (
          await request(
            "/api/complaints/" + c.id + "/documents/" + d.id + "/content",
            undefined,
            staff.jar,
          )
        ).status,
      ).toBe(200);
      expect(
        (
          await request(
            "/api/complaints/" + c.id + "/documents/" + foreign.id + "/content",
            undefined,
            staff.jar,
          )
        ).status,
      ).toBe(404);
      await json(
        "/api/staff/complaints/" + c.id + "/documents/" + d.id + "/rescan",
        {},
        staff.jar,
      );
      current = await json(
        "/api/staff/complaints/" + c.id + "/disclosure",
        {
          expectedRevision: current.revision,
          summary: "Approved limited organization case summary",
        },
        staff.jar,
      );
      const orgDetails = await json(
        "/api/complaints/" + c.id,
        undefined,
        orgUser.jar,
      );
      expect(orgDetails.organizationSummary).toBe(
        "Approved limited organization case summary",
      );
      for (const privateValue of [
        "Private Complainant",
        "private@dpms.example",
        "Secret investigation note",
        "Private incident details",
        "000000000",
        d.id,
      ])
        expect(JSON.stringify(orgDetails)).not.toContain(privateValue);
      expect(orgDetails).not.toHaveProperty("draft");
      expect(orgDetails).not.toHaveProperty("reportedOrganizationName");
      expect(
        (
          await json(
            "/api/complaints/" + c.id + "/documents",
            undefined,
            orgUser.jar,
          )
        ).documents,
      ).toHaveLength(0);
      expect(orgDetails).not.toHaveProperty("case");
      expect(orgDetails).not.toHaveProperty("notes");
      await json("/api/complaints/" + c.id, undefined, otherOrgUser.jar, 404);
      const requestInfo = (target: string, r: number) =>
        json(
          "/api/staff/complaints/" + c.id + "/information-requests",
          {
            expectedRevision: r,
            target,
            subject: "Clarification needed",
            body:
              target === "CITIZEN"
                ? "Citizen private request"
                : "Organization targeted request",
            dueAt: new Date(Date.now() + 86400000).toISOString(),
          },
          staff.jar,
          201,
        );
      const citizenRequest = await requestInfo("CITIZEN", current.revision);
      const orgRequest = await requestInfo(
        "ORGANIZATION",
        citizenRequest.revision,
      );
      current.revision = orgRequest.revision;
      expect(
        JSON.stringify(
          await json("/api/complaints/" + c.id, undefined, orgUser.jar),
        ),
      ).not.toContain("Citizen private request");
      expect(
        JSON.stringify(
          await json("/api/complaints/" + c.id, undefined, citizen.jar),
        ),
      ).not.toContain("Organization targeted request");
      await json(
        "/api/staff/complaints/" + c.id + "/decision",
        {
          expectedRevision: current.revision,
          decision: "RESOLVED",
          outcome: "Decision",
          reason: "Sufficient evidence",
        },
        staff.jar,
        409,
      );
      await json(
        "/api/complaint-requests/" + citizenRequest.requestId + "/responses",
        {
          expectedRevision: current.revision,
          body: "Not my request",
          documentIds: [],
        },
        orgUser.jar,
        404,
      );
      const replyDoc = await upload(c.id, citizen.jar, "COMPLAINT_RESPONSE");
      let response = await json(
        "/api/complaint-requests/" + citizenRequest.requestId + "/responses",
        {
          expectedRevision: current.revision,
          body: "Citizen private reply",
          documentIds: [replyDoc.id],
        },
        citizen.jar,
        201,
      );
      current.revision = response.revision;
      expect(
        (await json("/api/complaints/" + c.id, undefined, citizen.jar)).status,
      ).toBe("AWAITING_INFORMATION");
      expect(
        JSON.stringify(
          await json("/api/complaints/" + c.id, undefined, orgUser.jar),
        ),
      ).not.toContain("Citizen private reply");
      await json(
        "/api/complaint-requests/" + citizenRequest.requestId + "/responses",
        {
          expectedRevision: current.revision,
          body: "Duplicate response",
          documentIds: [],
        },
        citizen.jar,
        409,
      );
      response = await json(
        "/api/complaint-requests/" + orgRequest.requestId + "/responses",
        {
          expectedRevision: current.revision,
          body: "Organization private reply",
          documentIds: [],
        },
        orgUser.jar,
        201,
      );
      current.revision = response.revision;
      const citizenView = await json(
        "/api/complaints/" + c.id,
        undefined,
        citizen.jar,
      );
      expect(citizenView.status).toBe("INVESTIGATING");
      expect(JSON.stringify(citizenView)).not.toContain(
        "Organization private reply",
      );
      // Submitted values, decisions and evidence remain immutable even through direct SQL.
      await expect(
        prisma.complaint.update({
          where: { id: c.id },
          data: { incidentDescription: "Tampered", revision: { increment: 1 } },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.complaintResponse.update({
          where: { id: response.id },
          data: { body: "Tampered" },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.investigationNote.delete({ where: { id: note.id } }),
      ).rejects.toThrow();
      await expect(
        prisma.documentAttachment.create({
          data: { complaintId: c.id, documentId: foreign.id },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.dpaRequest.update({
          where: { id: orgRequest.requestId },
          data: { body: "Tampered" },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.dpaRequest.create({
          data: {
            reference: "BAD-REQUEST",
            complaintId: c.id,
            organizationId: secondOrg.id,
            subject: "Bad audience",
            body: "Bad audience",
            createdById: staff.user.id,
            status: "SENT",
          },
        }),
      ).rejects.toThrow();
      current = await json(
        "/api/staff/complaints/" + c.id + "/decision",
        {
          expectedRevision: current.revision,
          decision: "RESOLVED",
          outcome: "Confirmed concern",
          reason: "Evidence reviewed",
          remedies: "Recommended correction",
        },
        staff.jar,
      );
      expect(current.status).toBe("RESOLVED");
      expect(
        (await json("/api/complaints/" + c.id, undefined, citizen.jar))
          .decisions,
      ).toHaveLength(0);
      current = await json(
        "/api/staff/complaints/" + c.id + "/actions",
        {
          expectedRevision: current.revision,
          action: "COMMUNICATE",
          reason: "Final outcome communicated",
        },
        staff.jar,
      );
      expect(
        (await json("/api/complaints/" + c.id, undefined, citizen.jar))
          .decisions[0].outcome,
      ).toBe("Confirmed concern");
      current = await json(
        "/api/staff/complaints/" + c.id + "/actions",
        {
          expectedRevision: current.revision,
          action: "CLOSE",
          reason: "Outcome communicated and case complete",
        },
        staff.jar,
      );
      expect(current.status).toBe("CLOSED");
      await json(
        "/api/staff/complaints/" + c.id + "/actions",
        {
          expectedRevision: current.revision,
          action: "INVESTIGATE",
          reason: "Cannot reopen",
        },
        staff.jar,
        409,
      );
      await expect(
        prisma.complaint.delete({ where: { id: c.id } }),
      ).rejects.toThrow();
      // Unknown organizations and refusal to share remain valid citizen complaints.
      let rejected = await create();
      await save(rejected.id, form);
      rejected = await json(
        "/api/complaints/" + rejected.id + "/submit",
        { expectedRevision: 1 },
        citizen.jar,
      );
      rejected = await assign(rejected);
      rejected = await json(
        "/api/staff/complaints/" + rejected.id + "/disclosure",
        {
          expectedRevision: rejected.revision,
          summary: "Approved case summary",
        },
        staff.jar,
      );
      rejected = await json(
        "/api/staff/complaints/" + rejected.id + "/decision",
        {
          expectedRevision: rejected.revision,
          decision: "REJECTED",
          outcome: "Not accepted",
          reason: "Private reason to complainant",
        },
        staff.jar,
      );
      expect(
        (await json("/api/complaints/" + rejected.id, undefined, orgUser.jar))
          .decisions,
      ).toHaveLength(0);
      expect(
        (await json("/api/complaints/" + rejected.id, undefined, citizen.jar))
          .decisions[0].reason,
      ).toBe("Private reason to complainant");
      let privateCase = await create();
      await save(privateCase.id, { ...form, consentToShare: false });
      privateCase = await json(
        "/api/complaints/" + privateCase.id + "/submit",
        { expectedRevision: 1 },
        citizen.jar,
      );
      privateCase = await assign(privateCase);
      await json(
        "/api/staff/complaints/" + privateCase.id + "/disclosure",
        { expectedRevision: privateCase.revision, summary: "Not permitted" },
        staff.jar,
        409,
      );
      await json(
        "/api/complaints/" + privateCase.id,
        undefined,
        orgUser.jar,
        404,
      );
      let unknown = await create();
      await save(unknown.id, {
        ...form,
        organizationId: null,
        reportedOrganizationName: "Unknown service",
        consentToShare: false,
      });
      unknown = await json(
        "/api/complaints/" + unknown.id + "/submit",
        { expectedRevision: 1 },
        citizen.jar,
      );
      unknown = await assign(unknown);
      await json(
        "/api/staff/complaints/" + unknown.id + "/disclosure",
        { expectedRevision: unknown.revision, summary: "Not permitted" },
        staff.jar,
        409,
      );
      const cancel = await json(
        "/api/staff/complaints/" + unknown.id + "/information-requests",
        {
          expectedRevision: unknown.revision,
          target: "CITIZEN",
          subject: "Further detail",
          body: "Please clarify",
          dueAt: new Date(Date.now() + 86400000).toISOString(),
        },
        staff.jar,
        201,
      );
      unknown = await json(
        "/api/staff/complaint-requests/" + cancel.requestId + "/cancel",
        { expectedRevision: cancel.revision, reason: "No longer required" },
        staff.jar,
      );
      expect(unknown.status).toBe("INVESTIGATING");
      unknown = await json(
        "/api/staff/complaints/" + unknown.id + "/decision",
        {
          expectedRevision: unknown.revision,
          decision: "REJECTED",
          outcome: "Outside scope",
          reason: "Reasoned rejection example",
        },
        staff.jar,
      );
      expect(
        (await json("/api/complaints/" + unknown.id, undefined, citizen.jar))
          .decisions[0].outcome,
      ).toBe("Outside scope");
      await json("/api/complaints/" + unknown.id, undefined, orgUser.jar, 404);
      // Conflict-of-interest checks apply both to assignment and reading.
      await prisma.organizationMembership.create({
        data: {
          organizationId: org.id,
          userId: otherStaff.user.id,
          roleId: orgRole.id,
          status: "ACTIVE",
        },
      });
      await json("/api/complaints/" + c.id, undefined, otherStaff.jar, 403);
      expect(
        (
          await json("/api/staff/complaints", undefined, otherStaff.jar)
        ).complaints.map((v: any) => v.id),
      ).not.toContain(c.id);
      // Concurrent edits preserve one revision; stale requests cannot overwrite it.
      const race = await create();
      const attempts = await Promise.all([
        request(
          "/api/complaints/" + race.id + "/draft",
          { expectedRevision: 0, draft: { reportedOrganizationName: "First" } },
          citizen.jar,
          "PATCH",
        ),
        request(
          "/api/complaints/" + race.id + "/draft",
          {
            expectedRevision: 0,
            draft: { reportedOrganizationName: "Second" },
          },
          citizen.jar,
          "PATCH",
        ),
      ]);
      expect(attempts.map((r) => r.status).sort()).toEqual([200, 409]);
      expect(
        (await prisma.complaint.findUniqueOrThrow({ where: { id: race.id } }))
          .revision,
      ).toBe(1);
      expect(
        await prisma.notification.count({ where: { type: "COMPLAINT" } }),
      ).toBeGreaterThan(0);
      console.info(
        "Stage 6 complaint workflows verified in isolated PostgreSQL/private storage; dpms_db unchanged.",
      );
    } finally {
      if (server) await new Promise<void>((r) => server!.close(() => r()));
      await prisma?.$disconnect();
      if (owned && /^dpms_complaint_test_[a-f0-9]{32}$/.test(name))
        await maintenance.query(`DROP DATABASE "${name}" WITH (FORCE)`);
      await maintenance.end();
      if (
        resolve(root).startsWith(resolve(tmpdir()) + sep) &&
        basename(root).startsWith("dpms-stage6-")
      )
        await rm(root, { recursive: true });
    }
  },
  120000,
);
