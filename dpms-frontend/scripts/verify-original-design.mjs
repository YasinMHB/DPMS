import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const roots = [
    "src/features/introduction/screens",
    "src/features/citizens/screens",
    "src/features/organizations/screens",
    "src/features/admin/screens",
  ],
  files = roots.flatMap((dir) =>
    readdirSync(dir)
      .filter((n) => n.endsWith(".tsx"))
      .map((n) => join(dir, n)),
  );
const changed = [];
for (const file of files) {
  const baseline = execFileSync(
      "git",
      ["show", "HEAD:dpms-frontend/" + file.replaceAll("\\", "/")],
      { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
    ),
    current = readFileSync(file, "utf8");
  const hash = (value) =>
    createHash("sha256").update(value.replaceAll("\r\n", "\n")).digest("hex");
  if (hash(current) !== hash(baseline)) changed.push(file);
}
for (const file of ["src/app/globals.css", "tailwind.config.ts"]) {
  try {
    execFileSync("git", ["diff", "--quiet", "--", file], { stdio: "pipe" });
  } catch {
    changed.push(file);
  }
}
if (changed.length)
  throw new Error("Original design source changed:\n" + changed.join("\n"));
console.info(
  files.length +
    " original screen files match the original Git baseline exactly; shared stylesheet and Tailwind configuration are unchanged.",
);
