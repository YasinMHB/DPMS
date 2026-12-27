# Original screens with real APIs

The default frontend renders the original Introduction, Citizen, Organization and DPA Staff screens. Their layouts, styles, navigation routes and screen source files are preserved. API behavior lives in `src/features/connected`; the replacement `src/features/live` UI is retired and is not routed.

Start the backend with `bun run dev` in `../dpms-backend`, then run `npm run dev` here. Open http://localhost:3000. The server-only `DPMS_BACKEND_ORIGIN` defaults to http://localhost:5000; backend `FRONTEND_URL` must match the browser origin. Keep database and SMTP secrets in backend `.env`.

Use the existing `/citizens/login`, `/organizations/login` and `/admin/login` screens. Registration, verification and password recovery use real email links from the private local backend outbox. Staff require an authorized role grant and MFA. No fixed demo code grants live access.

Existing forms, tables, uploads and review controls call the authenticated backend. Drafts and decisions persist in PostgreSQL; authorization and revision checks remain server controlled. Payments and SMS remain disabled as requested. See [integration details](docs/live-integration.md), [screen adapters](src/features/connected/README.md) and [API services](src/services/api/README.md).

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. Run `node scripts/verify-original-design.mjs` to compare all 183 original screen files and shared styling against the Git baseline. The [isolated browser runner](../dpms-backend/scripts/test-frontend-integration.ts) uses a disposable database, private mail/files and separate server ports; it does not seed the main database.

Portal routes always use the connected API. Empty results display an empty state; a failed request displays a load error. The [screen inventory](docs/screen-inventory.md) describes the preserved design.

## Stage 10 acceptance

Read [local acceptance results](../dpms-backend/docs/stage-10-acceptance.md) and [university project policy](../dpms-backend/docs/university-project-policy.md). Stage 10 adds keyboard focus behavior to existing dialogs and automated failure/recovery, concurrency and accessibility checks. The 183 original screen files, shared CSS, Tailwind and navigation layout are preserved. Automated scans do not replace human screen-reader/native-control contrast review.
