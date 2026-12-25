import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockDatabase } from "@/data/mockDatabase";
import {
  addAdminRequest, canAccessAdminRoute, certificateDecision, createStaffAccount, getAdminApplication, getAdminSourceRows,
  getAdminOrganization, getStaffAccount, isStaffPasswordValid, readAdminChange,
  requestStaffReset, resetStaffPassword, saveAdminChange, signOutStaff, staffLogin,
  updateStaffPassword, verifyStaffCode, verifyStaffResetCode,
} from "./admin.service";
import { verifyCertificate } from "./public-site.service";

const accounts = structuredClone(mockDatabase.staffAccounts);
beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("window", {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
    dispatchEvent: () => true,
  });
});
afterEach(() => {
  signOutStaff();
  mockDatabase.staffAccounts.splice(0, mockDatabase.staffAccounts.length, ...structuredClone(accounts));
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
function signInAsAdmin() {
  expect(staffLogin("a.hassan@dpa.gov.so", "Admin123!")).toBe("two-factor");
  expect(verifyStaffCode("123456")).toBe(true);
}
describe("DPA staff authentication", () => {
  it("validates credentials, locked accounts and two-factor codes", () => {
    expect(staffLogin("a.hassan@dpa.gov.so", "wrong")).toBe("invalid");
    expect(staffLogin("locked@dpa.gov.so", "Officer123!")).toBe("locked");
    expect(staffLogin("STAFF-001", "Admin123!")).toBe("two-factor");
    expect(getStaffAccount()).toBeUndefined();
    expect(verifyStaffCode("000000")).toBe(false);
    expect(verifyStaffCode("1,2,3,4,5,6")).toBe(true);
    expect(getStaffAccount()?.role).toBe("Super Admin");
    expect(verifyStaffCode("123456")).toBe(false);
  });
  it("expires pending verification and sessions", () => {
    vi.useFakeTimers();
    staffLogin("a.hassan@dpa.gov.so", "Admin123!");
    vi.advanceTimersByTime(11 * 60000);
    expect(verifyStaffCode("123456")).toBe(false);
    signInAsAdmin();
    vi.advanceTimersByTime(9 * 3600000);
    expect(getStaffAccount()).toBeUndefined();
  });
  it("temporarily locks repeated failed sign-ins", () => {
    vi.useFakeTimers();
    expect(staffLogin("a.hassan@dpa.gov.so", "wrong")).toBe("invalid");
    expect(staffLogin("a.hassan@dpa.gov.so", "wrong")).toBe("invalid");
    expect(staffLogin("a.hassan@dpa.gov.so", "wrong")).toBe("locked");
    expect(staffLogin("a.hassan@dpa.gov.so", "Admin123!")).toBe("locked");
    vi.advanceTimersByTime(11 * 60000);
    signInAsAdmin();
  });
  it("requires a requested and verified code before resetting a password", () => {
    expect(requestStaffReset("unknown@dpa.gov.so")).toBe(false);
    expect(requestStaffReset("a.hassan@dpa.gov.so")).toBe(true);
    expect(resetStaffPassword("123456", "NewPassword123!")).toBe(false);
    expect(verifyStaffResetCode("000000")).toBe(false);
    expect(verifyStaffResetCode("123456")).toBe(true);
    expect(resetStaffPassword("123456", "weak")).toBe(false);
    expect(resetStaffPassword("123456", "NewPassword123!")).toBe(true);
    expect(staffLogin("a.hassan@dpa.gov.so", "NewPassword123!")).toBe("two-factor");
    expect(resetStaffPassword("123456", "AnotherPassword123!")).toBe(false);
  });
  it("enforces password rules and current password for account updates", () => {
    signInAsAdmin();
    expect(isStaffPasswordValid("alllowercase123!")).toBe(false);
    expect(updateStaffPassword("incorrect", "NewPassword123!")).toBe(false);
    expect(updateStaffPassword("Admin123!", "NewPassword123!")).toBe(true);
  });
});
describe("DPA demo records and permissions", () => {
  it("looks up source records and public certificates", () => {
    expect(getAdminApplication("0141")?.name).toBe("Premier Bank Somalia");
    expect(getAdminApplication("9999")).toBeUndefined();
    expect(getAdminOrganization()?.registration).toBe("REG-SO-2018-0412");
    const certificate = mockDatabase.certificates[0];
    expect(verifyCertificate(certificate.certificateNumber).kind).toBe("found");
    expect(verifyCertificate("unknown").kind).toBe("invalid");
  });
  it("restricts officer access and validates staff creation", () => {
    const officer = mockDatabase.staffAccounts[1];
    expect(canAccessAdminRoute(officer, "applications")).toBe(true);
    expect(canAccessAdminRoute(officer, "users")).toBe(false);
    expect(createStaffAccount("Amina Osman", "a.osman@dpa.gov.so", "DPA Officer")).toBe("forbidden");
    signInAsAdmin();
    expect(createStaffAccount("123", "a.osman@dpa.gov.so", "DPA Officer")).toBe("invalid");
    expect(createStaffAccount("Amina Osman", "a.osman@dpa.gov.so", "DPA Officer")).toBe("created");
    expect(createStaffAccount("Amina Osman", "a.osman@dpa.gov.so", "DPA Officer")).toBe("duplicate");
  });
  it("records authorized changes and evaluates all decision combinations", () => {
    expect(saveAdminChange("applications:0142", { status: "Approved" })).toBe(false);
    signInAsAdmin();
    expect(saveAdminChange("applications:0142", { status: "Approved" })).toBe(true);
    expect(readAdminChange("applications:0142")).toEqual({ status: "Approved" });
    for (const docs of [false, true]) for (const review of [false, true]) for (const fee of [false, true]) {
      expect(certificateDecision(docs, review, fee)).toBe(!docs ? "missing-docs" : !review ? "rejected" : fee ? "issued" : "hold");
    }
    signOutStaff();
    expect(readAdminChange("applications:0142")).toBeUndefined();
  });
  it("adds validated demo requests to the source queue", () => {
    expect(addAdminRequest("Example", "CMP-1", "Subject", "Details")).toBe(false);
    signInAsAdmin();
    expect(addAdminRequest("Example", "CMP-1", "", "Details")).toBe(false);
    expect(addAdminRequest("Example", "CMP-1", "Subject", "Details")).toBe(true);
    expect(getAdminSourceRows("34")[0][3]).toBe("Subject");
  });
});
