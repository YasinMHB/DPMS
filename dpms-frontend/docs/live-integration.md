# Original-screen integration

The original portal screen JSX, shared stylesheet and Tailwind configuration are preserved. Default routes render those screens with `features/connected` API adapters. The replacement `features/live` portal is retired and unrouted. Original navigation paths and organization slugs remain in use; selected record UUIDs use query parameters where an existing route requires them.

Next proxies same-origin `/api` to server-only `DPMS_BACKEND_ORIGIN` (default http://localhost:5000). Backend `FRONTEND_URL` must match the browser origin. Better Auth owns HttpOnly session cookies; browser storage holds no tokens or business drafts. The server checks permissions and organization scope independently. Staff must complete MFA.

Authentication, email verification and recovery operate through the original screens using actual email links. Local mail stays in the backend private outbox. Existing registration/complaint forms save revision-checked drafts. Submission validates the complete record on the backend. Original tables and detail fields display actual authorized API data; unbound fictional values are cleared. Required information absent from a mock form is requested using existing dialog design tokens.

Uploads send actual PDF/PNG/JPEG bytes, with a 5 MiB server limit and scoped document ownership. Questionnaire controls bind all seven backend answer types, preserving false booleans and exact decimals. Staff decisions use real assignments, revisions and required acknowledgments. Disabled providers never produce simulated success. Payments remain disabled until provider/fees are confirmed; SMS stays disabled until configured. Production storage/scanning, signed certificate PDFs and delivery configuration remain deployment dependencies.

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. Run `node scripts/verify-original-design.mjs` for the baseline design comparison. For isolated browser checks, build with `DPMS_DIST_DIR=.next-original-check` and `DPMS_BACKEND_ORIGIN=http://127.0.0.1:5019`, then run backend `bun run test:frontend:integration`. This uses frontend port 3119, a disposable PostgreSQL database, fictional accounts and private temporary mail/files. The runner cleans its own resources and never seeds the main database. Screenshots stay in ignored `.local/original-design`.

The historical Stage 9 browser results covered the retired replacement UI and must not be used as proof for restored screens. Broader acceptance, accessibility and concurrency validation remain Stage 10 work.

Authenticator setup uses a time-based app entry for Somali DPMS. The setup key is entered into Google/Microsoft Authenticator; the changing six-digit app code is entered into DPMS. Hyphenated recovery codes are for later sign-ins after enrollment is verified. Restarting enrollment generates a new key, so replace any old app entry. Pending enrollment survives session refreshes in the same mounted screen, and malformed setup submissions are rejected before a verification request. Never send setup keys, app codes or recovery codes in support messages.

### Internal staff provisioning

The original Users screen lists only actual internal staff grants (System Administrator displayed as Super Admin, Admin and DPA Officer). Citizen and organization-only accounts are excluded on the backend. The original Create Internal Staff User screen creates a pending account with the selected staff role; local verification/password-setup mail is prepared, and MFA remains mandatory. Select a staff row with click/Enter to grant another staff role. Permissions are derived from database role relationships, not direct access columns on a user/account record. A pending organization must submit its registration draft before independent staff review; setup alone does not produce an approvable submission.

### Live-value cleanup and field reviews

Nested fixture identity values and unbound demo references/dates/file names, sample/configurable placeholders and unbound headline counts are cleared by the shared live adapter. Actual API-bound dashboard values are preserved. Shared organization notification menus now use actual scoped notifications rather than template requests. The admin registration review maps submitted organization/contact/license/data-protection values and loads version-specific field review states from the backend. Verify and Flag require a review reason and persist across refresh. This is implemented under the existing screens; no template JSX, shared CSS or Tailwind redesign is introduced. Public informational copy is retained as informational content, not represented as database business records.
# Live data and empty states

Portal routes use PostgreSQL through the authenticated API. Dashboard counts, monthly activity, staff assignments, notifications, directory certificates, and registration field review progress are derived from stored records. Report previews use `GET /api/staff/reports/:kind/preview` with optional UTC date bounds and the same role and organization restrictions as exports.

Empty results show an empty state. Failed loads show a retry message. Staff sign-in dates reflect retained sessions; when no session remains the directory says so. The Introduction portal retains its editorial content.

