import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "bun prisma/seed.ts" },
  // The fallback permits offline schema validation/generation only.
  // Runtime and seeding require an explicitly configured DATABASE_URL.
  datasource: { url: process.env.DATABASE_URL ?? "postgresql://postgres:UNCONFIGURED@localhost:5432/dpms_db" },
});
