# Stage 7 validation

Stage 7 compliance questionnaires, submissions/reviews, corrective evidence and breach workflows are implemented. See [API guide](compliance-breaches.md), [remaining stages](remaining-stages.md) and module READMEs for [compliance](../src/modules/compliance/README.md), [breaches](../src/modules/breaches/README.md) and [shared regulatory services](../src/modules/regulatory/README.md).

## Local database result

Migration 20261226000700_compliance_breach_workflows deployed successfully to **PostgreSQL 19.0**, **localhost:5433**, **dpms_db**, schema **public**. Prisma reports **seven migrations applied and up to date**. No existing database was reset/dropped and the other PostgreSQL server was not changed.

Read-only verification confirmed **57 model tables / 21 enums**, plus the migration table, **136 foreign keys**, **37 CHECK constraints** and **31 protection triggers**. The new model is CorrectiveActionEvent. Representative checks also verified nine key compliance/breach/assessment columns. No new role/permission baseline or category seed was needed.

Main database counts after migration:

| Records | Count |
|---|---:|
| Users / organizations | 0 / 0 |
| Questionnaires / versions | 0 / 0 |
| Compliance submissions / answers / reviews | 0 / 0 / 0 |
| Corrective actions / events | 0 / 0 |
| Breaches / assessments | 0 / 0 |
| Regulatory requests / documents | 0 / 0 |
| Complaints / certificates / invoices / payments | 0 / 0 / 0 / 0 |

Existing configuration rows remain; no demo user, official questionnaire, compliance finding, corrective instruction or actual incident was inserted. Documentation examples are fictional files only.

## Checks performed

| Check | Result |
|---|---|
| TypeScript | Passed |
| Prisma schema/client | Validated/generated successfully |
| Default Bun suite | 17 passed, 5 opt-in integration suites skipped, 0 failed; 146 assertions |
| Stage 4 PostgreSQL HTTP regression | Passed; 132 assertions |
| Stage 5 PostgreSQL HTTP regression | Passed; 120 assertions |
| Stage 6 PostgreSQL HTTP regression | Passed; 148 assertions |
| Stage 7 PostgreSQL HTTP integration | Passed; 172 assertions |
| Migration deployment/status | Seven applied; up to date |
| Read-only regulatory setup inspection | Passed; live counts above |

Default checks apply all committed migrations in isolated PGlite and verify base database integrity. Stage 7 unit tests exercise all seven answer types, false booleans, exact decimals, options, dates, required/optional/evidence rules, strict authoring input and breach unknown values/chronology.

The Stage 7 integration suite creates a uniquely named temporary local PostgreSQL 19 database and private file root, applies all seven migrations, uses real HTTP credential sessions/staff TOTP enrollment/challenge, and removes only its own fixtures. It never falls back to a hosted database or populates dpms_db.

Integration coverage includes publication/cloning/archiving, direct SQL definition protection, complete typed answers and exact decimal round-trip beyond JavaScript safe integers, draft/privacy boundaries, fresh revised attempts and immutable earlier answers/reviews, cross-version/file isolation, current-session MFA, assigned independent reviewer checks, targeted requests/replies/cancellation and pending-request decision gates.

It also covers action progress, returned/replaced evidence retention, monotonic event revisions, alternate reviewer assignment, unscanned acknowledgement, evidence verification/closure, cohort approval blocking, breach original-report immutability, private versus shared assessments, stale-assessment closure rejection, corrupted-file rejection, final closure, active membership checks and conflicted staff queues. Expected rejected 400/401/403/404/409/503 responses are assertions, not successful unauthorized operations.

The initial Stage 7 fixture had a duplicate local variable name; it was corrected before execution. Final suites pass. The optional demo seed was adjusted to construct draft definitions/answers before freezing them, matching the new guards; it was typechecked but deliberately **not executed** against the main database.

## Repeat commands

From dpms-backend, using the intended local DATABASE_URL:

```powershell
bun run typecheck
bun run db:validate
bun test
bun run test:workflows:integration
bun run test:certificates:integration
bun run test:complaints:integration
bun run test:regulatory:integration
bun scripts/verify-regulatory-setup.ts
bunx prisma migrate status
```

The separate Stage 3 authentication integration suite was not rerun for Stage 7; the workflow suites use real HTTP authentication and session MFA.

## Boundaries and next stage

No frontend source edits were made for Stage 7 integration. Production ClamAV/object storage and external notification delivery still need configuration/later-stage work. Local development evidence is explicitly LOCAL_UNSCANNED; staff decisions require acknowledgement, while production rejects unscanned files.

No unconfirmed statutory breach window, compliance schedule, tariff, scoring formula, penalty, automatic extension, retention or appeal/reopening policy is invented. Version deadlines/action due dates are explicit staff inputs. Period labels remain filing inputs. Date in the builder maps to a validated SHORT_TEXT date format, retaining all seven existing enum types.

Questionnaire snapshot metadata and legacy assessment ordinals are best-available migration metadata, not invented historic findings. No such legacy business rows existed in the configured main database. Applied migration SQL remains immutable.

Next: **Stage 8 — finance, notifications and supporting public APIs**. Stages 9–11 cover frontend integration, end-to-end acceptance and deployment/operations. Official certificate signing and real payment-provider reconciliation remain pending confirmed policy/settings.

