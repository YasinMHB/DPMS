import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
import { certificatePolicy } from "../src/config/certificates-env";
const db = getPrisma();
try {
  const fields = await db.$queryRaw<
    Array<{ column_name: string }>
  >`SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='Certificate' AND column_name IN ('organizationName','organizationRegistrationNumber','revision','supersededById')`;
  const status = await db.$queryRaw<
    Array<{ enumlabel: string }>
  >`SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON t.oid=e.enumtypid WHERE t.typname='CertificateStatus' AND e.enumlabel='SUPERSEDED'`;
  if (fields.length !== 4 || status.length !== 1)
    throw new Error("Stage 5 migrations are missing");
  const [users, organizations, applications, certificates, invoices, payments] =
    await Promise.all([
      db.user.count(),
      db.organization.count(),
      db.registrationApplication.count(),
      db.certificate.count(),
      db.invoice.count(),
      db.payment.count(),
    ]);
  const policy = certificatePolicy();
  console.info(
    JSON.stringify(
      {
        stage5Columns: fields.length,
        supersededStatus: true,
        users,
        organizations,
        applications,
        certificates,
        invoices,
        payments,
        paymentProviderFilteringEnabledForCurrentEnvironment:
          policy.paymentProviders !== null,
        productionRequiresProviderAllowlist: true,
        realPaymentProviderReconciliationConfigured: false,
        officialPdfSigningConfigured: false,
      },
      null,
      2,
    ),
  );
} catch {
  console.error(
    "Certificate setup verification failed; check migrations/settings.",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
