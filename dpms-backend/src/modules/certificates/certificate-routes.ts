import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { CertificateService } from "./certificate-service";
import type { DocumentRuntime } from "../documents/document-service";

/** Direct socket address only. Bounded single-process limiter; no header trust. */
export function publicCertificateLimiter(
  limit = 60,
  windowMs = 60000,
  clock = () => Date.now(),
): RequestHandler {
  const entries = new Map<string, { count: number; ends: number }>();
  return (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    const now = clock(),
      key = req.socket.remoteAddress ?? "unknown";
    let entry = entries.get(key);
    if (!entry || entry.ends <= now) {
      if (entries.size >= 10000) {
        for (const [id, value] of entries)
          if (value.ends <= now) entries.delete(id);
        if (entries.size >= 10000) {
          res.status(503).json({ error: "VERIFICATION_BUSY" });
          return;
        }
      }
      entry = { count: 0, ends: now + windowMs };
      entries.set(key, entry);
    }
    if (entry.count >= limit) {
      res.setHeader(
        "Retry-After",
        String(Math.max(1, Math.ceil((entry.ends - now) / 1000))),
      );
      res.status(429).json({ error: "TOO_MANY_VERIFICATIONS" });
      return;
    }
    entry.count++;
    res.setHeader("Cache-Control", "no-store");
    next();
  };
}
export function publicCertificateRouter(
  services: () => AuthServices,
  documents: () => DocumentRuntime,
) {
  const router = Router();
  router.use("/certificates", publicCertificateLimiter());
  router.get("/certificates/:reference", async (req, res) =>
    res.json(
      await new CertificateService(services().prisma, documents).publicLookup(
        req.params.reference,
      ),
    ),
  );
  return router;
}
export function certificateRouter(
  services: () => AuthServices,
  documents: () => DocumentRuntime,
) {
  const router = Router(),
    service = () => new CertificateService(services().prisma, documents);
  router.get("/organizations/:id/certificates", async (req, res) =>
    res.json({
      certificates: await service().list(
        principal(res),
        req.query,
        z.uuid().parse(req.params.id),
      ),
    }),
  );
  router.get("/certificates/by-number/:number", async (req, res) =>
    res.json(await service().byNumber(principal(res), req.params.number)),
  );
  router.get("/certificates/:id", async (req, res) =>
    res.json(
      await service().get(principal(res), z.uuid().parse(req.params.id)),
    ),
  );
  router.post("/certificates/:id/renewals", async (req, res) =>
    res
      .status(201)
      .json(
        await service().renew(
          principal(res),
          z.uuid().parse(req.params.id),
          req.body,
        ),
      ),
  );
  router.get("/staff/certificates", async (req, res) =>
    res.json({ certificates: await service().list(principal(res), req.query) }),
  );
  router.get(
    "/staff/registrations/:id/certificate-eligibility",
    async (req, res) =>
      res.json(
        await service().eligibility(
          principal(res),
          z.uuid().parse(req.params.id),
        ),
      ),
  );
  router.post("/staff/registrations/:id/hold-for-fee", async (req, res) =>
    res.json(
      await service().hold(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  router.post(
    "/staff/registrations/:id/issue-certificate",
    async (req, res) => {
      const result = await service().issue(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      );
      res.status(result.created ? 201 : 200).json(result.certificate);
    },
  );
  router.post("/staff/certificates/:id/status", async (req, res) =>
    res.json(
      await service().changeStatus(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  return router;
}
