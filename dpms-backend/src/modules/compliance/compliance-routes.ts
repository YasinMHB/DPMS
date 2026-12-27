import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import type { DocumentRuntime } from "../documents/document-service";
import { ComplianceService } from "./compliance-service";
export function complianceRouter(
  services: () => AuthServices,
  runtime: () => DocumentRuntime,
) {
  const r = Router(),
    s = () => new ComplianceService(services().prisma, runtime),
    id = (v: unknown) => z.uuid().parse(v);
  r.post("/staff/questionnaires", async (req, res) =>
    res
      .status(201)
      .json(await s().createQuestionnaire(principal(res), req.body)),
  );
  r.get("/staff/questionnaires", async (req, res) =>
    res.json({
      questionnaires: await s().questionnaires(principal(res), req.query),
    }),
  );
  r.post("/staff/questionnaires/:id/versions", async (req, res) =>
    res
      .status(201)
      .json(
        await s().newVersion(principal(res), id(req.params.id), req.body ?? {}),
      ),
  );
  r.get("/staff/questionnaire-versions/:id", async (req, res) =>
    res.json(await s().version(principal(res), id(req.params.id))),
  );
  r.patch("/staff/questionnaire-versions/:id", async (req, res) =>
    res.json(
      await s().saveVersion(principal(res), id(req.params.id), req.body),
    ),
  );
  r.post("/staff/questionnaire-versions/:id/publish", async (req, res) =>
    res.json(await s().publish(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/questionnaire-versions/:id/archive", async (req, res) =>
    res.json(
      await s().publish(principal(res), id(req.params.id), req.body, true),
    ),
  );
  r.get("/organizations/:id/questionnaire-versions", async (req, res) =>
    res.json({
      versions: await s().published(
        principal(res),
        id(req.params.id),
        req.query,
      ),
    }),
  );
  r.post("/organizations/:id/compliance-submissions", async (req, res) =>
    res
      .status(201)
      .json(await s().create(principal(res), id(req.params.id), req.body)),
  );
  r.get("/organizations/:id/compliance-submissions", async (req, res) =>
    res.json({
      submissions: await s().list(principal(res), req.query, id(req.params.id)),
    }),
  );
  r.get("/staff/compliance-submissions", async (req, res) =>
    res.json({ submissions: await s().list(principal(res), req.query) }),
  );
  r.get("/compliance-submissions/:id", async (req, res) =>
    res.json(await s().get(principal(res), id(req.params.id))),
  );
  r.patch("/compliance-submissions/:id/draft", async (req, res) =>
    res.json(await s().save(principal(res), id(req.params.id), req.body)),
  );
  r.post("/compliance-submissions/:id/submit", async (req, res) =>
    res.json(await s().submit(principal(res), id(req.params.id), req.body)),
  );
  r.post("/compliance-submissions/:id/revisions", async (req, res) =>
    res
      .status(201)
      .json(await s().revise(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/compliance-submissions/:id/assign", async (req, res) =>
    res.json(await s().assign(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/compliance-submissions/:id/assessments", async (req, res) =>
    res
      .status(201)
      .json(
        await s().review(principal(res), id(req.params.id), req.body, true),
      ),
  );
  r.post("/staff/compliance-submissions/:id/reviews", async (req, res) =>
    res
      .status(201)
      .json(await s().review(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/compliance-reviews/:id/corrective-actions", async (req, res) =>
    res
      .status(201)
      .json(
        await s().createAction(principal(res), id(req.params.id), req.body),
      ),
  );
  r.get("/organizations/:id/corrective-actions", async (req, res) =>
    res.json({
      actions: await s().actions(principal(res), req.query, id(req.params.id)),
    }),
  );
  r.get("/staff/corrective-actions", async (req, res) =>
    res.json({ actions: await s().actions(principal(res), req.query) }),
  );
  r.get("/corrective-actions/:id", async (req, res) =>
    res.json(await s().actionGet(principal(res), id(req.params.id))),
  );
  r.post("/corrective-actions/:id/progress", async (req, res) =>
    res.json(await s().progress(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/corrective-actions/:id/assign", async (req, res) =>
    res.json(
      await s().actionAssign(principal(res), id(req.params.id), req.body),
    ),
  );
  r.post("/staff/corrective-actions/:id/review", async (req, res) =>
    res.json(await s().verify(principal(res), id(req.params.id), req.body)),
  );
  return r;
}
