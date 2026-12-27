# Shared library

**Purpose:** Small infrastructure helpers shared across future business modules.

**Files:** `prisma.ts` creates one lazy Prisma client and disconnects it safely. `references.ts` allocates unique human references atomically using ReferenceCounter. `certificates.ts` computes effective expiry/status without writing a stale EXPIRED flag.

`workflows.ts` supplies Stage 4's serializable transaction wrapper, transaction-aware organization membership checks, independent-reviewer conflict check, safe audit writes, registration notification fan-out and bounded pagination. Pass the active transaction client to helpers so business changes/history/audit either commit together or roll back together. Audit callers supply only approved identifiers, field names and statuses, never full bodies, invitation tokens or file contents. In-app notifications are stored now; external event delivery remains Stage 8.

**Workflow:** A service obtains `getPrisma()`, opens a transaction, allocates a reference and inserts its record/history together. Certificate projections compute status on read. App shutdown disconnects the shared client.

**Database relationships:** ReferenceCounter has a unique `(prefix, year)` pair. Certificate points to Organization, RegistrationApplication and issuing User. The helper does not enforce issuance eligibility; that belongs in the future certificate service transaction.

**Frontend:** References identify complaints, applications and invoices in trackers. Certificate status serves public verification and organization/admin detail screens. Direct selected-certificate navigation uses UUID or public number.

**Example/use:** Once a database is configured, a future service can use:

```ts
await getPrisma().$transaction(async tx => {
  const reference = await nextReference(tx, "CMP");
  return tx.complaint.create({
    data: { reference, citizenId: authenticatedUser.id,
      channels: [], personalDataCategories: [], impactTypes: [], requestedActions: [] },
  });
});
```

This example assumes authenticated ownership and draft validation have already run. A certificate with ACTIVE state and expiry `2025-01-01` displays EXPIRED today; a SUSPENDED one stays SUSPENDED.

**Future integration:** Add shared code only when multiple modules need it. Storage, publication and permission helpers need their own tests and documentation when implemented.

**How to modify:** Run `bun test` after changing certificate boundary rules. Keep reference allocation inside the creation transaction; never replace it with record counts.


## Stage 5 update

Certificate expiry projection preserves SUSPENDED, REVOKED and SUPERSEDED ahead of elapsed expiry. notifyOrganization accepts an optional NotificationType; the default remains REGISTRATION and certificate events pass CERTIFICATE explicitly. Decisions append audit/history transactionally.


## Stage 8 update

notifyOrganization now records organization scope and external eligibility for controlled generic notifications; the inbox/worker recheck current membership and workflow permission. public-limiter.ts provides bounded direct-socket-IP process-local limiting for supporting public/contact endpoints. Existing transaction/audit/reference helpers are reused by finance and reports; no real sender is invoked inside business transactions.
