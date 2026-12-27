import express, { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { FinanceService } from "./finance-service";
import type { FinanceRuntime } from "./payment-gateway";
import { AccessError } from "../access/access-service";
export function financeWebhookRouter(
  services: () => AuthServices,
  runtime: () => FinanceRuntime,
) {
  const r = Router();
  r.post(
    "/payments/webhooks/:provider",
    express.raw({ type: "application/json", limit: "256kb", inflate: false }),
    async (req, res) => {
      if (!Buffer.isBuffer(req.body))
        throw new AccessError(415, "JSON_BYTES_REQUIRED");
      res.json(
        await new FinanceService(services().prisma, runtime).webhook(
          z
            .string()
            .regex(/^[a-z0-9_-]{1,50}$/)
            .parse(req.params.provider),
          req.body,
          req.headers,
        ),
      );
    },
  );
  return r;
}
export function financeRouter(
  services: () => AuthServices,
  runtime: () => FinanceRuntime,
) {
  const r = Router(),
    s = () => new FinanceService(services().prisma, runtime),
    id = (v: unknown) => z.uuid().parse(v);
  r.get("/finance/capabilities", (_req, res) => res.json(s().capabilities()));
  r.get("/staff/fee-schedules", async (req, res) =>
    res.json({ fees: await s().fees(principal(res), req.query) }),
  );
  r.post("/staff/fee-schedules", async (req, res) =>
    res.status(201).json(await s().createFee(principal(res), req.body)),
  );
  r.post("/staff/fee-schedules/:id/publish", async (req, res) =>
    res.json(await s().publishFee(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/fee-schedules/:id/archive", async (req, res) =>
    res.json(
      await s().publishFee(principal(res), id(req.params.id), req.body, true),
    ),
  );
  r.post("/staff/registrations/:id/invoices", async (req, res) =>
    res
      .status(201)
      .json(
        await s().createInvoice(principal(res), id(req.params.id), req.body),
      ),
  );
  r.post("/staff/invoices/:id/issue", async (req, res) =>
    res.json(
      await s().issueInvoice(principal(res), id(req.params.id), req.body),
    ),
  );
  r.post("/staff/invoices/:id/void", async (req, res) =>
    res.json(
      await s().issueInvoice(principal(res), id(req.params.id), req.body, true),
    ),
  );
  r.get("/staff/invoices", async (req, res) =>
    res.json({ invoices: await s().list(principal(res), req.query) }),
  );
  r.get("/organizations/:id/invoices", async (req, res) =>
    res.json({
      invoices: await s().list(principal(res), req.query, id(req.params.id)),
    }),
  );
  r.get("/invoices/:id", async (req, res) =>
    res.json(await s().get(principal(res), id(req.params.id))),
  );
  r.post("/invoices/:id/payments", async (req, res) =>
    res.json(await s().initiate(principal(res), id(req.params.id), req.body)),
  );
  r.post("/staff/payments/:id/reconcile", async (req, res) =>
    res.json(await s().reconcile(principal(res), id(req.params.id), req.body)),
  );
  r.get("/receipts/:id", async (req, res) =>
    res.json(await s().receipt(principal(res), id(req.params.id))),
  );
  return r;
}
