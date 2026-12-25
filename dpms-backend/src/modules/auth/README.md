# Authentication

**Purpose:** Implement real Better Auth email/password, verification, recovery, sessions and MFA for the four portals. Frontend service replacement is Stage 9.

**Files:**

- `auth-options.ts`: adapter settings, trusted origin/cookies, session lifetime, verification/reset delivery callbacks, field restrictions, account-state hooks, audit hooks, TOTP/backup-code plugin and HTTP rate policy.
- `auth.ts`: dependency-injectable auth factory for tests and one lazy runtime auth instance sharing the Prisma client.
- `auth-mail.ts`: selected local file outbox and prepared TLS SMTP adapter. No reset/verification links are printed or served over HTTP. Tests can inject a temporary outbox directory or in-memory sender.

**Workflow:** Signup validates input, creates a pending unverified user and a supported credential hash, then assigns only Citizen and writes verification mail. The signed link verifies email and activates only a pending account. Login requires a valid password and active verified account. Enrolled users receive a second-factor challenge before a session is established. Session creation after successful TOTP/backup verification records `mfaVerifiedAt`. Password reset consumes a protected expiring token and revokes sessions. Signout expires the cookie and revokes the session.

**Database relationships:** User → Account/Session/TwoFactor; Verification holds expiring plugin-owned material with hashed identifiers. Session's nullable MFA timestamp is server-controlled. Role/Permission/UserRole and OrganizationMembership are enforced by the separate [access module](../access/README.md). AuditLog stores selected event names/IDs only, not passwords, tokens, TOTP secrets or reset links. We do not enable duplicate Better Auth organization/admin role models.

**Frontend:** Citizen registration/login/recovery, organization login/security and DPA staff MFA will use these APIs. Today's mock passwords/sessionStorage/demo codes remain isolated from real auth. Backend signup does not accept staff role, organization membership or verification flags from the client. New organization users begin as base accounts; membership comes through Stage 4.

**Examples/use:** Run `bun run dev`, register via POST `/api/auth/sign-up/email`, open the generated `.local/mail/*.json` locally, visit the verification link, then sign in with a cookie-preserving client. An authenticated `/api/me` reports the user's safe profile and current access. See [the complete guide](../../../docs/authentication.md) for PowerShell, all endpoints and first-admin setup. Do not expect the mock frontend to authenticate these accounts yet.

**MFA:** Staff can access their safe profile and native enrollment/account-security endpoints before enrollment, but cannot perform privileged operations until both the factor and current session are verified. Older password-only sessions stay blocked even if another browser enrolls MFA. Staff cannot disable MFA while a staff role remains assigned. Backup codes provide recovery; a universal/fixed recovery code is not implemented. DPMS rejects device trust so subsequent logins require the factor again.

Once any account has enabled MFA, sensitive native factor-management/password/session-management endpoints also require current-session proof. An older password-only session cannot retrieve the authenticator URI, regenerate backup codes or replace the factor. Signout remains available so that session can complete a fresh verified login.

**Mail/settings:** `.env` selects `MAIL_TRANSPORT=outbox`, preserving existing PostgreSQL credentials/auth secret. Outbox files are Git-ignored and not HTTP resources. SMTP is ready when configured; production rejects outbox/non-HTTPS settings. See [configuration](../../config/README.md). Real external SMTP has not been exercised in this task.

**Checks:** `bun test` covers policy/config/outbox/compatibility; `bun run test:auth:integration` verifies real HTTP auth with PostgreSQL in a newly created temporary test database. `bun scripts/verify-auth-setup.ts` performs read-only checks against the current local setup. Full evidence is in [Stage 3 validation](../../../docs/stage-3-validation.md).

**Future integration:** Stage 4 business modules reuse session/permission checks; Stage 9 connects frontend screens. Phone/SMS verification and email changes need their own confirmed workflow. Before production, configure mail credentials, final role policy, proxy trust and shared rate-limit storage if using multiple processes.

**Modification:** Update options plus their tests/docs together. Plugin/schema changes require a new migration; never edit applied migration files. Do not permit client-written status/MFA/role fields. Keep protected values out of audit changes and logs. Use installed Better Auth types and the references linked from the auth guide when upgrading.
