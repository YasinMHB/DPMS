# Remaining DPMS development stages

## Current checkpoint

The frontend portal design phase and backend/schema foundation are complete. The initial migration `20261226000100_initial` is now applied to the local **PostgreSQL 19.0 server at localhost:5433**, database **dpms_db**, schema **public**. It created 56 DPMS tables plus `_prisma_migrations`. Prisma reports the database is up to date. No demo seed was requested or inserted during this migration task. The other local PostgreSQL server was not changed.

pgAdmin 4 is the management interface for this PostgreSQL server. To see the tables, expand the server registration whose connection port is **5433**, then **Databases → dpms_db → Schemas → public → Tables**. Right-click Databases/Tables and select **Refresh** if the new database/tables are not visible. Check the registration's **Properties → Connection → Port** if two server entries look similar. Table creation is complete even if the pgAdmin tree has not refreshed.

## Stage 3 — Authentication and server permissions

- Implement Better Auth Express integration, email/password signup/signin, email verification, password reset, sessions and signout.
- Configure actual mail delivery and decide whether phone verification is required; do not use the frontend's fixed demo codes.
- Implement verified MFA enrollment and challenge/recovery for staff and other required accounts.
- Enforce account status, global roles/permissions and organization-scoped membership on the server. Agree the role permission matrix first.
- Verify that one organization cannot access another's private records, citizens can access only their own cases, and staff permissions are enforced.
- Add API contracts, tests and module README updates. Optionally run the documented local seed when development accounts are wanted.

**Ready when:** identity, sessions, recovery, MFA and scoped permissions work through real backend requests, with no reliance on client-side role checks.

## Stage 4 — Organizations, registration and approvals

- Implement organization setup, contacts, memberships/invitations and profile access.
- Add the six-step registration draft/submission APIs with Zod validation, immutable submitted versions, documents and unique references.
- Implement staff assignment/review, additional-information requests/responses, decisions, status history and approved profile amendments.
- Add shared document upload/storage/scanning and safe audit-writing services as these workflows need them.

**Ready when:** an organization can submit an application and authorized staff can review it without losing prior submissions or decisions.

## Stage 5 — Certificates and public verification

- Implement issuance eligibility using complete documents, approved review and required fee settlement. Establish a tested fee-settlement check before enabling issuance; wire the payment provider in Stage 8.
- Implement certificate details by ID, public verification by certificate number, expiration projection, renewals and authorized suspension/reinstatement/revocation.
- Generate official certificate documents only after the signing/approval policy is confirmed.
- Preserve issuance/status history and ensure public responses expose approved public fields only.

**Ready when:** selected certificates open directly, public verification is accurate and ineligible applications cannot receive certificates.

## Stage 6 — Citizen complaints and investigations

- Implement drafts/submission, category selection, unknown-organization reporting, complainant/incident/impact/action/declaration fields and supporting evidence.
- Add citizen tracking, staff assignment/investigation, DPA information requests and citizen/organization replies.
- Implement resolution/outcome/closure with permission-scoped views, retained decisions and status history.

**Ready when:** a complaint can complete its whole workflow while protecting citizen data and internal investigation notes.

## Stage 7 — Compliance and data breaches

- Implement questionnaire building/publishing/versioning and all seven question/answer types.
- Add organization submissions, review versions, assessments, corrective actions, deadlines and evidence verification.
- Implement breach reporting, staff assessment, follow-up requests/replies and status history.
- Keep previous published questionnaire definitions, submitted answers and regulatory decisions immutable under the agreed policy.

**Ready when:** an organization can submit compliance/breach records and DPA staff can review them with complete historical traceability.

## Stage 8 — Finance, notifications and supporting public APIs

- Confirm fees/currencies, then implement invoice calculations, payment initiation, provider attempts/webhooks, idempotent reconciliation and receipts.
- Connect settled payments to certificate issuance eligibility; test failed/retried/refunded payments without duplicate settlement or issuance.
- Implement notifications, recipient read state, preferences and mail/SMS delivery/retries. Wire events incrementally as earlier modules are implemented.
- Add public news/policy publication, organization directory, contact enquiry handling, audit queries, dashboard aggregates and authorized exports as required by the portal screens.

**Ready when:** finance records reconcile and users receive the correct workflow communications without storing card data or exposing secrets.

## Stage 9 — Connect all four frontend portals

- Replace mock services with typed HTTP clients and agreed request/response contracts, one workflow at a time.
- Connect Introduction, Citizens, Organizations and DPA Admin views to real sessions and permission-scoped APIs.
- Implement real uploads, pagination/filtering, validation errors, loading/empty/error states and direct certificate links.
- Keep mock/demo mode explicitly separated if it is still needed for design review.

**Ready when:** real workflows persist across refresh/signout and related records are consistent across portals.

## Stage 10 — End-to-end testing and acceptance

- Test complete registration → review → payment → certificate flows, complaint resolution, compliance correction and breach follow-up.
- Verify role boundaries, cross-organization isolation, concurrency/idempotency, upload authorization, public projections and audit history.
- Check accessibility, important failure/recovery states and realistic query performance.
- Confirm unresolved DPA decisions: legal deadlines, consent wording, fees, retention, publication scope and enforcement/appeal policy.

**Ready when:** agreed acceptance scenarios pass and material defects are resolved. Testing and documentation also accompany every earlier stage.

## Stage 11 — Deployment and operations

- Prepare separate environments, production PostgreSQL/object storage, secrets, HTTPS, mail/SMS/payment providers and restricted staff access.
- Define reviewed migration deployment, backups and tested restoration, monitoring, safe logging, incident handling and retention procedures.
- Perform release review/user acceptance, train operators and deploy the approved application.

**Ready when:** the deployed system can be operated, monitored and recovered reliably, with approved regulatory policies.

## Documentation rule for every stage

Each implemented module must explain its files, workflow, models/relationships, frontend screens, examples, commands and modification points in a README. Update the model reference, API contracts, migration guide and validation evidence when behavior changes. Do not mark a stage complete based solely on mock screens or prepared code.

The next implementation stage is **Stage 3: Better Auth and server permissions**. No REST API module was implemented during the local migration task.
