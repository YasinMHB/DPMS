# Stage 10 — university project acceptance

Scope: local technical acceptance under the owner's [educational project policy](university-project-policy.md). This is not government approval, a production launch, a full WCAG certification or human university assessment sign-off. The original frontend design is an acceptance constraint: all 183 screen files, shared CSS and Tailwind must match the original Git baseline.

**Executed on 26 December 2026:** all six backend integration suites passed (850 assertions), backend TypeScript and 20 baseline tests passed, frontend production build/lint/48 unit tests passed, and the extended original-screen runner passed 53 counted API/browser checks with nine additional acceptance scenarios. Six accessibility scans reported zero violations. Public contact's native select contrast was marked incomplete by axe because of its background image, so human verification remains explicit. Keyboard dialog behavior passed. The original-design verifier passed. Backend regression runs preserved row counts in all 63 public tables (62 application models plus migration metadata).

The measured local query p95 values were 2.799 ms for organization registration pagination, 1.527 ms for the organization registration aggregate and 1.914 ms for the staff status queue. Each used 20 measured repetitions after one warmup. These measurements are machine-specific smoke evidence, not a production promise.

## Reproduce the checks

From the backend:

```powershell
bun run test:acceptance
bun run test:acceptance:performance
```

From the frontend, build the isolated browser target:

```powershell
$env:DPMS_DIST_DIR='.next-original-check'
$env:DPMS_BACKEND_ORIGIN='http://127.0.0.1:5019'
npm run build
npm run lint
npm test
node scripts/verify-original-design.mjs
```

Then from the backend:

```powershell
bun run test:acceptance:browser
```

PostgreSQL 19 must be the configured local server. The existing `.env` is read privately; connection strings are never printed. Ports 3119/5019 are reserved for the isolated browser runner. Do not run two browser runners or rebuild their target concurrently. The normal development build is separate. After isolated testing, unset the two frontend variables and run `npx next typegen` to restore normal route type references.

## Scenarios and evidence

| Area | Executed coverage | Evidence |
|---|---|---|
| Authentication | Verification/recovery, MFA, session proof and revoked/unauthorized access | Auth integration suite: 87 assertions |
| Organization/registration | Membership scope, complete drafts, submission, independent review, uploads and immutable history | Workflow integration suite: 132 assertions |
| Certificates | Eligibility/settlement, concurrent issuance, idempotency, lifecycle, renewal and minimal public fields | Certificate integration suite: 120 assertions |
| Complaints | Intake, consent-gated sharing, investigation, targeted replies, decision/closure and concurrent revisions | Complaint integration suite: 148 assertions |
| Compliance/breaches | Questionnaire types, revisions, correction/evidence acceptance, breach assessment/follow-up and closure | Regulatory integration suite: 172 assertions |
| Payments/support | Disabled real provider, fictional gateway/ledger, idempotency, delivery retry/leases, publication, enquiries, reporting and audit projections | Supporting integration suite: 191 assertions |
| Backend baseline | Unit/schema/migration tests and TypeScript | 20 tests passed, 178 assertions; six integration tests skipped by the default command are each explicitly run by the acceptance runner |
| Original screens | Real signup/recovery, setup, registration uploads/submission/approval, draft persistence, all seven questionnaire answer types and responsive dashboard | Original-screen production browser runner |
| Failure/concurrency | 503 recovery, failed write with retained input and explicit retry, one winning revision under simultaneous authenticated edits, private-document denial and disabled provider | Additional Stage 10 browser scenarios |
| Educational policy | Actual create/publish/public-read of the adopted fictional policy, no internal publisher ID | Temporary browser database only |
| Accessibility | Automated WCAG rules on dashboard, staff review/dialog, citizen complaint/login and public contact; keyboard modal entry/Tab loop/Escape/focus return | Axe and browser reports; manual-review items retained |
| Performance | Three representative SQL query shapes, 1,000 organizations and 50,000 historical registration fixtures, 20 measured repetitions per query | Local smoke budget 500 ms p95; JSON includes EXPLAIN ANALYZE/BUFFERS plans |
| Design | Original screens, CSS and Tailwind unchanged | `verify-original-design.mjs` |

The synthetic performance records are direct SQL fixtures for query measurement, not valid submitted workflow histories. This is not an end-to-end traffic, contention or production-capacity benchmark. The 500 ms budget is an educational smoke threshold, not an approved service SLA.

## Files and maintenance

- [Backend runner](../scripts/test-acceptance.ts): sequential regression checks, private logs, machine-readable results and read-only main-table count comparison.
- [Query runner](../scripts/test-query-performance.ts): owns a UUID-named temporary database, applies current migrations, measures query plans and cleans only that database.
- [Browser entry](../scripts/test-acceptance-browser.ts): opts into the additional scenarios using the existing isolated frontend harness.
- [Browser scenarios](../../dpms-frontend/scripts/acceptance-browser.mjs): API failure interception, concurrency, accessibility, keyboard behavior and educational policy acceptance.
- [Keyboard behavior](../../dpms-frontend/src/features/connected/focus.ts): focus handling only, with no screen/style/navigation changes.

Private machine-readable evidence lives in backend `.local/stage10/backend-results.json` and `query-performance.json`, plus frontend `.local/stage10/browser-acceptance.json` and `accessibility.json`. These generated artifacts are ignored by Git; tests use fictional identities and private temporary storage. Update scenario assertions and this report together when changing API contracts. Do not weaken failed assertions, disable rules or add mock success to obtain a passing result.

## Acceptance boundary

Real payment/SMS providers, official certificate signing, production scanning/storage/delivery and deployment operations remain disabled or unconfigured as previously agreed. Payment lifecycle behavior is tested with isolated fictional settlement, not real charges. No new migration, live fee schedule or main-business seed is required.

Automated checks cover representative important screens, not every one of the 183 screens or every device. Human keyboard/screen-reader evaluation, native-control contrast verification, broader traffic testing and the university assessor's acceptance remain separate. The project may proceed to Stage 11 planning under these educational limits; it must not be described as an approved government production service.

### Staff directory/provisioning follow-up

The internal staff list now excludes citizen-only and organization-only accounts on the server. Original name/role/department cells bind actual values, and the displayed permission matrix reads live role grants. Original staff creation now provisions a pending, unverified account with a selected internal role, prepares local verification/password-setup links and continues to require MFA. Existing staff rows support additional authorized role grants with click/Enter. The extended browser runner passed 58 counted API/browser checks with ten additional acceptance scenarios, including creation, list exclusion, role grants, mandatory verification state and denial of public-account staff creation. Backend TypeScript, authentication integration (87 assertions), registration integration (132 assertions), frontend lint/48 unit tests/build and original-design comparison passed. These tests used owned temporary databases; no real main user grants or registration statuses were changed by this correction. Main MHB's existing draft must be submitted by its owner before independent approval.

### Review-value and Verify/Flag correction

The live adapters now clear nested fixture identity values, unbound demo values and headline counts, replace shared notification-menu fixtures with authorized notifications and bind admin registration fields to the submitted snapshot. Field reviews are saved as version-scoped audited annotations with required reasons and revision checks. Browser testing explicitly exercises Flag -> reload -> Verify before the overall application decision. A browser rerun exposed that Continue could be clicked during upload autosave; action buttons now stay disabled during an in-flight operation and restore their previous disabled state afterward. Original layout classes and source screen JSX are preserved.

### MHB review and amendment acceptance follow-up

Read-only main-record check: REG-2026-0001 remained SUBMITTED at revision 59, with both organization and submitted version 1 using registration number 615119699. No main application approval, verification annotation or amendment decision was written during this test turn. Actual mutation tests ran through the original screens and authenticated APIs in the owned disposable PostgreSQL database.

The acceptance runner passed 66 counted API/browser checks and eleven additional acceptance scenarios. It exercised Flag -> refresh -> Verify, independent Super Admin approval, original dashboard amendment requests, reasoned rejection with no profile change, approved city correction and display of both decision reasons in the organization portal. The registered-profile request link previously led to a read-only loop; it now opens the existing styled dialog. The staff amendment screen binds the selected request's real proposed values/status/reason, offers a request selector when entered without a selected ID and disables decision buttons after a decision. Original values are not fabricated when the base revision is no longer available. Original 183 screen files/shared styles are preserved.
