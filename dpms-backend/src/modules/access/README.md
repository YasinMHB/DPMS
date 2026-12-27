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

## Stage 9 integration changes

The live portals consume /me and organization-specific permissions. GET /staff/users requires users.manage or access.manage plus MFA and selects only identity/status/verification/global role fields. GET /staff/reviewers requires the requested workflow permission plus MFA, returns only IDs/names of active verified globally eligible users, and excludes all membership affiliations for the selected organization. Assignment still rechecks authority/conflicts transactionally. See [contracts](../../../docs/frontend-integration.md).

## Internal staff management correction

`GET /api/staff/users` is an internal-staff directory. It requires users.manage or access.manage with current-session MFA and includes only users with a GLOBAL System Administrator, Admin or DPA Officer grant. Citizen-only users and organization memberships do not qualify. Names, staff roles and departments are returned; credentials and factor material are not. Public registration still grants the base Citizen role; organization access comes from OrganizationMembership -> Role -> RolePermission, not a direct access column on User or Account.

`POST /api/staff/users` requires both users.manage and access.manage, current-session MFA and a trusted Origin. The strict body is `{name,email,roleId,department}`. Only the three internal GLOBAL role IDs are accepted; existing emails return a conflict and are never silently promoted. A transaction creates an unverified PENDING_VERIFICATION user, a credential with a random unknown password, the selected staff grant and an audit event. No password is returned. Verification and password-setup links are prepared through the configured private mail delivery. The user must verify their email, set their own password and complete MFA before protected staff actions. The response reports invitationPrepared=false if delivery fails, while preserving the created account and its actual state.

The original internal-user screen now maps actual name/role/department columns, displays matrix values from real grants and allows keyboard/click selection of a staff row to grant an additional authorized staff role. Self-privilege changes remain denied. The original Create Staff Account button uses this endpoint without changing source screen JSX, navigation or CSS. Use the local private outbox for setup links; real SMTP is not enabled by this change. Tests use isolated fictional accounts.
