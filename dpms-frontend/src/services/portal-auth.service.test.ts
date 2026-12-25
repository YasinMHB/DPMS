import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockDatabase } from "@/data/mockDatabase";
import { signOutStaff, verifyStaffCode } from "./admin.service";
import { logoutCitizen } from "./citizen.service";
import { logoutOrganization } from "./organization.service";
import { hasVerifiedPortalReset, loginToPortal, requestPortalReset, resetPortalPassword, verifyPortalReset } from "./portal-auth.service";

const users = structuredClone(mockDatabase.users);
const organizations = structuredClone(mockDatabase.organizationAccounts);
const staff = structuredClone(mockDatabase.staffAccounts);
beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("window", { sessionStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  }, dispatchEvent: () => true });
});
afterEach(() => {
  signOutStaff(); logoutCitizen(); logoutOrganization();
  mockDatabase.users.splice(0, mockDatabase.users.length, ...structuredClone(users));
  mockDatabase.organizationAccounts.splice(0, mockDatabase.organizationAccounts.length, ...structuredClone(organizations));
  mockDatabase.staffAccounts.splice(0, mockDatabase.staffAccounts.length, ...structuredClone(staff));
  vi.unstubAllGlobals();
});
describe("shared portal authentication", () => {
  it("routes staff through 2FA and accepts the other portal credentials", () => {
    expect(loginToPortal("citizen", users[0].email, users[0].password)).toBe("ok");
    expect(loginToPortal("organization", organizations[0].email, organizations[0].password)).toBe("ok");
    expect(loginToPortal("admin", staff[0].email, staff[0].password)).toBe("two-factor");
    expect(verifyStaffCode("123456")).toBe(true);
    expect(loginToPortal("admin", "unknown", "wrong")).toBe("invalid");
  });
  it.each(["citizen", "organization", "admin"] as const)("requires code verification for %s recovery", (portal) => {
    const email = portal === "citizen" ? users[0].email : portal === "organization" ? organizations[0].email : staff[0].email;
    expect(requestPortalReset(portal, email)).toBe(true);
    expect(resetPortalPassword(portal, "NewPassword123!")).toBe(false);
    expect(verifyPortalReset(portal, "000000")).toBe(false);
    expect(verifyPortalReset(portal, "123456")).toBe(true);
    expect(hasVerifiedPortalReset(portal)).toBe(true);
    expect(resetPortalPassword(portal, "NewPassword123!")).toBe(true);
    expect(hasVerifiedPortalReset(portal)).toBe(false);
  });
});
