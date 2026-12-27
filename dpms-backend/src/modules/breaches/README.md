# Data breaches

**Purpose:** Accept private organization incident notifications and retain independent staff assessments/follow-up through explicit closure.

**Files:** breach-schema.ts validates partial/full reports, UTC chronology and unknown counts/incident times. breach-service.ts implements draft/save/submit/list/details, reviewer assignment, versioned assessments and current-assessment closure. breach-routes.ts exposes authenticated organization/staff APIs.

**Workflow:** Organization creates/submits a report without waiting for an unknown root cause/count. Submission freezes original fields. Assigned MFA staff assess severity, send targeted requests and append later assessments. Replies never overwrite the initial incident. Closure requires no pending requests, fresh assessment provenance, intact scan-eligible evidence and an organization-facing closure summary.

**Models:** DataBreachReport → BreachAssessment/version/basedOnRevision, BreachStatusHistory and DpaRequest/Response. Document.breachId scopes original/follow-up files; typed attachments preserve evidence. Shared [regulatory services](../regulatory/README.md) enforce membership, independent reviewer/assignment, private storage and targeted replies. Audit/reference/notifications are reused.

**Views/screens:** Organization breach-report/list/detail screens see original report and explicitly shared summaries; internal staff findings/recommendations never enter that projection. DPA assessment screens see the complete retained assessments. Finance/other organizations cannot read private incident data. Frontend integration remains Stage 9.

**Example/use:** POST /api/organizations/:id/breaches {}, PATCH /api/breaches/:id/draft with expectedRevision/draft from the [fictional form](../../../docs/breach-example.json), then submit. Staff assign, assess and use the shared follow-up endpoints. [Full contract](../../../docs/compliance-breaches.md).

**Checks/modification:** Run bun run test:regulatory:integration and the read-only bun scripts/verify-regulatory-setup.ts. Update DTO exclusions, chronology/closure tests, catalogue and a new migration with changes. Applied SQL, original notifications and assessments must not be rewritten.

**Limits/future:** Severity is an implementation classification; no unconfirmed legal deadline, penalty, reopening or external incident forwarding is implemented. Actual ClamAV/production storage and mail/SMS are deployment/later-stage configuration. Fresh assessment is required after a follow-up or assignment change; see [validation](../../../docs/stage-7-validation.md).

