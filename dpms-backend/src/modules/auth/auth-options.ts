import type { BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { twoFactor } from "better-auth/plugins";
import { z } from "zod";
import { getPrisma } from "../../lib/prisma";

// Preparation only: no auth handler is mounted in this phase.
// Delivery adapters must be supplied before enabling authentication endpoints.
export function createAuthOptions(delivery: {
  sendVerificationEmail: NonNullable<NonNullable<BetterAuthOptions["emailVerification"]>["sendVerificationEmail"]>;
  sendResetPassword: NonNullable<NonNullable<BetterAuthOptions["emailAndPassword"]>["sendResetPassword"]>;
}): BetterAuthOptions {
  const secret = z.string().min(32).refine(v => !v.includes("REPLACE_WITH")).parse(process.env.BETTER_AUTH_SECRET);
  const baseURL = z.url().parse(process.env.BETTER_AUTH_URL);
  return {
    appName: "Somali DPMS", secret, baseURL,
    database: prismaAdapter(getPrisma(), { provider: "postgresql", transaction: true }),
    emailAndPassword: { enabled: true, requireEmailVerification: true, sendResetPassword: delivery.sendResetPassword },
    emailVerification: { sendOnSignUp: true, sendVerificationEmail: delivery.sendVerificationEmail },
    plugins: [twoFactor({ issuer: "Somali DPMS" })],
  };
}
