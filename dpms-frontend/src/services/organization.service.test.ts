import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockDatabase } from "@/data/mockDatabase";
import { createDemoCertificatePdf } from "@/lib/demo-certificate-pdf";
import {
  canAccessOrganizationRoute,
  getOrganizationAccount,
  loginOrganization,
  logoutOrganization,
  readOrganizationRecord,
  registerOrganizationAccount,
  resendOrganizationCode,
  saveOrganizationRecord,
  setupOrganization,
  updateOrganizationPassword,
  verifyOrganizationCode,
} from "./organization.service";

const accounts = structuredClone(mockDatabase.organizationAccounts);
const organizations = structuredClone(mockDatabase.organizations);
let storage: Map<string, string>;

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("window", {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  });
});

afterEach(() => {
  logoutOrganization();
  mockDatabase.organizationAccounts.splice(
    0,
    mockDatabase.organizationAccounts.length,
    ...structuredClone(accounts),
  );
  mockDatabase.organizations.splice(
    0,
    mockDatabase.organizations.length,
    ...structuredClone(organizations),
  );
  vi.unstubAllGlobals();
});

describe("organization demo service", () => {
  it("authenticates and restricts read-only accounts", () => {
    expect(loginOrganization("amina.hassan@samplefinance.so", "wrong")).toBe(
      "invalid",
    );
    expect(
      loginOrganization(" AMINA.HASSAN@SAMPLEFINANCE.SO ", "Organization123!"),
    ).toBe("ok");
    expect(getOrganizationAccount()?.role).toBe("Administrator");
    expect(saveOrganizationRecord("draft", "example")).toBe(true);
    logoutOrganization();
    expect(
      loginOrganization("viewer@samplefinance.so", "Organization123!"),
    ).toBe("ok");
    const viewer = getOrganizationAccount()!;
    expect(canAccessOrganizationRoute(viewer, "certificate")).toBe(true);
    expect(canAccessOrganizationRoute(viewer, "registration/review")).toBe(
      false,
    );
    expect(saveOrganizationRecord("draft", "example")).toBe(false);
    expect(readOrganizationRecord("draft")).toBeUndefined();
  });

  it("registers and verifies a new account and prevents duplicate registration", () => {
    expect(
      registerOrganizationAccount(
        "Demo User",
        "demo@example.so",
        "Password123!",
      ),
    ).toBe(true);
    expect(
      registerOrganizationAccount("Other", "DEMO@example.so", "Password123!"),
    ).toBe(false);
    expect(verifyOrganizationCode("000000")).toBe(false);
    expect(resendOrganizationCode()).toBe(true);
    expect(verifyOrganizationCode("482910")).toBe(true);
    expect(getOrganizationAccount()?.verified).toBe(true);
    expect(setupOrganization("Duplicate", "REG-SO-2019-4418")).toBe(
      "duplicate",
    );
    expect(setupOrganization("Demo Company", "REG-DEMO-001")).toBe("created");
    expect(getOrganizationAccount()?.organizationId).toMatch(/^ORG-/);
  });

  it("checks password changes and retains account-scoped drafts", () => {
    loginOrganization("amina.hassan@samplefinance.so", "Organization123!");
    expect(updateOrganizationPassword("wrong", "NewPassword123!")).toBe(false);
    expect(
      updateOrganizationPassword("Organization123!", "NewPassword123!"),
    ).toBe(true);
    expect(saveOrganizationRecord("wizard-1", [{ value: "Demo" }])).toBe(true);
    expect(readOrganizationRecord("wizard-1")).toEqual([{ value: "Demo" }]);
    logoutOrganization();
    expect(
      loginOrganization("amina.hassan@samplefinance.so", "NewPassword123!"),
    ).toBe("ok");
  });

  it("produces an explicitly marked unsigned PDF with valid offsets", () => {
    const pdf = createDemoCertificatePdf(mockDatabase.certificates[0]);
    expect(pdf.startsWith("%PDF-1.4")).toBe(true);
    expect(pdf).toContain("DEMO - NOT AN OFFICIAL CERTIFICATE");
    const offset = Number(pdf.match(/startxref\n(\d+)/)?.[1]);
    expect(pdf.slice(offset, offset + 4)).toBe("xref");
  });
});
