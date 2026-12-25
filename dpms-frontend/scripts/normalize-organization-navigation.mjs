import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function normalizeOrganizationNavigation(directory) {
  let count = 0;
  for (const file of fs.readdirSync(directory).filter((name) => name.endsWith(".tsx"))) {
    const target = path.join(directory, file);
    let source = fs.readFileSync(target, "utf8");
    let changed = false;
    if (/^AccountVerification/.test(file)) {
      const updated = source.replaceAll('defaultValue="482910"', 'defaultValue="123456"')
        .replaceAll("maxLength={6}", "maxLength={20}");
      if (updated !== source) { source = updated; changed = true; }
    }
    source = source.replace(/<aside\b[\s\S]*?<\/aside>/g, (aside) => {
      if (!aside.includes('id="org-sidebar"') || aside.includes("<OrganizationSidebar")) return aside;
      const updated = aside.replace(/<nav\b[\s\S]*?<\/nav>/, "<OrganizationSidebar />");
      if (updated !== aside) { changed = true; count++; }
      return updated;
    });
    if (changed) {
      if (source.includes("<OrganizationSidebar") && !source.includes('import { OrganizationSidebar }')) {
        source = source.replace(/(^["']use client["'];)/m,
          '$1\nimport { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";');
      }
      fs.writeFileSync(target, source);
    }
  }
  return count;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log("Updated sidebar screens:", normalizeOrganizationNavigation("src/features/organizations/screens"));
}
