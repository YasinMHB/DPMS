import "dotenv/config";
import { z } from "zod";
const schema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    BETTER_AUTH_SECRET: z
      .string()
      .min(32)
      .refine((v) => !v.includes("REPLACE_WITH")),
    BETTER_AUTH_URL: z.url(),
    FRONTEND_URL: z.url().default("http://localhost:3000"),
    DPMS_DEV_DISABLE_2FA: z.enum(["true", "false"]).default("false"),
    MAIL_TRANSPORT: z.enum(["outbox", "smtp"]).default("outbox"),
    MAIL_FROM: z.email().default("no-reply@dpms.example"),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_SECURE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.MAIL_TRANSPORT === "smtp" && !v.SMTP_HOST)
      ctx.addIssue({
        code: "custom",
        path: ["SMTP_HOST"],
        message: "SMTP_HOST is required",
      });
    if (!!v.SMTP_USER !== !!v.SMTP_PASSWORD)
      ctx.addIssue({
        code: "custom",
        path: ["SMTP_USER"],
        message: "SMTP username and password must be supplied together",
      });
    if (v.NODE_ENV === "production") {
      if (v.DPMS_DEV_DISABLE_2FA === "true")
        ctx.addIssue({
          code: "custom",
          path: ["DPMS_DEV_DISABLE_2FA"],
          message: "Development 2FA suspension is forbidden in production",
        });
      if (v.MAIL_TRANSPORT !== "smtp")
        ctx.addIssue({
          code: "custom",
          path: ["MAIL_TRANSPORT"],
          message: "Production requires SMTP",
        });
      for (const field of ["BETTER_AUTH_URL", "FRONTEND_URL"] as const)
        if (!v[field].startsWith("https://"))
          ctx.addIssue({
            code: "custom",
            path: [field],
            message: "Production requires HTTPS",
          });
    }
  });
export type AuthSettings = z.infer<typeof schema>;
export function developmentMfaSuspended(
  source: { NODE_ENV?: string; DPMS_DEV_DISABLE_2FA?: string } = process.env,
) {
  return (
    (source.NODE_ENV ?? "development") === "development" &&
    source.DPMS_DEV_DISABLE_2FA === "true"
  );
}
export function readAuthSettings(
  source: NodeJS.ProcessEnv = process.env,
): AuthSettings {
  const parsed = schema.safeParse(source);
  if (!parsed.success)
    throw new Error(
      `Invalid authentication settings: ${[...new Set(parsed.error.issues.map((i) => i.path.join(".")))].join(", ")}`,
    );
  return parsed.data;
}
