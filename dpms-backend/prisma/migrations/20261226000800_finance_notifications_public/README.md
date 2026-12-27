# Stage 8 finance, notifications and public APIs

**Purpose:** Add approved fee versions, verified settlement/refund evidence, retained contact replies and delivery-attempt history while preserving existing workflows.

**Files:** migration.sql is additive and transactional. Five new models: FeeSchedule, PaymentProviderEvent, PaymentRefund, ContactEnquiryReply and DeliveryAttempt. Existing tables gain revisions, invoice schedule link, checkout metadata, notification organization/external scope, and delivery target/lease/retry fields.

**Integrity:** Partial uniqueness limits active application invoices/payments; event/refund/delivery keys deduplicate work. New checks/guards preserve fee/invoice/payment/publication/contact/recipient/delivery identity and final history. Refund inserts require matching event/payment/amount/reference and bounded remaining funds. Receipt/event/refund/reply/notification history is retained.

**Applied result:** PostgreSQL 19 localhost:5433, dpms_db; all eight migrations up to date. Totals are 62 model tables, 146 FKs, 48 CHECKs and 48 protection triggers. No business rows, fees, payments or messages were seeded. Real payments/SMS stay disabled; private outbox was selected by the owner.

**Legacy/deployment:** New external notification eligibility defaults false. Recipient becomes nullable only to support the alternative contact-reply target, with an exact-one-target check. Existing duplicate legacy per-channel deliveries/active invoices or unsupported delivery channels require explicit operator review before deployment; the transaction does not discard historical rows to force uniqueness. No such rows existed locally.

**Use/future:** bun run db:deploy, bun scripts/verify-support-setup.ts and bunx prisma migrate status. Default bun run notifications:process is read-only. See [API guide](../../../docs/finance-notifications-public.md) and [validation](../../../docs/stage-8-validation.md). Do not rewrite applied SQL; provider/tariff and production transport configuration remain explicitly pending.

