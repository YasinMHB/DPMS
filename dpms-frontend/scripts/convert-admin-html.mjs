import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const source = process.argv[2];
if (!source) throw new Error("Pass the extracted DPA Admin source directory.");
const screens = path.resolve("src/features/admin/screens");
fs.mkdirSync(screens, { recursive: true });
const mapping = [
  ["01", "login"], ["01b", "login", "invalid"], ["01c", "login", "locked"], ["01d", "login", "expired"],
  ["02", "two-factor"], ["02b", "two-factor", "invalid"], ["02c", "two-factor", "verified"],
  ["03", "recovery"], ["03b", "recovery", "invalid"], ["03c", "recovery", "code"],
  ["03d", "recovery", "password"], ["03e", "recovery", "confirmed"], ["04", "restricted"],
  ["05", "dashboard"], ["06", "organizations"], ["07", "organizations/record"], ["08", "organizations/amendments"],
  ["09", "applications"], ["10", "applications/review"], ["12", "applications/request-info"],
  ["12b", "applications/request-info", "invalid"], ["12c", "applications/request-info", "sent"],
  ["15", "applications/history"], ["18", "certificates/details"], ["19", "certificates/decision"],
  ["19b", "certificates/decision", "missing-docs"], ["19c", "certificates/decision", "rejected"],
  ["19d", "certificates/decision", "hold"], ["19e", "certificates/decision", "issued"], ["21", "certificates/renewals"],
  ["24", "complaints"], ["25", "complaints/review"], ["28", "complaints/investigation"],
  ["33", "complaints/closure"], ["34", "requests"], ["35", "requests/new"],
  ["35b", "requests/new", "invalid"], ["35c", "requests/new", "sent"],
  ["41", "compliance/builder"], ["44", "compliance/review"], ["45", "corrective-actions"],
  ["50", "breaches"], ["52", "finance"], ["58", "reports"], ["61", "users"],
  ["61b", "users/new"], ["61c", "users/new", "invalid"], ["61d", "users/new", "created"],
  ["66", "settings"], ["66b", "settings", "invalid"], ["66c", "settings", "saved"], ["71", "audit"],
];
const folders = fs.readdirSync(source).sort();
const first = fs.readFileSync(path.join(source, folders[0], "code.html"), "utf8");
const configScript = first.match(/<script id="tailwind-config">([\s\S]*?)<\/script>/)?.[1];
if (!configScript) throw new Error("Missing Tailwind configuration");
const context = {};
vm.runInNewContext(configScript, context, { timeout: 1000 });
const tokens = context.tailwind?.config;
if (!tokens?.theme?.extend) throw new Error("Invalid Tailwind configuration");
fs.writeFileSync("scripts/admin-tailwind-tokens.json", JSON.stringify(tokens.theme.extend, null, 2) + "\n");
const extend = tokens.theme.extend;
const names = (obj) => Object.keys(obj ?? {}).sort((a,b) => b.length - a.length).join("|");
function adminClasses(value) {
  const colors = new RegExp("(bg|text|border|ring|outline|from|to|via|divide|accent|fill|stroke)-(" + names(extend.colors) + ")(?=/|\\s|$)", "g");
  const sizes = new RegExp("text-(" + names(extend.fontSize) + ")(?=\\s|$)", "g");
  const spaces = new RegExp("(gutter-[a-z]+|page-margin|section)(?=\\s|$)", "g");
  return value.replace(colors, "$1-admin-$2").replace(sizes, "text-admin-$1")
    .replace(/font-(display|headline|title|body|label|mono)\b/g, "font-admin-$1")
    .replace(spaces, "admin-$1")
    .replace(/rounded-(sm|md|lg)\b/g, "rounded-admin-$1")
    .replace(/\brounded(?=\s|$)/g, "rounded-admin")
    .replace(/duration-(state-change|surface-enter|surface-exit)\b/g, "duration-admin-$1");
}
const routes = {
  "password-recovery":"recovery", "admin-dashboard":"dashboard", "sign-in":"login",
  home:"dashboard", dashboard:"dashboard", organizations:"organizations", approval:"applications",
  complaints:"complaints", compliance:"compliance/builder", reports:"reports", settings:"settings",
  users:"users", certificates:"certificates/details", breaches:"breaches", "dpa-requests":"requests",
  finance:"finance", "audit-log":"audit", profile:"organizations/record", queue:"applications",
  "application-review":"applications/review", "approval-queue":"applications",
  "certificate-details":"certificates/details", complaint:"complaints/review", "complaint-review":"complaints/review",
  "users-roles":"users", "create-user":"users/new", "ref-data":"settings", "admin-settings":"settings",
};
function href(hash, folder) {
  const key = hash.replace(/^#/, "");
  if (routes[key]) return "/admin/" + routes[key];
  if (/^review-/.test(key)) return "/admin/applications/review?ref=" + key.slice(7);
  if (/^ren-/.test(key)) return "/admin/certificates/renewals?ref=" + key;
  if (/^(triage|investigate|close)-/.test(key)) return "/admin/complaints/" +
    (key.startsWith("investigate") ? "investigation" : key.startsWith("close") ? "closure" : "review") + "?ref=" + key;
  if (/^req-/.test(key)) return "/admin/requests?ref=" + key;
  if (/^act-/.test(key)) return "/admin/corrective-actions?ref=" + key;
  if (/^inv-/.test(key)) return "/admin/finance?ref=" + key;
  return "/admin/restricted?ref=" + encodeURIComponent(folder + ":" + key);
}
const fixtures = {};
const tables = {};
const plain = (html) => html.replace(/<span\b[^>]*material-symbols[^>]*>[\s\S]*?<\/span>/g, "")
  .replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/\s+/g, " ").trim();
const registry = [];
for (const folder of folders) {
  const prefix = folder.split("_")[0];
  const entry = mapping.find(([id]) => id === prefix);
  if (!entry) throw new Error("Unmapped " + folder);
  const [, route, state] = entry;
  const component = "Admin" + folder.split("_").map(s => s[0].toUpperCase() + s.slice(1)).join("");
  registry.push({ folder, route, ...(state ? {state} : {}), component });
  const html = fs.readFileSync(path.join(source, folder, "code.html"), "utf8");
  tables[folder] = Array.from(html.matchAll(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/gi), (table) =>
    Array.from(table[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi), (row) =>
      Array.from(row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi), (cell) => plain(cell[1]))));
  const bodyClass = html.match(/<body\b[^>]*class="([^"]*)"/i)?.[1] ?? "";
  let body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!body) throw new Error("Missing body " + folder);
  body = body.replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[\s\S]*?<\/script>/gi, "");
  body = body.replace(/\sclass="([^"]*)"/gi, (_, v) => ' className="' + adminClasses(v) + '"')
    .replace(/\sfor=/gi, " htmlFor=").replace(/\sinputmode=/gi, " inputMode=")
    .replace(/\smaxlength="(\d+)"/gi, " maxLength={$1}").replace(/\srows="(\d+)"/gi, " rows={$1}")
    .replace(/\sautocomplete=/gi, " autoComplete=").replace(/\sreadonly(?=[\s>])/gi, " readOnly")
    .replace(/\sonsubmit="[^"]*"/gi, "").replace(/\schecked(?=[\s>])/gi, " defaultChecked")
    .replace(/\sstyle="(height|width):\s*([\d.]+%)\s*;?"/gi, (_, key, val) => ' style={{ ' + key + ': "' + val + '" }}');
  body = body.replace(/<input\b([^>]*?)(?<!\/)\s*>/gi, (_, attrs) =>
    "<input" + attrs.replace(/\svalue="([^"]*)"/gi, ' defaultValue="$1"')
      .replace(/\svalue(?=\s|$)/gi, ' defaultValue=""') + " />")
    .replace(/<br\s*\/?>/gi, "<br />");
  body = body.replace(/href="(#[^"]*)"/g, (_, hash) => 'href="' + href(hash, folder) + '"');
  body = body.replace(/<a\b([^>]*href="\/admin\/[^"]*"[^>]*)>/g, "<Link$1>").replace(/<\/a>/g, "</Link>");
  let index = 0;
  fixtures[folder] = [];
  let tableIndex = 0;
  body = body.replace(/<tbody\b([^>]*)>([\s\S]*?)<\/tbody>/gi, (_, attrs, contents) => {
    const currentTable = tableIndex++;
    let rowIndex = 0;
    const rows = contents.replace(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi, (_, rowAttrs, row) => {
      const currentRow = rowIndex++;
      let cellIndex = 0;
      const cells = row.replace(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi, (whole, cellAttrs, cell) => {
        const currentCell = cellIndex++;
        if (cell.includes("<") || !cell.trim()) return whole;
        return "<td" + cellAttrs + ">{getAdminSourceCell(" + JSON.stringify(folder) + ", " +
          currentTable + ", " + currentRow + ", " + currentCell + ")}</td>";
      });
      return "<tr" + rowAttrs + ">" + cells + "</tr>";
    });
    return "<tbody" + attrs + ">" + rows + "</tbody>";
  });
  body = body.replace(/>([^<]+)</g, (whole, value) => {
    const trimmed = value.trim();
    if (!trimmed || !/(?:\b(?:APP|CMP|CERT|REQ|REG|INV|BR|ACT)-\d|@[\w.-]+\.[a-z]{2,}|\b\d{4}-\d{2}-\d{2}\b|Abdirahman Hassan|Amina Hassan Farah|Halima Warsame|Mohamed Farah|Fadumo Ali|Yusuf Nur|Hormuud Telecom Somalia)/i.test(trimmed) ||
        trimmed.includes("{") || trimmed.includes("}")) return whole;
    const id = index++;
    fixtures[folder].push(trimmed.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
    return ">{getAdminSourceText(" + JSON.stringify(folder) + ", " + id + ")}<";
  });
  body = body.replace(/<input\b[^>]*>/gi, (input) => {
    if (/type="password"/i.test(input)) return input;
    return input.replace(/defaultValue="([^"]*)"/, (whole, value) => {
      if (!value || value === "482910" || value === "839201" || value === "110492") return whole;
      const id = index++;
      fixtures[folder].push(value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
      return "defaultValue={getAdminSourceText(" + JSON.stringify(folder) + ", " + id + ")}";
    });
  });
  if (prefix.startsWith("01")) body = body.replace(/type="email"/g, 'type="text"');
  body = body.replace(/<nav\b[^>]*aria-label="Primary Navigation"[^>]*>[\s\S]*?<\/nav>/g, "<AdminNavigation />");
  const content = '"use client";\n/* eslint @next/next/no-html-link-for-pages: off */\n' +
    (body.includes("<AdminNavigation") ? 'import { AdminNavigation } from "@/features/admin/components/AdminNavigation";\n' : "") +
    (body.includes("<Link") ? 'import Link from "next/link";\n' : "") +
    (body.includes("getAdminSourceCell(") ? 'import { getAdminSourceCell } from "@/services/admin.service";\n' : "") +
    (body.includes("getAdminSourceText(") ? 'import { getAdminSourceText } from "@/services/admin.service";\n' : "") +
    'export function ' + component + '() { return <div className={' + JSON.stringify("admin-portal " + adminClasses(bodyClass)) + '}>' + body + '</div>; }\n';
  fs.writeFileSync(path.join(screens, component + ".tsx"), content);
}
fs.writeFileSync("src/data/admin-source-data.js", "export const adminSourceData = " + JSON.stringify(fixtures, null, 2) +
  ";\nexport const adminSourceTables = " + JSON.stringify(tables, null, 2) + ";\n");
fs.writeFileSync(path.join(screens, "registry.json"), JSON.stringify(registry, null, 2) + "\n");
const routeDir = path.resolve("src/app/admin/[[...path]]");
fs.mkdirSync(routeDir, { recursive: true });
const imports = registry.map(r => 'import { ' + r.component + ' } from "@/features/admin/screens/' + r.component + '";').join("\n");
const rows = registry.map(r => '  { route: ' + JSON.stringify(r.route) + ', state: ' + JSON.stringify(r.state ?? null) +
  ', folder: ' + JSON.stringify(r.folder) + ', Screen: ' + r.component + ' }').join(",\n");
fs.writeFileSync(path.join(routeDir, "page.tsx"), imports + '\nimport { notFound, redirect } from "next/navigation";\n' +
  'import { AdminWorkspace } from "@/features/admin/components/AdminWorkspace";\nconst screens = [\n' + rows + '\n];\n' +
  'export default async function Page({ params, searchParams }: { params: Promise<{ path?: string[] }>; searchParams: Promise<{ state?: string; ref?: string }> }) {\n' +
  'const [{ path = [] }, query] = await Promise.all([params, searchParams]); const route = path.join("/") || "login";\n' +
  'if (route === "recovery") redirect("/forgot-password?portal=admin");\n' +
  'if (route === "restricted") redirect("/admin/dashboard");\n' +
  'const screen = screens.find(x => x.route === route && x.state === query.state) ?? screens.find(x => x.route === route && x.state === null);\n' +
  'if (!screen) notFound(); return <AdminWorkspace screen={screen.folder} state={query.state} reference={query.ref}><screen.Screen /></AdminWorkspace>; }\n');
console.log("Converted", registry.length, "DPA Admin screens.");
await import("./connect-portal-screens.mjs");
