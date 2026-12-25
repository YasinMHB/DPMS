# Prisma database files

**Purpose:** Describe, migrate and populate the PostgreSQL database.

**Files:** `schema.prisma` contains 56 models/21 enums. `integrity.sql` adds PostgreSQL-only checks, composite foreign keys and append-only history triggers. [migrations](migrations/README.md) contains versioned SQL. `seed.ts` creates consistent fictional rows only after explicit local opt-in. Prisma CLI paths, URL and explicit seed command are in `../prisma.config.ts`.

**Workflow:** Edit the catalogue → rebuild schema/docs → validate → create/review migration → apply to the intended DB → generate client → run opt-in seed. Client generation creates code, not tables. Schema validation checks relationships, not database availability. Migration deployment creates tables; seeding creates rows.

**Database relationships:** See [entity inventory](../docs/entity-inventory.md), [ER diagrams](../docs/relationships.md) and [every model/field](../docs/model-reference.md). UUIDs are internal business IDs; human references are unique separate fields. Auth IDs remain text for the adapter.

**Frontend:** Models reflect actual mock records and form workflows across all four portals. A draft form allows optional values, while the future submission service must check required fields. UI states are not tables.

**Example/use:** `bun run db:validate`, `bun run db:generate`, `bun run db:deploy`. After configuring local credentials and seed opt-in, `bun run db:seed` inserts Demo Finance, its approved registration, paid invoice and certificate with matching links. Repeating it preserves existing rows and passwords.

**Future integration:** Add service transactions enforcing issuance/payment eligibility, version immutability, scoped access and status transitions. The seed models a fictional scenario, not a real regulatory decision.

**How to modify:** `scripts/build-schema.ts` is the reviewed catalogue and regenerates the schema/reference docs. Follow [migration-guide.md](../docs/migration-guide.md). Preserve PostgreSQL-only constraints in future SQL, and never edit an applied migration or routinely reset a database.
