# Remaining DPMS development stages

## Current checkpoint

The frontend designs, database foundation, Stage 3 auth/permissions and **Stages 4–8 organization/registration, certificates, complaints, compliance/breaches and finance/supporting backend workflows are implemented locally**. All eight migrations are applied to **PostgreSQL 19.0 at localhost:5433**, database **dpms_db**, schema **public**. There are 62 model tables; mutable drafts, revisions, scoped documents and immutable-history guards support real APIs. Access configuration remains 8 roles/25 permissions/80 grants. No user/business demo seed was run; Stage 9 now connects the four frontend portals to real APIs and the other PostgreSQL server was not changed. See [Stage 8 guide](finance-notifications-public.md) and [validation](stage-8-validation.md).

pgAdmin 4 is the management interface for this PostgreSQL server. To see the tables, expand the server registration whose connection port is **5433**, then **Databases → dpms_db → Schemas → public → Tables**. Right-click Databases/Tables and select **Refresh** if the new database/tables are not visible. Check the registration's **Properties → Connection → Port** if two server entries look similar. Table creation is complete even if the pgAdmin tree has not refreshed.

## Stage 3 — Authentication and server permissions

**Status: implemented and tested locally.** Selected mail delivery is the private local outbox; SMTP support is ready but external delivery awaits provider configuration. First real administrator signup/verification/promotion is deliberately left to the owner using the documented commands. Phone/SMS and frontend wiring remain deferred. The role matrix is an explicit source-derived baseline awaiting production DPA confirmation.

- Implement Better Auth Express integration, email/password signup/signin, email verification, password reset, sessions and signout.
- Configure actual mail delivery and decide whether phone verification is required; do not use the frontend's fixed demo codes.
- Implement verified MFA enrollment and challenge/recovery for staff and other required accounts.
- Enforce account status, global roles/permissions and organization-scoped membership on the server. Agree the role permission matrix first.
- Verify that one organization cannot access another's private records, citizens can access only their own cases, and staff permissions are enforced.
- Add API contracts, tests and module README updates. Optionally run the documented local seed when development accounts are wanted.

**Ready when:** identity, sessions, recovery, MFA and scoped permissions work through real backend requests, with no reliance on client-side role checks.

## Stage 4 — Organizations, registration and approvals

**Status: implemented and integration-tested.** Setup, pending joins, invitations, memberships, contacts, preliminary profiles, immutable registration versions, reviewer assignment, information requests/replies, approval/return/rejection and amendments are available through real APIs. Private local uploads are implemented; development files remain visibly LOCAL_UNSCANNED and require acknowledgement for approval. The ClamAV protocol adapter is implemented/tested against a fixture; a real updated daemon and production storage configuration are still environment setup. No certificate/invoice or frontend connection is included in this stage.

- Implement organization setup, contacts, memberships/invitations and profile access.
- Add the six-step registration draft/submission APIs with Zod validation, immutable submitted versions, documents and unique references.
- Implement staff assignment/review, additional-information requests/responses, decisions, status history and approved profile amendments.
- Add shared document upload/storage/scanning and safe audit-writing services as these workflows need them.

**Ready when:** an organization can submit an application and authorized staff can review it without losing prior submissions or decisions.

## Stage 5 — Certificates and public verification

**Status: implemented and integration-tested.** Eligibility, exact-decimal fee evidence, immutable issuance, private details, minimal public verification, lifecycle decisions and renewals are complete. Official signed PDFs await confirmed policy/credentials; provider reconciliation and legal fees remain Stage 8. See [certificate APIs](certificates.md) and [validation](stage-5-validation.md).

Stage 5 is complete; complaint implementation follows below.

- Implement issuance eligibility using complete documents, approved review and required fee settlement. Establish a tested fee-settlement check before enabling issuance; wire the payment provider in Stage 8.
- Implement certificate details by ID, public verification by certificate number, expiration projection, renewals and authorized suspension/reinstatement/revocation.
- Generate official certificate documents only after the signing/approval policy is confirmed.
- Preserve issuance/status history and ensure public responses expose approved public fields only.

**Ready when:** selected certificates open directly, public verification is accurate and ineligible applications cannot receive certificates.

## Stage 6 — Citizen complaints and investigations

**Status: implemented and integration-tested.** Citizen drafts/submission/tracking, independent MFA staff assignment, private investigation notes/evidence, consent-gated organization summaries, targeted requests/replies/cancellation, decisions, outcome communication and closure are available. The sixth migration and seven source-derived category configuration rows are applied locally. See [complaint APIs](complaints.md) and [validation](stage-6-validation.md).

Stage 6 is complete; compliance and breach implementation follows below.

- Implement drafts/submission, category selection, unknown-organization reporting, complainant/incident/impact/action/declaration fields and supporting evidence.
- Add citizen tracking, staff assignment/investigation, DPA information requests and citizen/organization replies.
- Implement resolution/outcome/closure with permission-scoped views, retained decisions and status history.

**Ready when:** a complaint can complete its whole workflow while protecting citizen data and internal investigation notes.

## Stage 7 — Compliance and data breaches

**Status: implemented and integration-tested.** Published/archived immutable questionnaire versions, all seven answer types, organization attempts/revisions, retained assessments/reviews, corrective evidence rounds/verification, breach drafts/submission/assessments, targeted follow-up and current-assessment closure are implemented. The seventh migration is applied locally with no real business fixtures. See [API guide](compliance-breaches.md) and [validation](stage-7-validation.md).

Stage 7 is complete; Stage 8 implementation follows below.

- Implement questionnaire building/publishing/versioning and all seven question/answer types.
- Add organization submissions, review versions, assessments, corrective actions, deadlines and evidence verification.
- Implement breach reporting, staff assessment, follow-up requests/replies and status history.
- Keep previous published questionnaire definitions, submitted answers and regulatory decisions immutable under the agreed policy.

**Ready when:** an organization can submit compliance/breach records and DPA staff can review them with complete historical traceability.

## Stage 8 — Finance, notifications and supporting public APIs

**Status: implemented/tested locally with the explicitly selected disabled payment setup.** Fee/invoice infrastructure, verified provider-event/refund/receipt engine, recipient-scoped notifications/preferences, private outbox/SMTP-ready retries, publication/directory/contact APIs, dashboards, audit metadata and fixed exports are implemented. The owner deferred provider/approved fees, selected a private outbox and left SMS disabled; no live gateway or tariff is invented. All eight migrations are applied, with no real business fixtures. See [guide](finance-notifications-public.md) and [validation](stage-8-validation.md).

**Stage 9 connects the original four frontend designs to real APIs. Stage 10 local technical acceptance has passed for the university-project scope; payment/SMS capabilities remain disabled. Next is Stage 11 planning.**

- Confirm fees/currencies, then implement invoice calculations, payment initiation, provider attempts/webhooks, idempotent reconciliation and receipts.
- Connect settled payments to certificate issuance eligibility; test failed/retried/refunded payments without duplicate settlement or issuance.
- Implement notifications, recipient read state, preferences and mail/SMS delivery/retries. Wire events incrementally as earlier modules are implemented.
- Add public news/policy publication, organization directory, contact enquiry handling, audit queries, dashboard aggregates and authorized exports as required by the portal screens.

**Ready when:** finance records reconcile and users receive the correct workflow communications without storing card data or exposing secrets.

## Stage 9 — Connect all four frontend portals

**Status: implemented and validated locally.** Live cookie sessions/MFA, organization scope, drafts/submission, actual evidence, reviews/decisions, questionnaire answers, notifications, public content and supporting views now use typed real APIs. The original screen designs are the default UI; mock interactions require explicit development-only demo mode. The restored original UI passed production build, 48 frontend tests and 44 counted browser/API checks. Earlier 74-check results covered the retired replacement UI. See [integration](frontend-integration.md) and [validation](stage-9-validation.md). No main business fixtures, ninth migration, payment activation or SMS activation were added.

- Replace mock services with typed HTTP clients and agreed request/response contracts, one workflow at a time.
- Connect Introduction, Citizens, Organizations and DPA Admin views to real sessions and permission-scoped APIs.
- Implement real uploads, pagination/filtering, validation errors, loading/empty/error states and direct certificate links.
- Keep mock/demo mode explicitly separated if it is still needed for design review.

**Ready when:** real workflows persist across refresh/signout and related records are consistent across portals.

## Stage 10 — End-to-end testing and acceptance

**Status: local technical acceptance passed for the university-project scope.** Six backend regression suites (850 assertions), 53 original-screen API/browser checks, nine additional acceptance scenarios, six accessibility scans, keyboard-dialog behavior and a 50,000-registration synthetic query smoke benchmark passed. All 183 original screen files and shared styling are unchanged. The owner authorized [educational policy assumptions](university-project-policy.md); no DPA/government approval is implied. See [acceptance evidence and remaining manual/production limits](stage-10-acceptance.md). Native-select contrast and broader human accessibility evaluation remain manual-review items; real payment/SMS providers remain disabled.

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

The next stage is **Stage 11: deployment and operations planning**. Stages 3–10 are implemented and technically validated locally for the university-project scope. Human assessor acceptance, native-control/screen-reader evaluation, real payment-provider/approved-fee, SMS, production delivery/storage/scanning and official signing remain explicit limitations or production dependencies. No deployment is performed by Stage 10.


