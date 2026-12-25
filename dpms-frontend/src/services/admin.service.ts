import { mockDatabase, type DemoStaffAccount } from "@/data/mockDatabase";

const sessionKey = "dpms-demo-staff";
const pendingKey = "dpms-demo-staff-pending";
let resetAccount: string | undefined;
let resetUntil = 0;
let resetVerified = false;
const changes = new Map<string, Record<string, unknown>>();
const demoRequests: string[][] = [];
const auditEvents: { action: string; actor: string; at: string }[] = [];
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();
let lastLoginIdentifier = "";
export function getLastStaffIdentifier() { return lastLoginIdentifier; }
export function getStaffAttemptsRemaining() {
  const account = mockDatabase.staffAccounts.find((item) => item.email.toLowerCase() === lastLoginIdentifier.toLowerCase() || item.id.toLowerCase() === lastLoginIdentifier.toLowerCase());
  return Math.max(0, 3 - (account ? loginAttempts.get(account.id)?.count ?? 0 : 0));
}
function audit(action: string, actor: string) {
  auditEvents.unshift({ action, actor, at: new Date().toISOString() });
}
export function getAdminAuditEvents() {
  return getStaffAccount() ? [...auditEvents] : [];
}

export function getAdminSourceText(folder: string, index: number) {
  return mockDatabase.adminSourceData[folder]?.[index] ?? "";
}
export function getAdminSourceCell(folder: string, table: number, row: number, cell: number) {
  return mockDatabase.adminSourceTables[folder]?.[table]?.[row]?.[cell] ?? "";
}
export function getAdminSourceRows(prefix: string): string[][] {
  const folder = Object.keys(mockDatabase.adminSourceTables).find((key) => key.startsWith(prefix + "_"));
  const rows = folder ? (mockDatabase.adminSourceTables[folder]?.[0] ?? []) : [];
  return prefix === "34" ? [...demoRequests, ...rows] : rows;
}
export function addAdminRequest(organization: string, caseReference: string, subject: string, details: string): boolean {
  const account = getStaffAccount();
  if (!account || !canAccessAdminRoute(account, "requests") || !organization.trim() || !caseReference.trim() || !subject.trim() || !details.trim()) return false;
  const reference = "REQ-DEMO-" + String(demoRequests.length + 1).padStart(4, "0");
  demoRequests.unshift([reference, organization, caseReference, subject, "Awaiting Org Response", account.name, "View Details"]);
  changes.set("requests:" + reference, { value: { details }, actor: account.id, at: new Date().toISOString() });
  audit("Created DPA request " + reference, account.id);
  return true;
}
export function getAdminApplication(reference?: string) {
  const rows = getAdminSourceRows("09");
  const row = reference ? rows.find((item) => item[0]?.endsWith(reference)) : rows[0];
  return row ? { reference: row[0], name: row[1], type: row[2], submitted: row[3],
    status: row[4], reviewer: row[5], progress: row[6] } : undefined;
}
export function getAdminOrganization(reference?: string) {
  const rows = getAdminSourceRows("06");
  const row = reference ? rows.find((item) => item[1] === reference) : rows[0];
  return row ? { name: row[0], registration: row[1], type: row[2], role: row[3], status: row[4], certificate: row[5] } : undefined;
}
export function getStaffAccount(): DemoStaffAccount | undefined {
  if (typeof window === "undefined") return undefined;
  const session = window.sessionStorage.getItem(sessionKey);
  if (!session) return undefined;
  const [id, expires] = session.split(":");
  if (Date.now() > Number(expires)) return undefined;
  return mockDatabase.staffAccounts.find((account) => account.id === id && account.status === "active");
}
function notifySession() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("dpms-staff-session"));
}
export function signOutStaff() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(sessionKey);
    window.sessionStorage.removeItem(pendingKey);
  }
  changes.clear();
  notifySession();
}
export function staffLogin(email: string, password: string): "invalid" | "locked" | "two-factor" | "ok" {
  lastLoginIdentifier = email.trim();
  const account = mockDatabase.staffAccounts.find((item) =>
    item.email.toLowerCase() === email.trim().toLowerCase() || item.id.toLowerCase() === email.trim().toLowerCase());
  const attempts = account ? loginAttempts.get(account.id) : undefined;
  if (attempts?.lockedUntil && Date.now() < attempts.lockedUntil) return "locked";
  if (account && attempts?.lockedUntil) loginAttempts.delete(account.id);
  if (!account || account.password !== password) {
    audit("Sign-in failed", account?.id ?? "Unknown");
    if (account && account.status === "active") {
      const count = (loginAttempts.get(account.id)?.count ?? 0) + 1;
      loginAttempts.set(account.id, { count, lockedUntil: count >= 3 ? Date.now() + 10 * 60000 : 0 });
      if (count >= 3) return "locked";
    }
    return "invalid";
  }
  if (account.status === "locked") { audit("Locked account sign-in", account.id); return "locked"; }
  loginAttempts.delete(account.id);
  audit("Credentials verified", account.id);
  if (account.status !== "active" || typeof window === "undefined") return "invalid";
  if (account.twoFactorEnabled) {
    window.sessionStorage.setItem(pendingKey, account.id + ":" + (Date.now() + mockDatabase.settings.codeExpiryMinutes * 60000));
    return "two-factor";
  }
  window.sessionStorage.setItem(sessionKey, account.id + ":" + (Date.now() + 8 * 3600000));
  audit("Signed in", account.id);
  notifySession();
  return "ok";
}
export function resendStaffCode(): boolean {
  if (typeof window === "undefined") return false;
  const pending = window.sessionStorage.getItem(pendingKey);
  if (!pending) return false;
  window.sessionStorage.setItem(pendingKey, pending.split(":")[0] + ":" + (Date.now() + mockDatabase.settings.codeExpiryMinutes * 60000));
  return true;
}
export function getPendingStaffEmail(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const id = window.sessionStorage.getItem(pendingKey)?.split(":")[0] ?? resetAccount;
  return mockDatabase.staffAccounts.find((account) => account.id === id)?.email;
}
export function verifyStaffCode(code: string): boolean {
  if (typeof window === "undefined" || code.replace(/[\s,]/g, "") !== mockDatabase.settings.demoVerificationCode) return false;
  const [id, expires] = (window.sessionStorage.getItem(pendingKey) ?? "").split(":");
  const account = mockDatabase.staffAccounts.find((item) => item.id === id && item.status === "active");
  if (!account || Date.now() > Number(expires) || !expires) return false;
  window.sessionStorage.removeItem(pendingKey);
  window.sessionStorage.setItem(sessionKey, account.id + ":" + (Date.now() + 8 * 3600000));
  audit("Two-factor verification completed", account.id);
  notifySession();
  return true;
}
export function requestStaffReset(email: string): boolean {
  resetAccount = undefined;
  resetVerified = false;
  const account = mockDatabase.staffAccounts.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
  if (!account || account.status === "locked") return false;
  resetAccount = account.id;
  resetUntil = Date.now() + mockDatabase.settings.codeExpiryMinutes * 60000;
  return true;
}
export function verifyStaffResetCode(code: string): boolean {
  resetVerified = !!resetAccount && Date.now() <= resetUntil &&
    code.replace(/[\s,]/g, "") === mockDatabase.settings.demoPasswordResetCode;
  return resetVerified;
}
export function resetStaffPassword(code: string, password: string): boolean {
  if (!resetVerified || !verifyStaffResetCode(code) || !isStaffPasswordValid(password)) return false;
  const account = mockDatabase.staffAccounts.find((item) => item.id === resetAccount);
  if (!account) return false;
  account.password = password;
  audit("Password reset", account.id);
  resetAccount = undefined;
  resetVerified = false;
  return true;
}
export function canAccessAdminRoute(account: DemoStaffAccount | undefined, route: string): boolean {
  if (!account || account.status !== "active") return false;
  if (account.role === "Super Admin") return true;
  if (account.role === "Admin") return !/^(users|settings)(\/|$)/.test(route);
  return account.role === "DPA Officer" && /^(dashboard|organizations|applications|complaints|requests|compliance|corrective-actions|breaches|certificates)(\/|$)/.test(route);
}
export function certificateDecision(docs: boolean, review: boolean, fee: boolean): "issued" | "missing-docs" | "rejected" | "hold" {
  if (!docs) return "missing-docs";
  if (!review) return "rejected";
  return fee ? "issued" : "hold";
}
export function saveAdminChange(key: string, value: unknown): boolean {
  const account = getStaffAccount();
  if (!account || !canAccessAdminRoute(account, key.split(":")[0])) return false;
  changes.set(key, { value, actor: account.id, at: new Date().toISOString() });
  audit("Updated " + key, account.id);
  return true;
}
export function readAdminChange(key: string): unknown {
  return getStaffAccount() ? changes.get(key)?.value : undefined;
}
export function createStaffAccount(name: string, email: string, role: string, department = "Compliance & Inspections"): "created" | "invalid" | "duplicate" | "forbidden" {
  if (getStaffAccount()?.role !== "Super Admin") return "forbidden";
  if (!/^[\p{L}\s.'’-]{2,}$/u.test(name.trim()) || !/^[^\s@]+@dpa\.gov\.so$/i.test(email.trim()) ||
      !["DPA Officer", "Admin", "Super Admin"].includes(role)) return "invalid";
  if (mockDatabase.staffAccounts.some((item) => item.email.toLowerCase() === email.trim().toLowerCase())) return "duplicate";
  mockDatabase.staffAccounts.push({
    id: "STAFF-" + String(mockDatabase.staffAccounts.length + 1).padStart(3, "0"),
    name: name.trim(), email: email.trim().toLowerCase(), role, department, password: "Admin123!", status: "active", twoFactorEnabled: true,
  });
  audit("Created staff account", getStaffAccount()!.id);
  return "created";
}

export function updateStaffPassword(current: string, next: string): boolean {
  const account = getStaffAccount();
  if (!account || account.password !== current || !isStaffPasswordValid(next)) return false;
  account.password = next;
  audit("Password updated", account.id);
  return true;
}

export function isStaffPasswordValid(password: string): boolean {
  return password.length >= 12 && /[A-Z]/.test(password) && /[a-z]/.test(password) &&
    /[0-9]/.test(password) && /[^\p{L}\p{N}\s]/u.test(password);
}
