import { app } from "./app";
import { env } from "./config/env";
import { disconnectDatabase } from "./lib/prisma";
import { getAuth } from "./modules/auth/auth";
import { readDocumentSettings } from "./config/documents-env";

getAuth(); // Validate auth/mail settings before accepting traffic.
readDocumentSettings();
const server = app.listen(env.PORT, () =>
  console.info(`DPMS backend listening on http://localhost:${env.PORT}`),
);
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    const timeout = setTimeout(() => process.exit(1), 10_000);
    timeout.unref();
    server.close(async () => {
      await disconnectDatabase();
      clearTimeout(timeout);
      process.exit(0);
    });
  });
}
