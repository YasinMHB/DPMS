import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { ContactService } from "./contact-service";
export function contactRouter(services: () => AuthServices) {
  const r = Router(),
    s = () => new ContactService(services().prisma),
    id = (v: unknown) => z.uuid().parse(v);
  r.post("/contact-enquiries", async (req, res) =>
    res.status(201).json(await s().create(req.body, principal(res))),
  );
  r.get("/contact-enquiries", async (req, res) =>
    res.json({ enquiries: await s().list(principal(res), req.query) }),
  );
  r.get("/contact-enquiries/:id", async (req, res) =>
    res.json(await s().get(principal(res), id(req.params.id))),
  );
  r.get("/staff/contact-enquiries", async (req, res) =>
    res.json({ enquiries: await s().list(principal(res), req.query, true) }),
  );
  r.post("/staff/contact-enquiries/:id/assign", async (req, res) =>
    res.json(await s().assign(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/contact-enquiries/:id/responses", async (req, res) =>
    res
      .status(201)
      .json(await s().respond(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/contact-enquiries/:id/close", async (req, res) =>
    res.json(await s().close(principal(res), id(req.params.id), req.body)),
  );
  return r;
}
