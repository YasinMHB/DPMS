import express, { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import type { DocumentRuntime } from "../documents/document-service";
import { RegulatoryService } from "./regulatory-service";
import { kindSchema, fail } from "./regulatory-schema";
export function regulatoryRouter(
  services: () => AuthServices,
  runtime: () => DocumentRuntime,
) {
  const r = Router(),
    s = () => new RegulatoryService(services().prisma, runtime);
  r.post("/regulatory-requests/:id/responses", async (req, res) =>
    res
      .status(201)
      .json(
        await s().respond(
          principal(res),
          z.uuid().parse(req.params.id),
          req.body,
        ),
      ),
  );
  r.post("/staff/regulatory-requests/:id/cancel", async (req, res) =>
    res.json(
      await s().cancel(principal(res), z.uuid().parse(req.params.id), req.body),
    ),
  );
  r.post("/staff/regulatory/:kind/:id/information-requests", async (req, res) =>
    res
      .status(201)
      .json(
        await s().request(
          principal(res),
          kindSchema.parse(req.params.kind),
          z.uuid().parse(req.params.id),
          req.body,
        ),
      ),
  );
  r.post(
    "/regulatory/:kind/:id/documents",
    express.raw({
      type: "application/octet-stream",
      limit: "5mb",
      inflate: false,
    }),
    async (req, res) => {
      if (!Buffer.isBuffer(req.body)) fail("OCTET_STREAM_REQUIRED", 415);
      let fileName: string;
      try {
        fileName = decodeURIComponent(
          z.string().max(600).parse(req.headers["x-file-name"]),
        );
      } catch {
        fail("INVALID_FILE_NAME", 400);
      }
      res
        .status(201)
        .json(
          await s().upload(
            principal(res),
            kindSchema.parse(req.params.kind),
            z.uuid().parse(req.params.id),
            {
              fileName,
              mimeType: z.string().max(100).parse(req.headers["x-file-type"]),
              purpose: z
                .enum([
                  "COMPLIANCE_EVIDENCE",
                  "BREACH_EVIDENCE",
                  "CORRECTIVE_EVIDENCE",
                  "REGULATORY_RESPONSE",
                ])
                .parse(req.headers["x-document-purpose"]),
            },
            req.body,
          ),
        );
    },
  );
  r.get("/regulatory/:kind/:id/documents", async (req, res) =>
    res.json({
      documents: await s().documents(
        principal(res),
        kindSchema.parse(req.params.kind),
        z.uuid().parse(req.params.id),
      ),
    }),
  );
  r.get(
    "/regulatory/:kind/:id/documents/:documentId/content",
    async (req, res) => {
      const d = await s().download(
        principal(res),
        kindSchema.parse(req.params.kind),
        z.uuid().parse(req.params.id),
        z.uuid().parse(req.params.documentId),
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(d.fileName)}`,
      );
      res.type("application/octet-stream").send(d.bytes);
    },
  );
  r.post(
    "/staff/regulatory/:kind/:id/documents/:documentId/rescan",
    async (req, res) => {
      z.object({})
        .strict()
        .parse(req.body ?? {});
      res.json(
        await s().rescan(
          principal(res),
          kindSchema.parse(req.params.kind),
          z.uuid().parse(req.params.id),
          z.uuid().parse(req.params.documentId),
        ),
      );
    },
  );
  return r;
}
