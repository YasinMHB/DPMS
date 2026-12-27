import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
import { financeRuntime } from "../src/modules/finance/payment-gateway";
const db = getPrisma();
try {
  const server = await db.$queryRaw<
    Array<{ database: string; version: string; port: number }>
  >`SELECT current_database() AS database,current_setting('server_version') AS version,inet_server_port() AS port`;
  const tables = await db.$queryRaw<
    Array<{ count: number }>
  >`SELECT count(*)::int AS count FROM pg_tables WHERE schemaname='public' AND tablename<>'_prisma_migrations'`;
  if (tables[0].count !== 62) throw new Error("Stage 8 model tables missing");
  const counts = {
    users: await db.user.count(),
    organizations: await db.organization.count(),
    feeSchedules: await db.feeSchedule.count(),
    invoices: await db.invoice.count(),
    payments: await db.payment.count(),
    providerEvents: await db.paymentProviderEvent.count(),
    refunds: await db.paymentRefund.count(),
    receipts: await db.receipt.count(),
    notifications: await db.notification.count(),
    deliveries: await db.deliveryRecord.count(),
    deliveryAttempts: await db.deliveryAttempt.count(),
    news: await db.newsArticle.count(),
    policies: await db.privacyPolicy.count(),
    enquiries: await db.contactEnquiry.count(),
    enquiryReplies: await db.contactEnquiryReply.count(),
    roles: await db.role.count(),
    permissions: await db.permission.count(),
    grants: await db.rolePermission.count(),
  };
  const constraints = await db.$queryRaw<
    Array<{ contype: string; count: number }>
  >`SELECT contype::text AS contype,count(*)::int AS count FROM pg_constraint WHERE connamespace='public'::regnamespace GROUP BY contype ORDER BY contype`;
  const triggers = await db.$queryRaw<
    Array<{ count: number }>
  >`SELECT count(*)::int AS count FROM pg_trigger WHERE NOT tgisinternal AND tgrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace)`;
  console.info(
    JSON.stringify(
      {
        server: server[0],
        modelTables: tables[0].count,
        paymentsEnabled: !!financeRuntime().gateway,
        smsConfigured: false,
        workflowMailTransport: process.env.MAIL_TRANSPORT ?? "outbox",
        ...counts,
        constraints,
        protectionTriggers: triggers[0].count,
      },
      null,
      2,
    ),
  );
} catch {
  console.error(
    "Stage 8 setup verification failed; check migrations/settings.",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
