import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";
import type { AuthSettings } from "../../config/auth-env";
export type AuthMail = { to: string; subject: string; text: string };
export interface AuthDelivery {
  send(message: AuthMail): Promise<void>;
}
export function createMailDelivery(
  settings: AuthSettings,
  outboxDirectory = resolve(".local/mail"),
): AuthDelivery {
  if (settings.MAIL_TRANSPORT === "outbox") {
    if (settings.NODE_ENV === "production")
      throw new Error("Local outbox is disabled in production");
    const directory = outboxDirectory;
    return {
      async send(message) {
        await mkdir(directory, { recursive: true, mode: 0o700 });
        const file = `${Date.now()}-${randomUUID()}.json`;
        await writeFile(
          join(directory, file),
          JSON.stringify({ from: settings.MAIL_FROM, ...message }, null, 2),
          { flag: "wx", mode: 0o600 },
        );
        console.info(
          `Development authentication mail saved: .local/mail/${file}`,
        );
      },
    };
  }
  const transport = nodemailer.createTransport({
    host: settings.SMTP_HOST,
    port: settings.SMTP_PORT,
    secure: settings.SMTP_SECURE,
    requireTLS: !settings.SMTP_SECURE,
    auth: settings.SMTP_USER
      ? { user: settings.SMTP_USER, pass: settings.SMTP_PASSWORD }
      : undefined,
    connectionTimeout: 10000,
    socketTimeout: 15000,
  });
  return {
    async send(message) {
      try {
        await transport.sendMail({ from: settings.MAIL_FROM, ...message });
      } catch {
        throw new Error("Authentication email delivery failed");
      }
    },
  };
}
