# Foundation and authentication checks

**Purpose:** Check behavior and structural compatibility without using the user's database.

**Files:** `foundation.test.ts` checks expiry boundaries/regulatory precedence, installed Better Auth core/two-factor field coverage, real HTTP health, 404 and malformed JSON behavior. `migration.test.ts` executes committed migration SQL in isolated in-memory PostgreSQL WASM (PGlite), counts 56 tables and verifies email case uniqueness, certificate organization consistency, invoice totals, upload size, attachment targets and append-only audit behavior.

`auth-policy.test.ts` checks production delivery/HTTPS guards, secret-safe configuration errors and session-level MFA enforcement. `auth-mail.test.ts` writes a synthetic message to a unique temporary outbox directory, checks it, then removes its own files. `auth.integration.test.ts` checks real HTTP registration, verification, login, recovery, sessions, TOTP/backup-code MFA, older-session isolation, account locking, role/grant management, origin/rate controls, organization isolation and citizen ownership.

`documents.test.ts` checks unsafe/mismatched/oversize upload rejection, production unscanned-mode rejection and ClamAV INSTREAM framing/result mapping using a controlled TCP fixture. `workflows.integration.test.ts` exercises real Stage 4 HTTP setup/joins/invitations/contacts/drafts/uploads/downloads/requests/resubmission/approval/return/rejection/amendments, concurrent revisions, conflict-of-interest and direct database evidence guards. Its injected CLEAN/ERROR/INFECTED results are fixtures, not real antivirus results.

Run `bun run test:workflows:integration` explicitly. Like auth integration, it is skipped by ordinary `bun test`, verifies PostgreSQL 19, applies every migration to a new random database and removes only that created database afterward. It also creates a unique temporary upload directory and checks the resolved owned path before cleanup. The real dpms_db and upload directory are not used for fixtures.

**Workflow/use:** Generate the client (`bun run db:generate`), then run `bun run typecheck` and `bun test`. HTTP checks listen on a temporary loopback port and close it. PGlite is development-only and never reads DATABASE_URL or connects to localhost PostgreSQL.

**Relationships/frontend:** The checks cover shared auth fields and selected cross-portal regulatory invariants. For example, an admin cannot accidentally link an organization's certificate to another organization's registration at the database level. Public verification expiry follows exact time boundaries.

**Real PostgreSQL integration:** `bun run test:auth:integration` explicitly enables the integration file, which is skipped by ordinary `bun test`. It verifies local PostgreSQL major 19, creates a new random `dpms_auth_test_<uuid>` database using the configured connection credentials, applies every migration and bootstraps only that test database. It closes connections and drops only the exact newly created database afterward. It never seeds, resets or writes to dpms_db. Functional checks use an injected in-memory mail sender and test-only disabled transport throttling; a separate default-options HTTP server verifies actual throttle behavior and spoofed-IP rejection. This is not a runtime bypass flag.

**Limitations/future integration:** External SMTP and frontend wiring remain untested because no external mail provider/frontend connection was configured. Business CRUD authorization needs tests as those modules are added. The optional full business seed has not run against the user's main database. Current local deployment evidence comes from `verify-auth-setup.ts` and migration status, not merely from passing isolated tests.

**How to modify:** Update checks when behavior or installed auth fields change. Do not weaken constraints just to make a fixture pass. Keep test storage isolated and never repoint tests at a real regulatory database.


## Stage 5 update

certificate-policy.test.ts checks identifier/configuration/projection rules. certificates.integration.test.ts checks real HTTP/session/MFA, transactions, payment evidence, renewals and public verification. Its explicit runner creates a uniquely named temporary local database and private files, then removes its own fixtures. Fictional payments never enter the main database. Latest: 120 integration assertions; see [validation](../docs/stage-5-validation.md).


## Stage 6 update

complaint-schema.test.ts checks partial/full declarations, conditional fields, dates, strict input and unique evidence. complaints.integration.test.ts exercises real sessions/MFA, intake, private files, staff independence, targeted replies, decisions, SQL guards and concurrent revisions in its own temporary PostgreSQL database. No fixture is inserted into dpms_db. See [Stage 6 results](../docs/stage-6-validation.md).


## Stage 7 update

regulatory-schema.test.ts validates all seven answer types, exact decimals, dates/choices/evidence and breach chronology/unknown values. regulatory.integration.test.ts checks real sessions/TOTP, frozen definitions/answers, revised attempts, corrective evidence/verification, targeted follow-up, internal/shared breach projections and closure. The explicit runner isolates/removes only its own fixtures. Default migration.test.ts now expects all 57 tables after applying every migration. See [Stage 7 results](../docs/stage-7-validation.md).


## Stage 8 update

support-schema.test.ts checks money/event/contact contracts and CSV cells. support.integration.test.ts tests fixture checkout/reconciliation/refunds through real certificate issuance, notifications/retries/lease recovery, publication, contacts and scoped reports. It uses an owned temporary database/file root; its gateway is never installed in the real runtime. Default migration checks now expect 62 models. [Stage 8 results](../docs/stage-8-validation.md).

## Stage 9 frontend checks

Frontend unit tests cover transport/forms and explicit demo boundaries; the backend-owned browser runner verifies actual Next/Express/PostgreSQL workflows with fictional accounts and private temporary storage. See [integration contract](../docs/frontend-integration.md) and [evidence](../docs/stage-9-validation.md). Stage 9 adds read-only staff directory projections and optional draft replacement; no schema migration.

## Stage 10 acceptance

`bun run test:acceptance` explicitly executes all six integration suites after baseline tests; default integration skips are not counted as acceptance passes. `bun run test:acceptance:performance` measures bounded representative query shapes against owned synthetic SQL data. `bun run test:acceptance:browser` uses the original screens with real API sessions and an adopted fictional university policy. Full [coverage, reproducible commands and limitations](../docs/stage-10-acceptance.md) distinguish automated results from human/production acceptance. Tests must not mutate/seed main dpms_db, send external mail, charge a provider or alter original frontend screen/style files.
