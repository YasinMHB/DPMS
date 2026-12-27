import { z } from "zod";
import { AccessError } from "../access/access-service";
export const revision = z.number().int().min(0);
export const reason = z.string().trim().min(3).max(10000);
export const ids = z
  .array(z.uuid())
  .max(20)
  .refine((v) => new Set(v).size === v.length);
export const kindSchema = z.enum([
  "compliance",
  "breaches",
  "corrective-actions",
]);
export type RegulatoryKind = z.infer<typeof kindSchema>;
export const requestBody = z
  .object({
    expectedRevision: revision,
    subject: z.string().trim().min(3).max(250),
    body: reason,
    dueAt: z.iso.datetime().refine((v) => new Date(v) > new Date()),
  })
  .strict();
export const replyBody = z
  .object({ expectedRevision: revision, body: reason, documentIds: ids })
  .strict();
export function fail(code: string, status = 409): never {
  throw new AccessError(status, code);
}
export const checkRevision = (actual: number, expected: number) => {
  if (actual !== expected) fail("REVISION_CONFLICT");
};
