# Application source

**Purpose:** Run the HTTP foundation and share infrastructure for future portal APIs.

**Files:** `app.ts` configures Express, CORS, security headers, `/health`, Better Auth before the JSON parser, access routes and safe errors. It exports a dependency-injectable `createApp` for isolated tests. `server.ts` validates auth settings, listens on PORT and closes server/client on shutdown. [config](config/README.md) reads environment/database/auth-mail settings, [lib](lib/README.md) holds shared helpers, and [modules](modules/README.md) contains implemented auth/access workflows. `generated/prisma` is ignored compiler output, recreated by `bun run db:generate`.

Stage 4 adds organization, registration and document routers behind shared [session/origin middleware](middleware/README.md). `createApp` accepts optional injected document/mail adapters for isolated tests; runtime uses private local storage and configured scanning/mail. The server also validates document settings before listening. Raw uploads use bounded application/octet-stream parsing on their own route; the global JSON parser does not consume them.

**Workflow:** `bun run dev` executes server → app → configuration. A health request returns JSON without creating a DB client. Future API services obtain the shared client only when needed. Shutdown stops new requests before disconnecting the client.

**Database relationships:** Auth/access routes use User, Account, Session, Verification, TwoFactor, global roles/permissions, memberships and AuditLog. The app delegates these relationships to modules; future business APIs reuse their guards.

**Frontend:** All four portals will call the same backend. CORS permits only the configured frontend origin. CORS is a browser policy, not authentication or permission enforcement.

**Example/use:** Run `bun run dev` from the backend root, then `Invoke-RestMethod http://localhost:5000/health`. This checks the process, not whether a fictional complaint exists or PostgreSQL is connected.

**Future integration:** Better Auth is mounted at `/api/auth/{*splat}` using Express 5 syntax, before the body parser. Server-owned client-IP headers cannot be supplied by a caller. Stage 4 routes are implemented; Stage 5 adds certificate workflows behind the same authorization boundary. Configure trusted proxies deliberately before deployment; the current app trusts direct socket addresses only.

**How to modify:** Change app setup in `app.ts`, listener/lifecycle in `server.ts`, and business behavior inside a documented module. Run `bun run typecheck` and `bun test` after meaningful foundation changes.


## Stage 5 update

app.ts mounts /api/public certificate verification before session-protected /api routes. Private certificate operations enforce scoped access or independent MFA staff permissions. See [certificate module](modules/certificates/README.md).


## Stage 6 update

app.ts mounts complaintRouter under authenticated /api after session/origin middleware. [Complaints](modules/complaints/README.md) uses strict schemas, explicit audience DTOs and serializable revision-checked writes. Raw complaint uploads reuse the private storage/scanner runtime; frontend code remains unchanged.


## Stage 7 update

app.ts mounts authenticated complianceRouter, breachRouter and regulatoryRouter using the same session/origin and private document runtime. [Compliance](modules/compliance/README.md) owns definitions/attempts/reviews/actions; [breaches](modules/breaches/README.md) owns reporting/assessment/closure; [regulatory](modules/regulatory/README.md) shares scoped requests/evidence. Frontend integration remains Stage 9.


## Stage 8 update

app.ts mounts raw finance webhooks before JSON parsing, public supporting content before session-protected routes, and authenticated finance/notifications/content/contact/reporting APIs. The default finance runtime has no gateway. Workflow delivery remains lazy and no background sender starts implicitly. See [Stage 8 guide](../docs/finance-notifications-public.md).
