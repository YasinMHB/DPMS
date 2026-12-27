# Complaints

**Purpose:** Own citizen complaint intake/tracking and staff investigation through a reasoned decision and closure.

**Files:** complaint-schema.ts defines strict partial/full intake schemas and revision/response inputs. complaint-service.ts implements authorization, explicit DTOs, serializable writes, evidence integrity, case transitions, assignment, targeted requests/replies, disclosure and decisions. complaint-routes.ts mounts the authenticated HTTP contract, including bounded raw uploads and scoped downloads.

**Workflow:** Citizen creates/saves a draft, selects active category and optional real organization, uploads private evidence and submits. An independent MFA officer is assigned. Only that officer can add internal notes, disclose an approved organization summary with sharing consent, send/cancel targeted requests or decide. Replies append immutable records; outstanding requests block a decision. RESOLVED needs COMMUNICATE before external access to the outcome, then CLOSE. REJECTED is terminal with a visible reasoned decision.

**Models/relationships:** Complaint owns citizen, optional category/respondent/assignedOfficer, mutable draft followed by frozen typed submission, revision and lifecycle dates. ComplaintStatusHistory, ComplaintResponse, ComplaintDecision and InvestigationNote retain events. DpaRequest links exactly one complaint/audience. Document.complaintId scopes evidence; DocumentAttachment links the original submission, a reply or internal note. ReferenceCounter, AuditLog and notifications are reused. There are no new models or enums.

**Portals:** Citizens see only their own inputs/requests/replies and communicated outcomes. Organizations with complaints.respond see only disclosed summaries, their targeted requests/replies and shared decisions; no original citizen evidence/contact data. Staff read submitted independent cases; edits require assignment and current-session MFA. Frontend screens remain unchanged until Stage 9.

**Example/use:** POST /api/complaints with {}, PATCH /api/complaints/:id/draft with expectedRevision/draft from the [fictional form](../../../docs/complaint-example.json), then POST /api/complaints/:id/submit. Staff use the returned UUID directly; never authorize by public reference alone. [Full API contract](../../../docs/complaints.md) lists exact bodies.

**Checks:** bun run test:complaints:integration creates/removes only its own temporary PostgreSQL database/private files. bun scripts/verify-complaints-setup.ts reads main schema/counts without printing secrets. See [validation](../../../docs/stage-6-validation.md).

**Modification:** Update the reviewed catalogue in scripts/build-schema.ts, regenerate it, add a new migration when structure changes and update DTO/privacy tests. Applied SQL is immutable. Keep organization projections explicit and do not add internal/citizen fields through object spreading. Recheck scoped authority inside writes and preserve revision checks, history and original submission.

**Limits/future:** Consent refusal has no staff bypass. No post-submission respondent relinking, appeal/reopening or deletion API is invented. Production intake/retention policy needs DPA confirmation. External notification delivery remains Stage 8; frontend wiring Stage 9. Actual ClamAV/production storage are deployment setup. Local evidence reads are bounded but occur inside transactions; remote storage requires a latency-safe integrity design.


## Stage 9 draft editing

Live complaint steps use expectedRevision/draft/replace:true after merging saved steps. Replacement clears optional fields; omitted replace retains existing merge semantics. Ownership, DRAFT-only editing, revision checks, submission validation and private projections remain enforced. Live portals use scoped requests/replies and genuine evidence uploads. See [integration](../../../docs/frontend-integration.md).
