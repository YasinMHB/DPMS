import { z } from "zod";
import type {
  PrismaClient,
  Prisma,
  RegistrationApplication,
} from "../../generated/prisma/client";
import {
  AccessError,
  requireGlobalPermission,
  type Principal,
} from "../access/access-service";
import {
  transaction,
  organizationGuard,
  independentReviewer,
  audit,
  notifyOrganization,
  type Tx,
  pageQuery,
} from "../../lib/workflows";
import { nextReference } from "../../lib/references";
import {
  draftSchema,
  submissionSchema,
  snapshotData,
  revision,
} from "./registration-schema";
import {
  editable,
  readApplication,
  validateDocuments,
  documentDto,
  type DocumentRuntime,
} from "../documents/document-service";

export class RegistrationService {
  constructor(
    private db: PrismaClient,
    private runtime: () => Pick<DocumentRuntime, "allowUnscanned">,
  ) {}
  async create(actor: Principal, organizationId: string) {
    return transaction(this.db, async (tx) => {
      const member = await organizationGuard(
        tx,
        actor,
        organizationId,
        "registrations.submit",
      );
      if (
        !["PENDING_APPROVAL", "RETURNED", "REJECTED"].includes(
          member.organization.status,
        )
      )
        throw new AccessError(409, "INITIAL_REGISTRATION_UNAVAILABLE");
      const application = await tx.registrationApplication.create({
        data: {
          reference: await nextReference(tx, "REG"),
          organizationId,
          submittedById: actor.user.id,
        },
      });
      await tx.applicationStatusHistory.create({
        data: {
          applicationId: application.id,
          actorId: actor.user.id,
          toStatus: "DRAFT",
        },
      });
      await audit(
        tx,
        actor,
        "registration.draft_created",
        "RegistrationApplication",
        application.id,
        organizationId,
      );
      return application;
    });
  }
  async list(
    actor: Principal,
    organizationId: string,
    query: Record<string, unknown>,
  ) {
    await organizationGuard(
      this.db,
      actor,
      organizationId,
      "organizations.read",
    );
    return this.db.registrationApplication.findMany({
      where: { organizationId },
      ...pageQuery(query),
      orderBy: { createdAt: "desc" },
    });
  }
  async get(actor: Principal, id: string) {
    const app = await readApplication(this.db, actor, id);
    const [versions, history, requests, documents] = await Promise.all([
      this.db.registrationApplicationVersion.findMany({
        where: { applicationId: id },
        orderBy: { version: "asc" },
        include: {
          applicationReview_version: true,
          documentAttachment_applicationVersion: {
            include: { document: true },
          },
        },
      }),
      this.db.applicationStatusHistory.findMany({
        where: { applicationId: id },
        orderBy: { createdAt: "asc" },
      }),
      this.db.dpaRequest.findMany({
        where: { applicationId: id },
        orderBy: { createdAt: "asc" },
        include: {
          dpaRequestResponse_request: {
            include: {
              documentAttachment_requestResponse: {
                include: { document: true },
              },
            },
          },
        },
      }),
      this.db.document.findMany({
        where: { applicationId: id },
        orderBy: { uploadedAt: "asc" },
      }),
    ]);
    return {
      ...app,
      versions: versions.map((v) => {
        const { documentAttachment_applicationVersion: attachments, ...rest } =
          v;
        return {
          ...rest,
          documents: attachments.map((a) => ({
            ...documentDto(a.document),
            label: a.label,
          })),
        };
      }),
      history,
      requests: requests.map((r) => {
        const { dpaRequestResponse_request: responses, ...rest } = r;
        return {
          ...rest,
          responses: responses.map((response) => {
            const { documentAttachment_requestResponse: attachments, ...data } =
              response;
            return {
              ...data,
              documents: attachments.map((a) => documentDto(a.document)),
            };
          }),
        };
      }),
      documents: documents.map(documentDto),
    };
  }
  async save(actor: Principal, id: string, input: unknown) {
    const data = z
      .object({ expectedRevision: revision, data: draftSchema })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const app = await tx.registrationApplication.findUnique({
        where: { id },
      });
      if (!app) throw new AccessError(404, "NOT_FOUND");
      await organizationGuard(
        tx,
        actor,
        app.organizationId,
        "registrations.submit",
      );
      if (!editable(app.status))
        throw new AccessError(409, "APPLICATION_NOT_EDITABLE");
      const merged = draftSchema.parse({
        ...draftSchema.parse(app.draft),
        ...data.data,
      });
      if (merged.documentIds) {
        const found = await tx.document.count({
          where: { applicationId: id, id: { in: merged.documentIds } },
        });
        if (found !== merged.documentIds.length)
          throw new AccessError(400, "INVALID_APPLICATION_DOCUMENT");
      }
      const changed = await tx.registrationApplication.updateMany({
        where: { id, revision: data.expectedRevision },
        data: { draft: merged, revision: { increment: 1 } },
      });
      if (!changed.count) throw new AccessError(409, "STALE_REVISION");
      await audit(
        tx,
        actor,
        "registration.draft_saved",
        "RegistrationApplication",
        id,
        app.organizationId,
        { fields: Object.keys(data.data) },
      );
      return tx.registrationApplication.findUniqueOrThrow({ where: { id } });
    });
  }
  async transition(
    tx: Tx,
    actor: Principal,
    app: Pick<
      RegistrationApplication,
      "id" | "organizationId" | "status" | "revision"
    >,
    to:
      | "SUBMITTED"
      | "UNDER_REVIEW"
      | "MORE_INFO_REQUIRED"
      | "APPROVED"
      | "REJECTED"
      | "RETURNED",
    reason: string,
    data: Pick<
      Prisma.RegistrationApplicationUncheckedUpdateManyInput,
      | "submittedAt"
      | "submittedById"
      | "reviewerId"
      | "reviewedAt"
      | "documentsComplete"
      | "approvedAt"
    > = {},
  ) {
    const changed = await tx.registrationApplication.updateMany({
      where: {
        id: app.id,
        revision: app.revision,
        status: app.status,
      },
      data: { ...data, status: to, revision: { increment: 1 } },
    });
    if (!changed.count) throw new AccessError(409, "STALE_REVISION");
    await tx.applicationStatusHistory.create({
      data: {
        applicationId: app.id,
        actorId: actor.user.id,
        fromStatus: app.status,
        toStatus: to,
        reason,
      },
    });
    await audit(
      tx,
      actor,
      "registration.status_changed",
      "RegistrationApplication",
      app.id,
      app.organizationId,
      { from: app.status, to },
    );
  }
  async submit(actor: Principal, id: string, input: unknown) {
    const { expectedRevision } = z
      .object({ expectedRevision: revision })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const app = await tx.registrationApplication.findUnique({
        where: { id },
      });
      if (!app) throw new AccessError(404, "NOT_FOUND");
      const member = await organizationGuard(
        tx,
        actor,
        app.organizationId,
        "registrations.submit",
      );
      if (!editable(app.status))
        throw new AccessError(409, "APPLICATION_NOT_EDITABLE");
      if (app.revision !== expectedRevision)
        throw new AccessError(409, "STALE_REVISION");
      const form = submissionSchema.parse(app.draft);
      if (
        form.registrationNumber !==
        member.organization.registrationNumber?.toUpperCase()
      )
        throw new AccessError(400, "ORGANIZATION_REGISTRATION_MISMATCH");
      if (
        await tx.dpaRequest.count({
          where: { applicationId: id, status: "SENT" },
        })
      )
        throw new AccessError(409, "INFORMATION_RESPONSE_REQUIRED");
      const docs = await validateDocuments(
        tx,
        id,
        form.documentIds,
        this.runtime(),
      );
      const last = await tx.registrationApplicationVersion.findFirst({
        where: { applicationId: id },
        orderBy: { version: "desc" },
        select: { version: true },
      });
      const version = await tx.registrationApplicationVersion.create({
        data: {
          ...snapshotData(form),
          applicationId: id,
          submittedById: actor.user.id,
          version: (last?.version ?? 0) + 1,
          submittedAt: new Date(),
        },
      });
      await tx.documentAttachment.createMany({
        data: docs.map((doc) => ({
          documentId: doc.id,
          applicationVersionId: version.id,
          label: doc.purpose,
        })),
      });
      await tx.dpaRequest.updateMany({
        where: { applicationId: id, status: "RESPONDED" },
        data: { status: "CLOSED" },
      });
      await this.transition(
        tx,
        actor,
        app,
        "SUBMITTED",
        "Organization submitted a registration version",
        {
          submittedAt: new Date(),
          submittedById: actor.user.id,
          reviewerId: null,
          reviewedAt: null,
          documentsComplete: false,
        },
      );
      await tx.organization.update({
        where: { id: app.organizationId },
        data: { status: "PENDING_APPROVAL", revision: { increment: 1 } },
      });
      return tx.registrationApplication.findUniqueOrThrow({ where: { id } });
    });
  }
  async queue(actor: Principal, query: Record<string, unknown>) {
    requireGlobalPermission(actor, "registrations.review");
    const status =
      query.status === undefined
        ? undefined
        : z
            .enum([
              "SUBMITTED",
              "UNDER_REVIEW",
              "MORE_INFO_REQUIRED",
              "RETURNED",
              "APPROVED",
              "REJECTED",
              "PENDING_FEE",
              "ISSUED",
            ])
            .parse(query.status);
    return this.db.registrationApplication.findMany({
      where: { status: status ?? { not: "DRAFT" } },
      select: {
        id: true,
        reference: true,
        status: true,
        organizationId: true,
        reviewerId: true,
        revision: true,
        submittedAt: true,
        organization: { select: { name: true, registrationNumber: true } },
      },
      ...pageQuery(query),
      orderBy: { submittedAt: "desc" },
    });
  }
  async assign(actor: Principal, id: string, input: unknown) {
    requireGlobalPermission(actor, "registrations.review");
    const data = z
      .object({
        expectedRevision: revision,
        reviewerId: z.string().min(1).max(200),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const app = await tx.registrationApplication.findUnique({
        where: { id },
      });
      if (!app) throw new AccessError(404, "NOT_FOUND");
      if (!["SUBMITTED", "UNDER_REVIEW"].includes(app.status))
        throw new AccessError(409, "APPLICATION_NOT_REVIEWABLE");
      if (app.revision !== data.expectedRevision)
        throw new AccessError(409, "STALE_REVISION");
      await independentReviewer(tx, actor, app.organizationId);
      const reviewer = await tx.userRole.findFirst({
        where: {
          userId: data.reviewerId,
          user: { status: "ACTIVE", emailVerified: true, deletedAt: null },
          role: {
            scope: "GLOBAL",
            rolePermission_role: {
              some: { permission: { code: "registrations.review" } },
            },
          },
        },
      });
      if (
        !reviewer ||
        app.submittedById === data.reviewerId ||
        (await tx.organizationMembership.findUnique({
          where: {
            organizationId_userId: {
              organizationId: app.organizationId,
              userId: data.reviewerId,
            },
          },
        }))
      )
        throw new AccessError(400, "INVALID_OR_CONFLICTED_REVIEWER");
      await this.transition(
        tx,
        actor,
        app,
        "UNDER_REVIEW",
        "Reviewer assigned",
        { reviewerId: data.reviewerId },
      );
      await audit(
        tx,
        actor,
        "registration.reviewer_assigned",
        "RegistrationApplication",
        id,
        app.organizationId,
        { reviewerId: data.reviewerId },
      );
      return tx.registrationApplication.findUniqueOrThrow({ where: { id } });
    });
  }
  async reviewable(
    tx: Tx,
    actor: Principal,
    id: string,
    expectedRevision: number,
  ) {
    requireGlobalPermission(actor, "registrations.review");
    const app = await tx.registrationApplication.findUnique({ where: { id } });
    if (!app) throw new AccessError(404, "NOT_FOUND");
    if (app.status !== "UNDER_REVIEW" || app.reviewerId !== actor.user.id)
      throw new AccessError(409, "ASSIGNED_REVIEW_REQUIRED");
    if (app.revision !== expectedRevision)
      throw new AccessError(409, "STALE_REVISION");
    if (app.submittedById === actor.user.id)
      throw new AccessError(403, "REVIEWER_CONFLICT_OF_INTEREST");
    await independentReviewer(tx, actor, app.organizationId);
    const version = await tx.registrationApplicationVersion.findFirst({
      where: { applicationId: id },
      orderBy: { version: "desc" },
    });
    if (!version) throw new AccessError(409, "SUBMISSION_VERSION_REQUIRED");
    return { app, version };
  }
  async requestInfo(actor: Principal, id: string, input: unknown) {
    const data = z
      .object({
        expectedRevision: revision,
        subject: z.string().trim().min(3).max(200),
        body: z.string().trim().min(3).max(10000),
        dueAt: z.iso.datetime().optional(),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const { app } = await this.reviewable(
        tx,
        actor,
        id,
        data.expectedRevision,
      );
      const request = await tx.dpaRequest.create({
        data: {
          applicationId: id,
          organizationId: app.organizationId,
          recipientId: app.submittedById,
          createdById: actor.user.id,
          reference: await nextReference(tx, "REQ"),
          subject: data.subject,
          body: data.body,
          dueAt: data.dueAt ? new Date(data.dueAt) : undefined,
          status: "SENT",
          sentAt: new Date(),
        },
      });
      await this.transition(
        tx,
        actor,
        app,
        "MORE_INFO_REQUIRED",
        "Reviewer requested additional information",
      );
      await notifyOrganization(
        tx,
        app.organizationId,
        "Additional registration information requested",
        "DpaRequest",
        request.id,
      );
      return request;
    });
  }
  async respond(actor: Principal, requestId: string, input: unknown) {
    const data = z
      .object({
        body: z.string().trim().min(3).max(10000),
        documentIds: z.array(z.uuid()).max(20).default([]),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const request = await tx.dpaRequest.findUnique({
        where: { id: requestId },
      });
      if (!request?.applicationId || !request.organizationId)
        throw new AccessError(404, "NOT_FOUND");
      await organizationGuard(
        tx,
        actor,
        request.organizationId,
        "requests.respond",
      );
      if (!["SENT", "RESPONDED"].includes(request.status))
        throw new AccessError(409, "REQUEST_CLOSED");
      const app = await tx.registrationApplication.findUniqueOrThrow({
        where: { id: request.applicationId },
      });
      if (app.status !== "MORE_INFO_REQUIRED")
        throw new AccessError(409, "REQUEST_NOT_AWAITING_RESPONSE");
      const docs = await tx.document.findMany({
        where: { applicationId: app.id, id: { in: data.documentIds } },
      });
      if (
        docs.length !== data.documentIds.length ||
        docs.some(
          (d) =>
            d.scanStatus !== "CLEAN" &&
            !(
              this.runtime().allowUnscanned &&
              d.scanStatus === "LOCAL_UNSCANNED"
            ),
        )
      )
        throw new AccessError(400, "INVALID_RESPONSE_DOCUMENT");
      const response = await tx.dpaRequestResponse.create({
        data: { requestId, authorId: actor.user.id, body: data.body },
      });
      if (docs.length)
        await tx.documentAttachment.createMany({
          data: docs.map((d) => ({
            requestResponseId: response.id,
            documentId: d.id,
          })),
        });
      await tx.dpaRequest.update({
        where: { id: requestId },
        data: { status: "RESPONDED" },
      });
      await audit(
        tx,
        actor,
        "registration.information_response_added",
        "DpaRequestResponse",
        response.id,
        request.organizationId,
        { requestId },
      );
      return response;
    });
  }
  async decide(actor: Principal, id: string, input: unknown) {
    const data = z
      .object({
        expectedRevision: revision,
        decision: z.enum(["APPROVED", "REJECTED", "RETURNED"]),
        notes: z.string().trim().min(3).max(10000),
        documentsComplete: z.boolean(),
        acknowledgeUnscanned: z.boolean().default(false),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const { app, version } = await this.reviewable(
        tx,
        actor,
        id,
        data.expectedRevision,
      );
      const attachments = await tx.documentAttachment.findMany({
        where: { applicationVersionId: version.id },
        select: { documentId: true },
      });
      if (data.documentsComplete) {
        const docs = await validateDocuments(
          tx,
          id,
          attachments.map((a) => a.documentId),
          this.runtime(),
        );
        if (
          data.decision === "APPROVED" &&
          docs.some((d) => d.scanStatus === "LOCAL_UNSCANNED") &&
          !data.acknowledgeUnscanned
        )
          throw new AccessError(
            400,
            "UNSCANNED_DEVELOPMENT_DOCUMENTS_REQUIRE_ACKNOWLEDGEMENT",
          );
      }
      if (data.decision === "APPROVED" && !data.documentsComplete)
        throw new AccessError(400, "COMPLETE_DOCUMENT_REVIEW_REQUIRED");
      await tx.applicationReview.create({
        data: {
          versionId: version.id,
          reviewerId: actor.user.id,
          decision: data.decision,
          notes: data.notes,
        },
      });
      await audit(
        tx,
        actor,
        "registration.review_decided",
        "RegistrationApplication",
        id,
        app.organizationId,
        {
          versionId: version.id,
          decision: data.decision,
          documentsComplete: data.documentsComplete,
          unscannedAcknowledged: data.acknowledgeUnscanned,
        },
      );
      await this.transition(tx, actor, app, data.decision, data.notes, {
        documentsComplete: data.documentsComplete,
        reviewedAt: new Date(),
        ...(data.decision === "APPROVED" ? { approvedAt: new Date() } : {}),
      });
      if (data.decision === "APPROVED") {
        const {
          organizationName,
          organizationType,
          contactName,
          contactPosition,
          contactEmail,
          contactPhone,
          accuracyDeclaration,
          reviewAcknowledged,
          furtherInformationAcknowledged,
          declarantName,
          declarantPosition,
          signature,
          declarationDate,
          submittedAt,
          id: versionId,
          version: versionNumber,
          applicationId,
          submittedById,
          createdAt,
          ...profile
        } = version;
        await tx.organization.update({
          where: { id: app.organizationId },
          data: {
            ...profile,
            name: organizationName!,
            type: organizationType,
            status: "REGISTERED",
            revision: { increment: 1 },
          },
        });
        await tx.organizationContact.updateMany({
          where: {
            organizationId: app.organizationId,
            kind: "REPRESENTATIVE",
            active: true,
          },
          data: { active: false },
        });
        await tx.organizationContact.create({
          data: {
            organizationId: app.organizationId,
            kind: "REPRESENTATIVE",
            name: contactName!,
            position: contactPosition,
            email: contactEmail,
            phone: contactPhone,
          },
        });
      } else
        await tx.organization.update({
          where: { id: app.organizationId },
          data: {
            status: data.decision === "RETURNED" ? "RETURNED" : "REJECTED",
            revision: { increment: 1 },
          },
        });
      await notifyOrganization(
        tx,
        app.organizationId,
        `Registration ${data.decision.toLowerCase()}`,
        "RegistrationApplication",
        id,
      );
      return tx.registrationApplication.findUniqueOrThrow({ where: { id } });
    });
  }
}
