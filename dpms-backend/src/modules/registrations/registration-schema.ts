import { z } from "zod";
const text = z.string().trim().min(1).max(200);
const organizationName = text.refine(
  (v) => (v.match(/\p{L}/gu)?.length ?? 0) >= 2,
  "Organization name needs at least two letters",
);
export const personName = text.refine(
  (v) =>
    /^[\p{L}][\p{L}\p{M}\s.'’-]*$/u.test(v) &&
    (v.match(/\p{L}/gu)?.length ?? 0) >= 2,
  "Invalid person name",
);
const long = z.string().trim().min(1).max(10000);
export const registrationNumber = text.transform((v) => v.toUpperCase());
const phone = z
  .string()
  .trim()
  .max(40)
  .refine(
    (v) =>
      /^\+?[\d\s().-]+$/.test(v) &&
      v.replace(/\D/g, "").length >= 7 &&
      v.replace(/\D/g, "").length <= 15,
    "Invalid phone",
  );
const date = z.iso.date();
export const formFields = z
  .object({
    organizationName,
    tradingName: text.optional(),
    organizationType: text,
    sector: text,
    registrationNumber,
    licenseNumber: text,
    licenseIssuedAt: date,
    licenseExpiresAt: date,
    website: z.url().max(500).optional(),
    country: text,
    region: text,
    district: text,
    city: text,
    streetAddress: z.string().trim().min(1).max(1000),
    email: z.email().transform((v) => v.toLowerCase()),
    phone,
    alternativePhone: phone.optional(),
    contactName: personName,
    contactPosition: text,
    contactEmail: z.email().transform((v) => v.toLowerCase()),
    contactPhone: phone,
    dataProtectionRole: z.enum(["CONTROLLER", "PROCESSOR", "BOTH"]),
    mainActivities: long,
    handlesPersonalInformation: z.boolean(),
    personalInformationHandling: long.optional(),
    accuracyDeclaration: z.boolean(),
    reviewAcknowledged: z.boolean(),
    furtherInformationAcknowledged: z.boolean(),
    declarantName: personName,
    declarantPosition: text,
    signature: text,
    declarationDate: date,
    documentIds: z
      .array(z.uuid())
      .max(20)
      .refine((v) => new Set(v).size === v.length, "Duplicate document"),
  })
  .strict();
export const draftSchema = formFields.partial();
export const submissionSchema = formFields.superRefine((v, ctx) => {
  for (const field of [
    "accuracyDeclaration",
    "reviewAcknowledged",
    "furtherInformationAcknowledged",
  ] as const)
    if (!v[field])
      ctx.addIssue({
        code: "custom",
        path: [field],
        message: "Acknowledgement required",
      });
  if (v.licenseExpiresAt <= v.licenseIssuedAt)
    ctx.addIssue({
      code: "custom",
      path: ["licenseExpiresAt"],
      message: "Expiry must follow issue date",
    });
  if (v.handlesPersonalInformation && !v.personalInformationHandling)
    ctx.addIssue({
      code: "custom",
      path: ["personalInformationHandling"],
      message: "Handling description required",
    });
  if (v.signature !== v.declarantName)
    ctx.addIssue({
      code: "custom",
      path: ["signature"],
      message: "Typed signature must match declarant",
    });
});
export const revision = z.number().int().min(0);
export const profileSchema = z
  .object({
    name: organizationName,
    tradingName: text.optional(),
    type: text.optional(),
    sector: text.optional(),
    registrationNumber,
    licenseNumber: text.optional(),
    licenseIssuedAt: date.optional(),
    licenseExpiresAt: date.optional(),
    email: z
      .email()
      .transform((v) => v.toLowerCase())
      .optional(),
    phone: phone.optional(),
    alternativePhone: phone.optional(),
    website: z.url().optional(),
    country: text.optional(),
    region: text.optional(),
    district: text.optional(),
    city: text.optional(),
    streetAddress: text.optional(),
    dataProtectionRole: z.enum(["CONTROLLER", "PROCESSOR", "BOTH"]).optional(),
    mainActivities: long.optional(),
    handlesPersonalInformation: z.boolean().optional(),
    personalInformationHandling: long.optional(),
  })
  .strict();
export const profilePatch = profileSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, "At least one change required");
export function profileData(value: z.infer<typeof profilePatch>) {
  const { licenseIssuedAt, licenseExpiresAt, ...rest } = value;
  return {
    ...rest,
    ...(licenseIssuedAt
      ? { licenseIssuedAt: new Date(licenseIssuedAt + "T00:00:00Z") }
      : {}),
    ...(licenseExpiresAt
      ? { licenseExpiresAt: new Date(licenseExpiresAt + "T00:00:00Z") }
      : {}),
  };
}
export function checkProfileDates(value: {
  licenseIssuedAt?: Date | string | null;
  licenseExpiresAt?: Date | string | null;
}) {
  if (
    value.licenseIssuedAt &&
    value.licenseExpiresAt &&
    new Date(value.licenseExpiresAt) <= new Date(value.licenseIssuedAt)
  )
    throw new z.ZodError([
      {
        code: "custom",
        path: ["licenseExpiresAt"],
        message: "Expiry must follow issue date",
      },
    ]);
}
export type RegistrationForm = z.infer<typeof submissionSchema>;
export function snapshotData(form: RegistrationForm) {
  const {
    documentIds,
    licenseIssuedAt,
    licenseExpiresAt,
    declarationDate,
    ...rest
  } = form;
  return {
    ...rest,
    licenseIssuedAt: new Date(licenseIssuedAt + "T00:00:00Z"),
    licenseExpiresAt: new Date(licenseExpiresAt + "T00:00:00Z"),
    declarationDate: new Date(declarationDate + "T00:00:00Z"),
  };
}
