import { afterEach, describe, expect, it } from "vitest";
import { mockDatabase } from "@/data/mockDatabase";
import {
  getCitizenByEmail, getComplaintByReference, getOrganizationBySlug, loginCitizen,
  registerCitizen, requestCitizenPasswordReset, resetCitizenPassword,
  searchOrganizations, verifyCitizenCode,
} from "./citizen.service";

const originalUsers = structuredClone(mockDatabase.users);
afterEach(() => { mockDatabase.users.splice(0, mockDatabase.users.length, ...structuredClone(originalUsers)); });

describe("citizen demo service", () => {
  it("checks credentials and verification status", () => {
    expect(loginCitizen("halima.warsame@example.so", "Citizen123!").ok).toBe(true);
    expect(loginCitizen("halima.warsame@example.so", "wrong")).toEqual({ ok: false, reason: "invalid" });
    expect(loginCitizen("amina.nur@example.so", "Citizen123!")).toEqual({ ok: false, reason: "verification-required" });
    expect(verifyCitizenCode("wrong")).toBe(false);
    expect(verifyCitizenCode(mockDatabase.settings.demoVerificationCode)).toBe(true);
    expect(loginCitizen("amina.nur@example.so", "Citizen123!").ok).toBe(true);
  });

  it("registers a citizen and rejects duplicate email addresses", () => {
    const input = { name: "Demo Citizen", email: "demo@example.so", phone: "+252610000003", password: "Citizen123!" };
    expect(registerCitizen(input).ok).toBe(true);
    expect(registerCitizen(input).ok).toBe(false);
    expect(verifyCitizenCode(mockDatabase.settings.demoVerificationCode)).toBe(true);
    expect(getCitizenByEmail(input.email)?.emailVerified).toBe(true);
  });

  it("requires a reset request and the configured code", () => {
    expect(requestCitizenPasswordReset("missing@example.so")).toBe(false);
    expect(requestCitizenPasswordReset("halima.warsame@example.so")).toBe(true);
    expect(resetCitizenPassword("000000", "NewPassword123!")).toBe(false);
    expect(resetCitizenPassword(mockDatabase.settings.demoPasswordResetCode, "NewPassword123!")).toBe(true);
    expect(loginCitizen("halima.warsame@example.so", "NewPassword123!").ok).toBe(true);
  });

  it("finds organizations and complaint references", () => {
    expect(searchOrganizations("Banadir")[0]?.slug).toBe("banadir-telecom");
    expect(searchOrganizations("", "", "Healthcare")).toHaveLength(1);
    expect(getOrganizationBySlug("missing")).toBeUndefined();
    expect(getComplaintByReference("CMP-2026-00418")?.organizationId).toBe("ORG-001");
  });
});
