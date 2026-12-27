import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { ContentService } from "./content-service";
import { ContactService } from "../contact/contact-service";
import { createSecurity } from "../../middleware/security";
import { publicLimiter } from "../../lib/public-limiter";
export function supportingPublicRouter(services: () => AuthServices) {
  const r = Router(),
    s = () => new ContentService(services().prisma);
  r.use(publicLimiter(120, 60000), (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  r.get("/news", async (req, res) =>
    res.json({ articles: await s().publicNews(req.query) }),
  );
  r.get("/news/:slug", async (req, res) =>
    res.json(
      await s().article(
        z
          .string()
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
          .max(150)
          .parse(req.params.slug),
      ),
    ),
  );
  r.get("/privacy-policies", async (req, res) =>
    res.json({ policies: await s().publicPolicies(req.query) }),
  );
  r.get("/privacy-policies/:id", async (req, res) =>
    res.json(await s().publicPolicy(z.uuid().parse(req.params.id))),
  );
  r.get("/organizations", async (req, res) =>
    res.json({ organizations: await s().directory(req.query) }),
  );
  r.get("/organizations/:id", async (req, res) =>
    res.json(await s().directory(req.query, z.uuid().parse(req.params.id))),
  );
  r.get("/organizations/:id/privacy-policies", async (req, res) =>
    res.json({
      policies: await s().publicPolicies(
        req.query,
        z.uuid().parse(req.params.id),
      ),
    }),
  );
  r.post(
    "/contact-enquiries",
    publicLimiter(5, 15 * 60000),
    createSecurity(services).writeOrigin,
    async (req, res) =>
      res
        .status(201)
        .json(await new ContactService(services().prisma).create(req.body)),
  );
  return r;
}
export function contentRouter(services: () => AuthServices) {
  const r = Router(),
    s = () => new ContentService(services().prisma),
    id = (v: unknown) => z.uuid().parse(v);
  r.post("/staff/news", async (req, res) =>
    res.status(201).json(await s().createNews(principal(res), req.body)),
  );
  r.get("/staff/news", async (req, res) =>
    res.json({ articles: await s().staffNews(principal(res), req.query) }),
  );
  r.patch("/staff/news/:id", async (req, res) =>
    res.json(await s().editNews(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/news/:id/publish", async (req, res) =>
    res.json(
      await s().publish(principal(res), "news", id(req.params.id), req.body),
    ),
  );
  r.post("/staff/news/:id/archive", async (req, res) =>
    res.json(
      await s().publish(
        principal(res),
        "news",
        id(req.params.id),
        req.body,
        true,
      ),
    ),
  );
  r.post("/organizations/:id/privacy-policies", async (req, res) =>
    res
      .status(201)
      .json(
        await s().createPolicy(principal(res), id(req.params.id), req.body),
      ),
  );
  r.get("/organizations/:id/privacy-policies", async (req, res) =>
    res.json({
      policies: await s().policies(
        principal(res),
        id(req.params.id),
        req.query,
      ),
    }),
  );
  r.patch("/privacy-policies/:id", async (req, res) =>
    res.json(await s().editPolicy(principal(res), id(req.params.id), req.body)),
  );
  r.post("/privacy-policies/:id/publish", async (req, res) =>
    res.json(
      await s().publish(
        principal(res),
        "policies",
        id(req.params.id),
        req.body,
      ),
    ),
  );
  r.post("/privacy-policies/:id/archive", async (req, res) =>
    res.json(
      await s().publish(
        principal(res),
        "policies",
        id(req.params.id),
        req.body,
        true,
      ),
    ),
  );
  r.post("/staff/privacy-policies/:id/archive", async (req, res) =>
    res.json(
      await s().publish(
        principal(res),
        "policies",
        id(req.params.id),
        req.body,
        true,
        true,
      ),
    ),
  );
  return r;
}
