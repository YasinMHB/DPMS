import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { NotificationService } from "./notification-service";
import type { WorkflowDelivery } from "./workflow-delivery";
export function notificationRouter(
  services: () => AuthServices,
  delivery: () => WorkflowDelivery,
) {
  const r = Router(),
    s = () => new NotificationService(services().prisma, !!delivery().sms);
  r.get("/notifications", async (req, res) =>
    res.json(await s().list(principal(res), req.query)),
  );
  r.post("/notifications/:id/read", async (req, res) => {
    z.object({})
      .strict()
      .parse(req.body ?? {});
    res.json(await s().read(principal(res), z.uuid().parse(req.params.id)));
  });
  r.get("/notification-preferences", async (_req, res) =>
    res.json(await s().preferences(principal(res))),
  );
  r.patch("/notification-preferences", async (req, res) =>
    res.json(await s().savePreferences(principal(res), req.body)),
  );
  return r;
}
