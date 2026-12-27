import { z } from "zod";
import { Prisma, type PrismaClient } from "../../generated/prisma/client";
import {
  AccessError,
  requireMfa,
  type Principal,
} from "../access/access-service";
import { transaction, type Db } from "../../lib/workflows";
export const notificationTypes = [
  "REGISTRATION",
  "CERTIFICATE",
  "COMPLAINT",
  "COMPLIANCE",
  "BREACH",
  "PAYMENT",
  "REQUEST",
  "ACCOUNT",
  "GENERAL",
] as const;
/** Reused by inbox and delivery worker; unknown legacy private pointers fail closed. */
export function notificationVisible(userId: string | Prisma.Sql) {
  return Prisma.sql`r."userId"=${userId} AND (
  (n."organizationId" IS NOT NULL AND EXISTS (
   SELECT 1 FROM "OrganizationMembership" m JOIN "Organization" o ON o.id=m."organizationId" JOIN "Role" role ON role.id=m."roleId"
   JOIN "RolePermission" rp ON rp."roleId"=role.id JOIN "Permission" p ON p.id=rp."permissionId"
   WHERE m."organizationId"=n."organizationId" AND m."userId"=${userId} AND m.status='ACTIVE' AND o."archivedAt" IS NULL AND role.scope='ORGANIZATION'
   AND p.code=CASE n.type::text WHEN 'REGISTRATION' THEN 'registrations.submit' WHEN 'CERTIFICATE' THEN 'certificates.read' WHEN 'COMPLAINT' THEN 'complaints.respond' WHEN 'COMPLIANCE' THEN 'compliance.submit' WHEN 'BREACH' THEN 'breaches.submit' WHEN 'PAYMENT' THEN 'invoices.read' WHEN 'REQUEST' THEN 'requests.respond' ELSE 'organizations.read' END
  )) OR
  (n."organizationId" IS NULL AND (
   (n.type IN ('ACCOUNT','GENERAL') AND n."entityType" IS NULL AND n."entityId" IS NULL) OR
   (n."entityType"='Complaint' AND EXISTS (SELECT 1 FROM "Complaint" c WHERE c.id::text=n."entityId" AND c."citizenId"=${userId}) AND EXISTS(SELECT 1 FROM "UserRole" ur JOIN "RolePermission" rp ON rp."roleId"=ur."roleId" JOIN "Permission" p ON p.id=rp."permissionId" WHERE ur."userId"=${userId} AND p.code='complaints.submit')) OR
   (n."entityType"='ContactEnquiry' AND EXISTS(SELECT 1 FROM "ContactEnquiry" c WHERE c.id::text=n."entityId" AND c."submittedById"=${userId}))
  ))
 )`;
}
export async function visibleRecipient(db: Db, userId: string, id: string) {
  const rows = await db.$queryRaw<
    Array<{ id: string }>
  >`SELECT r.id FROM "NotificationRecipient" r JOIN "Notification" n ON n.id=r."notificationId" WHERE r.id=${id}::uuid AND ${notificationVisible(userId)}`;
  return rows.length > 0;
}
export class NotificationService {
  constructor(
    private db: PrismaClient,
    private smsConfigured = false,
  ) {}
  async list(a: Principal, query: Record<string, unknown>) {
    requireMfa(a);
    const v = z
      .object({
        limit: z.coerce.number().int().min(1).max(100).default(20),
        before: z.iso.datetime().optional(),
        beforeId: z.uuid().optional(),
        unread: z.enum(["true", "false"]).optional(),
      })
      .strict()
      .parse(query);
    if (!!v.before !== !!v.beforeId)
      throw new AccessError(400, "INVALID_CURSOR");
    const before = v.before
      ? Prisma.sql`AND (n."createdAt",r.id)<(${new Date(v.before)},${v.beforeId}::uuid)`
      : Prisma.empty;
    const unread =
      v.unread === "true" ? Prisma.sql`AND r."readAt" IS NULL` : Prisma.empty;
    const rows = await this.db.$queryRaw<
      Array<{
        id: string;
        notificationId: string;
        type: string;
        title: string;
        body: string;
        entityType: string | null;
        entityId: string | null;
        readAt: Date | null;
        createdAt: Date;
      }>
    >`SELECT r.id,n.id AS "notificationId",n.type::text,n.title,n.body,n."entityType",n."entityId",r."readAt",n."createdAt" FROM "NotificationRecipient" r JOIN "Notification" n ON n.id=r."notificationId" WHERE ${notificationVisible(a.user.id)} ${before} ${unread} ORDER BY n."createdAt" DESC,r.id DESC LIMIT ${v.limit + 1}`;
    const counts = await this.db.$queryRaw<
      Array<{ count: number }>
    >`SELECT count(*)::int AS count FROM "NotificationRecipient" r JOIN "Notification" n ON n.id=r."notificationId" WHERE ${notificationVisible(a.user.id)} AND r."readAt" IS NULL`;
    const notifications = rows.slice(0, v.limit),
      last = notifications.at(-1);
    return {
      notifications,
      unreadCount: counts[0].count,
      nextCursor:
        rows.length > v.limit && last
          ? { before: last.createdAt.toISOString(), beforeId: last.id }
          : null,
    };
  }
  async read(a: Principal, id: string) {
    requireMfa(a);
    const rows = await this.db.$queryRaw<
      Array<{ id: string; readAt: Date }>
    >`UPDATE "NotificationRecipient" r SET "readAt"=coalesce(r."readAt",now()),"updatedAt"=now() FROM "Notification" n WHERE n.id=r."notificationId" AND r.id=${id}::uuid AND ${notificationVisible(a.user.id)} RETURNING r.id,r."readAt"`;
    if (!rows.length) throw new AccessError(404, "NOT_FOUND");
    return rows[0];
  }
  async preferences(a: Principal) {
    requireMfa(a);
    const saved = await this.db.communicationPreference.findMany({
      where: { userId: a.user.id },
    });
    return {
      inAppEnabled: true,
      smsConfigured: this.smsConfigured,
      preferences: notificationTypes.flatMap((type) =>
        (["EMAIL", "SMS"] as const).map((channel) => ({
          type,
          channel,
          enabled:
            saved.find((p) => p.type === type && p.channel === channel)
              ?.enabled ?? false,
        })),
      ),
    };
  }
  async savePreferences(a: Principal, input: unknown) {
    requireMfa(a);
    const v = z
      .object({
        preferences: z
          .array(
            z
              .object({
                type: z.enum(notificationTypes),
                channel: z.enum(["EMAIL", "SMS"]),
                enabled: z.boolean(),
              })
              .strict(),
          )
          .max(18)
          .refine(
            (rows) =>
              new Set(rows.map((x) => x.type + ":" + x.channel)).size ===
              rows.length,
          ),
      })
      .strict()
      .parse(input);
    if (v.preferences.some((p) => p.channel === "SMS" && p.enabled)) {
      if (!this.smsConfigured) throw new AccessError(503, "SMS_NOT_CONFIGURED");
      const user = await this.db.user.findUniqueOrThrow({
        where: { id: a.user.id },
        select: { phoneNumber: true, phoneNumberVerified: true },
      });
      if (!user.phoneNumber || !user.phoneNumberVerified)
        throw new AccessError(409, "VERIFIED_PHONE_REQUIRED");
    }
    await transaction(this.db, async (tx) => {
      for (const p of v.preferences) {
        const old = await tx.communicationPreference.findUnique({
          where: {
            userId_type_channel: {
              userId: a.user.id,
              type: p.type,
              channel: p.channel,
            },
          },
        });
        if (old?.enabled === p.enabled) continue;
        await tx.communicationPreference.upsert({
          where: {
            userId_type_channel: {
              userId: a.user.id,
              type: p.type,
              channel: p.channel,
            },
          },
          create: { userId: a.user.id, ...p },
          update: { enabled: p.enabled },
        });
      }
    });
    return this.preferences(a);
  }
}
