# Stage 6 validation

Citizen complaint intake and investigation workflows are implemented and migrated. Read [API/workflow guide](complaints.md), [module README](../src/modules/complaints/README.md) and [remaining stages](remaining-stages.md).

## Local database

Migration 20261226000600_complaint_workflows applied successfully to PostgreSQL **19.0**, **localhost:5433**, **dpms_db**, public schema. Prisma reports all **six migrations up to date**. No reset/drop of existing databases was performed; the other PostgreSQL server was not changed.

The schema remains **56 model tables / 21 enums**, plus the migration table, with **125 foreign keys, 27 CHECK constraints and 21 protection triggers**. Stage 6 adds seven Complaint columns, ComplaintResponse.source and Document.complaintId/index/FK. Existing applied migrations were preserved.

Read-only verification found:

| Record | Main database count |
|---|---:|
| Users | 0 |
| Organizations | 0 |
| Complaints | 0 |
| Complaint responses | 0 |
| Investigation notes | 0 |
| Complaint decisions | 0 |
| Complaint documents | 0 |
| Certificates | 0 |
| Invoices | 0 |
| Payments | 0 |
| Complaint categories | 7 |

The seven categories are configuration copied from the current frontend choices; they are not demo complaints. Existing access bootstrap remains unchanged. No real citizen, respondent, filing, investigation or enforcement action was created.

## Checks

| Check | Result |
|---|---|
| TypeScript | Passed |
| Prisma schema validation/client generation | Passed |
| Default Bun suite | 13 passed, 4 opt-in integration suites skipped, 0 failed; 108 assertions |
| Stage 4 PostgreSQL HTTP regression | Passed; 132 assertions |
| Stage 5 PostgreSQL HTTP regression | Passed; 120 assertions |
| Stage 6 PostgreSQL HTTP integration | Passed; 148 assertions |
| Migration deployment/status | Six applied, up to date |
| Read-only complaint setup verification | Passed; schema/server/counts above |

The complaint suite authenticates real fixture users and enrolls/verifies staff MFA through supported HTTP endpoints. It creates its own uniquely named temporary local PostgreSQL 19 database, applies every committed migration, uses its own private file root and removes only fixtures it created. The configured main database receives no test cases. There is no fallback to hosted/external databases.

Coverage includes category configuration, partial unconfirmed drafts versus complete submission, representative/contact/other/date conditions, strict fields, stale/concurrent revisions, optional/cross-case evidence, invalid files, scan status, missing/corrupted bytes, draft privacy, own-case tracking, staff queues and assignment, current-session MFA, assigned officer restrictions, conflicts of interest, private notes and SQL append-only guards.

It also covers explicit consent-gated disclosure, refused sharing with a known respondent, unknown respondents, exact organization DTO exclusions, targeted requests and separate replies, recipient enforcement, multiple outstanding requests, cancellation, decision blocking, hidden resolved outcomes before communication, rejection reasons visible only to staff/complainant, final closure, terminal states and cross-organization isolation.

Expected 400/401/403/404/409/415/503 responses in the suite are deliberate rejected scenarios. The first upload check identified the storage adapter's registration-only namespace; the adapter now permits the equally constrained complaint namespace. Final integration/regression runs pass.

## Commands

Run from dpms-backend with the intended local DATABASE_URL:

```powershell
bun run typecheck
bun run db:validate
bun test
bun run test:workflows:integration
bun run test:certificates:integration
bun run test:complaints:integration
bun scripts/verify-complaints-setup.ts
bunx prisma migrate status
```

The Stage 3 real authentication suite remains separately available as bun run test:auth:integration; it was not rerun for this stage. Real staff authentication/MFA is also exercised by the Stage 6 suite.

## Operational boundaries

The frontend is unchanged and continues using mocks until Stage 9. No real ClamAV daemon, production storage, external complaint mail/SMS delivery, retention schedule, appeal process or post-submission respondent relinking is configured. Development files are explicitly LOCAL_UNSCANNED; production requires the existing fail-closed ClamAV setup. In-app notification records are created, with external delivery/read/preferences work in Stage 8.

Typed signature and validation rules are implementation policy, not an official cryptographic signature or legal filing-policy determination. Refusal to share cannot be overridden by staff. There is no unauthenticated complaint tracking endpoint.

Stages remaining: **7 compliance/data breaches**, **8 finance/notifications/supporting APIs**, **9 frontend integration**, **10 end-to-end acceptance**, **11 deployment/operations**.

