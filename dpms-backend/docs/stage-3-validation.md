# Stage 3 implementation and validation

## Result

Backend email/password authentication, email verification/recovery, sessions, TOTP/backup-code MFA and server permissions are implemented. The selected delivery method is the private local file outbox; SMTP support is ready for future provider configuration. Frontend mock services and original designs were preserved. No later business CRUD module or frontend integration was added.

## Actual local PostgreSQL changes

Target: **PostgreSQL 19.0, localhost:5433, database dpms_db, public schema**.

- Applied `20261226000200_session_mfa_proof`, adding only nullable `Session.mfaVerifiedAt`.
- Preserved the applied initial migration, all 56 models and existing constraints/history triggers.
- Ran access bootstrap: **8 roles, 25 permissions, 80 RolePermission grants** and an initialization audit row.
- Verified **zero User records**; no business demo seed or first administrator account was created.
- Selected `MAIL_TRANSPORT=outbox` in the ignored `.env`, preserving its database credentials and auth secret. Template/configuration docs now describe SMTP/outbox settings.

Prisma reports both migrations applied and the database up to date. No existing database was reset/dropped. The other PostgreSQL server was not changed. Integration tests create and remove only their own newly generated temporary test database, never dpms_db.

## Commands and outcomes

From `dpms-backend`:

```powershell
bun add nodemailer
bun add -d @types/nodemailer
bun scripts/build-schema.ts
bun scripts/build-access-docs.ts
bun run db:validate
bun run db:generate
bun run db:deploy
bun run access:bootstrap
bunx prisma migrate status
bun run typecheck
bun test
bun run test:auth:integration
bun scripts/verify-auth-setup.ts
```

| Check | Observed result |
|---|---|
| Prisma validation | Passed on 7.10.1. |
| Generated client | Passed; schema remains 56 models and 21 enums. |
| Stage 3 migration | Applied successfully on PostgreSQL 19 / localhost:5433. |
| Migration status | Both migrations applied; database up to date. |
| TypeScript | Passed for application, seed, scripts and tests. |
| Default tests | **7 passed, 1 intentionally skipped integration test, 0 failures; 66 assertions**. |
| Explicit real PostgreSQL integration | **1 passed, 0 failures; 87 assertions**. |
| Configured local HTTP smoke | `/health` 200; `/api/auth/ok` 200; anonymous `/api/me` 401. |
| Local configuration counts | 0 users, 8 roles, 25 permissions, 80 grants; session MFA column exists. |
| Documentation/repository checks | 92 local Markdown links resolve; `git diff --check` reports no whitespace errors; frontend diff is empty. `.env`, `.local/`, generated client and dependencies are ignored. |

Formatting used `bunx prettier --write` on implemented/new Stage 3 TypeScript files. Generator changes were reviewed and the model reference regenerated. No secret values were printed. Credentials/outbox/generated client/dependencies remain ignored by Git.

## What the integration test verifies

The explicit runner uses the local PostgreSQL 19 credentials only to create a fresh `dpms_auth_test_<random UUID>` database. It applies every migration there, creates fictional fixtures and closes/removes only that test database afterward.

- Signup creates pending/unverified accounts and assigns Citizen only; credential hashes differ from readable passwords.
- Privileged signup/profile fields are rejected, and verification activates only the pending account.
- Login normalizes email, issues HttpOnly cookies and requires verified email/account state.
- Citizen sessions cannot access role administration. ACTIVE organization memberships authorize only their own organization, and suspended membership loses access.
- Citizen complaint ownership helper permits the owner and returns 404 for another citizen.
- Staff are blocked until TOTP enrollment is verified, and older password-only sessions remain blocked after enrollment elsewhere.
- Older sessions cannot retrieve the authenticator URI, regenerate backup codes or replace the MFA factor after enrollment.
- Staff cannot disable MFA while a staff role is assigned. First-factor login alone is not a completed login.
- Invalid factor codes are rejected; backup-code login succeeds, stores current-session proof and consumes the recovery code. Reuse is rejected, and backup codes are protected at rest.
- Foreign browser origins are rejected by native auth and DPMS write routes.
- Role assignment/revocation, bounded permission editing, self-privilege-change rejection, organization-role scope rejection and account locking execute through real authorized HTTP calls.
- Account lock revokes sessions and prevents login. Unlock does not bypass email verification.
- Password reset identifiers are hashed in the database; reset changes credentials, revokes sessions and rejects reused/expired tokens. Unknown-address recovery is acknowledged without generating mail.
- Expired sessions are rejected and audit metadata excludes passwords/reset tokens.
- Default HTTP auth throttling returns 429 with the installed `X-Retry-After` header despite spoofed IP headers. Functional tests disable transport limits only inside their isolated injected test instance, not through a runtime environment flag.

The default suite separately tests production config guards, non-leaking validation errors, local outbox delivery, MFA permission decisions, installed Better Auth core/plugin field coverage, HTTP foundation and SQL migration/integrity rules in PGlite.

## Issues found and resolved

- An initial patch attempted to delete/add the same file in one operation; the patch was rejected before writing and was reapplied correctly.
- The first type check identified a module marker, overly narrow generic test auth type and ES2022-incompatible `findLast`; these were corrected. Final TypeScript checks pass.
- The initial limiter assertion expected the standard `Retry-After` header; installed Better Auth 1.7.32 emits `X-Retry-After`. The assertion/documentation now use the observed installed contract. The limiter itself already returned 429.
- Review identified that per-user MFA enabled state alone was insufficient for older sessions. A session-level proof migration and regression checks now enforce this boundary.
- Review also added current-session proof checks on sensitive native factor/password/session-management routes for enrolled accounts, preventing an older password-only session from changing the factor to bypass MFA.
- Tests intentionally exercise rejected requests. Expected Better Auth error/warning lines for those rejections are not failing test results; submitted credentials/link contents are not logged.

## Remaining owner/environment steps

Register and verify your chosen real local account, then use `bun run access:initial-admin --email your-verified-email@example.test` once and complete TOTP enrollment. The command is implemented but was not run against a real user during this task because no user account was supplied/created. First-admin behavior is bounded to local development and cannot bypass verification. The API's role assignment/MFA behavior is integration-tested; owner-specific onboarding remains intentional.

External SMTP delivery is not configured or tested. Phone/SMS verification is deferred, and frontend auth screens still use mock services until Stage 9. Confirm the documented role matrix, deadlines and production security/operational policy with DPA before release. Production proxy trust and shared rate-limit storage for multiple processes remain deployment work; current counters are in-memory for the local single-process server.

The next development stage is **Stage 4: organization setup, memberships/invitations, registration drafts/submission, documents, review and approvals**. See [authentication.md](authentication.md), [access-policy.md](access-policy.md) and [remaining-stages.md](remaining-stages.md).
