import { Router, type RequestHandler } from "express";
import { z } from "zod";
import type { PrismaClient } from "../../generated/prisma/client";
import {
  AccessError,
  requireGlobalPermission,
  organizationAccess,
  type Principal,
} from "./access-service";
import { PERMISSIONS, ROLE_POLICY } from "./access-policy";
import { pageQuery } from "../../lib/workflows";
import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { env } from "../../config/env";
import {
  createSecurity,
  principal,
  type AuthServices,
} from "../../middleware/security";
export type { AuthServices } from "../../middleware/security";

export function accessRouter(services: () => AuthServices): Router {
  const router = Router();
  const { writeOrigin } = createSecurity(services);
  router.get("/staff/users", async (req, res) => {
    const actor = principal(res);
    requireGlobalPermission(
      actor,
      actor.permissions.includes("users.manage")
        ? "users.manage"
        : "access.manage",
    );
    const search = z
      .string()
      .trim()
      .max(200)
      .optional()
      .parse(req.query.search);
    const users = await services().prisma.user.findMany({
      where: {
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        emailVerified: true,
        twoFactorEnabled: true,
        department: true,
        createdAt: true,
        session_user: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { createdAt: true },
        },
        userRole_user: {
          select: { role: { select: { id: true, name: true, scope: true } } },
        },
        organizationMembership_user: {
          select: { status: true, role: { select: { name: true } } },
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...pageQuery(req.query),
    });
    res.json({
      users: users.map(({ userRole_user, session_user, organizationMembership_user, ...user }) => ({
        ...user,
        lastSessionAt: session_user[0]?.createdAt ?? null,
        lastActivity: session_user[0]?.createdAt ?? null,
        roles: userRole_user.map((x) => x.role),
        memberships: organizationMembership_user.map(m => ({ status: m.status, role: m.role.name })),
      })),
    });
  });
  router.post("/staff/users", writeOrigin, async (req, res) => {
    const actor = principal(res);
    requireGlobalPermission(actor, "users.manage");
    requireGlobalPermission(actor, "access.manage");
    const input = z
      .object({
        name: z.string().trim().min(2).max(150),
        email: z.email().transform((value) => value.trim().toLowerCase()),
        roleId: z.uuid(),
        department: z.string().trim().min(1).max(150),
      })
      .strict()
      .parse(req.body);
    const { prisma, auth } = services();
    const role = await prisma.role.findFirst({
      where: {
        id: input.roleId,
        scope: "GLOBAL",
        name: { in: ["System Administrator", "Admin", "DPA Officer"] },
      },
    });
    if (!role) throw new AccessError(400, "INVALID_STAFF_ROLE");
    if (
      await prisma.user.findUnique({
        where: { email: input.email },
        select: { id: true },
      })
    )
      throw new AccessError(409, "ACCOUNT_ALREADY_EXISTS");
    const userId = randomUUID();
    const password = await hashPassword(randomBytes(48).toString("base64url"));
    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id: userId,
          name: input.name,
          email: input.email,
          department: input.department,
          status: "PENDING_VERIFICATION",
          emailVerified: false,
        },
      });
      await tx.account.create({
        data: {
          id: randomUUID(),
          userId,
          accountId: userId,
          providerId: "credential",
          password,
        },
      });
      await tx.userRole.create({ data: { userId, roleId: role.id } });
      await tx.auditLog.create({
        data: {
          actorId: actor.user.id,
          action: "access.internal_staff_created",
          entityType: "User",
          entityId: userId,
          changes: { roleId: role.id, department: input.department },
        },
      });
    });
    let invitationPrepared = true;
    const trusted = auth.options.trustedOrigins;
    const frontend =
      Array.isArray(trusted) && typeof trusted[0] === "string"
        ? trusted[0]
        : env.FRONTEND_URL;
    try {
      await auth.api.sendVerificationEmail({
        body: { email: input.email, callbackURL: frontend + "/admin/login" },
      });
      await auth.api.requestPasswordReset({
        body: {
          email: input.email,
          redirectTo: frontend + "/reset-password?portal=admin",
        },
      });
    } catch {
      invitationPrepared = false;
    }
    res
      .status(201)
      .json({
        id: userId,
        email: input.email,
        status: "PENDING_VERIFICATION",
        invitationPrepared,
      });
  });
  router.get("/staff/reviewers", async (req, res) => {
    const permission = z
      .enum([
        "registrations.review",
        "complaints.review",
        "compliance.review",
        "breaches.review",
        "contact.manage",
      ])
      .parse(req.query.permission);
    requireGlobalPermission(principal(res), permission);
    const organizationId = z.uuid().optional().parse(req.query.organizationId);
    const reviewers = await services().prisma.user.findMany({
      where: {
        deletedAt: null,
        status: "ACTIVE",
        emailVerified: true,
        userRole_user: {
          some: {
            role: {
              scope: "GLOBAL",
              rolePermission_role: {
                some: { permission: { code: permission } },
              },
            },
          },
        },
        ...(organizationId
          ? { organizationMembership_user: { none: { organizationId } } }
          : {}),
      },
      select: { id: true, name: true },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      take: 100,
    });
    res.json({ reviewers });
  });
  router.get("/me", async (_req, res) => {
    const p = principal(res);
    const memberships = await services().prisma.organizationMembership.findMany(
      {
        where: {
          userId: p.user.id,
          status: "ACTIVE",
          role: { scope: "ORGANIZATION" },
          organization: { archivedAt: null },
        },
        select: { organizationId: true, role: { select: { name: true } } },
      },
    );
    res.json({
      user: {
        id: p.user.id,
        name: p.user.name,
        email: p.user.email,
        emailVerified: p.user.emailVerified,
        twoFactorEnabled: p.user.twoFactorEnabled,
      },
      roles: p.roles,
      permissions: p.mfaRequired ? [] : p.permissions,
      mfaEnrollmentRequired: p.mfaEnrollmentRequired,
      mfaChallengeRequired: p.mfaChallengeRequired,
      memberships: memberships.map((m) => ({
        organizationId: m.organizationId,
        role: m.role.name,
      })),
    });
  });
  // Inspect only the caller's permissions, not organization business records.
  router.get("/organizations/:organizationId/access", async (req, res) => {
    const id = z.uuid().parse(req.params.organizationId);
    const membership = await organizationAccess(
      services().prisma,
      principal(res),
      id,
      "organizations.read",
    );
    res.json({
      organizationId: id,
      role: membership.role.name,
      permissions: membership.role.rolePermission_role.map(
        (p) => p.permission.code,
      ),
    });
  });
  router.get("/access/roles", async (_req, res) => {
    requireGlobalPermission(principal(res), "access.manage");
    const roles = await services().prisma.role.findMany({
      select: {
        id: true,
        name: true,
        scope: true,
        rolePermission_role: {
          select: { permission: { select: { code: true } } },
        },
      },
      orderBy: { name: "asc" },
    });
    res.json({
      roles: roles.map((r) => ({
        id: r.id,
        name: r.name,
        scope: r.scope,
        permissions: r.rolePermission_role.map((p) => p.permission.code),
      })),
    });
  });
  router.get("/access/permissions", async (_req, res) => {
    requireGlobalPermission(principal(res), "access.manage");
    res.json({
      permissions: await services().prisma.permission.findMany({
        select: { id: true, code: true, description: true },
        orderBy: { code: "asc" },
      }),
    });
  });
  router.put(
    "/access/roles/:roleId/permissions",
    writeOrigin,
    async (req, res) => {
      const actor = principal(res);
      requireGlobalPermission(actor, "access.manage");
      const roleId = z.uuid().parse(req.params.roleId);
      const body = z
        .object({
          permissions: z
            .array(z.enum(PERMISSIONS))
            .max(PERMISSIONS.length)
            .refine(
              (values) => new Set(values).size === values.length,
              "Permission codes must be distinct",
            ),
        })
        .strict()
        .parse(req.body);
      await services().prisma.$transaction(
        async (tx) => {
          const role = await tx.role.findUnique({ where: { id: roleId } });
          if (!role) throw new AccessError(404, "NOT_FOUND");
          const policy = ROLE_POLICY[role.name];
          if (
            !policy ||
            policy.scope !== role.scope ||
            body.permissions.some((code) => !policy.permissions.includes(code))
          )
            throw new AccessError(400, "ROLE_PERMISSION_OUT_OF_POLICY");
          const selfGlobal = await tx.userRole.findFirst({
            where: { userId: actor.user.id, roleId },
          });
          const selfMembership = await tx.organizationMembership.findFirst({
            where: { userId: actor.user.id, roleId },
          });
          if (selfGlobal || selfMembership)
            throw new AccessError(403, "SELF_PRIVILEGE_CHANGE_FORBIDDEN");
          const permissions = await tx.permission.findMany({
            where: { code: { in: body.permissions } },
            select: { id: true },
          });
          if (permissions.length !== body.permissions.length)
            throw new AccessError(400, "PERMISSION_NOT_INITIALIZED");
          await tx.rolePermission.deleteMany({ where: { roleId } });
          await tx.rolePermission.createMany({
            data: permissions.map((p) => ({ roleId, permissionId: p.id })),
          });
          const globals = await tx.userRole.findMany({
            where: { roleId },
            select: { userId: true },
          });
          const memberships = await tx.organizationMembership.findMany({
            where: { roleId },
            select: { userId: true },
          });
          await tx.session.deleteMany({
            where: {
              userId: { in: [...globals, ...memberships].map((x) => x.userId) },
            },
          });
          await tx.auditLog.create({
            data: {
              actorId: actor.user.id,
              action: "access.role_permissions_changed",
              entityType: "Role",
              entityId: roleId,
              changes: { permissions: body.permissions },
            },
          });
        },
        { isolationLevel: "Serializable" },
      );
      res.status(204).end();
    },
  );
  router.post("/access/users/:userId/roles", writeOrigin, async (req, res) => {
    const actor = principal(res);
    requireGlobalPermission(actor, "access.manage");
    const userId = z.string().min(1).max(200).parse(req.params.userId);
    const { roleId } = z.object({ roleId: z.uuid() }).strict().parse(req.body);
    if (userId === actor.user.id)
      throw new AccessError(403, "SELF_PRIVILEGE_CHANGE_FORBIDDEN");
    const { prisma } = services();
    await prisma.$transaction(async (tx) => {
      const role = await tx.role.findUnique({ where: { id: roleId } });
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, deletedAt: true },
      });
      if (!user || user.deletedAt || !role)
        throw new AccessError(404, "NOT_FOUND");
      if (role.scope !== "GLOBAL")
        throw new AccessError(400, "ORGANIZATION_ROLE_REQUIRES_MEMBERSHIP");
      await tx.userRole.upsert({
        where: { userId_roleId: { userId, roleId } },
        update: {},
        create: { userId, roleId },
      });
      // Existing sessions must not gain privileges by enrollment flags alone.
      await tx.session.deleteMany({ where: { userId } });
      await tx.auditLog.create({
        data: {
          actorId: actor.user.id,
          action: "access.global_role_assigned",
          entityType: "User",
          entityId: userId,
          changes: { roleId },
        },
      });
    });
    res.status(204).end();
  });
  router.delete(
    "/access/users/:userId/roles/:roleId",
    writeOrigin,
    async (req, res) => {
      const actor = principal(res);
      requireGlobalPermission(actor, "access.manage");
      const userId = z.string().min(1).max(200).parse(req.params.userId),
        roleId = z.uuid().parse(req.params.roleId);
      if (userId === actor.user.id)
        throw new AccessError(403, "SELF_PRIVILEGE_CHANGE_FORBIDDEN");
      await services().prisma.$transaction(async (tx) => {
        await tx.userRole.deleteMany({ where: { userId, roleId } });
        await tx.session.deleteMany({ where: { userId } });
        await tx.auditLog.create({
          data: {
            actorId: actor.user.id,
            action: "access.global_role_revoked",
            entityType: "User",
            entityId: userId,
            changes: { roleId },
          },
        });
      });
      res.status(204).end();
    },
  );
  router.patch(
    "/access/users/:userId/status",
    writeOrigin,
    async (req, res) => {
      const actor = principal(res);
      requireGlobalPermission(actor, "users.manage");
      const userId = z.string().min(1).max(200).parse(req.params.userId);
      const { status } = z
        .object({ status: z.enum(["ACTIVE", "LOCKED", "DISABLED"]) })
        .strict()
        .parse(req.body);
      if (userId === actor.user.id)
        throw new AccessError(403, "SELF_STATUS_CHANGE_FORBIDDEN");
      await services().prisma.$transaction(async (tx) => {
        const target = await tx.user.findUnique({
          where: { id: userId },
          select: { emailVerified: true, deletedAt: true },
        });
        if (!target || target.deletedAt)
          throw new AccessError(404, "NOT_FOUND");
        if (status === "ACTIVE" && !target.emailVerified)
          throw new AccessError(400, "EMAIL_VERIFICATION_REQUIRED");
        await tx.user.update({ where: { id: userId }, data: { status } });
        await tx.session.deleteMany({ where: { userId } });
        await tx.auditLog.create({
          data: {
            actorId: actor.user.id,
            action: "access.account_status_changed",
            entityType: "User",
            entityId: userId,
            changes: { status },
          },
        });
      });
      res.status(204).end();
    },
  );
  return router;
}
