# Committed migrations

**Purpose:** Keep an ordered, reviewable database change history.

**Files:** `migration_lock.toml` fixes PostgreSQL as the provider. [20261226000100_initial](20261226000100_initial/README.md) contains the initial SQL. Prisma later creates one timestamped folder per change.

[20261226000200_session_mfa_proof](20261226000200_session_mfa_proof/README.md) adds the nullable per-session MFA proof required by Stage 3. Both migrations are applied locally on PostgreSQL 19 at localhost:5433. No initial SQL was rewritten and no business/user records were deleted.

[20261226000300_registration_workflows](20261226000300_registration_workflows/README.md) is Stage 4: drafts/revisions, document scope, uniqueness and immutable evidence/amendment guards. All three migrations are now applied on that server. `migrate status` reports up to date; no business/user seed was run.

**Workflow:** Review committed SQL → select intended DATABASE_URL → run `bun run db:deploy` → inspect `bunx prisma migrate status`. Prisma records applied migrations in `_prisma_migrations`. The schema file alone does not apply changes.

**Database relationships:** The initial SQL creates every model relation and additional organization/version/currency integrity rules. It preserves history through foreign keys and triggers. It contains no demo user rows or real secrets.

**Frontend:** All four portals will share this structure; no frontend code is migrated or changed by these commands.

**Example/use:** An empty `dpms_db` receives all 56 tables when deployment succeeds. The initial migration has now been applied and verified on local PostgreSQL 19.0 at localhost:5433. There are 56 application tables plus `_prisma_migrations`, and no application rows yet.

**Future integration:** Each new feature adds a named reviewed migration when structure changes. Production receives committed migrations, not schema pushes or local resets.

**How to modify:** Create a new migration with `bun run db:migrate --name your_change --create-only`, inspect it, then apply. Do not edit this initial migration after any environment applies it. See the [migration guide](../../docs/migration-guide.md).


## Stage 5 update

[Migration 004](20261226000400_certificate_supersession_status/README.md) commits the enum value separately; [migration 005](20261226000500_certificate_workflows/README.md) adds snapshots, links, indexes and immutable lifecycle guards. All five migrations are applied locally: 56 model tables, 124 foreign keys, 23 CHECK constraints and 18 protection triggers. Counts above describe historical checkpoints.


## Stage 6 update

[Migration 006](20261226000600_complaint_workflows/README.md) adds complaint workflow metadata, response source, private document scope and guards. All six migrations are applied locally: 56 model tables, 125 foreign keys, 27 CHECK constraints and 21 protection triggers. Seven category configuration rows were added; no user/complaint/business fixture was seeded. Counts above describe earlier checkpoints.


## Stage 7 update

[Migration 007](20261226000700_compliance_breach_workflows/README.md) adds Stage 7 workflows and CorrectiveActionEvent. All seven migrations are applied on PostgreSQL 19 localhost:5433. Current totals: 57 model tables, 136 FKs, 37 CHECK constraints and 31 protection triggers. No real forms/submissions/incidents were seeded. Existing migration SQL remains unchanged; counts above describe earlier checkpoints.


## Stage 8 update

[Migration 008](20261226000800_finance_notifications_public/README.md) adds finance, delivery/contact history, revisions/scopes and guards. Current totals: eight applied migrations, 62 model tables, 146 FKs, 48 CHECKs and 48 protection triggers. Payments/SMS remain disabled; no business records were seeded. Earlier applied SQL was preserved.
