import { randomUUID, createHash } from "node:crypto";
import { z } from "zod";
import type { PrismaClient, Document } from "../../generated/prisma/client";
import type { Principal } from "../access/access-service";
import { AccessError, requireGlobalPermission } from "../access/access-service";
import {
  organizationGuard,
  independentReviewer,
  transaction,
  audit,
  notifyOrganization,
  type Db,
  type Tx,
} from "../../lib/workflows";
import { nextReference } from "../../lib/references";
import {
  validateFile,
  documentDto,
  type DocumentRuntime,
} from "../documents/document-service";
import {
  fail,
  revision,
  reason,
  requestBody,
  replyBody,
  checkRevision,
  type RegulatoryKind,
} from "./regulatory-schema";
export type Scope = {
  kind: RegulatoryKind;
  id: string;
  organizationId: string;
  status: string;
  revision: number;
  reviewerId: string | null;
};
export const contextWhere = (c: Scope) =>
  c.kind === "compliance"
    ? { submissionId: c.id }
    : c.kind === "breaches"
      ? { breachId: c.id }
      : { correctiveActionId: c.id };
export const organizationPermission = (kind: RegulatoryKind) =>
  kind === "breaches" ? "breaches.submit" : "compliance.submit";
export const staffPermission = (kind: RegulatoryKind) =>
  kind === "breaches" ? "breaches.review" : "compliance.review";
export const openScope = (c: Scope) =>
  c.kind === "compliance"
    ? c.status === "UNDER_REVIEW"
    : c.kind === "breaches"
      ? ["UNDER_ASSESSMENT", "FOLLOW_UP_REQUIRED"].includes(c.status)
      : !["VERIFIED", "CLOSED"].includes(c.status);
export class RegulatoryService {
  constructor(
    public db: PrismaClient,
    public runtime: () => DocumentRuntime,
  ) {}
  async scope(db: Db, kind: RegulatoryKind, id: string): Promise<Scope> {
    if (kind === "compliance") {
      const c = await db.complianceSubmission.findUnique({ where: { id } });
      if (!c) fail("NOT_FOUND", 404);
      return { ...c, kind };
    }
    if (kind === "breaches") {
      const c = await db.dataBreachReport.findUnique({ where: { id } });
      if (!c) fail("NOT_FOUND", 404);
      return { ...c, kind, reviewerId: c.assignedReviewerId };
    }
    const c = await db.correctiveAction.findUnique({
      where: { id },
      include: { review: { include: { submission: true } } },
    });
    if (!c) fail("NOT_FOUND", 404);
    return {
      ...c,
      kind,
      reviewerId: c.reviewerId ?? c.review.submission.reviewerId,
    };
  }
  async staff(db: Db, a: Principal, c: Scope, assigned = false) {
    requireGlobalPermission(a, staffPermission(c.kind));
    await independentReviewer(db, a, c.organizationId);
    if (c.status === "DRAFT") fail("NOT_FOUND", 404);
    if (assigned && c.reviewerId !== a.user.id)
      fail("ASSIGNED_REVIEWER_REQUIRED", 403);
  }
  async read(
    db: Db,
    a: Principal,
    c: Scope,
  ): Promise<"ORGANIZATION" | "STAFF"> {
    // Staff roles never bypass a conflict by switching to the organization view.
    if (a.staff) {
      await this.staff(db, a, c);
      return "STAFF";
    }
    try {
      await organizationGuard(
        db,
        a,
        c.organizationId,
        organizationPermission(c.kind),
      );
      return "ORGANIZATION";
    } catch (e) {
      if (!(e instanceof AccessError)) throw e;
      fail("NOT_FOUND", 404);
    }
  }
  async organization(db: Db, a: Principal, c: Scope) {
    await organizationGuard(
      db,
      a,
      c.organizationId,
      organizationPermission(c.kind),
    );
  }
  async reviewer(
    db: Db,
    a: Principal,
    organizationId: string,
    userId: string,
    permission: "compliance.review" | "breaches.review",
  ) {
    const u = await db.userRole.findFirst({
      where: {
        userId,
        user: { status: "ACTIVE", emailVerified: true, deletedAt: null },
        role: {
          scope: "GLOBAL",
          rolePermission_role: { some: { permission: { code: permission } } },
        },
      },
    });
    if (!u) fail("REVIEWER_UNAVAILABLE", 400);
    await independentReviewer(
      db,
      { ...a, user: { ...a.user, id: userId } },
      organizationId,
    );
  }
  async notify(tx: Tx, c: Scope, title: string) {
    await notifyOrganization(
      tx,
      c.organizationId,
      title,
      c.kind === "compliance"
        ? "ComplianceSubmission"
        : c.kind === "breaches"
          ? "DataBreachReport"
          : "CorrectiveAction",
      c.id,
      c.kind === "breaches" ? "BREACH" : "COMPLIANCE",
    );
  }
  async bytes(d: Pick<Document, "storageKey" | "sizeBytes" | "sha256">) {
    let b: Buffer;
    try {
      b = await this.runtime().storage.get(d.storageKey);
    } catch {
      fail("DOCUMENT_STORAGE_UNAVAILABLE", 503);
    }
    if (
      BigInt(b.length) !== d.sizeBytes ||
      createHash("sha256").update(b).digest("hex") !== d.sha256
    )
      fail("DOCUMENT_INTEGRITY_MISMATCH");
    return b;
  }
  async checkFiles(docs: Document[], decision = false, acknowledge = false) {
    for (const d of docs) {
      if (
        d.scanStatus !== "CLEAN" &&
        !(this.runtime().allowUnscanned && d.scanStatus === "LOCAL_UNSCANNED")
      )
        fail("DOCUMENT_SCAN_REQUIRED");
      if (decision && d.scanStatus === "LOCAL_UNSCANNED" && !acknowledge)
        fail("UNSCANNED_ACKNOWLEDGEMENT_REQUIRED");
      await this.bytes(d);
    }
  }
  async evidence(
    db: Db,
    c: Scope,
    ids: string[],
    purpose: string,
    ownerId?: string,
  ) {
    const docs = await db.document.findMany({
      where: {
        ...contextWhere(c),
        organizationId: c.organizationId,
        id: { in: ids },
        purpose,
        ...(ownerId ? { uploadedById: ownerId } : {}),
      },
    });
    if (docs.length !== ids.length) fail("INVALID_REGULATORY_DOCUMENT", 400);
    await this.checkFiles(docs);
    return docs;
  }
  async attached(db: Db, c: Scope, acknowledge = false) {
    const docs = await db.document.findMany({
      where: { ...contextWhere(c), documentAttachment_document: { some: {} } },
    });
    await this.checkFiles(docs, true, acknowledge);
    return docs;
  }
  async uploadAllowed(db: Db, a: Principal, c: Scope, purpose: string) {
    await this.organization(db, a, c);
    if (
      purpose === "COMPLIANCE_EVIDENCE" &&
      c.kind === "compliance" &&
      c.status === "DRAFT"
    )
      return;
    if (
      purpose === "BREACH_EVIDENCE" &&
      c.kind === "breaches" &&
      c.status === "DRAFT"
    )
      return;
    if (
      purpose === "CORRECTIVE_EVIDENCE" &&
      c.kind === "corrective-actions" &&
      ["OPEN", "IN_PROGRESS"].includes(c.status)
    )
      return;
    if (
      purpose === "REGULATORY_RESPONSE" &&
      c.kind !== "corrective-actions" &&
      openScope(c)
    ) {
      await organizationGuard(db, a, c.organizationId, "requests.respond");
      if (
        await db.dpaRequest.count({
          where: {
            ...(c.kind === "compliance"
              ? { submissionId: c.id }
              : { breachId: c.id }),
            status: "SENT",
          },
        })
      )
        return;
    }
    fail("UPLOAD_NOT_ALLOWED", 403);
  }
  async upload(
    a: Principal,
    kind: RegulatoryKind,
    id: string,
    input: { fileName: string; mimeType: string; purpose: string },
    data: Buffer,
  ) {
    const c = await this.scope(this.db, kind, id);
    await this.uploadAllowed(this.db, a, c, input.purpose);
    validateFile(input.fileName, input.mimeType, data);
    const scanStatus = await this.runtime().scanner.scan(data);
    if (scanStatus === "INFECTED") fail("DOCUMENT_REJECTED_BY_SCANNER", 422);
    if (
      scanStatus !== "CLEAN" &&
      !(this.runtime().allowUnscanned && scanStatus === "LOCAL_UNSCANNED")
    )
      fail("DOCUMENT_SCANNER_UNAVAILABLE", 503);
    const storageKey = kind + "/" + id + "/" + randomUUID() + ".bin";
    await this.runtime().storage.put(storageKey, data);
    try {
      return await transaction(this.db, async (tx) => {
        const current = await this.scope(tx, kind, id);
        await this.uploadAllowed(tx, a, current, input.purpose);
        if ((await tx.document.count({ where: contextWhere(c) })) >= 100)
          fail("REGULATORY_DOCUMENT_LIMIT");
        const d = await tx.document.create({
          data: {
            ...input,
            ...contextWhere(c),
            organizationId: c.organizationId,
            uploadedById: a.user.id,
            storageKey,
            sizeBytes: BigInt(data.length),
            sha256: createHash("sha256").update(data).digest("hex"),
            scanStatus,
          },
        });
        await audit(
          tx,
          a,
          "regulatory.document_uploaded",
          "Document",
          d.id,
          c.organizationId,
          { kind, purpose: input.purpose, scanStatus },
        );
        return documentDto(d);
      });
    } catch (e) {
      try {
        await this.runtime().storage.remove(storageKey);
      } catch {
        console.error("Uncommitted regulatory upload requires cleanup");
      }
      throw e;
    }
  }
  async documents(a: Principal, kind: RegulatoryKind, id: string) {
    const c = await this.scope(this.db, kind, id),
      view = await this.read(this.db, a, c);
    return (
      await this.db.document.findMany({
        where: {
          ...contextWhere(c),
          ...(view === "STAFF"
            ? { documentAttachment_document: { some: {} } }
            : {}),
        },
        orderBy: { uploadedAt: "asc" },
        take: 100,
      })
    ).map(documentDto);
  }
  async download(
    a: Principal,
    kind: RegulatoryKind,
    id: string,
    documentId: string,
  ) {
    const c = await this.scope(this.db, kind, id),
      view = await this.read(this.db, a, c);
    const d = await this.db.document.findFirst({
      where: {
        id: documentId,
        ...contextWhere(c),
        ...(view === "STAFF"
          ? { documentAttachment_document: { some: {} } }
          : {}),
      },
    });
    if (!d) fail("NOT_FOUND", 404);
    await this.checkFiles([d]);
    return { fileName: d.fileName, bytes: await this.bytes(d) };
  }
  async rescan(
    a: Principal,
    kind: RegulatoryKind,
    id: string,
    documentId: string,
  ) {
    const c = await this.scope(this.db, kind, id);
    await this.staff(this.db, a, c, true);
    if (!openScope(c)) fail("REVIEW_NOT_OPEN");
    const d = await this.db.document.findFirst({
      where: {
        id: documentId,
        ...contextWhere(c),
        documentAttachment_document: { some: {} },
      },
    });
    if (!d) fail("NOT_FOUND", 404);
    const scanStatus = await this.runtime().scanner.scan(await this.bytes(d));
    return transaction(this.db, async (tx) => {
      const current = await this.scope(tx, kind, id);
      await this.staff(tx, a, current, true);
      if (!openScope(current)) fail("REVIEW_NOT_OPEN");
      await tx.document.update({
        where: { id: documentId },
        data: { scanStatus },
      });
      await audit(
        tx,
        a,
        "regulatory.document_rescanned",
        "Document",
        documentId,
        c.organizationId,
        { scanStatus },
      );
      return { id: documentId, scanStatus };
    });
  }
  async requestTransition(
    tx: Tx,
    a: Principal,
    c: Scope,
    waiting: boolean,
    action: string,
  ) {
    if (c.kind === "corrective-actions") fail("INVALID_REQUEST_TARGET", 400);
    if (c.kind === "compliance") {
      const s = await tx.complianceSubmission.update({
        where: { id: c.id, revision: c.revision },
        data: { revision: { increment: 1 } },
      });
      await audit(
        tx,
        a,
        action,
        "ComplianceSubmission",
        c.id,
        c.organizationId,
      );
      return s.revision;
    }
    const toStatus = waiting ? "FOLLOW_UP_REQUIRED" : "UNDER_ASSESSMENT";
    const b = await tx.dataBreachReport.update({
      where: { id: c.id, revision: c.revision },
      data: { status: toStatus, revision: { increment: 1 } },
    });
    if (c.status !== toStatus)
      await tx.breachStatusHistory.create({
        data: {
          breachId: c.id,
          actorId: a.user.id,
          fromStatus: c.status as "UNDER_ASSESSMENT" | "FOLLOW_UP_REQUIRED",
          toStatus,
          reason: action,
        },
      });
    await audit(tx, a, action, "DataBreachReport", c.id, c.organizationId);
    return b.revision;
  }
  async request(
    a: Principal,
    kind: RegulatoryKind,
    id: string,
    input: unknown,
  ) {
    const v = requestBody.parse(input);
    return transaction(this.db, async (tx) => {
      const c = await this.scope(tx, kind, id);
      await this.staff(tx, a, c, true);
      requireGlobalPermission(a, "requests.manage");
      checkRevision(c.revision, v.expectedRevision);
      if (kind === "corrective-actions" || !openScope(c))
        fail("REQUEST_NOT_ALLOWED");
      const r = await tx.dpaRequest.create({
        data: {
          reference: await nextReference(tx, "REQ"),
          organizationId: c.organizationId,
          ...(kind === "compliance" ? { submissionId: id } : { breachId: id }),
          createdById: a.user.id,
          subject: v.subject,
          body: v.body,
          dueAt: new Date(v.dueAt),
          sentAt: new Date(),
          status: "SENT",
        },
      });
      const revision = await this.requestTransition(
        tx,
        a,
        c,
        true,
        "regulatory.information_requested",
      );
      await this.notify(tx, c, "Regulatory information requested");
      return { requestId: r.id, revision };
    });
  }
  async requestContext(db: Db, requestId: string) {
    const r = await db.dpaRequest.findUnique({ where: { id: requestId } });
    if (!r || (!r.submissionId && !r.breachId)) fail("NOT_FOUND", 404);
    const c = await this.scope(
      db,
      r.submissionId ? "compliance" : "breaches",
      (r.submissionId ?? r.breachId)!,
    );
    return { r, c };
  }
  async respond(a: Principal, requestId: string, input: unknown) {
    const v = replyBody.parse(input);
    return transaction(this.db, async (tx) => {
      const { r, c } = await this.requestContext(tx, requestId);
      await this.organization(tx, a, c);
      await organizationGuard(tx, a, c.organizationId, "requests.respond");
      checkRevision(c.revision, v.expectedRevision);
      if (!openScope(c) || r.status !== "SENT") fail("REQUEST_NOT_OPEN");
      await this.evidence(
        tx,
        c,
        v.documentIds,
        "REGULATORY_RESPONSE",
        a.user.id,
      );
      const response = await tx.dpaRequestResponse.create({
        data: { requestId, authorId: a.user.id, body: v.body },
      });
      if (v.documentIds.length)
        await tx.documentAttachment.createMany({
          data: v.documentIds.map((documentId) => ({
            documentId,
            requestResponseId: response.id,
          })),
        });
      await tx.dpaRequest.update({
        where: { id: requestId },
        data: { status: "RESPONDED" },
      });
      const pending = await tx.dpaRequest.count({
        where: {
          ...(c.kind === "compliance"
            ? { submissionId: c.id }
            : { breachId: c.id }),
          status: "SENT",
        },
      });
      const revision = await this.requestTransition(
        tx,
        a,
        c,
        pending > 0,
        "regulatory.response_received",
      );
      return { id: response.id, revision };
    });
  }
  async cancel(a: Principal, requestId: string, input: unknown) {
    const v = z
      .object({ expectedRevision: revision, reason })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const { r, c } = await this.requestContext(tx, requestId);
      await this.staff(tx, a, c, true);
      requireGlobalPermission(a, "requests.manage");
      checkRevision(c.revision, v.expectedRevision);
      if (!openScope(c) || r.status !== "SENT") fail("REQUEST_NOT_OPEN");
      await tx.dpaRequest.update({
        where: { id: requestId },
        data: { status: "CANCELLED" },
      });
      const pending = await tx.dpaRequest.count({
        where: {
          ...(c.kind === "compliance"
            ? { submissionId: c.id }
            : { breachId: c.id }),
          status: "SENT",
        },
      });
      await audit(
        tx,
        a,
        "regulatory.request_cancelled",
        "DpaRequest",
        r.id,
        c.organizationId,
        { reason: v.reason },
      );
      return {
        revision: await this.requestTransition(
          tx,
          a,
          c,
          pending > 0,
          "regulatory.request_cancelled",
        ),
      };
    });
  }
  async requests(db: Db, c: Scope) {
    if (c.kind === "corrective-actions") return [];
    return db.dpaRequest.findMany({
      where:
        c.kind === "compliance" ? { submissionId: c.id } : { breachId: c.id },
      select: {
        id: true,
        reference: true,
        subject: true,
        body: true,
        status: true,
        dueAt: true,
        sentAt: true,
        dpaRequestResponse_request: {
          select: {
            id: true,
            body: true,
            createdAt: true,
            documentAttachment_requestResponse: {
              select: { documentId: true },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  }
  async pending(db: Db, c: Scope) {
    if (c.kind === "corrective-actions") return 0;
    return db.dpaRequest.count({
      where: {
        ...(c.kind === "compliance"
          ? { submissionId: c.id }
          : { breachId: c.id }),
        status: "SENT",
      },
    });
  }
}
