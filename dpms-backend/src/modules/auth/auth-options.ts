import type { BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import {
  createAuthMiddleware,
  getSessionFromCtx,
  APIError,
} from "better-auth/api";
import { twoFactor } from "better-auth/plugins";
import { z } from "zod";
import type { PrismaClient } from "../../generated/prisma/client";
import type { AuthSettings } from "../../config/auth-env";
import { developmentMfaSuspended } from "../../config/auth-env";
import type { AuthDelivery } from "./auth-mail";

export function createAuthOptions(
  delivery: AuthDelivery,
  prisma: PrismaClient,
  settings: AuthSettings,
): BetterAuthOptions {
  const audit = async (actorId: string, action: string) => {
    await prisma.auditLog.create({
      data: { actorId, action, entityType: "User", entityId: actorId },
    });
  };
  return {
    appName: "Somali DPMS",
    secret: settings.BETTER_AUTH_SECRET,
    baseURL: settings.BETTER_AUTH_URL,
    basePath: "/api/auth",
    trustedOrigins: [new URL(settings.FRONTEND_URL).origin],
    database: prismaAdapter(prisma, {
      provider: "postgresql",
      transaction: true,
    }),
    advanced: {
      useSecureCookies: settings.NODE_ENV === "production",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
      ipAddress: { ipAddressHeaders: ["x-dpms-client-ip"] },
    },
    logger: {
      level: "warn",
      log: (level) =>
        console.warn(`Authentication ${level}; request details redacted`),
    },
    session: {
      expiresIn: 8 * 60 * 60,
      updateAge: 30 * 60,
      freshAge: 15 * 60,
      cookieCache: { enabled: false },
      additionalFields: {
        mfaVerifiedAt: {
          type: "date",
          required: false,
          input: false,
          returned: false,
        },
      },
    },
    verification: { storeIdentifier: "hashed" },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      autoSignIn: false,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 30 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) =>
        delivery.send({
          to: user.email,
          subject: "Reset your DPMS password",
          text: `Use this link within 30 minutes to reset your DPMS password:\n${url}\nIf you did not request this, ignore this message.`,
        }),
      onPasswordReset: async ({ user }) =>
        audit(user.id, "auth.password_reset"),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      expiresIn: 60 * 60,
      sendVerificationEmail: async ({ user, url }) =>
        delivery.send({
          to: user.email,
          subject: "Verify your DPMS email",
          text: `Use this link within one hour to verify your DPMS email:\n${url}`,
        }),
      afterEmailVerification: async (user) => {
        await prisma.user.updateMany({
          where: { id: user.id, status: "PENDING_VERIFICATION" },
          data: { status: "ACTIVE" },
        });
        await audit(user.id, "auth.email_verified");
      },
    },
    user: {
      additionalFields: {
        status: { type: "string", input: false, returned: false },
        deletedAt: {
          type: "date",
          required: false,
          input: false,
          returned: false,
        },
      },
      deleteUser: { enabled: false },
      changeEmail: { enabled: false },
    },
    plugins: developmentMfaSuspended(settings)
      ? []
      : [
          twoFactor({
            issuer: "Somali DPMS",
            skipVerificationOnEnable: false,
            backupCodeOptions: { storeBackupCodes: "encrypted" },
            accountLockout: {
              enabled: true,
              maxFailedAttempts: 5,
              durationSeconds: 15 * 60,
            },
          }),
        ],
    rateLimit: {
      enabled: true,
      storage: "memory",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 600, max: 5 },
        "/request-password-reset": { window: 600, max: 3 },
        "/send-verification-email": { window: 600, max: 3 },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        const body = ctx.body as Record<string, unknown> | undefined;
        if (["/sign-up/email", "/update-user"].includes(ctx.path ?? "")) {
          if (
            [
              "role",
              "roles",
              "permissions",
              "organizationId",
              "status",
              "emailVerified",
              "twoFactorEnabled",
              "deletedAt",
              "phoneNumberVerified",
            ].some((k) => body && k in body)
          )
            throw new APIError("BAD_REQUEST", {
              code: "PRIVILEGED_FIELD",
              message: "Account privileges cannot be set through this endpoint",
            });
        }
        if (body && typeof body.email === "string")
          body.email = body.email.trim().toLowerCase();
        if (ctx.path === "/sign-up/email") {
          if (
            !(await prisma.role.findFirst({
              where: { name: "Citizen", scope: "GLOBAL" },
              select: { id: true },
            }))
          )
            throw new APIError("SERVICE_UNAVAILABLE", {
              code: "ACCESS_NOT_INITIALIZED",
              message: "Account registration is not ready",
            });
          const result = z
            .object({
              name: z.string().trim().min(2).max(150),
              email: z.email(),
              password: z.string().min(12).max(128),
            })
            .safeParse(body);
          if (!result.success)
            throw new APIError("BAD_REQUEST", {
              code: "INVALID_SIGNUP",
              message:
                "Use a valid name/email and a password of 12–128 characters",
            });
          if (body) body.name = result.data.name;
        }
        if (ctx.path === "/change-password" && body)
          body.revokeOtherSessions = true;
        if (body && "trustDevice" in body) body.trustDevice = false;
        if (ctx.path !== "/sign-out") {
          const session = await getSessionFromCtx(ctx);
          if (session) {
            const user = await prisma.user.findUnique({
              where: { id: session.user.id },
              select: { status: true, deletedAt: true, twoFactorEnabled: true },
            });
            if (!user || user.deletedAt || user.status !== "ACTIVE")
              throw new APIError("FORBIDDEN", {
                code: "ACCOUNT_UNAVAILABLE",
                message: "Account is unavailable",
              });
            const sensitivePaths = [
              "/two-factor/enable",
              "/two-factor/get-totp-uri",
              "/two-factor/generate-backup-codes",
              "/two-factor/view-backup-codes",
              "/two-factor/disable",
              "/change-password",
              "/list-sessions",
              "/revoke-session",
              "/revoke-other-sessions",
              "/revoke-sessions",
            ];
            if (
              user.twoFactorEnabled &&
              !developmentMfaSuspended(settings) &&
              sensitivePaths.includes(ctx.path ?? "")
            ) {
              const proof = await prisma.session.findFirst({
                where: {
                  id: session.session.id,
                  userId: session.user.id,
                  expiresAt: { gt: new Date() },
                },
                select: { mfaVerifiedAt: true },
              });
              if (!proof?.mfaVerifiedAt)
                throw new APIError("FORBIDDEN", {
                  code: "MFA_CHALLENGE_REQUIRED",
                  message:
                    "Sign in with a verified second factor before changing account security",
                });
            }
            if (ctx.path === "/two-factor/disable") {
              const staff = await prisma.userRole.findFirst({
                where: {
                  userId: session.user.id,
                  role: { scope: "GLOBAL", name: { not: "Citizen" } },
                },
              });
              if (staff)
                throw new APIError("FORBIDDEN", {
                  code: "STAFF_MFA_REQUIRED",
                  message: "Staff accounts must retain MFA",
                });
            }
          }
        }
      }),
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              email: user.email.trim().toLowerCase(),
              status: "PENDING_VERIFICATION",
            },
          }),
          after: async (user) => {
            const role = await prisma.role.findUnique({
              where: { name: "Citizen" },
            });
            if (!role || role.scope !== "GLOBAL")
              throw new Error("Run access:bootstrap before accepting signups");
            await prisma.userRole.upsert({
              where: { userId_roleId: { userId: user.id, roleId: role.id } },
              update: {},
              create: { userId: user.id, roleId: role.id },
            });
            await audit(user.id, "auth.account_registered");
          },
        },
        update: {
          after: async (user, ctx) => {
            if (
              [
                "/change-password",
                "/two-factor/enable",
                "/two-factor/verify-totp",
                "/two-factor/disable",
              ].includes(ctx?.path ?? "")
            )
              await audit(
                user.id,
                `auth.${ctx!.path!.slice(1).replaceAll("/", ".")}`,
              );
          },
        },
      },
      session: {
        create: {
          before: async (session, ctx) => {
            const user = await prisma.user.findUnique({
              where: { id: session.userId },
              select: { status: true, emailVerified: true, deletedAt: true },
            });
            if (
              !user ||
              user.deletedAt ||
              user.status !== "ACTIVE" ||
              !user.emailVerified
            )
              throw new APIError("FORBIDDEN", {
                code: "ACCOUNT_UNAVAILABLE",
                message: "Account is unavailable or unverified",
              });
            const verified = [
              "/two-factor/verify-totp",
              "/two-factor/verify-backup-code",
            ].includes(ctx?.path ?? "");
            return {
              data: { ...session, mfaVerifiedAt: verified ? new Date() : null },
            };
          },
          after: async (session) =>
            audit(session.userId, "auth.session_created"),
        },
        delete: {
          after: async (session) =>
            audit(session.userId, "auth.session_revoked"),
        },
      },
    },
  };
}
