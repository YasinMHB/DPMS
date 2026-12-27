import { test, expect } from "bun:test";
import {
  completeComplaint,
  draftPatch,
} from "../src/modules/complaints/complaint-schema";
const form = {
  categoryId: "d6000000-0000-4000-8000-000000000001",
  reportedOrganizationName: "Unknown organization",
  complainantName: "Example Citizen",
  complainantEmail: "citizen@dpms.example",
  complainantLocation: "Example district",
  preferredContact: "EMAIL",
  onBehalfOfAnother: false,
  incidentDate: "2026-01-01",
  awarenessDate: "2026-01-02",
  channels: ["Email"],
  personalDataCategories: ["Contact"],
  incidentDescription: "Example description long enough for validation",
  discoveredHow: "Notification",
  ongoing: false,
  impactTypes: ["Distress"],
  impactDescription: "Example impact",
  requestedActions: ["Investigation"],
  contactedOrganization: false,
  accuracyDeclaration: true,
  consentToProcess: true,
  consentToShare: false,
  declarantName: "Example Citizen",
  signature: "Example Citizen",
  declarationDate: "2026-01-03",
  documentIds: [],
};
test("complaint drafts allow partial unconfirmed declarations; submit requires complete accurate consent", () => {
  expect(
    draftPatch.safeParse({
      consentToProcess: false,
      accuracyDeclaration: false,
    }).success,
  ).toBe(true);
  expect(completeComplaint.safeParse(form).success).toBe(true);
  for (const patch of [
    { consentToProcess: false },
    { accuracyDeclaration: false },
    { complainantName: "" },
    { incidentDescription: "Too short" },
    { documentIds: ["bad"] },
    { staffNote: "Injected" },
    { assignedOfficerId: "injected" },
  ])
    expect(completeComplaint.safeParse({ ...form, ...patch }).success).toBe(
      false,
    );
});
test("complaint conditional fields, dates and unique evidence are enforced", () => {
  for (const patch of [
    { onBehalfOfAnother: true },
    { contactedOrganization: true },
    { preferredContact: "SMS" },
    { channels: ["Other"] },
    { personalDataCategories: ["Other"] },
    { requestedActions: ["Other"] },
    { awarenessDate: "2025-01-01" },
    { declarationDate: "2025-01-01" },
    { incidentDate: "9999-01-01" },
    { documentIds: [form.categoryId, form.categoryId] },
  ])
    expect(completeComplaint.safeParse({ ...form, ...patch }).success).toBe(
      false,
    );
  expect(
    completeComplaint.safeParse({
      ...form,
      onBehalfOfAnother: true,
      representativeRelationship: "Parent",
      contactedOrganization: true,
      previousContactDetails: "Contacted helpdesk",
      preferredContact: "SMS",
      complainantPhone: "123",
    }).success,
  ).toBe(true);
});
