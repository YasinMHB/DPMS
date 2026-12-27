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
import {
  submissionSchema,
  snapshotData,
} from "../src/modules/registrations/registration-schema";
import { feeSettlement } from "../src/modules/certificates/certificate-policy";
import { createApp } from "../src/app";

const integration =
  process.env.RUN_CERTIFICATE_INTEGRATION === "true" ? test : test.skip;
integration(
  "Stage 5 real HTTP certificate eligibility, issuance, lifecycle, renewal and public privacy",
  async () => {
    const source = new URL(
      process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
    );
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
      source.pathname !== "/dpms_db"
    )
      throw new Error("Expected configured local dpms_db connection");
    const name = "dpms_certificate_test_" + randomUUID().replaceAll("-", "");
    const maintenanceUrl = new URL(source);
    maintenanceUrl.pathname = "/postgres";
    const maintenance = new Client({
      connectionString: maintenanceUrl.toString(),
    });
    let owned = false,
      prisma: PrismaClient | undefined,
      server: ReturnType<ReturnType<typeof createApp>["listen"]> | undefined;
    const root = await mkdtemp(join(tmpdir(), "dpms-stage5-")),
      storage = new LocalDocumentStorage(root),
      pdf = Buffer.from("%PDF-1.7\nFictional Stage 5 evidence\n%%EOF");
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
            name: "Fictional Certificate User",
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
        staff = await actor("staff@dpms.example", "DPA Officer"),
        stranger = await actor("stranger@dpms.example");
      const org = await prisma.organization.create({
        data: {
          name: "Fictional Finance Ltd",
          slug: "certificate-fixture",
          registrationNumber: "CERT-ORG-001",
          status: "REGISTERED",
        },
      });
      const orgRole = await prisma.role.findUniqueOrThrow({
        where: { name: "Organization Administrator" },
      });
      await prisma.organizationMembership.create({
        data: {
          organizationId: org.id,
          userId: owner.user.id,
          roleId: orgRole.id,
          status: "ACTIVE",
        },
      });
      const form = {
        ...JSON.parse(readFileSync("docs/registration-example.json", "utf8")),
        registrationNumber: org.registrationNumber,
      };
      async function evidence(applicationId: string) {
        const docs = [];
        for (const purpose of [
          "REGISTRATION_CERTIFICATE",
          "OPERATING_LICENSE",
        ]) {
          const key = `registrations/${applicationId}/${randomUUID()}.bin`;
          await storage.put(key, pdf);
          docs.push(
            await prisma!.document.create({
              data: {
                fileName: "evidence.pdf",
                mimeType: "application/pdf",
                sizeBytes: BigInt(pdf.length),
                storageKey: key,
                sha256: createHash("sha256").update(pdf).digest("hex"),
                scanStatus: "CLEAN",
                uploadedById: owner.user.id,
                organizationId: org.id,
                applicationId,
                purpose,
              },
            }),
          );
        }
        return docs;
      }
      async function approved(reference: string) {
        const app = await prisma!.registrationApplication.create({
          data: {
            organizationId: org.id,
            submittedById: owner.user.id,
            reviewerId: staff.user.id,
            reference,
            status: "APPROVED",
            documentsComplete: true,
            submittedAt: new Date(),
            reviewedAt: new Date(),
            approvedAt: new Date(),
          },
        });
        const docs = await evidence(app.id);
        const version = await prisma!.registrationApplicationVersion.create({
          data: {
            ...snapshotData(
              submissionSchema.parse({
                ...form,
                documentIds: docs.map((d) => d.id),
              }),
            ),
            applicationId: app.id,
            submittedById: owner.user.id,
            version: 1,
            submittedAt: new Date(),
          },
        });
        await prisma!.documentAttachment.createMany({
          data: docs.map((d) => ({
            documentId: d.id,
            applicationVersionId: version.id,
            label: d.purpose,
          })),
        });
        await prisma!.applicationReview.create({
          data: {
            versionId: version.id,
            reviewerId: staff.user.id,
            decision: "APPROVED",
            notes: "Fictional complete review",
          },
        });
        return { app, docs };
      }
      const expiry = new Date(Date.now() + 365 * 86400000).toISOString();
      const { app, docs } = await approved("TEST-REG-001");
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/certificate-eligibility`,
            undefined,
            owner.jar,
          )
        ).status,
      ).toBe(403);
      let eligibility = await json(
        `/api/staff/registrations/${app.id}/certificate-eligibility`,
        undefined,
        staff.jar,
      );
      expect(eligibility.eligible).toBe(false);
      expect(eligibility.blockers.includes("REQUIRED_INVOICE_MISSING")).toBe(
        true,
      );
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/issue-certificate`,
            { expectedRevision: 0, expiresAt: expiry, reason: "No paid fee" },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/issue-certificate`,
            {
              expectedRevision: 0,
              expiresAt: expiry,
              reason: "Client must not assert payment",
              feePaid: true,
            },
            staff.jar,
          )
        ).status,
      ).toBe(400);
      const held = await json(
        `/api/staff/registrations/${app.id}/hold-for-fee`,
        { expectedRevision: 0, reason: "Await verified settlement" },
        staff.jar,
      );
      expect(held.status).toBe("PENDING_FEE");
      async function invoice(applicationId: string, reference: string) {
        const now = new Date(Date.now() - 5000),
          row = await prisma!.invoice.create({
            data: {
              organizationId: org.id,
              applicationId,
              reference,
              status: "PAID",
              currency: "USD",
              subtotal: "0.30",
              tax: "0.00",
              total: "0.30",
              issuedAt: now,
            },
          });
        await prisma!.invoiceItem.create({
          data: {
            invoiceId: row.id,
            description: "Fictional fee, not an approved tariff",
            quantity: 1,
            unitPrice: "0.30",
            amount: "0.30",
          },
        });
        return row;
      }
      async function payment(
        invoiceId: string,
        amount: string,
        reference: string,
        status: "SUCCEEDED" | "FAILED" = "SUCCEEDED",
      ) {
        const when = new Date(Date.now() - 4000),
          p = await prisma!.payment.create({
            data: {
              invoiceId,
              paidById: owner.user.id,
              reference,
              currency: "USD",
              amount,
              method: "FIXTURE",
              status,
              paidAt: when,
            },
          });
        const attempt = await prisma!.paymentAttempt.create({
          data: {
            paymentId: p.id,
            idempotencyKey: reference,
            provider: "fixture-ledger",
            providerReference: reference,
            status,
            attemptedAt: when,
          },
        });
        const receipt = await prisma!.receipt.create({
          data: {
            paymentId: p.id,
            receiptNumber: reference,
            issuedAt: new Date(Date.now() - 3000),
          },
        });
        await prisma!.paymentProviderEvent.create({
          data: {
            paymentId: p.id,
            provider: "fixture-ledger",
            eventId: reference,
            eventType: "PAYMENT",
            providerReference: reference,
            amount,
            currency: "USD",
            status,
            occurredAt: when,
          },
        });
        return { p, attempt, receipt };
      }
      const inv = await invoice(app.id, "TEST-INV-1");
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/issue-certificate`,
            {
              expectedRevision: held.revision,
              expiresAt: expiry,
              reason: "A paid flag without evidence is not sufficient",
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      eligibility = await json(
        `/api/staff/registrations/${app.id}/certificate-eligibility`,
        undefined,
        staff.jar,
      );
      expect(eligibility.eligible).toBe(false);
      await payment(inv.id, "0.10", "PAY-ONE");
      const second = await payment(inv.id, "0.20", "PAY-TWO", "FAILED");
      expect((await feeSettlement(prisma, app.id)).settled).toBe(false);
      await prisma.payment.update({
        where: { id: second.p.id },
        data: { status: "SUCCEEDED", revision: { increment: 1 } },
      });
      await prisma.paymentAttempt.update({
        where: { id: second.attempt.id },
        data: { status: "SUCCEEDED" },
      });
      await prisma.paymentProviderEvent.create({
        data: {
          paymentId: second.p.id,
          provider: "fixture-ledger",
          eventId: "PAY-TWO-CONFIRMED",
          eventType: "PAYMENT",
          providerReference: "PAY-TWO",
          amount: "0.20",
          currency: "USD",
          status: "SUCCEEDED",
          occurredAt: new Date(Date.now() - 1),
        },
      });
      const settled = await feeSettlement(prisma, app.id);
      expect(settled.settled).toBe(true);
      expect(settled.invoices[0].settledAmount).toBe("0.30");
      expect(
        (await feeSettlement(prisma, app.id, [])).blockers.includes(
          "PAYMENT_PROVIDER_CONFIGURATION_REQUIRED",
        ),
      ).toBe(true);
      expect(
        (await feeSettlement(prisma, app.id, ["wrong-provider"])).settled,
      ).toBe(false);
      expect(
        (await feeSettlement(prisma, app.id, ["fixture-ledger"])).settled,
      ).toBe(true);
      await prisma.payment.update({
        where: { id: second.p.id },
        data: { status: "REFUNDED", revision: { increment: 1 } },
      });
      expect((await feeSettlement(prisma, app.id)).settled).toBe(false);
      await payment(inv.id, "0.20", "PAY-REPLACEMENT");
      await prisma.document.update({
        where: { id: docs[0].id },
        data: { scanStatus: "PENDING" },
      });
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/issue-certificate`,
            {
              expectedRevision: held.revision,
              expiresAt: expiry,
              reason: "Unscanned evidence must not pass",
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      expect(
        (
          await json(
            `/api/staff/registrations/${app.id}/certificate-eligibility`,
            undefined,
            staff.jar,
          )
        ).eligible,
      ).toBe(false);
      await prisma.document.update({
        where: { id: docs[0].id },
        data: { scanStatus: "CLEAN" },
      });
      await storage.remove(docs[0].storageKey);
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/issue-certificate`,
            {
              expectedRevision: held.revision,
              expiresAt: expiry,
              reason: "Missing evidence must not pass",
            },
            staff.jar,
          )
        ).status,
      ).toBe(503);
      const missing = await json(
        `/api/staff/registrations/${app.id}/certificate-eligibility`,
        undefined,
        staff.jar,
      );
      expect(missing.blockers.includes("SUPPORTING_DOCUMENT_UNAVAILABLE")).toBe(
        true,
      );
      await storage.put(docs[0].storageKey, pdf);
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/issue-certificate`,
            {
              expectedRevision: held.revision,
              expiresAt: "2020-01-01T00:00:00Z",
              reason: "Invalid expiry",
            },
            staff.jar,
          )
        ).status,
      ).toBe(400);
      eligibility = await json(
        `/api/staff/registrations/${app.id}/certificate-eligibility`,
        undefined,
        staff.jar,
      );
      expect(eligibility.eligible).toBe(true);
      const issueBody = {
        expectedRevision: held.revision,
        expiresAt: expiry,
        reason: "Verified complete approval and paid ledger",
      };
      const attempts = await Promise.all([
        request(
          `/api/staff/registrations/${app.id}/issue-certificate`,
          issueBody,
          staff.jar,
        ),
        request(
          `/api/staff/registrations/${app.id}/issue-certificate`,
          issueBody,
          staff.jar,
        ),
      ]);
      expect(attempts.filter((r) => r.status === 201).length).toBe(1);
      expect(attempts.every((r) => [200, 201, 409].includes(r.status))).toBe(
        true,
      );
      const certificate = await json(
        `/api/staff/registrations/${app.id}/issue-certificate`,
        issueBody,
        staff.jar,
      );
      expect(
        await prisma.certificate.count({ where: { applicationId: app.id } }),
      ).toBe(1);
      expect(
        (
          await request(
            `/api/staff/registrations/${app.id}/issue-certificate`,
            {
              ...issueBody,
              expiresAt: new Date(Date.now() + 400 * 86400000).toISOString(),
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      const privateRecord = await json(
        `/api/certificates/${certificate.id}`,
        undefined,
        owner.jar,
      );
      expect(privateRecord.history.length).toBe(1);
      const incomplete = await prisma.registrationApplication.create({
        data: {
          reference: "TEST-INCOMPLETE",
          organizationId: org.id,
          submittedById: owner.user.id,
          status: "DRAFT",
        },
      });
      expect(
        (
          await request(
            `/api/staff/registrations/${incomplete.id}/issue-certificate`,
            {
              expectedRevision: 0,
              expiresAt: expiry,
              reason: "Draft cannot qualify",
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      await prisma.registrationApplication.update({
        where: { id: incomplete.id },
        data: {
          status: "APPROVED",
          approvedAt: new Date(),
          documentsComplete: true,
        },
      });
      expect(
        (
          await request(
            `/api/staff/registrations/${incomplete.id}/issue-certificate`,
            {
              expectedRevision: 0,
              expiresAt: expiry,
              reason: "Missing approved version cannot qualify",
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      await prisma.registrationApplication.update({
        where: { id: incomplete.id },
        data: { status: "REJECTED" },
      });
      expect(
        (
          await request(
            `/api/certificates/${certificate.id}`,
            undefined,
            stranger.jar,
          )
        ).status,
      ).toBe(404);
      await json(
        `/api/certificates/by-number/${encodeURIComponent(certificate.certificateNumber.toLowerCase())}`,
        undefined,
        owner.jar,
      );
      const publicPath = `/api/public/certificates/${encodeURIComponent(certificate.certificateNumber.toLowerCase())}`;
      let publicRecord = await json(publicPath, undefined);
      expect(publicRecord.status).toBe("ACTIVE");
      expect(Object.keys(publicRecord).sort()).toEqual(
        [
          "certificateNumber",
          "organizationName",
          "organizationRegistrationNumber",
          "issuedAt",
          "expiresAt",
          "status",
        ].sort(),
      );
      await json(
        `/api/public/certificates/${certificate.verificationReference.toLowerCase()}`,
        undefined,
      );
      expect(
        (await request("/api/public/certificates/DOES-NOT-EXIST", undefined))
          .status,
      ).toBe(404);
      expect(
        (await request("/api/public/certificates/%25", undefined)).status,
      ).toBe(400);
      await prisma.organization.update({
        where: { id: org.id },
        data: { name: "Changed Accepted Organization Name" },
      });
      expect((await json(publicPath, undefined)).organizationName).toBe(
        "Fictional Finance Ltd",
      );
      await expect(
        prisma.certificate.update({
          where: { id: certificate.id },
          data: { expiresAt: new Date(Date.now() + 800 * 86400000) },
        }),
      ).rejects.toThrow();
      let current = await json(
        `/api/staff/certificates/${certificate.id}/status`,
        {
          expectedRevision: 0,
          status: "SUSPENDED",
          reason: "Fictional regulatory suspension",
        },
        staff.jar,
      );
      expect((await json(publicPath, undefined)).status).toBe("SUSPENDED");
      expect(
        (
          await request(
            `/api/certificates/${certificate.id}/renewals`,
            {},
            owner.jar,
          )
        ).status,
      ).toBe(409);
      expect(
        (
          await request(
            `/api/staff/certificates/${certificate.id}/status`,
            {
              expectedRevision: 0,
              status: "ACTIVE",
              reason: "Stale status write",
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      current = await json(
        `/api/staff/certificates/${certificate.id}/status`,
        {
          expectedRevision: current.revision,
          status: "ACTIVE",
          reason: "Fictional reinstatement",
        },
        staff.jar,
      );
      async function prepareRenewal() {
        const renewal = await json(
          `/api/certificates/${certificate.id}/renewals`,
          {},
          owner.jar,
          201,
        );
        expect(renewal.kind).toBe("RENEWAL");
        expect(renewal.draft.accuracyDeclaration).toBe(false);
        expect(renewal.draft.documentIds).toEqual([]);
        expect(
          (
            await request(
              `/api/certificates/${certificate.id}/renewals`,
              {},
              owner.jar,
            )
          ).status,
        ).toBe(409);
        const ids = [];
        for (const purpose of [
          "REGISTRATION_CERTIFICATE",
          "OPERATING_LICENSE",
        ]) {
          const response = await request(
            `/api/registrations/${renewal.id}/documents`,
            pdf,
            owner.jar,
            "POST",
            {
              "x-file-name": "evidence.pdf",
              "x-file-type": "application/pdf",
              "x-document-purpose": purpose,
            },
          );
          expect(response.status).toBe(201);
          ids.push((await response.json()).id);
        }
        let result = await json(
          `/api/registrations/${renewal.id}/draft`,
          {
            expectedRevision: 0,
            data: {
              ...form,
              organizationName: "Changed Accepted Organization Name",
              documentIds: ids,
            },
          },
          owner.jar,
          200,
          "PATCH",
        );
        result = await json(
          `/api/registrations/${renewal.id}/submit`,
          { expectedRevision: result.revision },
          owner.jar,
        );
        expect(
          (
            await prisma!.organization.findUniqueOrThrow({
              where: { id: org.id },
            })
          ).status,
        ).toBe("REGISTERED");
        result = await json(
          `/api/staff/registrations/${renewal.id}/assign`,
          { expectedRevision: result.revision, reviewerId: staff.user.id },
          staff.jar,
        );
        return result;
      }
      let renewal = await prepareRenewal();
      renewal = await json(
        `/api/staff/registrations/${renewal.id}/decision`,
        {
          expectedRevision: renewal.revision,
          decision: "RETURNED",
          documentsComplete: false,
          notes: "Renewal needs correction",
        },
        staff.jar,
      );
      expect(
        (await prisma.organization.findUniqueOrThrow({ where: { id: org.id } }))
          .status,
      ).toBe("REGISTERED");
      renewal = await json(
        `/api/registrations/${renewal.id}/submit`,
        { expectedRevision: renewal.revision },
        owner.jar,
      );
      renewal = await json(
        `/api/staff/registrations/${renewal.id}/assign`,
        { expectedRevision: renewal.revision, reviewerId: staff.user.id },
        staff.jar,
      );
      await json(
        `/api/staff/registrations/${renewal.id}/decision`,
        {
          expectedRevision: renewal.revision,
          decision: "REJECTED",
          documentsComplete: false,
          notes: "Fictional rejected renewal",
        },
        staff.jar,
      );
      expect(
        (await prisma.organization.findUniqueOrThrow({ where: { id: org.id } }))
          .status,
      ).toBe("REGISTERED");
      expect((await json(publicPath, undefined)).status).toBe("ACTIVE");
      renewal = await prepareRenewal();
      renewal = await json(
        `/api/staff/registrations/${renewal.id}/decision`,
        {
          expectedRevision: renewal.revision,
          decision: "APPROVED",
          documentsComplete: true,
          notes: "Fictional approved renewal",
        },
        staff.jar,
      );
      expect(
        (
          await json(
            `/api/staff/registrations/${renewal.id}/certificate-eligibility`,
            undefined,
            staff.jar,
          )
        ).blockers.includes("REQUIRED_INVOICE_MISSING"),
      ).toBe(true);
      const renewalInvoice = await invoice(renewal.id, "TEST-INV-RENEWAL");
      await payment(renewalInvoice.id, "0.30", "PAY-RENEWAL");
      current = await json(
        `/api/staff/certificates/${certificate.id}/status`,
        {
          expectedRevision: current.revision,
          status: "SUSPENDED",
          reason: "Recheck renewal parent",
        },
        staff.jar,
      );
      const replacementExpiry = new Date(
        new Date(expiry).getTime() + 365 * 86400000,
      ).toISOString();
      const replacementBody = {
        expectedRevision: renewal.revision,
        expiresAt: replacementExpiry,
        reason: "Renewal fee and approval verified",
      };
      expect(
        (
          await request(
            `/api/staff/registrations/${renewal.id}/issue-certificate`,
            replacementBody,
            staff.jar,
          )
        ).status,
      ).toBe(409);
      current = await json(
        `/api/staff/certificates/${certificate.id}/status`,
        {
          expectedRevision: current.revision,
          status: "ACTIVE",
          reason: "Renewal parent reinstated",
        },
        staff.jar,
      );
      expect(
        (
          await request(
            `/api/staff/registrations/${renewal.id}/issue-certificate`,
            { ...replacementBody, expiresAt: expiry },
            staff.jar,
          )
        ).status,
      ).toBe(400);
      const replacement = await json(
        `/api/staff/registrations/${renewal.id}/issue-certificate`,
        replacementBody,
        staff.jar,
        201,
      );
      expect(replacement.id === certificate.id).toBe(false);
      expect((await json(publicPath, undefined)).status).toBe("SUPERSEDED");
      const old = await json(
        `/api/certificates/${certificate.id}`,
        undefined,
        owner.jar,
      );
      expect(old.supersededById).toBe(replacement.id);
      expect(old.organizationName).toBe("Fictional Finance Ltd");
      expect(replacement.organizationName).toBe(
        "Changed Accepted Organization Name",
      );
      expect(
        (
          await request(
            `/api/staff/certificates/${certificate.id}/status`,
            {
              expectedRevision: old.revision,
              status: "ACTIVE",
              reason: "Cannot resurrect superseded record",
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      await json(
        `/api/staff/certificates/${replacement.id}/status`,
        {
          expectedRevision: 0,
          status: "REVOKED",
          reason: "Fictional final revocation",
        },
        staff.jar,
      );
      expect(
        (
          await json(
            `/api/public/certificates/${replacement.certificateNumber}`,
            undefined,
          )
        ).status,
      ).toBe("REVOKED");
      expect(
        (
          await request(
            `/api/staff/certificates/${replacement.id}/status`,
            {
              expectedRevision: 1,
              status: "ACTIVE",
              reason: "Cannot reverse revocation",
            },
            staff.jar,
          )
        ).status,
      ).toBe(409);
      const expiredApp = await approved("TEST-LEGACY-EXPIRED");
      await prisma.registrationApplication.update({
        where: { id: expiredApp.app.id },
        data: { status: "ISSUED" },
      });
      const expired = await prisma.certificate.create({
        data: {
          applicationId: expiredApp.app.id,
          organizationId: org.id,
          issuedById: staff.user.id,
          certificateNumber: "LEGACY-EXPIRED",
          verificationReference: "LEGACY-VER",
          organizationName: "Fictional Legacy",
          organizationRegistrationNumber: org.registrationNumber,
          issuedAt: new Date("2020-01-01"),
          expiresAt: new Date("2021-01-01"),
        },
      });
      expect(
        (await json("/api/public/certificates/LEGACY-EXPIRED", undefined))
          .status,
      ).toBe("EXPIRED");
      await json(
        `/api/certificates/${expired.id}/renewals`,
        {},
        owner.jar,
        201,
      );
      expect(
        (await json("/api/public/certificates/LEGACY-EXPIRED", undefined))
          .status,
      ).toBe("EXPIRED");
      const expiredList = await json(
        `/api/organizations/${org.id}/certificates?status=EXPIRED`,
        undefined,
        owner.jar,
      );
      expect(expiredList.certificates.length).toBe(1);
      expect(expiredList.certificates[0].id).toBe(expired.id);
      const limited = createApp({ auth, prisma }, { documents: files }).listen(
        0,
        "127.0.0.1",
      );
      try {
        await new Promise<void>((r) => limited.once("listening", r));
        const target = limited.address();
        if (!target || typeof target === "string")
          throw new Error("No limiter listener");
        let response: Response | undefined;
        for (let i = 0; i < 61; i++)
          response = await fetch(
            `http://127.0.0.1:${target.port}/api/public/certificates/UNKNOWN`,
            { headers: { "x-forwarded-for": `192.0.2.${i}` } },
          );
        expect(response!.status).toBe(429);
        expect(response!.headers.has("retry-after")).toBe(true);
      } finally {
        await new Promise<void>((r) => limited.close(() => r()));
      }
      const notifications = await prisma.notification.count({
        where: { type: "CERTIFICATE" },
      });
      expect(notifications).toBeGreaterThan(0);
      expect(
        await prisma.certificate.count({ where: { applicationId: app.id } }),
      ).toBe(1);
      console.info(
        "Stage 5 certificate workflows verified in an isolated PostgreSQL database/private storage; dpms_db unchanged.",
      );
    } finally {
      if (server) await new Promise<void>((r) => server!.close(() => r()));
      await prisma?.$disconnect();
      if (owned && /^dpms_certificate_test_[a-f0-9]{32}$/.test(name))
        await maintenance.query(`DROP DATABASE "${name}" WITH (FORCE)`);
      await maintenance.end();
      if (
        resolve(root).startsWith(resolve(tmpdir()) + sep) &&
        basename(root).startsWith("dpms-stage5-")
      )
        await rm(root, { recursive: true });
    }
  },
  120000,
);
