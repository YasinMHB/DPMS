import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { ReportService, reportTypes } from "./report-service";
export function reportingRouter(services: () => AuthServices) {
  const r = Router(),
    s = () => new ReportService(services().prisma);
  r.get("/citizen/dashboard", async (_req, res) =>
    res.json(await s().citizenDashboard(principal(res))),
  );
  r.get("/organizations/:id/dashboard", async (req, res) =>
    res.json(
      await s().organizationDashboard(
        principal(res),
        z.uuid().parse(req.params.id),
      ),
    ),
  );
  r.get("/staff/dashboard", async (_req, res) =>
    res.json(await s().staffDashboard(principal(res))),
  );
  r.get("/staff/audit-logs", async (req, res) =>
    res.json({ events: await s().auditLogs(principal(res), req.query) }),
  );
  r.get("/staff/reports/:kind/preview", async (req, res) =>
    res.json({ rows: await s().preview(principal(res), z.enum(reportTypes).parse(req.params.kind), req.query) }),
  );
  r.post("/staff/reports/:kind/exports", async (req, res) => {
    const result = await s().export(
      principal(res),
      z.enum(reportTypes).parse(req.params.kind),
      req.body,
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="' + result.filename + '"',
    );
    res.type("text/csv; charset=utf-8").send(result.csv);
  });
  return r;
}
