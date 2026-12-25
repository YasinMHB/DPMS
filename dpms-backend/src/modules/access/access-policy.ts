// Baseline derived from frontend roles; confirm with DPA before release.
export const PERMISSIONS = [
  "complaints.submit",
  "organizations.read",
  "organizations.manage",
  "memberships.manage",
  "registrations.submit",
  "registrations.review",
  "certificates.read",
  "certificates.issue",
  "complaints.respond",
  "complaints.review",
  "compliance.submit",
  "compliance.review",
  "breaches.submit",
  "breaches.review",
  "requests.respond",
  "requests.manage",
  "invoices.read",
  "payments.manage",
  "news.manage",
  "contact.manage",
  "reports.read",
  "audit.read",
  "users.manage",
  "access.manage",
  "settings.manage",
] as const;
export type PermissionCode = (typeof PERMISSIONS)[number];
export const ROLE_POLICY: Record<
  string,
  { scope: "GLOBAL" | "ORGANIZATION"; permissions: readonly PermissionCode[] }
> = {
  Citizen: { scope: "GLOBAL", permissions: ["complaints.submit"] },
  "DPA Officer": {
    scope: "GLOBAL",
    permissions: [
      "organizations.read",
      "registrations.review",
      "certificates.read",
      "certificates.issue",
      "complaints.review",
      "compliance.review",
      "breaches.review",
      "requests.manage",
      "reports.read",
    ],
  },
  Admin: {
    scope: "GLOBAL",
    permissions: PERMISSIONS.filter(
      (p) => !["users.manage", "access.manage", "settings.manage"].includes(p),
    ),
  },
  "System Administrator": { scope: "GLOBAL", permissions: PERMISSIONS },
  "Organization Administrator": {
    scope: "ORGANIZATION",
    permissions: [
      "organizations.read",
      "organizations.manage",
      "memberships.manage",
      "registrations.submit",
      "certificates.read",
      "complaints.respond",
      "compliance.submit",
      "breaches.submit",
      "requests.respond",
      "invoices.read",
      "payments.manage",
    ],
  },
  "Compliance Contributor": {
    scope: "ORGANIZATION",
    permissions: [
      "organizations.read",
      "certificates.read",
      "compliance.submit",
      "breaches.submit",
      "requests.respond",
    ],
  },
  "Finance & Billing": {
    scope: "ORGANIZATION",
    permissions: [
      "organizations.read",
      "certificates.read",
      "invoices.read",
      "payments.manage",
    ],
  },
  "Read-Only Viewer": {
    scope: "ORGANIZATION",
    permissions: ["organizations.read", "certificates.read", "invoices.read"],
  },
};
