import fs from "node:fs";

const rows = JSON.parse(fs.readFileSync("src/features/organizations/screens/registry.json", "utf8"));
const tick = String.fromCharCode(96);
const code = (value) => tick + value + tick;
const url = (row) => "/organizations/" + row.route + (row.state ? "?state=" + row.state : "");
const table = ["| Original folder | Route | State | Component |", "|---|---|---|---|", ...rows.map((row) =>
  "| " + code(row.folder) + " | " + code(url(row)) + " | " + (row.state ?? "Page") + " | " + code(row.component) + " |")];
const docPath = "docs/organizations-portal.md";
const doc = fs.readFileSync(docPath, "utf8");
fs.writeFileSync(docPath, doc.replace(/<!-- SCREEN_MAPPING -->|<!-- BEGIN SCREEN_MAPPING -->[\s\S]*?<!-- END SCREEN_MAPPING -->/,
  "<!-- BEGIN SCREEN_MAPPING -->\n" + table.join("\n") + "\n<!-- END SCREEN_MAPPING -->"));

const inventoryPath = "docs/screen-inventory.md";
const inventory = fs.readFileSync(inventoryPath, "utf8");
const lookup = new Map(rows.map((row) => [row.folder, row]));
const pattern = /^\| `([^`]+)` \| Organizations Portal \| ([\s\S]*?) \| (?:Deferred —\s*later portal phase|Implemented \(demo\)) \|/gm;
let count = 0;
const updated = inventory.replace(pattern, (original, folder, middle) => {
  const row = lookup.get(folder);
  if (!row) return original;
  count++;
  return "| " + code(folder) + " | Organizations Portal | " + middle.split("|")[0].trim() + " | " +
    code(url(row)) + " | " + (row.state ?? "Page") + " | Implemented (demo) |";
});
fs.writeFileSync(inventoryPath, updated);
console.log("Mapped " + rows.length + " screens and updated " + count + " inventory rows.");
