import { writeFileSync } from "node:fs";
import { PERMISSIONS, ROLE_POLICY } from "../src/modules/access/access-policy";

const intro = `# Server permission policy

This is the implemented baseline derived from current frontend roles. Confirm it with the DPA before production. Run \`bun run access:bootstrap\` to add missing role/permission definitions and baseline grants. No user receives staff privileges from signup or frontend navigation. Bootstrap is additive; rerunning it restores missing baseline grants without removing extra configured ones. It does not silently synchronize removals. Review policy changes and their data update explicitly.

All global roles other than Citizen require verified MFA enrollment AND a proof on the current Session. Every request reloads account state and global grants from PostgreSQL; no frontend role or cached cookie grant is trusted. Organization access additionally requires an ACTIVE membership, an ORGANIZATION-scoped role and its explicit permission. Global grants never automatically substitute for organization membership on the membership-access endpoint.

## Roles and grants

| Role | Scope | Permissions |
|---|---|---|
`;
writeFileSync(
  "docs/access-policy.md",
  intro +
    Object.entries(ROLE_POLICY)
      .map(
        ([name, policy]) =>
          `| ${name} | ${policy.scope} | ${policy.permissions.map((p) => `\`${p}\``).join(", ")} |`,
      )
      .join("\n") +
    `

## Registered permission codes

${PERMISSIONS.map((p) => `- \`${p}\``).join("\n")}

Only Stage 3 endpoints exist now; other permission codes reserve contracts for later modules. Having a code does not create a route. Self-service signup creates only Citizen. Organization users receive memberships through the upcoming organization workflow. A real account can be both a citizen and an organization member.

\`System Administrator\` is the canonical backend name for the frontend's Super Admin concept. There is no implicit superuser wildcard; its baseline lists every permission explicitly. Staff roles can be assigned/revoked by an authenticated, MFA-verified account with \`access.manage\`. Self privilege/status changes are forbidden. Organization roles cannot be assigned through global UserRole endpoints. Organization membership management belongs to Stage 4.

## First administrator

Register and verify an account using the ordinary auth API, then run \`bun run access:initial-admin --email your-verified-email@example.test\` locally. The command requires local development dpms_db and no existing System Administrator assignment. It creates no account/password, verifies active/email-verified state, assigns the role in a serializable transaction, revokes existing sessions and writes a bootstrap audit record. Sign in again and enroll/verify TOTP before accessing staff APIs. Subsequent assignments use the authorized API, not repeated bootstrap.

## Modification

Edit \`src/modules/access/access-policy.ts\`, regenerate this document with \`bun scripts/build-access-docs.ts\`, and review the corresponding configuration-data changes. Code changes alone do not update existing role grants. Do not use the additive bootstrap to express revocation. Full API contracts and examples are in [authentication.md](authentication.md).
`,
);
console.info("Generated the implemented role/permission matrix.");
