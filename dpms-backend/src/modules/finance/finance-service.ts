import { z } from "zod";
import {
  Prisma,
  type PrismaClient,
  type Invoice,
} from "../../generated/prisma/client";
import {
  AccessError,
  requireGlobalPermission,
  type Principal,
} from "../access/access-service";
import {
  transaction,
  audit,
  organizationGuard,
  independentReviewer,
  notifyOrganization,
  pageQuery,
  type Tx,
  type Db,
} from "../../lib/workflows";
import { nextReference } from "../../lib/references";
import {
  money,
  providerEvent,
  configuredGateway,
  type FinanceRuntime,
  type ProviderEvent,
} from "./payment-gateway";
const revision = z.number().int().min(0),
  reason = z.string().trim().min(3).max(2000);
function fail(code: string, status = 409): never {
  throw new AccessError(status, code);
}
const check = (actual: number, wanted: number) => {
  if (actual !== wanted) fail("REVISION_CONFLICT");
};
const invoiceCard = (i: Invoice) => ({
  id: i.id,
  reference: i.reference,
  organizationId: i.organizationId,
  applicationId: i.applicationId,
  status: i.status,
  revision: i.revision,
  currency: i.currency,
  subtotal: i.subtotal.toFixed(2),
  tax: i.tax.toFixed(2),
  total: i.total.toFixed(2),
  issuedAt: i.issuedAt,
  dueAt: i.dueAt,
  createdAt: i.createdAt,
});
export class FinanceService {
  constructor(
    private db: PrismaClient,
    private runtime: () => FinanceRuntime,
  ) {}
  capabilities() {
    const g = this.runtime().gateway;
    return {
      paymentsEnabled: !!g,
      provider: g?.name ?? null,
      currencies: g?.currencies ?? [],
      feePolicy: "EXPLICIT_PUBLISHED_SCHEDULE_REQUIRED",
    };
  }
  async staff(db: Db, a: Principal, organizationId?: string) {
    requireGlobalPermission(a, "payments.manage");
    if (organizationId) await independentReviewer(db, a, organizationId);
  }
  async read(db: Db, a: Principal, invoice: Invoice) {
    if (a.staff) {
      await this.staff(db, a, invoice.organizationId);
      return;
    }
    try {
      await organizationGuard(db, a, invoice.organizationId, "invoices.read");
    } catch (e) {
      if (!(e instanceof AccessError)) throw e;
      fail("NOT_FOUND", 404);
    }
  }
  async fees(a: Principal, query: Record<string, unknown>) {
    requireGlobalPermission(a, "settings.manage");
    return (
      await this.db.feeSchedule.findMany({
        orderBy: [{ code: "asc" }, { version: "desc" }],
        ...pageQuery(query),
      })
    ).map((f) => ({
      ...f,
      amount: f.amount.toFixed(2),
      tax: f.tax.toFixed(2),
    }));
  }
  async createFee(a: Principal, input: unknown) {
    requireGlobalPermission(a, "settings.manage");
    const v = z
      .object({
        code: z.string().regex(/^[A-Z][A-Z0-9_-]{1,49}$/),
        kind: z.enum(["INITIAL", "RENEWAL"]),
        currency: z.string().regex(/^[A-Z]{3}$/),
        description: reason,
        amount: money,
        tax: money,
        approvalReference: reason,
      })
      .strict()
      .parse(input);
    if (new Prisma.Decimal(v.amount).lte(0)) fail("POSITIVE_FEE_REQUIRED", 400);
    if (new Prisma.Decimal(v.amount).plus(v.tax).gt("9999999999999999.99"))
      fail("FEE_TOTAL_TOO_LARGE", 400);
    return transaction(this.db, async (tx) => {
      const old = await tx.feeSchedule.aggregate({
        where: { code: v.code },
        _max: { version: true },
      });
      const f = await tx.feeSchedule.create({
        data: {
          ...v,
          version: (old._max.version ?? 0) + 1,
          createdById: a.user.id,
        },
      });
      await audit(
        tx,
        a,
        "finance.fee_draft_created",
        "FeeSchedule",
        f.id,
        undefined,
        { approvalReference: v.approvalReference },
      );
      return { ...f, amount: f.amount.toFixed(2), tax: f.tax.toFixed(2) };
    });
  }
  async publishFee(a: Principal, id: string, input: unknown, archive = false) {
    requireGlobalPermission(a, "settings.manage");
    const v = z.object({ expectedRevision: revision }).strict().parse(input);
    return transaction(this.db, async (tx) => {
      const f = await tx.feeSchedule.findUnique({ where: { id } });
      if (!f) fail("NOT_FOUND", 404);
      check(f.revision, v.expectedRevision);
      if (f.status !== (archive ? "PUBLISHED" : "DRAFT"))
        fail("INVALID_FEE_STATE");
      const next = await tx.feeSchedule.update({
        where: { id, revision: f.revision },
        data: {
          status: archive ? "ARCHIVED" : "PUBLISHED",
          publishedAt: archive ? undefined : new Date(),
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        archive ? "finance.fee_archived" : "finance.fee_published",
        "FeeSchedule",
        id,
      );
      return {
        ...next,
        amount: next.amount.toFixed(2),
        tax: next.tax.toFixed(2),
      };
    });
  }
  async createInvoice(a: Principal, applicationId: string, input: unknown) {
    const v = z
      .object({ feeScheduleId: z.uuid(), dueAt: z.iso.datetime().optional() })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const application = await tx.registrationApplication.findUnique({
        where: { id: applicationId },
        include: { organization: true },
      });
      if (!application) fail("NOT_FOUND", 404);
      await this.staff(tx, a, application.organizationId);
      if (
        !["APPROVED", "PENDING_FEE"].includes(application.status) ||
        !application.approvedAt ||
        application.organization.status !== "REGISTERED" ||
        application.organization.archivedAt
      )
        fail("APPLICATION_NOT_FEE_ELIGIBLE");
      const f = await tx.feeSchedule.findUnique({
        where: { id: v.feeScheduleId },
      });
      if (!f || f.status !== "PUBLISHED" || f.kind !== application.kind)
        fail("FEE_SCHEDULE_NOT_APPLICABLE", 400);
      const invoice = await tx.invoice.create({
        data: {
          organizationId: application.organizationId,
          applicationId,
          feeScheduleId: f.id,
          reference: await nextReference(tx, "INV"),
          currency: f.currency,
          subtotal: f.amount,
          tax: f.tax,
          total: f.amount.plus(f.tax),
          dueAt: v.dueAt ? new Date(v.dueAt) : null,
        },
      });
      await tx.invoiceItem.create({
        data: {
          invoiceId: invoice.id,
          description: f.description,
          quantity: 1,
          unitPrice: f.amount,
          amount: f.amount,
        },
      });
      await audit(
        tx,
        a,
        "finance.invoice_created",
        "Invoice",
        invoice.id,
        invoice.organizationId,
        { feeScheduleId: f.id },
      );
      return invoiceCard(invoice);
    });
  }
  async issueInvoice(
    a: Principal,
    id: string,
    input: unknown,
    voiding = false,
  ) {
    const v = z
      .object({ expectedRevision: revision, reason: reason.optional() })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const i = await tx.invoice.findUnique({
        where: { id },
        include: { invoiceItem_invoice: true, application: true },
      });
      if (!i) fail("NOT_FOUND", 404);
      await this.staff(tx, a, i.organizationId);
      check(i.revision, v.expectedRevision);
      if (voiding) {
        if (
          !v.reason ||
          i.status === "VOID" ||
          i.application?.status === "ISSUED" ||
          (await tx.payment.count({ where: { invoiceId: id } }))
        )
          fail("INVOICE_CANNOT_BE_VOIDED");
      } else {
        if (
          i.status !== "DRAFT" ||
          !i.feeScheduleId ||
          i.total.lte(0) ||
          !i.invoiceItem_invoice.length ||
          !i.invoiceItem_invoice
            .reduce((s, x) => s.plus(x.amount), new Prisma.Decimal(0))
            .equals(i.subtotal)
        )
          fail("INVOICE_NOT_ISSUABLE");
      }
      const next = await tx.invoice.update({
        where: { id, revision: i.revision },
        data: {
          status: voiding ? "VOID" : "ISSUED",
          issuedAt: voiding ? undefined : new Date(),
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        voiding ? "finance.invoice_voided" : "finance.invoice_issued",
        "Invoice",
        id,
        i.organizationId,
        v.reason ? { reason: v.reason } : undefined,
      );
      await notifyOrganization(
        tx,
        i.organizationId,
        voiding ? "Invoice voided" : "Invoice available",
        "Invoice",
        id,
        "PAYMENT",
      );
      return invoiceCard(next);
    });
  }
  async list(
    a: Principal,
    query: Record<string, unknown>,
    organizationId?: string,
  ) {
    let where: Prisma.InvoiceWhereInput;
    if (organizationId) {
      await organizationGuard(this.db, a, organizationId, "invoices.read");
      where = { organizationId };
    } else {
      await this.staff(this.db, a);
      const m = await this.db.organizationMembership.findMany({
        where: { userId: a.user.id },
        select: { organizationId: true },
      });
      where = { organizationId: { notIn: m.map((x) => x.organizationId) } };
    }
    if (query.status !== undefined)
      where.status = z
        .enum(["DRAFT", "ISSUED", "PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"])
        .parse(query.status);
    return (
      await this.db.invoice.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        ...pageQuery(query),
      })
    ).map(invoiceCard);
  }
  async get(a: Principal, id: string) {
    const i = await this.db.invoice.findUnique({
      where: { id },
      include: {
        invoiceItem_invoice: true,
        payment_invoice: {
          include: {
            paymentAttempt_payment: { orderBy: { attemptedAt: "desc" } },
            paymentRefund_payment: true,
            receipt_payment: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!i) fail("NOT_FOUND", 404);
    await this.read(this.db, a, i);
    let settled = new Prisma.Decimal(0);
    const payments = i.payment_invoice.map((p) => {
      const refunds = p.paymentRefund_payment.reduce(
        (n, r) => n.plus(r.amount),
        new Prisma.Decimal(0),
      );
      if (p.status === "SUCCEEDED")
        settled = settled.plus(p.amount.minus(refunds));
      return {
        id: p.id,
        reference: p.reference,
        status: p.status,
        revision: p.revision,
        amount: p.amount.toFixed(2),
        currency: p.currency,
        paidAt: p.paidAt,
        checkoutUrl: p.checkoutUrl,
        refundAmount: refunds.toFixed(2),
        receipt: p.receipt_payment
          ? {
              id: p.receipt_payment.id,
              receiptNumber: p.receipt_payment.receiptNumber,
              issuedAt: p.receipt_payment.issuedAt,
            }
          : null,
        attempts: p.paymentAttempt_payment.map((x) => ({
          status: x.status,
          provider: x.provider,
          failureCode: x.failureCode,
          attemptedAt: x.attemptedAt,
        })),
      };
    });
    return {
      ...invoiceCard(i),
      settledAmount: settled.toFixed(2),
      outstandingAmount: Prisma.Decimal.max(i.total.minus(settled), 0).toFixed(
        2,
      ),
      overpaidAmount: Prisma.Decimal.max(settled.minus(i.total), 0).toFixed(2),
      items: i.invoiceItem_invoice.map((x) => ({
        description: x.description,
        quantity: x.quantity,
        unitPrice: x.unitPrice.toFixed(2),
        amount: x.amount.toFixed(2),
      })),
      payments,
    };
  }
  async initiate(a: Principal, id: string, input: unknown) {
    const v = z
        .object({ expectedRevision: revision, idempotencyKey: z.uuid() })
        .strict()
        .parse(input),
      runtime = this.runtime(),
      g = configuredGateway(runtime);
    const reserved = await transaction(this.db, async (tx) => {
      const i = await tx.invoice.findUnique({ where: { id } });
      if (!i) fail("NOT_FOUND", 404);
      await organizationGuard(tx, a, i.organizationId, "payments.manage");
      const existing = await tx.paymentAttempt.findUnique({
        where: { idempotencyKey: g.name + ":" + v.idempotencyKey },
        include: { payment: true },
      });
      if (existing) {
        if (
          existing.payment.invoiceId !== id ||
          existing.payment.paidById !== a.user.id ||
          existing.provider !== g.name
        )
          fail("IDEMPOTENCY_KEY_CONFLICT");
        return existing;
      }
      check(i.revision, v.expectedRevision);
      if (
        !["ISSUED", "PARTIALLY_PAID", "OVERDUE"].includes(i.status) ||
        !g.currencies.includes(i.currency)
      )
        fail("INVOICE_NOT_PAYABLE");
      const payments = await tx.payment.findMany({
        where: { invoiceId: id, status: "SUCCEEDED" },
        include: { paymentRefund_payment: true },
      });
      const paid = payments.reduce(
        (sum, p) =>
          sum
            .plus(p.amount)
            .minus(
              p.paymentRefund_payment.reduce(
                (s, r) => s.plus(r.amount),
                new Prisma.Decimal(0),
              ),
            ),
        new Prisma.Decimal(0),
      );
      const amount = i.total.minus(paid);
      if (amount.lte(0)) fail("INVOICE_ALREADY_SETTLED");
      const payment = await tx.payment.create({
        data: {
          reference: await nextReference(tx, "PAY"),
          invoiceId: id,
          paidById: a.user.id,
          amount,
          currency: i.currency,
          method: g.name,
        },
      });
      const attempt = await tx.paymentAttempt.create({
        data: {
          paymentId: payment.id,
          idempotencyKey: g.name + ":" + v.idempotencyKey,
          provider: g.name,
          status: "PENDING",
          attemptedAt: new Date(),
        },
      });
      await audit(
        tx,
        a,
        "finance.payment_reserved",
        "Payment",
        payment.id,
        i.organizationId,
      );
      return { ...attempt, payment };
    });
    if (["SUCCEEDED", "REFUNDED", "FAILED"].includes(reserved.payment.status))
      return this.get(a, id);
    let checkout: { providerReference: string; checkoutUrl: string };
    try {
      checkout = await g.checkout({
        paymentId: reserved.paymentId,
        idempotencyKey: reserved.idempotencyKey,
        amount: reserved.payment.amount.toFixed(2),
        currency: reserved.payment.currency,
        returnUrl: new URL(
          "/organizations/finance/invoices/" + id,
          runtime.returnOrigin,
        ).toString(),
      });
    } catch {
      fail("PAYMENT_CONFIRMATION_PENDING", 503);
    }
    const reference = z
        .string()
        .min(1)
        .max(200)
        .parse(checkout.providerReference),
      url = new URL(checkout.checkoutUrl);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      !g.checkoutOrigins.includes(url.origin)
    )
      fail("INVALID_PROVIDER_CHECKOUT", 503);
    await transaction(this.db, async (tx) => {
      const current = await tx.payment.findUniqueOrThrow({
        where: { id: reserved.paymentId },
      });
      const attempt = await tx.paymentAttempt.findUniqueOrThrow({
        where: { id: reserved.id },
      });
      if (attempt.providerReference && attempt.providerReference !== reference)
        fail("PROVIDER_REFERENCE_CONFLICT");
      if (!attempt.providerReference)
        await tx.paymentAttempt.update({
          where: { id: attempt.id },
          data: { providerReference: reference },
        });
      if (["PENDING", "PROCESSING"].includes(current.status)) {
        await tx.payment.update({
          where: { id: current.id, revision: current.revision },
          data: {
            status: "PROCESSING",
            checkoutUrl: url.toString(),
            revision: { increment: 1 },
          },
        });
        await tx.paymentAttempt.update({
          where: { id: attempt.id },
          data: { status: "PROCESSING" },
        });
      }
    });
    return this.get(a, id);
  }
  async receipt(a: Principal, id: string) {
    const r = await this.db.receipt.findUnique({
      where: { id },
      include: {
        payment: { include: { invoice: true, paymentRefund_payment: true } },
      },
    });
    if (!r) fail("NOT_FOUND", 404);
    await this.read(this.db, a, r.payment.invoice);
    return {
      id: r.id,
      receiptNumber: r.receiptNumber,
      issuedAt: r.issuedAt,
      invoiceReference: r.payment.invoice.reference,
      paymentReference: r.payment.reference,
      amount: r.payment.amount.toFixed(2),
      currency: r.payment.currency,
      refundedAmount: r.payment.paymentRefund_payment
        .reduce((s, x) => s.plus(x.amount), new Prisma.Decimal(0))
        .toFixed(2),
    };
  }
  async reconcile(a: Principal, id: string, input: unknown) {
    z.object({})
      .strict()
      .parse(input ?? {});
    const p = await this.db.payment.findUnique({
      where: { id },
      include: {
        invoice: true,
        paymentAttempt_payment: {
          orderBy: [{ attemptedAt: "desc" }, { id: "desc" }],
        },
      },
    });
    if (!p) fail("NOT_FOUND", 404);
    await this.staff(this.db, a, p.invoice.organizationId);
    const g = configuredGateway(this.runtime()),
      attempt = p.paymentAttempt_payment[0];
    if (!attempt || attempt.provider !== g.name) fail("PROVIDER_MISMATCH");
    let event: unknown;
    try {
      event = await g.lookup({
        paymentId: id,
        providerReference: attempt.providerReference,
        idempotencyKey: attempt.idempotencyKey,
      });
    } catch {
      fail("PROVIDER_LOOKUP_UNAVAILABLE", 503);
    }
    return this.applyEvent(g.name, event, a);
  }
  async webhook(
    provider: string,
    raw: Buffer,
    headers: Record<string, string | string[] | undefined>,
  ) {
    const g = configuredGateway(this.runtime());
    if (g.name !== provider) fail("PROVIDER_NOT_CONFIGURED", 503);
    let verified: unknown;
    try {
      verified = await g.authenticateWebhook(raw, headers);
    } catch {
      fail("INVALID_PROVIDER_WEBHOOK", 401);
    }
    return this.applyEvent(provider, verified);
  }
  async applyEvent(provider: string, input: unknown, actor?: Principal) {
    const event = providerEvent.parse(input);
    if (new Date(event.occurredAt) > new Date())
      fail("FUTURE_PROVIDER_EVENT", 400);
    if (
      (event.eventType === "REFUND" &&
        (event.status !== "REFUNDED" || !event.refundReference)) ||
      (event.eventType === "PAYMENT" && event.status === "REFUNDED")
    )
      fail("INVALID_PROVIDER_EVENT", 400);
    return transaction(this.db, async (tx) => {
      const p = await tx.payment.findUnique({
        where: { id: event.paymentId },
        include: {
          invoice: true,
          paymentAttempt_payment: {
            orderBy: [{ attemptedAt: "desc" }, { id: "desc" }],
          },
          paymentRefund_payment: true,
        },
      });
      if (!p) fail("PAYMENT_NOT_FOUND", 404);
      if (actor) await this.staff(tx, actor, p.invoice.organizationId);
      const attempt = p.paymentAttempt_payment[0];
      if (
        !attempt ||
        attempt.provider !== provider ||
        (attempt.providerReference &&
          attempt.providerReference !== event.providerReference) ||
        p.currency !== event.currency
      )
        fail("PROVIDER_EVENT_MISMATCH", 400);
      const value = new Prisma.Decimal(event.amount);
      if (
        value.lte(0) ||
        (event.eventType === "PAYMENT" && !value.equals(p.amount))
      )
        fail("PROVIDER_AMOUNT_MISMATCH", 400);
      const duplicate = await tx.paymentProviderEvent.findUnique({
        where: { provider_eventId: { provider, eventId: event.eventId } },
      });
      if (duplicate) {
        if (
          duplicate.paymentId !== p.id ||
          duplicate.providerReference !== event.providerReference ||
          duplicate.refundReference !== (event.refundReference ?? null) ||
          duplicate.occurredAt.getTime() !==
            new Date(event.occurredAt).getTime() ||
          !duplicate.amount.equals(value) ||
          duplicate.currency !== event.currency ||
          duplicate.status !== event.status ||
          duplicate.eventType !== event.eventType
        )
          fail("PROVIDER_EVENT_ID_CONFLICT");
        return { accepted: true, duplicate: true, paymentId: p.id };
      }
      const latest = await tx.paymentProviderEvent.findFirst({
        where: { paymentId: p.id, eventType: "PAYMENT" },
        orderBy: { occurredAt: "desc" },
      });
      const logged = await tx.paymentProviderEvent.create({
        data: {
          provider,
          eventId: event.eventId,
          eventType: event.eventType,
          providerReference: event.providerReference,
          refundReference: event.refundReference,
          paymentId: p.id,
          amount: value,
          currency: event.currency,
          status: event.status,
          occurredAt: new Date(event.occurredAt),
        },
      });
      let status = p.status,
        paidAt = p.paidAt;
      if (event.eventType === "REFUND") {
        const priorRefund = await tx.paymentRefund.findUnique({
          where: {
            provider_providerReference: {
              provider,
              providerReference: event.refundReference!,
            },
          },
        });
        if (priorRefund) {
          if (
            priorRefund.paymentId !== p.id ||
            !priorRefund.amount.equals(value) ||
            priorRefund.occurredAt.getTime() !==
              new Date(event.occurredAt).getTime()
          )
            fail("REFUND_REFERENCE_CONFLICT");
          return { accepted: true, duplicate: true, paymentId: p.id };
        }
        if (!["SUCCEEDED", "REFUNDED"].includes(p.status) || !p.paidAt)
          fail("REFUND_BEFORE_SETTLEMENT");
        const refunded = p.paymentRefund_payment.reduce(
          (s, r) => s.plus(r.amount),
          new Prisma.Decimal(0),
        );
        if (refunded.plus(value).gt(p.amount)) fail("REFUND_EXCEEDS_PAYMENT");
        await tx.paymentRefund.create({
          data: {
            paymentId: p.id,
            eventId: logged.id,
            provider,
            providerReference: event.refundReference!,
            amount: value,
            occurredAt: new Date(event.occurredAt),
          },
        });
        if (refunded.plus(value).equals(p.amount)) status = "REFUNDED";
      } else if (
        !["SUCCEEDED", "REFUNDED"].includes(p.status) &&
        (event.status === "SUCCEEDED" ||
          ((!latest || new Date(event.occurredAt) >= latest.occurredAt) &&
            !(p.status === "FAILED" && event.status === "PROCESSING")))
      ) {
        status = event.status as "PROCESSING" | "SUCCEEDED" | "FAILED";
        if (status === "SUCCEEDED") paidAt = new Date(event.occurredAt);
      }
      await tx.payment.update({
        where: { id: p.id, revision: p.revision },
        data: { status, paidAt, revision: { increment: 1 } },
      });
      await tx.paymentAttempt.update({
        where: { id: attempt.id },
        data: {
          providerReference: event.providerReference,
          status: status === "REFUNDED" ? "REFUNDED" : status,
          failureCode: status === "FAILED" ? "PROVIDER_REJECTED" : null,
        },
      });
      if (
        status === "SUCCEEDED" &&
        !(await tx.receipt.findUnique({ where: { paymentId: p.id } }))
      )
        await tx.receipt.create({
          data: {
            paymentId: p.id,
            receiptNumber: await nextReference(tx, "RCP"),
            issuedAt: new Date(),
          },
        });
      await this.recalculate(tx, p.invoice.id);
      await tx.auditLog.create({
        data: {
          actorId: actor?.user.id,
          action:
            event.eventType === "REFUND"
              ? "finance.refund_verified"
              : "finance.payment_reconciled",
          entityType: "Payment",
          entityId: p.id,
          organizationId: p.invoice.organizationId,
          changes: { provider, eventId: logged.id, status },
        },
      });
      await notifyOrganization(
        tx,
        p.invoice.organizationId,
        event.eventType === "REFUND"
          ? "Payment refund recorded"
          : "Payment status updated",
        "Invoice",
        p.invoice.id,
        "PAYMENT",
      );
      return { accepted: true, duplicate: false, paymentId: p.id };
    });
  }
  async recalculate(tx: Tx, id: string) {
    const invoice = await tx.invoice.findUniqueOrThrow({
      where: { id },
      include: {
        payment_invoice: {
          where: { status: "SUCCEEDED" },
          include: { paymentRefund_payment: true },
        },
      },
    });
    const net = invoice.payment_invoice.reduce(
      (s, p) =>
        s
          .plus(p.amount)
          .minus(
            p.paymentRefund_payment.reduce(
              (r, x) => r.plus(x.amount),
              new Prisma.Decimal(0),
            ),
          ),
      new Prisma.Decimal(0),
    );
    const status = net.gte(invoice.total)
      ? "PAID"
      : net.gt(0)
        ? "PARTIALLY_PAID"
        : invoice.dueAt && invoice.dueAt < new Date()
          ? "OVERDUE"
          : "ISSUED";
    if (invoice.status === "VOID") fail("VOID_INVOICE_RECONCILIATION");
    await tx.invoice.update({
      where: { id, revision: invoice.revision },
      data: { status, revision: { increment: 1 } },
    });
  }
}
