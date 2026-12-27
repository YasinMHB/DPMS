import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { RegistrationService } from "./registration-service";
import type { DocumentRuntime } from "../documents/document-service";
export function registrationRouter(
  services: () => AuthServices,
  runtime: () => DocumentRuntime,
) {
  const router = Router(),
    service = () => new RegistrationService(services().prisma, runtime);
  router.post("/organizations/:id/registrations", async (req, res) => {
    z.object({})
      .strict()
      .parse(req.body ?? {});
    res
      .status(201)
      .json(
        await service().create(principal(res), z.uuid().parse(req.params.id)),
      );
  });
  router.get("/organizations/:id/registrations", async (req, res) =>
    res.json({
      applications: await service().list(
        principal(res),
        z.uuid().parse(req.params.id),
        req.query,
      ),
    }),
  );
  router.get("/registrations/:id", async (req, res) =>
    res.json(
      await service().get(principal(res), z.uuid().parse(req.params.id)),
    ),
  );
  router.patch("/registrations/:id/draft", async (req, res) =>
    res.json(
      await service().save(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  router.post("/registrations/:id/submit", async (req, res) =>
    res.json(
      await service().submit(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  router.post("/registration-requests/:id/responses", async (req, res) =>
    res
      .status(201)
      .json(
        await service().respond(
          principal(res),
          z.uuid().parse(req.params.id),
          req.body,
        ),
      ),
  );
  router.get("/staff/registrations/summary", async (_req, res) =>
    res.json(await service().queueSummary(principal(res))),
  );
  router.get("/staff/registrations", async (req, res) =>
    res.json({
      applications: await service().queue(principal(res), req.query),
    }),
  );
  router.get("/staff/registrations/:id/field-reviews", async (req, res) =>
    res.json(
      await service().fieldReview(
        principal(res),
        z.uuid().parse(req.params.id),
      ),
    ),
  );
  router.post("/staff/registrations/:id/field-reviews", async (req, res) =>
    res.json(
      await service().fieldReview(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  router.post("/staff/registrations/:id/assign", async (req, res) =>
    res.json(
      await service().assign(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  router.post(
    "/staff/registrations/:id/information-requests",
    async (req, res) =>
      res
        .status(201)
        .json(
          await service().requestInfo(
            principal(res),
            z.uuid().parse(req.params.id),
            req.body,
          ),
        ),
  );
  router.post("/staff/registrations/:id/decision", async (req, res) =>
    res.json(
      await service().decide(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  return router;
}
