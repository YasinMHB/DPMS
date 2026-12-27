# Stage 5: certificates and public verification

Stage 5 implements backend issuance eligibility, certificate records, direct details/public lookup, renewal applications and status decisions. The source is the actual three-condition issuance screen, certificate detail/verification states, organization renewal states and DPA renewal management screens. The frontend remains on mocks until Stage 9.

## Issuance rules

An independent MFA-verified staff account with `certificates.issue` can issue only when all of these checks succeed in one serializable transaction:

1. The application is APPROVED or PENDING_FEE, with an approval timestamp and documentsComplete=true.
2. Its latest immutable submitted version has an APPROVED review and the required identity fields. The organization is REGISTERED and not archived.
3. Both mandatory document categories belong to that application, have acceptable scan state, exist in private storage and still match their recorded size/digest. Production requires CLEAN. Local development follows the explicitly unscanned/acknowledged registration-review policy from Stage 4; it does not pretend an antivirus scan occurred.
4. At least one non-VOID, positive invoice is linked to this exact application. Every non-VOID application invoice must be PAID, issued, correctly itemized and covered by successful non-refunded payments in the same currency. Each counted payment needs a dated settlement, receipt and latest successful provider attempt/reference. Future-dated records do not qualify. A paid flag alone, partial payment, failed attempt, refund or an older application's invoice cannot pass.
5. For a renewal, the parent remains renewable and the replacement expiry extends beyond the parent's expiry.

Amounts use Prisma Decimal arithmetic, including split payments such as fictional test amounts 0.10 + 0.20 = 0.30. No floating point sum, guessed tariff, zero-fee exemption, `feePaid` request flag or development payment bypass is implemented. The check validates the application's recorded ledger evidence, not the correctness of an unconfirmed legal tariff or an external bank/gateway response. Stage 8 must implement approved fees, provider/webhook reconciliation and finance APIs.

**Production fee configuration:** `CERTIFICATE_PAYMENT_PROVIDERS` is a comma-separated allowlist of reconciled ledger provider names. In production an empty list blocks new issuance with PAYMENT_PROVIDER_CONFIGURATION_REQUIRED. Development permits fixture ledger provider names but still requires all evidence above. Merely configuring a name does not integrate a gateway. This stage creates no invoices/payments and offers no endpoint to mark a fee paid.

With today's empty local billing database, real application issuance will intentionally remain blocked until the finance workflow provides valid records. Integration tests create their own fictional billing records in a separate temporary database; no such records were inserted into dpms_db.

## Certificate identity, dates and history

The server generates the certificate number using the atomic yearly DPA-CERT reference counter and an independent VER reference. Both identifiers support case-insensitive indexed exact lookup. They are public references, not authentication secrets. The server sets issuedAt to the current time. Staff must supply an explicit future expiresAt; no statutory duration/grace period is invented. Dates are ISO UTC timestamps and expiry is an exclusive instant.

At issuance, the accepted current organization name/registration number are copied into the certificate, including any approved profile amendments. They remain frozen when the current profile changes. The certificate still links its approved application and issuer. PostgreSQL prevents rewriting issued identity/dates or deleting records. Corrections requiring a replacement follow an explicit new regulatory workflow, not an update to a previously issued number/date.

Each application can issue at most one certificate. Repeating issuance with the same expiry returns that original record (200) without a new number/history row; different terms return 409. A replay never reinstates or replaces a revoked/superseded record. Concurrent requests can receive a 409 serialization conflict; refetch/retry deliberately. First creation returns 201.

| Stored status | Effective public behavior |
|---|---|
| ACTIVE, expiry in future | ACTIVE |
| ACTIVE, expiresAt <= now | EXPIRED (computed; no stale scheduled flag) |
| SUSPENDED | SUSPENDED, even after expiry |
| REVOKED | Terminal REVOKED |
| SUPERSEDED | Terminal SUPERSEDED, retaining the replacement link privately |

ACTIVE can be suspended/revoked; SUSPENDED can be reinstated/revoked. Revoked/superseded records cannot be reinstated. Reinstating an expired suspended certificate displays EXPIRED and never extends its dates. Optional suspension endsAt records an intended end, but does not automatically reinstate it: an explicit authorized decision is required. Status changes require the current expectedRevision and a reason, append immutable history/audit and store in-app notifications. They do not silently change the organization's separate regulatory status.

## Renewals

An ACTIVE stored certificate is renewable whether its effective date status is ACTIVE or EXPIRED. Suspended, revoked, superseded, archived-organization or nonregistered-organization cases are blocked. One open renewal per parent is enforced by PostgreSQL.

Starting renewal creates a REN-referenced RegistrationApplication with kind=RENEWAL and renewalOfId pointing to the original certificate. Previous fields/current accepted identity may be prefilled, but old files, signatures, declaration date and acknowledgements are not treated as a new submission. The organization uploads current evidence and confirms the declaration through the existing Stage 4 APIs.

Submission, information requests, returns and rejection keep the organization's existing REGISTERED state and do not alter the parent certificate. Existing expiry still applies while review/payment are pending. An approved renewal requires its own settled invoice evidence. On replacement issuance the new certificate becomes ACTIVE and the old one becomes SUPERSEDED with a link to the new internal ID. This distinguishes replacement from legal revocation, retains both numbers/history and avoids two current active records for the same renewal chain. The frontend needs an explicit superseded/revoked display mapping during Stage 9; no original screens were edited here.

```mermaid
flowchart LR
  A[Approved application] --> B{Documents + review + fee evidence}
  B -->|Missing fee| C[PENDING_FEE]
  C --> B
  B -->|All checks pass| D[Issue immutable certificate]
  D --> E[Public exact verification]
  D --> F[Renewal draft / fresh evidence]
  F --> G[Independent review + new fee]
  G --> H[Issue replacement]
  H --> I[Old record SUPERSEDED, history retained]
```

## API contracts

All paths below have prefix `/api`. Private routes require a real session; mutations require the configured trusted Origin. Global staff permissions require current-session MFA and independent organization affiliation checks on issuance/decisions. Organization membership permissions are checked for that exact organization; knowing an ID grants no private access.

| Method/path | Input / requirement | Result |
|---|---|---|
| GET `/public/certificates/:reference` | Anonymous; URL-encode certificate number or VER reference | Exact case-insensitive public lookup; no login or second search required. |
| GET `/certificates/:id` | Organization `certificates.read` or global staff `certificates.read` | Direct selected-record detail by UUID, with private application/history/replacement information. |
| GET `/certificates/by-number/:number` | Same access | Direct selected-record detail by public certificate number. |
| GET `/organizations/:id/certificates` | Organization `certificates.read` | Own records, paginated; optional status filter. |
| GET `/staff/certificates` | Global `certificates.read` | Staff list, paginated; optional status filter. |
| GET `/staff/registrations/:id/certificate-eligibility` | Independent global `certificates.issue` | eligible, blocker codes, current application revision, fee summary and existing certificate ID if any. Does not issue anything. |
| POST `/staff/registrations/:id/hold-for-fee` | Independent `certificates.issue`; `{expectedRevision,reason}` | APPROVED → PENDING_FEE only when required fee evidence is not settled; no charge/invoice created. |
| POST `/staff/registrations/:id/issue-certificate` | Independent `certificates.issue`; `{expectedRevision,expiresAt,reason}` | 201 new certificate or 200 same-terms replay, after all checks. No client number/issuer/paid flag accepted. |
| POST `/staff/certificates/:id/status` | Independent `certificates.issue`; `{expectedRevision,status,reason,endsAt?}` | ACTIVE/SUSPENDED/REVOKED transitions only; manual SUPERSEDED is not accepted. |
| POST `/certificates/:id/renewals` | Organization `registrations.submit`; `{}` | 201 renewal draft; use existing registration/file/review APIs afterward. |

Lists use page=1/limit=20 by default, maximum 100. Status filters are ACTIVE/EXPIRED/SUSPENDED/REVOKED/SUPERSEDED and apply effective-date rules. Private DTOs include revision/storedStatus, organization/application IDs and safe issuer-history actor IDs/reasons; public DTOs do not.

**Public response:** only certificateNumber, organizationName, organizationRegistrationNumber, issuedAt, expiresAt and effective status. It contains no internal IDs, issuer identity, application/review data, invoice/payment details, staff reasons, uploaded files or storage keys. Unknown well-formed references return 404; malformed/wildcard input returns 400. The query uses parameterized upper-case equality against the casefold indexes, not an unbounded search. Ambiguous legacy cross-field references return 409 instead of choosing a record.

Public verification is mounted before authenticated `/api` middleware. Its bounded single-process limiter allows 60 requests/minute per direct socket IP across certificate verification requests and ignores spoofed forwarding headers. A limit response is 429 with Retry-After; verification responses/errors use no-store. Production proxy/shared-limiter configuration remains deployment work, as with Stage 3. There is no public directory enumeration endpoint in this module.

## Examples

Read the safe public projection directly:

```powershell
Invoke-RestMethod "http://localhost:5000/api/public/certificates/DPA-CERT-2026-0001"
```

A selected certificate uses its ID/number in the URL directly, without making the user repeat the search form. Today's frontend still uses mock data; Stage 9 replaces that service.

After normal Stage 3 authentication/MFA, an independent staff API client can inspect eligibility:

```powershell
$origin = @{ Origin="http://localhost:3000" }
Invoke-RestMethod "http://localhost:5000/api/staff/registrations/$applicationId/certificate-eligibility" -WebSession $staffSession
# Once real fee evidence is available and eligibility is true:
$body = @{ expectedRevision=$applicationRevision; expiresAt="2028-12-31T23:59:59Z"; reason="Reviewed approved registration and reconciled fee evidence" } | ConvertTo-Json
Invoke-RestMethod "http://localhost:5000/api/staff/registrations/$applicationId/issue-certificate" -Method Post -WebSession $staffSession -Headers $origin -ContentType application/json -Body $body
```

The expiry above is a fictional explicit input, not an approved DPA term. No local account/application/fee records were created automatically. Do not manually mark production invoice flags to satisfy the gate; implement/reconcile the finance workflow.

## Official document boundary

This stage creates the backend certificate record and verification/status service. **It does not generate an official PDF, cryptographic signature, seal or certificate-signing claim.** No approved signing/branding/authority policy or signer was supplied. The existing frontend's clearly labeled unsigned demo PDF remains unchanged and is not used for real issuance. A signed-document renderer/storage process must be integrated only after its policy and credentials are confirmed; no fake download handler was added.

## Database and maintenance

Two new migrations are applied on PostgreSQL 19 localhost:5433:

- `20261226000400_certificate_supersession_status`: adds SUPERSEDED to CertificateStatus. It is separate because PostgreSQL commits an added enum value before the following migration uses it.
- `20261226000500_certificate_workflows`: adds frozen accepted identity, revision and replacement link, case-insensitive indexes, renewal uniqueness/kind rules and immutable/terminal-state guards.

There are still 56 models and 21 enums (one enum has an extra value), now with 124 foreign keys, 23 CHECK constraints and 18 protection triggers. The legacy backfill uses the latest matching application identity where available, otherwise the current organization at migration time; it cannot establish an unknown historical legal name. Current dpms_db had zero certificate records, so no real certificate identity was inferred/changed there. New issuances freeze the accepted identity at the actual issuance event.

```powershell
bun run db:validate
bun run typecheck
bun test
bun run test:certificates:integration
bun scripts/verify-certificates-setup.ts
bunx prisma migrate status
```

Integration uses its own uniquely named temporary PostgreSQL 19 database/private file directory, with fictional ledger records. It removes only those owned test resources. No real certificates, invoices, payments or test users were created in dpms_db. See [Stage 5 validation](stage-5-validation.md), the [certificate module README](../src/modules/certificates/README.md), [Prisma 7 transaction documentation](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions), [Prisma Decimal documentation](https://www.prisma.io/docs/orm/v7/prisma-client/special-fields-and-types) and [PostgreSQL enum change documentation](https://www.postgresql.org/docs/current/sql-altertype.html).

Next is Stage 6: citizen complaint intake, investigation, responses and outcomes. Finance-provider reconciliation is Stage 8, frontend wiring Stage 9, and real ClamAV/SMTP/storage/signing/proxy/retention/validity policy remain explicit environment/regulatory setup rather than invented defaults.


## Stage 8 update

[Stage 8](finance-notifications-public.md) now provides invoice/reconciliation infrastructure. Fee eligibility subtracts verified refunds; production and published-schedule invoices require matching retained provider success events in addition to successful attempt/receipt evidence. Live payments/approved fees remain disabled pending confirmation. Refunds after issuance do not automatically revoke a certificate. Earlier Stage 5 boundaries in this document describe that checkpoint.
