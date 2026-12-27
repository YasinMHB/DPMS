import { z } from "zod";
import type {
  Prisma,
  PrismaClient,
  DataBreachReport,
} from "../../generated/prisma/client";
import type { Principal } from "../access/access-service";
import { requireGlobalPermission } from "../access/access-service";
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
  fail,
  checkRevision,
} from "../regulatory/regulatory-schema";
import { breachDraft, completeBreach } from "./breach-schema";
const card = (b: DataBreachReport) => ({
  id: b.id,
  reference: b.reference,
  organizationId: b.organizationId,
  status: b.status,
  revision: b.revision,
  discoveredAt: b.discoveredAt,
  submittedAt: b.submittedAt,
  closedAt: b.closedAt,
  createdAt: b.createdAt,
});
export class BreachService {
  reg: RegulatoryService;
  constructor(
    private db: PrismaClient,
    runtime: () => DocumentRuntime,
  ) {
    this.reg = new RegulatoryService(db, runtime);
  }
  async create(a: Principal, organizationId: string, input: unknown) {
    z.object({}).strict().parse(input);
    return transaction(this.db, async (tx) => {
      await organizationGuard(tx, a, organizationId, "breaches.submit");
      const b = await tx.dataBreachReport.create({
        data: {
          organizationId,
          reportedById: a.user.id,
          dataCategories: [],
          reference: await nextReference(tx, "BRH"),
        },
      });
      await tx.breachStatusHistory.create({
        data: {
          breachId: b.id,
          actorId: a.user.id,
          toStatus: "DRAFT",
          reason: "breach.created",
        },
      });
      await audit(
        tx,
        a,
        "breach.created",
        "DataBreachReport",
        b.id,
        organizationId,
      );
      return card(b);
    });
  }
  async save(a: Principal, id: string, input: unknown) {
    const v = z
      .object({ expectedRevision: revision, draft: breachDraft })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "breaches", id);
      await this.reg.organization(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (c.status !== "DRAFT") fail("BREACH_NOT_EDITABLE");
      const b = await tx.dataBreachReport.findUniqueOrThrow({ where: { id } });
      const draft = breachDraft.parse({ ...(b.draft as object), ...v.draft });
      if (draft.documentIds?.length)
        await this.reg.evidence(tx, c, draft.documentIds, "BREACH_EVIDENCE");
      const next = await tx.dataBreachReport.update({
        where: { id, revision: c.revision },
        data: {
          draft: draft as Prisma.InputJsonObject,
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        "breach.draft_saved",
        "DataBreachReport",
        id,
        c.organizationId,
      );
      return card(next);
    });
  }
  async submit(a: Principal, id: string, input: unknown) {
    const v = z.object({ expectedRevision: revision }).strict().parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "breaches", id);
      await this.reg.organization(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (c.status !== "DRAFT") fail("BREACH_NOT_EDITABLE");
      const b = await tx.dataBreachReport.findUniqueOrThrow({ where: { id } }),
        form = completeBreach.parse(b.draft);
      await this.reg.evidence(tx, c, form.documentIds, "BREACH_EVIDENCE");
      const { documentIds, discoveredAt, incidentAt, ...fields } = form;
      const next = await tx.dataBreachReport.update({
        where: { id, revision: c.revision },
        data: {
          ...fields,
          discoveredAt: new Date(discoveredAt),
          incidentAt: incidentAt ? new Date(incidentAt) : null,
          reportedById: a.user.id,
          submittedAt: new Date(),
          status: "SUBMITTED",
          revision: { increment: 1 },
        },
      });
      if (documentIds.length)
        await tx.documentAttachment.createMany({
          data: documentIds.map((documentId) => ({ documentId, breachId: id })),
        });
      await tx.breachStatusHistory.create({
        data: {
          breachId: id,
          actorId: a.user.id,
          fromStatus: "DRAFT",
          toStatus: "SUBMITTED",
          reason: "breach.submitted",
        },
      });
      await audit(
        tx,
        a,
        "breach.submitted",
        "DataBreachReport",
        id,
        c.organizationId,
      );
      await this.reg.notify(tx, c, "Breach report received");
      return card(next);
    });
  }
  async list(
    a: Principal,
    query: Record<string, unknown>,
    organizationId?: string,
  ) {
    let where: Prisma.DataBreachReportWhereInput;
    if (organizationId) {
      await organizationGuard(this.db, a, organizationId, "breaches.submit");
      where = { organizationId };
    } else {
      requireGlobalPermission(a, "breaches.review");
      const m = await this.db.organizationMembership.findMany({
        where: { userId: a.user.id },
        select: { organizationId: true },
      });
      where = {
        organizationId: { notIn: m.map((x) => x.organizationId) },
        status: { not: "DRAFT" },
      };
    }
    if (query.status !== undefined) {
      const status = z
        .enum([
          "DRAFT",
          "SUBMITTED",
          "UNDER_ASSESSMENT",
          "FOLLOW_UP_REQUIRED",
          "CLOSED",
        ])
        .parse(query.status);
      if (!organizationId && status === "DRAFT")
        fail("INVALID_STATUS_FILTER", 400);
      where.status = status;
    }
    return (
      await this.db.dataBreachReport.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        ...pageQuery(query),
      })
    ).map(card);
  }
  async get(a: Principal, id: string) {
    const c = await this.reg.scope(this.db, "breaches", id),
      view = await this.reg.read(this.db, a, c);
    const b = await this.db.dataBreachReport.findUniqueOrThrow({
      where: { id },
      include: {
        breachAssessment_breach: { orderBy: { version: "asc" } },
        breachStatusHistory_breach: {
          select: { toStatus: true, createdAt: true },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    return {
      ...card(b),
      draft: b.status === "DRAFT" ? b.draft : undefined,
      report:
        b.status === "DRAFT"
          ? undefined
          : {
              incidentAt: b.incidentAt,
              discoveredAt: b.discoveredAt,
              affectedIndividuals: b.affectedIndividuals,
              summary: b.summary,
              rootCause: b.rootCause,
              dataCategories: b.dataCategories,
              mitigationActions: b.mitigationActions,
            },
      closureSummary: b.closureSummary,
      history: b.breachStatusHistory_breach,
      requests: await this.reg.requests(this.db, c),
      ...(view === "STAFF"
        ? {
            assignedReviewerId: b.assignedReviewerId,
            assessments: b.breachAssessment_breach,
          }
        : {
            assessments: b.breachAssessment_breach
              .filter((x) => x.organizationSummary)
              .map((x) => ({
                version: x.version,
                severity: x.severity,
                organizationSummary: x.organizationSummary,
                assessedAt: x.assessedAt,
              })),
          }),
    };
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
      const c = await this.reg.scope(tx, "breaches", id);
      await this.reg.staff(tx, a, c);
      checkRevision(c.revision, v.expectedRevision);
      if (
        !["SUBMITTED", "UNDER_ASSESSMENT", "FOLLOW_UP_REQUIRED"].includes(
          c.status,
        )
      )
        fail("ASSIGNMENT_NOT_ALLOWED");
      await this.reg.reviewer(
        tx,
        a,
        c.organizationId,
        v.reviewerId,
        "breaches.review",
      );
      const status =
        c.status === "SUBMITTED"
          ? "UNDER_ASSESSMENT"
          : (c.status as "UNDER_ASSESSMENT" | "FOLLOW_UP_REQUIRED");
      const next = await tx.dataBreachReport.update({
        where: { id, revision: c.revision },
        data: {
          assignedReviewerId: v.reviewerId,
          status,
          revision: { increment: 1 },
        },
      });
      if (c.status === "SUBMITTED")
        await tx.breachStatusHistory.create({
          data: {
            breachId: id,
            actorId: a.user.id,
            fromStatus: "SUBMITTED",
            toStatus: status,
            reason: "breach.assigned",
          },
        });
      await audit(
        tx,
        a,
        "breach.assigned",
        "DataBreachReport",
        id,
        c.organizationId,
        { reviewerId: v.reviewerId, reason: v.reason },
      );
      return card(next);
    });
  }
  async assess(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        severity: z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]),
        findings: reason,
        recommendations: reason.optional(),
        organizationSummary: reason.optional(),
        acknowledgeUnscanned: z.boolean().default(false),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "breaches", id);
      await this.reg.staff(tx, a, c, true);
      checkRevision(c.revision, v.expectedRevision);
      if (!["UNDER_ASSESSMENT", "FOLLOW_UP_REQUIRED"].includes(c.status))
        fail("ASSESSMENT_NOT_OPEN");
      await this.reg.attached(tx, c, v.acknowledgeUnscanned);
      const old = await tx.breachAssessment.aggregate({
        where: { breachId: id },
        _max: { version: true },
      });
      const assessment = await tx.breachAssessment.create({
        data: {
          breachId: id,
          reviewerId: a.user.id,
          version: (old._max.version ?? 0) + 1,
          basedOnRevision: c.revision,
          severity: v.severity,
          findings: v.findings,
          recommendations: v.recommendations,
          organizationSummary: v.organizationSummary,
          assessedAt: new Date(),
        },
      });
      const next = await tx.dataBreachReport.update({
        where: { id, revision: c.revision },
        data: { revision: { increment: 1 } },
      });
      await audit(
        tx,
        a,
        "breach.assessed",
        "DataBreachReport",
        id,
        c.organizationId,
        { assessmentId: assessment.id, severity: v.severity },
      );
      if (v.organizationSummary)
        await this.reg.notify(tx, c, "Breach assessment update available");
      return { ...card(next), assessmentId: assessment.id };
    });
  }
  async close(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        reason,
        organizationSummary: reason,
        acknowledgeUnscanned: z.boolean().default(false),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.reg.scope(tx, "breaches", id);
      await this.reg.staff(tx, a, c, true);
      checkRevision(c.revision, v.expectedRevision);
      if (c.status !== "UNDER_ASSESSMENT") fail("ASSESSMENT_NOT_OPEN");
      if (await this.reg.pending(tx, c)) fail("INFORMATION_REQUESTS_PENDING");
      const latest = await tx.breachAssessment.findFirst({
        where: { breachId: id },
        orderBy: { version: "desc" },
      });
      if (!latest) fail("ASSESSMENT_REQUIRED");
      if (latest.basedOnRevision !== c.revision - 1)
        fail("ASSESSMENT_OUTDATED");
      await this.reg.attached(tx, c, v.acknowledgeUnscanned);
      const next = await tx.dataBreachReport.update({
        where: { id, revision: c.revision },
        data: {
          status: "CLOSED",
          closedAt: new Date(),
          closureSummary: v.organizationSummary,
          revision: { increment: 1 },
        },
      });
      await tx.breachStatusHistory.create({
        data: {
          breachId: id,
          actorId: a.user.id,
          fromStatus: "UNDER_ASSESSMENT",
          toStatus: "CLOSED",
          reason: "breach.closed",
        },
      });
      await audit(
        tx,
        a,
        "breach.closed",
        "DataBreachReport",
        id,
        c.organizationId,
        { reason: v.reason },
      );
      await this.reg.notify(tx, c, "Breach case closed");
      return card(next);
    });
  }
}
