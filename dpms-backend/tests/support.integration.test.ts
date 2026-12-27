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
import {
  submissionSchema,
  snapshotData,
} from "../src/modules/registrations/registration-schema";
import { feeSettlement } from "../src/modules/certificates/certificate-policy";
import {
  type FinanceRuntime,
  type PaymentGateway,
} from "../src/modules/finance/payment-gateway";
import { DeliveryWorker } from "../src/modules/notifications/delivery-worker";
import {
  privateWorkflowOutbox,
  type WorkflowDelivery,
} from "../src/modules/notifications/workflow-delivery";

const integration =
  process.env.RUN_SUPPORT_INTEGRATION === "true" ? test : test.skip;
integration(
  "Stage 8 real HTTP finance, delivery, publication, contact and reporting workflows",
  async () => {
    const source = new URL(
      process.env.DATABASE_URL ?? "postgresql://unconfigured/none",
    );
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(source.hostname) ||
      source.pathname !== "/dpms_db"
    )
      throw new Error("Expected configured local dpms_db connection");
    const name = "dpms_support_test_" + randomUUID().replaceAll("-", "");
    const maintenanceUrl = new URL(source);
    maintenanceUrl.pathname = "/postgres";
    const maintenance = new Client({
      connectionString: maintenanceUrl.toString(),
    });
    let owned = false,
      prisma: PrismaClient | undefined,
      server: ReturnType<ReturnType<typeof createApp>["listen"]> | undefined;
    const root = await mkdtemp(join(tmpdir(), "dpms-stage8-")),
      storage = new LocalDocumentStorage(root),
      pdf = Buffer.from("%PDF-1.7\nFictional Stage 8 evidence\n%%EOF");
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
      const finance: FinanceRuntime = { returnOrigin: "http://localhost:3000" };
      let transportFailures = 0;
      const outbox = privateWorkflowOutbox(join(root, "mail"));
      const delivery: WorkflowDelivery = {
        origin: "http://localhost:3000",
        email: {
          async send(input) {
            if (transportFailures-- > 0)
              throw new Error(
                "Fixture transport secret must never enter failureCode",
              );
            return outbox.send(input);
          },
        },
      };
      server = createApp(
        { auth, prisma },
        { documents: files, finance, delivery },
      ).listen(0, "127.0.0.1");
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
      const password = "SupportFixture2026!",
        passwordHash = await hashPassword(password);
      async function actor(email: string, roleName = "Citizen") {
        const user = await prisma!.user.create({
          data: {
            id: randomUUID(),
            name: "Fictional Stage 8 User",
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
        financeUser = await actor("finance@dpms.example"),
        citizen = await actor("citizen@dpms.example"),
        admin = await actor(
          "system-admin@dpms.example",
          "System Administrator",
        ),
        officer = await actor("officer@dpms.example", "DPA Officer"),
        otherAdmin = await actor("other-admin@dpms.example", "Admin");
      const org = await prisma.organization.create({
        data: {
          name: "Fictional Stage Eight Ltd",
          slug: "stage-eight",
          registrationNumber: "STAGE8-ORG-001",
          status: "REGISTERED",
          publicLocation: "Public example district",
        },
      });
      const otherOrg = await prisma.organization.create({
        data: {
          name: "Other example",
          slug: "stage-eight-other",
          registrationNumber: "STAGE8-ORG-002",
          status: "REGISTERED",
        },
      });
      const orgRole = await prisma.role.findUniqueOrThrow({
          where: { name: "Organization Administrator" },
        }),
        finRole = await prisma.role.findUniqueOrThrow({
          where: { name: "Finance & Billing" },
        });
      for (const [u, o, role] of [
        [owner, org, orgRole],
        [financeUser, org, finRole],
        [stranger, otherOrg, orgRole],
      ] as const)
        await prisma.organizationMembership.create({
          data: {
            userId: u.user.id,
            organizationId: o.id,
            roleId: role.id,
            status: "ACTIVE",
          },
        });
      const form = {
        ...JSON.parse(readFileSync("docs/registration-example.json", "utf8")),
        registrationNumber: org.registrationNumber,
        organizationName: org.name,
      };
      async function approved(reference: string) {
        const app = await prisma!.registrationApplication.create({
          data: {
            reference,
            organizationId: org.id,
            submittedById: owner.user.id,
            reviewerId: admin.user.id,
            status: "APPROVED",
            approvedAt: new Date(),
            documentsComplete: true,
          },
        });
        const docs = [];
        for (const purpose of [
          "REGISTRATION_CERTIFICATE",
          "OPERATING_LICENSE",
        ]) {
          const key = "registrations/" + app.id + "/" + randomUUID() + ".bin";
          await storage.put(key, pdf);
          docs.push(
            await prisma!.document.create({
              data: {
                organizationId: org.id,
                applicationId: app.id,
                uploadedById: owner.user.id,
                purpose,
                fileName: "evidence.pdf",
                storageKey: key,
                mimeType: "application/pdf",
                sizeBytes: BigInt(pdf.length),
                sha256: createHash("sha256").update(pdf).digest("hex"),
                scanStatus: "CLEAN",
              },
            }),
          );
        }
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
            reviewerId: admin.user.id,
            decision: "APPROVED",
            notes: "Fictional complete review",
          },
        });
        return app;
      }
      const app = await approved("STAGE8-REG-ONE");
      const capability = await json(
        "/api/finance/capabilities",
        undefined,
        owner.jar,
      );
      expect(capability.paymentsEnabled).toBe(false);
      await json(
        "/api/notification-preferences",
        { preferences: [{ type: "PAYMENT", channel: "EMAIL", enabled: true }] },
        owner.jar,
        200,
        "PATCH",
      );
      await json(
        "/api/notification-preferences",
        { preferences: [{ type: "PAYMENT", channel: "SMS", enabled: true }] },
        owner.jar,
        503,
        "PATCH",
      );
      await json(
        "/api/staff/fee-schedules",
        {
          code: "BAD",
          kind: "INITIAL",
          currency: "USD",
          description: "Invalid fee",
          amount: "0.00",
          tax: "0.00",
          approvalReference: "Fictional test policy",
        },
        admin.jar,
        400,
      );
      await json("/api/staff/fee-schedules", {}, otherAdmin.jar, 403);
      let fee = await json(
        "/api/staff/fee-schedules",
        {
          code: "FIXTURE_INITIAL",
          kind: "INITIAL",
          currency: "USD",
          description: "Fictional test fee; not a legal tariff",
          amount: "0.30",
          tax: "0.00",
          approvalReference: "TEST-ONLY-POLICY",
        },
        admin.jar,
        201,
      );
      fee = await json(
        "/api/staff/fee-schedules/" + fee.id + "/publish",
        { expectedRevision: fee.revision },
        admin.jar,
      );
      let invoice = await json(
        "/api/staff/registrations/" + app.id + "/invoices",
        { feeScheduleId: fee.id },
        admin.jar,
        201,
      );
      await json(
        "/api/staff/registrations/" + app.id + "/invoices",
        { feeScheduleId: fee.id },
        admin.jar,
        409,
      );
      await json("/api/invoices/" + invoice.id, undefined, stranger.jar, 404);
      await json("/api/invoices/" + invoice.id, undefined, officer.jar, 403);
      invoice = await json(
        "/api/staff/invoices/" + invoice.id + "/issue",
        { expectedRevision: invoice.revision },
        admin.jar,
      );
      expect(invoice.total).toBe("0.30");
      expect((await feeSettlement(prisma, app.id)).settled).toBe(false);
      const key = randomUUID();
      await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: invoice.revision, idempotencyKey: key },
        owner.jar,
        503,
      );
      expect(await prisma.payment.count()).toBe(0);
      const eventSecret = randomBytes(24).toString("hex"),
        checkoutCalls = new Map<string, string>(),
        remote = new Map<string, unknown>();
      let checkoutFailures = 1;
      const gateway: PaymentGateway = {
        name: "fixture",
        currencies: ["USD"],
        checkoutOrigins: ["https://checkout.dpms.example"],
        async checkout(input) {
          checkoutCalls.set(input.idempotencyKey, input.paymentId);
          if (checkoutFailures-- > 0)
            throw new Error("Fixture uncertain timeout");
          return {
            providerReference: "provider-" + input.paymentId,
            checkoutUrl: "https://checkout.dpms.example/" + input.paymentId,
          };
        },
        async lookup(input) {
          const e = remote.get(input.paymentId);
          if (!e) throw new Error("Unavailable fixture lookup");
          return e;
        },
        async authenticateWebhook(raw, headers) {
          if (headers["x-fixture-verification"] !== eventSecret)
            throw new Error("Invalid fixture proof");
          return JSON.parse(raw.toString());
        },
      };
      finance.gateway = gateway;
      await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: invoice.revision, idempotencyKey: key },
        owner.jar,
        503,
      );
      expect(await prisma.payment.count()).toBe(1);
      await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: invoice.revision, idempotencyKey: randomUUID() },
        owner.jar,
        409,
      );
      expect(
        (await json("/api/finance/capabilities", undefined, owner.jar))
          .paymentsEnabled,
      ).toBe(true);
      invoice = await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: invoice.revision, idempotencyKey: key },
        owner.jar,
      );
      const first = invoice.payments[0];
      await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: 0, idempotencyKey: key },
        owner.jar,
      );
      expect(await prisma.payment.count()).toBe(1);
      expect(checkoutCalls.size).toBe(1);
      const event = (
        payment: any,
        status: string,
        eventId: string,
        amount = payment.amount,
        eventType = "PAYMENT",
        refundReference?: string,
      ) => ({
        eventId,
        paymentId: payment.id,
        providerReference: "provider-" + payment.id,
        eventType,
        status,
        amount,
        currency: "USD",
        occurredAt: new Date(Date.now() - 1).toISOString(),
        ...(refundReference ? { refundReference } : {}),
      });
      async function webhook(data: unknown, status = 200, valid = true) {
        const r = await request(
          "/api/payments/webhooks/fixture",
          data,
          new Map(),
          "POST",
          { "x-fixture-verification": valid ? eventSecret : "invalid" },
        );
        expect(r.status).toBe(status);
        return r.json();
      }
      await webhook(event(first, "SUCCEEDED", "UNVERIFIED"), 401, false);
      await webhook(event(first, "SUCCEEDED", "WRONG-AMOUNT", "0.20"), 400);
      await webhook(event(first, "FAILED", "FIRST-FAILED"));
      invoice = await json("/api/invoices/" + invoice.id, undefined, owner.jar);
      expect(invoice.status).toBe("ISSUED");
      invoice = await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: invoice.revision, idempotencyKey: randomUUID() },
        financeUser.jar,
      );
      const second = invoice.payments.find(
        (p: any) => p.status === "PROCESSING",
      );
      const succeeded = event(second, "SUCCEEDED", "SECOND-SUCCESS");
      await webhook(succeeded);
      const duplicate = await webhook(succeeded);
      expect(duplicate.duplicate).toBe(true);
      remote.set(second.id, succeeded);
      await json(
        "/api/staff/payments/" + second.id + "/reconcile",
        {},
        owner.jar,
        403,
      );
      expect(
        (
          await json(
            "/api/staff/payments/" + second.id + "/reconcile",
            {},
            admin.jar,
          )
        ).duplicate,
      ).toBe(true);
      invoice = await json("/api/invoices/" + invoice.id, undefined, owner.jar);
      expect(invoice.status).toBe("PAID");
      expect(invoice.settledAmount).toBe("0.30");
      expect(await prisma.receipt.count()).toBe(1);
      expect((await feeSettlement(prisma, app.id)).settled).toBe(true);
      const receipt = invoice.payments.find(
        (p: any) => p.id === second.id,
      ).receipt;
      expect(
        (await json("/api/receipts/" + receipt.id, undefined, owner.jar))
          .amount,
      ).toBe("0.30");
      await json("/api/receipts/" + receipt.id, undefined, stranger.jar, 404);
      await webhook(event(second, "PROCESSING", "LATE-PROCESSING"));
      expect(
        (await prisma.payment.findUniqueOrThrow({ where: { id: second.id } }))
          .status,
      ).toBe("SUCCEEDED");
      await expect(
        prisma.receipt.delete({ where: { id: receipt.id } }),
      ).rejects.toThrow();
      await expect(
        prisma.invoiceItem.updateMany({
          where: { invoiceId: invoice.id },
          data: { description: "Rewrite issued terms" },
        }),
      ).rejects.toThrow();
      const issued = await json(
        "/api/staff/registrations/" + app.id + "/issue-certificate",
        {
          expectedRevision: 0,
          expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
          reason: "Approved fictional fixture with verified settlement",
        },
        admin.jar,
        201,
      );
      expect(issued.status).toBe("ACTIVE");
      const refund = event(
        second,
        "REFUNDED",
        "PARTIAL-REFUND",
        "0.10",
        "REFUND",
        "refund-one",
      );
      await webhook(refund);
      expect((await webhook(refund)).duplicate).toBe(true);
      expect(
        (await webhook({ ...refund, eventId: "REPEATED-REFUND-NOTIFICATION" }))
          .duplicate,
      ).toBe(true);
      invoice = await json("/api/invoices/" + invoice.id, undefined, owner.jar);
      expect(invoice.status).toBe("PARTIALLY_PAID");
      expect(invoice.settledAmount).toBe("0.20");
      expect((await feeSettlement(prisma, app.id)).settled).toBe(false);
      expect(
        (await json("/api/receipts/" + receipt.id, undefined, owner.jar))
          .refundedAmount,
      ).toBe("0.10");
      invoice = await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: invoice.revision, idempotencyKey: randomUUID() },
        owner.jar,
      );
      const third = invoice.payments.find(
        (p: any) => p.status === "PROCESSING",
      );
      expect(third.amount).toBe("0.10");
      await webhook(event(third, "SUCCEEDED", "THIRD-SUCCESS"));
      expect((await feeSettlement(prisma, app.id)).settled).toBe(true);
      await webhook(
        event(
          second,
          "REFUNDED",
          "FINAL-REFUND",
          "0.20",
          "REFUND",
          "refund-two",
        ),
      );
      await webhook(
        event(
          second,
          "REFUNDED",
          "EXCESS-REFUND",
          "0.01",
          "REFUND",
          "refund-excess",
        ),
        409,
      );
      expect(await prisma.paymentRefund.count()).toBe(2);
      expect(
        (await json("/api/certificates/" + issued.id, undefined, owner.jar))
          .status,
      ).toBe("ACTIVE");
      expect((await feeSettlement(prisma, app.id)).settled).toBe(false);
      await expect(
        prisma.payment.update({
          where: { id: second.id },
          data: { status: "SUCCEEDED", revision: { increment: 1 } },
        }),
      ).rejects.toThrow();
      const secondApp = await approved("STAGE8-REG-TWO");
      let voidInvoice = await json(
        "/api/staff/registrations/" + secondApp.id + "/invoices",
        { feeScheduleId: fee.id },
        admin.jar,
        201,
      );
      voidInvoice = await json(
        "/api/staff/invoices/" + voidInvoice.id + "/void",
        { expectedRevision: 0, reason: "Fictional unused invoice cancelled" },
        admin.jar,
      );
      expect(voidInvoice.status).toBe("VOID");
      await json(
        "/api/staff/invoices/" + invoice.id + "/void",
        {
          expectedRevision: invoice.revision,
          reason: "Has retained payment records",
        },
        admin.jar,
        409,
      );
      // Publication is explicit; drafts, private identity fields and archived versions stay private.
      let news = await json(
        "/api/staff/news",
        {
          slug: "fixture-news",
          title: "Fictional public announcement",
          category: "News",
          excerpt: "A fictional public service announcement.",
          body: "This is fictional published news for an isolated integration check.",
        },
        admin.jar,
        201,
      );
      await json("/api/public/news/fixture-news", undefined, new Map(), 404);
      news = await json(
        "/api/staff/news/" + news.id + "/publish",
        { expectedRevision: 0 },
        admin.jar,
      );
      const publicNews = await json("/api/public/news/fixture-news", undefined);
      expect(publicNews.title).toBe(news.title);
      expect(publicNews).not.toHaveProperty("authorId");
      await json(
        "/api/staff/news/" + news.id,
        {
          expectedRevision: news.revision,
          slug: news.slug,
          title: news.title,
          category: news.category,
          excerpt: news.excerpt,
          body: "Attempt to replace already published news content",
        },
        admin.jar,
        409,
        "PATCH",
      );
      await expect(
        prisma.newsArticle.update({
          where: { id: news.id },
          data: { body: "Tampered", revision: { increment: 1 } },
        }),
      ).rejects.toThrow();
      let policy = await json(
        "/api/organizations/" + org.id + "/privacy-policies",
        {
          title: "Fictional privacy policy",
          version: "1.0",
          body: "Fictional published policy text for an isolated integration test.",
        },
        owner.jar,
        201,
      );
      await json(
        "/api/public/privacy-policies/" + policy.id,
        undefined,
        new Map(),
        404,
      );
      policy = await json(
        "/api/privacy-policies/" + policy.id + "/publish",
        { expectedRevision: 0 },
        owner.jar,
      );
      const publicPolicy = await json(
        "/api/public/privacy-policies/" + policy.id,
        undefined,
      );
      expect(publicPolicy.organization.name).toBe(org.name);
      expect(publicPolicy).not.toHaveProperty("publishedById");
      await json(
        "/api/organizations/" + org.id + "/privacy-policies",
        undefined,
        stranger.jar,
        403,
      );
      const directory = await json(
        "/api/public/organizations/" + org.id,
        undefined,
      );
      expect(directory.publicLocation).toBe("Public example district");
      expect(directory).not.toHaveProperty("registeredEmail");
      await json(
        "/api/public/organizations/" + otherOrg.id,
        undefined,
        new Map(),
        404,
      );
      policy = await json(
        "/api/privacy-policies/" + policy.id + "/archive",
        { expectedRevision: policy.revision },
        owner.jar,
      );
      await json(
        "/api/public/privacy-policies/" + policy.id,
        undefined,
        new Map(),
        404,
      );
      news = await json(
        "/api/staff/news/" + news.id + "/archive",
        { expectedRevision: news.revision },
        admin.jar,
      );
      await json("/api/public/news/fixture-news", undefined, new Map(), 404);
      // Contact submissions do not create accounts or allow claiming guest enquiries by email.
      const guestBody = {
        name: "Fictional Guest",
        email: "guest@dpms.example",
        subject: "Public support question",
        message: "A fictional support enquiry submitted by a guest.",
      };
      const badOrigin = await request(
        "/api/public/contact-enquiries",
        guestBody,
        new Map(),
        "POST",
        { origin: "https://untrusted.example" },
      );
      expect(badOrigin.status).toBe(403);
      const guest = await json(
        "/api/public/contact-enquiries",
        guestBody,
        new Map(),
        201,
      );
      expect(guest.reference).toMatch(/^ENQ-/);
      expect(guest).not.toHaveProperty("id");
      const enquiry = await json(
        "/api/contact-enquiries",
        {
          subject: "Authenticated support",
          message: "A fictional support enquiry from the signed-in account.",
        },
        owner.jar,
        201,
      );
      await json(
        "/api/contact-enquiries/" + enquiry.id,
        undefined,
        stranger.jar,
        404,
      );
      await json(
        "/api/contact-enquiries",
        {
          name: "Impersonated",
          email: "other@dpms.example",
          subject: "Injected identity",
          message: "Attempted identity injection in a contact request.",
        },
        owner.jar,
        400,
      );
      let assigned = await json(
        "/api/staff/contact-enquiries/" + enquiry.id + "/assign",
        { expectedRevision: 0, assignedToId: admin.user.id },
        admin.jar,
      );
      await json(
        "/api/staff/contact-enquiries/" + enquiry.id + "/responses",
        {
          expectedRevision: assigned.revision,
          body: "Wrong assigned responder",
        },
        otherAdmin.jar,
        403,
      );
      const response = await json(
        "/api/staff/contact-enquiries/" + enquiry.id + "/responses",
        {
          expectedRevision: assigned.revision,
          body: "Fictional response to the submitted support question.",
        },
        admin.jar,
        201,
      );
      expect(response.deliveryStatus).toBe("QUEUED");
      expect(
        (
          await json(
            "/api/contact-enquiries/" + enquiry.id,
            undefined,
            owner.jar,
          )
        ).replies[0].body,
      ).toContain("Fictional response");
      await expect(
        prisma.contactEnquiryReply.delete({ where: { id: response.replyId } }),
      ).rejects.toThrow();
      await json(
        "/api/staff/contact-enquiries/" + enquiry.id + "/close",
        {
          expectedRevision: response.revision,
          reason: "Response recorded and enquiry complete",
        },
        admin.jar,
      );
      await json(
        "/api/staff/contact-enquiries/" + enquiry.id + "/responses",
        {
          expectedRevision: response.revision + 1,
          body: "Cannot rewrite closed enquiry",
        },
        admin.jar,
        409,
      );
      let limited: Response | undefined;
      for (let i = 0; i < 5; i++)
        limited = await request(
          "/api/public/contact-enquiries",
          guestBody,
          new Map(),
          "POST",
          { "x-forwarded-for": "192.0.2." + i },
        );
      expect(limited!.status).toBe(429);
      expect(limited!.headers.has("retry-after")).toBe(true);
      // Inbox/read state rechecks recipient identity and current organization access.
      const inbox = await json(
        "/api/notifications?limit=1",
        undefined,
        owner.jar,
      );
      expect(inbox.notifications).toHaveLength(1);
      expect(inbox.unreadCount).toBeGreaterThan(0);
      const target = inbox.notifications[0];
      await json(
        "/api/notifications/" + target.id + "/read",
        {},
        stranger.jar,
        404,
      );
      const read = await json(
        "/api/notifications/" + target.id + "/read",
        {},
        owner.jar,
      );
      expect(
        (await json("/api/notifications/" + target.id + "/read", {}, owner.jar))
          .readAt,
      ).toBe(read.readAt);
      const preferences = await json(
        "/api/notification-preferences",
        undefined,
        owner.jar,
      );
      expect(preferences.inAppEnabled).toBe(true);
      expect(preferences.smsConfigured).toBe(false);
      const sensitive = await prisma.notification.create({
        data: {
          type: "PAYMENT",
          title: "Private notification title",
          body: "Sensitive content must not enter an external notification",
          organizationId: org.id,
          externalAllowed: true,
        },
      });
      await prisma.notificationRecipient.create({
        data: { notificationId: sensitive.id, userId: owner.user.id },
      });
      transportFailures = 1;
      const worker = new DeliveryWorker(prisma, () => delivery),
        sent = await worker.run();
      expect(sent.failed).toBe(1);
      expect(sent.sent).toBeGreaterThan(0);
      const failed = await prisma.deliveryRecord.findFirstOrThrow({
        where: { status: "FAILED", failureCode: "TRANSPORT_ERROR" },
      });
      expect(failed.failureCode).not.toContain("secret");
      await prisma.deliveryRecord.update({
        where: { id: failed.id },
        data: { nextAttemptAt: new Date(Date.now() - 1000) },
      });
      expect((await worker.run()).sent).toBe(1);
      expect(
        await prisma.deliveryAttempt.count({
          where: { deliveryId: failed.id },
        }),
      ).toBe(2);
      const letters = readdirSync(join(root, "mail")).map((f) =>
        readFileSync(join(root, "mail", f), "utf8"),
      );
      expect(
        letters.some((t) => t.includes("Sensitive content must not enter")),
      ).toBe(false);
      expect(
        letters.some((t) =>
          t.includes("Fictional response to the submitted support"),
        ),
      ).toBe(true);
      const finalDelivery = await prisma.deliveryRecord.findFirstOrThrow({
        where: { status: "SENT" },
      });
      await expect(
        prisma.deliveryRecord.update({
          where: { id: finalDelivery.id },
          data: { status: "QUEUED" },
        }),
      ).rejects.toThrow();
      async function notification() {
        const n = await prisma!.notification.create({
          data: {
            type: "PAYMENT",
            title: "Delivery safety check",
            body: "Private workflow body",
            organizationId: org.id,
            externalAllowed: true,
          },
        });
        return prisma!.notificationRecipient.create({
          data: { notificationId: n.id, userId: owner.user.id },
        });
      }
      const suppressed = await notification();
      await worker.queue();
      await json(
        "/api/notification-preferences",
        {
          preferences: [{ type: "PAYMENT", channel: "EMAIL", enabled: false }],
        },
        owner.jar,
        200,
        "PATCH",
      );
      await worker.run();
      const suppressedDelivery = await prisma.deliveryRecord.findFirstOrThrow({
        where: { recipientId: suppressed.id },
      });
      expect(suppressedDelivery.failureCode).toBe("DELIVERY_SUPPRESSED");
      expect(
        existsSync(join(root, "mail", suppressedDelivery.id + ".json")),
      ).toBe(false);
      await json(
        "/api/notification-preferences",
        { preferences: [{ type: "PAYMENT", channel: "EMAIL", enabled: true }] },
        owner.jar,
        200,
        "PATCH",
      );
      const recovered = await notification();
      await worker.queue();
      const abandoned = await worker.claim();
      expect(abandoned).not.toBeNull();
      await prisma.deliveryRecord.update({
        where: { id: abandoned!.record.id },
        data: { leaseUntil: new Date(Date.now() - 1000) },
      });
      expect((await worker.run()).sent).toBe(1);
      const recoveredDelivery = await prisma.deliveryRecord.findFirstOrThrow({
        where: { recipientId: recovered.id },
      });
      expect(recoveredDelivery.attempt).toBe(2);
      expect(
        (
          await prisma.deliveryAttempt.findMany({
            where: { deliveryId: recoveredDelivery.id },
            orderBy: { attempt: "asc" },
          })
        ).map((x) => x.status),
      ).toEqual(["FAILED", "SENT"]);
      const exhausted = await notification();
      await worker.queue();
      for (let i = 0; i < 5; i++) {
        const c = await worker.claim();
        expect(c).not.toBeNull();
        await prisma.deliveryRecord.update({
          where: { id: c!.record.id },
          data: { leaseUntil: new Date(Date.now() - 1000) },
        });
      }
      await worker.run();
      const exhaustedDelivery = await prisma.deliveryRecord.findFirstOrThrow({
        where: { recipientId: exhausted.id },
      });
      expect(exhaustedDelivery.status).toBe("FAILED");
      expect(exhaustedDelivery.attempt).toBe(5);
      expect(exhaustedDelivery.nextAttemptAt).toBeNull();
      // Fixed reports export metadata, not raw private payloads or secrets.
      const exportResponse = await request(
        "/api/staff/reports/finance/exports",
        {},
        admin.jar,
      );
      expect(exportResponse.status).toBe(200);
      const exported = await exportResponse.text();
      expect(exported).toContain(invoice.reference);
      expect(exported).not.toContain(owner.user.email);
      const registryExport = await request(
        "/api/staff/reports/organizations/exports",
        {},
        admin.jar,
      );
      expect(registryExport.status).toBe(200);
      expect(await registryExport.text()).toContain(org.name);
      const workloadExport = await request(
        "/api/staff/reports/workload/exports",
        {},
        officer.jar,
      );
      expect(workloadExport.status).toBe(200);
      expect(await workloadExport.text()).toContain("registrations");
      await json("/api/staff/reports/finance/exports", {}, officer.jar, 403);
      await json("/api/staff/audit-logs", undefined, owner.jar, 403);
      const audit = await json("/api/staff/audit-logs", undefined, admin.jar);
      expect(audit.events.length).toBeGreaterThan(0);
      expect(audit.events[0]).not.toHaveProperty("changes");
      const financeDashboard = await json(
        "/api/organizations/" + org.id + "/dashboard",
        undefined,
        financeUser.jar,
      );
      expect(financeDashboard).toHaveProperty("invoices");
      expect(financeDashboard).not.toHaveProperty("compliance");
      expect(
        await json("/api/staff/dashboard", undefined, officer.jar),
      ).not.toHaveProperty("invoices");
      expect(
        (await json("/api/citizen/dashboard", undefined, citizen.jar))
          .complaints,
      ).toEqual([]);
      await prisma.organizationMembership.update({
        where: {
          organizationId_userId: {
            organizationId: org.id,
            userId: owner.user.id,
          },
        },
        data: { status: "SUSPENDED" },
      });
      const revoked = await json(
        "/api/notifications?limit=100",
        undefined,
        owner.jar,
      );
      expect(revoked.notifications.some((n: any) => n.type === "PAYMENT")).toBe(
        false,
      );
      await json("/api/invoices/" + invoice.id, undefined, owner.jar, 404);
      finance.gateway = undefined;
      expect(
        (await json("/api/finance/capabilities", undefined, financeUser.jar))
          .paymentsEnabled,
      ).toBe(false);
      await json(
        "/api/invoices/" + invoice.id + "/payments",
        { expectedRevision: 0, idempotencyKey: randomUUID() },
        financeUser.jar,
        503,
      );
      console.info(
        "Stage 8 support workflows verified in isolated PostgreSQL/private outbox; real payments remain disabled and dpms_db unchanged.",
      );
    } finally {
      if (server) await new Promise<void>((r) => server!.close(() => r()));
      await prisma?.$disconnect();
      if (owned && /^dpms_support_test_[a-f0-9]{32}$/.test(name))
        await maintenance.query(`DROP DATABASE "${name}" WITH (FORCE)`);
      await maintenance.end();
      if (
        resolve(root).startsWith(resolve(tmpdir()) + sep) &&
        basename(root).startsWith("dpms-stage8-")
      )
        await rm(root, { recursive: true });
    }
  },
  120000,
);
