# DPMS backend foundation

This is the Bun/Express backend and PostgreSQL database foundation for the Somali Data Protection Management System. The adjacent `../dpms-frontend` remains operational with its existing mock services. This phase provides a health endpoint, 56-model Prisma schema, reviewed initial migration SQL, development seed and learning documentation. Authentication endpoints and business REST APIs are the next phase.

**Local database status:** Initial migration applied successfully to **PostgreSQL 19.0 at localhost:5433**, database `dpms_db`, schema `public`. All 56 DPMS tables plus `_prisma_migrations` are present. No demo rows have been inserted. In pgAdmin 4, refresh the PostgreSQL 19 server's Databases tree, then open `dpms_db → Schemas → public → Tables`. See [remaining stages](docs/remaining-stages.md).

## Recommended reading order

1. This README for setup and project structure.
2. [Database design](docs/database-design.md) for the workflow and key decisions.
3. [Entity inventory](docs/entity-inventory.md) and [relationship diagrams](docs/relationships.md).
4. [Every model and field](docs/model-reference.md).
5. [Frontend mapping](docs/frontend-database-mapping.md) and [source inspection](docs/source-inspection.md).
6. [Migration guide](docs/migration-guide.md), then [validation report](docs/validation-report.md).
7. Folder guides: [src](src/README.md), [configuration](src/config/README.md), [shared library](src/lib/README.md), [modules](src/modules/README.md), [auth preparation](src/modules/auth/README.md), [Prisma](prisma/README.md), [migrations](prisma/migrations/README.md), [scripts](scripts/README.md), [tests](tests/README.md), [docs](docs/README.md).

## Technology stack

| Installed technology | Role |
|---|---|
| Bun 1.5.0 | Runtime, package manager and test runner |
| TypeScript 7.1.2 | Static checking; Bun executes the source directly |
| Express 5.3.0 | HTTP foundation |
| PostgreSQL | Relational database; PostgreSQL 19 detected locally |
| Prisma CLI/client/adapter-pg 7.10.1 | Schema, migrations, generated queries and PostgreSQL driver integration |
| Better Auth 1.7.32 | Credential hashing and prepared adapter/two-factor configuration |
| Zod 4.6.7 | Runtime environment validation; future API schemas |
| pg, dotenv, cors, helmet | PostgreSQL driver, local environment loading, browser origin policy and HTTP headers |
| PGlite 0.6.4 (development only) | Isolated PostgreSQL WASM migration checks without using the user's DB |

The exact dependency graph is recorded in `bun.lock`. Prisma packages are pinned together. The registry advertised CLI 8.0.1, but matching client and adapter packages were unavailable, so the working 7.10.1 set was selected. Prisma 7 configuration uses `prisma.config.ts`; the URL belongs there, not in the schema datasource. A later major-version upgrade must review all three packages together.

## Folder structure and configuration

```text
dpms-backend/
  src/
    config/             environment and database adapter
    generated/prisma/   generated client (ignored; regenerate locally)
    lib/                shared Prisma client, references, certificate status
    modules/auth/       unmounted Better Auth options preparation
    app.ts              Express configuration and /health
    server.ts           listener and shutdown
  prisma/
    schema.prisma       56 relational models and 21 enums
    integrity.sql       custom PostgreSQL constraints/triggers
    migrations/         initial SQL and migration lock
    seed.ts             opt-in fictional development records
  scripts/              schema/docs catalogue and source/mapping tools
  tests/                HTTP/auth compatibility/certificate/SQL checks
  docs/                 design, models, mapping and setup explanations
  prisma.config.ts      Prisma paths, CLI datasource and explicit seed command
  tsconfig.json         strict TypeScript checking, no emitted build
  package.json          scripts and dependencies
  bun.lock              reproducible dependency versions
  .env.example          shareable configuration template
  .env                  local ignored configuration
  .gitignore            excludes secrets, dependencies and generated files
```

Only folders containing implemented work are created. There are no empty route/controller/module placeholders.

## Database design

Shared users connect to global roles/permissions and organization-scoped memberships. Organizations have registration applications and immutable submitted versions, reviews, amendments and certificate history. Citizens submit complaints with evidence, requests, replies, investigation notes and decisions. Organizations submit versioned compliance answers and breach reports for DPA review. Invoices/payments/attempts/receipts preserve finance records. Documents, notifications and audit logs support all workflows.

Introduction Portal uses published news, registered organization/policy projections, contact enquiries and public certificate lookup. Citizens use account, directory, policy, complaint and notification records. Organizations use memberships, registration, certificates, compliance, breaches, complaints, DPA requests and finance. DPA Admin reviews and manages those records with server permissions and audit history.

Read [database-design.md](docs/database-design.md) for expiry computation, regulatory deletion protection, exact money, cross-record constraints and unresolved DPA policy. UI loading/error/success variants do not get their own tables.

## Prerequisites and installation

Use PowerShell with Bun, a supported Node installation for the Prisma CLI, and a running PostgreSQL server. From the workspace root:

```powershell
Set-Location .\dpms-backend
bun --version
node --version
bun install --frozen-lockfile
# Only when .env is absent:
Copy-Item .env.example .env
notepad .env
```

See [the migration guide](docs/migration-guide.md) for installing/verifying Bun, generating a secret, safely creating `dpms_db`, escaping password URL characters and handling an existing database. `.env` already contains the user's working PostgreSQL 19 connection on port 5433; preserve it rather than replacing it.

## Environment variables

| Variable | Meaning |
|---|---|
| DATABASE_URL | Intended PostgreSQL database connection; local example `postgresql://postgres:YOUR_PASSWORD@localhost:5433/dpms_db?schema=public`. Replace the placeholder on a new setup; preserve the current working `.env`. |
| PORT | HTTP port; default 5000. |
| NODE_ENV | development, test or production; seed requires explicit development. |
| FRONTEND_URL | Exact browser origin allowed by CORS; default http://localhost:3000. |
| BETTER_AUTH_SECRET | At least 32 random characters; future signing/encryption secret. Never commit or print it in logs. |
| BETTER_AUTH_URL | Future auth server base URL, e.g. http://localhost:5000. |
| SEED_DEMO_DATA | Explicit opt-in for local fictional seeding; defaults false. |

The health endpoint can run without a database. Creating a Prisma client requires a real configured URL. Auth options additionally require a valid secret/base URL and delivery callbacks. This distinction lets you check the foundation while setting up PostgreSQL.

## PostgreSQL setup and Prisma commands

First verify/create the intended database without overwriting any existing data:

```powershell
pg_isready -h localhost -p 5433
psql -h localhost -p 5433 -U postgres -d postgres -W -c "SELECT datname FROM pg_database WHERE datname = 'dpms_db';"
# Only if no database exists:
psql -h localhost -p 5433 -U postgres -d postgres -W -c "CREATE DATABASE dpms_db;"
```

After editing `.env`:

```powershell
bun run db:validate
bun run db:generate
bunx prisma migrate status
bun run db:deploy
# Set NODE_ENV=development and SEED_DEMO_DATA=true in .env before seeding:
bun run db:seed
bun run db:studio
```

| Command | Purpose |
|---|---|
| `bun run db:validate` | Check Prisma syntax and relationships without a DB connection. |
| `bun run db:generate` | Generate the ignored TypeScript query client. |
| `bun run db:migrate --name your_change --create-only` | Create a future development migration for review; requires a dev/shadow DB. |
| `bun run db:migrate` | Apply pending development migrations; inspect drift prompts and decline resets. |
| `bun run db:deploy` | Apply committed migration SQL to the selected database. |
| `bun run db:seed` | Explicitly run the guarded fictional seed. |
| `bun run db:studio` | Inspect records in Prisma's database UI. |
| `bun run typecheck` / `bun test` | Check TypeScript and the focused foundation tests. |

The initial SQL already exists; use deploy for first setup. Do not create a second initial migration. If starting a separate brand-new project without committed migrations, the equivalent development command is `bun run db:migrate --name initial --create-only`, followed by SQL review and `bun run db:migrate`.

## Run the foundation

```powershell
bun run dev
# In another PowerShell terminal:
Invoke-RestMethod http://localhost:5000/health
```

The response is `{"status":"ok","service":"dpms-backend"}`. It confirms the HTTP process, not database readiness. `bun run start` runs without file watching. Unknown paths return JSON 404; invalid JSON returns 400. Business routes and `/api/auth` do not exist yet.

## Development accounts

After a successful seed, all four accounts use `DpmsDemo2026!Local`:

| Role | Email |
|---|---|
| Citizen | citizen@dpms.example |
| Organization administrator | organization@dpms.example |
| DPA officer | officer@dpms.example |
| System administrator | admin@dpms.example |

The seed calls Better Auth's supported `hashPassword`, then inserts a provider `credential` Account linked to User. It creates no plaintext credential records or predictable verification codes. It intentionally leaves 2FA disabled until each account enrolls through the future auth plugin. These are database test credentials, usable through Better Auth after the next phase implements the handler; they do **not** log into today's mock frontend. Existing seed passwords are preserved on rerun. The schema/default seed IDs are stable, and seed references use a separate `DEMO-` prefix.

The seed includes one consistent fictional organization, an issued approved registration, certificate, citizen complaint, request/reply, compliance review/corrective action, breach assessment, invoice/item/payment/receipt, policy, news, notification/preferences, contact enquiry and audit event. It seeds no fake uploaded objects or live delivery records. It does not change existing rows or delete data.

## Database updates and troubleshooting

Edit `scripts/build-schema.ts`, rebuild, validate, generate a named development migration with `--create-only`, review SQL, apply, regenerate the client, then update docs/seed. Preserve custom integrity SQL and append-only triggers. Full commands and common PostgreSQL credentials, missing-database, migration, client-generation and environment errors are in [migration-guide.md](docs/migration-guide.md).

Schema validation, client generation, TypeScript and isolated checks succeeded. After local credentials were configured, the initial migration was also **applied and verified on PostgreSQL 19, localhost:5433**. The database currently has **zero application rows**; seeding was not requested during migration. See the evidence in [validation-report.md](docs/validation-report.md).

## Next development phase

Implement Better Auth delivery/session/MFA and server permissions first, then registration reviews, certificate verification/issuance, citizen complaints, compliance/breaches and finance/notifications. Each module should add its own README, request validation and meaningful integration checks. Connect frontend services only after the backend contracts exist. Confirm legal deadlines, fees, retention, consent wording and permission matrices with the project owner before encoding them as production policy.
