# Initial regulatory schema migration

**Purpose/files:** `migration.sql` creates 56 DPMS tables, enum types, indexes, foreign keys and history protection. Its first section was generated with Prisma 7.10.1 `migrate diff --from-empty --to-schema prisma/schema.prisma --script`; its final section is the reviewed `prisma/integrity.sql`.

**Workflow/use:** Set the intended development DATABASE_URL, inspect the SQL and run `bun run db:deploy` from the backend root. Do not execute this SQL a second time manually after Prisma deploy records it.

**Relationships/frontend:** Shared User/Organization records connect registration, certificates, complaints, compliance, breaches, finance and communication for the four portals. Examples include a certificate whose application must belong to the same organization and a response whose question/submission versions must agree.

**Verification:** The migration executes successfully in an isolated PGlite PostgreSQL instance and has now also been applied to the user's local PostgreSQL 19.0 server at localhost:5433, database dpms_db. All 56 model tables and 14 history-protection triggers were verified, and Prisma reports up to date. See [validation report](../../../docs/validation-report.md).

**Future changes/modification:** Treat this migration as immutable after deployment. Add a later named migration for changes, including any modification to the custom checks/triggers. Never use database deletion to resolve drift.
