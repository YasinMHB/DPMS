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
  process.env.RUN_REGULATORY_INTEGRATION === "true" ? test : test.skip;
integration(
  "Stage 7 real HTTP questionnaire, compliance, corrective-action and breach workflows",
  async () => {
    const source = new URL(
      process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
    );
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
      source.pathname !== "/dpms_db"
    )
      throw new Error("Expected configured local dpms_db connection");
    const name = "dpms_regulatory_test_" + randomUUID().replaceAll("-", "");
    const maintenanceUrl = new URL(source);
    maintenanceUrl.pathname = "/postgres";
    const maintenance = new Client({
      connectionString: maintenanceUrl.toString(),
    });
    let owned = false,
      prisma: PrismaClient | undefined,
      server: ReturnType<ReturnType<typeof createApp>["listen"]> | undefined;
    const root = await mkdtemp(join(tmpdir(), "dpms-stage7-")),
      storage = new LocalDocumentStorage(root),
      pdf = Buffer.from("%PDF-1.7\nFictional Stage 7 evidence\n%%EOF");
    try {
      await maintenance.connect();
      const serverVersion = await maintenance.query(
        "SELECT current_setting('server_version_num')::int AS version",
      );
      if (Math.floor(serverVersion.rows[0].version / 10000) !== 19)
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
      const password = "RegulatoryFixture2026!",
        passwordHash = await hashPassword(password);
      async function actor(email: string, roleName = "Citizen") {
        const user = await prisma!.user.create({
          data: {
            id: randomUUID(),
            name: "Fictional Regulatory User",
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
      const owner = await actor("owner@dpms.example"),
        stranger = await actor("stranger@dpms.example"),
        finance = await actor("finance@dpms.example"),
        citizen = await actor("citizen@dpms.example"),
        staff = await actor("staff@dpms.example", "DPA Officer"),
        otherStaff = await actor("other-staff@dpms.example", "DPA Officer");
      const org = await prisma.organization.create({
        data: {
          name: "Fictional Regulatory Ltd",
          slug: "regulatory-fixture",
          status: "REGISTERED",
          registrationNumber: "REG-001",
        },
      });
      const otherOrg = await prisma.organization.create({
        data: {
          name: "Unrelated Ltd",
          slug: "unrelated-regulatory-fixture",
          status: "REGISTERED",
          registrationNumber: "REG-002",
        },
      });
      const memberRole = await prisma.role.findUniqueOrThrow({
        where: { name: "Organization Administrator" },
      });
      const financeRole = await prisma.role.findUniqueOrThrow({
        where: { name: "Finance & Billing" },
      });
      for (const [u, o, role] of [
        [owner, org, memberRole],
        [stranger, otherOrg, memberRole],
        [finance, org, financeRole],
      ] as const)
        await prisma.organizationMembership.create({
          data: {
            organizationId: o.id,
            userId: u.user.id,
            roleId: role.id,
            status: "ACTIVE",
          },
        });
      const future = new Date(Date.now() + 7 * 86400000).toISOString();
      const definition = {
        title: "Fictional compliance questionnaire",
        description: "All seven supported answer types",
        dueAt: future,
        questions: [
          {
            code: "YES",
            type: "YES_NO",
            text: "Is a privacy lead designated?",
            required: true,
          },
          {
            code: "SINGLE",
            type: "SINGLE_CHOICE",
            text: "Select training frequency",
            required: true,
            options: [
              { value: "annual", label: "Annual" },
              { value: "none", label: "Not yet" },
            ],
          },
          {
            code: "MULTI",
            type: "MULTIPLE_CHOICE",
            text: "Select safeguards in use",
            required: true,
            options: [
              { value: "access", label: "Access controls" },
              { value: "mfa", label: "MFA" },
            ],
          },
          {
            code: "SHORT",
            type: "SHORT_TEXT",
            text: "Name the privacy lead",
            required: true,
            evidenceRequired: true,
          },
          {
            code: "NUM",
            type: "NUMBER",
            text: "Provide an exact decimal",
            required: true,
          },
          {
            code: "LONG",
            type: "LONG_TEXT",
            text: "Describe request handling",
            required: true,
          },
          {
            code: "FILE",
            type: "FILE",
            text: "Attach current policy",
            required: true,
          },
          {
            code: "DATE",
            type: "SHORT_TEXT",
            format: "DATE",
            text: "Policy review date",
            required: false,
          },
        ],
      };
      await json(
        "/api/staff/questionnaires",
        { code: "NOAUTH", title: "Unauthorized" },
        new Map(),
        401,
      );
      await json(
        "/api/staff/questionnaires",
        { code: "NOAUTH", title: "Unauthorized" },
        owner.jar,
        403,
      );
      const questionnaire = await json(
        "/api/staff/questionnaires",
        { code: "FICTIONAL", title: definition.title },
        staff.jar,
        201,
      );
      let versionId = questionnaire.versionId;
      await json(
        "/api/staff/questionnaire-versions/" + versionId + "/publish",
        { expectedRevision: 0 },
        staff.jar,
        400,
      );
      await json(
        "/api/staff/questionnaire-versions/" + versionId,
        {
          ...definition,
          expectedRevision: 0,
          questions: [
            { code: "Q1", type: "DATE", text: "Bad type", required: true },
          ],
        },
        staff.jar,
        400,
        "PATCH",
      );
      await json(
        "/api/staff/questionnaire-versions/" + versionId,
        {
          ...definition,
          expectedRevision: 0,
          questions: [definition.questions[1], definition.questions[1]],
        },
        staff.jar,
        400,
        "PATCH",
      );
      let version = await json(
        "/api/staff/questionnaire-versions/" + versionId,
        { ...definition, expectedRevision: 0 },
        staff.jar,
        200,
        "PATCH",
      );
      await json(
        "/api/staff/questionnaire-versions/" + versionId,
        { ...definition, expectedRevision: 0 },
        staff.jar,
        409,
        "PATCH",
      );
      version = await json(
        "/api/staff/questionnaire-versions/" + versionId + "/publish",
        { expectedRevision: version.revision },
        staff.jar,
      );
      expect(version.status).toBe("PUBLISHED");
      await json(
        "/api/staff/questionnaire-versions/" + versionId,
        { ...definition, expectedRevision: version.revision },
        staff.jar,
        409,
        "PATCH",
      );
      const published = (
        await json(
          "/api/organizations/" + org.id + "/questionnaire-versions",
          undefined,
          owner.jar,
        )
      ).versions[0];
      expect(
        new Set(published.question_version.map((q: any) => q.type)).size,
      ).toBe(7);
      expect(published.title).toBe(definition.title);
      expect(published).not.toHaveProperty("createdById");
      await json(
        "/api/organizations/" + otherOrg.id + "/questionnaire-versions",
        undefined,
        owner.jar,
        403,
      );
      await json(
        "/api/organizations/" + org.id + "/questionnaire-versions",
        undefined,
        finance.jar,
        403,
      );
      const q = (code: string) =>
        published.question_version.find((q: any) => q.code === code);
      await expect(
        prisma.question.update({
          where: { id: q("YES").id },
          data: { text: "Changed published question" },
        }),
      ).rejects.toThrow();
      const option = await prisma.questionOption.findFirstOrThrow({
        where: { questionId: q("SINGLE").id },
      });
      await expect(
        prisma.questionOption.delete({ where: { id: option.id } }),
      ).rejects.toThrow();
      await expect(
        prisma.questionnaireVersion.update({
          where: { id: versionId },
          data: { title: "Rewritten history", revision: { increment: 1 } },
        }),
      ).rejects.toThrow();
      const clone = await json(
        "/api/staff/questionnaires/" + questionnaire.id + "/versions",
        { cloneFromId: versionId },
        staff.jar,
        201,
      );
      expect(clone.version).toBe(2);
      const cloneData = await json(
        "/api/staff/questionnaire-versions/" + clone.id,
        undefined,
        staff.jar,
      );
      expect(cloneData.question_version).toHaveLength(8);
      expect(cloneData.question_version[0].id).not.toBe(q("YES").id);
      let submission = await json(
        "/api/organizations/" + org.id + "/compliance-submissions",
        { versionId, period: "Fictional period" },
        owner.jar,
        201,
      );
      await json(
        "/api/organizations/" + org.id + "/compliance-submissions",
        { versionId, period: "Fictional period" },
        owner.jar,
        409,
      );
      await json(
        "/api/compliance-submissions/" + submission.id,
        undefined,
        stranger.jar,
        404,
      );
      await json(
        "/api/compliance-submissions/" + submission.id,
        undefined,
        staff.jar,
        404,
      );
      expect(
        (await json("/api/staff/compliance-submissions", undefined, staff.jar))
          .submissions,
      ).toHaveLength(0);
      await json(
        "/api/compliance-submissions/" + submission.id + "/submit",
        { expectedRevision: 0 },
        owner.jar,
        400,
      );
      const regulatoryPath = (kind: string, id: string) =>
        "/api/regulatory/" + kind + "/" + id;
      async function upload(
        kind: string,
        id: string,
        purpose: string,
        jar = owner.jar,
        status = 201,
      ) {
        const r = await request(
          regulatoryPath(kind, id) + "/documents",
          pdf,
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
      const policy = await upload(
        "compliance",
        submission.id,
        "COMPLIANCE_EVIDENCE",
      );
      const leadEvidence = await upload(
        "compliance",
        submission.id,
        "COMPLIANCE_EVIDENCE",
      );
      await upload(
        "compliance",
        submission.id,
        "COMPLIANCE_EVIDENCE",
        stranger.jar,
        403,
      );
      const makeAnswers = (policyId: string, leadId: string) => [
        { questionId: q("YES").id, booleanValue: false, documentIds: [] },
        {
          questionId: q("SINGLE").id,
          selectedValues: ["annual"],
          documentIds: [],
        },
        {
          questionId: q("MULTI").id,
          selectedValues: ["access", "mfa"],
          documentIds: [],
        },
        {
          questionId: q("SHORT").id,
          textValue: "Fictional Privacy Lead",
          documentIds: [leadId],
        },
        {
          questionId: q("NUM").id,
          numberValue: "9007199254740993.0001",
          documentIds: [],
        },
        {
          questionId: q("LONG").id,
          textValue: "Requests are received, reviewed and tracked.",
          documentIds: [],
        },
        { questionId: q("FILE").id, documentIds: [policyId] },
        { questionId: q("DATE").id, textValue: "2026-01-01", documentIds: [] },
      ];
      await json(
        "/api/compliance-submissions/" + submission.id + "/draft",
        {
          expectedRevision: 0,
          answers: [{ questionId: q("YES").id, textValue: "false" }],
        },
        owner.jar,
        400,
        "PATCH",
      );
      await json(
        "/api/compliance-submissions/" + submission.id + "/draft",
        {
          expectedRevision: 0,
          answers: [
            { questionId: q("SINGLE").id, selectedValues: ["invented"] },
          ],
        },
        owner.jar,
        400,
        "PATCH",
      );
      await json(
        "/api/compliance-submissions/" + submission.id + "/draft",
        {
          expectedRevision: 0,
          answers: [
            {
              questionId: cloneData.question_version[0].id,
              booleanValue: true,
            },
          ],
        },
        owner.jar,
        400,
        "PATCH",
      );
      submission = await json(
        "/api/compliance-submissions/" + submission.id + "/draft",
        {
          expectedRevision: 0,
          answers: makeAnswers(policy.id, leadEvidence.id),
        },
        owner.jar,
        200,
        "PATCH",
      );
      await prisma.document.update({
        where: { id: policy.id },
        data: { scanStatus: "PENDING" },
      });
      await json(
        "/api/compliance-submissions/" + submission.id + "/submit",
        { expectedRevision: submission.revision },
        owner.jar,
        409,
      );
      await prisma.document.update({
        where: { id: policy.id },
        data: { scanStatus: "CLEAN" },
      });
      const policyRow = await prisma.document.findUniqueOrThrow({
        where: { id: policy.id },
      });
      await storage.remove(policyRow.storageKey);
      await json(
        "/api/compliance-submissions/" + submission.id + "/submit",
        { expectedRevision: submission.revision },
        owner.jar,
        503,
      );
      await storage.put(policyRow.storageKey, pdf);
      submission = await json(
        "/api/compliance-submissions/" + submission.id + "/submit",
        { expectedRevision: submission.revision },
        owner.jar,
      );
      expect(submission.status).toBe("SUBMITTED");
      const detail = await json(
        "/api/compliance-submissions/" + submission.id,
        undefined,
        owner.jar,
      );
      expect(
        detail.answers.find((a: any) => a.questionId === q("YES").id)
          .booleanValue,
      ).toBe(false);
      expect(
        detail.answers.find((a: any) => a.questionId === q("NUM").id)
          .numberValue,
      ).toBe("9007199254740993.0001");
      expect(detail.answers).toHaveLength(8);
      await json(
        "/api/compliance-submissions/" + submission.id + "/draft",
        { expectedRevision: submission.revision, answers: [] },
        owner.jar,
        409,
        "PATCH",
      );
      await expect(
        prisma.questionResponse.update({
          where: { id: detail.answers[0].id },
          data: { booleanValue: true },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.complianceSubmission.update({
          where: { id: submission.id },
          data: { draft: { answers: [] }, revision: { increment: 1 } },
        }),
      ).rejects.toThrow();
      await json(
        "/api/staff/compliance-submissions/" + submission.id + "/assign",
        {
          expectedRevision: submission.revision,
          reviewerId: citizen.user.id,
          reason: "Invalid reviewer",
        },
        staff.jar,
        400,
      );
      submission = await json(
        "/api/staff/compliance-submissions/" + submission.id + "/assign",
        {
          expectedRevision: submission.revision,
          reviewerId: staff.user.id,
          reason: "Independent review",
        },
        staff.jar,
      );
      await prisma.session.updateMany({
        where: { userId: staff.user.id },
        data: { mfaVerifiedAt: null },
      });
      await json(
        "/api/compliance-submissions/" + submission.id,
        undefined,
        staff.jar,
        403,
      );
      await prisma.session.updateMany({
        where: { userId: staff.user.id },
        data: { mfaVerifiedAt: new Date() },
      });
      await json(
        "/api/staff/compliance-submissions/" + submission.id + "/assessments",
        { expectedRevision: submission.revision, findings: "Not assigned" },
        otherStaff.jar,
        403,
      );
      const ask = await json(
        "/api/staff/regulatory/compliance/" +
          submission.id +
          "/information-requests",
        {
          expectedRevision: submission.revision,
          subject: "Policy clarification",
          body: "Please clarify the policy",
          dueAt: future,
        },
        staff.jar,
        201,
      );
      submission.revision = ask.revision;
      await json(
        "/api/staff/compliance-submissions/" + submission.id + "/reviews",
        {
          expectedRevision: submission.revision,
          decision: "APPROVED",
          findings: "Premature approval",
        },
        staff.jar,
        409,
      );
      await json(
        "/api/regulatory-requests/" + ask.requestId + "/responses",
        {
          expectedRevision: submission.revision,
          body: "Unrelated organization",
          documentIds: [],
        },
        stranger.jar,
        403,
      );
      const requestDoc = await upload(
        "compliance",
        submission.id,
        "REGULATORY_RESPONSE",
      );
      const reply = await json(
        "/api/regulatory-requests/" + ask.requestId + "/responses",
        {
          expectedRevision: submission.revision,
          body: "Clarification and supporting document",
          documentIds: [requestDoc.id],
        },
        owner.jar,
        201,
      );
      submission.revision = reply.revision;
      await json(
        "/api/regulatory-requests/" + ask.requestId + "/responses",
        {
          expectedRevision: submission.revision,
          body: "Duplicate reply",
          documentIds: [],
        },
        owner.jar,
        409,
      );
      const preliminary = await json(
        "/api/staff/compliance-submissions/" + submission.id + "/assessments",
        {
          expectedRevision: submission.revision,
          findings: "Initial assessment retained",
          score: "65.25",
        },
        staff.jar,
        201,
      );
      submission.revision = preliminary.revision;
      const changed = await json(
        "/api/staff/compliance-submissions/" + submission.id + "/reviews",
        {
          expectedRevision: submission.revision,
          decision: "CHANGES_REQUIRED",
          findings: "Provide updated policy and evidence",
          score: "65.25",
        },
        staff.jar,
        201,
      );
      submission = changed;
      expect(
        (
          await json(
            "/api/compliance-submissions/" + submission.id,
            undefined,
            owner.jar,
          )
        ).reviews.map((r: any) => r.version),
      ).toEqual([1, 2]);
      let action = await json(
        "/api/staff/compliance-reviews/" +
          changed.reviewId +
          "/corrective-actions",
        {
          title: "Update privacy policy",
          description: "Address the documented finding",
          dueAt: future,
          assignedToId: owner.user.id,
        },
        staff.jar,
        201,
      );
      expect(action.status).toBe("OPEN");
      let revised = await json(
        "/api/compliance-submissions/" + submission.id + "/revisions",
        { expectedRevision: submission.revision },
        owner.jar,
        201,
      );
      expect(revised.attempt).toBe(2);
      expect(revised.previousId).toBe(submission.id);
      const revisedDraft = await json(
        "/api/compliance-submissions/" + revised.id,
        undefined,
        owner.jar,
      );
      expect(JSON.stringify(revisedDraft.draft)).not.toContain(policy.id);
      expect(JSON.stringify(revisedDraft.draft)).not.toContain(leadEvidence.id);
      await json(
        "/api/compliance-submissions/" + submission.id + "/revisions",
        { expectedRevision: submission.revision },
        owner.jar,
        409,
      );
      await json(
        "/api/compliance-submissions/" + revised.id + "/submit",
        { expectedRevision: revised.revision },
        owner.jar,
        400,
      );
      const newPolicy = await upload(
          "compliance",
          revised.id,
          "COMPLIANCE_EVIDENCE",
        ),
        newLead = await upload("compliance", revised.id, "COMPLIANCE_EVIDENCE");
      await json(
        "/api/compliance-submissions/" + revised.id + "/draft",
        { expectedRevision: 0, answers: makeAnswers(policy.id, newLead.id) },
        owner.jar,
        400,
        "PATCH",
      );
      revised = await json(
        "/api/compliance-submissions/" + revised.id + "/draft",
        { expectedRevision: 0, answers: makeAnswers(newPolicy.id, newLead.id) },
        owner.jar,
        200,
        "PATCH",
      );
      revised = await json(
        "/api/compliance-submissions/" + revised.id + "/submit",
        { expectedRevision: revised.revision },
        owner.jar,
      );
      revised = await json(
        "/api/staff/compliance-submissions/" + revised.id + "/assign",
        {
          expectedRevision: revised.revision,
          reviewerId: staff.user.id,
          reason: "Revised attempt review",
        },
        staff.jar,
      );
      await json(
        "/api/staff/compliance-submissions/" + revised.id + "/reviews",
        {
          expectedRevision: revised.revision,
          decision: "APPROVED",
          findings: "Evidence still pending",
        },
        staff.jar,
        409,
      );
      await json(
        "/api/corrective-actions/" + action.id,
        undefined,
        stranger.jar,
        404,
      );
      action = await json(
        "/api/corrective-actions/" + action.id + "/progress",
        {
          expectedRevision: action.revision,
          action: "START",
          reason: "Work started",
          documentIds: [],
        },
        owner.jar,
      );
      const firstEvidence = await upload(
        "corrective-actions",
        action.id,
        "CORRECTIVE_EVIDENCE",
      );
      action = await json(
        "/api/corrective-actions/" + action.id + "/progress",
        {
          expectedRevision: action.revision,
          action: "SUBMIT_EVIDENCE",
          reason: "Initial replacement policy",
          documentIds: [firstEvidence.id],
        },
        owner.jar,
      );
      await json(
        "/api/staff/corrective-actions/" + action.id + "/review",
        {
          expectedRevision: action.revision,
          decision: "ACCEPT",
          reason: "Not assigned",
        },
        otherStaff.jar,
        403,
      );
      action = await json(
        "/api/staff/corrective-actions/" + action.id + "/review",
        {
          expectedRevision: action.revision,
          decision: "RETURN",
          reason: "Please address missing controls",
        },
        staff.jar,
      );
      expect(action.status).toBe("IN_PROGRESS");
      const finalEvidence = await upload(
        "corrective-actions",
        action.id,
        "CORRECTIVE_EVIDENCE",
      );
      action = await json(
        "/api/corrective-actions/" + action.id + "/progress",
        {
          expectedRevision: action.revision,
          action: "SUBMIT_EVIDENCE",
          reason: "Corrected policy evidence",
          documentIds: [finalEvidence.id],
        },
        owner.jar,
      );
      await prisma.document.update({
        where: { id: finalEvidence.id },
        data: { scanStatus: "LOCAL_UNSCANNED" },
      });
      files.allowUnscanned = true;
      await json(
        "/api/staff/corrective-actions/" + action.id + "/review",
        {
          expectedRevision: action.revision,
          decision: "ACCEPT",
          reason: "Missing acknowledgement",
        },
        staff.jar,
        409,
      );
      await prisma.document.update({
        where: { id: finalEvidence.id },
        data: { scanStatus: "CLEAN" },
      });
      files.allowUnscanned = false;
      action = await json(
        "/api/staff/corrective-actions/" + action.id + "/assign",
        {
          expectedRevision: action.revision,
          reviewerId: otherStaff.user.id,
          reason: "Independent alternate reviewer",
        },
        staff.jar,
      );
      action = await json(
        "/api/staff/corrective-actions/" + action.id + "/review",
        {
          expectedRevision: action.revision,
          decision: "ACCEPT",
          reason: "Updated evidence verified",
        },
        otherStaff.jar,
      );
      expect(action.status).toBe("VERIFIED");
      const actionDetails = await json(
        "/api/corrective-actions/" + action.id,
        undefined,
        owner.jar,
      );
      expect(actionDetails.history.map((e: any) => e.revision)).toEqual([
        0, 1, 2, 3, 4, 5, 6,
      ]);
      expect(
        actionDetails.history.flatMap((e: any) =>
          e.documentAttachment_correctiveActionEvent.map(
            (x: any) => x.documentId,
          ),
        ),
      ).toEqual([firstEvidence.id, finalEvidence.id]);
      await expect(
        prisma.correctiveActionEvent.delete({
          where: { id: actionDetails.history[2].id },
        }),
      ).rejects.toThrow();
      const actionAttachment = await prisma.documentAttachment.findFirstOrThrow(
        { where: { documentId: firstEvidence.id } },
      );
      await expect(
        prisma.documentAttachment.delete({
          where: { id: actionAttachment.id },
        }),
      ).rejects.toThrow();
      action = await json(
        "/api/staff/corrective-actions/" + action.id + "/review",
        {
          expectedRevision: action.revision,
          decision: "CLOSE",
          reason: "Verified action closed",
        },
        otherStaff.jar,
      );
      revised = await json(
        "/api/staff/compliance-submissions/" + revised.id + "/reviews",
        {
          expectedRevision: revised.revision,
          decision: "APPROVED",
          findings: "Corrections verified and accepted",
          score: "100.00",
        },
        staff.jar,
        201,
      );
      expect(revised.status).toBe("APPROVED");
      expect(
        (
          await json(
            "/api/compliance-submissions/" + submission.id,
            undefined,
            owner.jar,
          )
        ).status,
      ).toBe("CHANGES_REQUIRED");
      version = await json(
        "/api/staff/questionnaire-versions/" + versionId + "/archive",
        { expectedRevision: version.revision },
        staff.jar,
      );
      await json(
        "/api/organizations/" + otherOrg.id + "/compliance-submissions",
        { versionId, period: "New filing" },
        stranger.jar,
        400,
      );
      expect(
        (
          await json(
            "/api/compliance-submissions/" + revised.id,
            undefined,
            owner.jar,
          )
        ).questionnaire.title,
      ).toBe(definition.title);
      // Breach reporting, internal assessments, targeted follow-up and explicit closure.
      let breach = await json(
        "/api/organizations/" + org.id + "/breaches",
        {},
        owner.jar,
        201,
      );
      await json("/api/breaches/" + breach.id, undefined, staff.jar, 404);
      await json("/api/breaches/" + breach.id, undefined, stranger.jar, 404);
      await json(
        "/api/breaches/" + breach.id + "/submit",
        { expectedRevision: 0 },
        owner.jar,
        400,
      );
      const breachEvidence = await upload(
        "breaches",
        breach.id,
        "BREACH_EVIDENCE",
      );
      const breachForm = {
        discoveredAt: "2026-01-02T10:00:00Z",
        incidentAt: "2026-01-01T10:00:00Z",
        affectedIndividuals: null,
        summary: "A fictional unauthorized access incident was discovered.",
        rootCause: null,
        dataCategories: ["Contact details"],
        mitigationActions: "Access blocked and logs preserved",
        documentIds: [breachEvidence.id],
      };
      breach = await json(
        "/api/breaches/" + breach.id + "/draft",
        { expectedRevision: 0, draft: breachForm },
        owner.jar,
        200,
        "PATCH",
      );
      breach = await json(
        "/api/breaches/" + breach.id + "/submit",
        { expectedRevision: breach.revision },
        owner.jar,
      );
      await json(
        "/api/breaches/" + breach.id + "/draft",
        {
          expectedRevision: breach.revision,
          draft: { summary: "Rewritten original incident description" },
        },
        owner.jar,
        409,
        "PATCH",
      );
      await expect(
        prisma.dataBreachReport.update({
          where: { id: breach.id },
          data: { summary: "Tampered", revision: { increment: 1 } },
        }),
      ).rejects.toThrow();
      breach = await json(
        "/api/staff/breaches/" + breach.id + "/assign",
        {
          expectedRevision: breach.revision,
          reviewerId: staff.user.id,
          reason: "Breach assessment assignment",
        },
        staff.jar,
      );
      await json(
        "/api/staff/breaches/" + breach.id + "/close",
        {
          expectedRevision: breach.revision,
          reason: "No assessment yet",
          organizationSummary: "Cannot close",
        },
        staff.jar,
        409,
      );
      breach = await json(
        "/api/staff/breaches/" + breach.id + "/assessments",
        {
          expectedRevision: breach.revision,
          severity: "HIGH",
          findings: "Internal forensic hypothesis",
          recommendations: "Internal investigation recommendation",
        },
        staff.jar,
        201,
      );
      expect(
        (await json("/api/breaches/" + breach.id, undefined, owner.jar))
          .assessments,
      ).toHaveLength(0);
      expect(
        (await json("/api/breaches/" + breach.id, undefined, staff.jar))
          .assessments[0].findings,
      ).toBe("Internal forensic hypothesis");
      const follow = await json(
        "/api/staff/regulatory/breaches/" + breach.id + "/information-requests",
        {
          expectedRevision: breach.revision,
          subject: "Containment evidence",
          body: "Please clarify the containment response",
          dueAt: future,
        },
        staff.jar,
        201,
      );
      breach.revision = follow.revision;
      expect(
        (await json("/api/breaches/" + breach.id, undefined, owner.jar)).status,
      ).toBe("FOLLOW_UP_REQUIRED");
      await json(
        "/api/staff/breaches/" + breach.id + "/close",
        {
          expectedRevision: breach.revision,
          reason: "Request pending",
          organizationSummary: "Cannot close",
        },
        staff.jar,
        409,
      );
      const followDoc = await upload(
        "breaches",
        breach.id,
        "REGULATORY_RESPONSE",
      );
      const followReply = await json(
        "/api/regulatory-requests/" + follow.requestId + "/responses",
        {
          expectedRevision: breach.revision,
          body: "Containment response and evidence",
          documentIds: [followDoc.id],
        },
        owner.jar,
        201,
      );
      breach.revision = followReply.revision;
      expect(
        (await json("/api/breaches/" + breach.id, undefined, owner.jar)).status,
      ).toBe("UNDER_ASSESSMENT");
      const cancelRequest = await json(
        "/api/staff/regulatory/breaches/" + breach.id + "/information-requests",
        {
          expectedRevision: breach.revision,
          subject: "Duplicate request",
          body: "Request no longer needed",
          dueAt: future,
        },
        staff.jar,
        201,
      );
      const cancelled = await json(
        "/api/staff/regulatory-requests/" + cancelRequest.requestId + "/cancel",
        {
          expectedRevision: cancelRequest.revision,
          reason: "Existing response is sufficient",
        },
        staff.jar,
      );
      breach.revision = cancelled.revision;
      await json(
        "/api/staff/breaches/" + breach.id + "/close",
        {
          expectedRevision: breach.revision,
          reason: "Needs current assessment",
          organizationSummary: "Cannot close",
        },
        staff.jar,
        409,
      );
      breach = await json(
        "/api/staff/breaches/" + breach.id + "/assessments",
        {
          expectedRevision: breach.revision,
          severity: "MODERATE",
          findings: "Internal final assessment",
          organizationSummary: "Containment and follow-up reviewed",
        },
        staff.jar,
        201,
      );
      const orgBreach = await json(
        "/api/breaches/" + breach.id,
        undefined,
        owner.jar,
      );
      expect(orgBreach.assessments[0].organizationSummary).toBe(
        "Containment and follow-up reviewed",
      );
      expect(JSON.stringify(orgBreach)).not.toContain(
        "Internal forensic hypothesis",
      );
      expect(JSON.stringify(orgBreach)).not.toContain(
        "Internal final assessment",
      );
      expect(orgBreach.assessments[0]).not.toHaveProperty("reviewerId");
      await expect(
        prisma.breachAssessment.update({
          where: { id: breach.assessmentId },
          data: { findings: "Rewritten" },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.dpaRequest.update({
          where: { id: follow.requestId },
          data: { body: "Changed sent request" },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.dpaRequestResponse.update({
          where: { id: followReply.id },
          data: { body: "Rewritten evidence" },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.dpaRequest.create({
          data: {
            reference: "INVALID-AUDIENCE",
            breachId: breach.id,
            organizationId: otherOrg.id,
            createdById: staff.user.id,
            subject: "Wrong organization",
            body: "Wrong audience",
            status: "SENT",
          },
        }),
      ).rejects.toThrow();
      await expect(
        prisma.documentAttachment.create({
          data: { breachId: breach.id, documentId: policy.id },
        }),
      ).rejects.toThrow();
      const storedFollow = await prisma.document.findUniqueOrThrow({
        where: { id: followDoc.id },
      });
      await storage.remove(storedFollow.storageKey);
      await storage.put(storedFollow.storageKey, Buffer.from("corrupted"));
      await json(
        "/api/staff/breaches/" + breach.id + "/close",
        {
          expectedRevision: breach.revision,
          reason: "Corrupt evidence",
          organizationSummary: "Cannot close",
        },
        staff.jar,
        409,
      );
      await storage.remove(storedFollow.storageKey);
      await storage.put(storedFollow.storageKey, pdf);
      breach = await json(
        "/api/staff/breaches/" + breach.id + "/close",
        {
          expectedRevision: breach.revision,
          reason: "Assessment and follow-up complete",
          organizationSummary: "Report assessed and case closed",
        },
        staff.jar,
      );
      expect(breach.status).toBe("CLOSED");
      await json(
        "/api/staff/breaches/" + breach.id + "/assessments",
        {
          expectedRevision: breach.revision,
          severity: "LOW",
          findings: "Cannot modify closed report",
        },
        staff.jar,
        409,
      );
      expect(
        (
          await request(
            regulatoryPath("breaches", breach.id) +
              "/documents/" +
              breachEvidence.id +
              "/content",
            undefined,
            owner.jar,
          )
        ).status,
      ).toBe(200);
      expect(
        (
          await request(
            regulatoryPath("breaches", breach.id) +
              "/documents/" +
              policy.id +
              "/content",
            undefined,
            owner.jar,
          )
        ).status,
      ).toBe(404);
      expect(
        (
          await request(
            regulatoryPath("breaches", breach.id) +
              "/documents/" +
              breachEvidence.id +
              "/content",
            undefined,
            stranger.jar,
          )
        ).status,
      ).toBe(404);
      // Membership and conflict enforcement are checked again against current database state.
      await prisma.organizationMembership.create({
        data: {
          organizationId: org.id,
          userId: otherStaff.user.id,
          roleId: memberRole.id,
          status: "ACTIVE",
        },
      });
      await json("/api/breaches/" + breach.id, undefined, otherStaff.jar, 403);
      await json(
        "/api/compliance-submissions/" + revised.id,
        undefined,
        otherStaff.jar,
        403,
      );
      expect(
        (await json("/api/staff/breaches", undefined, otherStaff.jar)).breaches,
      ).toHaveLength(0);
      expect(
        (
          await json(
            "/api/staff/compliance-submissions",
            undefined,
            otherStaff.jar,
          )
        ).submissions,
      ).toHaveLength(0);
      await prisma.organizationMembership.update({
        where: {
          organizationId_userId: {
            organizationId: org.id,
            userId: owner.user.id,
          },
        },
        data: { status: "SUSPENDED" },
      });
      await json("/api/breaches/" + breach.id, undefined, owner.jar, 404);
      expect(
        await prisma.notification.count({ where: { type: "COMPLIANCE" } }),
      ).toBeGreaterThan(0);
      expect(
        await prisma.notification.count({ where: { type: "BREACH" } }),
      ).toBeGreaterThan(0);
      console.info(
        "Stage 7 regulatory workflows verified in isolated PostgreSQL/private storage; dpms_db unchanged.",
      );
    } finally {
      if (server) await new Promise<void>((r) => server!.close(() => r()));
      await prisma?.$disconnect();
      if (owned && /^dpms_regulatory_test_[a-f0-9]{32}$/.test(name))
        await maintenance.query(`DROP DATABASE "${name}" WITH (FORCE)`);
      await maintenance.end();
      if (
        resolve(root).startsWith(resolve(tmpdir()) + sep) &&
        basename(root).startsWith("dpms-stage7-")
      )
        await rm(root, { recursive: true });
    }
  },
  120000,
);
