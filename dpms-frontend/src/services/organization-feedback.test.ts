import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockDatabase } from "@/data/mockDatabase";
import { validateOrganizationRegistration } from "@/lib/organization-validation";
import {
  inviteOrganizationUser, loginOrganization, logoutOrganization, readOrganizationRecord,
  registerOrganizationAccount, requestOrganizationPasswordReset, resetOrganizationPassword,
  verifyOrganizationCode,
} from "./organization.service";

const accounts = structuredClone(mockDatabase.organizationAccounts);
beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("window", { sessionStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  } });
});
afterEach(() => {
  logoutOrganization();
  mockDatabase.organizationAccounts.splice(0, mockDatabase.organizationAccounts.length, ...structuredClone(accounts));
  vi.unstubAllGlobals();
});

describe("organization form feedback", () => {
  it("validates registration fields independently", () => {
    const valid = { name: "Amina Hassan", email: "info@example.org", phone: "+252 61 500 0100",
      organization: "Example 2 Ltd", password: "Password123!", confirm: "Password123!", consent: true };
    expect(Object.values(validateOrganizationRegistration(valid)).every((error) => !error)).toBe(true);
    const errors = validateOrganizationRegistration({ ...valid, name: "12345", email: "invalid",
      phone: "abc", organization: "123", confirm: "different" });
    expect(errors.name && errors.email && errors.phone && errors.organization && errors.confirm).toBeTruthy();
  });
  it("accepts the documented code and resets a requested password", () => {
    expect(registerOrganizationAccount("Demo User", "demo@example.org", "Password123!")).toBe(true);
    expect(verifyOrganizationCode("1,2,3,4,5,6")).toBe(true);
    expect(requestOrganizationPasswordReset("demo@example.org")).toBe(true);
    expect(resetOrganizationPassword("000000", "NewPassword123!")).toBe(false);
    expect(resetOrganizationPassword("123456", "NewPassword123!")).toBe(true);
    expect(loginOrganization("demo@example.org", "NewPassword123!")).toBe("ok");
    expect(resetOrganizationPassword("123456", "AnotherPassword123!")).toBe(false);
  });
  it("records pending invitations and rejects duplicates and unauthorized requests", () => {
    loginOrganization("amina.hassan@samplefinance.so", "Organization123!");
    expect(inviteOrganizationUser("colleague@example.org", "Compliance Contributor")).toBe("sent");
    expect(readOrganizationRecord("invitations")).toEqual([{ email: "colleague@example.org", role: "Compliance Contributor" }]);
    expect(inviteOrganizationUser("COLLEAGUE@example.org", "Read-Only Viewer")).toBe("duplicate");
    expect(inviteOrganizationUser("invalid", "Read-Only Viewer")).toBe("invalid");
    logoutOrganization();
    loginOrganization("viewer@samplefinance.so", "Organization123!");
    expect(inviteOrganizationUser("other@example.org", "Read-Only Viewer")).toBe("forbidden");
  });
});
