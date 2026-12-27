import { z } from "zod";
import { ids } from "../regulatory/regulatory-schema";
const past = z.iso.datetime().refine((v) => new Date(v) <= new Date());
export const breachForm = z
  .object({
    discoveredAt: past,
    incidentAt: past.nullable().optional(),
    affectedIndividuals: z.number().int().min(0).max(2147483647).nullable(),
    summary: z.string().trim().min(20).max(10000),
    rootCause: z.string().trim().min(3).max(10000).nullable().optional(),
    dataCategories: z
      .array(z.string().trim().min(1).max(120))
      .min(1)
      .max(30)
      .refine((v) => new Set(v).size === v.length),
    mitigationActions: z.string().trim().min(3).max(10000),
    documentIds: ids,
  })
  .strict();
export const completeBreach = breachForm.superRefine((v, c) => {
  if (v.incidentAt && new Date(v.incidentAt) > new Date(v.discoveredAt))
    c.addIssue({
      code: "custom",
      path: ["incidentAt"],
      message: "Incident cannot follow discovery",
    });
});
export const breachDraft = breachForm.partial();
