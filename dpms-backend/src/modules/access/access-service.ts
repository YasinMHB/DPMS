import type { PrismaClient } from "../../generated/prisma/client";
import type { PermissionCode } from "./access-policy";
import { developmentMfaSuspended } from "../../config/auth-env";
export class AccessError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code);
  }
}
export async function loadPrincipal(
  prisma: PrismaClient,
  userId: string,
  sessionId?: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      emailVerified: true,
      twoFactorEnabled: true,
      deletedAt: true,
    },
  });
  if (!user || user.deletedAt || user.status !== "ACTIVE")
    throw new AccessError(403, "ACCOUNT_UNAVAILABLE");
  if (!user.emailVerified)
    throw new AccessError(403, "EMAIL_VERIFICATION_REQUIRED");
  const assignments = await prisma.userRole.findMany({
    where: { userId },
    include: {
      role: {
        include: { rolePermission_role: { include: { permission: true } } },
      },
    },
  });
  const roles = assignments
    .map((a) => a.role)
    .filter((r) => r.scope === "GLOBAL");
  const staff = roles.some((r) => r.name !== "Citizen");
  const factor = staff
    ? await prisma.twoFactor.findUnique({
        where: { userId },
        select: { verified: true },
      })
    : null;
  const session =
    staff && sessionId
      ? await prisma.session.findFirst({
          where: { id: sessionId, userId, expiresAt: { gt: new Date() } },
          select: { mfaVerifiedAt: true },
        })
      : null;
  const mfaEnrollmentRequired =
    staff &&
    !developmentMfaSuspended() &&
    !(user.twoFactorEnabled && factor?.verified);
  const mfaChallengeRequired =
    staff &&
    !developmentMfaSuspended() &&
    !mfaEnrollmentRequired &&
    !session?.mfaVerifiedAt;
  return {
    user,
    roles: roles.map((r) => r.name),
    permissions: [
      ...new Set(
        roles.flatMap((r) =>
          r.rolePermission_role.map((p) => p.permission.code),
        ),
      ),
    ],
    staff,
    mfaEnrollmentRequired,
    mfaChallengeRequired,
    mfaRequired: mfaEnrollmentRequired || mfaChallengeRequired,
  };
}
export type Principal = Awaited<ReturnType<typeof loadPrincipal>>;
export function requireMfa(principal: Principal): void {
  if (principal.mfaRequired)
    throw new AccessError(
      403,
      principal.mfaEnrollmentRequired
        ? "MFA_ENROLLMENT_REQUIRED"
        : "MFA_CHALLENGE_REQUIRED",
    );
}
export function requireGlobalPermission(
  principal: Principal,
  permission: PermissionCode,
): void {
  requireMfa(principal);
  if (!principal.permissions.includes(permission))
    throw new AccessError(403, "FORBIDDEN");
}
export async function organizationAccess(
  prisma: PrismaClient,
  principal: Principal,
  organizationId: string,
  permission: PermissionCode,
) {
  requireMfa(principal);
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: { organizationId, userId: principal.user.id },
    },
    include: {
      role: {
        include: { rolePermission_role: { include: { permission: true } } },
      },
      organization: { select: { archivedAt: true } },
    },
  });
  if (
    !membership ||
    membership.status !== "ACTIVE" ||
    membership.organization.archivedAt ||
    membership.role.scope !== "ORGANIZATION" ||
    !membership.role.rolePermission_role.some(
      (p) => p.permission.code === permission,
    )
  )
    throw new AccessError(403, "FORBIDDEN");
  return membership;
}
/** Always take citizen identity from the authenticated principal. */
export async function requireComplaintOwner(
  prisma: PrismaClient,
  principal: Principal,
  complaintId: string,
): Promise<void> {
  requireMfa(principal);
  const exists = await prisma.complaint.findFirst({
    where: { id: complaintId, citizenId: principal.user.id },
    select: { id: true },
  });
  if (!exists) throw new AccessError(404, "NOT_FOUND");
}
