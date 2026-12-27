import { test, expect } from "bun:test";
import { randomUUID } from "node:crypto";
import {
  definition,
  validateAnswers,
  type AnswerQuestion,
} from "../src/modules/compliance/compliance-schema";
import {
  completeBreach,
  breachDraft,
} from "../src/modules/breaches/breach-schema";
const question = (
  type: AnswerQuestion["type"],
  extra: Partial<AnswerQuestion> = {},
): AnswerQuestion => ({
  id: randomUUID(),
  type,
  required: true,
  evidenceRequired: false,
  format: null,
  questionOption_question: [{ value: "a" }, { value: "b" }],
  ...extra,
});
test("all seven compliance answer types validate server-side and preserve false/exact decimal strings", () => {
  for (const [type, value] of [
    ["YES_NO", { booleanValue: false }],
    ["SINGLE_CHOICE", { selectedValues: ["a"] }],
    ["MULTIPLE_CHOICE", { selectedValues: ["a", "b"] }],
    ["SHORT_TEXT", { textValue: "Privacy lead" }],
    ["NUMBER", { numberValue: "9007199254740993.0001" }],
    ["LONG_TEXT", { textValue: "Detailed response" }],
    ["FILE", { documentIds: [randomUUID()] }],
  ] as const) {
    const q = question(type);
    expect(
      validateAnswers([q], [{ questionId: q.id, ...value }], true),
    ).toHaveLength(1);
  }
  const q = question("YES_NO");
  expect(
    validateAnswers([q], [{ questionId: q.id, booleanValue: false }], true)[0]
      .booleanValue,
  ).toBe(false);
});
test("answers reject wrong types, unknown choices/questions, missing evidence and imprecise numeric input", () => {
  const q = question("NUMBER");
  for (const numberValue of [
    1.1,
    "NaN",
    "1e4",
    "1.00001",
    "10000000000000000",
    "01",
  ])
    expect(() =>
      validateAnswers([q], [{ questionId: q.id, numberValue }], true),
    ).toThrow();
  const select = question("SINGLE_CHOICE");
  for (const selectedValues of [["unknown"], ["a", "b"], ["a", "a"]])
    expect(() =>
      validateAnswers(
        [select],
        [{ questionId: select.id, selectedValues }],
        true,
      ),
    ).toThrow();
  expect(() =>
    validateAnswers(
      [q],
      [{ questionId: randomUUID(), numberValue: "1" }],
      true,
    ),
  ).toThrow("QUESTION_VERSION_MISMATCH");
  expect(() => validateAnswers([q], [], true)).toThrow(
    "REQUIRED_ANSWERS_MISSING",
  );
  expect(validateAnswers([q], [], false)).toEqual([]);
  const proof = question("SHORT_TEXT", { evidenceRequired: true });
  expect(() =>
    validateAnswers(
      [proof],
      [{ questionId: proof.id, textValue: "Lead" }],
      true,
    ),
  ).toThrow("ANSWER_EVIDENCE_REQUIRED");
  const date = question("SHORT_TEXT", { format: "DATE" });
  expect(() =>
    validateAnswers(
      [date],
      [{ questionId: date.id, textValue: "2026-02-29" }],
      true,
    ),
  ).toThrow("INVALID_DATE_ANSWER");
  expect(
    validateAnswers(
      [date],
      [{ questionId: date.id, textValue: "2026-02-28" }],
      true,
    ),
  ).toHaveLength(1);
  expect(() =>
    validateAnswers(
      [q],
      [{ questionId: q.id, numberValue: "1", booleanValue: true }],
      true,
    ),
  ).toThrow("ANSWER_TYPE_MISMATCH");
});
test("questionnaire definitions enforce choice options, dates, unique codes and no client authority fields", () => {
  const base = {
    title: "Example definition",
    questions: [
      {
        code: "Q1",
        text: "Describe controls",
        type: "SHORT_TEXT",
        required: true,
      },
    ],
  };
  expect(definition.safeParse(base).success).toBe(true);
  for (const questions of [
    [{ ...base.questions[0], type: "DATE" }],
    [{ ...base.questions[0], type: "NUMBER", format: "DATE" }],
    [{ ...base.questions[0], type: "SINGLE_CHOICE", options: [] }],
    [{ ...base.questions[0], options: [{ value: "x", label: "Unused" }] }],
    [base.questions[0], base.questions[0]],
  ])
    expect(definition.safeParse({ ...base, questions }).success).toBe(false);
  expect(
    definition.safeParse({ ...base, createdById: "injected" }).success,
  ).toBe(false);
});
test("breach draft/submission supports unknown counts and incident times but enforces chronology and strict input", () => {
  const base = {
    discoveredAt: "2026-01-02T10:00:00Z",
    incidentAt: null,
    affectedIndividuals: null,
    summary: "A fictional unauthorized access incident occurred.",
    rootCause: null,
    dataCategories: ["Contact details"],
    mitigationActions: "Access revoked",
    documentIds: [],
  };
  expect(breachDraft.safeParse({ summary: base.summary }).success).toBe(true);
  expect(completeBreach.safeParse(base).success).toBe(true);
  for (const patch of [
    { incidentAt: "2026-01-03T10:00:00Z" },
    { discoveredAt: "9999-01-01T00:00:00Z" },
    { affectedIndividuals: -1 },
    { assignedReviewerId: "injected" },
    { dataCategories: ["Contact details", "Contact details"] },
  ])
    expect(completeBreach.safeParse({ ...base, ...patch }).success).toBe(false);
});
