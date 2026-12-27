import { z } from "zod";
import type {
  Complaint,
  PrismaClient,
  Prisma,
} from "../../generated/prisma/client";
import {
  AccessError,
  requireGlobalPermission,
  type Principal,
} from "../access/access-service";
import {
  transaction,
  audit,
  organizationGuard,
  independentReviewer,
  pageQuery,
  notifyOrganization,
  type Db,
  type Tx,
} from "../../lib/workflows";
import { nextReference } from "../../lib/references";
import {
  complaintForm,
  completeComplaint,
  draftPatch,
  revision,
  reason,
  responseInput,
  activeCase,
} from "./complaint-schema";
import {
  documentDto,
  validateFile,
  type DocumentRuntime,
} from "../documents/document-service";
import { createHash, randomUUID } from "node:crypto";
type View = "CITIZEN" | "STAFF" | "ORGANIZATION";
const summary = (c: Complaint) => ({
  id: c.id,
  reference: c.reference,
  status: c.status,
  revision: c.revision,
  reportedOrganizationName: c.reportedOrganizationName,
  submittedAt: c.submittedAt,
  createdAt: c.createdAt,
});
const organizationSummary = (c: Complaint) => {
  const { reportedOrganizationName: _reportedName, ...safe } = summary(c);
  return safe;
};
const checkRevision = (c: Complaint, r: number) => {
  if (c.revision !== r) throw new AccessError(409, "REVISION_CONFLICT");
};
function fail(code: string, status = 409): never {
  throw new AccessError(status, code);
}
export class ComplaintService {
  constructor(
    private db: PrismaClient,
    private runtime: () => DocumentRuntime,
  ) {}
  async getCase(db: Db, id: string) {
    return (
      (await db.complaint.findUnique({ where: { id } })) ??
      fail("NOT_FOUND", 404)
    );
  }
  async staff(db: Db, a: Principal, c: Complaint, assigned = false) {
    requireGlobalPermission(a, "complaints.review");
    if (a.user.id === c.citizenId) fail("REVIEWER_CONFLICT_OF_INTEREST", 403);
    if (c.organizationId) await independentReviewer(db, a, c.organizationId);
    if (c.status === "DRAFT") fail("NOT_FOUND", 404);
    if (assigned && c.assignedOfficerId !== a.user.id)
      fail("ASSIGNED_OFFICER_REQUIRED", 403);
  }
  async view(db: Db, a: Principal, c: Complaint): Promise<View> {
    if (c.citizenId === a.user.id) {
      requireGlobalPermission(a, "complaints.submit");
      return "CITIZEN";
    }
    // Staff affiliation must never fall through to a broader staff projection.
    if (a.staff) {
      await this.staff(db, a, c);
      return "STAFF";
    }
    if (c.organizationId && c.disclosedAt && c.consentToShare) {
      try {
        await organizationGuard(db, a, c.organizationId, "complaints.respond");
        return "ORGANIZATION";
      } catch (e) {
        if (!(e instanceof AccessError)) throw e;
      }
    }
    return fail("NOT_FOUND", 404);
  }
  async notify(tx: Tx, c: Complaint, title: string, org = false) {
    const n = await tx.notification.create({
      data: {
        type: "COMPLAINT",
        title,
        body: title,
        entityType: "Complaint",
        entityId: c.id,
        externalAllowed: true,
      },
    });
    await tx.notificationRecipient.create({
      data: { notificationId: n.id, userId: c.citizenId },
    });
    if (org && c.organizationId && c.disclosedAt)
      await notifyOrganization(
        tx,
        c.organizationId,
        title,
        "Complaint",
        c.id,
        "COMPLAINT",
      );
  }
  async change(
    tx: Tx,
    a: Principal,
    c: Complaint,
    data: Prisma.ComplaintUpdateInput,
    action: string,
    toStatus = c.status,
  ) {
    const next = await tx.complaint.update({
      where: { id: c.id, revision: c.revision },
      data: { ...data, status: toStatus, revision: { increment: 1 } },
    });
    if (toStatus !== c.status)
      await tx.complaintStatusHistory.create({
        data: {
          complaintId: c.id,
          actorId: a.user.id,
          fromStatus: c.status,
          toStatus,
          reason: action,
        },
      });
    await audit(
      tx,
      a,
      action,
      "Complaint",
      c.id,
      c.organizationId ?? undefined,
      { fromStatus: c.status, toStatus, revision: next.revision },
    );
    return next;
  }
  async create(a: Principal, input: unknown) {
    requireGlobalPermission(a, "complaints.submit");
    z.object({}).strict().parse(input);
    return transaction(this.db, async (tx) => {
      const c = await tx.complaint.create({
        data: {
          reference: await nextReference(tx, "CMP"),
          citizenId: a.user.id,
          channels: [],
          personalDataCategories: [],
          impactTypes: [],
          requestedActions: [],
        },
      });
      await tx.complaintStatusHistory.create({
        data: {
          complaintId: c.id,
          actorId: a.user.id,
          toStatus: "DRAFT",
          reason: "complaint.created",
        },
      });
      await audit(tx, a, "complaint.created", "Complaint", c.id);
      return summary(c);
    });
  }
  async save(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        draft: draftPatch,
        replace: z.boolean().default(false),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      if ((await this.view(tx, a, c)) !== "CITIZEN") fail("FORBIDDEN", 403);
      if (c.status !== "DRAFT") fail("COMPLAINT_NOT_EDITABLE");
      checkRevision(c, v.expectedRevision);
      const draft = draftPatch.parse({
        ...(v.replace ? {} : (c.draft as object)),
        ...v.draft,
      });
      return this.change(
        tx,
        a,
        c,
        { draft: draft as Prisma.InputJsonObject },
        "complaint.draft_saved",
      );
    }).then(summary);
  }
  async evidence(
    db: Db,
    c: Complaint,
    a: Principal,
    ids: string[],
    purpose: string,
    readBytes = false,
  ) {
    const docs = await db.document.findMany({
      where: {
        id: { in: ids },
        complaintId: c.id,
        purpose,
        uploadedById: a.user.id,
      },
    });
    if (docs.length !== ids.length) fail("INVALID_COMPLAINT_DOCUMENT", 400);
    for (const d of docs) {
      if (
        d.scanStatus !== "CLEAN" &&
        !(this.runtime().allowUnscanned && d.scanStatus === "LOCAL_UNSCANNED")
      )
        fail("DOCUMENT_SCAN_REQUIRED");
      if (readBytes) await this.bytes(d);
    }
    return docs;
  }
  async bytes(d: {
    storageKey: string;
    sha256: string | null;
    sizeBytes: bigint;
  }) {
    let b: Buffer;
    try {
      b = await this.runtime().storage.get(d.storageKey);
    } catch {
      return fail("DOCUMENT_STORAGE_UNAVAILABLE", 503);
    }
    if (
      BigInt(b.length) !== d.sizeBytes ||
      createHash("sha256").update(b).digest("hex") !== d.sha256
    )
      fail("DOCUMENT_INTEGRITY_MISMATCH");
    return b;
  }
  async submit(a: Principal, id: string, input: unknown) {
    const v = z.object({ expectedRevision: revision }).strict().parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      if ((await this.view(tx, a, c)) !== "CITIZEN") fail("FORBIDDEN", 403);
      if (c.status !== "DRAFT") fail("COMPLAINT_NOT_EDITABLE");
      checkRevision(c, v.expectedRevision);
      const form = completeComplaint.parse(c.draft),
        { documentIds, organizationId, categoryId, ...fields } = form;
      const cat = await tx.complaintCategory.findUnique({
        where: { id: form.categoryId },
      });
      if (!cat?.active) fail("CATEGORY_UNAVAILABLE", 400);
      if (cat.code === "other" && !form.categoryExplanation)
        fail("CATEGORY_EXPLANATION_REQUIRED", 400);
      if (form.organizationId) {
        const org = await tx.organization.findUnique({
          where: { id: form.organizationId },
        });
        if (!org || org.archivedAt) fail("ORGANIZATION_UNAVAILABLE", 400);
      }
      await this.evidence(tx, c, a, documentIds, "COMPLAINT_EVIDENCE", true);
      const next = await this.change(
        tx,
        a,
        c,
        {
          ...fields,
          organization: form.organizationId
            ? { connect: { id: form.organizationId } }
            : undefined,
          category: { connect: { id: form.categoryId } },
          incidentDate: new Date(form.incidentDate),
          awarenessDate: new Date(form.awarenessDate),
          declarationDate: new Date(form.declarationDate),
          submittedAt: new Date(),
        },
        "complaint.submitted",
        "SUBMITTED",
      );
      if (documentIds.length)
        await tx.documentAttachment.createMany({
          data: documentIds.map((documentId) => ({
            documentId,
            complaintId: id,
            label: "COMPLAINT_EVIDENCE",
          })),
        });
      await this.notify(tx, next, "Complaint submitted");
      return summary(next);
    });
  }
  async list(
    a: Principal,
    query: Record<string, unknown>,
    mode: View,
    organizationId?: string,
  ) {
    const pagination = pageQuery(query);
    let where: Prisma.ComplaintWhereInput;
    if (mode === "CITIZEN") {
      requireGlobalPermission(a, "complaints.submit");
      where = { citizenId: a.user.id };
    } else if (mode === "ORGANIZATION") {
      await organizationGuard(
        this.db,
        a,
        organizationId!,
        "complaints.respond",
      );
      where = {
        organizationId,
        disclosedAt: { not: null },
        consentToShare: true,
      };
    } else {
      requireGlobalPermission(a, "complaints.review");
      const affiliations = await this.db.organizationMembership.findMany({
        where: { userId: a.user.id },
        select: { organizationId: true },
      });
      where = {
        status: { not: "DRAFT" },
        citizenId: { not: a.user.id },
        OR: [
          { organizationId: null },
          {
            organizationId: {
              notIn: affiliations.map((m) => m.organizationId),
            },
          },
        ],
      };
    }
    if (query.status !== undefined)
      where.status = z
        .enum([
          "DRAFT",
          "SUBMITTED",
          "UNDER_REVIEW",
          "AWAITING_INFORMATION",
          "INVESTIGATING",
          "RESOLVED",
          "OUTCOME_COMMUNICATED",
          "CLOSED",
          "REJECTED",
        ])
        .parse(query.status);
    if (mode === "STAFF" && where.status === "DRAFT")
      fail("INVALID_STATUS_FILTER", 400);
    return (
      await this.db.complaint.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        ...pagination,
      })
    ).map(mode === "ORGANIZATION" ? organizationSummary : summary);
  }
  async get(a: Principal, id: string) {
    const c = await this.getCase(this.db, id),
      v = await this.view(this.db, a, c);
    const audience =
      v === "STAFF"
        ? {}
        : v === "CITIZEN"
          ? { recipientId: a.user.id }
          : { organizationId: c.organizationId, recipientId: null };
    const requests = await this.db.dpaRequest.findMany({
      where: { complaintId: id, ...audience },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        reference: true,
        subject: true,
        body: true,
        status: true,
        dueAt: true,
        sentAt: true,
        recipientId: v === "STAFF",
        organizationId: v === "STAFF",
      },
    });
    const responses = await this.db.complaintResponse.findMany({
      where: {
        complaintId: id,
        ...(v === "STAFF"
          ? {}
          : v === "ORGANIZATION"
            ? { source: "ORGANIZATION" }
            : { authorId: a.user.id }),
      },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        body: true,
        createdAt: true,
        source: true,
        requestId: true,
        documentAttachment_complaintResponse: { select: { documentId: true } },
      },
    });
    const decisions =
      v === "STAFF" ||
      c.outcomeCommunicatedAt ||
      (v === "CITIZEN" && c.status === "REJECTED")
        ? await this.db.complaintDecision.findMany({
            where: { complaintId: id },
            orderBy: { decidedAt: "asc" },
            select: {
              outcome: true,
              reason: true,
              remedies: true,
              decidedAt: true,
            },
          })
        : [];
    const history = await this.db.complaintStatusHistory.findMany({
      where: { complaintId: id },
      orderBy: { createdAt: "asc" },
      select: {
        toStatus: true,
        createdAt: true,
        ...(v === "STAFF" ? { reason: true, actorId: true } : {}),
      },
    });
    const common = {
      ...(v === "ORGANIZATION" ? organizationSummary(c) : summary(c)),
      requests,
      responses,
      history,
      decisions,
    };
    if (v === "ORGANIZATION")
      return { ...common, organizationSummary: c.organizationSummary };
    const attachments = await this.db.documentAttachment.findMany({
      where: { complaintId: id },
      select: {
        document: {
          select: {
            id: true,
            fileName: true,
            mimeType: true,
            sizeBytes: true,
            purpose: true,
            scanStatus: true,
            uploadedAt: true,
          },
        },
      },
    });
    const documents = attachments.map((x) => ({
      ...x.document,
      sizeBytes: x.document.sizeBytes.toString(),
    }));
    if (v === "CITIZEN")
      return {
        ...common,
        draft: c.draft,
        documents,
        resolvedAt: c.resolvedAt,
        outcomeCommunicatedAt: c.outcomeCommunicatedAt,
        closedAt: c.closedAt,
      };
    return {
      ...common,
      case: c,
      documents,
      notes: await this.db.investigationNote.findMany({
        where: { complaintId: id },
        orderBy: { createdAt: "asc" },
        include: {
          documentAttachment_investigationNote: {
            select: { documentId: true },
          },
        },
      }),
    };
  }
  async assign(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        officerId: z.string().min(1).max(200),
        reason,
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      await this.staff(tx, a, c);
      checkRevision(c, v.expectedRevision);
      if (
        ![
          "SUBMITTED",
          "UNDER_REVIEW",
          "INVESTIGATING",
          "AWAITING_INFORMATION",
        ].includes(c.status)
      )
        fail("ASSIGNMENT_NOT_ALLOWED");
      const user = await tx.user.findFirst({
        where: {
          id: v.officerId,
          status: "ACTIVE",
          deletedAt: null,
          emailVerified: true,
          userRole_user: {
            some: {
              role: {
                scope: "GLOBAL",
                rolePermission_role: {
                  some: { permission: { code: "complaints.review" } },
                },
              },
            },
          },
        },
      });
      if (!user) fail("OFFICER_UNAVAILABLE", 400);
      if (user.id === c.citizenId) fail("REVIEWER_CONFLICT_OF_INTEREST", 403);
      if (c.organizationId)
        await independentReviewer(
          tx,
          { ...a, user: { ...a.user, id: user.id } },
          c.organizationId,
        );
      await audit(
        tx,
        a,
        "complaint.assignment_reason",
        "Complaint",
        id,
        c.organizationId ?? undefined,
        { reason: v.reason, officerId: user.id },
      );
      return summary(
        await this.change(
          tx,
          a,
          c,
          { assignedOfficer: { connect: { id: user.id } } },
          "complaint.assigned",
          c.status === "SUBMITTED" ? "UNDER_REVIEW" : c.status,
        ),
      );
    });
  }
  async action(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        action: z.enum(["INVESTIGATE", "COMMUNICATE", "CLOSE"]),
        reason,
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      await this.staff(tx, a, c, true);
      checkRevision(c, v.expectedRevision);
      const target = {
        INVESTIGATE: "INVESTIGATING",
        COMMUNICATE: "OUTCOME_COMMUNICATED",
        CLOSE: "CLOSED",
      } as const;
      if (
        v.action === "INVESTIGATE" &&
        !["UNDER_REVIEW", "AWAITING_INFORMATION"].includes(c.status)
      )
        fail("INVALID_TRANSITION");
      if (v.action === "COMMUNICATE" && c.status !== "RESOLVED")
        fail("INVALID_TRANSITION");
      if (v.action === "CLOSE" && c.status !== "OUTCOME_COMMUNICATED")
        fail("INVALID_TRANSITION");
      if (
        v.action === "INVESTIGATE" &&
        (await tx.dpaRequest.count({
          where: { complaintId: id, status: { in: ["SENT"] } },
        }))
      )
        fail("INFORMATION_REQUESTS_PENDING");
      const next = await this.change(
        tx,
        a,
        c,
        {
          ...(v.action === "COMMUNICATE"
            ? { outcomeCommunicatedAt: new Date() }
            : {}),
          ...(v.action === "CLOSE" ? { closedAt: new Date() } : {}),
        },
        "complaint." + v.action.toLowerCase(),
        target[v.action],
      );
      await audit(
        tx,
        a,
        "complaint.transition_reason",
        "Complaint",
        id,
        c.organizationId ?? undefined,
        { reason: v.reason },
      );
      await this.notify(
        tx,
        next,
        "Complaint status updated",
        v.action === "COMMUNICATE",
      );
      return summary(next);
    });
  }
  async disclose(a: Principal, id: string, input: unknown) {
    const v = z
      .object({ expectedRevision: revision, summary: reason })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      await this.staff(tx, a, c, true);
      checkRevision(c, v.expectedRevision);
      if (
        !activeCase(c.status) ||
        !c.organizationId ||
        !c.consentToShare ||
        c.disclosedAt
      )
        fail("DISCLOSURE_NOT_ALLOWED");
      const next = await this.change(
        tx,
        a,
        c,
        { organizationSummary: v.summary, disclosedAt: new Date() },
        "complaint.disclosed",
      );
      await this.notify(
        tx,
        next,
        "Complaint shared for organization response",
        true,
      );
      return summary(next);
    });
  }
  async requestInfo(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        target: z.enum(["CITIZEN", "ORGANIZATION"]),
        subject: z.string().trim().min(3).max(250),
        body: reason,
        dueAt: z.iso.datetime().refine((v) => new Date(v) > new Date()),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      await this.staff(tx, a, c, true);
      requireGlobalPermission(a, "requests.manage");
      checkRevision(c, v.expectedRevision);
      if (!activeCase(c.status)) fail("REQUEST_NOT_ALLOWED");
      if (
        v.target === "ORGANIZATION" &&
        (!c.disclosedAt || !c.organizationId || !c.consentToShare)
      )
        fail("DISCLOSURE_REQUIRED");
      const request = await tx.dpaRequest.create({
        data: {
          reference: await nextReference(tx, "REQ"),
          complaintId: id,
          createdById: a.user.id,
          ...(v.target === "CITIZEN"
            ? { recipientId: c.citizenId }
            : { organizationId: c.organizationId! }),
          subject: v.subject,
          body: v.body,
          dueAt: new Date(v.dueAt),
          sentAt: new Date(),
          status: "SENT",
        },
      });
      const next = await this.change(
        tx,
        a,
        c,
        {},
        "complaint.information_requested",
        "AWAITING_INFORMATION",
      );
      // Request content is deliberately excluded from notifications.
      if (v.target === "CITIZEN")
        await this.notify(tx, next, "Complaint information requested");
      else
        await notifyOrganization(
          tx,
          c.organizationId!,
          "Complaint information requested",
          "Complaint",
          id,
          "COMPLAINT",
        );
      return { requestId: request.id, revision: next.revision };
    });
  }
  async cancelRequest(a: Principal, requestId: string, input: unknown) {
    const v = z
      .object({ expectedRevision: revision, reason })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const r = await tx.dpaRequest.findUnique({ where: { id: requestId } });
      if (!r?.complaintId) fail("NOT_FOUND", 404);
      const c = await this.getCase(tx, r.complaintId);
      await this.staff(tx, a, c, true);
      requireGlobalPermission(a, "requests.manage");
      checkRevision(c, v.expectedRevision);
      if (!activeCase(c.status) || r.status !== "SENT")
        fail("REQUEST_NOT_OPEN");
      await tx.dpaRequest.update({
        where: { id: requestId },
        data: { status: "CANCELLED" },
      });
      const open = await tx.dpaRequest.count({
        where: { complaintId: c.id, status: "SENT" },
      });
      await audit(
        tx,
        a,
        "complaint.request_cancelled",
        "DpaRequest",
        requestId,
        c.organizationId ?? undefined,
        { reason: v.reason },
      );
      return summary(
        await this.change(
          tx,
          a,
          c,
          {},
          "complaint.request_cancelled",
          open ? "AWAITING_INFORMATION" : "INVESTIGATING",
        ),
      );
    });
  }
  async respond(a: Principal, requestId: string, input: unknown) {
    const v = responseInput.parse(input);
    return transaction(this.db, async (tx) => {
      const r = await tx.dpaRequest.findUnique({ where: { id: requestId } });
      if (!r?.complaintId) fail("NOT_FOUND", 404);
      const c = await this.getCase(tx, r.complaintId),
        view = await this.view(tx, a, c);
      if (
        view === "STAFF" ||
        !(
          (r.recipientId === a.user.id && view === "CITIZEN") ||
          (view === "ORGANIZATION" &&
            r.organizationId === c.organizationId &&
            !r.recipientId)
        )
      )
        fail("NOT_FOUND", 404);
      checkRevision(c, v.expectedRevision);
      if (!activeCase(c.status) || !["SENT"].includes(r.status))
        fail("REQUEST_NOT_OPEN");
      await this.evidence(tx, c, a, v.documentIds, "COMPLAINT_RESPONSE", true);
      const response = await tx.complaintResponse.create({
        data: {
          complaintId: c.id,
          requestId,
          authorId: a.user.id,
          body: v.body,
          source: view,
        },
      });
      if (v.documentIds.length)
        await tx.documentAttachment.createMany({
          data: v.documentIds.map((documentId) => ({
            documentId,
            complaintResponseId: response.id,
          })),
        });
      await tx.dpaRequest.update({
        where: { id: requestId },
        data: { status: "RESPONDED" },
      });
      const open = await tx.dpaRequest.count({
        where: { complaintId: c.id, status: { in: ["SENT"] } },
      });
      const next = await this.change(
        tx,
        a,
        c,
        {},
        "complaint.response_received",
        open ? "AWAITING_INFORMATION" : "INVESTIGATING",
      );
      return { id: response.id, revision: next.revision };
    });
  }
  async note(a: Principal, id: string, input: unknown) {
    const v = responseInput
      .extend({
        occurredAt: z.iso.datetime().refine((v) => new Date(v) <= new Date()),
      })
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      await this.staff(tx, a, c, true);
      checkRevision(c, v.expectedRevision);
      if (!activeCase(c.status)) fail("INVESTIGATION_NOT_OPEN");
      await this.evidence(tx, c, a, v.documentIds, "INVESTIGATION", true);
      const note = await tx.investigationNote.create({
        data: {
          complaintId: id,
          authorId: a.user.id,
          body: v.body,
          occurredAt: new Date(v.occurredAt),
        },
      });
      if (v.documentIds.length)
        await tx.documentAttachment.createMany({
          data: v.documentIds.map((documentId) => ({
            documentId,
            investigationNoteId: note.id,
          })),
        });
      const next = await this.change(tx, a, c, {}, "complaint.note_added");
      return { id: note.id, revision: next.revision };
    });
  }
  async decide(a: Principal, id: string, input: unknown) {
    const v = z
      .object({
        expectedRevision: revision,
        decision: z.enum(["RESOLVED", "REJECTED"]),
        outcome: reason,
        reason,
        remedies: reason.optional(),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.getCase(tx, id);
      await this.staff(tx, a, c, true);
      checkRevision(c, v.expectedRevision);
      if (!activeCase(c.status)) fail("DECISION_NOT_ALLOWED");
      if (
        await tx.dpaRequest.count({
          where: { complaintId: id, status: { in: ["SENT"] } },
        })
      )
        fail("INFORMATION_REQUESTS_PENDING");
      await tx.complaintDecision.create({
        data: {
          complaintId: id,
          decidedById: a.user.id,
          outcome: v.outcome,
          reason: v.reason,
          remedies: v.remedies,
          decidedAt: new Date(),
        },
      });
      const next = await this.change(
        tx,
        a,
        c,
        { resolvedAt: new Date() },
        "complaint.decision_recorded",
        v.decision,
      );
      if (v.decision === "REJECTED")
        await this.notify(tx, next, "Complaint decision available");
      return summary(next);
    });
  }
  async upload(
    a: Principal,
    id: string,
    fileName: string,
    mimeType: string,
    purpose: string,
    data: Buffer,
  ) {
    const c = await this.getCase(this.db, id);
    await this.uploadAccess(this.db, a, c, purpose);
    validateFile(fileName, mimeType, data);
    const scanStatus = await this.runtime().scanner.scan(data);
    if (scanStatus === "INFECTED") fail("DOCUMENT_REJECTED_BY_SCANNER", 422);
    if (
      scanStatus !== "CLEAN" &&
      !(scanStatus === "LOCAL_UNSCANNED" && this.runtime().allowUnscanned)
    )
      fail("DOCUMENT_SCANNER_UNAVAILABLE", 503);
    const storageKey = "complaints/" + id + "/" + randomUUID() + ".bin";
    await this.runtime().storage.put(storageKey, data);
    try {
      return await transaction(this.db, async (tx) => {
        const current = await this.getCase(tx, id);
        await this.uploadAccess(tx, a, current, purpose);
        if ((await tx.document.count({ where: { complaintId: id } })) >= 100)
          fail("COMPLAINT_DOCUMENT_LIMIT");
        const doc = await tx.document.create({
          data: {
            complaintId: id,
            uploadedById: a.user.id,
            fileName,
            mimeType,
            purpose,
            storageKey,
            sizeBytes: BigInt(data.length),
            sha256: createHash("sha256").update(data).digest("hex"),
            scanStatus,
          },
        });
        await audit(
          tx,
          a,
          "complaint.document_uploaded",
          "Document",
          doc.id,
          undefined,
          { complaintId: id, purpose, scanStatus },
        );
        return documentDto(doc);
      });
    } catch (e) {
      try {
        await this.runtime().storage.remove(storageKey);
      } catch {
        console.error("Uncommitted complaint upload requires cleanup");
      }
      throw e;
    }
  }
  async uploadAccess(db: Db, a: Principal, c: Complaint, purpose: string) {
    const v = await this.view(db, a, c);
    if (
      purpose === "COMPLAINT_EVIDENCE" &&
      v === "CITIZEN" &&
      c.status === "DRAFT"
    )
      return;
    if (purpose === "INVESTIGATION" && v === "STAFF" && activeCase(c.status)) {
      await this.staff(db, a, c, true);
      return;
    }
    if (
      purpose === "COMPLAINT_RESPONSE" &&
      v !== "STAFF" &&
      activeCase(c.status)
    ) {
      const count = await db.dpaRequest.count({
        where: {
          complaintId: c.id,
          status: { in: ["SENT"] },
          ...(v === "CITIZEN"
            ? { recipientId: a.user.id }
            : { organizationId: c.organizationId, recipientId: null }),
        },
      });
      if (count) return;
    }
    fail("UPLOAD_NOT_ALLOWED", 403);
  }
  async documents(a: Principal, id: string) {
    const c = await this.getCase(this.db, id),
      v = await this.view(this.db, a, c);
    const docs = await this.db.document.findMany({
      where: { complaintId: id },
      include: {
        documentAttachment_document: { include: { complaintResponse: true } },
      },
      orderBy: { uploadedAt: "asc" },
      take: 100,
    });
    return docs.filter((d) => this.visibleDocument(v, a, d)).map(documentDto);
  }
  private visibleDocument(
    v: View,
    a: Principal,
    d: {
      uploadedById: string;
      purpose: string | null;
      documentAttachment_document: Array<{
        complaintId: string | null;
        complaintResponse: { authorId: string; source: string | null } | null;
      }>;
    },
  ) {
    if (v === "STAFF")
      return (
        d.documentAttachment_document.length > 0 || d.uploadedById === a.user.id
      );
    if (v === "ORGANIZATION")
      return (
        d.purpose === "COMPLAINT_RESPONSE" &&
        (d.uploadedById === a.user.id ||
          d.documentAttachment_document.some(
            (x) => x.complaintResponse?.source === "ORGANIZATION",
          ))
      );
    return d.uploadedById === a.user.id && d.purpose !== "INVESTIGATION";
  }
  async download(a: Principal, id: string, docId: string) {
    const c = await this.getCase(this.db, id),
      v = await this.view(this.db, a, c);
    const d = await this.db.document.findFirst({
      where: { id: docId, complaintId: id },
      include: {
        documentAttachment_document: { include: { complaintResponse: true } },
      },
    });
    if (!d) fail("NOT_FOUND", 404);
    if (!this.visibleDocument(v, a, d)) fail("NOT_FOUND", 404);
    if (
      d.scanStatus !== "CLEAN" &&
      !(this.runtime().allowUnscanned && d.scanStatus === "LOCAL_UNSCANNED")
    )
      fail("DOCUMENT_QUARANTINED");
    return { fileName: d.fileName, bytes: await this.bytes(d) };
  }
  async rescan(a: Principal, id: string, docId: string) {
    const c = await this.getCase(this.db, id);
    await this.staff(this.db, a, c, true);
    if (!activeCase(c.status)) fail("INVESTIGATION_NOT_OPEN");
    const d = await this.db.document.findFirst({
      where: { id: docId, complaintId: id },
    });
    if (!d) fail("NOT_FOUND", 404);
    const scanStatus = await this.runtime().scanner.scan(await this.bytes(d));
    return transaction(this.db, async (tx) => {
      const current = await this.getCase(tx, id);
      await this.staff(tx, a, current, true);
      if (!activeCase(current.status)) fail("INVESTIGATION_NOT_OPEN");
      await tx.document.update({ where: { id: docId }, data: { scanStatus } });
      await audit(
        tx,
        a,
        "complaint.document_rescanned",
        "Document",
        docId,
        undefined,
        { scanStatus },
      );
      return { id: docId, scanStatus };
    });
  }
}
