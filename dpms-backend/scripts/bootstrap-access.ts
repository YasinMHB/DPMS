import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
import { bootstrapAccess } from "../src/modules/access/access-bootstrap";
try {
  await bootstrapAccess(getPrisma());
  console.info(
    "DPMS baseline roles and permissions prepared. No user accounts or business demo records created.",
  );
} catch {
  console.error(
    "Access bootstrap failed; check database connectivity and existing role scopes.",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
