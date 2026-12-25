import { mockDatabase } from "@/data/mockDatabase";
import type { DemoCitizen, DemoComplaint, DemoOrganization } from "@/data/mockDatabase";

export type CitizenLoginResult =
  | { ok: true; user: DemoCitizen }
  | { ok: false; reason: "invalid" | "verification-required" };

const sessionKey = "dpms-demo-citizen-id";
let pendingCitizenId: string | undefined;
let pendingPurpose: "verification" | "reset" | undefined;
let pendingUntil = 0;

function setPendingCitizen(id: string, purpose: "verification" | "reset") {
  pendingCitizenId = id;
  pendingPurpose = purpose;
  pendingUntil = Date.now() + mockDatabase.settings.codeExpiryMinutes * 60_000;
}

export function getCitizenByEmail(email: string): DemoCitizen | undefined {
  return mockDatabase.users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase());
}

export function getCurrentCitizen(): DemoCitizen | undefined {
  if (typeof window === "undefined") return undefined;
  const id = window.sessionStorage.getItem(sessionKey);
  return mockDatabase.users.find((user) => user.id === id);
}

export function loginCitizen(email: string, password: string): CitizenLoginResult {
  const user = getCitizenByEmail(email);
  if (!user || user.password !== password) return { ok: false, reason: "invalid" };
  if (!user.emailVerified || !user.phoneVerified) {
    setPendingCitizen(user.id, "verification");
    return { ok: false, reason: "verification-required" };
  }
  if (typeof window !== "undefined") window.sessionStorage.setItem(sessionKey, user.id);
  return { ok: true, user };
}

export function registerCitizen(input: { name: string; email: string; phone: string; password: string }): { ok: true; user: DemoCitizen } | { ok: false; reason: "email-in-use" } {
  if (getCitizenByEmail(input.email)) return { ok: false, reason: "email-in-use" };
  const user: DemoCitizen = {
    id: `USR-CIT-${String(mockDatabase.users.length + 1).padStart(3, "0")}`,
    name: input.name.trim(), email: input.email.trim().toLowerCase(), phone: input.phone.trim(), password: input.password,
    role: "citizen", status: "active", emailVerified: false, phoneVerified: false,
  };
  mockDatabase.users.push(user);
  setPendingCitizen(user.id, "verification");
  return { ok: true, user };
}

export function verifyCitizenCode(code: string): boolean {
  if (code.trim() !== mockDatabase.settings.demoVerificationCode || !pendingCitizenId || pendingPurpose !== "verification" || Date.now() > pendingUntil) return false;
  const user = mockDatabase.users.find((item) => item.id === pendingCitizenId);
  if (!user) return false;
  user.emailVerified = true;
  user.phoneVerified = true;
  if (typeof window !== "undefined") window.sessionStorage.setItem(sessionKey, user.id);
  pendingCitizenId = undefined;
  pendingPurpose = undefined;
  return true;
}

export function requestCitizenPasswordReset(email: string): boolean {
  pendingCitizenId = undefined;
  pendingPurpose = undefined;
  const user = getCitizenByEmail(email);
  if (!user) return false;
  setPendingCitizen(user.id, "reset");
  return true;
}

export function resetCitizenPassword(code: string, password: string): boolean {
  if (code.trim() !== mockDatabase.settings.demoPasswordResetCode || !pendingCitizenId || pendingPurpose !== "reset" || Date.now() > pendingUntil) return false;
  const user = mockDatabase.users.find((item) => item.id === pendingCitizenId);
  if (!user) return false;
  user.password = password;
  pendingCitizenId = undefined;
  pendingPurpose = undefined;
  return true;
}

export function verifyCitizenResetCode(code: string): boolean {
  return !!pendingCitizenId && pendingPurpose === "reset" && Date.now() <= pendingUntil &&
    code.replace(/[\s,]/g, "") === mockDatabase.settings.demoPasswordResetCode;
}

export function logoutCitizen(): void {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(sessionKey);
}

export function updateCitizenPassword(current: string, next: string): boolean {
  const user = getCurrentCitizen();
  if (!user || user.password !== current || next.length < 8) return false;
  user.password = next;
  return true;
}

export function updateCitizenPreferences(method: string, updates: boolean[]): boolean {
  const user = getCurrentCitizen();
  if (!user || !["Email", "Phone", "SMS"].includes(method)) return false;
  user.preferences = { method, updates: [...updates] };
  return true;
}

export function updateCitizenProfile(values: { name: string; email: string; phone: string; location?: string }): boolean {
  const user = getCurrentCitizen();
  if (!user || !values.name.trim() || !values.email.trim()) return false;
  Object.assign(user, { name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(), location: values.location?.trim() ?? user.location });
  return true;
}

export function submitCitizenComplaint(organizationId: string, category: string, details?: DemoComplaint["details"]): DemoComplaint | undefined {
  const user = getCurrentCitizen();
  if (!user || !mockDatabase.organizations.some((item) => item.id === organizationId)) return undefined;
  let sequence = 425;
  while (mockDatabase.complaints.some((item) => item.reference === `CMP-2026-${String(sequence).padStart(5, "0")}`)) sequence++;
  const reference = `CMP-2026-${String(sequence).padStart(5, "0")}`;
  const complaint: DemoComplaint = { id: reference, reference, citizenId: user.id, organizationId, category, status: "Submitted", submittedAt: new Date().toISOString().slice(0, 10), ...(details ? { details } : {}) };
  mockDatabase.complaints.unshift(complaint);
  return complaint;
}

export function respondToCitizenComplaint(reference: string, response: string): boolean {
  const user = getCurrentCitizen();
  const complaint = getComplaintByReference(reference);
  if (!user || !complaint || complaint.citizenId !== user.id || !response.trim()) return false;
  complaint.response = response.trim();
  complaint.status = "Under Review";
  return true;
}

export function getOrganizationBySlug(slug: string): DemoOrganization | undefined {
  return mockDatabase.organizations.find((item) => item.slug === slug);
}

export function searchOrganizations(query = "", type = "", sector = ""): DemoOrganization[] {
  const term = query.trim().toLowerCase();
  return mockDatabase.organizations.filter((organization) =>
    (!term || `${organization.name} ${organization.registrationNumber}`.toLowerCase().includes(term)) &&
    (!type || organization.type === type) && (!sector || organization.sector === sector));
}

export function getCitizenComplaints(citizenId?: string): DemoComplaint[] {
  const id = citizenId ?? getCurrentCitizen()?.id;
  return id ? mockDatabase.complaints.filter((complaint) => complaint.citizenId === id) : [];
}

export function getComplaintByReference(reference: string): DemoComplaint | undefined {
  return mockDatabase.complaints.find((complaint) => complaint.reference === reference);
}
