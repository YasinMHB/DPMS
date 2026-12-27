# Validation report

**Current checkpoint:** Stage 8 finance/notifications/supporting APIs and all eight migrations are implemented/applied on PostgreSQL 19 localhost:5433. See [Stage 8 validation](stage-8-validation.md). Payments remain disabled, private outbox selected and SMS unconfigured. Earlier reports preserve previous checkpoints.

**Latest implementation:** Stage 3 authentication/permissions and its session-proof migration are now implemented and applied locally. Access bootstrap contains 8 roles, 25 permissions and 80 grants with zero users. See [Stage 3 validation](stage-3-validation.md) for current test counts, commands, configuration and remaining owner setup. The checkpoint/history below describes the earlier database-only phase.

## Latest local migration checkpoint

After the user configured the credentials and correct port in `.env`, the backend connected to **PostgreSQL 19.0 at localhost:5433**. The configured database did not yet exist (PostgreSQL code `3D000`). Read-only inspection through the `postgres` maintenance database confirmed major version 19 and port 5433. `prepare-local-database.ts` created only the absent `dpms_db`; the existing other PostgreSQL server was not accessed or changed.

The initial migration **20261226000100_initial was applied successfully**. `prisma migrate status` then reported **Database schema is up to date**. Verification found all **56 Prisma model tables**, `_prisma_migrations`, **119 foreign keys**, **16 CHECK constraints** and **14 history-protection triggers**. The migration history contains a successful completion, one applied step and no rollback. Application row count is **0**: the user requested table migration, and no seed was run during this follow-up.

Commands executed from the backend directory:

```powershell
bun scripts/inspect-database.ts               # Initially 3D000: database absent
bun scripts/inspect-database.ts --maintenance # Confirmed PostgreSQL 19.0 / port 5433
bun scripts/prepare-local-database.ts         # Created absent dpms_db
bun scripts/inspect-database.ts               # Confirmed empty intended database
bun run db:validate                          # Passed
bunx prisma migrate status                   # Initially pending initial migration (exit 1 expected)
bun run db:deploy                           # Applied initial migration successfully
bunx prisma migrate status                   # Up to date
bun scripts/inspect-database.ts              # Verified tables and successful migration record
bun run db:generate                          # Passed
bun run typecheck                            # Passed
bun scripts/inspect-database.ts --verify      # 56 model tables, 0 application rows, 14 triggers
bun run typecheck                            # Passed including new helper scripts
```

The managed sandbox initially returned EPERM when reading installed `pg` files. Authorized tool execution succeeded. Passwords and the full connection string were not printed. No existing database was dropped/reset, no frontend file was changed, and no authentication or REST API module was implemented. For viewing in pgAdmin and the remaining stages, see [remaining-stages.md](remaining-stages.md).

## Historical foundation report (before credentials were supplied)

The sections below preserve the original setup evidence. Their statements about missing credentials and pending local deployment describe the earlier checkpoint and are superseded by the successful local migration above.

## Delivered and verified

The separate backend project contains 56 Prisma models and 21 enums, the Express foundation, Better Auth preparation, opt-in fictional seed and learning documentation. Source inspection read all 184 original HTML templates plus current frontend forms/services/types/mock data. No frontend or original design file was modified. No Git commit was created.

| Check | Result |
|---|---|
| Prisma schema validation | Passed on Prisma 7.10.1. |
| Client generation | Passed; generated into ignored `src/generated/prisma`. |
| TypeScript | `bun run typecheck` passed, including application, seed create inputs, auth options, tests and maintainer scripts. |
| Focused tests | 4 passed, 0 failed; 56 assertions. |
| Better Auth compatibility | Every installed core and two-factor field exists in the schema, including the current plugin's verification/lockout fields. Types/config also compile. Full login/MFA behavior remains next phase. |
| Migration execution | Initial SQL executed successfully in isolated in-memory PGlite PostgreSQL WASM; 56 tables created. |
| Selected SQL constraints | Rejected case-duplicate email, cross-organization certificate, invalid invoice totals, negative file size, missing attachment target and audit rewrite. |
| Schema/migration consistency | A fresh offline diff matched the Prisma-generated prefix of the initial migration exactly; custom integrity SQL follows it. Temporary verification output was removed. |
| Documentation | 55 relative Markdown links resolved to existing files. Every implemented major source/data/tool folder has a README. |
| Local PostgreSQL | Server accepts connections at port 5432; connection to `dpms_db` requires an unavailable password. Database existence/contents could not be verified. |
| Local migration application | **Not performed.** Initial SQL is prepared, but not applied to the user's PostgreSQL server. |
| Local seed insertion | **Not performed.** Seed command was invoked with opt-in false and safely refused before making writes. |

PGlite is an isolated PostgreSQL test engine, not the user's PostgreSQL 19 instance. Its successful migration test does not establish local connectivity, actual local tables or seed insertion. Seed types compile, but the full seed has not run against the intended DB. No database was reset, dropped or overwritten.

## Commands executed

Workspace/source inspection used PowerShell `Get-ChildItem`, `Get-Content`, `Get-Command`, `rg --files`, targeted `rg` searches and `git status --short`. The source scripts record the complete screen/field inventory and mapping. No secret environment values were printed.

Environment checks:

```powershell
bun --version                       # 1.5.0
node --version                      # v26.13.1
pg_isready                          # :5432 - accepting connections
psql -w -U postgres -d dpms_db -c 'SELECT current_database();'
# failed: fe_sendauth: no password supplied
```

The installed tools were discovered at the user's Bun path and PostgreSQL 19 program directory. No DATABASE_URL or PostgreSQL credential environment configuration was found in this project before setup.

Successful dependency commands (backend directory):

```powershell
bun add express cors helmet zod dotenv @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 pg better-auth@1.7.32
bun add -d prisma@7.10.1 typescript @types/bun @types/express @types/cors @types/pg
bun add -d @electric-sql/pglite
```

Build/validation commands:

```powershell
bun scripts/build-schema.ts
bun scripts/inspect-sources.ts
bun scripts/build-mapping.ts
bun run db:validate
bun run db:generate
bun run typecheck
bun test
bunx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output prisma/initial.generated.sql
bun run db:seed
```

Final consistency check also ran `bunx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output prisma/verification.generated.sql`, compared it with the initial migration prefix and removed the temporary file. A local file-link scan verified 55 documentation links. `git check-ignore` confirmed `.env`, `node_modules/` and `src/generated/prisma/` are excluded; `git diff -- dpms-frontend` was empty.

The raw diff output was combined with `prisma/integrity.sql` into `prisma/migrations/20261226000100_initial/migration.sql`, then the temporary generated file was removed. The migration lock uses PostgreSQL. The last seed command exited 1 deliberately: `Seed requires NODE_ENV=development, SEED_DEMO_DATA=true and local database dpms_db. No changes made.` Its guard fired before client construction/writes.

## Setup errors resolved during execution

- Registry access inside the restricted sandbox initially returned ConnectionRefused. Authorized package-tool execution succeeded.
- The registry advertised Prisma CLI 8.0.1, while `@prisma/client@8.0.1` and `@prisma/adapter-pg@8.0.1` were unavailable. The initial install attempt failed and was replaced by the matching 7.10.1 packages. No mixed Prisma versions remain.
- One initial package.json write used an extra directory segment and failed before writing; it was corrected in the backend directory.
- PowerShell wildcard paths passed literally to `rg` did not match; subsequent searches used directory paths and `-g` filters or source inspection scripts.
- The managed sandbox returned EPERM reading installed Prisma CLI files. Running the installed Prisma/TypeScript checks in the authorized tool execution context succeeded. This was a tool filesystem restriction, not an invalid Prisma schema.
- The local PostgreSQL password is absent. It was not guessed or bypassed. Local migration/seed remain pending.

## Remaining local commands

From `DPMS\dpms-backend`, edit the existing `.env`, supply local PostgreSQL credentials, and verify/create the intended empty database as described in [migration-guide.md](migration-guide.md). Then:

```powershell
bun install --frozen-lockfile
bun run db:validate
bun run db:generate
bunx prisma migrate status
bun run db:deploy
# Edit .env: NODE_ENV=development, SEED_DEMO_DATA=true
bun run db:seed
bun run db:studio
bun run dev
```

If an existing database contains data, stop before initial deployment and plan a baseline; never reset it. After seeding, restore `SEED_DEMO_DATA=false`. Credentials, role policy, consent wording, tariffs, retention and legal deadlines remain subject to the documented decisions in [database-design.md](database-design.md).

## Stage 9 validation checkpoint

The live four-portal integration passed frontend typecheck/lint, 48 unit tests, an isolated production build and 74 counted real Edge/API checks. Backend typecheck/default tests and registration/complaint regression suites passed. Main PostgreSQL 19 business/configuration totals remain unchanged. See [Stage 9 evidence](stage-9-validation.md). Next is broader Stage 10 acceptance, followed by Stage 11 deployment.

### Original-design correction

The default frontend now preserves all 183 original screen files and shared CSS/Tailwind, connecting APIs beneath the existing screens. The restored UI passed 44 counted isolated browser/API checks, 48 unit tests, lint, TypeScript and production build. Earlier 74-check results refer to the retired replacement UI. See [current restoration evidence](stage-9-validation.md).

## Stage 10 acceptance checkpoint

The university-project technical acceptance run passed six workflow integration suites (850 assertions), backend TypeScript/20 baseline tests, frontend production build/lint/48 unit tests and 53 counted original-screen API/browser checks including nine additional acceptance scenarios. Six axe audits reported no violations; one native-select contrast item remains incomplete/manual. Keyboard modal entry, focus loop, Escape and return passed. A temporary SQL fixture with 1,000 organizations/50,000 historical registration rows passed three local 500 ms p95 smoke budgets (measured below 3 ms each). The original-design checker confirms 183 unchanged screen files and unchanged shared CSS/Tailwind. Main database row counts were unchanged across backend regression checks. See [full evidence and scope](stage-10-acceptance.md) and [adopted educational policy](university-project-policy.md). This is not production or government acceptance.
