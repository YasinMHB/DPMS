# Stage 7 compliance and breach workflows

**Purpose:** Add immutable publication/submission rules, revised attempt lineage, ordered corrective evidence rounds and breach assessment provenance.

**Files:** migration.sql is an additive transaction. It adds CorrectiveActionEvent and typed attachment linkage, version snapshots/revisions, question evidence/date format, compliance draft/previousId, corrective reviewer/revision, breach draft/closure/revision and assessment version/basedOnRevision/shared summary. Document gains same-organization submission/breach/corrective contexts. Partial uniqueness limits open compliance attempts.

**Relationships/guards:** Definition/question/option guards freeze published versions; submitted answers/attempts, corrective instructions, original breaches, requests and typed attachments are protected. The new event history is append-only. Existing history triggers remain. There are 57 model tables, 136 FKs, 37 CHECK constraints and 31 protection triggers after migration.

**Legacy handling:** Version title/description snapshots use the current parent identity as the best available value. Assessment ordinals are assigned deterministically by prior timestamps/ID. Only while assigning the new ordinal metadata does the transaction temporarily disable that table's preserve_history trigger; it reenables it before commit. No findings/decisions/report facts are rewritten. The main local database had no such business rows.

**Applied:** Successfully deployed on PostgreSQL 19 localhost:5433, dpms_db. All seven migrations are up to date. No seed, form, filing, action or incident was created; earlier applied SQL and the other server were unchanged.

**Use/future:** bun run db:deploy then bun scripts/verify-regulatory-setup.ts. See [API guide](../../../docs/compliance-breaches.md) and [validation](../../../docs/stage-7-validation.md). Never edit applied SQL; future policy/model changes need a new reviewed migration. Finance/delivery follows in Stage 8.

