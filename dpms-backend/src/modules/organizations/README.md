# Organizations, memberships and amendments

**Purpose:** Persist organization setup and collaboration before registration, then protect accepted profiles through reviewed amendments.

**Files:** `organization-routes.ts` defines authenticated endpoints and parses path/query inputs. `organization-service.ts` implements setup/profile changes, join requests, members/roles, contacts, invitation delivery/acceptance and profile amendment review. Request bodies are strict Zod schemas; actor identity always comes from the real session.

**Workflow:** A verified account sets up a PENDING_APPROVAL organization and receives an ACTIVE Organization Administrator membership. Another account requests to join or accepts a private email invitation; it never gains access just by knowing a registration number. Administrators approve pending members, select organization-scoped roles and can suspend access. Registered profile changes become proposals until an independent reviewer accepts them against the original organization revision.

**Models/relationships:** Organization → OrganizationMembership → User/Role; Role → RolePermission/Permission supplies scoped grants. OrganizationContact represents a person, not automatically a login. OrganizationInvitation links organization, intended role and inviter and stores only a token digest. OrganizationAmendment preserves submitted fields/reason and a final decision. ReferenceCounter allocates AMD references. AuditLog records safe identifiers/field names instead of whole requests.

**Frontend:** Organization setup/duplicate/join/pending screens, Users Access/invitations, profile settings, contact/DPO details and registration amendment screens. DPA directory/administrative record/amendment screens use staff reads/reviews. Frontend wiring is still Stage 9.

**Example/use:** POST `/api/organizations` with `{"name":"Fictional Finance Ltd","registrationNumber":"LOCAL-FICTIONAL-001"}` under a verified session. It returns a pending organization; it does not register/approve it. A Finance & Billing membership cannot invite users or submit registration. See [full contracts and PowerShell](../../../docs/organizations-registration.md).

**Integrity and authorization:** Writes use serializable transactions. Scope is checked inside the transaction. Membership changes cannot target the caller and cannot leave the organization without an active administrator. Invitations are single-use, expiring, email-bound and require the issuer to still hold membership-management authority at acceptance. Delivery failure revokes the new invitation. Registered profile edits require a reviewed amendment. A stale amendment cannot overwrite a newer revision, and submitted amendments/final decisions are protected by a PostgreSQL trigger.

**Modification:** Update strict allowlists and schemas before adding fields. Keep typed profile conversion/date checks aligned with registration snapshots, migration catalogue and docs. Do not accept client actor IDs, arbitrary status or GLOBAL roles through membership routes. Contact updates preserve submitted contact snapshots; they do not grant login privileges.

**Future integration:** Connect the portal service in Stage 9. Organization archival, owner transfer policies and production invitation delivery/retention need explicit later requirements. Stage 5 handles certificates, not this module. Update README/contracts/tests whenever these APIs change.

## Amendment screen integration follow-up

The existing Request Amendment / Request Controlled Amendment links open a dialog using existing portal tokens, collecting a whitelisted profile field, proposed value and reason. The dialog fetches the current organization revision before creating the request; it does not PATCH the accepted profile. Registration numbers remain locked in this profile workflow. The original staff amendment screen shows the actual selected proposal and request reason; approval/rejection uses a required reason and existing independent-reviewer/base-revision checks. Entering the screen without a selection offers a request chooser; already-decided requests have disabled decision buttons. The organization's existing profile page displays its latest request reference/status/decision notes. These are profile amendments; they do not rewrite a submitted registration snapshot. Before registration approval, requests may be recorded/rejected; approval of profile changes still requires REGISTERED and a matching base revision.
