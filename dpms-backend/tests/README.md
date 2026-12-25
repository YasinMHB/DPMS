# Foundation checks

**Purpose:** Check behavior and structural compatibility without using the user's database.

**Files:** `foundation.test.ts` checks expiry boundaries/regulatory precedence, installed Better Auth core/two-factor field coverage, real HTTP health, 404 and malformed JSON behavior. `migration.test.ts` executes committed migration SQL in isolated in-memory PostgreSQL WASM (PGlite), counts 56 tables and verifies email case uniqueness, certificate organization consistency, invoice totals, upload size, attachment targets and append-only audit behavior.

**Workflow/use:** Generate the client (`bun run db:generate`), then run `bun run typecheck` and `bun test`. HTTP checks listen on a temporary loopback port and close it. PGlite is development-only and never reads DATABASE_URL or connects to localhost PostgreSQL.

**Relationships/frontend:** The checks cover shared auth fields and selected cross-portal regulatory invariants. For example, an admin cannot accidentally link an organization's certificate to another organization's registration at the database level. Public verification expiry follows exact time boundaries.

**Limitations/future integration:** These checks do not establish that local migrations or seed insertion succeeded. They do not test live PostgreSQL networking, Better Auth login/session flows or business API authorization, which are not implemented. Add those tests alongside each real module. Seed inputs are checked by TypeScript against the generated Prisma client, but the seed has not run against the user's database.

**How to modify:** Update checks when behavior or installed auth fields change. Do not weaken constraints just to make a fixture pass. Keep test storage isolated and never repoint tests at a real regulatory database.
