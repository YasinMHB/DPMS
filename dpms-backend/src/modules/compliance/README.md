# Compliance

**Purpose:** Manage questionnaire versions, typed organization compliance attempts, assessments/reviews and corrective actions.

**Files:** compliance-schema.ts defines seven answer types, exact-decimal/date validation and authoring constraints. compliance-service.ts implements publication/cloning, partial answers/submission, fresh evidence on revised attempts, reviewer assignment, versioned findings, corrective instructions, retained evidence rounds and verification. compliance-routes.ts mounts authenticated staff and organization contracts.

**Workflow:** Independent MFA staff publish a frozen version. Organization members save partial typed answers and submit against that exact definition. Assigned staff retain interim assessments and a final approval/change request. CHANGES_REQUIRED creates a new linked attempt; it never edits prior answers. Corrective action evidence is submitted/returned/verified in separate retained events. Open actions across the filing cohort block approval.

**Models:** Questionnaire/Version → Question/Option → ComplianceSubmission/QuestionResponse. ComplianceReview/StatusHistory retain decisions. CorrectiveAction/CorrectiveActionEvent retain instructions, assignment, progress/evidence/verification. DocumentAttachment links answers or a precise corrective event. Shared [regulatory services](../regulatory/README.md) provide authorization, requests and private evidence. ReferenceCounter/audit/notifications are reused.

**Portals:** Admin builder/review/corrective screens and organization questionnaire/review/evidence screens map to these APIs. Date in the admin builder is SHORT_TEXT with format DATE; numeric organization answers use NUMBER. All seven existing enum types work; no frontend source was edited for integration.

**Use:** Create a questionnaire and first draft with POST /api/staff/questionnaires; save/publish the version using the [fictional definition](../../../docs/questionnaire-example.json). Organization creates /api/organizations/:id/compliance-submissions, saves answers with returned question IDs and submits with expectedRevision. [Full API guide](../../../docs/compliance-breaches.md).

**Checks:** bun run test:regulatory:integration uses only its own temporary local PostgreSQL database/files. bun scripts/verify-regulatory-setup.ts is read-only. See [validation](../../../docs/stage-7-validation.md).

**Modification/future:** Update schemas, explicit DTOs, privacy tests, model catalogue and a new migration together. Keep published definitions/submitted attempts immutable, decimals as strings and evidence rounds ordered by action revision. Do not replace proof with a client verified flag. Production scheduling/scoring/retention policy needs DPA confirmation; notification delivery and frontend integration are later stages.

