import { randomUUID } from "node:crypto";
import { Prisma, type PrismaClient } from "../../generated/prisma/client";
import { transaction } from "../../lib/workflows";
import { visibleRecipient, notificationVisible } from "./notification-service";
import type { WorkflowDelivery } from "./workflow-delivery";
export class DeliveryWorker {
  constructor(
    private db: PrismaClient,
    private runtime: () => WorkflowDelivery,
  ) {}
  async queue(limit = 100) {
    const sms = !!this.runtime().sms;
    const candidates = await this.db.$queryRaw<
      Array<{
        id: string;
        userId: string;
        channel: "EMAIL" | "SMS";
        destination: string;
      }>
    >`SELECT r.id,r."userId",p.channel::text,CASE WHEN p.channel='EMAIL' THEN u.email ELSE u."phoneNumber" END AS destination FROM "NotificationRecipient" r JOIN "Notification" n ON n.id=r."notificationId" JOIN "User" u ON u.id=r."userId" JOIN "CommunicationPreference" p ON p."userId"=u.id AND p.type=n.type AND p.enabled WHERE n."externalAllowed" AND u.status='ACTIVE' AND u."emailVerified" AND u."deletedAt" IS NULL AND n."createdAt">=p."updatedAt" AND (p.channel='EMAIL' OR (p.channel='SMS' AND ${sms} AND u."phoneNumberVerified" AND u."phoneNumber" IS NOT NULL)) AND ${notificationVisible(Prisma.sql`r."userId"`)} AND NOT EXISTS(SELECT 1 FROM "DeliveryRecord" d WHERE d."recipientId"=r.id AND d.channel=p.channel) ORDER BY n."createdAt",r.id,p.channel LIMIT ${limit}`;
    let queued = 0;
    for (const r of candidates) {
      const result = await this.db.deliveryRecord.createMany({
        data: [
          {
            recipientId: r.id,
            channel: r.channel,
            destination: r.destination,
            attempt: 0,
            nextAttemptAt: new Date(),
          },
        ],
        skipDuplicates: true,
      });
      queued += result.count;
    }
    return queued;
  }
  async claim() {
    return transaction(this.db, async (tx) => {
      const now = new Date();
      const d = await tx.deliveryRecord.findFirst({
        where: {
          status: { in: ["QUEUED", "FAILED"] },
          attempt: { lt: 5 },
          nextAttemptAt: { lte: now },
          OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }],
        },
        orderBy: [{ nextAttemptAt: "asc" }, { id: "asc" }],
      });
      if (!d) return null;
      if (d.leaseToken)
        await tx.deliveryAttempt.updateMany({
          where: { deliveryId: d.id, status: "QUEUED" },
          data: {
            status: "FAILED",
            failureCode: "LEASE_EXPIRED",
            finishedAt: now,
          },
        });
      const token = randomUUID();
      const next = await tx.deliveryRecord.update({
        where: { id: d.id },
        data: {
          status: "QUEUED",
          attempt: { increment: 1 },
          leaseToken: token,
          leaseUntil: new Date(Date.now() + 60000),
        },
      });
      const attempt = await tx.deliveryAttempt.create({
        data: { deliveryId: d.id, attempt: next.attempt },
      });
      return { record: next, attemptId: attempt.id, token };
    });
  }
  async run(limit = 100) {
    await transaction(this.db, async (tx) => {
      const exhausted = await tx.deliveryRecord.findMany({
        where: {
          status: "QUEUED",
          attempt: { gte: 5 },
          leaseUntil: { lt: new Date() },
        },
        take: 100,
      });
      for (const d of exhausted) {
        await tx.deliveryAttempt.updateMany({
          where: { deliveryId: d.id, status: "QUEUED" },
          data: {
            status: "FAILED",
            failureCode: "LEASE_EXPIRED",
            finishedAt: new Date(),
          },
        });
        await tx.deliveryRecord.update({
          where: { id: d.id },
          data: {
            status: "FAILED",
            failureCode: "LEASE_EXPIRED",
            nextAttemptAt: null,
            leaseToken: null,
            leaseUntil: null,
          },
        });
      }
    });
    await this.queue(limit);
    let sent = 0,
      failed = 0;
    for (let i = 0; i < limit; i++) {
      let claim: Awaited<ReturnType<DeliveryWorker["claim"]>>;
      try {
        claim = await this.claim();
      } catch (e) {
        if ((e as { code?: string }).code === "P2034") continue;
        throw e;
      }
      if (!claim) break;
      const { record: d } = claim,
        runtime = this.runtime();
      let reference: string | undefined,
        failure: string | undefined,
        retry = false;
      try {
        let to = d.destination,
          subject = "DPMS update",
          text =
            "You have a new update in DPMS. Sign in to view it: " +
            new URL("/notifications", runtime.origin).toString();
        if (d.recipientId) {
          const r = await this.db.notificationRecipient.findUniqueOrThrow({
            where: { id: d.recipientId },
            include: { notification: true, user: true },
          });
          const pref = await this.db.communicationPreference.findUnique({
            where: {
              userId_type_channel: {
                userId: r.userId,
                type: r.notification.type,
                channel: d.channel,
              },
            },
          });
          const current =
            d.channel === "EMAIL" ? r.user.email : r.user.phoneNumber;
          if (
            r.user.status !== "ACTIVE" ||
            r.user.deletedAt ||
            !r.user.emailVerified ||
            !pref?.enabled ||
            r.notification.createdAt < pref.updatedAt ||
            !r.notification.externalAllowed ||
            current !== d.destination ||
            !(await visibleRecipient(this.db, r.userId, r.id)) ||
            (d.channel === "SMS" && !r.user.phoneNumberVerified)
          )
            failure = "DELIVERY_SUPPRESSED";
        } else if (d.contactReplyId) {
          const reply = await this.db.contactEnquiryReply.findUniqueOrThrow({
            where: { id: d.contactReplyId },
            include: { enquiry: true },
          });
          if (reply.enquiry.email !== d.destination)
            failure = "RECIPIENT_CHANGED";
          subject = "DPMS enquiry " + reply.enquiry.reference;
          text = reply.body;
        } else failure = "INVALID_DELIVERY_TARGET";
        if (!failure) {
          const channel =
            d.channel === "EMAIL"
              ? runtime.email
              : d.channel === "SMS"
                ? runtime.sms
                : undefined;
          if (!channel) failure = "CHANNEL_NOT_CONFIGURED";
          else
            reference = (await channel.send({ id: d.id, to, subject, text }))
              .reference;
        }
      } catch {
        failure = "TRANSPORT_ERROR";
        retry = true;
      }
      const status = failure ? "FAILED" : "SENT";
      await transaction(this.db, async (tx) => {
        const current = await tx.deliveryRecord.findUniqueOrThrow({
          where: { id: d.id },
        });
        if (current.leaseToken !== claim!.token) return;
        await tx.deliveryAttempt.update({
          where: { id: claim!.attemptId },
          data: {
            status,
            providerReference: reference,
            failureCode: failure,
            finishedAt: new Date(),
          },
        });
        await tx.deliveryRecord.update({
          where: { id: d.id },
          data: {
            status,
            providerReference: reference,
            failureCode: failure,
            sentAt: reference ? new Date() : undefined,
            nextAttemptAt:
              retry && d.attempt < 5
                ? new Date(
                    Date.now() +
                      Math.min(3600000, 30000 * 2 ** (d.attempt - 1)),
                  )
                : null,
            leaseToken: null,
            leaseUntil: null,
          },
        });
      });
      if (failure) failed++;
      else sent++;
    }
    return { sent, failed };
  }
}
