> Correction: the default frontend now renders the original screen designs with API adapters in `dpms-frontend/src/features/connected`. All 183 original screen files, shared CSS and Tailwind configuration match the Git baseline. Earlier replacement-UI browser results below are historical and do not validate the restored screens. See the current frontend integration guide for the original-screen runner.

# Stage 9 frontend/API integration

The four portals now default to real `/api` calls through the Next same-origin proxy. See [frontend setup and workflows](../../dpms-frontend/docs/live-integration.md). Better Auth cookie sessions, current-session staff MFA, scoped organization memberships and server revision/assignment checks remain authoritative. No schema migration is added by Stage 9.

## Additive contracts

`GET /api/staff/users?page=1&limit=20&search=...` requires `users.manage` or `access.manage` with current-session MFA. It returns bounded nondeleted user identity/status/verification flags plus global role IDs/names/scopes. It never selects accounts, password hashes, factor secrets, recovery codes or sessions. Global role grants/revocations and account status use the existing audited access APIs and revoke sessions.

`GET /api/staff/reviewers?permission=registrations.review&organizationId=<UUID>` requires the requested global permission/MFA. Accepted permission values: registrations.review, complaints.review, compliance.review, breaches.review and contact.manage. Results contain only active verified users' IDs/names with that exact GLOBAL permission, limited to 100. If organizationId is supplied, any membership affiliation excludes that user. Assignment APIs still enforce independence, conflicts and current authority inside their write transactions.

Registration draft PATCH accepts `{expectedRevision,data,replace?:boolean}`. Complaint draft PATCH accepts `{expectedRevision,draft,replace?:boolean}`. Default false preserves merge behavior. True replaces the entire validated partial draft, allowing optional fields to be cleared. Ownership, editable statuses, revision checks, selected-file scope and audit/history behavior remain enforced. Original submitted versions are not replaced. Frontend callers merge their saved draft with current-step values before sending replacement.

These contracts use existing User/Role/Permission/UserRole/OrganizationMembership, RegistrationApplication and Complaint relationships. No new grants or tables are introduced. Read-only directory projections support selection without exposing credentials or broad business data.

## Validation and modifications

`bun run test:frontend:integration` launches real Next/Express/Edge against an owned temporary PostgreSQL 19 database and private files/outbox. Its prerequisite isolated Next build is documented in the frontend guide. The runner verifies migration version/connection scope, applies all migrations, uses fictional identities, and cleans only its own UUID-named database and temporary directory. It does not run the main delivery worker or seed main business records. Browser tests live in frontend `scripts/stage9-browser.mjs`; API/form unit tests live beside frontend code. See [validation evidence](stage-9-validation.md).

Update frontend types and backend Zod schemas together. Preserve DTO field allowlists, independent staff assignment, exact decimals, consent projections and current revisions. New query endpoints require permission/privacy tests. Payments, fees/provider choice, SMS and official signing remain deferred configuration; no fake completion is added to the UI. Broader acceptance and deployment remain Stages 10 and 11.


### MHB number and registration upload/navigation correction

The owner confirmed MHB's correct registration number as 615119699. Its main organization record was updated from ORG-111 with an audit event; no main registration submission or approval was fabricated. Previously uploaded main files were all tagged OPERATING_LICENSE because the upload handler inspected a container containing both document headings. Upload classification now uses the original Replace control's position, while Select File defaults to registration certificate. Registration uploads immediately save selected document IDs to the draft. Previously mislabeled files are not automatically relabeled; the owner must upload the actual registration certificate using the corrected control.

Dashboard links explicitly dispatch their API-bound destinations, preventing Next Link's original template URL from overriding Edit draft. Submitted applications show View submission and an added Request amendment link using the existing link styling. Request amendment opens the existing profile form and collects a reason; pending submitted registrations can create an amendment request without changing their immutable snapshot. Staff can reject with notes; approval of a profile amendment still applies only after the organization is REGISTERED and the base revision matches. Existing submitted snapshots are never rewritten by this profile workflow. No original screen JSX, shared CSS or navigation layout was replaced.
