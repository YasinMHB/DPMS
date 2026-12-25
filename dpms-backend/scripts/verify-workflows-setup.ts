import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
import { readDocumentSettings } from "../src/config/documents-env";
const db = getPrisma();
try {
  const columns = await db.$queryRaw<
    Array<{ table_name: string; column_name: string }>
  >`SELECT table_name,column_name FROM information_schema.columns WHERE table_schema='public' AND ((table_name='Organization' AND column_name='revision') OR (table_name='RegistrationApplication' AND column_name IN ('draft','revision')) OR (table_name='OrganizationAmendment' AND column_name='baseRevision') OR (table_name='Document' AND column_name IN ('purpose','applicationId','organizationId')))`;
  if (columns.length !== 7)
    throw new Error("Stage 4 migration fields are missing");
  const [users, organizations, applications, documents] = await Promise.all([
    db.user.count(),
    db.organization.count(),
    db.registrationApplication.count(),
    db.document.count(),
  ]);
  const mode = readDocumentSettings();
  console.info(
    JSON.stringify(
      {
        stage4Columns: columns.length,
        users,
        organizations,
        applications,
        documents,
        documentScanMode: mode.DOCUMENT_SCAN_MODE,
        realAntivirusAvailabilityChecked: false,
      },
      null,
      2,
    ),
  );
} catch {
  console.error(
    "Stage 4 setup verification failed; check settings and migrations.",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
