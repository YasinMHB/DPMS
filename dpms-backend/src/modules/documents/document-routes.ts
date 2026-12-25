import express, { Router } from "express";
import { z } from "zod";
import { createHash } from "node:crypto";
import { principal, type AuthServices } from "../../middleware/security";
import {
  uploadDocument,
  readApplication,
  documentDto,
  type DocumentRuntime,
  editable,
} from "./document-service";
import { AccessError, requireGlobalPermission } from "../access/access-service";
import {
  transaction,
  organizationGuard,
  audit,
  independentReviewer,
  type Db,
} from "../../lib/workflows";
import type { Principal } from "../access/access-service";
async function rescanAccess(
  db: Db,
  actor: Principal,
  app: {
    id: string;
    organizationId: string;
    status: string;
    reviewerId: string | null;
  },
) {
  let member = false;
  try {
    await organizationGuard(
      db,
      actor,
      app.organizationId,
      "registrations.submit",
    );
    member = true;
  } catch (error) {
    if (!(error instanceof AccessError)) throw error;
  }
  if (member) {
    if (!editable(app.status))
      throw new AccessError(409, "APPLICATION_NOT_EDITABLE");
    return;
  }
  requireGlobalPermission(actor, "registrations.review");
  await independentReviewer(db, actor, app.organizationId);
  if (app.reviewerId !== actor.user.id || app.status !== "UNDER_REVIEW")
    throw new AccessError(409, "ASSIGNED_REVIEW_REQUIRED");
}
export function documentRouter(
  services: () => AuthServices,
  runtime: () => DocumentRuntime,
) {
  const router = Router();
  router.post(
    "/registrations/:id/documents",
    express.raw({
      type: "application/octet-stream",
      limit: "5mb",
      inflate: false,
    }),
    async (req, res) => {
      if (!Buffer.isBuffer(req.body))
        throw new AccessError(415, "OCTET_STREAM_REQUIRED");
      let fileName: string;
      try {
        fileName = decodeURIComponent(
          z.string().max(600).parse(req.headers["x-file-name"]),
        );
      } catch {
        throw new AccessError(400, "INVALID_FILE_NAME");
      }
      const mimeType = z.string().max(100).parse(req.headers["x-file-type"]),
        purpose = z.string().max(50).parse(req.headers["x-document-purpose"]);
      res
        .status(201)
        .json(
          await uploadDocument(
            services().prisma,
            principal(res),
            z.uuid().parse(req.params.id),
            { fileName, mimeType, purpose },
            req.body,
            runtime(),
          ),
        );
    },
  );
  router.get("/registrations/:id/documents", async (req, res) => {
    const id = z.uuid().parse(req.params.id);
    await readApplication(services().prisma, principal(res), id);
    res.json({
      documents: (
        await services().prisma.document.findMany({
          where: { applicationId: id },
          orderBy: { uploadedAt: "asc" },
          take: 100,
        })
      ).map(documentDto),
    });
  });
  router.get("/documents/:id/content", async (req, res) => {
    const doc = await services().prisma.document.findUnique({
      where: { id: z.uuid().parse(req.params.id) },
    });
    if (!doc?.applicationId) throw new AccessError(404, "NOT_FOUND");
    await readApplication(services().prisma, principal(res), doc.applicationId);
    if (
      doc.scanStatus !== "CLEAN" &&
      !(runtime().allowUnscanned && doc.scanStatus === "LOCAL_UNSCANNED")
    )
      throw new AccessError(409, "DOCUMENT_QUARANTINED");
    let buffer: Buffer;
    try {
      buffer = await runtime().storage.get(doc.storageKey);
    } catch {
      throw new AccessError(503, "DOCUMENT_STORAGE_UNAVAILABLE");
    }
    if (createHash("sha256").update(buffer).digest("hex") !== doc.sha256)
      throw new AccessError(409, "DOCUMENT_INTEGRITY_MISMATCH");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
    );
    res.type("application/octet-stream").send(buffer);
  });
  router.post("/documents/:id/rescan", async (req, res) => {
    const actor = principal(res),
      db = services().prisma;
    const doc = await db.document.findUnique({
      where: { id: z.uuid().parse(req.params.id) },
    });
    if (!doc?.applicationId) throw new AccessError(404, "NOT_FOUND");
    const app = await readApplication(db, actor, doc.applicationId);
    await rescanAccess(db, actor, app);
    const bytes = await runtime().storage.get(doc.storageKey);
    if (createHash("sha256").update(bytes).digest("hex") !== doc.sha256)
      throw new AccessError(409, "DOCUMENT_INTEGRITY_MISMATCH");
    const scanStatus = await runtime().scanner.scan(bytes);
    await transaction(db, async (tx) => {
      const current = await readApplication(tx, actor, app.id);
      await rescanAccess(tx, actor, current);
      await tx.document.update({ where: { id: doc.id }, data: { scanStatus } });
      await audit(
        tx,
        actor,
        "document.rescanned",
        "Document",
        doc.id,
        app.organizationId,
        { scanStatus },
      );
    });
    res.json({ id: doc.id, scanStatus });
  });
  return router;
}
