# Stage 6 complaint workflows

**Purpose:** Add complaint draft/revision, disclosure and lifecycle metadata, response source and document complaint scope. Preserve submitted data and evidence.

**Files:** migration.sql adds seven Complaint columns, ComplaintResponse.source, Document.complaintId/index/FK, four checks and three protection triggers. No table or enum is added. Seven frontend-derived category configuration rows are inserted only when their codes are absent.

**Workflow/relationships:** SQL protects immutable submitted complaints, valid lifecycle transitions, terminal cases, retained disclosure, request audience/content/transitions and typed evidence case/purpose/author links. Existing append-only triggers protect notes, decisions, replies and status history.

**Applied:** Successfully deployed on PostgreSQL 19 localhost:5433, dpms_db; all six migrations are up to date. No account, complaint or business fixture was created. Existing migration files were not rewritten and the other PostgreSQL server was untouched.

**Use/validation:** Run bun run db:deploy against the intended DATABASE_URL, then bun scripts/verify-complaints-setup.ts. See [Stage 6 validation](../../../docs/stage-6-validation.md) and [API guide](../../../docs/complaints.md).

**Modification/future:** Do not edit applied SQL. Add the next named migration for future changes. Retention/appeal policy and notification delivery are separate future work.

