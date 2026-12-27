import { Prisma } from "../../generated/prisma/client";
import type { Db } from "../../lib/workflows";
import { AccessError } from "../access/access-service";

export async function renewalParent(
  db: Db,
  id: string,
  organizationId?: string,
) {
  const parent = await db.certificate.findUnique({
    where: { id },
    include: { organization: { select: { status: true, archivedAt: true } } },
  });
  if (!parent || (organizationId && parent.organizationId !== organizationId))
    throw new AccessError(404, "NOT_FOUND");
  if (
    parent.status !== "ACTIVE" ||
    parent.supersededById ||
    parent.organization.archivedAt ||
    parent.organization.status !== "REGISTERED"
  )
    throw new AccessError(409, "CERTIFICATE_NOT_RENEWABLE");
  return parent;
}
/** Checks actual ledger evidence, not client booleans. Does not create invoices/payments. */
export async function feeSettlement(
  db: Db,
  applicationId: string,
  providers: readonly string[] | null = null,
  now = new Date(),
) {
  const invoices = await db.invoice.findMany({
    where: { applicationId, status: { not: "VOID" } },
    include: {
      invoiceItem_invoice: true,
      payment_invoice: {
        include: {
          paymentAttempt_payment: { orderBy: { attemptedAt: "desc" } },
          receipt_payment: true,
          paymentRefund_payment: true,
          paymentProviderEvent_payment: true,
        },
      },
    },
  });
  const blockers: string[] = [];
  if (!invoices.length) blockers.push("REQUIRED_INVOICE_MISSING");
  if (providers && providers.length === 0)
    blockers.push("PAYMENT_PROVIDER_CONFIGURATION_REQUIRED");
  const summary = invoices.map((invoice) => {
    let settled = new Prisma.Decimal(0);
    for (const payment of invoice.payment_invoice) {
      const latest = payment.paymentAttempt_payment[0];
      const attempt =
        latest?.status === "SUCCEEDED" &&
        latest.attemptedAt <= now &&
        !!latest.providerReference?.trim() &&
        !!latest.provider.trim() &&
        (!providers || providers.includes(latest.provider));
      const verified = payment.paymentProviderEvent_payment.some(
        (event) =>
          event.eventType === "PAYMENT" &&
          event.status === "SUCCEEDED" &&
          event.provider === latest?.provider &&
          event.providerReference === latest?.providerReference &&
          event.currency === payment.currency &&
          event.amount.equals(payment.amount) &&
          event.occurredAt <= now,
      );
      if (
        payment.status === "SUCCEEDED" &&
        payment.paidAt &&
        payment.paidAt <= now &&
        payment.receipt_payment &&
        payment.receipt_payment.issuedAt <= now &&
        attempt &&
        ((providers === null && !invoice.feeScheduleId) || verified) &&
        payment.currency === invoice.currency
      )
        settled = settled.plus(
          payment.amount.minus(
            payment.paymentRefund_payment.reduce(
              (sum, refund) => sum.plus(refund.amount),
              new Prisma.Decimal(0),
            ),
          ),
        );
    }
    const lines = invoice.invoiceItem_invoice.reduce(
      (sum, item) => sum.plus(item.amount),
      new Prisma.Decimal(0),
    );
    if (
      invoice.status !== "PAID" ||
      !invoice.issuedAt ||
      invoice.issuedAt > now ||
      invoice.total.lte(0) ||
      !invoice.invoiceItem_invoice.length ||
      !lines.equals(invoice.subtotal) ||
      settled.lt(invoice.total)
    )
      blockers.push("INVOICE_NOT_SETTLED");
    return {
      id: invoice.id,
      reference: invoice.reference,
      currency: invoice.currency,
      total: invoice.total.toFixed(2),
      settledAmount: settled.toFixed(2),
      status: invoice.status,
    };
  });
  return {
    settled: blockers.length === 0,
    blockers: [...new Set(blockers)],
    invoices: summary,
  };
}
