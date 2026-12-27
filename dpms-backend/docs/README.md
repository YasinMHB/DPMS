# Backend documentation

**Purpose:** Explain what was built, how data relates and how a learner can safely work with it.

**Files/reading order:**

1. [Database design](database-design.md): workflow decisions, auth, expiry, integrity, status paths, modules and assumptions.
2. [Entity inventory](entity-inventory.md): all 56 models with purpose, portals, relationships and source.
3. [Relationships](relationships.md): Mermaid ER diagrams using actual schema relations.
4. [Model reference](model-reference.md): every field's required/optional/default behavior and model relationships/constraints/examples.
5. [Source inspection](source-inspection.md): all 184 original HTML titles and current frontend form labels.
6. [Frontend mapping](frontend-database-mapping.md): actual mock fields and integration translations.
7. [Migration guide](migration-guide.md): exact Windows setup, safe development/deployment changes and troubleshooting.
8. [Validation report](validation-report.md): executed commands, results and remaining local work.
9. [Remaining stages](remaining-stages.md): completed migration checkpoint, pgAdmin navigation and the full implementation sequence through deployment.
10. [Authentication](authentication.md): Stage 3 endpoints, outbox/SMTP, sessions, MFA and first-administrator setup.
11. [Access policy](access-policy.md): implemented permission matrix, scope and safe policy updates.
12. [Stage 3 validation](stage-3-validation.md): actual local migration/configuration, tests and limitations.
13. [Organization/registration guide](organizations-registration.md): Stage 4 state flow, full endpoint contracts, private uploads, scanner policy and PowerShell examples.
14. [Fictional registration form](registration-example.json): complete typed form shape; supply actual scoped document IDs before submission.
15. [Stage 4 validation](stage-4-validation.md): executed migrations/tests/local verification and remaining scanner/production setup.

**Workflow/use:** Start at the [backend README](../README.md), read the design, find a model in the inventory, follow its fields/relations, then use the migration guide. For example, follow citizen complaint submission to Complaint → attachments → request/reply → status history → decision.

**Database/frontend connection:** These documents explain the shared four-portal database. Auth/access contracts exist in Stage 3; current frontend services still use mocks until Stage 9. Business DTOs/endpoints will be added module by module.

**Future integration/how to modify:** Update documentation with every implemented change. Catalogue-generated inventory/model/relationship files should be regenerated with `bun scripts/build-schema.ts`; hand-written design/setup documents should be edited deliberately. Keep actual validation evidence separate from future commands so a reader never mistakes prepared SQL for a successful local migration.


## Stage 5 update

Read [certificate APIs](certificates.md), [validation](stage-5-validation.md) and [module guide](../src/modules/certificates/README.md) for eligibility, settlement, production providers, issuance, lifecycle, renewals, public fields and deferred official signing. Next is Stage 6.


## Stage 6 update

Read [complaint workflow/APIs](complaints.md), [fictional complete form](complaint-example.json), [module guide](../src/modules/complaints/README.md) and [validation](stage-6-validation.md). Stage 6 covers intake through closure while separating citizen evidence, respondent summaries and internal notes. Next: Stage 7.


## Stage 7 update

Read [Stage 7 APIs/workflow](compliance-breaches.md), [validation](stage-7-validation.md), [questionnaire example](questionnaire-example.json) and [breach example](breach-example.json). Module guides document files/models/security/modification points for compliance, breaches and shared regulatory services. Next is Stage 8 finance/notifications/supporting public APIs.


## Stage 8 update

Read [Stage 8 API/workflow guide](finance-notifications-public.md) and [validation](stage-8-validation.md), plus module guides for finance, notifications, content, contact and reporting. Owner-selected boundaries: payments disabled until provider/fees confirmed, private workflow outbox, SMTP ready, SMS disabled. Next: Stage 9 frontend integration.

## Stage 9 integration

The adjacent frontend now defaults to real API/session workflows. See [the integration contract](frontend-integration.md), [frontend setup](../../dpms-frontend/docs/live-integration.md) and [Stage 9 validation](stage-9-validation.md). No ninth migration or new baseline grants are required. Stages 10–11 remain broader acceptance and deployment.

## Stage 10 university acceptance

Local technical checks now cover all six workflow regression suites, original-screen browser failure/recovery and concurrency, accessibility/keyboard behavior, private document access and synthetic query performance. The frontend design remains unchanged. Read [acceptance evidence and commands](stage-10-acceptance.md), [adopted educational policy](university-project-policy.md) and [test policy fixture](university-project-policy.json). Stage 11 deployment planning is next; human evaluation and production configuration remain separate.
