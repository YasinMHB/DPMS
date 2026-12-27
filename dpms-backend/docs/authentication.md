# Stage 3: authentication and server permissions

Stage 3 adds working backend authentication and permission enforcement. The frontend remains on mock services until Stage 9. Start the backend with `bun run dev`; use an API client or the PowerShell examples below to exercise real accounts.

## What is implemented

- Better Auth email/password registration and login, required email verification, password recovery and password changes.
- Eight-hour database sessions, signout, session listing/revocation and immediate account-status checks. Password reset revokes all sessions; password change revokes other sessions.
- Verified TOTP enrollment, second-factor login, encrypted backup recovery codes and staff MFA enforcement.
- Global roles, organization-scoped memberships, explicit permission checks, citizen complaint ownership helper, authorized global role assignment/revocation, account status administration and bounded role-permission editing.
- Selected private local mail outbox, with SMTP adapter ready. The outbox is unavailable in production.
- Authentication/privilege audit events, browser origin controls, protected cookies and HTTP auth rate limits.

Stage 3 does not implement organization registration, certificate, complaint, compliance or finance CRUD. The organization access endpoint reports the caller's access only. Phone/SMS verification is deferred: current accounts require verified email; the frontend mock's single code does not verify two channels in the real backend. Email-address changes and account deletion remain disabled pending their separate policy/workflow.

## How a request works

1. Express mounts the Better Auth handler **before** JSON body parsing, preserving its request stream.
2. Better Auth validates the request, origin and credentials; it manages signed HttpOnly session cookies and plugin challenges.
3. DPMS checks the database account state when creating/reading sessions. Pending, locked, disabled or archived accounts cannot obtain business access.
4. `/api` routes reload the user's global roles and grants. Staff also need a verified factor and MFA proof on this exact session.
5. An organization permission check loads the ACTIVE membership and ORGANIZATION role for the requested organization. A global role does not silently create a membership.
6. Privilege/status changes and their audit records are written together. Affected sessions are revoked.

```mermaid
flowchart LR
  A[Browser/API client] --> B[Better Auth cookie/session]
  B --> C[Active account and verified email]
  C --> D[Current global roles and grants]
  D --> E{Staff?}
  E -->|Yes| F[Verified MFA on current session]
  E -->|No| G[Permission and ownership check]
  F --> G
  G --> H[Authorized route]
```

## Configuration and local mail

The user's `.env` remains connected to PostgreSQL 19 at localhost:5433. It now explicitly selects `MAIL_TRANSPORT=outbox`. Database passwords and the auth secret were preserved and never printed.

| Setting | Use |
|---|---|
| BETTER_AUTH_SECRET | At least 32 random characters; signing/encryption key. Preserve it across restarts. |
| BETTER_AUTH_URL | Backend base URL, normally `http://localhost:5000`. |
| FRONTEND_URL | Exact trusted browser origin, normally `http://localhost:3000`. |
| MAIL_TRANSPORT | `outbox` for local development; `smtp` for real delivery. |
| MAIL_FROM | Sender email; local default `no-reply@dpms.example`. |
| SMTP_HOST / SMTP_PORT | SMTP service and port; default port 587. |
| SMTP_SECURE | `true` for implicit TLS, normally port 465; `false` uses required STARTTLS. |
| SMTP_USER / SMTP_PASSWORD | Optional credentials supplied together; never commit them. |

On signup/reset, the outbox writes a JSON message to **`.local/mail/`**, with a unique filename. The terminal prints the filename, never the message/link. Open the message locally in your editor and use its link. These files contain live short-lived links: the folder is Git-ignored and is not served over HTTP. On Windows, access follows your user-profile filesystem permissions; Unix mode flags are not a substitute for Windows ACLs. Delete old messages when finished.

SMTP support is implemented but has not been tested against an external service because no SMTP provider was configured/requested. Production settings reject the outbox and require HTTPS backend/frontend origins. SMTP certificate validation remains enabled, and unencrypted fallback is not permitted. Local SMTP tools without TLS are not supported by this transport; use the selected outbox instead.

## Setup and database change

```powershell
Set-Location .\dpms-backend
bun install --frozen-lockfile
bun run db:deploy
bun run db:generate
bun run access:bootstrap
bun run dev
```

The nullable `Session.mfaVerifiedAt` migration is **already applied** on the user's local PostgreSQL 19 database. It does not delete sessions or business rows. Old password-only sessions keep null proof and cannot receive staff access after MFA is enrolled in another session. Better Auth writes proof only when it creates a session after successful TOTP or backup-code verification. Client input cannot set the field.

Once MFA is enabled, a password-only session also cannot retrieve/regenerate factor secrets/recovery codes, re-enable/disable MFA, change the password or manage other sessions. This check applies to enrolled citizen/organization accounts as well as staff. It prevents an older pre-enrollment session from manufacturing new factor access. Sign out and complete a fresh factor login when `/api/me` reports `mfaChallengeRequired`.

`access:bootstrap` is already run locally: it prepared **8 roles, 25 permissions and 80 grants**, plus an audit event. It creates no users or business demo records. It is additive and restores missing baseline grants, so do not rerun it to express permission removals. Review [access-policy.md](access-policy.md) before changing grants.

## Better Auth endpoint contract

All paths below are under `/api/auth`. Send JSON on POST requests and preserve cookies between requests. Browser clients will use `credentials: "include"` when connected in Stage 9.

| Method/path | Input | Behavior |
|---|---|---|
| GET `/ok` | None | Auth HTTP liveness. |
| POST `/sign-up/email` | `name`, `email`, `password`, optional trusted `callbackURL` | Creates an unverified account with only Citizen role; sends verification mail. No automatic login. |
| POST `/send-verification-email` | `email`, optional trusted `callbackURL` | Resends a verification link under the rate policy. |
| GET `/verify-email` | Link query `token`, `callbackURL` | Verifies email and activates a pending account; does not unlock locked/disabled accounts or automatically sign in. |
| POST `/sign-in/email` | `email`, `password`, optional `rememberMe` | Creates a session or returns `twoFactorRedirect: true` and a short-lived challenge cookie. |
| GET `/get-session` | Session cookie | Native Better Auth session response or null; domain clients should prefer `/api/me` for safe permission/profile data. |
| POST `/sign-out` | Cookie, `{}` | Revokes the session and expires cookies. Also permitted for an unavailable account so it can sign out. |
| POST `/request-password-reset` | `email`, optional trusted `redirectTo` | Generic acknowledgement for an unknown address; sends a short-lived reset link for a known account. |
| GET `/reset-password/:token` | Reset link callback | Redirects to the trusted reset page with the token; Stage 9 will connect the frontend page. |
| POST `/reset-password` | `token`, `newPassword` | Consumes a valid token, changes password and revokes sessions. |
| POST `/change-password` | `currentPassword`, `newPassword` | Requires a valid session/current password; DPMS forces revocation of other sessions. |
| GET `/list-sessions` | Cookie | Lists the caller's own sessions using Better Auth's native contract. |
| POST `/revoke-session` | `token` | Revokes one of the caller's sessions. |
| POST `/revoke-other-sessions` | Cookie, `{}` | Revokes other sessions. |
| POST `/revoke-sessions` | Cookie, `{}` | Revokes the caller's sessions. |
| POST `/update-user` | Supported profile fields such as `name` | Cannot set status, roles, permissions, verification flags or MFA flags. |
| POST `/two-factor/enable` | `password` | Returns authenticator URI and backup codes; TOTP must be verified before enrollment is active. |
| POST `/two-factor/verify-totp` | `code` | Completes enrollment or a pending login challenge and issues a session with MFA proof. |
| POST `/two-factor/verify-backup-code` | `code` | Completes a pending challenge using a recovery code; consumed code cannot be used again. |
| POST `/two-factor/get-totp-uri` | `password`, cookie | Retrieves the caller's authenticator URI under the plugin's checks. Treat as secret. |
| POST `/two-factor/generate-backup-codes` | `password`, cookie | Generates replacement recovery codes; store privately. |
| POST `/two-factor/disable` | `password`, cookie | Available to nonstaff; rejected while a global staff role is assigned. |

Passwords must contain 12–128 characters. There is no hardcoded verification code. Email verification uses the installed Better Auth signed-link mechanism. Reset-token identifiers are hashed in PostgreSQL (`Verification.value` holds the related user ID for this flow). TOTP secrets and backup codes use the installed plugin's protected storage. Session/provider credentials are never written to audit changes or application logs.

Native Better Auth errors use `{code,message}`; DPMS domain errors use `{error}`. Do not infer an auth response by checking status alone: a successful first-factor response with `twoFactorRedirect` is still not a completed login.

## DPMS access endpoint contract

All paths below are under `/api`. Authentication is mandatory. Write requests must include an allowed `Origin` header in addition to the session cookie.

| Method/path | Requirement | Result |
|---|---|---|
| GET `/me` | Active verified account/session | Safe profile, global role names, grants, memberships and `mfaEnrollmentRequired` / `mfaChallengeRequired`. Grants are withheld while staff MFA is incomplete. |
| GET `/organizations/:organizationId/access` | ACTIVE membership + `organizations.read` | Caller role/grants for that organization; no business records. |
| GET `/access/roles` | Current-session MFA + `access.manage` | Role definitions and grants. |
| GET `/access/permissions` | Current-session MFA + `access.manage` | Registered permission catalogue. |
| PUT `/access/roles/:roleId/permissions` | Current-session MFA + `access.manage`; JSON `{permissions:[codes]}` | Replaces grants within that role's approved baseline ceiling, revokes affected sessions and audits the change. Cannot edit a role held by the caller or expand Citizen/organization roles into staff access. |
| POST `/access/users/:userId/roles` | Current-session MFA + `access.manage`; JSON `{roleId}` | Assigns a GLOBAL role, revokes target sessions and audits. |
| DELETE `/access/users/:userId/roles/:roleId` | Current-session MFA + `access.manage` | Revokes a global assignment and target sessions; audits. |
| PATCH `/access/users/:userId/status` | Current-session MFA + `users.manage`; JSON `{status}` | ACTIVE/LOCKED/DISABLED transition; cannot activate an unverified account. Revokes target sessions and audits. |

Self privilege/status changes are forbidden. Organization roles must be held by memberships; they are rejected by global assignment. Membership management is Stage 4. A role-permission API update can reduce/regrant codes within `ROLE_POLICY`; expanding that ceiling needs a reviewed policy code change and intentional data update. Bootstrap is not a revocation command.

Common domain errors: 401 `UNAUTHENTICATED`; 403 `ACCOUNT_UNAVAILABLE`, `EMAIL_VERIFICATION_REQUIRED`, `MFA_ENROLLMENT_REQUIRED`, `MFA_CHALLENGE_REQUIRED`, `FORBIDDEN` or `INVALID_ORIGIN`; 400 validation/policy errors; 404 inaccessible citizen-owned records; 409 conflicting concurrent write/unique identity. Validation errors identify field names without echoing submitted passwords.

## Create your first real local administrator

No real user account was created automatically. Use your own chosen email/password; these instructions do not require SMTP while outbox mode is selected.

1. Run `bun run dev` in one PowerShell terminal.
2. In another terminal, register a normal account. Supply a chosen password, not the placeholder:

```powershell
$origin = @{ Origin = "http://localhost:3000" }
$email = "your-email@example.test"
$password = Read-Host "Choose a password of at least 12 characters" -MaskInput
$signup = @{ name="Local Administrator"; email=$email; password=$password; callbackURL="http://localhost:3000/login" } | ConvertTo-Json
Invoke-RestMethod http://localhost:5000/api/auth/sign-up/email -Method Post -Headers $origin -ContentType application/json -Body $signup
```

`-MaskInput` requires PowerShell 7. On Windows PowerShell 5.1 use an API client that masks password input, or an equivalent secure prompt; do not put a real password in scripts/source control.

3. Open the new message under `.local/mail` in your editor and visit its verification link. Redirecting to today's mock frontend does not make it connected to real auth; the backend verification still completes.
4. From the backend directory, assign the first administrator once:

```powershell
bun run access:initial-admin --email your-email@example.test
```

This local-development command requires an existing active/email-verified account and no existing System Administrator assignment. It creates no password/account, revokes existing sessions and audits the promotion. A serializable transaction prevents competing first-admin bootstraps. It is not a public endpoint. All later staff assignments use the authorized API.

5. Sign in, preserving the cookies:

```powershell
$login = @{ email=$email; password=$password } | ConvertTo-Json
Invoke-WebRequest http://localhost:5000/api/auth/sign-in/email -Method Post -Headers $origin -ContentType application/json -Body $login -SessionVariable dpmsSession
Invoke-RestMethod http://localhost:5000/api/me -WebSession $dpmsSession
```

6. POST `{password}` to `/api/auth/two-factor/enable` with that same web session and Origin. Import the returned `totpURI` into an authenticator and save recovery codes privately. POST `{code:"the-current-authenticator-code"}` to `/api/auth/two-factor/verify-totp`, retaining response cookies in the same web session. `/api/me` should now report both MFA requirement flags false, and `/api/access/roles` should succeed. Future logins require the challenge or a recovery code. Device trust is not accepted by DPMS; the backend forces `trustDevice=false`.

The fixed frontend/demo passwords and code `123456` are unrelated. Optional `db:seed` creates fictional credential accounts using supported hashing; staff seed accounts still need real MFA enrollment before privileged access. The seed was adapted to coexist with bootstrapped role/permission IDs. It has not been run on the user's main database during Stage 3.

## Rate limits and deployment boundary

Authentication HTTP limits are enabled in local development as well as production: general 100 requests/minute/path/IP, sign-in 5/minute, signup 5/10 minutes, recovery/resend 3/10 minutes, plus plugin factor-specific controls. The installed limiter returns 429 with `X-Retry-After`. Functional integration tests disable throttling only in their injected test instance; a separate default-options HTTP instance verifies the real throttle and spoofed-header rejection.

Express overwrites the internal client-IP header from the socket and does not trust proxy headers. This is correct for the current direct single-process setup. Before deploying behind a proxy, design the trusted proxy configuration and use a shared limiter if running multiple processes; current in-memory counters are process-local and reset on restart. MFA's account-level failed-challenge lockout is persisted by the plugin (5 failures, 15 minutes).

## Tests and evidence

```powershell
bun run typecheck
bun test
bun run test:auth:integration
bun scripts/verify-auth-setup.ts
```

Default tests include isolated SQL, cookie/auth-schema compatibility, production configuration guards, MFA policy and outbox delivery. The explicit integration command creates a fresh uniquely named temporary database on local PostgreSQL 19, applies every migration, tests real HTTP flows, then removes only that newly created test database. It does not reset, seed or change dpms_db. Actual external SMTP delivery and frontend connection remain untested/deferred because no provider/frontend integration was configured. See [stage-3-validation.md](stage-3-validation.md) for executed results.

## References and next stage

Implementation was checked against the installed Better Auth 1.7.32 types/source and official [Express integration](https://www.better-auth.com/docs/integrations/express), [hooks](https://www.better-auth.com/docs/concepts/hooks), [email/password](https://www.better-auth.com/docs/authentication/email-password), [two-factor](https://www.better-auth.com/docs/plugins/2fa) and [rate-limit](https://www.better-auth.com/docs/concepts/rate-limit) documentation. The installed API/observed HTTP tests determine exact local behavior when newer web docs differ.

Next is Stage 4: organization setup, memberships/invitations, six-step registration drafts/submission, document storage, reviews, information requests and approvals. Reuse the server guards and write audit events in the same transactions as business decisions. Update each module README, contracts and tests as those routes are implemented.

## Temporary development 2FA suspension

The owner requested pausing 2FA until development is finished. Backend `.env` currently sets `DPMS_DEV_DISABLE_2FA=true`. This is effective only when NODE_ENV is development; the example defaults false and production settings reject true. In suspension mode the authentication instance does not activate the two-factor plugin's login interception, and staff principal loading does not require enrollment/current-session proof. Existing roles, permissions, passwords, email verification, encrypted authenticators and backup codes are unchanged. No user/factor/session rows are edited by this configuration change. Do not call the disable-two-factor endpoint or delete factor records to implement this pause.

To restore enforcement, set `DPMS_DEV_DISABLE_2FA=false` (or remove it), restart the backend and sign in again. The existing plugin/enrollment and staff-session proof checks resume with the saved factors. Restart the backend after changing this flag; refresh/sign in again in the frontend. The normal MFA regression tests explicitly set DPMS_DEV_DISABLE_2FA=false, so they exercise enforcement rather than the development bypass.
