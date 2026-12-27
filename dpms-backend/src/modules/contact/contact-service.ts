import { z } from "zod";
import type { PrismaClient } from "../../generated/prisma/client";
import {
  AccessError,
  requireGlobalPermission,
  requireMfa,
  type Principal,
} from "../access/access-service";
import { transaction, audit, pageQuery } from "../../lib/workflows";
import { nextReference } from "../../lib/references";
export const contactInput = z
  .object({
    name: z.string().trim().min(2).max(200),
    email: z.email().max(254),
    phone: z.string().trim().max(50).optional(),
    subject: z.string().trim().min(3).max(250),
    message: z.string().trim().min(10).max(10000),
    website: z.literal("").optional(),
  })
  .strict();
const revision = z.number().int().min(0),
  reason = z.string().trim().min(3).max(10000);
function fail(code: string, status = 409): never {
  throw new AccessError(status, code);
}
export class ContactService {
  constructor(private db: PrismaClient) {}
  async create(input: unknown, a?: Principal) {
    if (a) requireMfa(a);
    const parsed = a
      ? contactInput.omit({ name: true, email: true }).parse(input)
      : contactInput.parse(input);
    const v = a
      ? { ...parsed, name: a.user.name, email: a.user.email }
      : (parsed as z.infer<typeof contactInput>);
    return transaction(this.db, async (tx) => {
      const c = await tx.contactEnquiry.create({
        data: {
          name: v.name,
          email: v.email.toLowerCase(),
          phone: v.phone,
          subject: v.subject,
          message: v.message,
          submittedById: a?.user.id,
          reference: await nextReference(tx, "ENQ"),
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: a?.user.id,
          action: "contact.created",
          entityType: "ContactEnquiry",
          entityId: c.id,
        },
      });
      return {
        id: a ? c.id : undefined,
        reference: c.reference,
        status: c.status,
      };
    });
  }
  async list(a: Principal, query: Record<string, unknown>, staff = false) {
    requireMfa(a);
    if (staff) requireGlobalPermission(a, "contact.manage");
    return this.db.contactEnquiry.findMany({
      where: staff ? {} : { submittedById: a.user.id },
      select: {
        id: true,
        reference: true,
        subject: true,
        status: true,
        revision: true,
        createdAt: true,
        respondedAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...pageQuery(query),
    });
  }
  async get(a: Principal, id: string) {
    requireMfa(a);
    const c = await this.db.contactEnquiry.findUnique({
      where: { id },
      include: {
        contactEnquiryReply_enquiry: {
          select: {
            id: true,
            body: true,
            createdAt: true,
            deliveryRecord_contactReply: {
              select: { status: true, sentAt: true },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!c) fail("NOT_FOUND", 404);
    if (c.submittedById !== a.user.id) {
      if (!a.permissions.includes("contact.manage")) fail("NOT_FOUND", 404);
      requireGlobalPermission(a, "contact.manage");
    }
    return {
      id: c.id,
      reference: c.reference,
      name: c.name,
      email: c.email,
      phone: c.phone,
      subject: c.subject,
      message: c.message,
      status: c.status,
      revision: c.revision,
      createdAt: c.createdAt,
      respondedAt: c.respondedAt,
      replies: c.contactEnquiryReply_enquiry,
    };
  }
  async assign(a: Principal, id: string, input: unknown) {
    requireGlobalPermission(a, "contact.manage");
    const v = z
      .object({
        expectedRevision: revision,
        assignedToId: z.string().min(1).max(200),
      })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await tx.contactEnquiry.findUnique({ where: { id } });
      if (!c) fail("NOT_FOUND", 404);
      if (c.revision !== v.expectedRevision) fail("REVISION_CONFLICT");
      if (c.status === "CLOSED") fail("CONTACT_CLOSED");
      const assigned = await tx.userRole.findFirst({
        where: {
          userId: v.assignedToId,
          user: { status: "ACTIVE", emailVerified: true, deletedAt: null },
          role: {
            scope: "GLOBAL",
            rolePermission_role: {
              some: { permission: { code: "contact.manage" } },
            },
          },
        },
      });
      if (!assigned) fail("ASSIGNEE_UNAVAILABLE", 400);
      const next = await tx.contactEnquiry.update({
        where: { id, revision: c.revision },
        data: {
          assignedToId: v.assignedToId,
          status: c.status === "NEW" ? "ASSIGNED" : c.status,
          revision: { increment: 1 },
        },
      });
      await audit(tx, a, "contact.assigned", "ContactEnquiry", id, undefined, {
        assignedToId: v.assignedToId,
      });
      return { id, revision: next.revision, status: next.status };
    });
  }
  async respond(a: Principal, id: string, input: unknown) {
    requireGlobalPermission(a, "contact.manage");
    const v = z
      .object({ expectedRevision: revision, body: reason })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await tx.contactEnquiry.findUnique({ where: { id } });
      if (!c) fail("NOT_FOUND", 404);
      if (c.revision !== v.expectedRevision) fail("REVISION_CONFLICT");
      if (c.assignedToId !== a.user.id) fail("ASSIGNED_STAFF_REQUIRED", 403);
      if (c.status === "CLOSED") fail("CONTACT_CLOSED");
      const reply = await tx.contactEnquiryReply.create({
        data: { enquiryId: id, authorId: a.user.id, body: v.body },
      });
      await tx.deliveryRecord.create({
        data: {
          contactReplyId: reply.id,
          channel: "EMAIL",
          destination: c.email,
          attempt: 0,
          nextAttemptAt: new Date(),
        },
      });
      if (c.submittedById) {
        const n = await tx.notification.create({
          data: {
            type: "GENERAL",
            title: "Enquiry response available",
            body: "Your enquiry has a response.",
            entityType: "ContactEnquiry",
            entityId: id,
            externalAllowed: false,
          },
        });
        await tx.notificationRecipient.create({
          data: { notificationId: n.id, userId: c.submittedById },
        });
      }
      const next = await tx.contactEnquiry.update({
        where: { id, revision: c.revision },
        data: {
          status: "RESPONDED",
          response: v.body,
          respondedAt: new Date(),
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        "contact.reply_recorded",
        "ContactEnquiry",
        id,
        undefined,
        { replyId: reply.id },
      );
      return {
        id,
        replyId: reply.id,
        revision: next.revision,
        status: next.status,
        deliveryStatus: "QUEUED",
      };
    });
  }
  async close(a: Principal, id: string, input: unknown) {
    requireGlobalPermission(a, "contact.manage");
    const v = z
      .object({ expectedRevision: revision, reason })
      .strict()
      .parse(input);
    return transaction(this.db, async (tx) => {
      const c = await tx.contactEnquiry.findUnique({ where: { id } });
      if (!c) fail("NOT_FOUND", 404);
      if (c.revision !== v.expectedRevision) fail("REVISION_CONFLICT");
      if (c.assignedToId !== a.user.id) fail("ASSIGNED_STAFF_REQUIRED", 403);
      if (c.status !== "RESPONDED") fail("RESPONSE_REQUIRED");
      const next = await tx.contactEnquiry.update({
        where: { id, revision: c.revision },
        data: { status: "CLOSED", revision: { increment: 1 } },
      });
      await audit(tx, a, "contact.closed", "ContactEnquiry", id, undefined, {
        reason: v.reason,
      });
      return { id, revision: next.revision, status: next.status };
    });
  }
}
