# Prisma database files

**Purpose:** Describe, migrate and populate the PostgreSQL database.

**Files:** `schema.prisma` contains 62 models/21 enums. `integrity.sql` adds PostgreSQL-only checks, composite foreign keys and append-only history triggers. [migrations](migrations/README.md) contains versioned SQL. `seed.ts` creates consistent fictional rows only after explicit local opt-in. Prisma CLI paths, URL and explicit seed command are in `../prisma.config.ts`.

**Workflow:** Edit the catalogue → rebuild schema/docs → validate → create/review migration → apply to the intended DB → generate client → run opt-in seed. Client generation creates code, not tables. Schema validation checks relationships, not database availability. Migration deployment creates tables; seeding creates rows.

**Stage 3:** `Session.mfaVerifiedAt` is added by its own applied migration. It stores proof for the current session, separate from User.twoFactorEnabled and TwoFactor.verified. Auth session hooks set it only after a successful TOTP/backup-code challenge. Access checks reject older password-only staff sessions. The original migration remains unchanged. Access bootstrap initializes configuration without user/demo accounts; optional seed now resolves role/permission IDs by natural keys to coexist with that configuration.

**Stage 4:** A third migration adds mutable application.draft, revision/baseRevision checks and registration-scoped document metadata. Submitted versions remain typed/immutable. Partial unique indexes prevent duplicate open INITIAL applications/pending invitations, and new SQL guards preserve file metadata, submitted attachments and amendment decisions. The model total stays 56. Those PostgreSQL-only rules live in the new migration, not a rewrite of initial integrity.sql. All three migrations are applied on local PostgreSQL 19.

**Database relationships:** See [entity inventory](../docs/entity-inventory.md), [ER diagrams](../docs/relationships.md) and [every model/field](../docs/model-reference.md). UUIDs are internal business IDs; human references are unique separate fields. Auth IDs remain text for the adapter.

**Frontend:** Models reflect actual mock records and form workflows across all four portals. A draft form allows optional values, while the future submission service must check required fields. UI states are not tables.

**Example/use:** `bun run db:validate`, `bun run db:generate`, `bun run db:deploy`. After configuring local credentials and seed opt-in, `bun run db:seed` inserts Demo Finance, its approved registration, paid invoice and certificate with matching links. Repeating it preserves existing rows and passwords.

**Future integration:** Add service transactions enforcing issuance/payment eligibility, version immutability, scoped access and status transitions. The seed models a fictional scenario, not a real regulatory decision.

**How to modify:** `scripts/build-schema.ts` is the reviewed catalogue and regenerates the schema/reference docs. Follow [migration-guide.md](../docs/migration-guide.md). Preserve PostgreSQL-only constraints in future SQL, and never edit an applied migration or routinely reset a database.


## Stage 5 update

Certificate identity snapshots, revision and same-organization supersession preserve issued evidence; SUPERSEDED is terminal. All five migrations are applied locally. Never modify applied SQL. See [migration history](migrations/README.md) and [certificate rules](../docs/certificates.md).


## Stage 6 update

Complaint draft/revision, frozen submission, disclosure/outcome dates, response source and document complaint scope are implemented. All six migrations are applied locally; the new migration inserts only seven source-derived category configuration rows. Current schema: 56 models/21 enums, 125 foreign keys, 27 CHECKs and 21 protection triggers. See [complaint workflow](../docs/complaints.md).


## Stage 7 update

Current schema is 57 models/21 enums after CorrectiveActionEvent was added. Stage 7 adds immutable definition/submission rules, attempt lineage, corrective event revisions, assessment provenance and document scope. All seven migrations are applied: 136 FKs, 37 CHECKs, 31 protection triggers. The optional demo seed constructs draft definitions/answers before freezing them; it was typechecked and not run. See [guide](../docs/compliance-breaches.md). Earlier counts above are historical.


## Stage 8 update

Current schema: 62 models/21 enums, adding FeeSchedule, PaymentProviderEvent, PaymentRefund, ContactEnquiryReply and DeliveryAttempt. All eight migrations are applied locally: 146 FKs, 48 CHECKs and 48 protection triggers. Prior counts above are historical. No fee schedule/payment/business seed ran. See [Stage 8 guide](../docs/finance-notifications-public.md).
