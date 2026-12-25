import "dotenv/config";
import { z } from "zod";

export const env = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  FRONTEND_URL: z.url().default("http://localhost:3000"),
}).parse(process.env);

export function databaseUrl(): string {
  const value = process.env.DATABASE_URL;
  if (!value || /YOUR_PASSWORD|UNCONFIGURED/.test(value)) throw new Error("Configure DATABASE_URL in .env first");
  const url = new URL(value);
  if (!["postgresql:", "postgres:"].includes(url.protocol)) throw new Error("DATABASE_URL must use PostgreSQL");
  return value;
}
