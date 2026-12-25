# Stage 4: organizations, registrations and approvals

Stage 4 implements backend workflows only. All four frontend portals remain operational on their existing mock services until Stage 9. Use a cookie-preserving API client or PowerShell to exercise these real APIs. Authentication and first-admin setup are covered in [authentication.md](authentication.md).

## Sources and design choices

The implementation uses the actual six `RegistrationWizardStep1`–`RegistrationWizardStep6` screens, organization setup/duplicate/join states, Users Access/invitations, contacts, registration tracker/amendment screens and DPA organization/application review/information-request/decision-history screens. The supporting-document source explicitly allows PDF/JPG/PNG with a configurable size placeholder; this backend uses a documented **5 MiB per-file limit**. Source inventory and mock mapping remain in [source-inspection.md](source-inspection.md) and [frontend-database-mapping.md](frontend-database-mapping.md).

An account can set up an organization without declaring itself registered: setup creates PENDING_APPROVAL and an ACTIVE Organization Administrator membership. An existing organization requires a pending join request or an invitation. Knowing a registration number never grants access. Registration number normalization is uppercase; a PostgreSQL case-insensitive unique index also prevents duplicate identities.

The form covers organization/license details and dates, address, contacts, controller/processor role, handling activities, documents and typed declaration. Drafts can omit incomplete fields; supplied fields are validated. Blank optional values should be omitted by the future frontend adapter. Complete submission requires every mandatory field and all three acknowledgements, valid license date order and a typed signature matching the declarant. Required file purposes are REGISTRATION_CERTIFICATE and OPERATING_LICENSE. OTHER supports additional evidence.

## Implemented workflow

```mermaid
flowchart LR
  A[Verified account] --> B[Organization setup or approved membership]
  B --> C[Mutable registration draft]
  C --> D[Upload private supporting files]
  D --> E[Submit immutable version]
  E --> F[Assign independent DPA reviewer]
  F --> G{Review}
  G --> H[Request information]
  H --> I[Append replies and edit draft]
  I --> E
  G --> J[Return for correction]
  J --> C
  G --> K[Reject]
  G --> L[Approve accepted profile]
  L --> M[Certificate workflow in Stage 5]
```

There is one open INITIAL application per organization. RETURNED/MORE_INFO_REQUIRED applications are edited and resubmitted under the same reference. A terminal REJECTED application is retained; a new application can be created. Renewal applications are Stage 5 and cannot be created by this initial-registration API.

Every save/transition requires the most recent `expectedRevision`; successful changes increment the revision. A stale/concurrent write returns 409 instead of overwriting another edit. Serializable transactions keep versions, status histories, profile acceptance, audit events and in-app notifications consistent. Reference counters allocate REG/REQ/AMD numbers inside the same transaction; record counts are never used.

On submission, the complete draft becomes a new typed `RegistrationApplicationVersion`, and selected file IDs are linked to that exact version. Previous versions and attachments cannot be rewritten/deleted. Staff cannot see another organization's unsent draft in the review queue. The submitter can still retrieve their own draft through organization access.

Only the assigned independent reviewer can request information or decide an UNDER_REVIEW application. The reviewer must have a global `registrations.review` grant and current-session MFA. The submitter and anyone with an organization membership record cannot decide that organization's application/amendment. Reassignment is audited. An information request retains its text/due date and multiple chronological replies/attachments. All SENT requests must receive a reply before resubmission; replied requests close when the new immutable version is submitted.

Approval requires a complete-document declaration plus both mandatory document categories and acceptable scan states. It copies the accepted snapshot into the current Organization, increments its revision and creates the accepted representative contact while retaining older contacts as inactive. Organization becomes REGISTERED and application APPROVED. **No certificate or invoice is issued by Stage 4.** Publication/certificate eligibility is handled later; approved organization state alone is not proof of an active certificate.

Registered profiles cannot be edited directly. An amendment captures an allowlisted patch and the organization's base revision. An independent reviewer can approve/reject it once. Approval checks the base revision before applying it; a stale amendment returns 409 instead of overwriting a newer accepted profile. The original changes/reason and final decision are protected in PostgreSQL.

## Organization and membership APIs

All paths below have prefix `/api`. All require an active verified account/session. Mutations additionally require `Origin: http://localhost:3000` (or the configured trusted origin). Staff sessions require MFA for business access. Client-supplied actor IDs, staff status, membership status at setup and registration status are not accepted.

| Method/path | Input / permission | Result |
|---|---|---|
| POST `/organizations` | `name`, `registrationNumber`, optional profile fields | 201 organization + creator's administrator membership; no self-registration approval. |
| GET `/organizations` | Caller | Own memberships including pending ones, with limited organization identity/status. |
| GET `/organizations/:id` | Organization `organizations.read` | Current private organization profile. |
| PATCH `/organizations/:id` | `organizations.manage`; `{expectedRevision,changes}` | Edit preliminary profile only before registration review; registered profiles require amendments. |
| POST `/organizations/join-requests` | `{registrationNumber}` | PENDING membership, initially Read-Only Viewer; cannot read private organization data. |
| GET `/organizations/:id/memberships` | `memberships.manage` | Memberships with safe user names/emails and role names. |
| PATCH `/organizations/:id/memberships/:memberId` | `memberships.manage`; `{role,status}` | Approve a pending member or change role/ACTIVE/SUSPENDED state; revokes target sessions. |
| GET `/organizations/:id/contacts` | `organizations.read` | Representative/DPO/other contact records. |
| POST `/organizations/:id/contacts` | `organizations.manage`; `{kind,name,position?,email?,phone?,active?}` | 201 contact; no login/permission is created. |
| PATCH `/organizations/:id/contacts/:contactId` | Same complete contact shape and permission | Update contact, retaining regulatory submission snapshots separately. |
| POST `/organizations/:id/invitations` | `memberships.manage`; `{email,role}` | 201 safe metadata; raw token is delivered by selected mail transport only. |
| GET `/organizations/:id/invitations` | `memberships.manage` | Safe metadata and effective expiration; no token/hash. |
| POST `/organizations/:id/invitations/:inviteId/revoke` | `memberships.manage`; `{}` | 204; only pending invitations can be revoked. |
| POST `/organizations/invitations/accept` | `{token}` | Verified matching email claims a pending, unexpired, unrevoked invitation once. |
| GET `/organizations/:id/amendments` | `organizations.read` | Retained proposed changes and decisions. |
| POST `/organizations/:id/amendments` | `organizations.manage`; `{expectedRevision,changes,reason}` | 201 amendment for a registered profile, without changing the live profile. |
| GET `/staff/organizations` | Global `organizations.read` | Staff directory; optional `search`. |
| GET `/staff/organizations/:id` | Global `organizations.read` | Administrative profile/contacts. |
| GET `/staff/organization-amendments` | Global `registrations.review` | Review queue; optional status SUBMITTED/APPROVED/REJECTED. |
| POST `/staff/organization-amendments/:id/decision` | Independent global reviewer; `{decision,notes}` | APPROVED/REJECTED once; stale approvals do not apply. |

Organization role values are `Organization Administrator`, `Compliance Contributor`, `Finance & Billing`, `Read-Only Viewer`. The mock UI's `Administrator` maps to the first. Staff roles cannot be assigned as organization roles. Self membership changes are forbidden, and serializable member updates protect the last active administrator.

Invitation tokens are random and stored only as SHA-256 digests. Default expiry is seven days (an operational default, not a legal deadline). API responses/audit logs never contain tokens. Failed delivery revokes the newly created invitation and returns 503 so retry can create a fresh one. Acceptance also rechecks the inviter's current authority; old invitations cannot bypass a revoked issuer or a suspended existing membership. A verified account may belong to multiple organizations. Invitations link to the future frontend accept screen; until Stage 9, take the token from your private outbox message and POST it with the matching authenticated account.

List endpoints accept `page` (default 1) and `limit` (default 20, maximum 100), except the application document list, which is capped at the application's 100-document maximum. Application detail contains its full retained version/history/request trail. Response collection names are `memberships`, `contacts`, `invitations`, `amendments`, `organizations`, `applications` or `documents` as appropriate.

## Registration and review APIs

| Method/path | Input / permission | Result |
|---|---|---|
| POST `/organizations/:id/registrations` | `registrations.submit`; `{}` | 201 INITIAL application with REG reference and revision 0. |
| GET `/organizations/:id/registrations` | `organizations.read` | Own organization's applications. |
| GET `/registrations/:id` | Own `organizations.read`, or authorized staff after submission | Application/draft, versions/reviews/documents, timeline and information requests/replies. |
| PATCH `/registrations/:id/draft` | `registrations.submit`; `{expectedRevision,data}` | Merge validated partial fields in DRAFT/RETURNED/MORE_INFO_REQUIRED only. |
| POST `/registrations/:id/submit` | `registrations.submit`; `{expectedRevision}` | Validate full form/files, create immutable version and move to SUBMITTED. |
| GET `/staff/registrations` | Global `registrations.review` | Non-DRAFT queue; optional workflow `status`. |
| POST `/staff/registrations/:id/assign` | Global `registrations.review`; `{expectedRevision,reviewerId}` | Eligible independent staff reviewer; state becomes UNDER_REVIEW. |
| POST `/staff/registrations/:id/information-requests` | Assigned reviewer; `{expectedRevision,subject,body,dueAt?}` | 201 DPA request; state becomes MORE_INFO_REQUIRED. Due date is explicit ISO timestamp, not an invented statutory deadline. |
| POST `/registration-requests/:id/responses` | Organization `requests.respond`; `{body,documentIds?}` | 201 append-only reply. Application remains MORE_INFO_REQUIRED until a new submission. |
| POST `/staff/registrations/:id/decision` | Assigned reviewer; `{expectedRevision,decision,notes,documentsComplete,acknowledgeUnscanned?}` | APPROVED, RETURNED or REJECTED, with immutable review/history. |

The current full-form field contract and a fictional input shape are in [registration-example.json](registration-example.json). Dates use YYYY-MM-DD. `dataProtectionRole` is CONTROLLER/PROCESSOR/BOTH. File references must belong to this application, not merely the same uploader or organization. Supporting responses can use existing scoped evidence or new uploads while the application is editable.

## Private document API and scanning

| Method/path | Input / access | Result |
|---|---|---|
| POST `/registrations/:id/documents` | `registrations.submit` on editable application; raw bytes and metadata headers below | 201 metadata with scan state; no storage key. |
| GET `/registrations/:id/documents` | Same application read rules | Uploaded metadata, not file contents. |
| GET `/documents/:id/content` | Same application read rules | Authorized attachment download, no public/static URL. Quarantined or tampered files are blocked. |
| POST `/documents/:id/rescan` | Editable organization submitter or assigned independent reviewer in UNDER_REVIEW; `{}` | Scan existing immutable bytes again; record state and audit event. |

Upload uses `Content-Type: application/octet-stream`, `X-File-Name` (URL-encoded filename), `X-File-Type` (application/pdf, image/png or image/jpeg) and `X-Document-Purpose` (REGISTRATION_CERTIFICATE/OPERATING_LICENSE/OTHER). The server checks length, extension, MIME/signature and filename safety. Archives, HTML, executables and compressed request bodies are not accepted. These format checks are not malware scanning or content sanitization.

Private contents live in `.local/uploads/registrations/<application UUID>/<random UUID>.bin`; the storage interface can later be replaced with object storage. PostgreSQL stores references, size, digest, uploader, purpose and context only. Downloads verify the digest and send an attachment with nosniff/no-store headers. Storage keys are never caller-controlled or returned by API DTOs. Failed metadata transactions remove only their new uncommitted object. Uploaded metadata, snapshot attachments and decisions are protected against rewriting; rescan may change only scanStatus. There is no delete endpoint that could remove historical evidence.

Limits: 5 MiB per file, at most 100 retained uploads per application, and at most 20 selected files per submitted form. These are technical local defaults; the source size text is a placeholder. Confirm production limits/retention and object-storage operations separately.

### Local development mode

With `DOCUMENT_SCAN_MODE=development` (the local default), files are explicitly **LOCAL_UNSCANNED**, never falsely marked CLEAN. This mode permits local workflow testing but does not assert the files are safe. A reviewer must send `acknowledgeUnscanned:true` to approve an application containing such files, and that acknowledgement is audited. The flag cannot override production restrictions.

### ClamAV mode

Set `DOCUMENT_SCAN_MODE=clamav`, `CLAMAV_HOST=127.0.0.1` and `CLAMAV_PORT=3310` for a running clamd service with current signatures. The adapter uses the documented INSTREAM protocol. CLEAN is required outside development; FOUND is rejected, and timeout/error/unavailable scanning fails closed. Existing files can be rescanned without replacing their content. Keep clamd private; its TCP protocol is not authenticated.

Production startup rejects development scan mode. No real ClamAV daemon/signature database was installed or contacted during this task. Tests verified the protocol against a controlled TCP fixture and simulated scan outcomes in isolated workflow tests; that is not a real antivirus scan. Provision/update ClamAV before using production uploads. See official [ClamAV scanning documentation](https://docs.clamav.net/manual/Usage/Scanning.html) and [OWASP file-upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

## Local example

Start `bun run dev`. Use the Stage 3 guide to obtain an authenticated `$dpmsSession`; a staff account additionally needs verified MFA. The frontend still uses mock authentication, so it cannot supply this real session yet.

```powershell
$origin = @{ Origin="http://localhost:3000" }
$organization = Invoke-RestMethod http://localhost:5000/api/organizations -Method Post -WebSession $dpmsSession -Headers $origin -ContentType application/json -Body '{"name":"Fictional Finance Ltd","registrationNumber":"LOCAL-FICTIONAL-001"}'
$application = Invoke-RestMethod "http://localhost:5000/api/organizations/$($organization.id)/registrations" -Method Post -WebSession $dpmsSession -Headers $origin -ContentType application/json -Body '{}'
```

Upload two genuine fictional/local support files, using purpose REGISTRATION_CERTIFICATE then OPERATING_LICENSE. Example for the first:

```powershell
$headers = @{ Origin="http://localhost:3000"; "X-File-Name"="certificate.pdf"; "X-File-Type"="application/pdf"; "X-Document-Purpose"="REGISTRATION_CERTIFICATE" }
$document1 = Invoke-RestMethod "http://localhost:5000/api/registrations/$($application.id)/documents" -Method Post -WebSession $dpmsSession -Headers $headers -ContentType application/octet-stream -InFile .\certificate.pdf
# Repeat with your operating-license file and capture $document2.
$form = Get-Content .\docs\registration-example.json -Raw | ConvertFrom-Json
$form.documentIds = @($document1.id, $document2.id)
$body = @{ expectedRevision=$application.revision; data=$form } | ConvertTo-Json -Depth 10
$saved = Invoke-RestMethod "http://localhost:5000/api/registrations/$($application.id)/draft" -Method Patch -WebSession $dpmsSession -Headers $origin -ContentType application/json -Body $body
$submit = @{ expectedRevision=$saved.revision } | ConvertTo-Json
Invoke-RestMethod "http://localhost:5000/api/registrations/$($application.id)/submit" -Method Post -WebSession $dpmsSession -Headers $origin -ContentType application/json -Body $submit
```

Use a separate independent MFA-verified staff account to retrieve the review queue, assign the reviewer and make a decision. Fetch current state before each revision-checked write. A staff account affiliated with that organization cannot approve it. No certificate will appear until Stage 5.

## Database, checks and next stage

Applied migration: `20261226000300_registration_workflows` on PostgreSQL 19 localhost:5433. It adds Organization/Application revision fields, typed-draft JSON storage, amendment base revision and document context/purpose, plus partial unique indexes and document/attachment/amendment guards. No new model/table was needed; the total remains 56. All three migrations are applied, with 122 foreign keys, 20 CHECK constraints and 17 protection triggers verified locally.

```powershell
bun run db:validate
bun run typecheck
bun test
bun run test:auth:integration
bun run test:workflows:integration
bunx prisma migrate status
```

Tests use uniquely named temporary PostgreSQL databases and a private temporary upload directory, removing only their own resources afterward. No production-style test fixtures, users or business records were inserted into the user's dpms_db. See [Stage 4 validation](stage-4-validation.md) for executed commands, outcomes and limitations.

Common responses: 400 invalid/missing fields or evidence, 401 missing session, 403 membership/permission/MFA/conflict-of-interest denial, 404 inaccessible draft/file, 409 stale revision/duplicate/past decision or closed workflow, 410 expired invitation, 413 size limit, 415 mismatched media, 422 scanner rejection and 503 scanner/storage/mail unavailable. On 409, refetch and resolve the actual conflict; do not blindly overwrite or automatically resend mail.

Next is Stage 5: certificate eligibility, issuance/renewal and public verification. Stage 4 deliberately does not issue certificates, charge fees or connect the frontend. Confirm retention, fees, deadlines, consent wording and production scanning/storage policy with DPA before release.
