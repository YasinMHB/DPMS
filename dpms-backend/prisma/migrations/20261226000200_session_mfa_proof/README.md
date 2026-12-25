# Session-level MFA proof

**Purpose/files:** `migration.sql` adds nullable `Session.mfaVerifiedAt` (timestamp with time zone). No model, record or original migration is removed/replaced.

**Workflow/use:** `bun run db:deploy` applies this migration. It is already applied to local PostgreSQL 19 at localhost:5433. `bun run db:generate` regenerates the client. Existing sessions retain null proof.

**Relationships/frontend:** Session still belongs to User. Staff access additionally requires a verified TwoFactor row and proof on this session. Proof is written only when Better Auth creates a session after successful TOTP/backup-code verification. The account's enabled flag alone cannot authorize a password-only session. Admin MFA screens and account security will consume this through `/api/me` and auth endpoints during Stage 9 integration.

**Example:** A user signs in in two browsers, then enrolls MFA in browser A. Browser B remains `mfaChallengeRequired=true` and cannot access staff operations until it signs in with a verified challenge.

**Verification:** Real PostgreSQL integration tests cover this older-session boundary, TOTP enrollment and backup-code login. See [Stage 3 validation](../../../docs/stage-3-validation.md).

**Modification/future:** Treat this applied migration as immutable. Add a new migration for later session-policy changes. Keep the catalogue, auth session additional fields, access guards and model reference synchronized.
