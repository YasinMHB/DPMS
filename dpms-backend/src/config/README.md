# Configuration

**Purpose:** Separate validated application settings from PostgreSQL driver construction.

**Files:** `env.ts` loads `.env`, validates PORT/NODE_ENV/FRONTEND_URL with Zod and exports `databaseUrl()`. `database.ts` builds a PrismaPg adapter from an explicitly configured URL. Prisma CLI configuration lives separately at `../../prisma.config.ts`.

`auth-env.ts` validates the auth secret/base URL, exact frontend origin, outbox/SMTP mode, sender and SMTP credentials. Error messages identify invalid setting names without echoing values. Production requires SMTP and HTTPS origins. SMTP username/password must be supplied together. Normal server startup checks these settings before listening.

`documents-env.ts` validates DOCUMENT_SCAN_MODE and private CLAMAV_HOST/PORT. Development mode labels files LOCAL_UNSCANNED; production rejects that mode and requires the ClamAV adapter. A real daemon/current signatures must be configured separately. The local default endpoint is 127.0.0.1:3310. These settings do not change database credentials or expose object contents.

**Workflow:** Start the server → read nonsecret HTTP settings → initialize the database adapter only when `getPrisma()` is first used. `databaseUrl()` rejects missing/placeholder URLs and non-PostgreSQL protocols. It never logs the connection string.

**Database relationships:** This layer selects the connection for all models; it does not own or create rows. It must not select a separate database per portal.

**Frontend:** FRONTEND_URL should equal the Next.js browser origin, normally `http://localhost:3000`. PORT is the Express port, normally 5000.

**Example/use:** The local development URL targets `/dpms_db` on port 5433, with credentials only in `.env`. `bun run dev` now validates auth/mail/database connection settings before listening; the app factory's isolated health handler remains database-independent for tests. Both real authentication and optional seeding need a working connection.

**Mail example:** `MAIL_TRANSPORT=outbox` saves auth messages to ignored `.local/mail/`; it is selected locally. Use `smtp` with SMTP_HOST/PORT/SECURE and optional USER/PASSWORD for actual delivery. `SMTP_SECURE=false` still requires STARTTLS. Neither mode prints reset/verification links. All variables are described in [authentication.md](../../docs/authentication.md).

**Future integration:** SMS and object storage adapters need confirmed workflows/settings later. Production proxy trust and multi-process shared rate limiting must be configured as part of deployment.

**How to modify:** Update validation, `.env.example`, the environment table in the root README and this guide together. Do not copy a real `.env` into source control. See [migration guide](../../docs/migration-guide.md) for password escaping and local setup.


## Stage 5 update

certificates-env.ts reads CERTIFICATE_PAYMENT_PROVIDERS as a production ledger-provider allowlist. An empty production list blocks issuance. Development still requires settled invoice/payment/attempt/receipt evidence. See [certificate policy](../../docs/certificates.md).
