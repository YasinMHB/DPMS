import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
const files = [
  "README.md",
  "docs/live-integration.md",
  "src/features/live/README.md",
  "src/features/connected/README.md",
  "scripts/README.md",
  "src/features/demo/README.md",
  "src/services/api/README.md",
  "../dpms-backend/README.md",
  "../dpms-backend/docs/frontend-integration.md",
  "../dpms-backend/docs/stage-9-validation.md",
  "../dpms-backend/docs/stage-10-acceptance.md",
  "../dpms-backend/docs/university-project-policy.md",
  "../dpms-backend/docs/remaining-stages.md",
  "../dpms-backend/src/modules/access/README.md",
  "../dpms-backend/src/modules/registrations/README.md",
  "../dpms-backend/src/modules/complaints/README.md",
  "../dpms-backend/scripts/README.md",
  "../dpms-backend/tests/README.md",
];
let count = 0;
const missing = [];
for (const relative of files) {
  const file = resolve(relative);
  for (const match of readFileSync(file, "utf8").matchAll(
    /\[[^\]]*\]\(([^)]+)\)/g,
  )) {
    const target = match[1].split("#")[0];
    if (!target || /^(?:[a-z]+:|\/)/i.test(target)) continue;
    count++;
    if (!existsSync(resolve(dirname(file), decodeURIComponent(target))))
      missing.push(relative + ": " + target);
  }
}
if (missing.length)
  throw new Error("Missing documentation links:\n" + missing.join("\n"));
console.info(
  count +
    " relative documentation links verified across " +
    files.length +
    " project guides.",
);
