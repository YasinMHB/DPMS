# Stage 8 — finance, notifications and supporting APIs

This stage adds versioned fee/invoice infrastructure, provider-neutral verified reconciliation/refunds/receipts, recipient-scoped notifications and delivery retries, public publication/directory/contact APIs, staff dashboards/audit queries and authorized CSV exports. See [validation](stage-8-validation.md) and the [remaining stages](remaining-stages.md).

## Selected local setup

The owner explicitly selected **payments disabled until the provider and approved fees are confirmed**, plus **private local workflow outbox, SMTP ready and SMS disabled**.

No gateway, fee, currency policy or provider secret was guessed. No fee schedule, invoice, payment, public article/policy, enquiry or account was seeded in dpms_db. The default finance runtime has no gateway; payment initiation, reconciliation and webhook processing return 503 PAYMENTS_NOT_CONFIGURED without creating payment records. There is no environment boolean or public paid flag that bypasses this.

Authenticated GET /api/finance/capabilities returns paymentsEnabled=false, provider=null, currencies=[] and the explicit published-fee requirement. Stage 9 must honor those capabilities and display unavailable payment/SMS options rather than simulate success.

Workflow delivery uses the existing MAIL_TRANSPORT=outbox setting, with files under private .local/workflow-mail/. Authentication's .local/mail/ remains separate. The SMTP implementation uses the existing SMTP settings and stable message IDs when deliberately configured; SMS has an adapter interface but no configured carrier. No outbound message was sent during this stage's main-database checks.

## Fees and invoice lifecycle

System staff with settings.manage and current-session MFA create a FeeSchedule draft using code, kind INITIAL/RENEWAL, explicit three-letter currency, description, exact positive amount, nonnegative tax and approvalReference. The server allocates the code's next version. Publishing retains those values; corrections require a new version. Publishing a new version does not silently archive an older one: staff explicitly archive withdrawn schedules. An approval reference is a staff-entered policy reference, not a legal determination by this application.

Independent MFA finance staff (payments.manage) create an invoice for an APPROVED/PENDING_FEE application belonging to a registered, unarchived organization. They select a published schedule matching that application's kind. The server copies line/tax/currency values and computes subtotal/total with Prisma Decimal. The client cannot supply totals, paid state or another organization as authority.

Invoice creation returns DRAFT. Issue validates item totals and freezes the terms. A partial unique index allows one non-VOID invoice per application. Invoice reads/lists require invoices.read membership or independent global finance permission; a general DPA Officer has no finance privilege by default. A void requires a reason, no payment records at all and an application that has not already issued a certificate. Nothing deletes billing history.

Values are decimal strings, not JSON floating-point numbers. Monetary storage supports two fractional digits. Currency compatibility is checked by the future concrete gateway adapter; the API does not claim that every three-letter code is supported by a provider.

Settlement recomputes invoice state from successful payments minus verified refunds: ISSUED/OVERDUE → PARTIALLY_PAID → PAID, with refund-driven decreases allowed. Original receipt amounts remain unchanged; receipt reads also show cumulative refunded amount. Outstanding and overpaid amounts are explicit. Invoice due dates are explicit staff inputs, not invented legal deadlines.

## Disabled provider boundary and tested reconciliation

payment-gateway.ts defines the contract for a future reviewed server adapter: stable provider name, supported currencies, allowed HTTPS checkout origins, idempotent checkout, provider lookup and authenticated raw-webhook normalization. The current production/local factory deliberately supplies **no adapter**. A provider must be chosen and implemented with its official verification/idempotency behavior before enabling checkout; merely setting CERTIFICATE_PAYMENT_PROVIDERS does not integrate one.

When an adapter exists, the tested engine:

1. Rechecks organization payments.manage permission and invoice revision, then reserves one positive outstanding payment/attempt inside a serializable transaction. Only one PENDING/PROCESSING payment is permitted per invoice.
2. Calls checkout outside the database transaction using the original idempotency key and server-controlled return URL. Card/bank credentials are never accepted or stored. Redirect origins must match the server adapter's HTTPS allowlist.
3. Keeps an uncertain timeout reserved rather than declaring it failed and initiating another charge. Retry the original key; staff reconciliation can look up an attempt even before a provider reference is known.
4. Processes only adapter-authenticated normalized events, matching payment ID, provider/reference, amount and currency. Raw webhooks mount before JSON parsing, are bounded to 256 KiB and are disabled without an adapter.
5. Retains PaymentProviderEvent under a unique provider/event ID. A conflicting reuse returns 409; exact replay changes no ledger state. Success creates exactly one immutable Receipt. Later processing/failure events cannot downgrade settled funds.
6. Retains unique provider/refund references and matching event evidence. Partial/full refunds never overwrite original receipts; repeated refund notifications do not duplicate money. Refunds exceeding the original payment fail. Full refund makes that payment terminal REFUNDED.

The fixture adapter exists **only in the isolated integration test**. It is not a real provider and is never installed in the application runtime. No live charge/refund endpoint is fabricated. Refund processing accepts verified provider evidence; no staff money-transfer/refund-initiation API is implemented without confirmed provider/policy.

A late verified success after a previous failure may represent real additional funds; the ledger retains that truth and reports overpayment rather than discarding it. Provider reconciliation/refund policy for such cases must be confirmed when choosing the real adapter.

## Certificate funding

Stage 8 extends the existing eligibility check with net refunds and normalized success evidence. Published-schedule invoices and all production eligibility require a matching retained provider success event, current successful attempt/reference and receipt. Production also requires the certificate provider allowlist. Old development-only fixture invoices without a schedule remain supported for prior isolated tests; this is not a production payment path.

Missing fees, partial settlement, failed attempts, refunded funds, currency/reference mismatch or a client paid flag cannot enable issuance. The integration test exercises the real invoice → verified fixture settlement → certificate issuance path and shows refunds later reducing settlement.

A refund after a certificate was issued creates finance history/notification and funding shortfall; it does **not** silently revoke or edit a legal certificate. Authorized certificate decisions remain explicit under the DPA policy.

## Notifications and preferences

The inbox is recipient-scoped and rechecks current permissions, not just an old recipient row. Organization notifications require active membership, the workflow's permission and an unarchived organization. Citizen complaint/contact pointers are checked against actual ownership. Unknown legacy private pointers fail closed. Revoked membership cannot retain access through an old notification.

GET /api/notifications supports limit 1–100, unread=true and a stable before/beforeId cursor. It returns recipient IDs, safe notification fields, readAt, unreadCount and nextCursor. POST /api/notifications/:id/read with {} sets the first read time idempotently; another recipient's ID returns 404. Staff inbox/preferences require session MFA.

GET/PATCH /api/notification-preferences use named notification types and EMAIL/SMS preferences. External channels default off; the core in-app inbox remains enabled. Example body:

```json
{"preferences":[{"type":"PAYMENT","channel":"EMAIL","enabled":true}]}
```

SMS opt-in returns SMS_NOT_CONFIGURED until a real adapter and verified phone are available. New email opt-in does not replay historical notifications: only events after the preference's effective update time are queued. Disabling a preference suppresses already queued generic notifications before sending.

External workflow messages contain a generic sign-in notice rather than copying private notification titles/bodies or investigation data. An explicitly authored contact reply is delivered as that reply, to the immutable enquiry address. Legacy notifications default externalAllowed=false; new controlled workflow helpers tag their scope/eligibility.

## Delivery worker and private outbox

DeliveryRecord has one recipient/channel or one contact-reply/channel target. Destination/context are immutable. The worker creates per-channel records idempotently, claims a 60-second lease transactionally and retains every DeliveryAttempt. Completed attempts and successful deliveries cannot be rewritten.

Transport errors retry after 30, 60, 120 and 240 seconds, then stop at five attempts. Suppressed/changed/unconfigured targets stop without retries. Expired leases are recorded as failed attempts and recovered; a fifth expired lease is finalized rather than remaining stuck. Account status, verified email/phone, current preference, destination and record visibility are rechecked before generic delivery.

The local outbox uses the delivery UUID as a fixed filename and rejects conflicting replacement content. Repeated processing cannot overwrite a sent file. SMTP uses a stable Message-ID, but external delivery is **at least once** around a process crash between provider acceptance and database completion; SMTP does not guarantee mailbox deduplication. SENT means handed to the configured transport; in outbox mode it means a private file was written, not a real email sent. No carrier delivery-receipt integration is claimed.

```powershell
# Read-only by default: does not queue/send anything.
bun run notifications:process

# Explicitly process up to 20 messages through the configured transport.
bun scripts/process-notifications.ts --run --limit=20
```

Run a reviewed scheduler/service for continuous processing during deployment. This stage does not silently start a background sender or run --run against the main database.

## Publication and public directory

Staff news creation/editing requires news.manage and MFA. Drafts can be edited with current revision; publishing freezes the content and publication time. An archive removes it from public reads. Corrections to published content use a new article rather than rewriting history.

Organization administrators with organizations.manage create/edit privacy-policy drafts and publish versioned text for a registered organization. Published policy bodies are immutable; a new version is a new row. Independent news.manage staff may archive inappropriate publication, with audit. Public policy lists/details include only published versions for registered, unarchived organizations.

Article/policy bodies are plain text data, not trusted HTML. Frontend integration must render escaped text.

Public organization directory entries require a registered, unarchived organization and an ACTIVE, already issued, unexpired certificate. They expose accepted name/registration/type/sector/publicLocation and selected certificate facts, excluding private contact/address/member/upload data. Certificate snapshot name remains separate from the current accepted organization name. Policies can remain publicly accessible for a registered organization even when it has no currently active directory certificate.

Public supporting reads have a bounded direct-socket-IP limiter, 120 requests/minute. Contact posting has an additional five requests/15 minutes, ignores spoofed forwarded-IP headers and requires a trusted origin. Multi-worker/proxy deployment needs a shared limiter and explicit proxy policy; the current limiter is process-local.

## Contact enquiries

Public POST accepts bounded name/email/optional phone/subject/message and an empty honeypot field. It returns only a reference/status, creates no account and exposes no public tracking endpoint. An authenticated submission takes identity from the session and rejects supplied identity/privilege fields. A guest enquiry cannot be claimed merely by signing up with the same email later.

Current owners can read their authenticated enquiries. Staff with contact.manage and MFA can list/details/assign; only the assigned qualified staff member can append a reply or close. Each response is retained in ContactEnquiryReply and queues its own delivery, while authenticated owners also receive a scoped in-app update. RESPONDED means response recorded, not confirmed external delivery. Details include transport status separately.

Original enquiry input and replies cannot be rewritten/deleted. Closed enquiries are terminal. No enquiry was posted to the real database by this implementation.

## Dashboards, audits and exports

Citizen dashboard counts only the signed-in citizen's complaints. Organization dashboards expose only workflows allowed by that membership's actual permissions. Staff dashboards require reports.read, filter conflicted organizations, hide drafts and omit finance totals for staff without payments.manage.

Audit queries require audit.read/MFA and return selected metadata, never arbitrary changes JSON or message payloads. Filters support action, entity type, organization, actor and before/beforeId cursor; use the last event's time/ID together.

Exports are authenticated POST requests with origin checks, an allowlisted report type and fixed selected columns. They require reports.read plus the relevant workflow permission. All exclude conflicted organization records and private narratives/contacts/answers/secret fields. The report centre's seven UI categories map to eight concrete exports:

- Organization registry: organizations and registrations.
- Complaints, compliance, breaches and certificates.
- Finance: finance.
- Operational workload: workload, grouped by workflow/reviewer/status with only permitted active queues.

Optional from/to/organizationId filters are validated; output is capped at 5,000 rows rather than silently truncated. Larger requests return REPORT_TOO_LARGE. Certificates use effective expiry/status. Decimal totals remain strings. CSV cells are quoted, embedded quotes escaped and potentially formula-leading values prefixed. Every successful export appends a safe audit event with report/row count.

## API index

All authenticated paths below begin /api. Existing session/origin/MFA rules apply. Creation returns 201 where noted by route; state updates/read/export normally return 200.

| Area | Routes/body |
|---|---|
| Capabilities | GET /finance/capabilities |
| Fees | GET/POST /staff/fee-schedules; POST /:id/publish or /archive with expectedRevision |
| Invoice create | POST /staff/registrations/:id/invoices {feeScheduleId,dueAt?} |
| Invoice lifecycle | POST /staff/invoices/:id/issue {expectedRevision}; /void adds reason |
| Invoice reads | GET /staff/invoices; /organizations/:id/invoices; /invoices/:id |
| Checkout | POST /invoices/:id/payments {expectedRevision,idempotencyKey} |
| Reconcile | POST /staff/payments/:id/reconcile {} |
| Receipt | GET /receipts/:id |
| Provider callbacks | POST /api/payments/webhooks/:provider; authenticated by a future concrete adapter, not by browser session |
| Inbox | GET /notifications; POST /notifications/:id/read {} |
| Preferences | GET/PATCH /notification-preferences |
| News | GET/POST /staff/news; PATCH /staff/news/:id full draft+expectedRevision; POST /:id/publish or /archive |
| Policies | GET/POST /organizations/:id/privacy-policies; PATCH /privacy-policies/:id; POST /:id/publish or /archive |
| Moderation | POST /staff/privacy-policies/:id/archive {expectedRevision} |
| Enquiries | GET/POST /contact-enquiries; GET /contact-enquiries/:id |
| Contact staff | GET /staff/contact-enquiries; POST /:id/assign {expectedRevision,assignedToId}; /responses {expectedRevision,body}; /close {expectedRevision,reason} |
| Dashboards | GET /citizen/dashboard; /organizations/:id/dashboard; /staff/dashboard |
| Audit | GET /staff/audit-logs |
| Reports | POST /staff/reports/:kind/exports {from?,to?,organizationId?} |

Public paths start /api/public: GET /news, /news/:slug, /privacy-policies, /privacy-policies/:id, /organizations, /organizations/:id and /organizations/:id/privacy-policies; POST /contact-enquiries. Public lists use page/limit and directory optionally q.

State-changing APIs use expectedRevision where updating an existing entity. Serialization/unique conflicts return 409; reload before retrying. Payment retries retain their original idempotency key.

## Database and next stage

[Migration 008](../prisma/migrations/20261226000800_finance_notifications_public/README.md) adds five models and workflow integrity, bringing the schema to 62 models/21 enums. No old applied migration was rewritten. Read-only commands/results are in [validation](stage-8-validation.md).

Next is **Stage 9: connect the four frontend portals**. Payment-provider integration/approved tariffs and production mail/SMS/storage/signing remain explicitly pending confirmation/configuration; frontend integration must preserve these disabled capabilities.

