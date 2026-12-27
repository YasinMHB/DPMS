import { z } from "zod";
import { fail, ids, revision } from "../regulatory/regulatory-schema";
export const questionTypes = [
  "YES_NO",
  "SINGLE_CHOICE",
  "MULTIPLE_CHOICE",
  "SHORT_TEXT",
  "NUMBER",
  "LONG_TEXT",
  "FILE",
] as const;
const option = z
  .object({
    value: z.string().trim().min(1).max(100),
    label: z.string().trim().min(1).max(500),
  })
  .strict();
export const definitionQuestion = z
  .object({
    code: z.string().regex(/^[A-Z][A-Z0-9_]{0,49}$/),
    text: z.string().trim().min(3).max(3000),
    type: z.enum(questionTypes),
    required: z.boolean(),
    evidenceRequired: z.boolean().default(false),
    helpText: z.string().trim().max(3000).nullable().optional(),
    format: z.literal("DATE").nullable().optional(),
    options: z.array(option).max(50).default([]),
  })
  .strict()
  .superRefine((v, c) => {
    const choice = v.type === "SINGLE_CHOICE" || v.type === "MULTIPLE_CHOICE";
    if ((choice && v.options.length < 2) || (!choice && v.options.length > 0))
      c.addIssue({
        code: "custom",
        path: ["options"],
        message: "Invalid options for type",
      });
    if (new Set(v.options.map((o) => o.value)).size !== v.options.length)
      c.addIssue({
        code: "custom",
        path: ["options"],
        message: "Duplicate option",
      });
    if (v.format && v.type !== "SHORT_TEXT")
      c.addIssue({
        code: "custom",
        path: ["format"],
        message: "Date requires short text",
      });
  });
export const definition = z
  .object({
    title: z.string().trim().min(3).max(250),
    description: z.string().trim().max(5000).nullable().optional(),
    dueAt: z.iso.datetime().nullable().optional(),
    questions: z
      .array(definitionQuestion)
      .max(100)
      .refine((v) => new Set(v.map((q) => q.code)).size === v.length),
  })
  .strict();
export const answer = z
  .object({
    questionId: z.uuid(),
    textValue: z.string().trim().min(1).max(10000).optional(),
    numberValue: z
      .string()
      .regex(/^-?(?:0|[1-9][0-9]{0,15})(?:\.[0-9]{1,4})?$/)
      .optional(),
    booleanValue: z.boolean().optional(),
    selectedValues: z
      .array(z.string().min(1).max(100))
      .max(50)
      .refine((v) => new Set(v).size === v.length)
      .optional(),
    documentIds: ids.default([]),
  })
  .strict();
export type Answer = z.infer<typeof answer>;
export const answers = z
  .array(answer)
  .max(100)
  .refine((v) => new Set(v.map((a) => a.questionId)).size === v.length);
export const saveAnswers = z
  .object({ expectedRevision: revision, answers })
  .strict();
export type AnswerQuestion = {
  id: string;
  type: (typeof questionTypes)[number];
  required: boolean;
  evidenceRequired: boolean;
  format: string | null;
  questionOption_question: Array<{ value: string }>;
};
export function validateAnswers(
  questions: AnswerQuestion[],
  input: unknown,
  complete: boolean,
) {
  const parsed = answers.parse(input),
    byId = new Map(questions.map((q) => [q.id, q]));
  for (const a of parsed) {
    const q = byId.get(a.questionId);
    if (!q) fail("QUESTION_VERSION_MISMATCH", 400);
    const scalar = [
      a.textValue !== undefined,
      a.numberValue !== undefined,
      a.booleanValue !== undefined,
      (a.selectedValues?.length ?? 0) > 0,
    ].filter(Boolean).length;
    const ok =
      q.type === "YES_NO"
        ? a.booleanValue !== undefined && scalar === 1
        : q.type === "NUMBER"
          ? a.numberValue !== undefined && scalar === 1
          : q.type === "SHORT_TEXT" || q.type === "LONG_TEXT"
            ? a.textValue !== undefined && scalar === 1
            : q.type === "FILE"
              ? scalar === 0 && a.documentIds.length > 0
              : scalar === 1 &&
                !!a.selectedValues?.length &&
                a.selectedValues.every((v) =>
                  q.questionOption_question.some((o) => o.value === v),
                ) &&
                (q.type !== "SINGLE_CHOICE" || a.selectedValues.length === 1);
    if (!ok) fail("ANSWER_TYPE_MISMATCH", 400);
    if (q.type === "SHORT_TEXT" && a.textValue!.length > 500)
      fail("ANSWER_TOO_LONG", 400);
    if (q.format === "DATE" && !z.iso.date().safeParse(a.textValue).success)
      fail("INVALID_DATE_ANSWER", 400);
    if (complete && q.evidenceRequired && !a.documentIds.length)
      fail("ANSWER_EVIDENCE_REQUIRED", 400);
  }
  if (
    complete &&
    questions.some(
      (q) => q.required && !parsed.some((a) => a.questionId === q.id),
    )
  )
    fail("REQUIRED_ANSWERS_MISSING", 400);
  return parsed;
}
