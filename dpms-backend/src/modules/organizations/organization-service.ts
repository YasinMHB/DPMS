import { randomUUID, randomBytes, createHash } from "node:crypto";
import { z } from "zod";
import type { PrismaClient } from "../../generated/prisma/client";
import {
  AccessError,
  requireMfa,
  requireGlobalPermission,
  type Principal,
} from "../access/access-service";
import {
  transaction,
  organizationGuard,
  independentReviewer,
  audit,
  pageQuery,
} from "../../lib/workflows";
import { nextReference } from "../../lib/references";
import {
  profilePatch,
  profileData,
  profileSchema,
  checkProfileDates,
  personName,
  formFields,
} from "../registrations/registration-schema";
import type { AuthDelivery } from "../auth/auth-mail";
export const orgRoles = z.enum([
  "Organization Administrator",
  "Compliance Contributor",
  "Finance & Billing",
  "Read-Only Viewer",
]);
const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export class OrganizationService {
  constructor(
    private db: PrismaClient,
    private delivery: () => AuthDelivery,
    private frontend: () => string,
  ) {}
  async create(actor: Principal, input: unknown) {
    requireMfa(actor);
    const data = profileSchema.parse(input);
    checkProfileDates(data);
    return transaction(this.db, async (tx) => {
      const role = await tx.role.findFirst({
        where: { name: "Organization Administrator", scope: "ORGANIZATION" },
      });
      if (!role) throw new AccessError(503, "ACCESS_NOT_INITIALIZED");
      const organization = await tx.organization.create({
        data: {
          ...profileData(data),
          name: data.name,
          registrationNumber: data.registrationNumber,
          slug: "org-" + randomUUID(),
        },
      });
      await tx.organizationMembership.create({
        data: {
          organizationId: organization.id,
          userId: actor.user.id,
          roleId: role.id,
          status: "ACTIVE",
        },
      });
      await audit(
        tx,
        actor,
        "organization.created",
        "Organization",
        organization.id,
        organization.id,
      );
      return organization;
    });
  }
  async list(actor: Principal, query: Record<string, unknown>) {
    requireMfa(actor);
    return this.db.organizationMembership.findMany({
      where: { userId: actor.user.id },
      select: {
        id: true,
        status: true,
        role: { select: { name: true } },
        organization: {
          select: {
            id: true,
            name: true,
            registrationNumber: true,
            status: true,
            revision: true,
          },
        },
      },
      ...pageQuery(query),
      orderBy: { createdAt: "desc" },
    });
  }
  async get(actor: Principal, id: string) {
    await organizationGuard(this.db, actor, id, "organizations.read");
    return this.db.organization.findUniqueOrThrow({ where: { id } });
  }
  async patch(actor: Principal, id: string, input: unknown) {
    const { expectedRevision, changes } = z
      .object({
        expectedRevision: z.number().int().min(0),
        changes: profilePatch,
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const member = await organizationGuard(
        tx,
        actor,
        id,
        "organizations.manage",
      );
      if (
        member.organization.status === "REGISTERED" ||
        member.organization.status === "SUSPENDED"
      )
        throw new AccessError(409, "PROFILE_AMENDMENT_REQUIRED");
      checkProfileDates({ ...member.organization, ...changes });
      if (
        await tx.registrationApplication.count({
          where: {
            organizationId: id,
            status: {
              in: [
                "SUBMITTED",
                "UNDER_REVIEW",
                "MORE_INFO_REQUIRED",
                "RETURNED",
                "APPROVED",
                "PENDING_FEE",
              ],
            },
          },
        })
      )
        throw new AccessError(409, "REGISTRATION_IN_PROGRESS");
      const changed = await tx.organization.updateMany({
        where: { id, revision: expectedRevision },
        data: { ...profileData(changes), revision: { increment: 1 } },
      });
      if (!changed.count) throw new AccessError(409, "STALE_REVISION");
      await audit(
        tx,
        actor,
        "organization.profile_updated",
        "Organization",
        id,
        id,
        { fields: Object.keys(changes) },
      );
      return tx.organization.findUniqueOrThrow({ where: { id } });
    });
  }
  async join(actor: Principal, input: unknown) {
    requireMfa(actor);
    const { registrationNumber } = z
      .object({
        registrationNumber: z
          .string()
          .trim()
          .min(1)
          .max(200)
          .transform((v) => v.toUpperCase()),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const org = await tx.organization.findFirst({
        where: {
          registrationNumber: {
            equals: registrationNumber,
            mode: "insensitive",
          },
          archivedAt: null,
        },
      });
      if (!org) throw new AccessError(404, "NOT_FOUND");
      if (
        await tx.organizationMembership.findUnique({
          where: {
            organizationId_userId: {
              organizationId: org.id,
              userId: actor.user.id,
            },
          },
        })
      )
        throw new AccessError(409, "MEMBERSHIP_ALREADY_EXISTS");
      const role = await tx.role.findUniqueOrThrow({
        where: { name: "Read-Only Viewer" },
      });
      const membership = await tx.organizationMembership.create({
        data: {
          organizationId: org.id,
          userId: actor.user.id,
          roleId: role.id,
          status: "PENDING",
        },
      });
      await audit(
        tx,
        actor,
        "membership.join_requested",
        "OrganizationMembership",
        membership.id,
        org.id,
      );
      return {
        id: membership.id,
        status: membership.status,
        organizationId: org.id,
      };
    });
  }
  async members(
    actor: Principal,
    id: string,
    query: Record<string, unknown> = {},
  ) {
    await organizationGuard(this.db, actor, id, "memberships.manage");
    return this.db.organizationMembership.findMany({
      where: { organizationId: id },
      select: {
        id: true,
        status: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
        role: { select: { name: true } },
      },
      ...pageQuery(query),
      orderBy: { createdAt: "asc" },
    });
  }
  async changeMember(
    actor: Principal,
    id: string,
    membershipId: string,
    input: unknown,
  ) {
    const data = z
      .object({ role: orgRoles, status: z.enum(["ACTIVE", "SUSPENDED"]) })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      await organizationGuard(tx, actor, id, "memberships.manage");
      const member = await tx.organizationMembership.findFirst({
        where: { id: membershipId, organizationId: id },
        include: {
          user: {
            select: { status: true, emailVerified: true, deletedAt: true },
          },
        },
      });
      if (!member) throw new AccessError(404, "NOT_FOUND");
      if (member.userId === actor.user.id)
        throw new AccessError(403, "SELF_MEMBERSHIP_CHANGE_FORBIDDEN");
      if (
        data.status === "ACTIVE" &&
        (member.user.status !== "ACTIVE" ||
          !member.user.emailVerified ||
          member.user.deletedAt)
      )
        throw new AccessError(409, "MEMBER_ACCOUNT_UNAVAILABLE");
      const role = await tx.role.findFirst({
        where: { name: data.role, scope: "ORGANIZATION" },
      });
      if (!role) throw new AccessError(400, "INVALID_ORGANIZATION_ROLE");
      const updated = await tx.organizationMembership.update({
        where: { id: membershipId },
        data: { status: data.status, roleId: role.id },
      });
      if (
        !(await tx.organizationMembership.count({
          where: {
            organizationId: id,
            status: "ACTIVE",
            role: { name: "Organization Administrator", scope: "ORGANIZATION" },
          },
        }))
      )
        throw new AccessError(409, "LAST_ORGANIZATION_ADMINISTRATOR");
      await tx.session.deleteMany({ where: { userId: member.userId } });
      await audit(
        tx,
        actor,
        "membership.updated",
        "OrganizationMembership",
        membershipId,
        id,
        { role: data.role, status: data.status },
      );
      return { id: updated.id, status: updated.status, role: data.role };
    });
  }
  async contacts(
    actor: Principal,
    id: string,
    query: Record<string, unknown> = {},
  ) {
    await organizationGuard(this.db, actor, id, "organizations.read");
    return this.db.organizationContact.findMany({
      where: { organizationId: id },
      ...pageQuery(query),
      orderBy: { createdAt: "desc" },
    });
  }
  async contact(
    actor: Principal,
    id: string,
    input: unknown,
    contactId?: string,
  ) {
    const data = z
      .object({
        kind: z.enum(["REPRESENTATIVE", "DPO", "OTHER"]),
        name: personName,
        position: z.string().trim().max(200).optional(),
        email: z.email().optional(),
        phone: formFields.shape.phone.optional(),
        active: z.boolean().default(true),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      await organizationGuard(tx, actor, id, "organizations.manage");
      if (
        contactId &&
        !(await tx.organizationContact.findFirst({
          where: { id: contactId, organizationId: id },
          select: { id: true },
        }))
      )
        throw new AccessError(404, "NOT_FOUND");
      const contact = contactId
        ? await tx.organizationContact.update({
            where: { id: contactId },
            data,
          })
        : await tx.organizationContact.create({
            data: { ...data, organizationId: id },
          });
      await audit(
        tx,
        actor,
        "organization.contact_updated",
        "OrganizationContact",
        contact.id,
        id,
      );
      return contact;
    });
  }
  async invite(actor: Principal, id: string, input: unknown) {
    const data = z
      .object({
        email: z.email().transform((v) => v.toLowerCase()),
        role: orgRoles,
      })
      .strict()
      .parse(input);
    const token = randomBytes(32).toString("hex");
    const invitation = await transaction(this.db, async (tx) => {
      await organizationGuard(tx, actor, id, "memberships.manage");
      await tx.organizationInvitation.updateMany({
        where: {
          organizationId: id,
          email: data.email,
          status: "PENDING",
          expiresAt: { lte: new Date() },
        },
        data: { status: "EXPIRED" },
      });
      const existing = await tx.user.findUnique({
        where: { email: data.email },
        select: { id: true },
      });
      if (
        existing &&
        (await tx.organizationMembership.findUnique({
          where: {
            organizationId_userId: { organizationId: id, userId: existing.id },
          },
        }))
      )
        throw new AccessError(409, "MEMBERSHIP_ALREADY_EXISTS");
      const role = await tx.role.findFirst({
        where: { name: data.role, scope: "ORGANIZATION" },
      });
      if (!role) throw new AccessError(400, "INVALID_ORGANIZATION_ROLE");
      const invite = await tx.organizationInvitation.create({
        data: {
          organizationId: id,
          invitedById: actor.user.id,
          email: data.email,
          roleId: role.id,
          tokenHash: hash(token),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      await audit(
        tx,
        actor,
        "invitation.created",
        "OrganizationInvitation",
        invite.id,
        id,
        { role: data.role },
      );
      return invite;
    });
    try {
      await this.delivery().send({
        to: data.email,
        subject: "DPMS organization invitation",
        text: `Sign up and verify this email if needed, then accept the invitation within 7 days:\n${new URL("/organizations/invitations/accept", this.frontend()).href}?token=${token}`,
      });
    } catch {
      await transaction(this.db, async (tx) => {
        await tx.organizationInvitation.updateMany({
          where: { id: invitation.id, status: "PENDING" },
          data: { status: "REVOKED" },
        });
        await audit(
          tx,
          actor,
          "invitation.delivery_failed",
          "OrganizationInvitation",
          invitation.id,
          id,
        );
      });
      throw new AccessError(503, "INVITATION_DELIVERY_FAILED");
    }
    return {
      id: invitation.id,
      email: invitation.email,
      role: data.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
    };
  }
  async invitations(
    actor: Principal,
    id: string,
    query: Record<string, unknown> = {},
  ) {
    await organizationGuard(this.db, actor, id, "memberships.manage");
    const list = await this.db.organizationInvitation.findMany({
      where: { organizationId: id },
      select: {
        id: true,
        email: true,
        status: true,
        expiresAt: true,
        acceptedAt: true,
        role: { select: { name: true } },
      },
      ...pageQuery(query),
      orderBy: { createdAt: "desc" },
    });
    return list.map((i) => ({
      ...i,
      status:
        i.status === "PENDING" && i.expiresAt <= new Date()
          ? "EXPIRED"
          : i.status,
    }));
  }
  async revokeInvitation(actor: Principal, id: string, inviteId: string) {
    return transaction(this.db, async (tx) => {
      await organizationGuard(tx, actor, id, "memberships.manage");
      const result = await tx.organizationInvitation.updateMany({
        where: { id: inviteId, organizationId: id, status: "PENDING" },
        data: { status: "REVOKED" },
      });
      if (!result.count) throw new AccessError(409, "INVITATION_NOT_PENDING");
      await audit(
        tx,
        actor,
        "invitation.revoked",
        "OrganizationInvitation",
        inviteId,
        id,
      );
    });
  }
  async accept(actor: Principal, input: unknown) {
    requireMfa(actor);
    const { token } = z
      .object({ token: z.string().regex(/^[a-f0-9]{64}$/) })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const invite = await tx.organizationInvitation.findUnique({
        where: { tokenHash: hash(token) },
        include: { role: true, organization: true },
      });
      if (!invite || invite.status !== "PENDING")
        throw new AccessError(409, "INVITATION_NOT_PENDING");
      if (invite.expiresAt <= new Date())
        throw new AccessError(410, "INVITATION_EXPIRED");
      if (invite.email.toLowerCase() !== actor.user.email.toLowerCase())
        throw new AccessError(403, "INVITATION_EMAIL_MISMATCH");
      if (
        invite.organization.archivedAt ||
        invite.role.scope !== "ORGANIZATION"
      )
        throw new AccessError(409, "INVITATION_UNAVAILABLE");
      const issuer = await tx.organizationMembership.findUnique({
        where: {
          organizationId_userId: {
            organizationId: invite.organizationId,
            userId: invite.invitedById,
          },
        },
        include: {
          user: true,
          role: {
            include: { rolePermission_role: { include: { permission: true } } },
          },
        },
      });
      if (
        !issuer ||
        issuer.status !== "ACTIVE" ||
        issuer.user.status !== "ACTIVE" ||
        issuer.user.deletedAt ||
        issuer.role.scope !== "ORGANIZATION" ||
        !issuer.role.rolePermission_role.some(
          (p) => p.permission.code === "memberships.manage",
        )
      )
        throw new AccessError(409, "INVITER_NO_LONGER_AUTHORIZED");
      const existing = await tx.organizationMembership.findUnique({
        where: {
          organizationId_userId: {
            organizationId: invite.organizationId,
            userId: actor.user.id,
          },
        },
      });
      if (existing && existing.status !== "PENDING")
        throw new AccessError(409, "MEMBERSHIP_ALREADY_EXISTS");
      await tx.organizationInvitation.update({
        where: { id: invite.id },
        data: { status: "ACCEPTED", acceptedAt: new Date() },
      });
      const member = await tx.organizationMembership.upsert({
        where: {
          organizationId_userId: {
            organizationId: invite.organizationId,
            userId: actor.user.id,
          },
        },
        create: {
          organizationId: invite.organizationId,
          userId: actor.user.id,
          roleId: invite.roleId,
          status: "ACTIVE",
        },
        update: { roleId: invite.roleId, status: "ACTIVE" },
      });
      await audit(
        tx,
        actor,
        "invitation.accepted",
        "OrganizationInvitation",
        invite.id,
        invite.organizationId,
      );
      return {
        id: member.id,
        organizationId: member.organizationId,
        status: member.status,
      };
    });
  }
  async amend(actor: Principal, id: string, input: unknown) {
    const data = z
      .object({
        expectedRevision: z.number().int().min(0),
        changes: profilePatch,
        reason: z.string().trim().min(3).max(5000),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const m = await organizationGuard(tx, actor, id, "organizations.manage");
      if (m.organization.status !== "REGISTERED" && !(await tx.registrationApplication.count({where:{organizationId:id,status:{in:["SUBMITTED","UNDER_REVIEW","APPROVED","PENDING_FEE"]}}})))
        throw new AccessError(409, "REGISTERED_PROFILE_REQUIRED");
      if (m.organization.revision !== data.expectedRevision)
        throw new AccessError(409, "STALE_REVISION");
      const amendment = await tx.organizationAmendment.create({
        data: {
          organizationId: id,
          requestedById: actor.user.id,
          reference: await nextReference(tx, "AMD"),
          baseRevision: data.expectedRevision,
          proposedChanges: data.changes,
          reason: data.reason,
        },
      });
      await audit(
        tx,
        actor,
        "organization.amendment_submitted",
        "OrganizationAmendment",
        amendment.id,
        id,
        { fields: Object.keys(data.changes) },
      );
      return amendment;
    });
  }
  async amendments(
    actor: Principal,
    id: string,
    query: Record<string, unknown> = {},
  ) {
    await organizationGuard(this.db, actor, id, "organizations.read");
    return this.db.organizationAmendment.findMany({
      where: { organizationId: id },
      ...pageQuery(query),
      orderBy: { createdAt: "desc" },
    });
  }
  async decideAmendment(actor: Principal, id: string, input: unknown) {
    requireGlobalPermission(actor, "registrations.review");
    const data = z
      .object({
        decision: z.enum(["APPROVED", "REJECTED"]),
        notes: z.string().trim().min(3).max(5000),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const amendment = await tx.organizationAmendment.findUnique({
        where: { id },
      });
      if (!amendment) throw new AccessError(404, "NOT_FOUND");
      if (amendment.status !== "SUBMITTED")
        throw new AccessError(409, "AMENDMENT_ALREADY_DECIDED");
      await independentReviewer(tx, actor, amendment.organizationId);
      if (data.decision === "APPROVED") {
        const changes = profilePatch.parse(amendment.proposedChanges);
        const current = await tx.organization.findUniqueOrThrow({
          where: { id: amendment.organizationId },
        });
        checkProfileDates({ ...current, ...changes });
        const changed = await tx.organization.updateMany({
          where: {
            id: amendment.organizationId,
            revision: amendment.baseRevision,
            status: "REGISTERED",
          },
          data: { ...profileData(changes), revision: { increment: 1 } },
        });
        if (!changed.count) throw new AccessError(409, "STALE_AMENDMENT");
      }
      const result = await tx.organizationAmendment.update({
        where: { id },
        data: {
          status: data.decision,
          decisionNotes: data.notes,
          reviewerId: actor.user.id,
          reviewedAt: new Date(),
        },
      });
      await audit(
        tx,
        actor,
        "organization.amendment_decided",
        "OrganizationAmendment",
        id,
        amendment.organizationId,
        { decision: data.decision },
      );
      return result;
    });
  }
}
