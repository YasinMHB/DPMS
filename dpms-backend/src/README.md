# Application source

**Purpose:** Run the HTTP foundation and share infrastructure for future portal APIs.

**Files:** `app.ts` configures Express, CORS, security headers, a bounded JSON parser, `/health`, 404 and safe error responses. `server.ts` listens on PORT and closes the server/client on shutdown. [config](config/README.md) reads environment/database settings, [lib](lib/README.md) holds shared query/helpers, [modules](modules/README.md) contains auth preparation. `generated/prisma` is compiler output, recreated by `bun run db:generate` and ignored in Git.

**Workflow:** `bun run dev` executes server → app → configuration. A health request returns JSON without creating a DB client. Future API services obtain the shared client only when needed. Shutdown stops new requests before disconnecting the client.

**Database relationships:** The app itself does not query a model yet; future module services will use the model ownership/permission relationships documented in [database-design](../docs/database-design.md).

**Frontend:** All four portals will call the same backend. CORS permits only the configured frontend origin. CORS is a browser policy, not authentication or permission enforcement.

**Example/use:** Run `bun run dev` from the backend root, then `Invoke-RestMethod http://localhost:5000/health`. This checks the process, not whether a fictional complaint exists or PostgreSQL is connected.

**Future integration:** Mount authenticated routes and Better Auth in the next phase. Review Better Auth's Express integration/body-parser ordering before mounting it. Add middleware only when implemented and documented.

**How to modify:** Change app setup in `app.ts`, listener/lifecycle in `server.ts`, and business behavior inside a documented module. Run `bun run typecheck` and `bun test` after meaningful foundation changes.
