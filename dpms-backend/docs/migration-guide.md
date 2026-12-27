# Migration guide (Bun, Prisma 7.10.1, Windows PowerShell)

A migration is reviewed SQL that changes database structure. A development migration compares your schema with a development database and uses a disposable shadow database to detect drift. Deployment applies already committed SQL and does not design changes.

**Current local checkpoint:** Both `20261226000100_initial` and Stage 3's `20261226000200_session_mfa_proof` are applied to PostgreSQL **19.0 on localhost:5433**, database `dpms_db`, schema `public`. The second migration adds nullable Session.mfaVerifiedAt without deleting data. Access configuration contains 8 roles, 25 permissions and 80 grants; no user/business demo seed has run. The setup instructions below reproduce setup elsewhere; do not recreate the local database. Verify with `bunx prisma migrate status`, `bun scripts/inspect-database.ts --verify` or `bun scripts/verify-auth-setup.ts`.

**Stage 4 update:** `20261226000300_registration_workflows` is also applied, so there are now three migrations. It adds drafts/revisions/document context plus partial indexes/evidence guards. Do not rerun raw SQL or edit applied migrations. `bun scripts/verify-workflows-setup.ts` checks current Stage 4 columns/counts without creating fixtures. Production scanner/storage configuration is a separate step, described in [organizations-registration.md](organizations-registration.md).

## First local setup

Open PowerShell in `DPMS\dpms-backend`:

```powershell
bun --version
node --version
bun install --frozen-lockfile
Copy-Item .env.example .env # Only when .env does not already exist
notepad .env
```

If Bun is missing, follow the [official Bun installation instructions](https://bun.sh/docs/installation), then reopen PowerShell. PostgreSQL 19 was detected on this machine; any supported local PostgreSQL installation needs a running server and a database user authorized for the intended database. Prisma CLI uses Node via its installed binary; keep a supported Node LTS available if your Node installation reports compatibility errors.

Set `DATABASE_URL` to your real local credentials. Percent-encode reserved characters in the URL password (for example `@` becomes `%40`). Do not paste real credentials into documentation or commit `.env`. Generate a secret, then copy the output into `BETTER_AUTH_SECRET`:

```powershell
bun -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The existing `.env` has now been configured locally with PostgreSQL 19 credentials and port 5433. Preserve it. The shareable `.env.example` still uses placeholders; adapt its port when configuring another machine. Never overwrite a configured `.env` unnecessarily.

Connect to the maintenance database and check whether `dpms_db` already exists:

```powershell
psql -h localhost -p 5433 -U postgres -d postgres -W -c "SELECT datname FROM pg_database WHERE datname = 'dpms_db';"
# Run CREATE DATABASE only when the query returned no rows:
psql -h localhost -p 5433 -U postgres -d postgres -W -c "CREATE DATABASE dpms_db;"
```

`-W` prompts for the password without putting it in command history. Do not create, reset or overwrite a database that already contains data. For an existing nonempty database, stop and plan an introspection/baseline migration first; do not mark the initial migration applied unless the schema actually matches it.

```powershell
bun run db:validate
bun run db:generate
bunx prisma migrate status
bun run db:deploy
bunx prisma migrate status
bun run access:bootstrap
psql -h localhost -p 5433 -U postgres -d dpms_db -W -c '\dt'
```

The initial migration is included under `prisma/migrations/20261226000100_initial/` and should be committed with the project. It was generated offline from the validated schema, with `integrity.sql` appended, and has now been applied to the intended local PostgreSQL 19 database. `db:deploy` applies pending migrations without needing shadow-database privileges. Running it again with no pending migrations does not recreate the tables. No seed rows were inserted.

To seed fictional accounts, set these `.env` values explicitly and run:

```text
NODE_ENV=development
SEED_DEMO_DATA=true
```

```powershell
bun run db:seed
bun run db:studio
```

Set `SEED_DEMO_DATA=false` again when finished. Seeding refuses nonlocal hosts, a database name other than `dpms_db`, and non-development environments. It never deletes data. Existing seed rows and credentials are not updated; conflicting preexisting identities cause rollback. An interactive transaction keeps all seed writes together.

## Changing the schema later

1. Edit the reviewed catalogue in `scripts/build-schema.ts` (the source of the schema and model reference).
2. Run `bun scripts/build-schema.ts` and review `prisma/schema.prisma` and generated documentation. Direct schema-only edits would be overwritten the next time the catalogue runs.
3. Run the commands below against the intended local development database.

```powershell
bun run db:validate
bun run db:migrate --name add_registration_field --create-only
# Read the SQL printed at the new migration path before applying it.
bun run db:migrate
bun run db:generate
bun run typecheck
bun test
```

`--create-only` creates the named migration without applying the new change; Prisma may apply older pending migrations first. The development database user needs permission to create a shadow database, or configure `shadowDatabaseUrl` for a separate disposable database. Never point the shadow URL at the actual development or production database. If Prisma proposes a reset, decline and investigate drift.

Update seeds/docs as needed and commit the schema, catalogue, reviewed migration and lockfile. `integrity.sql` documents the initial custom constraints. For a later change to those rules, add the corresponding SQL to a **new** migration; editing `integrity.sql` alone does not change a database. Never edit an already applied migration.

## Deployment

```powershell
bun install --frozen-lockfile
bun run db:generate
bun run db:deploy
```

Use deployment credentials and reviewed backups/rollout procedures. Do not run development seeds on production. Prisma 7 does not automatically run client generation or seeding after migrate dev; use the explicit commands above.

## Reproducing the offline initial SQL

For auditing only, before the initial migration has ever been applied anywhere:

```powershell
bunx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output prisma/initial.generated.sql
```

The generated SQL describes Prisma-expressible structure only; the committed migration also includes `prisma/integrity.sql`. Do not replace a committed/applied migration with the raw output. Once deployed, make new migrations instead.

## Troubleshooting

| Symptom | Action |
|---|---|
| Connection refused/P1001 | Run `pg_isready -h localhost -p 5433`; check the Windows PostgreSQL service and URL port. |
| Authentication failure/P1000 | Verify username/password using `psql -W`; URL-encode the password. |
| Database missing/P1003 | Check the maintenance database, then create `dpms_db` only if absent. |
| Shadow database/P3014 | Give the development user create-database permission or configure a separate shadow database. Use deploy for an already reviewed initial migration. |
| Nonempty schema/P3005 | Plan a baseline against existing data. Do not reset or blindly resolve migrations. |
| Migration failed | Read `prisma migrate status`, migration SQL and database error. Correct the cause; use `migrate resolve` only after reviewing what actually ran. |
| Missing DATABASE_URL | Fill `.env`; the config fallback allows offline validate/generate only. Runtime DB access refuses the placeholder. |
| Generated client missing | Run `bun run db:generate`; generated files are intentionally ignored. |
| EPERM reading installed CLI files | Reopen an authorized terminal and verify filesystem permissions/security software; the managed agent sandbox needed an elevated tool execution context for installed tools. |
| Seed blocked | Check exact development opt-in, local hostname and `/dpms_db`; do not weaken the guard for production. |

No reset, drop or overwrite is a routine troubleshooting step.


## Stage 5 update

All five migrations are applied on PostgreSQL 19 localhost:5433. The fourth adds SUPERSEDED separately; the fifth adds snapshots/revision/supersession and guards. No applied migration was rewritten and no business seed ran. See [Stage 5 validation](stage-5-validation.md). Earlier counts describe previous checkpoints.


## Stage 6 update

All six migrations are applied to PostgreSQL 19 localhost:5433, dpms_db. Migration 006 adds complaint metadata/document scope and integrity guards plus seven category configuration rows. It creates no accounts/cases and does not rewrite historical submissions. See [migration README](../prisma/migrations/20261226000600_complaint_workflows/README.md) and [validation](stage-6-validation.md).


## Stage 7 update

Stage 7 checkpoint: all seven migrations are applied on PostgreSQL 19 localhost:5433, dpms_db. Migration 007 adds CorrectiveActionEvent, publication/submission/evidence guards and provenance metadata. Current counts are 57 models, 136 FKs, 37 CHECKs and 31 triggers; see [validation](stage-7-validation.md). No demo/business seed was executed and no existing database was reset.


## Stage 8 update

All eight migrations are applied to PostgreSQL 19 localhost:5433, dpms_db. [Migration 008](../prisma/migrations/20261226000800_finance_notifications_public/README.md) is additive/transactional, with 62 models, 146 FKs, 48 CHECKs and 48 triggers afterward. No real fee/payment/message was seeded or sent. See [current validation](stage-8-validation.md); earlier counts are historical.
