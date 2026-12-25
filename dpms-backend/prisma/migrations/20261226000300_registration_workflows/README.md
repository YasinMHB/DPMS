# Registration workflow migration

**Purpose/files:** `migration.sql` extends the existing 56-model database without dropping/replacing tables.

**Fields:** Organization.revision and RegistrationApplication.revision support expectedRevision concurrency checks. RegistrationApplication.draft stores validated partial wizard data separately from immutable submitted versions. OrganizationAmendment.baseRevision detects stale proposals. Document.purpose/applicationId/organizationId bind staged uploads to one registration context with foreign keys.

**Constraints:** Added case-insensitive organization registration uniqueness, one-open-INITIAL-application and one-pending-invitation-per-email indexes, nonnegative revision/object-draft checks and document application/organization consistency. New triggers prevent rewriting file metadata, moving submitted attachment links or changing submitted amendment fields/final decisions. Scan status remains updateable through guarded rescan.

**Workflow/use:** Already applied on PostgreSQL 19 localhost:5433 via `bun run db:deploy`. `bunx prisma migrate status` reports all three migrations applied. Regenerate the client with `bun run db:generate`. No user/demo business seed ran.

**Frontend/relationships/example:** Draft wizard saves update application.draft/revision; submit inserts a RegistrationApplicationVersion and matching DocumentAttachments. A stale amendment based on revision 2 cannot overwrite an organization now at revision 3. A file from another application's draft cannot be attached to this submission even through direct SQL.

**Verification:** Isolated PostgreSQL HTTP tests cover workflows and direct trigger rejection; PGlite executes the full migration chain. Local checks found 56 model tables, 122 foreign keys, 20 CHECK constraints and 17 protection triggers. See [Stage 4 validation](../../../docs/stage-4-validation.md).

**Modification/future:** This is applied migration history: add a new named migration for later changes. Keep catalogue/schema/reference docs synchronized and review PostgreSQL-only guards carefully; Prisma cannot express all of them. Production scanner/storage provisioning is independent of creating these tables.
