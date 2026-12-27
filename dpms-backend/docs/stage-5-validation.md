# Stage 5 validation

Stage 5 implements certificate eligibility, fee holds, issuance, direct private details, public verification, lifecycle decisions and renewal drafts. See [API guide](certificates.md) and [module guide](../src/modules/certificates/README.md).

## Database result

All five committed migrations are applied on PostgreSQL 19 at localhost:5433, database dpms_db. The two new migrations add SUPERSEDED first, then certificate identity snapshots, revisions, replacement links and database guards. Inspection found 56 model tables plus the migration table, 124 foreign keys, 23 CHECK constraints and 18 protection triggers.

The configured database still has zero users, organizations, registration applications, certificates, invoices and payments. Existing access bootstrap remains 8 roles, 25 permissions and 80 grants. No business seed or real certificate issuance was performed. The other PostgreSQL server and frontend were unchanged.

## Checks performed

| Check | Result |
|---|---|
| TypeScript | Passed |
| Prisma schema validation and client generation | Passed |
| Default Bun suite | 11 passed, 3 explicit integration suites skipped, 0 failed; 88 assertions |
| Authentication integration | 1 passed; 87 assertions |
| Organization/registration integration | 1 passed; 132 assertions |
| Certificate integration | 1 passed; 120 assertions |
| Migration deployment and status | Five applied, up to date |
| Read-only certificate setup verification | Four columns, enum and live counts verified |

Integration runners create uniquely named temporary local databases, apply committed migrations and remove only their own fixtures. The certificate suite uses fictional ledger evidence exclusively in its temporary database. Expected rejected HTTP requests are assertions, not successful issuance.

Coverage includes incomplete approval/documents, missing private objects, scan policy, PAID invoice flags without evidence, partial/failed/refunded payments, exact decimal settlement, provider restrictions, independent MFA staff, immutable snapshots/dates, concurrent issuance and replay, private authorization, minimal public fields, case-insensitive lookup, wildcard rejection, rate limits, expiry, revision conflicts, terminal revocation, renewal decisions preserving the old certificate, new fees, extended expiry and atomic supersession.

## Repeat checks

Run from the backend directory with the intended local DATABASE_URL:

```powershell
bun run typecheck
bun run db:validate
bun test
bun run test:auth:integration
bun run test:workflows:integration
bun run test:certificates:integration
bun scripts/verify-certificates-setup.ts
bunx prisma migrate status
```

## Boundaries and next stage

No payment gateway, verified provider webhook/reconciliation, legal tariff or official signed certificate PDF is configured. Stage 8 must provide trustworthy ledger creation; production issuance fails closed without CERTIFICATE_PAYMENT_PROVIDERS. Test fixtures do not enable payment bypasses. Official signing requires confirmed policy and signing credentials. Existing development uploads remain explicitly LOCAL_UNSCANNED; production requires actual ClamAV and production storage configuration.

Public verification uses a process-local bounded limiter; deployments with multiple workers need a shared limiter and explicit trusted-proxy policy. Renewal reuses Stage 4 submission/review and requires fresh evidence and settled fees. Expiry is computed; suspension end dates do not automatically reinstate.

Next is **Stage 6: citizen complaints and investigations**. See [remaining stages](remaining-stages.md).

