import { mockDatabase } from "@/data/mockDatabase";
import { canAccessAdminRoute, getStaffAccount } from "./admin.service";
import { canAccessOrganizationRoute, getOrganizationAccount, readOrganizationRecord } from "./organization.service";

type Application = { reference: string; organizationId: string; name: string; registration: string; submitted: string; status: "Submitted" | "Approved" | "Returned" };
const applications = new Map<string, Application>();
const listeners = new Set<() => void>();
let revision = 0;
export const subscribeWorkflows = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export const workflowRevision = () => revision;
export const serverWorkflowRevision = () => 0;
function changed() { revision++; listeners.forEach((listener) => listener()); }

export function submitOrganizationApplication(): boolean {
  const account = getOrganizationAccount();
  const organization = mockDatabase.organizations.find((item) => item.id === account?.organizationId);
  if (!account || account.role !== "Administrator" || !organization) return false;
  const previous = applications.get(organization.id);
  if (previous && previous.status !== "Returned") return true;
  const fields = readOrganizationRecord("wizard-1") as { value: string }[] | undefined;
  const edited = readOrganizationRecord("wizard-changed-1");
  const application: Application = {
    reference: previous?.reference ?? "APP-DEMO-" + String(applications.size + 1).padStart(4, "0"),
    organizationId: organization.id, name: !!edited && fields?.[0]?.value.trim() || organization.name,
    registration: !!edited && fields?.[2]?.value.trim() || organization.registrationNumber,
    submitted: new Date().toISOString().slice(0, 10), status: "Submitted",
  };
  applications.set(organization.id, application);
  organization.status = "Pending Approval";
  changed();
  return true;
}

export function getStaffApplications() {
  return canAccessAdminRoute(getStaffAccount(), "applications") ? [...applications.values()] : [];
}
export function getOwnApplication() {
  const account = getOrganizationAccount();
  return account && canAccessOrganizationRoute(account, "registration/status") ? applications.get(account.organizationId) : undefined;
}
export function decideOrganizationApplication(reference: string, decision: "Approved" | "Returned"): boolean {
  if (!canAccessAdminRoute(getStaffAccount(), "applications")) return false;
  const application = [...applications.values()].find((item) => item.reference === reference);
  if (!application || application.status !== "Submitted") return false;
  application.status = decision;
  const organization = mockDatabase.organizations.find((item) => item.id === application.organizationId);
  if (organization) organization.status = decision === "Approved" ? "Approved" : "Returned";
  changed();
  return true;
}
export function getStaffCitizenComplaints() {
  return canAccessAdminRoute(getStaffAccount(), "complaints") ? [...mockDatabase.complaints] : [];
}
export function getOrganizationCitizenComplaints() {
  const account = getOrganizationAccount();
  return account && canAccessOrganizationRoute(account, "complaints")
    ? mockDatabase.complaints.filter((item) => item.organizationId === account.organizationId) : [];
}
export function canRespondToCitizenComplaints() {
  return getOrganizationAccount()?.role === "Administrator";
}
export function notifyConnectedComplaint() { changed(); }
export function respondToOrganizationComplaint(reference: string, response: string): boolean {
  const account = getOrganizationAccount();
  if (!account || account.role !== "Administrator" || !response.trim()) return false;
  const complaint = getOrganizationCitizenComplaints().find((item) => item.reference === reference);
  if (!complaint) return false;
  complaint.response = response.trim();
  complaint.status = "Under Review";
  changed();
  return true;
}
