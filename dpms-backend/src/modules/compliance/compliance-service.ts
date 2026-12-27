import { z } from "zod";
import {
  Prisma,
  type PrismaClient,
  type ComplianceSubmission,
  type CorrectiveAction,
} from "../../generated/prisma/client";
import {
  requireGlobalPermission,
  type Principal,
} from "../access/access-service";
import {
  transaction,
  organizationGuard,
  audit,
  pageQuery,
} from "../../lib/workflows";
import { nextReference } from "../../lib/references";
import type { DocumentRuntime } from "../documents/document-service";
import { RegulatoryService } from "../regulatory/regulatory-service";
import {
  revision,
  reason,
  ids,
  fail,
  checkRevision,
} from "../regulatory/regulatory-schema";
import {
  definition,
  saveAnswers,
  validateAnswers,
  answers,
  type Answer,
} from "./compliance-schema";
const definitionInclude = {
  question_version: {
    include: {
      questionOption_question: { orderBy: { position: "asc" as const } },
    },
    orderBy: { position: "asc" as const },
  },
};
const card = (s: ComplianceSubmission) => ({
  id: s.id,
  reference: s.reference,
  organizationId: s.organizationId,
  versionId: s.versionId,
  period: s.period,
  attempt: s.attempt,
  previousId: s.previousId,
  status: s.status,
  revision: s.revision,
  dueAt: s.dueAt,
  submittedAt: s.submittedAt,
  createdAt: s.createdAt,
});
const actionCard = (c: CorrectiveAction) => ({
  id: c.id,
  reference: c.reference,
  organizationId: c.organizationId,
  reviewId: c.reviewId,
  title: c.title,
  description: c.description,
  status: c.status,
  revision: c.revision,
  dueAt: c.dueAt,
  assignedToId: c.assignedToId,
  completedAt: c.completedAt,
  verifiedAt: c.verifiedAt,
  overdue: !["VERIFIED", "CLOSED"].includes(c.status) && c.dueAt < new Date(),
});
export class ComplianceService {
  reg: RegulatoryService;
  constructor(
    private db: PrismaClient,
    runtime: () => DocumentRuntime,
  ) {
    this.reg = new RegulatoryService(db, runtime);
  }
  builder(a: Principal) {
    requireGlobalPermission(a, "compliance.review");
  }
  async createQuestionnaire(a: Principal, input: unknown) {
    this.builder(a);
    const v = z
      .object({
        code: z.string().regex(/^[A-Z][A-Z0-9_-]{1,49}$/),
        title: z.string().trim().min(3).max(250),
        description: z.string().trim().max(5000).optional(),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const q = await tx.questionnaire.create({ data: v });
      const version = await tx.questionnaireVersion.create({
        data: {
          questionnaireId: q.id,
          createdById: a.user.id,
          title: v.title,
          description: v.description,
          version: 1,
        },
      });
      await audit(tx, a, "questionnaire.created", "Questionnaire", q.id);
      return { id: q.id, versionId: version.id, revision: version.revision };
    });
  }
  async questionnaires(a: Principal, query: Record<string, unknown>) {
    this.builder(a);
    return this.db.questionnaire.findMany({
      orderBy: { createdAt: "desc" },
      ...pageQuery(query),
      include: {
        questionnaireVersion_questionnaire: {
          select: {
            id: true,
            version: true,
            status: true,
            title: true,
            revision: true,
            publishedAt: true,
            dueAt: true,
          },
          orderBy: { version: "desc" },
        },
      },
    });
  }
  async version(a: Principal, id: string) {
    this.builder(a);
    const v = await this.db.questionnaireVersion.findUnique({
      where: { id },
      include: definitionInclude,
    });
    if (!v) fail("NOT_FOUND", 404);
    return v;
  }
  async newVersion(a: Principal, id: string, input: unknown) {
    this.builder(a);
    const v = z
      .object({ cloneFromId: z.uuid().optional() })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const q = await tx.questionnaire.findUnique({ where: { id } });
      if (!q) fail("NOT_FOUND", 404);
      const last = await tx.questionnaireVersion.aggregate({
        where: { questionnaireId: id },
        _max: { version: true },
      });
      const parent = v.cloneFromId
        ? await tx.questionnaireVersion.findFirst({
            where: { id: v.cloneFromId, questionnaireId: id },
            include: definitionInclude,
          })
        : null;
      if (v.cloneFromId && !parent) fail("CLONE_VERSION_NOT_FOUND", 400);
      const current = await tx.questionnaireVersion.create({
        data: {
          questionnaireId: id,
          version: (last._max.version ?? 0) + 1,
          createdById: a.user.id,
          title: parent?.title ?? q.title,
          description: parent?.description ?? q.description,
          dueAt: parent?.dueAt,
        },
      });
      if (parent)
        for (const source of parent.question_version) {
          const question = await tx.question.create({
            data: {
              versionId: current.id,
              code: source.code,
              text: source.text,
              type: source.type,
              required: source.required,
              evidenceRequired: source.evidenceRequired,
              helpText: source.helpText,
              format: source.format,
              position: source.position,
            },
          });
          if (source.questionOption_question.length)
            await tx.questionOption.createMany({
              data: source.questionOption_question.map((o) => ({
                questionId: question.id,
                value: o.value,
                label: o.label,
                position: o.position,
              })),
            });
        }
      await audit(
        tx,
        a,
        "questionnaire.version_created",
        "QuestionnaireVersion",
        current.id,
      );
      return current;
    });
  }
  async saveVersion(a: Principal, id: string, input: unknown) {
    this.builder(a);
    const v = definition.extend({ expectedRevision: revision }).parse(input);
    return transaction(this.db, async (tx) => {
      const current = await tx.questionnaireVersion.findUnique({
        where: { id },
      });
      if (!current) fail("NOT_FOUND", 404);
      checkRevision(current.revision, v.expectedRevision);
      if (current.status !== "DRAFT") fail("VERSION_NOT_EDITABLE");
      await tx.questionOption.deleteMany({
        where: { question: { versionId: id } },
      });
      await tx.question.deleteMany({ where: { versionId: id } });
      for (const [i, source] of v.questions.entries()) {
        const { options, ...data } = source;
        const q = await tx.question.create({
          data: { ...data, versionId: id, position: i + 1 },
        });
        if (options.length)
          await tx.questionOption.createMany({
            data: options.map((o, n) => ({
              ...o,
              questionId: q.id,
              position: n + 1,
            })),
          });
      }
      const next = await tx.questionnaireVersion.update({
        where: { id, revision: current.revision },
        data: {
          title: v.title,
          description: v.description ?? null,
          dueAt: v.dueAt ? new Date(v.dueAt) : null,
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        "questionnaire.draft_saved",
        "QuestionnaireVersion",
        id,
      );
      return next;
    });
  }
  async publish(a: Principal, id: string, input: unknown, archive = false) {
    this.builder(a);
    const v = z.object({ expectedRevision: revision }).strict().parse(input);
    return transaction(this.db, async (tx) => {
      const current = await tx.questionnaireVersion.findUnique({
        where: { id },
        include: definitionInclude,
      });
      if (!current) fail("NOT_FOUND", 404);
      checkRevision(current.revision, v.expectedRevision);
      if (current.status !== (archive ? "PUBLISHED" : "DRAFT"))
        fail("INVALID_PUBLICATION_STATE");
      if (!archive) {
        if (!current.question_version.length) fail("EMPTY_QUESTIONNAIRE", 400);
        definition.parse({
          title: current.title,
          description: current.description,
          dueAt: current.dueAt?.toISOString(),
          questions: current.question_version.map((q) => ({
            code: q.code,
            text: q.text,
            type: q.type,
            required: q.required,
            evidenceRequired: q.evidenceRequired,
            helpText: q.helpText,
            format: q.format,
            options: q.questionOption_question.map((o) => ({
              value: o.value,
              label: o.label,
            })),
          })),
        });
      }
      const next = await tx.questionnaireVersion.update({
        where: { id, revision: current.revision },
        data: {
          status: archive ? "ARCHIVED" : "PUBLISHED",
          ...(!archive ? { publishedAt: new Date() } : {}),
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        archive ? "questionnaire.archived" : "questionnaire.published",
        "QuestionnaireVersion",
        id,
      );
      return next;
    });
  }
  async published(
    a: Principal,
    organizationId: string,
    query: Record<string, unknown>,
  ) {
    await organizationGuard(this.db, a, organizationId, "compliance.submit");
    return this.db.questionnaireVersion.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        questionnaireId: true,
        version: true,
        title: true,
        description: true,
        dueAt: true,
        publishedAt: true,
        question_version: {
          select: {
            id: true,
            code: true,
            position: true,
            text: true,
            type: true,
            required: true,
            evidenceRequired: true,
            helpText: true,
            format: true,
            questionOption_question: {
              select: { value: true, label: true, position: true },
              orderBy: { position: "asc" },
            },
          },
          orderBy: { position: "asc" },
        },
      },
      orderBy: { publishedAt: "desc" },
      ...pageQuery(query),
    });
  }
  async create(a: Principal, organizationId: string, input: unknown) {
    const v = z
      .object({ versionId: z.uuid(), period: z.string().trim().min(1).max(80) })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      await organizationGuard(tx, a, organizationId, "compliance.submit");
      const version = await tx.questionnaireVersion.findUnique({
        where: { id: v.versionId },
      });
      if (!version || version.status !== "PUBLISHED")
        fail("QUESTIONNAIRE_NOT_PUBLISHED", 400);
      if (
        await tx.complianceSubmission.count({
          where: { organizationId, versionId: v.versionId, period: v.period },
        })
      )
        fail("USE_EXISTING_ATTEMPT");
      const s = await tx.complianceSubmission.create({
        data: {
          organizationId,
          versionId: v.versionId,
          period: v.period,
          submittedById: a.user.id,
          dueAt: version.dueAt,
          reference: await nextReference(tx, "CMP"),
        },
      });
      await tx.complianceStatusHistory.create({
        data: {
          submissionId: s.id,
          actorId: a.user.id,
          toStatus: "DRAFT",
          reason: "compliance.created",
        },
      });
      await audit(
        tx,
        a,
        "compliance.created",
        "ComplianceSubmission",
        s.id,
        organizationId,
      );
      return card(s);
    });
  }
  async save(a: Principal, id: string, input: unknown) {
    const v = saveAnswers.parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "compliance", id);
      await this.reg.organization(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (c.status !== "DRAFT") fail("SUBMISSION_NOT_EDITABLE");
      const s = await tx.complianceSubmission.findUniqueOrThrow({
        where: { id },
        include: { version: { include: definitionInclude } },
      });
      validateAnswers(s.version.question_version, v.answers, false);
      const documents = v.answers.flatMap((a) => a.documentIds);
      if (new Set(documents).size !== documents.length)
        fail("DUPLICATE_ANSWER_EVIDENCE", 400);
      if (documents.length)
        await this.reg.evidence(tx, c, documents, "COMPLIANCE_EVIDENCE");
      const next = await tx.complianceSubmission.update({
        where: { id, revision: c.revision },
        data: {
          draft: { answers: v.answers } as Prisma.InputJsonObject,
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        "compliance.draft_saved",
        "ComplianceSubmission",
        id,
        c.organizationId,
      );
      return card(next);
    });
  }
  async submit(a: Principal, id: string, input: unknown) {
    const v = z.object({ expectedRevision: revision }).strict().parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "compliance", id);
      await this.reg.organization(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (c.status !== "DRAFT") fail("SUBMISSION_NOT_EDITABLE");
      const s = await tx.complianceSubmission.findUniqueOrThrow({
        where: { id },
        include: { version: { include: definitionInclude } },
      });
      const data = validateAnswers(
        s.version.question_version,
        (s.draft as { answers?: unknown }).answers ?? [],
        true,
      );
      for (const answer of data) {
        await this.reg.evidence(
          tx,
          c,
          answer.documentIds,
          "COMPLIANCE_EVIDENCE",
        );
        const row = await tx.questionResponse.create({
          data: {
            submissionId: id,
            versionId: s.versionId,
            questionId: answer.questionId,
            textValue: answer.textValue,
            booleanValue: answer.booleanValue,
            numberValue: answer.numberValue,
            selectedValues: answer.selectedValues ?? [],
          },
        });
        if (answer.documentIds.length)
          await tx.documentAttachment.createMany({
            data: answer.documentIds.map((documentId) => ({
              documentId,
              questionResponseId: row.id,
            })),
          });
      }
      const next = await tx.complianceSubmission.update({
        where: { id, revision: c.revision },
        data: {
          submittedById: a.user.id,
          submittedAt: new Date(),
          status: "SUBMITTED",
          revision: { increment: 1 },
        },
      });
      await tx.complianceStatusHistory.create({
        data: {
          submissionId: id,
          actorId: a.user.id,
          fromStatus: "DRAFT",
          toStatus: "SUBMITTED",
          reason: "compliance.submitted",
        },
      });
      await audit(
        tx,
        a,
        "compliance.submitted",
        "ComplianceSubmission",
        id,
        c.organizationId,
      );
      await this.reg.notify(tx, c, "Compliance submission received");
      return card(next);
    });
  }
  async revise(a: Principal, id: string, input: unknown) {
    const v = z.object({ expectedRevision: revision }).strict().parse(input);
    return transaction(this.db, async (tx) => {
      const old = await tx.complianceSubmission.findUnique({ where: { id } });
      if (!old) fail("NOT_FOUND", 404);
      await organizationGuard(tx, a, old.organizationId, "compliance.submit");
      checkRevision(old.revision, v.expectedRevision);
      if (old.status !== "CHANGES_REQUIRED") fail("REVISION_NOT_ALLOWED");
      const source = answers.parse(
        (old.draft as { answers?: unknown }).answers ?? [],
      );
      const fileQuestions = await tx.question.findMany({
        where: { versionId: old.versionId, type: "FILE" },
        select: { id: true },
      });
      const copied = source
        .filter((x) => !fileQuestions.some((q) => q.id === x.questionId))
        .map((a) => ({ ...a, documentIds: [] }));
      const s = await tx.complianceSubmission.create({
        data: {
          organizationId: old.organizationId,
          versionId: old.versionId,
          period: old.period,
          attempt: old.attempt + 1,
          previousId: id,
          submittedById: a.user.id,
          reference: await nextReference(tx, "CMP"),
          dueAt: old.dueAt,
          draft: { answers: copied } as Prisma.InputJsonObject,
        },
      });
      await tx.complianceStatusHistory.create({
        data: {
          submissionId: s.id,
          actorId: a.user.id,
          toStatus: "DRAFT",
          reason: "compliance.revision_created",
        },
      });
      await audit(
        tx,
        a,
        "compliance.revision_created",
        "ComplianceSubmission",
        s.id,
        s.organizationId,
        { previousId: id },
      );
      return card(s);
    });
  }
  async assign(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        reviewerId: z.string().min(1).max(200),
        reason,
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "compliance", id);
      await this.reg.staff(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (!["SUBMITTED", "UNDER_REVIEW"].includes(c.status))
        fail("ASSIGNMENT_NOT_ALLOWED");
      await this.reg.reviewer(
        tx,
        a,
        c.organizationId,
        v.reviewerId,
        "compliance.review",
      );
      const next = await tx.complianceSubmission.update({
        where: { id, revision: c.revision },
        data: {
          reviewerId: v.reviewerId,
          status: "UNDER_REVIEW",
          revision: { increment: 1 },
        },
      });
      if (c.status !== "UNDER_REVIEW")
        await tx.complianceStatusHistory.create({
          data: {
            submissionId: id,
            actorId: a.user.id,
            fromStatus: "SUBMITTED",
            toStatus: "UNDER_REVIEW",
            reason: "compliance.assigned",
          },
        });
      await audit(
        tx,
        a,
        "compliance.assigned",
        "ComplianceSubmission",
        id,
        c.organizationId,
        { reviewerId: v.reviewerId, reason: v.reason },
      );
      return card(next);
    });
  }
  async review(a: Principal, id: string, input: unknown, assessment = false) {
    const v = z
      .object({
        expectedRevision: revision,
        decision: z.enum(["APPROVED", "CHANGES_REQUIRED"]).optional(),
        findings: reason,
        score: z
          .string()
          .regex(/^(?:100(?:\.0{1,2})?|(?:[0-9]|[1-9][0-9])(?:\.[0-9]{1,2})?)$/)
          .optional(),
        acknowledgeUnscanned: z.boolean().default(false),
      })
      .strict()
      .parse(input);
    if ((assessment && v.decision) || (!assessment && !v.decision))
      fail("INVALID_REVIEW_DECISION", 400);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "compliance", id);
      await this.reg.staff(tx, a, c, true);
      checkRevision(c.revision, v.expectedRevision);
      if (c.status !== "UNDER_REVIEW") fail("REVIEW_NOT_OPEN");
      if (await this.reg.pending(tx, c)) fail("INFORMATION_REQUESTS_PENDING");
      await this.reg.attached(tx, c, v.acknowledgeUnscanned);
      const current = await tx.complianceSubmission.findUniqueOrThrow({
        where: { id },
      });
      if (
        v.decision === "APPROVED" &&
        (await tx.correctiveAction.count({
          where: {
            review: {
              submission: {
                organizationId: c.organizationId,
                versionId: current.versionId,
                period: current.period,
              },
            },
            status: { notIn: ["VERIFIED", "CLOSED"] },
          },
        }))
      )
        fail("CORRECTIVE_ACTIONS_PENDING");
      const prior = await tx.complianceReview.aggregate({
        where: { submissionId: id },
        _max: { version: true },
      });
      const decision = assessment ? "UNDER_REVIEW" : v.decision!;
      const r = await tx.complianceReview.create({
        data: {
          submissionId: id,
          reviewerId: a.user.id,
          version: (prior._max.version ?? 0) + 1,
          decision,
          findings: v.findings,
          score: v.score,
          reviewedAt: new Date(),
        },
      });
      const next = await tx.complianceSubmission.update({
        where: { id, revision: c.revision },
        data: { status: decision, revision: { increment: 1 } },
      });
      if (!assessment)
        await tx.complianceStatusHistory.create({
          data: {
            submissionId: id,
            actorId: a.user.id,
            fromStatus: "UNDER_REVIEW",
            toStatus: decision,
            reason: "compliance.reviewed",
          },
        });
      await audit(
        tx,
        a,
        assessment ? "compliance.assessed" : "compliance.reviewed",
        "ComplianceSubmission",
        id,
        c.organizationId,
        { reviewId: r.id, decision },
      );
      if (!assessment)
        await this.reg.notify(tx, c, "Compliance review available");
      return { ...card(next), reviewId: r.id };
    });
  }
  async list(
    a: Principal,
    query: Record<string, unknown>,
    organizationId?: string,
  ) {
    let where: Prisma.ComplianceSubmissionWhereInput;
    if (organizationId) {
      await organizationGuard(this.db, a, organizationId, "compliance.submit");
      where = { organizationId };
    } else {
      this.builder(a);
      const memberships = await this.db.organizationMembership.findMany({
        where: { userId: a.user.id },
        select: { organizationId: true },
      });
      where = {
        organizationId: { notIn: memberships.map((x) => x.organizationId) },
        status: { not: "DRAFT" },
      };
    }
    if (query.status !== undefined) {
      const status = z
        .enum([
          "DRAFT",
          "SUBMITTED",
          "UNDER_REVIEW",
          "CHANGES_REQUIRED",
          "APPROVED",
        ])
        .parse(query.status);
      if (!organizationId && status === "DRAFT")
        fail("INVALID_STATUS_FILTER", 400);
      where.status = status;
    }
    return (
      await this.db.complianceSubmission.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        ...pageQuery(query),
      })
    ).map(card);
  }
  async get(a: Principal, id: string) {
    const c = await this.reg.scope(this.db, "compliance", id),
      view = await this.reg.read(this.db, a, c);
    const s = await this.db.complianceSubmission.findUniqueOrThrow({
      where: { id },
      include: {
        version: { include: definitionInclude },
        questionResponse_submission: {
          include: {
            documentAttachment_questionResponse: {
              select: { documentId: true },
            },
          },
        },
        complianceReview_submission: {
          select: {
            id: true,
            version: true,
            decision: true,
            findings: true,
            score: true,
            reviewedAt: true,
          },
          orderBy: { version: "asc" },
        },
        complianceStatusHistory_submission: {
          select: { toStatus: true, createdAt: true },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    const version = s.version;
    return {
      ...card(s),
      ...(view === "STAFF" ? { reviewerId: s.reviewerId } : {}),
      draft: s.status === "DRAFT" ? s.draft : undefined,
      questionnaire: {
        id: version.id,
        title: version.title,
        description: version.description,
        version: version.version,
        status: version.status,
        questions: version.question_version.map((q) => ({
          id: q.id,
          code: q.code,
          text: q.text,
          type: q.type,
          required: q.required,
          evidenceRequired: q.evidenceRequired,
          format: q.format,
          helpText: q.helpText,
          options: q.questionOption_question.map((o) => ({
            value: o.value,
            label: o.label,
          })),
        })),
      },
      answers: s.questionResponse_submission.map((r) => ({
        id: r.id,
        questionId: r.questionId,
        textValue: r.textValue,
        numberValue: r.numberValue?.toString() ?? null,
        booleanValue: r.booleanValue,
        selectedValues: r.selectedValues,
        documentIds: r.documentAttachment_questionResponse.map(
          (x) => x.documentId,
        ),
      })),
      reviews: s.complianceReview_submission.map((r) => ({
        ...r,
        score: r.score?.toString() ?? null,
      })),
      history: s.complianceStatusHistory_submission,
      requests: await this.reg.requests(this.db, c),
    };
  }
  async createAction(a: Principal, reviewId: string, input: unknown) {
    const v = z
      .object({
        title: z.string().trim().min(3).max(250),
        description: reason,
        dueAt: z.iso.datetime().refine((v) => new Date(v) > new Date()),
        assignedToId: z.string().min(1).max(200).optional(),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const review = await tx.complianceReview.findUnique({
        where: { id: reviewId },
        include: { submission: true },
      });
      if (!review) fail("NOT_FOUND", 404);
      const c = await this.reg.scope(tx, "compliance", review.submissionId);
      await this.reg.staff(tx, a, c, true);
      if (!["UNDER_REVIEW", "CHANGES_REQUIRED"].includes(review.decision))
        fail("ACTION_REQUIRES_FINDING");
      if (
        await tx.complianceSubmission.count({
          where: {
            organizationId: c.organizationId,
            versionId: review.submission.versionId,
            period: review.submission.period,
            status: "APPROVED",
          },
        })
      )
        fail("COHORT_ALREADY_APPROVED");
      if (v.assignedToId) {
        const m = await tx.organizationMembership.findFirst({
          where: {
            organizationId: c.organizationId,
            userId: v.assignedToId,
            status: "ACTIVE",
            user: { status: "ACTIVE", deletedAt: null },
            role: {
              scope: "ORGANIZATION",
              rolePermission_role: {
                some: { permission: { code: "compliance.submit" } },
              },
            },
          },
        });
        if (!m) fail("ASSIGNEE_UNAVAILABLE", 400);
      }
      const action = await tx.correctiveAction.create({
        data: {
          reference: await nextReference(tx, "ACT"),
          organizationId: c.organizationId,
          reviewId,
          title: v.title,
          description: v.description,
          dueAt: new Date(v.dueAt),
          assignedToId: v.assignedToId,
          createdById: a.user.id,
          reviewerId: a.user.id,
        },
      });
      await tx.correctiveActionEvent.create({
        data: {
          actionId: action.id,
          actorId: a.user.id,
          toStatus: "OPEN",
          reason: v.description,
        },
      });
      await audit(
        tx,
        a,
        "corrective.created",
        "CorrectiveAction",
        action.id,
        c.organizationId,
      );
      await this.reg.notify(
        tx,
        { ...c, kind: "corrective-actions", id: action.id },
        "Corrective action assigned",
      );
      return actionCard(action);
    });
  }
  async actionGet(a: Principal, id: string) {
    const c = await this.reg.scope(this.db, "corrective-actions", id),
      view = await this.reg.read(this.db, a, c);
    const action = await this.db.correctiveAction.findUniqueOrThrow({
      where: { id },
      include: {
        correctiveActionEvent_action: {
          select: {
            id: true,
            revision: true,
            fromStatus: true,
            toStatus: true,
            reason: true,
            createdAt: true,
            actorId: view === "STAFF",
            documentAttachment_correctiveActionEvent: {
              select: { documentId: true },
            },
          },
          orderBy: { revision: "asc" },
        },
      },
    });
    return {
      ...actionCard(action),
      ...(view === "STAFF" ? { reviewerId: c.reviewerId } : {}),
      history: action.correctiveActionEvent_action,
    };
  }
  async actions(
    a: Principal,
    query: Record<string, unknown>,
    organizationId?: string,
  ) {
    let where: Prisma.CorrectiveActionWhereInput;
    if (organizationId) {
      await organizationGuard(this.db, a, organizationId, "compliance.submit");
      where = { organizationId };
    } else {
      this.builder(a);
      const m = await this.db.organizationMembership.findMany({
        where: { userId: a.user.id },
        select: { organizationId: true },
      });
      where = { organizationId: { notIn: m.map((x) => x.organizationId) } };
    }
    if (query.status !== undefined)
      where.status = z
        .enum([
          "OPEN",
          "IN_PROGRESS",
          "EVIDENCE_SUBMITTED",
          "VERIFIED",
          "CLOSED",
        ])
        .parse(query.status);
    return (
      await this.db.correctiveAction.findMany({
        where,
        orderBy: [{ dueAt: "asc" }, { id: "asc" }],
        ...pageQuery(query),
      })
    ).map(actionCard);
  }
  async actionAssign(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        reviewerId: z.string().min(1).max(200),
        reason,
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "corrective-actions", id);
      await this.reg.staff(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (c.status === "CLOSED") fail("ACTION_CLOSED");
      await this.reg.reviewer(
        tx,
        a,
        c.organizationId,
        v.reviewerId,
        "compliance.review",
      );
      const next = await tx.correctiveAction.update({
        where: { id, revision: c.revision },
        data: { reviewerId: v.reviewerId, revision: { increment: 1 } },
      });
      await tx.correctiveActionEvent.create({
        data: {
          actionId: id,
          actorId: a.user.id,
          revision: next.revision,
          fromStatus: next.status,
          toStatus: next.status,
          reason: v.reason,
        },
      });
      await audit(
        tx,
        a,
        "corrective.reassigned",
        "CorrectiveAction",
        id,
        c.organizationId,
        { reviewerId: v.reviewerId },
      );
      return actionCard(next);
    });
  }
  async progress(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        action: z.enum(["START", "SUBMIT_EVIDENCE"]),
        reason,
        documentIds: ids,
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "corrective-actions", id);
      await this.reg.organization(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (!["OPEN", "IN_PROGRESS"].includes(c.status))
        fail("ACTION_NOT_EDITABLE");
      if (v.action === "START" && (c.status !== "OPEN" || v.documentIds.length))
        fail("INVALID_START");
      if (v.action === "SUBMIT_EVIDENCE" && !v.documentIds.length)
        fail("EVIDENCE_REQUIRED", 400);
      await this.reg.evidence(
        tx,
        c,
        v.documentIds,
        "CORRECTIVE_EVIDENCE",
        a.user.id,
      );
      const status =
        v.action === "START" ? "IN_PROGRESS" : "EVIDENCE_SUBMITTED";
      const next = await tx.correctiveAction.update({
        where: { id, revision: c.revision },
        data: {
          status,
          completedAt: status === "EVIDENCE_SUBMITTED" ? new Date() : null,
          revision: { increment: 1 },
        },
      });
      const event = await tx.correctiveActionEvent.create({
        data: {
          actionId: id,
          actorId: a.user.id,
          revision: next.revision,
          fromStatus: c.status as "OPEN" | "IN_PROGRESS",
          toStatus: status,
          reason: v.reason,
        },
      });
      if (v.documentIds.length)
        await tx.documentAttachment.createMany({
          data: v.documentIds.map((documentId) => ({
            documentId,
            correctiveActionEventId: event.id,
          })),
        });
      await audit(
        tx,
        a,
        "corrective.progress",
        "CorrectiveAction",
        id,
        c.organizationId,
        { status, eventId: event.id },
      );
      return actionCard(next);
    });
  }
  async verify(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        decision: z.enum(["ACCEPT", "RETURN", "CLOSE"]),
        reason,
        acknowledgeUnscanned: z.boolean().default(false),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "corrective-actions", id);
      await this.reg.staff(tx, a, c, true);
      checkRevision(c.revision, v.expectedRevision);
      if (
        v.decision === "CLOSE"
          ? c.status !== "VERIFIED"
          : c.status !== "EVIDENCE_SUBMITTED"
      )
        fail("INVALID_ACTION_TRANSITION");
      if (v.decision !== "RETURN") {
        const latest = await tx.correctiveActionEvent.findFirst({
          where: {
            actionId: id,
            toStatus: "EVIDENCE_SUBMITTED",
            documentAttachment_correctiveActionEvent: { some: {} },
          },
          orderBy: { revision: "desc" },
          include: {
            documentAttachment_correctiveActionEvent: {
              include: { document: true },
            },
          },
        });
        if (!latest) fail("EVIDENCE_REQUIRED");
        await this.reg.checkFiles(
          latest.documentAttachment_correctiveActionEvent.map(
            (x) => x.document,
          ),
          true,
          v.acknowledgeUnscanned,
        );
      }
      const status =
        v.decision === "ACCEPT"
          ? "VERIFIED"
          : v.decision === "RETURN"
            ? "IN_PROGRESS"
            : "CLOSED";
      const next = await tx.correctiveAction.update({
        where: { id, revision: c.revision },
        data: {
          status,
          verifiedAt: v.decision === "ACCEPT" ? new Date() : undefined,
          completedAt: v.decision === "RETURN" ? null : undefined,
          revision: { increment: 1 },
        },
      });
      await tx.correctiveActionEvent.create({
        data: {
          actionId: id,
          actorId: a.user.id,
          revision: next.revision,
          fromStatus: c.status as "EVIDENCE_SUBMITTED" | "VERIFIED",
          toStatus: status,
          reason: v.reason,
        },
      });
      await audit(
        tx,
        a,
        "corrective.reviewed",
        "CorrectiveAction",
        id,
        c.organizationId,
        { status },
      );
      await this.reg.notify(tx, c, "Corrective action review available");
      return actionCard(next);
    });
  }
}
