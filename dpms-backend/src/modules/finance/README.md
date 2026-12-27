# Finance

**Purpose:** Own explicit fee versions, immutable issued invoices, idempotent payment reservations, verified provider events, refunds and receipts.

**Files:** payment-gateway.ts defines exact-money/event schemas and the reviewed adapter boundary; its default runtime deliberately has no gateway. finance-service.ts implements MFA/scoped reads, schedules, invoice issue/void, reservations/checkouts, lookup/webhooks, deduplication, refund bounds and net settlement. finance-routes.ts mounts protected APIs and bounded raw webhook parsing before JSON.

**Workflow/models:** FeeSchedule → Invoice/InvoiceItem → Payment/PaymentAttempt → PaymentProviderEvent, PaymentRefund and Receipt. Published fee/issued terms and ledger evidence are retained. Original idempotency keys survive uncertain checkout; verified event IDs and refund references prevent duplicate money/receipts. New schedule invoices and production certificate eligibility require matched success evidence and net refunds.

**Owner selection:** Live payments stay disabled until provider and approved fees are confirmed. No tariff/currency/provider credentials were invented or seeded. The concrete fixture adapter is only in tests, not the application. Future implementation must use the selected provider's official verification/idempotency semantics; an allowlist name alone is insufficient.

**Portals/example:** DPA finance screens create an invoice from a confirmed published schedule for the selected application. Organization finance users read/pay through their actual membership permission. GET /api/finance/capabilities reports current unavailability. Exact bodies are in [Stage 8 guide](../../../docs/finance-notifications-public.md).

**Checks:** bun run test:support:integration uses an owned temporary PostgreSQL/private outbox. bun scripts/verify-support-setup.ts reads main state without secrets. [Validation](../../../docs/stage-8-validation.md) records results and selected limits.

**Modification/future:** Preserve decimals as strings, server totals/actor IDs, independent MFA authority, immutable events/receipts and transaction/revision/idempotency guards. Never add client paid/refund flags or silently release an uncertain reservation. Refunds do not automatically revoke legal certificates; policy and provider setup remain explicit future work.

