import { get, query } from "@/services/api/client";
import { list, text } from "./dom";
import type { Context } from "./types";

const kinds = ["registrations", "organizations", "complaints", "compliance", "breaches", "certificates", "finance", "workload"] as const;
const titles: Record<(typeof kinds)[number], string> = {
  registrations: "Registration status", organizations: "Organization registry",
  complaints: "Complaint status", compliance: "Compliance status", breaches: "Breach status",
  certificates: "Certificate status", finance: "Invoice status", workload: "Assigned workload",
};
export async function paintReports(c: Context) {
  const select = c.root.querySelector<HTMLSelectElement>('[aria-label="Report type"]');
  const start = c.root.querySelector<HTMLInputElement>('[aria-label="Start date"]');
  const end = c.root.querySelector<HTMLInputElement>('[aria-label="End date"]');
  const preview = Array.from(c.root.querySelectorAll("main article")).find(el => el.querySelector("h3"));
  const grid = preview?.querySelector<HTMLElement>('[class*="grid-cols-2"]');
  if (!select || !grid || !preview) return;
  const template = grid.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
  select.replaceChildren(...kinds.map(kind => new Option(titles[kind], kind)));
  const heading = preview.querySelector("h3");
  const subtitle = preview.querySelector("header p");
  let request = 0;
  const refresh = async () => {
    const current = ++request;
    const kind = kinds.find(k => k === select.value) ?? "registrations";
    if (heading) heading.textContent = "Preview: " + titles[kind];
    if (subtitle) subtitle.textContent = "Database summary";
    grid.replaceChildren();
    const message = (value: string) => {
      const p = document.createElement("p");
      p.className = "col-span-full text-admin-body-sm text-admin-light-on-surface-variant";
      p.textContent = value;
      grid.append(p);
    };
    if (start?.value && end?.value && start.value > end.value) {
      message("The end date must be on or after the start date.");
      return;
    }
    message("Loading summary…");
    try {
      const result = await get<{ rows: unknown[] }>(query("/staff/reports/" + kind + "/preview", {
        from: start?.value ? start.value + "T00:00:00.000Z" : undefined,
        to: end?.value ? end.value + "T23:59:59.999Z" : undefined,
      }));
      if (current !== request) return;
      grid.replaceChildren();
      const rows = list(result.rows);
      for (const row of rows) {
        if (!template) break;
        const card = template.cloneNode(true) as HTMLElement;
        const paragraphs = card.querySelectorAll("p");
        if (paragraphs[0]) paragraphs[0].textContent = text(row.status).replaceAll("_", " ");
        if (paragraphs[1]) paragraphs[1].textContent = String(row.count ?? 0);
        grid.append(card);
      }
      if (!rows.length) message("No records for this report and date range.");
    } catch {
      if (current === request) {
        grid.replaceChildren();
        message("This report is unavailable for your role or could not be loaded.");
      }
    }
  };
  select.onchange = () => { void refresh(); };
  if (start) start.onchange = () => { void refresh(); };
  if (end) end.onchange = () => { void refresh(); };
  const categories = ["organizations", "complaints", "compliance", "breaches", "certificates", "finance", "workload"];
  c.root.querySelectorAll<HTMLButtonElement>("main aside button").forEach((button, i) => {
    button.onclick = () => {
      if (!categories[i]) return;
      select.value = categories[i];
      void refresh();
    };
  });
  await refresh();
}
