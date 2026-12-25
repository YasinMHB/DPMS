import { randomUUID, createHash } from "node:crypto";
import { z } from "zod";
import type { PrismaClient, Document } from "../../generated/prisma/client";
import {
  AccessError,
  requireGlobalPermission,
  type Principal,
} from "../access/access-service";
import {
  organizationGuard,
  audit,
  transaction,
  type Tx,
  type Db,
} from "../../lib/workflows";
import { readDocumentSettings } from "../../config/documents-env";
import { LocalDocumentStorage, type DocumentStorage } from "./document-storage";
import { ClamAvScanner, type DocumentScanner } from "./document-scanner";
export type DocumentRuntime = {
  storage: DocumentStorage;
  scanner: DocumentScanner;
  allowUnscanned: boolean;
};
export function documentRuntime(): DocumentRuntime {
  const settings = readDocumentSettings();
  return {
    storage: new LocalDocumentStorage(),
    scanner:
      settings.DOCUMENT_SCAN_MODE === "clamav"
        ? new ClamAvScanner(settings.CLAMAV_HOST, settings.CLAMAV_PORT)
        : {
            async scan() {
              return "LOCAL_UNSCANNED";
            },
          },
    allowUnscanned:
      settings.NODE_ENV !== "production" &&
      settings.DOCUMENT_SCAN_MODE === "development",
  };
}
export const editable = (status: string) =>
  ["DRAFT", "RETURNED", "MORE_INFO_REQUIRED"].includes(status);
export const documentDto = (doc: Document) => ({
  id: doc.id,
  fileName: doc.fileName,
  mimeType: doc.mimeType,
  sizeBytes: doc.sizeBytes.toString(),
  purpose: doc.purpose,
  scanStatus: doc.scanStatus,
  uploadedAt: doc.uploadedAt,
});
export async function readApplication(db: Db, actor: Principal, id: string) {
  const app = await db.registrationApplication.findUnique({ where: { id } });
  if (!app) throw new AccessError(404, "NOT_FOUND");
  try {
    await organizationGuard(
      db,
      actor,
      app.organizationId,
      "organizations.read",
    );
    return app;
  } catch (error) {
    if (!(error instanceof AccessError)) throw error;
  }
  if (!actor.staff || app.status === "DRAFT")
    throw new AccessError(404, "NOT_FOUND");
  requireGlobalPermission(actor, "registrations.review");
  return app;
}
export function validateFile(fileName: string, mime: string, data: Buffer) {
  if (!data.length || data.length > 5 * 1024 * 1024)
    throw new AccessError(413, "INVALID_FILE_SIZE");
  if (
    !/^[\p{L}\p{N} ._()-]{1,180}$/u.test(fileName) ||
    fileName.startsWith(".") ||
    fileName.includes("..")
  )
    throw new AccessError(400, "INVALID_FILE_NAME");
  const pdf =
    mime === "application/pdf" &&
    /\.pdf$/i.test(fileName) &&
    data.subarray(0, 5).toString() === "%PDF-" &&
    data.subarray(-1024).includes(Buffer.from("%%EOF"));
  const png =
    mime === "image/png" &&
    /\.png$/i.test(fileName) &&
    data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg =
    mime === "image/jpeg" &&
    /\.jpe?g$/i.test(fileName) &&
    data[0] === 255 &&
    data[1] === 216 &&
    data[2] === 255 &&
    data.at(-2) === 255 &&
    data.at(-1) === 217;
  if (!pdf && !png && !jpeg)
    throw new AccessError(415, "UNSUPPORTED_OR_MISMATCHED_FILE");
}
export async function uploadDocument(
  db: PrismaClient,
  actor: Principal,
  applicationId: string,
  input: { fileName: string; mimeType: string; purpose: string },
  data: Buffer,
  runtime: DocumentRuntime,
) {
  const application = await db.registrationApplication.findUnique({
    where: { id: applicationId },
  });
  if (!application) throw new AccessError(404, "NOT_FOUND");
  await organizationGuard(
    db,
    actor,
    application.organizationId,
    "registrations.submit",
  );
  if (!editable(application.status))
    throw new AccessError(409, "APPLICATION_NOT_EDITABLE");
  const purpose = z
    .enum(["REGISTRATION_CERTIFICATE", "OPERATING_LICENSE", "OTHER"])
    .parse(input.purpose);
  validateFile(input.fileName, input.mimeType, data);
  const scan = await runtime.scanner.scan(data);
  if (scan === "INFECTED")
    throw new AccessError(422, "DOCUMENT_REJECTED_BY_SCANNER");
  if (
    scan !== "CLEAN" &&
    !(scan === "LOCAL_UNSCANNED" && runtime.allowUnscanned)
  )
    throw new AccessError(503, "DOCUMENT_SCANNER_UNAVAILABLE");
  const storageKey = `registrations/${applicationId}/${randomUUID()}.bin`;
  await runtime.storage.put(storageKey, data);
  try {
    return await transaction(db, async (tx) => {
      const current = await tx.registrationApplication.findUniqueOrThrow({
        where: { id: applicationId },
      });
      await organizationGuard(
        tx,
        actor,
        current.organizationId,
        "registrations.submit",
      );
      if (!editable(current.status))
        throw new AccessError(409, "APPLICATION_NOT_EDITABLE");
      if ((await tx.document.count({ where: { applicationId } })) >= 100)
        throw new AccessError(409, "APPLICATION_DOCUMENT_LIMIT");
      const doc = await tx.document.create({
        data: {
          ...input,
          purpose,
          storageKey,
          sizeBytes: BigInt(data.length),
          sha256: createHash("sha256").update(data).digest("hex"),
          scanStatus: scan,
          uploadedById: actor.user.id,
          applicationId,
          organizationId: application.organizationId,
        },
      });
      await audit(
        tx,
        actor,
        "document.uploaded",
        "Document",
        doc.id,
        application.organizationId,
        { applicationId, purpose, scanStatus: scan },
      );
      return documentDto(doc);
    });
  } catch (error) {
    try {
      await runtime.storage.remove(storageKey);
    } catch {
      console.error("Uncommitted upload cleanup requires maintenance");
    }
    throw error;
  }
}
export async function validateDocuments(
  tx: Tx,
  applicationId: string,
  ids: string[],
  runtime: Pick<DocumentRuntime, "allowUnscanned">,
) {
  const docs = await tx.document.findMany({
    where: { id: { in: ids }, applicationId },
  });
  if (
    docs.length !== ids.length ||
    !docs.some((d) => d.purpose === "REGISTRATION_CERTIFICATE") ||
    !docs.some((d) => d.purpose === "OPERATING_LICENSE")
  )
    throw new AccessError(400, "REQUIRED_APPLICATION_DOCUMENTS_MISSING");
  if (
    docs.some(
      (d) =>
        d.scanStatus !== "CLEAN" &&
        !(runtime.allowUnscanned && d.scanStatus === "LOCAL_UNSCANNED"),
    )
  )
    throw new AccessError(409, "DOCUMENT_SCAN_REQUIRED");
  return docs;
}
