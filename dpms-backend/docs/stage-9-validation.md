> Correction: the default frontend now renders the original screen designs with API adapters in `dpms-frontend/src/features/connected`. All 183 original screen files, shared CSS and Tailwind configuration match the Git baseline. Earlier replacement-UI browser results below are historical and do not validate the restored screens. See the current frontend integration guide for the original-screen runner.

# Stage 9 validation — live frontend integration

Completed locally on 26 December 2026. The Introduction, Citizen, Organization and DPA Staff portals default to live same-origin API calls. Original mock screens are available only through an explicit development demo switch; production rejects that switch. No ninth database migration was required.

## Executed checks

| Check | Result |
|---|---|
| Frontend TypeScript | Passed (`npm run typecheck`) |
| Frontend ESLint | Passed, zero warnings (`npm run lint`) |
| Frontend unit tests | 10 files, 48 tests passed; transport/forms plus retained demo tests |
| Production Next build | Passed, all application routes generated; isolated `.next-stage9-check` directory |
| Backend TypeScript | Passed |
| Backend default tests | 20 passed, 6 explicit integration skips, 178 assertions |
| Registration regression integration | Passed, 132 assertions, owned temporary PostgreSQL database |
| Complaint regression integration | Passed, 148 assertions, owned temporary PostgreSQL database |
| Real Edge/Next/Express/PostgreSQL browser check | Passed, 74 counted API/browser checks plus additional UI expectations |
| Documentation links | 112 relative links verified across 14 current guides |
| Main database read-only verification | PostgreSQL 19.0, localhost:5433, `dpms_db`; unchanged business/configuration totals |

The browser suite exercised public news empty/error states, invalid public certificate verification, persisted public enquiries, real signup/email verification and password recovery using private temporary mail, HttpOnly cookie signin/signout, organization creation, saved registration steps, two genuine PDF uploads, server submission and refresh, independent MFA staff setup/assignment/approval and organization visibility of that approval after refresh/signin. It also exercised a saved citizen complaint draft, actual complaint submission through the proxy, nonowner/private-record and staff-directory denials, minimized staff directory projections, published questionnaires and all seven answer types including file evidence and exact decimals, staff queues, notifications/preferences with SMS disabled, disabled payments, genuine authorized downloads, organization switching with cleared record selection, join approval/session revocation/read-only access and a 390px mobile dashboard with no document-wide horizontal overflow. No client page exceptions were recorded.

The browser test's clean scanner is explicitly a fixture inside its isolated app. It does not prove that a production scanner, SMTP/SMS provider or payment gateway is configured. No real email/SMS/payment was sent. The runner stopped its own Next/Express listeners and removed its UUID-named database and temporary files/outbox. Mobile dashboard and submitted registration screenshots were inspected; these and the staff review screenshot are retained in frontend `.local/stage9/`.

Browser testing found and corrected stale organization membership state after setup and an independent save/submit revision race. Final submission now saves the latest selected draft/documents before submitting with that returned revision. Other fixes covered list editing, optional field clearing, local datetime conversion, SENT request replies, corrective transition payloads, questionnaire revision navigation and structured API failures. No error path substitutes mock data.

## Main database verification

`bun scripts/verify-support-setup.ts` reported 62 model tables, 146 foreign keys, 48 CHECK constraints and 48 protection triggers, with 8 roles/25 permissions/80 grants. Users, organizations, fees, invoices, payments, provider events, refunds, receipts, notifications/deliveries, news, policies and enquiries remain zero. Payments are disabled, SMS is unconfigured and workflow mail uses the selected private outbox. The other PostgreSQL server was not changed.

## Limits and next stage

This validates the integration and selected flows, not every acceptance scenario. Stage 10 covers broader cross-role/cross-organization/concurrency/idempotency/accessibility/performance and failure-recovery acceptance. Confirmed legal policies, approved provider/fees/currency, SMS, production storage/scanning/delivery, official certificate signing and deployment remain dependencies. Invoices display real records; no live checkout or settlement is invented. No real staff account was created or promoted in main.

Run instructions and additive read/draft contracts are in [frontend integration](frontend-integration.md) and [frontend setup](../../dpms-frontend/docs/live-integration.md). Stages 10 and 11 remain in [the roadmap](remaining-stages.md).


## Original-design restoration validation

The replacement portal is no longer routed. All 183 original screen source files match the Git baseline; shared CSS and Tailwind configuration are unchanged. Existing portal routes and navigation groups are retained. API adapters bind the original forms, tables, document controls and reviews.

Executed after restoration: frontend TypeScript, zero-warning ESLint, 48 unit tests and isolated production build passed. The original-screen Edge runner passed **44 counted API/browser checks**, covering public contact and certificate failure states, citizen signup/email verification/recovery, organization setup and registration drafts/uploads/submission, staff MFA and approval, owner/staff access denials, citizen draft persistence and all seven questionnaire answer types. Original dashboard assertions verify actual registration status and absence of sample invoice/chart content. Screenshots are local ignored artifacts under frontend `.local/original-design`.

The runner used its own temporary PostgreSQL 19 database and private mail/files, then cleaned them. Main `dpms_db` was unchanged. These checks supersede the earlier replacement-UI browser results for the frontend design correction. Broader Stage 10 acceptance remains outstanding; payments/SMS stay disabled as requested.
