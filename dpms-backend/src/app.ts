import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { toNodeHandler } from "better-auth/node";
import { ZodError } from "zod";
import { getAuth } from "./modules/auth/auth";
import { getPrisma } from "./lib/prisma";
import {
  accessRouter,
  type AuthServices,
} from "./modules/access/access-routes";
import { AccessError } from "./modules/access/access-service";
import { createSecurity } from "./middleware/security";
import { organizationRouter } from "./modules/organizations/organization-routes";
import { registrationRouter } from "./modules/registrations/registration-routes";
import { documentRouter } from "./modules/documents/document-routes";
import { complaintRouter } from "./modules/complaints/complaint-routes";
import { complianceRouter } from "./modules/compliance/compliance-routes";
import { breachRouter } from "./modules/breaches/breach-routes";
import { regulatoryRouter } from "./modules/regulatory/regulatory-routes";
import { financeRouter, financeWebhookRouter } from "./modules/finance/finance-routes";
import { financeRuntime, type FinanceRuntime } from "./modules/finance/payment-gateway";
import { notificationRouter } from "./modules/notifications/notification-routes";
import { workflowDelivery, type WorkflowDelivery } from "./modules/notifications/workflow-delivery";
import { contentRouter, supportingPublicRouter } from "./modules/content/content-routes";
import { contactRouter } from "./modules/contact/contact-routes";
import { reportingRouter } from "./modules/reporting/report-routes";
import {
  documentRuntime,
  type DocumentRuntime,
} from "./modules/documents/document-service";
import {
  createMailDelivery,
  type AuthDelivery,
} from "./modules/auth/auth-mail";
import { readAuthSettings } from "./config/auth-env";
import {
  certificateRouter,
  publicCertificateRouter,
} from "./modules/certificates/certificate-routes";

export function createApp(
  dependencies?: AuthServices,
  workflowOptions?: { documents?: DocumentRuntime; mail?: AuthDelivery; finance?: FinanceRuntime; delivery?: WorkflowDelivery },
) {
  const app = express();
  const services = () =>
    dependencies ?? { auth: getAuth(), prisma: getPrisma() };
  app.disable("x-powered-by");
  app.set("trust proxy", false);
  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
      exposedHeaders: ["Retry-After", "X-Retry-After"],
    }),
  );
  app.get("/health", (_req, res) =>
    res.json({ status: "ok", service: "dpms-backend" }),
  );
  // Mount before express.json: Better Auth consumes the original request stream.
  app.all("/api/auth/{*splat}", (req, res, next) => {
    req.headers["x-dpms-client-ip"] = req.socket.remoteAddress ?? "unknown";
    res.setHeader("Cache-Control", "no-store");
    try {
      void Promise.resolve(toNodeHandler(services().auth)(req, res)).catch(
        next,
      );
    } catch (error) {
      next(error);
    }
  });
  const finance = () => workflowOptions?.finance ?? financeRuntime();
  app.use("/api", financeWebhookRouter(services, finance));
  app.use(express.json({ limit: "1mb" }));
  let files: DocumentRuntime | undefined = workflowOptions?.documents;
  const documents = () => (files ??= documentRuntime());
  // Minimal public projection is deliberately mounted before authenticated /api.
  app.use("/api/public", publicCertificateRouter(services, documents));
  app.use("/api/public", supportingPublicRouter(services));
  const security = createSecurity(services);
  app.use("/api", security.authenticate, (req, res, next) =>
    ["GET", "HEAD", "OPTIONS"].includes(req.method)
      ? next()
      : security.writeOrigin(req, res, next),
  );
  app.use("/api", accessRouter(services));
  let mail: AuthDelivery | undefined = workflowOptions?.mail;
  app.use(
    "/api",
    organizationRouter(
      services,
      () => (mail ??= createMailDelivery(readAuthSettings())),
      () => readAuthSettings().FRONTEND_URL,
    ),
  );
  app.use("/api", registrationRouter(services, documents));
  app.use("/api", documentRouter(services, documents));
  app.use("/api", certificateRouter(services, documents));
  app.use("/api", complaintRouter(services, documents));
  app.use("/api", complianceRouter(services, documents));
  app.use("/api", breachRouter(services, documents));
  app.use("/api", regulatoryRouter(services, documents));
  app.use("/api", financeRouter(services, finance));
  let delivery: WorkflowDelivery | undefined = workflowOptions?.delivery;
  app.use("/api", notificationRouter(services, () => (delivery ??= workflowDelivery())));
  app.use("/api", contentRouter(services));
  app.use("/api", contactRouter(services));
  app.use("/api", reportingRouter(services));
  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });
  app.use(
    (
      error: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      if (error instanceof AccessError) {
        res.status(error.status).json({ error: error.code });
        return;
      }
      if (error instanceof ZodError) {
        res.status(400).json({
          error: "VALIDATION_ERROR",
          fields: [...new Set(error.issues.map((i) => i.path.join(".")))],
        });
        return;
      }
      const code =
        error && typeof error === "object" && "code" in error
          ? error.code
          : undefined;
      if (code === "P2034" || code === "P2002") {
        res.status(409).json({ error: "CONFLICT_RETRY" });
        return;
      }
      if (code === "P2025") {
        res.status(404).json({ error: "NOT_FOUND" });
        return;
      }
      const supplied =
        error && typeof error === "object" && "status" in error
          ? error.status
          : undefined;
      const status =
        supplied === 400
          ? 400
          : supplied === 413
            ? 413
            : supplied === 415
              ? 415
              : 500;
      res.status(status).json({
        error:
          status === 400
            ? "Invalid JSON request"
            : status === 413
              ? "Request body too large"
              : status === 415
                ? "Unsupported content type or encoding"
                : "Internal server error",
      });
    },
  );
  return app;
}
export const app = createApp();
