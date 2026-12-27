# Registration submission and review

**Purpose:** Implement the actual six-step organization registration, resubmission, staff review, information requests and approval/rejection/return workflow.

**Files:** `registration-schema.ts` defines partial/full form and profile fields, date/name/phone/declaration checks and conversion into typed snapshot columns. `registration-service.ts` implements draft creation/save, immutable submission versions, status transactions, assignment, requests/replies and decisions. `registration-routes.ts` exposes the organization and staff endpoints.

**Workflow:** Create one open INITIAL application → save partial draft with expectedRevision → upload private required documents → submit a validated snapshot → assign an independent authorized reviewer → request information/return/reject/approve. Replies append records and do not overwrite older replies. Resubmission retains the application reference, creates the next immutable version and returns the application to the review queue. Approval updates the accepted organization/representative, records the review/history/audit and stores in-app notifications.

**Models:** RegistrationApplication holds mutable draft JSON/current state/revision. RegistrationApplicationVersion holds immutable typed submitted fields and declarations. ApplicationReview references the exact submitted version. ApplicationStatusHistory retains each transition. Documents attach to versions or DpaRequestResponse; DpaRequest ties information requests to the same organization/application. Organization stores the accepted current profile. ReferenceCounter and AuditLog/Notification/NotificationRecipient support numbering and communication.

**Frontend:** Six registration wizard steps, draft saved/review/confirmation/tracker states, additional-information response, DPA approval queue, review workspace, reviewer assignment and decision history. Loading/error/success variants are UI state, not separate database records.

**Example/use:** A fictional incomplete draft with just organizationName can be saved but cannot be submitted. A complete form must include validated license/address/contact/handling/declaration data and both document categories. [registration-example.json](../../../docs/registration-example.json) is a full fictional shape; add real uploaded document IDs. Exact routes and PowerShell are in [the Stage 4 guide](../../../docs/organizations-registration.md).

**Concurrency/history:** Every mutable application change uses the current expectedRevision. Serializable transactions and unique indexes stop competing open applications/version races. Reference numbers use an atomic prefix/year counter. Only the assigned MFA-verified independent reviewer can decide an UNDER_REVIEW application; the submitter or any organizational affiliate is disqualified. Submitted snapshots, reviews, request responses and attachment links cannot be rewritten/deleted. Staff cannot inspect unrelated unsent drafts.

**Approval boundaries:** documentsComplete is a manual completeness declaration, not an antivirus assertion. Production requires CLEAN scans. Development LOCAL_UNSCANNED evidence requires explicit reviewer acknowledgement, recorded in audit. Approval sets application APPROVED and organization REGISTERED but issues **no certificate/invoice**. Certificate eligibility, fees and issuance belong to later stages.

**Modification/future:** Add fields to strict schemas, catalogue/snapshot mapping and docs together; introduce a new migration rather than editing applied ones. Preserve old versions. Renewal APIs are Stage 5. Legal deadlines, tariffs and final declaration wording are not invented by this code. Add module tests/contracts before connecting frontend services in Stage 9.

## Stage 9 draft editing

The live wizard uses expectedRevision/data/replace:true to replace a complete partial draft after merging the current saved draft with edited step values. This allows clearing optional fields. Existing clients default to merge behavior. Editable-status, membership, revision and selected-document checks remain enforced; submitted versions remain immutable. See [integration](../../../docs/frontend-integration.md).

## Per-field registration reviews

The original admin Verify/Flag controls now call `GET/POST /api/staff/registrations/:id/field-reviews`. Both require registrations.review, current-session MFA, authorized application access and an independent actor. A POST requires `{expectedRevision,field,status,notes}`; status is VERIFIED or FLAGGED and notes require 3–5000 characters. Only submitted/under-review applications are writable. Revision checking and the append-only audited write run in a serializable transaction. The event stores the submitted version ID; the read projection returns only the current version's review annotations. Resubmission therefore does not inherit verification from an older snapshot. Field marks are review annotations, not an application approval or an edit to submitted values. The original overall decision flow and its document checks remain separate.

No schema migration is required: append-only AuditLog records persist these review annotations and reasons. Existing public audit projections do not expose changes. UI data binding replaces original fictional field values and false default Verified/Flagged marks, requests a reason in the existing dialog style, reloads persisted state and exposes pressed state for accessibility. The browser regression flags Legal Organization Name, refreshes to verify persistence, then verifies it before completing the ordinary approval flow.
