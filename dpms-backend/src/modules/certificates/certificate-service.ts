import { randomUUID, createHash } from "node:crypto";
import { z } from "zod";
import {
  Prisma,
  type Certificate,
  type PrismaClient,
} from "../../generated/prisma/client";
import { certificatePolicy } from "../../config/certificates-env";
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
  pageQuery,
  type Db,
} from "../../lib/workflows";
import { nextReference } from "../../lib/references";
import { effectiveCertificateStatus } from "../../lib/certificates";
import {
  validateDocuments,
  type DocumentRuntime,
} from "../documents/document-service";
import { draftSchema, formFields } from "../registrations/registration-schema";
import { feeSettlement, renewalParent } from "./certificate-policy";

export const certificateDto = (certificate: Certificate, now = new Date()) => ({
  id: certificate.id,
  certificateNumber: certificate.certificateNumber,
  verificationReference: certificate.verificationReference,
  organizationId: certificate.organizationId,
  organizationName: certificate.organizationName,
  organizationRegistrationNumber: certificate.organizationRegistrationNumber,
  applicationId: certificate.applicationId,
  issuedAt: certificate.issuedAt,
  expiresAt: certificate.expiresAt,
  status: effectiveCertificateStatus(certificate, now),
  storedStatus: certificate.status,
  revision: certificate.revision,
  supersededById: certificate.supersededById,
});
export const certificateIdentifier = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[A-Za-z0-9 -]+$/)
  .transform((v) => v.toUpperCase());

export class CertificateService {
  constructor(
    private db: PrismaClient,
    private documents: () => DocumentRuntime,
    private policy = certificatePolicy(),
  ) {}
  private async evidence(
    docs: Array<{
      storageKey: string;
      sha256: string | null;
      sizeBytes: bigint;
    }>,
  ) {
    for (const doc of docs) {
      let bytes: Buffer;
      try {
        bytes = await this.documents().storage.get(doc.storageKey);
      } catch {
        throw new AccessError(503, "SUPPORTING_DOCUMENT_UNAVAILABLE");
      }
      if (
        BigInt(bytes.length) !== doc.sizeBytes ||
        createHash("sha256").update(bytes).digest("hex") !== doc.sha256
      )
        throw new AccessError(409, "SUPPORTING_DOCUMENT_INTEGRITY_MISMATCH");
    }
  }
  private async readable(actor: Principal, id: string) {
    const cert = await this.db.certificate.findUnique({ where: { id } });
    if (!cert) throw new AccessError(404, "NOT_FOUND");
    try {
      await organizationGuard(
        this.db,
        actor,
        cert.organizationId,
        "certificates.read",
      );
      return cert;
    } catch (error) {
      if (!(error instanceof AccessError)) throw error;
    }
    if (!actor.staff) throw new AccessError(404, "NOT_FOUND");
    requireGlobalPermission(actor, "certificates.read");
    return cert;
  }
  async get(actor: Principal, id: string) {
    const cert = await this.readable(actor, id);
    const [history, application, successor] = await Promise.all([
      this.db.certificateStatusHistory.findMany({
        where: { certificateId: id },
        orderBy: { createdAt: "asc" },
      }),
      this.db.registrationApplication.findUniqueOrThrow({
        where: { id: cert.applicationId },
        select: { reference: true, kind: true, renewalOfId: true },
      }),
      cert.supersededById
        ? this.db.certificate.findUnique({
            where: { id: cert.supersededById },
            select: { certificateNumber: true },
          })
        : null,
    ]);
    return {
      ...certificateDto(cert),
      history,
      application,
      supersededByNumber: successor?.certificateNumber ?? null,
    };
  }
  async byNumber(actor: Principal, value: unknown) {
    const number = certificateIdentifier.parse(value);
    const rows = await this.db.$queryRaw<
      Array<{ id: string }>
    >`SELECT id FROM "Certificate" WHERE upper("certificateNumber")=${number} LIMIT 1`;
    if (!rows.length) throw new AccessError(404, "NOT_FOUND");
    return this.get(actor, rows[0].id);
  }
  async list(
    actor: Principal,
    query: Record<string, unknown>,
    organizationId?: string,
  ) {
    if (organizationId)
      await organizationGuard(
        this.db,
        actor,
        organizationId,
        "certificates.read",
      );
    else requireGlobalPermission(actor, "certificates.read");
    const status = z
        .enum(["ACTIVE", "EXPIRED", "SUSPENDED", "REVOKED", "SUPERSEDED"])
        .optional()
        .parse(query.status),
      now = new Date();
    const filter: Prisma.CertificateWhereInput = {
      ...(organizationId ? { organizationId } : {}),
      ...(status === "ACTIVE"
        ? { status: "ACTIVE", expiresAt: { gt: now } }
        : status === "EXPIRED"
          ? { status: "ACTIVE", expiresAt: { lte: now } }
          : status
            ? { status }
            : {}),
    };
    return (
      await this.db.certificate.findMany({
        where: filter,
        ...pageQuery(query),
        orderBy: [{ issuedAt: "desc" }, { id: "desc" }],
      })
    ).map((c) => certificateDto(c, now));
  }
  async eligibility(actor: Principal, id: string) {
    requireGlobalPermission(actor, "certificates.issue");
    return transaction(this.db, async (tx) => {
      const application = await tx.registrationApplication.findUnique({
        where: { id },
        include: { organization: true },
      });
      if (!application) throw new AccessError(404, "NOT_FOUND");
      await independentReviewer(tx, actor, application.organizationId);
      const existing = await tx.certificate.findUnique({
        where: { applicationId: id },
        select: { id: true, certificateNumber: true },
      });
      const blockers: string[] = [];
      if (!["APPROVED", "PENDING_FEE"].includes(application.status))
        blockers.push("APPLICATION_NOT_APPROVED");
      if (!application.approvedAt || !application.documentsComplete)
        blockers.push("COMPLETE_APPROVAL_REQUIRED");
      if (
        application.organization.status !== "REGISTERED" ||
        application.organization.archivedAt ||
        !application.organization.name ||
        !application.organization.registrationNumber
      )
        blockers.push("ORGANIZATION_NOT_ELIGIBLE");
      const version = await tx.registrationApplicationVersion.findFirst({
        where: { applicationId: id },
        orderBy: { version: "desc" },
        include: {
          applicationReview_version: { orderBy: { reviewedAt: "desc" } },
          documentAttachment_applicationVersion: {
            select: { documentId: true },
          },
        },
      });
      if (
        !version ||
        version.applicationReview_version[0]?.decision !== "APPROVED" ||
        !version.organizationName ||
        !version.registrationNumber
      )
        blockers.push("APPROVED_VERSION_REQUIRED");
      else {
        try {
          const docs = await validateDocuments(
            tx,
            id,
            version.documentAttachment_applicationVersion.map(
              (a) => a.documentId,
            ),
            this.documents(),
          );
          await this.evidence(docs);
        } catch (error) {
          if (error instanceof AccessError) blockers.push(error.code);
          else throw error;
        }
      }
      if (application.kind === "RENEWAL") {
        if (!application.renewalOfId) blockers.push("RENEWAL_PARENT_REQUIRED");
        else
          try {
            await renewalParent(
              tx,
              application.renewalOfId,
              application.organizationId,
            );
          } catch (error) {
            if (error instanceof AccessError) blockers.push(error.code);
            else throw error;
          }
      }
      const fees = await feeSettlement(tx, id, this.policy.paymentProviders);
      blockers.push(...fees.blockers);
      if (existing) blockers.push("CERTIFICATE_ALREADY_ISSUED");
      return {
        applicationId: id,
        revision: application.revision,
        eligible: blockers.length === 0,
        blockers: [...new Set(blockers)],
        fees,
        existingCertificate: existing,
      };
    });
  }
  async hold(actor: Principal, id: string, input: unknown) {
    requireGlobalPermission(actor, "certificates.issue");
    const data = z
      .object({
        expectedRevision: z.number().int().min(0),
        reason: z.string().trim().min(3).max(5000),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const app = await tx.registrationApplication.findUnique({
        where: { id },
      });
      if (!app) throw new AccessError(404, "NOT_FOUND");
      await independentReviewer(tx, actor, app.organizationId);
      if (app.status !== "APPROVED" || app.revision !== data.expectedRevision)
        throw new AccessError(409, "APPROVED_CURRENT_APPLICATION_REQUIRED");
      if (!app.approvedAt || !app.documentsComplete)
        throw new AccessError(409, "COMPLETE_APPROVAL_REQUIRED");
      const fees = await feeSettlement(tx, id, this.policy.paymentProviders);
      if (fees.settled) throw new AccessError(409, "FEE_ALREADY_SETTLED");
      await tx.registrationApplication.update({
        where: { id },
        data: { status: "PENDING_FEE", revision: { increment: 1 } },
      });
      await tx.applicationStatusHistory.create({
        data: {
          applicationId: id,
          actorId: actor.user.id,
          fromStatus: "APPROVED",
          toStatus: "PENDING_FEE",
          reason: data.reason,
        },
      });
      await audit(
        tx,
        actor,
        "certificate.held_for_fee",
        "RegistrationApplication",
        id,
        app.organizationId,
      );
      return {
        applicationId: id,
        status: "PENDING_FEE",
        revision: app.revision + 1,
      };
    });
  }
  async issue(actor: Principal, id: string, input: unknown) {
    requireGlobalPermission(actor, "certificates.issue");
    const data = z
      .object({
        expectedRevision: z.number().int().min(0),
        expiresAt: z.iso.datetime(),
        reason: z.string().trim().min(3).max(5000),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const app = await tx.registrationApplication.findUnique({
        where: { id },
        include: { organization: true },
      });
      if (!app) throw new AccessError(404, "NOT_FOUND");
      await independentReviewer(tx, actor, app.organizationId);
      const existing = await tx.certificate.findUnique({
        where: { applicationId: id },
      });
      if (existing) {
        if (existing.expiresAt.getTime() !== new Date(data.expiresAt).getTime())
          throw new AccessError(
            409,
            "CERTIFICATE_ALREADY_ISSUED_WITH_DIFFERENT_TERMS",
          );
        return { created: false, certificate: certificateDto(existing) };
      }
      const now = new Date(),
        expiresAt = new Date(data.expiresAt);
      if (expiresAt <= now)
        throw new AccessError(400, "FUTURE_EXPIRY_REQUIRED");
      if (app.revision !== data.expectedRevision)
        throw new AccessError(409, "STALE_REVISION");
      if (
        !["APPROVED", "PENDING_FEE"].includes(app.status) ||
        !app.approvedAt ||
        !app.documentsComplete
      )
        throw new AccessError(409, "COMPLETE_APPROVAL_REQUIRED");
      if (
        app.organization.archivedAt ||
        app.organization.status !== "REGISTERED" ||
        !app.organization.name ||
        !app.organization.registrationNumber
      )
        throw new AccessError(409, "ORGANIZATION_NOT_ELIGIBLE");
      const version = await tx.registrationApplicationVersion.findFirst({
        where: { applicationId: id },
        orderBy: { version: "desc" },
        include: {
          applicationReview_version: { orderBy: { reviewedAt: "desc" } },
          documentAttachment_applicationVersion: {
            select: { documentId: true },
          },
        },
      });
      if (
        !version ||
        version.applicationReview_version[0]?.decision !== "APPROVED" ||
        !version.organizationName ||
        !version.registrationNumber
      )
        throw new AccessError(409, "APPROVED_VERSION_REQUIRED");
      const docs = await validateDocuments(
        tx,
        id,
        version.documentAttachment_applicationVersion.map((a) => a.documentId),
        this.documents(),
      );
      await this.evidence(docs);
      const fees = await feeSettlement(
        tx,
        id,
        this.policy.paymentProviders,
        now,
      );
      if (!fees.settled)
        throw new AccessError(409, "SETTLED_REQUIRED_FEE_MISSING");
      const parent =
        app.kind === "RENEWAL" && app.renewalOfId
          ? await renewalParent(tx, app.renewalOfId, app.organizationId)
          : null;
      if (app.kind === "RENEWAL" && !parent)
        throw new AccessError(409, "RENEWAL_PARENT_REQUIRED");
      if (parent && expiresAt <= parent.expiresAt)
        throw new AccessError(400, "RENEWAL_MUST_EXTEND_EXPIRY");
      const certificate = await tx.certificate.create({
        data: {
          applicationId: id,
          organizationId: app.organizationId,
          issuedById: actor.user.id,
          certificateNumber: await nextReference(tx, "DPA-CERT"),
          verificationReference: "VER-" + randomUUID().toUpperCase(),
          issuedAt: now,
          expiresAt,
          organizationName: app.organization.name,
          organizationRegistrationNumber: app.organization.registrationNumber,
        },
      });
      await tx.certificateStatusHistory.create({
        data: {
          certificateId: certificate.id,
          actorId: actor.user.id,
          toStatus: "ACTIVE",
          reason: data.reason,
          effectiveAt: now,
        },
      });
      await tx.registrationApplication.update({
        where: { id },
        data: { status: "ISSUED", revision: { increment: 1 } },
      });
      await tx.applicationStatusHistory.create({
        data: {
          applicationId: id,
          actorId: actor.user.id,
          fromStatus: app.status,
          toStatus: "ISSUED",
          reason: "Approved documents and required fee settlement verified",
        },
      });
      if (parent) {
        await tx.certificate.update({
          where: { id: parent.id },
          data: {
            status: "SUPERSEDED",
            supersededById: certificate.id,
            revision: { increment: 1 },
          },
        });
        await tx.certificateStatusHistory.create({
          data: {
            certificateId: parent.id,
            actorId: actor.user.id,
            fromStatus: parent.status,
            toStatus: "SUPERSEDED",
            reason: `Replaced by ${certificate.certificateNumber}`,
            effectiveAt: now,
          },
        });
        await audit(
          tx,
          actor,
          "certificate.superseded",
          "Certificate",
          parent.id,
          app.organizationId,
          { replacementId: certificate.id },
        );
      }
      await audit(
        tx,
        actor,
        "certificate.issued",
        "Certificate",
        certificate.id,
        app.organizationId,
        { applicationId: id, certificateNumber: certificate.certificateNumber },
      );
      await notifyOrganization(
        tx,
        app.organizationId,
        "Certificate issued",
        "Certificate",
        certificate.id,
        "CERTIFICATE",
      );
      return { created: true, certificate: certificateDto(certificate) };
    });
  }
  async changeStatus(actor: Principal, id: string, input: unknown) {
    requireGlobalPermission(actor, "certificates.issue");
    const data = z
      .object({
        expectedRevision: z.number().int().min(0),
        status: z.enum(["ACTIVE", "SUSPENDED", "REVOKED"]),
        reason: z.string().trim().min(3).max(5000),
        endsAt: z.iso.datetime().optional(),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const certificate = await tx.certificate.findUnique({ where: { id } });
      if (!certificate) throw new AccessError(404, "NOT_FOUND");
      await independentReviewer(tx, actor, certificate.organizationId);
      if (certificate.revision !== data.expectedRevision)
        throw new AccessError(409, "STALE_REVISION");
      if (!(
        (certificate.status === "ACTIVE" &&
          ["SUSPENDED", "REVOKED"].includes(data.status)) ||
        (certificate.status === "SUSPENDED" &&
          ["ACTIVE", "REVOKED"].includes(data.status))
      ))
        throw new AccessError(409, "INVALID_CERTIFICATE_TRANSITION");
      if (
        data.endsAt &&
        (data.status !== "SUSPENDED" || new Date(data.endsAt) <= new Date())
      )
        throw new AccessError(400, "INVALID_SUSPENSION_END");
      const updated = await tx.certificate.update({
        where: { id },
        data: { status: data.status, revision: { increment: 1 } },
      });
      await tx.certificateStatusHistory.create({
        data: {
          certificateId: id,
          actorId: actor.user.id,
          fromStatus: certificate.status,
          toStatus: data.status,
          reason: data.reason,
          effectiveAt: new Date(),
          endsAt: data.endsAt ? new Date(data.endsAt) : null,
        },
      });
      await audit(
        tx,
        actor,
        "certificate.status_changed",
        "Certificate",
        id,
        certificate.organizationId,
        { from: certificate.status, to: data.status },
      );
      await notifyOrganization(
        tx,
        certificate.organizationId,
        `Certificate status ${data.status.toLowerCase()}`,
        "Certificate",
        id,
        "CERTIFICATE",
      );
      return certificateDto(updated);
    });
  }
  async renew(actor: Principal, id: string, input: unknown) {
    z.object({})
      .strict()
      .parse(input ?? {});
    return transaction(this.db, async (tx) => {
      const certificate = await tx.certificate.findUnique({ where: { id } });
      if (!certificate) throw new AccessError(404, "NOT_FOUND");
      const member = await organizationGuard(
        tx,
        actor,
        certificate.organizationId,
        "registrations.submit",
      );
      await renewalParent(tx, id, member.organizationId);
      const version = await tx.registrationApplicationVersion.findFirst({
        where: { applicationId: certificate.applicationId },
        orderBy: { version: "desc" },
      });
      const raw: Record<string, unknown> = {};
      if (version)
        for (const key of Object.keys(formFields.shape)) {
          const value = (version as unknown as Record<string, unknown>)[key];
          if (value !== null && value !== undefined)
            raw[key] =
              value instanceof Date ? value.toISOString().slice(0, 10) : value;
        }
      Object.assign(raw, {
        organizationName: member.organization.name,
        registrationNumber: member.organization.registrationNumber,
        accuracyDeclaration: false,
        reviewAcknowledged: false,
        furtherInformationAcknowledged: false,
        documentIds: [],
      });
      delete raw.signature;
      delete raw.declarationDate;
      const draft = draftSchema.parse(raw);
      const app = await tx.registrationApplication.create({
        data: {
          kind: "RENEWAL",
          renewalOfId: id,
          organizationId: certificate.organizationId,
          submittedById: actor.user.id,
          reference: await nextReference(tx, "REN"),
          draft,
        },
      });
      await tx.applicationStatusHistory.create({
        data: {
          applicationId: app.id,
          actorId: actor.user.id,
          toStatus: "DRAFT",
          reason: `Renewal of ${certificate.certificateNumber}`,
        },
      });
      await audit(
        tx,
        actor,
        "certificate.renewal_started",
        "RegistrationApplication",
        app.id,
        certificate.organizationId,
        { renewalOfId: id },
      );
      return app;
    });
  }
  async publicLookup(input: unknown) {
    const value = certificateIdentifier.parse(input);
    const records = await this.db.$queryRaw<
      Array<
        Pick<
          Certificate,
          | "certificateNumber"
          | "organizationName"
          | "organizationRegistrationNumber"
          | "issuedAt"
          | "expiresAt"
          | "status"
        >
      >
    >`SELECT "certificateNumber","organizationName","organizationRegistrationNumber","issuedAt","expiresAt",status FROM "Certificate" WHERE upper("certificateNumber")=${value} OR upper("verificationReference")=${value} LIMIT 2`;
    if (!records.length) throw new AccessError(404, "CERTIFICATE_NOT_FOUND");
    if (records.length !== 1)
      throw new AccessError(409, "AMBIGUOUS_CERTIFICATE_REFERENCE");
    const cert = records[0];
    if (!cert.organizationName)
      throw new AccessError(503, "CERTIFICATE_RECORD_INCOMPLETE");
    return {
      certificateNumber: cert.certificateNumber,
      organizationName: cert.organizationName,
      organizationRegistrationNumber: cert.organizationRegistrationNumber,
      issuedAt: cert.issuedAt,
      expiresAt: cert.expiresAt,
      status: effectiveCertificateStatus(cert),
    };
  }
}
