import { mockDatabase } from "@/data/mockDatabase";
import { loginCitizen, requestCitizenPasswordReset, resetCitizenPassword, verifyCitizenResetCode } from "./citizen.service";
import { loginOrganization, requestOrganizationPasswordReset, resetOrganizationPassword, verifyOrganizationResetCode } from "./organization.service";
import { requestStaffReset, resetStaffPassword, staffLogin, verifyStaffResetCode } from "./admin.service";

export type Portal = "citizen" | "organization" | "admin";
export const isPortal = (value: unknown): value is Portal => value === "citizen" || value === "organization" || value === "admin";
export const portalLoginPath = (portal: Portal) => "/" + ({ citizen: "citizens", organization: "organizations", admin: "admin" })[portal] + "/login";
const verified = new Map<Portal, number>();

export function loginToPortal(portal: Portal, identifier: string, password: string): "ok" | "invalid" | "verify" | "two-factor" | "locked" {
  const id = identifier.trim().toLowerCase();
  if (portal === "admin") {
    return staffLogin(id, password);
  }
  if (portal === "organization") return loginOrganization(id, password);
  const citizen = mockDatabase.users.find((user) => user.email.toLowerCase() === id || user.id.toLowerCase() === id);
  if (!citizen) return "invalid";
  const result = loginCitizen(citizen.email, password);
  return result.ok ? "ok" : result.reason === "verification-required" ? "verify" : "invalid";
}
export function requestPortalReset(portal: Portal, email: string): boolean {
  verified.delete(portal);
  return portal === "admin" ? requestStaffReset(email) :
    portal === "organization" ? requestOrganizationPasswordReset(email) : requestCitizenPasswordReset(email);
}
export function verifyPortalReset(portal: Portal, code: string): boolean {
  const valid = portal === "admin" ? verifyStaffResetCode(code) :
    portal === "organization" ? verifyOrganizationResetCode(code) : verifyCitizenResetCode(code);
  if (valid) verified.set(portal, Date.now() + mockDatabase.settings.codeExpiryMinutes * 60000);
  else verified.delete(portal);
  return valid;
}
export function hasVerifiedPortalReset(portal: Portal) {
  return (verified.get(portal) ?? 0) > Date.now();
}
export function resetPortalPassword(portal: Portal, password: string): boolean {
  if (!hasVerifiedPortalReset(portal)) return false;
  const code = mockDatabase.settings.demoPasswordResetCode;
  const result = portal === "admin" ? resetStaffPassword(code, password) :
    portal === "organization" ? resetOrganizationPassword(code, password) : resetCitizenPassword(code, password);
  if (result) verified.delete(portal);
  return result;
}
