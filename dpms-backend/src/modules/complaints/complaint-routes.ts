import express, { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { ComplaintService } from "./complaint-service";
import type { DocumentRuntime } from "../documents/document-service";
import { AccessError } from "../access/access-service";
export function complaintRouter(
  services: () => AuthServices,
  runtime: () => DocumentRuntime,
) {
  const router = Router(),
    service = () => new ComplaintService(services().prisma, runtime);
  const id = (value: unknown) => z.uuid().parse(value);
  router.get("/complaint-categories", async (_req, res) =>
    res.json({
      categories: await services().prisma.complaintCategory.findMany({
        where: { active: true },
        select: { id: true, code: true, name: true },
        orderBy: { code: "asc" },
      }),
    }),
  );
  router.post("/complaints", async (req, res) =>
    res
      .status(201)
      .json(await service().create(principal(res), req.body ?? {})),
  );
  router.get("/complaints", async (req, res) =>
    res.json({
      complaints: await service().list(principal(res), req.query, "CITIZEN"),
    }),
  );
  router.get("/staff/complaints", async (req, res) =>
    res.json({
      complaints: await service().list(principal(res), req.query, "STAFF"),
    }),
  );
  router.get("/organizations/:id/complaints", async (req, res) =>
    res.json({
      complaints: await service().list(
        principal(res),
        req.query,
        "ORGANIZATION",
        id(req.params.id),
      ),
    }),
  );
  router.get("/complaints/:id", async (req, res) =>
    res.json(await service().get(principal(res), id(req.params.id))),
  );
  router.get("/complaints/:id/documents", async (req, res) =>
    res.json({
      documents: await service().documents(principal(res), id(req.params.id)),
    }),
  );
  router.patch("/complaints/:id/draft", async (req, res) =>
    res.json(await service().save(principal(res), id(req.params.id), req.body)),
  );
  router.post("/complaints/:id/submit", async (req, res) =>
    res.json(
      await service().submit(principal(res), id(req.params.id), req.body),
    ),
  );
  router.post("/complaint-requests/:id/responses", async (req, res) =>
    res
      .status(201)
      .json(
        await service().respond(principal(res), id(req.params.id), req.body),
      ),
  );
  router.post("/staff/complaint-requests/:id/cancel", async (req, res) =>
    res.json(
      await service().cancelRequest(
        principal(res),
        id(req.params.id),
        req.body,
      ),
    ),
  );
  router.post("/staff/complaints/:id/assign", async (req, res) =>
    res.json(
      await service().assign(principal(res), id(req.params.id), req.body),
    ),
  );
  router.post("/staff/complaints/:id/actions", async (req, res) =>
    res.json(
      await service().action(principal(res), id(req.params.id), req.body),
    ),
  );
  router.post("/staff/complaints/:id/disclosure", async (req, res) =>
    res.json(
      await service().disclose(principal(res), id(req.params.id), req.body),
    ),
  );
  router.post("/staff/complaints/:id/information-requests", async (req, res) =>
    res
      .status(201)
      .json(
        await service().requestInfo(
          principal(res),
          id(req.params.id),
          req.body,
        ),
      ),
  );
  router.post("/staff/complaints/:id/notes", async (req, res) =>
    res
      .status(201)
      .json(await service().note(principal(res), id(req.params.id), req.body)),
  );
  router.post("/staff/complaints/:id/decision", async (req, res) =>
    res.json(
      await service().decide(principal(res), id(req.params.id), req.body),
    ),
  );
  router.post(
    "/complaints/:id/documents",
    express.raw({
      type: "application/octet-stream",
      limit: "5mb",
      inflate: false,
    }),
    async (req, res) => {
      if (!Buffer.isBuffer(req.body))
        throw new AccessError(415, "OCTET_STREAM_REQUIRED");
      let name: string;
      try {
        name = decodeURIComponent(
          z.string().max(600).parse(req.headers["x-file-name"]),
        );
      } catch {
        throw new AccessError(400, "INVALID_FILE_NAME");
      }
      res
        .status(201)
        .json(
          await service().upload(
            principal(res),
            id(req.params.id),
            name,
            z.string().max(100).parse(req.headers["x-file-type"]),
            z
              .enum([
                "COMPLAINT_EVIDENCE",
                "COMPLAINT_RESPONSE",
                "INVESTIGATION",
              ])
              .parse(req.headers["x-document-purpose"]),
            req.body,
          ),
        );
    },
  );
  router.get(
    "/complaints/:id/documents/:documentId/content",
    async (req, res) => {
      const d = await service().download(
        principal(res),
        id(req.params.id),
        id(req.params.documentId),
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(d.fileName)}`,
      );
      res.type("application/octet-stream").send(d.bytes);
    },
  );
  router.post(
    "/staff/complaints/:id/documents/:documentId/rescan",
    async (req, res) => {
      z.object({})
        .strict()
        .parse(req.body ?? {});
      res.json(
        await service().rescan(
          principal(res),
          id(req.params.id),
          id(req.params.documentId),
        ),
      );
    },
  );
  return router;
}
