import { getPrisma, disconnectDatabase } from "../src/lib/prisma";
import { DeliveryWorker } from "../src/modules/notifications/delivery-worker";
import { workflowDelivery } from "../src/modules/notifications/workflow-delivery";
const args = process.argv.slice(2),
  run = args.includes("--run"),
  limitArg = args.find((a) => a.startsWith("--limit="));
if (args.some((a) => a !== "--run" && !a.startsWith("--limit=")))
  throw new Error("Use --run and optional --limit=1..100");
const limit = limitArg ? Number(limitArg.slice(8)) : 100;
if (!Number.isInteger(limit) || limit < 1 || limit > 100)
  throw new Error("Limit must be 1..100");
const db = getPrisma();
try {
  if (!run)
    console.info(
      JSON.stringify({
        dryRun: true,
        readyDeliveries: await db.deliveryRecord.count({
          where: {
            status: { in: ["QUEUED", "FAILED"] },
            nextAttemptAt: { lte: new Date() },
          },
        }),
        message:
          "No messages queued or sent. Add --run to process the configured transport.",
      }),
    );
  else
    console.info(
      JSON.stringify(await new DeliveryWorker(db, workflowDelivery).run(limit)),
    );
} catch {
  console.error(
    "Notification processing failed; inspect safe delivery status codes.",
  );
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
