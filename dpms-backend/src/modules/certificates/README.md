# Certificates

**Purpose:** Enforce document/review/fee eligibility, issue immutable certificate records, manage their status and renewal chain, and expose a minimal public verification result.

**Files:** `certificate-policy.ts` checks renewal parent state and exact-decimal invoice/payment/attempt/receipt evidence. `certificate-service.ts` implements eligibility, fee holds, issuance/idempotency, private reads/lists, status decisions, renewal drafts and public projections. `certificate-routes.ts` mounts authenticated/public endpoints and a bounded direct-IP verification limiter. `src/config/certificates-env.ts` supplies the production ledger-provider allowlist. Expiry projection is shared with `src/lib/certificates.ts`.

**Workflow:** Independent MFA staff checks an approved application/version, accepted organization, scoped scan evidence and actual private object integrity. Ledger evidence must settle every required invoice. A transaction allocates the number, freezes accepted identity/dates, appends status history/audit, marks the application ISSUED and creates notification recipients. A replay returns the existing same-terms record rather than creating another certificate. Lifecycle decisions require current revision/reason; revoked/superseded are terminal. No certificate row is deleted or given a new date by an update.

**Models:** Certificate links Organization, RegistrationApplication and issuer User. Frozen name/registration and self supersededBy link preserve historical identity/replacement. CertificateStatusHistory is append-only. Renewals are existing RegistrationApplication records with kind=RENEWAL/renewalOfId, using Stage 4 version/review/document/request tables. Invoice/InvoiceItem/Payment/PaymentAttempt/Receipt provide fee evidence; this module reads them but does not create a finance/provider API. ReferenceCounter, AuditLog and Notification/Recipient support traceability.

**Frontend:** Introduction verification/search states, organization certificate/details/renewal states and DPA issuance decision, certificate detail and renewal queue. Selected records are direct UUID/number lookups, never an extra mandatory search. Public output contains only accepted identity, public number, dates and effective status. Frontend mocks remain until Stage 9; add explicit revoked/superseded mappings then.

**Example/use:** GET `/api/public/certificates/DPA-CERT-2026-0001` requires no login and returns only the public projection if that record exists. Staff inspect `/api/staff/registrations/:id/certificate-eligibility`; a missing invoice or a PAID flag without payment/receipt evidence blocks issuance. Complete [contracts, PowerShell and policy](../../../docs/certificates.md) are documented separately.

**Renewal:** Eligible active/expired parents retain their status and organization's registration during submission/review/return/rejection. Fresh declarations and uploaded evidence are required. Replacement issuance needs its own fee evidence, extends expiry, creates a new number and marks the old record SUPERSEDED. A suspended/revoked/superseded parent cannot be renewed/issued through this path.

**Security/integrity:** Membership/global permission and current-session MFA checks come from the existing access boundary; issuer/reviewer affiliation is rejected. Casefold exact SQL uses bound parameters and public wildcard input is rejected. Public responses contain no internal IDs/private evidence/reasons. The limiter ignores forwarded headers and is process-local; deploy shared/trusted-proxy configuration deliberately. File reads are bounded by Stage 4 document limits and performed against the current local adapter; rework preflight/lease strategy before introducing high-latency remote storage into issuance transactions.

**Modification:** Keep catalogue/schema/migrations, status projection, financial evidence policy and regression cases synchronized. A new status requires API/frontend mapping and SQL guard review. Do not edit applied migrations, add a client-paid bypass or use floating point amounts. The production provider allowlist alone does not reconcile a gateway; Stage 8 must populate trustworthy settlement records.

**Future integration:** Signing/official PDF rendering needs approved DPA policy and a real signer. No seal/signature/official document is fabricated now. Configure validity policy, fees/waivers, external providers, production scanning/storage and publication scope before release. Next business module is complaints; update this README/contracts/tests with future changes.


## Stage 8 update

[Stage 8 finance](../finance/README.md) now supplies invoice/reconciliation infrastructure. certificate-policy.ts subtracts refunds and requires matched normalized success evidence for production/published-schedule invoices. The default real gateway remains disabled pending provider/approved fees. Existing isolated fixtures were updated to preserve verified-event evidence and terminal refunded payments.
