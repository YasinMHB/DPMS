import type { Prisma, PrismaClient } from "../generated/prisma/client";
import type { Principal } from "../modules/access/access-service";
import { AccessError } from "../modules/access/access-service";
import type { NotificationType } from "../generated/prisma/enums";
export type Tx = Prisma.TransactionClient;
export type Db = PrismaClient | Tx;
export const transaction = <T>(db: PrismaClient, fn: (tx: Tx) => Promise<T>) =>
  db.$transaction(fn, { isolationLevel: "Serializable", timeout: 15000 });
export async function audit(
  tx: Tx,
  actor: Principal,
  action: string,
  entityType: string,
  entityId: string,
  organizationId?: string,
  changes?: Prisma.InputJsonObject,
) {
  await tx.auditLog.create({
    data: {
      actorId: actor.user.id,
      action,
      entityType,
      entityId,
      organizationId,
      changes,
    },
  });
}
export async function notifyOrganization(
  tx: Tx,
  organizationId: string,
  title: string,
  entityType: string,
  entityId: string,
  type: NotificationType = "REGISTRATION",
) {
  const members = await tx.organizationMembership.findMany({
    where: {
      organizationId,
      status: "ACTIVE",
      user: { status: "ACTIVE", deletedAt: null },
    },
    select: { userId: true },
  });
  if (!members.length) return;
  const notification = await tx.notification.create({
    data: { type, title, body: title, entityType, entityId, organizationId, externalAllowed: true },
  });
  await tx.notificationRecipient.createMany({
    data: members.map((m) => ({
      notificationId: notification.id,
      userId: m.userId,
    })),
  });
}
export async function organizationGuard(
  db: Db,
  actor: Principal,
  id: string,
  permission: string,
) {
  if (actor.mfaRequired) throw new AccessError(403, "MFA_REQUIRED");
  const m = await db.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId: id, userId: actor.user.id },
    },
    include: {
      organization: true,
      role: {
        include: { rolePermission_role: { include: { permission: true } } },
      },
    },
  });
  if (
    !m ||
    m.status !== "ACTIVE" ||
    m.organization.archivedAt ||
    m.role.scope !== "ORGANIZATION" ||
    !m.role.rolePermission_role.some((p) => p.permission.code === permission)
  )
    throw new AccessError(403, "FORBIDDEN");
  return m;
}
export async function independentReviewer(
  db: Db,
  actor: Principal,
  organizationId: string,
) {
  if (
    await db.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId, userId: actor.user.id },
      },
      select: { id: true },
    })
  )
    throw new AccessError(403, "REVIEWER_CONFLICT_OF_INTEREST");
}
export const pageQuery = (query: Record<string, unknown>) => {
  const page = Number(query.page ?? 1),
    limit = Number(query.limit ?? 20);
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > 100000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  )
    throw new AccessError(400, "INVALID_PAGINATION");
  return { skip: (page - 1) * limit, take: limit };
};
