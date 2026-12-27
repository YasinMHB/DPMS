# Citizen complaints and investigations — Stage 6

The backend implements complaint drafts/submission, citizen tracking, staff queues and assignment, internal investigation notes, targeted information requests, citizen/organization replies, decisions, outcome communication and closure. Frontend screens remain on their existing mocks until Stage 9. See [module guide](../src/modules/complaints/README.md), [validation](stage-6-validation.md) and [remaining stages](remaining-stages.md).

## Identity and views

All routes require a verified active account, a valid session and the existing origin check for writes. Citizen operations require complaints.submit. Staff reads/review require complaints.review and current-session MFA. Request creation/cancellation additionally requires requests.manage. Organization access uses an active membership with complaints.respond, rather than a global role or supplied organization ID.

Citizens see their own form, tracking timeline, citizen-targeted requests, their replies and attached evidence. They cannot read other citizens' records, internal notes, organization-targeted requests or organization replies. Staff cannot read unsubmitted drafts. Independent staff can read submitted cases; only the assigned officer can investigate, disclose, request information or decide. Assignment validates an active verified staff account with the review permission. A complainant cannot review their own case; any membership in the respondent organization blocks staff review and assignment, including suspended memberships.

An organization cannot see a complaint merely because its ID appears on it. An assigned officer must explicitly disclose a short approved summary, and the submitted complaint must allow sharing. There is no override for refused consent. An unknown organization can be reported with a name and optional contact without a database organization ID; it cannot receive organization access or requests until a separately confirmed linking process exists. No automatic name matching or post-submission respondent edit is implemented.

The organization DTO contains reference, status, revision, timestamps, staff-approved summary, organization-targeted requests, organization replies and communicated decisions. It excludes raw reported organization text, citizen IDs/contact details, original form, original evidence, citizen requests/replies, notes and staff history reasons. Organization colleagues with the permission can see organization replies and their attached response evidence. Officers must write summaries, organization requests and shared outcomes with their intended audience in mind; text is explicitly authored for that audience, not automatically redacted.

There is no public complaint lookup or unauthenticated tracking by guessable reference. Frontend selections should open the returned complaint UUID directly.

## Intake fields and submission

Create with an empty object. Save a partial form using expectedRevision and draft; saves merge allowed fields. Unknown keys, staff IDs, statuses and server dates are rejected. Return the latest revision on each subsequent write; a stale/concurrent write yields 409. Unchecked accuracy/processing declarations can be saved in drafts but must be true at submission. Sharing consent may remain false.

Submission requires:

- Active category ID; the seven category codes shared/accessed/exposed/collected/unexpected/unprotected/other match the existing frontend. Other needs categoryExplanation.
- Reported organization name, optional known organization ID/contact.
- Complainant name, email, location, preferredContact EMAIL/PHONE/SMS; phone for PHONE/SMS. Representative relationship when submitting on behalf of another person.
- Incident and awareness dates, discovery, ongoing flag, channels and personal-data categories, incident narrative, impact and requested actions. Other selections require their explanatory fields.
- Organization-contact flag and previousContactDetails when true.
- Accuracy and processing consent, sharing choice, declarant name, typed signature, declaration date and documentIds (an empty array is valid when no evidence is available).

Dates use YYYY-MM-DD and cannot be in the future using the UTC day. Awareness cannot precede incident; declaration cannot precede awareness. Arrays are bounded and duplicate document IDs are rejected. Uploaded evidence is optional; if selected, every file must belong to that case and complainant, have the correct purpose, satisfy scan policy and exist with matching bytes/hash.

The typed signature is an attestation field, not an official digital signature. The relationship/contact/declaration rules are implementation validation, not a claim of statutory filing requirements. Production intake policy and retention periods still need DPA confirmation.

Submission copies validated data into typed Complaint columns and preserves the submitted draft JSON. SQL guards freeze both after submission, including category, respondent, consents, narrative and declaration. Follow-ups append replies rather than rewriting the original complaint. No deletion or resubmission API is provided.

## Workflow and retained history

DRAFT → SUBMITTED → UNDER_REVIEW → INVESTIGATING → RESOLVED → OUTCOME_COMMUNICATED → CLOSED.

Assignment moves SUBMITTED to UNDER_REVIEW. Reassignment is allowed during review/investigation/waiting, with a reason and current revision. An information request moves review/investigation to AWAITING_INFORMATION. Each request has exactly one audience, a subject/body, future dueAt and SENT state. The intended citizen or respondent organization may append one response to that request; subsequent follow-ups require another request. Reply evidence is attached to the immutable response.

When the final outstanding SENT request is answered or cancelled, the case moves to INVESTIGATING. Due dates do not silently close requests or cases; overdue can be derived from SENT plus dueAt. An assigned officer may cancel an unanswered request with a reason, preserving its content and audit. Resolution/rejection is blocked while any request remains SENT.

An internal note records body, occurredAt (not future), author and optional investigation evidence. Notes and their attachments never enter citizen or organization DTOs. Cases can be RESOLVED or REJECTED from review/investigation/waiting when no requests remain. Each decision retains outcome/reason/remedies/decider/time. A resolved decision is hidden from external views until explicit COMMUNICATE. Rejection is terminal and immediately exposes its reasoned decision to the complainant. CLOSE requires an already communicated resolved outcome. CLOSED and REJECTED cannot reopen or change; no appeal process is invented.

Every state transition appends ComplaintStatusHistory. Reasons for assignment, cancellation and administrative actions are kept in scoped audit records; external timelines contain only status/time. Writes use serializable transactions and revision checks. A 409 CONFLICT_RETRY can also represent a serialization conflict; reload before retrying. SQL independently blocks submitted edits, case deletion, invalid transitions and edits/deletions to append-only history, replies, decisions and notes.

## API contracts

All paths below start with /api.

| Method/path | Caller/body |
|---|---|
| GET /complaint-categories | Any authenticated account; active IDs/codes/names |
| POST /complaints | Citizen; {} |
| GET /complaints | Citizen; own cases, page/limit and optional status |
| GET /complaints/:id | Authorized view described above |
| PATCH /complaints/:id/draft | Owner; {expectedRevision,draft} |
| POST /complaints/:id/submit | Owner; {expectedRevision} |
| GET /organizations/:id/complaints | Authorized organization; disclosed cases only |
| GET /staff/complaints | Independent MFA staff; submitted cases, page/limit/status |
| POST /staff/complaints/:id/assign | Staff; {expectedRevision,officerId,reason} |
| POST /staff/complaints/:id/disclosure | Assigned staff; {expectedRevision,summary} |
| POST /staff/complaints/:id/notes | Assigned staff; {expectedRevision,body,occurredAt,documentIds} |
| POST /staff/complaints/:id/information-requests | Assigned staff; {expectedRevision,target,subject,body,dueAt}; target CITIZEN or ORGANIZATION |
| POST /complaint-requests/:id/responses | Intended audience; {expectedRevision,body,documentIds} |
| POST /staff/complaint-requests/:id/cancel | Assigned staff; {expectedRevision,reason} |
| POST /staff/complaints/:id/decision | Assigned staff; {expectedRevision,decision,outcome,reason,remedies?}; decision RESOLVED or REJECTED |
| POST /staff/complaints/:id/actions | Assigned staff; {expectedRevision,action,reason}; action INVESTIGATE, COMMUNICATE or CLOSE |
| POST /complaints/:id/documents | Eligible uploader; binary contract below |
| GET /complaints/:id/documents | View-filtered metadata, including own pending uploads |
| GET /complaints/:id/documents/:documentId/content | Scoped private attachment download |
| POST /staff/complaints/:id/documents/:documentId/rescan | Assigned staff in an open investigation; {} |

Creation returns 201; request, reply, note and upload creation also return 201. Other successful writes return 200. Case-changing writes return the new revision, even when status stays the same. Use returned requestId for replies/cancellation. Lists default to 20 rows and cap at 100. Main details include selected timeline/requests/responses/decisions; citizen details include draft and original attached document metadata, staff details include typed case and internal notes.

A response includes documentAttachment_complaintResponse entries with documentId; document metadata/downloads use the scoped endpoints. There are no invoice/payment, enforcement penalty or external case-forwarding actions in this module.

## Private evidence

POST raw application/octet-stream bytes with x-file-name (URL-encoded), x-file-type and x-document-purpose. PDF, PNG and JPEG signatures/extensions are checked; maximum 5 MiB per file, 100 stored files per case, 20 attached IDs per submission/reply/note.

| Purpose | Upload authority |
|---|---|
| COMPLAINT_EVIDENCE | Complainant while DRAFT |
| COMPLAINT_RESPONSE | Intended external audience while an addressed SENT request exists |
| INVESTIGATION | Assigned independent officer during review/investigation/waiting |

Private local storage keys use complaints/<case UUID>/<random UUID>.bin. Keys, hashes and internal storage paths are never returned externally. Failed database writes clean up their newly uploaded object. The document row remains immutable apart from scan status. SQL attachment guards require matching case, purpose and uploader/record author, and preserve attached evidence.

Citizens can list/download their own non-internal uploads. Organizations can list/download their own response uploads and evidence attached to organization responses. Staff see attached evidence and their own uploads; they cannot browse another participant's unattached files. Scanner status gates content download and attachment use. Development files are explicitly LOCAL_UNSCANNED; production uses the existing ClamAV configuration and rejects unavailable/infected scanning. Assigned staff can rescan during an open investigation. A real updated daemon and production storage remain deployment setup.

Private bytes are rechecked against size/hash at submission/attachment/download. Reads occur inside bounded local transactions for attachments; a future high-latency remote storage adapter needs a preflight/integrity strategy that does not hold long database transactions.

## Example

Use [the fictional full form](complaint-example.json), replace categoryId from GET /api/complaint-categories and upload real evidence first if attaching any. The example reports an unknown organization and refuses sharing.

```powershell
$base = "http://localhost:5000/api"
# $session is a signed-in Citizen WebRequestSession from the authentication guide.
$headers = @{ Origin = "http://localhost:3000" }
$c = Invoke-RestMethod "$base/complaints" -Method Post -WebSession $session -Headers $headers -ContentType "application/json" -Body "{}"
$form = Get-Content docs/complaint-example.json -Raw | ConvertFrom-Json
$body = @{ expectedRevision = $c.revision; draft = $form } | ConvertTo-Json -Depth 12
$c = Invoke-RestMethod "$base/complaints/$($c.id)/draft" -Method Patch -WebSession $session -Headers $headers -ContentType "application/json" -Body $body
$body = @{ expectedRevision = $c.revision } | ConvertTo-Json
$c = Invoke-RestMethod "$base/complaints/$($c.id)/submit" -Method Post -WebSession $session -Headers $headers -ContentType "application/json" -Body $body
```

Notifications create safe in-app events/recipient rows for submission, information requests, disclosure, communicated outcomes and closure/rejection. Content avoids copying request bodies or investigation notes. External email/SMS delivery, preferences and read APIs remain Stage 8. SMTP support in authentication does not imply complaint mail is delivered.

## Migration and next work

[Migration 006](../prisma/migrations/20261226000600_complaint_workflows/README.md) is additive: seven Complaint columns, response source, document case scope, four checks and three triggers. It inserts seven category configuration rows using source-derived names/codes, preserving existing codes. No complaint/account/business fixture enters the main database. Legacy rows are not rewritten into invented historical submissions.

The database still has 56 models and 21 enums. Current live counts are in [Stage 6 validation](stage-6-validation.md). Next is Stage 7: compliance questionnaires, assessments, corrective actions and data breaches. Frontend wiring remains Stage 9.

