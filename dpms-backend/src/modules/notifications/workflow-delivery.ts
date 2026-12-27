import { mkdir, writeFile, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import nodemailer from "nodemailer";
import { readAuthSettings } from "../../config/auth-env";
export interface WorkflowChannel {
  send(input: {
    id: string;
    to: string;
    subject: string;
    text: string;
  }): Promise<{ reference: string }>;
}
export type WorkflowDelivery = {
  email: WorkflowChannel;
  sms?: WorkflowChannel;
  origin: string;
};
export function privateWorkflowOutbox(
  directory = resolve(".local/workflow-mail"),
): WorkflowChannel {
  if (process.env.NODE_ENV === "production")
    throw new Error("Private workflow outbox is development/test only");
  return {
    async send(input) {
      if (!/^[a-f0-9-]{36}$/.test(input.id))
        throw new Error("Invalid delivery identifier");
      await mkdir(directory, { recursive: true, mode: 0o700 });
      const file = join(directory, input.id + ".json"),
        data = JSON.stringify(input, null, 2);
      try {
        await writeFile(file, data, { flag: "wx", mode: 0o600 });
      } catch (e) {
        if (
          (e as NodeJS.ErrnoException).code !== "EEXIST" ||
          (await readFile(file, "utf8")) !== data
        )
          throw new Error("Private outbox write failed");
      }
      return { reference: "outbox:" + input.id };
    },
  };
}
export function workflowDelivery(): WorkflowDelivery {
  const settings = readAuthSettings();
  if (settings.MAIL_TRANSPORT === "outbox")
    return { email: privateWorkflowOutbox(), origin: settings.FRONTEND_URL };
  const smtp = nodemailer.createTransport({
    host: settings.SMTP_HOST,
    port: settings.SMTP_PORT,
    secure: settings.SMTP_SECURE,
    requireTLS: !settings.SMTP_SECURE,
    auth: settings.SMTP_USER
      ? { user: settings.SMTP_USER, pass: settings.SMTP_PASSWORD }
      : undefined,
    connectionTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return {
    origin: settings.FRONTEND_URL,
    email: {
      async send(input) {
        const result = await smtp.sendMail({
          from: settings.MAIL_FROM,
          to: input.to,
          subject: input.subject,
          text: input.text,
          messageId:
            "<" + input.id + "@" + settings.MAIL_FROM.split("@")[1] + ">",
        });
        return { reference: String(result.messageId) };
      },
    },
  };
}
