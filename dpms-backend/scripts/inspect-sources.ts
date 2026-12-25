import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
const frontend = "../dpms-frontend";
const templates = "../../DPMS_Project_System/02_Templete Design";
function files(root: string): string[] {
  return readdirSync(root, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(root, e.name)) : [join(root, e.name)]);
}
const clean = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/\s+/g, " ").trim().replace(/\|/g, "/");
const original = existsSync(templates) ? files(templates).filter(f => /\.html$/i.test(f)) : [];
const forms = files(frontend + "/src/features").filter(f => /\.tsx$/.test(f)).map(f=> {
  const s = readFileSync(f,"utf8");
  const labels = [...s.matchAll(/<(?:label|legend)\b[^>]*>([\s\S]*?)<\/(?:label|legend)>/g)].map(m=>clean(m[1])).filter(Boolean);
  return {file: relative(frontend,f).replaceAll("\\","/"), labels};
}).filter(f=>f.labels.length);
writeFileSync("docs/source-inspection.md", `# Source inspection\n\nInspected the existing frontend instructions, mock data/types, services, validation, route registries, portal documentation and form components. Frontend and original files are preserved. Original ZIP: \`../DPMS_Project_System/02_Templete Design.zip\` (relative to workspace root); its existing extracted sibling directory was read. No archive extraction or edits were needed.\n\nFound **${original.length} original HTML files** across four portals. The count includes alternate UI states, not distinct entities. The table below records every source title. Actual form labels from the current frontend follow it, so field decisions can be traced to real files.\n\n## Original source screens\n\n| Source HTML relative to template directory | Title |\n|---|---|\n` + original.map(f=>`| ${relative(templates,f).replaceAll("\\","/")} | ${clean(readFileSync(f,"utf8").match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "Untitled")} |`).join("\n")+"\n\n## Current frontend form fields\n\n"+forms.map(f=>`### ${f.file}\n\n${f.labels.map(l=>`- ${l}`).join("\n")}\n`).join("\n")+"\n## Decisions\n\nLoading, invalid-code, empty-table, processing and success variants remain UI states. Reports and dashboards aggregate operational records. FAQs, service cards, headings and layout remain static. Staff workflow settings lack a confirmed persistence contract and remain deferred. No one-table-per-screen design. Original mock passwords and predictable codes are not copied into the database.\n");
console.info(`Read ${original.length} HTML templates and ${forms.length} frontend form screens.`);
