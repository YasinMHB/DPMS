import { z } from "zod";
const text = z.string().trim().min(1).max(5000);
const date = z.iso
  .date()
  .refine((v) => v <= new Date().toISOString().slice(0, 10), "Future date");
const choices = z
  .array(z.string().trim().min(1).max(120))
  .min(1)
  .max(20)
  .refine((v) => new Set(v).size === v.length);
export const complaintForm = z
  .object({
    categoryId: z.uuid(),
    categoryExplanation: text.optional(),
    organizationId: z.uuid().nullable().optional(),
    reportedOrganizationName: z.string().trim().min(2).max(250),
    reportedOrganizationContact: z.string().trim().max(500).optional(),
    complainantName: z.string().trim().min(2).max(200),
    complainantEmail: z.email().max(254),
    complainantPhone: z.string().trim().max(50).optional(),
    complainantLocation: z.string().trim().min(2).max(250),
    preferredContact: z.enum(["EMAIL", "PHONE", "SMS"]),
    onBehalfOfAnother: z.boolean(),
    representativeRelationship: text.optional(),
    incidentDate: date,
    awarenessDate: date,
    channels: choices,
    otherChannel: text.optional(),
    personalDataCategories: choices,
    otherPersonalData: text.optional(),
    incidentDescription: z.string().trim().min(20).max(10000),
    discoveredHow: text,
    ongoing: z.boolean(),
    impactTypes: choices,
    impactDescription: text,
    affectedPersonsDescription: text.optional(),
    requestedActions: choices,
    otherRequestedAction: text.optional(),
    contactedOrganization: z.boolean(),
    previousContactDetails: text.optional(),
    organizationContactResponse: text.optional(),
    additionalComments: text.optional(),
    accuracyDeclaration: z.literal(true),
    consentToProcess: z.literal(true),
    consentToShare: z.boolean(),
    declarantName: z.string().trim().min(2).max(200),
    signature: z.string().trim().min(2).max(500),
    declarationDate: date,
    documentIds: z
      .array(z.uuid())
      .max(20)
      .refine((v) => new Set(v).size === v.length),
  })
  .strict();
export const completeComplaint = complaintForm.superRefine((v, c) => {
  const need = (ok: boolean, path: string) => {
    if (!ok) c.addIssue({ code: "custom", path: [path], message: "Required" });
  };
  need(
    !v.onBehalfOfAnother || !!v.representativeRelationship,
    "representativeRelationship",
  );
  need(
    !v.contactedOrganization || !!v.previousContactDetails,
    "previousContactDetails",
  );
  need(
    v.preferredContact === "EMAIL" || !!v.complainantPhone,
    "complainantPhone",
  );
  need(v.awarenessDate >= v.incidentDate, "awarenessDate");
  need(v.declarationDate >= v.awarenessDate, "declarationDate");
  for (const [list, field] of [
    [v.channels, "otherChannel"],
    [v.personalDataCategories, "otherPersonalData"],
    [v.requestedActions, "otherRequestedAction"],
  ] as const)
    need(!list.some((x) => x.toLowerCase() === "other") || !!v[field], field);
});
export const draftPatch = complaintForm
  .extend({ accuracyDeclaration: z.boolean(), consentToProcess: z.boolean() })
  .partial();
export const revision = z.number().int().min(0);
export const reason = z.string().trim().min(3).max(5000);
export const responseInput = z
  .object({
    expectedRevision: revision,
    body: reason,
    documentIds: z
      .array(z.uuid())
      .max(20)
      .refine((v) => new Set(v).size === v.length),
  })
  .strict();
export const activeCase = (status: string) =>
  ["UNDER_REVIEW", "INVESTIGATING", "AWAITING_INFORMATION"].includes(status);
