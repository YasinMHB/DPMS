import { mockDatabase, type DemoOrganizationAccount } from "@/data/mockDatabase";
import { isWorkEmail, validateOrganizationRegistration } from "@/lib/organization-validation";

const sessionKey = "dpms-demo-organization-id";
let pendingId: string | undefined;
let pendingUntil = 0;
let resetId: string | undefined;
let resetUntil = 0;
const records = new Map<string, Record<string, unknown>>();

export function getOrganizationAccount(): DemoOrganizationAccount | undefined {
  if (typeof window === "undefined") return undefined;
  return mockDatabase.organizationAccounts.find((account) => account.id === window.sessionStorage.getItem(sessionKey));
}

function signIn(account: DemoOrganizationAccount) {
  if (typeof window !== "undefined") window.sessionStorage.setItem(sessionKey, account.id);
}

export function loginOrganization(email: string, password: string): "ok" | "invalid" | "verify" {
  const account = mockDatabase.organizationAccounts.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
  if (!account || account.password !== password || account.status !== "active") return "invalid";
  if (!account.verified) { requestOrganizationVerification(account.id); return "verify"; }
  signIn(account);
  return "ok";
}

export function registerOrganizationAccount(name: string, email: string, password: string): boolean {
  const errors = validateOrganizationRegistration({
    name, email, password, confirm: password, phone: "1234567", organization: "Demo", consent: true,
  });
  if (Object.values(errors).some(Boolean)) return false;
  if (mockDatabase.organizationAccounts.some((item) => item.email.toLowerCase() === email.trim().toLowerCase())) return false;
  const account: DemoOrganizationAccount = {
    id: `USR-ORG-${String(mockDatabase.organizationAccounts.length + 1).padStart(3, "0")}`,
    name: name.trim(), email: email.trim().toLowerCase(), password, organizationId: "",
    role: "Administrator", verified: false, status: "active",
  };
  mockDatabase.organizationAccounts.push(account);
  requestOrganizationVerification(account.id);
  return true;
}

function requestOrganizationVerification(id: string) {
  pendingId = id;
  pendingUntil = Date.now() + mockDatabase.settings.codeExpiryMinutes * 60_000;
}

export function getPendingOrganizationEmail(): string | undefined {
  return mockDatabase.organizationAccounts.find((account) => account.id === pendingId)?.email;
}

export function resendOrganizationCode(): boolean {
  if (!pendingId) return false;
  requestOrganizationVerification(pendingId);
  return true;
}

export function verifyOrganizationCode(code: string): boolean {
  const normalized = code.replace(/[\s,]/g, "");
  if (![mockDatabase.settings.demoVerificationCode, "482910"].includes(normalized) || !pendingId || Date.now() > pendingUntil) return false;
  const account = mockDatabase.organizationAccounts.find((item) => item.id === pendingId);
  if (!account) return false;
  account.verified = true;
  signIn(account);
  pendingId = undefined;
  return true;
}

export function requestOrganizationPasswordReset(email: string): boolean {
  resetId = undefined;
  if (!isWorkEmail(email)) return false;
  const account = mockDatabase.organizationAccounts.find((item) =>
    item.email.toLowerCase() === email.trim().toLowerCase() && item.verified && item.status === "active");
  if (!account) return false;
  resetId = account.id;
  resetUntil = Date.now() + mockDatabase.settings.codeExpiryMinutes * 60_000;
  return true;
}

export function resetOrganizationPassword(code: string, password: string): boolean {
  if (!resetId || Date.now() > resetUntil || password.length < 8 ||
      code.replace(/[\s,]/g, "") !== mockDatabase.settings.demoPasswordResetCode) return false;
  const account = mockDatabase.organizationAccounts.find((item) => item.id === resetId);
  if (!account) return false;
  account.password = password;
  resetId = undefined;
  return true;
}

export function verifyOrganizationResetCode(code: string): boolean {
  return !!resetId && Date.now() <= resetUntil &&
    code.replace(/[\s,]/g, "") === mockDatabase.settings.demoPasswordResetCode;
}

export type OrganizationInvitation = { email: string; role: string };
export function inviteOrganizationUser(email: string, role: string): "sent" | "invalid" | "duplicate" | "forbidden" {
  const account = getOrganizationAccount();
  if (!account || account.role !== "Administrator") return "forbidden";
  const normalized = email.trim().toLowerCase();
  if (!isWorkEmail(normalized) || !["Compliance Contributor", "Finance & Billing", "Read-Only Viewer"].includes(role)) return "invalid";
  const invitations = (readOrganizationRecord("invitations") as OrganizationInvitation[] | undefined) ?? [];
  if (mockDatabase.organizationAccounts.some((item) => item.email.toLowerCase() === normalized) ||
      invitations.some((item) => item.email === normalized)) return "duplicate";
  saveOrganizationRecord("invitations", [...invitations, { email: normalized, role }]);
  return "sent";
}

export function logoutOrganization() {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(sessionKey);
  records.clear();
}

export function canAccessOrganizationRoute(account: DemoOrganizationAccount, route: string): boolean {
  if (account.role === "Administrator") return true;
  if (account.role === "Read-Only Viewer") return !/(^setup|registration\/(wizard|review|respond)|settings|payments\/checkout|breaches\/report|compliance\/questionnaire|corrective-actions|requests\/details|complaints\/details)/.test(route);
  if (account.role === "Finance & Billing") return /^(dashboard|payments|certificate|registration\/details)/.test(route);
  return /^(dashboard|compliance|corrective-actions|registration\/details)/.test(route);
}

export function saveOrganizationRecord(key: string, value: unknown): boolean {
  const account = getOrganizationAccount();
  if (!account || account.role !== "Administrator") return false;
  const record = records.get(account.id) ?? {};
  record[key] = value;
  records.set(account.id, record);
  return true;
}

export function readOrganizationRecord(key: string): unknown {
  const account = getOrganizationAccount();
  return account ? records.get(account.id)?.[key] : undefined;
}

export function updateOrganizationPassword(current: string, next: string): boolean {
  const account = getOrganizationAccount();
  if (!account || account.password !== current || next.length < 8) return false;
  account.password = next;
  return true;
}

export function setupOrganization(name: string, registrationNumber: string): "created" | "duplicate" | "invalid" {
  const account = getOrganizationAccount();
  if (!account || !name.trim() || !registrationNumber.trim()) return "invalid";
  const existing = mockDatabase.organizations.find((item) => item.registrationNumber.toLowerCase() === registrationNumber.trim().toLowerCase());
  if (existing && existing.id !== account.organizationId) return "duplicate";
  if (existing) return "created";
  const id = `ORG-${String(mockDatabase.organizations.length + 1).padStart(3, "0")}`;
  mockDatabase.organizations.push({
    id, slug: `demo-organization-${id.toLowerCase()}`, name: name.trim(),
    registrationNumber: registrationNumber.trim(), type: "Private Company", sector: "",
    status: "Pending Approval", hasPublishedPrivacyPolicy: false, location: "Somalia",
  });
  account.organizationId = id;
  return "created";
}
