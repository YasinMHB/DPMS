import fs from "node:fs";
import path from "node:path";

const directory = path.resolve("src/features/introduction/screens");
for (const file of fs.readdirSync(directory).filter((name) => name.endsWith(".tsx"))) {
  const filename = path.join(directory, file);
  const source = fs.readFileSync(filename, "utf8");
  let updated = source.replace(/href="(?:\/services)?#(organization|citizen|admin)-portal"/g,
    (_, portal) => 'href="/' + ({ citizen: 'citizens', organization: 'organizations', admin: 'admin' })[portal] + '/login"');
  if (/<a\b/.test(updated)) {
    updated = updated.replace('"use client";', '"use client";\nimport Link from "next/link";')
      .replace(/<a\b/g, "<Link").replace(/<\/a>/g, "</Link>");
  }
  if (updated !== source) fs.writeFileSync(filename, updated);
}
