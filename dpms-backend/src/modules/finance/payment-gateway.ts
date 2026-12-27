import { z } from "zod";
import { AccessError } from "../access/access-service";
export const money = z
  .string()
  .regex(/^(?:0|[1-9][0-9]{0,15})(?:\.[0-9]{1,2})?$/);
export const providerEvent = z
  .object({
    eventId: z.string().min(1).max(200),
    paymentId: z.uuid(),
    providerReference: z.string().min(1).max(200),
    eventType: z.enum(["PAYMENT", "REFUND"]),
    status: z.enum(["PROCESSING", "SUCCEEDED", "FAILED", "REFUNDED"]),
    amount: money,
    currency: z.string().regex(/^[A-Z]{3}$/),
    occurredAt: z.iso.datetime(),
    refundReference: z.string().min(1).max(200).optional(),
  })
  .strict()
  .superRefine((v, c) => {
    if (
      v.eventType === "REFUND"
        ? v.status !== "REFUNDED" || !v.refundReference
        : v.status === "REFUNDED" || !!v.refundReference
    )
      c.addIssue({
        code: "custom",
        path: ["eventType"],
        message: "Invalid provider event semantics",
      });
  });
export type ProviderEvent = z.infer<typeof providerEvent>;
/** Only a reviewed server adapter may implement these methods. Browser payloads are never trusted events. */
export interface PaymentGateway {
  name: string;
  checkoutOrigins: readonly string[];
  currencies: readonly string[];
  checkout(input: {
    paymentId: string;
    idempotencyKey: string;
    amount: string;
    currency: string;
    returnUrl: string;
  }): Promise<{ providerReference: string; checkoutUrl: string }>;
  lookup(input: {
    paymentId: string;
    providerReference: string | null;
    idempotencyKey: string;
  }): Promise<unknown>;
  authenticateWebhook(
    raw: Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<unknown>;
}
export type FinanceRuntime = { gateway?: PaymentGateway; returnOrigin: string };
export function financeRuntime(): FinanceRuntime {
  // Deliberately disabled by the owner until provider and approved fees are confirmed.
  return { returnOrigin: process.env.FRONTEND_URL ?? "http://localhost:3000" };
}
export function configuredGateway(runtime: FinanceRuntime) {
  if (!runtime.gateway) throw new AccessError(503, "PAYMENTS_NOT_CONFIGURED");
  return runtime.gateway;
}
