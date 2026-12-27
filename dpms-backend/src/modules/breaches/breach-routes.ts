import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import type { DocumentRuntime } from "../documents/document-service";
import { BreachService } from "./breach-service";
export function breachRouter(
  services: () => AuthServices,
  runtime: () => DocumentRuntime,
) {
  const r = Router(),
    s = () => new BreachService(services().prisma, runtime),
    id = (v: unknown) => z.uuid().parse(v);
  r.post("/organizations/:id/breaches", async (req, res) =>
    res
      .status(201)
      .json(
        await s().create(principal(res), id(req.params.id), req.body ?? {}),
      ),
  );
  r.get("/organizations/:id/breaches", async (req, res) =>
    res.json({
      breaches: await s().list(principal(res), req.query, id(req.params.id)),
    }),
  );
  r.get("/staff/breaches", async (req, res) =>
    res.json({ breaches: await s().list(principal(res), req.query) }),
  );
  r.get("/breaches/:id", async (req, res) =>
    res.json(await s().get(principal(res), id(req.params.id))),
  );
  r.patch("/breaches/:id/draft", async (req, res) =>
    res.json(await s().save(principal(res), id(req.params.id), req.body)),
  );
  r.post("/breaches/:id/submit", async (req, res) =>
    res.json(await s().submit(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/breaches/:id/assign", async (req, res) =>
    res.json(await s().assign(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/breaches/:id/assessments", async (req, res) =>
    res
      .status(201)
      .json(await s().assess(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/breaches/:id/close", async (req, res) =>
    res.json(await s().close(principal(res), id(req.params.id), req.body)),
  );
  return r;
}
