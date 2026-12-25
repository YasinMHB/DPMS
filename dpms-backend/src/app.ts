import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";

export const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.get("/health", (_req, res) => res.json({ status: "ok", service: "dpms-backend" }));
app.use((_req, res) => { res.status(404).json({ error: "Route not found" }); });
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = error && typeof error === "object" && "status" in error && error.status === 400 ? 400 : 500;
  res.status(status).json({ error: status === 400 ? "Invalid JSON request" : "Internal server error" });
});
