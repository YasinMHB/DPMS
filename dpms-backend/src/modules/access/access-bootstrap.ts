import type { PrismaClient } from "../../generated/prisma/client";
import { PERMISSIONS, ROLE_POLICY } from "./access-policy";
/** Add missing baseline grants without removing configured permissions. */
export async function bootstrapAccess(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (const code of PERMISSIONS)
      await tx.permission.upsert({
        where: { code },
        update: {},
        create: { code, description: code.replaceAll(".", " ") },
      });
    for (const [name, policy] of Object.entries(ROLE_POLICY)) {
      const role = await tx.role.upsert({
        where: { name },
        update: {},
        create: {
          name,
          scope: policy.scope,
          description: "DPMS baseline access role",
        },
      });
      if (role.scope !== policy.scope)
        throw new Error(`Existing role scope conflicts with policy: ${name}`);
      const permissions = await tx.permission.findMany({
        where: { code: { in: [...policy.permissions] } },
        select: { id: true },
      });
      await tx.rolePermission.createMany({
        data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id })),
        skipDuplicates: true,
      });
    }
    await tx.auditLog.create({
      data: {
        action: "access.baseline_ensured",
        entityType: "AccessPolicy",
        entityId: "dpms-baseline-v1",
      },
    });
  });
}
