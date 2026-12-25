# Shared session and origin middleware

**Purpose/files:** `security.ts` provides AuthServices, principal access and the shared authenticate/writeOrigin middleware used by Stage 3 and Stage 4. It centralizes real session validation instead of adding another mock route guard per module.

**Workflow:** Better Auth handles `/api/auth` before body parsing. Other `/api` requests authenticate once, load the current active/email-verified user and access grants, then require a trusted Origin for mutations. The principal is placed in server-owned response locals. Modules perform their own permission, organization ownership and reviewer checks. GET/HEAD do not mutate records; CORS handles preflight.

**Models/relationships:** Better Auth User/Session identify the actor; access-service loads global roles/grants and the current session's MFA proof. OrganizationMembership supplies scoped business access. Middleware does not accept an actor ID or role from a client.

**Frontend/example:** A future organization portal request sends credentials and its configured Origin. `/api/organizations/:id` requires that user's ACTIVE membership. Changing a URL to another organization does not change identity. Missing session returns 401; bad mutation Origin returns 403 before business service calls.

**Use/modification:** The app mounts authentication/origin checks before access, organization, registration and document routers. Add new business routers behind this boundary and enforce route-specific permissions as well. Keep trusted-origin/proxy behavior aligned with auth settings; this direct local app does not trust forwarded client-IP headers.

**Future integration:** Stage 9 frontend calls must preserve cookies and handle 401/403/MFA flags. Business record access is still checked in services, preferably inside write transactions; a session alone never authorizes every route. Update tests/docs when adding middleware behavior.
