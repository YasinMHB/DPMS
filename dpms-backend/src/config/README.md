# Configuration

**Purpose:** Separate validated application settings from PostgreSQL driver construction.

**Files:** `env.ts` loads `.env`, validates PORT/NODE_ENV/FRONTEND_URL with Zod and exports `databaseUrl()`. `database.ts` builds a PrismaPg adapter from an explicitly configured URL. Prisma CLI configuration lives separately at `../../prisma.config.ts`.

**Workflow:** Start the server → read nonsecret HTTP settings → initialize the database adapter only when `getPrisma()` is first used. `databaseUrl()` rejects missing/placeholder URLs and non-PostgreSQL protocols. It never logs the connection string.

**Database relationships:** This layer selects the connection for all models; it does not own or create rows. It must not select a separate database per portal.

**Frontend:** FRONTEND_URL should equal the Next.js browser origin, normally `http://localhost:3000`. PORT is the Express port, normally 5000.

**Example/use:** A fictional local development URL has database `/dpms_db` and a real user password configured only in `.env`. `bun run dev` can serve health before that password is configured. `bun run db:seed` requires a working connection.

**Future integration:** Mail, SMS and storage adapters will need validated settings and secret injection. Add only variables actually used.

**How to modify:** Update validation, `.env.example`, the environment table in the root README and this guide together. Do not copy a real `.env` into source control. See [migration guide](../../docs/migration-guide.md) for password escaping and local setup.
