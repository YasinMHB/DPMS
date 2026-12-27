# Backend modules

**Purpose:** Organize future business APIs by workflow so each module owns request validation, authorization and transactions.

**Files:** [auth](auth/README.md) implements Better Auth options/instance, verification/recovery delivery and sessions/MFA. [access](access/README.md) implements the permission matrix/bootstrap, server authorization and access-management routes. No placeholder business controllers/routes are created.

Stage 4 implements [organizations](organizations/README.md) for setup, scoped members/invitations/contacts and amendments; [registrations](registrations/README.md) for validated drafts, immutable versions, staff review/requests/decisions; and [documents](documents/README.md) for real private bytes, scan policy and authorized downloads. Shared session/origin handling now lives in [middleware](../middleware/README.md); service writes still recheck organization/reviewer authority.

**Workflow:** Future request → session/permission check → Zod validation → module service transaction → safe response DTO. A DTO is a deliberately selected public response shape; it avoids exposing internal database columns.

**Database relationships:** The responsibility table in [database-design.md](../../docs/database-design.md) maps all planned modules to their models. Shared users/memberships link records across portals.

**Frontend:** The Introduction, Citizens, Organizations and DPA Admin portals share these services but receive permission-scoped data.

**Example/use:** Registration review will validate a submitted version, save ApplicationReview/history and apply the accepted Organization profile in one transaction. It will not trust a client-provided staff ID.

**Future integration:** Auth/permissions and organization registration/approvals are implemented. Next: certificates → complaints → compliance/breaches → finance/notifications → frontend integration. Stage 4 implements only registration-scoped DPA requests/documents; other business targets are added with their modules.

**How to modify:** When implementing a module, create real routes/services/request schemas and its README together. Include database relationships, frontend screens and executable checks. Do not populate unused folders simply to match an architecture diagram.


## Stage 5 update

[Certificates](certificates/README.md) implements eligibility, fee holds, immutable issuance, scoped reads, status decisions, renewal drafts and minimal public verification. Payment-provider reconciliation and signed PDFs remain future integration.


## Stage 6 update

[Complaints](complaints/README.md) implements citizen intake/tracking, assigned independent MFA investigation, requests/replies, consent-gated respondent summaries and retained decisions through closure. Citizen, organization and staff views have separate field selection. Next is compliance and breaches; frontend integration remains Stage 9.


## Stage 7 update

[Compliance](compliance/README.md), [breaches](breaches/README.md) and [regulatory](regulatory/README.md) implement Stage 7. Published definitions and submitted attempts remain immutable; revisions/new assessments/evidence rounds append history. Staff authority is independent, assigned and MFA-verified. Organization breach DTOs exclude internal findings. Next: Stage 8.


## Stage 8 update

Stage 8 adds [finance](finance/README.md), [notifications](notifications/README.md), [content](content/README.md), [contact](contact/README.md) and [reporting](reporting/README.md). Real provider/fees are explicitly deferred; private outbox is selected and SMS disabled. Their READMEs describe files, models, scopes, commands and modification points. Frontend wiring is Stage 9.
