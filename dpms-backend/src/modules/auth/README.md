# Authentication preparation

**Purpose:** Prepare Better Auth-compatible configuration and schema without activating authentication APIs in this phase.

**Files:** `auth-options.ts` exports `createAuthOptions(delivery)`. It wires the installed Prisma adapter, email/password with required email verification and the two-factor plugin. Delivery callbacks are mandatory; there is no fake successful email sender.

**Workflow:** In the next phase, configure a real mail adapter → supply verification/reset callbacks → build options → instantiate Better Auth → mount its supported Express handler → enforce account status and domain permissions. This phase stops before those steps. The credentials seed uses supported `better-auth/crypto` hashing directly and is independent of mail delivery.

**Database relationships:** User → Account/Session/TwoFactor; Verification stores expiring plugin-owned material. Role/Permission/UserRole and OrganizationMembership implement DPMS authorization separately from the auth adapter. We do not enable organization/admin auth plugins that would introduce duplicate membership/role models. Core and two-factor field compatibility is tested against installed Better Auth 1.7.32.

**Frontend:** Citizen registration/login/recovery, organization login/access/security and DPA staff MFA screens will use these APIs. Today's demo services remain unchanged. A mock role or sessionStorage ID never grants backend access.

**Example/use:** Seeded `citizen@dpms.example` has a credential Account holding a Better Auth hash for `DpmsDemo2026!Local`. The future handler can authenticate it after implementation. No login URL exists now. Seed MFA remains off until a real TOTP enrollment is verified; it does not pretend to reproduce the frontend's fixed `123456` code.

**Future integration:** Configure delivery, trusted origins/cookies, rate limits, session lifecycle, email normalization, account status rejection, password reset, MFA enrollment, optional phone verification and per-request permissions. Do not expose the prepared options as production-ready auth without these pieces.

**How to modify:** Upgrade Better Auth deliberately, read its installed schema/types, run the compatibility test, and add migrations for new plugin columns. OTP flows must use supported protected storage; never add a production predictable-code bypass. Keep secrets in `.env` or deployment secret injection and redact them from notifications/audit logs.
