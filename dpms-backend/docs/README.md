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
