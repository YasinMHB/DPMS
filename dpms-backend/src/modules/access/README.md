# Server access control

**Purpose:** Authorize actual backend requests using PostgreSQL account state, global roles/permissions, organization memberships and current-session MFA proof.

**Files:**

- `access-policy.ts`: the explicit baseline permission catalogue and eight role definitions.
- `access-bootstrap.ts`: additive/idempotent initialization of definitions and baseline grants, with an audit event. It never creates users.
- `access-service.ts`: loads a safe principal (the current authenticated person's identity/access), checks staff MFA, global permissions, organization membership and citizen complaint ownership.
- `access-routes.ts`: safe `/api/me`, own organization access, role/permission listing, bounded grant editing, global role assignment/revocation and account-status administration; it consumes the shared session/origin boundary.

Stage 4 extracts the real session/origin boundary into `src/middleware/security.ts`, mounted once for protected `/api` routes. Existing auth/access contracts remain; organization services also check membership/grants inside their write transactions. No new baseline grants were added or silently reset.

**Workflow:** Read the Better Auth session → reload active account and verified email → fetch only GLOBAL role grants → check factor enrollment plus `Session.mfaVerifiedAt` for staff → require the route's permission. Organization checks query ACTIVE membership with an ORGANIZATION role for that exact organization. Citizen ownership checks take the principal's ID, not a submitted citizen ID. Unknown/private complaints return 404 to nonowners.

**Models:** User, Session, TwoFactor, Role, Permission, RolePermission, UserRole, OrganizationMembership and Organization provide access relationships. Complaint is used only by the ownership helper, not a complaint CRUD route. AuditLog records configuration/privilege changes; no credentials or whole requests are logged.

**Frontend:** DPA internal roles/permissions and account administration use staff endpoints. All authenticated portal shells will use `/api/me`. Organization guards prevent one organization accessing another. The frontend remains on mocks until Stage 9.

**Example:** A Finance & Billing membership grants invoice access inside its organization and does not grant `access.manage`. A System Administrator session without verified TOTP/backup-code proof cannot list roles, even if MFA was enabled through a different session.

**Use:** Run `bun run access:bootstrap` once for local setup; it is already run on PostgreSQL 19. Follow [authentication.md](../../../docs/authentication.md) to register/verify/promote the first administrator and enroll MFA. The generated [access-policy.md](../../../docs/access-policy.md) lists all grants and exact endpoint contracts are in the auth guide.

**Modification:** Change policy ceilings in `access-policy.ts`, regenerate with `bun scripts/build-access-docs.ts` and review the data update. The role permission endpoint can reduce/regrant only within the declared ceiling, cannot edit a role the caller holds and revokes affected sessions. Bootstrap is additive and will restore removed baseline grants if rerun; do not use it for revocation. Global roles cannot be substituted for organization membership. Self privilege/status changes are forbidden. Serializable permission updates report conflicts as 409 rather than silently overwriting competing changes.

**Future integration:** Add business routes in their own modules and reuse these checks. Organization membership CRUD is Stage 4. Keep published role policy, module docs, API contracts and tests synchronized; confirm the baseline with DPA before production.
