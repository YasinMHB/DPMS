import { test, expect } from "bun:test";
import {
  money,
  providerEvent,
  financeRuntime,
  configuredGateway,
} from "../src/modules/finance/payment-gateway";
import { csvCell } from "../src/modules/reporting/report-service";
import { contactInput } from "../src/modules/contact/contact-service";
test("money and normalized provider events require explicit exact values and refund identity", () => {
  for (const v of ["0.10", "9999999999999999.99", "1"])
    expect(money.safeParse(v).success).toBe(true);
  for (const v of [0.1, "1.001", "1e3", "-1", "NaN", "10000000000000000"])
    expect(money.safeParse(v).success).toBe(false);
  const base = {
    eventId: "fixture-event",
    paymentId: "d8000000-0000-4000-8000-000000000001",
    providerReference: "fixture-ref",
    eventType: "PAYMENT",
    status: "SUCCEEDED",
    amount: "0.30",
    currency: "USD",
    occurredAt: "2026-01-01T00:00:00Z",
  };
  expect(providerEvent.safeParse(base).success).toBe(true);
  expect(
    providerEvent.safeParse({
      ...base,
      eventType: "REFUND",
      status: "REFUNDED",
    }).success,
  ).toBe(false);
  expect(
    providerEvent.safeParse({
      ...base,
      eventType: "REFUND",
      status: "REFUNDED",
      refundReference: "refund-1",
    }).success,
  ).toBe(true);
  expect(providerEvent.safeParse({ ...base, status: "REFUNDED" }).success).toBe(
    false,
  );
  expect(
    providerEvent.safeParse({ ...base, cardNumber: "never accepted" }).success,
  ).toBe(false);
  expect(financeRuntime().gateway).toBeUndefined();
  expect(() => configuredGateway(financeRuntime())).toThrow(
    "PAYMENTS_NOT_CONFIGURED",
  );
});
test("CSV uses quoted cells and neutralizes spreadsheet formulas", () => {
  expect(csvCell('Quoted "value", next')).toBe('"Quoted ""value"", next"');
  for (const value of [
    "=1+1",
    "+SUM(A1)",
    "-2+3",
    "@formula",
    "\t=cmd",
    "  =SUM(A1)",
    "\nunsafe",
  ])
    expect(csvCell(value).startsWith("\"'")).toBe(true);
  expect(csvCell(null)).toBe('""');
  expect(csvCell("INV-2026-0001")).toBe('"INV-2026-0001"');
});
test("public contact validates bounded identity, plain message and honeypot", () => {
  const body = {
    name: "Example Guest",
    email: "guest@example.test",
    subject: "Support enquiry",
    message: "A fictional support enquiry for validation.",
  };
  expect(contactInput.safeParse(body).success).toBe(true);
  for (const patch of [
    { website: "spam" },
    { email: "invalid" },
    { message: "short" },
    { submittedById: "injected" },
    { status: "CLOSED" },
  ])
    expect(contactInput.safeParse({ ...body, ...patch }).success).toBe(false);
});
