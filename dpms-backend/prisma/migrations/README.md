# Committed migrations

**Purpose:** Keep an ordered, reviewable database change history.

**Files:** `migration_lock.toml` fixes PostgreSQL as the provider. [20261226000100_initial](20261226000100_initial/README.md) contains the initial SQL. Prisma later creates one timestamped folder per change.

**Workflow:** Review committed SQL → select intended DATABASE_URL → run `bun run db:deploy` → inspect `bunx prisma migrate status`. Prisma records applied migrations in `_prisma_migrations`. The schema file alone does not apply changes.

**Database relationships:** The initial SQL creates every model relation and additional organization/version/currency integrity rules. It preserves history through foreign keys and triggers. It contains no demo user rows or real secrets.

**Frontend:** All four portals will share this structure; no frontend code is migrated or changed by these commands.

**Example/use:** An empty `dpms_db` receives all 56 tables when deployment succeeds. The initial migration has now been applied and verified on local PostgreSQL 19.0 at localhost:5433. There are 56 application tables plus `_prisma_migrations`, and no application rows yet.

**Future integration:** Each new feature adds a named reviewed migration when structure changes. Production receives committed migrations, not schema pushes or local resets.

**How to modify:** Create a new migration with `bun run db:migrate --name your_change --create-only`, inspect it, then apply. Do not edit this initial migration after any environment applies it. See the [migration guide](../../docs/migration-guide.md).
