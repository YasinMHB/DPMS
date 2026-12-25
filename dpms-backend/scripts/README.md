# Maintainer scripts

**Purpose:** Make the reviewed schema and source traceability repeatable without reading or changing database rows.

**Files:** `build-schema.ts` is the model catalogue: fields, enums, relationships and their workflow justification. It emits `schema.prisma`, entity inventory, field reference and relationship diagrams. `inspect-sources.ts` reads the existing original HTML directory and current frontend labels, producing the source inspection. `build-mapping.ts` reads actual mock field names and writes the frontend mapping.

`inspect-database.ts` reads the configured server identity, schema tables and migration history without printing credentials. `--maintenance` connects to the `postgres` maintenance database; `--verify` checks every Prisma model table, counts application rows and reports constraints/history triggers. These are read-only operations. `prepare-local-database.ts` can create an absent local `dpms_db` only after verifying PostgreSQL major 19; it never resets/drops an existing database, migrates tables or seeds data.

**Workflow/use:** From the backend root run `bun scripts/build-schema.ts`, `bun scripts/inspect-sources.ts` or `bun scripts/build-mapping.ts`, then review the diff. Build-schema overwrites its four generated files; it does not connect to PostgreSQL or generate/apply migrations. Inspect/mapping require the neighboring frontend; source inspection optionally reads the neighboring `DPMS_Project_System` extracted templates.

**Database relationships:** The relation builder adds explicit foreign keys, inverse fields and lookup indexes, using UUID business IDs and Better Auth text IDs. `integrity.sql` separately defines PostgreSQL rules that Prisma cannot express.

**Frontend/example:** The complaint `response` mock field maps to append-only ComplaintResponse rows rather than a mutable string. Ninety current form screens and 184 original HTML titles are documented. Loading/error screens do not produce models.

**Future integration:** These are development maintenance tools, not production runtime dependencies. No frontend file is imported by the runtime or seed. A standalone backend deployment needs only schema/migrations/client generation, not the source-inspection scripts.

**Local PostgreSQL example:** `bun scripts/inspect-database.ts --verify` confirms PostgreSQL 19 on port 5433, 56 application tables and zero application rows at this checkpoint. `bun scripts/prepare-local-database.ts` leaves an existing dpms_db unchanged. Use the [migration guide](../docs/migration-guide.md) before applying future SQL. Connection strings and passwords are never printed by these helpers.

**How to modify:** Add/change the catalogue and field descriptions, rebuild and review. Then create a **new** reviewed migration. Never regenerate and replace an applied initial migration. Update source mapping when frontend contracts change.
