import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
const db = getPrisma();
try {
  const identity = await db.$queryRaw<
    Array<{ database: string; version: string; port: number }>
  >`SELECT current_database() AS database,current_setting('server_version') AS version,inet_server_port() AS port`;
  const columns = await db.$queryRaw<
    Array<{ table_name: string; column_name: string }>
  >`SELECT table_name,column_name FROM information_schema.columns WHERE table_schema='public' AND ((table_name='ComplianceSubmission' AND column_name IN ('revision','draft','previousId')) OR (table_name='DataBreachReport' AND column_name IN ('revision','draft','closureSummary')) OR (table_name='BreachAssessment' AND column_name IN ('version','basedOnRevision','organizationSummary')))`;
  if (columns.length !== 9) throw new Error("Stage 7 columns missing");
  const counts = {
    users: await db.user.count(),
    organizations: await db.organization.count(),
    questionnaires: await db.questionnaire.count(),
    questionnaireVersions: await db.questionnaireVersion.count(),
    submissions: await db.complianceSubmission.count(),
    answers: await db.questionResponse.count(),
    reviews: await db.complianceReview.count(),
    correctiveActions: await db.correctiveAction.count(),
    correctiveEvents: await db.correctiveActionEvent.count(),
    breaches: await db.dataBreachReport.count(),
    assessments: await db.breachAssessment.count(),
    regulatoryRequests: await db.dpaRequest.count({
      where: {
        OR: [{ submissionId: { not: null } }, { breachId: { not: null } }],
      },
    }),
    regulatoryDocuments: await db.document.count({
      where: {
        OR: [
          { submissionId: { not: null } },
          { breachId: { not: null } },
          { correctiveActionId: { not: null } },
        ],
      },
    }),
    complaints: await db.complaint.count(),
    certificates: await db.certificate.count(),
    invoices: await db.invoice.count(),
    payments: await db.payment.count(),
  };
  const tables = await db.$queryRaw<
    Array<{ count: number }>
  >`SELECT count(*)::int AS count FROM pg_tables WHERE schemaname='public' AND tablename<>'_prisma_migrations'`;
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
        verifiedStage7Columns: columns.length,
        modelTables: tables[0].count,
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
    "Stage 7 setup verification failed; check migrations/settings.",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
