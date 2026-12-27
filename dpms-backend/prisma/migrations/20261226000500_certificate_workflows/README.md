# Certificate identity, lifecycle and renewals

**Purpose/files:** `migration.sql` adds accepted certificate identity snapshots, revision and the optional unique self replacement link. It preserves all 56 models and existing rows.

**Relationships/constraints:** Replacement certificates must belong to the same organization; one replacement can supersede one parent. A partial index permits one open renewal per parent. Application kind and renewalOfId must agree. Case-insensitive public identifiers are uniquely indexed. The certificate guard prevents rewriting issued identity/dates/deleting records, invalid transitions/revisions and reinstating revoked/superseded records; supersession must point to a real renewal replacement.

**Legacy backfill:** Existing identity is copied from the latest matching application when available, otherwise the organization's current profile. This is best available metadata, not proof of an unknown past legal name. No real certificate existed in the user's database at migration time. New issuance captures the accepted current identity explicitly.

**Workflow/use:** Already applied to PostgreSQL 19 localhost:5433 after the enum migration. Run `bun run db:generate` for the client and `bunx prisma migrate status` for applied history. No real certificate/payment/invoice or user fixture was created.

**Frontend/example:** Renewed certificate B references its approved renewal application; original A becomes SUPERSEDED with supersededById=B. A's public number/dates/name remain frozen. Direct details/verification use the selected ID/number without another search.

**Verification/modification/future:** The Stage 5 real HTTP integration and earlier auth/registration regressions pass. Add a later reviewed migration for policy/schema changes; never rewrite this applied SQL. Finance-provider reconciliation and official document signing are separate integrations. See [Stage 5 validation](../../../docs/stage-5-validation.md).
