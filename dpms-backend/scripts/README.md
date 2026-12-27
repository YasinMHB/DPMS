# Maintainer scripts

**Purpose:** Maintain schema/source traceability, inspect local setup and explicitly initialize authentication configuration. Schema/source generators do not access database rows; database/access helpers have the bounded behavior described below.

**Files:** `build-schema.ts` is the model catalogue: fields, enums, relationships and their workflow justification. It emits `schema.prisma`, entity inventory, field reference and relationship diagrams. `inspect-sources.ts` reads the existing original HTML directory and current frontend labels, producing the source inspection. `build-mapping.ts` reads actual mock field names and writes the frontend mapping.

`inspect-database.ts` reads the configured server identity, schema tables and migration history without printing credentials. `--maintenance` connects to the `postgres` maintenance database; `--verify` checks every Prisma model table, counts application rows and reports constraints/history triggers. These are read-only operations. `prepare-local-database.ts` can create an absent local `dpms_db` only after verifying PostgreSQL major 19; it never resets/drops an existing database, migrates tables or seeds data.

Stage 3 scripts:

- `bootstrap-access.ts` (`bun run access:bootstrap`): adds missing baseline roles, permissions and grants and an audit event; no user accounts. Additive reruns restore missing baseline grants, so permission revocation must be intentional through the reviewed APIs/data changes.
- `initial-admin.ts` (`bun run access:initial-admin --email verified@example.test`): one-time local-development promotion of an existing active verified account when no System Administrator assignment exists. Serializable transaction, session revocation and audit; no password/account/verification bypass.
- `test-auth-integration.ts` (`bun run test:auth:integration`): starts the explicit integration test in a child process. The test creates and removes only its own uniquely named temporary PostgreSQL database; dpms_db is untouched.
- `verify-auth-setup.ts`: read-only HTTP liveness/anonymous-access checks, counts current configuration/users, confirms session MFA column and migration history. Creates no user/mail.
- `build-access-docs.ts`: generates `docs/access-policy.md` from the implemented baseline catalogue.

Stage 4 adds `test-workflows-integration.ts` (`bun run test:workflows:integration`) for real HTTP organization/registration/review/file tests in a uniquely named temporary PostgreSQL database and temporary private storage. It removes only its own created resources. `verify-workflows-setup.ts` reads the seven added schema columns, current user/organization/application/document counts and scan mode; it creates no records and does not claim a real antivirus daemon is available. Existing database inspection/auth smoke scripts remain useful.

**Workflow/use:** From the backend root run `bun scripts/build-schema.ts`, `bun scripts/inspect-sources.ts` or `bun scripts/build-mapping.ts`, then review the diff. Build-schema overwrites its four generated files; it does not connect to PostgreSQL or generate/apply migrations. Inspect/mapping require the neighboring frontend; source inspection optionally reads the neighboring `DPMS_Project_System` extracted templates.

**Database relationships:** The relation builder adds explicit foreign keys, inverse fields and lookup indexes, using UUID business IDs and Better Auth text IDs. `integrity.sql` separately defines PostgreSQL rules that Prisma cannot express.

**Frontend/example:** The complaint `response` mock field maps to append-only ComplaintResponse rows rather than a mutable string. Ninety current form screens and 184 original HTML titles are documented. Loading/error screens do not produce models.

**Future integration:** Source-inspection/generator scripts are maintenance tools. No frontend file is imported by runtime or seed. Access bootstrap may initialize reviewed configuration on another environment; initial-admin is deliberately local-development-only. Production administrator onboarding needs an operational procedure. Deployment does not need the neighboring original templates/frontend just to run the backend.

**Local PostgreSQL example:** `bun scripts/inspect-database.ts --verify` confirms PostgreSQL 19 on port 5433, 56 application tables and zero application rows at this checkpoint. `bun scripts/prepare-local-database.ts` leaves an existing dpms_db unchanged. Use the [migration guide](../docs/migration-guide.md) before applying future SQL. Connection strings and passwords are never printed by these helpers.

**How to modify:** Add/change the catalogue and field descriptions, rebuild and review. Then create a **new** reviewed migration. Never regenerate and replace an applied initial migration. Update source mapping when frontend contracts change.


## Stage 5 update

test-certificates-integration.ts runs the opt-in real local PostgreSQL certificate suite in its own temporary database. verify-certificates-setup.ts checks live enum/columns/counts/configuration without printing credentials. Run bun run test:certificates:integration and bun scripts/verify-certificates-setup.ts. Neither populates real certificates or payments.


## Stage 6 update

test-complaints-integration.ts runs the explicit real-PostgreSQL HTTP suite in a uniquely named temporary local database/private file root, removed only by its owning runner. verify-complaints-setup.ts checks schema, server identity and counts read-only without printing secrets. Run bun run test:complaints:integration and bun scripts/verify-complaints-setup.ts.


## Stage 7 update

test-regulatory-integration.ts opts into real PostgreSQL Stage 7 HTTP testing in a uniquely named owned temporary database/private file root. verify-regulatory-setup.ts reads server identity, representative columns, table/constraint/trigger counts and business record totals without printing credentials. Run bun run test:regulatory:integration and bun scripts/verify-regulatory-setup.ts.


## Stage 8 update

test-support-integration.ts opts into isolated Stage 8 HTTP/database/private-outbox checks. verify-support-setup.ts reads schema/server/configuration/counts without secrets. process-notifications.ts is read-only unless --run is explicitly supplied; --limit=1..100 bounds a batch. No main-database send was executed. See [validation](../docs/stage-8-validation.md).

## Stage 9 browser runner

test-frontend-integration.ts owns an isolated PostgreSQL 19 UUID-named database, temporary private mail/files, Express listener and Next child. It launches frontend scripts/stage9-browser.mjs (headless installed Edge) against the real cookie proxy and cleans only its owned resources. Build prerequisites and port requirements are in [frontend integration](../../dpms-frontend/docs/live-integration.md). It never seeds main dpms_db or runs main message delivery.

## Stage 10 acceptance tooling

`bun run test:acceptance` runs backend TypeScript, baseline tests and all six isolated integration suites sequentially, saving private logs/results under `.local/stage10`. Its main-database connection is read-only and compares all public table row counts before/after. `bun run test:acceptance:performance` owns a separate temporary database for a 1,000-organization/50,000-registration synthetic SQL benchmark. `bun run test:acceptance:browser` adds original-screen failure, concurrency, keyboard, accessibility and educational-policy checks through the existing frontend harness. That harness launches `scripts/original-browser.mjs`; the retired replacement-UI runner is not used. Read [acceptance instructions and limits](../docs/stage-10-acceptance.md) and [university policy](../docs/university-project-policy.md). Each runner cleans only its owned database/private files. No main seed, real charge, SMS or external policy publication occurs.
