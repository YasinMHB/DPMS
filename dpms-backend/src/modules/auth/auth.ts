import { betterAuth } from "better-auth";
import type { PrismaClient } from "../../generated/prisma/client";
import { getPrisma } from "../../lib/prisma";
import { readAuthSettings, type AuthSettings } from "../../config/auth-env";
import { createMailDelivery, type AuthDelivery } from "./auth-mail";
import { createAuthOptions } from "./auth-options";
export function createDpmsAuth(
  prisma: PrismaClient,
  delivery: AuthDelivery,
  settings: AuthSettings,
) {
  return betterAuth(createAuthOptions(delivery, prisma, settings));
}
export type DpmsAuth = ReturnType<typeof createDpmsAuth>;
let auth: DpmsAuth | undefined;
export function getAuth(): DpmsAuth {
  if (!auth) {
    const settings = readAuthSettings();
    auth = createDpmsAuth(getPrisma(), createMailDelivery(settings), settings);
  }
  return auth;
}
