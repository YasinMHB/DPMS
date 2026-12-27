import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
const db = getPrisma();
try {
  const identity = await db.$queryRaw<
    Array<{ database: string; version: string; port: number }>
  >`SELECT current_database() AS database,current_setting('server_version') AS version,inet_server_port() AS port`;
  const fields = await db.$queryRaw<
    Array<{ column_name: string }>
  >`SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='Complaint' AND column_name IN ('draft','revision','categoryExplanation','organizationSummary','disclosedAt','outcomeCommunicatedAt','closedAt')`;
  if (fields.length !== 7) throw new Error("Complaint migration missing");
  const counts = {
    users: await db.user.count(),
    organizations: await db.organization.count(),
    complaints: await db.complaint.count(),
    complaintResponses: await db.complaintResponse.count(),
    investigationNotes: await db.investigationNote.count(),
    complaintDecisions: await db.complaintDecision.count(),
    complaintDocuments: await db.document.count({
      where: { complaintId: { not: null } },
    }),
    categories: await db.complaintCategory.count(),
    certificates: await db.certificate.count(),
    invoices: await db.invoice.count(),
    payments: await db.payment.count(),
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
        server: identity[0],
        complaintColumns: fields.length,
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
    "Complaint setup verification failed; check migration/settings.",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
