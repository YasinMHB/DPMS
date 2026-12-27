# DPMS backend — workflows, finance and supporting APIs

This is the Bun/Express backend for the Somali Data Protection Management System. The database foundation, Stage 3 authentication/server permissions and Stage 4 organization/registration, Stage 5 certificate, Stage 6 complaint/investigation, Stage 7 compliance/breach and Stage 8 finance/notification/supporting workflows are implemented locally. The adjacent `../dpms-frontend` now defaults to real API sessions and workflows through the Stage 9 same-origin proxy. See [frontend integration](docs/frontend-integration.md) and [validation](docs/stage-9-validation.md). The original design screens are the default UI, with real API adapters; only mock interactions require explicit development demo mode.

**Local database status:** All eight migrations, including Stage 8 finance/publication/delivery guards, are applied to **PostgreSQL 19.0 at localhost:5433**, database `dpms_db`, schema `public`. All 62 model tables plus `_prisma_migrations` remain, with 146 foreign keys, 48 CHECK constraints and 48 protection triggers. Access configuration remains 8 roles/25 permissions/80 grants; no user/business demo seed was run. Start with [authentication/first-admin setup](docs/authentication.md), then [registration APIs](docs/organizations-registration.md), [certificates](docs/certificates.md), [complaints](docs/complaints.md) and [current validation](docs/stage-8-validation.md). Local upload mode explicitly marks files unscanned; production requires configured ClamAV.

## Recommended reading order

1. This README for setup and project structure.
2. [Database design](docs/database-design.md) for the workflow and key decisions.
3. [Entity inventory](docs/entity-inventory.md) and [relationship diagrams](docs/relationships.md).
4. [Every model and field](docs/model-reference.md).
5. [Frontend mapping](docs/frontend-database-mapping.md) and [source inspection](docs/source-inspection.md).
6. [Migration guide](docs/migration-guide.md), then [validation report](docs/validation-report.md).
7. [Authentication guide](docs/authentication.md), [implemented permission matrix](docs/access-policy.md), [Stage 3 results](docs/stage-3-validation.md) and [remaining stages](docs/remaining-stages.md).
8. Folder guides: [src](src/README.md), [configuration](src/config/README.md), [shared library](src/lib/README.md), [modules](src/modules/README.md), [auth](src/modules/auth/README.md), [access](src/modules/access/README.md), [Prisma](prisma/README.md), [migrations](prisma/migrations/README.md), [scripts](scripts/README.md), [tests](tests/README.md), [docs](docs/README.md).
9. Stage 4: [organization/registration APIs](docs/organizations-registration.md), [fictional full form](docs/registration-example.json), [organizations](src/modules/organizations/README.md), [registrations](src/modules/registrations/README.md), [documents](src/modules/documents/README.md), [middleware](src/middleware/README.md), [Stage 4 results](docs/stage-4-validation.md).

## Technology stack

| Installed technology | Role |
|---|---|
| Bun 1.5.0 | Runtime, package manager and test runner |
| TypeScript 7.1.2 | Static checking; Bun executes the source directly |
| Express 5.3.0 | HTTP foundation |
| PostgreSQL | Relational database; PostgreSQL 19 detected locally |
| Prisma CLI/client/adapter-pg 7.10.1 | Schema, migrations, generated queries and PostgreSQL driver integration |
| Better Auth 1.7.32 | Auth endpoints, credential hashing, sessions, verification, reset and two-factor lifecycle |
| Nodemailer 11.2.0 | Prepared SMTP delivery; local development uses a private file outbox |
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
    modules/auth/       Better Auth instance/options, mail outbox and SMTP
    modules/access/     roles, permission policy, server guards and access APIs
    modules/organizations/  setup, contacts, members, invitations and amendments
    modules/registrations/  drafts, versions, staff review and information requests
    modules/documents/      private uploads, scanning and authorized downloads
    middleware/         shared real-session and mutation-origin checks
    app.ts              Express, /health, /api/auth and access routes
    server.ts           listener and shutdown
  prisma/
    schema.prisma       56 relational models and 21 enums
    integrity.sql       custom PostgreSQL constraints/triggers
    migrations/         initial, MFA-proof and registration workflow SQL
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
| BETTER_AUTH_SECRET | At least 32 random characters; signing/encryption secret. Never commit or print it in logs. |
| BETTER_AUTH_URL | Auth server base URL, e.g. http://localhost:5000. |
| SEED_DEMO_DATA | Explicit opt-in for local fictional seeding; defaults false. |
| MAIL_TRANSPORT | `outbox` (selected locally) or `smtp`. Production requires SMTP. |
| MAIL_FROM | Sender email; local default no-reply@dpms.example. |
| SMTP_HOST / SMTP_PORT | SMTP server/port when enabled; default port 587. |
| SMTP_SECURE | true for implicit TLS; false requires STARTTLS. |
| SMTP_USER / SMTP_PASSWORD | Optional SMTP credentials, supplied together. |
| DOCUMENT_SCAN_MODE | `development` explicitly marks uploads LOCAL_UNSCANNED; `clamav` performs scanning. Production requires clamav. |
| CLAMAV_HOST / CLAMAV_PORT | Private clamd endpoint; defaults 127.0.0.1:3310. A real daemon/signature database must be provisioned separately. |

The app's health handler can run independently; normal server startup validates auth/mail settings. Real authentication uses the configured database and delivery adapter. Local outbox messages are saved in ignored `.local/mail/`, never served over HTTP. Read [authentication.md](docs/authentication.md) for production guards, exact defaults and full setup.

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
bun run access:bootstrap
# Optional fictional records only: set NODE_ENV=development, SEED_DEMO_DATA=true first
# bun run db:seed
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
| `bun run access:bootstrap` | Add baseline roles/permissions and grants; creates no users. |
| `bun run access:initial-admin --email verified@example.test` | Promote an existing verified account once in local development; MFA enrollment is still required. |
| `bun run test:auth:integration` | Real HTTP/PostgreSQL auth and permission tests in a temporary isolated database. |
| `bun run test:workflows:integration` | Real organization/registration/review/file workflow tests in isolated temporary PostgreSQL/storage. |
| `bun scripts/verify-auth-setup.ts` | Read-only local auth HTTP, schema, access configuration and user-count checks. |
| `bun scripts/verify-workflows-setup.ts` | Read-only Stage 4 column/account/business counts and current scan-mode check. |

The initial SQL already exists; use deploy for first setup. Do not create a second initial migration. If starting a separate brand-new project without committed migrations, the equivalent development command is `bun run db:migrate --name initial --create-only`, followed by SQL review and `bun run db:migrate`.

## Run the foundation

```powershell
bun run dev
# In another PowerShell terminal:
Invoke-RestMethod http://localhost:5000/health
```

The response is `{"status":"ok","service":"dpms-backend"}`. It confirms the HTTP process, not database readiness. `/api/auth/ok` confirms auth liveness. `/api/me` requires a real session. `bun run start` runs without file watching. Auth/access and first-admin instructions are in [authentication.md](docs/authentication.md); real organization/registration/upload/review contracts are in [the Stage 4 guide](docs/organizations-registration.md). Certificate/complaint/compliance/finance APIs remain later stages.

## Development accounts

After a successful seed, all four accounts use `DpmsDemo2026!Local`:

| Role | Email |
|---|---|
| Citizen | citizen@dpms.example |
| Organization administrator | organization@dpms.example |
| DPA officer | officer@dpms.example |
| System administrator | admin@dpms.example |

The seed calls Better Auth's supported `hashPassword`, then inserts a provider `credential` Account linked to User. It creates no plaintext credential records or predictable verification codes. Staff must enroll and verify TOTP before privileged access. These optional test credentials work with backend auth after seeding; they do **not** log into today's mock frontend. Existing seed passwords are preserved on rerun, and seed role/permission lookups coexist with access bootstrap. Human references use a separate `DEMO-` prefix. No seed accounts have been inserted on the user's main database.

The seed includes one consistent fictional organization, an issued approved registration, certificate, citizen complaint, request/reply, compliance review/corrective action, breach assessment, invoice/item/payment/receipt, policy, news, notification/preferences, contact enquiry and audit event. It seeds no fake uploaded objects or live delivery records. It does not change existing rows or delete data.

## Database updates and troubleshooting

Edit `scripts/build-schema.ts`, rebuild, validate, generate a named development migration with `--create-only`, review SQL, apply, regenerate the client, then update docs/seed. Preserve custom integrity SQL and append-only triggers. Full commands and common PostgreSQL credentials, missing-database, migration, client-generation and environment errors are in [migration-guide.md](docs/migration-guide.md).

All three migrations are applied on PostgreSQL 19, localhost:5433. Schema/client/TypeScript and isolated checks passed, with real HTTP auth and Stage 4 workflow tests in fresh temporary PostgreSQL databases. No test users, business records or uploaded fixtures were placed in dpms_db. See [Stage 4 evidence](docs/stage-4-validation.md); earlier validation reports preserve the preceding checkpoints.

## Next development phase

Next is Stage 5: certificate eligibility, issuance, renewals and public verification. Stage 4 approval does not issue a certificate or invoice. Subsequent stages cover complaints, compliance/breaches, finance/notifications and frontend integration. Real ClamAV, production storage/SMTP, final regulatory policy and deployment proxy/shared-rate-limit configuration remain explicit environment/policy work. Keep READMEs/contracts/tests synchronized.


## Stage 5 update

See [certificate APIs](docs/certificates.md), [module guide](src/modules/certificates/README.md) and [Stage 5 validation](docs/stage-5-validation.md). Production requires CERTIFICATE_PAYMENT_PROVIDERS. Payment-provider reconciliation and legal tariffs remain Stage 8; official signed PDFs await policy/credentials. No real certificate, invoice, payment or user was created. Run bun run test:certificates:integration and bun scripts/verify-certificates-setup.ts. Next is Stage 7.


## Stage 6 update

Read [complaint APIs](docs/complaints.md), [module guide](src/modules/complaints/README.md), [fictional intake example](docs/complaint-example.json) and [validation](docs/stage-6-validation.md). Stage 6 includes private intake, tracking, independent assigned officers, investigation evidence/notes, targeted requests/replies, consent-gated disclosure, decisions and closure. The migration adds seven category configuration rows and no real accounts/cases. Run bun run test:complaints:integration and bun scripts/verify-complaints-setup.ts. Next: Stage 7 compliance and breaches.


## Stage 7 update

Read [compliance/breach APIs](docs/compliance-breaches.md), [validation](docs/stage-7-validation.md), [compliance](src/modules/compliance/README.md), [breaches](src/modules/breaches/README.md) and [shared regulatory workflows](src/modules/regulatory/README.md). Questionnaire publication, all seven answer types, immutable revised attempts, corrective evidence history and breach assessment/follow-up/closure are implemented. Run bun run test:regulatory:integration and bun scripts/verify-regulatory-setup.ts. No real forms/filings/incidents were created. Current next stage: 8 finance/notifications/supporting APIs.


## Stage 8 update

Read [Stage 8 APIs](docs/finance-notifications-public.md), [validation](docs/stage-8-validation.md), [finance](src/modules/finance/README.md), [notifications](src/modules/notifications/README.md), [content](src/modules/content/README.md), [contact](src/modules/contact/README.md) and [reporting](src/modules/reporting/README.md). Payments stay disabled until provider/approved fees are confirmed; private workflow outbox is selected, SMTP ready and SMS disabled. No actual fees, payments or messages were created. Run bun run test:support:integration and bun scripts/verify-support-setup.ts. bun run notifications:process is read-only by default. Next: Stage 9.


## Stage 10 university project acceptance

Technical acceptance completed locally with all six backend integration suites (850 assertions), 53 counted original-screen browser/API checks and nine additional acceptance scenarios, six automated accessibility audits, keyboard-dialog checks, and a synthetic 50,000-registration query benchmark. All 183 original frontend screen files, shared CSS and Tailwind remain unchanged. The project owner adopted a documented educational policy based on DPA references and marked university assumptions. See [Stage 10 evidence and limitations](docs/stage-10-acceptance.md) and [project policy](docs/university-project-policy.md). No production deployment, real payment/SMS activation or main-data seed was performed. Next: Stage 11 planning.
