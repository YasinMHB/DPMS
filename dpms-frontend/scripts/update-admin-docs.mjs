import fs from "node:fs";

const rows = JSON.parse(fs.readFileSync("src/features/admin/screens/registry.json", "utf8"));
const tick = String.fromCharCode(96);
const code = (value) => tick + value + tick;
const url = (row) => "/admin/" + row.route + (row.state ? "?state=" + row.state : "");
const table = ["| Original folder | Route | State | Component |", "|---|---|---|---|",
  ...rows.map((row) => "| " + code(row.folder) + " | " + code(url(row)) + " | " +
    (row.state ?? "Page") + " | " + code(row.component) + " |")].join("\n");
const docPath = "docs/admin-portal.md";
const doc = fs.readFileSync(docPath, "utf8");
fs.writeFileSync(docPath, doc.replace(/<!-- SCREEN_MAPPING -->|<!-- BEGIN SCREEN_MAPPING -->[\s\S]*?<!-- END SCREEN_MAPPING -->/,
  "<!-- BEGIN SCREEN_MAPPING -->\n" + table + "\n<!-- END SCREEN_MAPPING -->"));
const inventoryPath = "docs/screen-inventory.md";
const inventory = fs.readFileSync(inventoryPath, "utf8");
const lookup = new Map(rows.map((row) => [row.folder, row]));
let count = 0;
const updated = inventory.replace(/^\| `([^`]+)` \| DPA admin Portal \| ([^|]+) \| [^\r\n]+/gm, (original, folder, purpose) => {
  const row = lookup.get(folder);
  if (!row) return original;
  count++;
  return "| " + code(folder) + " | DPA admin Portal | " + purpose.trim() + " | " + code(url(row)) + " | " +
    (row.state ?? "Page") + " | Implemented (demo) |";
});
if (count !== rows.length) throw new Error("Unexpected inventory count " + count);
fs.writeFileSync(inventoryPath, updated);
console.log("Updated " + count + " admin inventory rows.");
