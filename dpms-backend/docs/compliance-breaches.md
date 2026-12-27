# Compliance and data breaches — Stage 7

Stage 7 implements questionnaire authoring/publication, organization compliance attempts, versioned assessments/reviews, corrective instructions and evidence verification, breach drafts/submission, staff assessments, targeted follow-up and closure. The frontend remains on its existing service layer until Stage 9. See [validation](stage-7-validation.md), [compliance module](../src/modules/compliance/README.md), [breach module](../src/modules/breaches/README.md) and [shared regulatory services](../src/modules/regulatory/README.md).

## Authorization and privacy

Every route is authenticated; writes use the existing origin protection. Organization operations require active membership and the corresponding compliance.submit or breaches.submit permission. Request replies also require requests.respond. Finance/read-only memberships cannot read these private workflows merely through organizations.read.

Questionnaire management and compliance staff reads/reviews require compliance.review; breach staff operations require breaches.review. Current-session MFA applies to staff. Independent staff can read submitted records and queues; staff cannot inspect drafts. Review/assessment/request/closure/evidence-verification edits require the assigned reviewer. Assignment validates an active verified user with the appropriate global review permission. Any membership in the subject organization, including suspended membership, blocks staff review and assignment. Staff identities do not switch to a broader organization projection to evade that conflict check.

Organization DTOs omit internal reviewer identifiers. Compliance findings/scores and corrective instructions/reasons are written for the organization's review screen. Breach findings/recommendations are internal: only an explicitly authored organizationSummary, its severity/version/time and a closureSummary enter the organization's assessment view. Internal findings never become shared merely because a case closes. Request subjects/bodies are organization-facing; audit rows and notification bodies do not copy internal findings or full uploaded forms.

No public compliance/breach endpoint is added. Direct selections open a UUID-based endpoint and recheck access.

## Questionnaire authoring and immutable versions

Create a Questionnaire identity using an uppercase code/title. Its first QuestionnaireVersion is an empty draft. Save the draft with expectedRevision, title, optional description/dueAt and an ordered questions array. Saving replaces the entire draft definition and generates fresh question/option IDs; no organization can submit against a draft.

Question codes are stable uppercase identifiers; array order becomes position. Choice values are stable string identifiers with labels, ordered by the array. Duplicate codes/values and invalid type/options combinations are rejected. Definitions are limited to 100 questions and 50 options per question; choice questions need at least two options, other types cannot have options.

| Type | Answer fields |
|---|---|
| YES_NO | booleanValue, including false |
| SINGLE_CHOICE | selectedValues with exactly one defined value |
| MULTIPLE_CHOICE | selectedValues with one or more unique defined values |
| SHORT_TEXT | textValue, up to 500 characters |
| NUMBER | numberValue as an exact-decimal string |
| LONG_TEXT | textValue, up to 10,000 characters |
| FILE | documentIds with at least one private uploaded file |

NUMBER accepts at most 16 integer digits and four fractional digits, matching Decimal(20,4). JSON numbers, exponential notation and excess precision are rejected; the server returns decimal strings, avoiding JavaScript rounding. A question can require supporting evidence through evidenceRequired in addition to its scalar answer. FILE uses documentIds rather than a separate scalar.

The current admin builder's Date control maps to SHORT_TEXT with format=DATE; it validates a real YYYY-MM-DD date. The existing schema's seven answer types remain unchanged. The organization form's numeric question uses NUMBER; explanatory response maps to LONG_TEXT. Frontend wiring must apply these mappings explicitly in Stage 9.

Publish validates a nonempty complete definition and freezes version title/description/deadline, questions, options and publication time. SQL guards independently reject later definition edits/deletions. Clone an existing version into a new draft to make changes; previous question IDs and answers stay intact. Archive only a published version: it disappears from the new-filing catalogue, but existing drafts, revisions and historical views still use its immutable definition. Nothing edits a previously published version in place.

Version title/description are snapshots rather than joins to a potentially renamed questionnaire identity. The migration fills legacy snapshots from the best available current Questionnaire row; it does not claim unknown historical titles. The main local database had no legacy definitions.

## Organization submission and revised attempts

The organization creates a submission for a published version and a period label. Version dueAt is inherited; the API does not invent a legal deadline. Period is a trimmed, case-sensitive label supplied by the filing organization until DPA scheduling policy is confirmed. One initial filing per organization/version/period is allowed, with at most one open attempt. A new questionnaire version creates a distinct filing scope.

Draft input is {expectedRevision, answers:[...]}; each row includes questionId, its type-appropriate field and optional documentIds. A save replaces the answer array. Partial saves may omit required questions; supplied values must already match the exact definition and option set. Unknown questions, mixed scalar types, duplicate rows and duplicate evidence IDs across questions are rejected. Omit an unanswered optional question rather than submitting an empty value.

Submit revalidates required answers, evidence requirements, scan state, file existence and integrity. It creates typed QuestionResponse rows tied to the exact version and immutable typed attachments, freezes draft answers/metadata and records submission time/actor/history. A later save cannot replace submitted answers.

Workflow: DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED or CHANGES_REQUIRED. Assignment advances the first review state; an assigned officer may retain interim assessments with decision UNDER_REVIEW, then record a final versioned review. Each assessment/final review appends ComplianceReview with findings, optional score from 0–100 and server time. No outstanding SENT request may remain at final review.

CHANGES_REQUIRED ends that attempt. The organization creates a new DRAFT using the revisions endpoint: same organization/version/period, attempt+1 and unique previousId. Scalar/choice values are copied for convenience, all evidence IDs are cleared and FILE answers are removed. Fresh case-scoped uploads are required. The old submitted answers, review versions, files and history remain unchanged. This also works for an already archived definition, since it continues the existing filing.

Approval is blocked while corrective actions anywhere in that organization/version/period cohort remain OPEN, IN_PROGRESS or EVIDENCE_SUBMITTED. VERIFIED/CLOSED actions satisfy that gate. Corrections to old attempts therefore cannot be bypassed by opening a new attempt. New corrective instructions cannot be added after that cohort is approved.

## Corrective actions and evidence rounds

Assigned compliance staff create an action from an interim or CHANGES_REQUIRED review. Title, instructions and explicit future dueAt are required; an optional organization assignee must have active membership and compliance.submit. Assignee is a work-routing field; other authorized members can still carry out the task. The action has its own assigned independent reviewer and can be reassigned while not closed, with reason/current revision.

OPEN → IN_PROGRESS → EVIDENCE_SUBMITTED → VERIFIED → CLOSED. An organization may submit evidence directly from OPEN. Evidence submission requires one or more current action-scoped files and a reason. Staff RETURN moves EVIDENCE_SUBMITTED back to IN_PROGRESS with a retained reason; ACCEPT verifies the latest evidence round and sets verifiedAt. CLOSE requires VERIFIED and rechecks the latest proof.

CorrectiveActionEvent retains every creation, assignment, progress/evidence, return, verification and closure. Its revision equals the parent action revision, giving an unambiguous order even for equal timestamps. Each evidence round attaches files to its own event. Previous rejected evidence is never overwritten, and verification selects the latest actual evidence event, not an assignment event with the same status.

Overdue is computed when dueAt has passed and the action is not VERIFIED/CLOSED. Deadlines do not silently mutate state or issue penalties. No legal enforcement order, fine, appeal or automatic extension policy is invented.

## Breach reporting and assessments

Create an empty organization draft, then save a partial form. Submission requires discoveredAt, affectedIndividuals (integer >=0 or explicit null for unknown), summary, nonempty dataCategories, mitigationActions and documentIds (may be empty). incidentAt and rootCause can remain null/unknown. Times are UTC ISO datetimes, cannot be future, and a known incident cannot occur after discovery. A report can be filed before the final affected count/root cause is known.

DRAFT → SUBMITTED → UNDER_ASSESSMENT ↔ FOLLOW_UP_REQUIRED → CLOSED. Submission freezes the original draft/typed report. Follow-ups append DpaRequestResponse; they never rewrite original facts. An assigned independent reviewer appends severity LOW/MODERATE/HIGH/CRITICAL, internal findings, optional internal recommendations and an optional organization-facing summary.

BreachAssessment has a monotonic version and basedOnRevision. Closure requires a current assessment against the latest report/follow-up revision, no outstanding requests, intact scan-eligible evidence and an explicit organizationSummary for the closure. If a reply, cancellation or assignment occurred after the latest assessment, record a fresh assessment before closing. Closed reports cannot reopen or edit. Original reporting time remains separate from discovery time; no unconfirmed statutory reporting window is hardcoded.

## Shared information requests and private evidence

Only assigned staff with requests.manage can send/cancel requests for UNDER_REVIEW compliance or UNDER_ASSESSMENT/FOLLOW_UP_REQUIRED breaches. A request targets exactly the subject organization, has a future explicit dueAt and immutable subject/body. The intended organization needs both its workflow permission and requests.respond to reply. Each SENT request accepts one retained reply; further exchanges use another request. Staff may cancel an unanswered request with reason. Compliance remains UNDER_REVIEW while waiting; breaches remain FOLLOW_UP_REQUIRED until the last outstanding request is answered/cancelled.

Read request responses and their document IDs through the case details. DueAt does not automatically cancel a request. Cases cannot be finalized with pending SENT requests. All request/response/file writes recheck current authorization inside their transaction.

Binary upload contract: application/octet-stream, maximum 5 MiB, x-file-name URL-encoded, x-file-type and x-document-purpose. PDF/PNG/JPEG signatures and extensions are checked. Each context allows at most 100 stored files and each answer/reply/event at most 20 IDs.

| Context/purpose | Upload permission/state |
|---|---|
| compliance / COMPLIANCE_EVIDENCE | Organization, DRAFT |
| breaches / BREACH_EVIDENCE | Organization, DRAFT |
| corrective-actions / CORRECTIVE_EVIDENCE | Organization, OPEN/IN_PROGRESS |
| compliance or breaches / REGULATORY_RESPONSE | Intended organization while a SENT request exists |

Private keys use the fixed context/UUID/object-UUID namespace. Metadata never exposes keys/hashes. Organization workflow members can list/download files in their context; independent staff can see attached files after submission, not unsubmitted drafts or loose pending uploads. Wrong-context IDs cannot be attached/downloaded. Replies and corrective events require the document uploader to be their author. Scan status gates file use/download; size/hash are rechecked against private bytes. Staff can rescan attached files during an open assigned review.

Development uploads are visibly LOCAL_UNSCANNED; staff decisions/verification need acknowledgeUnscanned=true when relying on them. Production requires the existing real ClamAV configuration and rejects unscanned/unavailable/infected evidence. Actual daemon/production storage remain deployment configuration. Private local file reads are bounded but occur inside submission/review transactions; a future high-latency remote store needs a latency-safe integrity design.

All case-changing writes require expectedRevision and return the new revision. Serializable/unique conflicts return 409; reload before retrying. Existing parent records and historical evidence are never reset or deleted.

## API routes

All paths start with /api. Creation returns 201; reads/other updates return 200 except assessment/review/request/reply creation (201). Lists accept page/limit; workflow lists optionally accept status.

| Method/path | Body or result |
|---|---|
| POST /staff/questionnaires | {code,title,description?} → identity and first versionId |
| GET /staff/questionnaires | Identities with version summaries |
| POST /staff/questionnaires/:id/versions | {cloneFromId?} |
| GET /staff/questionnaire-versions/:id | Draft/published definition for staff |
| PATCH /staff/questionnaire-versions/:id | {expectedRevision,title,description?,dueAt?,questions} |
| POST /staff/questionnaire-versions/:id/publish or /archive | {expectedRevision} |
| GET /organizations/:id/questionnaire-versions | Published catalogue/definitions |
| POST /organizations/:id/compliance-submissions | {versionId,period} |
| GET /organizations/:id/compliance-submissions | Organization list |
| GET /staff/compliance-submissions | Independent submitted queue |
| GET /compliance-submissions/:id | Definition, answers, reviews, history, requests |
| PATCH /compliance-submissions/:id/draft | {expectedRevision,answers} |
| POST /compliance-submissions/:id/submit or /revisions | {expectedRevision} |
| POST /staff/compliance-submissions/:id/assign | {expectedRevision,reviewerId,reason} |
| POST /staff/compliance-submissions/:id/assessments | {expectedRevision,findings,score?,acknowledgeUnscanned?} |
| POST /staff/compliance-submissions/:id/reviews | Above plus decision APPROVED/CHANGES_REQUIRED |
| POST /staff/compliance-reviews/:id/corrective-actions | {title,description,dueAt,assignedToId?} |
| GET /organizations/:id/corrective-actions or /staff/corrective-actions | Scoped list |
| GET /corrective-actions/:id | Instructions and retained event/evidence history |
| POST /corrective-actions/:id/progress | {expectedRevision,action,reason,documentIds}; START/SUBMIT_EVIDENCE |
| POST /staff/corrective-actions/:id/assign | {expectedRevision,reviewerId,reason} |
| POST /staff/corrective-actions/:id/review | {expectedRevision,decision,reason,acknowledgeUnscanned?}; ACCEPT/RETURN/CLOSE |
| POST /organizations/:id/breaches | {} |
| GET /organizations/:id/breaches or /staff/breaches | Scoped list |
| GET /breaches/:id | Original report, safe assessments, requests/history |
| PATCH /breaches/:id/draft | {expectedRevision,draft} |
| POST /breaches/:id/submit | {expectedRevision} |
| POST /staff/breaches/:id/assign | {expectedRevision,reviewerId,reason} |
| POST /staff/breaches/:id/assessments | {expectedRevision,severity,findings,recommendations?,organizationSummary?,acknowledgeUnscanned?} |
| POST /staff/breaches/:id/close | {expectedRevision,reason,organizationSummary,acknowledgeUnscanned?} |
| POST /staff/regulatory/:kind/:id/information-requests | {expectedRevision,subject,body,dueAt} |
| POST /regulatory-requests/:id/responses | {expectedRevision,body,documentIds} |
| POST /staff/regulatory-requests/:id/cancel | {expectedRevision,reason} |
| POST /regulatory/:kind/:id/documents | Binary upload contract above |
| GET /regulatory/:kind/:id/documents | Scoped metadata |
| GET /regulatory/:kind/:id/documents/:documentId/content | Private download |
| POST /staff/regulatory/:kind/:id/documents/:documentId/rescan | {} |

kind is compliance, breaches or corrective-actions for files; information requests support only compliance/breaches. Scores/number values serialize as strings.

Use [fictional questionnaire definition](questionnaire-example.json) and [breach draft](breach-example.json) with a real authorized local session. Replace template IDs with returned IDs and upload actual evidence before referencing it. Examples are documentation, not seeded regulatory forms or legal policies.

## Database and next work

[Migration 007](../prisma/migrations/20261226000700_compliance_breach_workflows/README.md) adds the CorrectiveActionEvent model plus snapshot/revision/lineage/evidence context fields, indexes and guards. There are now 57 models and 21 enums. No real questionnaire, submission, corrective action or breach was created locally.

Safe in-app workflow notification records are created for submissions, final reviews, action decisions, shared assessments, requests and closure. External delivery/read/preferences remain Stage 8. Next is **Stage 8: finance, notifications and supporting public APIs**; provider settings/legal fees and official certificate signing still need confirmed configuration/policy.

