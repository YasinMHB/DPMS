import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockDatabase } from "@/data/mockDatabase";
import { staffLogin, verifyStaffCode } from "./admin.service";
import { loginCitizen, submitCitizenComplaint } from "./citizen.service";
import { loginOrganization } from "./organization.service";
import {
  decideOrganizationApplication, getOrganizationCitizenComplaints, getOwnApplication, getStaffApplications,
  getStaffCitizenComplaints, respondToOrganizationComplaint, submitOrganizationApplication,
} from "./portal-workflows.service";

const organizations = structuredClone(mockDatabase.organizations);
const complaints = structuredClone(mockDatabase.complaints);
beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("window", { sessionStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  }, dispatchEvent: () => true });
});
afterEach(() => {
  mockDatabase.organizations.splice(0, mockDatabase.organizations.length, ...structuredClone(organizations));
  mockDatabase.complaints.splice(0, mockDatabase.complaints.length, ...structuredClone(complaints));
  vi.unstubAllGlobals();
});

describe("connected portal workflows", () => {
  it("shares application decisions and complaint responses with the relevant portals", () => {
    expect(submitOrganizationApplication()).toBe(false);
    expect(loginOrganization("amina.hassan@samplefinance.so", "Organization123!")).toBe("ok");
    expect(submitOrganizationApplication()).toBe(true);
    const reference = getOwnApplication()?.reference;
    expect(reference).toBeTruthy();
    expect(getStaffApplications()).toEqual([]);
    expect(decideOrganizationApplication(reference!, "Approved")).toBe(false);
    expect(staffLogin("a.hassan@dpa.gov.so", "Admin123!")).toBe("two-factor");
    expect(verifyStaffCode("123456")).toBe(true);
    expect(getStaffApplications()).toHaveLength(1);
    expect(decideOrganizationApplication(reference!, "Approved")).toBe(true);
    expect(getOwnApplication()?.status).toBe("Approved");

    expect(loginCitizen(mockDatabase.users[0].email, mockDatabase.users[0].password).ok).toBe(true);
    const complaint = submitCitizenComplaint("ORG-005", "Unauthorized sharing");
    expect(complaint).toBeDefined();
    expect(getStaffCitizenComplaints().some((item) => item.reference === complaint?.reference)).toBe(true);
    expect(getOrganizationCitizenComplaints().some((item) => item.reference === complaint?.reference)).toBe(true);
    expect(respondToOrganizationComplaint(complaint!.reference, "We have reviewed your request.")).toBe(true);
    expect(complaint?.response).toBe("We have reviewed your request.");
    expect(complaint?.status).toBe("Under Review");
  });
});
