# Stage 4 implementation and validation

## Delivered

Real organization setup/profile/contact APIs, scoped memberships and pending joins, email-bound invitations, registration drafts/full validation, private uploads/downloads/rescan, immutable submitted versions, reviewer assignment, information requests/multiple replies, resubmission, approval/return/rejection and reviewed profile amendments.

The frontend/original designs and earlier uncommitted backend work were preserved. The shared session/origin boundary was extracted for reuse; Stage 3 auth/access contracts still pass their regression test. No certificate, invoice or later business module was created by this stage.

## Actual local migration and data

Target: **PostgreSQL 19.0, localhost:5433, database dpms_db, schema public**.

Migration `20261226000300_registration_workflows` applied successfully. Prisma reports all **three migrations applied and database up to date**. It adds draft/revision/baseRevision/document-context fields and custom uniqueness/immutable evidence guards without replacing the initial migration or dropping tables.

Read-only verification found:

| Item | Observed |
|---|---|
| Prisma model tables | 56, plus `_prisma_migrations` |
| Foreign keys | 122 |
| CHECK constraints | 20 |
| Protection triggers | 17 |
| Stage 4 added columns | 7 |
| Users / organizations / applications / documents | **0 / 0 / 0 / 0** |
| Existing access configuration | 8 roles, 25 permissions, 80 grants |
| Current local scan mode | development; uploaded files will be labeled LOCAL_UNSCANNED |

No user/business seed ran, no local support files/test fixtures were inserted into dpms_db and no other PostgreSQL server was changed. Tests use their own newly named databases/private temporary files and remove only those resources. Main database inspection counts include existing access definitions/audit initialization, not new Stage 4 business records.

## Commands executed

From the backend directory:

```powershell
bun scripts/build-schema.ts
bun scripts/build-mapping.ts
bun run db:validate
bun run db:generate
bun run typecheck
bun test
bun run test:auth:integration
bun run test:workflows:integration
bun run db:deploy
bunx prisma migrate status
bun scripts/inspect-database.ts --verify
bun scripts/verify-auth-setup.ts
bun scripts/verify-workflows-setup.ts
```

Stage 4 TypeScript files were formatted with `bunx prettier --write`. No new runtime package was needed: private storage, digests and ClamAV framing use standard runtime libraries; invitations reuse the configured mail adapter.

Final outcomes:

- Prisma schema validation and client generation passed: **56 models, 21 enums**.
- TypeScript checking passed for runtime code, scripts, seed and tests.
- Default suite: **9 passed, 2 intentionally skipped explicit integration tests, 0 failures; 80 assertions**.
- Stage 3 real PostgreSQL HTTP regression: **1 passed, 0 failures; 87 assertions**.
- Stage 4 real PostgreSQL HTTP workflow integration: **1 passed, 0 failures; 132 assertions**.
- Configured local smoke: health/auth liveness 200, anonymous `/api/me` 401; working schema/configuration remained intact.
- Documentation/repository: 123 relative Markdown links resolve; backend-scoped whitespace checks pass. The frontend diff is empty. Credentials, local uploads/mail, dependencies and generated client remain Git-ignored.

## What was exercised

Verified-account setup; duplicate registration number handling; private organization access; pending join approval; invitation email matching/single use/expiry/revocation and failed-delivery cleanup; scoped contacts and role restrictions; incomplete draft save versus submission rejection; unsafe/mismatched uploads, scanner failure/infection rejection, private download bytes/headers and storage-key redaction.

The workflow test then exercised complete submission, assigned independent review, additional-information requests, multiple retained replies/evidence, versioned resubmission, immutable earlier snapshots, complete-document approval, returned/rejected applications, fresh references after rejection, registered profile amendment approval and stale/repeated decision rejection. It verified a concurrent draft write produces one success/one 409 and that no certificate/invoice is issued by registration approval.

Direct database checks reject moving another application's document into a submission, rewriting document metadata, editing an old submitted version or changing a decided amendment. Affiliated staff cannot decide their organization's amendment. Audit metadata does not contain fixture passwords or raw invitation tokens. SQL migrations execute against PGlite as well as the temporary PostgreSQL 19 database.

The actual local development scan path is covered: uploads remain LOCAL_UNSCANNED, approval without acknowledgement is rejected, and explicit acknowledgement permits only the test/development policy path. Production configuration rejects development mode. The ClamAV INSTREAM fixture checks frame lengths, clean/infected/error responses and fail-closed behavior.

## Issues resolved

- Initial TypeScript checks identified a socket data union, a required Organization/User name/ID shape and Buffer BodyInit type in test fixtures. These were corrected before final validation.
- A stricter transaction metadata type initially used Prisma's checked update shape, which excludes scalar foreign-key IDs; it now uses a narrow pick of the generated FK-capable update type. Caller-controlled fields are still not accepted by transition helpers.
- Review tightened PostgreSQL null checks, immutable file/attachment/amendment guards, reviewer conflicts, scan acknowledgement and transaction rechecks around network scanning.
- Existing auth regression tests passed after moving shared session/origin middleware. Expected auth rejection logs in those tests are not test failures.

## Remaining environment/policy work

No real ClamAV daemon/signature database was installed or contacted. The adapter/protocol and policy are tested, but real malware detection is **not** claimed. Local files are explicitly unscanned; production must provision a private current clamd service and use scan mode clamav. Production object-storage/backups, external SMTP delivery, file retention/limits and final regulatory/consent/deadline policy need configuration/confirmation.

The frontend still uses mock services until Stage 9; use the documented API/PowerShell workflow now. Register your chosen real user accounts through Stage 3 auth; none were created automatically. An independent MFA-verified staff reviewer is required, so an organization's own account cannot approve itself.

Next is **Stage 5: certificate eligibility, issuance, renewals and public verification**. Exact Stage 4 contracts/examples are in [organizations-registration.md](organizations-registration.md); each new implemented module and the middleware/migration folders have their own README.
