import "dotenv/config";
import { z } from "zod";
export function readDocumentSettings(source: NodeJS.ProcessEnv = process.env) {
  const data = z
    .object({
      NODE_ENV: z
        .enum(["development", "test", "production"])
        .default("development"),
      DOCUMENT_SCAN_MODE: z
        .enum(["development", "clamav"])
        .default(source.NODE_ENV === "production" ? "clamav" : "development"),
      CLAMAV_HOST: z.string().min(1).default("127.0.0.1"),
      CLAMAV_PORT: z.coerce.number().int().min(1).max(65535).default(3310),
    })
    .parse(source);
  if (data.NODE_ENV === "production" && data.DOCUMENT_SCAN_MODE !== "clamav")
    throw new Error("Production uploads require ClamAV scanning");
  return data;
}
