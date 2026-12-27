# Certificate supersession enum

**Purpose/files:** `migration.sql` adds CertificateStatus.SUPERSEDED to distinguish renewal replacement from legal revocation. No table or historical state is dropped.

**Workflow/use:** Applied with `bun run db:deploy` on local PostgreSQL 19 port 5433. This enum-only migration commits before the next migration references the value in checks/triggers, following PostgreSQL's enum rules.

**Relationships/frontend/example:** A replaced certificate retains its number/application/history and displays SUPERSEDED after the replacement is issued. The organization/admin detail uses the replacement link; public verification returns effective status without private IDs. Stage 9 must map this additional backend state explicitly.

**Verification/modification:** The full chain passed PGlite and real PostgreSQL 19 integrations. This migration is applied history; add new migrations for later changes. See the [certificate guide](../../../docs/certificates.md) and [next migration](../20261226000500_certificate_workflows/README.md).
