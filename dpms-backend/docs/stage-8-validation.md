# Stage 8 validation

Stage 8 is implemented for the owner's selected local setup: **payments disabled until provider/fees are confirmed**, **private workflow outbox**, **SMTP support ready**, **SMS disabled**. Read [API guide](finance-notifications-public.md) and [remaining stages](remaining-stages.md).

## Database checkpoint

Migration 20261226000800_finance_notifications_public was applied successfully to PostgreSQL **19.0**, **localhost:5433**, **dpms_db**, public schema. All **eight migrations are up to date**. No existing database was reset/dropped and no earlier migration was rewritten.

Live verification, repeated after the interruption, found **62 model tables / 21 enums**, plus the migration table, **146 foreign keys**, **48 CHECK constraints** and **48 protection triggers**.

Users, organizations, fee schedules, invoices, payments, provider events, refunds, receipts, notifications, deliveries/attempts, news, policies, enquiries and replies all remain **zero** in the configured main database. Existing access configuration remains **8 roles, 25 permissions and 80 grants**. No real tariff, charge, message, account or business fixture was created. The other PostgreSQL server was not changed.

## Verification results

| Check | Result |
|---|---|
| TypeScript | Passed, including after interruption |
| Prisma schema/client | Validated/generated |
| Default suite | 20 passed, 6 opt-in integration suites skipped, 0 failed; 178 assertions |
| Authentication integration | Passed; 87 assertions |
| Registration integration | Passed; 132 assertions |
| Certificate integration | Passed; 120 assertions |
| Complaint integration | Passed; 148 assertions |
| Compliance/breach integration | Passed; 172 assertions |
| Stage 8 integration | Passed; 191 assertions |
| Migration deployment/status | Eight applied, up to date |
| Read-only support setup inspection | Passed; counts/settings above |
| Notification processor dry run | Zero ready deliveries; nothing queued/sent |

All HTTP integration fixtures use their own uniquely named temporary local PostgreSQL 19 databases and owned temporary file roots. They apply every committed migration and remove only fixtures they created. Main dpms_db receives no test records. Stage 8 uses a fixture gateway and private filesystem outbox, never a real payment or delivery provider.

Coverage includes explicit fee versions, immutable invoice terms, disabled capabilities, checkout timeout reservation/idempotent retry, failed/retried payments, verified event matching, duplicate events/refund references, partial/full refunds, original receipt retention, net certificate fee eligibility and real certificate issuance through the fixture ledger. Refunds do not silently revoke an issued certificate.

Delivery checks cover opt-in/read ownership, current membership visibility, private generic notices, contact replies, transport retries, opt-out suppression, expired leases, recovery, the five-attempt limit and immutable completed history. Publication/contact/report checks cover draft/archive visibility, minimal directory fields, identity injection, trusted origins/rate limits, assigned staff, retained replies, permission-scoped dashboards, registry/workload/finance exports, CSV cells and audit metadata exclusions.

Expected rejected HTTP responses and Better Auth error logs are deliberate negative cases. Some provider/certificate tests emit a pg client-query deprecation notice; all suites complete successfully. Review Prisma adapter/pg compatibility before a future pg 9 upgrade.

## Repeat commands

From dpms-backend:

```powershell
bun run typecheck
bun run db:validate
bun test
bun run test:auth:integration
bun run test:workflows:integration
bun run test:certificates:integration
bun run test:complaints:integration
bun run test:regulatory:integration
bun run test:support:integration
bun scripts/verify-support-setup.ts
bunx prisma migrate status
bun run notifications:process
```

The final command is read-only by default. --run was not executed against the main database; actual outbox writing was tested only in isolated fixtures.

## Boundaries and next work

The production/local runtime has **no concrete payment gateway**. A chosen provider's reviewed adapter, credentials, approved tariffs/currencies and certificate-provider allowlist are still required. Adapter authentication is a contract tested with fixtures, not a claimed integration with an unnamed provider. There is no client-side paid flag or configuration shortcut to enable real settlement.

Private outbox SENT means a local file; it does not mean a real email arrived. SMTP is prepared, SMS remains unconfigured, and continuous delivery scheduling/production infrastructure still need deployment setup. Official certificate signing, real ClamAV/production storage and confirmed legal/retention policies remain separate setup.

No frontend integration edits were made for Stage 8; unrelated frontend workspace changes were preserved. Next is **Stage 9: connect all four frontend portals**, honoring disabled payment/SMS capabilities. Stages 10–11 cover end-to-end acceptance and deployment/operations.

