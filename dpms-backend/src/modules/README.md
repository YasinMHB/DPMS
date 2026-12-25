# Backend modules

**Purpose:** Organize future business APIs by workflow so each module owns request validation, authorization and transactions.

**Files:** Only [auth/auth-options.ts](auth/README.md) is implemented here. No placeholder controllers/routes are created.

**Workflow:** Future request → session/permission check → Zod validation → module service transaction → safe response DTO. A DTO is a deliberately selected public response shape; it avoids exposing internal database columns.

**Database relationships:** The responsibility table in [database-design.md](../../docs/database-design.md) maps all planned modules to their models. Shared users/memberships link records across portals.

**Frontend:** The Introduction, Citizens, Organizations and DPA Admin portals share these services but receive permission-scoped data.

**Example/use:** Registration review will validate a submitted version, save ApplicationReview/history and apply the accepted Organization profile in one transaction. It will not trust a client-provided staff ID.

**Future integration:** Auth/permissions → registration/approvals → certificates → complaints → compliance/breaches → finance/notifications → frontend integration. Requests, documents and audit support these workflows.

**How to modify:** When implementing a module, create real routes/services/request schemas and its README together. Include database relationships, frontend screens and executable checks. Do not populate unused folders simply to match an architecture diagram.
