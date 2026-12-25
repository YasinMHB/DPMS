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
import {
  createSecurity,
  principal,
  type AuthServices,
} from "../../middleware/security";
export type { AuthServices } from "../../middleware/security";

export function accessRouter(services: () => AuthServices): Router {
  const router = Router();
  const { writeOrigin } = createSecurity(services);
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
